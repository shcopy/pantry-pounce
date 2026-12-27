import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stickVector,combineDirections} from '../src/controls.js';
test('analog stick has a dead zone, controls magnitude and supports every diagonal',()=>{
 assert.deepEqual(stickVector(2,1,40),{x:0,z:0});
 assert.ok(stickVector(20,0,40).x>0&&stickVector(20,0,40).x<1);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const p=stickVector(100*sx,100*sz,40);
  assert.ok(Math.abs(Math.hypot(p.x,p.z)-1)<1e-8);
  assert.equal(Math.sign(p.x),sx);assert.equal(Math.sign(p.z),sz);
 }
 assert.deepEqual(stickVector(0,0,40),{x:0,z:0});
 assert.deepEqual(stickVector(3,3,0),{x:0,z:0});
 const sum=combineDirections(1,1,{x:.8,z:.8});assert.ok(Math.abs(Math.hypot(sum.x,sum.z)-1)<1e-8);
 assert.deepEqual(combineDirections(0,0,{x:.4,z:.3}),{x:.4,z:.3});
});
