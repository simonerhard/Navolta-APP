// Shared bevel mesh for equipment frames and cushions.
export function RoundedBoxGeometry(T){
 const geo=new T.BoxGeometry(1,1,1,3,3,3),p=geo.attributes.position,n=geo.attributes.normal;
 for(let i=0;i<p.count;i++){
  const u=new T.Vector3().fromBufferAttribute(p,i);
  for(const k of ['x','y','z'])if(Math.abs(u[k])<.4)u[k]=Math.sign(u[k])*.437;
  const core=u.clone().clampScalar(-.435,.435),dir=u.sub(core).normalize();
  core.addScaledVector(dir,.065);p.setXYZ(i,...core);n.setXYZ(i,...dir)
 }
 return geo
}
