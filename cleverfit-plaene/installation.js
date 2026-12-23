import * as T from './three.js';
import './planregister.js';
import {items as bim} from './elektropunkte.js';

const titles={ist:'400 · Starkstrom',isw:'500 · Schwachstrom',iba:'300 · Brandmeldeanlage'};
const colors=[0xc63830,0x0879c6,0x008064,0xd37610,0xbd291f,0x147963,0x006d58];
const vec=(...xyz)=>new T.Vector3(...xyz);
export function installation(scene,start,draw,focus,meshes,cut){
 const data=window.cfPlanData,tab=document.createElement('button'),panel=document.createElement('section');
 tab.textContent='Installation';document.getElementById('electric').after(tab);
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
 </style><header><b>Installation · Basel</b><button>Schliessen</button></header>
 <small>Verbindliche Pläne · Druck 22.12.2026</small>
 <select aria-label="Gewerk"></select>
 <article><label><input type="checkbox" checked>Objekte</label><label><input type="checkbox" checked>Info zur Auswahl</label><label><input type="checkbox">Nur Auswahl</label></article>
 <label><input type="checkbox">Planlinien am Boden</label>
 <input type="search" placeholder="Suchen, z. B. AD5, 51F3 oder Rack" aria-label="Kennzeichen oder Zuleitung">
 <select aria-label="Betriebsmittel"></select>
 <main></main><article><button class="primary">Zum Standort</button><button>Plan & Messen</button><a target="_blank" rel="noopener">PDF ↗</a></article>
 <small>Die P-Nummern dienen der Navigation. Positionen aus dem Rasterplan, Höhen aus dem Modell oder schematisch. Bestehende BIM- und FWLP-Objekte separat prüfen.</small>`;
 panel.hidden=true;document.body.append(panel);
 const [trade,list]=panel.querySelectorAll('select'),[objects,info,only,projection,search]=panel.querySelectorAll('input'),[close,go,toPlan]=panel.querySelectorAll('button'),card=panel.querySelector('main');
 const query=new URLSearchParams(location.search),ls=window.cfSpeakers?.find(d=>d.id===query.get('ls'));
 const coords=ls?[ls.x,ls.y,ls.z]:(query.get('focus')||'').split(',').map(Number);
 const direct=Object.hasOwn(titles,start);
 const links=document.createElement('article');
 for(const [label,lightPlan] of [['Lichtplan','light'],['400 Starkstrom','ist']]){
  const link=document.createElement('button');link.textContent=label;link.onclick=()=>{if(parent!==window)parent.postMessage({lightPlan,lamp:query.get('label')},location.origin);else location.href='./#'+lightPlan};links.append(link)
 }
 panel.append(links);
 for(const [k,t] of Object.entries(titles))trade.add(new Option(t,k));
 if(direct)trade.value=start;
 const img=new Image();img.onload=()=>{if(active)render()};img.src='belege.webp';
 const tray=[];scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(o.isMesh&&o.userData.g===0&&(o.userData.existing||o.userData.bim))tray.push(o)});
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
  if(t<3){
   const r=new T.Raycaster(vec(x,y,2.15),vec(0,0,1),0,2.5);
   const hit=r.intersectObjects(tray,false)[0];
   if(hit){z=hit.point.z-.025;source='Unterkante BIM-Trasse'}
   else source='Kein Trassentreffer · Höhe schematisch'
  }
  group.position.set(x,y,z);group.rotation.z=ori*Math.PI/2;scene.add(group);
  function part(geometry,color,X=0,Y=0,Z=0){
   const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.62,clippingPlanes:cut?[cut]:[]}));
   group.add(m);m.position.set(X,Y,Z);parts.push(m);
   m.userData={g:8,ends:[Infinity],planName:"P"+(i+1)+" · "+n,planInfo:()=>select(i)};meshes?.push(m);return m
  }
  function box(a,b,d,color,...xyz){return part(new T.BoxGeometry(a,b,d),color,...xyz)}
  if(exact){
   const halo=part(new T.TorusGeometry(.125,.007,6,32),c);halo.userData.decor=true;halo.raycast=()=>{};if(z>1&&z<2.6)halo.rotation.x=Math.PI/2;
  }else if(t<3){
   box(.09,.09,.046,0xd5dfe4);box(.09,.09,.004,0xf7fafc,0,0,-.023);box(.059,.018,.002,c,0,0,-.026);
   for(const a of [-1,1])for(const b of [-1,1])part(new T.CylinderGeometry(.003,.003,.002,8),0x596674,.034*a,.034*b,-.026).rotation.x=Math.PI/2;
   for(const a of [-1,1])part(new T.CylinderGeometry(.011,.011,.018,12),0x607585,0,a*.052,0);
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
  ctx.fillStyle='white';ctx.font='bold 32px sans-serif';ctx.fillText('P'+(i+1)+' · '+n,25,40,470);ctx.font='28px sans-serif';ctx.fillStyle='#a6e9ff';ctx.fillText(f+(t<3?' · '+w:''),25,83,468);
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
  const label=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,clippingPlanes:cut?[cut]:[]}));label.renderOrder=880;
  label.scale.set(.99,.201,1);label.position.z=z>2.6?-.24:.24;group.add(label);
  const node={group,label,source,parts};nodes.set(i,node);return node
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
 let tick=0;
 function pulse(){
  cancelAnimationFrame(tick);locator.visible=false;
  const i=Number(list.value);
  if(!active||!list.value||data[i][0]!=='ist'||!objects.checked){draw();return}
  locator.position.copy(build(i).group.position);locator.visible=true;
  const start=performance.now(),still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function step(now){
   const elapsed=now-start,p=still?0:(1-Math.cos(elapsed*Math.PI/550))/2;
   locator.scale.setScalar((meshes ? .052:.10)*(1+.68*p));
   locator.material.opacity=1-.58*p;draw();
   if(elapsed<5500)tick=requestAnimationFrame(step);
   else{locator.visible=false;draw()}
  }
  step(start)
 }

 const overlays=new Map();
 function sync(){
  const k=trade.value;
  if(projection.checked&&!overlays.has(k)){
   const texture=new T.TextureLoader().load(k+'-lage.webp',draw);
   texture.colorSpace=T.SRGBColorSpace;
   const floor=new T.Mesh(new T.PlaneGeometry(8500/157.5,6820/157.5),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
   floor.position.set((5000-901)/157.5,(7652-4090)/157.5,.04);
   floor.userData.decor=true;floor.raycast=()=>{};scene.add(floor);overlays.set(k,floor)
  }
  for(const [p,obj] of overlays)obj.visible=active&&projection.checked&&k===p;

  for(const [i,{group,label,parts}] of nodes){
   const show=active&&data[i][0]===trade.value&&(!only.checked||i===+list.value)&&[...list.options].some(o=>+o.value===i);
   group.visible=show;parts.forEach(p=>p.visible=objects.checked);label.visible=info.checked&&(i===+list.value||search.value.trim().length>0);
   label.scale.setScalar(1);const scale=i===+list.value?1.02:.67;label.scale.set(scale,scale*.203,1)
  }
  tab.textContent=active&&(info.checked||objects.checked||projection.checked)?'Installation ✓':'Installation';draw()
 }
 function render(){
  card.replaceChildren();go.disabled=toPlan.disabled=!list.value;
  const pdf=panel.querySelector('a');pdf.href=trade.value+'.pdf';
  if(!list.value){card.textContent='Keine Treffer';return}
  const i=+list.value,[k,u,v,t,n,f,w]=data[i],node=build(i);
  const match=f.match(/(\d+)F\d/),sheet=match?Number(match[1]):0;
  card.innerHTML='<b>P'+(i+1)+' · '+n+'</b><br>'+f+' · '+w+'<small>'+(t<3?'AP 90 × 90 × 50 mm · ':'')+node.source+' · Z ≈ '+node.group.position.z.toFixed(2)+' m</small>';
  if(sheet){const link=document.createElement('a');link.href='uv.pdf#page='+(sheet-(sheet>=50?26:25));link.target='_blank';link.rel='noopener';link.textContent='Schema · Blatt '+sheet+' ↗';link.style.display='inline-block';card.append(link)}
  if(!info.checked){card.replaceChildren();return}
  if(img.naturalWidth){
   const cv=document.createElement('canvas');cv.width=384;cv.height=256;const ctx=cv.getContext('2d');ctx.drawImage(img,i%10*384,Math.floor(i/10)*256,384,256,0,0,384,256);
   ctx.beginPath();ctx.arc(192,128,18,0,Math.PI*2);ctx.strokeStyle='#052f54';ctx.lineWidth=2;ctx.stroke();card.append(cv)
  }
 }
 function filter(){
  const prev=list.value;list.replaceChildren();
  data.forEach(([p,x,y,t,n,f,w],i)=>{
   const label='P'+(i+1)+' · '+n+' · '+f;
   if(p===trade.value&&(label+' '+w).toLowerCase().includes(search.value.trim().toLowerCase())){
    list.add(new Option(label,String(i)));build(i)
   }
  });
  if([...list.options].some(o=>o.value===prev))list.value=prev;
  sync();render();pulse()
 }
 function select(i){panel.hidden=false;active=true;trade.value=data[i][0];search.value='';filter();list.value=String(i);sync();render();pulse()}
 panel.addEventListener("pointerdown",e=>e.stopPropagation());panel.addEventListener("wheel",e=>e.stopPropagation());tab.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden){active=true;filter()}};
 close.onclick=()=>panel.hidden=true;
 for(const q of [search,objects,info,only,projection,trade,list])q.oninput=filter;
 search.onkeydown=e=>e.stopPropagation();
 go.onclick=()=>{const i=+list.value;only.checked=true;objects.checked=true;sync();pulse();focus(build(i).group.position.clone(),list.selectedOptions[0].textContent);if(innerWidth<700)panel.hidden=true};
 toPlan.onclick=()=>{const point=+list.value+1;if(parent!==window)parent.postMessage({cfInstall:trade.value,point},location.origin);else location.href='./?punkt='+point+'#'+trade.value};
 if(coords.length===3&&coords.every(n=>Number.isFinite(n)&&Math.abs(n)<100)){
  const label=ls?.id||(query.get('label')||'Standort').slice(0,35);
  const aim=vec(...coords);
  const ring=new T.Mesh(new T.TorusGeometry(.21,.009,8,40),new T.MeshBasicMaterial({color:0x00cbe1}));
  ring.userData.decor=true;ring.position.copy(aim);ring.raycast=()=>{};scene.add(ring);setTimeout(()=>{scene.remove(ring);ring.geometry.dispose();ring.material.dispose();draw()},7500);
  focus(aim,label);
  const tour=document.getElementById('tour');if(meshes&&tour)tour.href='rundgang.html'+location.search+location.hash;
 }
 if(direct){
  const i=Number(new URLSearchParams(location.search).get('punkt'))-1;
  if(data[i]?.[0]===start){select(i);go.click()}else {panel.hidden=false;filter()}
 }
}
