import assert from 'node:assert/strict';
import { performance, reachArm } from '../lib/performance.mjs';

const pose = performance({tilt:[[2,0],[8,3],[24,8],[40,8],[48,-4]],lid:[[10,1]]});
assert.equal(pose(-3).tilt,0);
assert.equal(pose(100).tilt,-4);
for (const frame of [24,28,32,40]) assert.equal(pose(frame).tilt,8);
for (let frame=2; frame<24; frame+=.1) assert.ok(pose(frame).tilt<=pose(frame+.1).tilt);
assert.equal(pose(31).lid,1);
assert.throws(()=>performance({x:[[0,1],[0,2]]}),/increasing/);
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for (const [target,upper,fore] of [[[7,4],6,4],[[0,0],5,5],[[0,0],7,4],[[40,20],6,4]]) {
  for (const bend of [-1,1]) {
    const {hand,elbow,reachable}=reachArm([0,0],target,upper,fore,bend);
    assert.ok(Math.abs(length([0,0],elbow)-upper)<1e-7);
    assert.ok(Math.abs(length(hand,elbow)-fore)<1e-7);
    if (reachable) assert.ok(length(hand,target)<1e-7);
  }
}
console.log('Pose holds, passing poses, reversals and both arm contacts passed.');
