"""Stream BGR drawing frames to a neutral, Rec.709 H.264 picture master."""

from pathlib import Path
import os
import subprocess
from tempfile import NamedTemporaryFile

import cv2


def write_picture(destination, frames, width, height, frame_rate):
    """Accept one BGR8 image per presented frame, including authored holds."""
    output = Path(destination)
    output.parent.mkdir(parents=True, exist_ok=True)
    if width <= 0 or height <= 0 or width % 2 or height % 2:
        raise ValueError("Use positive even picture dimensions for YUV 4:2:0")
    with NamedTemporaryFile(dir=output.parent, suffix=".mp4", delete=False) as tmp:
        partial = Path(tmp.name)
    command = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{width}x{height}",
        "-framerate",
        str(frame_rate),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-threads",
        "4",
        "-preset",
        "veryfast",
        "-crf",
        "16",
        "-vf",
        "scale=out_color_matrix=bt709",
        "-pix_fmt",
        "yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        str(partial),
    ]
    try:
        with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
            try:
                count = 0
                for image in frames:
                    if image.shape != (height, width, 3) or image.dtype.name != "uint8":
                        raise ValueError(
                            "Every submitted frame must match the BGR8 picture size"
                        )
                    process.stdin.write(
                        cv2.cvtColor(image, cv2.COLOR_BGR2RGB).tobytes()
                    )
                    count += 1
                if not count:
                    raise ValueError("Supply at least one displayed frame")
                process.stdin.close()
                if process.wait():
                    raise subprocess.CalledProcessError(process.returncode, command)
            except BaseException:
                process.kill()
                raise
        os.replace(partial, output)
    finally:
        partial.unlink(missing_ok=True)
