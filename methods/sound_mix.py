#!/usr/bin/env python3
"""Edit retained recordings on the picture clock and write four stereo stems."""

import argparse
import hashlib
import json
import math
import os
import tempfile
from fractions import Fraction
from pathlib import Path

import numpy as np
import pyloudnorm
from scipy import ndimage, signal
from scipy.io import wavfile

RATE = 48000
BUSES = ("voice", "music", "ambience", "foley")
BLOCK = RATE // 100


def amplitude(db):
    return 10 ** (db / 20)


def number(value, field):
    if type(value) not in (int, float) or not math.isfinite(value):
        raise ValueError(f"Expected a finite number for {field}")
    return value


def frame_sample(frame, fps):
    if type(frame) is not int or frame < 0:
        raise ValueError(f"Invalid frame {frame}")
    return round(frame * RATE / fps)


def source_audio(path):
    rate, samples = wavfile.read(path)
    if rate <= 0:
        raise ValueError(f"Invalid WAV sample rate: {path}")
    if samples.ndim == 1:
        samples = np.repeat(samples[:, None], 2, axis=1)
    if samples.ndim != 2 or samples.shape[1] != 2 or not len(samples):
        raise ValueError(f"Provide a mono or stereo WAV with samples: {path}")
    if samples.dtype.kind == "i":
        audio = samples.astype(np.float32) / float(2 ** (8 * samples.itemsize - 1))
    elif samples.dtype.kind == "f":
        audio = samples.astype(np.float32)
    else:
        raise ValueError(f"Please convert {path} to signed PCM or float WAV")
    if not np.isfinite(audio).all():
        raise ValueError(f"Non-finite audio in {path}")
    if rate != RATE:
        ratio = Fraction(RATE, rate)
        audio = signal.resample_poly(audio, ratio.numerator, ratio.denominator, axis=0)
    return audio


def fade(audio, attack, release):
    for side, seconds in ((audio, attack), (audio[::-1], release)):
        if number(seconds, "fade") < 0:
            raise ValueError("Negative fade")
        length = min(round(seconds * RATE), len(side) // 2)
        if length:
            side[:length] *= np.sin(np.linspace(0, np.pi / 2, length)[:, None]) ** 2


def add_clip(track, source, cue, fps):
    """Keep the approach to a sync point even if a Foley take changes speed."""
    for key in ("in", "out", "hit", "speed", "peak_db", "lufs", "gain_db"):
        if key in cue:
            number(cue[key], key)
    if type(cue.get("trim", False)) is not bool:
        raise ValueError("trim must be a boolean")
    first = round(cue.get("in", 0) * RATE)
    last = round(cue["out"] * RATE) if "out" in cue else len(source)
    sync = round(cue["hit"] * RATE) if "hit" in cue else first
    if cue.get("in", 0) < 0 or not 0 <= first <= sync < last <= len(source):
        raise ValueError(f"Invalid source interval or sync point: {cue}")
    speed = cue.get("speed", 1)
    if not 0.25 <= speed <= 4 or (cue["bus"] == "voice" and speed != 1):
        raise ValueError(f"Invalid playback speed: {cue}")
    sample = frame_sample(cue["frame"], fps)
    if sample >= len(track):
        raise ValueError(f"Cue after picture end: {cue}")
    ratio = Fraction(1 / speed).limit_denominator(1000)
    offset = sample - round((sync - first) * ratio)
    clip = source[first:last].copy()
    if speed != 1:
        clip = signal.resample_poly(clip, ratio.numerator, ratio.denominator, axis=0)
    stop = offset + len(clip)
    if (offset < 0 or stop > len(track)) and not cue.get("trim", False):
        raise ValueError(f"Cue would be truncated. Adjust its edit or allow trim: {cue}")
    clip = clip[max(0, -offset):min(len(clip), len(track) - offset)]
    begin = max(0, offset)
    if cue["bus"] == "voice":
        clip[:] = clip.mean(axis=1, keepdims=True)
    if "pan" in cue:
        left, right = cue["pan"]
        number(left, "pan")
        number(right, "pan")
        if not -1 <= left <= 1 or not -1 <= right <= 1:
            raise ValueError(f"Pan outside [-1, 1]: {cue}")
        angle = np.linspace(left + 1, right + 1, len(clip), dtype=np.float32) * (np.pi / 4)
        mono = clip.mean(axis=1)
        clip[:, 0] = mono * np.cos(angle)
        clip[:, 1] = mono * np.sin(angle)
    fade(clip, *cue.get("fade", [0.003, 0.025]))
    peak = np.max(np.abs(clip))
    if peak == 0:
        raise ValueError(f"Silent edit: {cue}")
    if "peak_db" in cue:
        clip *= amplitude(cue["peak_db"]) / peak
    if "lufs" in cue:
        if "peak_db" in cue:
            raise ValueError("Choose one reference level for this cue")
        if len(clip) < RATE * 0.4:
            raise ValueError(f"Use peak_db for clips shorter than 400 ms: {cue}")
        level = pyloudnorm.Meter(RATE).integrated_loudness(clip)
        if not math.isfinite(level):
            raise ValueError(f"Cannot measure loudness of {cue}")
        clip *= amplitude(cue["lufs"] - level)
    track[begin:begin + len(clip)] += clip * amplitude(cue.get("gain_db", 0))
    return {"source": cue["file"], "bus": cue["bus"], "frame": cue["frame"],
            "start": begin, "sync": sample, "end": begin + len(clip)}


def envelope(audio):
    """One peak detector value every 10 ms, including the last partial block."""
    return np.maximum.reduceat(np.max(np.abs(audio), axis=1), np.arange(0, len(audio), BLOCK))


def apply_control(stems, values):
    """Interpolate in bounded chunks so that long films do not need a second clock array."""
    positions = np.arange(len(values)) * BLOCK
    for start in range(0, len(stems[0]), RATE * 10):
        end = min(start + RATE * 10, len(stems[0]))
        gains = np.interp(np.arange(start, end), positions, values).astype(np.float32)
        for stem in stems:
            stem[start:end] *= gains[:, None]


def ride_music(stems, plan):
    peaks = envelope(stems["voice"])
    speaking = peaks > max(0.001, peaks.max() * 0.035)
    # Fill brief pauses. Hold longer after a word than before the next one.
    holds = ndimage.maximum_filter1d(speaking, size=50, origin=10, mode="constant")
    duck = ndimage.uniform_filter1d(holds.astype(np.float32), 31, mode="nearest")
    depth = number(plan.get("duck_db", 6), "duck_db")
    if depth < 0:
        raise ValueError("duck_db is the amount of attenuation, in positive dB")
    gains = -depth * duck
    curve = plan.get("music_db", [])
    if curve:
        for time, level in curve:
            number(time, "music time")
            number(level, "music gain")
        times, levels = zip(*curve)
        if any(a >= b for a, b in zip(times, times[1:])):
            raise ValueError("Music gain points must have strictly increasing times")
        gains += np.interp(np.arange(len(gains)) * BLOCK / RATE, times, levels)
    apply_control([stems["music"]], amplitude(gains))


def master(stems, plan):
    mixed = sum(stems.values())
    meter = pyloudnorm.Meter(RATE, block_size=min(0.4, len(mixed) / RATE))
    level = meter.integrated_loudness(mixed)
    if not math.isfinite(level):
        raise ValueError("Mix has no measurable programme")
    drive = amplitude(plan["target_lufs"] - level) if "target_lufs" in plan else 1
    ceiling = amplitude(plan.get("ceiling_db", -2))
    if not 0 < ceiling <= 1:
        raise ValueError("Peak ceiling must be at or below full scale")
    # Apply identical look-ahead gain to the components so the stems sum to the master.
    peaks = envelope(mixed)
    for stem in stems.values():
        np.maximum(peaks, envelope(stem), out=peaks)
    high = ndimage.maximum_filter1d(peaks, size=11)
    limits = ceiling / np.maximum(high, 1e-9)
    # A peak-limited passage can land noticeably below target. Compensate by
    # lifting only intervals with headroom, never by normalizing after limiting.
    for attempt in range(3):
        gains = ndimage.uniform_filter1d(np.minimum(drive, limits), size=7)
        if "target_lufs" not in plan or not np.any(limits < drive) or attempt == 2:
            break
        preview = mixed.copy()
        apply_control([preview], gains)
        shortfall = plan["target_lufs"] - meter.integrated_loudness(preview)
        del preview
        if shortfall < 0.15:
            break
        drive *= amplitude(min(shortfall, 2))
    apply_control(list(stems.values()), gains)
    del mixed
    mixed = sum(stems.values())
    if not np.isfinite(mixed).all() or np.max(np.abs(mixed)) > ceiling + 1e-5:
        raise ValueError("Invalid master or peak over the chosen ceiling")
    return mixed, {"lufs": round(meter.integrated_loudness(mixed), 2),
                   "sample_peak_db": round(20 * math.log10(np.max(np.abs(mixed))), 2)}


def mix(plan_path, out):
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    for key in ("target_lufs", "ceiling_db"):
        if key in plan:
            number(plan[key], key)
    fps = Fraction(str(plan["fps"]))
    if fps <= 0 or not plan["clips"]:
        raise ValueError("Supply a positive picture rate and at least one recorded clip")
    length = frame_sample(plan["frames"], fps)
    if length < RATE * 0.4:
        raise ValueError("Provide at least 400 ms of picture for a programme loudness measurement")
    inputs = [plan_path] + [plan_path.parent / cue["file"] for cue in plan["clips"]]
    names = [bus + ".wav" for bus in (*BUSES, "mix")] + ["mix.json"]
    for name in names:
        target = out / name
        if target.is_symlink() or any(target.resolve() == file.resolve() or
                                      (target.exists() and target.samefile(file)) for file in inputs):
            raise ValueError(f"Choose a separate output directory to protect {target}")
    stems = {bus: np.zeros((length, 2), dtype=np.float32) for bus in BUSES}
    report = {"rate": RATE, "samples": length, "sources": {}, "placements": []}
    by_file = {}
    for cue in plan["clips"]:
        if cue["bus"] not in stems:
            raise ValueError(f"Unknown bus {cue['bus']}")
        by_file.setdefault(cue["file"], []).append(cue)
    for name, cues in by_file.items():
        path = plan_path.parent / name
        with path.open("rb") as handle:
            digest = hashlib.file_digest(handle, "sha256").hexdigest()
        expected = plan.get("sha256", {}).get(name)
        if expected and expected != digest:
            raise ValueError(f"Recording changed: {name}")
        report["sources"][name] = digest
        source = source_audio(path)
        for cue in cues:
            placed = add_clip(stems[cue["bus"]], source, cue, fps)
            report["placements"].append(placed)
        del source
    ride_music(stems, plan)
    mixed, report["master"] = master(stems, plan)
    out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=out) as directory:
        staged = Path(directory)
        for name, data in {**stems, "mix": mixed}.items():
            wavfile.write(staged / (name + ".wav"), RATE, np.rint(data * 32767).astype(np.int16))
        (staged / "mix.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        for name in names:
            os.replace(staged / name, out / name)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    print(json.dumps(mix(args.plan, args.out)["master"]))
