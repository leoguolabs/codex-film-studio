"""Record English speech, score with pitched wooden and metal resonators, mix PCM stems."""
import os,hashlib,json,math
from pathlib import Path
import numpy as np
from scipy import signal
import soundfile as sf
import pyloudnorm as loud

ROOT=Path(__file__).parent
SR=48000
def make_voice(cfg,models):
    folder=ROOT/'audio/takes';folder.mkdir(parents=True,exist_ok=True)
    result=[];engine=None
    for i,line in enumerate(cfg['lines']):
        txt=line.get('speak',line['text']);v=cfg.get('voice','af_heart');rate=line.get('speed',cfg.get('speed',.93))
        key=hashlib.sha256(json.dumps([txt,v,rate]).encode()).hexdigest()[:12]
        p=folder/f'{i+1:02}-{key}.wav'
        if 'wav' in line:
            p=ROOT/line['wav']
            if not p.is_file():raise FileNotFoundError(f'Missing recorded line: {p}')
        elif not p.exists():
            if engine is None:
                import espeakng_loader
                os.environ.setdefault('ESPEAK_DATA_PATH',espeakng_loader.get_data_path())
                from kokoro_onnx import Kokoro
                import onnxruntime as ort
                opt=ort.SessionOptions();opt.intra_op_num_threads=2;opt.inter_op_num_threads=1
                session=ort.InferenceSession(str(models/'kokoro-v1.0.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
                engine=Kokoro.from_session(session,str(models/'voices-v1.0.bin'))
            samples,sr=engine.create(txt,voice=v,speed=rate,lang=cfg.get('lang','en-us'))
            ix=np.flatnonzero(np.abs(samples)>.002)
            sf.write(p,samples[max(0,ix[0]-600):ix[-1]+1600],sr)
        end=line['at']+sf.info(p).duration
        result.append({**line,'end':end,'wav':str(p.relative_to(ROOT))})
    for j,v in enumerate(result):
        limit=result[j+1]['at']-.05 if j+1<len(result) else cfg['duration']
        if v['end']>limit:raise ValueError(f"Speech overlaps the following cue by {v['end']-limit:.2f}s: {v['text']}")
        v['until']=min(limit,max(v['end']+.48,v['at']+1.8))
    (ROOT/'audio/cues.json').write_text(json.dumps(result,indent=2))
    def stamp(t):
        ms=round(t*1000);return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
    (ROOT/'audio/English.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(v['at'])} --> {stamp(v['until'])}\n"+v.get('caption',v['text']).replace('|','\n') for i,v in enumerate(result))+'\n')
    return result

def insert(stem,at,samples,pan=0):
    start=round(at*SR);n=min(len(samples),len(stem)-start)
    if n<=0:return
    stem[start:start+n]+=samples[:n,None]*np.array([math.sqrt((1-pan)*.5),math.sqrt((1+pan)*.5)])
def note(stem,at,midi,gain,kind,pan=0,dur=1.55):
    pitch=440*2**((midi-69)/12);t=np.arange(round(SR*dur))/SR
    partials={'glass':[(1,1,1.4),(3.98,.27,.62),(9.97,.12,.19)],'wood':[(1,1,.38),(3.94,.43,.13),(9.1,.15,.064)],'bass':[(1,1,.70),(2,.45,.28),(3,.23,.20),(4,.13,.1)],'harp':[(1,1,.8),(2,.48,.43),(3,.25,.27),(4,.14,.16)]}[kind]
    wave=sum(vol*np.sin(2*np.pi*pitch*mult*t)*np.exp(-t/decay) for mult,vol,decay in partials)
    env=np.minimum(1,t/.007)*np.minimum(1,(dur-t)/.11)
    if kind=='glass':env*=.9+.1*np.sin(2*np.pi*4.7*t)
    insert(stem,at,wave*env*gain,pan)
def soundtrack(cfg,cues):
    n=round(cfg['duration']*SR);score=np.zeros((n,2),np.float32);fx=np.zeros_like(score);speech=np.zeros_like(score)
    duck=np.ones(n);beat=60/cfg.get('bpm',118);root=cfg.get('key',65)
    motif=cfg.get('motif',[0,4,7,9,7,2,4,0]);chords=cfg.get('chords',[0,-5,2,-7])
    rest=cfg.get('rest',[]);rng=np.random.default_rng(114)
    for k in range(math.ceil(cfg['duration']/beat)):
        at=k*beat
        if any(a<=at<b for a,b in rest) or at>cfg['duration']-1.1:continue
        c=root+chords[(k//8)%len(chords)]
        if k%4 in (0,2):note(score,at,c-24+(7 if k%4==2 else 0),.136,'bass',-.23,.42)
        if k%2==0:
            for third in (0,4,7):note(score,at+beat*.5+.009*third,c+third,.046,'harp',-.17,.33)
        melody=motif[(k+(k//16)*2)%len(motif)]
        if k%8 not in (2,6):note(score,at,c+melody,.078,'wood',.29,.45)
        if k%8==7:note(score,at+.5*beat,c+12+motif[(k+1)%len(motif)],.044,'glass',.36,.9)
    for at,kind in cfg.get('events',[]):
        if kind=='bell':
            note(fx,at,root+24,.078,'glass',.21,.9);continue
        length={'cut':.13,'tap':.09,'flutter':.45,'slide':.56,'thump':.20}[kind]
        t=np.arange(round(SR*length))/SR
        lo,hi={'cut':(1800,7800),'tap':(760,3800),'flutter':(900,5700),'slide':(420,4600),'thump':(90,770)}[kind]
        noise=signal.sosfilt(signal.butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),rng.normal(size=len(t)))
        if kind in ('cut','tap','thump'):env=np.minimum(t/.003,1)*np.exp(-t/(length*.18))
        else:env=np.sin(np.pi*t/length)**1.4*(.48+.52*np.sin(2*np.pi*(17 if kind=='flutter' else 5)*t)**2)
        insert(fx,at,noise*env*(.24 if kind=='thump' else .125),.12*math.sin(at))
    for v in cues:
        a,r=sf.read(ROOT/v['wav'],always_2d=True);a=signal.resample_poly(a.mean(axis=1),SR//math.gcd(r,SR),r//math.gcd(r,SR))
        insert(speech,v['at'],a*.77)
        beg=max(0,round((v['at']-.14)*SR));stop=min(n,round((v['end']+.25)*SR))
        ts=np.arange(beg,stop)/SR
        duck[beg:stop]=np.minimum(duck[beg:stop],1-.66*np.clip((ts-v['at']+.14)/.14,0,1)*np.clip((v['end']+.25-ts)/.25,0,1))
    folder=ROOT/'audio'
    for name,arr in [('voice',speech),('score',score),('effects',fx)]:sf.write(folder/(name+'.wav'),arr,SR,subtype='PCM_16')
    master=speech+score*duck[:,None]+fx*.75
    # Mild dialogue compression, followed by a look-ahead master limiter. A smooth
    # release leaves the music tails intact between syllables.
    from scipy.ndimage import maximum_filter1d
    meter=loud.Meter(SR)
    ref=master.copy();gain=10**((-14.2-meter.integrated_loudness(ref))/20)
    for attempt in range(3):
        pre=ref*gain
        peak=maximum_filter1d(np.max(np.abs(pre),axis=1),size=961)
        reduction=np.minimum(1,.85/np.maximum(peak,1e-5))
        # Forward-looking peak window provides the attack time for this envelope.
        smooth=signal.sosfilt(signal.butter(1,120,fs=SR,output='sos'),1-reduction)
        master=pre*(1-smooth[:,None])
        master=np.clip(master,-.86,.86)
        correction=-14.2-meter.integrated_loudness(master)
        if abs(correction)<.15:break
        gain*=10**(correction/20)
    sf.write(folder/'mix.wav',master,SR,subtype='PCM_24')
    print('Master LUFS',round(meter.integrated_loudness(master),2),flush=True)
