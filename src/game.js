import {SPECIALS,siteAt} from './specials.js';
import {DEFAULT_WORLD,worldFor,worldId,spawns,contains,makeFood,rearFaceZ} from './worlds.js';
import {characterFor,playableCharacterId} from './characters.js';
export const LIMIT=8,ROUND_SECONDS=180,HALF_X=worldFor(DEFAULT_WORLD).halfX,HALF_Z=worldFor(DEFAULT_WORLD).halfZ;
export const OBSTACLES=worldFor(DEFAULT_WORLD).obstacles;
// Score values are based on effort; the winner uses points per starting team member.
export const GOALS={mouse:18,cat:10,neutral:12}; // previous target retained for compatibility in regression tests
export const POINTS={cheese:1,tag:6,dogTag:8,decoy:2,chest:8};
export const SKILL_SECONDS={mouse:11,cat:10,neutral:10};
export const SKILL_LABEL={mouse:'誘餌',cat:'飛撲',neutral:'震地'};
export const ITEMS={turbo:{name:'加速糖果',icon:'🍬'},bubble:{name:'防護泡泡',icon:'🫧'},banana:{name:'香蕉皮',icon:'🍌'},spring:{name:'彈簧跳躍',icon:'🌀'}};
function deckFor(map){
 const special=SPECIALS[map].kind;
 const [one,two]=Math.random()<.5?['double','rush']:['rush','double'];
 return ['chest',special,one,special,two,special];
}
export const EVENTS={...Object.fromEntries(Object.values(SPECIALS).map(s=>[s.kind,{...s,duration:15}])),chest:{title:'小鴨送來寶箱！',duration:14,description:'任何陣營都能搶奪'},double:{title:'雙倍得分！',duration:12,description:'所有得分 ×2'},rush:{title:'狂歡追逐！',duration:11,description:'所有角色移動加速'}};
const G=18,EMPTY_INPUT={x:0,z:0,dash:false,jump:false,skill:false,item:false};
function duckFor(w){
 const points=makeFood(w).filter(f=>f.y===0).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
 const f=points[1]||{x:0,z:0};
 return{id:'npc-sunny',name:'小日・寶箱嚮導',role:'neutral',character:'sunny',npc:true,x:f.x,y:0,z:f.z,angle:0,grounded:true,dashLeft:0,stun:0};
}
function initialFood(w){
 const food=makeFood(w);
 for(const [i,sx,sz] of [[0,-1,-1],[1,1,-1],[2,-1,1],[3,1,1]]){
  const f=food.filter(q=>q.y===0&&q.x*sx>0&&q.z*sz>0).sort((a,b)=>Math.hypot(a.x-sx*w.halfX*.45,a.z-sz*w.halfZ*.45)-Math.hypot(b.x-sx*w.halfX*.45,b.z-sz*w.halfZ*.45))[0];
  if(!f)continue;
  for(const [dx,dz] of [[1.65,0],[-1.65,0],[0,1.65],[0,-1.65]]){if(!blocked(w,f.x+dx,f.z+dz,1.1,0)&&!food.some(q=>distance(q,{x:f.x+dx,z:f.z+dz})<1.2)){food.push({id:200+i,kind:'box',x:f.x+dx,z:f.z+dz,y:0,active:true,respawn:0});break;}}
 }
 return food;
}
export function createGame(id=DEFAULT_WORLD){const map=worldId(id),w=worldFor(map);return {map,phase:'lobby',players:[],food:initialFood(w),duck:duckFor(w),nextItemId:10000,event:null,eventClock:16,eventDeck:[],teamSizes:{mouse:0,cat:0,neutral:0},time:ROUND_SECONDS,mouseScore:0,catScore:0,neutralScore:0,winner:null,host:null};}
export function addPlayer(g,id,name,role,bot=false,character){
 if(g.players.length>=LIMIT||g.players.some(p=>p.id===id))return null;
 const model=playableCharacterId(character,role),kind=characterFor(model).role;
 const [x,z]=spawns(worldFor(g.map)).find(([x,z])=>!g.players.some(p=>Math.hypot(p.x-x,p.z-z)<1.8))||spawns(worldFor(g.map))[0];
 const p={id,name:(typeof name==='string'?name:'玩家').trim().slice(0,18)||'玩家',role:kind,character:model,x,y:0,z,vy:0,grounded:true,angle:0,score:0,dash:0,dashLeft:0,skillCooldown:0,powerLeft:0,siteCooldown:0,slip:0,slideX:0,slideZ:0,item:null,itemHeld:false,boost:0,shield:0,slow:0,stun:0,bot,input:{...EMPTY_INPUT},jumpHeld:false,skillHeld:false};
 g.players.push(p);if(!g.host&&!bot)g.host=id;return p;
}
export function removePlayer(g,id){g.players=g.players.filter(p=>p.id!==id);if(g.host===id)g.host=g.players.find(p=>!p.bot)?.id||null;if(!g.players.length)Object.assign(g,createGame(g.map));}
export function setMap(g,id,map){if(id!==g.host||g.phase==='playing'||typeof map!=='string'||worldId(map)!==map)return false;const fresh=createGame(map);Object.assign(g,{map:fresh.map,food:fresh.food,duck:fresh.duck,event:null,eventClock:16,nextItemId:10000});g.players.forEach((p,i)=>{[p.x,p.z]=spawns(worldFor(g.map))[i];p.y=0;p.vy=0;p.grounded=true;});return true;}
export function startGame(g,id){
 if(id!==g.host||g.phase==='playing'||!g.players.some(p=>p.role==='cat')||!g.players.some(p=>p.role==='mouse'))return false;
 const fresh=createGame(g.map);Object.assign(g,{phase:'playing',time:ROUND_SECONDS,food:fresh.food,duck:fresh.duck,nextItemId:fresh.nextItemId,event:null,eventClock:16,eventDeck:deckFor(g.map),mouseScore:0,catScore:0,neutralScore:0,winner:null,teamSizes:Object.fromEntries(Object.keys(GOALS).map(role=>[role,g.players.filter(p=>p.role===role).length]))});
 g.players.forEach((p,i)=>{[p.x,p.z]=spawns(worldFor(g.map))[i];Object.assign(p,{y:0,vy:0,grounded:true,score:0,stun:0,dash:0,dashLeft:0,skillCooldown:0,powerLeft:0,siteCooldown:0,slip:0,slideX:0,slideZ:0,item:null,itemHeld:false,boost:0,shield:0,slow:0,jumpHeld:false,skillHeld:false,input:{...EMPTY_INPUT}});});return true;
}
export function setInput(p,input){if(!p||!input)return;let {x,z}=input;if(!Number.isFinite(x)||!Number.isFinite(z))return;let n=Math.max(1,Math.hypot(x,z));p.input={x:x/n,z:z/n,dash:input.dash===true,jump:input.jump===true,skill:input.skill===true,item:input.item===true};}
// Include the snout when approaching a vertical surface.
const radius=p=>p.role==='cat'?.89:p.role==='neutral'?1.04:.69;
// Full animated silhouette at any yaw. Interior platforms use a smaller footprint for landing.
const wallClearance={mouse:1.16,cat:1.51,neutral:1.57};
function travelBounds(w,p){
 const margin=wallClearance[p.role];
 return {maxX:w.halfX-margin,minZ:rearFaceZ(w)+margin,maxZ:w.halfZ-margin};
}
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
function blocked(w,x,z,r,y){return Math.abs(x)>w.halfX-r||z<rearFaceZ(w)+r||z>w.halfZ-r||w.obstacles.some(o=>y<o.h-.04&&contains(o,x,z,r));}
function support(w,p){return Math.max(0,...w.obstacles.filter(o=>contains(o,p.x,p.z,radius(p))&&o.h<=p.y+.06).map(o=>o.h));}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
const roleEnemy=role=>role==='cat'?'mouse':role==='neutral'?'cat':null;
function award(g,p,base){const points=base*(g.event?.kind==='double'?2:1);p.score+=points;g[p.role+'Score']+=points;}
function chooseChest(w,g){
 const options=makeFood(w).filter(f=>f.y===0).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).slice(0,10);
 const f=options[Math.floor(Math.random()*options.length)]||{x:0,z:0};
 for(const [dx,dz] of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3],[0,0]]){
  const x=f.x+dx,z=f.z+dz;
  if(!blocked(w,x,z,.75,0)&&!g.food.some(q=>q.active&&distance({x,z},q)<.8))return{x,z};
 }
 return{x:f.x,z:f.z};
}
export function activateEvent(g,kind){
 if(g.phase!=='playing'||typeof kind!=='string'||!Object.hasOwn(EVENTS,kind))return false;
 const def=EVENTS[kind];
 if(def.centers&&kind!==SPECIALS[g.map].kind)return false;
 g.event={kind,title:def.title,description:def.description,remaining:def.duration,duration:def.duration,taken:0};
 if(kind==='chest'){
  const w=worldFor(g.map),{x,z}=chooseChest(w,g);
  g.food=g.food.filter(f=>f.kind!=='chest');
  g.food.push({id:g.nextItemId++,kind:'chest',x,z,y:0,active:true,life:def.duration,temporary:true});
  let dx=1.3;if(blocked(w,x+dx,z,.48,0))dx=-1.3;if(blocked(w,x+dx,z,.48,0))dx=0;
  g.duck={...g.duck,x:x+dx,z,y:0,angle:dx>0?-Math.PI/2:Math.PI/2};
 }
 return true;
}
function updateEvent(g,dt){
 if(g.event){g.event.remaining=Math.max(0,g.event.remaining-dt);if(g.event.remaining<=0)g.event=null;}
 g.eventClock=Math.max(0,g.eventClock-dt);
 if(g.eventClock<=0&&g.time>7){
  if(!g.eventDeck.length)g.eventDeck=deckFor(g.map);
  activateEvent(g,g.eventDeck.shift());g.eventClock=27;
 }
}
function affectPlayer(g,p){
 if(p.siteCooldown>0)return;
 const i=siteAt(g,p);
 if(i<0)return;
 const event=g.event;
 if(event.kind==='vault'){
  event.taken|=1<<i;
  award(g,p,3);
  return;
 }
 if(event.kind==='spray'){
  p.grounded=false;
  p.vy=Math.sqrt(2*G*5.1);
  p.siteCooldown=2.5;
 }else if(!p.shield){
  if(event.kind==='potion')p.slow=Math.max(p.slow,.65);
  if(event.kind==='candy'){
   p.slip=.55;
   p.slideX=Math.sin(p.angle);p.slideZ=Math.cos(p.angle);
   p.siteCooldown=1.8;
  }
 }
}
function applySkill(g,p){
 if(p.skillCooldown>0||p.stun>0)return false;
 p.skillCooldown=SKILL_SECONDS[p.role];p.powerLeft=.7;
 if(p.role==='mouse'){
  if(!p.grounded)return false;
  const w=worldFor(g.map),x=Math.max(-w.halfX+.8,Math.min(w.halfX-.8,p.x)),z=Math.max(rearFaceZ(w)+.8,Math.min(w.halfZ-.8,p.z));
  g.food.push({id:g.nextItemId++,kind:'decoy',x,z,y:p.y,active:true,life:9,temporary:true,owner:p.id});
 }else if(p.role==='cat'){p.dashLeft=Math.max(p.dashLeft,.38);}
 return true;
}
function giveItem(p){if(p.item)return false;const list=Object.keys(ITEMS);p.item=list[Math.floor(Math.random()*list.length)];return true;}
function useItem(g,p){
 if(!p.item||p.stun>0)return false;
 const kind=p.item;if(kind==='spring'&&!p.grounded)return false;
 p.item=null;
 if(kind==='turbo')p.boost=4.5;
 else if(kind==='bubble')p.shield=9;
 else if(kind==='banana')g.food.push({id:g.nextItemId++,kind:'banana',x:p.x,z:p.z,y:p.y,active:true,life:11,temporary:true,owner:p.id,ownerRole:p.role});
 else if(kind==='spring'){p.grounded=false;p.vy=Math.sqrt(2*G*4.65);}
 return true;
}
function botInput(g,p){
 const w=worldFor(g.map),chest=g.food.find(f=>f.active&&f.kind==='chest'),enemy=roleEnemy(p.role);
 const opponents=g.players.filter(q=>q.role===enemy&&q.stun<=0);
 const threatRole=p.role==='mouse'?'cat':p.role==='cat'?'neutral':null;
 const threat=g.players.filter(q=>q.role===threatRole&&q.stun<=0).sort((a,b)=>distance(p,a)-distance(p,b))[0];
 const dog=g.players.filter(q=>q.role==='neutral'&&q.stun<=0).sort((a,b)=>distance(p,a)-distance(p,b))[0];
 let targets=enemy?opponents:g.food.filter(f=>f.active&&f.kind==='cheese');
 let t=[...targets].sort((a,b)=>distance(p,a)-distance(p,b))[0];
 if(chest&&distance(p,chest)<Math.min(9,t?distance(p,t)*1.4:9))t=chest;
 const itemBox=!p.item?g.food.filter(f=>f.kind==='box'&&f.active).sort((a,b)=>distance(p,a)-distance(p,b))[0]:null;
 if(itemBox&&distance(p,itemBox)<3.8)t=itemBox;
 const decoy=p.role==='neutral'?g.food.filter(f=>f.kind==='decoy'&&f.active).sort((a,b)=>distance(p,a)-distance(p,b))[0]:null;
 if(decoy&&distance(p,decoy)<4)t=decoy;
 const flee=threat&&distance(p,threat)<(p.role==='cat'?3.6:3.0)&&Math.abs(threat.y-p.y)<1.5;
 const skill=p.skillCooldown<=0&&(p.role==='mouse'?p.grounded&&dog&&distance(p,dog)<3.5:opponents.some(q=>distance(p,q)<2.5&&Math.abs(p.y-q.y)<1.2));
 const item=p.item==='turbo'?!!t&&distance(p,t)>4:p.item==='bubble'?!!flee:p.item==='banana'?!!threat&&distance(p,threat)<4:p.item==='spring'?!!flee&&p.grounded:false;
 if(!t&&!flee)return{x:0,z:0,skill:!!skill,item};
 const a=flee?Math.atan2(p.z-threat.z,p.x-threat.x):Math.atan2(t.z-p.z,t.x-p.x),r=radius(p),direct={x:Math.cos(a),z:Math.sin(a)};
 const {maxX,minZ,maxZ}=travelBounds(w,p);
 const jumpTop=p.y+characterFor(p.character,p.role).jump;
 const inside=(x,z)=>Math.abs(p.x+x*.85)<=maxX&&p.z+z*.85>=minZ&&p.z+z*.85<=maxZ;
 if(p.grounded&&inside(direct.x,direct.z)&&w.obstacles.some(o=>o.h>p.y+.04&&o.h<=jumpTop&&contains(o,p.x+direct.x*.85,p.z+direct.z*.85,r)))return{...direct,jump:true,dash:false,skill:!!skill,item};
 for(let i of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.7,-2.7]){
  let x=Math.cos(a+i),z=Math.sin(a+i);
  if(inside(x,z)&&!blocked(w,p.x+x*.85,p.z+z*.85,r,p.y))return{x,z,dash:!!flee||(t&&distance(p,t)>5),jump:!!t&&t.y>p.y+.5&&distance(p,t)<5,skill:!!skill,item};
 }
 return{x:0,z:0,jump:true,skill:!!skill,item};
}
function tag(g,attacker,victim,w){
 const reach=attacker.powerLeft>0?(attacker.role==='neutral'?2.85:2.0):(attacker.role==='neutral'?1.28:1.08);
 if(victim.stun>0||distance(attacker,victim)>=reach||Math.abs(attacker.y-victim.y)>=.95)return;
 if(victim.shield>0){victim.shield=0;victim.stun=.28;return;}
 victim.stun=2.25;award(g,attacker,attacker.role==='neutral'?POINTS.dogTag:POINTS.tag);
 const safe=spawns(w).sort((a,b)=>Math.hypot(b[0]-attacker.x,b[1]-attacker.z)-Math.hypot(a[0]-attacker.x,a[1]-attacker.z))[0];
 [victim.x,victim.z]=safe;Object.assign(victim,{y:0,vy:0,grounded:true,slip:0});
}
export function stepGame(g,dt){
 if(g.phase!=='playing'||!Number.isFinite(dt))return;dt=Math.min(.1,Math.max(0,dt));const w=worldFor(g.map);
 g.time=Math.max(0,g.time-dt);if(g.time<1e-8)g.time=0;updateEvent(g,dt);
 for(const f of g.food){if(f.temporary){f.life-=dt;if(f.life<=0)f.active=false;}else if(!f.active){f.respawn-=dt;if(f.respawn<=0)f.active=true;}}
 g.food=g.food.filter(f=>!f.temporary||f.active);
 for(const p of g.players){
  if(p.bot)setInput(p,botInput(g,p));
  p.stun=Math.max(0,p.stun-dt);p.dash=Math.max(0,p.dash-dt);p.dashLeft=Math.max(0,p.dashLeft-dt);
  p.skillCooldown=Math.max(0,p.skillCooldown-dt);p.powerLeft=Math.max(0,p.powerLeft-dt);p.boost=Math.max(0,p.boost-dt);p.shield=Math.max(0,p.shield-dt);p.slow=Math.max(0,p.slow-dt);
  p.siteCooldown=Math.max(0,p.siteCooldown-dt);p.slip=Math.max(0,p.slip-dt);
  // A full-height boundary cannot be cleared by jumping. Also repair stale positions.
  const {maxX,minZ,maxZ}=travelBounds(w,p);
  p.x=clamp(p.x,-maxX,maxX);
  p.z=clamp(p.z,minZ,maxZ);
  if(p.stun>0)continue;
  const spec=characterFor(p.character,p.role),{x,z,dash,jump,skill,item}=p.input;
  if(item&&!p.itemHeld)useItem(g,p);p.itemHeld=item;
  if(skill&&!p.skillHeld&&p.skillCooldown<=0&&(p.role!=='mouse'||p.grounded))applySkill(g,p);p.skillHeld=skill;
  if(dash&&p.dash<=0){p.dash=spec.dash;p.dashLeft=.25;}
  if(jump&&!p.jumpHeld&&p.grounded){p.vy=Math.sqrt(2*G*spec.jump);p.grounded=false;}p.jumpHeld=jump;
  if(p.grounded&&p.y>support(w,p)+.06)p.grounded=false;
  if(!p.grounded){p.vy-=G*dt;p.y+=p.vy*dt;}
  let speed=spec.speed*(p.dashLeft>0?2:1)*(g.event?.kind==='rush'?1.25:1)*(p.boost>0?1.40:1)*(p.slow>0?.55:1),r=radius(p);
  let dx=x*speed*dt,dz=z*speed*dt;
  if(p.slip>0){
   const slide=dt*11*p.slip/.55;
   dx=p.slideX*slide;dz=p.slideZ*slide;
   p.angle+=dt*11.42;
  }else if(Math.abs(x)+Math.abs(z)>.01)p.angle=Math.atan2(x,z);
  else dx=dz=0;
  // A boosted dash may travel almost two units per tick. Take short steps at
  // corners and keep the free axis moving when the other meets a wall.
  const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.4);
  for(let i=0;i<steps;i++){
   const nx=clamp(p.x+dx/steps,-maxX,maxX),nz=clamp(p.z+dz/steps,minZ,maxZ);
   if(dx&&!blocked(w,nx,p.z,r,p.y))p.x=nx;
   if(dz&&!blocked(w,p.x,nz,r,p.y))p.z=nz;
  }
  const beforeY=p.y-p.vy*dt;
  if(p.vy<=0){let surface=Math.max(0,...w.obstacles.filter(o=>contains(o,p.x,p.z,r)&&beforeY>=o.h-.06).map(o=>o.h));if(p.y<=surface+.025){p.y=surface;p.vy=0;p.grounded=true;}else if(p.grounded&&p.y>surface+.06)p.grounded=false;}
  affectPlayer(g,p);
  for(const f of g.food){
   if(!f.active||distance(p,f)>= (f.kind==='chest'?1.25:f.kind==='decoy'||f.kind==='banana'?1.4:.95)||Math.abs(p.y-f.y)>=.85)continue;
   if(f.kind==='cheese'&&p.role==='mouse'){f.active=false;f.respawn=12;award(g,p,POINTS.cheese);}
   else if(f.kind==='treat'&&(p.skillCooldown>0.5||p.dash>0.5)){f.active=false;f.respawn=10;p.skillCooldown=Math.max(0,p.skillCooldown-4);p.dash=0;}
   else if(f.kind==='box'&&giveItem(p)){f.active=false;f.respawn=12;}
   else if(f.kind==='banana'&&p.id!==f.owner&&p.role!==f.ownerRole){f.active=false;if(p.shield>0){p.shield=0;}else{p.slow=3.5;p.stun=.65;}}
   else if(f.kind==='chest'){f.active=false;award(g,p,POINTS.chest);giveItem(p);p.skillCooldown=0;p.dash=0;if(g.event?.kind==='chest')g.event.description=p.name+' 搶到寶箱！ +'+POINTS.chest+' 分';}
   else if(f.kind==='decoy'&&p.role==='neutral'){f.active=false;if(p.shield>0){p.shield=0;continue;}p.stun=2.25;const owner=g.players.find(q=>q.id===f.owner&&q.role==='mouse');if(owner)award(g,owner,POINTS.decoy);}
  }
 }
 // Dogs tag cats; cats tag mice. A mouse's decoy is its counter to dogs.
 for(const attacker of g.players.filter(p=>p.role==='neutral'&&p.stun<=0))for(const victim of g.players.filter(p=>p.role==='cat'&&p.stun<=0))tag(g,attacker,victim,w);
 for(const attacker of g.players.filter(p=>p.role==='cat'&&p.stun<=0))for(const victim of g.players.filter(p=>p.role==='mouse'&&p.stun<=0))tag(g,attacker,victim,w);
 if(g.time<=0){g.phase='ended';const ranks=Object.keys(GOALS).filter(r=>g.players.some(p=>p.role===r)).map(r=>[r,g[r+'Score']/Math.max(1,g.teamSizes[r]||1)]).sort((a,b)=>b[1]-a[1]);g.winner=ranks.length>1&&ranks[0][1]===ranks[1][1]?'draw':ranks[0]?.[0]||'draw';}
}
export function snapshot(g){const {eventDeck,nextItemId,...publicState}=g;return {...publicState,event:g.event?{...g.event}:null,food:g.food.map(({id,x,y,z,kind,active})=>({id,x,y,z,kind,active})),players:g.players.map(({input,jumpHeld,skillHeld,itemHeld,...p})=>p)};}
