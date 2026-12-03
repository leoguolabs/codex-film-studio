import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const read=f=>fs.readFileSync(f,'utf8');
const cues=JSON.parse(read('content/cues.json'));
const ctx=vm.createContext({CUES:cues,METRICS:JSON.parse(read('engine/widths.json')),GLYPHS:JSON.parse(read('engine/glyphs.json')),console});
for(const file of ['engine/ink.js','engine/stage.js','subject.js'])vm.runInContext(read(file),ctx,{filename:file});
const svg=vm.runInContext('svgAt',ctx);
const argv=process.argv.slice(2);
const arg=(n,f)=>argv.includes(n)?argv[argv.indexOf(n)+1]:f;
const width=Number(arg('--width',1920));
fs.mkdirSync('media',{recursive:true});
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const fontconf=path.resolve('media/fontconfig.xml');
fs.writeFileSync(fontconf,'<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd"><fontconfig><dir>'+escape(path.resolve('fonts'))+'</dir><cachedir prefix="xdg">fontconfig</cachedir></fontconfig>');
process.env.FONTCONFIG_FILE=fontconf;
const {default:sharp}=await import('sharp');
sharp.concurrency(2);
const raster=i=>sharp(Buffer.from(svg(i)),{density:72*width/1920}).ensureAlpha();
if(argv.includes('--still')){
  for(const value of arg('--still','').split(',')){const frame=Math.min(cues.frames-1,Math.max(0,Math.round(Number(value)*24)));
    const file='media/still-'+frame+'.png';await raster(frame).png().toFile(file);console.log(file);}
}else{
  const output=path.resolve(arg('--out','media/film.mp4')); const tmp=output+'.partial.mp4';
  const child=spawn('python3',['scripts/ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',width+'x'+Math.round(width*9/16),'-framerate','24','-i','pipe:0','-i','audio/mix.wav','-vf','noise=alls=2:allf=u','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','224k','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
  const completed=once(child,'exit');child.stdin.on('error',()=>{});
  try{
    for(let i=0;i<cues.frames;i++){
      const pixels=await raster(i).raw().toBuffer();
      if(!child.stdin.write(pixels))await once(child.stdin,'drain');
      if(i%240===0)console.log(i+'/'+cues.frames);
    }
    child.stdin.end();const [code]=await completed;if(code!==0)throw Error('Encoder exit '+code);fs.renameSync(tmp,output);console.log(output);
  }catch(error){child.stdin.destroy();child.kill();throw error;}
}

