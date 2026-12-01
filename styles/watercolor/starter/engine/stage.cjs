const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const path=require('node:path');
const B=require('./brush.cjs');
const {W,H,PAPER,INK,clamp,ss,seg,eo,lerp,rgba,mixc,fbm,hash,qcurve,mk,drawS,drawList,sprite,monotone,withSeed}=B;
const fonts=[['cormorant.ttf','Journal'],['cormorant-italic.ttf','Journal Italic'],['Caveat-Medium.ttf','Hand'],['IBMPlexMono-Regular.ttf','Measure']];
for(const [file,name] of fonts)GlobalFonts.registerFromPath(path.join(__dirname,'../fonts',file),name);
const ramp=(t,a,b)=>ss(seg(t,a,b));
function fade(t,a,b,d=.5){return ramp(t,a,a+d)*(1-ramp(t,b-d,b));}
function line(c,pts,color,width=2,alpha=1){
 c.save();c.strokeStyle=rgba(color,alpha);c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();
 pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();
}
function wash(c,points,color,opacity=.5,rough=3){
 c.save();c.fillStyle=color;c.globalAlpha*=1-Math.pow(1-opacity,1/3);
 for(let pass=0;pass<3;pass++){c.beginPath();points.forEach(([x,y],i)=>{
  const dx=(hash(pass*319+i)-.5)*rough,dy=(hash(pass*641+i+29)-.5)*rough;
  if(i)c.lineTo(x+dx,y+dy);else c.moveTo(x+dx,y+dy);
 });c.closePath();c.fill();}c.restore();
}
function text(c,msg,x,y,size,face='Journal',align='left',color=INK){
 c.save();c.font=size+'px "'+face+'"';c.textAlign=align;c.fillStyle=color;c.fillText(msg,x,y);c.restore();
}
function tracked(c,msg,cx,y,size,spacing,face='Measure',align='center'){
 c.save();c.font=size+'px "'+face+'"';const chars=[...msg], widths=chars.map(s=>c.measureText(s).width);
 const width=widths.reduce((a,b)=>a+b,0)+(chars.length-1)*spacing;
 let x=align==='center'?cx-width/2:align==='right'?cx-width:cx;c.fillStyle=rgba(INK,.78);for(let i=0;i<chars.length;i++){c.fillText(chars[i],x,y);x+=widths[i]+spacing;}c.restore();
}
function label(c,msg,x,y,tx,ty,p=1){
 if(p<=0)return;c.save();const pts=qcurve(x+6,y+10,tx,ty,18,32);line(c,pts.slice(0,Math.max(2,Math.ceil(pts.length*clamp(p*1.7)))),INK,1.7,.75);
 c.font='33px Hand';const w=c.measureText(msg).width;c.beginPath();c.rect(x-5,y-42,(w+10)*clamp((p-.12)/.88),61);c.clip();c.lineWidth=4;c.lineJoin='round';c.strokeStyle=rgba(PAPER,.85);c.strokeText(msg,x,y);
 text(c,msg,x,y,33,'Hand');c.restore();
}
function caption(c,msg){
 if(!msg)return;c.save();c.font='38px "Journal Italic"';let lines=[msg];
 if(c.measureText(msg).width>1460){const words=msg.split(' ');let rank=Infinity;
 for(let n=1;n<words.length;n++){const a=words.slice(0,n).join(' '),b=words.slice(n).join(' '),d=Math.max(c.measureText(a).width,c.measureText(b).width);if(d<rank){rank=d;lines=[a,b];}}}
 c.textAlign='center';c.lineJoin='round';c.lineWidth=1.4;c.strokeStyle=rgba(PAPER,.48);c.fillStyle=INK;c.shadowBlur=5;c.shadowColor=rgba(PAPER,.9);
 lines.forEach((s,i)=>{const y=1008-(lines.length-1-i)*42;c.strokeText(s,960,y);c.fillText(s,960,y);c.fillText(s,960,y);});c.restore();
}
function sheet(film,paper,cues){
 const stage=createCanvas(W,H),c=stage.getContext('2d'),art=film.build(B),camera=monotone(film.camera),cache=new Map();
 const objects=art.objects.map(o=>{if(!cache.has(o.strokes))cache.set(o.strokes,sprite(o.strokes));return {...o,im:cache.get(o.strokes)};}).sort((a,b)=>a.depth-b.depth || a.y-b.y);
 const marks=withSeed(912,()=>Array.from({length:18},(_,i)=>mk(qcurve(-100+i*125,748+Math.sin(i)*1.2,37+i*125,749+Math.sin(i+.7),1.3,10),4.8,'#624734',{prof:'even',nb:4,a:.83})));
 const disk=withSeed(95,()=>Array.from({length:9},(_,i)=>{const y=-44+11*i,l=Math.sqrt(56*56-y*y)-2;return mk(qcurve(-l,y,l,y-.7,1.7,12),4.8,'#a9462c',{a:.46,nb:3});}));
 const plate=(fn)=>{const cv=createCanvas(W,H);fn(cv.getContext('2d'));return cv;};
 const captions=new Map(cues.map(q=>[q.id,plate(ctx=>caption(ctx,q.text))]));
 const title=plate(ctx=>{text(ctx,film.title,960,445,124,'Journal Italic','center');tracked(ctx,film.subtitle.toUpperCase(),960,516,24,5,'Journal');});
 const panels=film.zones.map((z,i)=>plate(ctx=>{
  line(ctx,[[85,82],[115,82]],z.color,8,.85);tracked(ctx,String(i+1).padStart(2,'0')+' / '+String(film.zones.length).padStart(2,'0'),130,88,15,3,'Measure','left');
  text(ctx,z.name,83,147,52);text(ctx,z.sub,86,185,28,'Journal Italic','left',rgba(INK,.76));
  tracked(ctx,film.gauge.label,1836,88,14,3,'Measure','right');text(ctx,z.value,1836,146,52,'Journal','right');
  line(ctx,[[1560,176],[1836,176]],INK,1.5,.6);
  for(let n=0;n<film.zones.length;n++){const x=1560+n*276/(film.zones.length-1);line(ctx,[[x,171],[x,182]],INK,1.5,.65);}
  text(ctx,film.gauge.left,1560,203,16,'Measure');text(ctx,film.gauge.right,1836,203,16,'Measure','right');
 }));
 function zoneShade(x,key){let a=film.zones[0];for(const b of film.zones.slice(1)){if(x<b.x)return mixc(a[key],b[key],ramp(x,a.x,b.x));a=b;}return a[key];}
 function horizon(t,dy=0){
  const edge=lerp(-110,W+70,B.eio(seg(t,.35,2.65)));
  c.save();c.translate(0,dy);
  for(const stroke of marks){const first=stroke.pts[0][0],last=stroke.pts.at(-1)[0];drawS(c,stroke,clamp((edge-first)/(last-first)));}
  c.restore();
 }
 function stamp(cx,dy,a){c.save();c.globalAlpha*=a;c.translate(1480-cx*.021,245+dy*.12);c.beginPath();c.arc(0,0,57,0,2*Math.PI);c.fillStyle=rgba('#ca502e',.85);c.fill();drawList(c,disk);c.restore();}
 function drawObj(o,t,cx,dy,reveal){
  const x=960+(o.x-cx)*o.depth, y=o.y+dy*o.depth, s=o.scale??1,im=o.im;
  if(x+im.x1*s< -30||x+im.x0*s>1960||y+im.y0*s>1100||y+im.y1*s< -40)return;
  const p=clamp((reveal-x)/(o.span??300));if(p<=0)return;c.save();c.globalAlpha*=o.alpha??1;
  c.translate(x,y);c.scale(s,s);c.transform(1,0,(o.sway??.009)*Math.sin(t*1.25+o.x*.02),1,0,0);
  if(p>=1)c.drawImage(im.cv,im.x0,im.y0);else drawList(c,o.strokes,p);c.restore();
 }
 function band(t,cx,dy,d,base,amp,col,alpha,offset){
  const pts=[];for(let x=-40;x<=1970;x+=20){const wx=x+cx*d;
   pts.push([x,base+dy*d-amp*(fbm(wx/420+offset)*.83+fbm(wx/120+offset)*.17)]);}
  wash(c,[...pts,[1970,1120],[-40,1120]],col,alpha,3.4);
 }
 const groundStrokes=withSeed(20,()=>Array.from({length:210},(_,i)=>{const x=B.rnd(0,2200),y=B.rnd(759,1078);
 return mk(qcurve(x,y,x+B.rnd(6,66),y+B.rnd(-4,3),B.rnd(-4,4),6),B.rnd(1.8,4.3),'#8c7951',{a:B.rnd(.16,.37),prof:'leaf'});}));
 const soil= createCanvas(2200,335),sc=soil.getContext('2d');sc.translate(0,-748);drawList(sc,groundStrokes);
 function landscape(t,cx,dy){
  const start=film.open,m=film.mist,entry=ramp(t,start,start+2.4),reveal=lerp(-350,2300,entry);
  const sky=c.createLinearGradient(0,0,0,820+dy*.3);sky.addColorStop(0,rgba(PAPER,0));sky.addColorStop(1,rgba(zoneShade(cx,'sky'),.81*entry));c.fillStyle=sky;c.fillRect(0,0,W,H);
  if(t>1)stamp(cx,dy,ramp(t,1,1.6)*(1-ramp(cx,film.zones.at(-2).x,film.zones.at(-1).x)));
  if(entry){c.save();if(entry<1){c.beginPath();c.moveTo(-20,-20);for(let y=-20;y<=1120;y+=18)c.lineTo(reveal+15*Math.sin(y/68)+10*Math.sin(y/35),y);c.lineTo(-20,1120);c.closePath();c.clip();}
  band(t,cx,dy,.18,678,105,zoneShade(cx,'distant'),.35,13);band(t,cx,dy,.31,702,101,zoneShade(cx,'distant'),.48,21);
  for(const o of objects)if(o.depth<.50)drawObj(o,t,cx,dy,reveal);
  band(t,cx,dy,.56,743,82,zoneShade(cx,'middle'),.51,31);
  for(const o of objects)if(o.depth>=.50&&o.depth<.9)drawObj(o,t,cx,dy,reveal);
  const down=c.createLinearGradient(0,747+dy,0,1120+dy);down.addColorStop(0,rgba(zoneShade(cx,'ground'),.69));down.addColorStop(1,rgba(zoneShade(cx,'ground'),.26));c.fillStyle=down;c.fillRect(0,748+dy,W,Math.max(0,H-748-dy));
  const tint=c.createLinearGradient(0,0,W,0);
  for(const f of [0,.25,.5,.75,1])tint.addColorStop(f,rgba(zoneShade(cx+(f-.5)*1700,'ground'),.25));
  c.fillStyle=tint;c.fillRect(0,749+dy,W,Math.max(0,H-749-dy));
  const dry=c.createLinearGradient(0,755+dy,0,1110+dy);dry.addColorStop(0,rgba(PAPER,0));dry.addColorStop(1,rgba(PAPER,.52));
  c.fillStyle=dry;c.fillRect(0,749+dy,W,Math.max(0,H-749-dy));
  const shift=((cx%2200)+2200)%2200;c.drawImage(soil,-shift,748+dy);c.drawImage(soil,2200-shift,748+dy);
  horizon(t,dy);
  for(const o of objects)if(o.depth>=.9)drawObj(o,t,cx,dy,reveal);
  art.action?.(c,t,cx,dy,B,api);c.restore();}
  if(entry<1)horizon(t,dy);
  for(let i=0;i<film.zones.length;i++){const z=film.zones[i],end=film.zones[i+1]?.at??m;
   const a=fade(t,z.at,end,.55);if(a<=0)continue;c.save();c.globalAlpha=a;c.drawImage(panels[i],0,0);const pos=clamp((cx-film.zones[0].x)/(film.zones.at(-1).x-film.zones[0].x));line(c,[[1560,176],[1560+276*pos,176]],'#648a99',4);c.beginPath();c.arc(1560+276*pos,165,4.5,0,2*Math.PI);c.fillStyle='#527889';c.fill();c.restore();}
 }
 const api={line,wash,text,tracked,label,fade,ramp,caption};
 function render(t){
  c.resetTransform();c.globalAlpha=1;c.drawImage(paper,0,0,W,H);const cx=camera(t),dy=art.tilt?.(t)??0;
  if(t<film.mist+2.8){landscape(t,cx,dy);
   if(t>film.mist){const p=ramp(t,film.mist,film.mist+2.8);for(const [lag,alpha] of [[-.09,.65],[0,1]]){const y=lerp(1130,-155,clamp(p-lag));c.save();c.beginPath();c.moveTo(-25,1120);for(let x=-25;x<=1960;x+=16)c.lineTo(x,y+29*Math.sin(x/139+p*1.5)+15*Math.sin(x/65));c.lineTo(1960,1120);c.closePath();c.clip();c.globalAlpha=alpha;c.drawImage(paper,0,0,W,H);c.restore();}}}
  if(t>=film.mist+2.5){c.save();c.globalAlpha=ramp(t,film.mist+2.5,film.mist+3.4)*(1-.77*ramp(t,film.end-1,film.end+.7))*(1-ramp(t,film.duration-.95,film.duration-.08));art.diagram?.(c,t,B,api);c.restore();}
  const closing=t>=film.end;const t0=closing?film.end:1.7;const alpha=closing?fade(t,film.end,film.duration,.8):1-ramp(t,film.open-.4,film.open+.6);
  if(t>=t0&&alpha>0){c.save();c.globalAlpha=alpha;c.translate(0,closing?60:0);c.beginPath();c.rect(115,245,1690*eo(seg(t,t0,t0+1.65)),360);c.clip();c.drawImage(title,0,0);c.restore();}
  if(closing){c.save();c.globalAlpha=fade(t,film.end+1,film.duration,.7);tracked(c,film.credit,960,994,16,1.25);c.restore();}
  const q=cues.find(q=>t>=q.start-.12&&t<q.end);if(q){c.save();c.globalAlpha=fade(t,q.start-.12,q.end,.21);c.drawImage(captions.get(q.id),0,0);c.restore();}
  return stage;
 }
 return render;
}
module.exports={sheet};
