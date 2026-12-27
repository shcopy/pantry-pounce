import {DEFAULT_WORLD,worldFor,worldId,spawns,contains,makeFood} from './worlds.js';
import {characterFor,characterId} from './characters.js';
export const LIMIT=8,ROUND_SECONDS=90,HALF_X=worldFor(DEFAULT_WORLD).halfX,HALF_Z=worldFor(DEFAULT_WORLD).halfZ;
export const OBSTACLES=worldFor(DEFAULT_WORLD).obstacles;
export const GOALS={mouse:18,cat:10,neutral:12};
const G=18;
export function createGame(id=DEFAULT_WORLD){const map=worldId(id);return {map,phase:'lobby',players:[],food:makeFood(worldFor(map)),time:ROUND_SECONDS,mouseScore:0,catScore:0,neutralScore:0,winner:null,host:null};}
export function addPlayer(g,id,name,role,bot=false,character){
 if(g.players.length>=LIMIT||g.players.some(p=>p.id===id))return null;
 const model=characterId(character,role),kind=characterFor(model).role;
 const [x,z]=spawns(worldFor(g.map)).find(([x,z])=>!g.players.some(p=>Math.hypot(p.x-x,p.z-z)<1.8))||spawns(worldFor(g.map))[0];
 const p={id,name:String(name||'玩家').trim().slice(0,18)||'玩家',role:kind,character:model,x,y:0,z,vy:0,grounded:true,angle:0,score:0,dash:0,dashLeft:0,stun:0,bot,input:{x:0,z:0,dash:false,jump:false},jumpHeld:false};
 g.players.push(p);if(!g.host&&!bot)g.host=id;return p;
}
export function removePlayer(g,id){g.players=g.players.filter(p=>p.id!==id);if(g.host===id)g.host=g.players.find(p=>!p.bot)?.id||null;if(!g.players.length)Object.assign(g,createGame(g.map));}
export function setMap(g,id,map){if(id!==g.host||g.phase==='playing'||typeof map!=='string'||worldId(map)!==map)return false;const fresh=createGame(map);Object.assign(g,{map:fresh.map,food:fresh.food});g.players.forEach((p,i)=>{[p.x,p.z]=spawns(worldFor(g.map))[i];p.y=0;p.vy=0;p.grounded=true;});return true;}
export function startGame(g,id){if(id!==g.host||g.phase==='playing'||!g.players.some(p=>p.role==='cat')||!g.players.some(p=>p.role==='mouse'))return false;const fresh=createGame(g.map);Object.assign(g,{phase:'playing',time:ROUND_SECONDS,food:fresh.food,mouseScore:0,catScore:0,neutralScore:0,winner:null});g.players.forEach((p,i)=>{[p.x,p.z]=spawns(worldFor(g.map))[i];Object.assign(p,{y:0,vy:0,grounded:true,score:0,stun:0,dash:0,dashLeft:0,jumpHeld:false,input:{x:0,z:0,dash:false,jump:false}});});return true;}
export function setInput(p,input){if(!p||!input)return;let x=Number(input.x),z=Number(input.z);if(!Number.isFinite(x)||!Number.isFinite(z))return;let n=Math.max(1,Math.hypot(x,z));p.input={x:x/n,z:z/n,dash:input.dash===true,jump:input.jump===true};}
const radius=p=>p.role==='cat'?.62:p.role==='neutral'?.55:.43;
function blocked(w,x,z,r,y){return Math.abs(x)>w.halfX-r||Math.abs(z)>w.halfZ-r||w.obstacles.some(o=>y<o.h-.04&&contains(o,x,z,r));}
function support(w,p){return Math.max(0,...w.obstacles.filter(o=>contains(o,p.x,p.z,radius(p))&&o.h<=p.y+.06).map(o=>o.h));}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
function botInput(g,p){const w=worldFor(g.map);let targets=p.role==='cat'?g.players.filter(q=>q.role==='mouse'&&q.stun<=0):g.food.filter(f=>f.active&&f.kind===(p.role==='mouse'?'cheese':'treat'));let t=[...targets].sort((a,b)=>distance(p,a)-distance(p,b))[0];if(!t)return{x:0,z:0};
 let a=Math.atan2(t.z-p.z,t.x-p.x),r=radius(p),direct={x:Math.cos(a),z:Math.sin(a)};if(blocked(w,p.x+direct.x*.85,p.z+direct.z*.85,r,p.y)&&p.grounded)return{...direct,jump:true,dash:false};
 for(let i of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.7,-2.7]){let x=Math.cos(a+i),z=Math.sin(a+i);if(!blocked(w,p.x+x*.85,p.z+z*.85,r,p.y))return{x,z,dash:distance(p,t)>5,jump:t.y>p.y+.5&&distance(p,t)<5};}
 return{x:0,z:0,jump:true};}
export function stepGame(g,dt){if(g.phase!=='playing'||!Number.isFinite(dt))return;dt=Math.min(.1,Math.max(0,dt));const w=worldFor(g.map);g.time=Math.max(0,g.time-dt);
 for(const f of g.food)if(!f.active){f.respawn-=dt;if(f.respawn<=0)f.active=true;}
 for(const p of g.players){if(p.bot)setInput(p,botInput(g,p));p.stun=Math.max(0,p.stun-dt);p.dash=Math.max(0,p.dash-dt);p.dashLeft=Math.max(0,p.dashLeft-dt);if(p.stun>0)continue;
  const spec=characterFor(p.character,p.role),{x,z,dash,jump}=p.input;
  if(dash&&p.dash<=0){p.dash=spec.dash;p.dashLeft=.25;}
  if(jump&&!p.jumpHeld&&p.grounded){p.vy=Math.sqrt(2*G*spec.jump);p.grounded=false;}p.jumpHeld=jump;
  if(p.grounded&&p.y>support(w,p)+.06)p.grounded=false;
  if(!p.grounded){p.vy-=G*dt;p.y+=p.vy*dt;} 
  let speed=spec.speed*(p.dashLeft>0?2:1),r=radius(p);
  if(Math.abs(x)+Math.abs(z)>.01){p.angle=Math.atan2(x,z);let nx=p.x+x*speed*dt,nz=p.z+z*speed*dt;if(!blocked(w,nx,p.z,r,p.y))p.x=nx;if(!blocked(w,p.x,nz,r,p.y))p.z=nz;}
  // Only land on a surface crossed from above, never teleport upward through furniture.
  const beforeY=p.y-p.vy*dt;
  if(p.vy<=0){let surface=Math.max(0,...w.obstacles.filter(o=>contains(o,p.x,p.z,r)&&beforeY>=o.h-.06).map(o=>o.h));if(p.y<=surface+.025){p.y=surface;p.vy=0;p.grounded=true;}else if(p.grounded&&p.y>surface+.06)p.grounded=false;}
  if(p.role!=='cat')for(const f of g.food)if(f.active&&f.kind===(p.role==='mouse'?'cheese':'treat')&&distance(p,f)<.95&&Math.abs(p.y-f.y)<.85){f.active=false;f.respawn=8;p.score++;g[p.role+'Score']++;}
 }
 for(const cat of g.players.filter(p=>p.role==='cat'&&p.stun<=0))for(const mouse of g.players.filter(p=>p.role==='mouse'&&p.stun<=0))if(distance(cat,mouse)<1.06&&Math.abs(cat.y-mouse.y)<.9){mouse.stun=2.25;cat.score++;g.catScore++;const safe=spawns(w).sort((a,b)=>Math.hypot(b[0]-cat.x,b[1]-cat.z)-Math.hypot(a[0]-cat.x,a[1]-cat.z))[0];[mouse.x,mouse.z]=safe;Object.assign(mouse,{y:0,vy:0,grounded:true});}
 const active=Object.keys(GOALS).filter(r=>g.players.some(p=>p.role===r));if(active.some(r=>g[r+'Score']>=GOALS[r])||g.time<=0){g.phase='ended';const ranks=active.map(r=>[r,g[r+'Score']/GOALS[r]]).sort((a,b)=>b[1]-a[1]);g.winner=ranks.length>1&&ranks[0][1]===ranks[1][1]?'draw':ranks[0]?.[0]||'draw';}
}
export function snapshot(g){return {...g,food:g.food.map(({id,x,y,z,kind,active})=>({id,x,y,z,kind,active})),players:g.players.map(({input,jumpHeld,...p})=>p)};}
