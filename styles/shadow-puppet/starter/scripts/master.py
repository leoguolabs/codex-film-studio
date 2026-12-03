"""Apply the project delivery gain with a look-ahead peak limiter at 48 kHz."""
from pathlib import Path
import subprocess
import sys

def master(root, gain_db):
    source=root/'audio/premaster.wav'
    target=root/'audio/mix.wav'
    temp=target.with_name('.mix-delivery.wav')
    chain=f'volume={float(gain_db):.3f}dB,alimiter=limit=0.84:attack=3:release=75:level=false:latency=1'
    subprocess.run([sys.executable,str(root/'scripts/ffmpeg_serial.py'),'--','-loglevel','error','-y',
                    '-i',str(source),'-af',chain,'-ar','48000','-c:a','pcm_s24le',str(temp)],check=True)
    temp.replace(target)
