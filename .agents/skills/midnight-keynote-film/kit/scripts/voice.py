"""Record cue-separated English Kokoro takes. Supply public v1.0 model and voices."""
from pathlib import Path
import argparse, hashlib, json, os
import numpy as np
import soundfile as sf

def main():
    p=argparse.ArgumentParser();p.add_argument("model_dir",type=Path);a=p.parse_args()
    import espeakng_loader
    os.environ.setdefault("ESPEAK_DATA_PATH",espeakng_loader.get_data_path())
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    options=ort.SessionOptions();options.intra_op_num_threads=2;options.inter_op_num_threads=1
    ses=ort.InferenceSession(str(a.model_dir/"kokoro-v1.0.onnx"),sess_options=options,providers=["CPUExecutionProvider"])
    model=Kokoro.from_session(ses,str(a.model_dir/"voices-v1.0.bin"))
    cues=json.loads(Path("content/voice.json").read_text())
    dest=Path("audio/takes");dest.mkdir(parents=True,exist_ok=True)
    for c in cues:
        params=[c["text"],c.get("voice","af_heart"),c.get("speed",1.0),c.get("lang","en-us")]
        digest=hashlib.sha256(json.dumps(params).encode()).hexdigest()[:12]
        take=dest/(c["id"]+"-"+digest+".wav")
        if not take.exists():
            text,voice,speed,lang=params
            waves,sr=model.create(text,voice=voice,speed=speed,lang=lang)
            voiced=np.flatnonzero(np.abs(waves)>.004)
            if not len(voiced): raise ValueError("Silent take "+c["id"])
            sf.write(take,waves[max(0,voiced[0]-500):voiced[-1]+1800],sr)
        c.update(wav=str(take),seconds=sf.info(take).duration)
    Path("audio/cues.json").write_text(json.dumps(cues,indent=2)+"\n")
if __name__=="__main__": main()
