import fs from 'node:fs';
import path from 'node:path';
import {createCanvas, Path2D, GlobalFonts} from '@napi-rs/canvas';
import {makeTextures, paperSheet, inkFinish, squeegee, hash, clamp, lerp} from './engine/silk.mjs';
import {scenes} from './art.mjs';

const film = JSON.parse(fs.readFileSync('content/film.json'));
const cues = JSON.parse(fs.readFileSync('content/cues.json'));
GlobalFonts.registerFromPath('fonts/bigshoulders.ttf', 'DisplayPlate');
GlobalFonts.registerFromPath('fonts/outfit.ttf', 'LabelPlate');
const W = 1920, H = 1080, paper = '#f3ead8';
const canvas = createCanvas(W,H), ctx = canvas.getContext('2d');
const tex = makeTextures(paper, film.seed);
const stencil = new Map();
for (const [key, scene] of Object.entries(scenes)) {
  const groups = new Map();
  stencil.set(key, scene.layers.map((layer, index) => {
    if (layer.registration != null && !groups.has(layer.registration)) {
      groups.set(layer.registration, index);
    }
    const register = groups.get(layer.registration) ?? index;
    return {...layer, shape: new Path2D(layer.path), register};
  }));
}
const eased = t => {t=clamp(t);return t*t*(3-2*t);};
const interval = (t,a,b) => clamp((t-a)/(b-a));
function box(x,y,w,h,col) {ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
function disc(x,y,r,col) {ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();}
function type(txt,x,y,size,face,col,tracking=0,max=Infinity) {
  txt=String(txt??'');
  ctx.save();ctx.font=size+'px '+face;ctx.letterSpacing=tracking+'px';ctx.fillStyle=col;
  const width=ctx.measureText(txt).width;
  ctx.translate(x,y);ctx.scale(Math.min(1,max/Math.max(1,width)),1);ctx.fillText(txt,0,0);ctx.restore();
}
function front(p,slope,seed) {
  const y=lerp(-420,H+420,p);
  ctx.beginPath();ctx.moveTo(-4600,-4000);ctx.lineTo(4600,-4000);
  for(let x=4600;x>=-4600;x-=12)ctx.lineTo(x,y+(x-W/2)*slope-11*hash(x*.07+seed));
  ctx.closePath();ctx.clip();
}
function blade(p,slope,colors,t,weight=1) {
  if(p<=0||p>=1)return;
  const y=lerp(-420,H+420,p), a=[-950,y+(-950-W/2)*slope], b=[W+950,y+(W+950-W/2)*slope];
  const beadColors=colors.map((color,i)=>({t0:i/colors.length,t1:(i+1)/colors.length,color}));
  squeegee(ctx,a,b,[-slope,1],{beads:beadColors,seed:film.seed,roll:t*5,scale:weight,handle:.2,bead:18});
}
function circlePrint(s,pal,rings) {
  const [x,y,r]=s.sun;
  if(rings>0){ctx.save();front(rings,-.12,6);
  for(const [ratio,col] of [[1.45,pal.light],[1.425,pal.sky],[1.23,pal.light],[1.20,pal.sky],[1.07,pal.light],[1.035,pal.sky]])disc(x,y,r*ratio,col);ctx.restore();}
  disc(x,y,r,pal.accent);
}
function bandPrint(pal) {
  box(-800,-700,W+1600,900,pal.band);
  for(let i=0;i<6;i++)box(-800,199+i*30,W+1600,Math.max(2,25-i*4),pal.band);
}
function readable(hex){const v=hex.match(/\w\w/g).map(n=>parseInt(n,16)/255);return .2126*v[0]+.7152*v[1]+.0722*v[2]>.55;}
function masked(p,draw,slope=-.12,seed=3) {
  if(p<=0)return;
  ctx.save();if(p<1)front(p,slope,seed);draw();ctx.restore();
}
const ticketStock = {x:1470, y:228, w:360, h:556};
const tearLine = ticketStock.y + 111;
const punchCenters = [];
for (let x=ticketStock.x+29; x<ticketStock.x+ticketStock.w-18; x+=20) {
  punchCenters.push([x, tearLine]);
}
function macroTarget(stop) {
  if (stop.macroPunch == null) return [1648,492];
  const punch = punchCenters[stop.macroPunch];
  if (!Number.isInteger(stop.macroPunch) || !punch) {
    throw new RangeError('macroPunch must index a hole on the ticket tear line.');
  }
  return punch;
}
function stub(stop,pal,age,opening) {
  const {x,y,w,h}=ticketStock;
  const dark=pal.near, light=readable(dark)?'#1b2331':paper;
  const val=readable(pal.accent)||!readable(dark)?pal.accent:light;
  const stamp=opening?4.8:.18, panel=interval(age,stamp,stamp+.47);
  if(!panel)return;
  ctx.save();ctx.beginPath();ctx.rect(x-25,y-10,w+50,(h+25)*panel);ctx.clip();
  const ticket=new Path2D();ticket.rect(x,y,w,h);
  for(let px=x;px<=x+w;px+=w) {ticket.moveTo(px+15,y+111);ticket.arc(px,y+111,15,0,Math.PI*2);}
  for(const [px,py] of punchCenters){ticket.moveTo(px+3.5,py);ticket.arc(px,py,3.5,0,Math.PI*2);}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle=dark;ctx.fill(ticket,'evenodd');ctx.restore();
  const row=(delay,fn)=>{const q=interval(age,stamp+delay,stamp+delay+.30);if(!q)return;ctx.save();ctx.beginPath();ctx.rect(x,y,w*q,h);ctx.clip();fn();ctx.restore();};
  row(.18,()=>{type(stop.topLabel||'STOP',x+32,y+73,28,'LabelPlate',light,5,142);type(stop.number,x+157,y+80,69,'DisplayPlate',light,1,160);});
  row(.38,()=>{type(stop.label,x+32,y+179,25,'LabelPlate',light,3.1,w-63);type(stop.value,x+29,y+312,119,'DisplayPlate',val,1.4,w-58);box(x+33,y+342,w-64,5,val);});
  row(.53,()=>{type(stop.foot,x+32,y+411,23,'LabelPlate',light,2.5,w-60);type(stop.detail,x+31,y+492,58,'DisplayPlate',light,1,w-60);});
  ctx.restore();
}
function poster(i,t) {
  const stop=film.stops[i],s=scenes[stop.scene],pal={...s.palette,...stop.palette};
  const end=film.stops[i+1]?.at??film.duration, age=t-stop.at, u=interval(t,stop.at,end);
  const open=i===0, move=stop.move;
  let z=1, cx=960,cy=540;
  if(open){const q=eased(interval(age,.6,4.9));z=Math.exp(lerp(Math.log(3.05),0,q));cx=lerp(s.sun[0],960,q);cy=lerp(s.sun[1],540,q);}
  if(move==='crane'){z=1.12;cx=960-78*Math.sin(u*Math.PI);cy=540-64*Math.sin(u*Math.PI);}
  if(move==='drift'){
    const travel=stop.travel??85;
    z=stop.travel?1.18:1.055;cx=960+travel*(eased(u)-.5);
  }
  const macro=move==='macro'?eased(interval(u,stop.macroStart??.23,stop.macroEnd??.79)):0;
  const [punchX,punchY]=macroTarget(stop);
  // After holding on an actual perforation, a second move may reveal the printed figure.
  if (stop.readValueAt != null && (!Number.isFinite(stop.readValueAt) || stop.readValueAt<0 || stop.readValueAt>=1)) throw new RangeError('readValueAt must be in [0,1).');
  const reading = stop.readValueAt == null ? 0 : eased(interval(u,stop.readValueAt,1));
  const focusX=lerp(punchX,1648,reading), focusY=lerp(punchY,492,reading);
  const magnification=stop.macroZoom ?? 4.9;
  if (!Number.isFinite(magnification) || magnification<=0) throw new RangeError('macroZoom must be positive.');
  ctx.save();ctx.translate(960,540);const mz=Math.exp(Math.log(magnification)*macro);
  ctx.scale(mz,mz);ctx.translate(-lerp(960,focusX,macro),-lerp(540,focusY,macro));
  ctx.save();ctx.translate(960,540);ctx.scale(z,z);ctx.translate(-cx,-cy);
  paperSheet(ctx,tex,-2000,-1600,6000,4400,.7);
  const skyP=open?interval(age,.9,1.6):1,bands=open?interval(age,1.4,2.05):1;
  masked(skyP,()=>box(-2000,-1600,6000,4400,pal.sky));
  masked(bands,()=>bandPrint(pal));
  masked(open?interval(age,-.42,.70):1,()=>circlePrint(s,pal,skyP));
  let active=null;
  const layers=stencil.get(stop.scene);
  for(let j=0;j<layers.length;j++){
    const l=layers[j],d=l.depth??.5;
    const stencilPath=l.pathAt?new Path2D(l.pathAt({t,age,u,stop})):l.shape;
    const start=1.82+1.8*d, p=open?interval(age,start,start+.64):1;
    if(p<=0)continue;
    const loose=move==='register'?1-eased(interval(u,.19,.48)):0;
    const slide=(move==='drift'||move==='crane')?Math.sin((u-.5)*Math.PI):0;
    const dx=slide*52*d+loose*Math.sin(d*8+u)*29*d;
    const dy=(move==='crane'?slide*34*d:0)+loose*Math.cos(d*7+u)*19*d;
    masked(p,()=>{
      ctx.save();ctx.translate(dx+2*hash(l.register+12)-1,dy+2*hash(l.register+29)-1);
      if(l.pose){
        const pose=l.pose({t,age,u,stop});
        const [px,py]=pose.pivot??[0,0];
        ctx.translate(pose.x??0,pose.y??0);
        ctx.translate(px,py);ctx.rotate(pose.angle??0);ctx.translate(-px,-py);
      }
      if(loose>.02&&d>.25){ctx.save();ctx.translate(1,-5*loose);ctx.fillStyle=paper;ctx.fill(stencilPath);ctx.restore();}
      ctx.save();ctx.translate(1.6,1.4);ctx.fillStyle='rgba(32,28,48,.22)';ctx.fill(stencilPath);ctx.restore();
      ctx.fillStyle=pal[l.ink]??l.ink;ctx.fill(stencilPath);ctx.restore();
    });
    if(p<1)active=[p,pal[l.ink]??l.ink];
  }
  if(open){
    if(active)blade(active[0],-.12,[active[1]],t,.8);
    else if(bands>0&&bands<1)blade(bands,-.12,[pal.band],t,.8);
    else if(skyP>0&&skyP<1)blade(skyP,-.12,[pal.sky],t,.8);
    else if(age<.7){blade(interval(age,-.42,.70),-.12,[pal.accent],t,.9);}
  }
  const hp=open?interval(age,4.55,5.06):interval(age,.10,.42);
  const headingX=stop.headerX??100, headingY=stop.headerY??191;
  ctx.save();ctx.beginPath();ctx.rect(headingX-30,headingY-171,1320*hp,224);ctx.clip();
  const titleInk=readable(pal.band)?pal.near:pal.light;
  type(stop.title,headingX,headingY,148,'DisplayPlate',titleInk,9,1268);
  type(stop.subtitle,headingX+5,headingY+41,28,'LabelPlate',titleInk,5,1150);ctx.restore();
  inkFinish(ctx,tex,-1400,-1100,4700,3400,.66,.96);ctx.restore();
  stub(stop,pal,age,open);
  if(macro>.01){
    inkFinish(ctx,tex,1450,190,415,640,.63,.92);
    if(macro>.88){
      const opacity=.11*interval(macro,.88,1);
      ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle=pal.light;
      for(let x=1468;x<1840;x+=2.1)ctx.fillRect(x,234,.14,545);
      for(let y=234;y<780;y+=2.1)ctx.fillRect(1468,y,368,.14);
      ctx.restore();
    }
  }
  ctx.restore();
  if(move==='close'){
    const reveal=interval(u,.29,.39),w=635;
    if(reveal>0){ctx.save();ctx.beginPath();ctx.rect(W-w,0,w,H*reveal);ctx.clip();box(W-w,0,w,H,pal.near);
      const lines=film.endLines??film.title.toUpperCase().split(' / ');
      lines.forEach((line,n)=>type(line,W-w+54,260+n*108,100,'DisplayPlate',pal.light,2,w-108));
      const yy=290+lines.length*108;box(W-w+58,yy,w-118,4,pal.accent);
      type(film.endLabel||'A SCREEN PRINT FILM',W-w+58,yy+60,25,'LabelPlate',pal.light,4,w-116);
      inkFinish(ctx,tex,W-w,0,w,H,.68,1);ctx.restore();}
  }
}
function caption(t){
  const cue=cues.find(c=>t>=c.start&&t<c.end);if(!cue)return;
  const lines=cue.caption||[cue.text],size=31;
  ctx.font=size+'px LabelPlate';ctx.letterSpacing='.6px';
  const w=Math.min(1640,Math.max(...lines.map(l=>ctx.measureText(l).width))+78),h=24+lines.length*40;
  const x=(W-w)/2,y=H-h-42,p=interval(t,cue.start,cue.start+.125);
  ctx.save();ctx.beginPath();ctx.rect(x,y,w*p,h);ctx.clip();
  box(x,y,w,h,'#181f2d'); for(const [n,line] of lines.entries()){const mw=ctx.measureText(line).width;type(line,(W-Math.min(w-52,mw))/2,y+41+n*40,size,'LabelPlate',paper,.6,w-52);}
  ctx.restore();
}
function frame(n){
  const t=n/24;let i=film.stops.findLastIndex(s=>s.at<=t);if(i<0)throw Error('First stop must start at 0');
  const stop=film.stops[i],p=interval(t,stop.at,stop.at+.56);
  if(i&&p<1&&stop.transition==='occlude'){
    const edge=lerp(-260,2210,p);
    poster(i-1,stop.at-1/24);ctx.save();ctx.beginPath();ctx.rect(0,0,Math.max(0,edge),H);ctx.clip();poster(i,t);ctx.restore();
    ctx.fillStyle=scenes[stop.scene].palette.near;ctx.beginPath();ctx.moveTo(edge,0);
    for(let y=0;y<=H+16;y+=8)ctx.lineTo(edge+75+45*Math.sin(y*.009)+22*Math.sin(y*.051),y);
    for(let y=H+16;y>=0;y-=8)ctx.lineTo(edge-85+37*Math.sin(y*.007)-18*Math.sin(y*.067),y);
    ctx.closePath();ctx.fill();
  }else if(i&&p<1){poster(i-1,stop.at-1/24);ctx.save();front(p,-.31,film.seed+i);poster(i,t);ctx.restore();
    const pal={...scenes[stop.scene].palette,...stop.palette};blade(p,-.31,[pal.band,pal.accent,pal.mid,pal.near],t,1.1);}
  else poster(i,t);
  caption(t);
}
const [out,start,end]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
for(let f=Number(start);f<Number(end);f++){
  frame(f);fs.writeFileSync(path.join(out,String(f).padStart(5,'0')+'.jpg'),canvas.toBuffer('image/jpeg',94));
}
