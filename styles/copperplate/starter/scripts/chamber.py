"""Play edited notes from retained CC0 Versilian Community samples."""
from pathlib import Path
from functools import lru_cache
import numpy as np
import soundfile as sf
root=Path(__file__).resolve().parents[1]/'audio/instruments'
@lru_cache(maxsize=None)
def sample(fname):
    a,sr=sf.read(root/fname,always_2d=True)
    a=a.mean(axis=1); idx=np.flatnonzero(abs(a)>max(.0004,np.max(abs(a))*.007))
    return a[max(0,idx[0]-150):]/max(.001,np.max(abs(a))),sr
def play(family,midi,seconds,rate):
    options=[(int(p.stem.split('-')[-1]),p.name) for p in root.glob(family+'-*.flac')]
    pitch,name=min(options,key=lambda a:abs(a[0]-midi))
    a,sr=sample(name);t=np.arange(round(rate*seconds))/rate
    out=np.interp(t*sr*2**((midi-pitch)/12),np.arange(len(a)),a,right=0)
    return out*np.minimum(1,t/.004)*np.minimum(1,(seconds-t)/min(.23,seconds*.3))
