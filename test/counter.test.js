import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {addPlayer,createGame,startGame,setInput,stepGame,activateEvent} from '../src/game.js';
import {WORLDS,rearFaceZ,spawns} from '../src/worlds.js';
import {PLAYABLE_CHARACTERS} from '../src/characters.js';
import {buildCharacter,animateCharacter,disposeSceneObject} from '../src/scene.js';
const face=rearFaceZ(WORLDS.kitchen);
function trial(character,bot=false){
 const g=createGame('kitchen');
 addPlayer(g,'host','a','cat');
 addPlayer(g,'second','b','mouse');
 const p=addPlayer(g,'player','test','mouse',bot,character);
 startGame(g,'host');
 Object.assign(p,{x:-6.4,z:-17});
 return {p,g};
}

test('rear kitchen doors stop all 14 avatars including animated tails, ears and noses',()=>{
 assert.ok(Math.abs(face+19.2825)<1e-6);
 for(const [id,c] of Object.entries(PLAYABLE_CHARACTERS)){
  const {g,p}=trial(id);
  setInput(p,{x:0,z:-1});
  for(let i=0;i<90;i++)stepGame(g,1/60);
  const stop=p.z;
  assert.ok(stop<-17.6&&stop>face,id+' can approach the doors');
  const avatar=buildCharacter(id,c.role),point=new T.Vector3();
  try{
   // Project the actual model onto the ground plane. The maximum radius covers every yaw.
   let reach=0;
   for(let i=0;i<18;i++){
    animateCharacter(avatar,{...p,grounded:i<12,dashLeft:i<6?.2:0},.5,.1,i*.21);
    avatar.updateMatrixWorld(true);
    avatar.userData.body.traverse(o=>{
     const a=o.geometry?.attributes.position;if(!a)return;
     for(let j=0;j<a.count;j++){
      point.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);
      reach=Math.max(reach,Math.hypot(point.x,point.z));
     }
    });
   }
   assert.ok(stop-reach>=face,id+' extends into the doors');
  }finally{disposeSceneObject(avatar);}
  setInput(p,{x:1,z:-1});
  for(let i=0;i<12;i++)stepGame(g,.05);
  assert.equal(p.z,stop);assert.ok(p.x>-5);
  setInput(p,{x:0,z:1});stepGame(g,.05);assert.ok(p.z>stop);
 }
});

test('no clipping above the worktop, during a dash, a forced slide or a boosted jump',()=>{
 for(const id of ['almond','yuzu','biscuit']){
  const {p,g}=trial(id);
  setInput(p,{x:0,z:-1});for(let i=0;i<12;i++)stepGame(g,.05);
  const stop=p.z;
  for(const x of [-25,-6.5,0,6.5,25]){
   Object.assign(p,{x,z:-17,dash:0,grounded:true,boost:3,item:'spring',itemHeld:false,skillCooldown:0,skillHeld:false});
   activateEvent(g,'rush');setInput(p,{x:0,z:-1,dash:true,skill:true,item:true});
   let high=0;
   for(let i=0;i<18;i++){
    stepGame(g,.1);high=Math.max(high,p.y);assert.ok(p.z>=stop);
   }
   assert.ok(high>3.5);assert.equal(p.z,stop);
   Object.assign(p,{z:stop+.15,slideX:0,slideZ:-1,slip:.5});stepGame(g,.1);assert.equal(p.z,stop);
  }
  Object.assign(p,{z:-19.5,stun:.45});stepGame(g,.05);assert.equal(p.z,stop);
 }
});

test('kitchen AI and reward placements avoid the counter while the other maps keep their original bounds',()=>{
 const {g,p}=trial('almond',true);
 g.food=[{id:1,x:p.x,z:face+.06,y:0,kind:'cheese',active:true}];
 for(let i=0;i<120;i++){stepGame(g,.05);assert.ok(p.z>=face+1.16);}
 assert.ok(spawns(WORLDS.kitchen).every(([,z])=>z>=face+1.57));
 assert.ok(createGame('kitchen').food.every(f=>f.z>=face+.95));
 for(const id of ['yard','alley','den'])assert.equal(rearFaceZ(WORLDS[id]),-WORLDS[id].halfZ);
});
