import * as T from './three.js';
import {items} from './elektropunkte.js';
const all=window.cfAnchors.map(([type,id,x,y,z,i])=>({id,type,i,p:new T.Vector3(x,y,z)})),index=new Map(all.map(d=>[d.i,d]));
for(const d of items)if(d.k==='SD'&&d.mesh)for(const i of d.mesh)index.set(i,index.get(d.mesh[0]));
const electricalCenters=new Map();
for(const d of items)if(d.xyz&&['PIR','S','RJ','HFM','BM','SG','A'].includes(d.k))
 for(const i of d.mesh||[])electricalCenters.set(i,d);
const fmt=n=>n.toFixed(2).replace('.',',')+' m ('+Math.round(n*100)+' cm)';
const mode=document.createElement('select');
mode.innerHTML='<option value="auto">Auto</option><option value="h">Horizontal</option><option value="v">Vertikal</option><option value="d">Diagonal · frei</option>';
mode.id='dimension';mode.title='Messrichtung';mode.setAttribute('aria-label',mode.title);
const walk=!!document.getElementById('world');
if(walk)document.getElementById('measurement').prepend(mode);
else{document.getElementById('clear').before(mode);mode.hidden=true}
function target(hit,g,i,name){
 const p=hit.point.clone(),u=hit.object.userData;
 let a=u.anchor||((g===8||u.appliance!==undefined)&&index.get(u.appliance??i));
 if(walk&&(g===8||u.appliance!==undefined)){
  const device=electricalCenters.get(u.appliance??i);
  if(device)return {p:new T.Vector3(...device.xyz),name:device.id}
 }
 if(!a&&(g===8||u.appliance!==undefined)){
  let r=.21;for(const d of all){const t=d.p.distanceTo(p);if(t<r){r=t;a=d}}
 }
 if(a)return {p:a.p.clone(),name:({SD:'Steckdose',L:'Leuchte',NL:'Notleuchte',P:'Piktogramm',W:'Exit'}[a.type])+' '+a.id};
 const normal=hit.face?.normal.clone().transformDirection(hit.object.matrixWorld);
 if(normal&&[2,5,7,10,15].includes(g)){
  if(Math.abs(normal.z)>.92&&(p.z<.24||p.z>2.33))return {name:p.z<.24?'Boden':'Decke',p,vertical:true};
  if(Math.abs(normal.z)<.08){normal.z=0;return {name:'Wand',p,wall:normal.normalize()}}
 }
 return {p,name:name&&name!=='Teil'?name.slice(0,28):'Bauteil'}
}
export function ruler(group,label,camera,render){
 const pts=[],multi=document.createElement('button'),undo=document.createElement('button');
 multi.title='Mehrpunktmessung ein- oder ausschalten';undo.textContent='Zurück';mode.after(multi,undo);
 const take=document.createElement('button');take.textContent='+ Ausmass';take.hidden=true;
 if(typeof undo.after==='function')undo.after(take);
 let chain=false;
 function sync(){
  take.hidden=mode.hidden||pts.length<2;
  multi.hidden=undo.hidden=mode.hidden;undo.disabled=!pts.length;
  multi.textContent=chain?'Mehrpunkt ✓':'Mehrpunkt';multi.setAttribute('aria-pressed',chain);
  multi.style.background=chain?'#007588':'';multi.style.color=chain?'white':''
 }
 multi.onclick=()=>{chain=!chain;if(!chain)pts.splice(2);refresh()};
 undo.onclick=()=>{pts.pop();refresh()};sync();
 function erase(){
  for(const o of group.children){o.material.dispose();o.geometry.dispose()}group.clear()
 }
 function reset(active){
  pts.length=0;erase();mode.hidden=!active;sync();label.textContent=active?'Bezugspunkt antippen':'';render()
 }
 function dot(p,color){
  const m=new T.Mesh(new T.SphereGeometry(Math.max(.01,camera.position.distanceTo(p)*.004),10,8),new T.MeshBasicMaterial({color,depthTest:false}));m.position.copy(p);m.renderOrder=502;group.add(m)
 }
 function line(p,q,helper=false){
  const m=new T.Line(new T.BufferGeometry().setFromPoints([p,q]),helper?new T.LineDashedMaterial({color:0x558799,dashSize:.06,gapSize:.04,depthTest:false}):new T.LineBasicMaterial({color:0xff3259,depthTest:false}));
  m.computeLineDistances();m.renderOrder=helper?500:501;group.add(m)
 }
 function refresh(){
  sync();erase();let sum=0;
  const raw=mode.value==='d',points=pts.map(t=>raw?{p:t.raw,name:'Freier Punkt'}:t);
  label.textContent=points.length?points[0].name+' · Ziel wählen':'Bezugspunkt antippen';
  if(points.length)dot(points[0].p,0xffb500);
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j];
  const ref=a.wall||a.vertical?a:b.wall||b.vertical?b:a,end=ref===a?b:a;
  const delta=end.p.clone().sub(ref.p),perp=ref.wall&&Math.abs(delta.dot(ref.wall))>.003,v=mode.value==='v'||mode.value==='auto'&&(ref.vertical||!ref.wall&&Math.hypot(delta.x,delta.y)<.015);
  const q=end.p.clone();
  if(raw)q.copy(ref.p);else if(v)q.z=ref.p.z;
  else if(perp)q.addScaledVector(ref.wall,-delta.dot(ref.wall));
  else q.copy(ref.p).setZ(end.p.z);
  line(q,end.p);if(!raw){line(q,ref.p,true);dot(q,0x00b6df)}dot(b.p,0xff3259);
   const dist=q.distanceTo(end.p);sum+=dist;
   const title=raw?'Diagonal':v?'Vertikal':perp?'Wandabstand':'Horizontal';
   label.textContent=(chain?'Strecke '+j:a.name+' → '+b.name)+' · '+title+' ≈ '+fmt(dist)
  }
  take.disabled=!(sum>0);
  take.onclick=()=>window.cfAusmass?.({length:sum,source:(walk?'Rundgang':'3D')+' · '+(mode.selectedOptions?.[0]?.text||mode.value)+' · '+(pts.length-1)+' Teilstrecken · '+sum.toFixed(2)+' m',ref:pts.map(t=>t.name).join(' > ').slice(0,95)});
  if(chain&&pts.length>1)label.textContent+=' · Gesamt ≈ '+fmt(sum);
  render()
 }
 mode.onchange=refresh;
 return {reset,pick(hit,g,i,name){
  if(!chain&&pts.length>=2)pts.length=0;
  pts.push({...target(hit,g,i,name),raw:hit.point.clone()});refresh()
 }}
}
// Die weissen Zeichen werden aus den Originaldreiecken des BIM abgeleitet.
export function emergency(parent,meshes,cut,draw){
 const btn=document.getElementById('nlBtn'),tiles=[],clip=cut?[cut]:[];
 const material=color=>new T.MeshBasicMaterial({color,clippingPlanes:clip,side:T.DoubleSide});
 const white=material(0xffffff),green=material(0x007649),glow=material(0xfff5ae);
 function add(geometry,mat,d){
  const m=new T.Mesh(geometry,mat);m.userData={g:8,anchor:d,ends:[Infinity],emergency:true};tiles.push(m);parent.add(m);meshes?.push(m);return m
 }
 for(const d of all){
  if(d.type==='NL'){
   const m=add(new T.CylinderGeometry(.132,.132,.024,24),glow,d);m.rotation.x=Math.PI/2;m.position.copy(d.p);
   add(new T.TorusGeometry(.14,.012,6,24),green,d).position.copy(d.p);
  }
  if(d.type==='W'){
   const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#007649';g.fillRect(0,0,128,128);g.fillStyle='white';g.font='bold 49px sans-serif';g.textAlign='center';g.fillText('EXIT',64,82);
   const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
   const m=add(new T.BoxGeometry(.314,.314,.314),new T.MeshBasicMaterial({map:texture,clippingPlanes:clip}),d);m.position.copy(d.p);m.rotation.x=Math.PI/2
  }
 }
 const seen=new Set();
 for(const obj of [...parent.children]){
  const u=obj.userData;if(!(u.g===8||u.elIndex)||u.emergency||u.appliance!==undefined)continue;
  const geo=obj.geometry;if(!geo?.index||seen.has(geo))continue;seen.add(geo);
  const idx=geo.index.array,pos=geo.attributes.position,by=new Map();
  let k=0;
  for(let j=0;j<idx.length;j+=3){
   if(u.ends)while(k<u.ends.length&&u.ends[k]<=j/3)k++;
   const i=u.elIndex?u.elIndex[idx[j]]:k;
   const owner=owners[i];if(!owner)continue;
   if(!by.has(i))by.set(i,[]);by.get(i).push(idx[j],idx[j+1],idx[j+2])
  }
  for(const [i,tris] of by){
   const d=index.get(owners[i]),geo2=new T.BufferGeometry();geo2.setAttribute('position',pos);geo2.setIndex(tris);
   const m=add(geo2,+i===d.i?green:white,d);
   const axis=[2616,2621,2622,2625,2626].includes(d.i)?'y':'x';
   m.scale[axis]=+i===d.i?1.13:1.25;m.position[axis]=d.p[axis]*(1-m.scale[axis]);
  }
 }
 let on=true;
 function update(){for(const m of tiles)m.visible=on;btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'Notlicht ✓':'Notlicht';btn.style.background=on?'#007355':'';btn.style.color=on?'white':'';draw()}
 btn.title='BIM · 40 Notleuchten von 41 laut Planlegende, 13 Piktogramme, 2 Exit-Würfel';
 btn.onclick=()=>{on=!on;update()};update()
}
const owners={"2615": 2615, "2900": 2615, "3368": 2615, "2616": 2616, "3825": 2616, "3826": 2616, "2153": 2617, "2617": 2617, "3263": 2617, "2618": 2618, "2901": 2618, "3369": 2618, "2155": 2619, "2619": 2619, "3262": 2619, "2620": 2620, "2903": 2620, "3852": 2620, "2621": 2621, "2899": 2621, "3371": 2621, "2622": 2622, "3342": 2622, "3737": 2622, "2623": 2623, "2898": 2623, "3370": 2623, "2624": 2624, "2902": 2624, "3372": 2624, "2154": 2625, "2625": 2625, "3264": 2625, "2626": 2626, "2897": 2626, "3851": 2626, "2156": 2627, "2627": 2627, "3265": 2627};
