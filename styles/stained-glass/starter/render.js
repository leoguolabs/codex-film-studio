import {makeComp} from './engine/comp.js';
import {renderScene} from './engine/scene.js';
import {drawBanderole} from './engine/subs.js';
import {state} from './film.js';
const film=await (await fetch('film.json')).json();
const captions=await (await fetch('captions.json')).json();
await Promise.all([document.fonts.load('44px "IM Fell English"'),document.fonts.load('600 60px Cinzel')]);
const mk=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const layers={G:mk(1920,1080),S:mk(1920,1080),R:mk(1920,1080),O:mk(1920,1080),P:mk(1024,768)};
const contexts=Object.fromEntries(Object.entries(layers).map(([k,c])=>[k,c.getContext('2d')]));
const output=document.querySelector('canvas');
const comp=makeComp(output);
function frame(n) {
  const t=n/24, s=state(t,film);
  s.overlay=O=>drawBanderole(O,captions,t);
  renderScene(contexts,layers,comp,s);
}
window.frame=frame;
const url=new URL(location);
if (url.searchParams.has('job')) {
  const indexes=await (await fetch('queue')).json();
  for (const i of indexes) {
    frame(i);
    const blob=await new Promise(r=>output.toBlob(r,'image/jpeg',.97));
    const res=await fetch('frames/'+i,{method:'POST',body:blob});
    if (!res.ok) throw new Error('Failed to retain frame '+i);
  }
  await fetch('done',{method:'POST'});
} else frame(Math.floor(Number(url.searchParams.get('t')||0)*24));
