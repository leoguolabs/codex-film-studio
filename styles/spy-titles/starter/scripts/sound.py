"""Play authored, frame-timed notes through a General MIDI bank and mix the tape briefing."""
import argparse,json,subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from math import gcd
from mido import Message,MidiFile,MidiTrack,MetaMessage
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--bank',type=Path,help='Render the authored MIDI arrangement instead of the recorded edition')
p.add_argument('--edition',type=Path,default=None,help='Recorded score and material-effects edit plan')
a=p.parse_args()
edition = a.edition or Path('content/sound-edition.json')
if a.edition and a.bank:
    p.error('Choose one score source per render.')
if not a.bank:
    if not edition.is_file():
        p.error('Supply a recorded score plan in content/sound-edition.json or --edition, or a MIDI bank via --bank.')
    from mix_recorded import mix
    mix(edition, Path('audio'))
    raise SystemExit(0)
film=json.loads(Path('content/narration.json').read_text())
score=json.loads(Path('content/score.json').read_text())
cues=json.loads(Path('content/cues.json').read_text())
sr=48000; length=round(film['duration']*sr)
out=Path('audio');out.mkdir(exist_ok=True)
mid=MidiFile(ticks_per_beat=480);track=MidiTrack();mid.tracks.append(track)
track.append(MetaMessage('set_tempo',tempo=500000))
events=[]
for ch,program in score['programs'].items():
    track.append(Message('program_change',channel=int(ch),program=program))
for f,d,ch,n,v in score['notes']:
    for tick,vel in [(round(f*40),v),(round((f+d)*40),0)]:
        events.append((tick,vel,Message('note_on',channel=ch,note=n,velocity=vel)))
last=0
for tick,_,msg in sorted(events,key=lambda e:(e[0],e[1])):
    track.append(msg.copy(time=tick-last));last=tick
mid.save(out/'score.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','.65','-r',str(sr),'-F',str(out/'performance.wav'),str(a.bank),str(out/'score.mid')],check=True)
music,_=sf.read(out/'performance.wav',always_2d=True)
music=np.pad(music[:length],((0,max(0,length-len(music))),(0,0)))
def level(array,p):
    v=np.max(np.abs(array))
    return array*(p/v) if v else array
music=level(music,.70);voice=np.zeros(length);fx=np.zeros(length);duck=np.ones(length)
rng=np.random.default_rng(21885)
for cue in cues:
    x,r=sf.read(cue['wav']);g=gcd(sr,r);x=resample_poly(x,sr//g,r//g)
    x=sosfilt(butter(3,[215,5100],fs=sr,btype='bandpass',output='sos'),x)
    x=np.tanh(x*2.6);x=level(x,.72);i=round(cue['start']*sr);j=min(length,i+len(x))
    voice[i:j]+=x[:j-i]
    k=max(0,i-sr//8);m=min(length,j+sr//3)
    duck[k:i]=np.linspace(1,.38,i-k);duck[i:j]=.38;duck[j:m]=np.linspace(.38,1,m-j)
for f,kind,vol in score.get('foley',[]):
    sec={'slap':.10,'slide':.23,'tick':.04,'flip':.12,'ring':.4}[kind]
    t=np.arange(round(sec*sr))/sr;noise=rng.standard_normal(len(t))
    hz={'slap':(260,3800),'slide':(900,3800),'tick':(2000,9500),'flip':(650,6100),'ring':(500,7000)}[kind]
    sig=sosfilt(butter(2,hz,fs=sr,btype='bandpass',output='sos'),noise)*np.exp(-t/(sec*.21))
    if kind=='ring':sig+=np.sin(2*np.pi*1050*t)*np.exp(-t*10)
    i=round(f/24*sr);j=min(length,i+len(t))
    if j>i:fx[i:j]+=level(sig,vol)[:j-i]
for f0,f1 in score.get('silence',[]):
    i=round(f0/24*sr);j=round(f1/24*sr);music[i:j]=0;fx[i:j]=0
mix=music*duck[:,None]+voice[:,None]+fx[:,None]
for name,data in [('music',music),('foley',fx),('voice',voice),('mix',level(mix,.89))]:
    sf.write(out/(name+'.wav'),data,sr,subtype='PCM_24')
