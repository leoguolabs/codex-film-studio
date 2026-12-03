"""Perform an authored MIDI score and material cues on the drawing's clock."""

from pathlib import Path
import argparse, json, math, subprocess
import mido
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

from material_foley import recorded_effects

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000


def performance(score, folder, bank):
    midi = mido.MidiFile(ticks_per_beat=480)
    beat_us = round(60_000_000 / score["bpm"])
    tempo = mido.MidiTrack()
    midi.tracks.append(tempo)
    tempo.append(mido.MetaMessage("set_tempo", tempo=beat_us))
    for channel, part in enumerate(score["parts"]):
        track = mido.MidiTrack()
        midi.tracks.append(track)
        track.append(mido.MetaMessage("track_name", name=part["name"]))
        track.append(
            mido.Message("program_change", channel=channel, program=part["program"])
        )
        track.append(
            mido.Message(
                "control_change", channel=channel, control=10, value=part.get("pan", 64)
            )
        )
        events = []
        for sec, length, pitch, velocity in part["notes"]:
            if length <= 0 or sec < 0:
                raise ValueError("Invalid note time")
            events.extend([(sec, 1, pitch, velocity), (sec + length, 0, pitch, 0)])
        prev = 0
        for sec, on, pitch, vel in sorted(events):
            tick = round(mido.second2tick(sec, 480, beat_us))
            track.append(
                mido.Message(
                    "note_on" if on else "note_off",
                    channel=channel,
                    note=int(pitch),
                    velocity=int(vel),
                    time=tick - prev,
                )
            )
            prev = tick
    midi.save(folder / "score.mid")
    subprocess.run(
        [
            "fluidsynth",
            "-ni",
            "-q",
            "-g",
            ".72",
            "-r",
            str(RATE),
            "-F",
            str(folder / "performance.wav"),
            str(bank),
            str(folder / "score.mid"),
        ],
        check=True,
    )
    audio, sr = sf.read(folder / "performance.wav", always_2d=True)
    if sr != RATE:
        raise ValueError("Unexpected sample rate")
    return audio


def effect(kind, dur, rng):
    t = np.arange(max(1, round(RATE * dur))) / RATE
    noise = rng.normal(size=len(t))

    def grain(lo, hi):
        return sosfilt(
            butter(2, [lo, hi], fs=RATE, btype="bandpass", output="sos"), noise
        )

    phi = 2 * np.pi * t
    if kind in ("pencil", "slide", "roll", "water"):
        lo, hi = {
            "pencil": (1700, 5400),
            "roll": (260, 2400),
            "slide": (420, 2500),
            "water": (160, 1700),
        }[kind]
        env = np.sin(np.pi * np.arange(len(t)) / len(t)) ** 0.72
        pulse = (
            0.67
            + 0.22 * np.sin(phi * (7.2 if kind == "pencil" else 3.1))
            + 0.11 * np.cos(phi * 23)
        )
        wave = grain(lo, hi) * env * pulse
        if kind == "roll":
            wave += (
                0.24
                * grain(800, 5500)
                * np.maximum(0, np.sin(phi * 24 + t * t * 62)) ** 8
                * env
            )
    elif kind in ("tick", "click", "stamp", "drop", "cap", "spring"):
        freq, decay = {
            "tick": (1720, 80),
            "click": (2360, 69),
            "stamp": (96, 19),
            "drop": (650, 28),
            "cap": (1070, 57),
            "spring": (430, 14),
        }[kind]
        wave = (
            np.sin(phi * (freq + (0.10 * freq) * np.exp(-t * 20)))
            + 0.32 * np.sin(phi * freq * 2.61)
        ) * np.exp(-t * decay)
        wave += 0.65 * grain(600, 5300) * np.exp(-t * (67 if kind == "stamp" else 160))
        if kind == "stamp":
            wave += 0.55 * np.sin(phi * 167) * np.exp(-t * 35)
    else:
        raise ValueError("Unknown material " + kind)
    ramp = min(len(t) // 2, 80)
    if ramp:
        wave[:ramp] *= np.linspace(0, 1, ramp)
        wave[-ramp:] *= np.linspace(1, 0, ramp)
    return wave / (np.max(abs(wave)) + 0.0001)


def foley_track(data, duration):
    sheet = data.get("recorded_foley")
    if sheet:
        cues = json.loads((ROOT / sheet).read_text())
        return recorded_effects(ROOT, cues, duration, RATE)
    n = round(duration * RATE)
    foley = np.zeros((n, 2))
    rng = np.random.default_rng(data.get("seed", 109))
    for sec, kind, duration, level, pan in data["effects"]:
        a = round(sec * RATE)
        if not 0 <= a < n:
            raise ValueError("Foley outside film")
        sig = effect(kind, duration, rng)[: n - a] * level
        foley[a : a + len(sig)] += sig[:, None] * np.sqrt(
            [(1 - pan) / 2, (1 + pan) / 2]
        )
    return foley


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument(
        "--bank", type=Path, default=ROOT / "audio/instruments/GeneralUser-GS.sf2"
    )
    arg.add_argument("--foley-only", action="store_true", help="Render the effects stem for audition")
    args = arg.parse_args()
    data = json.loads((ROOT / "content/sound.json").read_text())
    d = json.loads((ROOT / "content/drawing.json").read_text())
    cues = json.loads((ROOT / "content/cues.json").read_text())
    folder = ROOT / "audio"
    folder.mkdir(exist_ok=True)
    foley = foley_track(data, d["duration"])
    if args.foley_only:
        peak = np.max(np.abs(foley), initial=0)
        sf.write(folder / "foley.wav", foley / max(1, peak / 0.96), RATE, subtype="PCM_24")
        return
    raw = performance(data, folder, args.bank)
    n = round(d["duration"] * RATE)
    axis = np.arange(n) / RATE
    music = np.pad(raw, ((0, max(0, n - len(raw))), (0, 0)))[:n]
    music *= data.get("music_rms", 0.050) / max(0.001, np.sqrt(np.mean(music**2)))
    music *= np.minimum(1, np.maximum(0, (d["duration"] - axis) / 0.5))[:, None]
    for start, end in data.get("rests", []):
        cut = np.minimum(
            np.clip((axis - start + 0.07) / 0.07, 0, 1),
            np.clip((end + 0.09 - axis) / 0.09, 0, 1),
        )
        music *= (1 - cut)[:, None]
    voice = np.zeros(n)
    duck = np.ones(n)
    for c in cues:
        raw, sr = sf.read(ROOT / c["wav"])
        g = math.gcd(sr, RATE)
        raw = resample_poly(raw, RATE // g, sr // g)
        start = round(c["start"] * RATE)
        if start + len(raw) > n:
            raise ValueError("Voice runs beyond film")
        raw *= min(
            0.86 / max(0.001, np.max(abs(raw))),
            0.15 / max(0.002, np.sqrt(np.mean(raw**2))),
        )
        voice[start : start + len(raw)] += raw
        e = np.minimum(
            np.clip((axis - c["start"] + 0.15) / 0.15, 0, 1),
            np.clip((c["speech_end"] + 0.28 - axis) / 0.28, 0, 1),
        )
        duck = np.minimum(duck, 1 - 0.62 * e)
    final = (
        voice[:, None] + music * duck[:, None] + foley * (0.55 + 0.45 * duck[:, None])
    )
    for name, stem in [
        ("voice", voice),
        ("score", music),
        ("foley", foley),
        ("mix", final),
    ]:
        sf.write(
            folder / (name + ".wav"),
            stem / max(1, np.max(abs(stem)) / 0.96),
            RATE,
            subtype="PCM_24",
        )


if __name__ == "__main__":
    main()
