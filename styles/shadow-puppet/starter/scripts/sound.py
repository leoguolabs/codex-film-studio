"""Synthesize English narration once and perform the timeline's original score at 48 kHz."""
import hashlib
import json
import math
import os
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import gaussian_filter1d, maximum_filter1d

root = Path(__file__).resolve().parents[1]
film_path = root / 'timeline.json'
film = json.loads(film_path.read_text())
rate = 48000
length = round(film['duration'] * rate)
out = root / 'audio'
takes = out / 'takes'
takes.mkdir(exist_ok=True, parents=True)
rng = np.random.default_rng(37)
voice, score, fx = [np.zeros((length, 2), np.float32) for _ in range(3)]

def add(stem, at, raw, gain, pan=0):
    start = round(at * rate)
    n = min(len(raw), length-start)
    if n > 0:
        stem[start:start+n] += raw[:n,None] * gain * np.sqrt([1-pan,1+pan])

def instrument(kind, midi, sec):
    t = np.arange(max(1, round(sec*rate))) / rate
    env = np.minimum(1,t/.008) * np.minimum(1,(sec-t)/.035)
    freq = 440 * 2**((midi-69)/12)
    ph = 2*np.pi*freq*t
    library = film.get('samples', {}).get(kind, [])
    if library:
        key, path = min(library,key=lambda item:abs(midi-item[0]))
        wave, sr = sf.read(root/path)
        if wave.ndim == 2: wave = wave.mean(axis=1)
        scale = sr/rate * 2**((midi-key)/12)
        a = np.interp(np.arange(len(t))*scale,np.arange(len(wave)),wave,right=0)
        return a/max(.001,np.max(abs(a))) * env
    if kind == 'bow':
        p = ph + .41*np.sin(2*np.pi*5.1*t) + .07*np.sin(2*np.pi*2.3*t)
        a = sum(np.sin(k*p)*np.exp(-k/4)/k**.40 for k in range(1,12))
        env *= np.minimum(1,t/.17)*np.minimum(1,(sec-t)/.23)
    elif kind == 'pluck':
        a = sum(np.sin(k*ph)*np.exp(-t*(2+k*1.4))/k**1.1 for k in range(1,9))
    elif kind in ('gong','block','drum'):
        modes={'gong':[(1,1), (1.47,.72), (2.12,.57), (2.65,.43),(3.81,.37),(5.22,.28)],
               'block':[(1,1),(2.31,.51),(3.64,.28)],'drum':[(1,1),(1.54,.47),(2.26,.25)]}
        decay={'gong':1.5,'drum':8,'block':29}[kind]
        a=sum(g*np.sin(ph*k + (2.8 if kind=='drum' else .68)*np.sin(t*27)*np.exp(-t*9))*np.exp(-t*decay*k**.5) for k,g in modes[kind])
    elif kind in ('water','cloth','wind'):
        band={'water':[720,4800],'cloth':[350,3700],'wind':[110,1000]}[kind]
        a=signal.sosfilt(signal.butter(2,band,fs=rate,btype='bandpass',output='sos'),rng.normal(size=len(t)))
        env *= np.sin(np.pi*t/sec)**.72*(.72+.20*np.sin(t*18)+.08*np.cos(t*31))
    else:
        raise ValueError(f'Unknown instrument {kind}')
    return env*a/max(.01,np.max(abs(a)))

def stamp(s):
    ms=round(s*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

engine=None
subs=[]
for i,c in enumerate(film['voice']):
    speaker=c.get('speaker',film.get('speaker','am_michael'))
    speed=c.get('speed',film.get('speed',.96))
    tag=hashlib.sha256(json.dumps([c['text'],speaker,speed]).encode()).hexdigest()[:12]
    wav=root/c['wav'] if 'wav' in c else takes/f'{i+1:02}-{tag}.wav'
    if 'wav' in c and not wav.is_file():
        raise FileNotFoundError(wav)
    if not wav.exists():
        if engine is None:
            from kokoro_onnx import Kokoro
            cache=Path(os.getenv('KOKORO_MODELS',Path.home()/'.cache/lightbox-voice'))
            engine=Kokoro(str(cache/'kokoro-v1.0.onnx'),str(cache/'voices-v1.0.bin'))
        pcm,sr=engine.create(c['text'],voice=speaker,speed=speed,lang='en-gb' if speaker.startswith('b') else 'en-us')
        sf.write(wav,pcm,sr,subtype='PCM_24')
    raw,sr=sf.read(wav,always_2d=True); raw=raw.mean(axis=1)
    gcd=math.gcd(rate,sr); raw=signal.resample_poly(raw,rate//gcd,sr//gcd)
    end=c['at']+len(raw)/rate
    next_at=film['voice'][i+1]['at'] if i+1<len(film['voice']) else film['duration']
    if end>next_at: raise ValueError(f'Take {i+1} overlaps the next cue by {end-next_at:.2f}s')
    c['end']=round(min(next_at,max(c['at']+1.8,end+.42)),3)
    active=raw[np.abs(raw)>.012]
    if not active.size:raise ValueError(f'Silent voice take: {wav}')
    add(voice,c['at'],raw,.128/max(.01,np.sqrt(np.mean(active**2))))
    subs.extend([str(i+1),stamp(c['at'])+' --> '+stamp(c['end']),c.get('caption',c['text']),''])
if (root / 'sound/cues.json').is_file():
    from material_mix import render
    sf.write(out / 'voice.wav', voice, rate, subtype='PCM_24')
    (root / 'captions.srt').write_text('\n'.join(subs))
    film_path.write_text(json.dumps(film, indent=2) + '\n')
    render(root)
    raise SystemExit(0)

for stem,field in [(score,'notes'),(fx,'effects')]:
    for at,kind,key,sec,gain,pan in film.get(field,[]):
        add(stem,at,instrument(kind,key,sec),gain,pan)
duck=gaussian_filter1d(np.minimum(1,maximum_filter1d(abs(voice[::480,0]),size=23)*12),7)
mix=voice+score*(1-.33*np.interp(np.arange(length),np.arange(len(duck))*480,duck)[:,None])+fx
mix*=min(1,.865/max(.001,np.max(abs(mix))))
for name,stem in [('voice',voice),('score',score),('foley',fx),('mix',mix)]:
    sf.write(out/f'{name}.wav',stem,rate,subtype='PCM_24')
if film.get('master_gain_db'):
    from master import master
    (out/'mix.wav').replace(out/'premaster.wav')
    master(root,film['master_gain_db'])
(root/'captions.srt').write_text('\n'.join(subs))
film_path.write_text(json.dumps(film,indent=2)+'\n')
