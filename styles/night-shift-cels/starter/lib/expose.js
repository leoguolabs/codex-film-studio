import {canvas,W,H} from './cel.js';
import {makePost} from './post.js';
import {draw} from '../scene.js';
const [sc,g]=canvas(W,H),[ec,e]=canvas(W,H),[oc,overlay]=canvas(W,H);
const post=makePost(document.querySelector('#stage'));
const film=await (await fetch('./content/film.json')).json();
const response=await fetch('./content/cues.json');
const cues=response.ok ? await response.json() : [];
await Promise.all([document.fonts.load('600 42px Dub'),document.fonts.load('italic 900 160px ChromeTitle')]);
window.expose=frame=>{
 const t=frame/24;
 for(const ctx of [g,e]){
  ctx.resetTransform();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.save();
 }
 const opts=draw({g,e,t,frame,held:Math.floor(frame/2)*2/24,faceTime:Math.floor(frame/3)*3/24,film,cues})||{};
 g.restore();e.restore();overlay.clearRect(0,0,W,H);
 const cue=cues.find(c=>c.start<=t&&t<c.end);
 if(cue){
  overlay.save();overlay.textAlign='center';overlay.textBaseline='alphabetic';overlay.font='600 47px Dub';
  overlay.lineWidth=9;overlay.lineJoin='round';overlay.strokeStyle='#211629';
  overlay.fillStyle=cue.radio?'#b5f5ff':'#ffeab0';
  cue.caption.forEach((line,i)=>{const y=H-58-55*(cue.caption.length-i-1);overlay.strokeText(line,W/2,y);overlay.fillText(line,W/2,y)});
  overlay.restore();
 }
 post.render(sc,ec,frame,oc,opts);
 return document.querySelector('#stage');
};
window.celReady=true;
