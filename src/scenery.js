import * as T from 'three';
import {improved} from './art.js';
import {group,part,low,oval,block,cylinder,ring,star,path,pool,bake,PI,TAU,halo,lamp,solid} from './illustration.js';
const amber=0xffb859,cream=0xffe6bc,bark=0x502432,deep=0x211a36,teal=0x73ffeb;
const palette=[0xfd566a,0xffac32,0xffed87,0xfff9f2,0x85d2ff,0xf686ce,0xab80eb];
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function bottles(parent,x,y,z,index){
 const glass=[0x237cac,0xff4982,0x32f0c2,0x9c80ef,0x18bdec][index%5];
 const g=group(parent,x,y,z);g.scale.setScalar(.73+((index*11)%7)*.112);
 cylinder(g,0x76b3dd,0,.55,0,.107,.37);
 cylinder(g,0xbce7ff,0,.73,0,.142,.074);
 cylinder(g,0xaf603e,0,.799,0,.093,.083);
 if(index%2){
  oval(g,glass,0,.286,0,.284,.276,.284);
  oval(g,0xfff7eb,-.115,.39,.21,.048,.085,.023);
 }else{
  cylinder(g,glass,0,.236,0,.174,.46,.195,10);
  cylinder(g,0xffe6c5,0,.236,0,.19,.18,.19,10);
 }
}
function candle(g,fx,glow,x,y,z,h){
 cylinder(g,cream,x,y+h/2,z,.124,h,.145,10);
 oval(fx,0xffeb92,x,y+h+.164,z,.081,.186,.081);
 halo(glow,0xff9125,x,y+h+.18,z+.02,1.18,.65);
}
function leaves(g,x,y,z,len){
 for(let j=0;j<len;j++){
  const a=j*2.4;
  low(g,j%3===0?0x64a235:0x216d43,x+Math.cos(a)*.19,y-.176*j,z+Math.sin(a)*.21,.255,.302,.104).rotation.set(-.42,a,.54);
 }
}
function grimoire(p){
 const g=group(p,0,1.73,0);g.rotation.x=-.14;
 for(const s of [-1,1]){
  const page=group(g);page.rotation.y=-s*.095;
  block(page,0x652231,s*.837,0,0,1.73,2.22,.12,.05);
  block(page,0xffc984,s*.815,.01,.12,1.57,2.075,.176,.053);
  for(const y of [-.95,.95])block(page,0x884127,s*.82,y,.212,1.44,.014,.011);
  for(let i=0;i<11;i++){
   const w=.60+.54*Math.abs(Math.cos(i*2));
   if(i===9||i===10||i<3)block(page,0x952e26,s*.813,(i-5)*.161,.212,w,.026,.016);
  }
  const seal=group(page,s*.82,.06,.218);
  ring(seal,0x8d4533,0,0,0,.453,.022,false);
  ring(seal,0xa05239,0,0,0,.383,.013,false);
  if(s===1)star(seal,0x9c452d,0,0,0,.28,6,.57);
  else{oval(seal,0x803647,0,-.042,.02,.228,.181,.02);block(seal,0x803647,0,.16,.017,.162,.238,.022);}
  for(let i=0;i<10;i++){
   const a=i*PI/5;
   block(seal,0xae5731,.515*Math.sin(a),.515*Math.cos(a),.022,.05,.05,.02).rotation.z=.77;
  }
  block(page,0xb5133d,s*.34,-1.02,.221,.149,.4,.03);
 }
}
function laboratory(p,w){
 const x=w.halfX,counter=w.rearCounter,z=-w.halfZ+counter.wallOffset,r=random(812);
 const g=group(p,0,0,z),windows=group(p,0,0,z),glow=group(p,0,0,z);
 block(g,0x1e1c3b,0,5,-.83,x*2+5,13,1);
 for(let j=0;j<12;j++)for(let k=-13;k<=13;k++){
  const dx=2.23*k+(j%2)*1.1;
  block(g,[0x55537c,0x464771,0x485580,0x63577b][Math.floor(r()*4)],dx,.495+j*.98,-.35,2.19,.935,.63,.133).rotation.z=(r()-.5)*.044;
 }
 for(let i=-3;i<=3;i++){
  const dx=i*8;
  block(g,0x6f3936,dx+4,4.95,.035,.46,10,.52,.056);
  block(g,0x7a4236,dx,8.4,.097,8.22,.47,.62,.06);
  for(const s of [-1,1])block(g,0x7c4433,dx+s*3.14,7.46,.133,.26,2.75,.48).rotation.z=-s*.82;
  for(let j=0;j<2;j++){
   const y=3.13+j*2.17;
   const bookBay=i===0&&j===0;
   if(bookBay)for(const s of [-1,1])block(g,0x7c422e,s*2.74,y,.35,1.44,.194,.99,.06);
   else block(g,0x7c422e,dx,y,.35,6.92,.194,.99,.06);
   for(const s of [-1,1])block(g,0xc18b5c,dx+s*2.46,y-.2,.36,.12,.403,.644);
   for(let t=-5;t<=5;t++)if(r()<(improved?.53:.75)&&(!bookBay||Math.abs(t)>=4))bottles(g,dx+t*.55,y+.108,.453,Math.floor(r()*30));
   candle(g,windows,glow,dx-3.04,y+.107,.49,.36);
  }
  for(const s of [-1,1])leaves(g,dx+s*3.24,8.39,.74,11+Math.floor(r()*14),r);
  block(g,0x542336,dx,.88,.44,7.98,1.76,1.32);
  block(g,0xcc9475,dx,1.8,.44,8,.17,1.38);
  for(let j=0;j<4;j++)block(g,0x87374a,dx+2*j-3,.96,counter.doorZ,1.84,1.45,counter.doorDepth,.035);
  for(let j=0;j<4;j++)bottles(g,dx+1+j*.59,1.88,.54,j+1);
  candle(g,windows,glow,dx-2.55,1.88,.69,.71);candle(g,windows,glow,dx-2.19,1.88,.73,.41);
 }
 // Cookbook on a lectern, flanked by herbs and candles.
 block(g,0x84472d,0,2.46,.46,.47,2.55,.33);
 if(!improved)grimoire(group(g,0,1.95,.47));
 for(let i=0;i<6;i++)leaves(g,-4.7+.24*i,3.03,.88,2+i%4,r);
 for(const s of [-1,1])leaves(g,2.1*s,7.89,1,9+Math.floor(r()*4),r);
 for(const o of w.obstacles){
  const {x:ox,z:oz,h,w:width,d}=o,py=h+.04;
  if(o.type==='crate'||o.type==='fridge'||(improved&&o.z===-14.5))continue;
  const a=ox-width*.35,b=oz-z-d*.29;
  for(let i=0;i<3;i++)bottles(g,a+i*.46,py,b,i+4);
  cylinder(g,0x985240,ox+width*.34,py+.19,b+.06,.48,.42,.32);
  for(let j=0;j<8;j++)low(g,j%2?0xd62e40:0xec7943,ox+width*.34+Math.cos(j*2.4)*.32,py+.41,b+Math.sin(j*2.4)*.31,.177);
  candle(g,windows,glow,a,py,b+.95,.48);candle(g,windows,glow,a+.31,py,b+1,.31);
  pool(p,0xe96b41,a,.033,oz,4,3,.22,true);
 }
 bake(g);bake(windows,true);
 lamp(p,0xff8b48,-3.4,3.21,z+2.56,21,7);
 lamp(p,0x68c7ff,2.1,5.1,z+2.59,17,7);
 lamp(p,0xff92bd,.36,3.1,z+5.65,improved?13:24,7);
}
function rosette(parent,x,y,z,sz,c){
 const flower=group(parent,x,y,z);flower.rotation.x=-.92;
 for(let i=0;i<6;i++){
  const a=TAU*i/6;
  low(flower,c,Math.sin(a)*sz*.546,Math.cos(a)*sz*.546,0,sz*.36,sz*.534,sz*.22).rotation.z=-a;
 }
 low(flower,0xf8aa13,0,0,.057,sz*.39,sz*.39,sz*.23);
}
function sunflower(g,x,y,z,h){
 cylinder(g,0x54832c,x,y+h*.5,z,.044,h,.065,6);
 for(const s of [-1,1])low(g,0x579a34,x+s*.21,y+h*.52,z,.341,.14,.072).rotation.z=s*.61;
 const b=group(g,x,y+h,z);b.rotation.x=-.39;
 for(let j=0;j<13;j++){
  const a=TAU*j/13;
  low(b,j%2?0xffc323:0xffe542,Math.sin(a)*.39,Math.cos(a)*.39,0,.129,.236,.085).rotation.z=-a;
 }
 oval(b,0x8a4424,0,0,.029,.31,.31,.135);
}
function border(g,x,z,w,d,seed){
 const rng=random(seed),side=group(g,x,0,z);
 const pie=(w+d)*2.1;
 for(let j=0;j<pie;j++){
  const a=TAU*j/pie;
  low(side,j%2?0xe69463:0xffc893,Math.cos(a)*w*.49,.104,Math.sin(a)*d*.49,.426,.229,.313).rotation.y=-a;
 }
 for(let j=0;j<14;j++){
  const a=j*2.4,r=.28+.55*rng();
  const s=.46+rng()*.42;
  low(side,[0x14584c,0x227355,0x549335,0x89be68][j%4],Math.cos(a)*w*r*.43,s*.63,Math.sin(a)*d*r*.38,s,s*.94,s);
 }
 for(let j=0;j<58;j++){
  const a=j*2.4,r=.61+.29*rng(),dx=Math.sin(a)*w*.46*r,dz=Math.cos(a)*d*.46*r;
  const y=.76+rng()*.32;
  low(side,0x428747,dx,y-.31,dz,.39,.39,.39);
  rosette(side,dx,y,dz,.186+rng()*.139,palette[Math.floor(rng()*palette.length)]);
 }
 for(let j=0;j<13;j++){
  const dx=w*(-.37+rng()*.74);
  low(side,0x9857db,dx,1.03,-d*.23,.091,.31+rng()*.5,.121).rotation.z=(rng()-.5)*.6;
 }
 for(const s of [-1,1])sunflower(side,s*w*.31,.06,-d*.35,1.74+rng()*.59);
 low(side,0x285d53,-.07,.85,-.31,.93,.81,.86);
 for(let j=0;j<7;j++)low(side,0x97baff,.64*Math.sin(j*2.4),1.24+.24*Math.sin(j),-.31+.67*Math.cos(j*2.4),.227);
}
function garden(p,w){
 const rng=random(247),g=group(p),z=-w.halfZ-.96;
 const bed=group(p);
 border(bed,0,0,4.5,3.1,8923);bake(bed);
 const placeBed=({x,z,w,d})=>{
  const a=bed.clone();a.position.set(x,0,z);a.scale.set(w/5.27,1,d/3.91);p.add(a);
  pool(p,0x263612,x,.035,z,w*.8,d*.78,.67);
 };
 for(const o of w.obstacles)if(o.type==='planter')placeBed(o);
 for(const s of [-1,1]){

  for(let i=-3;i<=3;i++)block(g,0x89b830,s*(w.halfX+.8),.86,i*7.1,1.49,1.91,7.3,.38);
  for(const dx of [5.6,13.4,23.4]){
   const x=s*dx;
   cylinder(g,0x814a35,x,2.28,z-.67,.159,4.56,.44,9);
   for(let j=0;j<7;j++)low(g,j%2?0x51933f:0x82b73a,x+Math.sin(j*2.4)*1.26,4.6+.7*Math.cos(j*3),z-2.21+1.12*Math.cos(j*2.4),1.98,1.81,1.95);
  }
 }
 bed.removeFromParent();
 block(g,0x99c43b,0,-.29,z-14,88,.46,30);
 for(let j=-8;j<=8;j++){
  block(g,0x95bf25,j*4,.64,z-.3,4.21,1.38,1.42,.27);
  if(j%3===0)low(g,0x5d9526,j*4,1.56,z-.19,.87,2.7,.89);
  for(let i=0;i<3;i++)sunflower(g,j*4+i*1.05,0,z+.45,1.85+rng()*.71);
 }
 for(let i=0;i<1350;i++){
  const x=(rng()-.5)*w.halfX*2,z=(rng()-.5)*w.halfZ*2,r=rng()*.118+.04;
  low(g,i%3?0xb2d553:0x87bb39,x,.015,z,r,.012,r*.74);
  if(i%16===0)rosette(g,x,.082,z,.095,0xfffbe8);
 }
 bake(g);
}
function cobweb(g,x,y,z,r){
 const web=group(g,x,y,z);
 const N=9,p=(i,d)=>[Math.sin(TAU*i/N)*d*r,Math.cos(TAU*i/N)*d*r,0];
 for(let j=0;j<N;j++){
  const a=j*TAU/N;
  block(web,0x759199,Math.sin(a)*r*.54,Math.cos(a)*r*.54,0,.015,1.08*r,.015).rotation.z=-a;
  for(let t=1;t<5;t++){
   const d=t*.235;
   const [x1,y1]=p(j,d),[x2,y2]=p(j+.5,d*.77),[x3,y3]=p(j+1,d);
   for(const [a,b] of [[x1,y1],[x3,y3]])block(web,0x6c9798,(a+x2)/2,(b+y2)/2,.01,Math.hypot(a-x2,b-y2),.012,.012).rotation.z=Math.atan2(b-y2,a-x2);
  }
 }
}
function attic(p,w){
 const z=-w.halfZ-1.82,g=group(p,0,0,z),fx=group(p,0,0,z),aura=group(p,0,0,z);
 block(g,0x422f3b,0,-.12,.92,w.halfX*2,.235,1.86);
 block(g,0x191b35,0,6,-.67,w.halfX*2+2,14,1);
 for(let j=-18;j<=18;j++)block(g,j%2?0x31334a:0x272438,j*1.56,5.9,-.173,1.53,12,.21);
 for(let j=-2;j<=2;j++){
  const dx=j*11.6;
  const light=group(fx,dx,5.45,.26),frame=group(g,dx,5.45,.31);
  solid(light,new T.CircleGeometry(2.71,64),0x87ffec);
  halo(aura,0x1bf5ff,dx,5.45,.7,6.85,.63);
  for(const [r,h] of [[2.77,.154],[2.96,.074],[3.21,.165]])ring(frame,0x15354b,0,0,0,r,h,false);
  for(let i=0;i<8;i++){
   const spoke=group(frame);spoke.rotation.z=i*PI/4;
   block(spoke,0x154259,0,1.91,.068,.126,1.87,.119);
   for(const s of [-1,1])block(spoke,0x154259,s*.44,1.55,.047,.11,1.37,.106).rotation.z=-s*.687;
  }
  block(frame,0x154259,0,0,.162,1.39,1.39,.135).rotation.z=PI/4;
  block(light,0xb0fff2,0,0,.285,1,1,.122).rotation.z=PI/4;
  for(const s of [-1,1]){
   block(g,0x312233,dx+s*5.27,3.6,.47,.62,7.56,1.03,.047);
   block(g,0x31283d,dx+s*3.41,7.73,.59,.749,10.03,1.22,.05).rotation.z=s*.82;
   block(g,0x584058,dx+s*3.41,7.67,1.21,.083,10.03,.097).rotation.z=s*.82;
   const x=dx+s*4.22;
   cobweb(g,x,6.12,1.14,1.47);
   if(s===-1){
    const spider=group(g,x+.81,4.5,1.24);
    block(spider,0x719993,0,.97,0,.013,1.98,.012);
    oval(spider,0x221830,0,0,0,.214,.256,.24);oval(spider,0x161029,0,-.2,.016,.153);
    for(const side of [-1,1])for(let j=0;j<3;j++)path(spider,0x140b20,[[0,-.112,.08],[side*.28,.04-j*.146,.11],[side*.48,-.17-j*.2,.081]],.019);
    for(const side of [-1,1])oval(fx,0xd1ff6c,x+.81+side*.065,4.28,1.412,.032);
   }
   cylinder(g,deep,x,3.36,1.16,.43,.258,.27,6);
   cylinder(fx,0xffac42,x,2.88,1.16,.341,.749,.224,6);
   cylinder(g,deep,x,2.45,1.16,.297,.16,.154,6);
   for(const off of [-1,1])block(g,deep,x+off*.216,2.95,1.42,.049,.895,.049).rotation.z=-off*.142;
   halo(aura,0xff7409,x,2.86,1.49,2.09,.69);
   for(let i=0;i<3;i++){
    block(g,0x482937,x+(i===2?0:i*1.27-.62),.56+(i===2?1.12:0),1.02,1.22,1.092,1.17,.05);
    block(g,bark,x+(i===2?0:i*1.27-.62),.56+(i===2?1.12:0),1.61,1.36,.128,.075).rotation.z=.64;
   }
   for(const q of [-1,1])oval(fx,0x68ffbc,x+q*.12,.55,1.71,.095,.048,.041).rotation.z=q*.38;
  }
 }
 for(const o of w.obstacles){
  if(o.type==='crate'||o.type==='shelf'){
   for(let j=0;j<6;j++){
    block(g,[0x793655,0x1b455a,0x8d4939,0x5e4888][j%4],o.x+Math.sign(o.x)*.89,o.h+.085+j*.145,o.z-z,1.05,.138,.67).rotation.y=.23*Math.cos(j);
   }
   const x=o.x-Math.sign(o.x)*.87;
   candle(g,fx,aura,x,o.h,o.z-z,.647);candle(g,fx,aura,x+.3,o.h,o.z-z+.22,.38);
   pool(p,0xfa743b,x,.035,o.z,5.6,4.32,.31,true);
  }
 }
 bake(g);bake(fx,true);
 for(const s of [-1,1])lamp(p,0xff8032,4.3*s,3.03,z+2.23,15,7.3);
 lamp(p,0x27ffdd,0,4.1,z+4,67,11);
 pool(p,0x11d5c6,0,.041,z+5.7,7.77,8.7,.46,true);
 const lightCone=new T.CylinderGeometry(1.6,4.11,9,32,1,true);
 const beam=part(p,lightCone,new T.MeshBasicMaterial({color:0x55ffe8,transparent:true,opacity:.056,depthWrite:false,blending:T.AdditiveBlending}),0,3.9,z+3.98);
 beam.rotation.x=-.63;
 for(const x of [-12,12,-21,21])pool(p,0x3896ad,x,.048,3,9,18,.24,true);
}
const sweet=[0xff197d,0xffca21,0x41e4fc,0xffefc8,0x8b50e6,0xe8443a];
function sprinkles(g,r,h,y,rand,n){
 for(let i=0;i<n;i++){
  const a=i*2.4,l=Math.sqrt(rand())*.98;
  const stub=block(g,sweet[i%6],l*r*Math.cos(a),y+h*Math.sqrt(1-l*l)+.022,l*r*Math.sin(a),.183,.05,.057);
  stub.rotation.set(.22,rand()*6.28,.31);
 }
}
function cupcake(g,x,z,s,i){
 const rand=random(i+4),a=group(g,x,0,z);a.scale.setScalar(s);
 cylinder(a,0xf146bb,0,.61,0,1.08,1.25,.816,16);
 for(let j=0;j<16;j++){
  const line=group(a);line.rotation.y=j*PI/8;
  block(line,0xff85c9,0,.612,.94,.11,1.22,.074).rotation.x=.21;
 }
 cylinder(a,0x612634,0,1.16,0,1.11,.184,1.11);
 oval(a,i%2?0xfff4df:0xff72c0,0,1.4,0,1.32,1.05,1.32);
 sprinkles(a,1.265,1.05,1.4,rand,34);
 oval(a,0xe00343,.06,2.48,0,.374);
 path(a,0x567232,[[.06,2.75,0],[.12,3.01,0],[.38,3.24,0]],.043);
}
function icepeak(g,x,z,s){
 const cone=group(g,x,0,z);cone.scale.setScalar(s);
 cylinder(cone,0xffb75b,0,2,0,.063,4,1.21,12);
 cylinder(cone,0x692533,0,3.67,0,.026,1.52,.435,12);
 for(let j=0;j<6;j++)ring(cone,0xed863b,0,.23+j*.49,0,1.15-j*.14,.046);
 for(let j=0;j<11;j++){
  const v=group(cone);v.rotation.y=j*TAU/11;
  block(v,0xf6994b,0,1.46,.78,.064,3.12,.067).rotation.x=-.287;
 }
}
function donut(g,x,z,r,vertical,platform){
 const a=group(g,x,vertical?.13:.4,z);a.scale.setScalar(r);
 if(platform){
  a.rotation.x=-PI/2;a.position.y=platform.h*.455;
  a.scale.set(platform.w/2.76,platform.d/2.76,platform.h/.825);
 }
 ring(a,0xf7933e,0,0,0,1,.376,false);
 const c=vertical?0x692333:0xff65ae;
 ring(a,c,0,0,.11,1,.339,false);
 for(let j=0;j<48;j++){
  const angle=j*2.4,rad=1+.28*Math.sin(j*2.54);
  block(a,sweet[j%6],Math.cos(angle)*rad,Math.sin(angle)*rad,.11+Math.sqrt(.124-(1-rad)**2),.136,.044,.047).rotation.z=j*.61;
 }
}
function sugarHills(p,w){
 const g=group(p),side=group(p),r=random(2);
 const z=-w.halfZ;
 for(let j=-7;j<=7;j++){
  const x=j*4.86;
  oval(g,j%2?0xc738ab:0xc21b9d,x,.08,z-5.86,6.31,5+r()*7,5.8);
  if(j!==0)icepeak(g,x,z-2.55,.92+r()*1.07);
  if(j%2)cupcake(g,x+1.43,z-2.69,1+r(),j+8);
 }
 donut(g,0,z-1.7,3.38,true);
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++){
   oval(g,j%2?0xe150c4:0xc931b8,s*(w.halfX+5.62),0,j*5.7,5.5,6+4*r(),6);
   icepeak(g,(w.halfX+2.23)*s,j*4.5,.74+r());
  }
  for(let j=0;j<4;j++){
   const x=s*(4.8+j*.47),zz=z-.55-(3-j)*.41;
   cylinder(g,sweet[j],x,1.91,zz,.144,3.87);
   for(let i=0;i<7;i++)cylinder(g,cream,x,.315+i*.49,zz,.155,.226).rotation.z=.21;
   oval(g,sweet[j],x,3.9,zz,.41);
  }
  for(let j=0;j<37;j++){
   const zz=z+.53+j*.975;oval(g,sweet[j%6],s*(3.47+.112*Math.cos(j)),.024,zz,.242,.112,.229);
  }
 }
 for(let i=-7;i<8;i++)for(let j=-3;j<=3;j++){
  const x=i*3.71+.25*r(),zz=j*5.25+r();
  if(Math.abs(x)>3.98)for(let k=0;k<9;k++)block(g,sweet[k%6],x+r()*2.21,.034,zz+r()*2.3,.26,.05,.084).rotation.y=r()*PI;
 }
 for(let j=0;j<28;j++){
  const zz=z+.65+1.282*j;
  for(let i=-2;i<=2;i++){
   block(side,0x763427,i*1.22,.012,zz,1.219,.074,1.282,.033);
   block(side,0x9f513b,i*1.22,.057,zz,1.105,.08,1.17,.039);
  }
 }
 for(const [i,o] of w.obstacles.entries()){
  if(o.type==='dumpster'||o.type==='bench')cupcake(g,o.x,o.z,o.d*.375,i);
  else if(o.type==='barrel')icepeak(g,o.x,o.z,1);
  else donut(g,o.x,o.z,1,false,o);
 }
 bake(g);bake(side);
}
export function dressRoom(room,w){
 const p=group(room);({kitchen:laboratory,yard:garden,den:attic,alley:sugarHills})[w.theme](p,w);
 for(const o of w.obstacles)pool(p,0x200e27,o.x,.042,o.z,o.w*.97,o.d*.97,.48);
}
