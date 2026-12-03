import {createCanvas} from '@napi-rs/canvas';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {expose} from '../lib/ink.mjs';
import {projector} from '../lib/gate.mjs';
import {draw} from '../scene.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const config=JSON.parse(readFileSync('content/drawing.json')), frames=Math.round(config.duration*24);
const cues=existsSync('content/cues.json')?JSON.parse(readFileSync('content/cues.json')):[];
const stage=createCanvas(960,720),g=stage.getContext('2d'), gate=projector();
function frame(i){expose(i);g.resetTransform();g.clearRect(0,0,960,720);g.save();draw(g,i,config,cues);g.restore();return gate(stage,i)}
mkdirSync('media',{recursive:true});
if(process.argv[2]==='still'){const i=Number(process.argv[3]||0);writeFileSync(process.argv[4]||'media/still.png',frame(i).toBuffer('image/png'))}
else {
 if(!existsSync('audio/mix.wav'))throw Error('Build the scored mix first.');
 const out=process.argv[2]||'media/film.mp4';
 const proc=spawn('python3',['scripts/ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','1280x720','-framerate','24','-i','pipe:0','-i','audio/mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const done=once(proc,'close');
 for(let i=0;i<frames;i++){if(!proc.stdin.write(frame(i).data()))await once(proc.stdin,'drain')}
 proc.stdin.end();const [code]=await done;if(code)throw Error('FFmpeg failed: '+code)
}

