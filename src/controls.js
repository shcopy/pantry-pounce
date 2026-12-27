// Normalize an analog stick with a small radial dead zone and a circular reach.
export function stickVector(dx,dz,radius,deadzone=.12){
 if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Number.isFinite(radius)||radius<=0)return{x:0,z:0};
 const distance=Math.hypot(dx,dz);if(distance<=radius*deadzone)return{x:0,z:0};
 const strength=Math.min(1,(distance/radius-deadzone)/(1-deadzone));
 return{x:dx/distance*strength,z:dz/distance*strength};
}
export function combineDirections(x,z,stick){
 const a=x+(stick?.x||0),b=z+(stick?.z||0),n=Math.max(1,Math.hypot(a,b));
 return{x:a/n,z:b/n};
}
