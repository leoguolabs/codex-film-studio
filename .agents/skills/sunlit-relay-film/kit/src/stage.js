import * as THREE from 'three';
import {card, rbox} from './world.js';
import {canvas, COL, txt, SANS, MONO, grain} from './cards.js';
import {makeMonster} from './voxel.js';
export {THREE, COL, txt, SANS, MONO, grain};
export const v=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=x=>Math.max(0,Math.min(1,x));
export const progress=(t,a,b)=>clamp((t-a)/(b-a));
export function smooth(x){return x*x*(3-2*x);}
export function block(parent,w,h,d,color,x,y,z,r=.002){
  const mesh=new THREE.Mesh(rbox(w,h,d,Math.min(r,w/2,h/2,d/2)),new THREE.MeshStandardMaterial({color,roughness:.7}));
  mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function plate(world,w,d,x,z,draw,h=.006){
  const W=Math.round(w*1000),H=Math.round(d*1000),[cv,c]=canvas(W,H,3);
  draw(c,W,H);const group=card(world,cv,w,d,h);
  group.position.set(x,0,z);world.scene.add(group);
  group.repaint=(fn)=>{c.clearRect(0,0,W,H);fn(c,W,H);group.userData.redraw();};
  return group;
}
export function actor(world,rows,palette,cell=.007){
  const cells=[];
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{if(palette[key])cells.push([i,j,palette[key]]);}));
  const toy=makeMonster({w:Math.max(...rows.map(r=>r.length)),h:rows.length,cells},cell);
  world.scene.add(toy.root);return toy;
}
export function trail(world,points,color){
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>v(x,.0014,z)),false,'centripetal');
  const count=Math.ceil(curve.getLength()/.024)+1;
  const pins=new THREE.InstancedMesh(new THREE.CylinderGeometry(.006,.006,.0016,16),new THREE.MeshStandardMaterial({color}),count);
  const matrix=new THREE.Matrix4();
  for(let i=0;i<count;i++)pins.setMatrixAt(i,matrix.makeTranslation(...curve.getPointAt(i/(count-1)).toArray()));
  world.scene.add(pins);return curve;
}
export function impact(world,color){
  const mesh=new THREE.Mesh(new THREE.RingGeometry(.91,1,64),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
  mesh.rotation.x=-Math.PI/2;world.scene.add(mesh);
  return (dt,x,y,z,r=.11)=>{mesh.visible=dt>=0&&dt<.60;if(!mesh.visible)return;const u=dt/.60;mesh.position.set(x,y+.0008,z);mesh.scale.setScalar(.009+(1-(1-u)**2)*r);mesh.material.opacity=(1-u)**1.7*.68;};
}
export function print(c,text,x,y,size,opt={}){
 txt(c,text,x,y,{size,wt:opt.weight||650,font:opt.mono?MONO:SANS,col:opt.color||COL.ink,align:opt.align||'left',ls:opt.spacing||0});
}
