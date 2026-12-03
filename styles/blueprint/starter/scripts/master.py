"""Match the chamber mix to a broadcast-style integrated level, keeping peak headroom."""
import json,re,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base=[sys.executable,str(root/'scripts/ffmpeg_serial.py'),'--','-nostdin','-y','-hide_banner','-nostats','-i',str(root/'audio/mix.wav')]
target='loudnorm=I=-14.1:TP=-1.65:LRA=6.5'
def measure(args):
    result=subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,text=True)
    match=re.search(r'\{\s*"input_i".*?\}',result.stderr,re.S)
    if not match:raise ValueError('No integrated loudness measurements')
    return json.loads(match.group())
first=measure(base+['-af',target+':print_format=json','-f','null','-'])
params=''.join(':'+a+'='+first[b] for a,b in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')])
final=measure(base+['-af',target+params+':linear=true:print_format=json','-ar','48000','-c:a','pcm_s24le',str(root/'audio/master.wav')])
(root/'audio/mastering.json').write_text(json.dumps({'source':first,'master':final},indent=2)+'\n')
