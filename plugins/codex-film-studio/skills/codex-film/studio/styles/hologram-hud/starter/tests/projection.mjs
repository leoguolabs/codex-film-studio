import test from 'node:test';
import assert from 'node:assert/strict';
import {scanEdge,scanState,projectHudPoint} from '../lib/projection.mjs';
test('swept plane reveals real crossings in either traversal direction',()=>{
 const a=[-2,1,0],b=[2,3,0];
 assert.deepEqual(scanEdge(a,b,0,0),[a,[0,2,0]]);
 assert.deepEqual(scanEdge(a,b,0,0,true),[[0,2,0],b]);
 assert.equal(scanEdge(a,b,0,-3),null);
 assert.deepEqual(scanEdge(a,b,0,3),[a,b]);
 const scan={axis:'x',range:[4,-4],startFrame:2,endFrame:10};
 assert.equal(scanState(scan,6).cut,0);assert.ok(scanState(scan,6).reverse);
 assert.ok(!scanState(scan,1).active);assert.ok(scanState(scan,10).complete);
 assert.throws(()=>scanState({...scan,endFrame:2},2));
});
test('rotating the lens keeps the model-space cut and leader on one point',()=>{
 const [cut]=scanEdge([0,2,0],[0,-2,2],1,0);
 assert.deepEqual(cut,[0,0,1]);assert.deepEqual(projectHudPoint(cut,0,0),[0,0,1]);
 const [x,y]=projectHudPoint(cut,Math.PI/2,0);assert.ok(Math.abs(x+1)<1e-12&&y===0);
});

test('a transient match cannot lock an instrument until the full dwell has elapsed',async()=>{
 const {firstStableFrame}=await import('../lib/projection.mjs');
 const config={target:10,tolerance:.12,holdFrames:3};
 assert.equal(firstStableFrame([11,10,9.8,10.1,10.0,9.91],config),5);
 assert.equal(firstStableFrame([10,10,11,10],config),null);
});
