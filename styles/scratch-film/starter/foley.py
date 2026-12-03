"""Place recorded gestures on the picture clock using their audible contact."""
from pathlib import Path
from math import gcd
import json

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt


def render_foley(sheet, duration, sample_rate=48000):
    sheet = Path(sheet)
    cues = json.loads(sheet.read_text())
    fps = cues["fps"]
    if fps <= 0:
        raise ValueError("Foley fps must be positive")
    bus = np.zeros((round(duration * sample_rate), 2), dtype=np.float32)
    recordings = {}
    for cue in cues["cues"]:
        file = sheet.parent / cue["file"]
        if file not in recordings:
            samples, rate = sf.read(file, dtype="float32", always_2d=True)
            recordings[file] = (samples.mean(axis=1), rate)
        recording, rate = recordings[file]
        start, end = cue["source_seconds"]
        speed = cue.get("speed", 1.0)
        anchor = cue.get("anchor_seconds", start)
        if not (0 <= start <= anchor < end <= len(recording) / rate and speed > 0):
            raise ValueError(f"Invalid source range or anchor in {cue['label']}")
        window = recording[round(start * rate):round(end * rate)]
        playback_rate = round(rate * speed)
        common = gcd(playback_rate, sample_rate)
        # Limit the rational ratio for arbitrary speed choices.
        from fractions import Fraction
        ratio = Fraction(sample_rate // common, playback_rate // common).limit_denominator(1000)
        cut = resample_poly(window, ratio.numerator, ratio.denominator)
        low, high = cue["band_hz"]
        cut = sosfilt(butter(2, [low, high], btype="bandpass", fs=sample_rate, output="sos"), cut)
        times = np.arange(len(cut)) / sample_rate
        attack, release = cue["fades_seconds"]
        env = np.minimum(np.clip(times / max(attack, 1 / sample_rate), 0, 1),
                         np.clip((times[-1] - times) / max(release, 1 / sample_rate), 0, 1))
        cut *= env
        peak = np.max(np.abs(cut))
        if peak < 1e-6:
            raise ValueError(f"Silent excerpt in {cue['label']}")
        cut *= 10 ** (cue["peak_dbfs"] / 20) / peak
        pan = cue["pan"]
        if not -1 <= pan <= 1:
            raise ValueError(f"Pan outside stereo field in {cue['label']}")
        contact = cue["frame"] / fps
        if not 0 <= contact < duration:
            raise ValueError(f"Contact outside film in {cue['label']}")
        index = round((contact - (anchor - start) / speed) * sample_rate)
        first = max(index, 0)
        last = min(index + len(cut), len(bus))
        stereo = np.sqrt([(1 - pan) * .5, (1 + pan) * .5])
        bus[first:last] += cut[first-index:last-index, None] * stereo
    return bus
