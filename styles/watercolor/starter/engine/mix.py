"""Mix an authored score and paper Foley with the English WAV takes at 48 kHz."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d
from scipy.signal import resample_poly
from math import gcd
root=Path(__file__).resolve().parents[1]
config=json.loads((root/'content/narration.json').read_text());cues=json.loads((root/'content/cues.json').read_text());sound=json.loads((root/'content/sound.json').read_text())
rate=48000;count=round(config['duration']*rate);dest=root/'audio';dest.mkdir(exist_ok=True)
def read(file):
 x,sr=sf.read(file,always_2d=True,dtype='float32');d=gcd(sr,rate)
 return resample_poly(x,rate//d,sr//d,axis=0) if sr!=rate else x
def add(track,start,samples):
 k=round(start*rate);n=min(len(samples),len(track)-k)
 if n>0:track[k:k+n]+=samples[:n]
voice=np.zeros(count,np.float32)
for q in cues:
 x=read(root/q['wav']).mean(axis=1)
 x=signal.sosfilt(signal.butter(2,85,fs=rate,btype='highpass',output='sos'),x)
 level=np.sqrt(np.mean(x**2)); x=np.tanh(x/max(.0001,level)*.17)*.78
 add(voice,q['start'],x)
score=np.zeros((count,2),np.float32)
if sound.get('source'):
 x=read(root/sound['source']);start=round(rate*sound.get('offset',0));clip=x[start:start+count]
 if len(clip)<count: raise ValueError('Score source too short')
 score[:]=clip; score*=.105/max(.001,np.sqrt(np.mean(score**2)))
else:
 beat=60/sound['bpm']; chords=sound['chords'];mel=sound['melody']
 def note(midi,dur,kind):
  t=np.arange(round(rate*dur))/rate;f=440*2**((midi-69)/12)
  if kind=='reed':
   env=(1-np.exp(-t*5))*np.clip((dur-t)/.6,0,1)*np.exp(-t*.57)
   ph=2*np.pi*f*t+.015*np.sin(2*np.pi*4.6*t);return env*(np.sin(ph)+.135*np.sin(2*ph)+.065*np.sin(3*ph))
  env=(1-np.exp(-t*66))*np.exp(-t*(1.55 if kind=='bass' else 2.45))*np.clip((dur-t)/.18,0,1)
  return env*(np.sin(2*np.pi*f*t)+.38*np.exp(-t*2)*np.sin(2*np.pi*f*2.001*t)+.13*np.exp(-t*5)*np.sin(2*np.pi*f*3.002*t))
 def play(at,midi,dur,kind,amp,pan):
  n=note(midi,dur,kind)[:,None]*np.array([np.sqrt(1-pan),np.sqrt(pan)])[None,:]*amp
  add(score,at,n);add(score,at+.093,n[:,::-1]*.13);add(score,at+.219,n*.065)
 for bar,at in enumerate(np.arange(.4,config['duration']-1,4*beat)):
  ch=chords[bar%len(chords)]
  play(at,ch[0]-12,3.4,'bass',.10,.44)
  for j,idx in enumerate([0,1,2,1,3,2]):
   play(at+j*beat*.60,ch[idx%len(ch)],1.9,'key',.085*(1-.045*j),.27+.08*idx)
  phrase=mel[bar%len(mel)]
  for pos,midi,length in phrase:play(at+beat*pos,midi,length*beat+.25,'reed',.062,.62)
fade=np.minimum(1,np.arange(count)/(rate*1.1))*np.minimum(1,np.arange(count)[::-1]/(rate*2.5));score*=fade[:,None]
foley=np.zeros_like(score);rng=np.random.default_rng(sound.get('seed',72))
for at,dur,kind,amp,pan in sound.get('events',[]):
 t=np.arange(round(dur*rate))/rate
 noise=rng.standard_normal(len(t));env=np.maximum(0,np.sin(np.pi*t/dur))**1.25
 if kind=='stamp':s=np.exp(-t*19)*(np.sin(2*np.pi*(78*t-12*t*t))+.1*noise)
 elif kind=='drop':s=np.exp(-t*13)*np.sin(2*np.pi*(820*t+170*t*t))
 else:
  low,high={'brush':(900,6200),'wind':(140,1700),'surf':(180,4300),'scratch':(1600,7000),'rustle':(620,5400)}[kind]
  s=signal.sosfilt(signal.butter(3,[low,high],fs=rate,btype='bandpass',output='sos'),noise)
  s*=env*(.72+.28*np.sin(t*(32 if kind in ['brush','scratch'] else 3.4)))
 add(foley,at,s[:,None]*amp*np.array([np.sqrt(1-pan),np.sqrt(pan)]))
duck=np.zeros(count,np.float32)
for q in cues:
 a=round(rate*q['start']);b=round(rate*q['speech_end']);duck[a:b]=1
win=np.ones(121)/121;sm=np.interp(np.arange(count)/120,np.arange(len(duck[::120])),np.convolve(duck[::120],win,'same'))
mix=voice[:,None]+score*(1-.40*sm[:,None])+foley
peak=maximum_filter1d(np.max(abs(mix),axis=1),size=481);mix*=np.minimum(1,.87/np.maximum(.0001,peak))[:,None]
for name,x in [('voice',voice),('music',score),('foley',foley),('mix',mix)]:sf.write(dest/(name+'.wav'),x,rate,subtype='PCM_16')
