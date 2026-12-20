// Schematische Ausstattung nach den CAD-Umrissen. Alle Abmessungen in Metern.
export function equipment(T,scene){
 const group=new T.Group(),boxes=[],pieces=new Map(),z=.078;
 const steel=0x59616b,black=0x202428,red=0xad1e26,chrome=0xb2b7b9;
 let o,yaw;
 function start(x,y,a,w,d){
  yaw=a;o=new T.Vector3(x,y,z);boxes.push({x,y,c:Math.cos(a),s:Math.sin(a),w:w/2,h:d/2})
 }
 function part(x,y,h,w,d,l,col=steel,angle=0,cyl=false,ry=0){
  const obj=new T.Object3D(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),yaw);
  obj.position.set(x,y,h).applyQuaternion(q).add(o);obj.quaternion.setFromEuler(new T.Euler(angle,ry,0)).premultiply(q);
  obj.scale.set(w,d,l);obj.updateMatrix();
  const key=col+':'+cyl;if(!pieces.has(key))pieces.set(key,{cyl,col,ms:[]});pieces.get(key).ms.push(obj.matrix)
 }
 const ring=(x,y,h,r,d,col)=>part(x,y,h,r,d,r,col,0,true,Math.PI/2);
 function treadmill(x,y,a=0){
  start(x,y,a,.91,2.13);part(0,0,.13,.91,2.13,.19);part(0,-.12,.23,.65,1.8,.025,black);part(0,.87,.27,.86,.39,.19,black);
  for(const k of [-1,1]){part(k*.4,.62,.8,.075,.105,1.15,steel,-.12);part(k*.4,.37,1.07,.085,.61,.08,black);part(k*.4,-.12,.23,.027,1.77,.02,red)}
  part(0,.62,1.25,.92,.34,.11,black);part(0,.73,1.45,.58,.08,.4,black,-.28);part(0,.685,1.46,.47,.016,.27,0x28597a,-.28);part(0,.44,1.3,.16,.04,.035,red)
 }
 function bike(x,y,a){
  start(x,y,a,.62,1.34);for(const k of [-1,1])part(0,k*.49,.045,.59,.09,.09,black);
  part(0,0,.1,.1,1.1,.09);part(0,-.19,.48,.07,.09,.81,steel,.32);part(0,.32,.62,.075,.09,1.12,steel,-.12);
  part(0,-.34,.92,.27,.32,.09,black);part(0,.31,1.15,.59,.09,.08,black);part(0,.37,1.28,.24,.1,.21,black,-.34);
  for(const k of [-1,1]){part(k*.23,.33,1.2,.06,.38,.06,black,.34);part(k*.14,k*.12,.35,.14,.12,.05,black)}
  part(0,.23,.37,.58,.16,.58,black,0,true,Math.PI/2);part(0,.23,.37,.48,.17,.48,red,0,true,Math.PI/2)
 }
 function station(x,y,a){
  start(x,y,a,1.05,1.43);for(const k of [-1,1]){part(k*.43,0,.054,.105,1.36,.11);part(k*.43,.49,1.08,.085,.12,2.12);part(k*.43,.19,1.84,.065,.74,.07,steel,.34);part(k*.43,-.16,1.67,.062,.28,.065,black)}
  part(0,.5,2.1,.94,.14,.12);part(0,.52,.94,.66,.18,1.7,black);part(0,.42,1.68,.54,.02,.08,red);
  for(let h=0;h<10;h++)part(0,.395,.22+h*.072,.43,.05,.059,steel);
  part(0,-.19,.3,.15,.22,.57);part(0,-.23,.57,.5,.5,.12,black);part(0,.11,1.02,.46,.13,.9,black,-.13);part(0,.08,1.41,.4,.14,.04,red,-.13);
  part(0,-.22,1.68,1.15,.04,.04,chrome)
 }
 const half=Math.PI/2;
 for(let j=0;j<6;j++)treadmill([6.4,6.1,5.62,5.58,4.57,4.3][j],32-j*1.7,half);
 for(let j=0;j<6;j++){bike(10.2,30.9-j*1.43,half);bike(12.2,30.9-j*1.43,half)}
 for(let j=0;j<4;j++)for(const y of [15.25,16.72,18.92,20.45])bike(2.2+j*1.92,y,half)
 for(let j=0;j<8;j++)station(47.84,42.52-j*1.5,-half)
 for(const x of [19.6,22,24.6,26.8,29,31.2])station(x,42.5,0)
 for(const [x,ys] of [[21.1,[39.8,38.4,37.1,34.9,33.3,31.75,29.8,27.4,25,22.66,20.5]],[23.9,[39.6,36.9,34.5,32,30.3,28.3,26,24.5,22.4,20.4]],[16.7,[30.74,28.5,27.2,25.7,24.1]]])for(const y of ys)station(x,y,x===21.1?-half:half)
 for(const x of [29.75,31.8,33.8,35.8,37.5,39.3,40.9,42.8,44.55])station(x,32.86,Math.PI)
 for(const x of [30.4,32.4,34.2,37.4,40.1,42,44.5])station(x,35.2,0)
 for(const x of [40.6,42.55,44.72,46.8])station(x,28.2,Math.PI)
 for(const y of [15.3,16.85])treadmill(16.75,y,half)
 start(14,5.55,0,10.4,1.12);
 for(const k of [-1,1]){
  part(0,k*.35,.65,10.2,.39,.09);for(let i=-4;i<=4;i+=2)part(i,k*.35,.32,.12,.36,.64);
  for(let i=-15;i<=15;i++){part(i*.32,k*.35,.79,.044,.38,.044,chrome);for(const s of [-1,1])part(i*.32,k*.35+s*.14,.79,.21,.115,.21,black,0,true)}
 }
 for(const {cyl,col,ms}of pieces.values()){
  const mesh=new T.InstancedMesh(cyl?new T.CylinderGeometry(.5,.5,1,20):new T.BoxGeometry(),new T.MeshStandardMaterial({color:col,metalness:col===chrome?.48:.15,roughness:.55}),ms.length);
  ms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 scene.add(group);return {group,boxes}
}
