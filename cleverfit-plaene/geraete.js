import {items} from './elektropunkte.js';
// Schematische Ausstattung nach den CAD-Umrissen. Alle Abmessungen in Metern.
export function equipment(T,scene,clip=null){
 const group=new T.Group(),boxes=[],pieces=new Map(),z=.078;
 const steel=0x282632,black=0x17151d,red=0xd7182c,chrome=0xbcc0ce;
 let o,yaw;
 function start(x,y,a,w,d,name="Kraftstation"){
  yaw=a;o=new T.Vector3(x,y,z);boxes.push({name,x,y,c:Math.cos(a),s:Math.sin(a),w:w/2,h:d/2})
 }
 function part(x,y,h,w,d,l,col=steel,angle=0,cyl=false,ry=0){
  const obj=new T.Object3D(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),yaw);
  obj.position.set(x,y,h).applyQuaternion(q).add(o);obj.quaternion.setFromEuler(new T.Euler(angle,ry,0)).premultiply(q);
  obj.scale.set(w,d,l);obj.updateMatrix();
  const key=col+':'+cyl;if(!pieces.has(key))pieces.set(key,{cyl,col,ms:[]});pieces.get(key).ms.push([obj.matrix,boxes.at(-1)])
 }
 const ring=(x,y,h,r,d,col)=>part(x,y,h,r,d,r,col,0,true,Math.PI/2);
 function treadmill(x,y,a=0){
  start(x,y,a,.91,2.13,"Laufband");part(0,0,.13,.91,2.13,.19);part(0,-.12,.23,.65,1.8,.025,black);part(0,.87,.27,.86,.39,.19,black);
  for(const k of [-1,1]){part(k*.4,.62,.8,.075,.105,1.15,steel,-.12);part(k*.4,.37,1.07,.085,.61,.08,black);part(k*.4,-.12,.23,.027,1.77,.02,red)}
  part(0,.62,1.25,.92,.34,.11,black);part(0,.73,1.45,.58,.08,.4,black,-.28);part(0,.685,1.46,.47,.016,.27,0x28597a,-.28);part(0,.44,1.3,.16,.04,.035,red)
 }
 function bike(x,y,a){
  start(x,y,a,.62,1.34,"Velo");for(const k of [-1,1])part(0,k*.49,.045,.59,.09,.09,black);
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
  part(0,-.22,1.68,1.15,.04,.04,chrome);
  const variant=Math.round(x*3+y*5)%3;
  for(const k of [-1,1]){
   part(k*.305,.51,1.1,.14,.23,1.88,chrome);
   part(k*.253,.375,1.16,.023,.023,1.73,chrome,Math.PI/2,true);
   part(k*.305,.389,1.98,.105,.016,.038,red);
   part(k*.30,.36,1.97,.146,.055,.146,black,0,true);
   part(k*.30,.324,1.97,.057,.018,.057,chrome,0,true);
   part(k*.43,.49,.085,.145,.18,.14,black);
   if(variant===0){
    part(k*.46,.015,1.4,.055,.072,.77,steel,-.43);
    part(k*.46,-.21,1.12,.092,.11,.32,black);
   }else if(variant===1){
    part(k*.31,-.015,1.29,.058,.83,.064,steel,.13);
    part(k*.31,-.397,1.25,.04,.043,.305,black);
   }else{
    part(k*.156,-.55,.34,.235,.151,.151,black,0,true,Math.PI/2);
    part(k*.29,-.55,.34,.035,.094,.094,red,0,true,Math.PI/2)
   }
  }
  part(0,.635,1.13,.58,.035,1.79,chrome);
  part(0,.657,1.77,.46,.02,.085,black);
  part(0,.669,1.77,.23,.014,.025,red)
 }
 const half=Math.PI/2;
 for(const device of items.filter(d=>d.k==='DEV')){
  const [x,y]=device.xyz;
  if(device.title==='Laufband')treadmill(x,y,half);
  else if(device.title==='Velo')bike(x,y,half);
  else if(device.title==='Crosstrainer'){
   start(x,y,-half,.76,1.78,'Crosstrainer');
   part(0,0,.11,.68,1.72,.11,black);part(0,.52,.88,.10,.12,1.51,steel,-.15);
   part(0,.56,1.6,.41,.075,.28,black,-.3);part(0,.514,1.6,.31,.01,.17,0x2c6178,-.3);
   for(const k of [-1,1]){
    part(k*.25,.29,.94,.048,.06,1.45,chrome,.19*k);part(k*.25,.19*k+.29,1.49,.07,.09,.37,black,.19*k);
    part(k*.16,-.2+k*.13,.28,.16,.59,.08,black);
    part(k*.16,-.09+k*.13,.20,.055,1.15,.055,steel);
   }
  }else{
   start(x,y,0,.92,1.59,'Stairmaster');
   for(let j=0;j<6;j++){part(0,.56-.21*j,.11+j*.155,.74,.23,.18,black);part(0,.665-.21*j,.195+j*.155,.72,.031,.02,chrome)}
   for(const k of [-1,1]){part(k*.415,-.46,.9,.062,.062,1.75,steel);part(k*.415,.01,1.39,.07,1.32,.062,black,-.39)}
   part(0,-.56,1.76,.48,.095,.28,black);part(0,-.5,1.76,.38,.034,.18,0x315b7e)
  }
  boxes.at(-1).device=device;
 }
 const cad={"bikes": [[2.15, 20.42], [4.07, 20.42], [6.0, 20.42], [7.93, 20.42], [2.15, 18.98], [4.07, 18.98], [6.0, 18.98], [7.93, 18.98], [10.3, 17.87], [2.15, 16.72], [4.07, 16.72], [6.0, 16.72], [7.93, 16.72], [2.15, 15.28], [4.07, 15.28], [6.0, 15.28], [7.93, 15.28]], "benches": [[47.83, 42.55], [47.83, 41.05], [47.83, 39.55], [47.83, 38.05], [47.83, 36.55], [47.83, 35.05], [47.83, 33.55], [47.83, 32.05]], "rowers": [[15.88, 19.12], [15.88, 18.0]], "stations": [[21.33, 39.77], [21.18, 38.55], [20.95, 37.25], [16.68, 35.68], [21.13, 34.98], [16.35, 33.87], [21.33, 33.33], [24.47, 32.07], [21.05, 31.5], [24.0, 30.37], [16.7, 30.03], [20.82, 29.63], [16.55, 28.42], [20.98, 27.47], [16.65, 27.12], [23.88, 27.07], [29.67, 26.77], [23.55, 25.33], [16.58, 25.52], [32.82, 25.15], [29.6, 25.12], [21.07, 24.67], [16.6, 23.93], [32.73, 23.48], [24.08, 23.22], [21.05, 22.83], [23.85, 21.48], [21.03, 20.43], [23.93, 20.1], [18.62, 13.3], [18.62, 11.73], [18.53, 10.0], [18.77, 7.57], [28.12, 35.82], [30.42, 35.53], [32.4, 35.17], [34.33, 35.17], [44.82, 35.1], [41.2, 35.07], [38.87, 32.93], [29.68, 32.8], [35.83, 32.83], [40.75, 32.83], [42.88, 32.73], [44.48, 32.67], [37.53, 32.58], [42.6, 28.35], [44.8, 28.27], [33.05, 27.68], [40.5, 28.12], [47.02, 28.0], [36.2, 27.93], [31.78, 32.82], [33.72, 32.83], [40.04, 35.32], [37.62, 35.7], [43.55, 35.48], [29.45, 28.45]], "circle": [[25.53, 17.85], [27.07, 17.23], [23.15, 17.23], [27.87, 15.87], [22.05, 15.73], [27.82, 13.07], [21.65, 13.13], [23.03, 11.78], [26.3, 11.55], [24.72, 11.17]], "pivots": [[24.58, 42.45], [26.78, 42.45], [28.98, 42.45], [31.18, 42.45]], "smith": [[22.15, 42.52], [19.45, 42.57]], "olympic": [[23.77, 39.55], [23.73, 36.88], [24.0, 34.22]], "ski": [[24.62, 7.55], [25.72, 7.55]], "compact": [[49.63, 29.93], [49.55, 28.22], [33.03, 18.45], [33.03, 17.25], [33.03, 16.05], [33.03, 14.85]]};
 function bench(x,y,a,label='Verstellbare Hantelbank'){
  start(x,y,a,.66,1.43,label);
  for(const k of [-1,1]){part(0,k*.52,.06,.59,.082,.09);part(0,k*.36,.21,.095,.088,.34,steel,-k*.42)}
  part(0,0,.32,.105,1.18,.11);part(0,.29,.61,.38,.86,.11,black,.44);
  part(0,-.4,.41,.42,.44,.11,black,-.1);part(0,.29,.52,.14,.79,.09,chrome,.44);
  part(0,-.08,.38,.43,.07,.074,red,0,true,Math.PI/2)
 }
 function rack(x,y,a,l){
  start(x,y,a,l,.7,'Hantelablage');
  for(const h of [.47,.87]){
   part(0,0,h,l,.49,.07);
   for(let i=-l/2+.18;i<l/2;i+=.32){part(i,0,h+.13,.043,.36,.043,chrome);for(const k of [-1,1])part(i,k*.14,h+.13,.216,.105,.216,black,0,true)}
  }
  for(let i=-l/2+.15;i<=l/2;i+=1.1)part(i,0,.43,.08,.36,.86)
 }
 function rower(x,y){
  start(x,y,half,.6,2.38,'Ruderergometer');
  part(0,0,.32,.09,2.32,.08,chrome);part(0,-.33,.42,.32,.25,.08,black);
  for(const k of [-1,1]){part(0,k*.92,.16,.12,.1,.32);part(0,k*.92,.05,.57,.09,.08);part(k*.14,.32,.36,.12,.33,.09,black,.55)}
  ring(0,.87,.58,.53,.18,steel);ring(0,.87,.58,.42,.2,black);part(0,.75,.94,.05,.05,.47,steel,.2);part(0,.69,1.16,.21,.04,.14,black,-.3)
 }
 function rig(x,y,a,l,label){
  start(x,y,a,l,1.42,label);
  for(const k of [-1,1]){
   part(k*(l/2-.13),0,.08,.14,1.41,.13);
   part(k*(l/2-.13),0,1.13,.105,.11,2.2);
   for(let j=0;j<8;j++)part(k*(l/2-.13),-.07,.65+.16*j,.064,.04,.03,chrome);
   part(k*(l/2-.18),.22,.84,.24,.35,1.57,black)
  }
  part(0,0,2.2,l,.14,.12);part(0,-.14,1.4,l+.2,.04,.04,chrome);
  for(const k of [-1,1])ring(k*(l/2-.06),-.14,1.4,.37,.09,red)
 }
 // Mittelpunkte der Geräteumrisse aus der CAD-Ebene des Gesamtmodells.
 for(const [x,y] of cad.bikes)bike(x,y,half);
 for(const [x,y] of cad.benches)bench(x,y,-half);
 for(const [x,y] of cad.rowers)rower(x,y);
 for(const [x,y] of cad.stations){
  const angle=x<18?half:x<22?-half:x<26?half:y>34?0:y>31?Math.PI:y>26?0:-half;
  station(x,y,angle)
 }
 for(const [x,y] of cad.circle)station(x,y,Math.atan2(x-24.8,14.5-y))
 for(const [x,y] of cad.pivots)rig(x,y,0,1.45,'Power Pivot')
 for(const [x,y] of cad.smith)rig(x,y,0,2.1,'Smith Machine')
 for(const [x,y] of cad.olympic){bench(x,y,-half,'Olympic Bank');for(const k of [-1,1]){part(k*.55,.41,.66,.08,.08,1.32);ring(k*.77,.41,1.28,.42,.083,black)}part(0,.41,1.28,1.83,.046,.046,chrome)}
 for(let j=0;j<4;j++)rig(32.92+3.74*j,39.77,0,3.7,'Kabelzugstation')
 for(const [x,y] of cad.ski){
  start(x,y,0,.76,1.19,'Ski-Ergometer');part(0,0,.06,.73,1.18,.11);part(0,.39,1.14,.13,.1,2.14);
  for(const k of [-1,1]){part(k*.155,.39,2.06,.37,.09,.08);part(k*.286,.36,1.67,.013,.013,.79,chrome);part(k*.286,.36,1.28,.155,.05,.05,red)}
 }
 for(const [x,y] of cad.compact){
  start(x,y,-half,.88,1.26,'Trainingsstation');part(0,0,.12,.82,1.21,.17);part(0,.39,.71,.74,.24,1.29,black);part(0,-.19,.45,.39,.4,.64);part(0,-.19,.79,.47,.4,.1,red);part(0,.21,1.18,.68,.07,.074,chrome)
 }
 start(33.23,12.3,0,.85,1,'Power Plate');part(0,0,.13,.85,.96,.2,black);part(0,.4,.75,.16,.12,1.4);part(0,.34,1.38,.69,.19,.11,red)
 rig(13.8,9.75,0,3.28,'Kraftturm');rig(13.8,9.75,half,3.25,'Kraftturm');
 rack(14,5.55,0,10.4);rack(49.97,37.83,half,10.65);
 for(const {cyl,col,ms}of pieces.values()){
  const mesh=new T.InstancedMesh(cyl?new T.CylinderGeometry(.5,.5,1,20):new T.BoxGeometry(),new T.MeshStandardMaterial({color:col,metalness:col===chrome?.48:.15,roughness:.55,clippingPlanes:clip?[clip]:[]}),ms.length);
  mesh.userData.devices=ms.map(v=>v[1]);ms.forEach(([m],i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 scene.add(group);return {group,boxes}
}
