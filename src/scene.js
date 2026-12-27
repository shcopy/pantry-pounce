import * as T from 'three';
import {OBSTACLES,HALF_X,HALF_Z} from './game.js';
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.82});
const M={floor1:mat('#e8b889'),floor2:mat('#f5d9a8'),wood:mat('#bc7953'),cream:mat('#fff0d3'),mint:mat('#75b9a5'),blue:mat('#607e9e'),dark:mat('#513c51'),cheese:mat('#ffc84d'),hole:mat('#c77c31'),leaf:mat('#78a96d')};
function mesh(geometry,material,parent,x=0,y=0,z=0){let m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
const ball=(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{let a=mesh(new T.SphereGeometry(r,18,14),m,p,x,y,z);a.scale.set(sx,sy,sz);return a;};
function character(role){
 const g=new T.Group(),cat=role==='cat',fur=mat(cat?'#e9a26c':'#a58cae'),light=mat(cat?'#ffe5b2':'#f0cdd0'),pink=mat('#e8a1ae'),eye=mat('#332537');
 const s=cat?1.08:.82;g.scale.setScalar(s);
 ball(g,.48,fur,0,.54,0,.91,1.1,1);ball(g,.49,fur,0,1.13,.13,1.06,.96,.94);
 ball(g,.33,light,0,.51,.33,.93,1,.52);ball(g,.22,light,0,1.02,.49,1.2,.72,.55);
 for(let sign of [-1,1]){
   if(cat){let ear=mesh(new T.ConeGeometry(.245,.52,3),fur,g,sign*.34,1.55,.1);ear.rotation.z=-sign*.19;let inner=mesh(new T.ConeGeometry(.13,.3,3),pink,g,sign*.34,1.58,.23);inner.rotation.z=-sign*.19;}
   else{ball(g,.25,fur,sign*.43,1.43,.1,1,1,.49);ball(g,.17,pink,sign*.43,1.43,.29,1,1,.36);}
   ball(g,.102,eye,sign*.18,1.19,.565,.85,1.15,.56);ball(g,.03,M.cream,sign*.18-.025,1.23,.61);
   ball(g,.18,fur,sign*.35,.57,.22,.68,1.25,.8);ball(g,.20,light,sign*.24,.16,.20,1,.5,1.3);
 }
 ball(g,.085,cat?M.dark:pink,0,1.05,.677,1,.78,.65);
 const path=new T.CatmullRomCurve3([new T.Vector3(0,.47,-.39),new T.Vector3(.2,.44,-.78),new T.Vector3(.47,.62,-1.0),new T.Vector3(.60,cat?1.11:.81,-.84)]);
 mesh(new T.TubeGeometry(path,18,cat?.11:.065,8,false),fur,g);
 if(cat){let collar=mesh(new T.TorusGeometry(.32,.042,8,25),M.mint,g,0,.87,0);collar.rotation.x=Math.PI/2;ball(g,.085,M.cheese,0,.82,.37);}
 else{let cap=ball(g,.22,M.mint,0,1.55,.19,1.1,.4,.9);cap.rotation.z=-.2;}
 const ring=mesh(new T.RingGeometry(.63,.73,32),new T.MeshBasicMaterial({color:cat?'#fa9776':'#f8d75f',side:T.DoubleSide,transparent:true,opacity:.8}),g,0,.025,0);ring.rotation.x=-Math.PI/2;
 return g;
}
function foodModel(){let g=new T.Group();let shape=new T.Shape();shape.moveTo(-.38,-.25);shape.lineTo(.38,-.25);shape.lineTo(-.25,.39);shape.closePath();let m=mesh(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1,steps:1}),M.cheese,g);m.rotation.x=-Math.PI/2; m.position.y=.2;for(let [x,z,r] of [[-.17,.09,.067],[.1,.12,.064],[-.23,-.18,.055]])ball(g,r,M.hole,x,.46,z,1,.22,1);return g;}
export function makeScene(container){
 const scene=new T.Scene();scene.background=new T.Color('#a7c3bc');scene.fog=new T.Fog('#a7c3bc',65,115);
 const camera=new T.PerspectiveCamera(40,1,.1,150);const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;container.append(renderer.domElement);
 scene.add(new T.HemisphereLight('#fff4df','#615071',2.25));const sun=new T.DirectionalLight('#fff0d0',2.9);sun.position.set(-17,28,14);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34});sun.shadow.bias=-.0005;scene.add(sun);
 const room=new T.Group();scene.add(room);box(room,HALF_X*2+2,.4,HALF_Z*2+2,M.wood,0,-.28,0);
 for(let x=-HALF_X;x<HALF_X;x+=2)for(let z=-HALF_Z;z<HALF_Z;z+=2){let floor=box(room,1.99,.1,1.99,((x+HALF_X)/2+(z+HALF_Z)/2)%2?M.floor1:M.floor2,x+1,-.05,z+1);floor.castShadow=false;}
 for(let x of [-HALF_X-.5,HALF_X+.5])box(room,.6,1.2,HALF_Z*2+1,M.mint,x,.6,0);
 for(let z of [-HALF_Z-.5,HALF_Z+.5])box(room,HALF_X*2+.5,.8,.6,M.mint,0,.4,z);
 box(room,HALF_X*2,5,.35,M.cream,0,2.5,-HALF_Z-.85);box(room,HALF_X*2,.32,.4,M.wood,0,1.25,-HALF_Z-.6);
 for(let x of [-18,-11,-4,4,11,18]){box(room,4.8,2.2,.2,M.mint,x,3.4,-HALF_Z-.58);box(room,4.35,1.8,.23,M.blue,x,3.4,-HALF_Z-.43);box(room,.12,1.8,.25,M.cream,x,3.4,-HALF_Z-.26);box(room,4.3,.12,.25,M.cream,x,3.4,-HALF_Z-.26);}
 for(const o of OBSTACLES){
  let {x,z,w,d,type}=o;
  if(type==='table'){for(let a of [-1,1])for(let b of [-1,1])box(room,.24,1.2,.24,M.wood,x+a*(w/2-.24),.6,z+b*(d/2-.24));box(room,w, .22,d,M.cream,x,1.3,z);ball(room,.35,M.leaf,x,1.7,z,1.6,.7,1.2);}
  else if(type==='box'){box(room,w,1.0,d,M.wood,x,.5,z);box(room,w+.06,.12,d+.06,M.cream,x,1.02,z);box(room,.55,.04,d+.1,M.mint,x,1.1,z);}
  else{box(room,w,1.55,d,M.blue,x,.78,z);box(room,w+.18,.18,d+.18,M.cream,x,1.64,z);for(let i=-1;i<=1;i++){box(room,w/3-.08,1.2,.08,M.mint,x+i*w/3,.78,z+d/2+.03);box(room,.30,.07,.14,M.cream,x+i*w/3,1.15,z+d/2+.1);}for(let i=0;i<3;i++){const jar=mesh(new T.CylinderGeometry(.19,.22,.58,16),[M.mint,M.hole,M.leaf][i],room,x-w*.29+i*.52,1.99,z-.25);mesh(new T.CylinderGeometry(.21,.21,.09,16),M.cream,room,jar.position.x,2.315,jar.position.z);}}
 }
 const characters=new Map(),foods=new Map();
 function label(name){const c=document.createElement('canvas');c.width=384;c.height=80;const ctx=c.getContext('2d');ctx.fillStyle='#281f37dd';ctx.roundRect(0,0,384,80,25);ctx.fill();ctx.fillStyle='#fff5e9';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,192,40,350);const tx=new T.CanvasTexture(c);const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false}));s.scale.set(2.65,.55,1);s.position.y=2.08;return s;}
 function remove(map,id){const node=map.get(id);scene.remove(node);node.traverse(o=>{if(o.isSprite){o.material.map.dispose();o.material.dispose();}});map.delete(id);}
 function resize(){let w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();
 camera.position.set(24,27,30);camera.lookAt(0,0,0);
 let menuCam=0;
 function draw(state,id,dt,menu=false){
  if(menu){menuCam+=dt*.12;let x=Math.sin(menuCam)*4+22;camera.position.lerp(new T.Vector3(x*1.35,37,43),.05);camera.lookAt(0,.3,0);}
  else if(state){let p=state.players.find(p=>p.id===id);let portrait=camera.aspect<1;const target=new T.Vector3(p?.x||0,0,p?.z||0);camera.position.lerp(new T.Vector3(target.x+(portrait?13:16),portrait?23:24,target.z+(portrait?22:20)),.055);camera.lookAt(target.x,.4,target.z);}
  if(state){
   for(let p of state.players){let node=characters.get(p.id);if(!node){node=character(p.role);node.add(label(p.name));scene.add(node);characters.set(p.id,node);node.position.set(p.x,0,p.z);}
    const dist=Math.hypot(node.position.x-p.x,node.position.z-p.z);node.position.x+=(p.x-node.position.x)*(dist>4?1:Math.min(1,dt*14));node.position.z+=(p.z-node.position.z)*(dist>4?1:Math.min(1,dt*14));node.rotation.y+=Math.atan2(Math.sin(p.angle-node.rotation.y),Math.cos(p.angle-node.rotation.y))*Math.min(1,dt*13);node.position.y=dist>.03?Math.abs(Math.sin(performance.now()*.017))*.11:0;node.visible=p.stun<=0||Math.floor(performance.now()/130)%2===0;
   }
   for(let id of characters.keys())if(!state.players.some(p=>p.id===id))remove(characters,id);
   for(let f of state.food){let node=foods.get(f.id);if(!node){node=foodModel();scene.add(node);foods.set(f.id,node);node.position.set(f.x,0,f.z);}node.visible=f.active;node.rotation.y+=dt*.8;node.position.y=.11+Math.sin(performance.now()*.003+f.id)*.09;}
  }
  renderer.render(scene,camera);
 }
 return {draw};
}
