import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { PAL, LW, roundRect, setLW } from './iso.js';
import {fileURLToPath} from 'node:url';

GlobalFonts.registerFromPath(fileURLToPath(new URL('../fonts/Inter.ttf',import.meta.url)), 'Manual Inter');
export const W=1280, H=720;
export const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x);}
export const progress=(t,a,b)=>ease((t-a)/(b-a));
export const mix=(a,b,u)=>a+(b-a)*u;

function shade(a,b,u){
  const ch=k=>Math.round(mix(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),u)).toString(16).padStart(2,'0');
  return '#'+ch(1)+ch(3)+ch(5);
}
export function installed(u){return Object.fromEntries(['top','z','x'].map(k=>[k,shade(PAL.neu[k],PAL.part[k],clamp(u))]));}
export function label(g,txt,x,y,size=28,weight=600){
  // Skia's CSS font parser treats intermediate numeric weights (e.g. 650)
  // as the font size. Map numeric weights to the supported hundred steps.
  const cssWeight=typeof weight==='number'?Math.max(100,Math.min(900,Math.round(weight/100)*100)):weight;
  g.font=cssWeight+' '+size+'px "Manual Inter"';g.fillStyle=PAL.ink;g.textBaseline='alphabetic';g.fillText(String(txt),x,y);
}
export function step(g,n,x=54,y=118){label(g,n,x,y,106,700);}
export function parts(g,x,y,items,w=154,h=80){
  roundRect(g,x,y,items.length*w,h,12,'#ffffff',LW);
  items.forEach(([count,draw],i)=>{label(g,count+'×',x+i*w+13,y+h*.62,25);draw(g,x+i*w+w*.68,y+h*.57);});
}
export function lens(g,spot,cx,cy,r,inside){
  const a=Math.atan2(spot[1]-cy,spot[0]-cx);
  g.save();g.lineWidth=LW;g.strokeStyle=PAL.ink;g.beginPath();g.moveTo(...spot);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.stroke();
  g.beginPath();g.arc(...spot,14,0,2*Math.PI);g.stroke();
  g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.fillStyle='#fbf9f4';g.fill();g.save();g.clip();inside(g);g.restore();
  g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.stroke();g.restore();
}
function paperTile(){
  const c=createCanvas(640,480),g=c.getContext('2d');g.fillStyle=PAL.paper;g.fillRect(0,0,640,480);
  let seed=1653;const r=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<650;i++){const x=r()*640,y=r()*480;
    g.strokeStyle=i%3?'rgba(109,99,76,0.038)':'rgba(255,255,255,0.27)';g.lineWidth=.5+r()*.45;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+4+r()*9,y+r()*4-2);g.stroke();}
  return c;
}
export function camera(keys,t){
  if(t<=keys[0][0])return keys[0].slice(1,4);
  const k=keys.findIndex(p=>p[0]>t);if(k<0)return keys.at(-1).slice(1,4);
  const a=keys[k-1],b=keys[k];if(b[4]==='cut')return a.slice(1,4);
  const u=ease((t-a[0])/(b[0]-a[0]));
  // Interpolate scale around the destination's projection to keep the aim point stable.
  const z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),u));
  const v=Math.abs(a[3]-b[3])<.0001?u:(1/z-1/a[3])/(1/b[3]-1/a[3]);
  return [mix(a[1],b[1],v),mix(a[2],b[2],v),z];
}
export function pageRenderer(subject,cues,scale=1.5){
  const surface=createCanvas(Math.round(W*scale),Math.round(H*scale)), g=surface.getContext('2d');
  const tile=paperTile(),paper=g.createPattern(tile,'repeat'), finished=new Map();
  function picture(t,alpha){
    const [cx,cy,z]=camera(subject.keys,t);g.save();g.globalAlpha=alpha;
    g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
    for(const cell of subject.cells){
      const {x,y}=cell;
      if(x>cx+W/2/z||x+W<cx-W/2/z||y>cy+H/2/z||y+H<cy-H/2/z)continue;
      g.save();g.translate(x,y);
      if(cell.unfold){
        // Rotate the page about its printed edge. The neighbouring page stays
        // registered while the incoming sheet goes from edge-on to flat.
        const {edge,start,end}=cell.unfold,u=progress(t,start,end);
        const angle=(1-u)*Math.PI/2,extent=Math.max(.0001,Math.cos(angle)),skew=.19*Math.sin(angle);
        const px=edge==='right'?W:0,py=edge==='bottom'?H:0;
        g.translate(px,py);
        if(edge==='left'||edge==='right')g.transform(extent,skew*(edge==='right'?-1:1),0,1,0,0);
        else g.transform(1,0,skew*(edge==='bottom'?-1:1),extent,0,0);
        g.translate(-px,-py);
      }
      g.beginPath();g.rect(0,0,W,H);g.clip();
      const local=Math.max(0,Math.min(t-cell.start,cell.length));
      if(z<.68 && local===cell.length){
        if(!finished.has(cell)){
          const c=createCanvas(W,H),p=c.getContext('2d');setLW(2.15);cell.draw(p,local);finished.set(cell,c);
        }
        g.drawImage(finished.get(cell),0,0);
      }else{setLW(Math.min(3,Math.max(1.02,1.75*z**-.45)));cell.draw(g,local);}
      g.restore();
    }
    if(subject.footer){const {x,y,title,sub}=subject.footer;g.strokeStyle=PAL.ink;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+1120,y);g.stroke();label(g,title,x,y+125,94,700);label(g,sub,x+4,y+199,42,500);}
    g.restore();
  }
  return t=>{
    const cam=camera(subject.keys,t),prev=camera(subject.keys,t-1/60);
    g.resetTransform();g.scale(scale,scale);g.globalAlpha=1;g.fillStyle=PAL.paper;g.fillRect(0,0,W,H);
    g.save();const dx=Math.round(-cam[0]*cam[2])%640,dy=Math.round(-cam[1]*cam[2])%480;
    g.translate(dx,dy);g.fillStyle=paper;g.fillRect(-dx,-dy,W,H);g.restore();
    const speed=Math.hypot((cam[0]-prev[0])*cam[2],(cam[1]-prev[1])*cam[2],620*Math.log(cam[2]/prev[2]));
    picture(t,1);
    if(speed>12&&speed<210){picture(Math.max(0,t-.012),.15);picture(Math.max(0,t-.024),.08);}
    const cue=cues.find(c=>c.start<=t&&c.end>t);
    if(cue){const x=62,y=665;const lines=cue.caption||[cue.text];g.save();
      g.font='500 24px "Manual Inter"';const w=Math.max(...lines.map(s=>g.measureText(s).width))+36;
      g.fillStyle='rgba(244,241,234,0.94)';g.fillRect(x-5,y-28*lines.length,w,33*lines.length+9);
      g.fillStyle=PAL.neu.z;g.fillRect(x,y-25-(lines.length-1)*29,5,29*lines.length+2);
      lines.forEach((s,i)=>label(g,s,x+16,y-(lines.length-i-1)*29,24,500));g.restore();}
    return surface;
  };
}
