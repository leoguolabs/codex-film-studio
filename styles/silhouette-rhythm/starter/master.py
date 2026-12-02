"""Two-pass loudness master with measured input and a true-peak ceiling."""
import json
from pathlib import Path
import re
import subprocess
import sys

def master(source,destination,report,*,lufs=-14,true_peak=-3.5,lra=5):
    gate=[sys.executable,str(Path(__file__).with_name('ffmpeg_serial.py')),'--','-hide_banner','-nostats','-y','-i',str(source)]
    filt=f'loudnorm=I={lufs}:TP={true_peak}:LRA={lra}'
    limiter=min(1.0,0.642*10**((true_peak+3.5)/20))
    proc=subprocess.run(gate+['-af',filt+':print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
    stats=json.loads(re.findall(r'\{\s*"input_i".*?\}',proc.stderr,re.S)[-1])
    options={'measured_I':'input_i','measured_TP':'input_tp','measured_LRA':'input_lra','measured_thresh':'input_thresh','offset':'target_offset'}
    params=':'.join(k+'='+stats[v] for k,v in options.items())
    proc=subprocess.run(gate+['-af',filt+':'+params+':linear=true:print_format=json','-ar','48000','-c:a','pcm_s24le',str(destination)],capture_output=True,text=True,check=True)
    result=json.loads(re.findall(r'\{\s*"input_i".*?\}',proc.stderr,re.S)[-1])
    # A sparse percussive score can finish below target after dynamic normalization.
    # Trim the remaining gain while the look-ahead limiter catches single contacts.
    master_path=Path(destination)
    for _ in range(3):
        delta=lufs-float(result['output_i'])
        if abs(delta)<.18:break
        temp=master_path.with_name(master_path.stem+'.gain.wav')
        proc=subprocess.run(gate[:6]+['-i',str(master_path),'-af',
                            f'aresample=192000,volume={delta:.3f}dB,alimiter=limit={limiter}:attack=4:release=70:level=0:latency=1,aresample=48000',
                            '-ar','48000','-c:a','pcm_s24le',str(temp)],capture_output=True,text=True,check=True)
        temp.replace(master_path)
        meter=subprocess.run(gate[:6]+['-i',str(master_path),'-af',filt+':print_format=json','-f','null','-'],
                             capture_output=True,text=True,check=True)
        check=json.loads(re.findall(r'\{\s*"input_i".*?\}',meter.stderr,re.S)[-1])
        result.update(output_i=check['input_i'],output_tp=check['input_tp'],output_lra=check['input_lra'])
    Path(report).write_text(json.dumps(result,indent=2)+'\n')

if __name__=='__main__':
    master(*sys.argv[1:])
