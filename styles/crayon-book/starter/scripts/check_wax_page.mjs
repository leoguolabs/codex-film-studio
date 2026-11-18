// A wet sheet, its white reserve and a cut through the reserve must agree at
// arbitrary seek positions. Test the actual pixels, including the dry hold.
import assert from 'node:assert/strict';
import { createSheet } from '../lib/page.mjs';

const paint = createSheet();
const dry = {width: 1920, marks: []};
const reserved = {type: 'line', reserve: true, points: [[300,280],[800,280]], width: 22};
const carved = {type: 'line', reserve: true, carve: true, points: [[500,240],[500,320]], width: 12};
const wash = {bounds: [200,200,710,170], bands: 2, draw: [4,20]};
const page = {...dry, marks: [reserved, carved], wash};
function patch(scene, frame, x=200, y=200, width=800, height=200) {
  return paint(scene,frame).getContext('2d').getImageData(x,y,width,height).data;
}
const mean = a => {
  let sum=0;
  for(let j=0;j<a.length;j+=4)sum+=a[j];
  return sum/(a.length/4);
};
assert.deepEqual(patch(page,4),patch(dry,4));
const wet = patch(page,20);
assert.deepEqual(wet,patch(page,35));
assert.deepEqual(patch(page,6,800,320,20,10),patch(dry,6,800,320,20,10));
assert.ok(mean(patch(page,20,402,277,10,4))>mean(patch(page,20,496,277,6,4))+60);
assert.deepEqual(patch(page,20),wet);
assert.throws(()=>paint({...page,wash:{...wash,bands:0}},20),/bands/);
console.log('Dry reserve, local brush arrival, carved wax, settled hold and seeking passed.');
