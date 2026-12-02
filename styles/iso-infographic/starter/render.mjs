import fs from 'node:fs';
import {parseArgs} from 'node:util';
import {createCanvas} from '@napi-rs/canvas';
import {W,H,FPS,caption} from './stage.mjs';
import {draw} from './scene.mjs';
const {values:v}=parseArgs({options:{dir:{type:'string',default:'frames'},first:{type:'string',default:'0'},end:{type:'string'},step:{type:'string',default:'1'},width:{type:'string',default:'1920'}}});
const doc=JSON.parse(fs.readFileSync('content/narration.json','utf8'));
const cues=fs.existsSync('content/cues.json')?JSON.parse(fs.readFileSync('content/cues.json','utf8')):[];
const first=Number(v.first), end=Number(v.end??Math.round(doc.duration*FPS)),step=Number(v.step),width=Number(v.width),height=width*9/16;
if(![first,end,step,width,height].every(Number.isInteger)||first<0||end<=first||step<1||height<1)throw new Error('Invalid frame range or 16:9 output width');
const canvas=createCanvas(width,height),g=canvas.getContext('2d');
fs.mkdirSync(v.dir,{recursive:true});
for(let frame=first;frame<end;frame+=step){
  g.save();g.scale(width/W,height/H);draw(g,frame,frame/FPS);caption(g,cues,frame/FPS,doc.chip||'#b64434');g.restore();
  fs.writeFileSync(v.dir+'/'+String(frame).padStart(5,'0')+'.png',canvas.encodeSync('png'));
}
