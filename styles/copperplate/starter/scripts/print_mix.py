"""Edit a retained music performance and place recorded contacts on the print timeline."""
import json
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from material_foley import recorded_effects

RATE = 48000


def read_audio(path):
    data, rate = sf.read(path, always_2d=True)
    if rate != RATE:
        common = gcd(rate, RATE)
        data = resample_poly(data, RATE // common, rate // common, axis=0)
    if data.shape[1] == 1:
        data = np.repeat(data, 2, axis=1)
    if data.shape[1] != 2:
        raise ValueError(f"Expected a mono or stereo recording: {path}")
    return data


def edited_music(root, config, length):
    source = read_audio(root / config["file"])
    music = np.zeros((length, 2))
    for segment in config["segments"]:
        start, end = (round(t * RATE) for t in segment["source"])
        at = round(segment["at"] * RATE)
        if not 0 <= start < end <= len(source) or at < 0 or at + end - start > length:
            raise ValueError(f"Music edit falls outside its recording or picture: {segment}")
        take = source[start:end].copy()
        for edge, seconds in zip((take, take[::-1]), segment["fades"]):
            count = round(seconds * RATE)
            if not 0 <= count <= len(take):
                raise ValueError(f"Invalid fade in {segment}")
            if count:
                edge[:count] *= np.sin(np.linspace(0, np.pi / 2, count))[:, None] ** 2
        music[at:at+len(take)] += take * 10 ** (segment.get("gain_db", 0) / 20)
    rms = np.sqrt(np.mean(music ** 2))
    if rms < 1e-7:
        raise ValueError("The selected music is silent")
    target = 10 ** (config["rms_dbfs"] / 20)
    return music * min(target / rms, 0.90 / np.max(np.abs(music)))


def narration(root, spec, cues, length):
    if spec.get("voice_file"):
        voice = read_audio(root / spec["voice_file"])
        if len(voice) != length:
            raise ValueError("Locked narration length does not match the picture")
        return voice
    voice = np.zeros((length, 2))
    for cue in cues:
        take = read_audio(root / cue["wav"])
        at = round(cue["start"] * RATE)
        if at < 0 or at + len(take) > length:
            raise ValueError(f"Narration exceeds picture at {cue['id']}")
        voice[at:at+len(take)] += take
    return voice


def mix_recordings(root):
    root = Path(root)
    load = lambda name: json.loads((root / "content" / name).read_text())
    spec, timeline, cues = (load(name) for name in ("sound-edit.json", "timeline.json", "cues.json"))
    length = round(timeline["duration"] * RATE)
    music = edited_music(root, spec["score"], length)
    fx = recorded_effects(root, load(spec["foley_sheet"]), timeline["duration"], RATE)
    voice = narration(root, spec, cues, length)
    time = np.arange(length) / RATE
    duck_db = np.zeros(length)
    for cue in cues:
        start, end = cue["start"], cue["speech_end"]
        env = np.clip((time - start + .14) / .14, 0, 1) * np.clip((end + .32 - time) / .32, 0, 1)
        duck_db = np.maximum(duck_db, env * spec["speech_duck_db"])
    bed = music * (10 ** (-duck_db[:, None] / 20))
    mix = voice + bed + fx
    gain = min(1., .92 / max(np.max(np.abs(mix)), .001))
    tracks = {"music": music, "foley": fx, "voice": voice, "mix": mix * gain}
    audio = root / "audio"
    audio.mkdir(exist_ok=True)
    for name, track in tracks.items():
        temp = audio / (name + ".tmp.wav")
        sf.write(temp, track, RATE, subtype="PCM_24")
        temp.replace(audio / (name + ".wav"))
