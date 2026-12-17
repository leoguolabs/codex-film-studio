import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
for(const [file, family] of [['Inter','Desk Sans'],['JetBrainsMono','Desk Mono']]){
  GlobalFonts.registerFromPath(fileURLToPath(new URL('../fonts/'+file+'.ttf',import.meta.url)),family);
}
export const W=1280,H=720,fps=30,cv=createCanvas(1920,1080),g=cv.getContext('2d');
export const clamp=t=>Math.max(0,Math.min(1,t)), mix=(a,b,t)=>a+(b-a)*t;
export function ease(t){t=clamp(t);return t*t*(3-2*t);}
export const phase=(t,a,b)=>ease((t-a)/(b-a));
export function keys(t,points){
  for(let i=1;i<points.length;i++)if(t<points[i][0]){
    const u=phase(t,points[i-1][0],points[i][0]);
    return points[i].slice(1).map((v,j)=>mix(points[i-1][j+1],v,u));
  }
  return points.at(-1).slice(1);
}
export function rect(x,y,w,h,fill,r=0,stroke=null){
  if(w<=0||h<=0)return;
  g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
  if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
}
export function label(str,x,y,size=14,{color='#2d2b28',weight=450,family='Desk Sans',align='left',italic=false}={}){
  g.font=(italic?'italic ':'')+Math.round(weight/100)*100+' '+size+'px "'+family+'"';
  g.textBaseline='alphabetic';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y);
  return g.measureText(str).width;
}
function wallpaper(dark){
  const c=createCanvas(W,H),p=c.getContext('2d');
  p.fillStyle=dark?'#181719':'#e9e3d5';p.fillRect(0,0,W,H);
  for(const [x,y,r,col] of [[100,20,650,dark?'#432d25':'#f5dac5'],[1100,650,550,dark?'#2e293c':'#e9c9b8'],[720,90,480,dark?'#27251e':'#ede7d9']]){
    const gradient=p.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,col);gradient.addColorStop(1,col+'00');p.fillStyle=gradient;p.fillRect(0,0,W,H);
  }return c;
}
const day=wallpaper(false),night=wallpaper(true);
export function begin(dark=0){
  g.resetTransform();g.globalAlpha=1;g.scale(cv.width/W,cv.height/H);
  g.drawImage(day,0,0);if(dark){g.globalAlpha=clamp(dark);g.drawImage(night,0,0);g.globalAlpha=1;}
}
export function camera(z,x,y){
  const left=Math.min(0,Math.max(W*(1-z),W/2-x*z)), top=Math.min(0,Math.max(H*(1-z),H/2-y*z));
  g.translate(left,top);g.scale(z,z);
}
export function shell(x,y,w,h,fill,r=10){
  g.save();g.shadowColor='#32271840';g.shadowBlur=28;g.shadowOffsetY=12;rect(x,y,w,h,fill,r);g.restore();rect(x,y,w,h,fill,r,'#80756338');
}
export function traffic(x,y,size=7){
  ['#ec766b','#e9bb5a','#70ba7b'].forEach((c,i)=>rect(x+i*(size+5),y,size,size,c,size/2));
}
export function arrow(x,y,click=0){
  g.save();g.translate(x,y);g.scale(1-click*.12,1-click*.12);g.beginPath();
  const pts=[[0,0],[2,19],[7,14],[12,22],[16,20],[11,12],[18,11]];
  pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();
  g.lineWidth=2.6;g.lineJoin='round';g.strokeStyle='white';g.stroke();g.fillStyle='#212120';g.fill();g.restore();
}
// A new actor supplies a pixel mask, palette and the live top edge it stands on.
export function stamp(rows,palette,x,baseline,pitch,{sx=1,sy=1,flip=false}={}){
  g.save();g.translate(Math.round(x*2)/2,Math.round(baseline*2)/2);g.scale(flip?-sx:sx,sy);
  const width=Math.max(...rows.map(r=>r.length));
  rows.forEach((row,iy)=>{for(let ix=0;ix<row.length;ix++){
    const color=palette[row[ix]];if(color){g.fillStyle=color;g.fillRect((ix-width/2)*pitch,(iy-rows.length)*pitch,pitch+.03,pitch+.03);}
  }});g.restore();
}
export function pill(str,x,y,{dark=false,align='center',size=14,weight=550}={}){
  g.save();g.font=Math.round(weight/100)*100+' '+size+'px "Desk Sans"';const w=g.measureText(str).width+23,h=size+14;
  const left=align==='left'?x:x-w/2;
  g.shadowColor='#241b1728';g.shadowBlur=9;g.shadowOffsetY=3;
  rect(left,y,w,h,dark?'#282725ed':'#fffdf8ed',h/2);g.shadowBlur=0;g.shadowOffsetY=0;
  label(str,left+w/2,y+h*.5+size*.35,size,{align:'center',weight,color:dark?'#fffdf7':'#35312d'});g.restore();
}
function hash(x,y){const n=Math.sin(x*36.17+y*82.73)*43758.54;return n-Math.floor(n);}
export function tileWipe(t,start,duration,title,colors){
  const u=(t-start)/duration;if(u<0||u>1)return;
  const s=24;
  for(let y=0;y<Math.ceil(H/s);y++)for(let x=0;x<Math.ceil(W/s);x++){
    const n=hash(x,y),position=(x/(W/s)*.64+y/(H/s)*.36)+n*.14;
    if(position>u*3.8||position<(u-.63)*3.8)continue;
    const c=colors[Math.floor(n*colors.length)];
    if(Math.abs(position-u*3.8)<.10||Math.abs(position-(u-.63)*3.8)<.10)
      rect(x*s+2,y*s+2,s-4,s-4,null,0,c);
    else rect(x*s,y*s,s+.5,s+.5,c);
  }
  const opacity=Math.min(phase(u,.25,.37),1-phase(u,.67,.78));
  if(opacity){g.save();g.globalAlpha=opacity;label(title,W/2,H/2+12,47,{family:'Georgia',color:'#fff8ee',align:'center'});g.restore();}
}
