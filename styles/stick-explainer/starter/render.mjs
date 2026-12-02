import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {cv,paper,caption} from './rig.mjs';
import {draw} from './scene.mjs';

const read=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const {duration,title}=read('film.json');
const cues=fs.existsSync('audio/cues.json')?read('audio/cues.json'):[];
const [mode='still',dest='proof.png',start='0',end=String(duration)]=process.argv.slice(2);
const first=Math.round(Number(start)*60),last=Math.round(Number(end)*60);
function drawFrame(frame){
  paper();draw(frame/60);caption(frame/60,cues);
}
fs.mkdirSync(path.dirname(dest),{recursive:true});
if(mode==='still'){
  drawFrame(first);fs.writeFileSync(dest,cv.toBuffer('image/png'));
}else if(mode==='movie'){
  if(!cues.length || !fs.existsSync('audio/mix.wav'))throw Error('Build audio before encoding.');
  const tmp=dest+'.'+process.pid+'.mp4';
  const proc=spawn(process.env.PYTHON||'python3',['ffmpeg_serial.py','--','-nostdin','-v','error','-y','-f','rawvideo',
    '-pixel_format','rgba','-video_size','1920x1080','-framerate','60','-i','pipe:0','-ss',String(first/60),'-i','audio/mix.wav',
    '-map','0:v','-map','1:a','-t',String((last-first)/60),'-vf','scale=out_color_matrix=bt601:out_range=pc','-c:v','libx264','-preset','veryfast',
    '-threads','4','-crf','17','-pix_fmt','yuvj420p','-colorspace','bt470bg','-color_range','pc',
    '-af','aresample=192000,alimiter=limit=0.79:attack=5:release=60:level=0:latency=1,aresample=48000','-c:a','aac','-b:a','256k','-metadata:s:a:0','language=eng','-metadata','title='+title,'-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
  const done=once(proc,'close');
  for(let f=first;f<last;f++){
    drawFrame(f);
    // Copy the Skia pixel view before drawing the next frame.
    if(!proc.stdin.write(Buffer.from(cv.data())))await once(proc.stdin,'drain');
    if(f%600===0)console.log('Frame',f,'of',last);
  }
  proc.stdin.end();const [code]=await done;if(code)throw Error('Encoder exit '+code);
  fs.renameSync(tmp,dest);
}else throw Error('Choose still or movie');
