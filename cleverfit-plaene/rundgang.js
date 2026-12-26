import {installation} from './installation.js';
import {alarm} from './bma.js';
let bma;
import {studio,planter} from './studio.js';
import {sanitation} from './wasser.js';
import {sprintLane} from './rasen.js';
import {ruler,emergency} from './messen.js?v=261204';
import {course} from './kurs.js';let courseInfo;const oldAV=[];
import {stations,stationMode,stationParts} from './getraenke.js';
import {furnish,inLounge} from './lounge.js';
import {navigation,detailIndex} from './details.js';let detailNav;
import {lightingPanel} from './lichtwahl.js';let pickLamp;
import {install,shifts,finishRoom,kitchenView} from './ausbau.js';let reflectScene,audioInfo;
import {electrical} from './elektro.js';let electro;
import {wallArt} from './wandbilder.js';
import {parts} from './dispo.js';
import {simulation} from './sps.js';
import {zones,pirShader} from './pir.js';
import {reception} from './theke.js';
import {snackShop} from './snacks.js';let vending,water;
import {badgeSystem} from './badge.js';
import {runtime,units} from './wellness.js';
let badges,updateBeds;
const canopies=[];
const activeBeds=new T.Vector3();
const sessions=runtime((d,reason)=>{
 activeBeds.setComponent(d.i,+!!d.until);dirty=true;desk?.invalidate();
 plc?.log(reason);if(!d.until)say(reason)
});
let doors,plc,desk,masterMode='Auto';
const movable=[];

const pirLevels=new Float32Array(zones.length);
function pirChanged(i,on){
 if(masterMode!=='Auto')on=masterMode!=='Aus';
 pirLevels[i]=Number(on);desk?.invalidate();
 if(i===0)for(const o of equipmentLayer.children){
  if(o.userData.g===11&&o.userData.ends?.[0]===Infinity&&o.userData.bim&&o.material?.isMeshStandardMaterial){
   for(const front of o.children){
    if(!front.material?.color)continue;
    front.userData.dayColor??=front.material.color.clone();
    front.material.color.copy(front.userData.dayColor).multiplyScalar(on?1:.055)
   }
   o.material.color.setScalar(on?1:.055);o.material.emissive.setHex(on?0x1b2024:0x050608);
  }
 }
 if(i===0)for(const o of scene.children){
  if(o.userData.g===8&&[3003,3008].includes(o.userData.appliance)&&o.material?.isMeshBasicMaterial)o.material.color.setHex(on?0xfffce9:0x414749)
 }
 dirty=true
}

const lightState=new T.Vector4(1,1,1,1),zoneState=new T.Vector4(0,1,1,1);
let lightKey;
function switchLight(out,course,wc,mode,sensors){
 const newKey=[...out,course,wc,mode].join('/');
 if(lightKey===newKey){desk?.sync(false);return}
 lightKey=newKey;
 masterMode=mode;
 if(mode!=='Auto')course=wc=mode!=='Aus';
 sensors.forEach((d,i)=>{if(pirLevels[i]!==+(mode==='Auto'?d.on:mode!=='Aus'))pirChanged(i,d.on)});
 gl.toneMappingExposure=mode==='Putzlicht'?2.15:1.55;
 desk?.sync();

 lightState.set(...out.slice(0,4).map(Number));
 zoneState.set(+out[4],+course,+wc,+out[5]);
 scene.getObjectByName('Wandbilder')?.traverse(o=>{if(o.material?.color)o.material.color.setHex(out[3]?0xeeeeee:0x595f66)});
 dirty=true
}

const portals=[[37.67, 10.49, 0.42, 0.98, "Solarium 1"], [37.67, 13.86, 0.42, 0.98, "Solarium 2"], [37.67, 16.79, 0.42, 0.98, "Massage"], [37.67, 18.2, 0.42, 0.98, "Lager"], [37.67, 20.28, 0.42, 0.98, "Technikraum"], [37.67, 24.29, 0.42, 0.98, "Personal und Küche"], [39.68, 15.84, 0.41, 0.97, "WC barrierefrei"], [39.68, 18.79, 0.41, 0.97, "Putzraum"], [41.71, 13.63, 0.42, 0.96, "WC Herren"], [41.71, 20.26, 0.42, 0.96, "WC Damen"], [48.04, 4.29, 0.41, 0.98, "Studioleitung"], [10.74, 21.66, 0.98, 0.42, "Kursraum"], [30.67, 5.08, 1.71, 0.42, "Windfang"], [16.53, 41.14, 0.4, 0.94, "Nebentür 1"], [16.53, 42.15, 0.4, 0.94, "Nebentür 2"], [43.88, 19.11, 0.6, 0.22, "WC Damen 1"], [44.81, 19.11, 0.6, 0.22, "WC Damen 2"], [45.74, 19.11, 0.6, 0.22, "WC Damen 3"], [44.81, 15.44, 0.63, 0.26, "WC Herren 1"], [45.74, 15.44, 0.63, 0.26, "WC Herren 2"], [15.97, 42.69, 1.02, 0.32, "Nebentür 3"], [30.16, 19.2, 1.22, 0.36, "Tür 1"], [32.75, 19.2, 1.22, 0.36, "Tür 2"], [37.26, 21.48, 0.52, 0.23, "Revision"], [12.1, 33.09, 0.92, 0.36, "Treppenhaus 3"], [9.64, 10.19, 0.36, 0.9, "Treppenhaus 5/11"], [51.21, 20.7, 0.32, 1.13, "Garderobe Damen"], [30.6, 2.12, 2.3, 0.38, "Haupteingang 1"], [33, 2.06, 2.3, 0.38, "Haupteingang 2"]];
const doorButton=document.getElementById('doorAction'),entries=[],targets=[];
let activeDoor,down;
let measureOn=false,markersOn=false,maskPixels;
const points=[],marks=new T.Group(),detectors=[],markerLayer=document.getElementById('detectors');
function setMeasure(enabled){if(enabled)electro?.close();
 measureOn=enabled;$('quick').hidden=enabled;markerLayer.hidden=enabled||!markersOn;$('meter').setAttribute('aria-pressed',enabled);$('measurement').hidden=!enabled;clearPoints()
}
let dim;
function clearPoints(){dim.reset(measureOn)}
function readSurface(e){
 if(measureOn)e.stopImmediatePropagation();
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);
 if(!measureOn&&scene.userData.pickDose?.(ray)){e.stopImmediatePropagation();return}
 // Three.js also raycasts hidden descendants. Only pass visible surfaces.
 const surfaces=[];
 scene.traverseVisible(o=>{if(o.isMesh&&(!measureOn||!o.userData.planLayer)&&!o.userData.floorBox&&o.parent!==marks&&!o.userData.decor)surfaces.push(o)});
 const hits=ray.intersectObjects(surfaces,false);
 const hit=hits.find(({object:o,point:p})=>!o.userData.decor&&!(o.userData.bim&&(shaft(p)||p.x>51.52&&p.y>5.8&&p.y<42.8))&&!(o.userData.bim&&p.z>.1&&p.z<(p.y<2.4?2.64:p.x>51?2.78:2.15)&&maskPixels[4*(Math.floor(p.y*24)*1296+Math.floor(p.x*24))]>127));
 if(!measureOn){
   if(!hit)return;
   if(hit.object.userData.planInfo){e.stopImmediatePropagation();hit.object.userData.planInfo(hit.instanceId);return}
   const u=hit.object.userData;
   if(liftControl?.(u)){e.stopImmediatePropagation();return}
   if(bma?.hit(u,u.appliance??u.elIndex?.[hit.face?.a],hit.point)){e.stopImmediatePropagation();return}
   if(water?.hit(u,hit.point)){e.stopImmediatePropagation();return}
   if(u.g===11&&hit.point.x>34.29&&hit.point.x<35.72&&hit.point.z<1.82){
    const bed=units.slice(0,2).find((d,i)=>Math.abs(hit.point.y-(9.54+3.25*i))<1.24);
    if(bed){badges.open(bed.id);e.stopImmediatePropagation();return}
   }
   if(u.turf){say(u.turf);e.stopImmediatePropagation();return}
   if(u.snack){vending.hit(hit.point);e.stopImmediatePropagation();return}
   if(u.bay!=null){desk.shade(u.bay);e.stopImmediatePropagation();return}
   if(badges?.hit(u,u.appliance??u.elIndex?.[hit.face?.a])){e.stopImmediatePropagation();return}
   if(u.tablet){desk.open();e.stopImmediatePropagation();return}
   if(u.g===7&&desk?.pane(hit.point)){e.stopImmediatePropagation();return}
   if(plc?.hit(u.appliance??u.elIndex?.[hit.face?.a])){e.stopImmediatePropagation();return}
   if(u.anchor){say(u.anchor.id+' · '+({NL:'Notleuchte',P:'Fluchtwegzeichen',W:'Exit-Würfel'}[u.anchor.type]));e.stopImmediatePropagation()}else if(u.course||u.pendant){courseInfo(hit);e.stopImmediatePropagation()}else if(u.station){detailNav.show(60+u.station);e.stopImmediatePropagation()}else if(u.lounge){say(u.lounge[hit.instanceId]);e.stopImmediatePropagation()}else if(u.audio){audioInfo(u.audio);e.stopImmediatePropagation()}else if(u.mirror){window.cfBook(12);e.stopImmediatePropagation()}else if(u.appliance!==undefined&&electro.pick(u.appliance))e.stopImmediatePropagation();else if(u.elIndex&&pickLamp(u.elIndex[hit.face.a],labels[8][u.elIndex[hit.face.a]],hit.point))e.stopImmediatePropagation();else if(u.devices){electro.device(u.devices[hit.instanceId]);e.stopImmediatePropagation()}
   else if(u.elIndex&&electro.pick(u.elIndex[hit.face.a]))e.stopImmediatePropagation();
   return
 }
 if(hit){const u=hit.object.userData,i=u.elIndex?.[hit.face.a];dim.pick(hit,u.g,i,u.planName?u.planName:u.turf?u.turf:u.snack?'Selecta · Snackautomat':labels[u.g]?.[i])}else say('Bitte eine Modellfläche antippen')
}
function projectMarkers(){
 if(!markersOn)return;
 for(const d of detectors){
  const screen=d.pos.clone().project(cam),dist=cam.position.distanceTo(d.pos);
  d.btn.hidden=dist>12||screen.z>1||screen.z< -1||Math.abs(screen.x)>.98||Math.abs(screen.y)>.96;
  if(!d.btn.hidden){d.btn.style.left=(50+50*screen.x)+'%';d.btn.style.top=(50-50*screen.y)+'%'}
 }
}
function viewDetector(d){
 let target,score=Infinity;
 for(const r of [1.55,1.15,.85,2,.55,.35])for(let j=0;j<32;j++){
  const u=d.pos.x+r*Math.sin(j*.19635),v=d.pos.y+r*Math.cos(j*.19635);
  if(!free(u,v))continue;
  let clear=true;
  for(let f=.1;f<.94;f+=.08)if(!free(u+(d.pos.x-u)*f,v+(d.pos.y-v)*f)){clear=false;break}
  const a=d.normal*Math.PI/2;
  const cost=(Number.isFinite(a)&&d.normal!==4?6*(1-Math.sin(a)*(u-d.pos.x)/r+Math.cos(a)*(v-d.pos.y)/r):0)+(clear?0:5)+Math.abs(r-1.55)+Math.hypot(u-x,v-y)*.02;
  if(cost<score){target=[u,v];score=cost}
 }
 if(!target&&d.pos){
 for(let r=2.2;r<10&&!target;r+=.25)for(let j=0;j<48;j++){const a=d.pos.x+Math.sin(j*.131)*r,b=d.pos.y+Math.cos(j*.131)*r;if(free(a,b)){target=[a,b];break}}
 }
 if(!target){say('Kein freier Standort');return}
 const [u,v]=target;jump(u,v,Math.atan2(d.pos.x-u,d.pos.y-v));pitch=Math.atan2(d.pos.z-.07-Number($('eye').value),Math.hypot(u-d.pos.x,v-d.pos.y));$('place').value='';$('panel').hidden=true;if(d.ring)showMarkers(true);say(d.btn.title)
}
function showMarkers(visible){
 markersOn=visible;for(const d of detectors)d.ring.visible=visible;markerLayer.hidden=!visible;$('fire').setAttribute('aria-pressed',visible);dirty=true
}
function toolsInit(){
 const canvas=document.createElement('canvas');canvas.width=1296;canvas.height=1104;const c=canvas.getContext('2d');c.drawImage(doors.image,0,0);maskPixels=c.getImageData(0,0,1296,1104).data;
 scene.add(marks);let bm=0,sg=0;
 for(const [a,b,z,label] of [[35.936,24.528,3.838,'Personal'],[35.948,20.354,3.838,'Technikraum'],[49.559,5.757,4.023,'Studioleitung'],[8.9905, 17.6317,3.838,'Kursraum West'],[13.1111, 17.6317,3.838,'Kursraum Ost'],[35.93,18.832,3.838,'Lager'],[15.795,39.994,4.024,'Nordbereich'],[27.398,17.032,3.682],[39.14,17.648,3.608],[11.62,21.517,2.31],[37.656,6.406,3.782],[39.123,37.835,3.792]]){
  const id=label?'BM '+(++bm):'SG '+(++sg),btn=document.createElement('button'),pos=new T.Vector3(a,b,z),d={btn,pos};
  btn.textContent=id;btn.title=(label?'Brandmelder · '+label:'Brandmeldesignalisation')+' · '+id;btn.className=label?'bm':'sg';btn.setAttribute('aria-label',btn.title);btn.onclick=()=>measureOn?dim.pick({point:pos,object:{userData:{}}},8,-1,d.id):viewDetector(d);markerLayer.append(btn);
  $('fireList').add(new Option(id+(label?' · '+label:' · Signalisation'),detectors.length));detectors.push(d);
  const ring=new T.Mesh(new T.TorusGeometry(.095,.008,6,32),new T.MeshBasicMaterial({color:label?0xff4226:0xffbe32}));ring.position.copy(pos);ring.userData.decor=true;if(z<3)ring.rotation.x=Math.PI/2;scene.add(ring);d.ring=ring
 }
 $('fireList').onchange=e=>{const d=detectors[+e.target.value];if(d){electro?.close();viewDetector(d)}e.target.selectedIndex=0};
 showMarkers(false);$('fire').onclick=()=>{electro?.close();showMarkers(!markersOn)};
 $('meter').onclick=()=>setMeasure(!measureOn);$('resetPts').onclick=clearPoints;$('endPts').onclick=()=>setMeasure(false);
 $('brightness').oninput=e=>{gl.toneMappingExposure=+e.target.value;dirty=true};
 world.addEventListener('click',readSurface,true)
}

function buildDoors(){
 const unit=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0xbac2c7,metalness:.36,roughness:.34}),trim=new T.MeshStandardMaterial({color:0x383c40}),panel=new T.MeshStandardMaterial({color:0x65686a}),glass=new T.MeshStandardMaterial({color:0x77acbb,transparent:true,opacity:.3,depthWrite:false}),red=new T.MeshStandardMaterial({color:0xb82b2b});
 for(const [i,[a,b,w,h,name]] of portals.entries()){
  const width=Math.max(w,h),vertical=h>w,paired=width>1.5,stall=i>=15&&i<=19;
  const top=i>=27?2.64:i===26?2.78:i===24?1.94:2.15,low=stall?.17:.073;
  const root=new T.Group();root.rotation.z=vertical?Math.PI/2:0;root.position.set(a,b,0);scene.add(root);
  const d={a,b,width,vertical,name,root,leaves:[],amount:0,open:false,dir:1};
  entries.push(d);if(i===21||i===22){root.visible=false;d.a=-100;continue}
  function box(parent,x,y,z,l,t,v,mat){
   const obj=new T.Mesh(unit,mat);obj.scale.set(l,t,v);obj.position.set(x,y,z);obj.userData.entry=d;parent.add(obj);targets.push(obj);return obj
  }
  const height=top-low,mid=low+height/2;
  for(const side of [-1,1])box(root,side*width/2,0,mid,.045,stall?.045:.145,height,trim);
  box(root,0,0,top,width+.04,.14,.05,trim);
  for(const side of (paired?[-1,1]:[i===3||i===14?1:-1])){
   const hinge=new T.Group(),span=width/(paired?2:1)-.026;
   root.add(hinge);hinge.position.x=side*(width/2-.024);d.leaves.push({hinge,side});
   const center=-side*span/2,end=-side*(span-.094);
   box(hinge,center,0,mid,span,.039,height-.02,paired?glass:panel);
   if(paired){
    for(const x of [-side*.023,-side*(span-.023)])box(hinge,x,0,mid,.045,.057,height,trim);
    for(const z of [low+.05,top-.04])box(hinge,center,0,z,span,.06,.085,trim);
   }
   for(const f of [-1,1]){
    box(hinge,end,f*.046,1.07,.047,.075,.048,metal);
    if(paired)box(hinge,end,f*.081,1.14,.026,.03,.75,metal);
    else box(hinge,end+side*.048,f*.084,1.07,.144,.026,.023,metal);
    if(!paired&&!stall){
     const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100;
     const c=canvas.getContext('2d');c.fillStyle='#172637';c.fillRect(0,0,512,100);c.fillStyle='white';c.font='bold 45px sans-serif';c.textAlign='center';c.fillText(name,256,66,477);
     const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
     const sign=new T.Mesh(new T.PlaneGeometry(Math.min(.5,span*.9),.10),new T.MeshBasicMaterial({map:tex}));
     sign.rotation.order='ZXY';sign.rotation.z=f===1?Math.PI:0;sign.rotation.x=Math.PI/2;sign.position.set(center,f*.021,1.57);hinge.add(sign);
     box(hinge,center,f*.023,1.51,Math.min(.5,span*.9),.005,.011,red)
    }
   }
  }
 }
 world.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
 world.addEventListener('click',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);
  const hit=ray.intersectObjects(targets,false)[0];if(hit&&hit.distance<3.2&&visibleDoor(hit.object.userData.entry)){e.stopImmediatePropagation();toggleDoor(hit.object.userData.entry)}
 },true);
 doorButton.onclick=()=>{if(activeDoor)toggleDoor(activeDoor)};
 addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&activeDoor&&$('panel').hidden&&!$('dispo').open)toggleDoor(activeDoor)});
}
function normal(d,a,b){return d.vertical?d.a-a:b-d.b}
function along(d,a,b){return d.vertical?b-d.b:a-d.a}
function atDoor(d,a,b){return Math.abs(normal(d,a,b))<.23&&Math.abs(along(d,a,b))<d.width/2+.14}
function visibleDoor(d){
 const dist=Math.hypot(x-d.a,y-d.b);
 for(let k=.08;k<dist-.35;k+=.07){
  const u=x+(d.a-x)*k/dist,v=y+(d.b-y)*k/dist;
  if((core(u,v)===undefined&&!data[4*(Math.floor(v*24)*1296+Math.floor(u*24))])||entries.some(o=>o!==d&&!o.open&&atDoor(o,u,v)))return false
 }
 return true
}
function toggleDoor(d,badge=false){
 if(!d.open&&d.reader&&!badge&&d.accessSide(x)>=0){
  badges.open(d.reader);say('Gesperrt · Badge am Leser '+d.reader+' vorhalten');return
 }
 if(d.open&&atDoor(d,x,y)){say('Bitte einen Schritt aus der Tür gehen');return}
 if(!d.open&&!d.amount)d.dir=normal(d,x,y)>0?-1:1;
 d.open=!d.open;dirty=true;
 if(d.reader&&d.open){
  d.fromSide=d.accessSide(x)<0?-1:1;
  d.lockAt=performance.now()+10000;
  d.inPassage=false;
 }
 if(d.open&&entries.indexOf(d)>=20)say('Hier endet die begehbare Modellfläche')
}
function moveDoors(dt){
 for(const d of entries){
  if(d.reader&&d.open){
   const inFrame=atDoor(d,x,y);
   if(inFrame)d.inPassage=true;
   // Keep the opening clear until the avatar has fully left the threshold.
   const across=d.fromSide*d.accessSide(x)<0;
   if(!inFrame&&(d.inPassage||across||performance.now()>=d.lockAt)){
    d.open=false;dirty=true;
    if(d.inPassage)say(d.name+' · Von aussen gesperrt');
   }
  }
  if(d.amount===+d.open)continue;
  dirty=true;d.amount=reduced?+d.open:T.MathUtils.clamp(d.amount+(d.open?1:-1)*dt*1.9,0,1);
  const angle=Math.PI/2*d.amount*d.amount*(3-2*d.amount);
  for(const {hinge,side} of d.leaves)hinge.rotation.z=-side*d.dir*angle
 }
}
function nearestDoor(){
 let best=Infinity;activeDoor=null;
 for(const d of entries){
  const dx=d.a-x,dy=d.b-y,r=Math.hypot(dx,dy),cos=(dx*Math.sin(yaw)+dy*Math.cos(yaw))/Math.max(.01,r);
  if(r>2.35||(cos<0&&d.name.startsWith('WC '))||cos<.35&&r>.65)continue;
  const score=r+1.7*(1-cos);if(score<best&&visibleDoor(d)){best=score;activeDoor=d}
 }
 doorButton.hidden=!activeDoor;doorButton.style.top=inspectZ?'82%':x>34&&x<37.7&&y>19.65&&y<21.92?'76%':x>34&&x<37.7&&y>21.95&&y<26.4?'82%':'';
 if(activeDoor)doorButton.textContent=activeDoor.name+' · '+(activeDoor.open?'Schliessen':activeDoor.reader?(activeDoor.accessSide(x)<0?'Ausgang öffnen':'Badge erforderlich'):'Öffnen')
}

import {switchboard} from './sgk.js';
async function cabinet(){
 const {mesh,face,blocks}=await switchboard(scene);
 const dlg=$('dispo'),panel=$('sheet'),view=$('viewport'),list=$('devices');
 const test=$('boardTest');
 $('boardLogic').onclick=()=>{dlg.close();plc.show()};
 let zoom=1,selected=null;
 function scale(v){zoom=Math.max(1,Math.min(6,v));panel.style.width=Math.min(view.clientWidth,view.clientHeight*709/661)*zoom+'px';if(selected)selected.scrollIntoView({block:'center',inline:'center'})}
 function pick(i,focus=true){
  const [id,x,y,w,page,desc]=parts[i];list.value=i;
  test.hidden=!/^-150S[135]$/.test(id);
  test.textContent=id+' schalten';test.onclick=()=>{dlg.close();plc.board(id);plc.show()};
  selected?.classList.remove('on');selected=panel.children[i+1];selected.classList.add('on');
  $('info').textContent=id+' · '+desc;$('circuit').href='uv.pdf#page='+page;$('circuit').textContent='Schema '+id.match(/\d+/)[0]+'';
  if(focus)scale(Math.max(zoom,innerWidth<700?4:2))
 }
 parts.forEach(([id,x,y,w,,desc],i)=>{
  const b=document.createElement('button');b.title=id+' · '+desc;b.ariaLabel=b.title;
  b.style.cssText='left:'+x/7.09+'%;top:'+y/6.61+'%;width:'+(w/7.09)+'%;height:'+(id.startsWith('-30F')?14:id.includes('X')?4.5:6.3)+'%';b.onclick=()=>pick(i,false);panel.append(b)
 });
 parts.map((p,i)=>i).sort((a,b)=>parts[a][0].localeCompare(parts[b][0],'de',{numeric:true})).forEach(i=>list.add(new Option(parts[i][0],i)));
 list.onchange=()=>pick(+list.value);
 $('larger').onclick=()=>scale(zoom+1);$('smaller').onclick=()=>scale(zoom-1);$('fit').onclick=()=>scale(1);
 const openBoard=$('openUV');$('quick').append(openBoard);openBoard.style.cssText='position:static;transform:none;max-width:none;white-space:nowrap;background:#056289';openBoard.textContent='SS.22.1 · Disposition öffnen';
 $('closeUV').onclick=()=>dlg.close();$('openUV').onclick=()=>{stop();dlg.showModal();scale(1)};
 addEventListener('resize',()=>{if(dlg.open)scale(zoom)});
 let press;world.addEventListener('pointerdown',e=>press=[e.clientX,e.clientY]);
 world.addEventListener('click',e=>{if($('openUV').hidden||!press||Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>6)return;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 const hit=ray.intersectObject(mesh)[0];if(hit&&plc?.board(parts[blocks[hit.instanceId][2]]?.[0]))return;if(hit||ray.intersectObject(face).length){$('openUV').click();if(hit&&blocks[hit.instanceId][2]>=0)pick(blocks[hit.instanceId][2])}})
}
import * as T from './three.js';
import {equipment} from './geraete.js';
const $=id=>document.getElementById(id),world=$('world'),map=$('map'),ctx=map.getContext('2d'),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.038,135);
let detailX,detailY,inspectZ=0;const locations=[['Training',26,24.6,-.18],['01 Windfang',30.55,3.45,0],['02 Empfang',28.1,6.1,.26],['03 Lounge',39.41,5.96,2.09],['04 Studioleitung',49.5,5.25,-.35],['05 Solarium 1',37,10.25,-2.7],['06 Solarium 2',37,13.8,-2.65],['07 Massage',37,16.7,-1.81],['08 Lager',37,18.6,-1.65],['09 Technikraum',36.23,21.63,-2.95],['10 Personal / Küche',35.94,25.21,Math.PI],['11 Korridor',38.7,9.8,0],['12 Putzraum',40.3,18.7,1.8],['13 WC Damen',42.6,20.18,1.55],['14 Garderobe Damen',46.5,23.13,-1.55],['15 Dusche Damen',49.55,19.4,-2],['16 WC barrierefrei',40.27,15.73,.15],['17 WC Herren',42.8,14.1,1.35],['18 Garderobe Herren',46.4,11.2,-1.56],['19 Dusche Herren',49.55,15.2,-1.15],['Cardio · G-002',6.9,24.35,.24],['Freihanteln',17.55,10.6,-1.96],['Training hinten',39,38.4,-1.8],['Kursraum',5.5,17.63,1.5708]];

let gl,data,texture,labels,gear,shadow,mini,dirty=true,x,y,yaw,pitch,fx=0,fy=0,phase=0,joyX=0,joyY=0;
const keys=new Set(),floorMap=document.createElement('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('bob').checked=!reduced;
if(parent!==window&&new URLSearchParams(location.search).get('plan')==='1'){
 $('back').textContent='← Zum Plan';$('back').onclick=e=>{e.preventDefault();parent.postMessage('cf-close',location.origin)}
}
const back=location.hash.slice(1);if(/^(map|technik|cardio|training|kursraum|power|light|S\d+|L\d+|bsp|situation|fwlp|uv\d*)$/.test(back))$('back').href='modell.html#'+back;
let timer;
function say(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2000)}
locations.push(['Wandbild · Training',30.62,14.66,Math.PI/2],['Wandbild · Cardio',6.30,24.4,-2.46],['Wandbilder · Lounge',45.2,3.96,0]);
import {core,vorraum,shaft} from './vorraum.js';
let liftControl;
function free(a,b){if(entries.some(d=>(!d.open||d.amount<.8)&&atDoor(d,a,b)))return false;
 if(a>50.74&&a<51.64&&Math.abs(b-20.7)<.35)return true;
 const annex=core(a,b);if(annex!==undefined)return annex;
if(equipmentLayer.visible&&a>44.60&&a<45.86&&b>6.88&&b<8.02)return false;if(a>34.74&&a<37.00&&b>=19.65&&b<20.07)return false;if(gear.group.visible&&(inLounge(a,b)||planter(a,b)))return false;
 const passage=desk?.passage(a,b);
 if(a<.1||a>=54||b<0||b>=46||(!passage&&data[4*(Math.floor(b*24)*1296+Math.floor(a*24))]<59))return false;
 if(entries.some(d=>(!d.open||d.amount<.8)&&atDoor(d,a,b)))return false;
 if(equipmentLayer.visible&&desk?.blocked(a,b))return false;
 if(gear.group.visible)for(const q of gear.boxes){const dx=a-q.x,dy=b-q.y;if(Math.abs(dx*q.c+dy*q.s)<q.w+.22&&Math.abs(dy*q.c-dx*q.s)<q.h+.22)return false}
 return true
}
function jump(a,b,dir){
 if(!free(a,b)){say('Bitte eine freie Bodenfläche wählen');return false}
 inspectZ=0;stationMode();detailNav?.reset();x=a;y=b;yaw=dir;pitch=-.065;fx=fy=phase=0;dirty=true;return true
}
function spawn(i){if(detailNav)electro?.close();const [,a,b,d]=locations[i];let best=Infinity,X=a,Y=b;
 if(!free(a,b))for(let j=-15;j<=15;j++)for(let k=-15;k<=15;k++){
 const r=j*j+k*k;if(r>=best)continue;
 if(free(a+j*.09,b+k*.09)){best=r;X=a+j*.09;Y=b+k*.09}}
 if(jump(X,Y,d)){$('place').value=i;if(i===23)pitch=.13;if(i===9)pitch=-.14;if(i===3)pitch=-.23;kitchenView(i===29);if(i>=27||i===10)pitch=-.17;if(i===20)pitch=-.24;if(i===30)pitch=-.14;if(locations[i][0]==='Selecta · Lounge')pitch=-.34;if(locations[i][0]==='Sprintrasen · 10 m')pitch=-.44;if(locations[i].length===5)pitch=locations[i][4]}}
function miniMap(){
 mini=document.createElement('canvas');map.width=mini.width=560;mini.height=368;const m=mini.getContext('2d'),im=m.createImageData(432,368);
 for(let j=0;j<368;j++)for(let i=0;i<432;i++){
  const k=4*(i+j*432),h=4*(3*i+(367-j)*3*1296);
  im.data.set(data[h]?[185,208,216,240]:[12,31,44,192],k)
 }
 m.putImageData(im,32,0);m.translate(32,0);for(let i=-32;i<528;i++)for(let j=0;j<368;j++){const ok=core(i/8,46-j/8);if(ok===undefined)continue;m.fillStyle=ok?'#bdd6db':'#142e42';m.fillRect(i,j,1,1)}
 m.fillStyle='#b91623';m.font='bold 11px Arial';m.fillText('BMZ',418,248);m.fillStyle="#339457";m.fillRect(70,316,85,16);m.fillStyle="white";for(let i=0;i<=10;i++)m.fillRect(153-8*i,318,1,12)
 if(gear.group.visible)for(const q of gear.boxes){m.save();m.translate(q.x*8,368-q.y*8);m.rotate(-Math.atan2(q.s,q.c));m.fillStyle='#728893';m.fillRect(-q.w*8,-q.h*8,q.w*16,q.h*16);m.restore()}
}
function drawMap(){
 ctx.clearRect(0,0,560,368);ctx.drawImage(mini,0,0);ctx.save();ctx.translate(32,0);for(const d of entries){ctx.fillStyle=d.open?"#00846c":"#bf452b";ctx.fillRect(d.a*8-(d.vertical?1.5:4),368-d.b*8-(d.vertical?4:1.5),d.vertical?3:8,d.vertical?8:3)}ctx.save();ctx.translate(x*8,368-y*8);ctx.rotate(yaw);ctx.fillStyle='#008dd877';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,68,-2.16,-.98);ctx.fill();ctx.fillStyle='#0069a2';ctx.strokeStyle='white';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(12,10);ctx.lineTo(0,6);ctx.lineTo(-12,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();ctx.restore()
}
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.87?83:cam.aspect>2?56:69;cam.updateProjectionMatrix();gl.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2100000/(innerWidth*innerHeight))));gl.setSize(innerWidth,innerHeight,false);dirty=true}
let sprintToggle=false;
const sprinting=()=>sprintToggle||keys.has('ShiftLeft')||keys.has('ShiftRight');
function showSprint(){$('sprint').setAttribute('aria-pressed',String(sprinting()))}
function stop(){keys.clear();sprintToggle=false;showSprint();fx=fy=joyX=joyY=0;$('knob').style.transform='none';dirty=true}
function input(){
 addEventListener('resize',size);addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
 $('sprint').onclick=()=>{sprintToggle=!sprintToggle;showSprint();$('sprint').blur()};
 $('slow').onchange=()=>{sprintToggle=false;showSprint()};
 addEventListener('keydown',e=>{if(!$('dispo').open&&$('panel').hidden&&!e.repeat&&(e.code==='ShiftLeft'||e.code==='ShiftRight')){keys.add(e.code);showSprint()}});
 addEventListener('keydown',e=>{if(!$('dispo').open&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&$('panel').hidden&&['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code)}});
 addEventListener('keyup',e=>{keys.delete(e.code);if(e.key==='Shift')showSprint()})
 let drag=null,stick=null;
 world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY];$('panel').hidden=true};
 world.onpointermove=e=>{if(drag&&e.pointerId===drag[0]){const s=2.3/Math.max(400,Math.min(innerHeight,innerWidth));yaw-=(e.clientX-drag[1])*s;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[2])*s,-1.36,1.36);drag=[drag[0],e.clientX,e.clientY];dirty=true}};
 world.onlostpointercapture=()=>drag=null;
 const pad=$('stick');
 pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
 pad.onpointermove=e=>{if(e.pointerId!==stick)return;const r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2,l=Math.max(36,Math.hypot(u,v));joyX=u/l;joyY=-v/l;$('knob').style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'};
 pad.onlostpointercapture=()=>{stick=null;joyX=joyY=0;$('knob').style.transform='none'};
 $('place').onchange=e=>{const at=+e.target.value;spawn(at);if(locations[at]?.[0]==='Kraftgeräte · Bodenlinien')scene.userData.showFloor?.();e.target.blur()};
 map.onclick=e=>{const r=map.getBoundingClientRect();if(jump(70*(e.clientX-r.left)/r.width-4,46-46*(e.clientY-r.top)/r.height,yaw))$('place').value=''};
 $('settings').onclick=$('done').onclick=()=>{stop();$('panel').hidden=!$('panel').hidden};
 $('eye').oninput=e=>{$('metres').textContent=Number(e.target.value).toFixed(2).replace('.',',')+' m';dirty=true};
 const switches=document.querySelectorAll('.toggleEquipment');
 function showEquipment(on){
  desk?.invalidate();gear.group.visible=equipmentLayer.visible=$('gear').checked=on;
  scene.userData.equipmentVisible=on;
  scene.userData.syncEquipment?.();
  for(const button of switches){
   button.setAttribute('aria-pressed',String(on));
   button.textContent=on?'Geräte ✓':'Geräte aus';
   button.title='Geräte, Möbel und Umrisse '+(on?'ausblenden':'einblenden');
   button.setAttribute('aria-label',button.title)
  }
  for(const m of mats)if(m.userData.shader)m.userData.shader.uniforms.showGear.value=+on;
  if(on&&!free(x,y)){
   // When standing inside a hidden machine, step to the nearest free position.
   let moved=false;
   for(let r=.08;r<=4&&!moved;r+=.08)for(let j=0;j<64;j++){
    const a=x+r*Math.cos(j*Math.PI/32),b=y+r*Math.sin(j*Math.PI/32);
    if(free(a,b)){x=a;y=b;moved=true;break}
   }
   if(!moved)spawn(0)
  }
  gl.shadowMap.needsUpdate=true;miniMap();
  $('state').textContent=on?'Basel · Geräte und Möbel':'Geräte und Möbel ausgeblendet';
  dirty=true
 }
 for(const button of switches)button.onclick=()=>showEquipment(!gear.group.visible);
 $('gear').onchange=e=>showEquipment(e.target.checked);
 showEquipment(true);
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Vollbild in diesem Browser nicht verfügbar')}};
 if(!document.fullscreenEnabled)$('full').hidden=true;
 if(matchMedia('(pointer:coarse)').matches||innerWidth<700)$('hint').firstChild.textContent='Links gehen · Im Bild umsehen';
}
let prev=0;
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min((now-prev)*.001,.105);prev=now;
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 const turn=key('KeyE')-key('KeyQ');if(turn){yaw+=turn*dt*1.6;dirty=true}
 let f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+joyY,r=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+joyX;
 const speed=(sprinting()?4.2:$('slow').checked?.72:1.47)/Math.max(1,Math.hypot(f,r)),s=Math.sin(yaw),c=Math.cos(yaw),a=1-Math.exp(-dt*14);
 fx+=((s*f+c*r)*speed-fx)*a;fy+=((c*f-s*r)*speed-fy)*a;
 if(Math.hypot(fx,fy)>.004){
  const ax=x,ay=y;
  const steps=Math.ceil(dt*Math.hypot(fx,fy)/.032)||1;
  for(let j=0;j<steps;j++){const u=fx*dt/steps,v=fy*dt/steps;if(free(x+u,y))x+=u;if(free(x,y+v))y+=v;desk?.advance(x,y)}
  phase+=Math.hypot(x-ax,y-ay)*(sprinting()?2.35:4.45);dirty=true
 }
 water?.tick(now);vending?.tick(dt);updateBeds?.(now);badges?.tick(now);desk?.tick(dt);moveDoors(dt);plc.motion(now,x,y,yaw,pitch);if(!dirty)return;dirty=false;
 if((fx||fy)&&Math.hypot(fx,fy)<.004){fx=fy=0}
 
 const bob=$('bob').checked?Math.min(1,Math.hypot(fx,fy))*.014:0;
 if(inspectZ&&Math.hypot(x-detailX,y-detailY)>.35){inspectZ=0;stationMode();pitch=-.14}
 const zoom=inspectZ?Math.min(3.45,cam.aspect*3.6):x>34&&x<37.7&&y>=19.65&&y<21.92?Math.min(.74,cam.aspect*.92):1;if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 cam.position.set(x+c*bob*Math.cos(phase),y-s*bob*Math.cos(phase),(inspectZ||.07+Number($('eye').value))+bob*Math.sin(phase*2));
 cam.lookAt(cam.position.x+s*Math.cos(pitch),cam.position.y+c*Math.cos(pitch),cam.position.z+Math.sin(pitch));
 $('openUV').hidden=!(x>33.8&&x<37.7&&y>19.65&&y<21.92);
 if($('place').value.startsWith('D')){if(Math.hypot(x-detailX,y-detailY)>1.8){detailNav.reset();electro.close();$('place').value=''}}else if($('place').value!==''&&Math.hypot(x-locations[$('place').value][1],y-locations[$('place').value][2])>1.8)$('place').value='';
 nearestDoor();desk?.preview(gl);reflectScene?.(gl,cam);scene.userData.layoutTags?.(cam,gl.domElement.clientHeight);scene.userData.layoutAudio?.(cam);gl.render(scene,cam);projectMarkers();electro?.paint();drawMap()
}
async function read(file){
 const r=await fetch(file+'.bin');if(!r.ok)throw Error(file);
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const palette=[0x747879,0x555555,0x888888,0x666666,0x676e70,0xc1c0bc,0x333637,0xa7a49e,0x272829,0x37393c,0xbbb4aa,0x63534a,0x7c8585,0x898f92,0x505458,0x292b2f];
function finish(g,name){
 if(g===13&&name.startsWith('CADFIX'))return 0xf4f8fb;
 if(name==='Brandmelder')return 0xfffef6;
 if(name==='Brandmeldesignalisation')return 0xde3632;
 if(name==='Solarium')return 0x555367;
 if(name==='Krono Gold Craft Oak')return 0xc5976b;
 if(name==='Schliesszylinder')return 0xc1c4ca;
 if(g===7&&name==='Stützen')return 0xa32022;
 if(/verkehrsrot|RAL 3020/i.test(name))return 0xc11e21;
 if(/weiss|9016/i.test(name))return 0xe7e4df;
 if(/graphit|7024|schwarz/i.test(name))return 0x37383b;
 if(/platingrau|7036/i.test(name))return 0x98948f;
 if(/vinyl/i.test(name))return 0xa48970;
 if(/brick/i.test(name))return 0x925442;
 if(/glas/i.test(name))return 0x86b3c5;
 if(/Holz/i.test(name))return 0xad845a;
 if(/Belco Sport/i.test(name))return 0x555458;
 if(/RRK|Alu|Rahmen/.test(name))return 0x41454a;
 return palette[g]
}
function material(){
 const m=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.68,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.uniforms.activeBeds={value:activeBeds};s.uniforms.pirLevels={value:pirLevels};s.uniforms.plLight={value:lightState};s.uniforms.plZone={value:zoneState};
 s.uniforms.doors={value:doors};s.uniforms.lightWalk={value:texture};s.uniforms.furn={value:shadow};s.uniforms.showGear={value:+gear.group.visible};m.userData.shader=s;
 s.vertexShader='attribute float kind; varying float k; varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;k=kind;');
 s.fragmentShader=`varying float k; varying vec3 wp; uniform sampler2D doors; uniform sampler2D lightWalk; uniform sampler2D furn; uniform float showGear; uniform vec4 plLight; uniform vec4 plZone; uniform vec3 activeBeds; uniform float pirLevels[${zones.length}];
 float grain(vec2 p){vec3 t=fract(vec3(p.xyx)*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(wp.x>51.52&&wp.x<66.0&&wp.y>5.8&&wp.y<42.8)discard;if(wp.z>.095&&wp.z<2.64&&wp.y>18.96&&wp.y<21.65&&(abs(wp.x-30.16)<1.04||abs(wp.x-32.77)<1.04))discard;if(wp.z>.10&&wp.z<(wp.y<2.4?2.64:wp.x>51.0?2.78:2.15)&&texture2D(doors,wp.xy/vec2(54.,46.)).r>.5)discard;vec3 wn=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec2 uvw=wn.z>.6?wp.xy:vec2(wn.x>.6?wp.y:wp.x,wp.z);
 float noise=grain(floor(uvw*250.));
 diffuseColor.rgb*=.93+.14*noise;
 if(k>.5&&k<1.5){
 vec2 plank=uvw/vec2(1.38,.192);plank.x+=grain(vec2(floor(plank.y)))*8.;
 vec2 edge=min(fract(plank),1.-fract(plank));
 diffuseColor.rgb*=(.82+.3*grain(floor(plank))+.04*sin(plank.y*160.+sin(plank.x*6.)*2.))*(.76+.24*smoothstep(0.,.002,min(edge.x*1.38,edge.y*.192)));
 }
 if(k>1.5&&k<2.5){vec2 brick=uvw/vec2(.25,.072);brick.x+=mod(floor(brick.y),2.)*.5;
 vec2 edge=min(fract(brick),1.-fract(brick));diffuseColor.rgb=mix(vec3(.35),diffuseColor.rgb*(.58+.71*grain(floor(brick))),smoothstep(.002,.006,min(edge.x*.25,edge.y*.072)));}
 if(k>2.5&&k<3.5){diffuseColor.rgb+=vec3(.022)*step(.966,noise);}
 `).replace('#include <opaque_fragment>',`
 vec2 coord=wp.xy/vec2(54.,46.);
 vec3 l=texture2D(lightWalk,coord).rgb;
 float floorFade=1.-smoothstep(.09,.9,wp.z);
 float occ=mix(1.,l.g,floorFade)*mix(1.,texture2D(furn,coord).r,showGear*floorFade);
 float daylight=exp(-max(0.,wp.y-3.)*.27)+.62*exp(-max(0.,wp.x-1.)*.25);
 outgoingLight*=occ*(vec3(.63,.64,.68)+vec3(1.05,.93,.78)*l.b+vec3(.54,.66,.82)*daylight);
 float zone=1.-smoothstep(32.,34.,wp.x)*(1.-smoothstep(25.,27.,wp.y));
 bool courseRoom=wp.x<12.1&&wp.y>13.3&&wp.y<21.65;
 bool men=wp.x>39.65&&wp.x<48.8&&wp.y>10.7&&wp.y<17.2;
 float mainLine=wp.y>25.0?plLight.x:plLight.y;
 float localOn=courseRoom?plZone.y:(men?plZone.z:1.);
 float general=courseRoom||men?localOn:clamp(.72*mainLine+.28*plLight.z+.5*plZone.x,0.,1.);
 float pirLight=-1.;
 ${pirShader}
 if(pirLight>=0.){general=pirLight;localOn=pirLight;mainLine=pirLight;}
 outgoingLight*=mix(.046+.07*daylight,1.,general);
 float tint=.5+.5*sin(wp.x*.48+wp.y*.25);
 vec3 neon=mix(vec3(.12,.045,.86),vec3(.95,.035,.08),smoothstep(.27,.73,tint));
 float stripe=pow(.5+.5*cos(wp.y*1.59),5.);
 outgoingLight+=localOn*plLight.z*zone*neon*(.013+.16*smoothstep(2.5,3.9,wp.z)*(.16+stripe)+.036*floorFade*stripe);
 if(wp.x>34.0&&wp.x<37.67&&wp.y>8.17&&wp.y<14.85){
 float lightBed=exp(-2.8*abs(wp.x-35.6)-2.*abs(wp.z-.83));
 outgoingLight+=(wp.y<11.38?activeBeds.x:wp.y<14.55?activeBeds.y:0.)*(vec3(.65,.024,.32)*lightBed+vec3(.09,.03,.14)*smoothstep(1.,3.,wp.z));
 }
 if(k>3.5&&k<4.5)outgoingLight=mix(vec3(.026),vec3(2.8,2.55,2.2),courseRoom||men?localOn:mainLine);
 if(k>4.5&&k<5.5)outgoingLight=mix(vec3(.035),vec3(1.3,.13,.82),wp.y<11.38?activeBeds.x:activeBeds.y);
 if(wp.x>34.15&&wp.x<35.35&&wp.y>15.1&&wp.y<17.4&&wp.z>.35&&wp.z<.68)
  outgoingLight+=activeBeds.z*vec3(.02,.43,.54);
 if(k>5.5)outgoingLight=mix(vec3(.025),vec3(1.65,1.52,1.27),(pirLight>=0.?pirLight:plLight.w*localOn));
 #include <opaque_fragment>`);
 };
 return m
}
const mats=[],equipmentLayer=new T.Group();
function make(g,b){
 // cf8.bin – 21 alte Lautsprecher einschliesslich Seilen und Haltern. Elementnummern beibehalten.
 const isOldSpeaker=id=>id>=1277&&id<=1297||id>=1644&&id<=1662||id>=2050&&id<=2068||id>=2539&&id<=2559||id>=2684&&id<=2704||id===3445||id===3446||id===3849||id===3850;
 const head=new Uint32Array(b,0,2),pos=new Float32Array(head[0]*3),idx=new Uint32Array(head[1]*3),color=new Uint8Array(pos.length),ends=[];
 let j=8,k=0,m=0;const types=new Float32Array(head[0]),glass=[],elIndex=g===8?new Uint16Array(head[0]):null;
 while(j<b.byteLength){
  const [n,ni,nc]=new Uint32Array(b,j,3),[x,y,z,s,t,u]=new Float32Array(b,j+12,6);j+=36;
  const q=new Uint16Array(b,j,n*3);j+=n*6;const ix=new Uint16Array(b,j,ni);j+=ni*2;if(j%4)j+=2;
  for(let i=0;i<nc;i++){
   const a=new Float32Array(b,j,12),rgba=new Uint8Array(b,j+48,4);j+=52;
   const shade=.69+.31*(rgba[0]+rgba[1]+rgba[2])/765;
   const name=labels[g][ends.length],base=new T.Color(finish(g,name)).multiplyScalar(shade);
   let type=/vinyl/i.test(name)?1:/brick/i.test(name)?2:/Belco Sport/i.test(name)?3:0;
   if(g===11&&(ends.length===1897||ends.length===1898))type=5;
   const start=k/3;if(elIndex)elIndex.fill(ends.length,start,start+n);
   const id=ends.length;if(g===11&&id===4059)movable.push({id,pos,start,n});if(g===8&&((id>=3744&&id<=3753)||(id>=3761&&id<=3765)||id===3775)){m+=ni;k+=n*3;ends.push(0);continue}
   if(/^Glas$/.test(name)){for(let h=0;h<ni;h++)glass.push(ix[h]+start);m+=ni}else for(let h=0;h<ni;h++)idx[m++]=ix[h]+k/3;
   if(g===8&&isOldSpeaker(id))idx.fill(0,m-ni,m);
   if(g===13&&id>=266&&id<=271)idx.fill(0,m-ni,m);
   if(g===11&&(stationParts(ends.length)||id===4052||id===4053))idx.fill(0,m-ni,m);
   // Nur die Beschriftungen auf dem Lounge-Boden ausblenden.
   if(g===10&&(ends.length===3153||(ends.length>=3279&&ends.length<=3282)||ends.length===3154||(ends.length>=3439&&ends.length<=3443)))idx.fill(0,m-ni,m);
   const shift=g===8?shifts.get(ends.length):null,shelf=g===11&&[4172,4183].includes(ends.length),side=g===11&&[4159,4173].includes(ends.length);ends.push(m/3);
   for(let h=0;h<n*3;h+=3){
    const X=q[h]*s+x,Y=q[h+1]*t+y,Z=q[h+2]*u+z;
    for(let l=0;l<12;l+=4)pos[k++]=a[l]*X+a[l+1]*Y+a[l+2]*Z+a[l+3];
    if(shift){pos[k-3]+=shift[0];pos[k-2]+=shift[1];pos[k-1]+=shift[2]}if(shelf)pos[k-1]-=.05;if(side)pos[k-1]=.312+(pos[k-1]-.312)*(.572/.622);color[k-3]=base.r*255;color[k-2]=base.g*255;color[k-1]=base.b*255
   }
   if(g===11&&[1893,1894,1895,1896,1897,1898].includes(id)){
    const rest=pos.slice(start*3,k);
    canopies.push({i:(id-1893)%2,start:start*3,rest,angle:0})
   }
   if(g===8&&name==='Teil'){
    let lo=Infinity,hi=-Infinity;for(let t=start;t<k/3;t++){lo=Math.min(lo,pos[3*t+2]);hi=Math.max(hi,pos[3*t+2])}
    if(lo>2.5&&lo<3&&hi-lo>.08&&hi-lo<.105)type=4
   }
   if(g===8&&/Wand_Lichtleiste/.test(name))type=6;types.fill(type,start,k/3)
  }
 }
 if(k!==pos.length||m!==idx.length||ends.length!==labels[g].length)throw Error('Modellprüfung '+g);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(color,3,true));geo.setIndex(new T.BufferAttribute(idx,1));finishRoom(g,geo,ends,scene,g===11?equipmentLayer:null,null);

 if(g===11){
  for(const m of movable)m.attr=geo.attributes.position;
  for(const h of canopies)h.attr=geo.attributes.position
 }
 geo.setAttribute('kind',new T.BufferAttribute(types,1));
 const mat=material();if(g===10){mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-3}mats.push(mat);// Give the camera smaller batches to cull behind the visitor.
 const tiles=new Map();
 for(let a=0;a<idx.length;a+=3){
  const ii=idx[a]*3;
  // Keep electrical inserts from the furniture model pickable.
  const cell=g===11&&a>=ends[4048]*3&&a<ends[4049]*3&&labels[g][4049].includes('Janus')?'socket':idx.length<40000?0:Math.floor(pos[ii]/8)+100*Math.floor(pos[ii+1]/8);
  if(!tiles.has(cell))tiles.set(cell,[]);
  tiles.get(cell).push(idx[a],idx[a+1],idx[a+2])
 }
 for(const [key,indices] of tiles){
  const tile=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(geo.attributes))tile.setAttribute(name,attr);
  tile.setIndex(indices);
  const box=new T.Box3(),pt=new T.Vector3();
  for(const i of indices)box.expandByPoint(pt.fromArray(pos,i*3));
  tile.boundingSphere=box.getBoundingSphere(new T.Sphere());
  const obj=new T.Mesh(tile,mat);if(g===6)oldAV.push(obj);obj.userData.g=g;obj.userData.bim=true;obj.userData.elIndex=elIndex;obj.receiveShadow=true;(g===11&&key!=="socket"?equipmentLayer:scene).add(obj)
 }
 if(glass.length){const panes=new T.BufferGeometry();panes.setAttribute('position',geo.attributes.position);panes.setIndex(glass);
 const glassMat=new T.MeshBasicMaterial({color:0x8cc4db,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
 glassMat.onBeforeCompile=s=>{s.uniforms.doors={value:doors};s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');s.fragmentShader='varying vec3 wp;uniform sampler2D doors;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(wp.x>51.52&&wp.x<66.0&&wp.y>5.8&&wp.y<42.8)discard;if(wp.z>.095&&wp.z<2.64&&wp.y>18.96&&wp.y<21.65&&(abs(wp.x-30.16)<1.04||abs(wp.x-32.77)<1.04))discard;if(wp.z>.10&&wp.z<(wp.y<2.4?2.64:wp.x>51.0?2.78:2.15)&&texture2D(doors,wp.xy/vec2(54.,46.)).r>.5)discard;')};
 const glassObj=new T.Mesh(panes,glassMat);glassObj.userData.bim=true;glassObj.userData.g=g;(g===11?equipmentLayer:scene).add(glassObj)}
}
async function init(){
 gl=new T.WebGLRenderer({canvas:world,antialias:true});gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.55;cam.up.set(0,0,1);size();gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
 scene.background=new T.Color(0xd6e4ef);scene.fog=new T.FogExp2(0xc4ccd1,.009);
 const hemi=new T.HemisphereLight(0xfff5e9,0xc6d4e1,2.35);hemi.position.set(0,0,1);scene.add(hemi);
 for(const [x,y,z,l,c] of [[-6,-9,8,1.85,0xfff1dc],[4,6,3,.99,0xdbeafa]]){const d=new T.DirectionalLight(c,l);d.position.set(x+26,y+23,z+32);d.target.position.set(26,23,0);scene.add(d,d.target);if(x<0){d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.5,far:75});d.shadow.camera.updateProjectionMatrix();d.shadow.normalBias=.025;d.shadow.bias=-.0004}}
 const img=new Image();img.src='raum.png';await img.decode();floorMap.width=1296;floorMap.height=1104;
 const p=floorMap.getContext('2d');p.drawImage(img,0,0);data=p.getImageData(0,0,1296,1104).data;// The older navigation mask cut across the continuous turf surface.
 for(let j=108;j<=154;j++)for(let i=215;i<=465;i++)data[4*(j*1296+i)]=255;
 sprintLane(scene);
 texture=new T.CanvasTexture(floorMap);texture.flipY=false;
 scene.add(equipmentLayer);const machine=stations(equipmentLayer,null,null,null,()=>{dirty=true});furnish(equipmentLayer);gear=equipment(T,scene);const sh=document.createElement('canvas');sh.width=1296;sh.height=1104;const sc=sh.getContext('2d');sc.fillStyle='white';sc.fillRect(0,0,1296,1104);
 for(const q of gear.boxes){sc.save();sc.translate(q.x*24,q.y*24);sc.rotate(Math.atan2(q.s,q.c));sc.filter='blur(6px)';sc.fillStyle='#555';sc.fillRect(-q.w*24,-q.h*24,q.w*48,q.h*48);sc.restore()}
 shadow=new T.CanvasTexture(sh);shadow.flipY=false;
 doors=await new T.TextureLoader().loadAsync('tueren.png');doors.flipY=false;doors.magFilter=doors.minFilter=T.NearestFilter;doors.generateMipmaps=false;
 toolsInit();buildDoors();await cabinet();
 try{
  const art=await wallArt(T,scene,gl);
  $('murals').onchange=e=>{art.visible=e.target.checked;dirty=true}
 }catch(e){console.warn(e);$('murals').disabled=true;say('Wandbilder konnten nicht geladen werden')}
 studio(equipmentLayer,scene.getObjectByName('Wandbilder')||scene,null,()=>dirty=true);
 water=sanitation(scene,null,{draw:()=>dirty=true,say,where:()=>[x,y,yaw,!measureOn&&$('panel').hidden&&!document.querySelector('dialog[open]')]});
 labels=JSON.parse(new TextDecoder().decode(await read('labels')));
 await Promise.all([0,4,5,6,7,8,9,10,11,12,13,14,15].map(async g=>{make(g,await read('cf'+g));document.querySelector('progress').value++}));
 window.addEventListener('bookopen',stop);audioInfo=window.makeAudio(T,scene,null,null,()=>{dirty=true});
 $('cross').onclick=()=>{stop();window.sectionList(x,y,back)};
 reflectScene=install(scene);pickLamp=lightingPanel($('lamps'),stop);
 locations.push(['Föhnplatz Herren · S11',42.6,11.18,.2],['Föhnplatz Damen · S17',42.6,23.45,Math.PI-.2],['Küche · S30 ohne Fronten',35.94,25.21,Math.PI],['G-002 · Kraftgeräte',26.54,31.55,1.09],['G-002 · Zirkel',25.1,10.02,0],['G-002 · Hantelbänke',45.6,36.8,1.68],['G-002 · Ski-Ergometer',23.7,5.45,Math.PI]);
 locations.push(['Selecta · Lounge',45.229,5.28,0],['Sprintrasen · 10 m',20.42,5.446,-Math.PI/2]);
 liftControl=vorraum(scene,null,null,()=>dirty=true,say,()=>[x,y]);
 const tours={
  bmz:['BMZ · 010095 bei Lift A3',53.29,15.01,Math.PI/2,-.19],
  foyer:['Vorraum 010095 · EG schematisch',53.55,17.78,2.57,-.13],
  horn:['Horn · Eingang 010095',63.61,19.08,Math.PI/2,.36],
  lift:['Lifte A1 – A3',58.09,20.66,Math.PI,-.05],
  lift4:['Lift A4 und Nebenlift',30.16,16.43,0,-.05],
  lift16:['Lift A16',58.24,33.62,Math.PI,-.13],
  lift7:['Lift A7',13.10,38.58,0,-.12],
  treppe3:['Treppe 3 · EG',7.5,33.48,0,.17],
  treppe5:['Treppe 5 · HFM699',-1.21,8.25,-Math.PI/2,-.18],
  treppe11:['Treppe 11 · HFM698',4,7.82,Math.PI,-.16],
  treppe:['Treppe 1 · EG',57.75,19.51,0,-.1],
  buero:['Büro 010034',58.39,34.87,0,-.08],
  buero55:['Büro 010055',63.45,33.44,0,-.12],
  buero109:['Büro 010109',55.4,11.48,1.96,-.16],
  wcvor:['WC · Korridor 010035',53.51,29.1,Math.PI/2,-.11],
  trockner:['Handtrockner · WC Herren',45.34,14.18,Math.PI,-.68],
  trocknerd:['Handtrockner · WC Damen',45.34,20.47,0,-.68],
  trocknerg:['Handtrockner · Garderobe Herren',44.74,11.53,0,-.68],
  trocknergd:['Handtrockner · Garderobe Damen',44.74,23.10,Math.PI,-.68],
  hs:['Wandbild · HS',48.21,31.23,Math.PI/2,.025],
  kraftbild:['Wandbild · Kraft',26.44,20.65,Math.PI/2,0],
  fitnessbild:['Wandbild · Fitness',31.8,24.35,Math.PI/2,0],
  zirkelbild:['Wandbild · Zirkel',16.32,17.16,-Math.PI/2,0],
  kursbild:['Wandbild · Kurs',9.43,17.63,Math.PI/2,.12],
  massagebild:['Wandbild · Massage',36.25,16.02,-Math.PI/2,-.2],
  raumteiler:['Lounge · Raumteiler',35.58,4.92,1.78,-.19],
  abfall:['Lounge · Abfallmöbel',41.73,5.75,0,-.55],
  handmelder:['Handmelder · Eingang',28.53,3.11,-1.68,-.22],
  solarium1:['Solarium 1 · Badge',36.88,9.6,-1.59,-.35],
  solarium2:['Solarium 2 · Badge',36.88,12.8,-1.56,-.35],
  empfang:['Empfang · Theke',29.52,5.18,.51,-.16],
  lavabo:['Lavabo · WC Herren',44.54,14.36,Math.PI,-.39],
  lavabodamen:['Lavabo · WC Damen',44.54,20.27,0,-.39],
  garderobeh:['Lavabo · Garderobe Herren',45.54,11.39,0,-.39],
  garderobed:['Lavabo · Garderobe Damen',45.54,23.24,Math.PI,-.39],
  lavaboiv:['Lavabo · barrierefrei',40.26,15.745,Math.PI/2,-.43],
  putzbecken:['Ausguss · Putzraum',42.02,18.977,Math.PI/2,-.41],
  bodenlinien:['Kraftgeräte · Bodenlinien',43.16,37.48,Math.PI,-.53],
  spuele:['Spüle · Küche',36.53,23.52,Math.PI,-.47],
  navolta:['Navolta · Trainingsbereich',32.48,13.66,3.035,-.036],circle:['Zirkel · Trinkflaschen',24.16,15.55,2.405,-.43],dusche:['Dusche Herren · Armatur',49.163,15.15,0,-.13],duschedamen:['Dusche Damen · Armatur',49.163,19.30,Math.PI,-.13],wc:['WC Herren · Spülung',44.818,15.72,0,-.94],wcdamen:['WC Damen · Spülung',44.818,18.76,Math.PI,-.94],wciv:['WC barrierefrei · Spülung',40.88,15.72,.15,-.76]};
 const tourStart=locations.length;
 locations.push(...Object.values(tours));
 for(const [i,[name]] of locations.entries())$('place').add(new Option(name,i));
 $('place').add(new Option('Freie Position',''));$('place').lastChild.disabled=true;
 electro=electrical({scene,canvas:world,cam,walk:true,alarmAction:d=>{electro.close();bma.show(d)},simulation:()=>plc,switchAction:id=>id.startsWith('A')?(electro.close(),badges.present(id,true)):plc.click(id),draw:()=>{dirty=true},measuring:()=>measureOn,visible:()=>true,stop:()=>{stop();$('panel').hidden=true;if(measureOn)setMeasure(false)},focus:(pos,d)=>{viewDetector({pos,normal:d.normal??d.face?.[3],btn:{title:d.id+' · '+d.title}});if(d.id==='PIR1'||d.id==='SD35'){detailX=x;detailY=y;inspectZ=pos.z+.06;pitch=Math.atan2(-.06,Math.hypot(pos.x-x,pos.y-y))}if(d.station){stationMode(d.station);detailX=x;detailY=y;inspectZ=.49;pitch=Math.atan2(pos.z-inspectZ,Math.hypot(pos.x-x,pos.y-y))}}});
 const cutRoom=[0,4,4,3,3,2,2,2,2,2,18,27,17,17,16,12,13,28,15,14,22,11,11,5,11,11,6,6,9,10,10,0,0,22,22,22,22,0,20,20,23,21,21,23,23,23,23,23,22];
 miniMap();spawn(/^S([1-9]|[1-3]\d|4[0-8])$/.test(back)?cutRoom[+back.slice(1)]:back==='technik'?9:back==='eingang'?1:back==='wandbilder'?24:back==='cardiobild'?25:back==='loungebild'?26:Object.hasOwn(tours,back)?tourStart+Object.keys(tours).indexOf(back):back==='rasen'?tourStart-1:back==='selecta'?tourStart-2:back==='wellness'?7:0);input();
 detailNav=navigation($('place'),true,([a,b,z,u,v,h],title,s)=>{
  let best,score=Infinity;
  for(let j=-18;j<=18;j++)for(let k=-18;k<=18;k++){
   const X=a+j*.09,Y=b+k*.09,cost=j*j+k*k;
   if(cost>=score||!free(X,Y))continue;
   best=[X,Y];score=cost
  }
  if(!best){say('Kein freier Standplatz · Geräte ausblenden');return false}
  stop();electro.close();if(measureOn)setMeasure(false);$('panel').hidden=true;
  [detailX,detailY]=best;jump(detailX,detailY,Math.atan2(u-detailX,v-detailY));
  inspectZ=s===3&&title.startsWith('Anschlüsse')?z:0;
  pitch=Math.atan2(h-(inspectZ||.07+Number($('eye').value)),Math.hypot(u-detailX,v-detailY));
  stationMode(title.startsWith('Anschlüsse links')?1:title.startsWith('Anschlüsse rechts')?2:0);kitchenView(title.includes('ohne Fronten'));electro.section(s);say('S'+s+' · '+title);dirty=true
 });
 if(/^S([1-9]|[1-3]\d|4[0-8])$/.test(back))detailNav.show(detailIndex(+back.slice(1)));
 function visit(view){
  stop();electro.close();if(measureOn)setMeasure(false);$('panel').hidden=true;kitchenView(false);
  const [a,b,u,v,h]=view==='rear'?[7,17.63,2.54,17.63,2.66]:view==='rail'?[7,17.63,8.85,16.20,3.47]:[5.5,17.63,11.75,17.63,2.44];
  if(jump(a,b,Math.atan2(u-a,v-b))){pitch=Math.atan2(h-.07-Number($('eye').value),Math.hypot(u-a,v-b));$('place').value='';say(view==='rail'?'Lichtseile · schematisch':'Kursraum · Audio')}
 }
 dim=ruler(marks,$('reading'),cam,()=>{dirty=true});emergency(scene,null,null,()=>{dirty=true});courseInfo=course({scene,original:oldAV,move:visit,stop,draw:()=>{dirty=true}});
 pirChanged(0,false);
 const indicator=new T.Group();equipmentLayer.add(indicator);
 const strip=new T.Mesh(new T.BoxGeometry(.022,.25,.028),new T.MeshBasicMaterial({color:0x14fff1}));indicator.add(strip);
 const massageLamp=new T.Mesh(new T.BoxGeometry(.04,1.99,.023),new T.MeshBasicMaterial({color:0x04deca}));massageLamp.position.set(35.24,16.25,.59);indicator.add(massageLamp);
 indicator.visible=false;
 const statusEl=document.createElement('button');statusEl.id='bedControl';document.body.append(statusEl);statusEl.hidden=true;
 statusEl.style.cssText='position:fixed;left:50%;top:25%;transform:translateX(-50%);padding:8px 13px;background:#10283de8;color:white;border-radius:8px;pointer-events:auto;font:bold 13px system-ui;z-index:4;white-space:nowrap;max-width:97vw';
 let bedTime=performance.now(),nearBed=null;
 statusEl.onclick=()=>{if(nearBed)badges.open(nearBed.id)};
 function beds(now){
  const dt=Math.max(0,Math.min(.25,(now-bedTime)/1000));bedTime=now;
  for(const h of canopies){
   const target=units[h.i].until?1:0;
   if(h.angle===target)continue;
   h.angle+=Math.sign(target-h.angle)*Math.min(Math.abs(target-h.angle),dt*.8);
   const a=.435*h.angle*h.angle*(3-2*h.angle),c=Math.cos(a),s=Math.sin(a);
   const p=h.attr.array;
   for(let k=0;k<h.rest.length;k+=3){
    if(h.rest[k+2]<1.08)continue;
    const dx=h.rest[k]-34.56,dz=h.rest[k+2]-1.215;
    p[h.start+k]=34.56+c*dx+s*dz;p[h.start+k+2]=1.215-s*dx+c*dz
   }
   h.attr.addUpdateRange?.(h.start,h.rest.length);h.attr.needsUpdate=true;dirty=true
  }
  sessions.tick(now);
  const current=x>34.08&&x<37.65&&y>8.13&&y<17.48?units[y<11.38?0:y<14.56?1:2]:null;
  nearBed=current;statusEl.hidden=!current||measureOn||!equipmentLayer.visible||!$('badge45')?.hidden;
  if(current){const label=current.name+' · '+(current.until?'Ein · '+Math.max(0,Math.ceil((current.until-now)/1000))+' s · Bedienen':'Badge · Start');if(statusEl.textContent!==label)statusEl.textContent=label}
  indicator.visible=!!units[2].until;
  if(indicator.visible){const v=16.24+.84*Math.sin(now*.0027);if(!strip.position.x||Math.abs(v-strip.position.y)>.014){strip.position.set(35.258,v,.49);dirty=true}}
 }
 updateBeds=beds;
 plc=simulation({sessions,seeBed:d=>badges.viewBed(d),deskAction:id=>desk.action(id),pirChanged,visitPir:i=>{
   stop();if(measureOn)setMeasure(false);$('panel').hidden=true;
   const id=zones[i][1];
   if(id>=0)spawn(id);
   else if(jump(15.8,40,Math.PI/2))$('place').value='';
 },apply:switchLight,say,stop,go:d=>{
   stop();electro.close();if(measureOn)setMeasure(false);
   const pos=new T.Vector3(...d.xyz);
   viewDetector({pos,normal:d.normal??d.face?.[3],btn:{title:d.id+' · '+d.title}});
   detailX=x;detailY=y;inspectZ=pos.z+.035;pitch=Math.atan2(-.035,Math.hypot(pos.x-x,pos.y-y));dirty=true
 }});
 desk=reception({speakers:audioInfo.points,pose:()=>[x,y,inspectZ||.07+Number($('eye').value),yaw],turnView:()=>{
  stop();electro.close();$('panel').hidden=true;if(measureOn)setMeasure(false);
  if(jump(30.98,6.178,Math.PI/2)){pitch=-.54;$('place').value=''}
 },gateView:()=>{
  stop();electro.close();$('panel').hidden=true;if(measureOn)setMeasure(false);
  if(jump(30.16,6.04,-Math.PI/2)){pitch=-.34;$('place').value=''}
 },controls:()=>{detailNav.show(7);electro.close()},equipmentLayer,scene,plc,movable,stop,say,draw:()=>dirty=true,where:()=>[x,y],visit:()=>{
  stop();electro.close();if(measureOn)setMeasure(false);$('panel').hidden=true;
  if(jump(31.32,8.53,0)){pitch=-.16;$('place').value=''}
 }});
 vending=snackShop(machine,{
  focus:()=>{stop();badges.close();electro.close();$('panel').hidden=true;
   if(!equipmentLayer.visible)document.querySelector('.toggleEquipment').click();
   if(jump(45.229,innerWidth<innerHeight?5.42:5.70,0)){
    pitch=Math.atan2(.935-.07-Number($('eye').value),7.1-y);$('place').value=locations.findIndex(a=>a[0]==='Selecta · Lounge')
   }
  },away:()=>!equipmentLayer.visible||measureOn||Math.hypot(x-45.229,y-5.55)>.65||Math.cos(yaw)<.62,
  electrical:()=>electro.open(machine.sd),badge:()=>badges.present('A8'),draw:()=>dirty=true,log:t=>plc.log(t)
 });
 badges=badgeSystem({vending,sessions,showLogic:()=>plc.show(5),scene:equipmentLayer,entries,stop,draw:()=>{dirty=true},log:t=>plc.log(t),grant:()=>desk.grant(),
  enabled:()=>equipmentLayer.visible&&!measureOn&&$('panel').hidden&&!document.querySelector('dialog[open]'),
  where:()=>[x,y,yaw],showGear:()=>{if(!equipmentLayer.visible)document.querySelector('.toggleEquipment').click()},
  showDoor:d=>{if(!d.open)toggleDoor(d,true)},
  go:(a,b,u,v,h)=>{
   stop();electro.close();if(measureOn)setMeasure(false);$('panel').hidden=true;
   let best,score=Infinity;
   for(let j=-16;j<=16;j++)for(let k=-16;k<=16;k++){
    const X=a+j*.075,Y=b+k*.075,cost=j*j+k*k;
    if(cost<score&&free(X,Y)){best=[X,Y];score=cost}
   }
   if(best&&jump(...best,Math.atan2(u-best[0],v-best[1]))){pitch=Math.atan2(h-.07-Number($('eye').value),Math.hypot(u-x,v-y));$('place').value=''}
  }
 });
 for(const id of ['keysDesk','theke','electric','meter','spsBtn'])$(id).addEventListener('click',badges.close,true);
 if(back==='selecta')vending.open();
 if(back==='solarium1'||back==='solarium2')badges.open(back==='solarium1'?'A6':'A5');
 if(back==='wellness')badges.open('A6');if(back==='badge')badges.open('A2');
 if(back==='drehkreuz')desk.controls();if(back==='schalter')desk.controls();if(back==='fenster')desk.windows();if(back==='wand')$('leave').click();
 if(back==='theke'||back==='raumklang')desk.open();if(back==='raumklang')document.getElementById('musicToggle').click();
 if(back==='pir'){spawn(10);plc.show(4)}
 if(back==='sps'){spawn(30);plc.show()}
 if(back==='training')spawn(30);if(back==='cardio')spawn(20);
 if(back==='kursraum')visit('front');
 bma=alarm(scene,{entrance:()=>{if(measureOn)setMeasure(false);$('panel').hidden=true;spawn(tourStart)},draw:()=>dirty=true,stop,log:t=>plc.log(t),say,focus:(pos,title,normal)=>{
  stop();badges.close();electro.close();if(measureOn)setMeasure(false);inspectZ=0;
  viewDetector({pos,normal,btn:{title}})
 }});
 installation(scene,back,()=>dirty=true,(pos,title,entry,rail)=>{
  stop();badges.close();electro.close();if(measureOn)setMeasure(false);inspectZ=0;viewDetector({pos,normal:rail?rail.angle*2/Math.PI:entry?.normal,btn:{title}})
 });
 if(back==='light')$('lamps').click();if(back==='bma'){spawn(tourStart);bma.show()}
 if(back==='linien'){spawn(tourStart);bma.routes()}
 if(back==='brandmelder')viewDetector(detectors[1]);if(back==='messen')setMeasure(true);if(back==='fwlp')electro.fw();
 if(back==='PIR1'){$('back').href='modell.html#PIR1';electro.kitchenPIR()}$('wait').hidden=true;requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);$('loading').textContent='Rundgang konnte nicht starten. Bitte WebGL 2 und Internetverbindung prüfen.'})
