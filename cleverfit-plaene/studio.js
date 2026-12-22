import * as T from './three.js';
const plants=[[28.96,10.7,1.51],[31.99,10.58,1.35],[28.03,21.59,1.45],[17.26,37.04,1.62],[5.83,31.64,1.45],[14.04,24.03,1.65]];
export function planter(x,y){return plants.some(([a,b])=>(x-a)**2+(y-b)**2<.43**2)}
export function studio(parent,wall,cut,refresh){
 const clip=cut?[cut]:[],pi=Math.PI;
 function mat(color,metalness=.08){return new T.MeshStandardMaterial({color,metalness,roughness:.42,clippingPlanes:clip})}
 function add(root,geo,m,x,y,z){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.userData.decor=true;root.add(o);return o
 }
 const cylinder=(x,y,z,r,b,h,m)=>{const o=add(parent,new T.CylinderGeometry(r,b,h,28),m,x,y,z);o.rotation.x=pi/2;return o};
 const graphite=mat(0x192a33,.32),silver=mat(0x96afbe,.46),soil=mat(0x302019);
 // Framed original wordmark, mounted on the red partition at the circuit.
 const frame=add(wall,new T.BoxGeometry(2.08,.061,.76),graphite,32.85,10.164,1.94);
 const map=new T.TextureLoader().load('logo.png',()=>refresh());map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const backing=add(wall,new T.BoxGeometry(2.04,.016,.72),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,clippingPlanes:clip}),32.85,10.201,1.94);
 const logo=add(wall,new T.PlaneGeometry(1.82,1.82*473/2048),new T.MeshBasicMaterial({map,transparent:true,clippingPlanes:clip,toneMapped:false}),32.85,10.215,1.94);
 logo.rotation.set(pi/2,0,pi,'ZXY');
 let seed=52;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pos=[],colors=[],index=[];
 // Folded leaves and central veins in a shared mesh.
 for(const [x,y,h] of plants){
  cylinder(x,y,.327,.224,.165,.51,graphite);cylinder(x,y,.568,.225,.224,.012,silver);cylinder(x,y,.582,.212,.212,.011,soil);
  for(let i=0;i<34;i++){
   const angle=i*2.39996+rnd()*.34,dx=Math.cos(angle),dy=Math.sin(angle),u=i/34;
   const reach=.13+u*.42+rnd()*.1,H=(h-.49)*(1-u*.58)*(.84+.24*rnd()),w=.04+.052*rnd();
   const base=pos.length/3,green=new T.Color([0x226d46,0x5f9140,0x347544,0x174b35,0x76a64b][i%5]);
   for(let k=0;k<=13;k++){
    const t=k/13,d=.065+reach*t**1.38,z=.58+H*(t*1.43-.43*t*t)-u*.37*t**5;
    const width=w*(.024+Math.sin(pi*t)**.82);
    for(const f of [-1,-.034,.034,1]){
     const a=f*width,b=.035*Math.abs(f)*Math.sin(pi*t);
     pos.push(x+dx*d-dy*a,y+dy*d+dx*a,z-b+a*Math.sin(3*t+i)*.59);
     const c=green.clone().multiplyScalar((Math.abs(f)<.1?1.45:.78)*(.47+t*.76));colors.push(c.r,c.g,c.b)
    }
    if(k)for(let j=0;j<3;j++){let a=base+(k-1)*4+j;index.push(a,a+4,a+1,a+1,a+4,a+5)}
   }
  }
 }
 const foliage=new T.BufferGeometry();foliage.setAttribute('position',new T.Float32BufferAttribute(pos,3));foliage.setAttribute('color',new T.Float32BufferAttribute(colors,3));foliage.setIndex(index);foliage.computeVertexNormals();
 add(parent,foliage,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,clippingPlanes:clip}),0,0,0);
 // Bottles on existing 700 mm shelf at the circuit timer.
 for(const [i,a] of [.35,1.73,3.22,4.36,5.42].entries()){
  const x=25.20+.247*Math.cos(a),y=14.40+.247*Math.sin(a),scale=[1.06,.89,1,.9,1.09][i],z=.711;
  const bottle=mat([0x067d90,0xf4eae0,0x243447,0xe32636,0x378ee2][i],.24);
  const shape=[[0,0],[.033,0],[.039,.008],[.039,.065],[.036,.082],[.039,.102],[.039,.177],[.036,.19],[.025,.208],[.024,.219],[0,.219]].map(([r,h])=>new T.Vector2(r,h*scale));
  add(parent,new T.LatheGeometry(shape,28),bottle,x,y,z).rotation.x=pi/2;
  cylinder(x,y,z+.229*scale,.028,.028,.027*scale,graphite);cylinder(x,y,z+.249*scale,.012,.012,.017*scale,silver);
  cylinder(x,y,z+.069*scale,.0395,.0395,.009,silver);
  add(parent,new T.TorusGeometry(.018,.004,6,22),graphite,x+.029,y,z+.236*scale).rotation.x=pi/2
 }
}
