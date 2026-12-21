import * as T from './three.js';
// Achsen und Durchmesser aus CAD-Gruppe 3. Oberflächen und Höhen illustrativ.
const tables=[[41.251,2.981],[42.959,5.019],[44.631,3.493]];
const obstacles=[];
export function inLounge(x,y){return x>40&&x<48.3&&y<6.2&&obstacles.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+.17)}
export function furnish(parent,cut,meshes){
 const clip=cut?[cut]:[], objects=new Map(),v=(...xyz)=>new T.Vector3(...xyz);
 const mat=(color,roughness=.64,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,clippingPlanes:clip,side:T.DoubleSide});
 const iron=mat(0x272932,.39,.38),red=mat(0xb22631),grey=mat(0x465361),oak=mat(0xe0ad74,.48),edge=mat(0x966237);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff7ea';ctx.fillRect(0,0,512,512);
 for(let i=0;i<512;i++){
  ctx.strokeStyle='rgba(122,72,32,'+(.075+.07*Math.cos(i*2.8))+')';ctx.beginPath();
  for(let j=0;j<=512;j+=8)ctx.lineTo(j,i+2.3*Math.sin(i*.21+j*.03)+1.1*Math.cos(j*.056+i*.075));
  ctx.stroke()
 }
 oak.map=new T.CanvasTexture(canvas);oak.map.colorSpace=T.SRGBColorSpace;
 const cylinder=new T.CylinderGeometry(1,1,1,40),cube=new T.BoxGeometry(1,1,1),axis=v(0,1,0);
 function piece(geometry,m,center,scale,rotation,label){
  let batch=objects.get(geometry);if(!batch)objects.set(geometry,batch=new Map());
  if(!batch.has(m))batch.set(m,[]);
  batch.get(m).push([new T.Matrix4().compose(center,rotation,scale),label])
 }
 const rot=a=>new T.Quaternion().setFromAxisAngle(v(0,0,1),a);
 function rod(a,b,r,m,label){
  const d=b.clone().sub(a);piece(cylinder,m,a.clone().lerp(b,.5),v(r,d.length(),r),new T.Quaternion().setFromUnitVectors(axis,d.normalize()),label)
 }
 const arc=new T.LatheGeometry([[.225,.435],[.244,.46],[.258,.747],[.253,.775],[.239,.785],[.215,.775],[.205,.747],[.193,.46],[.225,.435]].map(p=>new T.Vector2(...p)),36,-1.47,2.94);
 arc.rotateX(Math.PI/2);arc.rotateZ(Math.PI/2);
 const cushion=new T.LatheGeometry([[0,.421],[.207,.421],[.222,.434],[.225,.461],[.211,.479],[.173,.486],[0,.49]].map(p=>new T.Vector2(...p)),40);cushion.rotateX(Math.PI/2);
 function shadow(x,y,r){
  const soft=new T.Mesh(new T.PlaneGeometry(r*2,r*2),shade);soft.position.set(x,y,.012);soft.userData.decor=true;parent.add(soft)
 }
 const c=document.createElement('canvas');c.width=c.height=96;const p=c.getContext('2d'),grad=p.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'#0008');grad.addColorStop(.55,'#0004');grad.addColorStop(1,'#0000');p.fillStyle=grad;p.fillRect(0,0,96,96);
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,clippingPlanes:clip});
 for(const [x,y] of tables){
  const label='Lounge · Tisch Ø 800 mm',disc=(a,b,r,m)=>rod(v(x,y,a),v(x,y,b),r,m,label);
  obstacles.push([x,y,.4]);shadow(x,y,.65);
  disc(.01,.035,.233,iron);disc(.032,.73,.046,iron);disc(.685,.723,.148,iron);
  disc(.719,.753,.4,edge);disc(.753,.762,.399,oak);
  for(let i=0;i<3;i++){
   const a=Math.PI+2*i*Math.PI/3,X=x+.525*Math.cos(a),Y=y+.525*Math.sin(a),q=rot(a),o=v(X,Y,.01);
   const pos=(x,y,z)=>v(x,y,z).applyQuaternion(q).add(o);
   obstacles.push([X,Y,.27]);shadow(X,Y,.405);
   for(const u of [-1,1])for(const w of [-1,1])rod(pos(.163*u,.164*w,.003),pos(.116*u,.116*w,.427),.014,iron,'Lounge · Stuhl');
   const cloth=i===0?red:grey;
   for(const g of [arc,cushion])piece(g,cloth,o,v(1,1,1),q,'Lounge · Stuhl')
  }
 }
 for(const y of [3.566,4.286,5.007]){
  const x=47.436,label='Lounge · Sitzplatz';
  obstacles.push([x,y,.325]);shadow(x,y,.5);
  const box=(a,z,w,d,h,m,r=0)=>piece(cube,m,v(x+a,y,z),v(w,d,h),new T.Quaternion().setFromAxisAngle(v(0,1,0),r),label);
  box(0,.168,.545,.54,.316,iron);box(-.035,.391,.529,.596,.143,grey);box(.226,.564,.108,.6,.55,grey,.11);
 }
 for(const [g,batches] of objects)for(const [m,transforms] of batches){
  const obj=new T.InstancedMesh(g,m,transforms.length);transforms.forEach(([matrix],i)=>obj.setMatrixAt(i,matrix));
  obj.userData={g:11,ends:[Infinity],lounge:transforms.map(t=>t[1])};obj.castShadow=obj.receiveShadow=true;parent.add(obj);meshes?.push(obj)
 }
}
