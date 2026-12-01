import {createCanvas, GlobalFonts, loadImage} from '@napi-rs/canvas';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {telestrator} from '../engine/ink.mjs';
import {broadcast} from '../engine/package.mjs';

const [sceneFile='scene.mjs',out='renders',first='0',last] = process.argv.slice(2);
for(const [file,family] of [['Barlow-Bold','ShowSans'],['Barlow-Medium','ShowSans'],['BarlowCondensed-SemiBold','ShowCond'],['BarlowCondensed-ExtraBoldItalic','ShowItalic'],['IBMPlexMono-Regular','ShowMono']]){
  GlobalFonts.registerFromPath(path.resolve('fonts',file+'.ttf'),family);
}
const scene=await import(pathToFileURL(path.resolve(sceneFile)));
const cv=createCanvas(1280,720), x=cv.getContext('2d'), ink=telestrator(x), tv=broadcast(x,ink);
const frames=new Map();
async function img(name){
  if(!frames.has(name)){
    if(frames.size>=20) frames.delete(frames.keys().next().value);
    frames.set(name,await loadImage(name));
  }
  return frames.get(name);
}
await fs.mkdir(out,{recursive:true});
for(let n=Number(first);n<Number(last??scene.frames);n++){
  x.save(); x.setTransform(2/3,0,0,2/3,0,0);tv.rect(0,0,1920,1080,'#0c1411');
  await scene.draw({x,ink,tv,img,t:n/30,n});x.restore();
  await fs.writeFile(path.join(out,String(n).padStart(5,'0')+'.jpg'),cv.toBuffer('image/jpeg',93));
}
