"""Cut an external score and spot material sounds on the picture's frame clock."""
import argparse
import json
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

SR = 48000


def read_audio(path):
    data, rate = sf.read(path, always_2d=True)
    common = gcd(rate, SR)
    return resample_poly(data, SR // common, rate // common, axis=0)


def ramp(data, attack, release):
    for part, duration in ((data, attack), (data[::-1], release)):
        size = min(len(data), max(0, round(duration * SR)))
        if size:
            part[:size] *= np.linspace(0, 1, size)[:, None]


def gain(db):
    return 10 ** (db / 20)


def sound_at(event, clips):
    """A recorded contact or a damped fundamental with a brief bright strike."""
    seconds = event['seconds']
    if 'hz' in event:
        t = np.arange(round(seconds * SR)) / SR
        w = 2 * np.pi * event['hz'] * t
        mono = (np.sin(w) * np.exp(-3.4*t)
                + .095*np.sin(w*2.003) * np.exp(-9*t)
                + .13*np.sin(w*6.27) * np.exp(-29*t))
    else:
        original = clips[event['sound']]
        pos = np.arange(round(seconds * SR)) * event.get('speed', 1) + round(event.get('in', 0)*SR)
        mono = np.interp(pos, np.arange(len(original)), original, right=0)
    if 'lowpass' in event:
        mono = sosfilt(butter(2, event['lowpass'], fs=SR, output='sos'), mono)
    pan_angle = (event.get('pan', 0) + 1)*np.pi/4
    stereo = mono[:, None] * np.array([np.cos(pan_angle), np.sin(pan_angle)])
    ramp(stereo, event.get('attack', .001), event.get('release', .025))
    return stereo * gain(event['peak_db']) / max(1e-8, np.max(np.abs(stereo)))


def underlay(envelope, lo, hi, floor, attack, release):
    """Use the lower gain where dialogue or object-priority windows overlap."""
    begin, end = max(0, lo-attack), min(len(envelope), hi+release)
    if not 0 <= lo <= hi <= len(envelope):
        raise ValueError(f'Invalid sound window {lo}:{hi}')
    env = np.r_[np.linspace(1, floor, lo-begin, endpoint=False),
                np.full(hi-lo, floor), np.linspace(floor, 1, end-hi)]
    envelope[begin:end] = np.minimum(envelope[begin:end], env)


def mix(plan_path, output):
    plan = json.loads(plan_path.read_text())
    root = plan_path.parent
    index = lambda frame: round(frame * SR / plan['fps'])
    length = index(plan['frames'])
    music = np.zeros((length, 2))
    effects = np.zeros_like(music)
    performance = read_audio(root/plan['music_file'])
    for edit in plan['edits']:
        lo, hi = map(index, edit['frames'])
        start = round(edit['source_seconds']*SR)
        part = performance[start:start+hi-lo].copy()
        if not 0 <= lo < hi <= length or start < 0 or len(part) != hi-lo:
            raise ValueError(f'Score edit outside source or picture: {edit}')
        ramp(part, edit.get('attack', .012), edit.get('release', .045))
        music[lo:hi] += part * gain(plan['music_gain_db'] + edit.get('gain_db', 0))
    clips = {k:read_audio(root/name).mean(axis=1) for k,name in plan['materials'].items()}
    for event in plan['effects']:
        lo = index(event['frame'])
        if not 0 <= lo < length:
            raise ValueError(f"Effect outside picture: {event['frame']}")
        part = sound_at(event, clips)[:length-lo]
        effects[lo:lo+len(part)] += part
    for a,b in plan.get('stops', []):
        env = np.ones(length)
        underlay(env, index(a), index(b), 0, round(.012*SR), round(.006*SR))
        music *= env[:,None]
        effects *= env[:,None]
    level = np.ones(length)
    for window in plan.get('object_windows', []):
        a,b = map(index, window['frames'])
        underlay(level, a, b, gain(window['db']), round(.08*SR), round(.22*SR))
    music *= level[:,None]
    cues_file = root/plan['cues_file']
    cues = json.loads(cues_file.read_text())
    voice = np.zeros(length)
    if 'voice_file' in plan:
        original = read_audio(root/plan['voice_file']).mean(axis=1)
        voice[:min(length,len(original))] = original[:length]
    else:
        for cue in cues:
            take = read_audio(cues_file.parent.parent/cue['wav']).mean(axis=1)
            take = np.tanh(2.6*sosfilt(butter(3,[215,5100],fs=SR,btype='bandpass',output='sos'),take))
            i = round(cue['start']*SR)
            take = take[:length-i]
            voice[i:i+len(take)] += take*.72/max(np.max(np.abs(take)),1e-8)
    duck = np.ones(length)
    for cue in cues:
        underlay(duck, round(cue['start']*SR), round(cue['speech_end']*SR),
                 gain(plan.get('speech_duck_db',-8)), round(.10*SR), round(.29*SR))
    mixdown = music*duck[:,None] + effects + voice[:,None]*gain(plan.get('voice_gain_db',0))
    ceiling = gain(-1.7)
    peak = np.max(np.abs(resample_poly(mixdown,4,1,axis=0)))
    master_gain = min(1, ceiling/max(1e-8,peak))
    output.mkdir(parents=True,exist_ok=True)
    for name,data in [('music',music),('foley',effects),('voice',voice),('mix',mixdown*master_gain)]:
        sf.write(output/(name+'.wav'),data,SR,subtype='PCM_24')
    return master_gain


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan',type=Path)
    parser.add_argument('--output',type=Path,default=Path('audio'))
    args = parser.parse_args()
    print(f'Master gain {20*np.log10(mix(args.plan,args.output)):.2f} dB')
