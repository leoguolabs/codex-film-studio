"""Index every displayed frame, with its decoded PTS, reduced image and style signals."""

import csv
import hashlib
import json
from pathlib import Path
import sys
import av
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def scan(source, dest):
    dest.mkdir(parents=True, exist_ok=True)
    thumbs = dest / "frames"
    thumbs.mkdir(exist_ok=True)
    rolled = dest / "contact"
    rolled.mkdir(exist_ok=True)
    reader = av.open(str(source))
    stream = reader.streams.video[0]
    previous = None
    rows = []
    board = None
    overview = Image.new(
        "RGB", (5 * 320, ((stream.frames + 47) // 48 + 4) // 5 * 202), "#141923"
    )
    labels = ImageDraw.Draw(overview)
    for i, frame in enumerate(reader.decode(stream)):
        pic = frame.reformat(
            width=448, height=252, format="rgb24", interpolation="AREA"
        ).to_image()
        pic.save(thumbs / f"{i:04d}.jpg", quality=88, subsampling=0)
        if i % 64 == 0:
            board = Image.new("RGB", (8 * 184, 8 * 116), "#101621")
            draw = ImageDraw.Draw(board)
        x, y = (i % 8) * 184, (i % 64 // 8) * 116
        board.paste(pic.resize((184, 104), Image.Resampling.LANCZOS), (x, y))
        draw.text((x + 4, y + 103), str(i), fill="white")
        if i % 64 == 63 or i == stream.frames - 1:
            board.save(rolled / f"{i // 64:02d}.jpg", quality=88)
        if i % 48 == 0:
            j = i // 48
            x, y = j % 5 * 320, j // 5 * 202
            overview.paste(pic.resize((320, 180), Image.Resampling.LANCZOS), (x, y))
            labels.text(
                (x + 4, y + 181), f"{i:04d}  {float(frame.time):.2f} s", fill="white"
            )
        rgb = (
            np.array(pic.resize((224, 126), Image.Resampling.BOX), dtype=np.float32)
            / 255
        )
        rr, gg, bb = rgb.transpose(2, 0, 1)
        lum = 0.2126 * rr + 0.7152 * gg + 0.0722 * bb
        blue = (bb > rr * 1.35) & (bb > gg * 1.19) & (bb > 0.23)
        ink = (lum > 0.51) & ((bb - rr) < 0.5)
        grad = np.hypot(
            np.diff(lum, axis=0, append=lum[-1:]),
            np.diff(lum, axis=1, append=lum[:, -1:]),
        )
        median = np.median(rgb[blue], axis=0) if blue.any() else [0, 0, 0]
        delta = float(np.mean(np.abs(lum - previous))) if previous is not None else 0
        rows.append(
            dict(
                frame=i,
                pts=frame.pts,
                time_sec=round(float(frame.time), 7),
                blue=blue.mean(),
                paper_r=median[0],
                paper_g=median[1],
                paper_b=median[2],
                ink=ink.mean(),
                deep=(lum < 0.105).mean(),
                red=((rr > gg * 1.45) & (rr > bb * 1.15) & (rr > 0.25)).mean(),
                edge=(grad > 0.076).mean(),
                luma=lum.mean(),
                motion=delta,
            )
        )
        previous = lum
    if len(rows) != stream.frames:
        raise ValueError((len(rows), stream.frames))
    if any(a["pts"] >= b["pts"] for a, b in zip(rows, rows[1:])):
        raise ValueError("Non-increasing presentation timestamps")
    overview.save(dest / "overview.jpg", quality=93)
    with (dest / "frames.csv").open("w") as out:
        writer = csv.DictWriter(out, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    stats = {
        k: np.percentile([r[k] for r in rows], [0, 10, 50, 90, 100]).tolist()
        for k in list(rows[0])[3:]
    }
    (dest / "scan.json").write_text(
        json.dumps(
            dict(
                source=source.name,
                sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
                decoded=len(rows),
                width=stream.width,
                height=stream.height,
                fps=str(stream.average_rate),
                time_base=str(stream.time_base),
                source_duration=float(stream.duration * stream.time_base),
                percentiles_0_10_50_90_100=stats,
            ),
            indent=2,
        )
    )
    print(source.name, len(rows), flush=True)


if __name__ == "__main__":
    scan(Path(sys.argv[1]), Path(sys.argv[2]))
