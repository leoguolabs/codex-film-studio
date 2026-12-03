"""Render the authored native grid, then serialize the H.264 and AAC encode."""
import argparse, subprocess, sys, tempfile
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('output',type=Path);a=p.parse_args()
root=Path(__file__).resolve().parents[1]; a.output.parent.mkdir(parents=True,exist_ok=True)
audio=root/'audio/mix.wav'
if not audio.exists():raise SystemExit('Build audio/mix.wav before encoding.')
with tempfile.TemporaryDirectory(dir=root) as tmp:
    raw=Path(tmp)/'native.rgba';mp4=Path(tmp)/'encoded.mp4'
    subprocess.run(['node',root/'scripts/frames.mjs',raw],check=True,cwd=root)
    subprocess.run([sys.executable,root/'scripts/ffmpeg_serial.py','--','-v','warning','-y','-f','rawvideo','-pix_fmt','rgba','-s','320x180','-r','24','-i',raw,'-i',audio,'-vf','scale=1920:1080:flags=neighbor:out_color_matrix=bt709','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',mp4],check=True)
    mp4.replace(a.output.resolve())
