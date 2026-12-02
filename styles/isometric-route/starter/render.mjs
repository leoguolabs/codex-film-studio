import fs from 'node:fs';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {W,H,FPS,caption} from './stage.mjs';
import {draw} from './scene.mjs';
for(const w of [400,500,600])GlobalFonts.registerFromPath('fonts/Jost-'+w+'.ttf','Jost');
const film=JSON.parse(fs.readFileSync('content/narration.json'));
const cues=JSON.parse(fs.readFileSync('content/cues.json'));
const controls=process.argv.slice(2);
const frames=controls.length?controls.map(Number):Array.from({length:Math.round(film.duration*FPS)},(_,i)=>i);
const canvas=createCanvas(W,H),g=canvas.getContext('2d');
fs.mkdirSync('frames',{recursive:true});
for(const n of frames){
  const t=n/FPS;g.save();draw(g,t);caption(g,cues.find(c=>c.start<=t&&t<c.end),t);g.restore();
  fs.writeFileSync('frames/'+String(n).padStart(5,'0')+'.jpg',canvas.toBuffer('image/jpeg',94));
  if(!controls.length && n%240===0)console.log('Frame',n);
}
