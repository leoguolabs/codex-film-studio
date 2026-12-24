"""Edit a retained instrumental performance and recorded Foley on a 30 fps film clock."""

import hashlib
import json
import math
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
from master import master

SR = 48000


def db(n):
    return 10 ** (n / 20)


def rms(x):
    return max(1e-9, float(np.sqrt(np.mean(x * x))))


def read(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    if sr != SR:
        k = math.gcd(sr, SR)
        x = signal.resample_poly(x, SR // k, sr // k, axis=0)
    return np.repeat(x, 2, axis=1) if x.shape[1] == 1 else x[:, :2]


def fade(x, a, b):
    left = min(len(x), int(a * SR))
    right = min(len(x), int(b * SR))
    if left:
        x[:left] *= np.sin(np.linspace(0, np.pi / 2, left))[:, None] ** 2
    if right:
        x[-right:] *= np.cos(np.linspace(0, np.pi / 2, right))[:, None] ** 2


def window(x, start, duration):
    a = round(start * SR)
    n = round(duration * SR)
    if a < 0 or n < 1 or a + n > len(x):
        raise ValueError(
            f"Invalid source window {start}, {duration}, available {len(x) / SR}"
        )
    return x[a : a + n].copy()


def place(bus, x, at):
    a = round(at * SR)
    if a < 0:
        x = x[-a:]
        a = 0
    n = min(len(x), len(bus) - a)
    if n > 0:
        bus[a : a + n] += x[:n]


def contour(t, points):
    xx, yy = np.array(points).T
    return db(np.interp(t, xx, yy))


def render(project):
    p = Path(project)
    a = p / "audio"
    edit = json.loads((a / "edit.json").read_text())
    cues = json.loads((p / "content/cues.json").read_text())
    sec = json.loads((p / "film.json").read_text())["duration"]
    n = round(sec * SR)
    t = np.arange(n) / SR
    if edit.get("recording"):
        recording = p / edit["recording"]
    else:
        recording = a / "score" / edit["score_file"]
        # Keep the original folder readable for older sealed productions.
        legacy = a / "gemini" / edit["score_file"]
        if not recording.exists() and legacy.is_file():
            recording = legacy
    if hashlib.sha256(recording.read_bytes()).hexdigest() != edit["score_sha256"]:
        raise ValueError("Unexpected music source")
    take = read(recording)
    music = window(take, edit["score_start"], sec)
    music *= db(edit["score_rms_db"]) / rms(music)
    music *= contour(t, edit["music_gain"])[:, None]
    fade(music, edit["fade_in"], edit["fade_out"])
    field = a / "field"
    sources = {}
    for info in json.loads((field / "credits.json").read_text()):
        f = field / info["file"]
        if hashlib.sha256(f.read_bytes()).hexdigest() != info["sha256"]:
            raise ValueError(f)
        sources[info["id"]] = read(f)
    effects = np.zeros((n, 2), "float32")
    for bed in edit["beds"]:
        clip = window(sources[bed["id"]], bed["start"], sec)
        clip = signal.sosfilt(
            signal.butter(
                2,
                [bed["highpass"], bed["lowpass"]],
                btype="bandpass",
                fs=SR,
                output="sos",
            ),
            clip,
            axis=0,
        )
        clip *= db(bed["rms_db"]) / rms(clip)
        clip *= contour(t, bed["gain"])[:, None]
        fade(clip, 0.28, 0.75)
        effects += clip
    for hit in edit["contacts"]:
        clip = window(sources[hit["id"]], hit["start"], hit["duration"])
        clip = signal.sosfilt(
            signal.butter(
                2,
                [hit["highpass"], hit["lowpass"]],
                btype="bandpass",
                fs=SR,
                output="sos",
            ),
            clip,
            axis=0,
        )
        mid = clip.mean(1, keepdims=True)
        clip = mid + (clip - mid) * hit["width"]
        clip *= db(hit["peak_db"]) / max(1e-9, float(np.max(np.abs(clip))))
        pan = hit["pan"] * np.pi / 4
        clip *= np.array([np.cos(pan) - np.sin(pan), np.cos(pan) + np.sin(pan)])
        fade(clip, hit["fade_in"], hit["fade_out"])
        place(effects, clip, hit["frame"] / 30 - (hit["contact"] - hit["start"]))
    voice_path = a / "voice.wav"
    if edit.get("voice_from_cues", False) or not voice_path.exists():
        voice = np.zeros((n, 2), "float32")
        for cue in cues:
            place(voice, read(p / cue["wav"]), cue["start"])
        active = np.abs(voice[:, 0]) > 0.015
        if active.any():
            voice *= 0.115 / rms(voice[active])
        sf.write(voice_path, voice, SR, subtype="PCM_24")
    voice = read(voice_path)
    if len(voice) != n:
        raise ValueError("Voice stem length disagrees with picture")
    duck = np.ones(n)
    for c in cues:
        ramp = np.minimum(
            np.clip((t - c["start"] + 0.14) / 0.14, 0, 1),
            np.clip((c["speech_end"] + 0.32 - t) / 0.32, 0, 1),
        )
        duck = np.minimum(duck, db(-edit["speech_duck_db"] * ramp))
    mix = music * duck[:, None] + effects + voice
    if edit.get("mix_gain"):
        mix *= contour(t, edit["mix_gain"])[:, None]
    gain = min(1, 0.90 / max(0.001, float(np.abs(mix).max())))
    sf.write(a / "score.wav", music, SR, subtype="PCM_24")
    sf.write(a / "effects.wav", effects, SR, subtype="PCM_24")
    sf.write(a / "premaster.wav", mix * gain, SR, subtype="PCM_24")
    master(a / "premaster.wav", a / "mix.wav", a / "master.json", **edit.get("master", {}))


if __name__ == "__main__":
    render(Path(__file__).resolve().parent)
