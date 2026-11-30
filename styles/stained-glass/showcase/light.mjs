// Paint the surviving window glass once per pose. Scrolling moves the light, camera and cast image.
const parts = {
  silver: {box: [62,604,260,278], count: 18},
  copper: {box: [72,619,244,151], count: 16},
  dive: {count: 1},
};
const clamp = x => Math.max(0,Math.min(1,x));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => t*t*(3-2*t);
function sample(value, points) {
  for (let i=1;i<points.length;i++) {
    const [at,v]=points[i], [from,u]=points[i-1];
    if(value<=at) return mix(u,v,ease(clamp((value-from)/(at-from))));
  }
  return points.at(-1)[1];
}
function image(path) {
  const img=new Image(); img.src=new URL(path,import.meta.url);
  return img.decode().then(()=>img);
}
function surface(w,h) {const c=document.createElement('canvas'); c.width=w;c.height=h;return c;}
function glow(ctx,x,y,r,inside,outside) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inside);g.addColorStop(1,outside);
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function arch(ctx,x,bottom,w,h) {
  const a=w/2, spring=bottom-h+a*1.35;
  ctx.beginPath();ctx.moveTo(x-a,bottom);ctx.lineTo(x-a,spring);
  ctx.quadraticCurveTo(x-a,spring-a*.85,x,bottom-h);
  ctx.quadraticCurveTo(x+a,spring-a*.85,x+a,spring);ctx.lineTo(x+a,bottom);ctx.stroke();
}
function paintWall(ctx,w,h,x,y,span) {
  ctx.fillStyle='#10151a';ctx.fillRect(0,0,w,h);
  glow(ctx,x-.24*span,y-.28*h,h*.91,'#333e46','rgba(14,20,25,0)');
  glow(ctx,x+.37*span,y-.44*h,h*.78,'rgba(103,75,52,.48)','rgba(33,26,22,0)');
  const step=Math.max(36,h*.095);
  ctx.strokeStyle='rgba(7,9,12,.29)';ctx.lineWidth=1;
  for(let row=0;row*step<y;row++){
    const top=row*step;ctx.beginPath();ctx.moveTo(0,top);ctx.lineTo(w,top);ctx.stroke();
    for(let col=-1;col<w/(step*2.9);col++){
      const off=(col+(row%2)*.5)*step*2.9+Math.sin(col*7.1+row*19)*step*.21;
      ctx.beginPath();ctx.moveTo(off,top);ctx.lineTo(off+1,Math.min(y,top+step));ctx.stroke();
    }
  }
  for(let i=0;i<3;i++){
    ctx.lineWidth=i===1?2:1;ctx.strokeStyle=i===1?'rgba(196,162,111,.18)':'rgba(8,13,16,.55)';
    arch(ctx,x,y,span*(1.23+i*.034),h*(1.05+i*.012));
  }
}
function beam(ctx,x,y,footX,footY,width,early,energy) {
  ctx.save();ctx.globalCompositeOperation='screen';
  const rgb=early?'132,170,214':'229,167,86';
  const gradient=ctx.createLinearGradient(x,y,footX,footY);
  gradient.addColorStop(0,'rgba('+rgb+','+.145*energy+')');
  gradient.addColorStop(.58,'rgba('+rgb+','+.083*energy+')');
  gradient.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(x-width*.32,y);ctx.lineTo(x+width*.32,y);
  ctx.lineTo(footX+width*.91,footY);ctx.lineTo(footX-width*.65,footY);ctx.closePath();ctx.fill();
  for(let j=0;j<28;j++) {
    const v=((j*37)%97)/99, spread=Math.sin(j*67.13)*width*(.27+v*.34);
    ctx.fillStyle='rgba('+rgb+','+(.12+.20*((j*7)%13)/13)*energy+')';
    ctx.beginPath();ctx.arc(mix(x,footX,v)+spread,mix(y,footY,v),j%4===0?1.1:.62,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
function flagstones(ctx,w,h,y) {
  ctx.strokeStyle='rgba(11,13,14,.78)';ctx.lineWidth=1.5;
  const rows=[0,.075,.20,.39,.65,1];
  for(let j=0;j<rows.length-1;j++){
    const a=y+rows[j]*(h-y),b=y+rows[j+1]*(h-y);
    ctx.beginPath();ctx.moveTo(0,a);ctx.lineTo(w,a);ctx.stroke();
    const pitch=w*(.075+rows[j]*.10);
    for(let k=-2;k<w/pitch+1;k++){
      const x=(k+(j%2)*.5)*pitch;
      ctx.beginPath();ctx.moveTo(x,a);ctx.lineTo(x+(x-w*.68)*(b-a)/h*.88,b);ctx.stroke();
    }
  }
}
export async function mountLight(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas unavailable');
  const plates=await Promise.all(['dive','silver','copper'].map(async name=>{
    const base=await image(name+'-lancet.webp'), buf=surface(base.width,base.height);
    const brush=buf.getContext('2d');brush.drawImage(base,0,0);
    return {name,buf,brush,base,atlas:null,frame:0,...parts[name]};
  }));
  // Pose atlases are optional. The plates and the optical journey also work on a slow connection.
  for(const plate of plates.filter(p=>p.box))image(plate.name+'-poses.webp').then(a=>{plate.atlas=a;draw(last);}).catch(()=>{});
  let last=0;let wall=null,wallSize='';
  function draw(p) {
    last=p;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const narrow=w<740, dpr=Math.min(devicePixelRatio||1,1.65);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const cx=w*(narrow ? .51:.726),y=h*(narrow ? .56:.792);
    const baseH=Math.min(h*(narrow ? .429:.70),w*(narrow ? .92:.53));
    const span=baseH*1.21,wallKey=w+'x'+h;
    if(wallSize!==wallKey){wallSize=wallKey;wall=surface(Math.round(w),Math.round(h));paintWall(wall.getContext('2d'),w,h,cx,y,span);}
    ctx.drawImage(wall,0,0,w,h);
    const floor=sample(p,[[0,0],[.73,0],[1,1]]);
    const zoom=sample(p,[[0,1],[.13,1.04],[.35,1.43],[.48,1.42],[.67,1.33],[.76,1.18],[1,1.02]]);
    const cam=sample(p,[[0,0],[.39,0],[.66,-.325],[.75,-.30],[1,-.10]])*baseH;
    const builtY=y+baseH*(zoom-1)*.25-floor*baseH*(narrow ? .63:.94);
    const floorHeight=h-builtY;
    const floorFill=ctx.createLinearGradient(0,builtY,0,h);
    floorFill.addColorStop(0,'#323333');floorFill.addColorStop(.2,'#292a2c');floorFill.addColorStop(1,'#111922');
    ctx.fillStyle=floorFill;ctx.fillRect(0,builtY,w,floorHeight);
    const sun=sample(p,[[0,-.25],[.15,-.10],[.35,0],[.50,.045],[.70,.36],[1,.08]]);
    const silverFrame=Math.round(sample(p,[[0,0],[.14,0],[.36,9],[.46,10],[.66,17],[1,17]]));
    const copperFrame=Math.round(sample(p,[[0,0],[.41,0],[.52,2],[.72,15],[1,15]]));
    const sizes=[.78,1,.84], positions=[-.348,0,.36];
    for(const [i,plate] of plates.entries()) {
      const which=plate.name==='silver'?silverFrame:plate.name==='copper'?copperFrame:0;
      if(plate.atlas&&plate.frame!==which){
        const [px,py,pw,ph]=plate.box;
        plate.brush.drawImage(plate.atlas,(which%5)*pw,Math.floor(which/5)*ph,pw,ph,px,py,pw,ph);
        plate.frame=which;
      }
      const ph=baseH*sizes[i]*zoom,pw=ph*386/1044,x=cx+cam+positions[i]*baseH*zoom;
      const light=Math.exp(-((sun-positions[i])**2)/.09), top=builtY-ph;
      const strength=.48+.52*light;
      ctx.save();ctx.globalAlpha=strength;ctx.drawImage(plate.buf,x-pw/2,top,pw,ph);ctx.restore();
      ctx.save();ctx.beginPath();ctx.rect(0,builtY,w,floorHeight);ctx.clip();
      const cast=mix(.35,narrow ? .70:1.08,floor),skew=mix(-.15,sun*.62-.28,floor);
      ctx.translate(x-pw/2,builtY);ctx.transform(1,0,skew,-cast,-skew*ph,cast*ph);
      ctx.globalCompositeOperation='screen';ctx.globalAlpha=(.21+.40*floor)*strength;
      ctx.drawImage(plate.buf,0,0,pw,ph);ctx.restore();
      if(light>.09) beam(ctx,x,top+ph*.18,x+pw*(1.15-sun*1.5),builtY+ph*.39,pw,i===0||sun<.05,light*(1-floor*.65));
    }
    flagstones(ctx,w,h,builtY);
    const vign=ctx.createRadialGradient(cx,y*.63,baseH*.34,cx,y*.63,Math.max(w*.83,h));
    vign.addColorStop(0,'rgba(3,6,9,0)');vign.addColorStop(1,'rgba(3,6,9,.70)');ctx.fillStyle=vign;ctx.fillRect(0,0,w,h);
    canvas.dataset.silverFrame=silverFrame;canvas.dataset.copperFrame=copperFrame;
    canvas.dataset.light=p.toFixed(3);
  }
  draw(0);return draw;
}
