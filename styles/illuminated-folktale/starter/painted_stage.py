"""Register painted cels, planted contacts and a moving camera in painting coordinates."""
from bisect import bisect_right
from dataclasses import dataclass
import math

from PIL import Image


@dataclass(frozen=True)
class Camera:
    """The centre and zoom of a crop on the original background painting."""
    center: tuple
    zoom: float
    size: tuple

    def __post_init__(self):
        if self.zoom <= 0 or min(self.size) <= 0:
            raise ValueError("Use a positive zoom and a nonempty picture.")

    @classmethod
    def frame_points(cls, points, size, margin=32, max_zoom=1):
        """Contain painted contact marks at the delivery size, with a screen-space margin."""
        points = tuple(points)
        if not points or margin < 0 or 2 * margin >= min(size) or max_zoom <= 0:
            raise ValueError('A detail crop needs marks, positive zoom and a visible margin.')
        xs, ys = zip(*points)
        center = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
        zoom = max_zoom
        for extent, span in zip(size, (max(xs) - min(xs), max(ys) - min(ys))):
            if span:
                zoom = min(zoom, (extent - 2 * margin) / span)
        return cls(center, zoom, size)

    def point(self, xy):
        return tuple((value - origin) * self.zoom + extent / 2
                     for value, origin, extent in zip(xy, self.center, self.size))

    def background(self, painting):
        width, height = self.size
        cx, cy = self.center
        matrix = (1 / self.zoom, 0, cx - width / (2 * self.zoom),
                  0, 1 / self.zoom, cy - height / (2 * self.zoom))
        return painting.transform(self.size, Image.Transform.AFFINE, matrix,
                                  Image.Resampling.BILINEAR).convert('RGBA')


class PaintedPath:
    """A contact line sampled directly on a side-view painting."""
    def __init__(self, points):
        self.points = tuple(points)
        self.xs = [point[0] for point in self.points]
        if len(self.points) < 2 or any(b <= a for a, b in zip(self.xs, self.xs[1:])):
            raise ValueError('Mark at least two points in increasing horizontal order.')

    def height(self, x):
        i = min(len(self.xs) - 2, max(0, bisect_right(self.xs, x) - 1))
        a, b = self.points[i:i + 2]
        amount = min(1, max(0, (x - a[0]) / (b[0] - a[0])))
        return a[1] + amount * (b[1] - a[1])


def planted_step(travel, stride, phase=0, stance=.58, lift=12):
    """Return local horizontal offset and lift. A stance stays fixed in the painting."""
    if stride <= 0 or not 0 < stance < 1:
        raise ValueError('Use a positive stride and a stance fraction between zero and one.')
    phase_position = travel / stride + phase
    u = phase_position - math.floor(phase_position)
    x = stride * (stance / 2 - u)
    if u < stance:
        return x, 0
    swing = (u - stance) / (1 - stance)
    smooth = swing * swing * (3 - 2 * swing)
    return x + stride * smooth, lift * math.sin(swing * math.pi) ** 2


def place_cel(canvas, cel, anchors, targets, width_scale=1):
    """Paint a transparent part so both of its drawing anchors meet the given screen points."""
    (ax, ay), (bx, by) = anchors
    (px, py), (qx, qy) = targets
    dx, dy = bx - ax, by - ay
    length = math.hypot(dx, dy)
    ux, uy = qx - px, qy - py
    span = math.hypot(ux, uy)
    if length == 0 or span == 0 or width_scale <= 0:
        raise ValueError('Cel attachment pairs need distinct points and positive width.')
    # Map the longitudinal and normal drawing axes independently.
    sx, sy = dx / length, dy / length
    k = span / length
    tx, ty = ux / span, uy / span
    a = k * (tx * sx + width_scale * ty * sy)
    b = k * (tx * sy - width_scale * ty * sx)
    d = k * (ty * sx - width_scale * tx * sy)
    e = k * (ty * sy + width_scale * tx * sx)
    ox, oy = px - a * ax - b * ay, py - d * ax - e * ay
    corners = [(a*x+b*y+ox,d*x+e*y+oy) for x in (0,cel.width) for y in (0,cel.height)]
    left = max(0, math.floor(min(x for x, _ in corners)))
    top = max(0, math.floor(min(y for _, y in corners)))
    right = min(canvas.width, math.ceil(max(x for x, _ in corners)))
    bottom = min(canvas.height, math.ceil(max(y for _, y in corners)))
    if right <= left or bottom <= top:
        return
    det = a * e - b * d
    ix, iy = left - ox, top - oy
    inverse = (e/det, -b/det, (e*ix-b*iy)/det, -d/det, a/det, (a*iy-d*ix)/det)
    tile = cel.transform((right-left, bottom-top), Image.Transform.AFFINE, inverse,
                         Image.Resampling.BILINEAR)
    canvas.alpha_composite(tile, (left, top))


def print_exposure(picture, material_mask, *, pale=False, grain=None):
    """Expose one drawn contact on paper. Limit the coloured ink to its own cel."""
    from PIL import ImageChops, ImageOps

    light = picture.convert('L')
    if grain is not None:
        light = ImageChops.add(light, grain.convert('L'), scale=1, offset=-128)
    if pale:
        return ImageOps.colorize(light, '#494c4c', '#f8f8ed', blackpoint=20, whitepoint=135)
    charcoal = ImageOps.colorize(light, '#171c1e', '#e4e3d4', blackpoint=29, whitepoint=157)
    ink = ImageOps.colorize(light, '#361d20', '#bd4c3e', blackpoint=25, whitepoint=182)
    return Image.composite(ink, charcoal, material_mask.convert('L'))
