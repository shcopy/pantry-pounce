import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {moonRoom} from './moonlight.js';
import {improved} from './art.js';
import {apothecary} from './kitchen.js';
import {botanical} from './garden.js';
import {confectionery} from './sweets.js';
import {dressRoom} from './scenery.js';
import {buildSpecialLayer} from './eventModels.js';
import {pool} from './illustration.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {worldFor,rearFaceZ} from './worlds.js';
import {characterFor} from './characters.js';
import {followFrame,overviewFrame,stageFrame} from './camera.js';
import {SURFACES} from './surfaces.js';
const mat=(c,roughness=.78,metalness=0,map=null)=>new T.MeshStandardMaterial({color:c,roughness,metalness,map});
const M={wood:mat('#bd8654',.76,0,SURFACES.wood),woodDark:mat('#835535',.80,0,SURFACES.wood),woodLight:mat('#e5b77d',.68,0,SURFACES.wood),cream:mat('#fff1d4',.60,0,SURFACES.ceramic),mint:mat('#80c6b2',.67,0,SURFACES.paint),blue:mat('#729ac0',.64,0,SURFACES.paint),dark:mat('#513c51'),cheese:mat('#ffc84d'),hole:mat('#c77c31'),leaf:mat('#78a96d'),brick:mat('#ad695c'),metal:mat('#91a6b2',.40,.28,SURFACES.metal),grass:mat('#8fb16f'),dirt:mat('#c0a17c'),fire:mat('#f4a442'),pink:mat('#e8a1ae'),eye:mat('#332537')};
const shared=new Set(Object.values(M)),sharedTextures=new Set(Object.values(SURFACES));
function mesh(geometry,material,parent,x=0,y=0,z=0){let m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
const soft=(p,w,h,d,m,x=0,y=0,z=0,r=.10)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)),m,p,x,y,z);
const ball=(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{let a=mesh(new T.SphereGeometry(r,16,12),m,p,x,y,z);a.scale.set(sx,sy,sz);return a;};
const cyl=(p,r,h,m,x,y,z,r2=r)=>mesh(new T.CylinderGeometry(r,r2,h,24),m,p,x,y,z);
export function disposeSceneObject(node){const materials=new Set(),geometry=new Set();node.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geometry.add(o.geometry);if(o.material&&!shared.has(o.material))materials.add(o.material);});geometry.forEach(g=>g.dispose());materials.forEach(m=>{if(m.map&&!sharedTextures.has(m.map))m.map.dispose();m.dispose();});node.removeFromParent();}
export function buildCharacter(id,role){
 const spec=characterFor(id,role),g=new T.Group(),body=new T.Group(),head=new T.Group(),tail=new T.Group();g.add(body);body.add(head,tail);head.position.set(0,1.13,.13);
 const cat=spec.role==='cat',dog=spec.style==='dog',duck=spec.style==='duck',fur=mat(spec.fur),light=mat(spec.light),accent=mat(spec.accent);
 const silhouette=cat?1.08:dog?(id==='biscuit'?1.14:.93):duck?.91:.86;body.scale.setScalar(silhouette);
 const torso=ball(body,.48,fur,0,.54,0,dog?1.18:.91,duck?.86:1.1,1);
 ball(body,.33,light,0,.51,.33,.93,1,.52);
 ball(head,.49,fur,0,0,0,dog?1.12:duck?.89:1.06,.96,.94);
 const snout=ball(head,.22,light,0,-.11,.36,dog?1.48:1.2,.78,dog?1.16:.55);
 const feet=[],arms=[],eyes=[],ears=[];
 for(let sign of [-1,1]){
  if(cat){
   let ear=mesh(new T.ConeGeometry(.245,.52,3),fur,head,sign*.34,.42,-.03);ear.rotation.z=-sign*.19;ears.push(ear);
   let inner=mesh(new T.ConeGeometry(.13,.30,3),M.pink,head,sign*.34,.45,.10);inner.rotation.z=-sign*.19;
  }else if(dog){const ear=ball(head,.29,accent,sign*.47,.05,-.02,.58,1.38,.60);ear.rotation.z=sign*.28;ears.push(ear);}
  else if(!duck){ball(head,.27,fur,sign*.43,.29,-.03,1,1,.49);ball(head,.18,M.pink,sign*.43,.29,.15,1,1,.36);}
  const eye=new T.Group();eye.position.set(sign*.18,.06,.425);head.add(eye);eyes.push(eye);
  ball(eye,.127,M.cream,0,0,0,.90,1.18,.58);ball(eye,.086,M.eye,0,0,.061,.84,1.08,.48);ball(eye,.024,M.cream,-.025,.037,.098);
  if(cat||dog){const brow=ball(head,.1,fur,sign*.19,.25,.40,1.25,.32,.38);brow.rotation.z=-sign*.2;}
  const arm=new T.Group();arm.position.set(sign*.35,.67,.17);body.add(arm);arms.push(arm);ball(arm,.19,fur,0,-.1,.04,duck?1.0:.74,duck?1.1:1.3,.80);if(!duck)ball(arm,.108,light,0,-.25,.07,1.05,.70,1);
  const foot=new T.Group();foot.position.set(sign*.24,.18,.2);body.add(foot);feet.push(foot);ball(foot,.20,duck?accent:light,0,0,0,dog?1.2:1,.54,1.28);
  if(cat||!dog&&!duck)for(let i=0;i<2;i++){const whisker=box(head,.25,.014,.018,M.dark,sign*(.31+i*.015),-.12-i*.09,.45);whisker.rotation.z=sign*(.18-i*.23);}
 }
 if(duck){snout.visible=false;ball(head,.23,accent,0,-.09,.52,1.22,.43,.85);ball(head,.075,M.dark,0,-.15,.69,1.22,.15,.4);ball(head,.13,fur,0,.44,-.05,.64,1.1,.7);ball(body,.25,fur,0,.56,-.43,.8,.66,1.25);}
 else{
  ball(head,.085,dog||cat?M.dark:M.pink,0,-.08,dog?.69:.55,1,.78,.65);ball(head,.055,M.dark,0,-.21,dog?.64:.49,1.16,.20,.50);
  if(cat){for(let sign of [-1,1])ball(head,.10,accent,sign*.29,-.02,.40,.8,.45,.15);}
  tail.position.set(0,.47,-.39);const path=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.16,-.02,-.35),new T.Vector3(.37,.13,-.62),new T.Vector3(.45,cat?.64:dog?.24:.34,-.45)]);
  mesh(new T.TubeGeometry(path,20,(cat||dog)?.10:.058,8,false),fur,tail);ball(tail,.09,accent,.45,cat?.64:dog?.24:.34,-.45,.8,1,.9);
 }
 if(['collar','scarf','dog'].includes(spec.style)){let collar=mesh(new T.TorusGeometry(.32,.065,8,25),accent,body,0,.87,0);collar.rotation.x=Math.PI/2;ball(body,.085,M.cheese,0,.82,.37);if(spec.style==='scarf')soft(body,.18,.32,.12,accent,.13,.70,.4);}
 if(spec.style==='cap'){ball(head,.27,accent,0,.44,.02,1.1,.54,.93);ball(head,.24,accent,0,.40,.22,1.23,.12,.83);}
 if(spec.style==='leaf'){const l=ball(head,.22,accent,.09,.46,.0,.5,1.1,.26);l.rotation.z=-.6;}
 if(spec.style==='bow'){for(let sign of [-1,1]){const bow=ball(head,.16,accent,sign*.16,.45,.08,1.2,.70,.5);bow.rotation.z=sign*.35;}ball(head,.08,M.cream,0,.45,.12);}
 if(spec.style==='goggles'){for(let sign of [-1,1])mesh(new T.TorusGeometry(.145,.035,8,20),accent,head,sign*.18,.06,.50);}
 if(spec.style==='backpack'){soft(body,.62,.60,.32,accent,0,.53,-.49);soft(body,.38,.18,.08,M.cream,0,.67,-.68);}
 pool(g,0x301736,0,.065,0,.83,.6,.58);
 const ring=mesh(new T.RingGeometry(.67,.727,32),new T.MeshBasicMaterial({color:cat?'#fa9776':spec.role==='neutral'?'#a2e4b7':'#f8d75f',side:T.DoubleSide,transparent:true,opacity:.8}),g,0,.107,0);ring.rotation.x=-Math.PI/2;
 const trail=new T.Group();g.add(trail);
 const pulse=mesh(new T.RingGeometry(.85,1.0,40),new T.MeshBasicMaterial({color:cat?'#ffad72':spec.role==='neutral'?'#85e5e7':'#ffe37a',side:T.DoubleSide,transparent:true,opacity:.45,depthWrite:false}),g,0,.055,0);pulse.rotation.x=-Math.PI/2;pulse.visible=false;pulse.castShadow=false;
 const shield=mesh(new T.SphereGeometry(1.08,20,14),new T.MeshBasicMaterial({color:'#82daf2',transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide}),g,0,.92,0);shield.castShadow=false;shield.visible=false;
 for(let i=0;i<3;i++){const puff=ball(trail,.16+i*.045,new T.MeshBasicMaterial({color:spec.accent,transparent:true,opacity:.32-i*.08,depthWrite:false}),0,.15,-.7-i*.42,1,.46,1);puff.castShadow=false;}
 trail.visible=false;g.userData={body,head,tail,torso,feet,arms,eyes,ears,ring,trail,pulse,shield,silhouette,torsoY:torso.scale.y,character:id,role:spec.role,phase:0,pace:0};return g;
}
export function animateCharacter(node,p,dist,dt,clock){
 const d=node.userData,{body,head,tail,torso,feet,arms,eyes,trail,silhouette}=d;
 const a=Number.isFinite(p.angle)?p.angle:0;body.rotation.y+=Math.atan2(Math.sin(a-body.rotation.y),Math.cos(a-body.rotation.y))*Math.min(1,dt*14);
 d.pace+=(Math.min(1,dist*5)-d.pace)*Math.min(1,dt*12);d.phase+=dt*(p.dashLeft>0?22:15);
 const air=p.grounded===false,gait=Math.sin(d.phase)*d.pace*(air?.25:1),bounce=Math.abs(gait)*.10;
 body.position.y=bounce;const stretch=air?1.06:p.dashLeft>0?.91:1;
 body.scale.set(silhouette*(1+(1-stretch)*.45),silhouette*stretch,silhouette*(1+(1-stretch)*.45));
 body.rotation.x+=((air?-.12:p.dashLeft>0?.20:d.pace*.09)-body.rotation.x)*Math.min(1,dt*10);
 head.rotation.x=(air?-.10:Math.sin(d.phase)*.045*d.pace);head.rotation.z=Math.sin(d.phase)*.04*d.pace;
 torso.scale.y=d.torsoY*(1+Math.sin(clock*2.6)*.018);
 feet.forEach((foot,i)=>{const f=(i===0?1:-1)*gait;foot.position.z=.20+f*.16;foot.position.y=.18+Math.max(0,f)*.09;foot.rotation.x=-f*.6;});
 arms.forEach((arm,i)=>{arm.rotation.x=(i===0?1:-1)*gait*.65-(air?.48:0);});
 tail.rotation.y=Math.sin(clock*5+d.phase*.12)*(.12+d.pace*.12);
 const blink=(clock+((node.id%11)*.37))%4.3<.13;eyes.forEach(e=>{e.scale.y=blink?.12:1;});
 trail.rotation.y=body.rotation.y;trail.visible=p.dashLeft>0||p.boost>0;d.pulse.visible=p.powerLeft>0;d.pulse.scale.setScalar(1+Math.max(0,1-(p.powerLeft||0)/.7)*(p.role==='neutral'?1.5:.85));d.shield.visible=p.shield>0;trail.children.forEach((q,i)=>q.scale.setScalar(.8+Math.sin(clock*25-i)*.15));
}
// Collapse the opaque, rigid parts of a snack into one vertex-coloured mesh.
function foodBatch(node){
 const pieces=[];
 for(const m of node.children){
  const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
  a.deleteAttribute('uv');m.updateMatrix();a.applyMatrix4(m.matrix);
  const size=a.attributes.position.count,paint=new T.BufferAttribute(new Float32Array(size*3),3);
  const c=m.material.color;
  for(let i=0;i<size;i++)paint.setXYZ(i,c.r,c.g,c.b);
  a.setAttribute('color',paint);pieces.push(a);
  if(a!==m.geometry)m.geometry.dispose();
 }
 node.clear();
 const batch=mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({roughness:.72,vertexColors:true}),node);
 batch.castShadow=false;
 pieces.forEach(g=>g.dispose());
}
function foodModel(kind){let g=new T.Group();
 if(kind==='chest'){soft(g,1.03,.63,.72,M.woodDark,0,.36,0,.13);soft(g,1.08,.29,.75,M.woodLight,0,.78,0,.13);for(const x of [-.36,.36])soft(g,.115,.82,.78,M.cheese,x,.48,0,.04);soft(g,.25,.29,.11,M.cheese,0,.58,.41,.045);ball(g,.085,M.dark,0,.56,.49,.65,1,.40);return g;}
 if(kind==='box'){soft(g,.78,.78,.78,M.blue,0,.39,0,.12);soft(g,.65,.08,.65,M.cheese,0,.79,0,.035);for(const x of [-.24,.24])ball(g,.095,M.cream,x,.42,.41);soft(g,.12,.58,.81,M.pink,0,.4,0,.04);soft(g,.80,.12,.81,M.pink,0,.48,0,.04);return g;}
 if(kind==='decoy'){ball(g,.34,M.woodLight,0,.16,0,1,.42,1);for(const [x,z] of [[-.11,.12],[.16,.10],[.05,-.16]])ball(g,.07,M.woodDark,x,.32,z,1,.4,1);return g;}
 if(kind==='banana'){for(let i=-1;i<=1;i++){const leaf=ball(g,.28,M.cheese,i*.19,.12,.08,.49,.33,1.2);leaf.rotation.y=i*.70;}ball(g,.11,M.hole,0,.16,-.17);return g;}
 if(kind==='treat'){ball(g,.28,M.leaf,0,.25,0,1,.7,1);ball(g,.20,M.fire,0,.43,0,.9,.58,.9);return g;}let shape=new T.Shape();shape.moveTo(-.38,-.25);shape.lineTo(.38,-.25);shape.lineTo(-.25,.39);shape.closePath();let m=mesh(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1,steps:1}),M.cheese,g);m.rotation.x=-Math.PI/2;m.position.y=.2;for(let [x,z,r] of [[-.17,.09,.067],[.1,.12,.064],[-.23,-.18,.055]])ball(g,r,M.hole,x,.477,z,1,.37,1);return g;}
const themes={
 kitchen:{sky:'#2d2342',floor:['#514e78','#594f73'],wall:'#3d2c54',trim:'#713e40',surface:'stone',light:['#ebd5ff','#b57fb0','#ffcaa7','#9ed6ff']},
 yard:{sky:'#a9dceb',floor:['#a6ca33','#a6ca33'],wall:'#e3c5a0',trim:'#6b9853',surface:'grass',light:['#e5f7ff','#a4c28c','#fff0bd','#cae8ff']},
 alley:{sky:'#e67bec',floor:['#ef69cf','#ef69cf'],wall:'#ef75cc',trim:'#a4347d',surface:'paint',light:['#fff4ff','#ff94d7','#fff4e2','#b2ebff']},
 den:{sky:'#132038',floor:['#634051','#56394b'],wall:'#25182e',trim:'#543647',surface:'planks',light:['#a3dfff','#785390','#b6e7ff','#ffb179']}
};
export function buildRoom(w){
 const room=new T.Group(),{halfX:x,halfZ:z,theme}=w,t=themes[theme],floor=t.floor.map(color=>mat(color,.82,0,SURFACES[t.surface])),trim=mat(t.trim,.76,0,SURFACES.wood);
 // A muted surrounding surface and a solid colored base prevent blank seams around any tile.
 const apron=mat(t.wall,.94,0,SURFACES[t.surface]);box(room,x*2+24,.16,z*2+24,apron,0,-.64,0);
 box(room,x*2+2,.4,z*2+2,M.wood,0,-.28,0);
 box(room,x*2,.10,z*2,floor[0],0,-.105,0);
 // Instanced checkerboard or paving, even on the largest map.
 const tile=['yard','alley'].includes(theme)?2:1.988,geom=new T.BoxGeometry(tile,.1,tile),points=[[],[]],dummy=new T.Object3D();
 for(let a=-x;a<x;a+=2)for(let b=-z;b<z;b+=2)points[(theme==='den'?Math.round((a+x)/2):Math.round((a+x)/2)+Math.round((b+z)/2))%2].push([a+1,b+1]);
 points.forEach((list,i)=>{const instance=new T.InstancedMesh(geom,floor[i],list.length);list.forEach(([a,b],j)=>{dummy.position.set(a,-.05,b);dummy.updateMatrix();instance.setMatrixAt(j,dummy.matrix);});instance.instanceMatrix.needsUpdate=true;instance.computeBoundingBox();instance.computeBoundingSphere();instance.receiveShadow=true;room.add(instance);});
 // Distinct ground details and edge treatments. All are visual-only floor decals,
 // so the authoritative collision map stays unchanged.
 const mark=(width,depth,material,px,pz,rotation=0)=>{const m=box(room,width,.018,depth,material,px,.012,pz);m.castShadow=false;m.rotation.y=rotation;return m;};

 if(theme==='alley'){
  // Alternating wafer chevrons along both sides of the raceway.
  const white=mat('#fff3b8',.72,0,SURFACES.ceramic),cherry=mat('#ef275e',.64,0,SURFACES.paint);
  for(const s of [-1,1])for(let j=0;j<20;j++){
   const z0=-z+.76+j*1.82,material=j%2?white:cherry;
   mark(.56,.146,material,s*4.19-.201,z0,.56);
   mark(.56,.146,material,s*4.19+.201,z0,-.56);
  }
 }
 if(theme==='den'){
  const rug=mat('#976b80',.94,0,SURFACES.paint),border=mat('#d9ac69',.88,0,SURFACES.wood);
  mark(5.6,7.3,rug,0,5.3);for(const px of [-2.6,2.6])mark(.12,7.0,border,px,5.3);
  for(const pz of [1.85,8.75])mark(5.3,.12,border,0,pz);
  for(let pz=2.7;pz<8.5;pz+=1.6)mark(.47,.47,border,0,pz,Math.PI/4);
  for(const px of [-x+.85,x-.85])mark(.38,z*2,M.woodDark,px,0);
 }
 for(let a of [-x-.5,x+.5])box(room,.6,1.2,z*2+1,trim,a,.6,0);
 box(room,x*2+1,.7,.55,trim,0,.35,z+.5);
 for(const o of w.obstacles){let {x,z,w,d,h,type}=o;
  if(type==='planter'||theme==='alley')continue;
  if(['table','roundtable','bench'].includes(type)){
   if(type==='roundtable'){
    const pedestal=cyl(room,.42,h-.26,M.woodDark,x,(h-.26)/2,z,.62);
    cyl(room,.77,.12,M.woodLight,x,.06,z);cyl(room,.62,.24,M.wood,x,.19,z,.77);
    cyl(room,w/2,.22,M.woodLight,x,h-.11,z);cyl(room,w/2-.10,.07,M.wood,x,h-.255,z);
   }else{
    soft(room,w,.23,d,M.woodLight,x,h-.115,z,.11);
    soft(room,w-.27,.19,d-.27,M.woodDark,x,h-.28,z,.065);
    for(let a of [-1,1])for(let b of [-1,1]){
     const leg=soft(room,.24,h-.22,.24,M.wood,x+a*(w/2-.39),(h-.22)/2,z+b*(d/2-.39),.065);
     soft(room,.32,.12,.32,M.woodDark,leg.position.x,.06,leg.position.z,.04);
    }
    for(let b of [-1,1])soft(room,w-.78,.13,.13,M.woodDark,x,.30,z+b*(d/2-.39),.04);
   }
  }
  else if(type==='tree'){
   // The detailed variant adds a second crown above the shared trunk.
   const crown=improved?2.25:h-1.11;
   cyl(room,.28,crown,M.wood,x,crown/2,z,.46);ball(room,w*.42,M.leaf,x,crown,z,.94,.88,.94);
   for(const [dx,dz,sy] of [[-.44,.12,.95],[.47,.10,1.0],[0,-.42,1.08]])ball(room,w*.26,M.grass,x+dx,crown-.05,z+dz,.95,sy,.92);
  }
  else if(type==='barrel'){
   const radius=Math.min(w,d)*.46,barrelMaterial=theme==='alley'?M.metal:M.wood;
   cyl(room,radius,h-.12,barrelMaterial,x,h/2,z,radius*.94);
   for(const y of [.20,h*.52,h-.20])cyl(room,radius*1.04,.105,M.metal,x,y,z);
   cyl(room,radius*.93,.08,theme==='alley'?M.blue:M.woodDark,x,h-.04,z);
   for(let i=0;i<12;i++){const a=i*Math.PI/6,strip=box(room,.025,h-.36,.045,M.woodDark,x+Math.cos(a)*radius*.99,h/2,z+Math.sin(a)*radius*.99);strip.rotation.y=-a;}
  }
  else if(type==='doghouse'){
   soft(room,w,h*.68,d,M.woodLight,x,h*.34,z,.16);
   soft(room,w*.36,h*.53,.12,M.woodDark,x,h*.265,z+d/2+.01,.28);
   soft(room,w*.25,h*.41,.13,M.dark,x,h*.205,z+d/2+.09,.18);
   const rise=h*.33,run=w*.5,angle=Math.atan2(rise,run),roofW=Math.hypot(run,rise);
   for(const sign of [-1,1]){const panel=soft(room,roofW,.17,d,M.brick,x+sign*run*.5,h*.83,z,.06);panel.rotation.z=-sign*angle;}
   soft(room,.10,.14,d,M.woodDark,x,h-.035,z,.05);
   for(let i=0;i<5;i++)box(room,.13,h*.63,.05,M.wood,x-w*.42+i*w*.21,h*.325,z+d/2+.04);
  }
  else{const material=type==='crate'?M.wood:type==='planter'?M.dirt:type==='fireplace'?M.brick:type==='fridge'?M.cream:type==='dumpster'?M.metal:M.blue;
   soft(room,w,h-.14,d,material,x,(h-.14)/2,z,.12);soft(room,w+.04,.14,d+.04,type==='planter'?M.grass:type==='crate'?M.wood:M.cream,x,h-.07,z);
   if(type==='crate'){
    for(let a of [-1,1])soft(room,.18,h,.08,M.woodLight,x+a*(w/2-.14),h/2,z+d/2+.035,.03);
    for(let y of [.15,h-.15])soft(room,w,.16,.08,M.woodDark,x,y,z+d/2+.035,.04);
    const brace=soft(room,Math.hypot(w-.4,h-.3),.14,.085,M.woodLight,x,h*.5,z+d/2+.08,.035);brace.rotation.z=Math.atan2(h-.3,w-.4);
   }
   else if(type==='fireplace'){box(room,w*.56,h*.58,.08,M.dark,x,h*.29,z+d/2+.05);ball(room,.32,M.fire,x,.35,z+d/2+.12,.9,1.5,.4);}
   else if(type==='planter'){for(let a=-w/2+.45;a<w/2;a+=.9)ball(room,.35,M.leaf,x+a,h-.17,z,1,.65,1);}
   else if(type==='fridge'){
    soft(room,w*.94,h*.32,.16,M.cream,x,h*.80,z+d/2+.04,.09);
    soft(room,w*.94,h*.58,.16,M.cream,x,h*.31,z+d/2+.04,.09);
    soft(room,.12,h*.20,.17,M.metal,x-w*.29,h*.79,z+d/2+.14,.05);
    soft(room,.12,h*.25,.17,M.metal,x-w*.29,h*.36,z+d/2+.14,.05);
    soft(room,.45,.24,.04,M.mint,x+w*.23,h*.83,z+d/2+.13,.045);
   }
   else for(let i=-1;i<=1;i++){
    const px=x+i*w/3;
    soft(room,w/3-.12,h*.65,.09,theme==='alley'?M.dark:M.mint,px,h*.42,z+d/2+.04,.05);
    soft(room,w/3-.16,h*.12,.09,theme==='alley'?M.blue:M.woodLight,px,h*.82,z+d/2+.05,.035);
    soft(room,.37,.085,.17,M.cream,px,h*.60,z+d/2+.12,.04);
    if(type==='shelf'){soft(room,w/3-.14,.09,.14,M.woodLight,px,h*.18,z+d/2+.08,.03);}
   }
  }
 }
 if(improved&&typeof document!=='undefined'){
  // The detailed rooms use one continuous textured floor. Furniture keeps its collision footprint.
  const colors={
   den:[[M.wood,0x6e4343],[M.woodLight,0xa86b52],[M.woodDark,0x4c3343],[M.metal,0x856450]],
   kitchen:[[M.blue,0x492536],[M.mint,0x673337],[M.cream,0xa97054],[M.woodLight,0xad683f],[M.metal,0xebb75b]]
  };
  const palette=new Map((colors[theme]||[]).map(([m,c])=>[m,Object.assign(m.clone(),{color:new T.Color(c)})]));
  room.traverse(o=>{
   if(o.isInstancedMesh)o.visible=false;
   if(palette.has(o.material))o.material=palette.get(o.material);
  });
  if(theme==='kitchen')dressRoom(room,w);
  room.userData.drift=({kitchen:apothecary,yard:botanical,alley:confectionery,den:moonRoom})[theme](room,w);
  if(theme==='den')room.traverse(o=>{if(o.isMesh)o.castShadow=false;});
 }else dressRoom(room,w);
 return room;
}
export function makeScene(container){
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(46,1,.1,220),overview=new T.OrthographicCamera(-20,20,20,-20,.1,220),renderer=new T.WebGLRenderer({antialias:true});const mobile=matchMedia('(pointer:coarse)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.3:1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1.05;container.append(renderer.domElement);
 const ambient=new T.HemisphereLight('#fff3df','#c1a4b1',2.0);scene.add(ambient);const sun=new T.DirectionalLight('#ffe4ba',2.65);sun.position.set(-17,32,18);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:1536,mobile?1024:1536);sun.shadow.normalBias=.025;Object.assign(sun.shadow.camera,{left:-39,right:39,top:39,bottom:-39,far:100});sun.shadow.bias=-.0005;scene.add(sun);const rim=new T.DirectionalLight('#d5ecff',.65);rim.position.set(18,12,-15);scene.add(rim);
 let room=null,currentMap=null,special=null;const characters=new Map(),foods=new Map();
 function label(name,mine){const c=document.createElement('canvas');c.width=384;c.height=80;const ctx=c.getContext('2d');ctx.fillStyle=mine?'#f8ce66':'#281f37dd';ctx.roundRect(0,0,384,80,25);ctx.fill();ctx.fillStyle=mine?'#302238':'#fff5e9';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(mine?'你 · '+name:name,192,40,350);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}));s.scale.set(mine?1.83:1.88,mine?.38:.39,1);s.position.y=2.31;s.renderOrder=mine?30:20;return s;}
 function clear(map){for(const node of map.values())disposeSceneObject(node);map.clear();}
 let lastImproved=null,clock=1.65;
 function loadMap(id){const lit=improved;if(currentMap===id&&lastImproved===lit)return;
  const changed=currentMap!==id;lastImproved=lit;currentMap=id;if(room)disposeSceneObject(room);if(changed){clear(characters);clear(foods);}const w=worldFor(id),theme=themes[w.theme],sky=theme.sky;ambient.color.set(theme.light[0]);ambient.groundColor.set(theme.light[1]);sun.color.set(theme.light[2]);rim.color.set(theme.light[3]);scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,39,82);room=buildRoom(w);scene.add(room);
  special=buildSpecialLayer(w.theme);room.add(special.root);
  const [skyPower,sunPower,rimPower]=({kitchen:[1.08,.92,.66],yard:[1.37,2.21,.47],alley:[1.61,2.17,.86],den:[.84,.89,.71]})[w.theme];
  ambient.intensity=skyPower;sun.intensity=sunPower;rim.intensity=rimPower;
  sun.position.set(-19,27,-12);rim.position.set(16,13,14);
  if(lit&&id==='den'){
   ambient.intensity=.51;sun.intensity=1.01;rim.intensity=.85;
   ambient.color.set(0x98c5ff);ambient.groundColor.set(0x66467e);
   sun.color.set(0x90e9ff);sun.position.set(-12,29,-14);
   rim.color.set(0xffc392);
  }else if(lit&&id==='kitchen'){
   ambient.intensity=.79;sun.intensity=.96;rim.intensity=.85;
   sun.color.set(0xffcba8);rim.color.set(0x95c6ff);
  }else if(lit&&id==='yard'){
   ambient.intensity=1.54;sun.intensity=2.48;rim.intensity=.48;
   sun.position.set(-16,24,-9);sun.color.set(0xfff0c4);
  }else if(lit&&id==='alley'){
   ambient.intensity=1.24;sun.intensity=2.56;rim.intensity=.78;
   sun.position.set(-14,24,12);rim.position.set(6,9,-15);rim.color.set(0x83d8ff);
  }
 }
 function resize(){let w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();camera.position.set(0,38,39);
 let menuCam=0,viewMode='follow',previousView='',previousMap=null,previousPlayer=null;const aim=new T.Vector3(),dest=new T.Vector3(),destAim=new T.Vector3();
 function draw(state,id,dt,menu=false){
  if(state)loadMap(state.map);clock+=dt;room?.userData.drift?.(clock);
  const view=menu?'menu':'game';
  if(menu&&state?.event){
   const {position,target}=stageFrame(state.map,camera.aspect);
   dest.set(...position);destAim.set(...target);
  }else if(menu){menuCam+=dt*.35;const p=state?.players[0],cx=p?.x||0,cz=p?.z||0;const offset=camera.aspect>1?-4:0;dest.set(cx+Math.sin(menuCam)*5,9.0,cz+12.7);destAim.set(cx+offset,.75,cz);}
  else if(state){const p=state.players.find(p=>p.id===id)||state.players[0],f=followFrame(worldFor(state.map),p,camera.aspect,viewMode==='wide');dest.set(f.position.x,f.position.y,f.position.z);destAim.set(f.target.x,f.target.y,f.target.z);
   if(viewMode==='story'&&p){
    const {position,target}=stageFrame(state.map,camera.aspect);
    const focus=new T.Vector3(...target),start=new T.Vector3(...position);
    // Keep the player near the lower third while they move through the stage.
    const yLift=Math.max(0,p.y||0)*.46,cz=p.z-target[2]-1.2;
    const pull=Math.min(1,Math.hypot(p.x,cz)/7);
    const shift=new T.Vector3(p.x*(.65+.35*pull),yLift,cz);
    dest.copy(start.add(shift));destAim.copy(focus.add(shift));
    dest.y+=pull*3.2;destAim.y=Math.max(.6,destAim.y-pull*1.3-.48);
    // Lift the close camera over the rear aisle and nearby tall foreground props.
    // Keep the distance to the aim point constant so the player stays the same size.
    const world=worldFor(state.map),gap=p.z-rearFaceZ(world);
    const rise=dest.y-destAim.y,run=dest.z-destAim.z;
    const distance=Math.hypot(rise,run),angle=Math.atan2(rise,run);
    let pitch=T.MathUtils.lerp(Math.max(angle,1.04),angle,T.MathUtils.smoothstep(gap,1.7,4.5));
    for(const o of world.obstacles){
     const ahead=o.z-o.d/2-p.z,side=Math.abs(p.x-o.x)-o.w/2;
     if(ahead<0||ahead>9||side>1.5)continue;
     const extra=world.theme==='den'&&o.type==='crate'?1.6:0;
     const top=o.h+extra-p.y;
     if(o.h+extra<2.4||top<=0)continue;
     const weight=(1-T.MathUtils.smoothstep(side,0,1.5))*(1-T.MathUtils.smoothstep(ahead,6,9));
     const clear=Math.min(1.42,Math.atan2(top+.25,ahead));
     pitch=Math.max(pitch,T.MathUtils.lerp(angle,clear,weight));
    }
    dest.y=destAim.y+distance*Math.sin(pitch);
    dest.z=destAim.z+distance*Math.cos(pitch);
   }
  }
  if(state){const snap=view!==previousView||state.map!==previousMap||id!==previousPlayer||aim.distanceTo(destAim)>16;const ease=snap?1:1-Math.exp(-Math.max(0,dt)*9);camera.position.lerp(dest,ease);aim.lerp(destAim,ease);camera.lookAt(aim);previousView=view;previousMap=state.map;previousPlayer=id;}
  if(state){
   special.update(state,menu?null:state.players.find(p=>p.id===id));
   const displayPlayers=state.phase!=='lobby'&&state.duck?[...state.players,state.duck]:state.players;
   for(let p of displayPlayers){let node=characters.get(p.id);if(node&&(node.userData.character!==p.character||node.userData.label!==p.name)){disposeSceneObject(node);characters.delete(p.id);node=null;}if(!node){node=buildCharacter(p.character,p.role);node.userData.label=p.name;node.userData.nameTag=label(p.name,p.id===id);node.add(node.userData.nameTag);scene.add(node);characters.set(p.id,node);node.position.set(p.x,p.y||0,p.z);}
    const dist=Math.hypot(node.position.x-p.x,node.position.z-p.z),ease=dist>4?1:Math.min(1,dt*14);node.position.x+=(p.x-node.position.x)*ease;node.position.z+=(p.z-node.position.z)*ease;node.position.y+=((p.y||0)-node.position.y)*Math.min(1,dt*18);animateCharacter(node,p,dist,dt,clock);node.userData.nameTag.visible=!menu&&!p.npc&&!p.bot&&(viewMode!=='story'||p.id!==id)&&viewMode!=='overview';node.userData.ring.visible=p.id===id;node.userData.body.visible=p.stun<=0||Math.floor(performance.now()/130)%2===0;node.visible=true;
   }
   for(let [id,node] of characters)if(!displayPlayers.some(p=>p.id===id)){disposeSceneObject(node);characters.delete(id);}
   for(let f of state.food){let node=foods.get(f.id);if(node&&node.userData.kind!==f.kind){disposeSceneObject(node);foods.delete(f.id);node=null;}if(!node||node.userData.batch!==lastImproved){
     const rotation=node?.rotation.y||0;if(node)disposeSceneObject(node);
     node=foodModel(f.kind);if(lastImproved)foodBatch(node);
     node.userData.batch=lastImproved;node.rotation.y=rotation;node.userData.kind=f.kind;pool(node,0x482430,0,-.102,0,.62,.45,.46);scene.add(node);foods.set(f.id,node);node.position.set(f.x,0,f.z);}node.position.x=f.x;node.position.z=f.z;node.visible=f.active;node.rotation.y+=dt*(f.kind==='banana'||f.kind==='decoy'?.15:.8);node.position.y=(f.y||0)+(f.kind==='banana'||f.kind==='decoy'?.015:.11+Math.sin(clock*3+f.id)*.09);}
   for(const [id,node] of foods)if(!state.food.some(f=>f.id===id)){disposeSceneObject(node);foods.delete(id);}
  }
  if(!menu&&state&&viewMode==='overview'){const f=overviewFrame(worldFor(state.map),camera.aspect);Object.assign(overview,f);overview.position.set(0,100,.001);overview.up.set(0,0,-1);overview.lookAt(0,0,0);overview.updateProjectionMatrix();const fog=scene.fog;scene.fog=null;renderer.render(scene,overview);scene.fog=fog;}else renderer.render(scene,camera);
 }
 return {draw,setMode(mode){viewMode=['follow','wide','overview','story'].includes(mode)?mode:'follow';}};
}
