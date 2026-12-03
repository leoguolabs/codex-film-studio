"""Export an authored Python scene as a 30 fps H.264 video, with optional audio."""
import argparse
import importlib.util
from pathlib import Path
import subprocess
import sys

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('scene',type=Path,help='Python file exporting frame(index) and FRAME_COUNT')
    p.add_argument('output',type=Path)
    p.add_argument('--audio',type=Path)
    args=p.parse_args()
    sys.path.insert(0,str(args.scene.resolve().parent))
    spec=importlib.util.spec_from_file_location('authored_scene',args.scene)
    mod=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    args.output.parent.mkdir(exist_ok=True,parents=True)
    serial=Path(__file__).with_name('ffmpeg_serial.py')
    cmd=[sys.executable,str(serial),'--','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','pipe:0']
    if args.audio:
        cmd+=['-i',str(args.audio),'-map','0:v','-map','1:a','-c:a','aac','-b:a','256k']
    cmd+=['-c:v','libx264','-preset','veryfast','-crf','18','-threads','4','-pix_fmt','yuv420p','-movflags','+faststart',str(args.output)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as ff:
        for i in range(mod.FRAME_COUNT):
            image=mod.frame(i)
            if image.size!=(1920,1080) or image.mode!='RGB': raise ValueError(f'Bad frame {i}')
            ff.stdin.write(image.tobytes())
        ff.stdin.close()
        if ff.wait(): raise SystemExit(ff.returncode)
if __name__=='__main__':main()
