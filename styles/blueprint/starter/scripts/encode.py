"""Mux the authored sheet, preserving the shared encoder queue."""

from pathlib import Path
import json, subprocess, sys, tempfile

root = Path(__file__).resolve().parents[1]
timeline = json.loads((root / "content/drawing.json").read_text())
count = round(timeline["duration"] * 24)
for i in range(count):
    if not (root / "frames" / f"{i:05}.jpg").is_file():
        raise SystemExit(f"Missing rendered frame {i}")
(root / "media").mkdir(exist_ok=True)
subprocess.run([sys.executable, str(root / "scripts/master.py")], check=True)
with tempfile.TemporaryDirectory(dir=root / "media") as tmp:
    candidate = Path(tmp) / "film.mp4"
    subprocess.run(
        [
            sys.executable,
            str(root / "scripts/ffmpeg_serial.py"),
            "--",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-framerate",
            "24",
            "-i",
            "frames/%05d.jpg",
            "-i",
            "audio/master.wav",
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c:v",
            "libx264",
            "-vf",
            "scale=out_color_matrix=bt709,noise=alls=3:allf=t+u",
            "-crf",
            "16",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-c:a",
            "aac",
            "-b:a",
            "256k",
            "-t",
            str(count / 24),
            "-movflags",
            "+faststart",
            str(candidate),
        ],
        cwd=root,
        check=True,
    )
    candidate.replace(root / "media/film.mp4")
