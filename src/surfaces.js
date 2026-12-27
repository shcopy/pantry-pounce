import * as T from 'three';
// Small, original procedural textures. Neutral color maps tint through the material,
// keeping the palette cohesive and adding no network assets.
export function makeSurface(kind,size=128){
 const data=new Uint8Array(size*size*4);
 let seed=8921;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=random()-.5;let lum=246;
  if(kind==='wood'||kind==='planks'){
   const grain=Math.sin((u*21+.28*Math.sin(v*8)+.19*Math.sin(v*19+u*4))*Math.PI*2);
   const fine=Math.sin((u*53+.45*Math.sin(v*12))*Math.PI*2);
   const knots=Math.exp(-Math.pow((u-.66)*5,2)-Math.pow((v-.48)*14,2));
   lum=240+grain*7+fine*3-knots*12+n*9;
   if(kind==='planks'){const row=Math.floor(u*3),seam=(u*3)%1;lum-=seam<.025?27:row%2?5:0;}
  }else if(kind==='stone'||kind==='paving'){
   const fleck=Math.sin(u*34+Math.sin(v*27))*Math.sin(v*39+Math.sin(u*27));
   lum=241+fleck*5+n*13;
   if(kind==='paving'){const row=Math.floor(v*3),a=(u*2+(row%2)*.5)%1,b=(v*3)%1;lum-=a<.035||b<.045?28:row%2?3:0;}
  }else if(kind==='grass'){
   const patch=Math.sin(u*25+v*8)*Math.cos(v*29-u*9);
   lum=241+patch*6+n*17;
  }else if(kind==='metal'){
   lum=247+Math.sin(v*150)*3+n*5;
  }else if(kind==='ceramic'){
   lum=249+Math.sin(u*13+v*11)*1.6+n*4;
  }else lum=245+n*8;
  const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,Math.round(lum)));data[i+3]=255;
 }
 const map=new T.DataTexture(data,size,size,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;return map;
}
export const SURFACES=Object.fromEntries(['wood','planks','stone','paving','grass','metal','ceramic','paint'].map(kind=>[kind,makeSurface(kind)]));
