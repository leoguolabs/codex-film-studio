"""Mux the selected JPEG sequence, stereo master and optional English captions."""
import json
from pathlib import Path
import subprocess
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1] if len(sys.argv)>1 else 'media/film.mp4').resolve()
out.parent.mkdir(parents=True,exist_ok=True)
frames=round(json.loads((root/'content/plot.json').read_text())['duration']*30)
if any(not (root/'frames'/f'{i:05d}.jpg').is_file() for i in range(frames)):
    raise ValueError('Incomplete 30 fps frame sequence.')
subprocess.run([sys.executable,str(root/'scripts/ffmpeg_serial.py'),'--','-hide_banner','-loglevel','error','-y','-framerate','30','-i','frames/%05d.jpg','-i','audio/mix.wav','-i','media/English.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar','48000','-c:s','mov_text','-metadata:s:s:0','language=eng','-metadata:s:a:0','language=eng','-movflags','+faststart',str(out)],cwd=root,check=True)
