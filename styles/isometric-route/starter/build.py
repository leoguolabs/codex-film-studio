"""Encode the authored timeline after the accepted soundtrack and frames exist."""
import json,subprocess,sys
from pathlib import Path
config=json.loads(Path('content/narration.json').read_text())
duration=config['duration']
frames=round(duration*24)
if any(not Path(f'frames/{i:05d}.jpg').is_file() for i in range(frames)):raise SystemExit('Render all timeline frames first.')
Path('media').mkdir(exist_ok=True)
soundtrack='audio/mix.wav'
if 'master_lufs' in config:
    soundtrack='audio/master.wav'
    subprocess.run([sys.executable,'scripts/master.py','audio/mix.wav',soundtrack,'--lufs',str(config['master_lufs'])],check=True)
subprocess.run([sys.executable,'scripts/ffmpeg_serial.py','-nostdin','-hide_banner','-loglevel','error','-y','-framerate','24','-i','frames/%05d.jpg','-i',soundtrack,'-t',str(frames/24),'-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart','media/film.mp4'],check=True)
