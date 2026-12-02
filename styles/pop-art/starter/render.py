"""Render selected stills or an entire film with a local WebKit canvas."""
import argparse
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
import time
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
    total=round(film['duration']*24)
    if not total: raise SystemExit('Author film.json and film.js first.')
    cache=ROOT/args.cache
    cache.mkdir(parents=True,exist_ok=True)
    # New artwork, cue text or fonts must not be mixed with an older press run.
    inputs = {*ROOT.glob('*.js'), *ROOT.glob('*.html'), ROOT/'film.json', ROOT/'audio/cues.json'}
    inputs.update((ROOT/'engine').rglob('*.js'))
    inputs.update(path for path in (ROOT/'fonts').rglob('*') if path.is_file())
    inputs.update(ROOT / path for path in film.get('picture_inputs', []))
    signature = {str(path.relative_to(ROOT)): hashlib.sha256(path.read_bytes()).hexdigest()
                 for path in sorted(inputs)}
    manifest = cache/'picture-inputs.json'
    if manifest.is_file() and json.loads(manifest.read_text()) != signature:
        raise SystemExit('Picture inputs changed. Choose a new frame cache for this revision.')
    if not manifest.exists() and any(cache.glob('*.jpg')):
        raise SystemExit('Unverified frames already exist. Choose a new frame cache.')
    manifest.write_text(json.dumps(signature, indent=2))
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
        run(['-nostdin','-loglevel','warning','-y','-framerate','24','-i',str(cache/'%05d.jpg'),'-i',str(ROOT/'audio/mix.wav'),'-t',str(total/24),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','17','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(temp)])
        temp.replace(output)
if __name__=='__main__':main()
