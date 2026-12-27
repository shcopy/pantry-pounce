import {test} from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,removePlayer,startGame,stepGame,setInput,snapshot,LIMIT,HALF_X,ROUND_SECONDS,GOALS} from '../src/game.js';
function match(){let g=createGame(),m=addPlayer(g,'m','鼠','mouse'),c=addPlayer(g,'c','貓','cat');assert.equal(startGame(g,'m'),true);return {g,m,c};}
test('room limit, roles, host transfer',()=>{let g=createGame();for(let i=0;i<LIMIT;i++)assert.ok(addPlayer(g,String(i),'name','mouse'));assert.equal(addPlayer(g,'extra','x','cat'),null);assert.equal(startGame(g,'0'),false);removePlayer(g,'0');assert.equal(g.host,'1');});
test('only host starts a match with both teams',()=>{let g=createGame();addPlayer(g,'a','a','cat');assert.equal(startGame(g,'a'),false);addPlayer(g,'b','b','mouse');assert.equal(startGame(g,'b'),false);assert.equal(startGame(g,'a'),true);});
test('input normalized and bounded movement',()=>{let {g,m}=match();setInput(m,{x:50,z:50,dash:true});assert.ok(Math.abs(Math.hypot(m.input.x,m.input.z)-1)<1e-8);m.x=HALF_X-.43;m.z=0;setInput(m,{x:1,z:0});stepGame(g,.1);assert.ok(m.x<=HALF_X-.43);});
test('mouse collects cheese and food respawns',()=>{let {g,m}=match(),f=g.food[0];m.x=f.x;m.z=f.z;stepGame(g,.05);assert.equal(g.mouseScore,1);assert.equal(f.active,false);m.x=-12;m.z=7;for(let i=0;i<90;i++)stepGame(g,.1);assert.equal(f.active,true);});
test('cat tags mouse once, stun prevents repeated score',()=>{let {g,m,c}=match();c.x=m.x;c.z=m.z;stepGame(g,.05);assert.equal(g.catScore,1);c.x=m.x;c.z=m.z;stepGame(g,.05);assert.equal(g.catScore,1);assert.ok(m.stun>0);});
test('round ends and host can reset',()=>{let {g}=match();g.time=.01;g.mouseScore=10;stepGame(g,.1);assert.equal(g.winner,'mouse');assert.equal(g.phase,'ended');assert.ok(startGame(g,'m'));assert.equal(g.mouseScore,0);assert.equal(g.time,180);assert.equal(snapshot(g).players[0].input,undefined);});

test('round has three minutes and reaching the old goals does not end it early',()=>{
 const {g}=match();assert.equal(ROUND_SECONDS,180);g.mouseScore=GOALS.mouse;g.catScore=GOALS.cat+2;
 stepGame(g,.05);assert.equal(g.phase,'playing');assert.ok(g.time>179.9);
 for(let i=0;i<3599;i++)stepGame(g,.05);
 assert.equal(g.phase,'ended');assert.equal(g.time,0);assert.equal(g.winner,'cat');
 assert.ok(startGame(g,'m'));assert.equal(g.time,180);
});
