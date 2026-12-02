"""Master a 48 kHz mix to the requested integrated loudness."""
from pathlib import Path
import argparse
import json
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parent
def ff(args):
    return subprocess.run([sys.executable,str(ROOT/'ffmpeg_serial.py'),'--','-hide_banner','-nostats',*map(str,args)],check=True,capture_output=True,text=True)
def meter(path):
    report=ff(['-i',path,'-af','ebur128=peak=true','-f','null','-']).stderr.split('Summary:')[-1]
    return tuple(float(re.search(pattern,report)[1]) for pattern in [r'I:\s+([-\d.]+) LUFS',r'Peak:\s+([-\d.]+) dBFS'])
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--lufs',type=float,default=-14)
    target=parser.parse_args().lufs
    src=ROOT/'audio/premaster.wav';out=ROOT/'audio/mix.wav';loud,peak=meter(src)
    gain=target-loud
    for _ in range(4):
        chain=f'aresample=192000,volume={gain:.3f}dB,alimiter=limit=0.82:attack=5:release=65:level=0:latency=1,aresample=48000'
        ff(['-y','-i',src,'-af',chain,'-ar','48000','-c:a','pcm_s24le',out])
        final_loud,final_peak=meter(out)
        if abs(final_loud-target)<.16:break
        gain+=target-final_loud
    (ROOT/'audio/mastering.json').write_text(json.dumps({'input_lufs':loud,'input_true_peak_db':peak,'output_lufs':final_loud,'output_true_peak_db':final_peak,'filter':chain},indent=2))
if __name__=='__main__':main()
