import * as T from './three.js';
// BIM element 3153. The marked 10 m track has 30 cm margins at each end.
export function sprintLane(parent,cut,meshes){
 const canvas=document.createElement('canvas');canvas.width=2650;canvas.height=500;
 const c=canvas.getContext('2d'),pixels=c.createImageData(2650,500);
 let seed=18;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const n=(seed/4294967296-.5)*58+6*Math.sin(Math.floor(i/10600)*.5)+(Math.floor((i/4%2650-75)/250)%2?6:0);
  pixels.data[i]=21+n*.5;pixels.data[i+1]=125+n;pixels.data[i+2]=60+n*.6;pixels.data[i+3]=255
 }
 c.putImageData(pixels,0,0);
 c.fillStyle='#fafcf2';c.textAlign='center';c.textBaseline='middle';
 for(const y of [30,108,382,460])c.fillRect(72,y,2506,8);
 for(let j=0;j<=50;j++){
  const x=2575-j*50;
  if(j%5===0){
   c.fillRect(x-5,0,10,184);c.fillRect(x-5,316,10,184);
   c.save();c.translate(j?x:2527,250);c.rotate(-Math.PI/2);c.font=j?'900 84px Arial':'900 34px Arial';c.fillText(j?String(j/5):'START',0,0);c.restore()
  }else{
   c.fillRect(x-3,0,6,22);c.fillRect(x-3,478,6,22);
   if(j%5===2||j%5===3)for(const y of [38,390])c.fillRect(x-2,y,4,70)
  }
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
 const surface=new T.Mesh(new T.PlaneGeometry(10.6,2),new T.MeshStandardMaterial({map,roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,clippingPlanes:cut?[cut]:[]}));
 surface.position.set(14.064,5.446,.088);surface.userData={g:10,ends:[Infinity],turf:'Sprintrasen · 10 m Gewichtsschiebebahn · G-002'};surface.receiveShadow=true;
 parent.add(surface);meshes?.push(surface)
}
