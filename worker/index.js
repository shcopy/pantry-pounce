import {createGame,addPlayer,removePlayer,startGame,setMap,setInput,stepGame,snapshot,LIMIT} from '../src/game.js';
import {VERSION} from '../src/version.js';
const ZERO={x:0,z:0,dash:false,jump:false,skill:false,item:false};
const INPUT_TIMEOUT=850;
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/health')return Response.json({ok:true,version:VERSION},{headers:{'Cache-Control':'no-store'}});
  const match=url.pathname.match(/^\/api\/room\/([A-Z0-9]{6,8})$/);
  if(match){
   if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
   const origin=request.headers.get('Origin');
   if(origin&&origin!==url.origin)return new Response('Invalid origin',{status:403});
   return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(request);
  }
  if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404});
  return env.ASSETS.fetch(request);
 }
};
export class PantryRoom{
 constructor(){this.game=createGame();this.sockets=new Map();this.tick=null;this.last=0;}
 async fetch(){
  if(this.sockets.size>=LIMIT)return new Response('Room full',{status:429});
  const pair=new WebSocketPair(),[client,server]=Object.values(pair);server.accept();
  const id=crypto.randomUUID(),conn={id,joined:false,lastInput:0,count:0,window:Date.now(),joinTimer:null};this.sockets.set(server,conn);
  const send=obj=>{try{server.send(JSON.stringify(obj));}catch{}};
  const close=()=>{
   if(!this.sockets.delete(server))return;clearTimeout(conn.joinTimer);
   removePlayer(this.game,id);
   if(this.game.phase==='playing'&&(!this.game.players.some(p=>p.role==='cat')||!this.game.players.some(p=>p.role==='mouse'))){
    // Do not keep a round running after an entire required team disconnects.
    this.game.phase='ended';this.game.winner=this.game.players.some(p=>p.role==='cat')?'cat':this.game.players.some(p=>p.role==='mouse')?'mouse':'draw';
   }
   if(!this.sockets.size)this.game=createGame();
   this.syncTick();this.broadcast();
  };
  server.addEventListener('close',close);server.addEventListener('error',close);
  conn.joinTimer=setTimeout(()=>{if(this.sockets.has(server)&&!conn.joined)server.close(1008,'Join timeout');},8000);
  server.addEventListener('message',event=>{
   if(typeof event.data!=='string'||event.data.length>512)return server.close(1009,'Message too large');
   const now=Date.now();if(now-conn.window>=1000){conn.window=now;conn.count=0;}if(++conn.count>45)return server.close(1008,'Rate limit');
   let msg;try{msg=JSON.parse(event.data);}catch{return;}if(!msg||typeof msg!=='object'||Array.isArray(msg))return;
   if(!conn.joined){
    if(msg.type!=='join')return;
    if(this.game.phase==='playing'){send({type:'error',message:'回合進行中，請稍後加入。'});return server.close(1008,'Round in progress');}
    if(!this.game.players.length)this.game=createGame(typeof msg.map==='string'?msg.map:undefined);
    const p=addPlayer(this.game,id,typeof msg.name==='string'?msg.name:undefined,msg.role,false,msg.character);
    if(!p){send({type:'error',message:'房間已滿'});return server.close(1008,'Room full');}
    conn.joined=true;clearTimeout(conn.joinTimer);send({type:'welcome',id,version:VERSION});this.broadcast();return;
   }
   if(msg.type==='input'){
    if(this.game.phase!=='playing'||!Number.isFinite(msg.x)||!Number.isFinite(msg.z))return;
    conn.lastInput=now;setInput(this.game.players.find(p=>p.id===id),msg);return;
   }
   if(msg.type==='map'){if(setMap(this.game,id,msg.map))this.broadcast();else send({type:'error',message:'只有房主可在回合外切換地圖。'});return;}
   if(msg.type==='start'){
    if(!startGame(this.game,id)){send({type:'error',message:'需由房主開始，且房內至少一隻貓與一隻鼠。'});return;}
    for(const c of this.sockets.values())c.lastInput=now;
    this.syncTick();this.broadcast();
   }
  });
  return new Response(null,{status:101,webSocket:client});
 }
 syncTick(){
  if(this.game.phase!=='playing'||!this.sockets.size){if(this.tick!==null)clearInterval(this.tick);this.tick=null;return;}
  if(this.tick!==null)return;
  this.last=Date.now();
  this.tick=setInterval(()=>{
   const now=Date.now();
   for(const c of this.sockets.values())if(c.joined&&now-c.lastInput>INPUT_TIMEOUT)setInput(this.game.players.find(p=>p.id===c.id),ZERO);
   // Maintain a stable authoritative clock while limiting catch-up of long stalls.
   const elapsed=Math.min(.5,Math.max(0,(now-this.last)/1000));this.last=now;
   for(let remainder=elapsed;remainder>0.00001;remainder-=.05)stepGame(this.game,Math.min(.05,remainder));
   this.broadcast();if(this.game.phase!=='playing')this.syncTick();
  },50);
 }
 broadcast(){const data=JSON.stringify({type:'state',state:snapshot(this.game)});for(const [ws,c] of this.sockets)if(c.joined)try{ws.send(data);}catch{}}
}
