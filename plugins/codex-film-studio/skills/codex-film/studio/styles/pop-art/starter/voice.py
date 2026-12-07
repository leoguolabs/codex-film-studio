"""Record English narration and retain clip timing, voice inputs and captions."""
import os,hashlib,json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT=Path(__file__).parent
def make_voice(cfg,models):
    folder=ROOT/'audio/takes';folder.mkdir(parents=True,exist_ok=True)
    result=[];engine=None
    for i,line in enumerate(cfg['lines']):
        txt=line.get('speak',line['text']);v=cfg.get('voice','af_heart');rate=line.get('speed',cfg.get('speed',.93))
        key=hashlib.sha256(json.dumps([txt,v,rate]).encode()).hexdigest()[:12]
        p=folder/f'{i+1:02}-{key}.wav'
        supplied=line.get('recording')
        if supplied:
            p=ROOT/supplied
            if not p.is_file():
                raise FileNotFoundError(p)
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
        result.append(dict(**line,end=end,wav=str(p.relative_to(ROOT))))
    for j,v in enumerate(result):
        limit=result[j+1]['at']-.05 if j+1<len(result) else cfg['duration']
        if v['end']>limit:raise ValueError(f"Speech overlaps the following cue by {v['end']-limit:.2f}s: {v['text']}")
        v['until']=min(limit,max(v['end']+.48,v['at']+1.8))
    (ROOT/'audio/cues.json').write_text(json.dumps(result,indent=2))
    def stamp(t):
        ms=round(t*1000);return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
    (ROOT/'audio/English.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(v['at'])} --> {stamp(v['until'])}\n"+v.get('caption',v['text']).replace('|','\n') for i,v in enumerate(result))+'\n')
    return result
