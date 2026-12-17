"""Render a scene module to frames, then use the shared encoder lock for the film."""
import argparse
from pathlib import Path
import cv2
from ffmpeg_gate import run

def main():
    import scene
    p=argparse.ArgumentParser()
    p.add_argument('--still',type=int)
    p.add_argument('--frames',action='store_true')
    p.add_argument('--encode',metavar='OUTPUT')
    p.add_argument('--mix',default='audio/master.wav')
    args=p.parse_args()
    if args.still is not None:
        cv2.imwrite('proof.png',scene.frame(args.still))
    if args.frames:
        path=Path('frames');path.mkdir(exist_ok=True)
        for n in range(scene.FRAMES):
            if not cv2.imwrite(str(path/f'{n:05}.jpg'),scene.frame(n),[cv2.IMWRITE_JPEG_QUALITY,97]):raise IOError(n)
    if args.encode:
        run(['-hide_banner','-loglevel','error','-y','-framerate',str(scene.FPS),'-i','frames/%05d.jpg','-i',args.mix,
            '-map','0:v:0','-map','1:a:0','-c:v','libx264','-threads','4','-preset','fast','-crf','16','-pix_fmt','yuv420p',
            '-c:a','aac','-b:a','256k','-movflags','+faststart','-t',str(scene.FRAMES/scene.FPS),args.encode])

if __name__=='__main__':main()
