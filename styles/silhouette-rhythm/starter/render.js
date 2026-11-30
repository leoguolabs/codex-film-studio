import {stage,W,H} from './engine/stage.js';
import {drawFrame} from './film.js';
const film=await (await fetch('film.json')).json();
await Promise.all([document.fonts.load('126px Anton'),document.fonts.load('38px BarlowC')]);
const plate=stage(), output=document.querySelector('canvas'), ctx=output.getContext('2d');
function frame(i){
  const overlay=drawFrame(plate,i/30,film);
  ctx.resetTransform();ctx.clearRect(0,0,W,H);ctx.drawImage(overlay.image,0,0);
  overlay.type?.(ctx);
}
window.frame=frame;
if(new URL(location).searchParams.has('job')){
  for(const i of await (await fetch('queue')).json()){
    frame(i);
    const blob=await new Promise(resolve=>output.toBlob(resolve,'image/jpeg',.97));
    if(!(await fetch('frames/'+i,{method:'POST',body:blob})).ok)throw new Error('Writing frame '+i);
  }
  await fetch('done',{method:'POST'});
}else frame(Math.floor(30*Number(new URL(location).searchParams.get('t')||0)));
