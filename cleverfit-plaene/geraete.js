import {RoundedBoxGeometry} from './polster.js';
import {items} from './elektropunkte.js';
// Gerätetypen nach G-002, auf das Basler BIM-Stützenraster bezogen. Alle Abmessungen in Metern.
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
 const half=Math.PI/2,leather=0x353842,rubber=0x101319,frame=0x454b54;
 // Local Y points forwards, Z up. Rods are instanced along their two end points.
 function rod(a,b,r,col=chrome){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),u=q.clone().sub(p);
  const m=p.lerp(q,.5);part(m.x,m.y,m.z,r,u.length(),r,col,0,true);
  const last=pieces.get(col+':true').ms.at(-1)[0],rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize());
  last.compose(new T.Vector3().setFromMatrixPosition(last),rot.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),yaw)),new T.Vector3(r,q.distanceTo(new T.Vector3(...a)),r))
 }
 function pad(y,h,w,d,t,angle=0){
  part(0,y,h,w,d,t,leather,angle);
  for(const k of [-1,1])part(k*(w/2-.017),y,h,.023,d+.003,t+.004,red,angle)
 }
 function wheel(x,y,h,r){
  ring(x,y,h,r,.074,rubber);ring(x,y,h,r*.73,.085,frame);ring(x,y,h,r*.48,.094,rubber);ring(x,y,h,.072,.13,chrome)
 }
 function base(len=1.3,width=.86){
  for(const k of [-1,1]){
   part(k*width*.42,0,.09,.075,len,.095,frame);
   for(const s of [-1,1])part(k*width*.42,s*(len*.5-.08),.044,.114,.16,.07,rubber)
  }
  part(0,len*.31,.1,width,.082,.08)
 }
 function stack(x,y,h){
  part(x,y,h/2,.38,.24,h,steel);part(x,y-.124,h-.16,.31,.013,.087,red);
  for(let j=0;j<11;j++)part(x,y-.132,.19+j*.054,.30,.04,.046,rubber);
  for(const k of [-1,1])part(x+.122*k,y-.16,h*.5,.016,h-.17,.016,chrome,half,true);
  part(x+.02,y-.16,.41,.035,.049,.035,0xffbd23,0,true);
  part(x,y-.148,h-.36,.21,.01,.21,0xc2c9cb);
  for(let j=0;j<3;j++)part(x,y-.156,h-.32-.043*j,.163,.01,.012,frame);
  part(x,y,h+.02,.24,.12,.064,black)
 }
 function seat(h=.56){
  part(0,-.21,h/2,.14,.18,h,steel);part(0,-.21,h-.16,.16,.19,.055,red);
  pad(-.2,h,.41,.44,.098);pad(.087,h+.42,.398,.11,.78,-.14);
  part(0,.152,h+.46,.096,.081,.8,chrome,-.14)
 }
 function recumbent(x,y,a){
  start(x,y,a,.68,1.49);base(1.4,.59);part(0,0,.21,.14,1.22,.12,chrome);
  part(0,-.33,.34,.18,.16,.32);pad(-.34,.53,.43,.44,.109);pad(-.59,.86,.41,.104,.63,.17);
  ring(0,.32,.33,.45,.25,frame);wheel(0,.32,.33,.34);
  rod([0,.55,.25],[0,.45,1.12],.09,steel);part(0,.44,1.13,.37,.084,.246,black,-.36);part(0,.394,1.14,.31,.02,.18,0x275273,-.36);
  for(const k of [-1,1]){
   part(k*.28,-.32,.64,.05,.42,.055,rubber);part(k*.16,.32,.33,.035,.03,.3,chrome,.6);part(k*.21,.32+k*.087,.33-k*.12,.16,.12,.045,black)
  }
 }
 function strength(x,y,a,d){
  const f=d.fit,compact=x>32&&x<34&&y<19,high=['lat','dip','glute'].includes(f);
  start(x,y,a,compact?.91:1.06,compact?1.12:1.4);
  base(compact?1.04:1.33,.92);const top=high?2.13:1.72;
  stack(.27,compact?.39:.51,top);
  for(const k of [-1,1])rod([k*.383,.39,.135],[k*.383,.315,top],.071,frame);
  part(0,.32,top,.87,.12,.098,steel);
  if(!['dip','squat','glute','calf','tbar'].includes(f))seat();
  if(f==='lat'||f==='dip'){
   for(const k of [-1,1]){
    rod([k*.38,.32,top],[k*.38,-.39,top+.08],.072,frame);
    part(k*.38,-.39,top+.07,.27,.05,.052,rubber);
    if(f==='dip'){part(k*.31,-.13,1.07,.125,.56,.097,leather);rod([k*.31,.32,1.03],[k*.31,-.45,1.03],.054)}
   }
   if(f==='lat'){rod([0,.31,top],[0,-.21,top],.075);rod([0,-.21,top],[0,-.21,1.82],.014);part(0,-.21,1.82,1.06,.04,.04,chrome);part(0,-.43,.725,.16,.61,.16,rubber,0,true,half)}
  }else if(['leg','curl','hip','calf','back','glute'].includes(f)){
   for(const k of [-1,1]){
    const side=f==='hip'?.37:.24;
    rod([k*.34,.18,.34],[k*side,-.52,.3],.066,frame);
    ring(k*side,-.53,f==='hip'?.68:.32,.17,.19,rubber);
    if(f==='hip')part(k*.35,-.4,.64,.104,.27,.37,leather);
    part(k*.29,-.15,.77,.05,.354,.055,rubber)
   }
   if(f==='curl')pad(-.375,1.015,.55,.26,.15,-.27);
   if(f==='calf'||f==='glute')pad(-.12,1.12,.58,.44,.13,.3);
   if(f==='back')ring(0,.02,1.25,.2,.68,black)
  }else{
   const fly=f==='fly',pull=f==='rowpress'||f==='tbar',squat=f==='squat';
   for(const k of [-1,1]){
    const w=fly?.59:.39,h=pull?1.08:squat?1.45:1.28;
    rod([k*.39,.3,top-.11],[k*w,-.32,h],.068,frame);
    rod([k*w,-.32,h],[k*w,-.45,h-.32],.048,rubber);
    rod([k*.38,.26,.9],[k*w,-.32,h],.051,chrome);
    if(fly)part(k*.54,-.28,1.14,.125,.13,.51,leather);
    if(squat)part(k*.21,-.23,1.37,.19,.43,.135,leather);
    if(y>31||pull)wheel(k*.48,.16,.83,.39)
   }
  }
 }
 function sled(x,y,a){
  start(x,y,a,1.26,1.91);base(1.84,1.16);
  for(const k of [-1,1]){
   rod([k*.47,-.84,.18],[k*.47,.75,1.61],.093,frame);
   rod([k*.36,-.84,.255],[k*.36,.75,1.68],.045);
   rod([k*.47,.74,.10],[k*.47,.75,1.61],.085,steel);
   wheel(k*.53,.28,1.25,.46);wheel(k*.60,.28,1.25,.44);wheel(k*.53,.66,.43,.39)
  }
  part(0,.43,1.37,.82,.13,.69,steel,-.76);
  for(let j=0;j<6;j++)part(0,.31+.07*j,1.18+j*.067,.71,.029,.024,chrome);
  pad(-.39,.42,.5,.53,.12,.25);pad(-.711,.75,.48,.13,.76,.57)
 }
 function guided(d){
  const [x,y]=d.xyz,a=d.yaw,f=d.fit;
  if(f==='run')treadmill(x,y,a);
  else if(f==='recumbent')recumbent(x,y,a);
  else if(f==='cycle'){
   bike(x,y,a);rod([0,-.23,.29],[0,.255,.91],.082,red);wheel(0,.23,.37,.48)
  }else if(f==='cross'){
   start(x,y,a,.75,1.78);base(1.62,.62);ring(0,-.57,.48,.64,.32,frame);wheel(.18,-.57,.48,.51);
   rod([0,.58,.12],[0,.41,1.63],.094,steel);
   part(0,.44,1.62,.41,.075,.28,black,-.3);part(0,.398,1.63,.31,.016,.17,0x2c6178,-.3);
   for(const k of [-1,1]){
    rod([k*.24,.1,.28],[k*.26,.37+k*.21,1.62],.048);
    part(k*.26,.37+k*.21,1.64,.066,.075,.36,rubber,-.13);
    part(k*.16,-.16+k*.2,.32,.16,.51,.059,black);part(k*.16,-.09+k*.15,.216,.052,1.12,.062,frame)
   }
  }else if(f==='stairs'){
   start(x,y,a,.92,1.52);
   for(let j=0;j<6;j++){part(0,.53-.21*j,.095+j*.15,.74,.23,.18,rubber);part(0,.626-.21*j,.19+j*.15,.72,.026,.018,chrome)}
   for(const k of [-1,1]){part(k*.42,0,.46,.11,1.55,.29,frame,.59);part(k*.409,-.46,.92,.069,.062,1.75,steel);rod([k*.413,.65,1.105],[k*.413,-.47,1.71],.066,rubber)}
   part(0,-.56,1.76,.48,.095,.28,black,-.3);part(0,-.5,1.77,.38,.02,.18,0x315b7e,-.3)
  }
  else if(f==='sled'||f==='legpress')sled(x,y,a);
  else if(f==='row')rower(x,y);
  else if(f==='bench'||f==='olympic'){
   bench(x,y,a);
   if(f==='olympic'){
    for(const k of [-1,1]){part(k*.55,.41,.66,.08,.08,1.32);wheel(k*.72,.41,1.28,.42)}
    part(0,.41,1.28,1.83,.046,.046,chrome)
   }
  }else if(f==='ski'){
   start(x,y,a,.76,1.19);part(0,0,.06,.73,1.18,.11);part(0,.39,1.14,.13,.1,2.14);
   for(const k of [-1,1]){part(k*.155,.39,2.06,.37,.09,.08);part(k*.286,.36,1.67,.013,.013,.79,chrome);part(k*.286,.36,1.28,.155,.05,.05,red)}
  }else if(f==='tower'||f==='storage'||f==='rack'){
   if(f==='rack')rack(x,y,a,4.72);
   else{start(x,y,a,.8,.65);base(.65,.72);for(let j=0;j<6;j++){part(0,0,.24+.19*j,.64,.39,.053,steel);for(const k of [-1,1])ring(k*.19,0,.34+.19*j,.135,.33,black)}part(0,.24,.675,.32,.083,1.3,frame)}
  }else if(f==='roll'){
   start(x,y,a,.95,.65);base(.62,.91);for(let j=0;j<10;j++)ring(0,.205*Math.sin(.628*j),.4+.205*Math.cos(.628*j),.105,.76,0xc7975f)
  }else if(f==='plate'){
   start(x,y,a,.84,.81);part(0,0,.13,.84,.81,.2,black);part(0,.32,.77,.16,.12,1.4);part(0,.29,1.38,.69,.19,.11,red)
  }else if(f==='pivot'||f==='smith'||f==='cable'||f==='multi'){
   const w=f==='pivot'?1.41:f==='smith'?2.1:f==='multi'?3:3.66;
   rig(x,y,a,w,d.title);
   if(f==='multi'||f==='cable'){
    for(const k of [-1,1]){
     stack(k*(w*.5-.27),0,2.01);
     for(const s of [-1,1]){
      rod([k*(w*.5-.28),0,2.18],[k*(w*.5-.28),s*.98,2.08],.065,frame);
      rod([k*(w*.5-.28),s*.98,2.08],[k*(w*.5-.28),s*.98,1.61],.014);
      part(k*(w*.5-.28),s*.98,1.61,.29,.043,.045,rubber)
     }
    }
    if(f==='multi')for(let j=0;j<10;j++)part(-1.12+j*.25,0,2.22,.039,1.4,.04,chrome)
   }
  }else strength(x,y,a,d);
  boxes.at(-1).device=d;boxes.at(-1).name=d.title
 }
 for(const d of items)if(d.fit&&!/^FIT([1-9]|1[0-7])$/.test(d.id))guided(d);
 for(const {cyl,col,ms}of pieces.values()){
  const mesh=new T.InstancedMesh(cyl?new T.CylinderGeometry(.5,.5,1,20):new RoundedBoxGeometry(T),new T.MeshStandardMaterial({color:col,metalness:col===chrome?.48:.15,roughness:.55,clippingPlanes:clip?[clip]:[]}),ms.length);
  mesh.userData.devices=ms.map(v=>v[1]);ms.forEach(([m],i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 scene.add(group);return {group,boxes}
}
