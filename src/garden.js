import * as T from 'three';
import {ground,texture,random,finish} from './art.js';
import {PI,TAU,part,group,low,oval,ring,cylinder,block,star,pool,bake} from './illustration.js';
const petals=[0xff2445,0xff799b,0xfffae4,0xffb30c,0xb484fb,0xff6420,0xffed92];
function bloom(parent,x,y,z,hue,size,n=7){
 const b=group(parent,x,y,z);b.rotation.set(-.79+.27*Math.sin(z*9),.3*Math.sin(x*8),2*x);
 for(let j=0;j<n;j++){
  const a=TAU*j/n;
  low(b,hue,.546*Math.sin(a),.546*Math.cos(a),0,n===6?.405:.308,.538,.231).rotation.z=-a;
 }
 low(b,hue===0xffb30c?0x924329:0xffb31d,0,0,.133,.378,.378,.217);
 b.scale.setScalar(size);
}
function sunny(g,x,y,z,h,rot){
 const a=group(g,x,y,z);a.rotation.z=rot;
 cylinder(a,0x52832b,0,h/2,0,.036,h,.051,6);
 for(const s of [-1,1])low(a,0x438535,.181*s,h*(.55+.124*s),0,.332,.121,.098).rotation.z=s*.55;
 const f=group(a,0,h,0);f.rotation.set(-.445,rot*2.2,.127);
 for(let j=0;j<15;j++){
  const angle=j*TAU/15;
  low(f,j%2?0xffda28:0xffb320,.351*Math.sin(angle),.351*Math.cos(angle),0,.094,.183,.084).rotation.z=-angle;
 }
 oval(f,0x8b4020,0,0,.043,.289,.288,.117);
 oval(f,0x5d2d1b,0,0,.088,.216,.217,.091);
}
function bed(seed){
 const b=group(),r=random(863+seed),sign=seed%2?-1:1;
 oval(b,0x60482b,0,.054,0,2.17,.174,1.446);
 for(let j=0;j<28;j++){
  const a=j*TAU/28;const p=group(b,Math.sin(a)*2.134,.115,Math.cos(a)*1.386);
  p.rotation.y=a+r()*.134;
  cylinder(p,j%3?0xffc281:0xf0a96b,0,0,0,.295,.185+r()*.094,.318,7).scale.z=.755;
 }
 for(let i=0;i<42;i++){
  const x=1.814*Math.sin(2.4*i),z=1.081*Math.cos(2.4*i),a=group(b,x*.89,.341,z*.9);
  low(a,i%2?0x226840:0x358437,0,0,0,.461,.374,.458);
  for(let j=0;j<3;j++)low(a,j%2?0x559738:0x288b51,r()*.36-.18,.194,r()*.45-.218,.095,.334,.13).rotation.z=(r()-.5)*2.27;
 }
 const dome=group(b,sign*.69,.849,-.362);
 oval(dome,0x0f5652,0,0,0,.888,.9,.807);
 for(let j=0;j<22;j++){
  const a=j*2.4,h=r()*.68,t=Math.sqrt(.716-h*h);
  low(dome,j%2?0x186864:0x175a59,t*Math.sin(a),h,t*Math.cos(a),.275,.258,.265);
 }
 for(let k=0;k<7;k++){
  const a=k*2.4,h=r()*.626+.139,t=Math.sqrt(.962-h*h);
  const tuft=group(dome,Math.sin(a)*t,h,Math.cos(a)*t);
  for(let j=0;j<9;j++)low(tuft,[0x8ab3ff,0xb8d7ff,0x6384de][j%3],.133*Math.sin(j*2.4),.128*Math.cos(j*2.4),.122*Math.sin(j*3.9),.129);
 }
 for(let i=0;i<19;i++){
  const a=2.4*i,k=r()*.457;
  low(b,i%3?0x8dce84:0xc9ed92,-sign*1.08+k*Math.sin(a),.74+k*.25,.127+k*Math.cos(a),.168,.46+r()*.19,.17).rotation.z=(r()-.5)*.859;
 }
 for(let j=0;j<11;j++){
  const x=(.2+r()*1.368)*-sign,h=.863+r()*.762,z=-.64+r()*.45;
  cylinder(b,0x598a3f,x,h/2,z,.024,h,.028,5);
  for(let i=0;i<5;i++)low(b,i%2?0xbb77ed:0x9448c5,x+.018*i,h+.085*i,z,.107-i*.012,.109,.087);
 }
 for(let i=0;i<62;i++){
  const a=(i/62-.5)*4.35,dx=Math.sin(a)*(1.53+r()*.464),dz=Math.cos(a)*(.735+r()*.504);
  const h=.569+r()*.316;
  bloom(b,dx,h,dz,petals[(Math.floor(i/6)+seed*2)%7],.132+r()*.112,i%2?6:8);
 }
 for(let i=0;i<3;i++){
  const x=sign*(1.62-i*.802);
  sunny(b,x,0,-.661,1.917+.817*r(),(i-1)*sign*.11+(r()-.5)*.091);
 }
 bake(b);return b;
}
function butterfly(parent,hue){
 const b=group(parent);
 for(const s of [-1,1]){
  const wing=group(b);
  oval(wing,hue,.111*s,0,-.051,.118,.025,.128);
  oval(wing,hue,.084*s,0,.075,.085,.021,.081);
  oval(wing,0xffeffe,.149*s,.022,-.087,.047,.01,.043);
  bake(wing);
 }
 return b;
}
export function botanical(room,w){
 const p=group(room),g=group(p),r=random(89),z=-w.halfZ-1.03;
 const lawn=texture(768,768,c=>{
  c.fillStyle='#95c336';c.fillRect(0,0,768,768);
  for(let j=0;j<4700;j++){
   const x=r()*768,y=r()*768;
   c.fillStyle=j%2?'#d9eb5942':'#6aab341f';c.beginPath();c.ellipse(x,y,r()*10+1,r()*6+1,.28,0,TAU);c.fill();
   if(j%8===0){c.strokeStyle='#568f3033';c.lineWidth=2;c.beginPath();c.moveTo(x-3,y-4);c.lineTo(x,y+1);c.lineTo(x+4,y-6);c.stroke();}
  }
 });
 ground(p,w,lawn,14,.97);
 const beds=[bed(1),bed(2),bed(3)];let idx=0;
 for(const o of w.obstacles){
  if(o.type==='planter'){
   const b=beds[idx++%beds.length].clone();p.add(b);b.position.set(o.x,0,o.z);b.scale.set(o.w/4.76,.96+r()*.142,o.d/3.27);
   pool(p,0x143912,o.x+.41,.033,o.z+.224,o.w*.785,o.d*.781,.72);
  }else if(o.type==='tree'){
   for(let j=0;j<14;j++){
    const a=j*2.4;
    low(g,[0x397e33,0x579438,0x85b63d][j%3],o.x+1.044*Math.sin(a),2.56+r(),o.z+.82*Math.cos(a),1.131,1.124,1.206);
   }
  }
 }
 for(const s of [-1,1]){
  block(g,0x77aa23,s*(w.halfX+.74),.668,0,1.33,1.828,51,.31);
  for(const dx of [3.69,8,15.2,22,29]){
   const x=dx*s;
   cylinder(g,0x72492a,x,1.852,z-1.13,.15,3.705,.362,9);
   for(let j=0;j<9;j++){
    const a=j*2.4;
    low(g,[0x428831,0x6da636,0x82b930][j%3],x+1.176*Math.sin(a),3.976+r()*.849,z-2.15+1.258*Math.cos(a),1.829,1.79,1.78);
   }
  }
 }
 block(g,0x99c431,0,-.215,z-14,83,.38,30.2);
 for(let i=-8;i<=8;i++){
  block(g,0x79ab20,i*4,.654,z-.611,4.187,1.434,1.472,.272);
  for(let j=0;j<18;j++)low(g,j%2?0x8cbe29:0x7fb52e,i*4+(r()-.5)*4,1.373,z-.14,.187,.169,.187);
  if(i%3===0){
   for(let j=0;j<5;j++)oval(g,j%2?0x528a19:0x608f1b,i*4,.97+j*.613,z-.475,.972-j*.14,1.276,.977-j*.141);
  }
  for(let j=0;j<3;j++)sunny(g,i*4+j*1.242,0,z+.58,r()*1.05+1.812,(r()-.5)*.313);
 }
 // Terracotta planters sit along the back hedge outside the course.
 for(const x of [-7.51,-2.23,2.23,7.51]){
  const pot=group(g,x,0,z-.09);
  cylinder(pot,0xe57948,0,.448,0,.576,.86,.392,12);
  cylinder(pot,0xfbb979,0,.842,0,.634,.177,.632,12);
  for(let k=0;k<9;k++){
   const dx=.342*Math.sin(k*2.4),dy=.184*r()+1.025,dz=.27*Math.cos(k*2.4);
   low(pot,0x459437,dx,.982,dz,.186,.296,.17);
   bloom(pot,dx,dy+.151,dz,k%2?0xff9cd2:0xfffbda,.21);
  }
 }
 for(let i=0;i<145;i++){
  const x=(r()-.5)*62,zz=(r()-.5)*47;
  for(let j=0;j<3;j++)bloom(g,x+r()*.54,.072,zz+r()*.52,i%3?0xfffcd0:0xffdb72,.071+r()*.061,5);
 }
 bake(g);
 const planters=w.obstacles.filter(q=>q.type==='planter');
 const insects=Array.from({length:19},(_,i)=>{
  const b=butterfly(p,[0xff7f18,0x29b8ff,0xff56ad][i%3]),anchor=planters[i%planters.length];
  return {b,x:anchor.x,z:anchor.z};
 });
 return t=>insects.forEach(({b,x,z},i)=>{
  const a=t*.756+i*3.257;
  b.position.set(x+1.74*Math.cos(a),1.714+.37*Math.sin(t*2.2+i),z+Math.sin(a)*1.57);b.rotation.y=-a;
  b.children.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.52+.63*Math.sin(15*t+i)));
 });
}
export function carveFountain(root){
 const brass=group(root);
 for(const [h,rad] of [[.269,1.959],[.566,2.054],[.746,2.063]]){
  cylinder(brass,0xc18642,0,h,0,rad,.043,rad,8);
 }
 for(let i=0;i<8;i++){
  const g=group(brass);g.rotation.y=i*PI/4+PI/8;
  block(g,0xffe9af,0,1.686,.357,.112,1.143,.104,.034);
  oval(g,0xca8545,0,2.306,.461,.115,.114,.09);
  oval(g,0x46dfdc,0,2.306,.539,.081,.081,.035);
  star(g,0xffefc1,0,.434,1.812,.143,4);
 }
 for(const h of [1.159,1.294,2.171,2.585])ring(brass,0xf5af4e,0,h,0,h>2.4?.503:.405,.048);
 finish(brass,.17,.52);
 const water=new T.ShaderMaterial({
  uniforms:{phase:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float phase;
  void main(){
   vec2 q=v-.5;
   float ripples=sin(86.*length(q)+phase*3.+sin(v.x*27.+phase)*1.5);
   float foam=pow(max(0.,ripples),9.)*.46;
   gl_FragColor=vec4(mix(vec3(.052,.53,.88),vec3(.39,.94,1.),length(q)*1.49)+foam,1.);
   #include <colorspace_fragment>
  }`
 });
 const sheet=part(root,new T.CircleGeometry(1.812,8,PI/8),water,0,.836,0);sheet.rotation.x=-PI/2;
 return water;
}
