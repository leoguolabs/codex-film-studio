import {createCanvas} from '@napi-rs/canvas';
import fs from 'node:fs';
import {Wax,paperTexture,composite,W,H} from './material.mjs';
import {layers,polygon} from '../tools/runtime/layers.mjs';
import {createSheet,pageStudy} from './page.mjs';
import {leafStrips} from './book-motion.mjs';
import {rasterizeLeaf} from './leaf-raster.mjs';
let wax,paper,surface,paintSheet;
const textures=new Map();
const isOverlay = layer=>['text','image','face'].includes(layer.type);
function selectLayers(list, accept) {
  return list.flatMap(layer => {
    if (layer.type==='group') {const children=selectLayers(layer.layers??[],accept);return children.length?[{...layer,layers:children}]:[];}
    return accept(layer)?[layer]:[];
  });
}
export async function drawStyle(c,s){
  if(s.shot.page || s.shot.proof){
    const page=s.shot.proof?pageStudy():s.shot.page;
    paintSheet??=createSheet(s.profile);
    const sheet=paintSheet(page,s.localFrame);
    const width=page.width??1280, height=width*H/W;
    const camera=page.camera??{}, zoom=camera.zoom??1, x=camera.x??width/2, y=camera.y??height/2;
    if(![zoom,x,y].every(Number.isFinite)||zoom<1) throw Error('Invalid page camera');
    const scale=Math.max(s.plan.width/W,s.plan.height/H)*zoom;
    const cropWidth=s.plan.width/scale, cropHeight=s.plan.height/scale;
    const left=Math.max(0,Math.min(W-cropWidth,x*W/width-cropWidth/2));
    const top=Math.max(0,Math.min(H-cropHeight,y*H/height-cropHeight/2));
    c.drawImage(sheet,left,top,cropWidth,cropHeight,0,0,s.plan.width,s.plan.height);
    for(const layer of s.shot.layers??[]){
      if(layer.type==='page-turn'){
        drawLeaf(c,s,layer);
        continue;
      }
      await layers(c,{...s,shot:{...s.shot,layers:[layer]}},(ctx,overlay)=>{
        if(overlay.type!=='shape')throw Error('Unsupported page overlay: '+overlay.type);
        polygon(ctx,overlay.points,overlay.fill,overlay.stroke,overlay.width);
      });
    }
    return;
  }
  wax??=new Wax();Object.assign(wax,s.profile.wax||{});
  if(!paper){const bytes=fs.readFileSync(new URL('../materials/paper-relief.f32',import.meta.url));
    paper=paperTexture({reliefMap:new Float32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),...s.profile.paper});}
  surface??=createCanvas(W,H);
  wax.begin(s.frame);
  const shot=s.shot;
  // Wax uses a 1280×720 drawing space internally; its final surface is 1920×1080.
  await layers(c,{...s,shot:{...shot,layers:selectLayers(shot.layers,l=>l.type!=='page-turn'&&!isOverlay(l))}},(ctx,l)=>{
    const m=ctx.getTransform(),points=l.points.map(([x,y])=>[(m.a*x+m.c*y+m.e)*1280/s.plan.width,(m.b*x+m.d*y+m.f)*720/s.plan.height]);
    wax.reveal(l.id||JSON.stringify(l.points),l.reveal===false?1:s.progress,()=>wax.shape(points,l.fill,l.seed||1,true));
  });
  composite(wax,paper,surface);
  c.drawImage(surface,0,0,s.plan.width,s.plan.height);
  // Text/images are composited above the wax surface, never lost beneath it.
  await layers(c,{...s,shot:{...shot,layers:selectLayers(shot.layers,isOverlay)}},()=>{});
  for(const l of shot.layers.filter(l=>l.type==='page-turn')) drawLeaf(c,s,l);
}
function drawLeaf(c,s,l){
    const texture=file=>{if(!textures.has(file)){const image=s.assets.get(file);if(!image)throw Error(`Undeclared page image: ${file}`);const a=createCanvas(image.width,image.height),g=a.getContext('2d');g.drawImage(image,0,0);textures.set(file,g.getImageData(0,0,a.width,a.height));}return textures.get(file);};
    const start=l.start??0,end=l.end??(s.shot.end-s.shot.start);
    if(!(end>start))throw Error('Page turn needs an increasing local frame interval');
    const turn=Math.max(0,Math.min(1,(s.localFrame-start)/(end-start)));
    const strips=leafStrips(turn,l,{profile:l.profile||'rounded',curl:l.curl??1,segments:80});
    const data=rasterizeLeaf(strips,texture(l.frontFile),texture(l.backFile),{width:s.plan.width,height:s.plan.height,samples:1});
    const leaf=createCanvas(s.plan.width,s.plan.height),g=leaf.getContext('2d'),pixels=g.createImageData(leaf.width,leaf.height);pixels.data.set(data);g.putImageData(pixels,0,0);c.drawImage(leaf,0,0);
}
