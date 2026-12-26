import {legible} from './lesefelder.js';
import {mount,mountBox,projectionMesh} from './montage.js';
import * as T from './three.js';
import './planregister.js';
import {items as bim} from './elektropunkte.js';

import {plans as titles,findAll,entries} from './suche.js';
const colors=[0xc63830,0x0879c6,0x008064,0xd37610,0xbd291f,0x147963,0x006d58];
const vec=(...xyz)=>new T.Vector3(...xyz);
export function installation(scene,start,draw,focus,meshes,cut){
 const data=window.cfPlanData,tab=document.createElement('button'),panel=document.createElement('section');
 tab.textContent='Installation · Suche';document.getElementById('electric').after(tab);
 panel.id='cfInstallation';
 panel.innerHTML=`<style>
 #cfInstallation{position:fixed;z-index:90;right:12px;bottom:62px;max-height:calc(100dvh - 164px);width:min(330px,94vw);overflow:auto;background:#f7fafc;color:#123249;font:14px/1.4 system-ui;border-radius:14px;box-shadow:0 6px 30px #05192e55;padding:14px;box-sizing:border-box}
 #cfInstallation[hidden]{display:none!important}
 #cfInstallation header,#cfInstallation article{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;position:static;background:none;color:inherit;padding:0}
 #cfInstallation button,#cfInstallation select,#cfInstallation input[type=search],#cfInstallation a{box-sizing:border-box;border-radius:7px;padding:8px;background:white;color:#123249;border:1px solid #b8ccda;max-width:100%;font:600 13px system-ui;text-decoration:none;cursor:pointer}
 #cfInstallation select,#cfInstallation input[type=search]{width:100%;margin:6px 0}
 #cfInstallation button.primary{background:#00678a;color:white}
 #cfInstallation label{display:inline-flex;gap:3px;align-items:center;font:13px system-ui;margin:6px 4px 6px 0}
 #cfInstallation small{display:block;color:#456378;margin:6px 0;font:12px/1.45 system-ui}
 #cfInstallation canvas{width:100%;height:auto;display:block;border-radius:7px;margin:8px 0;background:white}
 #cfInstallation main{display:block;position:static;height:auto;background:none;color:inherit;padding:0;margin:6px 0}
 #cfInstallation .layerGrid{display:grid;grid-template-columns:1fr 62px 62px;align-items:center;gap:4px;margin:7px 0;padding:8px;background:#e7f1f4;border-radius:9px;font-size:12px}
 #cfInstallation .layerGrid button{padding:7px 2px;font-size:12px}
 #cfInstallation .layerGrid button[aria-pressed=true]{background:#00675e;color:white;border-color:#00675e}
 #cfInstallation .layerGrid b{text-align:center}
 </style><header><b>Installation · Basel</b><button>Schliessen</button></header>
 <small>Betriebsmittel finden · Basel</small>
 <select aria-label="Suchbereich"></select>
 <article><label><input type="checkbox" checked>Objekte</label><label><input type="checkbox" checked>Info zur Auswahl</label><label><input type="checkbox">Nur Auswahl</label></article>
 <label><input type="checkbox">Planlinien am Boden</label>
 <input type="search" placeholder="Steckdose 47F1, P11, Küche …" aria-label="Betriebsmittel suchen">
 <small aria-live="polite" id="treffer"></small><select aria-label="Betriebsmittel"></select>
 <main></main><article><button class="primary">Zum Standort</button><button>Plan & Messen</button><a target="_blank" rel="noopener">PDF ↗</a></article>
 <small>Die P-Nummern dienen der Navigation. Positionen aus dem Rasterplan, Höhen aus dem Modell oder schematisch. Bestehende BIM- und FWLP-Objekte separat prüfen.</small>`;
 panel.hidden=true;document.body.append(panel);
 const [trade,list]=panel.querySelectorAll('select'),[objects,info,only,projection,search]=panel.querySelectorAll('input'),[close,go,toPlan]=panel.querySelectorAll('button'),card=panel.querySelector('main');
 const options=document.createElement('div');
 const grid=document.createElement('div');grid.className='layerGrid';
 const codes=['ist','isw','iba'],flags={obj:null,floor:null},buttons=[];
 const textCell=(text,bold=false)=>{const cell=document.createElement(bold?'b':'span');cell.textContent=text;grid.append(cell)};
 textCell('Planebenen');textCell('Objekte',true);textCell('Boden',true);
 for(const k of [...codes,'all']){
  textCell(titles[k]||'Alle gemeinsam');
  for(const col of ['obj','floor']){
   const btn=document.createElement('button');btn.type='button';
   btn.setAttribute('aria-label',(col==='obj'?'Objekte · ':'Bodenlinien · ')+(titles[k]||'Alle'));
   grid.append(btn);buttons.push({btn,k,col});btn.onclick=()=>toggleLayer(col,k)
  }
 }
 const shown={obj:new Set(),floor:new Set()};
 function toggleLayer(col,k){
  const set=new Set(shown[col]);
  if(k==='all'){const full=set.size===3;set.clear();if(!full)codes.forEach(v=>set.add(v))}
  else if(set.has(k))set.delete(k);else set.add(k);
  flags[col]=set;active=true;
  if(col==='obj'){
   objects.checked=!!set.size;only.checked=allBoxes.checked=false;
   if(current&&!set.has(current.k)){current=null;list.value='';render();pulse()}
  }else{
   projection.checked=!!set.size;choice.value='custom'
  }
  sync();if(current)pulse()
 }
 options.innerHTML=`<select id="bodenwahl" aria-label="Bodenplan"><option value="auto">Boden · automatisch</option><option value="ist">400 · Starkstrom</option><option value="isw">500 · Schwachstrom</option><option value="iba">300 · Brandmeldeanlage</option><option value="mix">300 + 400 + 500 zusammen</option><option value="custom">Boden · eigene Auswahl</option></select>
 <label><input id="durch" type="checkbox" checked>Auch über Geräten</label>
 <label><input id="dosen" type="checkbox">Alle 42 Dosen</label>
 <label><input id="cgFloor" type="checkbox" checked>Geräteumrisse · CAD</label>
 <label><input id="hdText" type="checkbox" checked>Leitungstext HD · 400</label>
 <small id="lageInfo"></small><small style="font-weight:700"><span style="color:#ad302b">● P1–7, 39</span> · <span style="color:#005ba1">● P8–25, 40</span> · <span style="color:#006e55">● NLA</span> · Modellfarben</small>`;
 search.before(grid,options);
 const layerHint=document.createElement('small');layerHint.textContent='Planobjekte und Bodenlinien getrennt schalten. BIM-Grundmodell bleibt sichtbar.';grid.after(layerHint);
 const choice=options.querySelector('#bodenwahl'),through=options.querySelector('#durch'),allBoxes=options.querySelector('#dosen'),status=options.querySelector('#lageInfo');
 const outlines=options.querySelector('#cgFloor'),floorToggle=document.createElement('button');
 floorToggle.id='cfFloorSwitch';floorToggle.textContent='Bodenlinien';floorToggle.setAttribute('aria-pressed','false');tab.after(floorToggle);
 const hd=options.querySelector('#hdText');let printLayer;
 hd.checked=through.checked=outlines.checked=true;choice.value='auto';
 hd.onchange=()=>{if(hd.checked){projection.checked=true;if(choice.value==='custom')flags.floor.add('ist');else if(choice.value!=='mix')choice.value='ist'}sync()};
 outlines.onchange=()=>{if(outlines.checked)projection.checked=true;sync()};
 floorToggle.onclick=()=>{
  active=true;projection.checked=!projection.checked;
  if(projection.checked&&!current?.device)only.checked=false;
  sync();if(current)pulse()
 };
 choice.onchange=()=>{if(choice.value==='custom'&&!flags.floor)flags.floor=new Set(shown.floor.size?shown.floor:['ist']);projection.checked=true;only.checked=false;update()};
 through.onchange=()=>{projection.checked=true;update()};
 allBoxes.onchange=()=>{if(allBoxes.checked){flags.obj?.add('ist');info.checked=true;objects.checked=true;only.checked=false;for(let i=0;i<42;i++)build(i)}update()};
 const query=new URLSearchParams(location.search),ls=window.cfSpeakers?.find(d=>d.id===query.get('ls'));
 const coords=ls?[ls.x,ls.y,ls.z]:(query.get('focus')||'').split(',').map(Number);
 const direct=Object.hasOwn(titles,start);
 const links=document.createElement('article');
 for(const [label,lightPlan] of [['Lichtplan','light'],['400 Starkstrom','ist']]){
  const link=document.createElement('button');link.textContent=label;link.onclick=()=>{if(parent!==window)parent.postMessage({lightPlan,lamp:query.get('label')},location.origin);else location.href='./#'+lightPlan};links.append(link)
 }
 panel.append(links);
 const count=panel.querySelector('#treffer');
 let current=null,hits=new Map();
 for(const [k,t] of Object.entries({all:'Alle Pläne · Betriebsmittel',...titles,Licht:'Lichtplan',Audio:'Lautsprecher',sec:'Schnittpläne',Modell:'Apparate · BIM',FWLP:'Feuerwehrlaufplan',SGK:'Elektroschema · Standschrank','G-002':'G-002 · Geräte'}))trade.add(new Option(t,k));
 trade.value=direct?start:'all';
 const position=d=>d.device?build(d.point-1).group.position.clone():vec(...d.xyz);
 const img=new Image();img.onload=()=>{if(active)render()};img.src='belege.webp';
 
 
 const nodes=new Map();
 let active=direct;
 function build(i){
  if(nodes.has(i))return nodes.get(i);
  const [k,u,v,t,n,f,w,ori]=data[i],x=(u-901)/157.5,y=(7652-v)/157.5;
  const group=new T.Group(),c=colors[t],parts=[];
  let z=t===4?(n==='Indikator'?2.24:1.4):t===6?.35:3.78,source='Höhe schematisch';
  const assigned={"134": "A28", "135": "RJ6", "136": "A29", "137": "RJ10", "138": "A30", "139": "RJ5", "140": "A31", "141": "RJ7", "118": "A32", "142": "RJ8", "128": "A33", "143": "RJ9", "57": "BM1", "66": "BM2", "77": "BM3", "69": "BM4", "70": "BM5", "67": "BM6", "47": "BM7", "87": "A19", "91": "A20", "85": "A21", "90": "A22", "86": "A23", "107": "RJ1", "119": "RJ11", "124": "RJ12", "130": "RJ13", "116": "RJ14", "121": "RJ15", "120": "RJ16", "125": "RJ17", "126": "RJ18", "129": "RJ19", "127": "RJ20", "122": "RJ44", "123": "RJ45", "95": "RJ42", "98": "RJ27", "101": "RJ26", "104": "RJ25", "108": "RJ24", "111": "RJ29", "96": "RJ41", "97": "RJ30", "99": "RJ43", "100": "RJ32", "102": "RJ40", "103": "RJ31", "105": "RJ22", "106": "RJ33", "109": "RJ35", "110": "RJ34", "112": "RJ36", "113": "RJ23", "131": "RJ39", "132": "RJ38", "133": "RJ37"}[i+1];
  const exact=assigned&&bim.find(o=>o.id===assigned);
  const type=k==='isw'?'RJ':n==='Rauchmelder'?'BM':n==='Handfeuermelder'?'HFM':'';
  if(exact){z=exact.xyz[2]||.022;source='Modell · '+assigned}
  else if(type&&k!=='isw'){
   const near=bim.filter(d=>d.k===type&&d.xyz&&Math.hypot(d.xyz[0]-x,d.xyz[1]-y)<.19);
   if(near.length===1&&near[0].xyz[2]>.1){z=near[0].xyz[2];source='Höhenbezug in der Nähe · '+near[0].id}
  }
  const rail=t<3?mount(x,y):null;
  if(rail){z=rail.z;source=rail.matched?'Seitliche Schiene · BIM-Trasse · Montage angenähert':'Kein Trassentreffer · Schiene und Höhe schematisch'}
  group.position.set(rail?.x??x,rail?.y??y,z);group.rotation.z=rail?.angle??ori*Math.PI/2;scene.add(group);
  function part(geometry,color,X=0,Y=0,Z=0){
   const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.62,clippingPlanes:cut?[cut]:[]}));
   group.add(m);m.position.set(X,Y,Z);parts.push(m);
   m.userData={g:8,ends:[Infinity],planName:"P"+(i+1)+" · "+n,planInfo:()=>select(i)};meshes?.push(m);return m
  }
  function box(a,b,d,color,...xyz){return part(new T.BoxGeometry(a,b,d),color,...xyz)}
  if(exact){
   const halo=part(new T.TorusGeometry(.125,.007,6,32),c);halo.userData.decor=true;halo.raycast=()=>{};if(z>1&&z<2.6)halo.rotation.x=Math.PI/2;
  }else if(t<3){
   mountBox(box,part,T,c,f,rail.matched);
  }else if(t===3||n==='Access Point'){
   part(new T.CylinderGeometry(.076,.061,.046,24),0xf9fbff).rotation.x=Math.PI/2;
   part(new T.CylinderGeometry(.059,.053,.018,24),n==='Alarmgeber'?c:0x586270,0,0,-.027).rotation.x=Math.PI/2;
   part(new T.CylinderGeometry(.048,.041,.018,24),0xfafafa,0,0,-.04).rotation.x=Math.PI/2;
   if(n.includes('Signalsockel'))part(new T.CylinderGeometry(.074,.074,.014,24),c,0,0,.027).rotation.x=Math.PI/2
  }else{
   box(.1,.044,.1,n==='Handfeuermelder'?c:0xfafafa);box(.072,.008,.042,n==='Handfeuermelder'?0xffffff:c,0,-.024,0)
  }
  const cv=document.createElement('canvas');cv.width=512;cv.height=104;
  const ctx=cv.getContext('2d');ctx.fillStyle='#0b2b43';ctx.fillRect(0,0,512,104);ctx.fillStyle='#'+c.toString(16).padStart(6,'0');ctx.fillRect(0,0,13,104);
  ctx.fillStyle='white';ctx.font='bold 32px sans-serif';ctx.fillText('P'+(i+1)+' · '+n,25,40,470);ctx.font='28px sans-serif';ctx.fillStyle='#a6e9ff';ctx.fillText(t<3?'Von '+f:f,25,83,468);
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
  const label=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,clippingPlanes:cut?[cut]:[]}));label.renderOrder=880;
  label.scale.set(.99,.201,1);label.position.z=z>2.6?-.24:.24;group.add(label);
  let pad,guide;
  if(rail){
   pad=new T.Mesh(new T.CircleGeometry(.095,24),new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
   pad.position.set(x,y,.103);pad.renderOrder=410;pad.userData={floorBox:true,planInfo:()=>{select(i);go.click()}};scene.add(pad);
   const rim=new T.Mesh(new T.RingGeometry(.072,.084,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,depthTest:false}));
   rim.renderOrder=411;rim.userData.decor=true;pad.add(rim);
   const geo=new T.BufferGeometry().setFromPoints([pad.position,vec(x,y,rail.z-.11),group.position]);
   guide=new T.Line(geo,new T.LineDashedMaterial({color:0x00bacc,dashSize:.09,gapSize:.045,transparent:true,depthWrite:false,depthTest:false}));
   guide.computeLineDistances();guide.userData.decor=true;guide.renderOrder=430;scene.add(guide)
  }
  const node={group,label,source,parts,rail,pad,guide};nodes.set(i,node);return node
 }
 // One screen-facing locator for the current junction box, including distant views.
 const markerCanvas=document.createElement('canvas');markerCanvas.width=markerCanvas.height=192;
 const pen=markerCanvas.getContext('2d');
 for(const [r,w,c] of [[59,24,'#062740'],[59,17,'#fff'],[59,10,'#00dfec'],[36,4,'#ffad11']]){
  pen.beginPath();pen.arc(96,96,r,0,Math.PI*2);pen.strokeStyle=c;pen.lineWidth=w;pen.stroke()
 }
 const tex=new T.CanvasTexture(markerCanvas);tex.colorSpace=T.SRGBColorSpace;
 const locator=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false,toneMapped:false}));
 locator.raycast=()=>{};locator.renderOrder=2000;locator.visible=false;locator.frustumCulled=false;locator.userData.decor=true;scene.add(locator);
 const foot=new T.Mesh(new T.RingGeometry(.16,.207,48),new T.MeshBasicMaterial({color:0x00eafa,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false}));
 foot.userData.decor=true;foot.visible=false;foot.renderOrder=1700;foot.raycast=()=>{};scene.add(foot);
 let tick=0;
 function pulse(){
  cancelAnimationFrame(tick);foot.visible=locator.visible=false;
  if(!active||!current?.xyz||flags.obj&&!shown.obj.has(current.k)){draw();return}
  locator.position.copy(position(current));locator.visible=true;
  foot.position.copy(current.device&&build(current.point-1).pad?build(current.point-1).pad.position:locator.position);foot.position.z=.109;foot.visible=projection.checked&&shown.floor.has(current.k);
  const start=performance.now(),still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function step(now){
   const elapsed=now-start,p=still?0:(1-Math.cos(elapsed*Math.PI/550))/2;
   locator.scale.setScalar((meshes ? .052:.10)*(1+.68*p));
   foot.scale.setScalar(1+p);foot.material.opacity=locator.material.opacity=1-.58*p;draw();
   if(elapsed<5500)tick=requestAnimationFrame(step);
   else{foot.visible=locator.visible=false;draw()}
  }
  step(start)
 }

 scene.userData.pickDose=ray=>{
  if(!projection.checked)return false;
  if(printLayer?.pick(ray))return true;
  const pads=[...nodes.values()].map(n=>n.pad).filter(p=>p?.visible);
  const hit=ray.intersectObjects(pads,false)[0];if(!hit)return false;
  if(!through.checked){
   const other=[];scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.decor&&!o.userData.floorBox)other.push(o)});
   if(ray.intersectObjects(other,false)[0]?.distance<hit.distance-.005)return false
  }
  hit.object.userData.planInfo();return true
 };
 const overlays=new Map(),symbols=new Map();
 function symbolsFor(k){
  if(symbols.has(k))return symbols.get(k);
  const rows=entries.filter(d=>d.k===k&&d.xyz&&!d.point&&['Modell','Audio','Licht','FWLP'].includes(d.source));
  const dots=new T.InstancedMesh(new T.SphereGeometry(.065,10,7),new T.MeshBasicMaterial({color:{ist:0x0095db,isw:0x00ac75,iba:0xff681c}[k],toneMapped:false,clippingPlanes:cut?[cut]:[]}),rows.length);
  rows.forEach((d,i)=>dots.setMatrixAt(i,new T.Matrix4().makeTranslation(...d.xyz)));
  dots.userData={planLayer:k,planInfo:i=>{
   const d=rows[i];if(!d)return;
   trade.value='all';search.value=d.id;panel.hidden=false;info.checked=true;filter(d.source+':'+d.id)
  }};
  scene.add(dots);meshes?.push(dots);symbols.set(k,dots);return dots
 }

 // Remember the CAD preference even while the equipment is hidden.
 function syncEquipment(){
  const visible=scene.userData.equipmentVisible!==false;
  outlines.disabled=!visible;
  outlines.title=visible?'Geräteumrisse am Boden':'Zuerst Geräte einblenden';
  const cad=overlays.get('geraete');
  scene.userData.cadActive=!!(visible&&active&&projection.checked&&outlines.checked&&cad);
  if(cad)cad.visible=scene.userData.cadActive
 }
 scene.userData.syncEquipment=syncEquipment;
 syncEquipment();
 function sync(){
  const k=current?.k||trade.value;
  const automatic=titles[k]?k:trade.value==='Audio'?'isw':trade.value==='FWLP'?'iba':'ist';
  const layers=choice.value==='custom'?[...(flags.floor||[])]:choice.value==='mix'?['ist','isw','iba']:[choice.value==='auto'?automatic:choice.value];
  if(!projection.checked||!layers.includes(current?.k))foot.visible=false;
  if(projection.checked&&!layers.length){layers.push(automatic);flags.floor=new Set(layers)}
  shown.floor=new Set(projection.checked?layers:[]);
  shown.obj=new Set(objects.checked?(only.checked&&current?[current.k]:flags.obj||[k].filter(v=>titles[v])):[]);
  if(objects.checked&&allBoxes.checked)shown.obj.add('ist');
  for(const {btn,col,k:key} of buttons){
   const on=key==='all'?shown[col].size===3:shown[col].has(key);
   btn.textContent=on?'✓ Ein':'Aus';btn.setAttribute('aria-pressed',String(on))
  }
  if(flags.obj&&objects.checked&&!only.checked){
   data.forEach(([key],i)=>{if(shown.obj.has(key))build(i)});
   for(const key of shown.obj)symbolsFor(key)
  }
  for(const [key,dots] of symbols)dots.visible=active&&objects.checked&&!only.checked&&shown.obj.has(key);
  status.textContent=projection.checked?'Boden · '+layers.map(key=>titles[key]).join(' / ')+(through.checked?' · durchgehend':' · verdeckbar'):'';
  if(outlines.checked)layers.push('geraete');
  floorToggle.textContent=projection.checked?'Bodenlinien ✓':'Bodenlinien';
  floorToggle.setAttribute('aria-pressed',String(projection.checked));
  floorToggle.style.background=projection.checked?'#00766e':'';
  if(projection.checked)for(const key of layers)if(!overlays.has(key)){
   const floor=projectionMesh(T,key,draw,msg=>{if(msg)status.textContent=msg});
   scene.add(floor);overlays.set(key,floor)
  }
  for(const [p,obj] of overlays){
   obj.visible=active&&projection.checked&&layers.includes(p);
   obj.material.depthTest=!through.checked;
   obj.renderOrder=300+['ist','isw','iba'].indexOf(p)
  }
  syncEquipment();
  const showPads=projection.checked&&layers.includes('ist');
  if(showPads&&hd.checked){
   printLayer??=legible(T,scene);
   status.textContent+=' · Textfeld antippen zum Vergrössern';
  }
  if(printLayer){
   printLayer.mesh.visible=!!(showPads&&hd.checked);
   printLayer.mesh.material.depthTest=!through.checked
  }
  if(showPads)for(let i=0;i<42;i++)build(i);
  for(const [i,{group,label,parts,pad,guide}] of nodes){
   const selected=current?.device&&current.point===i+1;
   const show=active&&(flags.obj?shown.obj.has(data[i][0])&&(!only.checked||selected):selected||(!only.checked&&((i<42&&allBoxes.checked)||(data[i][0]===k&&hits.has(String(i))))));
   if(pad){
    pad.visible=!!(showPads&&(choice.value==='custom'||!only.checked||selected));
    pad.material.depthTest=!through.checked;pad.children[0].material.depthTest=!through.checked;
    guide.visible=!!(selected&&showPads&&objects.checked&&show);
   }
   group.visible=show||!!pad?.visible;parts.forEach(p=>p.visible=objects.checked&&show);label.visible=label.userData.wanted=show&&info.checked&&(selected||i<42&&allBoxes.checked||search.value.trim().length>0);
   const scale=selected?1.02:.67;label.scale.set(scale,scale*.203,1)
  }
  tab.textContent=active&&(info.checked||objects.checked||projection.checked)?'Installation · Suche ✓':'Installation · Suche';draw()
 }
 scene.userData.layoutTags=(camera,height)=>{
  camera.updateMatrixWorld();const used=[];
  const list=[...nodes.entries()].filter(([,o])=>o.group.visible&&o.label.userData.wanted);
  const selected=current?.device?current.point-1:-1;
  list.sort(([i,a],[j,b])=>i===selected?-1:j===selected?1:a.group.position.distanceTo(camera.position)-b.group.position.distanceTo(camera.position));
  for(const [i,{group,label}] of list){
   const v=label.getWorldPosition(vec()).project(camera);
   const axis=group.position.clone().applyMatrix4(camera.matrixWorldInverse);
   const w=label.scale.x*camera.projectionMatrix.elements[5]/Math.max(.01,-axis.z);
   const x=v.x*camera.aspect,y=v.y;
   label.visible=v.z>=-1&&v.z<=1&&(i===selected||w*height>136&&!used.some(r=>Math.abs(r.x-x)<(w+r.w)*.52&&Math.abs(r.y-y)<(w+r.w)*.12));
   if(label.visible)used.push({x,y,w})
  }
 };
 function render(){
  const d=current,pdf=panel.querySelector('a');
  card.replaceChildren();go.disabled=!d?.xyz;toPlan.disabled=!d;pdf.hidden=!d;
  if(!d){card.textContent=hits.size?'Betriebsmittel auswählen.':'Keine Treffer. Suchbegriff oder Bereich ändern.';return}
  pdf.href=d.page?'uv.pdf#page='+d.page:!d.xyz?'S'+d.sec+'.pdf':d.k+'.pdf';
  toPlan.textContent=d.page?'Schema öffnen':!d.xyz?'Schnitt öffnen':'Plan & Messen';
  if(!info.checked)return;
  const heading=document.createElement('small');heading.textContent=titles[d.k]+' · '+d.sourceName+' · '+d.tag;card.append(heading);
  if(!d.device){
   const title=document.createElement('b'),desc=document.createElement('small'),note=document.createElement('small');
   title.textContent=d.id+' · '+d.title;
   desc.textContent=[d.room,d.f,d.sec?'S'+d.sec:'',d.xyz?'Z ≈ '+d.xyz[2].toFixed(2)+' m':'Standort offen'].filter(Boolean).join(' · ');
   note.textContent=d.note;
   if(d.tag==='Prüfen'||d.tag==='Symbolnähe')heading.style.color='#924400';
   card.append(title,desc,note);
   function extra(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;card.append(b)}
   if(d.via)extra('Zur Dose P'+d.via,()=>{select(d.via-1);go.click()});
   if(d.sec&&d.xyz)extra('Schnitt S'+d.sec,()=>source(d));
   if(d.source==='Licht')extra('Im Lichtplan',()=>{if(parent!==window)parent.postMessage({lightPlan:'light',lamp:d.id},location.origin);else location.href='./?lampe='+encodeURIComponent(d.id)+'#light'});
   return
  }
  const i=d.point-1,[k,u,v,t,n,f,w]=data[i],node=build(i);
  const match=f.match(/(\d+)F\d/),sheet=match?Number(match[1]):0;
  card.innerHTML=heading.textContent+'<br><b>P'+(i+1)+' · '+n+'</b><br>'+(t<3?'Zuleitung von ':'')+f+' · '+w+'<small>'+(t<3?'AP 90 × 90 × 50 mm · ':'')+node.source+' · Z ≈ '+node.group.position.z.toFixed(2)+' m</small>';
  if(sheet){const link=document.createElement('a');link.href='uv.pdf#page='+(sheet-(sheet>=50?26:25));link.target='_blank';link.rel='noopener';link.textContent='Schema · Blatt '+sheet+' ↗';link.style.display='inline-block';card.append(link)}
  if(!info.checked){card.replaceChildren();return}
  if(img.naturalWidth){
   const cv=document.createElement('canvas');cv.width=384;cv.height=256;const ctx=cv.getContext('2d');ctx.drawImage(img,i%10*384,Math.floor(i/10)*256,384,256,0,0,384,256);
   ctx.beginPath();ctx.arc(192,128,18,0,Math.PI*2);ctx.strokeStyle='#052f54';ctx.lineWidth=2;ctx.stroke();card.append(cv)
  }
 }
 function update(){
  current=hits.get(list.value)||null;
  if(current&&flags.obj&&objects.checked&&!flags.obj.has(current.k)&&search.value.trim())flags.obj.add(current.k);
  if(current?.device)build(current.point-1);
  sync();render();pulse()
 }
 function filter(preferred){
  const rows=findAll(search.value,trade.value),broad=!titles[trade.value]&&!search.value.trim();
  hits=new Map();list.replaceChildren();
  if(broad)list.add(new Option('Treffer auswählen …',''));
  for(const d of rows){
   const value=d.device?String(d.point-1):d.source+':'+d.id;
   hits.set(value,d);list.add(new Option(d.label,value));
   if(d.device&&titles[trade.value])build(d.point-1)
  }
  count.textContent=rows.length+' Treffer · '+(titles[trade.value]||trade.selectedOptions[0]?.textContent||'Alle Pläne');
  if(hits.has(preferred))list.value=preferred;
  else if(!search.value.trim()&&trade.value==='ist'&&hits.has('0'))list.value='0';
  update()
 }
 function select(i){flags.obj?.add(data[i][0]);directScope=true;panel.hidden=false;active=true;objects.checked=true;trade.value=data[i][0];search.value='';filter(String(i))}
 panel.addEventListener('pointerdown',e=>e.stopPropagation());panel.addEventListener('wheel',e=>e.stopPropagation());
 panel.addEventListener('keydown',e=>e.stopPropagation());
 tab.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden){active=true;filter(list.value)}};
 close.onclick=()=>panel.hidden=true;
 for(const q of [objects,info,list])q.oninput=update;
 projection.oninput=()=>{if(projection.checked&&!current?.device)only.checked=false;update()};
 only.oninput=()=>{if(only.checked)allBoxes.checked=false;update()};

 search.oninput=()=>{if(directScope){trade.value='all';directScope=false}filter()};
 let directScope=direct;
 trade.oninput=()=>{directScope=false;filter()};
 search.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&current?.xyz){e.preventDefault();go.click()}};
 go.onclick=()=>{
  const d=current;if(!d?.xyz)return;
  const audio=document.getElementById('audioBtn');
  if(d.source==='Audio'&&audio?.getAttribute('aria-pressed')!=='true')audio?.click();
  if(flags.obj)flags.obj.add(d.k);
  only.checked=!flags.obj;allBoxes.checked=false;objects.checked=true;sync();focus(position(d),d.label,d,d.device?build(d.point-1).rail:null);pulse();if(innerWidth<700)panel.hidden=true
 };
 function source(d){
  if(parent!==window)parent.postMessage({cfSource:true,page:d.page,sec:d.sec},location.origin);
  else location.href=d.page?'./?blatt='+d.page+'#uv':'./#S'+d.sec
 }
 toPlan.onclick=()=>{
  const d=current;if(!d)return;
  if(d.page||!d.xyz)return source(d);
  const [x,y]=d.uv?[(d.uv[0]-901)/157.5,(7652-d.uv[1])/157.5]:d.xyz,point=d.device?d.point:0;
  if(d.source==='Audio'){if(parent!==window)parent.postMessage({speaker:d.id},location.origin);else location.href='./?ls='+d.id+'#isw';return}
  if(parent!==window)parent.postMessage({cfInstall:d.k,point,x,y},location.origin);
  else location.href='./?'+(point?'punkt='+point:'xy='+x+','+y)+'#'+d.k
 };
 if(coords.length===3&&coords.every(n=>Number.isFinite(n)&&Math.abs(n)<100)){
  const label=ls?.id||(query.get('label')||'Standort').slice(0,35);
  const aim=vec(...coords);
  const ring=new T.Mesh(new T.TorusGeometry(.21,.009,8,40),new T.MeshBasicMaterial({color:0x00cbe1}));
  ring.userData.decor=true;ring.position.copy(aim);ring.raycast=()=>{};scene.add(ring);setTimeout(()=>{scene.remove(ring);ring.geometry.dispose();ring.material.dispose();draw()},7500);

  const found=findAll(label).find(d=>d.id===label&&d.xyz&&Math.hypot(d.xyz[0]-aim.x,d.xyz[1]-aim.y)<.1);
  focus(aim,found?.label||label,found);
  if(found){current=found;active=true;pulse()}
  const tour=document.getElementById('tour');if(meshes&&tour)tour.href='rundgang.html'+location.search+location.hash;
 }
 scene.userData.showFloor=()=>{active=true;projection.checked=through.checked=outlines.checked=true;only.checked=false;sync()};
 if(start==='ebenen'){tab.click();toggleLayer('obj','all');toggleLayer('floor','all')}
 if(start==='bodenlinien')scene.userData.showFloor();
 list.onchange=()=>{if(current?.xyz)go.click()};
 if(start==='suche'){
  tab.click();
  const term=query.get('suche')?.trim().slice(0,90);
  if(term){search.value=term;trade.value='all';filter();if(current?.xyz)go.click()}
 }
 if(direct){
  const i=Number(new URLSearchParams(location.search).get('punkt'))-1;
  if(data[i]?.[0]===start){select(i);go.click()}else {panel.hidden=false;filter()}
 }
}
