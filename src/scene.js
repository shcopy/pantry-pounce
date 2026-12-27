import * as T from 'three';
import {worldFor} from './worlds.js';
import {characterFor} from './characters.js';
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.82});
const M={wood:mat('#ae7851'),cream:mat('#fff0d3'),mint:mat('#75b9a5'),blue:mat('#607e9e'),dark:mat('#513c51'),cheese:mat('#ffc84d'),hole:mat('#c77c31'),leaf:mat('#78a96d'),brick:mat('#ad695c'),metal:mat('#758493'),grass:mat('#8fb16f'),dirt:mat('#c0a17c'),fire:mat('#f4a442'),pink:mat('#e8a1ae'),eye:mat('#332537')};
const shared=new Set(Object.values(M));
function mesh(geometry,material,parent,x=0,y=0,z=0){let m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
const ball=(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{let a=mesh(new T.SphereGeometry(r,16,12),m,p,x,y,z);a.scale.set(sx,sy,sz);return a;};
const cyl=(p,r,h,m,x,y,z,r2=r)=>mesh(new T.CylinderGeometry(r,r2,h,24),m,p,x,y,z);
function dispose(node){const materials=new Set(),geometry=new Set();node.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material&&!shared.has(o.material))materials.add(o.material);});geometry.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose();});node.removeFromParent();}
function character(id,role){
 const spec=characterFor(id,role),g=new T.Group(),body=new T.Group();g.add(body);const cat=spec.role==='cat',dog=spec.style==='dog',duck=spec.style==='duck',fur=mat(spec.fur),light=mat(spec.light),accent=mat(spec.accent);
 body.scale.setScalar(cat?1.08:dog?1.03:.86);
 ball(body,.48,fur,0,.54,0,.91,1.1,1);ball(body,.49,fur,0,1.13,.13,1.06,.96,.94);
 ball(body,.33,light,0,.51,.33,.93,1,.52);ball(body,.22,light,0,1.02,.49,1.2,.72,.55);
 const feet=[],arms=[];
 for(let sign of [-1,1]){
  if(cat){let ear=mesh(new T.ConeGeometry(.245,.52,3),fur,body,sign*.34,1.55,.1);ear.rotation.z=-sign*.19;let inner=mesh(new T.ConeGeometry(.13,.3,3),M.pink,body,sign*.34,1.58,.23);inner.rotation.z=-sign*.19;}
  else if(dog){const ear=ball(body,.29,accent,sign*.46,1.18,.08,.58,1.38,.6);ear.rotation.z=sign*.28;}
  else if(!duck){ball(body,.25,fur,sign*.43,1.43,.1,1,1,.49);ball(body,.17,M.pink,sign*.43,1.43,.29,1,1,.36);}
  ball(body,.102,M.eye,sign*.18,1.19,.565,.85,1.15,.56);ball(body,.03,M.cream,sign*.18-.025,1.23,.61);
  arms.push(ball(body,.18,fur,sign*.35,.57,.22,.68,1.25,.8));feet.push(ball(body,.20,duck?accent:light,sign*.24,.16,.20,1,.5,1.3));
 }
 if(duck)ball(body,.23,accent,0,1.04,.66,1.2,.44,.83);
 else{ball(body,.085,dog||cat?M.dark:M.pink,0,1.05,.677,1,.78,.65);const path=new T.CatmullRomCurve3([new T.Vector3(0,.47,-.39),new T.Vector3(.2,.44,-.78),new T.Vector3(.47,.62,-1.0),new T.Vector3(.60,cat?1.11:.81,-.84)]);mesh(new T.TubeGeometry(path,18,(cat||dog)? .11 : .065,8,false),fur,body);}
 if(['collar','scarf','dog'].includes(spec.style)){let collar=mesh(new T.TorusGeometry(.32,.065,8,25),accent,body,0,.87,0);collar.rotation.x=Math.PI/2;ball(body,.085,M.cheese,0,.82,.37);}
 if(spec.style==='cap'||spec.style==='leaf'){let cap=ball(body,.25,accent,0,1.55,.19,1.1,.43,.9);cap.rotation.z=-.2;}
 if(spec.style==='bow'){for(let sign of [-1,1]){const bow=ball(body,.16,accent,sign*.16,1.58,.21,1.2,.7,.5);bow.rotation.z=sign*.35;}ball(body,.08,M.cream,0,1.58,.25);}
 if(spec.style==='goggles'){for(let sign of [-1,1])mesh(new T.TorusGeometry(.14,.04,8,20),accent,body,sign*.18,1.19,.58);}
 if(spec.style==='backpack')box(body,.62,.6,.32,accent,0,.53,-.5);
 const ring=mesh(new T.RingGeometry(.63,.73,32),new T.MeshBasicMaterial({color:cat?'#fa9776':spec.role==='neutral'?'#a2e4b7':'#f8d75f',side:T.DoubleSide,transparent:true,opacity:.8}),g,0,.025,0);ring.rotation.x=-Math.PI/2;g.userData={body,feet,arms,ring};return g;
}
function foodModel(kind){let g=new T.Group();if(kind==='treat'){ball(g,.28,M.leaf,0,.25,0,1,.7,1);ball(g,.20,M.fire,0,.43,0,.9,.58,.9);return g;}let shape=new T.Shape();shape.moveTo(-.38,-.25);shape.lineTo(.38,-.25);shape.lineTo(-.25,.39);shape.closePath();let m=mesh(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1,steps:1}),M.cheese,g);m.rotation.x=-Math.PI/2;m.position.y=.2;for(let [x,z,r] of [[-.17,.09,.067],[.1,.12,.064],[-.23,-.18,.055]])ball(g,r,M.hole,x,.46,z,1,.22,1);return g;}
const themes={
 kitchen:{sky:'#b5d8dd',floor:['#e7d9be','#52626d'],wall:'#d9e2dc',trim:'#779f95'},
 yard:{sky:'#b8dfec',floor:['#9abd77','#a5c481'],wall:'#d6b48e',trim:'#7b9b57'},
 alley:{sky:'#49556f',floor:['#717987','#818b96'],wall:'#9a615a',trim:'#594c62'},
 den:{sky:'#615265',floor:['#ab805b','#b98c64'],wall:'#8d6555',trim:'#d6a163'}
};
function makeRoom(w){
 const room=new T.Group(),{halfX:x,halfZ:z,theme}=w,t=themes[theme],floor=t.floor.map(mat),wall=mat(t.wall),trim=mat(t.trim);
 box(room,x*2+2,.4,z*2+2,M.wood,0,-.28,0);
 // Instanced checkerboard or paving, even on the largest map.
 const geom=new T.BoxGeometry(1.99,.1,1.99),points=[[],[]],dummy=new T.Object3D();
 for(let a=-x;a<x;a+=2)for(let b=-z;b<z;b+=2)points[(Math.round((a+x)/2)+Math.round((b+z)/2))%2].push([a+1,b+1]);
 points.forEach((list,i)=>{const instance=new T.InstancedMesh(geom,floor[i],list.length);list.forEach(([a,b],j)=>{dummy.position.set(a,-.05,b);dummy.updateMatrix();instance.setMatrixAt(j,dummy.matrix);});instance.receiveShadow=true;room.add(instance);});
 for(let a of [-x-.5,x+.5])box(room,.6,1.2,z*2+1,trim,a,.6,0);
 box(room,x*2+1,.7,.55,trim,0,.35,z+.5);
 if(theme==='yard'){for(let a=-x;a<=x;a+=1.8)box(room,1.55,2.7,.28,wall,a,1.35,-z-.5);for(let b of [.75,1.9])box(room,x*2+1,.14,.38,M.wood,0,b,-z-.3);}
 else{box(room,x*2+1,5,.4,wall,0,2.5,-z-.65);box(room,x*2+1,.25,.5,trim,0,1.25,-z-.32);
  if(theme==='kitchen')for(let a=-x+5;a<x-2;a+=9){box(room,6,2.4,.24,trim,a,3.5,-z-.36);box(room,5.55,2,.26,M.blue,a,3.5,-z-.21);box(room,.15,2,.3,M.cream,a,3.5,-z-.05);box(room,5.55,.15,.3,M.cream,a,3.5,-z-.05);}
  if(theme==='alley')for(let a=-x+2;a<x;a+=5){for(let b=1.4;b<4.9;b+=.65)box(room,4.6,.55,.12,M.brick,a+(Math.round(b*10)%2?.2:-.2),b,-z-.37);if(Math.round(a)%3===0){box(room,1.7,.75,.25,M.mint,a,3.85,-z-.23);box(room,1.4,.12,.27,M.cream,a,3.85,-z-.07);}}
  if(theme==='den')for(let a=-x+5;a<x;a+=9){box(room,1.0,1.6,.35,M.wood,a,3.0,-z-.28);ball(room,.4,M.fire,a,3.6,-z-.02,.55,1,.65);}
 }
 for(const o of w.obstacles){let {x,z,w,d,h,type}=o;
  if(['table','roundtable','bench'].includes(type)){type==='roundtable'?cyl(room,w/2,.22,M.wood,x,h-.11,z):box(room,w,.22,d,M.wood,x,h-.11,z);if(type==='roundtable')cyl(room,.45,h-.22,M.wood,x,(h-.22)/2,z);else for(let a of [-1,1])for(let b of [-1,1])box(room,.25,h-.22,.25,M.wood,x+a*(w/2-.35),(h-.22)/2,z+b*(d/2-.35));}
  else if(type==='tree'){cyl(room,.44,h*.75,M.wood,x,h*.375,z);ball(room,w*.64,M.leaf,x,h-.45,z,1,1.13,1);}
  else if(type==='barrel'){cyl(room,Math.min(w,d)*.49,h,M.metal,x,h/2,z);for(let y of [.25,h-.25])cyl(room,Math.min(w,d)*.51,.10,M.dark,x,y,z);}
  else if(type==='doghouse'){box(room,w,h*.67,d,M.wood,x,h*.335,z);box(room,w*.35,h*.44,.1,M.dark,x,h*.22,z+d/2+.05);const roof=mesh(new T.ConeGeometry(w*.67,h*.43,4),M.brick,room,x,h*.78,z);roof.rotation.y=Math.PI/4;roof.scale.z=d/w;}
  else{const material=type==='crate'?M.wood:type==='planter'?M.dirt:type==='fireplace'?M.brick:type==='fridge'?M.cream:type==='dumpster'?M.metal:M.blue;
   box(room,w,h-.14,d,material,x,(h-.14)/2,z);box(room,w+.04,.14,d+.04,type==='planter'?M.grass:type==='crate'?M.wood:M.cream,x,h-.07,z);
   if(type==='crate'){for(let a of [-1,1])box(room,.19,h,.06,M.cream,x+a*(w/2-.14),h/2,z+d/2+.03);}
   else if(type==='fireplace'){box(room,w*.56,h*.58,.08,M.dark,x,h*.29,z+d/2+.05);ball(room,.32,M.fire,x,.35,z+d/2+.12,.9,1.5,.4);}
   else if(type==='planter'){for(let a=-w/2+.45;a<w/2;a+=.9)ball(room,.35,M.leaf,x+a,h-.17,z,1,.65,1);}
   else if(type==='fridge'){box(room,w*.92,.06,.14,M.dark,x,h*.58,z+d/2+.04);box(room,.12,.55,.16,M.metal,x-w*.29,h*.76,z+d/2+.08);}
   else for(let i=-1;i<=1;i++){box(room,w/3-.08,h*.65,.08,theme==='alley'?M.dark:M.mint,x+i*w/3,h*.45,z+d/2+.03);box(room,.3,.07,.14,M.cream,x+i*w/3,h*.62,z+d/2+.09);}
  }
 }
 return room;
}
export function makeScene(container){
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(44,1,.1,180),renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;container.append(renderer.domElement);
 scene.add(new T.HemisphereLight('#fff4df','#615071',2.1));const sun=new T.DirectionalLight('#fff0d0',2.8);sun.position.set(-17,32,18);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-39,right:39,top:39,bottom:-39,far:100});sun.shadow.bias=-.0005;scene.add(sun);
 let room=null,currentMap=null;const characters=new Map(),foods=new Map();
 function label(name){const c=document.createElement('canvas');c.width=384;c.height=80;const ctx=c.getContext('2d');ctx.fillStyle='#281f37dd';ctx.roundRect(0,0,384,80,25);ctx.fill();ctx.fillStyle='#fff5e9';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,192,40,350);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(2.65,.55,1);s.position.y=2.08;return s;}
 function clear(map){for(const node of map.values())dispose(node);map.clear();}
 function loadMap(id){if(currentMap===id)return;currentMap=id;if(room)dispose(room);clear(characters);clear(foods);const w=worldFor(id),sky=themes[w.theme].sky;scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,70,130);room=makeRoom(w);scene.add(room);}
 function resize(){let w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();camera.position.set(0,38,39);
 let menuCam=0;
 function draw(state,id,dt,menu=false){
  if(state)loadMap(state.map);
  if(menu){menuCam+=dt*.12;const w=worldFor(state?.map);camera.position.lerp(new T.Vector3(Math.sin(menuCam)*9,Math.max(w.halfX*1.5,38),w.halfZ*2.1),.05);camera.lookAt(0,.3,0);}
  else if(state){let p=state.players.find(p=>p.id===id);let portrait=camera.aspect<1;const target=new T.Vector3(p?.x||0,(p?.y||0)*.35,p?.z||0);camera.position.lerp(new T.Vector3(target.x,target.y+(portrait?23:20),target.z+(portrait?19:17)),.10);camera.lookAt(target);}
  if(state){
   for(let p of state.players){let node=characters.get(p.id);if(!node){node=character(p.character,p.role);node.add(label(p.name));scene.add(node);characters.set(p.id,node);node.position.set(p.x,p.y||0,p.z);}
    const dist=Math.hypot(node.position.x-p.x,node.position.z-p.z),ease=dist>4?1:Math.min(1,dt*14);node.position.x+=(p.x-node.position.x)*ease;node.position.z+=(p.z-node.position.z)*ease;node.position.y+=((p.y||0)-node.position.y)*Math.min(1,dt*18);const body=node.userData.body;body.rotation.y+=Math.atan2(Math.sin(p.angle-body.rotation.y),Math.cos(p.angle-body.rotation.y))*Math.min(1,dt*13);
    const gait=dist>.03?Math.sin(performance.now()*.018):0;body.position.y=Math.abs(gait)*.10;node.userData.feet.forEach((foot,i)=>{foot.position.z=.20+(i===0?1:-1)*gait*.13;});node.userData.arms.forEach((arm,i)=>{arm.rotation.x=(i===0?1:-1)*gait*.6;});node.userData.ring.visible=p.id===id;node.visible=p.stun<=0||Math.floor(performance.now()/130)%2===0;
   }
   for(let [id,node] of characters)if(!state.players.some(p=>p.id===id)){dispose(node);characters.delete(id);}
   for(let f of state.food){let node=foods.get(f.id);if(!node){node=foodModel(f.kind);scene.add(node);foods.set(f.id,node);node.position.set(f.x,0,f.z);}node.visible=f.active;node.rotation.y+=dt*.8;node.position.y=(f.y||0)+.11+Math.sin(performance.now()*.003+f.id)*.09;}
  }
  renderer.render(scene,camera);
 }
 return {draw};
}
