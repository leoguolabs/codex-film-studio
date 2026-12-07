"""Two-pass loudness master with measured input and a true-peak ceiling."""
import json
from pathlib import Path
import re
import subprocess
import sys

def master(source,destination,report):
    gate=[sys.executable,str(Path(__file__).with_name('ffmpeg_serial.py')),'--','-hide_banner','-nostats','-y','-i',str(source)]
    filt='loudnorm=I=-14:TP=-3.5:LRA=5'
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
        delta=-14-float(result['output_i'])
        if abs(delta)<.18:break
        temp=master_path.with_name(master_path.stem+'.gain.wav')
        proc=subprocess.run(gate[:6]+['-i',str(master_path),'-af',
                            f'aresample=192000,volume={delta:.3f}dB,alimiter=limit=0.642:attack=4:release=70:level=0:latency=1,aresample=48000',
                            '-ar','48000','-c:a','pcm_s24le',str(temp)],capture_output=True,text=True,check=True)
        temp.replace(master_path)
        meter=subprocess.run(gate[:6]+['-i',str(master_path),'-af',filt+':print_format=json','-f','null','-'],
                             capture_output=True,text=True,check=True)
        check=json.loads(re.findall(r'\{\s*"input_i".*?\}',meter.stderr,re.S)[-1])
        result.update(output_i=check['input_i'],output_tp=check['input_tp'],output_lra=check['input_lra'])
    Path(report).write_text(json.dumps(result,indent=2)+'\n')

def master_stems(folder, stems, rate, settings):
    """Apply the same rides and peak envelope to the whole mix and each editable stem."""
    import numpy as np
    import pyloudnorm
    import soundfile as sf
    from scipy.ndimage import maximum_filter1d
    meter = pyloudnorm.Meter(rate)
    mix = sum(stems.values())
    if not np.any(mix):
        raise ValueError('A silent mix cannot be normalized to a loudness target')
    clock = np.arange(len(mix)) / rate
    rides = np.asarray(settings.get('ride_db', [[0, 0]]), dtype=float)
    ride = 10**(np.interp(clock, rides[:, 0], rides[:, 1])/20)
    target = float(settings.get('integrated_lufs', -14))
    ceiling = 10**(float(settings.get('peak_dbfs', -3.5))/20)
    ridden = mix * ride[:, None]
    gain = 10**((target-meter.integrated_loudness(ridden))/20)
    peaks = maximum_filter1d(np.max(np.abs(ridden), axis=1), size=round(.02*rate)+1)
    for _ in range(3):
        envelope = ride * np.minimum(gain, ceiling/np.maximum(peaks, 1e-12))
        measured = meter.integrated_loudness(mix * envelope[:, None])
        if abs(target-measured) < .08:
            break
        gain *= 10**((target-measured)/20)
    for name, signal in {**stems, 'mix': mix}.items():
        sf.write(folder/(name+'.wav'), signal * envelope[:, None], rate, subtype='PCM_24')
    (folder/'master.json').write_text(json.dumps({'integrated_lufs': measured,
        'peak_dbfs': float(20*np.log10(np.max(np.abs(mix*envelope[:, None]))))}, indent=2))


if __name__=='__main__':
    master(*sys.argv[1:])
