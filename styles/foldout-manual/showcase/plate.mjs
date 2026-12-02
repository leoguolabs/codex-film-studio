import {makeView, PAL, setLW, box, cyl, poly3, rotAbout} from '../starter/engine/iso.js';

const clamp = n => Math.max(0, Math.min(1,n));
function ramp(p, from, to) {
  const x=clamp((p-from)/(to-from));
  return x*x*(3-2*x);
}
function active(amount) {
  const ink={};
  for (const face of ['top','x','z']) {
    const a=PAL.part[face], b=PAL.neu[face];
    const channels=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-amount)+parseInt(b.slice(i,i+2),16)*amount));
    ink[face]='rgb('+channels.join(',')+')';
  }
  return ink;
}
function line(g,points,color=PAL.ink,width=1,dash=[]) {
  g.save(); g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();
}
function roof(v,rise,angle,paint) {
  const transform=rotAbout([0,133+rise,0],[0,1,0],angle);
  const edge=(x,z,h)=>transform([x,133+rise+z*.22+h,z]);
  const corners=[[-52,-30],[52,-30],[52,31],[-52,31]];
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    poly3(v,[edge(...a,0),edge(...b,0),edge(...b,4),edge(...a,4)],i%2?paint.x:paint.z,{layer:6,lw:1.8});
  }
  poly3(v,corners.map(q=>edge(...q,4)),paint.top,{layer:7,lw:1.9});
}
function book(v,x,y,z) {
  box(v,[x,y,z],[x+23,y+5.2,z+17],PAL.neu,{layer:9,lw:1.6});
  box(v,[x+1,y+1,z+.7],[x+23.1,y+4.4,z+16.4],PAL.part,{layer:9.1,lw:1});
  box(v,[x,y+4.4,z],[x+23.5,y+5.2,z+17],PAL.neu,{layer:9.2,lw:1.2});
}
function ring(g,x,y,r) {g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();}
function mark(g,x,y,text,align='left') {
  g.save();g.font='12px ui-monospace, monospace';g.textAlign=align;g.fillStyle='#58574f';g.fillText(text,x,y);g.restore();
}
export function paint(g,p,assets) {
  const v=makeView({cx:382,cy:468,s:2.56});setLW(1.9);
  const lower=ramp(p,.04,.36),rotate=ramp(p,.04,.24),fit=ramp(p,.38,.64),arrival=ramp(p,.66,.97);
  const z=55*(1-fit),rise=36*(1-lower);
  // A printed ground plan, almost invisible once the cabinet is occupied.
  for(let i=-64;i<=64;i+=16){
    line(g,[v.P([i,0,-49]),v.P([i,0,49])],'#cfcabd',.75);
    line(g,[v.P([-67,0,i*.76]),v.P([67,0,i*.76])],'#cfcabd',.75);
  }
  for(const x of [-40,40]) {
    const from=v.P([x,125,-18]),to=v.P([x,125+rise+8,-18]);
    if(lower<.98)line(g,[from,to],'#78766c',1.05,[4,5]);
  }
  for(const x of [-32,32]){
    box(v,[x-5,0,-24],[x+5,4,24],PAL.part,{layer:-4});
    box(v,[x-3.6,4,-4],[x+3.6,65,4],PAL.part,{layer:-3});
  }
  box(v,[-34,36,-3],[34,42,3],PAL.part,{layer:-2});
  box(v,[-48,63,-23],[48,68,24],PAL.part,{layer:-1});
  box(v,[-46,68,-22],[46,126,-19],PAL.part,{layer:-.8});
  box(v,[-46,68,-20],[-42,127,21],PAL.part,{layer:-.7});
  for(const x of [-41,40])box(v,[x-1,91,-19],[x+1,94,20],PAL.metal,{layer:-.2,lw:1.2});
  const shelfInk=active(ramp(p,.30,.42)*(1-ramp(p,.62,.69)));
  box(v,[-43,94,z-19],[43,97,z+21],shelfInk,{layer:.5});
  box(v,[42,68,-20],[46,127,21],PAL.part,{layer:5});
  for(const h of [73,120])cyl(v,[46,h,13],[46.8,h,13],1.5,PAL.metal,{layer:5.1,lw:1});
  roof(v,rise,(1-rotate)*-.28,active(1-ramp(p,.33,.4)));
  v.flush(g);
  if(assets.pin && p<.78){
    g.save();g.globalAlpha=1-ramp(p,.62,.78);const knot=v.P([46,120,13]);
    line(g,[knot,[555,knot[1]-12],[588,242]],'#605e54',1.1);
    g.strokeStyle=PAL.ink;g.lineWidth=1.2;ring(g,...knot,6);
    g.drawImage(assets.pin,570,150,94,94);ring(g,617,197,47);
    mark(g,617,140,'B–B','center');g.restore();
  }
  if(p<.58){
    g.save();g.globalAlpha=1-ramp(p,.30,.58);const roofTip=v.P([-42,141+rise,8]);
    line(g,[[roofTip[0]-35,roofTip[1]-5],[roofTip[0]-88,roofTip[1]-30],[roofTip[0]-144,roofTip[1]-30]],'#5f5d52',1);
    mark(g,roofTip[0]-144,roofTip[1]-37,'01 / A');g.restore();
  }
  if(arrival>0){
    const x=-83+32*arrival, zc=65-21*arrival;
    const foot=v.P([x,0,zc]);const s=v.s/5.7;
    g.save();g.globalAlpha=ramp(p,.66,.75);
    if(assets.reader)g.drawImage(assets.reader,foot[0]-192*s,foot[1]-674*s,420*s,740*s);
    book(v,x+21,97,zc-31);v.flush(g);g.restore();
  }
}
export function mountPlate(canvas,onUpdate) {
  const g=canvas.getContext('2d'),assets={};
  let progress=0,frame=0;
  function render(){
    frame=0;
    const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    const narrow=bounds.width/bounds.height<1.05;
    const left=narrow?151:0, viewWidth=narrow?530:710;
    const scale=Math.min(w/viewWidth,h/550);
    g.setTransform(scale,0,0,scale,(w-viewWidth*scale)/2-left*scale,(h-550*scale)/2);paint(g,progress,assets);
    canvas.dataset.progress=progress.toFixed(3);onUpdate(progress);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render);}
  for(const [key,src] of Object.entries({reader:'reader.webp',pin:'pin-detail.webp'})){
    const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{assets[key]=img;schedule();};img.src=new URL(src,import.meta.url);
  }
  new ResizeObserver(schedule).observe(canvas);schedule();
  return p=>{progress=clamp(p);schedule();};
}
