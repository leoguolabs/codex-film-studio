"""Score the chart and render the carriage and nib from the captured machine clock."""
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
import soundfile as sf

sr=48000
load=lambda path: json.loads(Path(path).read_text())
clock=load('audio/machine.json')
config=load('content/score.json')
cues=load('content/cues.json')
seconds=len(clock)/30
n=round(seconds*sr)
rng=np.random.default_rng(412)
t=np.arange(n)/sr
score=np.zeros((n,2))
machine=np.zeros_like(score)
voice=np.zeros(n)

def add(bus,at,sig,pan=0):
    i=round(at*sr)
    if i<0 or i>=n:return
    sig=sig[:n-i]
    bus[i:i+len(sig),0]+=sig*np.sqrt((1-pan)*.5)
    bus[i:i+len(sig),1]+=sig*np.sqrt((1+pan)*.5)

def play(at,note,gain,duration,kind,pan=0):
    local=np.arange(round(duration*sr))/sr
    f=440*2**((note-69)/12)
    if kind=='bow':
        env=(1-np.exp(-local/.29))*np.minimum(1,(duration-local)/.3)
        phase=2*np.pi*f*local+.055*np.sin(2*np.pi*4.7*local)
        signal=sum(np.sin(phase*h+.1*h)/h**1.65 for h in range(1,9))*env
    else:
        attack=1-np.exp(-local/.0035)
        partials=([1,2.005,3.011,4.024,6.06] if kind=='string' else [1,3.98,8.95,14.1])
        signal=sum(np.sin(2*np.pi*f*h*local)*np.exp(-local*(2+i*2.1))/(1+i)**1.35 for i,h in enumerate(partials))*attack
        signal*=np.minimum(1,(duration-local)/.08)
    add(score,at,gain*signal,pan)

if config.get('soundfont'):
    from chamber import perform
    score=perform(config,clock,sr,seconds)
else:
    beat=60/config['tempo'];key=config['key'];chords=config['chords'];mel=config['melody']
    for b in range(int(seconds/(4*beat))+1):
        chord=chords[b%len(chords)];at=b*4*beat
        if at>=seconds-3:break
        play(at,key-12+chord[0],.066,beat*4+.12,'bow',-.18)
        for j in range(8):
            play(at+j*beat/2,key+12+chord[[0,1,2,1,0,2,1,2][j]%len(chord)],.045 if j%2==0 else .028,1.6,'string',-.34)
        for j in range(4):
            degree=mel[(b*4+j)%len(mel)]
            if degree is not None:play(at+beat*(j+.02),key+24+degree,.047,1.35,'mallet',.32)
    for delay,gain in [(.04,.10),(.079,.07),(.143,.055),(.213,.03)]:
        d=round(delay*sr);score[d:]+=gain*score[:-d,::-1]
bank_path = Path('audio/foley/bank.json')
if bank_path.is_file():
    from plotter_foley import render_foley
    machine, events = render_foley(clock, bank_path, sr)
    # Match a quiet moving bed across recording sessions while preserving jaw attacks.
    active_frames = np.array([row[6] != 'card' for row in clock])
    moving = machine.reshape(len(clock), -1, 2)[active_frames]
    if moving.size and np.any(moving):
        rms = np.sqrt(np.mean(moving ** 2))
        machine *= min(.027 / rms, .40 / np.max(np.abs(moving)))
    Path('audio/foley-cues.json').write_text(json.dumps(events, indent=2) + '\n')
else:
    Path('audio/foley-cues.json').unlink(missing_ok=True)
    active=np.array([c[6]!='card' for c in clock])
    def motion(col):
        return np.interp(t,np.arange(len(clock))/30,np.array([c[col] for c in clock])*active)
    v=np.clip(motion(4),0,280); down=motion(3)
    phase=np.cumsum(2*np.pi*(72+2.7*v)/sr)
    motor=(np.sin(phase)+.24*np.sin(2*phase)+.14*np.sin(3*phase))*np.sqrt(v/260)*.078
    noise=sosfilt(butter(2,[800,5200],fs=sr,btype='bandpass',output='sos'),rng.normal(size=n))
    scratch=noise*down*np.minimum(1,v/70)*.030
    pan=np.clip((motion(0)-297)/700,-.32,.32)
    machine[:,0]=(motor+scratch)*np.sqrt(.5-pan);machine[:,1]=(motor+scratch)*np.sqrt(.5+pan)
    for i,c in enumerate(clock[1:],1):
        if not active[i]:continue
        if c[7]!=clock[i-1][7] and c[7] in ('grip','drop','lift'):
            grip=c[7]=='grip';local=np.arange(sr//9)/sr
            tap=np.exp(-local*(38 if grip else 85))*(np.sin(2*np.pi*(740 if grip else 1210)*local)+.35*rng.normal(size=len(local)))
            add(machine,i/30,tap*(.19 if grip else .075),float(pan[min(n-1,i*1600)]))
    room=(.003*np.sin(2*np.pi*60*t)+.0008*rng.normal(size=n))
    machine+=room[:,None]
for c in cues:
    a,rate=sf.read(c['wav']);a=resample_poly(a,sr,rate) if rate!=sr else a
    start=round(sr*c['start']);level=np.sqrt(np.mean(a[np.abs(a)>.018]**2))
    voice[start:start+len(a)]+=a*np.clip(.135/max(level,.01),.55,1.9)
# Ease the score down around speech, giving sound and figure room at the end.
duck=np.ones(n)
for c in cues:
    a=c['start'];b=c['speech_end']
    duck=np.minimum(duck,1-.43*np.clip(np.minimum((t-a+.18)/.18,(b+.34-t)/.34),0,1))
fade=np.clip((seconds-t)/1.1,0,1)*np.clip(t/.15,0,1)
mix=voice[:,None]+score*duck[:,None]+machine*.83
peak=np.max(np.abs(mix))
gain=min(1.8,.86/max(.001,peak))
for name,sig in [('score',score),('machine',machine),('narrator',voice[:,None]),('mix',mix*gain)]:
    sf.write('audio/'+name+'.wav',sig*fade[:,None],sr,subtype='PCM_24')
print('Audio frames',n,'final peak',peak*gain)
