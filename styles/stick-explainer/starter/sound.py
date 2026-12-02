"""Render retained English takes, an editable MIDI arrangement and timed dry effects."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess

import mido
import numpy as np
import soundfile as sf
from scipy import signal

ROOT=Path(__file__).resolve().parent
A=ROOT/'audio'
SR=48000

def voice(cues):
    api=None
    for i,c in enumerate(cues):
        out=A/f'line-{i+1:02d}.wav'
        tag=out.with_suffix('.json')
        source={'speech':c['say'],'voice':c.get('voice','af_heart'),'speed':c.get('speed',.82)}
        if out.exists() and tag.exists() and json.loads(tag.read_text())==source:
            continue
        if api is None:
            from kokoro_onnx import Kokoro
            models=Path.home()/'.cache/lightbox-voice'
            api=Kokoro(os.getenv('KOKORO_MODEL',str(models/'kokoro-v1.0.onnx')),os.getenv('KOKORO_VOICES',str(models/'voices-v1.0.bin')))
        samples, sr=api.create(source['speech'],voice=source['voice'],speed=source['speed'],lang='en-us')
        sf.write(out,samples,sr,subtype='PCM_24')
        tag.write_text(json.dumps(source,indent=2))

def put(bus,clip,start):
    i=round(start*SR)
    if i<0: clip=clip[-i:]; i=0
    n=min(len(clip),len(bus)-i)
    if n>0: bus[i:i+n]+=clip[:n]

def sequence(cfg,seconds):
    bpm=cfg['bpm']; beat=60/bpm
    midi=mido.MidiFile(ticks_per_beat=480)
    clock=mido.MidiTrack();midi.tracks.append(clock)
    clock.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
    parts=[[],[],[],[],[]]
    for bar,chord in enumerate(cfg['chords']):
        root,*tones=chord
        b=4*bar
        for off in (0,2):parts[0].append((b+off,root,.40,53 if off else 65))
        for k,off in enumerate((.5,1.,1.5,2.5,3.5)):
            if bar%4==2 and k%2:continue
            parts[1].append((b+off,tones[(k+bar)%len(tones)],.55,48+(k%3)*5))
        if bar%2==0:
            parts[2].append((b,tones[(bar//2)%len(tones)]+12,2.5,42))
    for e in cfg['events']:
        if e[1] not in ('ring','land','fold'):continue
        t,_,pitch=e[:3];parts[3].append((t/beat,pitch,.65,65))
        if e[1] in ('land','fold'):
            for j,interval in enumerate((0,4,7,12)):
                parts[4].append((t/beat+j*.045,pitch-12+interval,2.6,53-j*3))
    for channel,(notes,prog) in enumerate(zip(parts,[45,12,11,10,46])):
        tr=mido.MidiTrack();midi.tracks.append(tr)
        tr.append(mido.Message('program_change',channel=channel,program=prog))
        events=[]
        for onset,pitch,length,vel in notes:
            if onset*beat>=seconds-1.:continue
            events.append((round(onset*480),1,pitch,vel))
            events.append((round((onset+length)*480),0,pitch,0))
        prev=0
        for tick,on,pitch,vel in sorted(events):
            tr.append(mido.Message('note_on' if on else 'note_off',channel=channel,note=pitch,velocity=vel,time=tick-prev));prev=tick
    midi.save(A/'score.mid')
    soundfont=A/'instruments/GeneralUser-GS.sf2'
    if not soundfont.exists():
        import shutil
        cache=Path(os.getenv('FILM_SOUNDFONT',Path.home()/'.cache/stick-explainer-instruments/GeneralUser-GS.sf2'))
        soundfont.parent.mkdir(exist_ok=True)
        shutil.copy2(cache,soundfont)
        if (cache.parent/'LICENSE.txt').is_file(): shutil.copy2(cache.parent/'LICENSE.txt',soundfont.parent)
    subprocess.run(['fluidsynth','-ni','-g','0.9','-r',str(SR),'-F',str(A/'instrumental.wav'),str(soundfont),str(A/'score.mid')],check=True)

def read_audio(path):
    x,sr=sf.read(path,always_2d=True,dtype='float32')
    if sr!=SR:
        g=math.gcd(sr,SR);x=signal.resample_poly(x,SR//g,sr//g,axis=0)
    return x

def fx(kind,pitch,rng):
    dur={'pen':.46,'zoom':.63,'slide':.38,'ring':.16,'land':.27,'fold':.31,'tick':.065}.get(kind,.13)
    t=np.arange(int(SR*dur))/SR
    noise=rng.normal(size=len(t))
    f=440*2**((pitch-69)/12)
    if kind in ('pen','zoom','slide'):
        cut=(1600,6500) if kind=='pen' else (280,3200)
        filtered=signal.sosfilt(signal.butter(2,cut,fs=SR,btype='bandpass',output='sos'),noise)
        return filtered*np.sin(np.pi*t/dur)**2*.04
    f=f*.5 if kind in ('land','fold') else f
    return np.sin(2*np.pi*f*t+4*(1-np.exp(-31*t)))*np.exp(-t*29)*.17+noise*np.exp(-t*220)*.10

def rms(x):return np.sqrt(np.mean(x*x)+1.e-12)

def mixdown(cues,cfg,seconds):
    shape=(round(seconds*SR),2)
    vox=np.zeros(shape,np.float32); music=np.zeros_like(vox); effects=np.zeros_like(vox)
    for i,cue in enumerate(cues):
        line=read_audio(A/f'line-{i+1:02d}.wav')
        end=cue['start']+len(line)/SR
        limit=cues[i+1]['start'] if i+1<len(cues) else seconds
        if end>limit+.01:raise ValueError(f'Speech {i+1} ends at {end:.2f}, next boundary {limit:.2f}')
        if end>cue['end']+.08:raise ValueError(f'Caption {i+1} finishes before speech ends at {end:.2f}')
        put(vox,line,cue['start'])
    put(music,read_audio(A/'instrumental.wav'),0)
    fade=min(len(music),round(.8*SR));music[-fade:]*=np.linspace(1,0,fade)[:,None]
    rng=np.random.default_rng(21)
    for t,kind,pitch,*rest in cfg['events']:
        pan=rest[0] if rest else 0.
        clip=fx(kind,pitch,rng)[:,None]*np.array([[1-pan*.45,1+pan*.45]])
        put(effects,clip,t)
    active=np.abs(vox[:,0])>.012
    target=rms(vox[active]) if np.any(active) else .14
    music*=target*.29/rms(music)
    # Smooth the speech envelope before keying the chamber accompaniment.
    blocks=np.array([rms(x) for x in np.array_split(vox[:,0],max(1,len(vox)//960))])
    weights=np.minimum(1.,blocks/.035)
    env=signal.sosfilt(signal.butter(2,.13,output='sos'),weights)
    vol=1-.28*np.interp(np.arange(len(vox)),np.linspace(0,len(vox)-1,len(env)),env)
    summed=vox+music*vol[:,None]+effects*.78
    gain=min(.91/max(.001,float(np.max(np.abs(summed)))),.15/rms(summed))
    for name,buf in [('voice',vox),('score',music),('effects',effects),('premaster',summed)]:
        sf.write(A/(name+'.wav'),np.clip(buf*gain,-.99,.99),SR,subtype='PCM_24')

    from master import master
    master(A/'premaster.wav',A/'mix.wav',A/'master.json')

if __name__=='__main__':
    seconds=json.loads((ROOT/'film.json').read_text())['duration']
    p=argparse.ArgumentParser();p.add_argument('step',choices=['voice','score','mix','all']);opt=p.parse_args()
    A.mkdir(exist_ok=True)
    cues=json.loads((ROOT/'cues.json').read_text())
    cfg=json.loads((ROOT/'score.json').read_text())
    if opt.step in ('all','voice'):voice(cues)
    if opt.step in ('all','mix','voice'):
        for i,cue in enumerate(cues):
            info=sf.info(A/f'line-{i+1:02d}.wav')
            end=cue['start']+info.frames/info.samplerate
            bound=cues[i+1]['start']-.14 if i+1<len(cues) else seconds
            if end>bound: raise ValueError(f'Cue {i+1} needs space through {end+.14:.2f}s.')
            cue['end']=min(bound,max(cue['start']+1.8,end+.36))
        (A/'cues.json').write_text(json.dumps(cues,indent=2)+'\n')
        def srt(t):
            ms=round(t*1000)
            return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
        (A/'english.srt').write_text('\n'.join(f"{i+1}\n{srt(c['start'])} --> {srt(c['end'])}\n{c['say']}\n" for i,c in enumerate(cues)))
    if (ROOT/'sound-edit.json').is_file() and opt.step in ('score','mix','all'):
        from recorded_sound import mix_recordings
        mix_recordings(ROOT,cues,seconds,score_only=opt.step == "score")
    else:
        if opt.step in ('all','score'):sequence(cfg,seconds)
        if opt.step in ('all','mix'):mixdown(cues,cfg,seconds)
