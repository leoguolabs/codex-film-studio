"""Conform an imported score, place recorded effects and ride them around dialogue."""
import hashlib
import json
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from material_foley import recorded_effects

RATE = 48000


def check_source(path, checksum):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != checksum:
        raise ValueError(f"Audio source changed: {path}")


def conformed_score(spec, frames):
    check_source(spec["file"], spec["sha256"])
    parts = []
    with sf.SoundFile(spec["file"]) as source:
        if source.samplerate != RATE or source.channels != 2:
            raise ValueError("Supply a 48 kHz stereo PCM score.")
        for start, end in spec["excerpts"]:
            a, b = round(start * RATE), round(end * RATE)
            if not 0 <= a < b <= len(source):
                raise ValueError(f"Invalid score excerpt {start} to {end}")
            source.seek(a)
            parts.append(source.read(b - a, always_2d=True))
    if not parts or len(spec["overlaps"]) != len(parts) - 1:
        raise ValueError("Set one crossfade duration for each join.")
    result = parts[0]
    for excerpt, seconds in zip(parts[1:], spec["overlaps"]):
        n = round(seconds * RATE)
        if not 0 <= n < min(len(result), len(excerpt)):
            raise ValueError("Score crossfade exceeds the available handles.")
        if n:
            angle = np.linspace(0, np.pi / 2, n)[:, None]
            result[-n:] = result[-n:] * np.cos(angle) + excerpt[:n] * np.sin(angle)
        result = np.concatenate((result, excerpt[n:]))
    if len(result) != frames:
        raise ValueError("The score edit must cover the exact picture duration.")
    for sec, view in zip(spec["edge_fades"], [result, result[::-1]]):
        n = round(sec * RATE)
        if not 0 <= n <= frames:
            raise ValueError("Invalid score edge fade")
        if n:
            view[:n] *= np.linspace(0, 1, n)[:, None]
    return result


def dialogue(edit, cues, frames):
    if "approved_voice" in edit:
        spec = edit["approved_voice"]
        check_source(spec["file"], spec["sha256"])
        voice, sr = sf.read(spec["file"])
        if sr != RATE or voice.shape != (frames,):
            raise ValueError("The approved mono voice must match the 48 kHz picture timeline.")
        return voice
    voice = np.zeros(frames)
    for cue in cues:
        raw, sr = sf.read(cue["wav"])
        factor = gcd(RATE, sr)
        raw = resample_poly(raw, RATE // factor, sr // factor)
        start = round(cue["start"] * RATE)
        if raw.ndim != 1 or not 0 <= start <= frames - len(raw):
            raise ValueError(f"Voice take does not fit: {cue['wav']}")
        raw *= min(.80 / max(abs(raw).max(), 1e-6), .15 / max(.002, np.sqrt(np.mean(raw**2))))
        voice[start:start + len(raw)] += raw
    return voice


def render(film, cues, edit):
    folder = Path("audio")
    frames = round(film["duration"] * RATE)
    timeline = np.arange(frames) / RATE
    music = conformed_score(edit["score"], frames)
    rms = np.sqrt(np.mean(music**2))
    if rms < 1e-6:
        raise ValueError("Silent imported score")
    music *= 10 ** (edit["score_rms_dbfs"] / 20) / rms
    voice = dialogue(edit, cues, frames)
    reduction = np.zeros(frames)
    for cue in cues:
        attack = (timeline - cue["start"] + .16) / .16
        release = (cue["speech_end"] + .42 - timeline) / .42
        depth = edit.get("line_duck_db", {}).get(cue["id"], edit["dialogue_duck_db"])
        reduction = np.maximum(reduction, depth * np.minimum(attack, release).clip(0, 1))
    envelope = 10 ** (-reduction / 20)
    for start, end, depth in edit.get("contact_pockets", []):
        ramp = np.minimum((timeline - start) / .12, (end - timeline) / .22).clip(0, 1)
        envelope *= 10 ** (-depth * ramp / 20)
    score_in_mix = music * envelope[:, None]
    field = Path(edit["recordings"])
    credits = {row["file"]: row for row in json.loads((field / "credits.json").read_text())}
    for filename in {cue["file"] for cue in edit["effects"]}:
        check_source(field / filename, credits[filename]["sha256"])
    if any(not 0 <= cue["frame"] < round(film["duration"] * film["fps"]) for cue in edit["effects"]):
        raise ValueError("Effect anchor outside picture")
    foley = recorded_effects(field, {"fps": film["fps"], "cues": edit["effects"]}, film["duration"], RATE)
    mix = voice[:, None] + score_in_mix + foley
    gain = min(10 ** (edit["master_gain_db"] / 20), .86 / max(.001, np.max(abs(mix))))
    stems = {"music": music, "music-in-film": score_in_mix, "foley": foley, "voice": voice, "mix": mix * gain}
    for name, track in stems.items():
        if abs(track).max() >= 1:
            raise ValueError(f"Stem exceeds full scale: {name}")
        sf.write(folder / f"{name}.wav", track, RATE, subtype="PCM_24")
    report = {"rate": RATE, "samples": frames, "mix_gain_db": float(20 * np.log10(gain)),
              "peak_dbfs": float(20 * np.log10(abs(stems["mix"]).max())),
              "effects": len(edit["effects"]), "score": edit["score"]["sha256"]}
    (folder / "mix.json").write_text(json.dumps(report, indent=2) + "\n")
