import test from 'node:test';
import assert from 'node:assert/strict';
import {pathPoint,pathPrefix} from '../lib/motion.mjs';
import {prism} from '../lib/atlas.mjs';

test('route tip crosses the actual shared corner at travelled distance',()=>{
 const p=[[0,0],[3,0],[3,0],[3,4]];
 assert.deepEqual(pathPoint(p,3/7),[3,0]);
 assert.deepEqual(pathPrefix(p,5/7),[[0,0],[3,0],[3,2]]);
 assert.deepEqual(pathPoint(p,1),p.at(-1));
 assert.deepEqual(pathPoint([[1,2],[1,2]],.8),[1,2]);
});

test('both face windings extrude the same visible edge',()=>{
 const face=[[0,0],[2,3],[-2,3]];
 const draw=points=>{
   const paths=[];let path;
   const c={beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},closePath(){},fill(){paths.push(path);}};
   prism(c,{points,extrusion:[0,3]});return paths;
 };
 for(const p of [face,[...face].reverse()]){
   const paths=draw(p);assert.deepEqual(paths.at(-1),p);
   assert.equal(paths.length,2);assert.ok(paths[0].some(([x,y])=>x===2 && y===6));
 }
});
