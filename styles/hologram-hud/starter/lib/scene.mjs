import {projectHudPoint,scanEdge,scanState} from './projection.mjs';
import {ease, renderMaterialLayers} from '../tools/runtime/layers.mjs';

function wireframe(ctx, layer, state) {
  const {vertices, edges, yaw = 0, yawTo = yaw, pitch = .25} = layer;
  if (!vertices?.length || !Array.isArray(edges) ||
      !vertices.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)))
    throw Error('wireframe needs finite [x,y,z] vertices and indexed edges');
  const angle = yaw + (yawTo - yaw) * ease(state.progress);
  const origin=layer.origin??[0,0,0];
  if(!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)) throw Error('wireframe.origin needs a 3D translation');
  const world=vertices.map(p=>p.map((v,i)=>v+origin[i]));
  const project=p=>projectHudPoint(p,angle,pitch);
  const points=world.map(project);
  let min=Infinity,max=-Infinity;
  for(const p of points){min=Math.min(min,p[2]);max=Math.max(max,p[2]);}
  const scan=layer.scan && typeof layer.scan==='object' ? scanState(layer.scan,state.localFrame) : null;
  if(scan && !scan.active)return;
  ctx.strokeStyle = ctx.shadowColor = layer.ink ?? state.profile.accent;
  ctx.shadowBlur = layer.glow ?? 4;
  ctx.lineWidth = layer.width ?? 2;
  const buckets=Array.from({length:12},()=>[]);
  const rim=[];
  for(const edge of edges){
    if(!Array.isArray(edge)||edge.length!==2||!edge.every(i=>Number.isInteger(i)&&i>=0&&i<points.length))
      throw Error('wireframe edge index outside vertex array');
    let [a,b]=edge.map(i=>points[i]);
    if(scan && !scan.complete){
      const [u,v]=edge.map(i=>world[i]);
      const visible=scanEdge(u,v,scan.axis,scan.cut,scan.reverse);
      if(!visible)continue;
      if(visible[0]!==u){a=project(visible[0]);rim.push(a);}
      if(visible[1]!==v){b=project(visible[1]);rim.push(b);}
    }
    const t=((a[2]+b[2])/2-min)/(max-min||1);
    buckets[Math.max(0,Math.min(11,Math.round(t*11)))].push([a,b]);
  }
  const strength=layer.opacity??1;
  if(!Number.isFinite(strength)||strength<0||strength>1)throw Error('wireframe.opacity must be in [0,1]');
  const opacity=ctx.globalAlpha*strength;
  for(let i=0;i<buckets.length;i++){
    if(!buckets[i].length)continue;
    ctx.globalAlpha=opacity*(.28+.72*i/11);
    ctx.beginPath();
    for(const [a,b] of buckets[i]){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);}
    ctx.stroke();
  }
  if(rim.length){
    ctx.globalAlpha=opacity;ctx.fillStyle=layer.scan.rimInk??'#d8ffff';ctx.shadowBlur=0;
    for(const [x,y] of rim){ctx.beginPath();ctx.arc(x,y,ctx.lineWidth*.8,0,2*Math.PI);ctx.fill();}
  }
  if (layer.scan === true) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const y = top + (bottom - top) * state.progress;
    const left = Math.min(...xs) - 8, right = Math.max(...xs) + 8;
    ctx.shadowBlur = 0;
    ctx.globalAlpha = .12;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fillRect(left, y - 7, right - left, 14);
    ctx.globalAlpha = .9;
    ctx.fillRect(left, y, right - left, 1.5);
  }
}

function readout(ctx, layer) {
  const {width=380,height=150,title,value,unit='',detail=''}=layer;
  if(!title || value===undefined || !(width>0 && height>0))throw Error('readout needs a title, value and positive size');
  const pad=height*.10;
  ctx.fillStyle='#040d12ee';ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#315358';ctx.lineWidth=Math.max(1,height*.007);ctx.strokeRect(0,0,width,height);
  for(const [x,y,sx,sy] of [[0,0,1,1],[width,0,-1,1],[0,height,1,-1],[width,height,-1,-1]]){
    ctx.strokeStyle='#64a6b0';ctx.beginPath();ctx.moveTo(x+sx*pad*.62,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*pad*.62);ctx.stroke();
  }
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#c1e5e6';
  ctx.font=`${height*.125}px "Share Tech Mono"`;ctx.fillText(title,pad,height*.18,width-2*pad);
  ctx.fillStyle=layer.ink??'#e7b768';ctx.font=`${height*.50}px "Rajdhani"`;
  const string=String(value);ctx.fillText(string,pad,height*.52);
  const numberWidth=ctx.measureText(string).width;
  ctx.font=`${height*.15}px "Rajdhani"`;ctx.fillText(unit,pad+numberWidth+pad*.50,height*.61);
  ctx.strokeStyle='#715b3b';ctx.beginPath();ctx.moveTo(pad,height*.76);ctx.lineTo(width-pad,height*.76);ctx.stroke();
  ctx.fillStyle='#8bb7b7';ctx.font=`${height*.115}px "Rajdhani"`;ctx.fillText(detail,pad,height*.88,width-2*pad);
}

function draw(ctx, layer, state) {
  if (layer.type === 'wireframe') return wireframe(ctx, layer, state);
  if (layer.type === 'heading') {
    const {text,size=100,tracking=size*.14}=layer;
    if(typeof text!=='string'||!text||!Number.isFinite(size)||size<=0||!Number.isFinite(tracking)) throw Error('heading needs text, positive size and finite tracking');
    ctx.font=`${size}px "Rajdhani Light"`;ctx.fillStyle=layer.ink??'#c4e3e3';ctx.textAlign='left';
    let x=0;
    for(const letter of text){ctx.fillText(letter,x,0);x+=ctx.measureText(letter).width+tracking;}
    return;
  }
  if (layer.type === 'readout') return readout(ctx,layer);
  if (layer.type !== 'projector') throw Error(`Unknown HUD layer: ${layer.type}`);
  const {radius,squash=.19,divisions=0}=layer;
  if(!Number.isFinite(radius)||radius<=0||!Number.isFinite(squash)||squash<=0||
    !Number.isInteger(divisions)||divisions<0||divisions>720)throw Error('Invalid projector dimensions or division count');
  ctx.strokeStyle = layer.ink ?? state.profile.accent;
  for (const ratio of [1, .94, .62]) {
    ctx.globalAlpha = ratio === .94 ? .55 : .25;
    ctx.beginPath();ctx.ellipse(0,0,radius*ratio,radius*ratio*squash,0,0,2*Math.PI);ctx.stroke();
  }
  ctx.globalAlpha=.52;ctx.beginPath();
  for(let i=0;i<divisions;i++) {
    const a=2*Math.PI*i/divisions,inner=i%5===0?.968:.987;
    ctx.moveTo(inner*radius*Math.cos(a),inner*radius*squash*Math.sin(a));
    ctx.lineTo(radius*Math.cos(a),radius*squash*Math.sin(a));
  }
  ctx.stroke();
}

export function materialStudy() {
  const vertices = [], edges = [];
  for (const [y, radius] of [[-67,46], [-16,102], [52,76]]) {
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4, index = vertices.length;
      vertices.push([radius * Math.cos(angle), y, radius * Math.sin(angle)]);
      edges.push([index, index - i + (i + 1) % 8]);
      if (index >= 8) edges.push([index - 8, index]);
    }
  }
  return [{type: 'projector', x: 320, y: 250, radius: 150},
    {type: 'wireframe', x: 320, y: 152, vertices, edges, yaw: -.6, yawTo: .85, scan: true}];
}

export const drawStyle = (ctx, state) => renderMaterialLayers(ctx, state, materialStudy, draw);
