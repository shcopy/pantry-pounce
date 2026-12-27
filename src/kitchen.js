import * as T from 'three';
import {rearFaceZ} from './worlds.js';
import {PI,TAU,part,group,low,oval,ring,cylinder,block,face,halo,pool,bake,lamp,path} from './illustration.js';
import {texture,random,ground,finish} from './art.js';
const bronze=0xb8753c,gold=0xffce73,ink=0x21172b;
function pageArt(side){
 return texture(384,512,c=>{
  const r=random(side+3),gradient=c.createLinearGradient(0,0,384,90);
  for(const [a,k] of [[0,'#bb6d44'],[.08,'#f5c275'],[.44,'#ffe5ab'],[.87,'#ffdc9c'],[1,'#b67749']])gradient.addColorStop(a,k);
  c.fillStyle=gradient;c.fillRect(0,0,384,512);
  for(let j=0;j<2200;j++){c.fillStyle='rgba(81,38,29,'+(.02+r()*.1)+')';c.fillRect(384*r(),512*r(),1+r()*5,2+r()*3);}
  c.strokeStyle='#71322b';c.fillStyle='#89442e';c.lineWidth=4;c.lineCap='round';c.strokeRect(16,16,352,480);
  const loop=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();};
  const line=(...points)=>{c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke();};
  for(const x of [26,358])for(const y of [26,486])loop(x,y,12);
  for(let i=0;i<4;i++){
   const y=352+i*32;loop(52,y,5);let x=77;
   while(x<310){const n=12+36*r();line([x,y],[x+7,y-6],[x+n*.61,y+r()*7],[x+n,y-5]);x+=n+11;}
  }
  c.save();c.translate(192,183);
  for(const radius of [115,128])loop(0,0,radius);
  for(let j=0;j<12;j++){c.rotate(PI/6);line([-7,129],[0,146],[7,129]);}
  c.lineWidth=7;
  if(side>0){
   for(let j=0;j<5;j++){c.rotate(TAU/5);line([-57,79],[0,-96],[57,79]);}
   loop(0,0,24);
  }else{
   line([-37,-65],[37,-65],[37,-46],[25,-46],[25,-14],[71,43],[66,60],[47,71],[-47,71],[-66,60],[-71,43],[-25,-14],[-25,-46],[-37,-46],[-37,-65]);
   line([-45,18],[-16,12],[14,21],[44,15]);loop(-16,43,7);loop(24,33,6);loop(51,-27,7);
  }
  c.restore();
 });
}
function tome(p,g,w){
 const z=rearFaceZ(w)-.61;
 const stand=group(g,0,3.62,z),book=group(p,0,3.62,z);
 stand.rotation.x=book.rotation.x=-.125;
 block(stand,bronze,0,-1.12,0,3.96,.16,.52,.05);
 for(const s of [-1,1]){
  const a=group(stand),sheet=group(book);a.rotation.y=sheet.rotation.y=-s*.086;
  block(a,0x762536,.946*s,0,0,1.92,2.29,.16,.055);
  block(a,0xeeb77e,.92*s,0,.116,1.8,2.16,.12,.04);
  for(const h of [-1,1])block(a,gold,s*1.83,h*1.085,.055,.184,.2,.155,.036);
  const paper=part(sheet,new T.PlaneGeometry(1.8,2.14,24,1),new T.MeshStandardMaterial({map:pageArt(s),roughness:.88}),.91*s,0,.195);
  const v=paper.geometry.attributes.position;
  for(let i=0;i<v.count;i++)v.setZ(i,.085*Math.cos(v.getX(i)*PI/1.8));
  paper.geometry.computeVertexNormals();
 }
 block(stand,0xb52543,.31,-1.17,.27,.17,.74,.05).rotation.z=.12;
}
function oven(p,g,hot){
 const x=5.87,y=1.55,z=-14.91;
 const body=group(g,x,y,z),flames=group(hot,x,y,z);
 oval(body,0xb76443,0,.34,0,1.645,2.05,1.13);
 cylinder(body,0x85423b,.48,2.41,-.24,.36,1.99,.475,12);
 for(const d of [2.76,3.29])cylinder(body,bronze,.48,d,-.24,.489,.12,.489,12);
 block(body,0x552731,0,.16,0,3.38,.31,2.32,.093);
 oval(body,ink,0,.508,1.04,1.034,1.11,.15);
 for(let i=0;i<13;i++){
  const a=i*PI/12;block(body,i%3?0x9f4736:0xcc784b,Math.cos(a)*1.105,.518+Math.sin(a)*1.123,1.103,.314,.274,.358,.04).rotation.z=a;
 }
 for(const s of [-1,1]){
  block(body,0x763642,s*1.119,.38,1.115,.31,.534,.35,.05);
  block(body,0x5e2531,.169*s,.444,1.346,1.37,.194,.19,.069).rotation.z=.162*s;
 }
 for(let j=-3;j<=3;j++){
  const h=.44+.42*Math.cos(j*2)**2;
  oval(flames,0xff590e,j*.205,.581+h*.24,1.204,.194,h*.63,.093).rotation.z=.17*j;
  oval(flames,0xffea78,j*.2,.562+h*.16,1.297,.121,h*.45,.035);
 }
 const glow=halo(p,0xff6319,x,y+.904,z+1.456,2.314,.59,.84);
 lamp(p,0xff7e30,x-.52,y+.76,z+1.81,9.5,6.3);
 return t=>{glow.scale.y=1.89+.081*Math.cos(12*t)+.095*Math.sin(6*t);};
}
function vine(g,x,y,z,n,r){
 for(let i=0;i<n;i++){
  const b=group(g,x+.14*Math.cos(i*.59),y-i*.166,z+.08*Math.sin(i));
  for(const s of [-1,1])low(b,[0x206147,0x407f45,0x559744,0x1a543e][Math.floor(4*r())],s*.142,-.091,.028,.123,.269,.074).rotation.set(r()*.75,0,s*(.66+r()*.6));
 }
}
function familiar(g,x,y,z,red){
 const a=group(g,x,y,z);
 oval(a,red?0xee2535:0x4c953b,0,0,0,.439,.36,.377);
 face(a,0,.004,.32,.74);
 for(const s of [-1,1]){
  oval(a,0x348347,.137*s,.32,0,.186,.071,.104).rotation.z=.52*s;
  oval(a,ink,.144*s,-.371,.02,.098,.165,.089);
  oval(a,0xffefc9,.432*s,.093,-.093,.245,.137,.074).rotation.z=.54*s;
 }
 cylinder(a,ink,0,.538,0,.151,.246);cylinder(a,bronze,0,.473,0,.169,.041);
 cylinder(a,ink,0,.411,0,.251,.05);
 return bake(a);
}
export function apothecary(room,w){
 const p=group(room),g=group(p),hot=group(p),glass=group(p),r=random(91);
 const slate=texture(768,768,c=>{
  c.fillStyle='#17182b';c.fillRect(0,0,768,768);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*192,y=j*192;
   c.fillStyle='#706880';c.beginPath();c.roundRect(x+1,y+1,190,190,9);c.fill();
   c.fillStyle=['#3d405f','#3d385c','#343653','#4b405e'][Math.floor(r()*4)];
   c.beginPath();c.roundRect(x+3,y+5,186,185,7);c.fill();
   for(let k=0;k<180;k++){c.fillStyle='rgba(158,163,212,'+r()*.13+')';c.fillRect(x+r()*178+5,y+r()*175+8,4+r()*5,1+r()*4);}
  }
 });
 ground(p,w,slate,7.6,.45,.17);
 tome(p,g,w);const flicker=oven(p,g,hot);
 for(const x of [-8,-5.84,-3.83,-2.65,2.41,3.13,7.27,9.84])vine(g,x,6.624,-19.67,8+Math.floor(r()*14),r);
 for(const x of [-3.5,-3.09,3.65])for(let j=0;j<7;j++){
  low(g,0xffdbab,x+.061*Math.cos(j*3),5.22-.169*j,-19.52,.167,.192,.14);
 }
 for(let i=0;i<24;i++){
  const a=i*2.4;low(g,i%3?0xf84332:0xe9942e,-5.382+Math.sin(a)*(.19+i*.026),1.97+r()*.247,-14.229+Math.cos(a)*.414,.216);
 }
 for(let j=0;j<3;j++)block(g,0x8b4633,-5.382,1.65+j*.18,-13.684,2.042,.149,.091,.015);
 for(const dx of [-6.3,-4.426])block(g,bronze,dx,1.85,-13.608,.161,.684,.061);
 for(let j=0;j<9;j++)low(g,0x389052,-5.43+.768*Math.cos(j*2.4),2.33,-14.408+.391*Math.sin(j*2.4),.286,.52,.098).rotation.z=Math.cos(j)*1.1;
 for(const [x,y,z] of [[-4.91,1.54,-15.23],[-2.26,1.911,-19.66],[2.89,3.23,-19.81],[-5.91,3.23,-19.84],[3.385,1.92,-19.66],[-7.66,1.54,-13.95]]){
  const liquid=r()>.5?0x27ebb7:0x219be8;
  cylinder(glass,0x86d6fc,x,y+.86,z,.116,.612);oval(glass,0x86d6fc,x,y+.4,z,.363,.422,.363);
  cylinder(g,bronze,x,y+1.196,z,.133,.16);
  oval(hot,liquid,x,y+.322,z,.317,.273,.31);
  oval(hot,0xfff7cd,x-.12,y+.486,z+.298,.056,.095,.048);
  halo(p,liquid,x,y+.323,z+.411,.78,.31);
 }
 const familiars=[familiar(p,-3.374,3.14,-15.85,true),familiar(p,3.07,3.943,-16.86,false)];
 finish(g,.04,.66);bake(hot,true);
 const m=finish(glass,.1,.12).material;Object.assign(m,{transparent:true,opacity:.27,depthWrite:false});
 lamp(p,0x74bbff,-5.47,3.22,-13.74,8,5.1);
 return t=>{flicker(t);familiars.forEach((f,i)=>{f.position.y=3.12+i*.689+.183*Math.sin(t*2.256+i*3);f.rotation.z=.143*Math.sin(t*1.47+i);});};
}
export function enchant(root,body){
 Object.assign(body.children[0].material,{roughness:.29,metalness:.26});
 const g=group(root),hot=group(root);
 for(const [h,r,t] of [[.43,1.38,.054],[.62,1.562,.025],[1.62,1.372,.035],[1.94,1.488,.052]])ring(g,bronze,0,h,0,r,t);
 for(let j=0;j<24;j++){
  const t=group(g);t.rotation.y=TAU*j/24;
  oval(t,j%2?gold:bronze,0,1.705,1.356,.052,.054,.071);
  if(j%2===0)oval(hot,0xff6c23,0,.201,1.107,.085,.164,.104);
 }
 for(const s of [-1,1]){
  ring(g,bronze,s*1.71,1.307,.055,.436,.046,false);
  path(g,bronze,[[s*.28,1.014,1.61],[s*.531,.822,1.546],[s*.768,1.036,1.419],[s*.962,1.108,1.303]],.027);
 }
 ring(g,gold,0,.99,1.613,.348,.043,false);
 ring(hot,0xffc1cd,0,2.021,0,1.204,.036);
 for(let i=0;i<10;i++)oval(hot,0xffebdc,.72*Math.sin(i*2.4),2.04,.75*Math.cos(i*2.4),.064+.058*(i%3),.094,.12);
 finish(g,.42,.28);bake(hot,true);
 pool(root,0xff6e2b,0,.149,0,1.956,1.91,.57,true);
 halo(root,0xffceab,0,2.16,.47,1.74,.53,.375);
}
