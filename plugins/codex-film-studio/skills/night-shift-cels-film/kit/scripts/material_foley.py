"""Place recorded contacts on picture frames, preserving their approach and decay."""
from fractions import Fraction
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt


def recorded_effects(root, sheet, duration, rate=48000):
    result = np.zeros((round(duration * rate), 2))
    root = Path(root)
    fps = sheet["fps"]
    for cue in sheet["cues"]:
        source = root / cue["file"]
        start, end = cue["source"]
        contact = cue["contact"]
        speed = cue.get("speed", 1.0)
        if not 0 <= start <= contact < end or speed <= 0 or fps <= 0:
            raise ValueError(f"Invalid timing in {cue}")
        with sf.SoundFile(source) as recording:
            sr = recording.samplerate
            first, last = round(start * sr), round(end * sr)
            if last > len(recording):
                raise ValueError(f"Excerpt exceeds {source}")
            recording.seek(first)
            take = recording.read(last - first, always_2d=True)
        ratio = Fraction(rate / (sr * speed)).limit_denominator(1000)
        take = resample_poly(take, ratio.numerator, ratio.denominator, axis=0)
        for kind, cutoff in [("highpass", cue.get("highpass")), ("lowpass", cue.get("lowpass"))]:
            if cutoff:
                take = sosfilt(butter(2, cutoff, fs=rate, btype=kind, output="sos"), take, axis=0)
        fade_in, fade_out = cue.get("fades", [0.003, 0.035])
        for length, section in [(fade_in, take), (fade_out, take[::-1])]:
            count = min(len(take), round(length * rate))
            if count:
                section[:count] *= np.linspace(0, 1, count)[:, None]
        if take.shape[1] == 1:
            take = np.repeat(take, 2, axis=1)
        peak = np.max(np.abs(take))
        if not peak:
            raise ValueError(f"Silent excerpt in {source}")
        pan = cue.get("pan", 0)
        if not -1 <= pan <= 1:
            raise ValueError(f"Pan outside stereo field in {cue}")
        take *= 10 ** (cue["peak_dbfs"] / 20) / peak
        take *= np.sqrt([1 - max(0, pan), 1 + min(0, pan)])
        onset = round((cue["frame"] / fps - (contact - start) / speed) * rate)
        left, right = max(0, onset), min(len(result), onset + len(take))
        if right > left:
            result[left:right] += take[left - onset:right - onset]
    return result

if __name__ == "__main__":
    import json

    root = Path(__file__).resolve().parents[1]
    film = json.loads((root / "content/film.json").read_text())
    sheet = json.loads((root / "content/foley.json").read_text())
    rate = 44100
    effects = recorded_effects(root, sheet, film["duration"], rate)
    (root / "audio").mkdir(exist_ok=True)
    sf.write(root / "audio/effects.wav", effects, rate, subtype="PCM_24")
