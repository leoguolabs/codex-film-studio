"""Decode every frame in display order; pair by editorial function and within-shot progress."""

import argparse, csv, json
from pathlib import Path
import cv2
import numpy as np

R = None
METRICS = [
    "luma",
    "mask_green",
    "dark",
    "plated_gold",
    "silk",
    "edge",
    "motion",
    "contrast",
    "glow",
    "green_luma",
]


def metrics(file, name):
    cap = cv2.VideoCapture(str(file))
    declared = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    out = []
    last = None
    fps = cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or fps <= 0:
        raise ValueError(f"Unable to open a timed video stream in {file}")
    while True:
        ok, im = cap.read()
        if not ok:
            break
        mini = cv2.resize(im, (320, 180), interpolation=cv2.INTER_AREA)
        a = mini.astype(np.float32)
        b, g, r = cv2.split(a)
        y = cv2.cvtColor(mini, cv2.COLOR_BGR2GRAY)
        mask = (g > r * 1.13) & (g > b * 1.15) & (g > 35)
        gold = (r > g * 1.04) & (g > b * 1.25) & (r > 95)
        silk = (r > 160) & (g > 160) & (b > 140) & (a.max(2) - a.min(2) < 43)
        edge = cv2.Canny(y, 32, 78) > 0
        motion = 0 if last is None else cv2.absdiff(last, y).mean() / 255
        out.append(
            [
                float(k)
                for k in [
                    y.mean() / 255,
                    mask.mean(),
                    (y < 35).mean(),
                    gold.mean(),
                    silk.mean(),
                    edge.mean(),
                    motion,
                    y.std() / 255,
                    (y > 223).mean(),
                    y[mask].mean() / 255 if mask.any() else 0,
                ]
            ]
        )
        last = y
    cap.release()
    if len(out) != declared:
        raise ValueError((file, declared, len(out)))
    with (R / (name + "-metrics.csv")).open("w") as f:
        w = csv.writer(f)
        w.writerow(["frame", "time", *METRICS])
        for i, row in enumerate(out):
            w.writerow([i, "%.4f" % (i / fps), *[round(v, 6) for v in row]])
    return np.array(out), fps


def compare(source_data, film_data, ranges, prefix):
    ref, source_fps = source_data
    film, film_fps = film_data

    def ix(sec, n, rate):
        return n if sec is None else min(n, round(sec * rate))

    if ranges[0][1] != 0 or ranges[0][3] != 0:
        raise ValueError("starting endpoint")
    rows = []
    bounds = []
    for role, r0, r1, f0, f1 in ranges:
        bounds.append(
            (
                role,
                ix(r0, len(ref), source_fps),
                ix(r1, len(ref), source_fps),
                ix(f0, len(film), film_fps),
                ix(f1, len(film), film_fps),
            )
        )
    if any(r1 <= r0 or f1 <= f0 for _, r0, r1, f0, f1 in bounds):
        raise ValueError(
            "Each matched role must contain at least one frame in both sources."
        )
    if (
        any(a[2] != b[1] or a[4] != b[3] for a, b in zip(bounds, bounds[1:]))
        or bounds[-1][2] != len(ref)
        or bounds[-1][4] != len(film)
    ):
        raise ValueError("incomplete mapping")
    weights = np.array([1.4, 0.5, 0.5, 0.7, 0.7, 1.8, 1.5, 1, 0.8, 1])
    with (R / (prefix + "-pairs.csv")).open("w") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "direction",
                "shot",
                "source_frame",
                "film_frame",
                "weighted_absolute_difference",
                *["delta_" + k for k in METRICS],
            ]
        )
        for rev in [False, True]:
            for role, r0, r1, f0, f1 in bounds:
                a, b = (f0, f1) if rev else (r0, r1)
                c, d = (r0, r1) if rev else (f0, f1)
                for i in range(a, b):
                    j = round(c + (i - a) * (d - c - 1) / max(1, b - a - 1))
                    r, q = (j, i) if rev else (i, j)
                    delta = film[q] - ref[r]
                    distance = np.average(np.abs(delta), weights=weights)
                    w.writerow(
                        [
                            "film-to-source" if rev else "source-to-film",
                            role,
                            r,
                            q,
                            round(distance, 6),
                            *np.round(delta, 6),
                        ]
                    )
                    if rev:
                        rows.append((distance, r, q, role))
    report = {
        "reference_fps": source_fps,
        "film_fps": film_fps,
        "reference_frames": len(ref),
        "film_frames": len(film),
        "bidirectional_pairs": len(ref) + len(film),
        "metrics": METRICS,
        "source_median": dict(zip(METRICS, np.round(np.median(ref, axis=0), 4))),
        "film_median": dict(zip(METRICS, np.round(np.median(film, axis=0), 4))),
        "role_mapping_inclusive_exclusive": bounds,
        "roles": [],
    }
    for role, r0, r1, f0, f1 in bounds:
        rank = sorted([x for x in rows if x[3] == role], reverse=True)
        report["roles"].append(
            {
                "role": role,
                "worst_pair": list(rank[0][1:3]),
                "median_difference": round(float(np.median([x[0] for x in rank])), 5),
                "p95_difference": round(
                    float(np.percentile([x[0] for x in rank], 95)), 5
                ),
            }
        )
    (R / (prefix + "-summary.json")).write_text(json.dumps(report, indent=2))
    return report


def take(c, n, w):
    c.set(cv2.CAP_PROP_POS_FRAMES, n)
    ok, im = c.read()
    if not ok:
        raise ValueError(n)
    return cv2.resize(im, (w, round(w * 9 / 16)), interpolation=cv2.INTER_AREA)


def visual(source, file, report, prefix):
    a = cv2.VideoCapture(str(source))
    b = cv2.VideoCapture(str(file))
    out = []
    for role, r0, r1, f0, f1 in report["role_mapping_inclusive_exclusive"]:
        imgs = []
        for frac in [0.14, 0.52, 0.86]:
            r = round(r0 + (r1 - r0 - 1) * frac)
            f = round(f0 + (f1 - f0 - 1) * frac)
            p = np.vstack([take(a, r, 256), take(b, f, 256)])
            cv2.putText(
                p, f"{r} / {f}", (3, 14), 0, 0.39, (254, 254, 254), 1, cv2.LINE_AA
            )
            imgs.append(p)
        out.append(np.hstack(imgs))
    for i in range(0, len(out), 4):
        cv2.imwrite(
            str(R / f"{prefix}-roles-{i // 4 + 1}.jpg"), np.vstack(out[i : i + 4])
        )
    motion = []
    for e in report["roles"]:
        r, f = e["worst_pair"]
        aseq = []
        bseq = []
        for delta in [-6, -3, 0, 3, 6]:
            aseq.append(
                take(a, max(0, min(report["reference_frames"] - 1, r + delta)), 168)
            )
            bseq.append(take(b, max(0, min(report["film_frames"] - 1, f + delta)), 168))
        row = np.vstack([np.hstack(aseq), np.hstack(bseq)])
        cv2.putText(
            row,
            f"{e['role']}   {r} / {f}",
            (4, 14),
            0,
            0.38,
            (255, 255, 255),
            1,
            cv2.LINE_AA,
        )
        motion.append(row)
    for i in range(0, len(motion), 5):
        cv2.imwrite(
            str(R / f"{prefix}-motion-{i // 5 + 1}.jpg"), np.vstack(motion[i : i + 5])
        )
    a.release()
    b.release()


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("config", type=Path)
    p.add_argument("--output", type=Path, default=Path("review"))
    args = p.parse_args()
    R = args.output.resolve()
    R.mkdir(parents=True, exist_ok=True)
    root = args.config.resolve().parent
    j = json.loads(args.config.read_text())
    s = root / j["source"]
    v = root / j["film"]
    report = compare(
        metrics(s, j["id"] + "-source"), metrics(v, j["id"]), j["roles"], j["id"]
    )
    visual(s, v, report, j["id"])
    print(report)
