// Deterministic 1920 × 1080 world. The water plane is y=0; local y points up.
export const W=1920, H=1080;
export const clamp=x=>Math.max(0,Math.min(1,x));
export const lerp=(a,b,u)=>a+(b-a)*u;
export const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
export const fraction=x=>x-Math.floor(x);
export function snap(t,beat=.5,travel=.13){
  const i=Math.floor(t/beat), u=clamp((t-i*beat)/travel), k=1+2.35*(u-1)**3+1.35*(u-1)**2;
  return (i%2===0?1:-1)*(2*k-1);
}
export function project(c,x,y,z){
  const scale=c.f*H/Math.max(.03,z-(c.cz||0));
  return [W*.5+(x-c.cx)*scale-c.yaw*c.f*H,H*c.hor+(c.ch-y)*scale,scale];
}
const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
export function stage(){
 const layers=[canvas(),canvas(),canvas()], [front,mirror,light]=layers.map(c=>c.getContext('2d'));
 const gpu=canvas(), composite=window.SKY.make(gpu);
 let cam;
 function begin(c){
   cam=c;
   for(const ctx of [front,mirror,light]){ctx.resetTransform();ctx.clearRect(0,0,W,H);ctx.fillStyle='#000';ctx.strokeStyle='#000';}
 }
 function actor(x,y,z,scale,face,draw){
   const [px,wl,sc]=project(cam,x,0,z);
   for(const [ctx,side] of [[front,-1],[mirror,1]]){
     ctx.save();ctx.beginPath();ctx.rect(0,side===1?wl:0,W,side===1?H-wl:wl);ctx.clip();
     ctx.translate(px,wl+side*y*sc);ctx.scale(sc*scale*face,side*sc*scale);
     ctx.beginPath(); draw(ctx);ctx.restore();
   }
 }
 function ring(x,z,r,strength=1){
   if(r<=.001||strength<=.001)return;
   const [px,py,sc]=project(cam,x,0,z);
   const ry=Math.max(1,r*sc*cam.ch/Math.max(.03,z-(cam.cz||0)));
   for(const [ctx,dy,alpha] of [[mirror,2.4,.84],[light,0,.82]]){
     ctx.save();ctx.globalAlpha=clamp(strength*alpha);ctx.lineWidth=Math.max(1.2,Math.min(4,sc*.016));
     ctx.beginPath();ctx.ellipse(px,py+dy,r*sc,ry,0,0,2*Math.PI);ctx.stroke();ctx.restore();
   }
 }
 function bead(x,y,z,r,strength=1){
   if(y<0||strength<=0)return;
   const [px,py,sc]=project(cam,x,y,z);light.save();light.globalAlpha=clamp(strength);
   light.beginPath();light.ellipse(px,py,Math.max(.9,r*sc),Math.max(1.1,r*sc*1.25),0,0,2*Math.PI);light.fill();light.restore();
 }
 function finish(p){
   composite({T:p.time,hor:cam.hor*H,fpx:cam.f*H,yaw:cam.yaw,cx:cam.cx,ch:cam.ch,sunR:p.radius,
     ph:p.phase,pulse:p.pulse||0,flash:p.flash||0,rays:p.rays??1,sun:[p.sunX,p.sunY],vs:p.vertical||1.4},layers);
   return gpu;
 }
 return {begin,actor,ring,bead,finish,front,mirror,light};
}
export function path(ctx,d){ctx.fill(new Path2D(d))}
export function ellipse(ctx,x,y,rx,ry,rotation=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);ctx.fill()}
export function limb(ctx,points,width){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...points[0]);
 for(const p of points.slice(1))ctx.lineTo(...p);ctx.stroke();ctx.restore();
}
export function endCard(ctx,t,words,credit){
 ctx.save();ctx.fillStyle='#fff3e4';ctx.textBaseline='alphabetic';ctx.font='126px Anton';
 let x=104;
 for(const [word,at] of words){
   if(t>=at){ctx.fillText(word,x,839+9*(1-smooth((t-at)/.12)));}x+=ctx.measureText(word+' ').width;
 }
 if(credit&&t>=credit[1]){ctx.font='38px BarlowC';ctx.fillText(credit[0],107,909);}
 ctx.restore();
}

// Rigid deck, handheld prop and their contact points in the same metre-based space.
export function rigPoint({x=0,y=0,angle=0},px,py){
  const c=Math.cos(angle),s=Math.sin(angle);
  return [x+px*c-py*s,y+px*s+py*c];
}
export function rigSpace(ctx,{x=0,y=0,angle=0},draw){
  ctx.save();
  try { ctx.translate(x,y);ctx.rotate(angle);draw(); }
  finally {ctx.restore();}
}
export function pierced(ctx,outer,holes){
  const outline=new Path2D(outer);
  for(const hole of holes)outline.addPath(new Path2D(hole));
  ctx.fill(outline,'evenodd');
}
export function holdClock(t,start,end){
  return t<=start?t:t<end?start:t-(end-start);
}
export function hingedLimb(root,target,upper,lower,bend=1){
  if(!(upper>0 && lower>0))throw new RangeError('Limb lengths must be positive');
  const dx=target[0]-root[0],dy=target[1]-root[1],requested=Math.hypot(dx,dy);
  const ux=requested?dx/requested:1,uy=requested?dy/requested:0;
  const reach=Math.min(upper+lower,Math.max(Math.abs(upper-lower),requested));
  const along=reach?(upper*upper-lower*lower+reach*reach)/(2*reach):0;
  const side=Math.sqrt(Math.max(0,upper*upper-along*along))*Math.sign(bend||1);
  return [root,[root[0]+ux*along-uy*side,root[1]+uy*along+ux*side],
          [root[0]+ux*reach,root[1]+uy*reach]];
}
