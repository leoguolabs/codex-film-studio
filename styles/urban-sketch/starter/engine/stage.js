import * as pen from './pen.js';
export * from './pen.js';
export const phase=(t,start,end)=>pen.clamp((t-start)/(end-start));
export const ease=(t,a,b)=>pen.ss(phase(t,a,b));
function canvas(w,h,fill){
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  if(fill){ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);}
  return ctx;
}
export function cameraPath(keys,t){
  const end=keys.findIndex(k=>k[0]>t);
  if(end<0){const [,cx,cy,z,rot=0]=keys.at(-1);return {cx,cy,z,rot};}
  const a=keys[Math.max(0,end-1)],b=keys[end];
  const u=end===0?0:ease(t,a[0],b[0]);
  const [cx,cy,z,rot]=[1,2,3,4].map(i=>pen.lerp(a[i]??0,b[i]??0,u));
  return {cx,cy,z,rot};
}
export async function stage(film,screen){
  await Promise.all([document.fonts.load('40px Caveat'),document.fonts.load('40px Reenie')]);
  const W=film.W,H=film.H,win=[0,film.duration];
  const pigment=canvas(W,H,'white'),ink=canvas(W,H),time=canvas(W,H,'white');
  time.globalCompositeOperation='darken';
  let seed=41;
  const marks=[];
  const api={W,H,pigment,ink,
    line(points,o={}){
      const st=pen.penStroke(points,{seed:seed++,gap:.45,smooth:false,...o});
      const at=o.at??0, duration=o.dur??.16;
      pen.rasterPen(ink,time,st,at,duration,win);
      marks.push([at,duration,Math.round(st.L)]);
    },
    wash(points,color,o={}){pen.wash(pigment,points,typeof color==='string'?pen.hex(color):color,{seed:seed++,dx:2,dy:1,...o});},
    clear(points){
      pen.reserve(pigment,points,1,0);
      ink.save();ink.globalCompositeOperation='destination-out';ink.fillStyle='#fff';
      ink.beginPath();points.forEach(([x,y],i)=>i?ink.lineTo(x,y):ink.moveTo(x,y));ink.closePath();ink.fill();ink.restore();
      time.save();time.globalCompositeOperation='source-over';pen.reserve(time,points,1,0);time.restore();
    }
  };
  film.paint(api);
  if(film.edge){
    const random=pen.rng(212),mask=canvas(W,H),dist=film.edge;
    mask.fillStyle='white';
    for(let y=0;y<H;y+=5)for(let x=0;x<W;x+=5){if(dist(x,y)<0)mask.fillRect(x,y,5,5);}
    for(let i=0;i<W*H/78;i++){
      const x=random()*W,y=random()*H,m=dist(x,y);
      if(m>0&&m<63&&random()<.48*(1-m/63))pen.dab(mask,x,y,3+8*random(),6*random(),[255,255,255],.95,i);
    }
    pigment.drawImage(mask.canvas,0,0);ink.save();ink.globalCompositeOperation='destination-out';ink.drawImage(mask.canvas,0,0);ink.restore();
    for(let i=0;i<W*H/120;i++){
      const x=random()*W,y=random()*H,m=dist(x,y);
      if(m<0&&m> -60&&random()<.65*(1+m/60))pen.dab(pigment,x,y,4+random()*10,random()*6,film.spatter??[140,154,122],.35,i);
    }
  }
  function pack(ctx,channel){
    const rgba=ctx.getImageData(0,0,W,H).data,out=new Uint8Array(W*H*4);
    for(let i=0;i<out.length;i+=4){out[i]=rgba[i+channel];out[i+3]=255;}
    return out;
  }
  const gw=Math.ceil(W/9),gh=Math.ceil(H/9);
  const arr=pen.arrivalField(W,H,gw,gh,film.sources,{amp:film.wetNoise??120});
  const gpu=document.createElement('canvas');gpu.width=screen.width;gpu.height=screen.height;
  const drawPage=pen.compositor(gpu,{W,H,color:pigment.canvas,ink:pack(ink,3),time:pack(time,0),arr,gw,gh,winA:win,winB:win});
  const ctx=screen.getContext('2d',{alpha:false});
  const tile=canvas(240,240),pixels=tile.createImageData(240,240),r=pen.rng(161);
  for(let i=0;i<pixels.data.length;i+=4){
    const shade=255-Math.floor(r()**3*17);pixels.data.set([shade,shade,shade,255],i);
  }
  tile.putImageData(pixels,0,0);const tooth=ctx.createPattern(tile.canvas,'repeat');
  return {marks,draw(t){
    const cam=film.camera(t),z=cam.z*screen.width/1920;
    drawPage({...cam,z},t);
    ctx.resetTransform();ctx.globalCompositeOperation='source-over';ctx.drawImage(gpu,0,0);
    ctx.save();ctx.translate(screen.width/2,screen.height/2);ctx.scale(z,z);ctx.rotate(cam.rot??0);ctx.translate(-cam.cx,-cam.cy);
    const wet=(x,y)=>pen.ss((t-pen.sampleField(arr,W,H,gw,gh,x,y))/.45);
    film.action(ctx,t,{wet,cam});
    ctx.globalCompositeOperation='multiply';ctx.fillStyle=tooth;
    ctx.fillRect(cam.cx-1800/z,cam.cy-1200/z,3600/z,2400/z);ctx.restore();
  }};
}
