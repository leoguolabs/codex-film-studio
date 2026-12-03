"""Measure a voice take in the film's frame intervals for held cartoon mouth poses."""

import argparse
from array import array
from fractions import Fraction
import json
import math
from pathlib import Path
import subprocess
import sys


def speech_envelope(recording, fps):
    rate = 16000
    pcm = subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-i", str(recording), "-map", "0:a:0",
        "-ac", "1", "-ar", str(rate), "-f", "s16le", "-",
    ])
    samples = array("h")
    samples.frombytes(pcm)
    if sys.byteorder == "big":
        samples.byteswap()
    if not samples:
        raise ValueError("The voice take contains no samples")
    levels = []
    samples_per_frame = rate / fps
    for frame in range(math.ceil(len(samples) / samples_per_frame)):
        window = samples[int(frame * samples_per_frame):int((frame + 1) * samples_per_frame)]
        rms = math.sqrt(sum(sample * sample for sample in window) / len(window))
        levels.append(rms)
    # Subtract quiet breath/room tone and use the loud syllables as the open pose.
    upper = sorted(levels)[int((len(levels) - 1) * 0.95)]
    floor = max(65, upper * 0.06)
    span = max(1, upper - floor)
    return [round(min(1, max(0, (level - floor) / span)), 3) for level in levels]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recording", type=Path)
    parser.add_argument("--fps", type=Fraction, required=True)
    parser.add_argument("--start", type=int, default=0)
    args = parser.parse_args()
    if not 0 < args.fps <= 16000 or args.start < 0:
        parser.error("Use a positive frame rate up to the sample rate and a nonnegative start")
    print(json.dumps({"start": args.start, "values": speech_envelope(args.recording, args.fps)}))
