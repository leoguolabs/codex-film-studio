import fs from 'node:fs';
import path from 'node:path';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {G,field,stage,title,hud,caption,label} from './engine/board.mjs';
import {composite} from './engine/wipes.mjs';
import {paint} from './draw.mjs';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
GlobalFonts.registerFromPath('fonts/InterTight-900.ttf','Inter Tight');
GlobalFonts.registerFromPath('fonts/DMMono-Medium.ttf','DM Mono');
const spec=JSON.parse(fs.readFileSync('film.json'));
const cues=fs.existsSync('audio/timed.json')?JSON.parse(fs.readFileSync('audio/timed.json')):[];
const {W,H,PAL,inv,E}=G;
const make=()=>createCanvas(W,H);
const outs=make(), pixels=outs.getContext('2d');
const sub=make(), A=make(), B=make(), bands=make();
const board={...G,stage,title,label,field};
function scene(out,i,t){
  const c=out.getContext('2d'), s=spec.shots[i],P=PAL[s.hue], lt=Math.max(0,t-s.at);
  c.save();c.fillStyle=P.base;c.fillRect(0,0,W,H);field(c,s,lt);
  function art(g){
    g.save();
    if(s.stage){const [x,y,r]=s.stage;stage(g,x,y,r,P,lt);}
    paint(g,s,lt,{...board,P,t,spec});
    g.restore();
  }
  if(s.bands && lt<.46){
    const b=bands.getContext('2d');b.clearRect(0,0,W,H);art(b);
    for(let j=0;j<20;j++){
      const u=E.oExp(G.clamp(lt/.44*1.25-(j%5)*.04));
      const x=(j%2?1:-1)*(90+160*G.hash(j+5))*(1-u);
      c.drawImage(bands,0,j*54,W,54,x,j*54,W,54);
    }
  }else art(c);
  title(c,s,lt,P);c.restore();
}
function shot(t){return Math.max(0,spec.shots.findLastIndex(s=>s.at<=t));}
function transition(t){
  return spec.shots.findIndex((s,i)=>i>0&&s.wipe&&t>=s.at-.12&&t<s.at+.26);
}
function picture(c,t){
  const i=shot(t),wi=transition(t);
  if(wi<0){scene(A,i,t);c.drawImage(A,0,0);}
  else{
    const s=spec.shots[wi];
    scene(A,wi-1,Math.min(t,s.at-1/96));scene(B,wi,Math.max(t,s.at));
    composite(c,s.wipe,inv(s.at-.12,s.at+.26,t),A,B);
  }
}
function render(n){
  const t=n/24,i=shot(t),s=spec.shots[i],P=PAL[s.hue];
  if(transition(t)>=0 || (s.blur??[]).some(([a,b])=>t-s.at>=a&&t-s.at<b)){
    const sc=sub.getContext('2d');
    for(const [j,off] of [-.39,0,.39].entries()){
      picture(sc,Math.max(0,t+off/24));pixels.globalAlpha=1/(j+1);pixels.drawImage(sub,0,0);
    } pixels.globalAlpha=1;
  }else picture(pixels,t);
  hud(pixels,spec,s,t,P,i);caption(pixels,cues,t,P);
}
const [from='0',until=String(Math.round(spec.duration*24)),dir='frames']=process.argv.slice(2);
fs.mkdirSync(dir,{recursive:true});
for(let n=Number(from);n<Number(until);n++){
  render(n);fs.writeFileSync(path.join(dir,String(n).padStart(5,'0')+'.jpg'),outs.toBuffer('image/jpeg',95));
}
