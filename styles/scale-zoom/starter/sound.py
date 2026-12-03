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
            if not p.is_file():raise FileNotFoundError(f'Missing voice take: {p}')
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
    duck=np.ones(n);stops=cfg['stops'];beat=60/cfg.get('bpm',98);root=cfg.get('key',62)
    motif=cfg.get('motif',[0,7,2,4,9,7,4,2]);chords=cfg.get('chords',[0,-5,-3,-7])
    performed=ROOT/'audio/music-edit.wav'
    if performed.is_file():
        score,rate=sf.read(performed,always_2d=True)
        if rate!=SR or score.shape!=speech.shape:
            raise ValueError('music-edit.wav must match the film duration in 48 kHz stereo')
    else:
        for k in range(math.ceil(cfg['duration']/beat)):
            at=k*beat;j=max(i for i,s in enumerate(stops) if s['at']<=at)
            c=root+chords[(k//8)%len(chords)]
            if at<1 or cfg['final_at']-1<at<cfg['final_at']+.3 or at>cfg['duration']-1.4:continue
            if k%4 in [0,3]:note(score,at,c-24,.105,'bass',-.15,1.22)
            if k%2==0 or j%2:
                note(score,at,c+motif[k%len(motif)],.077,'wood' if j%3==1 else 'harp',-.34)
            if k%4==2 or at>=cfg['final_at']:note(score,at+.5*beat,c+12+motif[(k+3)%len(motif)],.05,'glass',.39)
            if k%8==0:
                for m in [0,4,7,14]:note(score,at+.016*m,c+m,.022,'glass',.18,2.4)
    rng=np.random.default_rng(194)
    for j,s in enumerate(stops):
        end=stops[j+1]['at'] if j+1<len(stops) else cfg['final_at'];span=end-s['at']
        for k in range(10):note(fx,s['at']+(.47+.14*k/10)*span,root+12+k,.031,'wood',-.3+k*.06,.13)
        note(fx,s['at']+.61*span,root+19,.072,'glass',.32,.64)
        length=.76;t=np.arange(round(length*SR))/SR
        whoosh=signal.sosfilt(signal.butter(2,[500,2400],btype='bandpass',fs=SR,output='sos'),rng.normal(size=len(t)))
        insert(fx,end-length,whoosh*.034*np.sin(np.pi*t/length)**2,.07)
    for v in cues:
        a,r=sf.read(ROOT/v['wav'],always_2d=True);a=a.mean(axis=1)
        a=signal.resample_poly(a,SR//math.gcd(r,SR),r//math.gcd(r,SR))
        insert(speech,v['at'],a*.77)
        beg=max(0,round((v['at']-.14)*SR));stop=min(n,round((v['end']+.25)*SR))
        ts=np.arange(beg,stop)/SR
        duck[beg:stop]=np.minimum(duck[beg:stop],1-.66*np.clip((ts-v['at']+.14)/.14,0,1)*np.clip((v['end']+.25-ts)/.25,0,1))
    for k in range(len(stops)):
        note(fx,cfg['final_at']+1+.3*k,root+12+motif[k%len(motif)],.07,'glass',-.45+.17*k,.9)
    folder=ROOT/'audio'
    sheet=ROOT/'audio/foley.json'
    if sheet.is_file():
        from material_foley import recorded_effects
        fx+=recorded_effects(ROOT,json.loads(sheet.read_text()),cfg['duration'],SR)
    gain_target=float(cfg.get('integrated_lufs',-14.2))
    score*=duck[:,None]
    fx*=.75
    master=speech+score+fx
    # Mild dialogue compression, followed by a look-ahead master limiter. A smooth
    # release leaves the music tails intact between syllables.
    from scipy.ndimage import maximum_filter1d
    meter=loud.Meter(SR)
    ref=master.copy();gain=10**((gain_target-meter.integrated_loudness(ref))/20)
    for attempt in range(3):
        pre=ref*gain
        peak=maximum_filter1d(np.max(np.abs(pre),axis=1),size=961)
        reduction=np.minimum(1,.85/np.maximum(peak,1e-5))
        # Forward-looking peak window provides the attack time for this envelope.
        smooth=signal.sosfilt(signal.butter(1,120,fs=SR,output='sos'),1-reduction)
        applied=gain*(1-smooth[:,None])
        applied=applied*np.minimum(1,.86/np.maximum(1e-12,np.abs(ref*applied)))
        master=ref*applied
        correction=gain_target-meter.integrated_loudness(master)
        if abs(correction)<.15:break
        gain*=10**(correction/20)
    for name,arr in [('voice',speech),('score',score),('effects',fx)]:
        sf.write(folder/(name+'.wav'),arr*applied,SR,subtype='PCM_24')
    sf.write(folder/'mix.wav',master,SR,subtype='PCM_24')
    print('Master LUFS',round(meter.integrated_loudness(master),2),flush=True)
