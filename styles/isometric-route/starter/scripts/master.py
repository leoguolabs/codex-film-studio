"""Make a 48 kHz stereo master to the declared integrated level using two-pass EBU R128."""
import argparse,json,re,subprocess,sys
from pathlib import Path
def master(source, dest, lufs, peak):
    guard=Path(__file__).with_name('ffmpeg_serial.py')
    cmd=[sys.executable,str(guard),'-nostdin','-hide_banner','-nostats','-y','-i',str(source)]
    target=f'loudnorm=I={lufs}:LRA=9:TP={peak}'
    result=subprocess.run(cmd+['-af',target+':print_format=json','-f','null','-'],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    data=json.loads(re.findall(r'\{\s*"input_i".*?\}',result.stderr,re.S)[-1])
    options=''.join(':'+key+'='+str(data[key2]) for key,key2 in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')])
    subprocess.run(cmd+['-loglevel','error','-af',target+options+':linear=true','-ar','48000','-ac','2','-c:a','pcm_s24le',str(dest)],check=True)
    dest.with_suffix('.json').write_text(json.dumps(dict(target_lufs=lufs,target_dbtp=peak,first_pass=data),indent=2))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('destination',type=Path)
    parser.add_argument('--lufs',required=True,type=float)
    parser.add_argument('--peak',default=-1.4,type=float)
    args=parser.parse_args()
    master(args.source,args.destination,args.lufs,args.peak)
