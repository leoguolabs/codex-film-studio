"""Edit a retained score and place recorded contacts against a 24 fps print film."""
import json
import math
from pathlib import Path

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

RATE = 48000


def read_audio(path):
    audio, rate = sf.read(path, dtype='float32', always_2d=True)
    if rate != RATE:
        g = math.gcd(rate, RATE)
        audio = signal.resample_poly(audio, RATE // g, rate // g, axis=0)
    if audio.shape[1] == 1:
        audio = np.repeat(audio, 2, axis=1)
    return audio


def db(level):
    return 10 ** (level / 20)


def mix_print(root, models):
    from voice import make_voice
    root = Path(root)
    cfg = json.loads((root / 'sound-edit.json').read_text())
    if not cfg.get('regions') or not cfg.get('contacts'):
        raise ValueError('An empty recorded-sound plan needs score regions and recorded contacts.')
    film = json.loads((root / 'film.json').read_text())
    folder = root / 'audio'
    length = round(RATE * film['duration'])
    music = np.zeros((length, 2), dtype=np.float32)
    raw = read_audio(root / cfg['music'])
    for edit in cfg['regions']:
        start, end, dest = [round(edit[k] * RATE) for k in ('source_in', 'source_out', 'at')]
        count = min(end - start, length - dest)
        excerpt = raw[start:start + count].copy()
        if len(excerpt) != count or count <= 0:
            raise ValueError(f'Invalid music edit {edit}')
        for key in ('fade_in', 'fade_out'):
            n = min(count, round(edit.get(key, 0) * RATE))
            if n:
                fade = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
                if key == 'fade_in':
                    excerpt[:n] *= fade
                else:
                    excerpt[-n:] *= fade[::-1]
        music[dest:dest + count] += excerpt
    meter = pyloudnorm.Meter(RATE)
    music *= db(cfg['score_lufs'] - meter.integrated_loudness(music))
    secs = np.arange(length) / RATE
    for ride in cfg['rides']:
        music *= db(np.interp(secs, ride['time'], ride['db']))[:, None]
    voice = np.zeros_like(music)
    duck = np.ones(length)
    for cue in make_voice(film, models):
        a = read_audio(root / cue['wav'])
        a *= .145 / max(.001, np.sqrt(np.mean(a * a)))
        start = round(cue['at'] * RATE)
        count = min(len(a), length - start)
        voice[start:start + count] += a[:count]
        # A gentle entrance and release leave audible phrases between lines.
        envelope = np.interp(secs, [cue['at']-.12, cue['at'], cue['end'], cue['end']+.40],
                             [1, db(cfg['duck_db']), db(cfg['duck_db']), 1])
        duck = np.minimum(duck, envelope)
    effects = np.zeros_like(music)
    sources = {}
    spots = []
    for cue in cfg['contacts']:
        file = cue['source']
        if file not in sources:
            sources[file] = read_audio(root / file).mean(axis=1)
        anchor = round(cue['mark'] * RATE)
        left = max(0, anchor - round(cue['lead'] * RATE))
        right = min(len(sources[file]), anchor + round(cue['tail'] * RATE))
        take = sources[file][left:right].copy()
        speed = cue.get('speed', 1)
        if speed != 1:
            take = signal.resample(take, round(len(take) / speed))
        lead = round((anchor - left) / speed)
        start = round(cue['frame'] * RATE / 24) - lead
        if start < 0 or start >= length or len(take) < 32:
            raise ValueError(f'Invalid contact {cue}')
        take = signal.sosfilt(signal.butter(2, [65, cue.get('lowpass', 10000)],
                                   btype='bandpass', fs=RATE, output='sos'), take)
        a, b = min(96, len(take)//4), min(round(.018*RATE), len(take)//3)
        take[:a] *= np.linspace(0, 1, a)
        take[-b:] *= np.linspace(1, 0, b)
        take *= db(cue['peak_db']) / max(1e-6, np.max(abs(take)))
        pan = cue.get('pan', 0)
        stereo = take[:, None] * np.sqrt([1-pan, 1+pan])
        count = min(len(stereo), length - start)
        effects[start:start+count] += stereo[:count]
        spots.append({'action':cue['action'], 'frame':cue['frame'], 'source':file,
                      'source_mark':cue['mark'], 'placed_at':(start+lead)/RATE})
    final = voice + music * duck[:, None] + effects
    for ride in cfg.get('mix_rides', []):
        final *= db(np.interp(secs, ride['time'], ride['db']))[:, None]
    final *= db(cfg.get('mix_lufs', -15.1) - meter.integrated_loudness(final))
    peak = maximum_filter1d(np.max(np.abs(final), axis=1), size=481)
    final *= np.minimum(1, db(cfg.get('ceiling_db', -2.1)) / np.maximum(1e-6, peak))[:, None]
    for name, data in [('voice',voice),('score',music),('effects',effects),('mix',final)]:
        sf.write(folder / (name+'.wav'), data, RATE, subtype='PCM_24')
    (folder/'contact-check.json').write_text(json.dumps(spots,indent=2)+'\n')
