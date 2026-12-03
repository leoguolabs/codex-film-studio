"""Record retained English takes, play an authored lounge chart, and stamp picture-synchronous Foley."""
import argparse
import json
import math
from pathlib import Path
import shutil
import subprocess

import mido
import numpy as np
import pyloudnorm
from scipy import signal
from scipy.ndimage import maximum_filter1d
import soundfile as sf

from voice import make_voice

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / 'audio'
RATE = 48000

def render_chart(cfg, duration, bank):
    midi = mido.MidiFile(ticks_per_beat=480)
    beat = 60 / cfg['bpm']
    programs = [32, 11, 12, 59]
    tracks = [[] for _ in range(5)]
    def key(part, at, note, length, strength):
        if at >= duration-.22 or at < 0 or any(a<=at<b for a,b in cfg.get('breaks',[])): return
        channel = 9 if part == 4 else part
        for time,kind,vel in [(at,'note_on',strength),(min(at+length,duration-.08),'note_off',0)]:
            tracks[part].append((round(time/beat*480),mido.Message(kind,channel=channel,note=note,velocity=vel)))
    motif, roots = cfg['motif'], cfg['roots']
    for k in range(math.ceil(duration/beat)):
        t=k*beat
        root=roots[(k//8)%len(roots)]
        if k%4 in [0,2,3]:
            key(0,t,root+[0,0,7,10][k%4],beat*.79,81 if k%4==0 else 66)
        if k%2==0 or k%8 in [3,7]:
            key(1,t+(.15*beat if k%2 else 0),root+24+motif[k%len(motif)],beat*(1.45 if k%4==0 else .76),72)
        if k%4 in [1,3]:
            for interval in [12,16,19,22]:
                key(2,t+beat*.5,root+interval,beat*.38,49)
        if k%16 in [11,14]: key(3,t+beat*.5,root+24+motif[(k+3)%len(motif)],beat*.48,54)
        for frac,nt,vol in [(0,42,43),(.54,82,51)]:
            key(4,t+beat*frac,nt,.12,vol)
        if k%4 in [1,3]: key(4,t,64 if k%4==1 else 63,.20,68)
    for i,notes in enumerate(tracks):
        tr=midi.add_track()
        if i==0: tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(cfg['bpm'])))
        if i!=4:
            tr.append(mido.Message('program_change',channel=i,program=programs[i]))
            tr.append(mido.Message('control_change',channel=i,control=10,value=[54,82,33,94][i]))
        last=0
        for tick,msg in sorted(notes,key=lambda pair:pair[0]):
            tr.append(msg.copy(time=tick-last));last=tick
    midi.save(AUDIO/'score.mid')
    subprocess.run(['fluidsynth','-ni','-q','-r',str(RATE),'-g','.7','-F',str(AUDIO/'score-render.wav'),str(bank),str(AUDIO/'score.mid')],check=True)
    music,_=sf.read(AUDIO/'score-render.wav',always_2d=True)
    (AUDIO/'score-render.wav').unlink()
    return music

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--models',type=Path,default=Path.home()/'.cache/lightbox-voice')
    parser.add_argument('--soundfont',type=Path)
    args=parser.parse_args()
    if (ROOT/'sound-edit.json').is_file():
        from print_audio import mix_print
        mix_print(ROOT, args.models)
        return
    film=json.loads((ROOT/'film.json').read_text())
    cues=make_voice(film,args.models)
    bank=args.soundfont or AUDIO/'instruments/GeneralUser-GS.sf2'
    n=round(film['duration']*RATE)
    if bank.is_file():
        track=render_chart(film['score'],film['duration'],bank)
        music=np.zeros((n,2)); music[:min(n,len(track))]=track[:n]
        music*=.09/max(.0001,np.sqrt(np.mean(music**2)))
        music[-RATE//4:]*=np.linspace(1,0,RATE//4)[:,None]
        sf.write(AUDIO/'score.wav',music,RATE,subtype='PCM_24')
    else:
        music,sr=sf.read(AUDIO/'score.wav',always_2d=True)
        if sr!=RATE or len(music)!=n:raise ValueError('A matching score.wav or a General MIDI soundfont is required.')
    voice=np.zeros_like(music);effects=np.zeros_like(music);duck=np.ones(n)
    for c in cues:
        a,sr=sf.read(ROOT/c['wav']);g=math.gcd(sr,RATE)
        a=signal.resample_poly(a,RATE//g,sr//g);start=round(c['at']*RATE)
        a*=.145/max(.001,np.sqrt(np.mean(a*a)))
        voice[start:start+len(a)]+=a[:,None]
        beg=max(0,start-round(.12*RATE));end=min(n,round((c['end']+.25)*RATE))
        t=np.arange(beg,end)/RATE
        duck[beg:end]=np.minimum(duck[beg:end],1-.63*np.clip((t-c['at']+.12)/.12,0,1)*np.clip((c['end']+.25-t)/.25,0,1))
    rng=np.random.default_rng(340)
    for e in film['events']:
        at=e['at'];kind=e['kind'];dur={'stamp':.19,'flip':.115,'drag':.55,'pop':.13}[kind]
        start=round(at*RATE);count=min(round(dur*RATE),n-start)
        if count<=0:continue
        t=np.arange(count)/RATE;noise=rng.normal(0,1,count)
        noise=signal.sosfilt(signal.butter(2,[380,5900],fs=RATE,btype='bandpass',output='sos'),noise)
        if kind=='stamp':s=(.45*np.sin(2*np.pi*(87*t+1.2*(1-np.exp(-t*53))))+noise*.35)*np.exp(-t*32)
        elif kind=='flip':s=noise*np.exp(-t*54)*(.4+.6*np.cos(t*90)**2)
        elif kind=='pop':s=(np.sin(2*np.pi*(210*t+3*(1-np.exp(-t*79))))+.32*noise)*np.exp(-t*66)
        else:s=noise*.25*np.sin(np.pi*t/dur)**2*(.75+.25*np.sin(2*np.pi*t*33))
        pan=e.get('pan',0);s*=e.get('gain',.32)
        effects[start:start+count]+=s[:,None]*np.sqrt([1-pan,1+pan])
    mix=voice+music*duck[:,None]+effects
    meter=pyloudnorm.Meter(RATE)
    for _ in range(3):
        mix*=10**((-14.25-meter.integrated_loudness(mix))/20)
        ceiling=maximum_filter1d(np.max(abs(mix),axis=1),size=481)
        mix*=np.minimum(1,.826/np.maximum(1e-6,ceiling))[:,None]
    for name,samples in [('voice',voice),('effects',effects),('mix',mix)]:
        sf.write(AUDIO/(name+'.wav'),samples,RATE,subtype='PCM_24')
    print('Mix LUFS',round(meter.integrated_loudness(mix),2))
if __name__=='__main__':main()
