import { createGame,addPlayer,removePlayer,startGame,setMap,setInput,stepGame,snapshot } from '../src/game.js';
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if(url.pathname==='/api/health')return Response.json({ok:true,version:'0.2.0-3d'});
    const match=url.pathname.match(/^\/api\/room\/([A-Z0-9]{6,8})$/);
    if(match){
      if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
      const origin=request.headers.get('Origin');
      if(origin&&origin!==url.origin.replace(/^ws/,'http'))return new Response('Invalid origin',{status:403});
      return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(request);
    }
    if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};
export class PantryRoom {
  constructor(){this.game=createGame();this.sockets=new Map();this.tick=null;this.last=0;}
  async fetch(){
    if(this.sockets.size>=8)return new Response('Room full',{status:429});
    const pair=new WebSocketPair(),[client,server]=Object.values(pair);
    server.accept();
    const id=crypto.randomUUID();const conn={id,joined:false,last:0,count:0,window:Date.now()};this.sockets.set(server,conn);
    const send=(obj)=>{try{server.send(JSON.stringify(obj));}catch{}};
    const close=()=>{if(!this.sockets.delete(server))return;removePlayer(this.game,id);this.broadcast();if(!this.sockets.size){clearInterval(this.tick);this.tick=null;this.game=createGame();}};
    server.addEventListener('close',close);server.addEventListener('error',close);
    setTimeout(()=>{if(this.sockets.has(server)&&!conn.joined)server.close(1008,'Join timeout');},8000);
    server.addEventListener('message',event=>{
      if(typeof event.data!=='string'||event.data.length>512)return server.close(1009,'Message too large');
      let now=Date.now();if(now-conn.window>1000){conn.window=now;conn.count=0;}if(++conn.count>45)return server.close(1008,'Rate limit');
      let msg;try{msg=JSON.parse(event.data);}catch{return;}if(!msg||typeof msg!=='object')return;
      if(!conn.joined){
        if(msg.type!=='join')return;
        if(this.game.phase==='playing'){send({type:'error',message:'回合進行中，請稍後加入。'});return server.close(1008,'Round in progress');}
        if(!this.game.players.length)this.game=createGame(typeof msg.map==='string'?msg.map:undefined);
        const p=addPlayer(this.game,id,msg.name,msg.role,false,msg.character);
        if(!p){send({type:'error',message:'房間已滿'});return server.close(1008,'Room full');}
        conn.joined=true;send({type:'welcome',id});this.broadcast();return;
      }
      if(msg.type==='input'){setInput(this.game.players.find(p=>p.id===id),msg);return;}
      if(msg.type==='map'){if(setMap(this.game,id,msg.map))this.broadcast();else send({type:'error',message:'只有房主可在回合外切換地圖。'});return;}
      if(msg.type==='start'){if(!startGame(this.game,id))send({type:'error',message:'需由房主開始，且房內至少一隻貓與一隻鼠。'});this.broadcast();}
    });
    if(!this.tick){this.last=Date.now();this.tick=setInterval(()=>{const now=Date.now();stepGame(this.game,(now-this.last)/1000);this.last=now;if(this.game.phase==='playing'||this.game.phase==='ended')this.broadcast();},50);}
    return new Response(null,{status:101,webSocket:client});
  }
  broadcast(){const data=JSON.stringify({type:'state',state:snapshot(this.game)});for(const [ws,c] of this.sockets){if(c.joined)try{ws.send(data);}catch{}}}
}
