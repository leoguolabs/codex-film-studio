"""Original FM/synth-funk miniature from the production's harmony and melody."""
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
import soundfile as sf
from math import gcd
from material_foley import recorded_effects
root=Path(__file__).resolve().parents[1]
load=lambda n:json.loads((root/'content'/n).read_text())
cfg=load('score.json')
dur=load('film.json')['duration']; sr=44100
n=round(sr*dur); music=np.zeros((n,2)); fx=np.zeros_like(music); voice=np.zeros_like(music)
rng=np.random.default_rng(cfg.get('seed',51));beat=60/cfg['bpm']
def add(bus,at,a,pan=0):
 start=round(at*sr);size=min(len(a),n-start)
 if start<0 or size<=0:return
 bus[start:start+size]+=a[:size,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
def note(at,midi,length,kind,vol,pan):
 t=np.arange(max(1,int(sr*length)))/sr; freq=440*2**((midi-69)/12); w=2*np.pi*freq*t
 attack=np.minimum(1,t/(.043 if kind=='brass' else .007))
 release=np.minimum(1,(length-t)/(.11 if kind=='brass' else .046))
 if kind=='keys':a=np.sin(w+1.8*np.exp(-t*6)*np.sin(2*w))+.18*np.sin(5*w)*np.exp(-t*10);a*=np.exp(-2*t)
 elif kind=='bass':a=(np.sin(w)+.26*np.sin(2*w)+.22*np.sin(3*w)+.09*np.sin(7*w)*np.exp(-t*18))*np.exp(-2.8*t)
 else:
  w+=.027*np.sin(2*np.pi*5.2*t);a=sum(np.sin(h*w)/h**1.35 for h in range(1,8))*.8
 add(music,at,a*attack*release*vol,pan)
def perc(at,kind,vol,bus=music):
 length={'kick':.32,'snare':.22,'hat':.09,'bell':1.45,'click':.065,'wash':1.3,'clank':.33}.get(kind,.35)
 t=np.arange(int(sr*length))/sr;noise=rng.standard_normal(len(t));hp=sosfilt(butter(2,3600,fs=sr,btype='highpass',output='sos'),noise)
 if kind=='kick':a=np.sin(2*np.pi*(44*t+1.9*(1-np.exp(-t*38))))*np.exp(-12*t)
 elif kind=='snare':a=(.45*np.sin(2*np.pi*175*t)*np.exp(-19*t)+.52*hp)*np.exp(-14*t)
 elif kind=='bell':a=sum(np.sin(2*np.pi*f*t)*np.exp(-d*t)*v for f,d,v in [(774,2.5,.6),(1466,4,.25),(1993,8,.13)])
 elif kind=='wash':a=sosfilt(butter(2,1250,fs=sr,output='sos'),noise)*np.sin(np.pi*t/length)**2
 elif kind=='clank':a=(np.sin(2400*t)+.5*np.sin(5950*t)+.2*noise)*np.exp(-18*t)
 else:a=hp*np.exp(-t*(72 if kind=='click' else 42))
 add(bus,at,a*vol,.22 if kind in ['hat','bell'] else 0)
for bar in range(int(np.ceil(dur/(4*beat)))):
 at=4*beat*bar;ch=cfg['chords'][bar%len(cfg['chords'])];intensity=cfg.get('intensity',[1])[bar%len(cfg.get('intensity',[1]))]
 for j in range(8):
  tt=at+j*beat/2;perc(tt,'hat',(.042 if j%2 else .062)*intensity)
  if j in (0,4,7):perc(tt,'kick',.45*intensity)
  if j in (2,6):perc(tt,'snare',.28*intensity)
  if j in (0,3,4,6,7):note(tt,ch[0]-24+(12 if j==7 else 0),beat*(.42 if j>1 else .84),'bass',.37,-.1)
 for j in (0,1.5,2.75,3.5):
  for k,p in enumerate(ch):note(at+j*beat+k*.009,p,beat*(1.35 if j==0 else .48),'keys',.11,(-.5+k*.22))
 melody=cfg['melody'][bar%len(cfg['melody'])]
 for off,p,long in melody:note(at+off*beat,p,long*beat,'brass',.17*intensity,.21)
for item in cfg.get('events',[]):perc(item[0],item[1],item[2],fx)
if (root/'content/foley.json').exists():
 fx += recorded_effects(root, load('foley.json'), dur, sr)
duck=np.ones(n)
for c in load('cues.json'):
 sig,rate=sf.read(root/c['wav']);d=gcd(rate,sr);sig=resample_poly(sig,sr//d,rate//d)
 if c.get('radio'):sig=sosfilt(butter(3,[320,3600],fs=sr,btype='bandpass',output='sos'),sig);sig=np.tanh(sig*2)
 sig*=.16/(np.sqrt(np.mean(sig**2))+.0001);add(voice,c['start'],sig)
 x=np.arange(n)/sr;w=np.minimum(np.clip((x-c['start']+.14)/.14,0,1),np.clip((c['speech_end']+.23-x)/.23,0,1));duck=np.minimum(duck,1-.66*w)
x=np.arange(n)/sr;music*=np.minimum(1,np.maximum(0,(dur-x)/.8))[:,None]
for a,b in cfg.get('rests',[]):music*=np.clip(np.maximum(a-x,x-b)/.04,0,1)[:,None]
(root/'audio').mkdir(exist_ok=True)
for name,bus in [('score',music),('effects',fx),('dialogue',voice)]:sf.write(root/'audio'/f'{name}.wav',bus,sr,subtype='PCM_24')
mix=music*duck[:,None]*.76+voice+fx*.78
peak=np.max(abs(mix));mix*=min(1.45,.95/max(.01,peak));sf.write(root/'audio/mix.wav',mix,sr,subtype='PCM_24')
