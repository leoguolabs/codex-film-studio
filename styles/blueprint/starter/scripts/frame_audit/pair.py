"""Bidirectional role-locked frame comparison. Report individual signals in their native units."""

import csv, hashlib, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

metrics = [
    "blue",
    "paper_r",
    "paper_g",
    "paper_b",
    "ink",
    "deep",
    "red",
    "edge",
    "luma",
    "motion",
]


def read(root, name):
    with (root / name / "frames.csv").open() as f:
        return [
            {k: int(v) if k in ("pts", "frame") else float(v) for k, v in r.items()}
            for r in csv.DictReader(f)
        ]


def map_frames(A, B, spans, out):
    if (
        spans[0][1] != 0
        or spans[0][3] != 0
        or spans[-1][2] != len(A)
        or spans[-1][4] != len(B)
    ):
        raise ValueError("Incomplete span")
    if any(p[2] != q[1] or p[4] != q[3] for p, q in zip(spans, spans[1:])):
        raise ValueError("Gap or overlap")
    rows = []
    groups = []
    for name, a, ae, b, be in spans:
        selected = []
        if min(ae - a, be - b) <= 0:
            raise ValueError("Empty role")
        for i in range(a, ae):
            j = b + round((i - a) * (be - b - 1) / max(1, ae - a - 1))
            source, target = A[i], B[j]
            row = {
                "role": name,
                "frame": i,
                "paired_frame": j,
                "time": source["time_sec"],
                "paired_time": target["time_sec"],
            }
            for m in metrics:
                row[m] = source[m]
                row["paired_" + m] = target[m]
                row["delta_" + m] = source[m] - target[m]
            rows.append(row)
            selected.append(row)
        groups.append(
            dict(
                role=name,
                from_frame=a,
                to_frame_exclusive=ae,
                paired_from=b,
                paired_to_exclusive=be,
                signals={
                    m: {
                        "mean_a": round(float(np.mean([x[m] for x in selected])), 6),
                        "mean_b": round(
                            float(np.mean([x["paired_" + m] for x in selected])), 6
                        ),
                        "mean_abs_difference": round(
                            float(np.mean([abs(x["delta_" + m]) for x in selected])), 6
                        ),
                    }
                    for m in metrics
                },
                largest_ink_difference_frame=max(
                    selected, key=lambda x: abs(x["delta_ink"])
                )["frame"],
                largest_motion_difference_frame=max(
                    selected, key=lambda x: abs(x["delta_motion"])
                )["frame"],
            )
        )
    assert [r["frame"] for r in rows] == list(range(len(A)))
    with out.open("w") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        for r in rows:
            w.writerow(
                {k: round(v, 7) if isinstance(v, float) else v for k, v in r.items()}
            )
    return rows, groups


def tiles(root, rows, src, tgt, folder):
    folder.mkdir(exist_ok=True)
    cols, n = 8, 56
    w, h = 152, 86
    # A column contains the two pictures from one correspondence; each plate covers consecutive frames.
    for base in range(0, len(rows), n):
        plate = Image.new("RGB", (w * cols, (h * 2 + 14) * 7), "#141922")
        label = ImageDraw.Draw(plate)
        for k, r in enumerate(rows[base : base + n]):
            x = k % cols * w
            y = k // cols * (h * 2 + 14)
            for offset, (name, frame) in enumerate(
                [(src, r["frame"]), (tgt, r["paired_frame"])]
            ):
                with Image.open(root / name / "frames" / f"{frame:04d}.jpg") as im:
                    plate.paste(
                        im.resize((w, h), Image.Resampling.LANCZOS), (x, y + h * offset)
                    )
            label.text(
                (x + 2, y + 2 * h),
                str(r["frame"]) + " / " + str(r["paired_frame"]),
                fill="#dce8f5",
            )
        plate.save(folder / f"{base:04d}.jpg", quality=87)


def compare(root, name, roles):
    config = json.loads(roles.read_text())
    spans = config["spans"]
    ref = read(root, "reference")
    target = read(root, name)
    out = root / (name + "-pairs")
    out.mkdir(exist_ok=True)
    r, rs = map_frames(ref, target, spans, out / "reference-to-film.csv")
    b, bs = map_frames(
        target,
        ref,
        [[role, i, j, a, e] for role, a, e, i, j in spans],
        out / "film-to-reference.csv",
    )
    tiles(root, r, "reference", name, out / "contact")
    tiles(root, b, name, "reference", out / "reverse-contact")
    digest = lambda x: json.loads((root / x / "scan.json").read_text())["sha256"]
    report = dict(
        reference_sha256=digest("reference"),
        film_sha256=digest(name),
        ref_frames=len(r),
        film_frames=len(b),
        rule="Same shot function, linear displayed-frame phase inside each half-open interval. All endpoints included. All source and destination frames serve as a primary frame in their own direction.",
        reference_to_film=rs,
        film_to_reference=bs,
    )
    (out / "report.json").write_text(json.dumps(report, indent=2))
    print(name, len(r), len(b), flush=True)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("film", help="Name of the production scan folder")
    parser.add_argument(
        "roles",
        type=Path,
        help="JSON containing spans of [role, reference first, reference stop, film first, film stop].",
    )
    args = parser.parse_args()
    compare(args.workspace, args.film, args.roles)
