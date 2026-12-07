"""Render selected stills or an entire film with a local WebKit canvas."""
import argparse
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
import time
from master import encode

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
    # A resumable encode can reuse only frames produced by the same artwork.
    inputs=[*ROOT.glob('*.js'),*ROOT.glob('*.html'),ROOT/'film.json',ROOT/'captions.json',
            *(ROOT/'engine').glob('*.js'),*(ROOT/'fonts').glob('*.ttf'),*(ROOT/'fonts').glob('*.css')]
    fingerprint={str(path.relative_to(ROOT)):hashlib.sha256(path.read_bytes()).hexdigest() for path in sorted(inputs)}
    signature=cache/'picture-inputs.json'
    if signature.exists() and json.loads(signature.read_text())!=fingerprint:
        raise SystemExit('Picture inputs changed. Select a new --cache for this revision.')
    if not signature.exists() and any(cache.glob('*.jpg')):
        raise SystemExit('Existing frames have no source manifest. Use a new --cache.')
    signature.write_text(json.dumps(fingerprint,indent=2))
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
        encode(cache,ROOT/'audio/mix.wav',total/24,output,mastered_mix=film.get('mastered_mix', False))
if __name__=='__main__':main()
