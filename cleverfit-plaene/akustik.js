(()=>{
const items=window.cfSpeakers=[{"id": "LS01", "x": 26.216, "y": 37.949, "z": 3.38, "u": 5030, "v": 1675, "t": 0}, {"id": "LS02", "x": 33.771, "y": 37.917, "z": 3.38, "u": 6220, "v": 1680, "t": 0}, {"id": "LS03", "x": 42.248, "y": 37.949, "z": 3.38, "u": 7555, "v": 1675, "t": 0}, {"id": "LS04", "x": 18.724, "y": 34.489, "z": 3.38, "u": 3850, "v": 2220, "t": 0}, {"id": "LS05", "x": 26.216, "y": 31.06, "z": 3.38, "u": 5030, "v": 2760, "t": 0}, {"id": "LS06", "x": 33.771, "y": 31.06, "z": 3.38, "u": 6220, "v": 2760, "t": 0}, {"id": "LS07", "x": 42.216, "y": 31.06, "z": 3.38, "u": 7550, "v": 2760, "t": 0}, {"id": "LS08", "x": 8.248, "y": 28.679, "z": 3.38, "u": 2200, "v": 3135, "t": 0}, {"id": "LS09", "x": 16.724, "y": 27.6, "z": 3.38, "u": 3535, "v": 3305, "t": 0}, {"id": "LS10", "x": 7.263, "y": 24.14, "z": 3.38, "u": 2045, "v": 3850, "t": 0}, {"id": "LS11", "x": 44.311, "y": 22.457, "z": 3.38, "u": 7880, "v": 4115, "t": 0}, {"id": "LS12", "x": 47.803, "y": 22.457, "z": 3.38, "u": 8430, "v": 4115, "t": 0}, {"id": "LS13", "x": 26.184, "y": 20.298, "z": 3.38, "u": 5025, "v": 4455, "t": 0}, {"id": "LS14", "x": 17.962, "y": 14.171, "z": 3.38, "u": 3730, "v": 5420, "t": 0}, {"id": "LS15", "x": 31.486, "y": 14.14, "z": 3.38, "u": 5860, "v": 5425, "t": 0}, {"id": "LS16", "x": 44.311, "y": 11.917, "z": 3.38, "u": 7880, "v": 5775, "t": 0}, {"id": "LS17", "x": 47.803, "y": 11.917, "z": 3.38, "u": 8430, "v": 5775, "t": 0}, {"id": "LS18", "x": 14.946, "y": 10.521, "z": 3.38, "u": 3255, "v": 5995, "t": 0}, {"id": "LS19", "x": 11.93, "y": 7.473, "z": 3.38, "u": 2780, "v": 6475, "t": 0}, {"id": "LS20", "x": 26.216, "y": 7.441, "z": 3.38, "u": 5030, "v": 6480, "t": 0}, {"id": "LS21", "x": 30.629, "y": 6.838, "z": 3.38, "u": 5725, "v": 6575, "t": 0}, {"id": "LS22", "x": 38.66, "y": 4.711, "z": 3.38, "u": 6990, "v": 6910, "t": 0}, {"id": "LS23", "x": 44.692, "y": 4.648, "z": 3.38, "u": 7940, "v": 6920, "t": 0}, {"id": "LS24", "x": 26.184, "y": 34.489, "z": 3.38, "u": 5025, "v": 2220, "t": 1}, {"id": "LS25", "x": 33.676, "y": 34.489, "z": 3.38, "u": 6205, "v": 2220, "t": 1}, {"id": "LS26", "x": 42.311, "y": 34.489, "z": 3.38, "u": 7565, "v": 2220, "t": 1}, {"id": "LS27", "x": 48.089, "y": 34.489, "z": 3.38, "u": 8475, "v": 2220, "t": 1}, {"id": "LS28", "x": 16.375, "y": 27.537, "z": 3.38, "u": 3480, "v": 3315, "t": 1}, {"id": "LS29", "x": 7.295, "y": 24.552, "z": 3.38, "u": 2050, "v": 3785, "t": 1}, {"id": "LS30", "x": 11.422, "y": 21.029, "z": 3.32, "u": 2700, "v": 4340, "t": 2}, {"id": "LS31", "x": 2.343, "y": 20.902, "z": 3.32, "u": 1270, "v": 4360, "t": 2}, {"id": "LS32", "x": 2.057, "y": 13.981, "z": 3.32, "u": 1225, "v": 5450, "t": 2}, {"id": "LS33", "x": 11.422, "y": 13.981, "z": 3.32, "u": 2700, "v": 5450, "t": 2}, {"id": "LS34", "x": 2.152, "y": 17.886, "z": 3.36, "u": 1240, "v": 4835, "t": 3}];
const types=window.cfSpeakerTypes=["Rund · Decke", "Quadratisch · Decke", "Quadratisch · Decke AP", "Rund · Decke AP"],color=['#00668a','#935400','#603ba5','#942770'];
const btn=document.getElementById('audioBtn'),dlg=document.createElement('dialog');
dlg.style.cssText='width:min(450px,92vw);max-height:84dvh;overflow:auto;margin:auto;background:white;color:#113149;padding:20px;border:none;border-radius:16px;box-shadow:0 16px 60px #03223866;font:15px/1.5 system-ui';
dlg.innerHTML='<form method="dialog"><button style="float:right">Schliessen</button></form><b>Lautsprecher · Basel</b><h3></h3><p>Plan 500 · 34 Standorte · 23 rund, 6 quadratisch, 4 quadratisch AP und 1 rund AP.</p><p>LS-Nummern zur Navigation. Die Höhen sind schematisch. Der ältere Audio-Standortplan bleibt zum Vergleich abrufbar.</p>';
document.body.append(dlg);
for(const [file,title] of [['Kursraum_Montageskizze.pdf','Kursraum · Montageskizze'],['LS-Standorte.pdf','Standortplan Basel'],['Audio-Referenz-Fribourg.pdf','Prinzipschema Fribourg · nur Referenz']]){
 const row=document.createElement('p');dlg.append(row);
 for(const label of [title,'Original herunterladen']){let a=document.createElement('a');a.href=file;a.target='_blank';a.rel='noopener';a.textContent=label;a.style.cssText='display:block;color:#006893;text-decoration:underline;padding:3px 0';if(label!==title)a.download=file;row.append(a)}
}
const manual=document.createElement('button');manual.textContent='Elektrohandbuch · S. 53';manual.onclick=()=>{dlg.close();window.cfBook(53)};dlg.append(manual);
const actions=document.createElement('div');dlg.querySelector('h3').after(actions);
function info(d){
 actions.replaceChildren();
 if(d){
  function action(title,fn){const a=document.createElement('button');a.textContent=title;a.style.cssText='border:0;padding:10px;margin:3px;background:#00577e;color:white;border-radius:8px;cursor:pointer';a.onclick=()=>{dlg.close();fn()};actions.append(a)}
  action('Plan 500',()=>{if(window.chooseSpeaker)window.chooseSpeaker(d.id);else if(parent!==window)parent.postMessage({speaker:d.id},location.origin);else location.href='./?ls='+d.id+'#isw'});
  for(const [file,name] of [['modell','3D-Modell'],['rundgang','Rundgang']])action(name,()=>{if(window.chooseSpeaker){window.chooseSpeaker(d.id);window.cfJump(file,d,'audio')}else location.href=file+'.html?plan=1&ls='+d.id+'#audio'})
 }
window.dispatchEvent(new Event('bookopen'));dlg.querySelector('h3').textContent=d?d.id+' · '+types[d.t]:'Plan und Audioschema';dlg.showModal()}
let on=false;function state(v){on=v;btn.textContent=on?'Lautsprecher ✓':'Lautsprecher';btn.setAttribute('aria-pressed',String(on));btn.style.background=on?'#007295':'';btn.style.color=on?'white':''}
if(document.getElementById('plan')){
 const layer=document.createElement('div');layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4';document.getElementById("plan").append(layer);
 const pickLS=document.createElement('select');pickLS.setAttribute('aria-label','Lautsprecher im Schwachstromplan');pickLS.style.maxWidth='168px';pickLS.add(new Option('34 Lautsprecher',''));document.getElementById('tour').after(pickLS);
 for(const d of items){pickLS.add(new Option(d.id+' · '+types[d.t],d.id));const b=document.createElement('button');b.textContent=d.id.slice(2);b.title=d.id+" · "+types[d.t];b.setAttribute("aria-label",b.title);b.style.cssText='position:absolute;pointer-events:auto;transform:translate(-50%,-50%);padding:0;border:1.5px solid white;box-shadow:0 1px 4px #1237;width:27px;height:27px;font:bold 11px system-ui;color:white;left:'+d.u/126+'%;top:'+d.v/78.74+'%;background:'+color[d.t]+';border-radius:'+(d.t===1?'6px':'50%');b.onclick=()=>{window.chooseSpeaker(d.id);info(d)};layer.append(b)}
 state(true);
 window.chooseSpeaker=id=>{const d=items.find(q=>q.id===id);if(!d)return;if(key!=='isw')openPlan('isw');if(routes.isw.active)document.getElementById('wayStart').click();pick.value='';pickLS.value=id;state(true);centrePoint(d.u,d.v)};
 window.clearSpeaker=()=>pickLS.value='';window.selectedLS=()=>key==='isw'&&on&&items.find(q=>q.id===pickLS.value);
 pickLS.onchange=()=>{if(pickLS.value)window.chooseSpeaker(pickLS.value);else document.getElementById('fit').click()};
 pick.addEventListener('change',()=>{pickLS.value=''});
 function fitBadges(){
  if(layer.hidden)return;
  const width=layer.clientWidth||1;
  const placed=[];
  for(const d of [...items].sort((a,b)=>Number(b.id===pickLS.value)-Number(a.id===pickLS.value))){
   const b=layer.children[items.indexOf(d)],x=d.u*width/12600,y=d.v*width/12600;
   const size=Math.min(27,Math.max(6,width*.016));
   const overlap=placed.some(p=>Math.hypot(p.x-x,p.y-y)<size+2);
   b.hidden=overlap;if(overlap)continue;
   placed.push({x,y});b.style.width=b.style.height=size+'px';b.style.fontSize=size<14?'0px':Math.min(11,size*.42)+'px'
  }
 }
 window.audioLayer=()=>{if(key!=='isw')pickLS.value='';layer.hidden=!on||key!=='isw'||!!routes.isw.active;pickLS.hidden=btn.hidden=key!=='isw'||!!routes.isw.active;fitBadges()};
 btn.onclick=()=>{state(!on);window.audioLayer()};
 document.getElementById('showAudio').onclick=()=>{openPlan('isw');state(true);window.audioLayer()};
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===modelFrame.contentWindow&&e.data?.speaker){modelBox.close();window.chooseSpeaker(e.data.speaker)}});
 if(key==='isw')window.chooseSpeaker(new URLSearchParams(location.search).get('ls'));
 document.getElementById('audioDocs').onclick=()=>info();window.audioLayer()
}
// cf8.bin: 21 BIM pendants, each with ceiling foot, lower and upper shell,
// trim and suspension. Keep face offsets stable for measurement and picking.
function originalSpeakers(scene){
 const ids=new Set(),batches=[];
 for(const [from,to] of [[1277,1297],[1644,1662],[2050,2068],[2539,2559],[2684,2704],[3445,3446],[3849,3850]])
  for(let id=from;id<=to;id++)ids.add(id);
 scene.traverse(o=>{
  const {g,existing,ends,bim,elIndex}=o.userData;
  if(g!==8||!o.geometry?.index||!(existing&&ends||bim&&elIndex))return;
  const index=o.geometry.index,arr=index.array,ranges=[];
  function remember(start,end){ranges.push([start,arr.slice(start,end)])}
  if(elIndex){
   // Walkthrough tiles use per-vertex BIM IDs instead of consecutive faces.
   let start=-1;
   for(let i=0;i<=arr.length;i+=3){
    const speaker=i<arr.length&&ids.has(elIndex[arr[i]]);
    if(speaker&&start===-1)start=i;
    if(!speaker&&start!==-1){remember(start,i);start=-1}
   }
  }else for(const id of ids)if(ends[id]>ends[id-1])remember(ends[id-1]*3,ends[id]*3);
  if(ranges.length)batches.push({index,ranges})
 });
 return hidden=>{
  for(const {index,ranges} of batches){
   for(const [start,original] of ranges){
    if(hidden)index.array.fill(original[0],start,start+original.length);
    else index.array.set(original,start)
   }
   index.needsUpdate=true
  }
 }
}
window.makeAudio=(T,scene,meshes,cut,update)=>{
 const hideOriginals=originalSpeakers(scene);
 if(meshes)document.getElementById('audioBtn').title='Lautsprecher ein- und ausblenden · Höhe schematisch';
 const badges=[];
 const group=new T.Group();group.visible=false;scene.add(group);
 const cable=new T.CylinderGeometry(.009,.009,.61,6);cable.rotateX(Math.PI/2);
 for(const d of items){
  let z=d.z;
  function add(geo,mat,h){const m=new T.Mesh(geo,mat);m.position.set(d.x,d.y,h);m.userData={audio:d,g:8,ends:[Infinity]};group.add(m);meshes?.push(m);return m}
  const cfg={clippingPlanes:cut?[cut]:[]},dark=new T.MeshStandardMaterial({...cfg,color:0x252e36,roughness:.64});
  if(meshes){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
   const ctx=canvas.getContext('2d');ctx.fillStyle=color[d.t];ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.beginPath();ctx.arc(64,64,58,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.fillText(d.id,64,79);
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const badge=new T.Sprite(new T.SpriteMaterial({...cfg,map:texture,depthTest:false,depthWrite:false}));badge.position.set(d.x,d.y,z+.34);badge.scale.setScalar(1.35);badge.renderOrder=8;badge.userData={audio:d};group.add(badge);meshes.push(badge);
   badges.push(badge);
  }
  const square=d.t===1||d.t===2;
  const small=['LS09','LS10','LS28','LS29'].includes(d.id);

  const mount=new T.CylinderGeometry(.01,.01,4.05-z,8);mount.rotateX(Math.PI/2);add(mount,dark,(z+4.05)/2);
  const start=group.children.length;
  const body=add(square?new T.BoxGeometry(.40,.40,.24):d.t===3?new T.CylinderGeometry(.27,.27,.32,32):new T.SphereGeometry(.185,24,16),dark,z);
  if(d.t===3)body.rotation.x=Math.PI/2;
  const rim=d.t===3?.21:square?.16:.13,base=z-(square?.122:d.t===3?.162:.14);
  add(new T.CylinderGeometry(rim,rim,.014,28),new T.MeshStandardMaterial({...cfg,color:0x101923}),base).rotation.x=Math.PI/2;
  add(new T.TorusGeometry(rim,.009,6,32),new T.MeshBasicMaterial({...cfg,color:color[d.t]}),base-.009);
  if(small)for(const m of group.children.slice(start)){m.scale.set(.80,.80,.80);m.position.z=z+.8*(m.position.z-z)}
 }
 btn.onclick=()=>{state(!on);hideOriginals(on);group.visible=on;if(on&&meshes&&cut.constant<3.75){const h=document.getElementById('cut');h.value=6;h.dispatchEvent(new Event('input'))}update()};
 if(location.hash==='#audio'||location.hash==='#isw'||location.hash==='#kursraum')btn.click();
 scene.userData.layoutAudio=camera=>{
  if(!group.visible||!badges.length)return;
  camera.updateMatrixWorld();const occupied=[];
  for(const badge of badges){
   const p=badge.position.clone().project(camera),x=p.x*camera.aspect,y=p.y;
   const dist=-badge.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
   const size=Math.min(1,Math.max(0,dist)*.032),width=size*camera.projectionMatrix.elements[5]/Math.max(.01,dist);
   badge.visible=p.z>=-1&&p.z<=1&&!occupied.some(o=>Math.hypot(o.x-x,o.y-y)<(width+o.width)*.55);
   if(badge.visible){occupied.push({x,y,width});badge.scale.setScalar(size)}
  }
 };
 info.points=items;return info
};
})();
window.sectionList=(x,y,back)=>{
 const dlg=document.createElement('dialog');dlg.style.cssText='width:min(510px,93vw);max-height:84dvh;margin:auto;border:none;padding:18px;border-radius:16px;color:#113149;background:white;font:15px system-ui;overflow:auto';
 dlg.innerHTML='<form method="dialog"><button style="float:right">Schliessen</button></form><strong>Detailschnitte · Basel</strong><p>Schnittlinien in der Nähe · ungefähre Zuordnung</p>';
 const a=Array.from({length:48},(_,i)=>{
  const [[,u,v],[,r,s]]=points.filter(p=>p[0]===i+1);
  const dx=(r-u)/40,dy=(v-s)/40,X=x-u/40+8.3,Y=y+v/40-59.8;
  const t=Math.max(0,Math.min(1,(X*dx+Y*dy)/(dx*dx+dy*dy||1)));
  return [i+1,Math.hypot(X-dx*t,Y-dy*t)]
 });
 function row(n){
  const b=document.createElement('div');b.style.cssText='display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #dae3e9';
  b.innerHTML='<b style="flex:1">S'+n+(n===17?' · revidiert':'')+'</b><a href="./#S'+n+'" target="_blank" rel="noopener">App-Plan</a><a href="S'+n+'.pdf" target="_blank" rel="noopener">PDF</a><a href="S'+n+'.pdf" download>Download</a>';
  for(const link of b.querySelectorAll('a'))link.style.cssText='color:#006992;text-decoration:underline';
  if(parent!==window)b.querySelector('a').onclick=e=>{e.preventDefault();parent.postMessage({kind:'cut',num:n},location.origin)};
  dlg.append(b)
 }
 if(/^S([1-9]|[1-3]\d|4[0-8])$/.test(back)){const p=document.createElement('strong');p.textContent='Ausgangsschnitt';dlg.append(p);row(+back.slice(1))}
 a.slice().sort((l,r)=>l[1]-r[1]).slice(0,3).forEach(([n])=>row(n));
 const h=document.createElement('h3');h.textContent='Alle 48 Schnitte';dlg.append(h);a.forEach(([n])=>row(n));
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
}
