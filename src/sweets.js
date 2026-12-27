import * as T from 'three';
import {PI,TAU,group,solid,block,ring,oval,star,pool,halo,cylinder,path,bake} from './illustration.js';
import {random,texture,ground,finish} from './art.js';
const syrup=0x612030,cream=0xfff1db,caramel=0xe48033,berry=0xf10052;
const candy=[0xff1660,0x24beff,0xffcf11,0x39ed9d,0xa05bff,0xff753d,0xffffff];
function piping(g,c,points,r,n=64){
 return solid(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x))),n,r,6),c);
}
function donut(parent,x,z,r,vertical,i,platform){
 const g=group(parent,x,vertical?.18:.438,z);g.scale.setScalar(r);
 if(platform){
  g.rotation.x=-PI/2;g.position.y=platform.h/2;
  g.scale.set(platform.w/2.8,platform.d/2.8,platform.h/.8);
 }
 solid(g,new T.TorusGeometry(1,.378,16,48),0xf29848);
 const icing=vertical?syrup:i%2?0xff3495:0xfff7e1;
 // Wavy edges follow the curvature of the pastry and drip down the outside.
 const glaze=new T.TorusGeometry(1,.399,16,72),attr=glaze.attributes.position;
 for(let n=0;n<attr.count;n++){
  const a=n%73*TAU/72,b=Math.floor(n/73)/16;
  const t=.178+.111*Math.cos(9*a)+.104*Math.sin(13*a)-Math.pow(.5+.5*Math.sin(7*a),5)*.744;
  const angle=t+(PI-t-.15)*b,rad=1+.399*Math.cos(angle);
  attr.setXYZ(n,Math.cos(a)*rad,Math.sin(a)*rad,.399*Math.sin(angle));
 }
 glaze.computeVertexNormals();solid(g,glaze,icing);
 const rgen=random(i+671);
 for(let j=0;j<88;j++){
  const a=j*2.4,b=.39+2.36*rgen(),rad=1+.409*Math.cos(b);
  const v=group(g,Math.cos(a)*rad,Math.sin(a)*rad,.406*Math.sin(b));v.rotation.set(0,PI/2-b,a,'ZYX');
  block(v,candy[j%7],0,0,.008,.127,.038,.024).rotation.z=rgen()*TAU;
 }
}
function cupcake(parent,x,z,scale,i){
 const g=group(parent,x,0,z);g.scale.setScalar(scale);
 const wrapper=i%2?0xd83397:0x923dcc,frost=i%3?cream:0xff99b8;
 cylinder(g,wrapper,0,.67,0,1.117,1.321,.832,24);
 for(let j=0;j<26;j++){
  const layer=group(g);layer.rotation.y=j*TAU/26;
  block(layer,i%2?0xf75bb8:0xd465d7,0,.661,.975,.129,1.323,.048).rotation.x=.216;
 }
 cylinder(g,0x9d462c,0,1.316,0,1.144,.21,1.148,28);
 oval(g,frost,0,1.674,0,1.185,.532,1.185);
 const points=[];
 for(let j=0;j<76;j++){
  const a=j*.242,r=.975*(1-j/77);
  points.push([Math.sin(a)*r,1.565+j*.016+.18*(j/75)**8,Math.cos(a)*r]);
 }
 piping(g,frost,points,.258,87);
 for(let j=0;j<22;j++){
  const a=j*2.4,c=j*.19%1,r=1.172-.625*c;
  oval(g,j%2?berry:0xffbe35,r*Math.cos(a),1.635+.799*c,r*Math.sin(a),.084);
 }
 oval(g,berry,.037,3.167,0,.359);
 oval(g,cream,-.107,3.322,.253,.061,.082,.022);
 path(g,0x49763b,[[0,3.396,0],[.137,3.698,0],[.394,3.798,0]],.047);
}
function cone(parent,x,z,size){
 const g=group(parent,x,0,z);g.scale.setScalar(size);
 cylinder(g,0xffc369,0,1.899,0,.085,3.81,1.24,22);
 // Two counter-rotating ridges press a diamond pattern into the wafer.
 for(const s of [-1,1])for(let j=0;j<10;j++){
  const pts=[];
  for(let i=0;i<14;i++){
   const y=i*.244,r=1.234-.302*y,a=j*TAU/10+s*(.83*y+.167*y*y);
   pts.push([r*Math.cos(a),y,r*Math.sin(a)]);
  }
  piping(g,0xe18a43,pts,.031,18);
 }
 cylinder(g,syrup,0,3.493,0,.035,1.632,.497,18);
 for(let j=0;j<8;j++)oval(g,syrup,.404*Math.sin(j*PI/4),2.729,.404*Math.cos(j*PI/4),.102,j%2?.322:.162,.106);
}
function mint(parent,x,z,size,c){
 const base=group(parent,x,0,z);base.scale.setScalar(size);
 cylinder(base,cream,0,1.486,0,.094,3.124);
 const roll=group(base,0,3.041,0);roll.rotation.z=x*.425;
 oval(roll,cream,0,0,0,.923,.923,.164);
 const pts=[];
 for(let j=0;j<74;j++){
  const a=j*.256,r=.043+j*.0116;
  pts.push([r*Math.cos(a),r*Math.sin(a),.133]);
 }
 piping(roll,c,pts,.087,76);ring(roll,c,0,0,0,.92,.056,false);
}
function track(p,w){
 const g=group(p),details=group(p),z=-w.halfZ;
 block(g,0x51212a,0,.003,0,6.33,.048,2*w.halfZ);
 for(let row=0;row<28;row++){
  const zz=z+(row+.5)*2*w.halfZ/28;
  for(let i=-2;i<=2;i++){
   const x=i*1.236;
   block(g,0x75321f,x,.032,zz,1.213,.069,1.26,.033);
   block(g,(i+row)%2?0x9b4f36:0x944832,x,.069,zz,1.101,.066,1.154,.031);
   block(g,0x713025,x,.102,zz,.904,.009,.948);
   block(g,0x934228,x,.109,zz,.841,.012,.89);
  }
  for(const s of [-1,1]){
   const x=s*3.016;
   block(details,row%2?cream:berry,x,.085,zz,.149,.068,1.28);
   oval(details,candy[(row+2*s+7)%7],s*(3.521+.127*Math.sin(row)),.05,zz,.257,.131,.231);
  }
 }
 finish(g,.024,.346).castShadow=false;finish(details,.055,.245).castShadow=false;
}
export function confectionery(room,w){
 const p=group(room),r=random(565),hills=group(p),pastries=group(p),street=group(p),z=-w.halfZ;
 ground(p,w,texture(512,512,c=>{
  c.fillStyle='#ec66ce';c.fillRect(0,0,512,512);
  for(let i=0;i<720;i++){
   c.fillStyle=i%3?'#ef8fe042':'#d848b945';
   c.beginPath();c.ellipse(r()*512,r()*512,r()*9+1,r()*6+1,.21,0,TAU);c.fill();
  }
 }),14,.571);
 track(p,w);
 block(hills,0xd04ab4,0,-.255,z-6.28,72,.491,12.56);
 // A caramel wafer and spun sugar fill the doughnut at the edge of the arena.
 const gate=group(pastries,0,.14,z-2.34);
 oval(gate,0x601d57,0,0,0,2.65,2.65,.35);
 for(let i=0;i<3;i++)ring(gate,i%2?0xff709c:cream,0,0,.392,1.834-.345*i,.077,false);
 star(gate,0xffcd15,0,.63,.522,.574);
 for(let j=-6;j<=6;j++){
  const h=7.86+r()*4.55;
  for(let i=0;i<4;i++){
   const x=5.78*j-.76*i,y=-.72-i*1.52;
   oval(hills,[0xaf159f,0xd925ae,0xe840cb,0xfc68d2][i],x,y,z-11.29+i*.664,6.618,h,5.7);
  }
  if(j!==0){
   cone(pastries,j*5.074,z-2.55,1.101+r()*.79);
   if(j%2)cupcake(pastries,j*5.076+1.86,z-1.69,.853+r()*.416,j+8);
  }
 }
 for(const s of [-1,1]){
  for(let j=-4;j<=4;j++){
   oval(hills,j%2?0xe646ba:0xaa0a8b,s*(w.halfX+5.25),.08,j*5.2,5.15,6+3*r(),6.437);
   if(j%2)mint(pastries,(w.halfX+1.27)*s,j*4.2,1.21,candy[j+4]);
  }
  for(let i=0;i<4;i++){
   const x=s*(4.07+i*1.114);
   mint(pastries,x,z-.45-(3-i)*.41,.78+i*.163,candy[(i+1+s)%7]);
  }
  for(let i=0;i<50;i++){
   const x=s*(4.73+r()*23.1),zz=z+1.386+33.218*r();
   for(let j=0;j<6;j++)block(street,candy[j],x+r()*1.228,.025,zz+r()*1.396,.21,.05,.075).rotation.y=TAU*r();
  }
 }
 donut(pastries,0,z-1.63,3.37,true,1);
 for(const [i,o] of w.obstacles.entries()){
  if(o.type==='dumpster'||o.type==='bench')cupcake(pastries,o.x,o.z,Math.min(o.d*.376,1.54),i+2);
  else if(o.type==='barrel')cone(pastries,o.x,o.z,1.026);
  else donut(pastries,o.x,o.z,1,false,i,o);
  pool(p,0x612043,o.x+.234,.048,o.z-.237,o.w*.769,o.d*.789,.64);
 }
 for(const s of [-1,1]){
  // Place the signposts beside the finish gate, outside the playable lane.
  const q=group(street,4.24*s,0,z-.21);
  cylinder(q,caramel,0,.68,0,.061,1.277);
  block(q,syrup,0,1.324,0,1.095,.843,.138,.055);
  for(const a of [-1,1])block(q,0x22fbe3,0,1.32+a*.116,.093,.444,.146,.098,.027).rotation.z=a*s*.583;
  halo(p,0x23eaff,s*4.239,1.332,z-.075,.73,.285);
 }
 finish(hills,0,.877).castShadow=false;finish(pastries,.015,.308);finish(street,.106,.233);
 const spark=group(p);
 for(let j=0;j<72;j++){
  const x=(j%2?1:-1)*(3.3+r()*4.11);
  star(spark,j%2?0xfff9c2:0xfffafa,x,1.23+r()*3.976,z+.532+r()*33.4,.042+r()*.064,4,.284);
 }
 bake(spark,true);
 return t=>{spark.position.y=.224*Math.sin(1.72*t);spark.position.x=.187*Math.cos(t);};
}
export function carousel(root){
 const g=group(root),lit=group(root);
 cylinder(g,caramel,0,.314,0,.579,.382,.675);
 for(let i=0;i<12;i++)oval(g,syrup,.52*Math.sin(i*PI/6),.475,.52*Math.cos(i*PI/6),.089,.107,.089);
 cylinder(g,0xffb316,0,.602,0,.341,.42,.414);
 cylinder(g,berry,0,.836,0,.403,.155);
 ring(g,cream,0,.922,0,.349,.046);
 star(g,0xdf700c,0,1.544,0,.662);
 for(const s of [-1,1]){
  const emblem=star(lit,0xffed22,0,1.543,(s<0?-.037:.19),.578);if(s<0)emblem.rotation.y=PI;
 }
 const stick=group(g,0,.588,0);stick.rotation.z=PI/2;
 cylinder(stick,cream,0,0,0,.19,6.14);
 for(let j=0;j<2;j++){
  const pts=[];
  for(let i=0;i<=208;i++){
   const a=TAU*13*i/208+j*PI;
   pts.push([.158*Math.sin(a),-3.034+i*6.068/208,.158*Math.cos(a)]);
  }
  piping(stick,berry,pts,.061,208);
 }
 for(const s of [-1,1]){
  oval(stick,berry,0,3.05*s,0,.23);
  cylinder(stick,0xffbe40,0,2.794*s,0,.227,.104);
 }
 finish(g,.091,.225);bake(lit,true);return g;
}
