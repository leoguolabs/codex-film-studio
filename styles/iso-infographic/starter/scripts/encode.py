"""Encode the authored frames and mix while sharing the studio's FFmpeg lock."""
import json
from pathlib import Path
import subprocess
import sys
target=Path(sys.argv[1] if len(sys.argv)>1 else 'media/film.mp4')
target.parent.mkdir(parents=True,exist_ok=True)
film=json.loads(Path('content/narration.json').read_text())
frames=round(film['duration']*24)
if frames<1 or any(not Path(f'frames/{i:05d}.png').exists() for i in range(frames)):
    raise SystemExit('Render every frame before encoding.')
cmd=[sys.executable,str(Path(__file__).with_name('ffmpeg_serial.py')),'--','-hide_banner','-loglevel','error','-y',
     '-framerate','24','-i','frames/%05d.png','-i','audio/mix.wav','-map','0:v','-map','1:a',
     '-t',str(frames/24),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264',
     '-preset','fast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
     '-af','loudnorm=I=-15:LRA=8:TP=-1.5','-ar','48000','-c:a','aac','-b:a','256k',
     '-metadata:s:a:0','language=eng','-movflags','+faststart',str(target)]
subprocess.run(cmd,check=True)
