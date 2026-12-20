import * as T from './three.js';
import {OrbitControls} from './orbit.js';
const el=id=>document.getElementById(id),canvas=el('scene'),msg=el('result'),load=el('load'),id=location.hash.slice(1)||'map',store='cf3d-v1-'+id;
el('key').textContent=({power:'Apparateplan',map:'Übersicht',light:'Beleuchtung',fwlp:'FWLP',situation:'Situation',bsp:'Brandschutz',uv:'Schema'})[id]||(id.startsWith('uv')?'Schema '+id.slice(2):id);
el('back').href='./#'+encodeURIComponent(id);
if(parent!==window)el('back').onclick=e=>{e.preventDefault();parent.postMessage('cf-close',location.origin)};
const names=['Elektrotrassen','Kernbohrungen','Bestand / UG','Einrichtung · CAD','Lüftung','Trockenbau','Abhängungen','Gebäudehülle','Elektro & Licht','Profile & Zubehör','Innenausbau','Garderoben','Sanitär','Ausstattung','Kälte','Decke'];
const colors=['#cd7029','#9249ac','#85939f','#334f63','#008cb2','#b3bec9','#835640','#95aabb','#ee8b14','#53748a','#c8b8a4','#819a8d','#087e76','#986e60','#7e63bd','#92a9ba'];
const presets=[[0,1,3,4,5,6,7,8,9,10,11,12,13,14],[0,5,7,8],[0,1,4,5,7,8,12,14],[3,5,6,7,9,10,11,13],[0,3,5,7,8,9,10,11,13]];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.035,700),groups=names.map(()=>new T.Group()),meshes=[],boxes=[];
let gl,controls,labels,ready=false,measure=false,pts=[],markers=new T.Group(),frame=0;
const v=(...a)=>new T.Vector3(...a),cut=new T.Plane(v(0,0,-1),100);
function draw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;gl.render(scene,camera)})}
function size(){let w=canvas.clientWidth,h=canvas.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();gl.setSize(w,h,false);draw()}
function fit(top=false){
 const center=v(26,22,1.6),d=Math.max(31,34/Math.min(camera.aspect,1.5))/Math.tan(camera.fov*Math.PI/360);
 controls.target.copy(center);camera.position.copy(center).addScaledVector(top?v(0,-.0001,1):v(.28,-.76,1.1).normalize(),d);
 controls.update();draw()
}
async function read(file){
 const r=await fetch(file+'.bin');if(!r.ok)throw Error(file);
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function make(g,b){
 const head=new Uint32Array(b,0,2),pos=new Float32Array(head[0]*3),idx=new Uint32Array(head[1]*3),color=new Uint8Array(pos.length),ends=[];
 let j=8,k=0,m=0;
 while(j<b.byteLength){
  const [n,ni,nc]=new Uint32Array(b,j,3),[x,y,z,s,t,u]=new Float32Array(b,j+12,6);j+=36;
  const q=new Uint16Array(b,j,n*3);j+=n*6;const ix=new Uint16Array(b,j,ni);j+=ni*2;if(j%4)j+=2;
  for(let i=0;i<nc;i++){
   const a=new Float32Array(b,j,12),rgba=new Uint8Array(b,j+48,4);j+=52;
   const shade=.69+.31*(rgba[0]+rgba[1]+rgba[2])/765;
   const base=new T.Color(colors[g]).multiplyScalar(shade);
   for(let h=0;h<ni;h++)idx[m++]=ix[h]+k/3;
   ends.push(m/3);
   for(let h=0;h<n*3;h+=3){
    const X=q[h]*s+x,Y=q[h+1]*t+y,Z=q[h+2]*u+z;
    for(let l=0;l<12;l+=4)pos[k++]=a[l]*X+a[l+1]*Y+a[l+2]*Z+a[l+3];
    color[k-3]=base.r*255;color[k-2]=base.g*255;color[k-1]=base.b*255
   }
  }
 }
 if(k!==pos.length||m!==idx.length||ends.length!==labels[g].length)throw Error('Modellprüfung '+g);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(color,3,true));geo.setIndex(new T.BufferAttribute(idx,1));
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({flatShading:true,side:T.DoubleSide,vertexColors:true,roughness:.85,clippingPlanes:[cut]}));
 obj.userData={g,ends};meshes.push(obj);groups[g].add(obj)
}
function resetMeasure(){
 pts=[];msg.textContent='';for(const o of markers.children){o.geometry.dispose();o.material.dispose()}markers.clear();draw()
}
function visibility(ids){
 resetMeasure();groups.forEach((g,i)=>g.visible=boxes[i].checked=ids.includes(i));draw()
}
function height(){
 const n=Number(el('cut').value);cut.constant=n===6?100:n;el('level').textContent=n===6?'Alle':n.toFixed(2)+' m';resetMeasure()
}
function tap(e){
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
 const hit=ray.intersectObjects(meshes.filter(o=>o.parent.visible),false).find(h=>h.point.z<=cut.constant);
 if(!hit){msg.textContent='Auf eine sichtbare Bauteilfläche tippen';return}
 const {g,ends}=hit.object.userData,raw=labels[g][ends.findIndex(i=>i>hit.faceIndex)],part=(!raw||/product-|[0-9a-f]{16}|^Teil$/i.test(raw))?names[g]:raw;
 if(!measure){msg.textContent=(names[g]===part?'':names[g]+' · ')+part+' · Z '+hit.point.z.toFixed(2)+' m';return}
 if(pts.length===2)resetMeasure();
 const p=hit.point;pts.push(p);
 const dot=new T.Mesh(new T.SphereGeometry(Math.max(.009,camera.position.distanceTo(p)*.005),12,10),new T.MeshBasicMaterial({color:0xef2356,depthTest:false}));dot.position.copy(p);dot.renderOrder=5;markers.add(dot);
 if(pts.length===1)msg.textContent=part+' · Zielpunkt wählen';
 else{
 const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xc70044,depthTest:false}));l.renderOrder=4;markers.add(l);
 const a=pts[0];msg.textContent='3D ≈ '+a.distanceTo(p).toFixed(2)+' m · Horizontal '+Math.hypot(p.x-a.x,p.y-a.y).toFixed(2)+' m · ΔZ '+(p.z-a.z).toFixed(2)+' m'
 }draw()
}
async function init(){
 gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false});gl.setPixelRatio(Math.min(devicePixelRatio,1.6));gl.setClearColor(0xeaf0f5);gl.localClippingEnabled=true;
 camera.up.set(0,0,1);camera.position.set(0,-20,40);controls=new OrbitControls(camera,canvas);controls.maxDistance=310;controls.minDistance=.2;controls.zoomToCursor=true;controls.screenSpacePanning=true;controls.addEventListener('change',draw);
 scene.add(...groups,markers,new T.HemisphereLight(0xffffff,0xd6deea,1.85));const light=new T.DirectionalLight(0xfff6e8,2.15);light.position.set(-18,-30,50);scene.add(light);
 size();new ResizeObserver(size).observe(canvas);fit();
 names.forEach((name,i)=>{
 const row=document.createElement('label');row.innerHTML='<input type="checkbox"><i style="background:'+colors[i]+'"></i>'+name;el('list').append(row);boxes.push(row.firstChild);
 row.firstChild.onchange=()=>{groups[i].visible=boxes[i].checked;resetMeasure()}
 });
 for(const key of ['filter','close'])el(key).onclick=()=>el('layers').hidden=!el('layers').hidden;
 el('all').onclick=()=>visibility(names.map((_,i)=>i));el('none').onclick=()=>visibility([]);
 el('mode').onchange=()=>visibility(presets[el('mode').selectedIndex]);
 el('cut').oninput=height;el('reset').onclick=()=>fit();el('topView').onclick=()=>fit(true);
 el('measure').onclick=()=>{measure=!measure;el('measure').classList.toggle('active',measure);el('clear').hidden=!measure;resetMeasure();el('measure').textContent=measure?'Beenden':'Messen';el('status').textContent=measure?'Zwei Punkte auf Bauteilflächen antippen · Für genaue Auswahl heranzoomen':'Drehen · Zoomen · Bauteil antippen'};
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
 group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x486478,clippingPlanes:[cut]})))
 }
 draw();ready=true;load.hidden=true
}
init().catch(e=>{console.error(e);load.textContent=gl?'Modelldaten unvollständig. Bitte online neu öffnen.':'3D benötigt WebGL 2. Bitte Hardwarebeschleunigung im Browser prüfen.'})
