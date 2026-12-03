import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { fileURLToPath } from 'node:url';

for (const [file, family] of [['Inter', 'Stage Sans'], ['JetBrainsMono', 'Stage Mono']]) {
  GlobalFonts.registerFromPath(fileURLToPath(new URL('../fonts/' + file + '.ttf', import.meta.url)), family);
}

export const W = 1920, H = 1080, fps = 24;
export const cv = createCanvas(W,H), g = cv.getContext('2d');
export const clamp = x => Math.max(0,Math.min(1,x));
export const ease = x => { const t=clamp(x); return t*t*(3-2*t); };
export const out = x => 1-Math.pow(1-clamp(x),3);
export function land(x) { const t=clamp(x)-1; return 1+t*t*(2.13*t+1.13); }
export const mix = (a,b,t) => a+(b-a)*t;
export function seed(n) { const x=Math.sin(n*128.53+17.4)*43454.13; return x-Math.floor(x); }
export function layer(w,h,paint) { const c=createCanvas(w,h); paint(c.getContext('2d'),w,h); return c; }
export function box(p,x,y,w,h,r,fill,stroke) {
  if(w<=0||h<=0)return;
  p.beginPath();p.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
  if(fill){p.fillStyle=fill;p.fill();}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=1;p.stroke();}
}
export function line(p,x,y,X,Y,color,width=1) {
  p.strokeStyle=color;p.lineWidth=width;p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.stroke();
}
export function label(p,str,x,y,size=32,opts={}) {
  p.save();p.fillStyle=opts.color||'#e8eaf0';p.font=(Math.round((opts.weight||500)/100)*100)+' '+size+'px "'+(opts.mono?'Stage Mono':'Stage Sans')+'"';
  p.textAlign=opts.align||'left';p.textBaseline='alphabetic';if(opts.tracking)p.letterSpacing=opts.tracking+'px';p.fillText(str,x,y);p.restore();
}
export function glow(p,x,y,r,color,alpha) {
  p.save();p.globalAlpha*=alpha;const grad=p.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
  p.fillStyle=grad;p.fillRect(x-r,y-r,2*r,2*r);p.restore();
}
const ground=layer(W,H,p=>{
  p.fillStyle='#0a0b0f';p.fillRect(0,0,W,H);
  glow(p,920,350,1440,'#1d202b',0.95);glow(p,1460,120,920,'#444fa0',0.075);
  const v=p.createRadialGradient(915,490,300,960,540,1180);
  v.addColorStop(0,'#00000000');v.addColorStop(1,'#00000088');p.fillStyle=v;p.fillRect(0,0,W,H);
});
export function stage(p=g,{grid=.35,zoom=1,ox=0,oy=0}={}) {
  p.drawImage(ground,0,0);
  if(grid<=0)return;
  const step=48*zoom;
  p.save();p.globalAlpha*=grid;
  for(let i=Math.floor(-ox/step);i<=(W-ox)/step;i++){const x=Math.round(ox+i*step)+.5;line(p,x,0,x,H,i%4?'#ffffff08':'#ffffff10');}
  for(let i=Math.floor(-oy/step);i<=(H-oy)/step;i++){const y=Math.round(oy+i*step)+.5;line(p,0,y,W,y,i%4?'#ffffff08':'#ffffff10');}
  p.restore();
}
export function panel(p,x,y,w,h,{r=16,fill='#14171e',raised='#1e222d',shadow=true}={}) {
  if(shadow){p.save();p.shadowColor='#0000008c';p.shadowBlur=24;p.shadowOffsetY=12;box(p,x,y,w,h,r,fill);p.restore();}
  const grad=p.createLinearGradient(x,y,x,y+h);grad.addColorStop(0,raised);grad.addColorStop(Math.min(.99,56/h),fill);grad.addColorStop(1,fill);
  box(p,x,y,w,h,r,grad,'#ffffff1b');line(p,x+r,y+1.5,x+w-r,y+1.5,'#ffffff13');
}
export function toast(p,text,accent,amount=1) {
  if(!text||amount<=0)return;
  p.save();p.font='500 39px "Stage Sans"';const w=p.measureText(text).width+108;
  const x=(W-w)/2, y=H-118+(1-out(amount))*12;p.globalAlpha*=clamp(amount);
  box(p,x,y,w,70,35,'#0d1016eb','#ffffff20');glow(p,x+34,y+35,17,accent,.24);
  box(p,x+28,y+29,12,12,6,accent);label(p,text,x+58,y+48,39);p.restore();
}
export function caret(p,x,y,height,accent,scale=1) {
  glow(p,x,y,height*.86,accent,.13);p.save();p.shadowColor=accent;p.shadowBlur=15;
  box(p,x-4*scale,y-height/2,8*scale,height,3,accent);p.restore();
}
// Project vertical strips so the near and far edges have genuinely different heights.
export function turn(p,c,cx,cy,width,angle,brightness=1) {
  const rad=angle*Math.PI/180, hh=width*c.height/c.width;
  const project=u=>{const d=1+u*Math.sin(rad)*.42;return [cx+u*width*Math.cos(rad)/d,hh/d];};
  p.save();p.globalAlpha*=brightness;
  for(let x=0;x<c.width;x+=12){const end=Math.min(c.width,x+12), [left,h]=project(x/c.width-.5), [right]=project(end/c.width-.5);
    p.drawImage(c,x,0,end-x,c.height,left,cy-h/2,right-left+.55,h);}
  p.restore();
}
// Mask the same card with a moving soft edge and a narrow glint.
export function lightPass(p,card,u) {
  const w=card.width,h=card.height; p.drawImage(card,0,0);
  if(u>=1)return;
  const front=mix(-w*.25,w*1.23,clamp(u)),d=w*.21;
  const mask=p.createLinearGradient(front-d,0,front+d,0);
  mask.addColorStop(0,'#05070c00');mask.addColorStop(.5,'#05070c19');mask.addColorStop(1,'#05070ceb');
  p.fillStyle=mask;p.fillRect(0,0,w,h);
  const gl=p.createLinearGradient(front-d,0,front+d,0);
  gl.addColorStop(0,'#ffffff00');gl.addColorStop(.48,'#ffffff17');gl.addColorStop(1,'#ffffff00');p.fillStyle=gl;p.fillRect(0,0,w,h);
}
