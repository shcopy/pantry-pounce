import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,startGame,stepGame,activateEvent,snapshot,setInput} from '../src/game.js';
import {SPECIALS,WARNING,FADE,siteAt,sugarAngle} from '../src/specials.js';
import {worldFor} from '../src/worlds.js';
import {buildSpecialLayer} from '../src/eventModels.js';
import {disposeSceneObject} from '../src/scene.js';
import {stageFrame} from '../src/camera.js';
import * as T from 'three';

function start(id){
 const g=createGame(id),p=addPlayer(g,'a','a','mouse');
 addPlayer(g,'b','b','cat');startGame(g,'a');
 const spec=SPECIALS[id];assert.ok(activateEvent(g,spec.kind));
 [p.x,p.z]=spec.centers[0];return {g,p,spec};
}
for(const [id,s] of Object.entries(SPECIALS)){
 test(id+' sites use shared world coordinates and open on the second scheduled event',()=>{
  const {g,p}=start(id),world=worldFor(id);
  assert.equal(siteAt(g,p),-1);assert.equal(activateEvent(g,id==='yard'?'vault':'spray'),false);
  for(const [x,z] of s.centers){
   assert.ok(Math.abs(x)+s.radius<world.halfX&&Math.abs(z)+s.radius<world.halfZ);
   for(const o of world.obstacles){
    const d=Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w*.5),Math.max(0,Math.abs(z-o.z)-o.d*.5));
    assert.ok(d>=s.radius,JSON.stringify([x,z,o.x,o.z,d]));
   }
  }
  g.eventClock=.02;stepGame(g,.05);assert.equal(g.event.kind,'chest');
  for(let i=0;i<271;i++)stepGame(g,.1);
  const live=snapshot(g);assert.equal(live.event.kind,s.kind);
  assert.equal(live.event.taken,0);assert.equal(live.eventDeck,undefined);
  g.event.remaining=FADE-.01;assert.equal(siteAt(g,p),-1);
  stepGame(g,.1);assert.ok(live.event.remaining>14);
 });
 test(id+' scene and the shared event clock stay aligned in all stages',()=>{
  const {g}=start(id);const layer=buildSpecialLayer(id);
  for(const elapsed of [.1,WARNING+.2,4.7,14.71]){
   g.event.remaining=g.event.duration-elapsed;
   layer.update(snapshot(g));layer.root.updateMatrixWorld(true);
   assert.ok(layer.root.visible);assert.equal(layer.root.children.length,5);
   layer.root.children.forEach((q,i)=>{
    assert.deepEqual([q.position.x,q.position.z],s.centers[i]);
    assert.equal(q.children[0].visible,elapsed>=WARNING);
   });
   layer.root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
  }
  g.event.taken=1;layer.update(g);assert.equal(layer.root.children[0].visible,false);
  g.event=null;layer.update(g);assert.equal(layer.root.visible,false);
  disposeSceneObject(layer.root);
  for(const aspect of [.46,.58,1.2,1.78,2.24]){
   const {position,target}=stageFrame(id,aspect),cam=new T.PerspectiveCamera(46,aspect,.1,220);
   cam.position.set(...position);cam.lookAt(...target);cam.updateMatrixWorld();
   const center=new T.Vector3(0,1.5,s.centers[0][1]).project(cam);
   assert.ok(Math.abs(center.y)<.48&&Math.abs(center.x)<.3);
  }
 });
}
test('pink potion slows contact, not airborne or protected players',()=>{
 const {g,p}=start('kitchen');g.event.remaining=11;p.shield=1;stepGame(g,.05);
 assert.equal(p.slow,0);p.shield=0;setInput(p,{x:0,z:0,jump:true});stepGame(g,.05);assert.equal(p.slow,0);
 Object.assign(p,{grounded:true,y:0,vy:0});stepGame(g,.05);assert.ok(p.slow>0);
});
test('fountain launches once, then waits for cooldown',()=>{
 const {g,p}=start('yard');g.event.remaining=10;stepGame(g,.05);
 assert.ok(p.vy>12&&!p.grounded);
 for(let i=0;i<36;i++)stepGame(g,.05);
 assert.equal(p.y,0);assert.ok(p.siteCooldown>0&&p.grounded);
});
test('moon chest is awarded once per site to any team and resets on the next event',()=>{
 const {g,p,spec}=start('den');g.event.remaining=10;stepGame(g,.05);
 assert.equal(g.event.taken,1);assert.equal(p.score,3);
 stepGame(g,.05);assert.equal(p.score,3);
 const cat=g.players[1];[cat.x,cat.z]=spec.centers[2];stepGame(g,.05);
 assert.equal(g.event.taken,5);assert.equal(g.catScore,3);
 activateEvent(g,'vault');assert.equal(g.event.taken,0);
});
test('candy collisions use the rotating bar, not the entire warning circle',()=>{
 const {g,p,spec}=start('alley');g.event.remaining=11;
 const [x,z]=spec.centers[0],a=sugarAngle(g.event,0);
 p.x=x+2*Math.sin(a);p.z=z+2*Math.cos(a);assert.equal(siteAt(g,p),-1);
 p.x=x+2*Math.cos(a);p.z=z-2*Math.sin(a);assert.equal(siteAt(g,p),0);
 stepGame(g,.02);assert.ok(p.slip>0);const before=p.z;
 stepGame(g,.05);assert.notEqual(p.z,before);
});
