"""Render a scene.py frame function into a numbered JPEG sequence; optionally mux audio."""

import argparse
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import subprocess
import cv2

cv2.setNumThreads(1)
import scene


def frame(i):
    path = Path("frames") / f"{i:05d}.jpg"
    scene.picture(i / scene.FPS).save(path, quality=95, subsampling=0)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--jobs", type=int, default=3)
    p.add_argument("--still", type=int, nargs="*")
    p.add_argument("--movie", action="store_true")
    opts = p.parse_args()
    Path("frames").mkdir(exist_ok=True)
    if opts.still is not None:
        for i in opts.still:
            frame(i)
    elif opts.movie:
        subprocess.run(
            [
                "python3",
                "ffmpeg_gate.py",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-framerate",
                str(scene.FPS),
                "-i",
                "frames/%05d.jpg",
                "-i",
                "audio/mix.wav",
                "-frames:v",
                str(scene.FRAMES),
                "-c:v",
                "libx264",
                "-preset",
                "fast",
                "-crf",
                "17",
                "-pix_fmt",
                "yuv420p",
                "-c:a",
                "aac",
                "-b:a",
                "256k",
                "-movflags",
                "+faststart",
                "film-next.mp4",
            ],
            check=True,
        )
        Path("film-next.mp4").replace("film.mp4")
    else:
        with ProcessPoolExecutor(max_workers=opts.jobs) as pool:
            for _ in pool.map(frame, range(scene.FRAMES), chunksize=20):
                pass
