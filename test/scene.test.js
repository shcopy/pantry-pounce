import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildCharacter,buildRoom,animateCharacter,disposeSceneObject} from '../src/scene.js';
import {CHARACTERS} from '../src/characters.js';
import {WORLDS} from '../src/worlds.js';

function finiteMeshes(root){
 let count=0;root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh){count++;assert.ok(o.geometry.attributes.position.count>0);assert.ok(o.matrixWorld.elements.every(Number.isFinite));const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)assert.ok(Number.isFinite(pos.getX(i))&&Number.isFinite(pos.getY(i))&&Number.isFinite(pos.getZ(i)));
 }});return count;
}
test('all 14 original 3D character meshes renderable; idle, run, jump, dash animation transforms finite',()=>{
 for(const [id,c] of Object.entries(CHARACTERS)){
  const model=buildCharacter(id,c.role),bounds=new T.Box3().setFromObject(model);
  assert.ok(bounds.max.y>1.1&&bounds.max.y<2.5,id);
  assert.ok(finiteMeshes(model)>17,id);
  const state={grounded:true,angle:Math.PI/2,dashLeft:0};animateCharacter(model,state,0,.05,0);
  for(let i=0;i<20;i++)animateCharacter(model,state,.3,.05,i*.05);
  assert.ok(model.userData.pace>.5);assert.equal(model.userData.trail.visible,false);
  animateCharacter(model,{grounded:false,angle:0,dashLeft:.2},.3,.05,1.5);assert.equal(model.userData.trail.visible,true);
  assert.ok(finiteMeshes(model)>17);disposeSceneObject(model);
 }
});
test('all four 3D world models construct with valid foreground and instanced tiled floors',()=>{
 for(const [id,world] of Object.entries(WORLDS)){
  const room=buildRoom(world);assert.ok(finiteMeshes(room)>50,id);let instances=0;
  room.traverse(o=>{if(o.isInstancedMesh)instances+=o.count;});
  assert.equal(instances,world.halfX*world.halfZ,id);
  const b=new T.Box3().setFromObject(room);assert.ok(b.min.x<=-world.halfX&&b.max.x>=world.halfX,id);assert.ok(b.min.z<=-world.halfZ&&b.max.z>=world.halfZ,id);
  disposeSceneObject(room);
 }
});
