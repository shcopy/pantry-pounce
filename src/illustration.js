// Small solid-colour parts are baked into a single vertex-coloured mesh per moving piece.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PI=Math.PI, TAU=PI*2;
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g;
}
export function part(parent,shape,paint,x=0,y=0,z=0){
 const m=new T.Mesh(shape,paint);parent.add(m);m.position.set(x,y,z);return m;
}
const paint=new T.MeshBasicMaterial();
export function solid(parent,shape,color,x=0,y=0,z=0){
 const item=part(parent,shape,paint,x,y,z);
 item.userData.paint=color;return item;
}
export function bake(g,bright=false){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),bits=[];
 g.traverse(o=>{
  if(!o.isMesh||o.material!==paint)return;
  const raw=o.geometry,a=raw.index?raw.toNonIndexed():raw;
  a.deleteAttribute('uv');a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  const colors=new T.BufferAttribute(new Float32Array(a.attributes.position.count*3),3);
  const c=new T.Color(o.userData.paint);
  for(let i=0;i<colors.count;i++)colors.setXYZ(i,c.r,c.g,c.b);
  a.setAttribute('color',colors);bits.push(a);
  if(a!==raw)raw.dispose();
 });
 if(!bits.length)return g;
 const geo=mergeGeometries(bits);bits.forEach(b=>b.dispose());
 const m=bright?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
 g.clear();
 const result=part(g,geo,m);result.castShadow=result.receiveShadow=!bright;return g;
}
export function oval(p,c,x,y,z,a,b=a,d=a){
 const o=solid(p,new T.SphereGeometry(1,12,8),c,x,y,z);
 o.scale.set(a,b,d);return o;
}
export function block(p,c,x,y,z,w,h,d,r=0){
 return solid(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
}
export function cylinder(p,c,x,y,z,r,h,b=r,n=24){
 return solid(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z);
}
export function ring(p,c,x,y,z,r,t,flat=true){
 const o=solid(p,new T.TorusGeometry(r,t,6,32),c,x,y,z);
 if(flat)o.rotation.x=-PI/2;return o;
}
export function path(p,c,points,r){
 const spline=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
 return solid(p,new T.TubeGeometry(spline,16,r,6),c);
}
export function jewel(p,c,x,y,z,r){
 return solid(p,new T.OctahedronGeometry(r),c,x,y,z);
}
export function star(p,c,x,y,z,r,points=5,inner=.48){
 const shape=new T.Shape();
 for(let i=0;i<points*2;i++){
  const a=i*PI/points,h=i%2?r*inner:r;
  shape[i?'lineTo':'moveTo'](Math.sin(a)*h,Math.cos(a)*h);
 }
 shape.closePath();
 return solid(p,new T.ExtrudeGeometry(shape,{depth:r*.24,bevelSize:r*.065,bevelThickness:r*.06,bevelSegments:1}),c,x,y,z);
}
// A radial mesh gives a soft light pool or contact shadow with no texture fetch.
export function pool(p,c,x,y,z,rx,rz,opacity=.55,add=false){
 const geo=new T.CircleGeometry(1,32,0,TAU);
 const color=new T.Color(c),data=[];
 for(let i=0;i<geo.attributes.position.count;i++)data.push(color.r,color.g,color.b,i?0:opacity);
 geo.setAttribute('color',new T.Float32BufferAttribute(data,4));
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending});
 const f=part(p,geo,m,x,y,z);f.rotation.x=-PI/2;f.scale.set(rx,rz,1);return f;
}
export function face(p,x,y,z,sz){
 const h=group(p,x,y,z);h.scale.setScalar(sz);
 for(const s of [-1,1]){
  oval(h,0x431c39,s*.23,.06,0,.066,.094,.055);
  oval(h,0xffffff,s*.23-.017,.098,.052,.02);
  oval(h,0xff7172,s*.33,-.066,-.02,.083,.041,.038);
 }
 path(h,0x481932,[[-.10,-.035,.02],[0,-.11,.03],[.1,-.035,.02]],.022);
}
// Additive falloff for candle light, illuminated glass and atmospheric haze.
export function halo(p,c,x,y,z,r,alpha=.6,sy=1){
 const obj=pool(p,c,x,y,z,r,r*sy,alpha,true);obj.rotation.x=0;
 obj.renderOrder=3;return obj;
}
export function low(p,c,x,y,z,a,b=a,d=a){
 const blob=solid(p,new T.IcosahedronGeometry(1,0),c,x,y,z);blob.scale.set(a,b,d);return blob;
}
export function lamp(p,c,x,y,z,i,r){
 const l=new T.PointLight(c,i,r,2);p.add(l);l.position.set(x,y,z);return l;
}
