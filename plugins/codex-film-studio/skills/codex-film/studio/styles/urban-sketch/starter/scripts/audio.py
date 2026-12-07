"""Build an authored jazz waltz, spot effects and a spoken mix from sound.json."""
import argparse,json,math,subprocess
from pathlib import Path
import mido
import numpy as np
import soundfile as sf
import pyloudnorm
from scipy import signal
from speech import make_voice,ROOT

SR=48000
def chord_score(c,bank,folder):
    beat=60/c['bpm']
    events=[]
    def note(t,l,ch,n,v):
        if t<0 or t>=c['duration']-.18:return
        events.extend([(t,1,ch,n,v),(min(t+l,c['duration']-.08),0,ch,n,0)])
    for bar,chord in enumerate(c['chords']):
        t=bar*beat*3
        if not chord:continue
        low,*upper=chord
        for k,n in enumerate([low,low+7,low+12]):note(t+k*beat,beat*.77,0,n,75-6*k)
        for k in (1,2):
            for i,n in enumerate(upper):note(t+(k+.028*i)*beat,.58*beat,1,n,53+(bar+i)%10)
    for b,l,n,v in c['lead']:note(b*beat,l*beat,2,n,v)
    mid=mido.MidiFile(ticks_per_beat=480);track=mido.MidiTrack();mid.tracks.append(track)
    track.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(c['bpm'])))
    for ch,prog in enumerate(c.get('instruments',[32,0,71])):track.append(mido.Message('program_change',channel=ch,program=prog))
    last=0
    for t,on,ch,n,v in sorted(events):
        tick=round(t/beat*480)
        track.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=n,velocity=v,time=tick-last));last=tick
    mid.save(folder/'score.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','.65','-R','1','-C','0','-F',str(folder/'performance.wav'),'-r',str(SR),str(bank),str(folder/'score.mid')],check=True)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--models',type=Path,default=Path.home()/'.cache/lightbox-voice')
    p.add_argument('--bank',type=Path,default=ROOT/'instruments/GeneralUser-GS.sf2')
    a=p.parse_args();cfg=json.loads((ROOT/'sound.json').read_text());folder=ROOT/'audio';folder.mkdir(exist_ok=True)
    cues=make_voice(cfg,a.models)
    size=round(cfg['duration']*SR)
    def stereo():return np.zeros((size,2),np.float32)
    score=stereo();speech=stereo();fx=stereo()
    chord_score(cfg,a.bank,folder)
    perf,rate=sf.read(folder/'performance.wav',always_2d=True);count=min(len(perf),size);score[:count]=perf[:count]
    rng=np.random.default_rng(cfg.get('seed',63))
    def place(stem,t,w,pan=0):
        start=round(t*SR);n=min(len(w),size-start)
        if n>0:stem[start:start+n]+=w[:n,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
    for cue in cues:
        voice,sr=sf.read(ROOT/cue['wav']);voice=signal.resample_poly(voice,SR//math.gcd(SR,sr),sr//math.gcd(SR,sr))
        place(speech,cue['at'],voice/max(.02,np.max(np.abs(voice)))*.69)
    effects={'pen':(1700,7100),'brush':(500,5200),'rub':(220,1850),'step':(65,820),'water':(280,3200),'tap':(90,2000),'air':(450,6000)}
    for kind,t,d,g,pan in cfg.get('foley',[]):
        u=np.arange(max(2,round(d*SR)))/SR
        low,high=effects[kind]
        w=signal.sosfilt(signal.butter(3,[low,high],fs=SR,btype='bandpass',output='sos'),rng.normal(0,1,len(u)))
        env=np.minimum(1,u/.018)*np.minimum(1,(d-u)/.035)
        if kind in ('step','tap','water'):env*=np.exp(-u/(d*.24));w+=.53*np.sin(2*np.pi*(130*u+7*np.sin(26*u)))
        else:env*=.62+.38*np.sin(u*(36 if kind=='pen' else 19))**2
        place(fx,t,w*env*g,pan)
    gain=1
    if score.max()>0:gain=.39/np.max(np.abs(score))
    score*=gain
    times=np.arange(size)/SR;duck=np.ones(size)
    for c in cues:
        amt=np.minimum(np.clip((times-c['at']+.22)/.22,0,1),np.clip((c['end']+.34-times)/.34,0,1))
        duck=np.minimum(duck,1-.57*amt)
    taper=np.minimum(1,np.maximum(0,(cfg['duration']-times)/.55))
    score*=taper[:,None];mix=score*duck[:,None]+fx+speech
    meter=pyloudnorm.Meter(SR);lu=meter.integrated_loudness(mix)
    mix*=min(10**((-15-lu)/20),.92/np.max(np.abs(mix)))
    for name,data in [('score',score),('voice',speech),('effects',fx),('mix',mix)]:sf.write(folder/(name+'.wav'),data,SR,subtype='PCM_24')
    print('Mix LUFS',round(meter.integrated_loudness(mix),2))
if __name__=='__main__':main()
