const MUSIC={jazz:'jazz.mp3',bossa:'bossa.mp3',chase:'chase.mp3'};
const FX={jump:'jump.mp3',catch:'catch.mp3',pop:'pop.mp3',dash:'dash.mp3'};
export function makeAudio(base=import.meta.env.BASE_URL){
 let muted=false,unlocked=false,track='jazz',volume=.45;
 try{muted=localStorage.getItem('pp-muted')==='1';const v=localStorage.getItem('pp-volume');if(v!==null&&Number.isFinite(Number(v)))volume=Math.max(0,Math.min(1,Number(v)));}catch{}
 const music=new Audio();music.loop=true;music.preload='none';
 const effects=Object.fromEntries(Object.entries(FX).map(([id,file])=>{const a=new Audio(base+'audio/'+file);a.preload='auto';return[id,a];}));
 function refresh(){music.volume=volume*.48;for(const a of Object.values(effects))a.volume=volume*.8;if(muted||document.hidden||!unlocked)music.pause();else music.play().catch(()=>{});}
 function choose(id){const next=MUSIC[id]?id:'jazz';if(next===track&&music.getAttribute('src'))return;track=next;music.src=base+'audio/'+MUSIC[track];refresh();}
 function unlock(){if(!unlocked){unlocked=true;choose(track);}refresh();}
 function toggle(){muted=!muted;try{localStorage.setItem('pp-muted',muted?'1':'0');}catch{}refresh();return muted;}
 function setVolume(v){volume=Math.max(0,Math.min(1,Number(v)||0));try{localStorage.setItem('pp-volume',String(volume));}catch{}refresh();}
 function play(id){if(!unlocked||muted||document.hidden||!effects[id])return;const a=effects[id];a.currentTime=0;a.play().catch(()=>{});}
 document.addEventListener('visibilitychange',refresh);
 return{choose,unlock,toggle,setVolume,play,get muted(){return muted;},get volume(){return volume;}};
}
