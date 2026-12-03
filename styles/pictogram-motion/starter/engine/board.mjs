import {G} from './geometry.mjs';
const {W,H,E,inv,F,rgba,disc,maskText,typeText}=G;
export function label(c,text,x,y,px,col,align='left',face='mono'){
  c.save(); c.font=face==='mono'?F.mono(px):F.en(900,px);
  c.fillStyle=col; c.textAlign=align; c.fillText(text,x,y); c.restore();
}
export function field(c,s,t){
  const p=G.pattern(s.hue,s.seed??7,{set:s.set??'round',spread:s.spread??.62,density:s.density??.48});
  const speed=s.speed??24;
  G.drawPattern(c,p,j=>(j%2?1:-1)*t*speed+Math.sin(j*1.7+(s.seed??7))*18);
}
export function stage(c,x,y,r,P,t){
  const color=P.fg===G.CREAM?(P.key==='ink'?P.t[4]:P.t[1]):P.t[4];
  disc(c,x,y,r,color);
  c.save(); c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.clip();
  const sx=x+r*(-1.6+3.2*E.o3(inv(.1,2.6,t)));
  const light=c.createLinearGradient(sx-r*.5,y-r,sx+r*.5,y+r);
  light.addColorStop(0,'#ffffff00');light.addColorStop(.5,'#ffffff16');light.addColorStop(1,'#ffffff00');
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function chip(c,text,x,y,P,p){
  if(!text||p<=0)return;
  c.save();c.font=F.mono(21);c.letterSpacing='2px';
  const width=c.measureText(text).width+32;
  c.beginPath();c.rect(x,y,p*width,42);c.clip();c.fillStyle=P.fg;c.fillRect(x,y,width,42);
  c.fillStyle=P.t[1];c.fillText(text,x+16,y+29);c.restore();
}
export function title(c,s,t,P){
  const lines=s.lines??[];
  if(!lines.length)return;
  const x=s.x??128;
  const y=s.y??(lines.length>1?453:536);
  const max=s.maxWidth??880;
  let px=s.px??(lines.length>1?210:225);
  c.save(); c.font=F.en(900,px);
  px=Math.min(px,px*max/Math.max(...lines.map(a=>Math.max(1,c.measureText(a).width))));
  const lh=px*.90;
  if(s.kicker) typeText(c,s.kicker,x+3,y-px*.85-44,F.mono(22),rgba(P.fg,.82),inv(.02,.35,t),{ls:'3px'});
  lines.forEach((a,i)=>maskText(c,a,x-4,y+i*lh,F.en(900,px),P.fg,inv(.08+.08*i,.60+.08*i,t),{ls:(-.022*px)+'px'}));
  const base=y+(lines.length-1)*lh;
  if(s.sub) maskText(c,s.sub,x,base+85,F.en(900,s.subPx??60),P.fg,inv(.23,.7,t));
  chip(c,s.tag,x,base+(s.sub?113:45),P,E.oExp(inv(.29,.72,t))); c.restore();
}
export function hud(c,f,s,t,P,index){
  if(s.hud===false)return;
  const col=rgba(P.fg,.82);
  c.save();c.letterSpacing='3px';
  label(c,f.channel,64,70,17,col);label(c,s.clock??'',64,97,17,col);
  label(c,s.chapter??'',1856,70,17,col,'right');label(c,s.state??'',1856,97,17,col,'right');c.restore();
  const n=f.ticks??12, current=s.tick??Math.min(n-1,Math.floor(index*n/f.shots.length));
  for(let i=0;i<n;i++){
    const on=i===current; c.fillStyle=rgba(P.fg,on?1:i<current?.72:.28);
    c.fillRect(Math.round(64+1792*i/(n-1)),on?1008:1016,on?4:2,on?20:12);
  }
}
export function caption(c,cues,t,P){
  const cue=cues.find(a=>a.at<=t&&t<a.end);
  if(!cue)return;
  const {lead='',say,at,end}=cue;
  const reveal=E.oExp(inv(0,.20,t-at))*E.oExp(inv(0,.18,end-t));
  c.save();c.font=F.mono(25);
  const rows=[];
  for(const text of cue.caption??[say]){
    let line='';
    for(const word of text.split(/ +/)){
      const next=line?line+' '+word:word;
      if(line && c.measureText(next).width>1712){rows.push(line);line=word;}
      else line=next;
    }
    rows.push(line);
  }
  const w1=Math.max(...rows.map(x=>c.measureText(x).width));
  c.font=F.en(900,35);const w2=c.measureText(lead).width;
  const width=Math.max(w1,w2)+64,x=64;
  const h=(lead?116:72)+Math.max(0,rows.length-1)*33, yy=988-h;
  c.beginPath();c.rect(x,yy,width*reveal,h);c.clip();
  c.fillStyle=P.fg===G.CREAM?P.t[0]:G.PAL.ink.t[1];c.fillRect(x,yy,width,h);
  if(lead)maskText(c,lead,x+32,yy+46,F.en(900,35),G.CREAM,inv(.03,.27,t-at));
  rows.forEach((r,i)=>maskText(c,r,x+32,lead?yy+90+i*31:yy+45+i*33,F.mono(25),G.CREAM,inv(.07,.32,t-at)));
  c.restore();
}
export {G};
