import {existsSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {cv} from '../lib/stage.mjs';
import {draw,prepare,frames,fps} from '../scene.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const [mode,arg,end,folder]=process.argv.slice(2);
function run(command,args){const result=spawnSync(command,args,{stdio:'inherit'});if(result.status!==0)throw Error(command+' '+(result.signal||result.status));}
if (mode==='still'||mode==='chunk'){
  await prepare();
  if(mode==='still'){draw(Number(arg||0));mkdirSync('media',{recursive:true});writeFileSync(end||'media/proof.png',cv.toBuffer('image/png'));}
  else for(let i=Number(arg);i<Number(end);i++){
    draw(i);writeFileSync(join(folder,String(i).padStart(5,'0')+'.jpg'),cv.toBuffer('image/jpeg',96));
  }
}else{
  if(frames<2||!existsSync('audio/mix.wav'))throw Error('Author scene.mjs and audio/mix.wav first');
  const tmp=mkdtempSync(join(tmpdir(),'desktop-pixel-frames-'));mkdirSync('media',{recursive:true});
  try{
    for(let i=0;i<frames;i+=100){run(process.execPath,[fileURLToPath(import.meta.url),'chunk',String(i),String(Math.min(i+100,frames)),tmp]);}
    run('python3',['scripts/ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',join(tmp,'%05d.jpg'),'-i','audio/mix.wav','-c:v','libx264','-threads','4','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',String(frames/fps),'-movflags','+faststart',resolve(mode||'media/film.mp4')]);
  }finally{rmSync(tmp,{recursive:true,force:true});}
}
