"""Render selected stills or an entire film with a local WebKit canvas."""
from engine.caption_track import leave_captions_off
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
import time
import hashlib
import sys

def run(args):
    subprocess.run([sys.executable,str(ROOT/"ffmpeg_serial.py"),"--",*args],check=True)

ROOT = Path(__file__).resolve().parent
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--frames',help='Comma-separated frame indices for visual checks')
    parser.add_argument('--output',default='film.mp4')
    parser.add_argument('--cache',default='rendered')
    args=parser.parse_args()
    film=json.loads((ROOT/'film.json').read_text())
    total=round(film['duration']*30)
    if not total: raise SystemExit('Author film.json and film.js first.')
    sources=[ROOT/k for k in ('film.js','film.json','render.js','index.html')] + sorted((ROOT/'engine').glob('*.js')) + sorted((ROOT/'fonts').glob('*.ttf')) + sorted((ROOT/'art').rglob('*.*'))
    revision=hashlib.sha256(b''.join(p.read_bytes() for p in sources)).hexdigest()[:16]
    cache=ROOT/args.cache/revision
    cache.mkdir(parents=True,exist_ok=True)
    print(cache,flush=True)
    requested=[int(i) for i in args.frames.split(',')] if args.frames else list(range(total))
    queue=[i for i in requested if not (cache/f'{i:05}.jpg').exists()]
    if queue:
        done=threading.Event()
        errors=[]
        class Handler(SimpleHTTPRequestHandler):
            def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
            def do_GET(self):
                if self.path=='/queue':
                    self.send_response(200);self.end_headers();self.wfile.write(json.dumps(queue).encode())
                else: super().do_GET()
            def do_POST(self):
                data=self.rfile.read(int(self.headers.get('Content-Length',0)))
                if self.path.startswith('/frames/'):
                    i=int(self.path.rsplit('/',1)[1])
                    if i not in queue or not data.startswith(b'\xff\xd8'):
                        self.send_error(400);return
                    dest=cache/f'{i:05}.jpg'
                    tmp=dest.with_suffix('.part')
                    tmp.write_bytes(data);tmp.replace(dest)
                    if i%120==0:print('Frame',i,flush=True)
                elif self.path=='/error':
                    errors.append(data.decode());done.set()
                elif self.path=='/done':done.set()
                else:self.send_error(404);return
                self.send_response(200);self.end_headers()
            def log_message(self,*a):pass
        with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            url=f'http://127.0.0.1:{server.server_port}/?job=1'
            with subprocess.Popen(['swift',str(ROOT/'worker.swift'),url]) as worker:
                try:
                    last=-1; checkpoint=time.monotonic()
                    while not done.wait(2):
                        n=len(list(cache.glob('*.jpg')))
                        if n!=last: last=n; checkpoint=time.monotonic()
                        if worker.poll() is not None or time.monotonic()-checkpoint>95:raise RuntimeError('Canvas worker stopped or stalled')
                finally: worker.terminate()
            server.shutdown()
        if errors:raise ValueError(errors)
    if any(not (cache/f'{i:05}.jpg').exists() for i in requested):raise ValueError('Missing frames')
    if not args.frames:
        output=ROOT/args.output
        temp=output.with_name(output.stem+'.partial.mp4')
        inputs=['-framerate','30','-i',str(cache/'%05d.jpg'),'-i',str(ROOT/'audio/mix.wav')]
        tracks=['-map','0:v:0','-map','1:a:0','-metadata:s:a:0','language=eng']
        subtitles=ROOT/'media/English.srt'
        if subtitles.is_file() and subtitles.stat().st_size:
            inputs.extend(['-i',str(subtitles)])
            tracks.extend(['-map','2:s:0','-c:s','mov_text','-metadata:s:s:0','language=eng','-disposition:s:0','0'])
        run(['-nostdin','-loglevel','warning','-y',*inputs,*tracks,'-t',str(total/30),
             '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
             '-c:v','libx264','-preset','fast','-crf','17','-color_primaries','bt709','-colorspace','bt709',
             '-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(temp)])
        if subtitles.is_file() and subtitles.stat().st_size:
            leave_captions_off(temp)
        temp.replace(output)
if __name__=='__main__':main()
