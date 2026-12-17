"""Compose original chip music and timed Foley from content/score.json. Retain stems."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from math import gcd
root=Path(__file__).resolve().parents[1]
read=lambda name:json.loads((root/'content'/name).read_text())
cfg=read('score.json');cues=read('cues.json');sr=48000;N=round(sr*read('narration.json')['duration'])
out=root/'audio';out.mkdir(exist_ok=True);rng=np.random.default_rng(843)
music=np.zeros((N,2),'f4');effects=np.zeros_like(music);voice=np.zeros(N,'f4');duck=np.ones(N,'f4')
def add(dest,t,s,amp=1,pan=0):
    start=round(t*sr)
    if start<0 or start>=len(dest):return
    s=s[:len(dest)-start]*amp
    if dest.ndim==1:dest[start:start+len(s)]+=s
    else:dest[start:start+len(s)]+=s[:,None]*np.array([1-max(0,pan),1+min(0,pan)])
def tone(hz,dur,kind='tri',duty=.25,slide=0):
    t=np.arange(round(sr*dur))/sr
    phase=np.cumsum(hz*2**(slide*t/max(dur,.001)/12))/sr
    if kind=='noise':w=rng.choice([-1.,1.],size=(len(t)+5)//6).repeat(6)[:len(t)]
    elif kind=='tri':w=np.round((4*abs(phase%1-.5)-1)*7)/7
    else:w=np.where(phase%1<duty,1.,-1.)-(2*duty-1)
    env=np.minimum(t/.009,1)*np.exp(-t/max(dur*.7,.01))*np.minimum((dur-t)/max(.012,dur*.2),1)
    return (w*env).astype('f4')
def hz(m):return 440*2**((m-69)/12)
for section in cfg['sections']:
    start,end=section['at'],section['end'];beat=60/section['bpm'];seq=section['melody'];bass=section['bass'];mode=section['mode']
    if mode=='silence':continue
    buf=np.zeros((round(sr*end)-round(sr*start),2),'f4')
    for j,t in enumerate(np.arange(0,end-start,beat/2)):
        m=seq[j%len(seq)]
        if m is not None:
            add(buf,t,tone(hz(m),beat*.46,'pulse',.125 if mode=='handheld' else .25),.095,-.12)
            if mode=='full':
                add(buf,t+.17,tone(hz(m),beat*.46,'pulse'),.022,.55)
                if j%4==0:add(buf,t,tone(hz(m-7),beat*.8),.038,.25)
        if j%4==0:add(buf,t,tone(hz(bass[j//4%len(bass)]),beat*1.7),.11)
        if j%2==1 and mode in ['full','eight']:add(buf,t,tone(900,.055,'noise'),.025,.2)
    if mode in ['faded','handheld','eight']:
        mono=buf.mean(1)
        if mode=='handheld':mono=np.round(mono[::4]*64).repeat(4)[:len(buf)]/64
        mono=sosfilt(butter(2,2100 if mode=='faded' else 4200,fs=sr,output='sos'),mono)
        buf[:]=mono[:,None]
    fade=min(650,len(buf)//2);buf[:fade]*=np.linspace(0,1,fade)[:,None];buf[-fade:]*=np.linspace(1,0,fade)[:,None]
    music[round(sr*start):round(sr*end)]+=buf
for t,kind,pitch,duration,level,slide in cfg.get('fx',[]):
    add(effects,t,tone(hz(pitch),duration,kind,.25,slide),level)
for cue in cues:
    take,rate=sf.read(root/cue['wav'],dtype='float32')
    if take.ndim>1:take=take.mean(axis=1)
    if rate!=sr:g=gcd(rate,sr);take=resample_poly(take,sr//g,rate//g)
    add(voice,cue['start'],take,.63/max(.01,np.max(np.abs(take))))
    a=round(sr*cue['start']);b=min(N,a+len(take));pre=max(0,a-round(sr*.06));post=min(N,b+round(sr*.3))
    duck[pre:a]=np.minimum(duck[pre:a],np.linspace(1,.43,a-pre));duck[a:b]=.43;duck[b:post]=np.minimum(duck[b:post],np.linspace(.43,1,post-b))
    for i,ch in enumerate(cue['text']):
        if i%3==0 and ch.isalnum():add(effects,cue['start']+i/38,tone(860,.018,'pulse',.125),.013)
for lo,hi in cfg.get('silences',[]):
    a,b=round(sr*lo),round(sr*hi)
    if np.max(np.abs(voice[a:b]))>.001:raise ValueError('Silence overlaps a voice')
    music[a:b]=0;effects[a:b]=0
mix=music*duck[:,None]+effects+voice[:,None]
gain=min(1.35,.91/max(.001,np.max(np.abs(mix))))
for name,samples in [('music',music),('effects',effects),('voice',voice),('mix',mix*gain)]:sf.write(out/(name+'.wav'),samples,sr,subtype='PCM_16')

target_lufs=cfg.get('target_lufs')
if target_lufs is not None:
    import subprocess,sys
    (out/'mix.wav').replace(out/'premaster.wav')
    subprocess.run([sys.executable,Path(__file__).with_name('master.py'),out/'premaster.wav',out/'mix.wav','--lufs',str(target_lufs)],check=True)
