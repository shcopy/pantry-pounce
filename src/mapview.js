import {specialFor,activeSite,sugarAngle} from './specials.js';
import {worldFor,rearFaceZ} from './worlds.js';
import {characterFor,ROLE_ICON} from './characters.js';
const palette={mouse:'#ffd56d',cat:'#fa8c80',neutral:'#80e4bc'};
const surfaces={kitchen:['#604b6e','#655079'],yard:['#7b9e61','#92ad75'],alley:['#cb5996','#c5569c'],den:['#324860','#364961']};
function fitCanvas(canvas){const r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.6),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}return {w,h};}
function disk(ctx,x,z,r,color,stroke){ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
export function drawMap(canvas,state,id,{full=false,menu=false,wide=false}={}){
 if(!state)return;const {w,h}=fitCanvas(canvas),ctx=canvas.getContext('2d');if(!ctx)return;
 const world=worldFor(state.map),me=state.players.find(p=>p.id===id)||state.players[0];
 let scale=Math.min((w-12)/(world.halfX*2),(h-12)/(world.halfZ*2));if(full&&!menu&&!wide)scale=Math.max(scale,Math.min(w/23,h/18));
 const center=(pos,half,span)=>Math.min(Math.max(pos,-half+Math.min(half,span*.42)),half-Math.min(half,span*.42));
 const centerX=full&&!menu&&!wide&&me?center(me.x,world.halfX,w/scale):0,centerZ=full&&!menu&&!wide&&me?center(me.z,world.halfZ,h/scale):0;
 const px=x=>w/2+(x-centerX)*scale,pz=z=>h/2+(z-centerZ)*scale;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#28283a';ctx.fillRect(0,0,w,h);
 ctx.fillStyle=surfaces[world.theme][0];ctx.fillRect(px(-world.halfX),pz(-world.halfZ),world.halfX*2*scale,world.halfZ*2*scale);
 if(full){ctx.fillStyle=surfaces[world.theme][1];for(let x=-world.halfX;x<world.halfX;x+=2)for(let z=-world.halfZ;z<world.halfZ;z+=2)if((Math.round((x+world.halfX)/2)+Math.round((z+world.halfZ)/2))%2)ctx.fillRect(px(x),pz(z),2*scale,2*scale);}
 const back=rearFaceZ(world);
 if(world.rearCounter){
  ctx.fillStyle='#473c42';ctx.fillRect(px(-world.halfX),pz(-world.halfZ),world.halfX*2*scale,(back+world.halfZ)*scale);
 }
 ctx.strokeStyle='#eee1bd';ctx.lineWidth=2;ctx.strokeRect(px(-world.halfX),pz(back),world.halfX*2*scale,(world.halfZ-back)*scale);
 for(const o of world.obstacles){const x=px(o.x-o.w/2),y=pz(o.z-o.d/2);ctx.fillStyle=full? '#655345':'#473c42';ctx.fillRect(x,y,o.w*scale,o.d*scale);if(full){ctx.strokeStyle='#e0ba8c';ctx.lineWidth=Math.max(1,scale*.06);ctx.strokeRect(x,y,o.w*scale,o.d*scale);ctx.fillStyle='#e0ba8c';ctx.font=Math.max(10,scale*.36)+'px system-ui';ctx.textAlign='center';ctx.fillText(state.map==='alley'?({dumpster:'杯子蛋糕',bench:'杯子蛋糕',crate:'甜甜圈',barrel:'甜筒'})[o.type]:({table:'餐桌',roundtable:'圓桌',counter:'料理台',bench:'長椅',crate:'木箱',tree:'樹木',doghouse:'狗屋',barrel:'圓桶',shelf:'置物架',fridge:'冰箱',planter:'花圃',fireplace:'壁爐',dumpster:'垃圾桶'})[o.type]||'',px(o.x),pz(o.z)+3);}}
 const spec=specialFor(state);
 if(spec)spec.centers.forEach(([a,b],i)=>{
  if(state.event.taken&(1<<i))return;
  const x=px(a),z=pz(b),r=spec.radius*scale,on=activeSite(state.event,i);
  ctx.save();if(!on)ctx.setLineDash([3,3]);
  disk(ctx,x,z,r,spec.color+(on?'77':'22'),on?spec.color:'#ffe592');
  if(spec.kind==='candy'&&on){
   const t=sugarAngle(state.event,i),c=Math.cos(t)*r,s=Math.sin(t)*r;
   ctx.beginPath();ctx.moveTo(x-c,z+s);ctx.lineTo(x+c,z-s);ctx.lineWidth=full?scale*.36:1.4;ctx.strokeStyle='#fff4de';ctx.stroke();
  }else if(full){
   ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold '+Math.max(11,.61*scale)+'px system-ui';
   ctx.fillText(on?spec.title:'即將出現',x,z);
  }
  ctx.restore();
 });
 for(const f of state.food)if(f.active){const x=px(f.x),y=pz(f.z);if(full){ctx.font=Math.max(13,scale*.57)+'px system-ui';ctx.textAlign='center';ctx.fillText(({cheese:'🧀',treat:'🍪',chest:'🎁',box:'🎲',decoy:'🍪',banana:'🍌'})[f.kind]||'•',x,y+scale*.17);}else disk(ctx,x,y,f.kind==='chest'?4:f.kind==='box'?3:f.y>0?2.1:1.5,({treat:'#a9f3d5',chest:'#ffae4a',box:'#bd90ff',decoy:'#dca360',banana:'#f6cf58'})[f.kind]||'#fff2a1');}
 if(state.duck&&state.phase!=='lobby'){const x=px(state.duck.x),y=pz(state.duck.z);if(full){ctx.font=Math.max(13,scale*.66)+'px system-ui';ctx.textAlign='center';ctx.fillText('🦆',x,y);}else disk(ctx,x,y,3.1,'#f7bb4d');}
 for(const p of state.players){const x=px(p.x),z=pz(p.z),mine=p.id===id;
  const r=full?scale*.43:mine?4.7:3.0; if(full){disk(ctx,x,z,r*.9,'#23232c55');const y=z-(p.y||0)*Math.min(scale*.25,6);disk(ctx,x,y,r,characterFor(p.character,p.role).fur,mine?'#fff':palette[p.role]);ctx.fillStyle='#fff';ctx.font=Math.max(14,scale*.65)+'px system-ui';ctx.textAlign='center';ctx.fillText(ROLE_ICON[p.role],x,y+r*.5);ctx.font=Math.max(11,scale*.36)+'px system-ui';ctx.fillText(p.name,x,y-r-4);}
  else disk(ctx,x,z,r,palette[p.role],mine?'#fff':null);
 }
}
export function makeFallbackScene(container){const canvas=document.createElement('canvas');container.replaceChildren(canvas);canvas.setAttribute('aria-label','相容俯視遊戲畫面');let last=0,wide=false;return{setMode(mode){wide=mode==='wide'||mode==='overview';},draw(state,id,dt,menu){last+=dt;if(last>=.033||menu){drawMap(canvas,state,id,{full:true,menu,wide});last=0;}}};}
