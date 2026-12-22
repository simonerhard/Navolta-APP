import * as T from './three.js';
import {items} from './elektropunkte.js';
const extinguishers=[[34.33,2.59,.38,'Eingang'],[10.4,12.79,.29,'Kursraum'],[13.68,32.86,1.42,'Training Nord']];
const isIndicator=d=>d.title==='Türindikator';
const sources=items.filter(d=>['HFM','BM','FW'].includes(d.k));
const outputs=items.filter(d=>d.k==='SG'||isIndicator(d));
const zone=d=>d.room.replace(' gemäss FWLP','').replace('Nebenbereich Kursraum','Kursraum');
export function alarm(scene,{draw,stop,log,focus,say}){
 const key=document.createElement('button'),dlg=document.createElement('dialog');
 key.id='bma';document.getElementById('fire').after(key);
 dlg.id='bmaPanel';document.body.append(dlg);
 dlg.innerHTML=`<style>
 #bmaPanel{box-sizing:border-box;max-height:85dvh;width:min(430px,94vw);background:#102536;color:white;border:1px solid #50728b;border-radius:16px;padding:18px;font:14px/1.45 system-ui}
 #bmaPanel::backdrop{background:#04142077}#bmaPanel button,#bmaPanel select{max-width:100%;font:600 14px system-ui;padding:10px;margin:4px 0;border-radius:8px}
 #bmaPanel select{width:100%;background:white;color:#132939}#bmaPanel label{display:block;margin-top:13px;color:#acc8dc}#bmaPanel output{display:block;margin:14px 0;padding:12px;border-radius:8px;background:#115c54;white-space:pre-line}
 #bmaPanel button:disabled{opacity:.45}#bmaPanel small{color:#bed7e7;display:block;margin-top:8px}
 </style><button style="float:right" id="bmClose">Schliessen</button><b>BMA · Simulation</b><br>Basel · nur im Modell
 <output aria-live="polite"></output><button id="bmQuiet">Ton aus</button> <button id="bmReset">Rückstellen</button>
 <label>Alarmquelle<select id="bmSource"></select></label>
 <button id="bmGo" style="background:#be2337">Testalarm auslösen</button> <button id="bmView">Ansehen</button>
 <label>Türindikatoren und Signalgeber<select id="bmOut"></select></label>
 <button id="bmLocate">Ansehen</button> <button id="bmTest">Anzeigetest · 5 s</button>
 <label>Handfeuerlöscher<select id="bmExt"></select></label><button id="bmShow">Standort ansehen</button>
 <small>Keine Verbindung zur realen Anlage oder Feuerwehr. Raumzuordnung für die Simulation. Die Treppenhäuser mit den Tastern 698 und 699 sind im Rundgang nicht begehbar. Beide lassen sich hier testen.</small>`;
 const q=id=>dlg.querySelector('#bm'+id),status=dlg.querySelector('output');
 q('Source').value='HFM697';
 const active=new Set(),lights=new Map(),meshMap=new Map();
 let audio,osc,volume,muted=false,test,timeout;
 const emit=(p,r,d)=>{
  const o=new T.Mesh(new T.SphereGeometry(r,16,10),new T.MeshBasicMaterial({color:0xff2418,toneMapped:false}));
  o.position.set(...p);o.visible=false;o.userData.decor=true;scene.add(o);lights.set(d,o)
 };
 for(const d of [...sources,...outputs]){
  for(const m of d.mesh||[])meshMap.set(m,d);
  const [x,y,z]=d.xyz;
  if(d.k==='HFM'&&x>=0){
   const group=new T.Group();group.position.set(x,y,z);scene.add(group);
   const part=(w,h,depth,dy,dz,color)=>{
    const o=new T.Mesh(new T.BoxGeometry(w,depth,h),new T.MeshBasicMaterial({color,toneMapped:false}));o.position.set(0,dy,dz);o.userData.alarm=d;group.add(o)
   };
   part(.143,.153,.052,0,0,0xc50919);
   for(const s of [-1,1]){
    part(.107,.082,.004,s*.027,-.009,0x4b1214);part(.096,.071,.004,s*.03,-.009,0xfffbf4);
    part(.036,.028,.01,s*.036,-.01,0xed1623);part(.068,.006,.004,s*.028,.052,0xffffff)
   }
   emit([x,y,z+.076],.012,d)
  }else if(d.k==='SG'||d.k==='BM')emit([x,y,z-(z<3?0:.039)],d.k==='SG'?.107:.026,d);
  if(sources.includes(d))q('Source').add(new Option(d.id+' · '+d.room+(d.k==='FW'?' · Gr. '+d.fw[2]:''),d.id))
 }
 scene.traverse(o=>{if(o.userData.alarmLens)lights.set(items.find(d=>d.id===o.userData.alarmLens),o)});
 for(const [i,e] of extinguishers.entries())q('Ext').add(new Option(e[3],i));
 function on(d){return test===d||active.has(d)||active.size>0&&(d.k==='SG'||isIndicator(d)&&[...active].some(s=>zone(d)===zone(s)))}
 function paint(){
  for(const [d,o] of lights)if(d){
   if(isIndicator(d))o.material.color.setHex(on(d)?0xff1305:0x671b18);else o.visible=on(d)
  }
  const ix=q('Out').selectedIndex;q('Out').replaceChildren();
  for(const d of outputs)q('Out').add(new Option((on(d)?'● EIN':'○ AUS')+' · '+d.id+' · '+d.room,d.id));
  q('Out').selectedIndex=Math.max(0,ix);
  const labels=outputs.filter(d=>isIndicator(d)&&on(d)).map(d=>d.room);
  status.textContent=(active.size?'TESTALARM · '+[...active].map(d=>d.id+' '+d.room).join(', '):'Bereit')+'\nSignalgeber aktiv · '+outputs.filter(d=>d.k==='SG'&&on(d)).length+' / 5\nTürindikatoren · '+(labels.join(', ')||'aus');
  status.style.background=active.size?'#ac1b2f':'#115c54';
  key.textContent=active.size?'BMA · TESTALARM':'BMA';key.style.background=active.size?'#bd1829':'';
  q('Quiet').disabled=!active.size;q('Quiet').textContent=muted?'Ton ein':'Ton aus';
  q('View').disabled=['HFM699','HFM698'].includes(q('Source').value);
  q('Go').textContent=source().k==='HFM'?'Handtaster '+source().fw[2]+' drücken':'Testalarm auslösen';
  q('Go').disabled=active.has(source());draw()
 }
 function sound(){
  if(!active.size||muted){osc?.stop();osc=null;return}
  if(osc)return;
  try{
   audio??=new AudioContext();audio.resume().catch(()=>{});osc=audio.createOscillator();volume=audio.createGain();
   osc.frequency.value=660;volume.gain.value=.022;osc.connect(volume).connect(audio.destination);osc.start()
  }catch{say('Simulation ohne Ton')}
 }
 function source(){return sources.find(d=>d.id===q('Source').value)}
 function output(){return outputs[q('Out').selectedIndex]}
 function show(d){
  stop();if(sources.includes(d))q('Source').value=d.id;
  if(outputs.includes(d))q('Out').value=d.id;paint();if(!dlg.open)dlg.showModal()
 }
 function locate(d){dlg.close();focus(new T.Vector3(...d.xyz),d.id+' · '+d.room,d.normal)}
 function start(d){
  q('Source').value=d.id;
  if(active.has(d))return show(d);
  active.add(d);muted=false;document.dispatchEvent(new Event('bma-demo'));
  sound();paint();log('BMA-Test · '+d.id+' · '+d.room);say('Testalarm · '+d.room+' · Rückstellung über BMA')
 }
 key.onclick=()=>show();q('Close').onclick=()=>dlg.close();dlg.onkeydown=e=>e.stopPropagation();
 q('Source').onchange=paint;q('View').onclick=()=>locate(source());q('Locate').onclick=()=>locate(output());
 q('Go').onclick=()=>start(source());
 q('Quiet').onclick=()=>{muted=!muted;sound();paint()};
 q('Reset').onclick=()=>{active.clear();muted=false;clearTimeout(timeout);test=null;sound();paint();log('BMA-Test zurückgestellt')};
 q('Test').onclick=()=>{test=output();clearTimeout(timeout);paint();locate(test);timeout=setTimeout(()=>{test=null;paint()},5000)};
 q('Show').onclick=()=>{const [x,y,z,room]=extinguishers[q('Ext').selectedIndex];dlg.close();focus(new T.Vector3(x,y,z),'Handfeuerlöscher · '+room)};
 paint();
 return {show,hit(u,i,p){
  const d=u.alarm||(u.alarmLens&&items.find(v=>v.id===u.alarmLens))||(u.g===8&&meshMap.get(i));
  if(d){if(d.k==='HFM')start(d);else show(d);return true}
  if(u.g===10){
   const ix=extinguishers.findIndex(([x,y,z])=>Math.hypot(x-p.x,y-p.y)<.21&&Math.abs(z-p.z)<.37);
   if(ix>=0){q('Ext').selectedIndex=ix;show();return true}
  }
  return false
 }}
}
