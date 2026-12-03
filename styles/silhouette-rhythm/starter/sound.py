"""Produce a beat-locked MIDI score, water Foley, voice and stereo master."""
import json
import math
import os
from pathlib import Path
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal
from master import master

ROOT=Path(__file__).resolve().parent
A=ROOT/'audio'
SR=48000

def arrange(cfg):
    import mido
    beat=60/cfg['bpm']
    midi=mido.MidiFile(ticks_per_beat=480)
    clock=midi.add_track('Beat grid')
    clock.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(cfg['bpm'])))
    parts=[[] for _ in range(7)]
    def note(part,at,pitch,length,vel):
        tick=round(at*480)
        parts[part].extend([(tick,1,pitch,vel),(tick+round(length*480),0,pitch,0)])
    for bar,(mode,root,*tones) in enumerate(cfg['bars']):
        b=bar*4
        if mode=='air':continue
        if mode in ['hold','tail']:
            for offset,pitch in enumerate(tones):
                note(4,b+.018*offset,pitch,3.72,56)
                note(3,b+.085*offset,pitch+12,2.9,55-offset*3)
            continue
        intense=mode in ['drive','lift']
        for i in range(4):
            if mode!='bare' or i%2==0:note(6,b+i,36,.13,82 if i%2==0 else 64)
            if i%2 and mode!='bare':note(6,b+i,39,.12,65)
            if mode!='bare':
                for off in [.25,.5,.75] if intense else [.5]:
                    note(6,b+i+off,82 if off!=.5 else 42,.08,46 if off==.5 else 32)
        for j,off in enumerate([0,1.5,2,3.5] if intense else [0,2]):
            note(0,b+off,root+(7 if j%3==2 else 0),.52,71-j*2)
        offsets={'bare':[0,2.5],'build':[0,1,2,3],'groove':[0,.75,1.5,2.5,3.5],'drive':[0,.5,1.5,2,2.75,3.5],'lift':[0,.75,1.5,2.5,3,3.5]}[mode]
        for i,off in enumerate(offsets):
            pitch=tones[(bar+i+(i//3))%len(tones)]
            note(1,b+off,pitch,.52,72 if i%2==0 else 61)
            if intense and i%2==0:note(2,b+off+.5,pitch+12,.4,49)
    for at,seconds,pitches in cfg.get('holds',[]):
        for j,pitch in enumerate(pitches):
            note(4,at/beat+.016*j,pitch,seconds/beat,57)
            note(3,at/beat+.07*j,pitch+12,seconds/beat*.78,59-j*4)
    for at,kind,pitch,*_ in cfg['hits']:
        if kind in ('tap','ring','strike'):
            note(3 if kind=='ring' else 5,at/beat,pitch,.28,72 if kind=='strike' else 62)
        if kind=='strike':note(6,at/beat,49,1.2,80)
    for i,(events,program) in enumerate(zip(parts,[33,12,108,11,48,115,0])):
        channel=9 if i==6 else i
        tr=midi.add_track(['Bass','Marimba','Kalimba','Vibes','Strings','Wood','Kit'][i])
        tr.append(mido.Message('program_change',program=program,channel=channel))
        last=0
        for tick,on,pitch,vel in sorted(events):
            tr.append(mido.Message('note_on' if on else 'note_off',note=pitch,velocity=vel,channel=channel,time=tick-last)); last=tick
    midi.save(A/'score.mid')
    sf2=os.environ.get('FILM_SOUNDFONT',str(A/'instruments/GeneralUser-GS.sf2'))
    subprocess.run(['fluidsynth','-ni','-g','.8','-r',str(SR),'-F',str(A/'instrumental.wav'),sf2,str(A/'score.mid')],check=True)

def read(path):
    x,sr=sf.read(path,dtype='float32',always_2d=True)
    if sr!=SR:
        g=math.gcd(sr,SR); x=signal.resample_poly(x,SR//g,sr//g,axis=0)
    return x
def place(bus,x,t):
    at=round(t*SR);n=min(len(x),len(bus)-at)
    if n>0:bus[at:at+n]+=x[:n]
def rms(x):return float(np.sqrt(np.mean(x*x)+1e-12))
def effect(kind,pitch,rng):
    dur={'splash':.58,'wash':.85,'swish':.32,'strike':.37,'tap':.082,'drop':.18,'ring':.30}[kind]
    t=np.arange(round(SR*dur))/SR
    noise=rng.standard_normal(len(t))
    if kind in ['splash','wash','swish']:
        band=(400,6100) if kind=='splash' else (160,2800)
        wet=signal.sosfilt(signal.butter(3,band,btype='bandpass',fs=SR,output='sos'),noise)
        env=np.minimum(t/.018,1)*np.exp(-t/(dur*.24))
        wet*=env*(.66+.34*np.sin(t*(45+rng.uniform(0,20))))*.31
        if kind=='splash':
            for at in [.02,.052,.095,.17,.235]:
                dt=np.maximum(0,t-at)
                wet+=.054*(t>=at)*np.exp(-dt*35)*np.sin(2*np.pi*(980*dt+5*(1-np.exp(-dt*60))))
        return wet
    freq=440*2**((pitch-69)/12)
    return (.15*np.sin(2*np.pi*freq*t+4*(1-np.exp(-t*40)))*np.exp(-t*6/dur)+.04*noise*np.exp(-t*200))*np.minimum(t/.002,1)
def main():
    cfg=json.loads((ROOT/'film.json').read_text());A.mkdir(exist_ok=True)
    arrange(cfg)
    length=round(cfg['duration']*SR); t=np.arange(length)/SR
    speech=np.zeros((length,2),'float32');music=np.zeros_like(speech);fx=np.zeros_like(speech)
    for c in json.loads((ROOT/'content/cues.json').read_text()):
        place(speech,read(ROOT/c['wav']),c['start'])
    place(music,read(A/'instrumental.wav'),0)
    active=np.abs(speech[:,0])>.015
    speech*=.115/max(.001,rms(speech[active])) if active.any() else 1
    music*=.074/max(.001,rms(music))
    rng=np.random.default_rng(144)
    for start,kind,pitch,*pos in cfg['hits']:
        pan=pos[0] if pos else 0
        place(fx,effect(kind,pitch,rng)[:,None]*np.array([[1-.42*pan,1+.42*pan]]),start)
    for ch in range(2):
        air=signal.sosfilt(signal.butter(2,[120,1400],btype='bandpass',fs=SR,output='sos'),rng.standard_normal(length))
        fx[:,ch]+=air*.025*(.4+.6*np.sin(.54*t+ch*.14)**2)
    cues=json.loads((ROOT/'content/cues.json').read_text())
    duck=np.ones(length)
    for cue in cues:
        env=np.minimum(np.clip((t-cue['start']+.12)/.12,0,1),np.clip((cue['speech_end']+.30-t)/.30,0,1))
        duck=np.minimum(duck,1-.56*env)
    music*=np.clip((cfg['duration']-t)/.7,0,1)[:,None]
    fx*=np.clip((cfg['duration']-t)/.34,0,1)[:,None]
    mixed=speech+music*duck[:,None]+fx
    gain=min(1,.9/max(.001,np.abs(mixed).max()))
    for name,x in [('voice',speech),('score',music),('effects',fx),('premaster',mixed)]:
        sf.write(A/(name+'.wav'),x*gain,SR,subtype='PCM_24')
    master(A/'premaster.wav',A/'mix.wav',A/'master.json')
if __name__=='__main__':
    if (A/'edit.json').is_file():
        from recorded_sound import render
        render(ROOT)
    else:
        main()
