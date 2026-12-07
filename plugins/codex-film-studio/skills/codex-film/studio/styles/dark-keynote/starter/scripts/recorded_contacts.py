"""Place a marked excerpt from a field recording on its pictured contact frame."""
from fractions import Fraction
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt


def spot_recording(bus, project, cue, fps, rate):
    """Return the sample index of the contact in the finished stem."""
    source, original_rate = sf.read(Path(project) / cue["wav"], always_2d=True)
    start, hit, end = (round(cue[key] * original_rate)
                       for key in ("source_in", "source_contact", "source_out"))
    if not 0 <= start <= hit < end <= len(source):
        raise ValueError(f"Invalid source marks in {cue['wav']}")
    speed = float(cue.get("speed", 1))
    pan = float(cue.get("pan", 0))
    if not 0.25 <= speed <= 4 or not -1 <= pan <= 1:
        raise ValueError("Check playback speed and stereo position")
    ratio = Fraction(rate / (original_rate * speed)).limit_denominator(2000)
    # These are point contacts. Audition the mono fold before assigning a position.
    take = resample_poly(source[start:end].mean(axis=1), ratio.numerator, ratio.denominator)
    cutoff = cue.get("lowpass_hz")
    if cutoff:
        take = sosfilt(butter(2, cutoff, fs=rate, output="sos"), take)
    for side, default_ms in (("in", 1), ("out", 12)):
        count = min(len(take), round(rate * cue.get("fade_" + side + "_ms", default_ms) / 1000))
        if count < 0:
            raise ValueError("Fade duration must be positive or zero")
        if count:
            ramp = np.linspace(0, 1, count)
            if side == "in":
                take[:count] *= ramp
            else:
                take[-count:] *= ramp[::-1]
    peak = np.max(np.abs(take))
    if peak < 1e-8:
        raise ValueError(f"Silent or cancelling excerpt in {cue['wav']}")
    take *= 10 ** (cue["peak_dbfs"] / 20) / peak
    anchor = round(cue["frame"] * rate / fps)
    first = anchor - round((hit - start) * float(ratio))
    last = first + len(take)
    if first < 0 or last > len(bus):
        raise ValueError(f"Cue extends outside the film at frame {cue['frame']}")
    angle = (pan + 1) * np.pi / 4
    bus[first:last] += take[:, None] * np.array([np.cos(angle), np.sin(angle)])
    return anchor
