"""Compose a plucked chamber miniature and synchronize dry workshop sounds to the plate."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from math import gcd
from chamber import play

root=Path(__file__).resolve().parents[1]
if (root / "content/sound-edit.json").is_file():
    from print_mix import mix_recordings
    mix_recordings(root)
    raise SystemExit(0)

timeline=json.loads((root/'content/timeline.json').read_text())
plate=json.loads((root/'content/plate.json').read_text())
cues=json.loads((root/'content/cues.json').read_text())
rate=48000
length=round(timeline['duration']*rate)
rng=np.random.default_rng(749)
score,foley,voice=[np.zeros((length,2)) for _ in range(3)]
axis=np.arange(length)/rate
def place(stem, start, samples, amp, pan=0):
    first=round(start*rate); count=min(len(samples),length-first)
    if count>0:
        stem[first:first+count]+=amp*samples[:count,None]*np.sqrt([.5-pan*.48,.5+pan*.48])
def note(midi,dur,sustain=False):
    t=np.arange(round(dur*rate))/rate
    f=440*2**((midi-69)/12)
    decay=2.7 if sustain else 4.7
    wave=sum(np.sin(2*np.pi*f*h*t+(0 if not sustain else .013*h*np.sin(2*np.pi*5*t)))*np.exp(-t*(decay+.85*h))/(h**1.24) for h in range(1,8))
    return wave*np.minimum(1,t/(.12 if sustain else .006))*np.minimum(1,(dur-t)/.14)
def noise(dur, lo, hi):
    t=np.arange(round(dur*rate))/rate
    return sosfilt(butter(3,[lo,hi],btype='bandpass',fs=rate,output='sos'),rng.normal(size=len(t)))*np.minimum(1,t/.025)*np.minimum(1,(dur-t)/.05)
music=plate['score']; stages=timeline['times']; silence=stages['silence']; beat=.625
for i,at in enumerate(np.arange(.15,timeline['duration']-.8,beat)):
    if silence[0]-.35<at<silence[1]:continue
    degree=music['progression'][(i//8)%len(music['progression'])];base=music['root']+degree
    if i%4==0:place(score,at,play("pizz",base-12,1.9,rate),.11,-.3)
    if i%2==0:place(score,at+.02,play("harp",base+(7 if i%4 else 0),1.6,rate),.09,.2)
    if i%8 not in (3,6):place(score,at+.045,(.75*play('harp',base+12+music['motif'][i%len(music['motif'])],1.35,rate)+.25*note(base+12+music['motif'][i%len(music['motif'])],1.35)),.13,.09)
    if at>=stages['colour'][0] and i%4==0:place(score,at,play("violin",base+7,2.2,rate),.079,-.17)
for cue in music.get('cello',[]):
    at,pitch,duration=cue
    place(score,at,play('cello',pitch,duration,rate),.105,-.18)
for e in timeline['events']:
    t=e['t'];kind=e['type']
    if kind in ('burin','hatch','cut','quill','burnish'):
        dur=e.get('until',t+e.get('dur',.22))-t; tm=np.arange(round(dur*rate))/rate
        grain=noise(dur,1450,7800)*(.34+.66*np.sin(tm*(69 if kind=='burin' else 93)+np.sin(tm*13))**2)
        place(foley,t,grain,.12 if kind=='burin' else .055,-.16)
    elif kind in ('peel','tissue','travel'):
        dur=.65 if kind!='travel' else .34
        place(foley,t,noise(dur,390,6400)*np.sin(np.linspace(0,np.pi,round(dur*rate)))**1.3,.16 if kind=='peel' else .055,.16)
    elif kind in ('press','land','drop','lift','ring','dot'):
        tones={'press':32,'land':46,'drop':81,'lift':93,'ring':88,'dot':74}
        place(foley,t,note(tones[kind],.48),.16 if kind=='press' else .065,.12)
duck=np.ones(length)
for cue in cues:
    samples,sr=sf.read(root/cue['wav']); common=gcd(sr,rate)
    sig=resample_poly(samples,rate//common,sr//common)
    place(voice,cue['start'],sig,.83/max(.5,np.max(abs(sig))))
    down=np.clip((axis-cue['start']+.18)/.18,0,1)*np.clip((cue['speech_end']+.30-axis)/.30,0,1)
    duck=np.minimum(duck,1-.48*down)
sil=np.minimum(np.clip((silence[0]-axis)/.12,0,1)+np.clip((axis-silence[1])/.12,0,1),1)
tail=np.clip((timeline['duration']-axis)/.48,0,1)
score*= (duck*sil*tail)[:,None]
mix=score+foley+voice
factor=min(1.5,.87/max(np.max(np.abs(mix)),.001))
out=root/'audio';out.mkdir(exist_ok=True)
for name,sig in [('music',score),('foley',foley),('voice',voice),('mix',mix)]:
    sf.write(out/(name+'.wav'),sig*factor,rate,subtype='PCM_24')
