import {improved,setImproved} from './art.js';
import {SPECIALS,WARNING,specialFor} from './specials.js';
import './style.css';
import {makeScene} from './scene.js';
import {drawMap,makeFallbackScene} from './mapview.js';
import {createGame,addPlayer,startGame,setInput,stepGame,snapshot,activateEvent,SKILL_LABEL,ITEMS} from './game.js';
import {PLAYABLE_CHARACTERS,ROLE_ICON,ROLE_LABEL,characterFor} from './characters.js';
import {WORLDS,worldFor} from './worlds.js';
import {makeAudio} from './audio.js';
import {stickVector,combineDirections} from './controls.js';
const $=id=>document.getElementById(id);
const menu=$('menu'),hud=$('hud'),results=$('results'),error=$('error');
let scene;
try{scene=makeScene($('stage'));}catch(e){console.warn('WebGL unavailable; using compatible top-down view.',e);scene=makeFallbackScene($('stage'));$('graphicsStatus').hidden=false;}
let local=null,state=null,socket=null,myId=null,room='',mode='menu',keys=new Set(),last=performance.now(),lastSent=0,lastHud=0,notice='',preview=createGame(),previous=null,playerListKey='';
const addOption=(select,value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);};
for(const [role,label] of Object.entries(ROLE_LABEL)){const group=document.createElement('optgroup');group.label=label;for(const [id,c] of Object.entries(PLAYABLE_CHARACTERS))if(c.role===role)addOption(group,id,ROLE_ICON[role]+' '+c.name+'｜'+c.skill);$('role').append(group);}
for(const [id,w] of Object.entries(WORLDS)){addOption($('map'),id,w.name+' · '+w.halfX*2+'×'+w.halfZ*2);addOption($('roomMap'),id,w.name);}
const offline=location.protocol==='file:';
if(offline){
 for(const el of [$('join'),$('create'),$('code'),document.querySelector('label[for=code]')])el.hidden=true;
 document.querySelector('.controls-copy').textContent='離線單人版 · WASD 移動 · 空白鍵跳躍 · Shift 衝刺 · Q 技能 · E 道具';
}
let touring=false,trial=false;
const audio=makeAudio();
$('sound').textContent=audio.muted?'音樂：關':'音樂：開';$('volume').value=audio.volume*100;
$('sound').addEventListener('click',()=>{$('sound').textContent=audio.toggle()?'音樂：關':'音樂：開';});
$('volume').addEventListener('input',()=>audio.setVolume($('volume').value/100));
document.addEventListener('pointerdown',()=>audio.unlock(),{passive:true});document.addEventListener('keydown',()=>audio.unlock());
function refreshPreview(){const c=characterFor($('role').value),w=worldFor($('map').value);$('characterInfo').textContent=c.skill+' · 速度 '+c.speed.toFixed(1)+' · 跳高 '+c.jump.toFixed(1)+' · 衝刺冷卻 '+c.dash.toFixed(1)+' 秒';$('mapInfo').textContent=w.description;
 preview=createGame($('map').value);const p=addPlayer(preview,'preview-'+$('role').value,c.name,c.role,true,$('role').value);const spec=SPECIALS[preview.map],z=spec.centers[0][1];
 p.x=-2.53;p.z=z+1.24;p.angle=.24;const rival=addPlayer(preview,'preview-rival-'+c.role,'夥伴',c.role==='cat'?'mouse':'cat',true);rival.x=2.65;rival.z=z+.83;rival.angle=-.31;
 preview.phase='playing';activateEvent(preview,spec.kind);preview.phase='lobby';
 preview.event.remaining-=3.4;
 audio.choose(w.music);}
$('role').addEventListener('change',refreshPreview);$('map').addEventListener('change',refreshPreview);refreshPreview();
const invited=new URL(location.href).searchParams.get('room');if(invited)$('code').value=invited.toUpperCase().slice(0,8);
function audioState(s){if(!s)return;audio.choose(worldFor(s.map).music);const me=s.players.find(x=>x.id===myId),p=previous;previous={phase:s.phase,mouse:s.mouseScore,cat:s.catScore,neutral:s.neutralScore,dash:me?.dash||0,y:me?.y||0,vy:me?.vy||0,item:me?.item,event:s.event?.kind,skill:me?.skillCooldown||0};if(!p||p.phase!==s.phase)return;if(s.phase!=='playing')return;if(s.mouseScore>p.mouse||(!p.item&&previous.item)||(!p.event&&previous.event))audio.play('pop');if(s.catScore>p.cat||s.neutralScore>p.neutral)audio.play('catch');if(previous.skill>p.skill+.5)audio.play('dash');if(previous.dash>p.dash+.3)audio.play('dash');if(previous.vy>1&&p.vy<=0)audio.play('jump');}
const stick=$('joystick'),knob=$('stickKnob');let stickPointer=null,stickInput={x:0,z:0};
function moveStick(e){const r=stick.getBoundingClientRect(),reach=Math.max(1,r.width*.32);stickInput=stickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,reach);knob.style.setProperty('--stick-x',stickInput.x*reach+'px');knob.style.setProperty('--stick-y',stickInput.z*reach+'px');}
function resetStick(){stickPointer=null;stickInput={x:0,z:0};knob.style.setProperty('--stick-x','0px');knob.style.setProperty('--stick-y','0px');stick.classList.remove('active');}
stick.addEventListener('pointerdown',e=>{if(stickPointer!==null)return;stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);stick.classList.add('active');moveStick(e);e.preventDefault();});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer){moveStick(e);e.preventDefault();}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(ev,e=>{if(e.pointerId===stickPointer)resetStick();});
function input(){return{...combineDirections(Number(keys.has('right'))-Number(keys.has('left')),Number(keys.has('down'))-Number(keys.has('up')),stickInput),dash:keys.has('dash'),jump:keys.has('jump'),skill:keys.has('skill'),item:keys.has('item')};}
const keyMap={w:'up',arrowup:'up',a:'left',arrowleft:'left',s:'down',arrowdown:'down',d:'right',arrowright:'right',shift:'dash',' ':'jump',q:'skill',e:'item'};
window.addEventListener('keydown',e=>{if(mode==='menu'||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;const k=keyMap[e.key.toLowerCase()];if(k){keys.add(k);e.preventDefault();}});
window.addEventListener('keyup',e=>{const k=keyMap[e.key.toLowerCase()];if(k){keys.delete(k);if(mode!=='menu')e.preventDefault();}});
function releaseKeys(){keys.clear();resetStick();if(mode==='online'&&socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'input',...input()}));}
window.addEventListener('blur',releaseKeys);document.addEventListener('visibilitychange',releaseKeys);
for(let button of document.querySelectorAll('[data-key]')){const k=button.dataset.key;button.addEventListener('pointerdown',e=>{button.setPointerCapture(e.pointerId);keys.add(k);e.preventDefault();});for(let ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>keys.delete(k));}
const viewModes=['follow','wide','overview','story'],viewNames=['跟隨','廣角','上帝全覽','近景'];let viewIndex=0;const viewButton=$('cameraView'),rosterButton=$('rosterToggle');
function chooseView(index){viewIndex=index;scene.setMode?.(viewModes[viewIndex]);viewButton.setAttribute('aria-pressed',String(viewIndex!==0));viewButton.textContent='視角：'+viewNames[viewIndex];viewButton.blur();}
viewButton.addEventListener('click',()=>chooseView((viewIndex+1)%viewModes.length));
rosterButton.addEventListener('click',()=>{const expanded=hud.classList.toggle('show-roster');rosterButton.setAttribute('aria-expanded',String(expanded));rosterButton.blur();});
function begin(){closeTour();$('leave').textContent=trial?'換地圖':'離開';$('replayEvent').hidden=!trial;resetStick();hud.classList.remove('show-roster');rosterButton.setAttribute('aria-expanded','false');previous=null;playerListKey='';menu.hidden=true;hud.hidden=false;results.hidden=true;error.textContent='';keys.clear();document.activeElement?.blur();audio.unlock();}
function exit(message=''){const returnToTour=trial;trial=false;resetStick();previous=null;playerListKey='';const old=socket;socket=null;if(old)old.close();mode='menu';local=null;state=null;myId=null;room='';notice='';menu.hidden=false;hud.hidden=true;results.hidden=true;error.textContent=message;keys.clear();$('join').disabled=$('create').disabled=$('practice').disabled=false;if(returnToTour){chooseView(0);showTour($('map').value);}else refreshPreview();}
function renderHud(){if(!state)return;hud.classList.toggle('in-round',state.phase==='playing');audioState(state);const me=state.players.find(p=>p.id===myId),w=worldFor(state.map);$('mode').textContent=(mode==='practice'?'單人練習':'線上房間')+' · '+(me?characterFor(me.character).name:'')+' · '+(me?ROLE_LABEL[me.role]:'');$('roomInfo').textContent=w.name+' · '+(mode==='online'?'代碼 '+room+' · '+state.players.length+'/8':'8 人 AI 對戰');
 const average=role=>Number((state[role+'Score']/Math.max(1,state.teamSizes?.[role]||1)).toFixed(1));$('mouseScore').textContent=average('mouse');$('catScore').textContent=average('cat');$('neutralScore').textContent=average('neutral');const t=Math.ceil(state.time);$('timer').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 drawMap($('minimap'),state,myId);
 const listKey=JSON.stringify(state.players.map(p=>[p.id,p.name,p.score,p.role,p.bot,p.id===state.host]));if(listKey!==playerListKey){playerListKey=listKey;$('players').replaceChildren(...state.players.map(p=>{const el=document.createElement('div');el.className='player'+(p.id===myId?' self':'');const n=document.createElement('span');n.textContent=ROLE_ICON[p.role]+' '+p.name+(p.bot?' · AI':'')+(p.id===state.host?' ♛':'');const score=document.createElement('b');score.textContent=p.score;el.append(n,score);return el;}));}
 const host=mode==='online'&&state.host===myId&&state.phase!=='playing';$('roomMap').hidden=!host;if(document.activeElement!==$('roomMap'))$('roomMap').value=state.map;$('startMatch').hidden=!host;$('invite').hidden=mode!=='online';$('startMatch').textContent=state.phase==='ended'?'再玩一局':'開始回合';
 $('notice').textContent=notice||(state.phase==='lobby'?'等待房主開始：至少一隻貓與一隻鼠':me?.stun>0?'被抓包啦！短暫休息後繼續':me?.role==='mouse'?'收集起司 +1・誘餌干擾狗狗！':me?.role==='neutral'?'追捕貓咪 +8・小心鼠鼠誘餌！':'抓住鼠鼠 +6・閃避狗狗！');
 const touchMode=matchMedia('(pointer:coarse), (max-width:760px), (max-height:520px) and (max-width:950px)').matches;
 const skillName=SKILL_LABEL[me?.role]||'技能',cd=me?.skillCooldown||0,held=ITEMS[me?.item];
 $('skill').textContent=(me?.dash>0?'衝刺 '+Math.ceil(me.dash)+'s':'衝刺就緒')+' · '+skillName+(cd>0?' '+Math.ceil(cd)+'s':' 就緒')+(touchMode?'':' · Q / E');
 $('skillTouch').textContent=cd>0?Math.ceil(cd)+'s':skillName;$('skillTouch').setAttribute('aria-label',skillName+(cd>0?' 冷卻中':' 就緒'));
 $('itemTouch').textContent=held?held.icon:'道具';$('itemTouch').setAttribute('aria-label',held?'使用 '+held.name:'目前無道具');
 $('eventInfo').hidden=state.phase!=='playing';$('eventInfo').textContent=state.event?state.event.title+' · '+state.event.description+' · '+Math.ceil(state.event.remaining)+'s':'下一事件 '+Math.ceil(state.eventClock||0)+' 秒';
 const special=specialFor(state);
 if(special){
  const lead=WARNING-(state.event.duration-state.event.remaining);
  const cleared=state.event.taken===(1<<special.centers.length)-1;
  if(lead>0)$('eventInfo').textContent=special.title+' · '+Math.ceil(lead)+' 秒後啟動';
  else if(cleared)$('eventInfo').textContent='所有寶箱已被搶走！';
  if(me?.slow>0&&special.kind==='potion')$('notice').textContent='沾到魔藥了！跳出粉紅區域';
  if(me?.slip>0)$('notice').textContent='打滑了！跳過旋轉的糖棒';
  if(me?.siteCooldown>0&&special.kind==='spray')$('notice').textContent='借力起跳！往想去的方向移動';
 }
 $('eventInfo').classList.toggle('active',!!state.event);
 $('itemInfo').hidden=state.phase!=='playing';$('itemInfo').textContent=held?held.icon+' '+held.name+(touchMode?' · 點道具鍵使用':' · E 使用'):'道具欄空白 · 尋找彩色道具箱';
 if(state.phase==='ended'){results.hidden=false;$('winner').textContent=state.winner==='mouse'?'鼠鼠勝利！':state.winner==='cat'?'貓咪勝利！':state.winner==='neutral'?'狗狗隊勝利！':'平手！';const mean=r=>(state[r+'Score']/Math.max(1,state.teamSizes?.[r]||1)).toFixed(1);$('finalScore').textContent='平均得分｜鼠 '+mean('mouse')+' · 貓 '+mean('cat')+' · 狗 '+mean('neutral');$('again').textContent=mode==='practice'||state.host===myId?'再玩一局':'返回大廳';}else results.hidden=true;
}
function practice(withEvent=false){trial=withEvent;mode='practice';myId='me';local=createGame($('map').value);const selected=$('role').value,c=characterFor(selected);addPlayer(local,myId,$('name').value,c.role,false,selected);const teams={cat:2,mouse:4,neutral:2};for(const [role,total] of Object.entries(teams)){const choices=Object.entries(PLAYABLE_CHARACTERS).filter(([id,q])=>q.role===role&&id!==selected);const count=total-(role===c.role?1:0);for(let i=0;i<count;i++){const [id,q]=choices[i%choices.length];addPlayer(local,'bot-'+id,q.name,role,true,id);}}startGame(local,myId);
 if(trial)startTrial();
 state=snapshot(local);begin();renderHud();
}
function startTrial(){
 const spec=SPECIALS[local.map],me=local.players[0];
 me.x=-1.88;me.z=spec.centers[0][1]+3.19;me.angle=.42;
 activateEvent(local,spec.kind);chooseView(3);
}
$('practice').addEventListener('click',()=>practice());
$('tryEvent').addEventListener('click',()=>practice(true));
$('replayEvent').addEventListener('click',()=>practice(true));
const tour=$('tour'),tabs=$('stages');
for(const id of Object.keys(SPECIALS)){
 const button=document.createElement('button');button.textContent=worldFor(id).name;button.dataset.map=id;
 button.addEventListener('click',()=>showTour(id));tabs.append(button);
}
let paused=false,previewDirty=true;
window.addEventListener('resize',()=>{previewDirty=true;});
function setLook(v) {
 previewDirty=true;setImproved(v);
 $('oldLook').setAttribute('aria-pressed',String(!v));$('newLook').setAttribute('aria-pressed',String(v));
}
function freeze(v){
 previewDirty=true;paused=v;$('holdFrame').textContent=v?'播放':'定格';$('holdFrame').title=v?'繼續預覽動畫':'暫停預覽動畫';
}
$('holdFrame').onclick=()=>freeze(!paused);
$('oldLook').onclick=()=>setLook(false);
$('newLook').onclick=()=>setLook(true);
addEventListener('keydown',e=>{
 if(e.code==='KeyB'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&(touring||mode==='practice')&&$('graphicsStatus').hidden){
  setLook(!improved);
 }
});
setLook(true);
function showTour(id){
 freeze(false);
 $('compare').hidden=!$('graphicsStatus').hidden;$('tourBrand').hidden=!$('compare').hidden;
 $('newLook').textContent=({kitchen:'魔藥版',yard:'繁花版',den:'月光版',alley:'糖霜版'})[id];
 touring=true;menu.hidden=true;tour.hidden=false;document.body.classList.add('touring');
 const spec=SPECIALS[id];$('map').value=id;refreshPreview();
 for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.map===id));
 const n=Object.keys(SPECIALS).indexOf(id)+1;
 tour.style.setProperty('--glow',spec.color);
 $('stageName').textContent='0'+n+'  /  04　'+worldFor(id).name;
 $('stageTitle').textContent=spec.title;
 $('stageRule').textContent=spec.description;
}
function closeTour(){freeze(false);
 touring=false;tour.hidden=true;document.body.classList.remove('touring');
}
$('showEvents').addEventListener('click',()=>showTour($('map').value));
$('lobby').addEventListener('click',()=>{closeTour();menu.hidden=false;});
window.addEventListener('keydown',e=>{
 if(!touring)return;
 const ids=Object.keys(SPECIALS),i=ids.indexOf(preview.map);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showTour(ids[(i+(e.key==='ArrowLeft'?3:1))%4]);}
 if(e.key==='Escape')$('lobby').click();
});
if(!invited)showTour('den');
function online(code){if(offline)return;if(!/^[A-Z0-9]{6,8}$/.test(code)){error.textContent='請輸入 6–8 位英文字母或數字。';return;}room=code;error.textContent='正在連線…';$('join').disabled=$('create').disabled=$('practice').disabled=true;const protocol=location.protocol==='https:'?'wss:':'ws:';let ws;try{ws=new WebSocket(protocol+'//'+location.host+'/api/room/'+code);}catch{exit('無法建立連線');return;}socket=ws;
 let timeout=setTimeout(()=>{if(socket===ws&&!myId)exit('連線逾時。請確認 Worker 已啟動。');},12000);
 ws.addEventListener('open',()=>{if(socket!==ws)return;const character=$('role').value;ws.send(JSON.stringify({type:'join',name:$('name').value,character,role:characterFor(character).role,map:$('map').value}));});
 ws.addEventListener('message',event=>{if(socket!==ws)return;let msg;try{msg=JSON.parse(event.data);}catch{return;}if(msg.type==='welcome'){clearTimeout(timeout);mode='online';myId=msg.id;begin();}else if(msg.type==='state'){state=msg.state;notice='';renderHud();}else if(msg.type==='error'){notice=msg.message;error.textContent=msg.message;if(state)renderHud();}});
 ws.addEventListener('close',()=>{clearTimeout(timeout);if(socket===ws)exit(error.textContent==='正在連線…'?'無法連線或房間已滿。':error.textContent||'連線已中斷，請重新加入。');});ws.addEventListener('error',()=>{if(socket===ws&&mode==='menu')error.textContent='多人模式需要透過 Cloudflare Worker 啟動。';});
}
$('joinForm').addEventListener('submit',e=>{e.preventDefault();online($('code').value.trim().toUpperCase());});$('create').addEventListener('click',()=>{let bytes=crypto.getRandomValues(new Uint8Array(6)),chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const code=Array.from(bytes,b=>chars[b%chars.length]).join('');$('code').value=code;online(code);});
$('leave').addEventListener('click',()=>exit());$('startMatch').addEventListener('click',()=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'start'}));});
$('roomMap').addEventListener('change',()=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'map',map:$('roomMap').value}));});
$('invite').addEventListener('click',async()=>{let u=new URL(location.href);u.searchParams.set('room',room);try{await navigator.clipboard.writeText(u.href);notice='已複製邀請連結！';}catch{notice='房間代碼：'+room;}renderHud();});
$('again').addEventListener('click',()=>{if(mode==='practice'&&local){startGame(local,myId);if(trial)startTrial();state=snapshot(local);begin();renderHud();}else if(mode==='online'&&state.host===myId&&socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'start'}));else exit();});
function animate(now){const dt=touring&&paused?0:Math.max(0,Math.min(.1,(now-last)/1000));last=now;if(mode==='practice'&&local){setInput(local.players.find(p=>p.id===myId),input());stepGame(local,dt);state=snapshot(local);if(now-lastHud>80){renderHud();lastHud=now;}}else if(mode==='online'&&state?.phase==='playing'&&socket?.readyState===WebSocket.OPEN&&now-lastSent>60){socket.send(JSON.stringify({type:'input',...input()}));lastSent=now;}if(mode==='menu'&&preview.event){
 preview.event.remaining-=dt;
 if(preview.event.remaining<.6)preview.event.remaining=preview.event.duration;
}
if(!touring||!paused||previewDirty){
 scene.draw(mode==='menu'?preview:state,myId,dt,mode==='menu');previewDirty=false;
}
requestAnimationFrame(animate);}
requestAnimationFrame(animate);
