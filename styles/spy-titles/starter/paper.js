// All drawing coordinates are on a 960 x 540 rostrum. Each piece keeps its own cut.
const {createCanvas, Path2D, GlobalFonts} = require('@napi-rs/canvas');
const opentype = require('opentype.js');
const path = require('node:path');
const file = name => path.join(__dirname,'fonts',name+'.ttf');
const gothic=opentype.loadSync(file('LeagueGothic'));
const spartan=opentype.loadSync(file('StudioCutDisplay-Black'));
GlobalFonts.registerFromPath(file('LeagueSpartan'),'Spartan');
const C={ink:'#191612',paper:'#e7dbc0',red:'#cb3821',gold:'#db9e27',umber:'#a97522',brick:'#a43224',slate:'#37312b',buff:'#d9cdb1'};
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function shape(points,seed=1,rough=.62){
 const p=new Path2D();
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i],[x2,y2]=points[(i+1)%points.length],dx=x2-x,dy=y2-y;
  const len=Math.hypot(dx,dy)||1,n=Math.max(1,Math.round(len/5));
  if(i===0)p.moveTo(x,y);else p.lineTo(x,y);
  for(let j=1;j<n;j++){
   const u=j/n,k=(hash(seed+97*i+j*.72)-.5)*rough*2;
   p.lineTo(x+dx*u-dy/len*k,y+dy*u+dx/len*k);
  }
 }
 p.closePath();return p;
}
function paper(g,p,col,border=null){
 g.save();g.translate(1.35,2.3);g.fillStyle='rgba(22,15,9,.24)';g.fill(p,'evenodd');g.restore();
 if(border){g.strokeStyle=border;g.lineWidth=1.5;g.lineJoin='round';g.stroke(p)}
 g.fillStyle=col;g.fill(p,'evenodd');
}
function poly(g,points,col,seed=1,border=null){paper(g,shape(points,seed),col,border)}
function rect(g,x,y,w,h,col,seed=1,border=null){poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,seed,border)}
function oval(g,x,y,rx,ry,col,seed=1,border=null){
 const n=Math.max(18,Math.min(128,Math.ceil(Math.max(rx,ry)*.68)));
 const pts=Array.from({length:n},(_,i)=>[x+rx*Math.cos(tau*i/n),y+ry*Math.sin(tau*i/n)]);
 poly(g,pts,col,seed,border);
}
const glyphs=new Map();
function glyph(ch,heavy=false){
 const key=ch+heavy;if(glyphs.has(key))return glyphs.get(key);
 const font=heavy?spartan:gothic,letter=font.charToGlyph(ch),commands=letter.getPath(0,0,150).commands;
 const contours=[];let ring=[],last=[0,0];
 for(const c of commands){
  if(c.type==='M'){ring=[[c.x,c.y]];last=ring[0];}
  if(c.type==='L'){ring.push([c.x,c.y]);last=[c.x,c.y];}
  if(c.type==='Q'||c.type==='C'){
   const [x,y]=last,n=8;
   for(let j=1;j<=n;j++){const u=j/n,v=1-u;
    const a=c.type==='Q'?[v*v*x+2*v*u*c.x1+u*u*c.x,v*v*y+2*v*u*c.y1+u*u*c.y]:
       [v**3*x+3*v*v*u*c.x1+3*v*u*u*c.x2+u**3*c.x,v**3*y+3*v*v*u*c.y1+3*v*u*u*c.y2+u**3*c.y];
    ring.push(a);
   }
   last=[c.x,c.y];
  }
  if(c.type==='Z'&&ring.length){contours.push(ring);ring=[];}
 }
 const p=new Path2D();
 const rings=contours.map((points,i)=>{
  const cut=shape(points,ch.charCodeAt(0)+i*31,heavy?1.3:.9);
  p.addPath(cut);
  const area=points.reduce((sum,[x,y],j)=>{
   const [nx,ny]=points[(j+1)%points.length];return sum+x*ny-nx*y;
  },0);
  return {cut,area};
 });
 const outside=rings.reduce((a,b)=>Math.abs(a.area)>=Math.abs(b.area)?a:b,{area:0});
 const counters=rings.filter(r=>r.area*outside.area<0).map(r=>r.cut);
 const item={p,counters,advance:letter.advanceWidth/font.unitsPerEm*150};glyphs.set(key,item);return item;
}
// Both drawing and mounting props use the same cuts, baseline jitter and letter rotation.
function wordLayout(str,x,y,width,height,opts){
 const chars=[...str],heavy=opts.heavy||false,spacing=opts.tracking??(heavy?0:4);
 const letters=chars.map(c=>glyph(c,heavy)),span=letters.reduce((a,l)=>a+l.advance+spacing,0)-spacing;
 if(span<=0)return [];
 const bbox=(heavy?spartan:gothic).charToGlyph('H').getPath(0,0,150).getBoundingBox();
 const sx=width/span,sy=height/-bbox.y1;let dx=0;
 return letters.map((letter,i)=>{
  const pose=opts.piecePose?.(i,chars[i])||{};
  const dy=(hash(i+23)-.5)*(heavy?3:1.5),angle=(hash(i+8)-.5)*(heavy?.074:.024)+(pose.angle??0);
  const ox=x+dx*sx+(pose.x??0),oy=y+dy*sy+(pose.y??0);
  const c=Math.cos(angle),s=Math.sin(angle);
  dx+=letter.advance+spacing;
  return {letter,char:chars[i],a:sx*c,b:sy*s,c:-sx*s,d:sy*c,e:ox,f:oy};
 });
}
// Return the actual cut opening in rostrum coordinates, before optional heavy edge ink.
function letterCounter(str,x,y,width,height,index,hole=0,opts={}){
 const placement=wordLayout(str,x,y,width,height,opts)[index];
 const local=placement?.letter.counters[hole];
 if(!local)return null;
 const {a,b,c,d,e,f}=placement,cut=new Path2D();
 cut.addPath(local,{a,b,c,d,e,f});return cut;
}
function word(g,str,x,y,width,height,col,opts={}){
 for(const part of wordLayout(str,x,y,width,height,opts)){
  if(part.char===' ')continue;
  g.save();g.transform(part.a,part.b,part.c,part.d,part.e,part.f);
  paper(g,part.letter.p,col,opts.outline);
  if(opts.heavy){g.lineWidth=8;g.strokeStyle=col;g.stroke(part.letter.p);}
  g.restore();
 }
}
let texture;
function stock(g){
 if(!texture){
  const c=createCanvas(512,512),k=c.getContext('2d'),im=k.createImageData(512,512);let s=718343;
  function rand(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
  const field=Array.from({length:65*65},rand);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const i=(y*512+x)*4,fx=x%8/8,fy=y%8/8,j=(y>>3)*65+(x>>3);
   const cloud=(field[j]*(1-fx)+field[j+1]*fx)*(1-fy)+(field[j+65]*(1-fx)+field[j+66]*fx)*fy;
   const tone=rand()+cloud-.99;im.data[i]=im.data[i+1]=im.data[i+2]=tone>0?254:7;im.data[i+3]=Math.min(19,Math.abs(tone)*17);
  }
  k.putImageData(im,0,0);for(let i=0;i<550;i++){const x=rand()*512,y=rand()*512;k.fillStyle='rgba(244,233,198,.15)';k.fillRect(x,y,.4+rand()*1.2,.3+rand()*.7)}
  texture=c;
 }
 g.save();g.fillStyle=g.createPattern(texture,'repeat');g.fillRect(0,0,960,540);g.restore();
}
function caption(g,cues,f,dark,mark){
 const t=f/24,c=cues.find(a=>a.start<=t&&t<a.end);if(!c)return;
 const age=clamp((t-c.start)/.18),line=c.text;
 g.save();g.font='bold 18px Spartan';const w=g.measureText(line).width+44;
 g.translate(49-(1-ease(age))*w,485);g.rotate(-.014);
 const bg=dark?C.paper:C.ink,fg=dark?C.ink:C.paper;
 poly(g,[[0,0],[w+2,-1],[w-3,32],[-3,33]],bg,49);
 if(mark)mark(g,14,16);else poly(g,[[10,24],[15,7],[19,9],[15,25]],C.red);
 g.fillStyle=fg;g.fillText(line,29,22);g.restore();
}
module.exports={C,tau,clamp,ease,hash,shape,paper,poly,rect,oval,word,letterCounter,stock,caption};
