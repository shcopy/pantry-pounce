import * as T from 'three';
import {part,bake,PI} from './illustration.js';

// Local presentation preference only. No change to the authoritative map or event clock.
export let improved=true;
export function setImproved(value){improved=Boolean(value);}
export const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export function finish(g,metalness=0,roughness=.65){
 bake(g);
 const mesh=g.children[0];Object.assign(mesh.material,{metalness,roughness});
 return mesh;
}
export function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return t;
}
export function ground(p,w,t,period,roughness,relief=0){
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w.halfX*2/period,w.halfZ*2/period);
 const m=new T.MeshStandardMaterial({map:t,roughness});
 if(relief){m.bumpMap=t;m.bumpScale=relief;}
 const surface=part(p,new T.PlaneGeometry(w.halfX*2,w.halfZ*2),m,0,.002,0);
 surface.rotation.x=-PI/2;surface.receiveShadow=true;
 return surface;
}
