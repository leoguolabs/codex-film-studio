// Author in the 1848 by 912 plate. Only the compositor sees the surrounding paper.
import * as wood from './index.js';
import {clamp,seg,ss} from './math.js';
import {curl,peelState} from './curl.js';
export {wood,clamp,seg,ss};
const W=1920,H=1080,PW=1848,PH=912;
const [mask,m]=wood.canvas(),[colour,c]=wood.canvas();
const [front,frontG]=wood.canvas(),[back,backG]=wood.canvas();
const printer=wood.makePrinter();
const cache=new Map();
export function keep(key,make){
  if(!cache.has(key))cache.set(key,make());
  return cache.get(key);
}
export function cuts(g,key,path,opts={},time=1e9){
  const strokes=keep(key,()=>wood.cutAlong(path,opts));
  wood.drawStrokes(g,strokes,{t:time,color:opts.color||'#fff'});
}
export function relief(g,key,points,opts={},time=1e9){
  keep(key,()=>wood.shape([points],{halo:5,light:wood.light(-.65,-.65,.22),sp:8,seg:[80,290],...opts})).draw(g,time);
}
export function group(g,x,y,angle,scale,draw){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);draw(g);g.restore();
}
// Import original hand-cut art as a carve mask, keeping open paper and opaque black silhouettes distinct.
export async function loadCarving(url,{threshold=.5,softness=.07}={}){
  const image=new Image();
  image.src=url;
  await image.decode();
  const [mask,ctx]=wood.canvas(image.naturalWidth,image.naturalHeight);
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,mask.width,mask.height);
  const data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const luma=(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/255;
    const cut=softness>0?clamp((luma-threshold)/softness+.5):Number(luma>=threshold);
    data[i]=data[i+1]=data[i+2]=Math.round(cut*255);
  }
  ctx.putImageData(pixels,0,0);
  return mask;
}

// The ink and spot share one source-space pivot, including during a prop handoff.
export function registeredGroup(mask,colour,{x=0,y=0,angle=0,scale=1,pin=[0,0]},draw){
  for(const ctx of [mask,colour]){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.translate(-pin[0],-pin[1]);
  }
  try{draw(mask,colour)}finally{mask.restore();colour.restore()}
}
export function letter(g,text,x,y,size,opts={}){
  g.save();g.translate(x,y);g.scale(opts.mirror?-1:1,1);g.font=size+'px '+(opts.sc===false?'Fell':'FellSC');
  g.textAlign=opts.align||'center';g.textBaseline='middle';g.fillStyle=opts.color||'#fff';g.fillText(text,0,0);g.restore();
}
export function printFrame(g,plan,draw,cue,t){
  const {mode='print', zoom=1,x=PW/2,y=PH/2,seed=13,inkSeed=seed,mirror=false,jolt=0,plate='#c8502a',peel,wetX=-1,registration=[3,2]}=plan;
  const full=mode==='block';
  m.fillStyle='#fff';m.fillRect(0,0,W,H);c.clearRect(0,0,W,H);
  for(const ctx of [m,c]){
    ctx.save();if(!full){ctx.beginPath();ctx.rect(36,36,PW,PH);ctx.clip();}
    ctx.translate(W/2+(jolt===1?5:jolt===2?-2:0),full?H/2:492);
    ctx.scale(mirror?-zoom:zoom,zoom);ctx.translate(-x,-y);
  }
  m.fillStyle='#000';m.fillRect(-10000,-10000,20000,20000);
  draw(m,c);
  m.restore();c.restore();
  if(!full&&cue){
    const a=Math.min(seg(t,cue.start,cue.start+.10),1-seg(t,cue.end-.15,cue.end));
    const lines=cue.caption||[cue.text];
    for(let i=0;i<lines.length;i++)letter(m,lines[i],960,1016+(i-(lines.length-1)/2)*47,44,{sc:false,color:'rgba(0,0,0,'+a+')'});
  }
  const image=printer.render(mask,colour,{mode,seed,inkSeed,plate,wetX,reg:registration});
  g.drawImage(image,0,0);
  if(peel!==undefined&&peel<1){
    // Incoming impression stays flat. The sheet above it carries mirrored ink on the reverse.
    frontG.fillStyle='#e8dfc9';frontG.fillRect(0,0,W,H);
    frontG.save();frontG.globalAlpha=.14+.33*(1-clamp(peel));frontG.translate(W,0);frontG.scale(-1,1);
    frontG.drawImage(image,0,0);frontG.restore();
    backG.drawImage(image,0,0);
    const {xf,r}=peelState(peel,116);curl(g,front,back,xf,r);
  }
}
