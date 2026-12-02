"""Render a film's note and contact cues, then mix its retained English takes."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
from mido import Message, MetaMessage, MidiFile, MidiTrack

rate=48000
def read_stereo(path,length):
    samples,sr=sf.read(path,always_2d=True)
    divisor=math.gcd(rate,sr)
    if sr!=rate:samples=resample_poly(samples,rate//divisor,sr//divisor,axis=0)
    if samples.shape[1]==1:samples=np.repeat(samples,2,axis=1)
    return np.pad(samples[:length],((0,max(0,length-len(samples))),(0,0)))

def score_midi(score,folder):
    midi=MidiFile(ticks_per_beat=480);track=MidiTrack();midi.tracks.append(track)
    track.append(MetaMessage('set_tempo',tempo=500000))
    for ch,pr in score['programs'].items():
        track.append(Message('program_change',channel=int(ch),program=pr))
        track.append(Message('control_change',channel=int(ch),control=10,value=score.get('pan',{}).get(ch,64)))
    events=[]
    for start,duration,ch,pitch,strike in score['notes']:
        for frame,vel in ((start,strike),(start+duration,0)):
            events.append((round(frame*40),vel,Message('note_on',channel=ch,note=pitch,velocity=vel)))
    prev=0
    for tick,vel,msg in sorted(events,key=lambda x:(x[0],x[1])):
        track.append(msg.copy(time=tick-prev));prev=tick
    midi.save(folder/'score.mid')

def peak(array,target):
    return array*(target/max(1e-6,np.max(np.abs(array))))
def damped(kind,seconds,rng):
    t=np.arange(max(1,round(seconds*rate)))/rate
    noise=rng.normal(size=len(t))
    options={'water':(280,1650),'wood':(150,2200),'metal':(340,6800),'click':(1400,6800),'air':(160,1300),'roll':(120,750),'paper':(650,4200)}
    lo,hi=options[kind]
    y=sosfilt(butter(2,[lo,hi],fs=rate,btype='bandpass',output='sos'),noise)
    if kind in ['water','air','roll']:
        y*=np.minimum(1,t/(seconds*.14+.001))*np.minimum(1,(seconds-t)/(seconds*.25+.001))
        y*=.72+.18*np.sin(t*10)+.1*np.sin(t*23)
    else:
        env=np.exp(-t/(seconds*.22))
        freqs={'wood':[162,292,426],'metal':[630,1471,2517],'click':[1350],'paper':[]}[kind]
        for j,hz in enumerate(freqs):y+=np.sin(2*np.pi*t*hz)*(.8/(1+j))
        y*=env*np.minimum(1,t/.003)
    return y
def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--bank',type=Path);args=parser.parse_args()
    out=Path('audio');out.mkdir(exist_ok=True)
    film=json.loads(Path('content/narration.json').read_text())
    score=json.loads(Path('content/score.json').read_text())
    cues=json.loads(Path('content/cues.json').read_text())
    length=round(film['duration']*rate)
    if args.bank:
        score_midi(score,out)
        subprocess.run(['fluidsynth','-ni','-q','-g','.65','-r',str(rate),'-F',str(out/'performance.wav'),str(args.bank),str(out/'score.mid')],check=True)
    music=peak(read_stereo(out/'performance.wav',length),score.get('music_peak',.44))
    fade=min(length,round(.36*rate));music[-fade:]*=np.linspace(1,0,fade)[:,None]
    voice=np.zeros(length);fx=np.zeros((length,2));duck=np.ones(length)
    if (out/'ambience.wav').exists():fx+=read_stereo(out/'ambience.wav',length)
    for cue in cues:
        i=round(cue['start']*rate)
        mono,sr=sf.read(cue['wav']);div=math.gcd(rate,sr)
        x=resample_poly(mono,rate//div,sr//div)
        x=sosfilt(butter(2,65,fs=rate,btype='highpass',output='sos'),x)
        x=peak(x,.69)
        j=min(length,i+len(x));voice[i:j]+=x[:j-i]
        k=max(0,i-rate//6);m=min(length,j+rate//3);floor=score.get('duck',.40)
        duck[k:i]=np.minimum(duck[k:i],np.linspace(1,floor,i-k));duck[i:j]=floor
        duck[j:m]=np.minimum(duck[j:m],np.linspace(floor,1,m-j))
    rng=np.random.default_rng(score.get('seed',241))
    for frame,kind,sec,target,pan in score['foley']:
        i=round(frame/24*rate);x=peak(damped(kind,sec,rng),target);j=min(length,i+len(x))
        if j<=i: continue
        fx[i:j]+=x[:j-i,None]*np.array([math.sqrt(1-pan),math.sqrt(pan)])
    mix=music*duck[:,None]+voice[:,None]+fx
    for name,x in [('music',music),('foley',fx),('voice',voice),('mix',peak(mix,.92))]:
        sf.write(out/(name+'.wav'),x,rate,subtype='PCM_24')
if __name__=='__main__':main()
