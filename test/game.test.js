import {test} from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,removePlayer,startGame,stepGame,setInput,snapshot,LIMIT,HALF_X,ROUND_SECONDS,GOALS,POINTS,activateEvent,ITEMS} from '../src/game.js';
function match(){let g=createGame(),m=addPlayer(g,'m','鼠','mouse'),c=addPlayer(g,'c','貓','cat');assert.equal(startGame(g,'m'),true);return {g,m,c};}
test('room limit, roles, host transfer',()=>{let g=createGame();for(let i=0;i<LIMIT;i++)assert.ok(addPlayer(g,String(i),'name','mouse'));assert.equal(addPlayer(g,'extra','x','cat'),null);assert.equal(startGame(g,'0'),false);removePlayer(g,'0');assert.equal(g.host,'1');});
test('only host starts a match with both teams',()=>{let g=createGame();addPlayer(g,'a','a','cat');assert.equal(startGame(g,'a'),false);addPlayer(g,'b','b','mouse');assert.equal(startGame(g,'b'),false);assert.equal(startGame(g,'a'),true);});
test('input normalized and bounded movement',()=>{let {g,m}=match();setInput(m,{x:50,z:50,dash:true});assert.ok(Math.abs(Math.hypot(m.input.x,m.input.z)-1)<1e-8);m.x=HALF_X-.43;m.z=0;setInput(m,{x:1,z:0});stepGame(g,.1);assert.ok(m.x<=HALF_X-.43);});
test('mouse collects cheese and food respawns',()=>{let {g,m}=match(),f=g.food[0];m.x=f.x;m.z=f.z;stepGame(g,.05);assert.equal(g.mouseScore,1);assert.equal(f.active,false);m.x=-12;m.z=7;for(let i=0;i<125;i++)stepGame(g,.1);assert.equal(f.active,true);});
test('cat tags mouse once, stun prevents repeated score',()=>{let {g,m,c}=match();c.x=m.x;c.z=m.z;stepGame(g,.05);assert.equal(g.catScore,POINTS.tag);c.x=m.x;c.z=m.z;stepGame(g,.05);assert.equal(g.catScore,POINTS.tag);assert.ok(m.stun>0);});
test('round ends and host can reset',()=>{let {g}=match();g.time=.01;g.mouseScore=10;stepGame(g,.1);assert.equal(g.winner,'mouse');assert.equal(g.phase,'ended');assert.ok(startGame(g,'m'));assert.equal(g.mouseScore,0);assert.equal(g.time,180);assert.equal(snapshot(g).players[0].input,undefined);});

test('round has three minutes and reaching the old goals does not end it early',()=>{
 const {g}=match();assert.equal(ROUND_SECONDS,180);g.mouseScore=GOALS.mouse;g.catScore=GOALS.mouse+2;
 stepGame(g,.05);assert.equal(g.phase,'playing');assert.ok(g.time>179.9);
 for(let i=0;i<3599;i++)stepGame(g,.05);
 assert.equal(g.phase,'ended');assert.equal(g.time,0);assert.equal(g.winner,'cat');
 assert.ok(startGame(g,'m'));assert.equal(g.time,180);
});

test('dogs chase cats, not mice; mouse decoy counters a dog without a repeat exploit',()=>{
 const {g,m,c}=match();const d=addPlayer(g,'d','狗','neutral',false,'pudding');d.x=m.x;d.z=m.z;
 stepGame(g,.05);assert.equal(g.neutralScore,0);
 d.x=c.x;d.z=c.z;stepGame(g,.05);assert.equal(g.neutralScore,POINTS.dogTag);assert.ok(c.stun>0);
 setInput(m,{x:0,z:0,skill:true});stepGame(g,.05);const trap=g.food.find(f=>f.kind==='decoy'&&f.active);assert.ok(trap);
 d.x=trap.x;d.z=trap.z;d.y=trap.y;stepGame(g,.05);assert.ok(d.stun>0);assert.equal(g.mouseScore,POINTS.decoy);
 for(let i=0;i<10;i++)stepGame(g,.05);assert.equal(g.mouseScore,POINTS.decoy);assert.ok(m.skillCooldown>0);
});
test('duck chest event can be claimed by any team and awards only once',()=>{
 const {g,m,c}=match();assert.ok(activateEvent(g,'chest'));const chest=g.food.find(f=>f.kind==='chest');
 assert.ok(chest.active);assert.equal(g.duck.character,'sunny');c.x=chest.x;c.z=chest.z;c.y=0;stepGame(g,.05);
 assert.equal(g.catScore,POINTS.chest);assert.ok(Object.hasOwn(ITEMS,c.item));assert.equal(chest.active,false);
 stepGame(g,.05);assert.equal(g.catScore,POINTS.chest);
});
test('first timed event activates automatically and double-score event applies to pickups',()=>{
 const {g,m}=match();g.eventClock=.01;stepGame(g,.05);assert.equal(g.event.kind,'chest');assert.ok(g.food.some(f=>f.kind==='chest'));
 activateEvent(g,'double');const f=g.food.find(f=>f.kind==='cheese'&&f.y===0);m.x=f.x;m.z=f.z;
 stepGame(g,.05);assert.equal(g.mouseScore,2*POINTS.cheese);
});
test('mystery boxes refill one item slot and item use is edge-triggered',()=>{
 const {g,m}=match();const box=g.food.find(f=>f.kind==='box');assert.ok(box);m.x=box.x;m.z=box.z;stepGame(g,.05);
 assert.ok(Object.hasOwn(ITEMS,m.item));assert.equal(box.active,false);
 m.item='turbo';setInput(m,{x:0,z:0,item:true});stepGame(g,.05);assert.equal(m.item,null);assert.ok(m.boost>4);
 m.item='bubble';stepGame(g,.05);assert.equal(m.item,'bubble');
 setInput(m,{x:0,z:0,item:false});stepGame(g,.05);setInput(m,{x:0,z:0,item:true});stepGame(g,.05);assert.equal(m.item,null);assert.ok(m.shield>8);
});
test('banana peel slows opponents, bubble blocks one tag, spring jumps',()=>{
 const {g,m,c}=match();const d=addPlayer(g,'d','狗','neutral',false,'biscuit');
 m.item='banana';setInput(m,{x:0,z:0,item:true});stepGame(g,.05);const banana=g.food.find(f=>f.kind==='banana');assert.ok(banana);
 d.x=banana.x;d.z=banana.z;stepGame(g,.05);assert.ok(d.slow>2);assert.ok(d.stun>0);
 m.shield=8;c.x=m.x;c.z=m.z;c.y=m.y;stepGame(g,.05);assert.equal(g.catScore,0);assert.equal(m.shield,0);
 c.x=11;c.z=-8;m.item='spring';setInput(m,{x:0,z:0,item:false});stepGame(g,.1);stepGame(g,.1);stepGame(g,.1);setInput(m,{x:0,z:0,item:true});stepGame(g,.05);assert.ok(m.y>.1);assert.equal(m.item,null);
});
