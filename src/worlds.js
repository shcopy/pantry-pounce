// Shared authoritative map geometry; visual objects use the same collision dimensions.
const o=(x,z,w,d,h,type)=>({x,z,w,d,h,type});
export const WORLDS={
 kitchen:{name:'魔藥廚房',description:'避開冒泡的魔藥，翻過料理台',halfX:27,halfZ:20,theme:'kitchen',music:'jazz',
  // Full-width cabinet run, measured from the rear wall towards the play area.
  rearCounter:{wallOffset:-.45,doorZ:1.12,doorDepth:.095},
  obstacles:[
 o(-8,-4,5,3,1.8,'counter'),o(8,4,5,3,1.8,'counter'),o(0,0,5,3,1.45,'table'),o(-13,7,3,2,1,'crate'),o(13,-7,3,2,1,'crate'),o(-6.5,-14.5,4.2,2.6,1.53,'shelf'),o(6.5,-14.5,4.2,2.6,1.53,'shelf'),o(-21,-10,5,3,1.8,'counter'),o(21,10,5,3,1.8,'counter'),o(-19,12,4,3,1.45,'table'),o(19,-13,4,3,1.45,'table'),o(0,15,6,2,1.6,'shelf'),o(-20,0,3,3,2.8,'fridge')]},
 yard:{name:'向日葵花園',description:'穿過花圃，搭噴泉跳到高處',halfX:32,halfZ:24,theme:'yard',music:'bossa',obstacles:[
 o(-19,-12,7,6,2.6,'doghouse'),o(18,-12,5,4,1.7,'bench'),o(-11,7,5,3,1.1,'planter'),o(11,9,5,3,1.1,'planter'),o(-6,-14,4,3,1.3,'planter'),o(6,-14,4,3,1.3,'planter'),o(-4.7,-6,4.5,2.8,1.1,'planter'),o(5.8,-6,5,2.7,1.1,'planter'),o(0,0,4,2,1.25,'bench'),o(-24,13,3,3,1.1,'crate'),o(25,13,3,3,1.1,'crate'),o(0,18,7,3,1.15,'bench'),o(-10,-17,3,3,4.7,'tree'),o(10,-17,3,3,4.7,'tree'),o(-26,0,3,3,4.7,'tree'),o(27,0,3,3,4.7,'tree'),
 ...[-1,1].flatMap(s=>[[13,0,1.08],[5.6,12,.76],[18,18,1.22],[27,-7,.81],[19,4,.76]].map(([x,z,k])=>o(x*s,z,4.5*k,3.1*k,1.1,'planter')))]},
 alley:{name:'糖霜賽道',description:'沿巧克力跑道衝刺，閃過旋轉糖棒',halfX:30,halfZ:18,theme:'alley',music:'chase',obstacles:[
 o(-16,-10,3,3,4.35,'dumpster'),o(17,10,3,3,4.35,'dumpster'),o(-8,4,4,3,1.1,'crate'),o(8,-4,4,3,1.1,'crate'),o(-6.4,-10,3,3,4.45,'barrel'),o(-24,6,4,3,1.4,'crate'),o(24,-6,4,3,1.4,'crate'),o(7.6,-11,3.6,3.6,5.22,'bench'),o(-6,12,3,3,4.35,'bench'),o(22,-13,3,3,4.45,'barrel'),o(-22,13,3,3,4.45,'barrel')]},
 den:{name:'月光閣樓',description:'在月光照亮的木閣樓爭奪寶箱',halfX:26,halfZ:20,theme:'den',music:'bossa',obstacles:[
 o(0,0,6,6,1.45,'roundtable'),o(-15,-12,7,3,2.1,'shelf'),o(15,-12,7,3,2.1,'shelf'),o(-6.7,-14.6,3.5,2.3,1.4,'crate'),o(6.7,-14.6,3.5,2.3,1.4,'crate'),o(-16,8,4,3,1.1,'crate'),o(16,8,4,3,1.1,'crate'),o(-8,-6,3,3,1.4,'barrel'),o(8,-6,3,3,1.4,'barrel'),o(0,13,6,3,1.3,'bench'),o(-21,0,3,4,1.6,'shelf'),o(21,0,3,4,1.6,'shelf')]}
};
export function rearFaceZ(w){
 const c=w.rearCounter;
 return -w.halfZ+(c?c.wallOffset+c.doorZ+c.doorDepth/2:0);
}
export const DEFAULT_WORLD='kitchen';
export const worldFor=id=>WORLDS[typeof id==='string'&&Object.hasOwn(WORLDS,id)?id:DEFAULT_WORLD];
export function worldId(id){return typeof id==='string'&&Object.hasOwn(WORLDS,id)?id:DEFAULT_WORLD;}
export function spawns(world){const {halfX:x,halfZ:z}=world;return [[-x+3,z-3],[x-3,-z+3],[-x+3,-z+3],[x-3,z-3],[-6,z-3],[6,-z+3],[12,z-3],[-12,-z+3]];}
export function contains(o,x,z,r=0){return Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r;}
export function makeFood(world){
 const cells=[];let seed=109;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let x=-world.halfX+3;x<=world.halfX-3;x+=5.5)for(let z=-world.halfZ+3;z<=world.halfZ-3;z+=5.5){
  const a=x+(random()-.5)*1.4,b=z+(random()-.5)*1.4;
  if(b>=rearFaceZ(world)+1.1&&!world.obstacles.some(o=>contains(o,a,b,1.1))&&!spawns(world).some(([sx,sz])=>Math.hypot(a-sx,b-sz)<2))cells.push({x:a,z:b,y:0});
 }
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 const raised=world.obstacles.filter(o=>o.h<=2.1).slice(0,6).map(o=>({x:o.x,z:o.z,y:o.h,kind:'cheese'}));
 // If fewer than six platforms can be reached by a normal jump, put
 // the remaining cheese on the floor, never inside a tall prop.
 const floor=cells.slice(0,38-raised.length).map((p,i)=>({...p,kind:i>=24&&i<32?'treat':'cheese'}));
 return [...floor,...raised].map((p,id)=>({...p,id,active:true,respawn:0}));
}
