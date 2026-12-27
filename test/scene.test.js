import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildCharacter,buildRoom,animateCharacter,disposeSceneObject} from '../src/scene.js';
import {CHARACTERS} from '../src/characters.js';
import {WORLDS} from '../src/worlds.js';
import {followFrame,overviewFrame} from '../src/camera.js';

function finiteMeshes(root){
 let count=0;root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh){count++;assert.ok(o.geometry.attributes.position.count>0);assert.ok(o.matrixWorld.elements.every(Number.isFinite));const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)assert.ok(Number.isFinite(pos.getX(i))&&Number.isFinite(pos.getY(i))&&Number.isFinite(pos.getZ(i)));
 }});return count;
}
test('all playable and NPC original 3D character meshes renderable; idle, run, jump, dash animation transforms finite',()=>{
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
  room.traverse(o=>{if(o.isInstancedMesh){instances+=o.count;assert.ok(Number.isFinite(o.material.roughness)&&Number.isFinite(o.material.metalness));assert.ok(o.material.color.r+o.material.color.g+o.material.color.b>0);assert.ok(o.boundingSphere&&!Number.isNaN(o.boundingSphere.radius));}});
  assert.equal(instances,world.halfX*world.halfZ,id);
  const b=new T.Box3().setFromObject(room);assert.ok(b.min.x<=-world.halfX&&b.max.x>=world.halfX,id);assert.ok(b.min.z<=-world.halfZ&&b.max.z>=world.halfZ,id);
  disposeSceneObject(room);
 }
});

test('corner-follow camera keeps player in view across phones, desktops and wide mode',()=>{
 for(const world of Object.values(WORLDS))for(const aspect of [.48,.65,1,1.78,2.4])for(const wide of [false,true])for(const [x,z] of [[0,0],[-world.halfX+1,-world.halfZ+1],[-world.halfX+1,world.halfZ-1],[world.halfX-1,-world.halfZ+1],[world.halfX-1,world.halfZ-1]]){
  const frame=followFrame(world,{x,y:0,z},aspect,wide);
  const cam=new T.PerspectiveCamera(46,aspect,.1,220);cam.position.set(...Object.values(frame.position));cam.lookAt(...Object.values(frame.target));cam.updateMatrixWorld(true);
  const hero=new T.Vector3(x,1,z).project(cam);
  assert.ok(Math.abs(hero.x)<.75&&Math.abs(hero.y)<.75,JSON.stringify({aspect,wide,x,z,hero}));
 }
});

test('fairytale scene uses original nonblack textures and durable shared surface materials',()=>{
 for(const world of Object.values(WORLDS)){
  const room=buildRoom(world);let textured=0;
  room.traverse(o=>{if(o.isMesh&&o.material?.map){const map=o.material.map;assert.ok(map.isDataTexture);assert.equal(map.image.width,128);assert.equal(map.image.height,128);assert.ok(Number.isFinite(o.material.roughness));assert.ok(map.image.data[0]>150);textured++;}});
  assert.ok(textured>14,world.name);disposeSceneObject(room);
 }
});

test('orthographic god view contains every map corner on phones and desktops',()=>{
 for(const w of Object.values(WORLDS))for(const a of [.48,.65,1,1.78,2.4]){
  const f=overviewFrame(w,a),cam=new T.OrthographicCamera(f.left,f.right,f.top,f.bottom,.1,220);
  cam.position.set(0,100,.001);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  for(const [x,z] of [[-w.halfX,-w.halfZ],[w.halfX,-w.halfZ],[-w.halfX,w.halfZ],[w.halfX,w.halfZ]]){
   const p=new T.Vector3(x,0,z).project(cam);assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94);
  }
 }
});
