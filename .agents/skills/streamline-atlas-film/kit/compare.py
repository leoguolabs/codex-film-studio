"""Exhaustively decode frame style and movement. Pair within the same editorial function."""

from pathlib import Path
import argparse, csv, hashlib, json
import cv2
import numpy as np
from PIL import Image, ImageDraw

cv2.setNumThreads(1)
FEATURES = [
    "L",
    "R",
    "G",
    "B",
    "contrast",
    "edges",
    "fine_ink",
    "ochre_red",
    "paper",
    "motion",
    "local_motion",
    "ink_coherence",
    "flow_pixels",
    "flow_along_ink",
    "upper_lower_ink_ratio",
]


def moving_ink(gray, previous):
    # Local tensor on the film interior, excluding most subtitles and border.
    v = cv2.resize(gray, (240, 135), interpolation=cv2.INTER_AREA)[8:117, 7:233].copy()
    gx = cv2.Sobel(v, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(v, cv2.CV_32F, 0, 1, ksize=3)
    xx, yy, xy = [cv2.GaussianBlur(a, (0, 0), 2.1) for a in [gx * gx, gy * gy, gx * gy]]
    energy = xx + yy
    coherent = np.sqrt((xx - yy) ** 2 + 4 * xy**2) / (energy + 1.0)
    use = energy > np.percentile(energy, 45)
    ratio = (np.mean(np.sqrt(energy[:32])) + 1) / (np.mean(np.sqrt(energy[-32:])) + 1)
    if previous is None:
        return [np.mean(coherent[use]), 0, 0, ratio]
    prev = cv2.resize(previous, (240, 135), interpolation=cv2.INTER_AREA)[
        8:117, 7:233
    ].copy()
    flow = cv2.calcOpticalFlowFarneback(prev, v, None, 0.5, 2, 11, 2, 5, 1.1, 0)
    velocity = np.linalg.norm(flow, axis=2)
    visible = use & (velocity > 0.085) & (coherent > 0.4)
    # Alignment is a screen-space diagnostic. Camera motion contributes too.
    tangent = 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2
    along = np.abs(
        flow[:, :, 0] * np.cos(tangent) + flow[:, :, 1] * np.sin(tangent)
    ) / (velocity + 0.00001)
    return [
        np.mean(coherent[use]),
        np.percentile(velocity[use], 75),
        np.mean(along[visible]) if visible.any() else 0.0,
        ratio,
    ]


def rows(path):
    return list(csv.DictReader(path.open()))


def scan(movie, out):
    out.mkdir(parents=True, exist_ok=True)
    (out / "sheets").mkdir(exist_ok=True)
    cap = cv2.VideoCapture(str(movie))
    fps = cap.get(cv2.CAP_PROP_FPS)
    count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    previous = None
    frames = []
    samples = []
    sample_indices = set(np.linspace(0, count - 1, min(10, count), dtype=int))
    for i in range(count + 1):
        ret, full = cap.read()
        if not ret:
            break
        small = cv2.resize(full, (480, 270), interpolation=cv2.INTER_AREA)
        b, g, r = cv2.split(small.astype("float32"))
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        high = cv2.absdiff(gray, cv2.GaussianBlur(gray, (0, 0), 1.5)).mean()
        motion = (
            np.zeros_like(gray) if previous is None else cv2.absdiff(gray, previous)
        )
        vals = [
            gray.mean(),
            r.mean(),
            g.mean(),
            b.mean(),
            gray.std(),
            (cv2.Canny(gray, 35, 85) > 0).mean(),
            high,
            ((r - g > 29) & (g - b > 8) & (r > 100)).mean(),
            ((gray > 170) & (gray < 245)).mean(),
            motion.mean(),
            np.percentile(motion, 95),
        ]
        vals += moving_ink(gray, previous)
        frames.append(
            dict(
                frame=i,
                time=round(i / fps, 6),
                **{k: round(float(v), 5) for k, v in zip(FEATURES, vals)},
            )
        )
        previous = gray
        if i % 100 == 0:
            sheet = Image.new("RGB", (960, 640), "#f1e4c7")
            draw = ImageDraw.Draw(sheet)
        tile = Image.fromarray(
            cv2.cvtColor(
                cv2.resize(small, (96, 54), interpolation=cv2.INTER_AREA),
                cv2.COLOR_BGR2RGB,
            )
        )
        x = i % 10 * 96
        y = i % 100 // 10 * 64
        sheet.paste(tile, (x, y))
        draw.text((x + 1, y + 53), str(i), fill="black")
        if i % 100 == 99 or i == count - 1:
            sheet.save(out / "sheets" / f"{i // 100:03}.jpg", quality=88)
        if i in sample_indices:
            samples.append((i, small.copy()))
    cap.release()
    assert len(frames) == count, (len(frames), count)
    with (out / "frames.csv").open("w") as f:
        w = csv.DictWriter(f, frames[0])
        w.writeheader()
        w.writerows(frames)
    sheet = Image.new("RGB", (960, ((len(samples) + 1) // 2) * 290), "#eddfbf")
    d = ImageDraw.Draw(sheet)
    for j, (i, sm) in enumerate(samples):
        x = j % 2 * 480
        y = j // 2 * 290
        sheet.paste(Image.fromarray(cv2.cvtColor(sm, cv2.COLOR_BGR2RGB)), (x, y))
        d.text((x + 6, y + 270), f"Frame {i:04}   {i / fps:.2f} s", fill="black")
    sheet.save(out / "overview.jpg", quality=93)
    (out / "scan.json").write_text(
        json.dumps(
            dict(
                file=movie.name,
                width=width,
                height=height,
                frames=count,
                fps=fps,
                sha256=hashlib.file_digest(movie.open("rb"), "sha256").hexdigest(),
            ),
            indent=2,
        )
    )


def pair(refdir, newdir, out, roles):
    out.mkdir(exist_ok=True, parents=True)
    aa, bb = [rows(p / "frames.csv") for p in (refdir, newdir)]
    A, B = [
        np.array([[float(r[k]) for k in FEATURES] for r in table]) for table in (aa, bb)
    ]
    scales = np.maximum(
        np.std(A, axis=0),
        [6, 6, 6, 6, 4, 0.025, 1, 0.03, 0.06, 1, 5, 0.065, 0.30, 0.12, 0.19],
    )
    runs = json.loads(roles.read_text())
    # Map narratively associated shots in both directions by normalised phase.
    for left, right, name, direction in [
        (A, B, "reference-to-film", 0),
        (B, A, "film-to-reference", 1),
    ]:
        table = []
        for i, row in enumerate(left):
            key = "ref" if direction == 0 else "new"
            other = "new" if direction == 0 else "ref"
            candidates = [s for s in runs if s[key][0] <= i < s[key][1]]
            assert candidates, (name, i)
            choices = []
            for shot in candidates:
                a, b = shot[key]
                c, d = shot[other]
                j = round(c + (d - c - 1) * (i - a) / max(1, b - a - 1))
                diff = row - right[j]
                choices.append((np.mean(np.abs(diff / scales)), j, shot["role"], diff))
            distance, j, role, diff = min(choices, key=lambda c: c[0])
            table.append(
                dict(
                    frame=i,
                    paired_frame=j,
                    role=role,
                    mean_scaled_difference=round(distance, 5),
                    **{f"delta_{k}": round(v, 5) for k, v in zip(FEATURES, diff)},
                )
            )
        with (out / f"{name}.csv").open("w") as f:
            w = csv.DictWriter(f, table[0])
            w.writeheader()
            w.writerows(table)
    (out / "feature-medians.json").write_text(
        json.dumps(
            {
                k: dict(zip(FEATURES, np.round(np.median(arr, axis=0), 4)))
                for k, arr in [("reference", A), ("new", B)]
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    import sys

    if sys.argv[1] == "scan":
        scan(*map(Path, sys.argv[2:]))
    else:
        pair(*map(Path, sys.argv[2:]))
