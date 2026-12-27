import {gildVault} from './moonlight.js';
import {improved} from './art.js';
import {enchant} from './kitchen.js';
import {carveFountain} from './garden.js';
import {carousel} from './sweets.js';
import * as T from 'three';
import {PI,TAU,group,part,oval,block,cylinder,ring,path,jewel,star,pool,bake,face,low,halo,solid} from './illustration.js';
import {SPECIALS,WARNING,FADE,specialFor,sugarAngle} from './specials.js';
const gold=0xffaf24,lemon=0xffe47b,white=0xfff8e5,dark=0x352038,red=0xe84550;
const clamp=x=>Math.max(0,Math.min(1,x));
function cauldron(root){
 const g=group(root),fx=group(root);
 const shape=[[.55,.13],[1.11,.23],[1.53,.53],[1.62,.92],[1.55,1.34],[1.33,1.64],[1.34,1.86],[1.5,1.925],[1.48,2.07],[1.26,2.04],[1.21,1.77],[.1,.31]];
 solid(g,new T.LatheGeometry(shape.map(([a,b])=>new T.Vector2(a,b)),48),0x211e3c);
 ring(g,0x87503b,0,1.786,0,1.36,.07);ring(g,0x945450,0,.479,0,1.463,.057);
 cylinder(fx,0xff87ba,0,1.95,0,1.27,.11);
 for(const s of [-1,1]){
  ring(g,0x311d35,s*1.62,1.31,0,.467,.126,false);
  oval(g,0xa56538,s*1.478,1.38,0,.155);
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  oval(fx,i%2?0xffe9c1:0xffc3dc,Math.sin(a)*.89,2.006,Math.cos(a)*.89,.196,.105,.16);
  const veg=group(g,Math.sin(a+.34)*1.1,2.126,Math.cos(a+.34)*1.1);veg.rotation.y=Math.sin(a)*.89;
  oval(veg,i%2?0xdf1939:0x68aa38,0,0,0,.256,.247,.237);
  face(veg,0,.017,.228,.463);
  for(const s of [-1,1])oval(veg,0x2f9f56,s*.071,.246,0,.133,.054,.048).rotation.z=.55*s;
  if(i%3===0){cylinder(veg,0x21192b,0,.347,0,.11,.18);cylinder(veg,gold,0,.264,0,.173,.041);}
 }
 star(g,gold,0,.97,1.62,.263);
 bake(g);bake(fx,true);
 if(improved)enchant(root,g);
 halo(root,0xff75b9,0,2.157,.69,2.35,.57,.57);
 return g;
}
function fountain(root){
 const g=group(root),fx=group(root);
 const sandstone=0xffcb88;
 for(const [y,r,h,c] of [[.13,2.04,.23,0xd6905c],[.41,1.93,.42,0xf3b775],[.68,2.086,.195,sandstone],[.778,1.844,.047,0x3bb1dd]]){
  cylinder(g,c,0,y,0,r,h,r,8);
 }
 cylinder(fx,0x78daff,0,.804,0,1.718,.038,1.718,8);
 for(const [y,r,h,b] of [[1,.61,.46,.71],[1.73,.315,1.32,.41],[2.39,.565,.24,.39],[2.58,.51,.116,.515]])cylinder(g,sandstone,0,y,0,r,h,b,8);
 oval(g,0xffce8d,0,2.93,0,.337);
 for(let i=0;i<34;i++){
  const a=i*TAU/34,q=group(g);q.rotation.y=a;
  low(q,i%2?0x346e38:0x428b34,0,.239,2.198,.362,.286,.396);
  const flower=group(q,0,.47,2.245);flower.rotation.x=-.79;
  for(let j=0;j<5;j++)low(flower,[0xff3664,0xfffcdf,0xff8596][i%3],.112*Math.sin(j*TAU/5),.112*Math.cos(j*TAU/5),0,.104,.103,.054);
  low(flower,0xffca25,0,0,.056,.081);
 }
 bake(fx,true);bake(g);if(improved)carveFountain(root);return g;
}
function candy(root){
 if(improved)return carousel(root);
 const g=group(root);
 cylinder(g,0x913429,0,.314,0,.574,.379,.679);
 cylinder(g,gold,0,.616,0,.317,.42,.4);
 cylinder(g,0xff3d68,0,.828,0,.365,.13);
 star(g,0xffe025,0,1.43,0,.648);
 const stick=group(g,0,.588,0);stick.rotation.z=PI/2;
 cylinder(stick,0xffedf1,0,0,0,.19,6.14);
 for(let i=-12;i<=12;i++){
  const b=cylinder(stick,0xeb104c,0,i*.241,0,.204,.134);b.rotation.z=.36;
 }
 for(const s of [-1,1])oval(stick,0xfa2d5f,0,3.046*s,0,.207);
 return bake(g);
}
function vault(root){
 const g=group(root);
 cylinder(g,0x2b3045,0,.16,0,1.68,.22,1.75,12);
 ring(g,gold,0,.28,0,1.63,.081);
 for(let i=0;i<12;i++){
  const t=group(g);t.rotation.y=i*PI/6;
  block(t,gold,0,.17,1.78,.41,.22,.36,.04);
 }
 block(g,0x204457,0,.76,0,2.32,1.01,1.48,.12);
 for(const y of [.43,1.16])block(g,gold,0,y,0,2.45,.16,1.62,.052);
 for(const s of [-1,1]){
  block(g,gold,s*.95,.78,0,.22,.98,1.57,.033);
  for(let i=0;i<3;i++)oval(g,lemon,s*.95,.52+i*.232,.806,.062);
 }
 if(!improved)block(g,0x793042,0,.99,.84,.63,.55,.12,.06);
 if(!improved)star(g,lemon,0,1.02,.924,.255);
 for(let i=0;i<29;i++){
  const a=i*2.4,r=(i%8)*.14;
  cylinder(g,i%3?gold:lemon,Math.sin(a)*r,1.46-r*.27,Math.cos(a)*r*.6,.22,.116).rotation.z=Math.sin(a)*.36;
 }
 for(let i=0;i<4;i++)jewel(g,[0x22eece,0xe63d59,0xa05aed,0x65eeff][i],-.8+i*.55,1.43,.27*Math.sin(i*4),.235);
 bake(g);
 const lid=group(root,0,1.23,-.79);
 block(lid,0x178a76,0,.24,.77,2.38,.51,1.55,.18);
 block(lid,gold,0,.032,.77,2.44,.13,1.65,.046);
 block(lid,0x123547,0,-.043,.77,2.11,.07,1.34,.02);
 for(const x of [-.96,0,.96])block(lid,gold,x,.25,.77,.17,.56,1.59,.076);
 for(const s of [-1,1])star(lid,lemon,s*.69,-.1,.78,.23).rotation.x=PI/2;
 bake(lid);if(improved)gildVault(root,lid);return lid;
}
function splash(root,s){
 const c={potion:0xff74bb,spray:0x23cdea,candy:0xff8fe1,vault:0x65ffda}[s.kind];
 const aura=group(root),bright=group(root);
 // Organic scallops around the event props. Arc segments at the edge show the exact radius.
 const r=s.radius;
 const shape=new T.Shape();
 for(let i=0;i<=128;i++){
  const a=i*TAU/128,k=s.kind==='vault'?.93:.78+Math.cos(7*a)*.09+Math.sin(11*a)*.047+Math.cos(3*a)*.059;
  shape[i?'lineTo':'moveTo'](r*k*Math.cos(a),r*k*Math.sin(a));
 }
 const mat=new T.MeshBasicMaterial({color:c,transparent:true,opacity:s.kind==='vault'||s.kind==='candy'?.12:improved?.46:.65,depthWrite:false});
 const floor=part(aura,new T.ShapeGeometry(shape),mat,0,.122,0);floor.rotation.x=-PI/2;
 for(let i=0;i<26;i++){
  const h=group(bright);h.rotation.y=i*TAU/26;
  const hue=i%2?s.color:0xfff6ce;
  block(h,hue,0,.141,r-.018,.15*r,.026,.069);
  if(i%2===0)block(h,hue,0,.142,r-.33,.112,.018,.112).rotation.y=.785;
  if(s.kind==='vault'){
   if(i%2===0)star(h,0xffec8d,0,.145,r-.52,.14,4).rotation.x=-PI/2;
  }else{
   const k=s.kind==='candy'?0xff57d2:0xffffff;
   oval(h,i%3?c:k,0,.077,r*(.79+.10*Math.sin(i*1.13)),.09+.05*Math.sin(i),.012,.058);
   if(i%3===0)oval(h,k,.22,.084,r*.68,.21,.013,.048);
  }
 }
 if(s.kind==='vault'||s.kind==='candy'){
  ring(bright,s.color,0,.142,0,r-.17,.022);
  ring(bright,s.kind==='vault'?0xffec7e:0x27ede9,0,.141,0,r-.78,.027);
 }
 bake(bright,true);
 pool(aura,0x301933,0,.09,0,2.38,1.6,.64).renderOrder=2;
 pool(root,s.color,0,.055,0,r*1.63,r*1.63,.39,true);
 return {aura,bright};
}
function jets(root){
 const jets=group(root);
 for(let i=0;i<6;i++){
  const arm=group(jets);arm.rotation.y=i*PI/3;
  const q=i%2?.978:1;
  const points=[[.21,2.23,0],[.6,2.36*q,0],[.94,2.16*q,0],[1.18,1.74*q,0],[1.32,.82,0]];
  path(arm,0x35cfff,points,.052);
  path(arm,0xadffff,points.map(([x,y,z])=>[x,y+.051,z+.028]),.035);
  for(let j=0;j<5;j++){
   const a=TAU*j/5;
   oval(arm,0xbeffff,1.32+Math.sin(a)*.15,.89,Math.cos(a)*.21,.068,.235,.074).rotation.z=.64*Math.sin(a);
  }
  ring(arm,0xd3ffff,1.32,.86,0,.264,.025);
 }
 return bake(jets,true);
}
function burst(root,kind){
 const vault=kind==='vault',count=vault?13:kind==='candy'?8:kind==='spray'?27:31;
 const geo=vault?new T.CylinderGeometry(.155,.155,.056,12):kind==='candy'?new T.BoxGeometry(.31,.042,.237):new T.SphereGeometry(1,9,6);
 const m=new T.MeshStandardMaterial({color:vault?0xffce32:0xffffff,roughness:.39,metalness:vault?.25:0,emissive:vault?0xcc5200:kind==='potion'?0xe26388:0x222222});
 const inst=new T.InstancedMesh(geo,m,count);
 if(kind==='candy')for(let i=0;i<count;i++)inst.setColorAt(i,new T.Color([0x71fff6,0xff5791,0xffde5b][i%3]));
 if(improved)inst.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),4.6);else inst.frustumCulled=false;root.add(inst);return inst;
}
const temp=new T.Object3D();
function particles(node,k,t){
 for(let i=0;i<node.count;i++){
  const u=(t*(k==='potion'?.58:.71)+i*.618)%1,a=i*2.39996+.21*t;
  const arc=4*u*(1-u);
  let r=.33+(1.6+.8*Math.abs(Math.sin(34*i)))*u,y=1.25*(1-u)+arc*(1.8+.82*Math.cos(i*6.74));
  temp.rotation.set(u*4.31,i+t*2.75,3*u);
  temp.scale.setScalar(1);
  if(k==='potion'){
   const size=(i%3?.077:.16)*Math.pow(arc,.55);
   temp.scale.set(size*1.24,size,size);
   y=1.98+u*(.76+.71*Math.sin(i*5));r=.33+.73*Math.sin(i*4.31);
  }else if(k==='spray'){
   temp.scale.set(.069,.14,.069);r=.31+u*1.45;y=.8+arc*(.7+.41*Math.sin(i*4))+1.37*(1-u);
  }
  temp.position.set(Math.cos(a)*r,y+.135,Math.sin(a)*r*.89);
  temp.updateMatrix();node.setMatrixAt(i,temp.matrix);
 }
 node.instanceMatrix.needsUpdate=true;
}
function rays(root){
 const fan=group(root);
 const pos=[],color=[];
 for(let i=0;i<10;i++){
  const a=i*TAU/10,h=i%2?2.31:3.66;
  pos.push(0,1.3,0,Math.cos(a-.17)*1.84,h,Math.sin(a-.17)*1.84,Math.cos(a+.17)*1.84,h,Math.sin(a+.17)*1.84);
  color.push(1,.83,.18,improved?.35:.72,1,.47,.03,0,1,.8,.12,0);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,4));
 part(fan,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 return fan;
}
function createMarker(s){
 const root=group(),effect=group(root);
 const {bright,aura}=splash(root,s);effect.add(aura);
 const source=group(effect),prop=({potion:cauldron,spray:fountain,candy,vault})[s.kind](source);
 const streams=s.kind==='spray'?jets(effect):null,fan=s.kind==='vault'?rays(effect):null;
 const glints=group(effect);
 for(let i=0;i<12;i++){
  const a=i*2.4;
  star(glints,i%2?0xffffff:lemon,Math.cos(a)*(1.8+.79*(i%3)/2),.37+(i*1.61)%2.66,Math.sin(a)*1.66,.077+.083*Math.sin(i)**2,4,.25).rotation.x=-.66;
 }
 bake(glints,true);
 const motes=burst(effect,s.kind);
 const warning=group(root);
 for(let i=0;i<4;i++){
  const t=group(warning);t.rotation.y=i*PI/2;
  for(const j of [-1,1])block(t,lemon,j*.218,.107,s.radius-.48,.64,.034,.19).rotation.y=-j*.62;
 }
 bake(warning,true);
 return {root,effect,prop,source,bright,streams,fan,motes,glints,warning};
}
export function buildSpecialLayer(map){
 const def=SPECIALS[map],k=def.kind,root=group(),markers=[];
 // Copies use the same immutable buffers. Instanced particles keep per-site transforms.
 const model=createMarker(def);
 let ripple=null;
 if(k==='spray')model.root.traverse(n=>{if(n.material?.uniforms?.phase)ripple=n.material.uniforms.phase;});
 for(const [i,[x,z]] of def.centers.entries()){
  const m=i?copyMarker(model):model;
  m.root.position.set(x,0,z);root.add(m.root);markers.push(m);
 }
 root.visible=false;
 return {root,update(state,player=null){
  root.visible=!!specialFor(state)&&state.map===map;
  if(!root.visible)return;
  const e=state.event,elapsed=e.duration-e.remaining,t=elapsed-WARNING;
  if(ripple)ripple.value=t;
  for(const [i,m] of markers.entries()){
   m.root.visible=!(e.taken&(1<<i));
   if(!m.root.visible)continue;
   const fade=clamp(e.remaining/FADE);
   m.bright.rotation.y=elapsed*.24;
   m.bright.scale.setScalar(t<0?.86+.14*clamp(elapsed/WARNING):fade);
   m.warning.visible=t<0;
   m.warning.scale.setScalar(.95+Math.sin(elapsed*10)*.08);
   m.effect.visible=t>=0;if(t<0)continue;
   m.effect.position.y=k==='candy'?.085:0;
   if(k!=='candy'){
    const behind=player&&Math.abs(player.x-m.root.position.x)<1.76&&player.z-m.root.position.z<.82&&player.z-m.root.position.z>-2.65&&player.y<1.8;
    m.source.scale.setScalar(behind?.39:1);
    if(m.streams)m.streams.visible=!behind;
    m.motes.visible=!behind;m.glints.visible=!behind;
   }
   const tt=t+i*.73;
   m.effect.scale.setScalar(fade*(1-Math.exp(-9*t)*Math.cos(t*14)));
   m.glints.rotation.y=tt*.47;m.glints.scale.setScalar(1+.095*Math.sin(4*tt));
   if(k==='potion')m.source.rotation.z=Math.sin(tt*3)*.058;
   if(k==='spray'){m.streams.rotation.y=tt*.44;m.source.rotation.y=.42*Math.sin(tt*2);}
   if(k==='candy')m.source.rotation.y=sugarAngle(e,i);
   if(k==='vault'){
    m.prop.rotation.x=-1.93*clamp((t-.55)*1.8)+.074*Math.sin(3*tt);m.fan.rotation.y=tt*.55;
   }
   particles(m.motes,k,tt);
  }
 }};
}
function copyMarker(base){
 const root=base.root.clone(true),original=[],clone=[];
 base.root.traverse(n=>original.push(n));root.traverse(n=>clone.push(n));
 return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v?clone[original.indexOf(v)]:null]));
}
