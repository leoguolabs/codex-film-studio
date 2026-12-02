import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {Iso,PAL,clamp,lerp,seg,ss,eo,haloText,pin,tri} from './iso.mjs';

export const W=1920, H=1080, FPS=24;
for (const weight of [400,500,600]) {
  GlobalFonts.registerFromPath(fileURLToPath(new URL('./fonts/Jost-'+weight+'.ttf',import.meta.url)), 'Jost');
}
const stock=createCanvas(W,H);
const paper=stock.getContext('2d');
paper.fillStyle='#f2e6d0';paper.fillRect(0,0,W,H);
paper.fillStyle='rgba(94,70,45,.12)';
paper.beginPath();
for(let row=0;row<80;row++) for(let col=0;col<89;col++){
  const x=col*24+(row%2)*12,y=row*14;
  paper.moveTo(x+.95,y);paper.arc(x,y,.95,0,Math.PI*2);
}
paper.fill();

export function begin(g,cam){
  g.drawImage(stock,0,0);
  const iso=new Iso(g,W,H);iso.cam=cam;
  return iso;
}
export function progress(time,start,end){return ss(seg(time,start,end));}
export function windowAt(time,start,end,fade=.35){
  return progress(time,start,start+fade)*(1-progress(time,end-fade,end));
}
// Keys contain [time,x,y,z,pixelsPerWorldUnit]. Use a repeated pose for a hold.
export function camera(time,keys){
  const index=keys.findIndex(key=>key[0]>time);
  const to=keys[index<0?keys.length-1:index],from=keys[index<=0?(index<0?keys.length-1:0):index-1];
  const a=to===from?1:progress(time,from[0],to[0]);
  return {x:lerp(from[1],to[1],a),y:lerp(from[2],to[2],a),z:lerp(from[3],to[3],a),k:Math.exp(lerp(Math.log(from[4]),Math.log(to[4]),a))};
}
export function polygon(g,pts,fill){
  if(pts.length<3)return;
  g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);
  g.closePath();g.fillStyle=fill;g.fill();
}
export function board(iso,x,y,width,depth,options={}){
  const floor=options.floor??0, layers=options.layers??[[2,'#694831'],[1.5,'#966342'],[.8,'#ae8158'],[.55,'#7da15b']];
  let z=floor-layers.reduce((sum,item)=>sum+item[0],0);
  if(iso.cam.k<35){
    const pts=[[x,y],[x+width,y],[x+width,y+depth],[x,y+depth]].map(([a,b])=>iso.P(a,b,z-1.4));
    const g=iso.g;g.save();g.shadowColor='rgba(65,46,28,.36)';g.shadowBlur=26;g.shadowOffsetY=11;polygon(g,pts,'#c8b697');g.restore();
  }
  for(const [h,c] of layers){iso.box(x,y,z,width,depth,h,c,{layer:-7,bias:z*1000,cull:false});z+=h;}
}
export function panel(g,x,y,w,h,r=9,fill=PAL.paper){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
  g.lineWidth=2;g.strokeStyle=PAL.ink;g.stroke();
}
export function chip(g,x,y,s,c=PAL.red){
  const v=c instanceof Array?c:tri(c),a=s*.86,b=s*.48;
  polygon(g,[[x,y-s],[x+a,y-s+b],[x,y-s+2*b],[x-a,y-s+b]],v[0]);
  polygon(g,[[x-a,y-s+b],[x,y-s+2*b],[x,y+s],[x-a,y+s-b]],v[1]);
  polygon(g,[[x+a,y-s+b],[x,y-s+2*b],[x,y+s],[x+a,y+s-b]],v[2]);
}
export function caption(g,cues,time,colour=PAL.red){
  const cue=cues.find(v=>time>=v.start && time<v.end);
  if(!cue)return;
  const elapsed=time-cue.start;
  const lines=cue.caption||[cue.text],fz=39;
  g.save();g.font='600 '+fz+'px Jost';g.textAlign='left';g.textBaseline='middle';
  const width=Math.max(...lines.map(line=>g.measureText(line).width))+103;
  if(width>W-100) throw new Error('Break caption into two lines: '+cue.text);
  const height=lines.length*47+25, x=(W-width)/2, y=H-64-height;
  g.globalAlpha=eo(seg(elapsed,0,.10))*clamp((cue.end-time)/.11);
  panel(g,x,y,width,height,9);
  g.save();g.beginPath();g.rect(x,y,width*eo(seg(elapsed,.035,.26)),height);g.clip();
  chip(g,x+39,y+height/2,13,colour);
  g.fillStyle=PAL.ink;lines.forEach((line,i)=>g.fillText(line,x+66,y+height/2+(i-(lines.length-1)/2)*47));
  g.restore();g.restore();
}
export function label(iso,at,opt={}){
  const [x,y]=iso.P(...at);
  if(x<0||x>W||y<0||y>H)return;
  let dir=opt.dir??(x>W*.55?-1:1);
  const space=opt.space??325;
  if(x+dir*space>W-35||x+dir*space<35)dir=-dir;
  const up=opt.up??100, top=Math.max(54,Math.min(H-240,y-up));
  pin(iso,...at,{...opt,dir,up:y-top});
}
export function legend(g,o){
  const a=clamp(o.alpha??1);if(!a)return;
  const w=o.width||490,h=241,x=W-w-38,y=H-h-32;
  g.save();g.globalAlpha=a;panel(g,x,y,w,h,10);
  g.fillStyle=PAL.ink;g.textBaseline='alphabetic';g.textAlign='left';
  let fs=44;do{g.font='600 '+fs+'px Jost';fs--;}while(g.measureText(o.title.toUpperCase()).width>w-55&&fs>20);
  g.fillText(o.title.toUpperCase(),x+26,y+57);g.font='500 22px Jost';g.fillStyle='#89684c';g.fillText(o.subtitle,x+26,y+90);
  g.strokeStyle='#635143';g.lineWidth=1.3;g.beginPath();g.moveTo(x+26,y+110);g.lineTo(x+w-26,y+110);g.stroke();
  g.font='500 21px Jost';g.fillStyle=PAL.ink;g.fillText(o.key,x+26,y+148);
  for(let i=0;i<o.cells.length;i++)chip(g,x+39+i*31,y+184,12,o.cells[i]);
  g.fillStyle='#776856';g.font='500 14px Jost';g.fillText('DIAGRAM  /  NOT TO SCALE',x+26,y+222);
  g.restore();
}
