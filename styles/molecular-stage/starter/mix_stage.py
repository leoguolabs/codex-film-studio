"""Mix supplied narration and a score on the molecular shot clock, using measured source levels."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d

RATE = 48000


def measure(path):
    scan = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', str(path),
                           '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                          check=True, capture_output=True, text=True)
    return json.loads(re.findall(r'\{\s*"input_i".*?\}', scan.stderr, re.S)[-1])


def recording(path, target):
    db = float(measure(path)['input_i'])
    if not np.isfinite(db):
        raise ValueError(f'Voice or score needs a finite integrated loudness: {path}')
    raw = subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path),
                                   '-vn', '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').reshape(-1,2) * 10**((target-db)/20)


def mix(edit, folder, output):
    count = round(edit['duration']*RATE)
    if count <= 0:
        raise ValueError('Use a positive timeline duration')
    t = np.arange(count)/RATE
    voices = np.zeros((count,2),np.float32)
    duck = np.zeros(count,np.float32)
    for cue in edit['voice']:
        dry = recording(folder/cue['file'], cue['lufs'])
        at = cue['start']
        ix = round(at*RATE)
        if ix < 0 or ix+len(dry) > count:
            raise ValueError('Voice cue outside the timeline: '+cue['file'])
        voices[ix:ix+len(dry)] += dry
        end = (ix+len(dry))/RATE
        ramp = min(.12, len(dry)/RATE/3)
        envelope = np.interp(t,[at-.18,at+ramp,end-ramp,end+.45],[0,1,1,0])
        duck = np.maximum(duck,envelope)
    score = edit['score']
    music = np.zeros_like(voices)
    dry = recording(folder/score['file'],score['lufs'])
    length = min(count,len(dry))
    music[:length] = dry[:length]
    music *= 10**(-score.get('duck_db',4)*duck[:,None]/20)
    for duration, time in [(score.get('fade_in',0),t),(score.get('fade_out',0),edit['duration']-t)]:
        if duration > 0:
            music *= np.clip(time/duration,0,1)[:,None]
    result = voices+music
    if edit.get('rides_db'):
        times,gains=np.asarray(edit['rides_db'],float).T
        if np.any(np.diff(times)<=0):
            raise ValueError('Mix ride times must increase')
        result *= 10**(np.interp(t,times,gains)[:,None]/20)
    with tempfile.TemporaryDirectory(dir=output.parent) as work:
        rough=Path(work)/'rough.wav'
        wavfile.write(rough,RATE,result)
        result *= 10**((edit['target_lufs']-float(measure(rough)['input_i']))/20)
        block=240
        peaks=np.maximum.reduceat(np.abs(result).max(axis=1),np.arange(0,count,block))
        limit=10**(edit['peak_db']/20)
        gains=minimum_filter1d(np.minimum(1,limit/np.maximum(1e-8,peaks)),size=5)
        result *= np.interp(np.arange(count),np.arange(len(gains))*block+block/2,gains)[:,None]
        wavfile.write(rough,RATE,result)
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(rough),'-c:a','pcm_s24le',str(output)],check=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('edit',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    mix(json.loads(args.edit.read_text()),args.edit.resolve().parent,args.output.resolve())
    print(measure(args.output))
