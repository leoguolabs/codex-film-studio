import {Path2D, GlobalFonts} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
for (const [file,name] of [['shrikhand','Showcard'],['imfell','Playbill'],['limelight','Marquee']]) {
  GlobalFonts.registerFromPath(fileURLToPath(new URL('../fonts/'+file+'.ttf',import.meta.url)),name);
}
export const ink='#151411', white='#f6f4ec', light='#d4d0c6', mid='#aaa69d', shade='#827f77', dark='#504e48';
export const tau=2*Math.PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function group(g,x,y,scale,angle,draw){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);draw();g.restore()}
let exposure=0;
export function expose(frame){exposure=Math.floor(frame/2)%3}
function paint(g,p,fill,width,stroke){if(fill){g.fillStyle=fill;g.fill(p)}if(width){g.strokeStyle=stroke;const [x,y]=p.getBounds();
 const phase=x*.083+y*.049+exposure*2.094;
 g.lineWidth=width+Math.min(.3,width*.09)*Math.sin(phase);g.lineCap='round';g.lineJoin='round';g.stroke(p)}}
export function path(g,d,fill=white,width=3,stroke=ink){paint(g,new Path2D(d),fill,width,stroke)}
export function oval(g,x,y,rx,ry,fill=white,width=3,angle=0,stroke=ink){
  const p=new Path2D();p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,tau);paint(g,p,fill,width,stroke)}
export function box(g,x,y,w,h,r,fill=light,lw=3,col=ink){
  const p=new Path2D();p.roundRect(x,y,w,h,r);paint(g,p,fill,lw,col)}
export function letters(g,s,x,y,size,font='Playbill',fill=ink,outline=0,col=white){
  g.save();g.font=size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  if(outline){g.lineWidth=outline;g.strokeStyle=col;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y);g.restore()}
export function hose(g,x,y,cx,cy,ex,ey,width=11){
  path(g,`M ${x} ${y} Q ${cx} ${cy} ${ex} ${ey}`,null,width,ink)}
// Wrist at origin, fingertips point up. Cuff overlaps end of hose.
export function glove(g,x,y,scale=1,angle=0,flip=1){
  group(g,x,y,scale,angle,()=>{g.scale(flip,1);
    path(g,'M -10 1 Q -17 -3 -21 -11 C -25 -20 -19 -22 -13 -17 L -9 -13 C -15 -32 -9 -35 -4 -24 L -1 -18 C -3 -38 4 -40 6 -27 L 7 -19 C 9 -34 16 -34 15 -22 L 13 -12 Q 23 -21 24 -14 Q 24 -9 14 0 L 11 6 Z',white,2.7);
    path(g,'M -9 -10 Q -5 -6 -4 -3 M -2 -11 Q 2 -9 2 -4',null,1.4);
    oval(g,0,3,12,4,light,2.6,-.03);
  })}
export function shoe(g,x,y,s=1,ang=0,flip=1){
  group(g,x,y,s,ang,()=>{g.scale(flip,1);path(g,'M -11 -12 C -8 -15 -1 -15 4 -11 L 10 -8 C 22 -17 34 -13 35 -4 Q 36 3 25 4 L -13 4 Q -17 -2 -11 -12 Z',ink,2);oval(g,24,-8,4,2,white,0,-.15)})}
export function face(g,x,y,s=1,{look=0,up=0,mood='smile',blink=false}={}){
  group(g,x,y,s,0,()=>{for(const side of [-1,1]){
    let cx=side*13;
    if(blink || mood==='squeeze'){path(g,`M ${cx-9} 1 Q ${cx} -8 ${cx+9} 1`,null,3.5);continue}
    oval(g,cx,0,11,20,white,2.6,side*.06);let u=cx+look*3,v=-1+up*4;
    oval(g,u,v,6.8,13.8,ink,0);path(g,`M ${u-7} ${v-10} L ${u+.4} ${v-5} L ${u-7} ${v-2} Z`,white,0);
  }
  oval(g,0,18,8,5.5,ink,0);oval(g,-2.5,16,2,1.1,white,0);
  if(mood==='gasp'){oval(g,0,34,6,10,ink,2)}
  else if(mood==='grin'){path(g,'M -17 29 Q -1 40 19 25 Q 11 55 -4 47 Q -13 44 -17 29 Z',ink,1.8);path(g,'M -14 31 Q 1 39 15 29 Q 5 41 -9 38 Z',white,0)}
  else if(mood==='worry'){path(g,'M -12 37 Q 1 24 12 34',null,2.4)}
  else {path(g,'M -15 30 Q -1 45 16 28 M -18 31 Q -16 27 -12 28',null,2.5)}
  })}

// Rotate a prop about its visible grip. At zero deflection the outermost tip
// lands on the supplied point of the receiving object's inked silhouette.
export function swingTo(pivot,contact,deflection=0){
 const dx=contact[0]-pivot[0],dy=contact[1]-pivot[1];
 const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)+deflection;
 return {length,angle,tip:[pivot[0]+length*Math.cos(angle),pivot[1]+length*Math.sin(angle)]};
}

// Draw fingers over the rod after painting it, leaving its far end exposed.
export function gripGlove(g,x,y,scale=1,angle=0){
 group(g,x,y,scale,angle,()=>{
  path(g,'M-14 4Q-16 -6 -9 -9Q-8 -17 -2 -15Q2 -19 7 -14Q15 -15 15 -7L14 3Q7 13 -6 12Z',white,2.8);
  path(g,'M-8 -8L-6 0M-1 -12L1 -3M7 -11L8 -4',null,1.8);
  path(g,'M-11 5Q-4 2 1 6Q1 10 -6 12',null,2.1);
 });
}
