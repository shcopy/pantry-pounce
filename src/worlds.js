// Shared authoritative map geometry; visual objects use the same collision dimensions.
const o=(x,z,w,d,h,type)=>({x,z,w,d,h,type});
export const WORLDS={
 kitchen:{name:'晨光廚房',description:'翻越餐桌、料理台與置物箱',halfX:27,halfZ:20,theme:'kitchen',music:'jazz',obstacles:[
 o(-8,-4,5,3,1.8,'counter'),o(8,4,5,3,1.8,'counter'),o(0,0,5,3,1.45,'table'),o(-13,7,3,2,1,'crate'),o(13,-7,3,2,1,'crate'),o(0,-13,8,2,2,'shelf'),o(-21,-10,5,3,1.8,'counter'),o(21,10,5,3,1.8,'counter'),o(-19,12,4,3,1.45,'table'),o(19,-13,4,3,1.45,'table'),o(0,15,6,2,1.6,'shelf'),o(-20,0,3,3,2.8,'fridge')]},
 yard:{name:'陽光後院',description:'穿梭狗屋、木箱、花園與草地',halfX:32,halfZ:24,theme:'yard',music:'bossa',obstacles:[
 o(-19,-12,7,6,2.6,'doghouse'),o(18,-12,5,4,1.7,'bench'),o(-11,7,5,3,1.1,'planter'),o(11,9,5,3,1.1,'planter'),o(0,-7,5,4,1.45,'table'),o(-24,13,3,3,1.1,'crate'),o(25,13,3,3,1.1,'crate'),o(0,18,7,3,1.15,'bench'),o(-8,-18,3,3,2.8,'tree'),o(10,-18,3,3,2.8,'tree'),o(-26,0,3,3,2.8,'tree'),o(27,0,3,3,2.8,'tree')]},
 alley:{name:'霓虹小巷',description:'飛越貨箱與垃圾桶，在街角轉身',halfX:30,halfZ:18,theme:'alley',music:'chase',obstacles:[
 o(-16,-10,7,3,1.7,'dumpster'),o(17,10,7,3,1.7,'dumpster'),o(-8,4,4,3,1.1,'crate'),o(8,-4,4,3,1.1,'crate'),o(0,0,3,3,1.9,'barrel'),o(-24,6,4,3,1.4,'crate'),o(24,-6,4,3,1.4,'crate'),o(-2,-12,5,3,1.7,'bench'),o(2,12,5,3,1.7,'bench'),o(22,-13,3,3,1.5,'barrel'),o(-22,13,3,3,1.5,'barrel')]},
 den:{name:'地底起司堡',description:'圓桌、壁爐、藏寶箱與木製通道',halfX:26,halfZ:20,theme:'den',music:'bossa',obstacles:[
 o(0,0,6,6,1.45,'roundtable'),o(-15,-12,7,3,2.1,'shelf'),o(15,-12,7,3,2.1,'shelf'),o(0,-16,6,3,2.4,'fireplace'),o(-16,8,4,3,1.1,'crate'),o(16,8,4,3,1.1,'crate'),o(-8,-6,3,3,1.4,'barrel'),o(8,-6,3,3,1.4,'barrel'),o(0,13,6,3,1.3,'bench'),o(-21,0,3,4,1.6,'shelf'),o(21,0,3,4,1.6,'shelf')]}
};
export const DEFAULT_WORLD='kitchen';
export const worldFor=id=>WORLDS[typeof id==='string'&&Object.hasOwn(WORLDS,id)?id:DEFAULT_WORLD];
export function worldId(id){return typeof id==='string'&&Object.hasOwn(WORLDS,id)?id:DEFAULT_WORLD;}
export function spawns(world){const {halfX:x,halfZ:z}=world;return [[-x+3,z-3],[x-3,-z+3],[-x+3,-z+3],[x-3,z-3],[-6,z-3],[6,-z+3],[12,z-3],[-12,-z+3]];}
export function contains(o,x,z,r=0){return Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r;}
export function makeFood(world){
 const cells=[];let seed=109;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let x=-world.halfX+3;x<=world.halfX-3;x+=5.5)for(let z=-world.halfZ+3;z<=world.halfZ-3;z+=5.5){
  const a=x+(random()-.5)*1.4,b=z+(random()-.5)*1.4;
  if(!world.obstacles.some(o=>contains(o,a,b,1.1))&&!spawns(world).some(([sx,sz])=>Math.hypot(a-sx,b-sz)<2))cells.push({x:a,z:b,y:0});
 }
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 const floor=cells.slice(0,32).map((p,i)=>({...p,kind:i<24?'cheese':'treat'}));
 const raised=world.obstacles.filter(o=>o.h<=2.1).slice(0,6).map(o=>({x:o.x,z:o.z,y:o.h,kind:'cheese'}));
 return [...floor,...raised].map((p,id)=>({...p,id,active:true,respawn:0}));
}
