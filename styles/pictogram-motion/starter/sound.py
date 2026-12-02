"""Picture-timed Kokoro takes, tuned percussion, bass, drums, pad and prop contacts."""
import json
import math
import os
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal
from master import master

SR = 48000
A = Path('audio')
TAU = math.tau

def pitch(note):
    return 440 * 2 ** ((note-69) / 12)

def put(bus, clip, when, gain=1, pan=0):
    start = round(when*SR)
    if start < 0 or start >= len(bus):
        return
    n = min(len(bus)-start, len(clip))
    bus[start:start+n] += gain*clip[:n,None]*np.array([1-pan*.46,1+pan*.46])

def bell(note, length, decay=4, bright=.3):
    t = np.arange(round(length*SR))/SR
    phase = TAU*pitch(note)*t
    return ((np.sin(phase)+bright*np.sin(phase*3.98)*np.exp(-t*12)
             +.09*np.sin(phase*7.95)*np.exp(-t*8))*np.exp(-decay*t)
            *np.minimum(1,t/.004)*np.minimum(1,(length-t)/.04))

def contact(kind, note, rng):
    sec = {'hiss':.33,'slide':.25,'roll':.34,'snap':.14,'thump':.21,'ring':.58,'click':.08,'brush':.27}.get(kind,.15)
    t = np.arange(round(SR*sec))/SR
    noise = rng.normal(0,1,len(t))
    if kind=='ring':
        return bell(note,sec,6,.52)
    if kind in ('slide','hiss','brush','roll'):
        filtered=signal.sosfilt(signal.butter(2,[580,5600],btype='bandpass',fs=SR,output='sos'),noise)
        mod=.32+.68*np.cos(t*TAU*19)**4 if kind=='roll' else 1
        return filtered*np.sin(np.pi*t/sec)**1.5*mod
    sweep=TAU*(pitch(note)*.45*t+3.4*(1-np.exp(-t*47)))
    return .7*np.sin(sweep)*np.exp(-t*(24 if kind=='thump' else 60))+noise*np.exp(-t*110)*.35

def srt_time(t):
    m=round(t*1000)
    return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'

def voice(f):
    engine=None
    cues=f['cues']
    timed=[]
    bus=np.zeros((round(f['duration']*SR),2),dtype='float32')
    for i,c in enumerate(cues):
        take=A/f'take-{i+1:02}.wav'
        tag=take.with_suffix('.json')
        args={k:c.get(k,default) for k,default in [('say',''),('voice','bf_emma'),('speed',.94)]}
        if c.get('recording'):
            take=Path(c['recording'])
            if not take.is_file():
                raise FileNotFoundError(take)
        elif not(take.is_file() and tag.is_file() and json.loads(tag.read_text())==args):
            if engine is None:
                from kokoro_onnx import Kokoro
                engine=Kokoro(os.environ['KOKORO_MODEL'],os.environ['KOKORO_VOICES'])
            lang='en-gb' if args['voice'][0]=='b' else 'en-us'
            raw,sr=engine.create(args['say'],voice=args['voice'],speed=args['speed'],lang=lang)
            sf.write(take,raw,sr,subtype='PCM_24')
            tag.write_text(json.dumps(args,indent=2))
        raw,sr=sf.read(take,always_2d=True)
        raw=raw.mean(axis=1)
        end=c['at']+len(raw)/sr
        next_at=cues[i+1]['at'] if i+1<len(cues) else f['duration']
        if end > next_at+.001:
            raise ValueError(f'Voice overlaps next cue or end: {i+1} ends {end:.2f}, boundary {next_at}')
        g=math.gcd(sr,SR)
        put(bus,signal.resample_poly(raw,SR//g,sr//g),c['at'])
        timed.append(dict(c,end=min(next_at,max(c['at']+1.8,end+.58)),speechEnd=end))
    (A/'timed.json').write_text(json.dumps(timed,indent=2))
    Path('narration.srt').write_text('\n\n'.join(f"{i+1}\n{srt_time(c['at'])} --> {srt_time(c['end'])}\n{c['say']}" for i,c in enumerate(timed))+'\n')
    return bus

def compose(f):
    score=f['score']; seconds=f['duration']; beat=60/score['bpm']
    music=np.zeros((round(SR*seconds),2),dtype='float32'); fx=np.zeros_like(music)
    rng=np.random.default_rng(score.get('seed',84))
    chords=score['chords']
    for b in range(math.ceil(seconds/beat)):
        start=b*beat
        if any(a <= start < z for a,z in score.get('rests',[])):
            continue
        chord=chords[(b//4)%len(chords)];root,*upper=chord
        if b%2==0:
            t=np.arange(round(.34*SR))/SR
            kick=np.sin(TAU*(48*t+2.8*(1-np.exp(-t*45))))*np.exp(-t*15)
            put(music,kick,start,.37)
            put(music,bell(root,.52,5,.21),start+.006,.34)
        else:
            put(music,contact('snap',52,rng),start,.20,.14)
            put(music,contact('hiss',70,rng)[:4500],start,.12,-.18)
        for k,offset in enumerate([.0,.5]):
            if b%4==2 and not k:continue
            note=upper[(b*3+k+b//8)%len(upper)]+(12 if b%8==7 else 0)
            onset=start+(offset+.015*k)*beat
            put(music,bell(note,.71,5.4,.48),onset,.15 if k else .21,(-1)**(b+k)*.37)
            put(music,bell(note,.54,6),onset+.159,.032,.48)
            put(music,contact('brush',note,rng)[:5800],onset,.06,(-1)**b*.5)
        if b%4==0:
            t=np.arange(round(beat*3.9*SR))/SR
            env=np.minimum(1,t/.18)*np.minimum(1,(t[-1]-t)/.32)
            for k,note in enumerate(upper):
                ph=TAU*pitch(note)*t
                put(music,(np.sin(ph)+.35*np.sin(ph*1.003))*.047*env,start,1,(k-1)*.34)
    for s in f['shots']:
        put(fx,contact(s.get('hit','click'),64,rng),s['at'],.16)
    for event in score.get('events',[]):
        when,kind,note,*extra=event
        put(fx,contact(kind,note,rng),when,extra[0] if extra else .27,extra[1] if len(extra)>1 else 0)
    music[-round(.50*SR):]*=np.linspace(1,0,round(.50*SR))[:,None]
    return music,fx

def build(f):
    A.mkdir(exist_ok=True)
    v=voice(f)
    if (A / "dub" / "edit.json").is_file():
        from recorded_mix import build as mix_recordings
        v *= 1.28
        sf.write(A / "voice.wav", v, SR, subtype="PCM_24")
        mix_recordings(f, v)
        return
    m,fx=compose(f)
    # Measure short speech blocks; smooth the gain so music returns between phrases.
    n=round(SR*.02); env=np.array([np.sqrt(np.mean(v[i:i+n,0]**2)) for i in range(0,len(v),n)])
    env=signal.sosfilt(signal.butter(2,.13,output='sos'),np.minimum(1,env/.028))
    duck=1-.42*np.interp(np.arange(len(v)),np.arange(len(env))*n,env)
    v*=1.28;m*=.44;fx*=.66
    mix=v+m*duck[:,None]+fx
    for name,arr in [('voice',v),('score',m),('effects',fx),('premaster',mix)]:
        sf.write(A/(name+'.wav'),np.clip(arr,-.99,.99),SR,subtype='PCM_24')
    master(A/'premaster.wav',A/'mix.wav',A/'master.json')

