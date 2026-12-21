import * as T from './three.js';
import {items} from './elektropunkte.js';
export const shifts=new Map();
for(const d of items)if(d.move)for(const i of d.mesh)shifts.set(i,d.move);

export function install(scene,groups,meshes,cut){
 const panels=[],clip=cut?[cut]:[],V=T.Vector3;
 function add(g,o,index){
  o.userData={g,ends:[Infinity],appliance:index};
  (groups?groups[g]:scene).add(o);meshes?.push(o);return o
 }
 function face(o,x,y,z,angle){
  o.position.set(x,y,z);o.rotation.set(Math.PI/2,0,angle,'ZXY');return o
 }
 const silver=new T.MeshBasicMaterial({color:0xc3d5dc,clippingPlanes:clip});
 function mirror(g,x,y,z,w,h,a){
  const o=face(add(g,new T.Mesh(new T.PlaneGeometry(w,h),silver)),x,y,z,a);
  o.userData.mirror=true;
  panels.push({o,n:new V(Math.sin(a),-Math.cos(a),0),r:Math.hypot(w,h)/2});
 }
 for(const [g,x,y,z,w,h,a] of [[9,8.368,21.478,1.117,1.5,2,0],[9,12.921,12.858,1.54,1.5,2,0],[9,38.886,43.278,1.54,1.5,2,0],[9,31.386,43.278,1.54,1.5,2,0],[9,28.386,43.278,1.54,1.5,2,0],[9,46.335,43.278,1.54,1.5,2,0],[9,43.335,43.278,1.54,1.5,2,0],[9,49.335,43.278,1.54,1.5,2,0],[9,44.835,43.278,1.54,1.5,2,0],[9,47.835,43.278,1.54,1.5,2,0],[9,40.386,43.278,1.54,1.5,2,0],[9,32.886,43.278,1.54,1.5,2,0],[9,29.886,43.278,1.54,1.5,2,0],[9,35.886,43.278,1.54,1.5,2,0],[9,29.915,22.06,1.54,1.5,2,2],[9,49.092,26.769,1.54,1.5,2,2],[9,44.592,26.769,1.54,1.5,2,2],[9,46.092,26.769,1.54,1.5,2,2],[9,47.592,26.769,1.54,1.5,2,2],[9,43.092,26.769,1.54,1.5,2,2],[9,41.592,26.769,1.54,1.5,2,2],[9,11.421,12.858,1.54,1.5,2,0],[9,32.915,22.06,1.54,1.5,2,2],[9,23.886,43.278,1.54,1.5,2,0],[9,7.826,5.446,1.54,2,2,1],[9,31.415,22.06,1.54,1.5,2,2],[9,37.386,43.278,1.54,1.5,2,0],[9,4.533,21.478,1.117,1.5,2,0],[9,3.033,21.478,1.117,1.5,2,0],[9,1.533,21.478,1.117,1.5,2,0],[9,25.386,43.278,1.54,1.5,2,0],[9,17.886,43.278,1.54,1.5,2,0],[9,19.386,43.278,1.54,1.5,2,0],[9,20.886,43.278,1.54,1.5,2,0],[9,22.386,43.278,1.54,1.5,2,0],[9,26.886,43.278,1.54,1.5,2,0],[9,34.386,43.278,1.54,1.5,2,0],[9,6.033,21.478,1.117,1.5,2,0],[11,42.918,12.738,1.627,1.8,1.11,0],[11,42.918,21.891,1.627,1.8,1.11,2],[13,41.502,15.745,1.472,0.65,0.8,-1],[13,45.541,12.773,1.572,0.6,0.9,2],[13,45.541,21.856,1.572,0.6,0.9,0],[13,44.541,21.631,1.572,0.6,0.9,0],[13,44.541,12.998,1.572,0.6,0.9,2]])mirror(g,x,y,z,w,h,a*Math.PI/2);
 const skins=new Map();
 function skin(type){
  if(skins.has(type))return skins.get(type);
  const cv=document.createElement('canvas');cv.width=type==='pair'?320:128;cv.height=128;
  const ctx=cv.getContext('2d');
  function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  const width=cv.width;
  rect(0,0,width,128,0,'#252b30');rect(3,3,width-6,122,7,'#b8bfc3');
  rect(5,5,width-10,117,6,'#eef2f3');
  if(type==='pair'){
   rect(0,0,320,128,0,'#101319');rect(4,4,312,120,5,'#292d32');
   rect(31,6,124,116,7,'#41444a');rect(164,6,124,116,7,'#393d42');
   for(const y of [37,91]){
    rect(47,y-24,91,48,21,'#20242b');
    for(const [dx,dy] of [[-21,-6],[21,-6],[0,7]])rect(87+dx,y+dy-6,12,12,6,'#030508')
   }
   rect(206,44,40,40,20,'#61666b');rect(211,49,30,30,15,'#101318')
  }else if(type==='switch'){rect(12,11,104,106,4,'#798086');rect(14,13,100,97,4,'white');rect(52,25,24,5,1,'#5e878d')}
  else if(type.startsWith('RJ')){
   for(const x of type==='RJ2'?[35,93]:[64]){
    rect(x-26,40,52,43,2,'#171b22');rect(x-10,81,20,7,1,'#171b22');
    for(let j=-18;j<=18;j+=5)rect(x+j,43,2,11,1,'#d3aa5d')
   }
  }else{
   for(const x of type==='pair'?[96,224]:[64]){
    rect(x-56,9,112,110,7,'#87919a');rect(x-54,11,108,106,6,'#fafafa');
    rect(x-46,35,92,59,18,'#c9cfd4');
    for(const [dx,dy] of [[-21,-5],[21,-5],[0,8]])rect(x+dx-5,59+dy,10,11,type==='T23'?1:5,'#161a20')
   }
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map,clippingPlanes:clip});skins.set(type,m);return m
 }
 const edge=new T.MeshBasicMaterial({color:0x55616b,clippingPlanes:clip});
 for(const d of items){
  if(!d.face)continue;
  const [x,y,z,a]=d.face;
  const type=d.h===900?'pair':d.k==='RJ'?(/2x/.test(d.title)?'RJ2':'RJ'):d.k==='S'?'switch':/T23/.test(d.title)?'T23':'SD';
  const w=type==='pair'?.149:a===4?.084:.059;
  const plate=add(8,new T.Mesh(new T.BoxGeometry(w,a===4?.084:.059,.008),[edge,edge,edge,edge,skin(type),edge]),d.mesh[0]);
  if(a===4)plate.position.set(x,y,z);
  else face(plate,x,y,z,a*Math.PI/2).translateZ(.005)
 }
 const rt=new T.WebGLRenderTarget(768,768),eye=new T.PerspectiveCamera(),matrix=new T.Matrix4();
 const live=new T.MeshBasicMaterial({map:rt.texture,color:0xe4eff4,clippingPlanes:clip});
 live.onBeforeCompile=s=>{
  s.uniforms.reflection={value:matrix};
  s.vertexShader='uniform mat4 reflection; varying vec4 projected;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n projected=reflection*modelMatrix*vec4(position,1.);');
  s.fragmentShader='varying vec4 projected;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=texture2D(map,projected.xy/projected.w*.5+.5).rgb; diffuseColor.rgb+=vec3(.03,.04,.05);');
 };
 return (gl,c)=>{
  let best,score=Infinity;
  const dir=c.getWorldDirection(new V());
  for(const p of panels){
   const {o,n,r}=p;o.material=silver;
   if(!o.parent.visible||cut&&o.position.z-r>cut.constant)continue;
   const delta=o.position.clone().sub(c.position),d=delta.length();
   if(d>8+r||delta.dot(n)>-.04||delta.dot(dir)<0)continue;
   const rank=d+5*(1-dir.dot(delta.normalize()));
   if(rank<score){score=rank;best=p}
  }
  if(!best)return;
  const {o,n}=best;
  eye.copy(c,false);
  eye.position.addScaledVector(n,2*n.dot(o.position.clone().sub(c.position)));
  eye.up.set(0,1,0).applyQuaternion(c.quaternion).reflect(n);
  eye.lookAt(eye.position.clone().add(dir.reflect(n)));eye.updateMatrixWorld();
  const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,o.position).applyMatrix4(eye.matrixWorldInverse);
  const v=new T.Vector4(...plane.normal.toArray(),plane.constant),p=eye.projectionMatrix.elements;
  const q=new T.Vector4((Math.sign(v.x)+p[8])/p[0],(Math.sign(v.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
  v.multiplyScalar(2/v.dot(q));p[2]=v.x;p[6]=v.y;p[10]=v.z+1;p[14]=v.w;
  matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  const old=gl.getRenderTarget();o.visible=false;
  try{gl.setRenderTarget(rt);gl.render(scene,eye)}finally{gl.setRenderTarget(old);o.visible=true}
  o.material=live
 }
}
