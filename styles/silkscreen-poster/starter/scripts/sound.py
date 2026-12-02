"""Arrange a small acoustic ensemble, score the pulls and mix retained speech."""
import argparse
import json
import math
from pathlib import Path
import struct
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

RATE=48000
def vlq(n):
    data=[n & 127]
    while n>127:
        n>>=7
        data.insert(0,(n & 127)|128)
    return bytes(data)

def midi_score(film,dest):
    beat=60/film['bpm']
    rng=np.random.default_rng(film['seed'])
    ev=[]
    def event(t,msg):
        ev.append((max(0,round(t*480)),bytes(msg)))
    def note(ch,pitch,t,dur,velocity):
        event(t,[144+ch,int(pitch),min(120,max(12,int(velocity)))])
        event(t+dur,[128+ch,int(pitch),0])
    for i,program in enumerate(film.get('programs',[24,32,22,45])):
        event(0,[192+i,program]);event(0,[176+i,10,[40,62,81,91][i]])
    minor=film.get('mode')=='minor'
    degrees=[0,2,3 if minor else 4,5,7,8 if minor else 9,10 if minor else 11]
    progression=film.get('chords',[0,3,5,4,0,2,3,4])
    phrase=film.get('motif',[4,6,7,4,2,1,3,2,1,0,2,4])
    def pitch(degree):
        return film['root']+12*(degree//7)+degrees[degree%7]
    bars=math.ceil(film['duration']/(3*beat))
    for bar in range(bars):
        b=bar*3;root=progression[bar%len(progression)]
        if bar==bars-1:root=0
        chord=[pitch(root+j) for j in (0,2,4)]
        note(1,chord[0]-24,b,1.58,68)
        for j,tm in enumerate((.01,1.03,2.01)):
            order=chord if j%2==0 else chord[::-1]
            for k,n in enumerate(order):note(0,n-12,b+tm+.021*k,.65+(.25 if j==0 else 0),66+8*(j==0)+rng.integers(-5,5))
        if bar%4!=3 or bar==bars-1:
            for k,(offset,length) in enumerate(((.42,.72),(1.48,.45),(2.1,.72))):
                step=phrase[(bar*3+k)%len(phrase)]
                if bar==bars-1:step=0
                note(2,pitch(step)+12,b+offset,length,52+6*math.sin(bar)+rng.integers(-3,4))
        if bar%2:
            note(3,chord[1],b+.52,.34,51);note(3,chord[2],b+2.5,.36,47)
    tempo=round(beat*1000000)
    raw=bytearray(b'\x00\xff\x51\x03'+tempo.to_bytes(3,'big'));last=0
    for t,msg in sorted(ev,key=lambda e:e[0]):
        raw+=vlq(t-last)+msg;last=t
    raw+=b'\x00\xff\x2f\x00'
    dest.write_bytes(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(raw))+raw)

def main():
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--bank',type=Path,default=Path('audio/instruments/GeneralUser-GS.sf2'))
    opts=args.parse_args()
    film=json.loads(Path('content/film.json').read_text());cues=json.loads(Path('content/cues.json').read_text())
    folder=Path('audio');folder.mkdir(exist_ok=True)
    edit = Path("content/sound-edit.json")
    if edit.is_file():
        from sound_edition import render
        render(film, cues, json.loads(edit.read_text()))
        return
    midi_score(film,folder/'score.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','.72','-r',str(RATE),'-F',str(folder/'performance.wav'),str(opts.bank),str(folder/'score.mid')],check=True)
    samples=int(round(film['duration']*RATE))
    music,sr=sf.read(folder/'performance.wav',always_2d=True)
    if sr!=RATE:raise ValueError('Unexpected score sample rate')
    music=np.pad(music,((0,max(0,samples-len(music))),(0,0)))[:samples]
    music*=.057/max(1e-6,np.sqrt(np.mean(music**2)))
    axis=np.arange(samples)/RATE
    music*=np.minimum(1,np.maximum(0,(film['duration']-axis)/1.2))[:,None]
    voice=np.zeros(samples);foley=np.zeros((samples,2));duck=np.ones(samples)
    for c in cues:
        raw,sr=sf.read(c['wav']);g=math.gcd(RATE,sr);raw=resample_poly(raw,RATE//g,sr//g)
        raw*=min(.80/max(np.max(np.abs(raw)),1e-6),.15/max(.002,np.sqrt(np.mean(raw**2))))
        a=round(c['start']*RATE);voice[a:a+len(raw)]+=raw
        env=np.minimum(np.clip((axis-c['start']+.16)/.16,0,1),np.clip((c['speech_end']+.25-axis)/.25,0,1))
        duck=np.minimum(duck,1-.49*env)
    rng=np.random.default_rng(film['seed'])
    def contact(at,duration,kind):
        a=round(at*RATE);n=min(round(duration*RATE),samples-a)
        if n<1:return
        t=np.arange(n)/RATE;noise=rng.normal(0,1,n)
        if kind=='pull':
            grit=sosfilt(butter(2,[350,2800],fs=RATE,btype='bandpass',output='sos'),noise)
            env=np.sin(np.pi*np.arange(n)/n)**.70
            sig=((.11+.045*np.sin(2*np.pi*241*t))*grit+.013*np.sin(2*np.pi*(165*t+65*t*t)))*env
        else:
            sig=(.30*np.sin(2*np.pi*157*t)*np.exp(-t*38)+.17*np.sin(2*np.pi*1240*t)*np.exp(-t*110)+.23*noise*np.exp(-t*180))
        pan=rng.uniform(.25,.75);foley[a:a+n]+=sig[:,None]*np.array([math.sqrt(1-pan),math.sqrt(pan)])
    for sec in (0,.91,1.44,2.08,2.7,3.35,4.65):contact(sec,.42,'pull')
    for i,s in enumerate(film['stops']):
        if i:contact(s['at'],.55,'pull')
        contact(s['at']+(5.18 if not i else .70),.155,'snap')
        if s['move']=='register':
            end=film['stops'][i+1]['at'] if i+1<len(film['stops']) else film['duration']
            contact(s['at']+.47*(end-s['at']),.22,'snap')
    for i,stop in enumerate(film['stops'][:-1]):
        if stop['move']=='macro':
            release=film['stops'][i+1]['at']
            silence=np.minimum(np.clip((axis-release+.94)/.12,0,1),np.clip((release+.12-axis)/.12,0,1))
            music*=(1-silence)[:,None]
            contact(release-.04,.19,'snap')
    score=music*duck[:,None];mix=score+foley+voice[:,None]
    gain=min(.95/max(.01,np.max(abs(mix))),1.32)
    for name,track in [('music',music),('foley',foley),('voice',voice),('mix',mix*gain)]:
        sf.write(folder/(name+'.wav'),track,RATE,subtype='PCM_24')
    (folder/'mix.json').write_text(json.dumps({'rate':RATE,'mix_gain':gain,'peak':float(np.max(abs(mix*gain)))},indent=2))

if __name__=='__main__':main()
