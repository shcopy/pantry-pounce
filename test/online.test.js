import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Miniflare} from 'miniflare';
import {readFileSync} from 'node:fs';
import {VERSION} from '../src/version.js';

const files=['worker/index.js','src/game.js','src/specials.js','src/worlds.js','src/characters.js','src/version.js'];
const name='pantry-smoke';
function simulator(){
 return new Miniflare({host:'127.0.0.1',port:0,telemetry:{enabled:false},workers:[{config:{
  name,compatibilityDate:'2026-12-27',
  manifest:{mainModule:'worker/index.js',modulesRoot:'/',modules:Object.fromEntries(files.map(f=>[f,{type:'esm',contents:readFileSync(new URL('../'+f,import.meta.url),'utf8')}]))},
  env:{ROOMS:{type:'durable-object',exportName:'PantryRoom',worker:name}},
  exports:{PantryRoom:{type:'durable-object',storage:'sqlite'}}
 }}]});
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(predicate,label,timeout=5000){
 const end=Date.now()+timeout;
 while(Date.now()<end){const v=predicate();if(v)return v;await delay(20);}
 throw new Error('Timed out: '+label);
}
async function connect(mf,room,character,map='kitchen'){
 const r=await mf.dispatchFetch('http://localhost/api/room/'+room,{headers:{Upgrade:'websocket'}});
 assert.equal(r.status,101);
 const ws=r.webSocket;assert.ok(ws);const client={ws,id:null,state:null,errors:[],closed:null,count:0,send(msg){ws.send(JSON.stringify(msg));}};
 ws.addEventListener('message',e=>{let m=JSON.parse(e.data);if(m.type==='welcome')client.id=m.id;else if(m.type==='state'){client.state=m.state;client.count++;}else if(m.type==='error')client.errors.push(m.message);});
 ws.addEventListener('close',e=>client.closed=e.code);ws.accept();
 client.send({type:'join',name:character,character,map});
 await until(()=>client.id&&client.state,'join '+character);return client;
}

test('real Worker + Durable Object WebSockets: health, authorization, 8 seats, sync, movement and host migration',{timeout:25000},async()=>{
 const mf=simulator(),clients=[];
 try{
  const origin='http://localhost';
  const health=await mf.dispatchFetch(origin+'/api/health');assert.deepEqual(await health.json(),{ok:true,version:VERSION});
  assert.equal((await mf.dispatchFetch(origin+'/api/room/PARTY1')).status,426);
  assert.equal((await mf.dispatchFetch(origin+'/api/room/PARTY1',{headers:{Upgrade:'websocket',Origin:'https://outside.example'}})).status,403);
  for(const character of ['almond','yuzu','sesame','mocha','chestnut','sprout','biscuit','pudding'])clients.push(await connect(mf,'PARTY1',character,'yard'));
  const [host,cat,mouse]=clients;
  await until(()=>clients.every(c=>c.state?.players.length===8),'eight clients synchronized');
  assert.equal(host.state.map,'yard');assert.equal(host.state.host,host.id);assert.equal(host.state.time,180);
  assert.equal((await mf.dispatchFetch(origin+'/api/room/PARTY1',{headers:{Upgrade:'websocket'}})).status,429);
  const isolated=await connect(mf,'OTHER1','almond','den');clients.push(isolated);
  assert.equal(isolated.state.players.length,1);assert.equal(isolated.state.map,'den');

  cat.send({type:'map',map:'alley'});await until(()=>cat.errors.length===1,'non-host map rejection');assert.equal(host.state.map,'yard');
  host.send({type:'map',map:'alley'});await until(()=>clients.slice(0,8).every(c=>c.state?.map==='alley'),'host map synchronization');
  cat.send({type:'start'});await until(()=>cat.errors.length===2,'non-host start rejection');
  host.send({type:'start'});await until(()=>clients.slice(0,8).every(c=>c.state?.phase==='playing'),'round start synchronization');

  assert.ok(host.state.time>179&&host.state.time<=180);assert.equal(host.state.duck.character,'sunny');assert.ok(host.state.food.some(f=>f.kind==='box'));
  host.send({type:'input',x:0,z:0,skill:true});await until(()=>host.state.food.some(f=>f.kind==='decoy'&&f.active),'server-authoritative skill');
  host.send({type:'input',x:0,z:0,skill:false});
  const before=host.state.players.find(p=>p.id===host.id).x;
  host.send({type:'input',x:1,z:0,dash:false,jump:true});
  await until(()=>host.state.players.find(p=>p.id===host.id).y>.15,'authoritative jump');
  await until(()=>host.state.players.find(p=>p.id===host.id).x>before+.5,'authoritative movement');
  await delay(1100);const stopped=host.state.players.find(p=>p.id===host.id).x;
  await delay(250);assert.ok(Math.abs(host.state.players.find(p=>p.id===host.id).x-stopped)<.001,'stale input stopped');
  mouse.send({type:'input',x:{toString:42},z:0});await delay(100);assert.equal(mouse.state.phase,'playing');
  host.ws.close(1000,'test host migration');
  await until(()=>cat.state.host===cat.id&&cat.state.players.length===7,'host handoff');
  assert.equal(isolated.state.players.length,1);assert.equal(isolated.state.map,'den');

  const late=await mf.dispatchFetch(origin+'/api/room/PARTY1',{headers:{Upgrade:'websocket'}});assert.equal(late.status,101);const lateWs=late.webSocket;let denied=false;lateWs.addEventListener('message',e=>{if(JSON.parse(e.data).type==='error')denied=true;});lateWs.accept();lateWs.send(JSON.stringify({type:'join',name:'late',character:'almond'}));await until(()=>denied,'mid-round join denied');
  for(const c of clients.slice(0,8).filter(c=>c.state?.players.find(p=>p.id===c.id)?.role==='cat'))c.ws.close(1000,'test disconnect');
  await until(()=>mouse.state.phase==='ended','round stops if all cats leave');assert.equal(mouse.state.winner,'mouse');
  const count=mouse.count;await delay(300);assert.equal(mouse.count,count,'no idle broadcast after match ends');
 }finally{for(const c of clients)try{c.ws.close(1000,'test finished');}catch{}await mf.dispose();}
});

for(const [map,edge] of Object.entries({kitchen:-19.2825,yard:-24,den:-20,alley:-18}))
test('both clients see the '+map+' backstop during a jumping dash and retreat', {timeout:15000},async()=>{
 const mf=simulator(),clients=[];
 try{
  const a=await connect(mf,'DOORS1','almond',map);clients.push(a);
  const b=await connect(mf,'DOORS1','yuzu',map);clients.push(b);
  a.send({type:'start'});await until(()=>b.state.phase==='playing','start');
  const cat=c=>c.state.players.find(p=>p.id===b.id);
  assert.equal(b.state.map,map);
  const stop=edge+1.51;
  b.send({type:'input',x:0,z:-1,dash:true,jump:true});
  await until(()=>clients.every(c=>Math.abs(cat(c).z-stop)<1e-6&&cat(c).y>.1),'both see contact');
  await delay(450);
  for(const c of clients)assert.ok(Math.abs(cat(c).z-stop)<1e-6);
  b.send({type:'input',x:0,z:1});
  await until(()=>clients.every(c=>cat(c).z>stop+.35),'both see retreat');
 }finally{for(const c of clients)try{c.ws.close(1000,'done');}catch{}await mf.dispose();}
});
