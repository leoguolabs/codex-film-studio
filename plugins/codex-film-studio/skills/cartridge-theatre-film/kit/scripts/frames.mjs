import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FB,expose} from '../engine/stage.mjs';
import {draw} from '../film.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const json=name=>JSON.parse(fs.readFileSync(path.join(root,'content',name)));
const script=json('narration.json');
const cues=fs.existsSync(path.join(root,'content/cues.json'))?json('cues.json'):[];
const count=Math.round(24*script.duration), sample=process.argv[3]===undefined?null:Number(process.argv[3]);
if(sample!==null && (!Number.isInteger(sample)||sample<0||sample>=count))throw Error('Invalid frame');
const fd=fs.openSync(process.argv[2],'w');
try {
  for(let n=sample??0;n<(sample===null?count:sample+1);n++){
    const fb=new FB(),t=n/24;
    const cue=cues.find(q=>q.start<=t && t<q.end);
    const optics=draw(fb,t,cue,n);
    fs.writeSync(fd,expose(fb,optics));
  }
} finally {fs.closeSync(fd);}

