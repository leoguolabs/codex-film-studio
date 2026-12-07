import {Iso, PAL, tri, clamp, ss, lerp, hash, ICON} from './iso.mjs';
export {Iso, PAL, tri};
export const W=1920,H=1080,FPS=24;
export function camera(keys,t) {
  const i=keys.findIndex(k=>k[0]>t);
  const a=keys[i<0?keys.length-1:Math.max(0,i-1)], b=i<0?a:keys[i];
  const f=a===b?0:ss(clamp((t-a[0])/(b[0]-a[0])));
  const [x,y,z]=[1,2,3].map(j=>lerp(a[j],b[j],f));
  return {x,y,z,k:Math.exp(lerp(Math.log(a[4]),Math.log(b[4]),f))};
}
export function backdrop(iso) {
  const g=iso.g;g.fillStyle=PAL.bg;g.fillRect(0,0,W,H);
  g.fillStyle='#d9cdb8';g.beginPath();
  for(let row=0;row<31;row++) for(let col=-1;col<32;col++){
    const x=col*68+(row%2)*34,y=row*39;g.moveTo(x+1.3,y);g.arc(x,y,1.3,0,2*Math.PI);
  }
  g.fill();
}
// The board is centred at the origin; land and water polygons are supplied by each production.
export function plinth(iso,side,bands,top) {
  const lo=-side/2;
  let bottom=-bands.reduce((n,b)=>n+b[0],0);
  const g=iso.g;
  if(iso.cam.k*side<3400){
    g.save();g.shadowColor='rgba(50,35,21,0.21)';g.shadowBlur=30;g.shadowOffsetY=20;
    iso.poly([[lo,lo],[-lo,lo],[-lo,-lo],[lo,-lo]].map(p=>iso.P(...p,bottom)),'#cbbea8');g.restore();
  }
  for(const [h,col] of bands){iso.box(lo,lo,bottom,side,side,h,col,{layer:-3,bias:bottom});bottom+=h;}
  iso.flat([[lo,lo],[-lo,lo],[-lo,-lo],[lo,-lo]],.02,top,{layer:-2});
}
// Sample a moving support in world coordinates. Its three corners can follow
// a carrier, tilt with a ramp or rise with a platform on the current frame.
export function surfacePoint(origin, uCorner, vCorner, u, v) {
  return origin.map((value, axis) =>
    value + (uCorner[axis] - value) * u + (vCorner[axis] - value) * v);
}
export function pathAt(points,u) {
  const ds=points.slice(1).map((p,i)=>Math.hypot(...p.map((v,j)=>v-points[i][j])));
  let d=clamp(u)*ds.reduce((a,b)=>a+b,0);
  for(let i=0;i<ds.length;i++){
    if(d<=ds[i]||i===ds.length-1)return points[i].map((v,j)=>lerp(v,points[i+1][j],clamp(d/(ds[i]||1))));
    d-=ds[i];
  }
  return points[0];
}
export function trace(iso,points,u,col=PAL.ink) {
  if(u<=0)return;
  const ds=points.slice(1).map((p,i)=>Math.hypot(...p.map((v,j)=>v-points[i][j])));
  let d=clamp(u)*ds.reduce((a,b)=>a+b,0), draw=[points[0]];
  for(let i=0;i<ds.length;i++){if(d<ds[i]){draw.push(pathAt(points,u));break;}draw.push(points[i+1]);d-=ds[i];}
  iso.line3(draw,col,2.6,{dash:[9,9],layer:0,depth:1000});
}
export function caption(g,cue,t){
  if(!cue)return;
  const rows=cue.caption||[cue.text];g.save();g.font='400 40px Jost';g.textAlign='left';g.textBaseline='middle';
  const tw=Math.max(...rows.map(v=>g.measureText(v).width)),w=tw+108,h=rows.length*47+23;
  if(w>W-80)throw new Error('Split caption at a natural phrase: '+cue.text);
  const x=(W-w)/2,y=H-h-48;
  const open=ss(clamp((t-cue.start)/.15))*ss(clamp((cue.end-t)/.10));
  g.beginPath();g.rect(x-5,y-5,(w+10)*open,h+10);g.clip();
  g.fillStyle=PAL.paper;g.strokeStyle=PAL.ink;g.lineWidth=2.5;
  g.beginPath();g.roundRect(x,y,w,h,9);g.fill();g.stroke();
  ICON.box(g,x+39,y+h/2,24,PAL.mustard);
  g.fillStyle=PAL.ink;rows.forEach((line,i)=>g.fillText(line,x+70,y+13+47*(i+.5)));
  g.restore();
}
