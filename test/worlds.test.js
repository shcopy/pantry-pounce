import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,startGame,setMap,setInput,stepGame,snapshot,GOALS} from '../src/game.js';
import {WORLDS,worldFor,spawns,contains} from '../src/worlds.js';
import {CHARACTERS,PLAYABLE_CHARACTERS,characterId} from '../src/characters.js';

test('four maps with distinct geometry, safe spawns, and accessible food',()=>{
 assert.equal(Object.keys(WORLDS).length,4);
 const sizes=new Set();
 for(const [id,w] of Object.entries(WORLDS)){
  const g=createGame(id);sizes.add(w.halfX+"x"+w.halfZ);assert.ok(w.halfX*2>44&&w.halfZ*2>32);
  assert.ok(spawns(w).every(([x,z])=>!w.obstacles.some(o=>contains(o,x,z,.7))));
  assert.equal(g.food.filter(f=>f.kind==='treat').length,8);
  assert.ok(g.food.filter(f=>f.y>0).length>=4);
  assert.ok(g.food.filter(f=>f.y===0).every(f=>!w.obstacles.some(o=>contains(o,f.x,f.z,.9))));
 }
 assert.equal(sizes.size,4);
});
test('14 original profiles; server derives team from valid character',()=>{
 assert.equal(Object.keys(PLAYABLE_CHARACTERS).length,14);assert.equal(Object.keys(CHARACTERS).length,15);
 assert.equal(characterId('__proto__','__proto__'),'almond');
 assert.equal(characterId({toString:false},{}),'almond');
 const g=createGame();const p=addPlayer(g,'p','測試','cat',false,'pudding');assert.equal(p.role,'neutral');assert.equal(p.character,'pudding');const forbidden=addPlayer(g,'duck','npc','cat',false,'sunny');assert.equal(forbidden.character,'yuzu');
});
test('only host may change map before or after rounds',()=>{
 const g=createGame();addPlayer(g,'a','a','cat');addPlayer(g,'b','b','mouse');
 assert.equal(setMap(g,'b','yard'),false);assert.equal(setMap(g,'a','unknown'),false);
 assert.equal(setMap(g,'a','yard'),true);assert.equal(g.map,'yard');assert.ok(startGame(g,'a'));assert.equal(setMap(g,'a','den'),false);assert.equal(snapshot(g).map,'yard');
});
function match(id='kitchen'){const g=createGame(id),m=addPlayer(g,'m','m','mouse'),c=addPlayer(g,'c','c','cat'),n=addPlayer(g,'n','n','neutral');startGame(g,'m');return {g,m,c,n};}
test('jump reaches platform, lands, and drops to the floor',()=>{
 const {g,m}=match();const o=worldFor(g.map).obstacles.find(o=>o.type==='table');
 m.x=o.x;m.z=o.z+o.d/2+1.1;setInput(m,{x:0,z:-1,jump:true});
 for(let i=0;i<10;i++)stepGame(g,.05);
 setInput(m,{x:0,z:0,jump:false});for(let i=0;i<20;i++)stepGame(g,.05);
 assert.ok(m.grounded);assert.ok(Math.abs(m.y-o.h)<.001,JSON.stringify({y:m.y,z:m.z}));
 setInput(m,{x:1,z:0,jump:false});for(let i=0;i<28;i++)stepGame(g,.05);assert.equal(m.y,0);
});
test('holding jump does not repeat automatically',()=>{
 const {g,m}=match();setInput(m,{x:0,z:0,jump:true});
 for(let i=0;i<60;i++)stepGame(g,.05);
 assert.equal(m.y,0);assert.equal(m.grounded,true);
});
test('dog cannot collect cheese and treat refuels a spent skill',()=>{
 const {g,n}=match();const cheese=g.food.find(f=>f.kind==='cheese'&&f.y===0),treat=g.food.find(f=>f.kind==='treat');
 n.x=cheese.x;n.z=cheese.z;stepGame(g,.05);assert.equal(n.score,0);
 n.skillCooldown=8;n.x=treat.x;n.z=treat.z;stepGame(g,.05);assert.equal(treat.active,false);assert.ok(n.skillCooldown<4);
});
test('cat cannot tag mice on a different vertical level',()=>{
 const {g,m,c}=match();c.x=m.x;c.z=m.z;m.y=2.5;m.grounded=false;m.vy=0;stepGame(g,.05);assert.equal(g.catScore,0);
});
test('eight-player AI simulations complete without invalid positions',()=>{
 for(const id of Object.keys(WORLDS)){
  const g=createGame(id);addPlayer(g,'host','host','mouse');for(const [i,role] of ['mouse','mouse','mouse','cat','cat','neutral','neutral'].entries())addPlayer(g,'bot'+i,'bot',role,true);
  assert.ok(startGame(g,'host'));
  for(let i=0;i<3600&&g.phase==='playing';i++)stepGame(g,.05);
  assert.ok(g.players.every(p=>[p.x,p.y,p.z].every(Number.isFinite)));
  assert.ok(g.mouseScore+g.neutralScore+g.catScore>0);assert.equal(g.phase,'ended');
 }
});
