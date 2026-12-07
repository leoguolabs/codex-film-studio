"""Serve the local frame compiler, then encode authored frames with the accepted mix."""
import argparse, os, subprocess, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
ROOT=Path(__file__).resolve().parents[1]

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--stills',help='Comma-separated seconds. Writes numbered JPEGs to --out.')
    ap.add_argument('--out',required=True,type=Path)
    ap.add_argument('--port',type=int,default=0)
    ap.add_argument('--width',type=int,default=1920)
    a=ap.parse_args()
    out=a.out.resolve()
    with TemporaryDirectory(prefix='urban-pages-') as temp:
        frames=out if a.stills else Path(temp)
        frames.mkdir(parents=True,exist_ok=True)
        class Handler(SimpleHTTPRequestHandler):
            def log_message(self,*args):pass
            def do_POST(self):
                payload=self.rfile.read(int(self.headers['Content-Length']))
                if self.path.startswith('/frame/'):
                    index=int(self.path.split('/')[-1])
                    (frames/f'{index:05}.jpg').write_bytes(payload)
                    if index%120==0:print('Frame',index,flush=True)
                elif self.path=='/marks': (ROOT/'stroke-times.json').write_bytes(payload)
                elif self.path=='/done': self.server.total=int(payload)
                elif self.path=='/error': self.server.error=payload.decode()
                else: return self.send_error(404)
                self.send_response(200);self.end_headers()
        with HTTPServer(('127.0.0.1',a.port),partial(Handler,directory=ROOT)) as server:
            server.total=0;server.error=''
            params={'width':a.width}
            if a.stills:params['stills']=a.stills
            print(f'http://127.0.0.1:{server.server_port}/?'+urlencode(params),flush=True)
            while not server.total and not server.error: server.handle_request()
            if server.error:raise RuntimeError(server.error)
            if any(not (frames/f'{i:05}.jpg').is_file() for i in range(server.total)):raise RuntimeError('Missing frames')
        if not a.stills:
            mix=ROOT/'audio/mix.wav'
            if not mix.is_file():raise FileNotFoundError(mix)
            out.parent.mkdir(exist_ok=True,parents=True)
            tempout=out.with_name(out.stem+'.partial.mp4')
            subprocess.run([sys.executable,str(ROOT/'scripts/ffmpeg_serial.py'),'--','-hide_banner','-loglevel','error','-y','-framerate','24','-i',str(frames/'%05d.jpg'),'-i',str(mix),'-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',str(tempout)],check=True)
            os.replace(tempout,out)
if __name__=='__main__':main()
