"""Compose one real-time event on a 1920 by 1080 programme raster."""

from functools import lru_cache
from pathlib import Path
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
BG, PLATE, LINE = "#06080a", "#0b0e11", "#30363a"
INK, DIM, ORANGE, RED = "#f2f5f7", "#909a9f", "#ff5b1f", "#ff3b30"
FONTS = Path(__file__).resolve().parents[1] / "fonts"
FACES = {
    "clock": "BarlowCondensed-SemiBold",
    "bold": "Barlow-Bold",
    "sans": "Barlow-Medium",
    "mono": "IBMPlexMono-Regular",
}
FULL = (0, 0, W, H)
TOP = (24, 24, 1872, 840)
LEFT = (24, 24, 1240, 840)
RIGHT = (1272, 24, 624, 840)
R1, R2 = (1272, 24, 624, 412), (1272, 444, 624, 420)
RAIL = {"clock": (24, 872, 656, 184), "tx": (688, 872, 1208, 184)}
BEATS = {
    "split": 2.5,
    "photo": 5.26,
    "data": 7.4,
    "evidence": 13.1,
    "detail": 19.6,
    "grid": 22.42,
    "feed1": 23.1,
    "feed2": 24.22,
    "feed3": 25.24,
    "zero": 32.5,
    "cut1": 36.36,
    "cut2": 39.5,
    "reopen": 42,
    "swap": 51.3,
    "close": 54,
}


def limit(n, a=0.0, b=1.0):
    return max(a, min(b, n))


def ease(n):
    x = limit(n)
    return x * x * (3 - 2 * x)


def boxmix(a, b, u):
    return tuple(round(x + (y - x) * u) for x, y in zip(a, b))


def grid(col, row, span=1):
    return (24 + 627 * col, 24 + 347 * row, 618 + (span - 1) * 627, 338)


@lru_cache(maxsize=512)
def font(face, size):
    return ImageFont.truetype(str(FONTS / (FACES[face] + ".ttf")), max(5, int(size)))


def put(d, x, y, s, face, size, color=INK, maxw=None, center=False):
    s = str(s)
    f = font(face, size)
    if maxw is not None and s:
        length = f.getlength(s)
        if length > maxw:
            f = font(face, max(5, math.floor(size * maxw / length)))
    d.text((round(x), round(y)), s, fill=color, font=f, anchor="ms" if center else "ls")
    return f.getlength(s)


def tracked(d, x, y, s, size, space, color):
    f = font("clock", size)
    for ch in s:
        d.text((x, y), ch, fill=color, font=f, anchor="ls")
        x += f.getlength(ch) + space


def chip(d, x, y, code, label):
    a = font("mono", 15).getlength(code)
    w = round(51 + a + font("bold", 19).getlength(label))
    d.rectangle((x, y, x + w, y + 32), fill=BG)
    d.rectangle((x + 12, y + 12, x + 19, y + 19), fill=ORANGE)
    put(d, x + 29, y + 22, code, "mono", 15, ORANGE)
    put(d, x + 40 + a, y + 23, label, "bold", 19)
    return w


def badge(d, x, y, label):
    w = round(font("mono", 14).getlength(label)) + 34
    d.rectangle((x, y, x + w, y + 27), fill=BG)
    live = "SYNC" in label or "REAL TIME" in label
    d.ellipse(
        (x + 9, y + 9, x + 17, y + 17),
        outline=ORANGE if live else DIM,
        fill=ORANGE if live else None,
        width=2,
    )
    put(d, x + 25, y + 19, label, "mono", 14, ORANGE if live else DIM)


@lru_cache(maxsize=80)
def vignette(w, h):
    y, x = np.ogrid[-1 : 1 : complex(h), -1 : 1 : complex(w)]
    shade = np.clip((x * x + y * y - 0.44) * 0.155, 0, 0.34)
    return Image.fromarray((shade * 255).astype("uint8"))


def shade(im, xy, w, h, opacity, vertical=False):
    if w < 2 or h < 2 or opacity <= 0:
        return
    ramp = (
        np.linspace(0, opacity, h)[:, None]
        if vertical
        else np.linspace(opacity, 0, w)[None, :]
    )
    mask = Image.fromarray((255 * ramp).astype("uint8")).resize((w, h))
    im.paste(BG, (xy[0], xy[1], xy[0] + w, xy[1] + h), mask)


class Source:
    def __init__(self, path):
        self.path = path
        self.index = -1
        self.cap = None
        if path.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".tif", ".bmp"):
            self.frame = np.asarray(Image.open(path).convert("RGB"))
        else:
            self.cap = cv2.VideoCapture(str(path))
            if not self.cap.isOpened():
                raise ValueError(f"Cannot open input {path}")
            self.rate = self.cap.get(cv2.CAP_PROP_FPS)
            self.frames = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
            self.frame = None

    def at(self, second):
        if self.cap is None:
            return self.frame
        i = math.floor(second * self.rate + 1e-5)
        if i < 0 or i >= self.frames:
            raise ValueError(f"Input outside source at {second:.3f}s in {self.path}")
        if self.index != i:
            if i != self.index + 1:
                self.cap.set(cv2.CAP_PROP_POS_FRAMES, i)
            ok, pix = self.cap.read()
            if not ok:
                raise IOError(f"Undecodable frame {i} in {self.path}")
            self.frame = cv2.cvtColor(pix, cv2.COLOR_BGR2RGB)
            self.index = i
        return self.frame


def picture(a, spec, w, h, t):
    raw_h, raw_w = a.shape[:2]
    aperture = spec.get("crop", (0, 0, 1, 1))
    for mark, region in spec.get("crop_keys", []):
        if t >= mark:
            aperture = region
    x0, y0, x1, y1 = aperture
    a = a[round(raw_h * y0) : round(raw_h * y1), round(raw_w * x0) : round(raw_w * x1)]
    sh, sw = a.shape[:2]
    if spec.get("contain"):
        k = min(w / sw, h / sh)
        dw, dh = max(1, round(sw * k)), max(1, round(sh * k))
        plate = Image.new("RGB", (w, h), PLATE)
        plate.paste(
            Image.fromarray(cv2.resize(a, (dw, dh))), ((w - dw) // 2, (h - dh) // 2)
        )
        return plate
    x, y = spec.get("focus", (0.5, 0.5))
    z = spec.get("zoom", 1.0)
    keys = spec.get("focus_keys", [])
    if keys:
        for n in range(1, len(keys)):
            if t <= keys[n][0]:
                left, right = keys[n - 1], keys[n]
                u = limit((t - left[0]) / (right[0] - left[0]))
                x, y, z = [v + (q - v) * u for v, q in zip(left[1:], right[1:])]
                break
        else:
            x, y, z = keys[-1][1:]
    cw = max(1, round(min(sw, sh * w / h) / z))
    ch = max(1, round(min(sh, sw * h / w) / z))
    lx = round(limit(x * sw - cw / 2, 0, sw - cw))
    ly = round(limit(y * sh - ch / 2, 0, sh - ch))
    return Image.fromarray(
        cv2.resize(
            a[ly : ly + ch, lx : lx + cw], (w, h), interpolation=cv2.INTER_LINEAR
        )
    )


def layouts(b):
    g = {
        "main": grid(1, 0),
        "detail": grid(2, 0),
        "clock": grid(1, 1),
        "check": grid(2, 1),
        "tx": grid(1, 2, 2),
    }
    feed1 = {**g, "alternate": grid(0, 0)}
    feed2 = {**feed1, "wide": grid(0, 1)}
    feed3 = {**feed2, "side": grid(0, 2)}
    return [
        (0, {"main": TOP}),
        (b["split"], {"main": LEFT, "side": RIGHT}),
        (b["photo"], {"main": LEFT, "side": R1, "photo": R2}),
        (
            b["data"],
            {
                "main": (24, 24, 1240, 560),
                "bars": (24, 592, 1240, 272),
                "side": R1,
                "photo": R2,
            },
        ),
        (b["evidence"], {"main": LEFT, "check": R1, "document": R2}),
        (b["detail"], {"main": LEFT, "check": R1, "detail": R2}),
        (b["grid"], g),
        (b["feed1"], feed1),
        (b["feed2"], feed2),
        (b["feed3"], feed3),
        (b["zero"], {"hero": FULL}),
        (b["cut1"], {"after": FULL}),
        (b["cut2"], {"wide": FULL}),
        (b["reopen"], {"after": LEFT, "detail": R1, "next": R2}),
        (b["swap"], {"wide": LEFT, "detail": R1, "next": R2}),
        (b["close"], {"final": FULL}),
    ]


class Programme:
    def __init__(self, root, c):
        self.root, self.c = root, c
        self.zero = float(c.get("zero", 32.5))
        self.duration = float(c.get("duration", 59.5))
        self.b = {
            k: (
                v / 32.5 * self.zero
                if v <= 32.5
                else self.zero + (v - 32.5) * (self.duration - self.zero) / 27
            )
            for k, v in BEATS.items()
        }
        self.b.update(c.get("beats", {}))
        self.lays = layouts(self.b)
        if any(n[0] <= p[0] for p, n in zip(self.lays, self.lays[1:])):
            raise ValueError("Beats must increase")
        self.sources = {}
        self.marks = {
            k: Image.open(root / spec["source_mark"]).convert("RGBA")
            for k, spec in c["views"].items()
            if spec.get("source_mark")
        }
        for spec in [*c["views"].values(), {"path": c["document"]["image"]}]:
            path = spec["path"]
            if path not in self.sources:
                self.sources[path] = Source(root / path)

    def clock(self, im, rect, t):
        x, y, w, h = rect
        m = t - self.zero
        post = m >= 0
        d = ImageDraw.Draw(im)
        ink = BG if post else INK
        acc = BG if post else ORANGE
        dim = "#672b17" if post else DIM
        base = ORANGE if post else PLATE
        if 0 <= m < 1:
            u = 0.82 * math.exp(-6 * m)
            base = tuple(round(a + (255 - a) * u) for a in (255, 91, 31))
        d.rectangle(
            (x, y, x + w - 1, y + h - 1), fill=base, outline=ORANGE if post else LINE
        )
        put(
            d, x + 20, y + 31, "EVENT ELAPSED" if post else "COUNTDOWN", "mono", 15, dim
        )
        phases = self.c["phases"]
        times = self.c["phase_times"]
        active = max((i for i, v in enumerate(times) if t >= v), default=0)
        rx = x + w - 18
        for i in reversed(range(len(phases))):
            tag = phases[i].upper()
            pw = font("mono", 12).getlength(tag) + 24
            d.rectangle(
                (rx - pw, y + 10, rx, y + 36),
                fill=acc if i == active else ("#da4e1d" if post else "#20252a"),
            )
            put(
                d,
                rx - pw / 2,
                y + 28,
                tag,
                "mono",
                12,
                ORANGE if post and i == active else (BG if i == active else dim),
                center=True,
            )
            rx -= pw + 5
        tenth = abs(round(m * FPS)) // 3
        sec = tenth // 10
        frac = tenth % 10
        fs = min(132, round((h - 70) * 0.92), round(w * 0.2))
        basey = y + 44 + round(fs * 0.98 + max(0, h - 64 - fs * 1.05) * 0.45)
        px = (
            x
            + 20
            + put(
                d, x + 20, basey, "T+" if post else "T−", "clock", int(fs * 0.85), acc
            )
            + 6
        )
        sub = abs(m) % 1
        since = sub if post else 1 - sub
        drop = round(-14 * (1 - ease(since / 0.12)) * fs / 132)
        px += put(
            d, px, basey + drop, f"{sec // 60:02d}:{sec % 60:02d}", "clock", fs, ink
        )
        put(d, px + 7, basey, "." + str(frac), "clock", int(fs * 0.41), dim)
        bw = (w - 40 - 36) / 10
        yy = min(basey + 14, y + h - 12)
        active_ticks = frac + 1 if post else math.ceil((1 - sub) * 10 - 1e-5)
        for i in range(10):
            xx = x + 20 + i * (bw + 4)
            d.rectangle(
                (xx, yy, xx + bw, yy + 5),
                fill=acc if i < active_ticks else ("#d14817" if post else "#24292c"),
            )

    def transcript(self, im, r, t, overlay):
        x, y, w, h = r
        if overlay:
            mask = Image.new("L", (w, h), 214)
            im.paste(PLATE, (x, y, x + w, y + h), mask)
        else:
            ImageDraw.Draw(im).rectangle((x, y, x + w - 1, y + h - 1), fill=PLATE)
        d = ImageDraw.Draw(im)
        d.rectangle((x, y, x + w - 1, y + h - 1), outline=LINE)
        cue = next(
            (a for a in self.c["cues"] if a["start"] <= t < a.get("hold", a["end"])),
            None,
        )
        d.ellipse(
            (x + 20, y + 20, x + 30, y + 30),
            fill=RED if cue and t < cue["end"] else DIM,
        )
        put(
            d,
            x + 42,
            y + 32,
            (cue or {}).get("speaker", "COMMS").upper(),
            "mono",
            16,
            DIM,
        )
        lab = "LIVE TRANSCRIPT"
        put(
            d,
            x + w - 20 - font("mono", 14).getlength(lab),
            y + 31,
            lab,
            "mono",
            14,
            DIM,
        )
        if not cue:
            return
        words = cue.get("words", [])
        current = " ".join(str(word) for word, st in words if st <= t)
        if not words:
            current = cue["text"]
        ey = y + 82 + (h - 184) * 0.28
        sz = 34 if h > 200 else 30
        # Measure the complete line once so incoming words cannot resize previous words.
        total = font("sans", sz).getlength(cue["text"])
        sz = min(sz, int(sz * (w - 75) / max(1, total)))
        end = x + 24 + put(d, x + 24, ey, current, "sans", sz)
        d.rectangle((end + 4, ey - 22, end + 13, ey + 3), fill=ORANGE)
        caption = cue["caption"]
        for mark, phrase in cue.get("caption_edits", []):
            if t >= mark:
                caption = phrase
        put(
            d,
            x + 24,
            y + h - 29 - (h - 184) * 0.17,
            caption,
            "bold",
            55 if h > 200 else 48,
            INK,
            w - 52,
        )

    def evidence(self, kind, w, h, t):
        c = self.c
        m = t - self.zero
        im = Image.new("RGB", (w, h), PLATE)
        d = ImageDraw.Draw(im)
        if kind == "bars":
            section = c["comparison"]
            chip(d, 12, 12, "DATA", section["title"].upper())
            rows = section["rows"]
            mx = max(abs(r[1]) for r in rows) or 1
            start = self.b["data"]
            for i, (name, value, unit) in enumerate(rows):
                yy = round(h * (0.44 + i * 0.29))
                put(d, 25, yy + 8, name, "bold", 26, INK, int(w * 0.20) - 37)
                left = round(w * 0.215)
                length = (
                    (w * 0.63) * (abs(value) / mx) * ease((t - start - 0.12 * i) / 0.65)
                )
                d.rectangle(
                    (left, yy - 22, left + length, yy + 17),
                    fill=ORANGE if i == 0 else "#596167",
                )
                put(
                    d,
                    left + length + 12,
                    yy + 8,
                    f"{value:g} {unit}",
                    "clock",
                    28,
                    INK,
                    max(1, w - left - length - 18),
                )
        if kind == "check":
            chip(d, 12, 12, "LIST", c.get("check_title", "EVENT MILESTONES"))
            rows = c["checklist"]
            step = min(52, (h - 70) / max(len(rows), 1))
            for i, (when, name) in enumerate(rows):
                yy = 58 + i * step
                on = m >= when
                d.line((14, yy + step - 3, w - 14, yy + step - 3), fill="#1a1e22")
                d.rectangle(
                    (21, yy + 2, 39, yy + 20),
                    outline=ORANGE if on else DIM,
                    fill=ORANGE if on else PLATE,
                    width=2,
                )
                if on:
                    d.line((24, yy + 11, 28, yy + 15, 36, yy + 6), fill=BG, width=2)
                put(
                    d, 53, yy + 18, f"T{when:+05.1f}", "mono", 17, ORANGE if on else DIM
                )
                put(
                    d,
                    139,
                    yy + 19,
                    name,
                    "bold",
                    23,
                    INK if on else DIM,
                    max(1, w - 154),
                )
        if kind == "document":
            spec = c["document"]
            band = round(h * 0.72)
            img = self.sources[spec["image"]].at(0)
            mode = next(
                (v for v in reversed(spec.get("windows", [])) if t >= v[0]), None
            )
            body = {"contain": spec.get("contain", False)}
            if mode:
                body.update({"crop": mode[1]})
            im.paste(picture(img, body, w, band, t), (0, 0))
            chip(d, 12, 12, "DOC", spec["label"])
            d.rectangle((0, band, 5, h), fill=ORANGE)
            note = spec["notes"][
                min(len(spec["notes"]) - 1, int(t >= self.b["evidence"] + 3.35))
            ]
            put(d, 24, band + (h - band) * 0.60, note, "bold", 36, INK, w - 46)
        if kind == "next":
            spec = c["next"]
            target = spec["target"]
            chip(d, 12, 12, "NEXT", spec["title"])
            lx, rx = 35, w - 45
            ya, yb = h * 0.53, h * 0.20

            def point(u):
                return (
                    lx + (rx - lx) * u,
                    ya - (ya - yb) * (1 - math.cos(math.pi * u)) * 0.5,
                )

            p = limit(m / max(target, 0.01))
            for j in range(60):
                if j / 60 <= p or j % 2 == 0:
                    d.line(
                        (point(j / 60), point((j + 1) / 60)),
                        fill=ORANGE if j / 60 < p else DIM,
                        width=2,
                    )
            for u, r, col in ((1, 6, DIM), (p, 7, ORANGE)):
                xx, yy = point(u)
                d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=col)
            put(d, 24, h - 124, spec["label"], "mono", 15, DIM, w * 0.55)
            rem = round(abs(target - m))
            sign = "−" if m < target else "+"
            put(d, 22, h - 38, f"{sign}{rem // 60}:{rem % 60:02d}", "clock", 76)
            put(d, 24, h - 13, f"EVENT T+{target:g} S", "mono", 14, ORANGE)
            for i, (when, name) in enumerate(spec["rows"][:3]):
                yy = h - 116 + i * 34
                xx = int(w * 0.55)
                on = m >= when
                d.rectangle(
                    (xx, yy, xx + 15, yy + 15),
                    outline=ORANGE if on else DIM,
                    fill=ORANGE if on else PLATE,
                )
                put(
                    d,
                    xx + 24,
                    yy + 14,
                    name,
                    "bold",
                    18,
                    INK if on else DIM,
                    w - xx - 33,
                )
        return im

    def tile(self, key, r, t, showchrome=True):
        x, y, w, h = r
        if key not in self.c["views"]:
            return self.evidence(key, w, h, t)
        sp = self.c["views"][key]
        pix = self.sources[sp["path"]].at(t + sp.get("offset", 0))
        im = picture(pix, sp, w, h, t)
        if r != FULL:
            im.paste("#000000", (0, 0, w, h), vignette(w, h))
        if showchrome:
            d = ImageDraw.Draw(im)
            top = 24 if r == FULL else 12
            left = top
            if r != FULL:
                d.rectangle((0, 0, w - 1, h - 1), outline=LINE, width=1)
            cw = chip(d, left, top, sp["code"], sp["label"])
            if sp.get("sync"):
                bw = round(font("mono", 14).getlength(sp["sync"])) + 34
                bx = left + cw + 10 if r == FULL else w - bw - 12
                by = top + 2 if bx > left + cw + 4 else h - 41
                badge(d, bx, by, sp["sync"])
            if key in self.marks and w > 400 and h > 120:
                mark = self.marks[key]
                im.paste(mark, (w - mark.width - 12, 46), mark)
            if key == "photo" and sp.get("people"):
                for i, (anchor, name) in enumerate(sp["people"]):
                    if t < self.b["photo"] + 0.2 + i * 0.15:
                        continue
                    cx = round(w * anchor)
                    by = h - 15
                    half = round(font("mono", 13).getlength(name) / 2) + 6
                    d.line((cx, by - 38, cx, by - 19), fill=ORANGE, width=1)
                    d.rectangle((cx - half, by - 18, cx + half, by + 3), fill=BG)
                    put(d, cx, by - 2, name, "mono", 13, INK, center=True)
            if sp.get("annotation"):
                put(d, 18, h - 18, sp["annotation"], "mono", 15, INK, w - 38)
        if key == "main":
            d = ImageDraw.Draw(im)
            for a, b, label in self.c["flags"]:
                if a <= t < b:
                    ww = min(w - 22, font("bold", 23).getlength(label) + 40)
                    yy = h - 53
                    d.rectangle((0, yy, ww, h - 8), fill=ORANGE)
                    put(d, 16, h - 22, label, "bold", 23, BG, ww - 25)
        return im

    def title(self, im, t, closing):
        c = self.c
        d = ImageDraw.Draw(im)
        if closing:
            start = self.b["close"]
            a = ease((t - start) / 0.45)
            x = 120
            shade(im, (0, 0), 1450, 864, 0.88 * a)
            items = [
                (0, c["title"], "bold", 112, 328, INK),
                (0.12, c["deck"].upper(), "clock", 40, 391, INK),
                (0.30, "LIVE COUNTDOWN SPLIT-SCREEN", "bold", 32, 498, INK),
                (0.40, c["location"], "sans", 25, 552, ORANGE),
                (0.5, c["credit"], "mono", 19, 615, DIM),
            ]
            for delay, s, f, size, yy, color in items:
                k = ease((t - start - delay) / 0.34)
                if k:
                    buf = Image.new("RGBA", (1430, 150))
                    draw = ImageDraw.Draw(buf)
                    put(draw, 0, 121, s, f, size, color, 1370)
                    crop = buf.crop((0, 0, max(1, int(k * 1430)), 150))
                    im.paste(crop, (int(x - 35 * (1 - k)), yy - 121), crop)
            if a:
                d.rectangle((x, 432, x + 420 * a, 435), fill=ORANGE)
        else:
            a = ease((t - 0.42) / 0.42) * (1 - ease((t - 6.36) / 0.5))
            if not a:
                return
            y = 513
            x = 71
            shade(im, (24, y), 1110, 313, 0.72 * a)
            cut = Image.new("RGBA", (1110, 310))
            z = ImageDraw.Draw(cut)
            z.rectangle((0, 40, 6, 174), fill=ORANGE)
            put(z, 27, 130, c["title"], "bold", 94, INK, 995)
            deck = c["deck"].upper()
            if len(deck) < 44:
                tracked(z, 30, 168, deck, 27, 4, ORANGE)
            else:
                put(z, 30, 168, deck, "clock", 29, ORANGE, 965)
            if t > 0.94:
                put(z, 30, 232, c["location"], "sans", 25, INK, 975)
            if t > 1.14:
                put(
                    z,
                    30,
                    262,
                    c.get("origin", "DOCUMENTARY FEED  /  REAL TIME"),
                    "mono",
                    16,
                    DIM,
                    965,
                )
            cut = cut.crop((0, 0, max(1, round(a * 1110)), 310))
            im.paste(cut, (x, y), cut)

    def frame(self, t):
        i = max(j for j, (s, _) in enumerate(self.lays) if t >= s)
        s, now = self.lays[i]
        prev = self.lays[max(0, i - 1)][1]
        merge = i == 10
        k = 1 if i in (0, 11, 12) else ease((t - s) / (0.42 if merge else 0.34))
        im = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(im)
        if 6 <= i <= 9:
            for col, row in ((0, 0), (0, 1), (0, 2)):
                x, y, w, h = grid(col, row)
                d.rectangle((x, y, x + w - 1, y + h - 1), fill=PLATE, outline=LINE)
                put(
                    d,
                    x + w / 2,
                    y + h / 2,
                    "○  AWAITING FEED   /   STANDBY",
                    "mono",
                    16,
                    DIM,
                    center=True,
                )
        if merge:
            im = self.tile("hero", FULL, t, k >= 1)
        # A new camera or paper feed may cover its predecessor in the very same socket.
        replacement_rects = {r for key, r in now.items() if key not in prev}
        for key in dict.fromkeys([*prev, *now]):
            if key in RAIL or (merge and key == "hero"):
                continue
            old, new = prev.get(key), now.get(key)
            if merge and k < 1 and old:
                col = round((old[0] - 24) / 627)
                row = round((old[1] - 24) / 347)
                r = boxmix(old, (640 * col, 360 * row, 640, 360), k)
                tile = self.tile(key, r, t, k < 0.45)
                im.paste(tile, r[:2], Image.new("L", tile.size, round((1 - k) * 255)))
                continue
            if new is None and (k >= 1 or merge):
                continue
            if new and old:
                r = boxmix(old, new, k)
            elif new:
                r = boxmix((new[0], new[1], 0, new[3]), new, k)
            elif old in replacement_rects:
                r = old
            else:
                r = boxmix(old, (old[0], old[1], 0, old[3]), k)
            if r[2] < 3:
                continue
            # Reveal a full target plate through a moving edge. Scale stable cells only as their geometry moves.
            base = new if new and not old else (old if old and not new else r)
            tile = self.tile(key, base, t)
            if base != r:
                tile = tile.crop((0, 0, r[2], r[3]))
            im.paste(tile, r[:2])
            if new and not old and i > 0 and k < 1 and r[2] > 12:
                d = ImageDraw.Draw(im)
                d.rectangle(
                    (r[0], r[1], r[0] + r[2] - 1, r[1] + r[3] - 1),
                    outline=ORANGE,
                    width=2,
                )
        if merge and 0 <= t - self.zero < 0.9:
            alpha = round(202 * math.exp(-9 * (t - self.zero)))
            if alpha:
                im.paste("#fff8ec", (0, 0, W, H), Image.new("L", (W, H), alpha))
        if i in (10, 11, 12, 15):
            shade(im, (0, 745), W, 335, 0.73, True)
        if t < 6.9:
            self.title(im, t, False)
        if i == 15:
            self.title(im, t, True)
        # The two instruments are physical panels which slide between the rail and the grid.
        for key, rail in RAIL.items():
            u = ease((t - s - 0.12) / 0.4) if merge else k
            r = boxmix(prev.get(key, rail), now.get(key, rail), u)
            if key == "clock":
                self.clock(im, r, t)
            else:
                self.transcript(im, r, t, t >= self.zero and i not in (13, 14))
        return im
