import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,startGame,setInput,stepGame,activateEvent} from '../src/game.js';
import {PLAYABLE_CHARACTERS} from '../src/characters.js';
import {WORLDS,rearFaceZ,contains,spawns} from '../src/worlds.js';

function trial(map,id='almond'){
 const g=createGame(map);
 addPlayer(g,'a','A','mouse');
 addPlayer(g,'b','B','cat');
 const p=addPlayer(g,'c','C','mouse',false,id);
 assert.ok(startGame(g,'a'));
 // Isolate movement from tags, pickups and scheduled events.
 g.players=[p];g.food=[];g.eventClock=180;
 return {g,p};
}

for(const [map,w] of Object.entries(WORLDS)){
 test(map+' keeps every avatar in bounds for a complete lap with jumps, boosts and corner slides',()=>{
  for(const [id,c] of Object.entries(PLAYABLE_CHARACTERS)){
   const {g,p}=trial(map,id);
   const margin={mouse:1.16,cat:1.51,neutral:1.57}[c.role];
   const right=w.halfX-margin,front=w.halfZ-margin,back=rearFaceZ(w)+margin;
   Object.assign(p,{x:-right,z:back});
   for(const [x,z,tx,tz] of [[1,-1,right,back],[1,1,right,front],[-1,1,-right,front],[-1,-1,-right,back]]){
    activateEvent(g,'rush');
    Object.assign(p,{dash:0,item:'spring',itemHeld:false,boost:8});
    setInput(p,{x,z,dash:true,item:true});
    for(let i=0;i<160;i++){
     stepGame(g,.1);
     assert.ok(Math.abs(p.x)<=right&&p.z>=back&&p.z<=front,id+' outside perimeter');
     if(p.x===tx&&p.z===tz)break;
    }
    assert.deepEqual([p.x,p.z],[tx,tz],id+' stuck before the corner');
    Object.assign(p,{slip:.5,slideX:x/Math.SQRT2,slideZ:z/Math.SQRT2});
    for(let i=0;i<6;i++)stepGame(g,.1);
    assert.deepEqual([p.x,p.z],[tx,tz]);
   }
   setInput(p,{x:1,z:1});stepGame(g,.1);
   assert.ok(p.x>-right&&p.z>back,id+' stuck at the wall');
  }
 });

 test(map+' blocks ground dashes into every obstacle and keeps spawns and pickups clear',()=>{
  const {g,p}=trial(map);
  for(const o of w.obstacles){
   let attempts=0;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=o.x+dx*(o.w/2+1.26),z=o.z+dz*(o.d/2+1.26);
    if(Math.abs(x)>w.halfX-1.16||z<rearFaceZ(w)+1.16||z>w.halfZ-1.16||w.obstacles.some(b=>contains(b,x,z,.69)))continue;
    Object.assign(p,{x,z,dash:0,boost:1});
    activateEvent(g,'rush');setInput(p,{x:-dx,z:-dz,dash:true});
    for(let i=0;i<5;i++){
     stepGame(g,.1);
     assert.ok((p.x-o.x)*dx+(p.z-o.z)*dz>=(dx?o.w:o.d)/2+.68,o.type+' penetrated');
    }
    attempts++;
   }
   assert.ok(attempts>0,o.type);
  }
  const clear=(x,z)=>!w.obstacles.some(o=>contains(o,x,z,1.04));
  assert.ok(spawns(w).every(([x,z])=>clear(x,z)));
  const food=createGame(map).food;
  assert.equal(food.filter(f=>f.kind==='cheese').length,30);
  assert.ok(food.every(f=>f.y===0?clear(f.x,f.z):w.obstacles.some(o=>contains(o,f.x,f.z)&&o.h===f.y&&o.h<=2.1)));
 });
}

test('a regular jump cannot pass through the garden tree crowns',()=>{
 const {g,p}=trial('yard','chestnut');
 for(const o of WORLDS.yard.obstacles.filter(o=>o.type==='tree')){
  Object.assign(p,{x:o.x,z:o.z-o.d/2-1.2,jumpHeld:false,dash:0});
  setInput(p,{x:0,z:1,jump:true,dash:true});
  for(let i=0;i<35;i++){
   stepGame(g,.05);assert.ok(p.z<o.z-o.d/2);
  }
  assert.ok(p.grounded);
 }
});

test('a regular jump cannot enter the tall cupcakes or cones, but can land on a doughnut',()=>{
 const {g,p}=trial('alley','chestnut');
 for(const o of WORLDS.alley.obstacles.filter(o=>o.type!=='crate')){
  Object.assign(p,{x:o.x,z:o.z+o.d/2+1.2,jumpHeld:false,dash:0});
  setInput(p,{x:0,z:-1,jump:true,dash:true});
  for(let i=0;i<35;i++){
   stepGame(g,.05);assert.ok(p.z>o.z+o.d/2,o.type);
  }
  assert.ok(p.grounded);
 }
 const o=WORLDS.alley.obstacles.find(o=>o.type==='crate');
 Object.assign(p,{x:o.x,z:o.z+o.d/2+1.2,jumpHeld:false});
 setInput(p,{x:0,z:-1,jump:true});
 for(let i=0;i<10;i++)stepGame(g,.05);
 setInput(p,{x:0,z:0});
 for(let i=0;i<20;i++)stepGame(g,.05);
 assert.equal(p.y,o.h);
});
