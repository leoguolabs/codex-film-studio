"""Assemble a recorded score, filmed contacts and English takes at 48 kHz."""
import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

RATE = 48000


def audio(path):
    wave, rate = sf.read(path, dtype="float32", always_2d=True)
    if rate != RATE:
        divisor = math.gcd(rate, RATE)
        wave = signal.resample_poly(wave, RATE // divisor, rate // divisor, axis=0)
    if wave.shape[1] == 1:
        wave = np.repeat(wave, 2, axis=1)
    if wave.shape[1] != 2:
        raise ValueError(f"Expected mono or stereo audio in {path}")
    return wave


def level(db):
    return 10 ** (db / 20)


def mix_recordings(directory, cues, seconds, *, score_only=False):
    from master import master
    directory = Path(directory)
    edit = json.loads((directory / "sound-edit.json").read_text())
    samples = round(seconds * RATE)
    music = np.zeros((samples, 2), dtype="float32")
    voice = np.zeros_like(music)
    effects = np.zeros_like(music)
    raw = audio(directory / edit["music"])
    covered = np.zeros(samples, dtype=bool)
    for window in edit["windows"]:
        start, end, source = [round(window[k] * RATE) for k in ("in", "out", "source")]
        if not (0 <= start < end <= samples and 0 <= source <= len(raw) - (end - start)):
            raise ValueError(f"Music edit outside recording or film: {window}")
        clip = raw[source:source + end-start].copy()
        for key, rising in [("fade_in", True), ("fade_out", False)]:
            n = round(window.get(key, 0) * RATE)
            if not n:
                continue
            if not 0 < n <= len(clip):
                raise ValueError(f"Invalid {key}: {window}")
            ramp = np.sin(np.linspace(0, np.pi/2, n, dtype="float32"))[:, None]
            if rising:
                clip[:n] *= ramp
            else:
                clip[-n:] *= ramp[::-1]
        music[start:end] += clip
        covered[start:end] = True
    if not covered.all():
        raise ValueError("The music edit contains an unmarked gap")
    rms = np.sqrt(np.mean(music**2))
    if rms < 1e-6:
        raise ValueError("Silent score")
    music *= min(level(-19)/rms,.91/max(abs(music).max(),1e-6))
    if score_only:
        sf.write(directory / "audio/score.wav",music,RATE,subtype="PCM_24")
        return
    for i, cue in enumerate(cues, 1):
        line = audio(directory / f"audio/line-{i:02}.wav")
        begin = round(cue["start"] * RATE)
        end = begin + len(line)
        if begin < 0 or end > samples:
            raise ValueError(f"Narration outside film at cue {i}")
        voice[begin:end] += line
    cache = {}
    for hit in edit["contacts"]:
        key = hit["take"]
        if key not in cache:
            spec = edit["takes"][key]
            recording = audio(directory / spec["file"]).mean(axis=1)
            first, last = round(spec["in"] * RATE), round(spec["out"] * RATE)
            if not 0 <= first < last <= len(recording):
                raise ValueError(f"Contact edit outside its source: {key}")
            clip = recording[first:last].copy()
            if not len(clip) or np.max(np.abs(clip)) < 1e-6:
                raise ValueError(f"Empty contact take {key}")
            clip = signal.sosfilt(signal.butter(2, spec["band"], btype="bandpass", fs=RATE, output="sos"), clip)
            fade = min(len(clip)//2, round(.014*RATE))
            attack = min(48, max(0, len(clip) // 2))
            if attack:
                clip[:attack] *= np.linspace(0, 1, attack)
            if fade:
                clip[-fade:] *= np.linspace(1, 0, fade)
            cache[key] = clip / max(abs(clip))
        pan = hit["pan"]
        angle = (pan + 1) * np.pi/4
        start = round(hit["frame"] * RATE / 60)
        clip = cache[key]
        end = min(samples,start+len(clip))
        if not -1 <= pan <= 1 or not 0 <= start < end:
            raise ValueError(f"Invalid contact {hit}")
        effects[start:end] += clip[:end-start,None] * level(hit["db"]) * np.array([np.cos(angle),np.sin(angle)])
    block = 480
    padded = np.pad(voice.mean(axis=1),(0,(-samples)%block)).reshape(-1,block)
    speech = np.clip(np.sqrt((padded**2).mean(axis=1))/.035,0,1)
    # The 40 ms look-ahead protects word onsets. A 220 ms release leaves space between clauses.
    envelope = np.zeros(len(speech))
    state = 0
    for i in range(len(speech)):
        aim = max(speech[i:min(i+5,len(speech))])
        state += (aim-state) * (0.36 if aim > state else .045)
        envelope[i] = state
    duck = np.interp(np.arange(samples),np.arange(len(speech))*block,envelope).astype("float32")
    voice *= edit["voice_gain"]
    bed = music * (level(edit["bed_db"]) * 10 ** (edit["duck_db"] * duck / 20))[:,None]
    summed = voice + bed + effects
    for name, track in [("score",music),("effects",effects),("voice",voice),("premaster",summed)]:
        if np.max(np.abs(track)) >= 1:
            raise ValueError(f"Clipping in {name}; adjust levels in sound-edit.json")
        sf.write(directory / f"audio/{name}.wav",track,RATE,subtype="PCM_24")
    master(directory/"audio/premaster.wav",directory/"audio/mix.wav",directory/"audio/master.json")
