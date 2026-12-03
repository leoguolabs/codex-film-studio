import {createCanvas} from '@napi-rs/canvas';
import {ink,white,light,mid,box,oval,path,letters,tau,clamp} from './ink.mjs';
const hash=x=>{let n=Math.sin(x*12.9898+1.34)*43758.5453;return n-Math.floor(n)};
export function title(g,f,lines,strap,{end=false}={}){
 g.save();g.fillStyle='#c4c0b5';g.fillRect(-5,-5,970,730);g.save();g.translate(480,355);g.rotate(f*.0026);
 for(let i=0;i<15;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,940,i*tau/15,(i+.47)*tau/15);g.closePath();g.fillStyle='#88847a';g.fill()}g.restore();
 let hh=lines.length>1?328:248,top=360-hh/2;
 box(g,124,top,712,hh,25,white,5);box(g,135,top+10,690,hh-20,18,null,2.1);
 for(let j=0;j<lines.length;j++){const s=lines[j],sz=Math.min(98,815/(s.length*.78||1));
 g.font=sz+'px Showcard';let lengths=[...s].map(ch=>g.measureText(ch).width);let x=480-lengths.reduce((a,b)=>a+b,0)/2;
 [...s].forEach((ch,i)=>{let y=top+(lines.length>1?90:105)+j*91+(end?0:Math.sin(f*Math.PI/5-i*.55)*3);
 letters(g,ch,x+lengths[i]/2+3,y+7,sz,'Showcard',ink,10,ink);letters(g,ch,x+lengths[i]/2,y,sz,'Showcard',white,7,ink);x+=lengths[i]})}
 letters(g,strap,480,top+hh-43,19,'Marquee');g.restore()}
export function plaque(g,caption,y=647){if(!caption)return;
 g.save();g.font='23px Playbill';const w=Math.min(914,g.measureText(caption).width+75);
 box(g,480-w/2,y-18,w,37,4,ink,2,'#47453e');box(g,484-w/2,y-14,w-8,29,2,null,1.2,light);
 for(const k of [-1,1]){let x=480+k*(w/2-16);path(g,`M ${x} ${y-7} q 9 7 0 14 q -9 -7 0 -14 z`,null,1.3,light);oval(g,x,y,2,2,light,0)}
 letters(g,caption,480,y-.8,23,'Playbill',white);g.restore()}
export function iris(g,x,y,r){g.save();g.beginPath();g.rect(-5,-5,970,730);g.arc(x,y,Math.max(.1,r),0,tau,true);g.fillStyle='#080807';g.fill('evenodd');g.restore()}
export function projector(){const c=createCanvas(1280,720),g=c.getContext('2d');
 const veil=createCanvas(960,720),v=veil.getContext('2d');let grad=v.createRadialGradient(483,356,210,483,356,593);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(.78,'rgba(0,0,0,.17)');grad.addColorStop(1,'rgba(0,0,0,.61)');v.fillStyle=grad;v.fillRect(0,0,960,720);
 return (scene,f)=>{g.fillStyle='#000';g.fillRect(0,0,1280,720);g.save();g.translate(160,0);g.beginPath();g.roundRect(0,-2,960,724,17);g.clip();g.fillStyle='#484640';g.fillRect(0,-2,960,724);
 g.filter='contrast(1.22) brightness(.94) saturate(.70)';
 g.drawImage(scene,-1+.85*Math.sin(f*.047)+(hash(f+100)-.5)*1.1,-1+.66*Math.sin(f*.055),962,722);g.filter='none';
 let q=(hash(f*7.5)-.54)*.064;g.fillStyle=q>0?'rgba(245,242,227,'+q+')':'rgba(2,2,2,'+(-q)+')';g.fillRect(0,0,960,720);
 for(let j=0;j<3;j++){let tick=Math.floor(f/11)+j*693;if(hash(tick+11)<.58)continue;let x=hash(tick+42)*960+Math.sin(f*.15+j)*3,y=hash(tick+81)*300;
 path(g,`M ${x} ${y} l ${hash(f+j)*2-1} ${270+hash(tick+90)*410}`,null,.6+hash(tick)*.6,hash(tick+1)>.47?'#e6e2d588':'#17161165')}
 for(let j=0;j<6;j++){let n=f*91+j*23;oval(g,hash(n+3)*960,hash(n+6)*720,.7+hash(n+1)*1.8,.55+hash(n+8),hash(n)>.58?'#f5f2e8a0':'#171712ad',0,hash(n+7)*3)}
 g.drawImage(veil,0,0);g.strokeStyle='#19181366';g.lineWidth=6;g.stroke();g.restore();return c}}

