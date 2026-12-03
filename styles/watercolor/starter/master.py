"""Mux the complete 60 fps image sequence and the retained stereo master."""
import json,sys,subprocess
from pathlib import Path
root=Path(__file__).parent.resolve()
cfg=json.loads((root/'content/narration.json').read_text())
total=round(cfg['duration']*60)
if any(not (root/'rendered'/f'{f:06}.jpg').is_file() for f in range(total)):raise ValueError('Missing picture frames')
out=Path(sys.argv[1] if len(sys.argv)>1 else 'film.mp4').resolve()
temp=out.with_suffix('.partial.mp4')
subprocess.run([sys.executable,str(root/'ffmpeg_serial.py'),'--','-hide_banner','-loglevel','error','-nostdin','-y','-framerate','60','-i',str(root/'rendered/%06d.jpg'),'-i',str(root/'audio/mix.wav'),'-map','0:v','-map','1:a','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-metadata:s:a:0','language=eng','-t',str(total/60),'-movflags','+faststart',str(temp)],check=True)
temp.replace(out)
