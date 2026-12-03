import {createPop} from './engine/pop.js';
import {makeStage} from './stage.js';
import {draw} from './film.js';
const film=await (await fetch('film.json')).json();
const cues=await (await fetch('audio/cues.json')).json();
await Promise.all(['Anton','Archivo'].map(font=>document.fonts.load('60px '+font)));
const canvas=document.querySelector('canvas');
const stage=makeStage(createPop(canvas,{W:canvas.width,H:canvas.height}));
function frame(n) {
  const t=n/24;
  const fx=draw(stage,t,film)||{};
  const cue=cues.find(c=>t>=c.at && t<c.until);
  if(cue)stage.caption(cue.caption||cue.text,t-cue.at);
  stage.pop.present({cell:5.6,...fx});
}
window.drawFrame=frame;
const query=new URLSearchParams(location.search);
if(query.has('job')) {
  const queue=await (await fetch('queue')).json();
  for(const n of queue){
    frame(n);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.985));
    const r=await fetch('frames/'+n,{method:'POST',body:blob});
    if(!r.ok)throw new Error('Failed to save frame '+n);
  }
  await fetch('done',{method:'POST'});
} else frame(Number(query.get('frame')||0));
