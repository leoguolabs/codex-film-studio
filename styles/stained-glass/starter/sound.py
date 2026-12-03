"""Retain English takes, score and glass contacts, and time the parchment lines."""
import argparse
import json
import os
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
from math import gcd

ROOT=Path(__file__).resolve().parent
SR=48000
def add(bus, signal, t, pan=0):
    pos=round(t*SR)
    if pos<0: raise ValueError('Negative audio cue')
    n=min(len(bus)-pos,len(signal))
    if n>0:
        levels=np.sqrt(np.array([1-pan,1+pan])*.5)
        bus[pos:pos+n]+=signal[:n,None]*levels

def timbre(kind,note,duration,seed):
    t=np.arange(max(2,round(duration*SR)))/SR
    hz=440*2**((note-69)/12)
    phase=2*np.pi*hz*t
    rng=np.random.default_rng(seed)
    gate=np.minimum(1,t/.035)*np.minimum(1,(duration-t)/.13)
    if kind in ('organ','recorder'):
        phase+=.18*np.sin(t*2*np.pi*4.7)*np.minimum(1,t/.5)
        harmonics=[1,.35,.17,.12,.07] if kind=='organ' else [1,.08,.23,.03,.08]
        wave=sum(a*np.sin((j+1)*phase) for j,a in enumerate(harmonics))
        if kind=='recorder':
            breath=sosfilt(butter(2,[900,3200],fs=SR,btype='bandpass',output='sos'),rng.normal(size=len(t)))
            wave+=.075*breath*(.35+np.exp(-t/.09))
        return gate*wave*(.91+.09*np.sin(t*2.4))
    if kind in ('harp','glass','bell'):
        ratios={'harp':[1,2,3,4,5], 'glass':[1,2.71,4.16,6.81], 'bell':[.5,1,1.2,1.5,2.4,3.02]}[kind]
        wave=sum(np.sin(phase*r)*np.exp(-t*(2+i*.6)/duration)/(1+i*.62) for i,r in enumerate(ratios))
        return wave*np.minimum(1,t/.006)*np.minimum(1,(duration-t)/.12)
    noise=rng.standard_normal(len(t))
    if kind=='crack':
        return sosfilt(butter(2,950,fs=SR,btype='highpass',output='sos'),noise)*np.exp(-t/.04)+.24*np.sin(phase*2.56)*np.exp(-t/.27)
    if kind=='slide':
        return sosfilt(butter(2,[700,2200],fs=SR,btype='bandpass',output='sos'),noise)*np.sin(np.pi*t/duration)**2*.32
    raise ValueError('Unknown instrument '+kind)

def recording(path, stereo=False):
    clip, rate = sf.read(ROOT / path, always_2d=True)
    factor = gcd(rate, SR)
    clip = resample_poly(clip, SR // factor, rate // factor, axis=0)
    if stereo:
        if clip.shape[1] == 1:
            return np.repeat(clip, 2, axis=1)
        if clip.shape[1] != 2:
            raise ValueError('Provide mono or stereo recordings')
        return clip
    return clip.mean(axis=1)

def room(bus):
    rng=np.random.default_rng(75)
    t=np.arange(int(SR*2.1))/SR
    for c in range(2):
        impulse=rng.normal(size=len(t))*np.exp(-t*3.3)*.0016
        impulse[:int(.032*SR)]=0
        for at,g in [(.037,.16),(.069,.11),(.107,.07),(.158,.05)]:impulse[int((at+.005*c)*SR)]+=g
        bus[:,c]+=fftconvolve(bus[:,c],impulse,mode='full')[:len(bus)]
    return bus

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--voice',default='bf_alice')
    parser.add_argument('--speed',type=float,default=.89)
    args=parser.parse_args()
    cfg=json.loads((ROOT/'film.json').read_text())
    audio=ROOT/'audio'; audio.mkdir(exist_ok=True)
    n=round(cfg['duration']*SR)
    voice=np.zeros((n,2)); duck=np.ones(n)
    captions=[];model=None;previous_end=0
    supplied = cfg.get('voice_files', [])
    if supplied and len(supplied) != len(cfg['lines']):
        raise ValueError('Provide one voice_files entry per spoken line')
    for i,(at,text) in enumerate(cfg['lines']):
        take=audio/f'line-{i+1:02d}.wav'; receipt=take.with_suffix('.json')
        settings=[text,args.voice,args.speed]
        if supplied and supplied[i]:
            clip = recording(supplied[i])
        elif not take.exists() or not receipt.exists() or json.loads(receipt.read_text())!=settings:
            if model is None:
                from kokoro_onnx import Kokoro
                model=Kokoro(os.environ['KOKORO_MODEL'],os.environ['KOKORO_VOICES'])
            clip,sr=model.create(text,voice=args.voice,speed=args.speed,lang='en-gb' if args.voice.startswith('b') else 'en-us')
            sf.write(take,clip,sr,subtype='PCM_24');receipt.write_text(json.dumps(settings))
        if not supplied or not supplied[i]:
            clip = recording(take)
        end=at+len(clip)/SR
        if at<previous_end or end>cfg['duration']:raise ValueError(f'Speech overlaps next cue or exceeds film: line {i+1}, ends {end:.2f}')
        previous_end=end
        add(voice,clip,at);nxt=cfg['lines'][i+1][0] if i+1<len(cfg['lines']) else cfg['duration']
        captions.append(dict(t0=at,t1=min(nxt-.34,end+.45),text=text))
        a=max(0,int((at-.22)*SR));b=min(n,int((end+.4)*SR));ts=np.arange(a,b)/SR
        duck[a:b]=np.minimum(duck[a:b],1-.59*np.minimum(np.clip((ts-at+.22)/.22,0,1),np.clip((end+.4-ts)/.4,0,1)))
    (ROOT/'captions.json').write_text(json.dumps(captions,indent=2))
    voice*=.76/max(.01,np.max(abs(voice)))
    stems=[]
    for key,peak in [('notes',.26),('effects',.34)]:
        bus=np.zeros_like(voice)
        for i,event in enumerate(cfg[key]):
            at,kind,pitch,d,vol,*p=event
            add(bus,timbre(kind,pitch,d,500+i)*vol,at,p[0] if p else 0)
        room(bus)
        for event in cfg.get('recorded_' + key, []):
            at, path, gain = event
            first = round(at * SR)
            if not 0 <= first < n:
                raise ValueError(f'Recorded cue starts outside film: {path}')
            clip = recording(path, stereo=True)[:n-first]
            bus[first:first+len(clip)] += clip * gain
        if key=='notes':
            for a,b in cfg.get('silences',[]):
                on=int(a*SR);off=int(b*SR);r=int(.014*SR)
                bus[max(0,on-r):on]*=np.linspace(1,0,min(r,on))[:,None]
                bus[on:off]=0
                bus[off:off+r]*=np.linspace(0,1,len(bus[off:off+r]))[:,None]
        bus*=peak/max(.1,np.max(abs(bus)));stems.append(bus)
    mix=voice+stems[0]*duck[:,None]+stems[1]
    fade=min(n,int(.45*SR));mix[-fade:]*=np.linspace(1,0,fade)[:,None]
    for name,bus in zip(['voice','score','foley','mix'],[voice,*stems,mix]):
        sf.write(audio/(name+'.wav'),bus/max(1,np.max(abs(bus))/.95),SR,subtype='PCM_24')
if __name__=='__main__':main()
