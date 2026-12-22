import * as T from './three.js';
const cx=32.535,cy=6.178,travel=.49,step=2*Math.PI/3;
const lane=(x,y)=>Math.abs(y-cy)<.385&&Math.abs(x-cx)<.76;
export function turnstile(parent,notify){
 const steel=new T.MeshStandardMaterial({color:0xaebcc8,roughness:.27,metalness:.68});
 const hubMat=new T.MeshStandardMaterial({color:0x334458,metalness:.45});
 const led=new T.MeshBasicMaterial({color:0xec3447,toneMapped:false});
 const wheels=[];
 function part(root,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m
 }
 for(const side of [1,-1]){
  const base=new T.Group();
  base.position.set(cx,cy-side*.585,.885);parent.add(base);
  const axis=new T.Vector3(0,-side,1).normalize();
  const hub=part(base,new T.CylinderGeometry(.085,.09,.102,32),hubMat);
  hub.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
  part(base,new T.BoxGeometry(.17,.045,.014),led,0,-side*.145,.16);
  part(base,new T.BoxGeometry(.12,.014,.028),led,0,-side*.014,.1);
  const rotor=new T.Group();base.add(rotor);
  for(let i=0;i<3;i++){
   const stem=new T.Group();stem.quaternion.setFromAxisAngle(axis,i*step);rotor.add(stem);
   part(stem,new T.CylinderGeometry(.022,.022,.47,20),steel,0,side*.25,0);
   part(stem,new T.CylinderGeometry(.024,.024,.046,20),hubMat,0,side*.466,0);
   part(stem,new T.CylinderGeometry(.024,.024,.015,20),led,0,side*.434,0)
  }
  wheels.push({rotor,axis,side})
 }
 let enabled=false,dir=0,progress=0,lastX,lastY;
 function rotate(f){
  progress=f;
  for(const {rotor,axis,side} of wheels)rotor.quaternion.setFromAxisAngle(axis,-side*dir*step*f)
 }
 function set(value){
  if(dir&&progress>0&&progress<1)return false;
  enabled=!!value;led.color.setHex(enabled?0x00d892:0xec3447);return true
 }
 function update(x,y,visible){
  const dx=x-lastX,dy=y-lastY,old=lastX;lastX=x;lastY=y;
  if(!enabled)return;
  if(!visible||!lane(x,y)||Math.hypot(dx,dy)>.65||!Number.isFinite(dx)){
   if(dir){rotate(0);dir=0;notify(false)}
   return
  }
  if(!dir&&Math.abs(x-cx)<travel&&(old-cx)*dx<0)dir=Math.sign(dx);
  if(!dir)return;
  const t=T.MathUtils.clamp((dir*(x-cx)+travel)/(2*travel),0,1);
  if(t===progress)return;
  rotate(t*t*(3-2*t));
  if(t===1){set(false);dir=0;progress=0;notify(true)}
  else{if(t===0)dir=0;notify(false)}
 }
 return {set,update,passage:(x,y)=>enabled&&lane(x,y),
  blocked:(x,y)=>!enabled&&Math.abs(x-cx)<.325&&Math.abs(y-cy)<.61,
  get enabled(){return enabled},get moving(){return !!dir}}
}
