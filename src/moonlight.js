import * as T from 'three';
import {group,part,oval,block,cylinder,ring,star,path,pool,PI,TAU,halo,lamp,bake,jewel} from './illustration.js';

import {texture as paintCanvas,random as rand,finish as cast} from './art.js';
const brass=0xd69444, inlay=0xffdb85, bronze=0x64413c, dark=0x1e1b31;
function wood(g){
 cast(g,.02,.66);
 const m=g.children[0].material;
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vGrain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrain=position;');
  s.fragmentShader='varying vec3 vGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float q=vGrain.x*5.+vGrain.z*7.;
    float w=(vGrain.y+vGrain.z*.28)*48.+sin(q*1.2+vGrain.y*.6)*.52+sin(q*.57);
    float fiber=sin(w)+.57*cos(w*3.+q)+.23*sin(w*6.7);
    float fade=1.-smoothstep(.52,2.,fwidth(w));
    diffuseColor.rgb*=1.+fade*.17*fiber;
  `);
 };
}
function glow(p,x,y,z,r,color,alpha,sy=1){
 const o=halo(p,color,x,y,z,r,alpha,sy);
 o.material.side=T.DoubleSide;
 return o;
}
function boards(){
 const texture=paintCanvas(1024,1024,(c,W,H)=>{
  const r=rand(84);
  c.fillStyle='#211C2A';c.fillRect(0,0,W,H);
  for(let i=0;i<12;i++){
   const y=i*H/12,h=H/12;
   for(let j=-1;j<=2;j++){
    const x=(j+(i%3)*.33)*512;
    c.save();c.translate(x,y);c.beginPath();c.rect(1,1,509,h-2);c.clip();
    const light=22+8*r();
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [a,k] of [[0,.46],[.035,1.4],[.065,1.05],[.62,.95],[.94,1.12],[1,.33]])
     grad.addColorStop(a,'hsl('+(16+9*r())+' 32% '+light*k+'%)');
    c.fillStyle=grad;c.fillRect(0,0,512,h);
    const knotX=r()*400+48,knotY=r()*40+20;
    for(let n=0;n<100;n++){
     let v=r()*h,ext=37+r()*460;
     const start=r()*(512-ext);
     c.strokeStyle=r()<.47?'rgba(31,8,21,'+(.08+r()*.44)+')':'rgba(246,181,117,'+(.04+r()*.27)+')';
     c.lineWidth=.32+r()*1.25;c.beginPath();
     for(let u=start;u<start+ext;u+=4){
      const swell=(v-knotY)*.66*Math.exp(-(((u-knotX)/42)**2+((v-knotY)/18)**2));
      c.lineTo(u,v+swell+2.1*Math.sin(.022*u+v*.023)+r()*.93);
     } c.stroke();
    }
    for(let k=0;k<4;k++){
     c.beginPath();c.ellipse(knotX,knotY,5+3.7*k,2+k,.02,0,TAU);c.strokeStyle='rgba(35,16,26,.44)';c.stroke();
    }
    for(const x of [10,501])for(const v of [13,h-13]){
     c.fillStyle='#281b22';c.beginPath();c.arc(x,v,2.45,0,TAU);c.fill();
     c.fillStyle='#ac7d5e';c.fillRect(x-1,v,2,1);
    }
    c.restore();
   }
  }
 });
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(5.2,4);
 return texture;
}
function windowTexture(side){
 return paintCanvas(512,512,(c,w,h)=>{
  c.translate(w/2,h/2);
  const rng=rand(79);
  const bg=c.createRadialGradient(-34,-45,7,0,0,w*.5);
  const bands=side?['#447294','#215777','#19304c','#0d162b']:['#fffef2','#a3fff8','#23b5be','#164669'];
  [0,.48,.85,1].forEach((q,i)=>bg.addColorStop(q,bands[i]));
  c.fillStyle=bg;c.fillRect(-256,-256,512,512);
  for(let i=0;i<1000;i++){
   const x=512*rng()-256,z=512*rng()-256;
   c.fillStyle='rgba(255,255,226,'+rng()*.13+')';c.beginPath();c.arc(x,z,18*rng(),0,TAU);c.fill();
  }
  for(let i=0;i<12;i++){
   c.save();c.rotate(TAU*i/12);
   c.strokeStyle='#11253b';c.lineWidth=6;
   c.fillStyle=i%2?'#1739604a':'#bcffff60';
   c.beginPath();c.moveTo(0,-49);c.bezierCurveTo(-74,-92,-39,-157,0,-204);
   c.bezierCurveTo(39,-157,74,-92,0,-49);c.fill();c.stroke();
   c.beginPath();c.moveTo(0,-203);c.lineTo(0,-256);c.stroke();
   c.strokeStyle='#53b5c3';c.lineWidth=1.8;
   c.beginPath();c.moveTo(0,-77);c.quadraticCurveTo(-49,-119,0,-175);c.quadraticCurveTo(49,-119,0,-77);c.stroke();
   c.rotate(PI/12);
   c.beginPath();c.arc(0,-223,9,0,TAU);c.fillStyle='#fce2aa';c.fill();
   c.strokeStyle='#102a42';c.lineWidth=5;c.stroke();
   c.restore();
  }
  for(const rad of [45,210,238]){c.beginPath();c.arc(0,0,rad,0,TAU);c.strokeStyle='#132939';c.lineWidth=7;c.stroke();}
 });
}
function moonGlass(p,dx,y,scale,side,glass){
 const g=group(p,dx,y,.01);g.scale.setScalar(scale);
 part(g,new T.CircleGeometry(2.44,80),new T.MeshBasicMaterial({map:glass,toneMapped:false}),0,0,.1);
 const band=group(g);
 for(const [r,color,t] of [[2.5,0x19293f,.174],[2.65,0xb17d41,.044],[2.78,0x37415a,.14],[2.92,0x1b233b,.075],[2.4,0x947040,.053]])ring(band,color,0,0,.256,r,t,false);
 for(let j=0;j<12;j++){
  const h=group(band);h.rotation.z=j*TAU/12;
  block(h,0x8a673d,0,2.72,.34,.17,.415,.167,.041);
  jewel(h,0x23b3aa,0,2.72,.461,.102);
 }
 star(band,0xfdc774,0,0,.25,.388,8,.43);
 oval(band,0x23415b,0,0,.371,.173,.173,.07);
 cast(band,.41,.41);
 glow(g,0,.03,.64,side?3.65:6.51,side?0x39aada:0x56ffed,side?.14:.48);
}
function lightRays(p){
 // Broad translucent ribbons run from the window to the floor. Dust drifts in the same space.
 const geo=new T.BufferGeometry(),pos=[],col=[];
 const add=(x,y,z,k)=>{pos.push(x,y,z);col.push(.175,.93,.96,k)};
 for(const [off,shift,width,opacity] of [[-1,-1.85,.25,.095],[-.83,-1.54,.074,.115],[-.42,-.85,.45,.13],[.13,-.75,.08,.063],[.41,.34,.771,.084],[.68,1.46,.23,.115],[1,2.6,.085,.084],[1.26,3.07,.42,.063],[0,0,3.19,.137]]){
  for(let j=0;j<8;j++){
   const v=(i,s)=>{
    const t=i/8;
    add(off*(1-t)+shift*t+s*width*(.58+1.08*t),6.39-6.59*t,1.09+7.92*t,opacity*Math.sin(PI*t)**.83*(1-Math.abs(s)));
   };
   for(const s of [-1,1]){v(j,0);v(j,s);v(j+1,s);v(j,0);v(j+1,s);v(j+1,0);}
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,4));
 const beam=part(p,geo,new T.MeshBasicMaterial({transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide,forceSinglePass:true}));beam.renderOrder=4;
 const r=rand(84),dust=new T.BufferGeometry(),vertices=[],data=[];
 for(let j=0;j<151;j++){vertices.push((r()-.5)*12,r()*7,1+r()*9);data.push(r()*TAU,.5+r()*1.75);}
 dust.setAttribute('position',new T.Float32BufferAttribute(vertices,3));dust.setAttribute('mote',new T.Float32BufferAttribute(data,2));
 const shader=new T.ShaderMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
  vertexShader:`uniform float time;attribute vec2 mote;varying float alpha;
   void main(){vec3 p=position;float a=mote.x+time*.65;
    p.x+=.22*sin(a);p.y+=sin(a*.8)*.38;p.z+=cos(a)*.2;
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(mote.y*28./max(.5,-v.z),1.,8.);alpha=.42+.31*sin(a*2.);
   }`,
  fragmentShader:`varying float alpha;void main(){float a=clamp(1.-length(gl_PointCoord-.5)*2.,0.,1.);gl_FragColor=vec4(.86,1.,.9,a*a*alpha);}`});
 const points=new T.Points(dust,shader);p.add(points);points.renderOrder=5;return shader;
}
function web(g,x,y,z,sz,rot){
 const groupWeb=group(g,x,y,z);groupWeb.rotation.z=rot;
 for(let i=0;i<=8;i++){
  const a=PI*i/16;
  const len=sz*(1+.11*Math.sin(i*2.58));
  block(groupWeb,0x738995,len*.5*Math.cos(a),-len*.5*Math.sin(a),0,len,.014,.012).rotation.z=-a;
  if(!i)continue;
  for(let k=1;k<=6;k++){
   let r=sz*k*.145;
   const point=(f,d)=>[Math.cos(a-f)*r*d,-Math.sin(a-f)*r*d,0];
   const [xx,yy]=point(PI/32,.93);
   for(const t of [0,PI/16]){
    const [u,v]=point(t,1);
    block(groupWeb,0x8a9eab,(u+xx)*.5,(v+yy)*.5,0,Math.hypot(u-xx,v-yy),.011,.014).rotation.z=Math.atan2(v-yy,u-xx);
   }
  }
 }
}
function telescope(g,z){
 const base=group(g,-5.26,1.43,z);
 for(const angle of [0,2.1,4.2]){
  const t=group(base);t.rotation.y=angle;
  block(t,0x9c583b,0,.708,.352,.123,1.61,.121,.022).rotation.x=-.451;
  cylinder(t,brass,0,.123,.643,.1,.16);
 }
 oval(base,brass,0,1.5,0,.2);
 const tube=group(base,0,1.68,0);tube.rotation.set(.04,-.36,-1.123);
 cylinder(tube,0x33435a,0,.09,0,.218,1.96,.128);
 for(const [h,rad] of [[-.93,.171],[-.628,.153],[.07,.218],[.76,.25],[1.06,.277]])cylinder(tube,brass,0,h,0,rad,.106);
 cylinder(tube,0x0cd9d6,0,1.139,0,.208,.052);
}
function journal(g,x,y,z,i){
 const b=group(g,x,y,z);b.rotation.y=.13+.17*Math.cos(i*3.4);
 const hue=[0x2a6772,0x824044,0x2b445d,0x8d5240][i%4];
 block(b,0xe7b183,0,.134,0,1.01,.18,.658);
 for(const h of [.031,.221])block(b,hue,0,h,0,1.099,.059,.713);
 block(b,hue,0,.129,.32,1.092,.252,.124);
 for(const j of [-1,1])block(b,brass,j*.338,.13,.38,.047,.237,.021);
}
function sconce(t,fx,p,x,y,z){
 const a=group(t,x,y,z),b=group(fx,x,y,z);
 cylinder(a,dark,0,.488,0,.071,.264,.373,6);
 cylinder(a,brass,0,.344,0,.359,.067,.358,6);
 cylinder(b,0xffac44,0,0,0,.298,.644,.218,6);
 for(let j=0;j<6;j++){
  const q=group(a);q.rotation.y=TAU*j/6;
  block(q,0x422138,0,0,.26,.035,.688,.041).rotation.x=.118;
 }
 cylinder(a,0x432134,0,-.386,0,.294,.125,.133,6);
 jewel(a,brass,0,-.543,0,.121);ring(a,brass,0,.75,0,.112,.038,false);
 glow(p,x,y,z+.31,1.13,0xff922f,.716,1.29);
 glow(p,x,y,z+.34,2.12,0xf56124,.32,1.06);
}
function barrel(g,x,z,scale){
 const a=group(g,x,0,z);a.scale.setScalar(scale);
 cylinder(a,0x512942,0,.89,0,.69,1.78,.69,14);
 for(let i=0;i<14;i++){
  const slat=group(a);slat.rotation.y=TAU*i/14;
  block(slat,i%2?0x814536:0x623342,0,.86,.694,.282,1.698,.066,.018);
 }
 for(const h of [.15,.38,1.35,1.65])cylinder(a,0x505365,0,h,0,.76,.124,.76,16);
}
export function moonRoom(room,w){
 const depth=2.24,z=-w.halfZ-depth,p=group(room,0,0,z),g=group(p),fx=group(p),trims=group(p);
 const random=rand(46);
 const tex=boards(),sideGlass=windowTexture(true),centreGlass=windowTexture(false);
 const floor=part(room,new T.PlaneGeometry(w.halfX*2,w.halfZ*2+depth),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.052,roughness:.48,metalness:.07}),0,.001,0);
 floor.position.z=-depth/2;floor.rotation.x=-PI/2;floor.receiveShadow=true;
 block(g,0x0c1225,0,6,-.87,55,13,1.04);
 for(let i=-26;i<=26;i++){
  block(g,[0x283039,0x232537,0x222438,0x2a2637][i*i%4],i,5.73,-.246,.986,12,.177,.028);
 }
 for(let j=-3;j<=3;j++){
  const cx=j*8.35;
  const side=j!==0;
  moonGlass(p,cx,side?5.43:5.32,side?.56:1,side,side?sideGlass:centreGlass);
  for(const s of [-1,1]){
   const b=group(g,cx,0,0);
   block(b,0x402532,3.98*s,4,.114,.46,8,.96,.07);
   block(b,0x673c3c,3.96*s,3.467,.642,.09,6.7,.053);
   block(b,0x392636,2.06*s,8.43,.87,.51,8.41,.72,.067).rotation.z=s*.53;
   block(b,0x664040,2.06*s,8.43,1.25,.089,8.41,.034).rotation.z=s*.53;
   for(const h of [.35,1.25,4.26,6.43])block(b,0x2e3442,3.98*s,h,.105,.568,.197,1.093,.026);
  }
  // Brass collar at the joint between adjacent rafters.
  const joint=group(trims,cx+4.175,4.97,1.19);
  block(joint,0x372c3c,0,0,0,1.15,.46,.44,.065);
  for(const y of [-.193,.191])block(joint,0x89503a,0,y,.015,1.18,.069,.482,.019);
  for(const x of [-.437,.437])oval(joint,0xb78546,x,0,.223,.061,.061,.035);
  block(joint,0xb27a4c,0,0,.218,.398,.398,.096,.055).rotation.z=.785;
  jewel(joint,0x188c86,0,0,.283,.165);
  block(g,0x382235,cx,.95,.076,8.35,1.82,.34);
  for(const h of [.146,1.822,2.056])block(g,0x4f3238,cx,h,.201,8.35,.144,.317);
 }
 for(const sign of [-1,1]){
  sconce(trims,fx,p,4.65*sign,3.26,1.179);
  block(g,0x8c543f,sign*4.65,4.216,.68,.15,.126,1.17);
  web(g,sign*4.27,7.23,1.54,3.69,sign>0?-PI/2:0);
  web(g,sign*8.14,3.23,2.17,2.11,sign>0?-PI/2:0);
  barrel(g,3.56*sign,1.31,.76);
  barrel(g,6.61*sign,1.29,1.19);
  for(const [x,r] of [[3.56,.88],[6.61,1.27]]) pool(p,0x090b1b,sign*x,.023,1.33,r*1.45,r*1.25,.81);
  for(let j=0;j<7;j++)journal(g,sign*5.33,j*.254,.977,j);
  for(const s of [-1,1])oval(fx,0x67ffab,sign*2.24+s*.112,.213,1.31,.082,.037,.026).rotation.z=s*.39;
 }
 const spider=group(g,-3.27,4.27,1.266);
 block(spider,0x8c98be,0,1.33,0,.012,2.71,.015);
 oval(spider,0x131225,0,0,0,.209,.295,.223);oval(spider,0x0d1025,0,-.236,0,.13);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)path(spider,0x131627,[[0,-.13,0],[s*.32,.11-i*.166,.13],[s*.49,-.151-i*.22,.08]],.017);
  oval(fx,0xffb83a,-3.27+s*.05,4.03,1.406,.028);
 }
 // Put finely detailed silhouettes on existing side platforms, leaving travel lanes free.
 const platformZ=-14.6-z;
 telescope(trims,platformZ+.61);
 for(const o of w.obstacles)if(o.type==='crate'||o.type==='shelf'){
  const d=Math.sign(o.x),oz=o.z-z;
  for(let j=0;j<5;j++)journal(g,o.x+d*.32,o.h+.251*j,oz,j);
  if(o.x>0||o.z>0)for(let j=0;j<3;j++){
   const h=[.33,.611,.895][j],x=o.x-d*(.73+j*.305);
   cylinder(g,0xfbc08a,x,o.h+h/2,oz+.51,.104,h);
   oval(fx,0xffdf7c,x,o.h+h+.117,oz+.51,.051,.14,.046);
   glow(p,x,o.h+h+.117,oz+.61,.635,0xff842b,.58);
  }
  pool(p,0x130d21,o.x,.033,oz,4,2.76,.73);
 }
 for(let j=0;j<6;j++)journal(g,5.82,1.39+.252*j,platformZ-.44,j+1);
 web(g,-5.64,2.67,platformZ+.48,1.49,.15);
 for(const s of [-1,1]){
  const sh=pool(p,0x04061f,s*6.7,.048,platformZ+.13,3.35,2.43,.82);
  sh.renderOrder=1;
 }
 // Teal rim and amber bounce from inside the box light the two characters.
 lamp(p,0xffb865,0,2.44,platformZ+1.72,5.45,4.65);

 for(let j=0;j<70;j++){
  const x=(random()-.5)*17,y=.041,zz=2+random()*8.1;
  if(Math.abs(x)>3)block(g,0x865837,x,y,zz,.042+random()*.082,.012,.19+random()*.14).rotation.y=random()*PI;
 }
 wood(g);cast(trims,.38,.39);bake(fx,true);
 for(const s of [-1,1]){
  lamp(p,0xff782d,s*4.65,3.24,1.88,8.8,5.67);
  pool(p,0xe3652f,4.96*s,.051,3.92,3.95,4.65,.24,true);
 }
 lamp(p,0x53faeb,0,4.33,3.16,50,10.2);
 pool(p,0x2ac6bc,0,.016,platformZ-.74,4.05,4.03,.33,true);
 // Shadow of the mullions projected onto the wood in front of the window.
 const inlay=group(p,0,0,depth-.5);
 for(let j=0;j<12;j++){
  const t=group(inlay,0,.012,5.51);t.rotation.y=j*TAU/12;
  block(t,0x17414b,0,0,2.094,.089,.001,2.81);
 }
 ring(inlay,0x111836,0,.012,5.51,3.25,.048);bake(inlay,true);
 const m=inlay.children[0].material;m.transparent=true;m.opacity=.44;m.depthWrite=false;
 const dust=lightRays(p);
 return t=>{dust.uniforms.time.value=t};
}

export function gildVault(root,lid){
 const hardware=group(root),inner=group(lid),slats=group(root);
 for(let i=0;i<3;i++){
  block(slats,[0x275062,0x203f55,0x24465a][i],0,.611+.199*i,.746,1.755,.189,.084,.018);
 }
 wood(slats);
 for(const s of [-1,1]){
  for(const y of [.36,1.096])block(hardware,brass,0,y,.811,2.41,.045,.048,.011);
  for(const x of [.84,1.06])block(hardware,brass,s*x,.78,.801,.03,.763,.051,.009);
  for(const y of [.424,1.164])for(const x of [.44,.721,1.123])oval(hardware,inlay,s*x,y,.825,.035,.035,.027);
  for(const s2 of [-1,1]){
   block(hardware,brass,s*.753,.806+s2*.196,.804,.068,.29,.05,.015).rotation.z=-s*s2*.696;
  }
  block(inner,brass,0,-.114,.77+s*.585,2.016,.064,.063,.02);
  block(inner,brass,s*.982,-.114,.77,.062,.066,1.161,.014);
  for(let j=0;j<5;j++)oval(inner,inlay,s*(.19+j*.17),-.121,.77+s*.58,.036);
  block(inner,brass,s*.224,-.112,.77,.037,.058,.412).rotation.y=.68*s;
  block(inner,brass,s*.224,-.112,.77,.037,.058,.412).rotation.y=-.68*s;
 }
 ring(inner,brass,0,-.107,.77,.327,.049);
 jewel(inner,0x26edcf,0,-.156,.77,.2);
 for(const [size,c,z] of [[.576,brass,.843],[.504,0x3e2738,.878],[.433,inlay,.915]]){
  block(hardware,c,0,.863,z,size,size,.07,.057).rotation.z=PI/4;
 }
 oval(hardware,dark,0,.895,.963,.09,.094,.021);
 block(hardware,dark,0,.801,.957,.088,.174,.026,.019);
 for(const s of [-1,1])oval(hardware,bronze,s*.195,.861,.956,.033);
 cast(hardware,.48,.3);cast(inner,.35,.33);
 glow(root,0,1.618,.368,1.16,0xffc039,.52,.675);
 glow(root,0,1.339,.819,1.531,0xff852a,.24,.391);
}
