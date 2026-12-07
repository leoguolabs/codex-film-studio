"""Rebuild music, recorded Foley and the final mix using a production's sound edit."""
import hashlib
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import resample_poly

from material_foley import recorded_effects

RATE = 48000

def read_json(path):
    return json.loads(path.read_text())

def fit_score(project, edit):
    source = project / 'audio' / edit['file']
    if hashlib.sha256(source.read_bytes()).hexdigest() != edit['sha256']:
        raise ValueError('The retained recording differs from the score edit.')
    with tempfile.TemporaryDirectory() as temp:
        wav = Path(temp) / 'score.wav'
        subprocess.run([sys.executable, str(project / 'scripts/ffmpeg_serial.py'), '--',
                        '-nostdin', '-v', 'error', '-i', str(source), '-vn', '-af',
                        f"atempo={edit.get('tempo', 1)}", '-ac', '2', '-ar', str(RATE),
                        '-c:a', 'pcm_f32le', str(wav)], check=True)
        original = sf.read(wav, dtype='float32', always_2d=True)[0]
    original = original[round(edit.get('in', 0) * RATE):]
    length = round(edit['duration'] * RATE)
    result = original[:length].copy()
    if len(result) != length:
        raise ValueError('Source performance is shorter than the requested edit.')
    if cut := edit.get('cut'):
        start = round(cut['at'] * RATE)
        count = round(cut['blend'] * RATE)
        skip = round(cut['skip'] * RATE)
        if start < 0 or start + count > length or len(original) < length + skip:
            raise ValueError('Score splice exceeds its source or timeline.')
        phase = np.linspace(0, np.pi/2, count, dtype='float32')[:, None]
        result[start:start+count] = (result[start:start+count] * np.cos(phase)
                                     + original[start+skip:start+skip+count] * np.sin(phase))
        result[start+count:] = original[start+count+skip:length+skip]
    fade = round(edit['tail'] * RATE)
    if fade:
        result[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return result

def accepted_voice(project, cues, length):
    """Use the same placement/gain as the original print renderer."""
    voice = np.zeros((length, 2), dtype='float32')
    for cue in cues:
        take, rate = sf.read(project / cue['wav'], always_2d=True)
        take = take.mean(axis=1)
        divisor = math.gcd(rate, RATE)
        take = resample_poly(take, RATE//divisor, rate//divisor)
        at = round(cue['at'] * RATE)
        voice[at:at+len(take)] += (take * (.77 / math.sqrt(2)))[:, None]
    return voice

def render(project, rebuild_voice=False):
    audio = project / 'audio'
    edit = read_json(audio / 'score-edit.json')
    cues = read_json(audio / 'cues.json')
    score = fit_score(project, edit)
    if rebuild_voice or not (audio/'voice.wav').exists():
        voice = accepted_voice(project, cues, len(score))
        sf.write(audio/'voice.wav', voice, RATE, subtype='PCM_16')
    voice, rate = sf.read(audio/'voice.wav', dtype='float32', always_2d=True)
    if rate != RATE or voice.shape != score.shape:
        raise ValueError('Voice must cover the same stereo timeline at 48 kHz.')
    fx = recorded_effects(audio/'recordings', read_json(audio/'foley.json'), len(score)/RATE, RATE)
    meter = pyloudnorm.Meter(RATE)
    gain = lambda db: 10 ** (db/20)
    score *= gain(-20.5-meter.integrated_loudness(score))
    clock = np.arange(len(score)) / RATE
    duck = np.zeros(len(score))
    for cue in cues:
        down = np.clip((clock-cue['at']+.14)/.14, 0, 1)
        up = np.clip((cue['end']+.35-clock)/.35, 0, 1)
        np.maximum(duck, down*up, out=duck)
    ride = np.interp(clock, *np.array(edit['music_ride_db']).T)
    bed = score * gain(ride-4.8*duck)[:,None]
    # All component exports start at picture zero. The music file includes mix rides.
    voice_level = gain(-17.5-meter.integrated_loudness(voice))
    dialogue = voice*voice_level
    mix = dialogue + bed + fx
    target = edit.get('integrated_lufs', -15.3)
    master_points = edit.get('master_ride_db', [[0, 0]])
    master_ride = gain(np.interp(clock, *np.array(master_points).T))
    level = master_ride * gain(target-meter.integrated_loudness(mix * master_ride[:, None]))
    peaks = maximum_filter1d(np.max(np.abs(mix*level[:,None]),axis=1), size=961)
    ceiling = gain(edit['peak_dbfs']) if 'peak_dbfs' in edit else .805
    envelope = (level*np.minimum(1,ceiling/np.maximum(peaks,1e-9)))[:,None]
    # voice.wav is the retained dialogue input. Keep it available across rebuilds.
    for filename, stem in [('score',bed),('effects',fx),('voice-mix',dialogue),('mix',mix)]:
        sf.write(audio/(filename+'.wav'),stem*envelope,RATE,subtype='PCM_24')
    mix *= envelope
    print(f'Master {meter.integrated_loudness(mix):.2f} LUFS',flush=True)

if __name__=='__main__':
    render(Path(__file__).resolve().parents[1])
