"""Conform retained frames and the mix to a 24-fps, -14 LUFS release master."""
import json
from ffmpeg_gate import run

def encode(cache,mix,seconds,output,*,mastered_mix=False):
    analysis=run(['-hide_banner','-nostats','-i',str(mix),'-af','loudnorm=I=-14:TP=-1.35:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True)
    log=analysis.stderr
    measurements=json.loads(log[log.rindex('{'):log.rindex('}')+1])
    keys={'I':'input_i','TP':'input_tp','LRA':'input_lra','thresh':'input_thresh'}
    measured=':'.join(f'measured_{key}={measurements[field]}' for key,field in keys.items())
    loudness=f"loudnorm=I=-14:TP=-1.35:LRA=11:{measured}:offset={measurements['target_offset']}:linear=true,aresample=48000"
    if mastered_mix:
        loudness = 'aresample=48000'
    partial=output.with_name(output.stem+'.partial.mp4')
    run(['-nostdin','-loglevel','error','-y','-framerate','24','-i',str(cache/'%05d.jpg'),'-i',str(mix),'-t',str(seconds),'-map','0:v:0','-map','1:a:0',
         '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,noise=c0s=4:c0f=t','-af',loudness,
         '-c:v','libx264','-preset','fast','-crf','18','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(partial)])
    partial.replace(output)
    (output.with_suffix('.master.json')).write_text(json.dumps(measurements,indent=2)+'\n')
