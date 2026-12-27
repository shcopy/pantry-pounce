// Keep the hero inside the central safe frame, even at arena corners.
// Bias the camera toward playable space, but never lose the hero behind side HUDs.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function followFrame(world,player,aspect=1.6,wide=false){
 const a=clamp(Number.isFinite(aspect)?aspect:1.6,.42,3.4),p=player||{x:0,y:0,z:0};
 const zoom=(wide?1.58:1)*Math.max(1,Math.min(1.45,.78/a));
 const height=12.3*zoom,depth=10.8*zoom,groundY=.65;
 const halfH=Math.hypot(height-groundY,depth)*Math.tan(46*Math.PI/360);
 const halfW=halfH*a,halfZ=halfH/Math.sin(Math.atan2(height-groundY,depth));
 const steer=(position,limit,view,maxShift=.43)=>{
  const inset=Math.min(limit*.75,view*.85);
  const safeCenter=clamp(position,-limit+inset,limit-inset);
  return position+clamp(safeCenter-position,-view*maxShift,view*maxShift);
 };
 const x=steer(p.x,world.halfX,halfW,a<1?.25:.43),z=steer(p.z,world.halfZ,halfZ,a<1?.10:.43);
 const y=groundY+Math.max(0,p.y||0)*.40;
 return{target:{x,y,z},position:{x,y:y+height-groundY,z:z+depth}};
}

// True orthographic overhead camera, always containing the entire arena.
export function overviewFrame(world,aspect=1.6){
 const a=clamp(Number.isFinite(aspect)?aspect:1.6,.42,3.4);
 const halfW=world.halfX+5,halfH=world.halfZ+5;
 const vertical=Math.max(halfH,halfW/a);
 return{left:-vertical*a,right:vertical*a,top:vertical,bottom:-vertical};
}

export function stageFrame(id,aspect){
 const [z,height,depth,y]={
  kitchen:[-14.3,4.3,8.96,1.76],
  yard:[-14,10,13.51,.09],
  den:[-14.5,3.3,10.65,2.34],
  alley:[-3.5,5.28,10.85,.95]
 }[id];
 const zoom=Math.min(1.98,Math.max(1,1.08/aspect));
 return {position:[0,height*zoom,z+depth*zoom],target:[0,y,z]};
}
