import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticModel,validateModel,lift,validateAssemblyShot,samplePose} from '../lib/model.mjs';
test('assembly closes exactly and staggers separation',()=>{
 const model=validateModel(diagnosticModel());
 for(const p of model.parts){assert.equal(lift(0,p.delay),0);assert.equal(lift(1,p.delay),0);assert.ok(lift(.5,p.delay)>.9);}
 assert.ok(lift(.3,0)>lift(.3,.08));
});
test('malformed geometry cannot enter WebGL',()=>{
 for(const change of [m=>m.parts[0].position[1]=NaN,m=>m.parts[0].size[0]=-1,m=>m.parts[0].material.metalness=2,m=>m.parts.push(m.parts[0]),m=>m.parts[0].delay=.5,m=>m.parts[4].holes=[[0,0,-1]]]){
 const m=diagnosticModel();change(m);assert.throws(()=>validateModel(m));
 }
});

test('functional detail interpolates position and rotation independently', () => {
 const keys = [{at: .2, rotation: [0,0,0]}, {at: .4, position: [1,0,0]}, {at: .8, rotation: [0,0,3]}];
 validateAssemblyShot(diagnosticModel(), {explosion: false, camera: {elevation: -25, zoom: .72}, poses: {base: keys}});
 assert.deepEqual(samplePose(keys, 0, 'position'), [1,0,0]);
 assert.deepEqual(samplePose(keys, 1, 'rotation'), [0,0,3]);
 assert.ok(Math.abs(samplePose(keys, .5, 'rotation')[2] - 1.5) < 1e-9);
 assert.equal(samplePose(undefined, .5, 'position'), undefined);
 for (const shot of [{camera: {zoom: 0}}, {poses: {missing: keys}}, {poses: {base: [...keys].reverse()}}])
   assert.throws(() => validateAssemblyShot(diagnosticModel(), shot));
});
