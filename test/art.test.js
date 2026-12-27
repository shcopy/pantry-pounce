import {test} from 'node:test';
import assert from 'node:assert/strict';
import {improved,setImproved} from '../src/art.js';
import {buildRoom,disposeSceneObject} from '../src/scene.js';
import {buildSpecialLayer} from '../src/eventModels.js';
import {WORLDS} from '../src/worlds.js';
import {SPECIALS} from '../src/specials.js';

// Exercise texture construction and scene graph assembly without a GPU in CI.
// Pixel rendering and shader compilation are verified separately in WebGL.
function canvas(){
 const gradient=()=>({addColorStop(){}});
 const ctx={createLinearGradient:gradient,createRadialGradient:gradient};
 for(const method of ['save','restore','beginPath','rect','clip','translate','rotate','fill','fillRect','ellipse','arc','lineTo','moveTo','stroke','roundRect','closePath','strokeRect','bezierCurveTo','quadraticCurveTo'])ctx[method]=()=>{};
 return {getContext:()=>ctx};
}
test('each art style loads, advances, disposes and preserves the same five event sites',()=>{
 const original=improved;
 const layout=JSON.stringify(WORLDS);
 try{
  globalThis.document={createElement:canvas};
  for(const [id,w] of Object.entries(WORLDS)){
   for(const enhanced of [true,false]){
    setImproved(enhanced);
    const room=buildRoom(w);
    const events=buildSpecialLayer(id);
    room.add(events.root);
    assert.equal(typeof room.userData.drift,enhanced?'function':'undefined');
    for(const t of [0,1.25,3.75]){
     room.userData.drift?.(t);
     events.update({map:id,event:{kind:SPECIALS[id].kind,remaining:15-t,duration:15,taken:0}});
     room.updateMatrixWorld(true);
     room.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
     assert.deepEqual(events.root.children.map(m=>[m.position.x,m.position.z]),SPECIALS[id].centers);
    }
    let tiled=false,painted=false;
    room.traverse(o=>{
     if(o.isInstancedMesh&&o.visible&&o.parent===room)tiled=true;
     if(o.material?.map?.isCanvasTexture)painted=true;
    });
    assert.equal(tiled,!enhanced,id);
    assert.equal(painted,enhanced,id);
    disposeSceneObject(room);
   }
  }
  assert.equal(JSON.stringify(WORLDS),layout);
 }finally{delete globalThis.document;setImproved(original);}
});
