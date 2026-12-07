"""Measure and master the final stereo mix with the project's serialized FFmpeg runner."""
from pathlib import Path
import json,re,subprocess,sys
base=Path(__file__).resolve().parents[1]
guard=[sys.executable,str(base/'scripts/ffmpeg_serial.py'),'--','-nostdin','-nostats','-hide_banner','-i',str(base/'audio/mix.wav')]
settings=json.loads((base/'content/score.json').read_text()).get('master', {})
level=float(settings.get('integrated_lufs', -14))
lra=float(settings.get('range_lu', 8))
peak=float(settings.get('true_peak_dbtp', -1.2))
if not (-70 <= level <= -5 and 1 <= lra <= 50 and -9 <= peak <= 0):
    raise ValueError('Mastering targets exceed the supported loudness, range or peak interval')
target=f'loudnorm=I={level}:LRA={lra}:TP={peak}'
scan=subprocess.run(guard+['-af',target+':print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
m=json.loads(re.search(r'\{\s*"input_i".*?\}',scan.stderr,re.S)[0])
args=[('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')]
second=target+':'+':'.join(k+'='+m[v] for k,v in args)+':linear=true'
out=base/'audio/master.wav'
subprocess.run(guard+['-loglevel','error','-af',second,'-ar','48000','-c:a','pcm_s24le','-y',str(out)],check=True)
