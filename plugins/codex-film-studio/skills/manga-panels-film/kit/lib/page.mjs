import {GlobalFonts} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import * as P from './ink.mjs';
export * from './ink.mjs';
const {X,W,H,INK,PAPER,ACC}=P;
for (const [file, family] of [['Bangers.ttf','Crash'],['BarlowCondensed-ExtraBoldItalic.ttf','Slug'],['Years.ttf','Story']]) {
  GlobalFonts.registerFromPath(fileURLToPath(new URL('../fonts/'+file,import.meta.url)),family);
}
export function rect(x,y,w,h,s=0) {return [[x+s,y],[x+w,y],[x+w-s,y+h],[x,y+h]];}
export function clear() {P.TX.length=0;X.resetTransform();X.globalAlpha=1;X.fillStyle=PAPER;X.fillRect(0,0,W,H);}
export function caption(lines,x,y,o={}) {
  const size=o.size??50, pad=size*.29, step=size*1.07;
  X.save();X.font=size+'px Story';X.textBaseline='top';
  const width=Math.max(...lines.map(s=>X.measureText(s).width))+pad*2, h=step*lines.length+pad*1.5;
  X.translate(x,y);X.fillStyle=INK;X.fillRect(8,9,width,h);
  X.fillStyle=PAPER;X.fillRect(0,0,width,h);X.strokeStyle=INK;X.lineWidth=5;X.strokeRect(0,0,width,h);
  X.fillStyle=INK;lines.forEach((s,i)=>X.fillText(s,pad,pad+i*step));X.restore();
}
export function label(str,x,y,size=44,col=INK,align='left',family='Slug'){
  X.save();X.fillStyle=col;X.font=size+'px '+family;X.textAlign=align;X.textBaseline='alphabetic';X.fillText(str,x,y);X.restore();
}
export function noiseWord(t,str,x,y,size,tin=0,o={}){
  return P.sfx(t,str,x,y,size,tin,{font:'$px Crash',sp:.58,ow:.24,rw:.17,wob:.12,rot:-.11,stag:.045,...o});
}
export function artPanel(t,pts,at,key,o={}){
  P.panel(t,pts,at,o.dir??'L',(x,y,w,h,age)=>{
    if(key)P.cover(key,x,y,w,h,{fu:o.fu,fv:o.fv,z:(o.z??1)+(o.push??0)*Math.max(0,age),dx:o.dx,dy:o.dy});
    if(o.paint)o.paint(x,y,w,h,age);
  },o);
}
export function speak(lines,cx,cy,rx,ry,tip) {
  X.save();X.fillStyle=PAPER;X.strokeStyle=INK;X.lineWidth=6;
  X.beginPath();X.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);X.fill();X.stroke();
  const direction=tip[0]>=cx?1:-1;
  X.beginPath();X.moveTo(cx+direction*rx*.52,cy+ry*.78);X.lineTo(...tip);X.lineTo(cx+direction*rx*.78,cy+ry*.48);X.fill();X.stroke();
  X.beginPath();X.ellipse(cx,cy,rx-3,ry-3,0,0,Math.PI*2);X.fill();
  const size=Math.min(ry*1.2/lines.length,rx*2/Math.max(...lines.map(s=>s.length)) * 1.52);
  X.font=size+'px Story';X.fillStyle=INK;X.textAlign='center';X.textBaseline='middle';
  lines.forEach((s,i)=>X.fillText(s,cx,cy+(i-(lines.length-1)/2)*size*1.12));X.restore();
}
export function contactGrid(t,cols,rows,paint,o={}){
  const gap=o.gap??10,pad=o.pad??42,w=(W-2*pad-(cols-1)*gap)/cols,h=(H-2*pad-(rows-1)*gap)/rows;
  for(let i=0;i<cols*rows;i++){
    const x=pad+(cols-1-i%cols)*(w+gap),y=pad+Math.floor(i/cols)*(h+gap);
    X.save();X.beginPath();X.rect(x,y,w,h);X.clip();paint(i,x,y,w,h);X.restore();
    X.lineWidth=cols>4?3:6;X.strokeStyle=INK;X.strokeRect(x,y,w,h);
  }
}
export function tag(i,x,y,w=62){
  X.fillStyle=ACC;X.fillRect(x-w,y,w,42);label(String(i).padStart(2,'0'),x-w/2,y+34,36,PAPER,'center');
}
export function spread(left,right){
  const spine=W*.5;artPanel(1,rect(spine+18,55,spine-55,H-110),0,right);
  X.fillStyle=PAPER;X.fillRect(32,40,spine-60,H-80);X.strokeStyle=INK;X.lineWidth=5;X.strokeRect(32,40,spine-60,H-80);
  for(let i=-12;i<=12;i+=3){X.fillStyle=i%2?INK:PAPER;X.fillRect(spine+i,24,1,H-48);}
  left();
}
