"""Create retained English takes and mix a scene-spotted score and Foley."""
import argparse, json, os
from math import gcd
from pathlib import Path
from foley import render_foley
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

ROOT=Path(__file__).resolve().parent
SR=48000

def write_takes(cfg):
    from kokoro_onnx import Kokoro
    model=Kokoro(os.environ['KOKORO_MODEL'],os.environ['KOKORO_VOICES'])
    voice=cfg.get('voice','bf_emma'); speed=cfg.get('speed',1.)
    for idx,(_,text) in enumerate(cfg['lines']):
        take=ROOT/'audio'/f'line-{idx+1:02}.wav'
        values=[text,voice,speed];meta=take.with_suffix('.json')
        if take.exists() and meta.exists() and json.loads(meta.read_text())==values:continue
        wave,rate=model.create(text,voice=voice,speed=speed,lang='en-gb' if voice.startswith('b') else 'en-us')
        sf.write(take,wave,rate,subtype='PCM_24');meta.write_text(json.dumps(values,indent=2))

def instrument(kind,pitch,dur,seed):
    t=np.arange(max(2,round(SR*dur)))/SR
    hz=440*2**((pitch-69)/12);p=t*2*np.pi*hz
    r=np.random.default_rng(seed)
    noise=r.standard_normal(len(t))
    env=np.minimum(1,t/.009)*np.minimum(1,(dur-t)/.06)
    if kind in ('bar','glass','bow','bass','wood'):
        ratios={'bar':[1,4,9.7],'glass':[1,2.72,4.17,6.1],'bow':[1,4,7.2],'bass':[1,2.01,3,4.02],'wood':[1,1.49,2.6]}[kind]
        wave=sum(np.sin(p*k+.0018*k*np.sin(t*24))*(.44**i)*np.exp(-t*(1.6+i*2.6)/dur) for i,k in enumerate(ratios))
        if kind=='bow':wave*=np.sin(t*np.pi/dur)**.7*(.87+.13*np.cos(t*24))
        return wave*env
    if kind in ('needle','brush','air','tap','pulse','water'):
        bands={'needle':[1900,6400],'brush':[500,4400],'air':[115,1110],'tap':[800,6800],'pulse':[1100,6000],'water':[330,3200]}[kind]
        grit=sosfilt(butter(2,bands,fs=SR,btype='bandpass',output='sos'),noise)
        if kind=='needle':wave=.55*grit*(.6+.4*np.sin(t*83)**2)+.12*np.sin(2*np.pi*3200*t+3.2*np.sin(t*95))
        elif kind=='pulse':wave=np.sin(p*(1.85-.8*t/dur))*np.exp(-9*t/dur)
        elif kind=='water':wave=.4*grit*np.exp(-4*t/dur)+.6*np.sin(p*(1-.23*t/dur))*np.exp(-5*t/dur)
        elif kind=='tap':wave=(grit+np.sin(p)*.7)*np.exp(-8*t/dur)
        else:wave=grit*np.sin(t*np.pi/dur)**1.2
        return wave*env
    raise ValueError(kind)

def put(bus,wave,at,level=1,pan=0):
    start=round(at*SR)
    if start<0:raise ValueError('Negative sound cue')
    n=min(len(bus)-start,len(wave))
    if n>0:bus[start:start+n]+=wave[:n,None]*np.sqrt(np.array([1-pan,1+pan])*.5)*level

def mix(cfg):
    frames=round(cfg['duration']*SR)
    voice=np.zeros((frames,2),dtype='float32');duck=np.ones(frames,dtype='float32')
    caps=[];last=0
    for i,(at,text) in enumerate(cfg['lines']):
        wave,rate=sf.read(ROOT/'audio'/f'line-{i+1:02}.wav')
        common=gcd(rate,SR);wave=resample_poly(wave,SR//common,rate//common)
        end=at+len(wave)/SR
        if at<last or end>cfg['duration']:raise ValueError(f'Check take {i+1} at {at} ending {end:.2f}, previous {last:.2f}')
        last=end
        put(voice,wave,at)
        a=max(0,round((at-.16)*SR));b=min(frames,round((end+.32)*SR))
        ts=np.arange(a,b)/SR;duck[a:b]=np.minimum(duck[a:b],1-.53*np.minimum(np.clip((ts-at+.16)/.16,0,1),np.clip((end+.32-ts)/.32,0,1)))
        nxt=cfg['lines'][i+1][0] if i+1<len(cfg['lines']) else cfg['duration']
        caps.append(dict(start=at,end=min(nxt-.15,end+.53),text=text))
    voice*=.72/max(.005,np.max(abs(voice)))
    (ROOT/'captions.json').write_text(json.dumps(caps,indent=2))
    stems=[]
    for key in ['notes','effects']:
        if key == 'effects' and cfg.get('foley_sheet'):
            recorded = render_foley(ROOT / cfg['foley_sheet'], cfg['duration'], SR)
            if np.max(np.abs(recorded)) >= 1:
                raise ValueError('Lower the levels of overlapping Foley cues before export')
            stems.append(recorded)
            sf.write(ROOT/'audio/effects.wav', recorded, SR, subtype='PCM_24')
            continue
        bus=np.zeros_like(voice)
        for i,(at,kind,pitch,dur,level,*pan) in enumerate(cfg[key]):
            wave=instrument(kind,pitch,dur,3100+i);p=pan[0] if pan else 0
            put(bus,wave,at,level,p)
            if key=='notes':
                for delay,g in [(.065,.18),(.143,.08),(.223,.05)]:
                    put(bus,wave,at+delay,level*g,-p)
        for a,b in cfg.get('rests',[]) if key=='notes' else []:
            t=np.arange(frames)/SR
            bus*=np.maximum(np.clip((a-t)/.06,0,1),np.clip((t-b)/.13,0,1))[:,None]
        peak=.26 if key=='notes' else .21
        bus*=peak/max(.08,np.max(np.abs(bus)))
        stems.append(bus)
        sf.write(ROOT/'audio'/f'{key}.wav',bus,SR,subtype='PCM_24')
    sf.write(ROOT/'audio/voice.wav',voice,SR,subtype='PCM_24')
    total=voice+stems[0]*duck[:,None]+stems[1]
    total[-int(SR*.16):]*=np.linspace(1,0,int(SR*.16))[:,None]
    total*=.92/max(.1,np.max(np.abs(total)))
    sf.write(ROOT/'audio/mix.wav',total,SR,subtype='PCM_24')

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--voice',action='store_true');args=ap.parse_args()
    cfg=json.loads((ROOT/'film.json').read_text());(ROOT/'audio').mkdir(exist_ok=True)
    if args.voice:write_takes(cfg)
    mix(cfg)
