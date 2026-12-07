import {Board, setSize} from './render.js';
import {makePost} from './post.js';
import {octi, measure} from './geo.js';

export const clamp = x => Math.min(1, Math.max(0, x));
export function ease(x) { const u=clamp(x); return u*u*(3-2*u); }
export function camera(a,b,f) {
  const u=ease(f), lerp=(x,y)=>x+(y-x)*u;
  return {x:lerp(a[0],b[0]),y:lerp(a[1],b[1]),z:Math.exp(lerp(Math.log(a[2]),Math.log(b[2]))),r:lerp(a[3]||0,b[3]||0)};
}
export function blankBoard(x0,y0,x1,y1) {
  return {BOARD:{x0,y0,x1,y1,r:12,inset:3},TRACES:[],PADS:[],SILK:[],KEEP:[],LABELS:[],DESIG:[],VIAS:[],CLR:3.2};
}
export function trace(world,id,waypoints,width,options={}) {
  const pts=octi(waypoints), tr={id,pts,w:width,m:measure(pts),...options};
  world.TRACES.push(tr);return tr;
}
export function part(world,shape) {
  world.PADS.push(...(shape.pads||[]));world.SILK.push(...(shape.silk||[]));world.KEEP.push(...(shape.keep||[]));
  return shape;
}
export function label(world,id,text,x,y,cap,options={}) {
  world.LABELS.push({id,text,x,y,cap,sw:cap*.102,align:'center',...options});
}
export function caption(ctx,lines,width,height) {
  if(!lines?.length)return;
  const k=width/1280;ctx.save();ctx.scale(k,k);
  ctx.font='500 22px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const ws=lines.map(l=>ctx.measureText(l).width),w=Math.max(...ws)+46;
  const h=lines.length*27+17, y=height/k-27-h;
  ctx.fillStyle='rgba(5,17,12,.86)';ctx.fillRect((1280-w)/2,y,w,h);
  ctx.fillStyle='#f2eee1';lines.forEach((l,i)=>ctx.fillText(l,640,y+22+i*27));ctx.restore();
}
export function makeStage(canvas,worlds) {
  const w=canvas.width,h=canvas.height,factor=w/1280;setSize(w,h);
  const boards=worlds.map(world=>new Board(canvas,world,{unit:world.unit||2}));
  const ctx=canvas.getContext('2d'),post=makePost(w,h);
  return function draw(shot) {
    const view={...shot.cam,z:shot.cam.z*factor};
    boards[shot.board||0].frame(view,shot.state);
    post(ctx,{t:shot.state.t,dof:.48,motes:.58,px:shot.cam.x*.11,py:shot.cam.y*.11,...shot.post});
    if(shot.overlay)shot.overlay(ctx,w,h,view);
    ctx.setTransform(1,0,0,1,0,0);caption(ctx,shot.caption,w,h);
  };
}
