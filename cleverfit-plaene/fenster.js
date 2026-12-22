import * as T from './three.js';
// Exterior panes from building envelope 7, excluding doors and nested sashes.
export const bays=[[9.0111, 2.6436, -0.04, 2.2968], [11.4154, 2.5819, -0.0374, 2.2867], [13.8145, 2.5213, -0.0393, 2.2868], [16.2106, 2.4645, -0.0366, 2.2916], [18.6102, 2.4046, -0.0394, 2.2918], [21.0083, 2.3457, -0.0359, 2.2866], [23.4062, 2.2886, -0.0379, 2.2917], [25.802, 2.2276, -0.0393, 2.2868], [28.1989, 2.1617, -0.0372, 2.2866], [-0.3433, 16.1304, -1.6897, 2.3015], [-0.0425, 18.5265, -1.7267, 2.3187], [0.3504, 20.925, -1.7639, 2.3358], [0.8336, 23.3211, -1.7991, 2.3528], [1.4072, 25.7179, -1.8348, 2.3747], [2.077, 28.1159, -1.8729, 2.4017], [2.8505, 30.516, -1.9121, 2.4386], [35.3967, 1.9828, -0.0371, 2.2866], [37.7949, 1.9248, -0.0382, 2.2867], [40.1927, 1.9159, 0.0309, 2.2813], [42.5937, 2.0462, 0.1033, 2.2956], [44.9876, 2.3726, 0.1913, 2.3207], [47.3871, 2.9015, 0.2662, 2.3698], [49.8147, 3.6351, 0.3434, 2.4987]];
export const bayName=i=>['Front','Seite','Lounge','Büro'][i<9?0:i<16?1:i<22?2:3]+' '+String(i+1).padStart(2,'0');
export function facade(parent,cut){
 const clip=cut?[cut]:[],unit=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0x344956,metalness:.32,roughness:.48,clippingPlanes:clip});
 const pane=new T.MeshBasicMaterial({color:0x84c5ec,transparent:true,opacity:.15,side:T.DoubleSide,depthWrite:false,clippingPlanes:clip});
 const slat=new T.MeshStandardMaterial({color:0x8095a6,roughness:.45,clippingPlanes:clip});
 const m=new T.Matrix4(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.27);
 return bays.map(([x,y,a,w],i)=>{
  const g=new T.Group();g.position.set(x,y,0);g.rotation.z=a;parent.add(g);
  function bar(x,y,z,l,d,h){
   const b=new T.Mesh(unit,metal);b.position.set(x,y,z);b.scale.set(l,d,h);g.add(b);return b
  }
  for(const s of [-1,1])bar(s*(w-.045)/2,0,1.51,.045,.116,2.89);
  for(const z of [.096,2.92])bar(0,0,z,w,.116,.052);
  const glass=new T.Mesh(new T.PlaneGeometry(w-.09,2.77),pane);glass.rotation.x=Math.PI/2;glass.position.set(0,.025,1.51);g.add(glass);
  bar(0,-.104,2.89,w-.04,.102,.132);
  const bottom=bar(0,-.104,2.7,w-.085,.055,.04);
  const slats=new T.InstancedMesh(unit,slat,36);slats.frustumCulled=false;g.add(slats);
  for(const b of [glass,bottom,slats])b.userData.bay=i;
  function place(v){
   const step=.004+.070*v;
   for(let j=0;j<36;j++)slats.setMatrixAt(j,m.compose(new T.Vector3(0,-.104,2.82-(j+.5)*step),q,new T.Vector3(w-.09,.055,.066)));
   slats.instanceMatrix.needsUpdate=true;slats.boundingSphere=null;bottom.position.z=2.79-36*step
  }
  place(0);return place
 })
}
