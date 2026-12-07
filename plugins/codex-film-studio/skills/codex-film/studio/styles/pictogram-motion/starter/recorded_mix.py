"""Conform a retained performance and sampled Foley to the locked picture."""
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

from master import master

RATE = 48000
AUDIO = Path("audio")


def read_clip(path):
    samples, rate = sf.read(path, dtype="float32", always_2d=True)
    divisor = math.gcd(rate, RATE)
    return signal.resample_poly(samples, RATE // divisor, rate // divisor, axis=0)


def amplitude(db):
    return 10 ** (db / 20)


def conform_score(directory, edit, length):
    source = read_clip(directory / edit["file"])
    score = np.empty((0, source.shape[1]), dtype="float32")
    for start, end, overlap in edit["segments"]:
        clip = source[round(start * RATE):round(end * RATE)].copy()
        n = round(overlap * RATE)
        if n:
            if n > min(len(score), len(clip)):
                raise ValueError("Score overlap exceeds a region")
            phase = np.linspace(0, np.pi / 2, n)[:, None]
            score[-n:] = score[-n:] * np.cos(phase) + clip[:n] * np.sin(phase)
        score = np.concatenate((score, clip[n:]))
    tempo = len(score) / length
    if abs(tempo - 1) > .0005:
        with tempfile.TemporaryDirectory() as tmp:
            a, b = [Path(tmp) / name for name in ("in.wav", "out.wav")]
            sf.write(a, score, RATE, subtype="FLOAT")
            subprocess.run([sys.executable, str(Path(__file__).with_name("ffmpeg_serial.py")), "--",
                            "-v", "error", "-y", "-i", str(a), "-af", f"atempo={tempo:.8f}",
                            "-c:a", "pcm_f32le", str(b)], check=True)
            score = read_clip(b)
    score = np.pad(score[:length], ((0, max(0, length - len(score))), (0, 0)))
    # Short boundary fades leave the musical release intact.
    for size, ramp in ((.018, True), (.12, False)):
        n = min(len(score), round(size * RATE))
        envelope = np.linspace(0, 1, n)[:, None]
        if ramp:
            score[:n] *= envelope
        else:
            score[-n:] *= envelope[::-1]
    return score


def record_contacts(directory, cues, length):
    effects = np.zeros((length, 2), dtype="float32")
    sources = {}
    for cue in cues:
        file = directory / cue["file"]
        if file not in sources:
            sources[file] = read_clip(file).mean(axis=1)
        first, last = (round(t * RATE) for t in cue["region"])
        clip = sources[file][first:last]
        if len(clip) != last - first or not len(clip):
            raise ValueError(f"Invalid source region for {cue['action']}")
        rate = cue.get("speed", 1)
        clip = np.interp(np.arange(0, len(clip), rate), np.arange(len(clip)), clip)
        band = signal.butter(2, cue["band_hz"], fs=RATE, output="sos", btype="bandpass")
        clip = signal.sosfilt(band, clip)
        for side, duration in enumerate(cue["fade_ms"]):
            n = min(len(clip), max(1, round(duration * RATE / 1000)))
            ramp = np.linspace(0, 1, n)
            if side:
                clip[-n:] *= ramp[::-1]
            else:
                clip[:n] *= ramp
        clip *= amplitude(cue["peak_db"]) / max(1e-6, np.max(np.abs(clip)))
        start = round(RATE * (cue["frame"] / 24 - (cue["source_contact"] - cue["region"][0]) / rate))
        if start < 0 or start + len(clip) > length:
            raise ValueError(f"Contact outside the picture: {cue['action']}")
        angle = (1 + cue["pan"]) * np.pi / 4
        effects[start:start + len(clip)] += clip[:, None] * [np.cos(angle), np.sin(angle)]
    return effects


def build(film, voice):
    directory = AUDIO / "dub"
    edit = json.loads((directory / "edit.json").read_text())
    length = round(film["duration"] * RATE)
    if len(voice) != length:
        raise ValueError("Voice timeline differs from the picture")
    score = conform_score(directory, edit["music"], length)
    fx = record_contacts(directory, edit["contacts"], length)
    t = np.arange(length) / RATE
    score *= amplitude(edit["music"]["rms_db"]) / max(1e-7, np.sqrt(np.mean(score ** 2)))
    # Make a little spectral space for consonants without losing the upper mallets.
    presence = signal.sosfilt(signal.butter(2, [1050, 4800], btype="bandpass", fs=RATE,
                                            output="sos"), score, axis=0)
    score -= .22 * presence
    rides = np.array(edit["music"]["level_ride_db"])
    score *= amplitude(np.interp(t, rides[:, 0], rides[:, 1]))[:, None]
    cues = json.loads((AUDIO / "timed.json").read_text())
    duck = np.ones(length, dtype="float32")
    for cue in cues:
        a, b = cue["at"], cue["speechEnd"]
        envelope = np.interp(t, [a - .14, a, b, b + .32], [1, .52, .52, 1])
        duck = np.minimum(duck, envelope)
    mix = voice + score * duck[:, None] + fx
    ride = edit.get('mix_ride_db', [])
    if ride:
        times, gains = np.asarray(ride, dtype=float).T
        mix *= amplitude(np.interp(t, times, gains))[:, None]
    for name, stem in (("score", score), ("effects", fx), ("premaster", mix)):
        sf.write(AUDIO / (name + ".wav"), stem, RATE, subtype="FLOAT")
    master(AUDIO / "premaster.wav", AUDIO / "mix.wav", AUDIO / "master.json")
