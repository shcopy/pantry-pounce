// Each marker is a playable floor area. The same data drives the worker, minimap and 3D effects.
export const WARNING=1.8, FADE=.55;
export const SPECIALS={
 kitchen:{kind:'potion',title:'魔藥沸騰',description:'跳過粉紅魔藥，踩到會減速',color:'#ff93cb',radius:3.1,
  centers:[[0,-14.3],[0,5.8],[-20,6],[18,-4],[13,13]]},
 yard:{kind:'spray',title:'噴泉大作戰',description:'踩進水花，借力跳上平台',color:'#60efff',radius:3.25,
  centers:[[0,-14],[-19,-4],[20,-4],[-10,18],[25,7]]},
 den:{kind:'vault',title:'月光寶藏',description:'搶先進入光圈，每箱加 3 分',color:'#69ffe4',radius:2.85,
  centers:[[0,-14.5],[-11,1],[11,1],[-9,13],[9,13]]},
 alley:{kind:'candy',title:'旋轉拐杖糖',description:'跳過糖棒，碰到會打滑',color:'#fff4b0',radius:3.15,
  centers:[[0,-3.5],[0,7],[-16,2],[16,0],[10,11]]}
};
export const specialFor=state=>{
 const def=SPECIALS[state?.map];
 return def&&state?.event?.kind===def.kind?def:null;
};
export const activeSite=(event,i)=>event.remaining>FADE&&event.remaining<=event.duration-WARNING&&!(event.taken&(1<<i));
export function sugarAngle(event,i){
 return (event.duration-event.remaining-WARNING)*1.85+i*.73;
}
export function siteAt(g,p){
 const spec=specialFor(g);
 if(!spec||!p.grounded||p.y>.06)return -1;
 return spec.centers.findIndex(([x,z],i)=>{
  const dx=p.x-x,dz=p.z-z;
  if(!activeSite(g.event,i)||Math.hypot(dx,dz)>=spec.radius)return false;
  if(spec.kind!=='candy')return true;
  const a=sugarAngle(g.event,i);
  return Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<.51;
 });
}
