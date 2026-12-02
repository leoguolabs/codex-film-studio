import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pageRenderer} from '../engine/sheet.js';
import * as subject from '../subject.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const cues=JSON.parse(fs.readFileSync(path.join(root,'content/cues.json')));
const {duration}=JSON.parse(fs.readFileSync(path.join(root,'content/drawing.json')));
if(!subject.cells.length||!subject.keys.length||duration<=0)throw Error('Author the cells, camera and timeline first.');
const selected=process.argv[2], dest=path.resolve(process.argv[3]||path.join(root,'frames'));
fs.mkdirSync(dest,{recursive:true});
const count=Math.round(duration*30),draw=pageRenderer(subject,cues);
const frames=selected&&selected!=='all'?selected.split(',').map(Number):Array.from({length:count},(_,i)=>i);
for(const i of frames){
  if(!Number.isInteger(i)||i<0||i>=count)throw Error('Invalid frame '+i);
  const bytes=draw(i/30).toBuffer('image/jpeg',95);
  fs.writeFileSync(path.join(dest,String(i).padStart(5,'0')+'.jpg'),bytes);
  if(i%150===0)console.log('Frame',i,'/',count);
}
