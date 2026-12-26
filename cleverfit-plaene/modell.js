import {installation} from './installation.js';
import {vorraum,shaft} from './vorraum.js';let liftControl;
import {modelTarget} from './alarmziel.js';
import {items as fireDevices} from './elektropunkte.js';
import {centrale,manualPoint} from './zentrale.js';
import {wallArt} from './wandbilder.js';
import {studio,planter} from './studio.js';
import {sanitation} from './wasser.js';
import {sprintLane} from './rasen.js';
import {facade,bays,bayName} from './fenster.js';
import {switchboard} from './sgk.js';
import {equipment} from './geraete.js';
import {ruler,emergency} from './messen.js?v=261207';
import {course} from './kurs.js';let courseInfo;const oldAV=[];
import {stations,stationMode,stationParts} from './getraenke.js';
import {furnish,inLounge} from './lounge.js';
import {navigation,detailIndex} from './details.js';let detailNav;
import {install,shifts,finishRoom,kitchenView} from './ausbau.js';let reflectScene,audioInfo;
import {electrical} from './elektro.js';let electro;
import * as T from './three.js';
import {OrbitControls} from './orbit.js';
const el=id=>document.getElementById(id),canvas=el('scene'),msg=el('result'),load=el('load'),id=location.hash.slice(1)||'map',store='cf3d-v1-'+id;
el('key').textContent=({suche:'Betriebsmittel',power:'Apparateplan',map:'Übersicht',cuts:'Schnitte',light:'Beleuchtung',fwlp:'FWLP',situation:'Situation',bsp:'Brandschutz',uv:'Schema'})[id]||(id.startsWith('uv')?'Schema '+id.slice(2):id);
el('back').href='./#'+encodeURIComponent(id==='cuts'||id==='suche'?'map':id);if(/^L[0-9]+$/.test(id))el('key').textContent='Beleuchtung';
if(parent!==window)el('back').onclick=e=>{e.preventDefault();parent.postMessage('cf-close',location.origin)};
const names=['Elektrotrassen','Kernbohrungen','Bestand / UG','Einrichtung · CAD','Lüftung','Trockenbau','Abhängungen','Gebäudehülle','Elektro & Licht','Profile & Zubehör','Innenausbau','Garderoben','Sanitär','Ausstattung','Kälte','Decke'];
const colors=['#cd7029','#9249ac','#85939f','#334f63','#008cb2','#b3bec9','#835640','#95aabb','#ee8b14','#53748a','#c8b8a4','#819a8d','#087e76','#986e60','#7e63bd','#92a9ba'];
const presets=[[0,1,3,4,5,6,7,8,9,10,11,12,13,14],[0,5,7,8],[0,1,4,5,7,8,12,14],[3,5,6,7,9,10,11,13],[0,3,5,7,8,9,10,11,13]];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.035,700),groups=names.map(()=>new T.Group()),meshes=[],boxes=[];
let boardOnly=false,boardGroup;
let gl,controls,labels,ready=false,measure=false,pts=[],markers=new T.Group(),frame=0;
const v=(...a)=>new T.Vector3(...a),cut=new T.Plane(v(0,0,-1),100);
function draw(){if(boardGroup)boardGroup.visible=boardOnly||groups[8].visible;if(!frame)frame=requestAnimationFrame(()=>{frame=0;reflectScene?.(gl,camera);scene.userData.layoutTags?.(camera,gl.domElement.clientHeight);scene.userData.layoutAudio?.(camera);gl.render(scene,camera);paintLinks();electro?.paint()})}
function size(){let w=canvas.clientWidth,h=canvas.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();gl.setSize(w,h,false);draw()}
function fit(top=false){if(boardOnly){visibility(presets[0]);el("mode").selectedIndex=0}if(ready){el('furniture').hidden=true;electro.close()}detailNav?.reset();if(ready){kitchenView(false);stationMode()};
 const center=v(26,22,1.6),d=Math.max(31,34/Math.min(camera.aspect,1.5))/Math.tan(camera.fov*Math.PI/360);
 controls.target.copy(center);camera.position.copy(center).addScaledVector(top?v(0,-.0001,1):v(.28,-.76,1.1).normalize(),d);
 controls.update();draw()
}
async function read(file){
 const r=await fetch(file+'.bin');if(!r.ok)throw Error(file);
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function make(g,b){
 // cf8.bin – 21 alte Lautsprecher einschliesslich Seilen und Haltern. Elementnummern beibehalten.
 const isOldSpeaker=id=>id>=1277&&id<=1297||id>=1644&&id<=1662||id>=2050&&id<=2068||id>=2539&&id<=2559||id>=2684&&id<=2704||id===3445||id===3446||id===3849||id===3850;
 const head=new Uint32Array(b,0,2),pos=new Float32Array(head[0]*3),idx=new Uint32Array(head[1]*3),color=new Uint8Array(pos.length),ends=[];
 const panes=[];let j=8,k=0,m=0;
 while(j<b.byteLength){
  const [n,ni,nc]=new Uint32Array(b,j,3),[x,y,z,s,t,u]=new Float32Array(b,j+12,6);j+=36;
  const q=new Uint16Array(b,j,n*3);j+=n*6;const ix=new Uint16Array(b,j,ni);j+=ni*2;if(j%4)j+=2;
  for(let i=0;i<nc;i++){
   const a=new Float32Array(b,j,12),rgba=new Uint8Array(b,j+48,4);j+=52;
   const shade=.69+.31*(rgba[0]+rgba[1]+rgba[2])/765;
   const base=new T.Color(colors[g]).multiplyScalar(shade);
   for(let h=0;h<ni;h++)idx[m++]=ix[h]+k/3;
   if(g===7&&labels[g][ends.length]==='Glas'){panes.push(...idx.subarray(m-ni,m));idx.fill(0,m-ni,m)}
   if(g===8&&((ends.length>=3744&&ends.length<=3753)||(ends.length>=3761&&ends.length<=3765)||ends.length===3775))idx.fill(0,m-ni,m);
   if(g===8&&isOldSpeaker(ends.length))idx.fill(0,m-ni,m);
   if(g===11&&stationParts(ends.length))idx.fill(0,m-ni,m);
   // Nur die Beschriftungen auf dem Lounge-Boden ausblenden.
   if(g===10&&((ends.length>=3279&&ends.length<=3282)||ends.length===3154||(ends.length>=3439&&ends.length<=3443)))idx.fill(0,m-ni,m);
   const shift=g===8?shifts.get(ends.length):null,shelf=g===11&&[4172,4183].includes(ends.length),side=g===11&&[4159,4173].includes(ends.length);ends.push(m/3);
   for(let h=0;h<n*3;h+=3){
    const X=q[h]*s+x,Y=q[h+1]*t+y,Z=q[h+2]*u+z;
    for(let l=0;l<12;l+=4)pos[k++]=a[l]*X+a[l+1]*Y+a[l+2]*Z+a[l+3];
    if(shift){pos[k-3]+=shift[0];pos[k-2]+=shift[1];pos[k-1]+=shift[2]}if(shelf)pos[k-1]-=.05;if(side)pos[k-1]=.312+(pos[k-1]-.312)*(.572/.622);color[k-3]=base.r*255;color[k-2]=base.g*255;color[k-1]=base.b*255
   }
  }
 }
 if(k!==pos.length||m!==idx.length||ends.length!==labels[g].length)throw Error('Modellprüfung '+g);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(color,3,true));geo.setIndex(new T.BufferAttribute(idx,1));finishRoom(g,geo,ends,scene,groups[g],cut);
 if(g===7){
  const gl=new T.BufferGeometry();gl.setAttribute('position',geo.attributes.position);gl.setIndex(panes);
  const sheet=new T.Mesh(gl,new T.MeshBasicMaterial({color:0x96c4de,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide,clippingPlanes:[cut]}));
  sheet.userData={g,ends:[Infinity]};groups[g].add(sheet);meshes.push(sheet);const blinds=facade(groups[g],cut);
  const panel=document.createElement('dialog'),btn=document.createElement('button');btn.textContent='Storen';btn.id='sun44';el('gym32').after(btn);
  panel.style.cssText='width:min(360px,92vw);margin:auto;padding:18px;border:none;border-radius:14px;color:#0b304b;background:white;font:14px system-ui';
  panel.innerHTML='<b>Storen · Simulation</b><p>Die Belegung der Fenster ist eine Modellannahme.</p><select aria-label="Fenstergruppe" style="display:block;width:100%;background:#e5eff7;color:#133750;padding:9px"><option value="all">Alle Fenster</option><option value="B">S10 · Links · Lounge / Büro</option><option value="A">S11 · Rechts · Front / Seite</option>'+bays.map((_,i)=>'<option value="'+i+'">'+bayName(i)+'</option>').join('')+'</select><p><button>Auf</button> <button>Ab</button> <button>Schliessen</button></p>';
  document.body.append(panel);btn.onclick=()=>panel.showModal();
  const position=bays.map(()=>0);
  let handle=0;
  panel.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
   panel.close();if(k===2)return;
   boxes[7].checked=groups[7].visible=true;
   const key=panel.querySelector('select').value,start=performance.now(),from=position.slice();
   cancelAnimationFrame(handle);
   function frame(now){
    const t=Math.min(1,(now-start)/1500);
    blinds.forEach((fn,i)=>{if(key==='all'||key==='A'&&i<16||key==='B'&&i>=16||key===String(i)){position[i]=from[i]+(k-from[i])*t;fn(position[i])}});
    draw();if(t<1)handle=requestAnimationFrame(frame)
   }
   handle=requestAnimationFrame(frame)
  })
 }
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({flatShading:true,side:T.DoubleSide,vertexColors:true,roughness:.85,clippingPlanes:[cut]}));
 obj.material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wall57;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwall57=position;');
 s.fragmentShader='varying vec3 wall57;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(wall57.x>51.52&&wall57.y>5.8&&wall57.y<42.8||wall57.z>.095&&wall57.z<2.64&&wall57.y>18.96&&wall57.y<21.65&&(abs(wall57.x-30.16)<1.04||abs(wall57.x-32.77)<1.04)) discard;')
 };obj.userData.existing=true;
 if(g===6)oldAV.push(obj);obj.userData={g,ends,existing:true};meshes.push(obj);groups[g].add(obj)
}
const dim=ruler(markers,msg,camera,draw);
function resetMeasure(){dim.reset(measure)}
function syncGym(){
 const on=groups[3].visible,gym=groups[3].getObjectByName('gymCAD');
 if(gym)gym.visible=on;
 boxes[3].checked=on;
 const button=el('gym32');
 button.textContent=on?'Geräte ✓':'Geräte aus';
 button.setAttribute('aria-pressed',String(on));
 button.title='Geräte und Umrisse '+(on?'ausblenden':'einblenden');
 scene.userData.equipmentVisible=on;
 scene.userData.syncEquipment?.()
}
function visibility(ids){boardOnly=false;
 resetMeasure();groups.forEach((g,i)=>g.visible=boxes[i].checked=ids.includes(i));syncGym();draw()
}
function height(){
 const n=Number(el('cut').value);cut.constant=n===6?100:n;el('level').textContent=n===6?'Alle':n.toFixed(2)+' m';resetMeasure()
}
function tap(e){
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
 if(!measure&&!boardOnly&&scene.userData.pickDose?.(ray))return;
 const hits=ray.intersectObjects(boardOnly?boardGroup.children:meshes.filter(o=>o.visible&&o.parent.visible&&(!measure||!o.isSprite&&!o.userData.planLayer)),false).filter(h=>h.point.z<=cut.constant&&!(h.object.userData.existing&&(shaft(h.point)||h.point.x>51.52&&h.point.y>5.8&&h.point.y<42.8)));const hit=hits.find(h=>h.object.isSprite)||hits[0];
 if(!hit){msg.textContent='Auf eine sichtbare Bauteilfläche tippen';return}
 if(measure&&hit.object.userData.planName){dim.pick(hit,8,-1,hit.object.userData.planName);return}
 if(!measure&&hit.object.userData.planInfo){hit.object.userData.planInfo(hit.instanceId);return}
 if(!measure&&liftControl?.(hit.object.userData))return;
 if(!measure&&hit.object.userData.alarm?.id!=='HFM697'&&hit.object.userData.alarm){location.href='rundgang.html#'+(hit.point.y>30?'treppe3':hit.point.x<0?'treppe5':'treppe11');return}
 if(!measure&&hit.object.userData.horn){location.href='rundgang.html#horn';return}
 if(!measure&&(hit.object.userData.bmz||hit.object.userData.alarm)){
  location.href='rundgang.html#'+(hit.object.userData.bmz?'bmz':'handmelder');return
 }
 if(!measure&&hit.object.userData.sgk){window.showSGK();return}
 if(!measure&&(hit.object.userData.course||hit.object.userData.pendant)){courseInfo(hit);return}
 if(hit.object.userData.devices){
  const q=hit.object.userData.devices[hit.instanceId];
  if(measure)dim.pick(hit,3,-1,q.name);else electro.device(q);return
 }
 if(!measure&&hit.object.userData.snack){electro.open(hit.object.userData.snack);return}
 if(!measure&&hit.object.userData.station){detailNav.show(60+hit.object.userData.station);return}
 if(!measure&&hit.object.userData.audio){audioInfo(hit.object.userData.audio);return}
 if(!measure&&hit.object.userData.anchor){const a=hit.object.userData.anchor;msg.textContent=a.id+' · '+({NL:'Notleuchte',P:'Fluchtwegzeichen',W:'Exit-Würfel'}[a.type]);return}
 const {g,ends}=hit.object.userData,raw=hit.object.userData.water?hit.object.userData.water.label:hit.object.userData.turf?hit.object.userData.turf:hit.object.userData.snack?'Selecta · Snackautomat':hit.object.userData.sgk?'Standverteiler und Kabelweg':hit.object.userData.station?'Getränkestation · Darstellung nach Handbuch':hit.object.userData.lounge?.[hit.instanceId]||(hit.object.userData.mirror?'Spiegel':labels[g][ends.findIndex(i=>i>hit.faceIndex)]),part=(!raw||/product-|[0-9a-f]{16}|^Teil$/i.test(raw))?names[g]:raw;
 if(!measure&&hit.object.userData.mirror){window.cfBook(12);return}
 if(!measure&&g===8&&electro?.pick(hit.object.userData.appliance??ends.findIndex(i=>i>hit.faceIndex)))return;
 if(!measure&&g===8&&/^Stromschiene/i.test(raw)&&hit.point.z>2){
  const area=lighting.map((path,i)=>({n:i+1,d:new T.Box3().setFromPoints(path).distanceToPoint(hit.point)})).sort((a,b)=>a.d-b.d)[0];
  if(area.d<.55){activate('light',area.n);return}
 }
 if(!measure){msg.textContent=(names[g]===part?'':names[g]+' · ')+part+' · Z '+hit.point.z.toFixed(2)+' m';return}
 dim.pick(hit,g,ends.findIndex(i=>i>hit.faceIndex),part)
}
async function init(){
 gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false});gl.setPixelRatio(Math.min(devicePixelRatio,1.6));gl.setClearColor(0xeaf0f5);gl.localClippingEnabled=true;
 camera.up.set(0,0,1);camera.position.set(0,-20,40);controls=new OrbitControls(camera,canvas);controls.maxDistance=310;controls.minDistance=.2;controls.zoomToCursor=true;controls.screenSpacePanning=true;controls.addEventListener('change',draw);
 scene.add(...groups,markers,new T.HemisphereLight(0xffffff,0xd6deea,1.85));const light=new T.DirectionalLight(0xfff6e8,2.15);light.position.set(-18,-30,50);scene.add(light);
 size();new ResizeObserver(size).observe(canvas);fit();
 names.forEach((name,i)=>{
 const row=document.createElement('label');row.innerHTML='<input type="checkbox"><i style="background:'+colors[i]+'"></i>'+name;el('list').append(row);boxes.push(row.firstChild);
 row.firstChild.onchange=()=>{boardOnly=false;groups[i].visible=boxes[i].checked;if(i===3)syncGym();resetMeasure()}
 });
 for(const key of ['filter','close'])el(key).onclick=()=>el('layers').hidden=!el('layers').hidden;
 el('all').onclick=()=>visibility(names.map((_,i)=>i));el('none').onclick=()=>visibility([]);
 el('mode').onchange=()=>visibility(presets[el('mode').selectedIndex]);
 el('cut').oninput=height;el('reset').onclick=()=>fit();el('topView').onclick=()=>fit(true);
 el('measure').onclick=()=>{electro?.close();measure=!measure;el('links').hidden=measure;el('measure').classList.toggle('active',measure);el('clear').hidden=!measure;resetMeasure();el('measure').textContent=measure?'Beenden':'Messen';el('status').textContent=measure?'Zwei Punkte auf Bauteilflächen antippen · Für genaue Auswahl heranzoomen':'Drehen · Zoomen · Bauteil antippen'};
 el('clear').onclick=resetMeasure;
 let start;canvas.addEventListener('pointerdown',e=>{start=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null});
 canvas.addEventListener('pointermove',e=>{if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)start=null});
 canvas.addEventListener('pointerup',e=>{if(start&&ready)tap(e);start=null});
 const mode=['power','light'].includes(id)?1:0;el('mode').selectedIndex=mode;visibility(presets[mode]);
 if(/^S[0-9]+$/.test(id)){
  el("mode").selectedIndex=4;visibility(presets[4]);
  const line=points.filter(a=>a[0]===Number(id.slice(1)));
  if(line.length===2){
   const [[,x,y],[,a,b]]=line;
   const target=v((x+a)/80-8.3,59.8-(y+b)/80,1.6);
   const dist=Math.max(6,Math.hypot(x-a,y-b)/40+2)/Math.min(camera.aspect,1);
   controls.target.copy(target);camera.position.copy(target).addScaledVector(v(.08,-.52,1).normalize(),dist*1.55);controls.update();
   el('status').textContent=id+' · Bereich der Schnittlinie (ungefähr) · Einpassen zeigt das Gebäude'
  }
 }
 try{const s=JSON.parse(localStorage.getItem(store));if(s){camera.position.fromArray(s.eye);controls.target.fromArray(s.at);controls.update();visibility(s.layers);el('mode').selectedIndex=s.mode;el('cut').value=s.cut;height()}}catch{}
 el('save').onclick=()=>{try{localStorage.setItem(store,JSON.stringify({eye:camera.position.toArray(),at:controls.target.toArray(),layers:boxes.flatMap((o,i)=>o.checked?[i]:[]),mode:el('mode').selectedIndex,cut:el('cut').value}));msg.textContent='3D-Ansicht für diesen Plan im Browser gespeichert'}catch{msg.textContent='Speicher nicht verfügbar'}};
 labels=JSON.parse(new TextDecoder().decode(await read('labels')));
 let count=0;
 await Promise.all(names.map(async(_,g)=>{make(g,await read('cf'+g));load.textContent='Modell · '+(++count)+' / 16';draw()}));
 const buf=await read('lines');let j=0;
 for(const group of groups){
 const n=new Uint32Array(buf,j,1)[0];j+=4;if(!n)continue;
 const pos=Float32Array.from(new Int32Array(buf,j,n*3),x=>x/1000);j+=n*12;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
 if(group===groups[3]){
   const keep=[];for(let i=0;i<pos.length;i+=6){
    if(pos[i]>8.81&&pos[i]<12.62&&pos[i+1]>21.82&&pos[i+1]<22.78&&pos[i+2]<.11)continue;
    if(pos[i]>40.34&&pos[i]<47.82&&pos[i+1]>2.21&&pos[i+1]<5.82)continue;
    for(let j=0;j<6;j++)keep.push(pos[i+j])
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(keep,3))
  }
  group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x486478,clippingPlanes:[cut]})))
 }
 electro=electrical({scene,canvas,cam:camera,walk:false,draw,measuring:()=>measure,limit:()=>cut.constant,visible:()=>!kind&&(groups[8].visible||groups[3].visible),stop:()=>{if(kind)activate('');if(!groups[8].visible){groups[8].visible=boxes[8].checked=true}el('layers').hidden=true},focus:(p,d)=>{if(!p){el('cut').value=6;height();return}el('cut').value=Math.min(5.95,p.z+.38);height();controls.target.copy(p);const a=(d.normal??d.face?.[3])*Math.PI/2;camera.position.copy(p).add(Number.isFinite(a)&&d.face?.[3]!==4?(d.id==='PIR1'||d.id==='SD35'?v(-.66,0,.06):v(1.28*Math.sin(a),-1.28*Math.cos(a),.32)):d.ceiling?v(.5,-1,-1.25):v(.55,-1.05,2.65));controls.update();draw()}});
 liftControl=vorraum(groups[8],cut,meshes,draw,s=>msg.textContent=s);
 centrale(groups[8],cut,meshes);
 manualPoint(groups[8],fireDevices.find(d=>d.id==='HFM697'),cut,meshes);
 try{await wallArt(T,groups[11],gl,cut)}catch(err){console.warn(err)}
 studio(groups[11],groups[11],cut,draw);sanitation(groups[13],cut);
 sprintLane(groups[10],cut,meshes);const gym=equipment(T,groups[3],cut);
 meshes.push(...gym.group.children);
 // Never substitute the original line drawing for hidden machines.
 for(const line of groups[3].children)if(line.isLineSegments)line.visible=false;
 gym.group.name='gymCAD';syncGym();
 el('gym32').onclick=()=>{
  groups[3].visible=!groups[3].visible;
  syncGym();draw()
 };
 stations(scene,groups,meshes,cut,draw);furnish(groups[11],cut,meshes);
 reflectScene=install(scene,groups,meshes,cut);
 const sgk=await switchboard(scene,cut);boardGroup=sgk.group;meshes.push(...sgk.group.children);
 detailNav=navigation(el('vanity'),false,([x,y,z,u,w,h],title,s)=>{
  activate('');electro.close();el('mode').selectedIndex=4;visibility(s===3?[...presets[4],12]:[39,43,44,46,47].includes(s)?[...presets[4],6]:presets[4]);el('cut').value=6;height();
  stationMode(title.startsWith('Anschlüsse links')?1:title.startsWith('Anschlüsse rechts')?2:0);kitchenView(title.includes('ohne Fronten'));
  controls.target.set(u,w,h);camera.position.set(x,y,z);if(s===3&&title.startsWith("Anschlüsse"))camera.position.lerp(controls.target,camera.aspect<1?.35:.59);controls.update();
  electro.section(s);
  const furniture=el('furniture');
  furniture.hidden=![3,4,5,10,26,28,32,38,40].includes(s);
  furniture.textContent='Möbel aus';
  furniture.onclick=()=>{groups[11].visible=boxes[11].checked=!groups[11].visible;furniture.textContent=groups[11].visible?'Möbel aus':'Möbel ein';draw()};
  el('status').textContent='S'+s+' · '+title+(s===47?' · Symbolzuordnung offen':'');draw()
 });
  audioInfo=window.makeAudio(T,scene,meshes,cut,()=>{if(el('audioBtn').getAttribute('aria-pressed')==='true')electro.close();draw()});ready=true;load.hidden=true;initLinks();
 function visit(view){
  activate('');electro.close();detailNav.reset();stationMode();kitchenView(false);el('furniture').hidden=true;
  el('mode').selectedIndex=4;visibility([...presets[4],6]);el('cut').value=6;height();
  const [x,y,z,u,w,h]=view==='rear'?[8.8,17.63,1.72,2.54,17.63,2.53]:view==='rail'?[6.7,17.63,1.85,8.85,16.2,3.49]:[3.2,17.63,1.68,11.75,17.63,2.42];
  controls.target.set(u,w,h);camera.position.set(x,y,z);controls.update();el('status').textContent=view==='rail'?'Lichtseile · schematisch':'Kursraum · Audio';draw()
 }
 emergency(groups[8],meshes,cut,draw);courseInfo=course({scene,original:oldAV,meshes,cut,groups,move:visit,draw,stop:()=>{}});
 function showBoard(){
  activate('');detailNav.reset();electro.close();
  visibility([]);boardOnly=true;el("mode").selectedIndex=5;el('cut').value=6;height();
  controls.target.set(35.84,19.82,1.3);
  camera.position.set(37.25,19.82+Math.max(4.55,3.7/camera.aspect),1.97);controls.update();
  el('key').textContent='Technikraum · +SS.22.1';el('tour').href='rundgang.html?plan=1#technik';el('back').href='./#uv';
  const info=document.createElement('button');info.textContent='Montagevorgabe · Planabgleich';info.id='boardInfo';info.onclick=window.showSGK;el('status').replaceChildren(info);
 }
 el('mode').add(new Option('Standschrank','sgk'));
 el('mode').onchange=()=>{if(el('mode').value==='sgk')showBoard();else {const was=boardOnly;visibility(presets[el('mode').selectedIndex]);if(was)fit()}};
 if(id==='technik'||/^uv[0-9]*$/.test(id))showBoard();
 installation(scene,id,draw,(pos,title,entry,rail)=>{
  activate('');electro.close();visibility(entry?.source==='G-002'?[0,3,5,6,7,8,10,11]:[0,5,6,7,8,10,11]);el('cut').value=6;height();
  controls.target.copy(pos);camera.position.copy(pos).add(rail?new T.Vector3(.17,-.82,-.42).applyAxisAngle(new T.Vector3(0,0,1),rail.angle):entry?.page?new T.Vector3(0,.64,.04):Number.isFinite(entry?.normal)&&entry.normal!==4?new T.Vector3(0,-1.25,pos.z<1.65?.75:-.52).applyAxisAngle(new T.Vector3(0,0,1),entry.normal*Math.PI/2):new T.Vector3(.66,-1.24,pos.z<1.65?1.05:-.68));controls.update();msg.textContent=title;draw()
 },meshes,cut);
 modelTarget(id,scene,camera,controls,()=>{
  activate('');electro.close();visibility([5,7,8,10,11,13]);el('cut').value=6;height()
 },draw);
 if(id==='bmz'){
  visibility([5,7,8,10,11]);el('key').textContent='BMZ · 010095 bei Lift A3';
  controls.target.set(54.43,15.01,1.43);camera.position.set(52.95,15.01,1.62);controls.update();el('tour').href='rundgang.html#bmz';draw()
 }
 if(id==='navolta'||id==='circle'){
  visibility([3,5,7,10,11,13]);if(id==='navolta'){
   el('key').textContent='Navolta · Trainingsbereich';controls.target.set(32.85,10.21,1.94);camera.position.set(32.15,14.55,2.05)
  }else{
   el('key').textContent='Zirkel · Trinkflaschen';controls.target.set(25.2,14.40,.86);camera.position.set(23.7,16.1,1.75)
  }
  controls.update();el('tour').href='rundgang.html#'+id;draw()
 }
 if(id==='rasen'){
  visibility([3,5,7,10,11]);el('key').textContent='Sprintrasen · 10 m';controls.target.set(14.064,5.446,.08);camera.position.set(15.1,-1.5,9.6);el('cut').value=2.5;height();controls.update();el('tour').href='rundgang.html#rasen';draw()
 }
 if(id==='training'||id==='cardio'){
  visibility([3,5,7,10,11]);if(id==='cardio'){controls.target.set(7.9,27.7,.55);camera.position.set(14.4,17,8)}else{controls.target.set(32,32,1);camera.position.set(23,23,8.4)}controls.update();el('key').textContent='Trainingsgeräte · G-002';el('tour').href='rundgang.html?plan=1#'+id;draw()
 }
 if(id==='kursraum'){el('key').textContent='Kursraum';visit('front');el('tour').href='rundgang.html?plan=1#kursraum'}
 if(id==='PIR1'){electro.kitchenPIR();el('key').textContent='S25 · Küche';el('tour').href='rundgang.html#PIR1';el('back').href='./#S25'}if(id==='fwlp')electro.fw();draw()
}
let kind='',num=0;
const cuts=Array.from({length:48},(_,i)=>points.filter(p=>p[0]===i+1).map(([,x,y])=>v(x/40-8.3,59.8-y/40,2.1)));
const lighting=licht.map(([l,t,r,b],i)=>{
 const pos=(x,y)=>v((x-110.5)*.05625,(857.5-y)*.05625,3.03);
 if([12,17,19,21,22].includes(i))return [pos(l,t),pos(r,t),pos(r,b),pos(l,b),pos(l,t)];
 if(b-t>r-l)return [pos((l+r)/2,t),pos((l+r)/2,b)];
 return [pos(l,(t+b)/2),pos(r,(t+b)/2)]
});
function code(i){return kind==='cut'?'S'+i:i>21?'Sol '+(i-21):'L'+i}
function activate(type,n=0,focus=true){
 if(type){el("furniture").hidden=true;detailNav?.reset();electro?.close();kitchenView(false);stationMode()}kind=type;num=n;resetMeasure();el('layers').hidden=true;
 el('cuts').classList.toggle('active',kind==='cut');el('lights').classList.toggle('active',kind==='light');
 const sel=el('choose'),isCut=kind==='cut',lines=isCut?cuts:lighting;
 sel.hidden=el('off').hidden=!kind;
 el('jumpCut').hidden=!isCut||!n;el('planGo').hidden=!n;el('partGo').hidden=isCut||!n;
 el('planGo').textContent=isCut?'Schnitt öffnen':'Lichtplan';
 if(!kind){el('status').textContent='Drehen · Zoomen · Bauteil antippen';return}
 sel.replaceChildren(new Option('Übersicht · '+(isCut?'48 Schnitte':'23 Bereiche'),'0'));
 lines.forEach((_,i)=>sel.add(new Option(isCut?'Schnitt S'+(i+1):(i<21?'Strang '+(i+1)+' · ':'')+licht[i][4],i+1)));
 sel.value=String(n);
 if(focus){
  el('mode').selectedIndex=isCut?4:1;visibility(presets[el('mode').selectedIndex]);el('cut').value=6;height();
  if(!n)fit(true);
  else{
   const box=new T.Box3().setFromPoints(lines[n-1]),center=box.getCenter(v()),span=box.getSize(v());
   controls.target.copy(center);
   const d=Math.max(5,span.x+3,(span.y+3)*.91,(span.x+3)/camera.aspect,5/camera.aspect)*1.67;
   camera.position.copy(center).addScaledVector(v(0,-.42,1).normalize(),d);controls.update()
  }
 }
 el('status').textContent=n?sel.selectedOptions[0].text+' · Lage ungefähr':(isCut?'Schnitt':'Lichtbereich')+' antippen oder aus Liste wählen · Lage ungefähr';
 draw()
}
function paintLinks(){
 const svg=el('overlay');
 if(!kind||measure||!ready){svg.replaceChildren();return}
 const w=canvas.clientWidth,h=canvas.clientHeight,used=[],c=kind==='cut'?'#0065a0':'#994000';
 let paths='',tags='';
 (kind==='cut'?cuts:lighting).forEach((line,i)=>{
  const n=i+1;if(num&&num!==n)return;
  const ps=line.map(p=>p.clone().project(camera));if(ps.some(p=>p.z>1||p.z< -1))return;
  const xy=ps.map(p=>[(p.x+1)*w/2,(1-p.y)*h/2]);
  const coords=xy.map(p=>p.join(',')).join(' ');
  paths+='<polyline points="'+coords+'" fill="none" stroke="white" stroke-width="4"/><polyline points="'+coords+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-dasharray="'+(kind==='cut'?'6 3':'none')+'"/>';
  const [x,y]=xy[0].map((s,k)=>(s+xy[line.length===2?1:2][k])/2);
  if(!num&&(x<0||y<0||x>w||y>h))return;
  let a=Math.min(w-21,Math.max(21,x)),b=Math.min(h-14,Math.max(14,y));
  if(!num){
   const slots=[];
   for(let dx=-5;dx<=5;dx++)for(let dy=-7;dy<=7;dy++)slots.push([a+dx*39,b+dy*26]);
   const best=slots.filter(([u,v])=>u>=20&&v>=13&&u<w-19&&v<h-12&&!used.some(([p,q])=>Math.abs(p-u)<38&&Math.abs(q-v)<25)).sort(([u,v],[p,q])=>Math.hypot(u-x,v-y)-Math.hypot(p-x,q-y))[0];
   if(!best)return;[a,b]=best;used.push(best)
  }
  paths+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="1.4"/>';
  tags+='<g data-n="'+n+'" transform="translate('+a+' '+b+')"><rect x="-18" y="-12" width="36" height="24" rx="8" fill="'+c+'" stroke="white" stroke-width="1.4"/><text y="4">'+code(n)+'</text></g>'
 });
 svg.innerHTML=paths+tags
}
function go(type){
 if(parent!==window)parent.postMessage({kind:type,num},location.origin);
 else location.href='./#'+(type==='cut'?'S':type==='parts'?'parts':'L')+num
}
function initLinks(){
 el('cuts').onclick=()=>activate('cut');el('lights').onclick=()=>activate('light');
 const furniture=document.createElement('button');furniture.id='furniture';furniture.hidden=true;el('off').before(furniture);
 const jump=document.createElement('button');jump.id='jumpCut';jump.textContent='Zur Detailansicht';jump.hidden=true;el('planGo').before(jump);jump.onclick=()=>detailNav.show(num-1);
 el('off').onclick=()=>activate('');el('choose').onchange=e=>activate(kind,+e.target.value);
 el('planGo').onclick=()=>go(kind);el('partGo').onclick=()=>go('parts');
 el('overlay').onclick=e=>{const g=e.target.closest('g');if(g){const n=+g.dataset.n;if(n===num)go(kind);else activate(kind,n)}};
 const match=id.match(/^([SL])(\d+)$/);
 if(match&&+match[2]>0&&+match[2]<=(match[1]==='S'?48:23)){
  let saved=false;try{saved=!!localStorage.getItem(store)}catch{}
  if(match[1]==='S'&&(!saved||new URLSearchParams(location.search).has('detail')))detailNav.show(detailIndex(+match[2]));else activate(match[1]==='S'?'cut':'light',+match[2],!saved)
 }else if(id==='light')activate('light',0,false);else if(id==='cuts')activate('cut')
}

init().catch(e=>{console.error(e);load.textContent=gl?'Modelldaten unvollständig. Bitte online neu öffnen.':'3D benötigt WebGL 2. Bitte Hardwarebeschleunigung im Browser prüfen.'})
