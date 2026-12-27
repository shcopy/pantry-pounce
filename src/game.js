export const LIMIT = 8;
export const ROUND_SECONDS = 90;
export const HALF_X = 22, HALF_Z = 16;
export const OBSTACLES = [
  {x:-7,z:-3,w:4,d:3,type:'counter'}, {x:7,z:3,w:4,d:3,type:'counter'},
  {x:0,z:0,w:3.8,d:2.3,type:'table'}, {x:-9,z:5.5,w:2.4,d:1.7,type:'box'},
  {x:9,z:-5.5,w:2.4,d:1.7,type:'box'}, {x:0,z:-8.6,w:6,d:1.6,type:'shelf'}, {x:-17,z:-8,w:4,d:3,type:'counter'}, {x:17,z:8,w:4,d:3,type:'counter'}, {x:-16,z:10,w:3,d:2,type:'table'}, {x:16,z:-10,w:3,d:2,type:'table'}, {x:0,z:12,w:5,d:2,type:'shelf'}
];
const SPAWNS = [[-19,13],[19,-13],[-19,-13],[19,13],[-5,13],[5,-13],[12,13],[-12,-13]];
const FOOD = [[-11,0],[-3,-5],[3,5],[11,0],[-3,5],[3,-5],[0,6.5],[-13,-6],[13,6],[11,-3],[-11,4],[0,-5],[-19,0],[19,0],[-12,12],[12,-12],[-6,-13],[6,13],[-20,7],[20,-7]];
export function createGame() {return {phase:'lobby',players:[],food:FOOD.map(([x,z],id)=>({id,x,z,active:true,respawn:0})),time:ROUND_SECONDS,mouseScore:0,catScore:0,winner:null,host:null};}
export function addPlayer(g,id,name,role,bot=false) {
  if(g.players.length>=LIMIT || g.players.some(p=>p.id===id)) return null;
  const [x,z] = SPAWNS.find(([x,z])=>!g.players.some(p=>Math.hypot(p.x-x,p.z-z)<1.8)) || SPAWNS[0];
  const p={id,name:String(name||'玩家').trim().slice(0,18)||'玩家',role:role==='cat'?'cat':'mouse',x,z,angle:0,score:0,dash:0,dashLeft:0,stun:0,bot,input:{x:0,z:0,dash:false}};
  g.players.push(p);if(!g.host&&!bot)g.host=id;return p;
}
export function removePlayer(g,id){g.players=g.players.filter(p=>p.id!==id);if(g.host===id)g.host=g.players.find(p=>!p.bot)?.id||null;if(!g.players.length){Object.assign(g,createGame());}}
export function startGame(g,id){if(id!==g.host||g.phase==='playing'||!g.players.some(p=>p.role==='cat')||!g.players.some(p=>p.role==='mouse'))return false;const fresh=createGame();g.phase='playing';g.time=ROUND_SECONDS;g.food=fresh.food;g.mouseScore=0;g.catScore=0;g.winner=null;g.players.forEach((p,i)=>{[p.x,p.z]=SPAWNS[i];p.score=0;p.stun=0;p.dash=0;p.dashLeft=0;p.input={x:0,z:0,dash:false};});return true;}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function setInput(p,input){if(!p||!input)return;let x=Number(input.x),z=Number(input.z);if(!Number.isFinite(x)||!Number.isFinite(z))return;let n=Math.max(1,Math.hypot(x,z));p.input={x:x/n,z:z/n,dash:input.dash===true};}
function blocked(x,z,r){return Math.abs(x)>HALF_X-r||Math.abs(z)>HALF_Z-r||OBSTACLES.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
const targetVector=(p,t)=>({x:t.x-p.x,z:t.z-p.z});
function botInput(g,p){let targets=p.role==='cat'?g.players.filter(q=>q.role==='mouse'&&q.stun<=0):g.food.filter(f=>f.active);let t=targets.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!t)return {x:0,z:0};let v=targetVector(p,t),a=Math.atan2(v.z,v.x);let best=null;for(let i of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.7,-2.7]){let x=Math.cos(a+i),z=Math.sin(a+i);if(!blocked(p.x+x*.85,p.z+z*.85,p.role==='cat'?.62:.43)){best={x,z,dash:Math.hypot(v.x,v.z)>4};break;}}return best||{x:0,z:0};}
export function stepGame(g,dt){if(g.phase!=='playing')return;dt=Math.min(.1,Math.max(0,dt));g.time=Math.max(0,g.time-dt);
  for(const f of g.food){if(!f.active){f.respawn-=dt;if(f.respawn<=0)f.active=true;}}
  for(const p of g.players){if(p.bot)setInput(p,botInput(g,p));p.stun=Math.max(0,p.stun-dt);p.dash=Math.max(0,p.dash-dt);p.dashLeft=Math.max(0,p.dashLeft-dt);if(p.stun>0)continue;const {x,z,dash}=p.input;
    if(dash&&p.dash<=0){p.dash=3;p.dashLeft=.25;}
    let speed=(p.role==='cat'?4.7:5.2)*(p.dashLeft>0?2:1),r=p.role==='cat'?.62:.43;
    if(Math.abs(x)+Math.abs(z)>.01){p.angle=Math.atan2(x,z);let nx=p.x+x*speed*dt,nz=p.z+z*speed*dt;if(!blocked(nx,p.z,r))p.x=nx;if(!blocked(p.x,nz,r))p.z=nz;}
    if(p.role==='mouse'){for(const f of g.food){if(f.active&&Math.hypot(p.x-f.x,p.z-f.z)<.9){f.active=false;f.respawn=8;p.score++;g.mouseScore++;}}}
  }
  for(const cat of g.players.filter(p=>p.role==='cat'&&p.stun<=0)){for(const mouse of g.players.filter(p=>p.role==='mouse'&&p.stun<=0)){if(Math.hypot(cat.x-mouse.x,cat.z-mouse.z)<1.06){mouse.stun=2.25;cat.score++;g.catScore++;const safe=SPAWNS.slice().sort((a,b)=>Math.hypot(b[0]-cat.x,b[1]-cat.z)-Math.hypot(a[0]-cat.x,a[1]-cat.z))[0];[mouse.x,mouse.z]=safe;}}}
  if(g.mouseScore>=18||g.catScore>=10||g.time<=0){g.phase='ended';const m=g.mouseScore/18,c=g.catScore/10;g.winner=m===c?'draw':m>c?'mouse':'cat';}
}
export function snapshot(g){return {...g,food:g.food.map(({id,x,z,active})=>({id,x,z,active})),players:g.players.map(({input,...p})=>p)};}
