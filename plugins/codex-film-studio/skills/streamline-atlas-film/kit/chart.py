"""Draw an engraved chart from a north-up RGB plate and an east/north velocity grid."""

from functools import lru_cache
from pathlib import Path
import math
import cv2
import numpy as np
from numba import njit
from PIL import Image, ImageDraw, ImageFont

PAPER = (234, 218, 182)
INK = (43, 43, 42)
RED = (159, 56, 36)
RAMP = np.array(
    [
        (44, 49, 56),
        (63, 77, 84),
        (102, 86, 62),
        (151, 100, 47),
        (188, 103, 43),
        (183, 59, 39),
    ],
    dtype=float,
)
FONT_DIR = Path(__file__).with_name("fonts")


@lru_cache(maxsize=96)
def font(size, face="serif"):
    name = {
        "serif": "Newsreader.ttf",
        "italic": "Newsreader-Italic.ttf",
        "mono": "IBMPlexMono-Regular.ttf",
    }[face]
    return ImageFont.truetype(str(FONT_DIR / name), int(size))


def camera(center, span, tilt, heading, width=1920, height=1080):
    """Ground-to-pixel homography. Span is the horizontal world width at the target."""
    ang, pitch = np.radians([heading, tilt])
    right = np.array([np.cos(ang), -np.sin(ang), 0.0])
    north = np.array([np.sin(ang), np.cos(ang), 0.0])
    focal = 1.12 * width
    depth = focal * span / width
    aim = np.array([-center[0], -center[1], 1.0])
    view_z = north * np.sin(pitch)
    view_z[2] = depth + view_z[:2] @ aim[:2]
    xrow = right * focal
    xrow[2] = xrow[:2] @ aim[:2]
    yrow = -north * np.cos(pitch) * focal
    yrow[2] = yrow[:2] @ aim[:2]
    return np.stack([xrow + width / 2 * view_z, yrow + height / 2 * view_z, view_z])


def blend_camera_poses(departure, arrival, progress):
    """Ease (east, north, span, tilt, heading) across a single moving chart."""
    a = np.asarray(departure, dtype=float)
    b = np.asarray(arrival, dtype=float)
    if a.shape != (5,) or b.shape != (5,) or min(a[2], b[2]) <= 0:
        raise ValueError("Each pose requires a centre, positive span, tilt and heading.")
    u = float(np.clip(progress, 0.0, 1.0))
    u = u * u * (3.0 - 2.0 * u)
    pose = a + (b - a) * u
    pose[2] = np.exp(np.log(a[2]) * (1 - u) + np.log(b[2]) * u)
    turn = (b[4] - a[4] + 180.0) % 360.0 - 180.0
    pose[4] = a[4] + turn * u
    return pose


def project(H, x, y):
    q = H @ np.array([x, y, 1.0])
    if q[2] <= 0:
        return (-10000, -10000)
    return tuple(q[:2] / q[2])


def texture_to_world(shape, box):
    h, w = shape[:2]
    x0, y0, x1, y1 = box
    return np.array(
        [[(x1 - x0) / (w - 1), 0, x0], [0, (y0 - y1) / (h - 1), y1], [0, 0, 1.0]]
    )


@njit(cache=True)
def vector_at(grid, box, x, y):
    h, w = grid.shape[:2]
    fx = min(w - 1.001, max(0.0, (x - box[0]) / (box[2] - box[0]) * (w - 1)))
    fy = min(h - 1.001, max(0.0, (box[3] - y) / (box[3] - box[1]) * (h - 1)))
    ix, iy = int(fx), int(fy)
    a, b = fx - ix, fy - iy
    u, v = 0.0, 0.0
    for j in range(2):
        for i in range(2):
            weight = (a if i else 1 - a) * (b if j else 1 - b)
            u += weight * grid[iy + j, ix + i, 0]
            v += weight * grid[iy + j, ix + i, 1]
    return u, v, math.hypot(u, v)


@njit(cache=True)
def screen(H, x, y):
    z = H[2, 0] * x + H[2, 1] * y + H[2, 2]
    if z <= 0.01:
        return -100000.0, -100000.0
    return (H[0, 0] * x + H[0, 1] * y + H[0, 2]) / z, (
        H[1, 0] * x + H[1, 1] * y + H[1, 2]
    ) / z


@njit(cache=True)
def segment(rgb, x0, y0, x1, y1, color, alpha):
    """Subpixel coverage, with ink opacity independent of line angle."""
    h, w = rgb.shape[:2]
    dx, dy = x1 - x0, y1 - y0
    n = max(1, int(math.ceil(max(abs(dx), abs(dy)))))
    if (
        n > 90
        or max(x0, x1) < 0
        or min(x0, x1) >= w
        or max(y0, y1) < 0
        or min(y0, y1) >= h
    ):
        return
    density = min(1.0, math.hypot(dx, dy) / n)
    for k in range(n):
        x = x0 + (k + 0.5) * dx / n
        y = y0 + (k + 0.5) * dy / n
        ix, iy = math.floor(x), math.floor(y)
        if ix < 0 or iy < 0 or ix >= w - 1 or iy >= h - 1:
            continue
        for j in range(2):
            for i in range(2):
                a = alpha * density * (1 - abs(x - ix - i)) * (1 - abs(y - iy - j))
                for c in range(3):
                    old = rgb[iy + j, ix + i, c]
                    rgb[iy + j, ix + i, c] = round(old + (color[c] - old) * a)


@njit(cache=True)
def seed(i, j, k):
    v = math.sin(i * 61.37 + j * 91.91 + k * 37.17) * 43728.353
    return v - math.floor(v)


@njit(cache=True)
def paths(rgb, H, inv, box, grid, t, span, breaks, ramp, strength):
    h, w = rgb.shape[:2]
    # Adjacent world seed levels overlap as the sheet moves towards the lens.
    target = 34 * w / 1920
    unit = span / w * target
    lvl = math.floor(math.log2(unit))
    xmin, ymin, xmax, ymax = 1e20, 1e20, -1e20, -1e20
    for px in (-0.12 * w, 1.12 * w):
        for py in (-0.04 * h, 1.10 * h):
            z = inv[2, 0] * px + inv[2, 1] * py + inv[2, 2]
            x = (inv[0, 0] * px + inv[0, 1] * py + inv[0, 2]) / z
            y = (inv[1, 0] * px + inv[1, 1] * py + inv[1, 2]) / z
            xmin = min(xmin, x)
            xmax = max(xmax, x)
            ymin = min(ymin, y)
            ymax = max(ymax, y)
    for level in range(lvl - 2, lvl + 4):
        space = 2.0**level
        for j in range(math.floor(ymin / space) - 3, math.ceil(ymax / space) + 3):
            for i in range(math.floor(xmin / space) - 3, math.ceil(xmax / space) + 3):
                sx = (i + 0.12 + 0.76 * seed(i, j, 1)) * space
                sy = (j + 0.12 + 0.76 * seed(i, j, 2)) * space
                px, py = screen(H, sx, sy)
                if (
                    px < -5 * target
                    or px > w + 5 * target
                    or py < -3 * target
                    or py > h + 5 * target
                ):
                    continue
                depth = H[2, 0] * sx + H[2, 1] * sy + H[2, 2]
                if depth <= 0:
                    continue
                projected = space * 1.12 * w / depth
                lod = max(0.0, 1 - abs(math.log2(projected / target)))
                if lod < 0.012:
                    continue
                offset = seed(i, j, level)
                for sign in (-1, 1):
                    x, y = sx, sy
                    a, b = px, py
                    phase = offset
                    for step in range(25):
                        ux, vy, vel = vector_at(grid, box, x, y)
                        if vel < 0.0001:
                            break
                        ds = space * 0.165 * sign
                        mx = x + 0.5 * ds * ux / vel
                        my = y + 0.5 * ds * vy / vel
                        ux, vy, vel = vector_at(grid, box, mx, my)
                        if vel < 0.0001:
                            break
                        x += ds * ux / vel
                        y += ds * vy / vel
                        c, d = screen(H, x, y)
                        relative = max(0.06, vel / max(0.001, breaks[-1]))
                        phase += sign * 0.092 / relative**0.44
                        head = (phase - t * 1.30) % 1.0
                        dash = max(0.0, 1 - abs(head - 0.77) / 0.23) ** 1.4
                        taper = math.cos((step + 0.5) / 25 * math.pi / 2) ** 0.85
                        band = 0
                        while band < len(breaks) and vel >= breaks[band]:
                            band += 1
                        calm = min(1.0, relative * 15)
                        alpha = lod * taper * calm * strength * (0.35 + 0.63 * dash)
                        segment(rgb, a, b, c, d, ramp[band], min(0.96, alpha))
                        a, b = c, d


@lru_cache(maxsize=4)
def surface(h, w):
    rng = np.random.default_rng(403)
    fine = rng.normal(0, 1.65, (h, w))
    broad = cv2.resize(
        rng.normal(0, 1.9, (32, 52)).astype("float32"),
        (w, h),
        interpolation=cv2.INTER_CUBIC,
    )
    y, x = np.ogrid[-1 : 1 : h * 1j, -1 : 1 : w * 1j]
    return (fine + broad - 4.5 * (x * x + y * y)).astype(np.int16)


def engrave(
    plate,
    box,
    field,
    field_box,
    H,
    span,
    t,
    breaks,
    size=(1920, 1080),
    strength=1.0,
    ramp=RAMP,
):
    """field[h,w,2] is east/north velocity. Both grids have north at row zero."""
    if field.ndim != 3 or field.shape[-1] != 2 or min(field.shape[:2]) < 2:
        raise ValueError(
            "The velocity grid needs at least two rows and columns of vector pairs."
        )
    if not len(breaks) or len(ramp) != len(breaks) + 1 or np.any(np.diff(breaks) <= 0):
        raise ValueError(
            "Supply ascending speed thresholds and one ink colour per band."
        )
    for extent in (box, field_box):
        if extent[0] >= extent[2] or extent[1] >= extent[3]:
            raise ValueError("Chart bounds must be ordered west, south, east, north.")
    w, h = size
    ground = cv2.warpPerspective(
        plate,
        H @ texture_to_world(plate.shape, box),
        (w, h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REPLICATE,
    )
    paths(
        ground,
        H,
        np.linalg.inv(H),
        np.asarray(field_box, dtype=float),
        field,
        t,
        span,
        np.asarray(breaks, dtype=float),
        ramp,
        strength,
    )
    ground = np.clip(
        ground.astype(np.int16) + surface(h, w)[:, :, None], 0, 255
    ).astype(np.uint8)
    return Image.fromarray(ground)


def label(draw, xy, message, size=32, face="italic", anchor="mm", fill=INK, halo=2):
    draw.text(
        xy,
        message,
        font=font(size, face),
        fill=fill,
        anchor=anchor,
        stroke_width=halo,
        stroke_fill=PAPER,
    )


def cartouche(draw, rect):
    x, y, r, b = rect
    draw.rectangle(rect, fill=(236, 222, 193), outline=INK, width=2)
    draw.rectangle((x + 5, y + 5, r - 5, b - 5), outline=(118, 102, 81), width=1)


def caption(image, text):
    if not text:
        return
    w, h = image.size
    d = ImageDraw.Draw(image)
    f = font(round(w * 0.020), "italic")
    tw = d.textlength(text, font=f)
    cy = int(h * 0.923)
    half = int(max(tw * 0.62, w * 0.24))
    x0 = max(0, w // 2 - half)
    x1 = min(w, w // 2 + half)
    y0 = cy - int(0.067 * h)
    y1 = min(h, cy + int(0.061 * h))
    y, x = np.ogrid[-1 : 1 : (y1 - y0) * 1j, -1 : 1 : (x1 - x0) * 1j]
    mask = Image.fromarray(
        (np.maximum(0, 1 - (x * x + y * y)) ** 0.70 * 235).astype("uint8")
    )
    image.paste(PAPER, (x0, y0, x1, y1), mask)
    d.text((w // 2, cy), text, font=f, fill=INK, anchor="mm")
