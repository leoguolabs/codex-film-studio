#!/usr/bin/env python3
"""Render an edit or still; publish the output file atomically after a successful mux."""

import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from countdown import Programme, W, H, FPS
from PIL import Image


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--still", type=float)
    p.add_argument("--width", type=int, default=W)
    p.add_argument("--edit", type=Path, default=Path("content/film.json"))
    args = p.parse_args()
    root = Path(__file__).resolve().parents[1]
    c = json.loads((root / args.edit).read_text())
    if not c["views"] or not c["title"]:
        raise SystemExit(
            "Author content/film.json and acquire the listed sources first."
        )
    film = Programme(root, c)
    if args.width <= 0 or args.width % 32:
        p.error("Use a positive width divisible by 32 for an even 16:9 raster.")
    size = (args.width, args.width * 9 // 16)

    def render(t):
        im = film.frame(t)
        return im if size == (W, H) else im.resize(size, Image.Resampling.LANCZOS)

    out = args.out.resolve()
    out.parent.mkdir(exist_ok=True, parents=True)
    if args.still is not None:
        if not 0 <= args.still < film.duration:
            p.error("Still time exceeds this edit.")
        render(args.still).save(out)
        return
    sound = root / c["audio"]
    if not sound.is_file():
        raise SystemExit(f"Missing approved mix {sound}")
    duration = float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "csv=p=0",
                str(sound),
            ],
            text=True,
        )
    )
    if duration + 1 / FPS < film.duration:
        raise SystemExit("Approved audio ends before picture.")
    count = round(film.duration * FPS)
    with tempfile.TemporaryDirectory(dir=out.parent) as scratch:
        target = Path(scratch) / "export.mp4"
        command = [
            sys.executable,
            str(Path(__file__).with_name("ffmpeg_serial.py")),
            "--",
            "-v",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{size[0]}x{size[1]}",
            "-r",
            str(FPS),
            "-i",
            "pipe:0",
            "-i",
            str(sound),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "17",
            "-pix_fmt",
            "yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-vf",
            "scale=out_color_matrix=bt709",
            "-c:a",
            "aac",
            "-b:a",
            "256k",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-t",
            str(count / FPS),
            "-movflags",
            "+faststart",
            str(target),
        ]
        # Close the producer pipe on any drawing error so the encoder and shared lock always exit.
        with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
            try:
                for f in range(count):
                    proc.stdin.write(render(f / FPS).tobytes())
                    if f % 300 == 0:
                        print(f"{f}/{count}", flush=True)
            finally:
                proc.stdin.close()
            if proc.wait():
                raise SystemExit("FFmpeg could not encode the programme.")
        os.replace(target, out)


if __name__ == "__main__":
    main()
