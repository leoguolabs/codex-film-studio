let ZL=1;
const tau=2*Math.PI;
function group(x,y,s,draw) {out('<g transform="translate('+x+' '+y+') scale('+s+')">');draw();out('</g>');}
function plate(x,y,w,h,fill=C.cream) {shadow(R(x,y,w,h,3),5,6);shape(R(x,y,w,h,3),fill,2.8);}
function machineName(x,y,n,primary,secondary,active=true,size=36) {
  if(ZL<.28)return;
  const w1=tw(primary,size,850,FONT.en), w2=tw(secondary,size*.73,700,FONT.sans);
  const h=size*1.45;
  shape(E(x+h*.43,y+h*.5,h*.40),active?C.sun:C.wallD,2.6);
  txt(x+h*.43,y+h*.72,n,size*.82,{anchor:'middle'});
  x+=h; plate(x,y,w1+w2+size*1.45,h);
  txt(x+size*.28,y+h*.76,primary,size);
  const split=x+w1+size*.64; line([[split,y+8],[split,y+h-8]],1.8);
  txt(split+size*.28,y+h*.72,secondary,size*.73,{fam:FONT.sans});
}
function cameraKeys(keys,t) {
  const j=keys.findIndex(k=>k[0]>t);const a=keys[j<0?keys.length-1:Math.max(0,j-1)],b=keys[j<0?keys.length-1:j];
  const u=a===b?0:ss(seg(t,a[0],b[0]));return {x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u),z:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u))};
}
function carrier(x1,x2,y,t,scale=1) {
  belt([x1,y],[x2,y],scale);
  if(ZL<.3)return;
  const ang=t*7, r=4.8*scale;
  for(let x=x1+8;x<=x2-6;x+=32*scale){line([[x-r*Math.cos(ang),y-r*Math.sin(ang)],[x+r*Math.cos(ang),y+r*Math.sin(ang)]],1.45);}
}
// Project existing world geometry through a circular inspection glass. Draw
// the selected mechanism at the same time as the main scene.
function inspectionWindow(cx,cy,radius,focus,zoom,draw) {
  if(!(radius>0 && zoom>0))throw new RangeError('Positive inspection radius and zoom required');
  const clip='inspection-'+UID++, savedZoom=ZL, savedWeight=KS;
  out('<defs><clipPath id="'+clip+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+radius+'"/></clipPath></defs>');
  shape(E(cx,cy,radius+10),C.sun,3);
  out('<g clip-path="url(#'+clip+')">');
  fillOnly(R(cx-radius,cy-radius,2*radius,2*radius),C.wall);
  out('<g transform="translate('+cx+' '+cy+') scale('+zoom+') translate('+(-focus[0])+' '+(-focus[1])+')">');
  ZL=zoom; KS=zoom**-.65;
  try{draw();}finally{ZL=savedZoom;KS=savedWeight;out('</g></g>');}
  shape(E(cx,cy,radius),null,2);
}
function captionTicket(t) {
  const c=CUES.cues.find(k=>t>=k.start&&t<Math.min(k.end,k.speech_end+.32)); if(!c)return;
  const lines=Array.isArray(c.caption)?c.caption:[c.text];const fs=34;
  const w=Math.max(...lines.map(l=>tw(l,fs,700,FONT.sans)))+130;
  const h=lines.length>1?106:84;
  const onset=eo(seg(t,c.start,c.start+.16)),end=ei(seg(t,c.speech_end+.18,c.speech_end+.34));
  const y=1039-h+24*(1-onset+end),x=c.side==='right'?1865-w:54;
  out('<g opacity="'+Math.min(onset,1-end)+'">');plate(x,y,w,h);
  fillOnly(R(x+2,y+2,67,h-4),c.station?C.sun:C.red);
  line([[x+70,y+5],[x+70,y+h-5]],2,C.ink,'stroke-dasharray="5 5"');
  shape(E(x+35,y+h/2,20),C.cream,2.4);
  if(c.station)txt(x+35,y+h/2+10,String(c.station),30,{anchor:'middle'});
  else{line([[x+35,y+h/2-12],[x+35,y+h/2],[x+45,y+h/2+4]],2.8);}
  lines.forEach((s,i)=>txt(x+91,y+(lines.length>1?43+i*40:54),s,fs,{fam:FONT.sans,w:700})); out('</g>');
}
function svgAt(frame) {
  S.length=0; UID=0;const t=frame/24,cam=camera(t);
  out('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="'+C.paper+'"/>');
  ZL=cam.z; KS=cam.z**-.65;
  out('<g transform="translate(960 540) scale('+cam.z+') translate('+(-cam.x)+' '+(-cam.y)+')">');
  world(t);out('</g>');ZL=1;KS=1;overlay(t);captionTicket(t);out('</svg>');return S.join('');
}
