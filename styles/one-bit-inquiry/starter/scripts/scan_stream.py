"""Measure each presented frame and adjacent-frame motion. Requires av and numpy."""
import argparse
import csv
from pathlib import Path

import av
import numpy as np


def measure(movie, output):
    previous = None
    fields = ("frame", "time", "light", "mid", "edge", "motion", "left", "center",
              "right", "top", "bottom", "detail", "flat")
    with av.open(str(movie)) as reader, output.open("w", newline="") as handle:
        video = reader.streams.video[0]
        video.thread_type = "AUTO"
        writer = csv.writer(handle)
        writer.writerow(fields)
        for index, frame in enumerate(reader.decode(video)):
            if frame.time is None:
                raise ValueError(f"Missing presentation time on frame {index}")
            coarse = frame.reformat(width=160, height=90, format="gray").to_ndarray().astype("float32") / 255
            fine = frame.reformat(width=800, height=450, format="gray").to_ndarray()[::3].astype("int16")
            edges = np.abs(np.diff(coarse, axis=1))
            motion = 0 if previous is None else np.abs(coarse - previous).mean()
            features = (frame.time, coarse.mean(), ((coarse > .26) & (coarse < .74)).mean(),
                        edges.mean(), motion, coarse[:, :53].mean(), coarse[:, 53:106].mean(),
                        coarse[:, 106:].mean(), coarse[:30].mean(), coarse[-30:].mean(),
                        np.abs(np.diff(fine, axis=1)).mean() / 255, (edges < .016).mean())
            writer.writerow([index, *(f"{v:.6f}" for v in features)])
            previous = coarse
        if previous is None:
            raise ValueError(f"No decoded frames in {movie}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("movie", type=Path)
    parser.add_argument("csv", type=Path)
    args = parser.parse_args()
    measure(args.movie, args.csv)
