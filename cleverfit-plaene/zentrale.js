import * as T from './three.js';
export function centrale(parent,cut,meshes){
 const group=new T.Group();parent.add(group);group.position.set(54.595,15.01,1.43);group.rotation.z=Math.PI;
 const clip=cut?[cut]:[];
 function panel(w,h,x,y,z,depth,color){
  const o=new T.Mesh(new T.BoxGeometry(depth,w,h),new T.MeshStandardMaterial({color,roughness:.48,clippingPlanes:clip}));
  o.position.set(x,y,z);o.userData={bmz:true,g:8,ends:[Infinity]};group.add(o);meshes?.push(o);return o
 }
 panel(.73,.59,.065,0,0,.14,0x4a5059);panel(.72,.58,.142,0,0,.02,0xd3d9df);
 panel(.694,.545,.158,0,0,.016,0x202731);
 const canvas=document.createElement('canvas');canvas.width=1050;canvas.height=810;
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const face=new T.Mesh(new T.PlaneGeometry(.68,.525),new T.MeshBasicMaterial({map,toneMapped:false,clippingPlanes:clip}));
 face.rotation.set(Math.PI/2,0,Math.PI/2,'ZXY');face.position.x=.168;face.userData={bmz:true,g:8,ends:[Infinity]};group.add(face);meshes?.push(face);
 function update(title='Bereit',room='Keine Meldungen',time='',level=0,disabled=0){
  const accent=['#58e3ab','#ffd05c','#ff514b'][level];
  const text=(value,x,y,size,color='#fff',w=940)=>{c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(value,x,y,w)};
  c.fillStyle='#202832';c.fillRect(0,0,1050,810);
  c.fillStyle='#e3e8e9';c.fillRect(0,0,1050,110);text('SIEMENS',40,77,62,'#007e82');
  text('Cerberus · BMZ',400,70,43,'#293b45');
  text('SIMULATION',800,68,32,'#344655');
  c.fillStyle='#061a24';c.fillRect(35,148,735,385);
  text('CLEVER FIT   /   BASEL',68,210,32,'#91c2d4');
  text(title,67,305,67,accent,665);text(room,68,386,41,'white',662);
  text(time||'010095 · Lift A3',68,478,46,accent,655);
  for(const [i,n] of ['Betrieb','Erkundung','Testalarm'].entries()){
   c.beginPath();c.arc(832,207+i*119,16,0,Math.PI*2);c.fillStyle=i===level?accent:'#495460';c.fill();text(n,866,217+i*119,30)
  }
  for(const [i,n] of ['Quittieren','Ton','Rückstellen'].entries()){
   c.fillStyle='#475867';c.fillRect(36+i*334,577,308,108);text(n,71+i*334,645,38)
  }
  text(disabled?'●  Abschaltungen · '+disabled:'Gruppen und Linien   ›',40,761,34,disabled?'#ffcf42':'#b7cfdb');map.needsUpdate=true
 }
 update();return update
}

export function manualPoint(scene,d,cut,meshes){
 const [,y,z]=d.xyz;
   const group=new T.Group();group.position.set(27.237,y,z);group.rotation.z=-Math.PI/2;scene.add(group);
   const part=(w,h,depth,dy,dz,color)=>{
    const o=new T.Mesh(new T.BoxGeometry(w,depth,h),new T.MeshBasicMaterial({color,toneMapped:false,clippingPlanes:cut?[cut]:[]}));o.position.set(0,dy,dz);o.userData={alarm:d,g:8,ends:[Infinity]};group.add(o);meshes?.push(o)
   };
   part(.143,.153,.052,0,0,0xc50919);
   for(const s of [-1,1]){
    part(.107,.082,.004,s*.027,-.009,0x4b1214);part(.096,.071,.004,s*.03,-.009,0xfffbf4);
    part(.036,.028,.01,s*.036,-.01,0xed1623);part(.068,.006,.004,s*.028,.052,0xffffff)
   }
}
