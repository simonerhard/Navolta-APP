import {horn} from './vorraum.js';
import {alarmTargets,lamp,room} from './alarmziel.js';
import {switchboard} from './linien.js';
import {centrale,manualPoint} from './zentrale.js';
import * as T from './three.js';
import {items} from './elektropunkte.js';
const extinguishers=[[34.33,2.59,.228,'Eingang'],[10.4,12.79,.29,'Kursraum'],[13.68,32.86,.228,'Training Nord']];
const isIndicator=d=>d.title==='Türindikator';
const sources=items.filter(d=>['HFM','BM','FW'].includes(d.k));
const outputs=items.filter(d=>d.k==='SG'||isIndicator(d)).concat(horn);

export function alarm(scene,{draw,stop,log,focus,say,entrance}){
 const key=document.createElement('button'),dlg=document.createElement('dialog');
 key.id='bma';document.getElementById('fire').after(key);
 dlg.id='bmaPanel';document.body.append(dlg);
 dlg.innerHTML=`<style>
 #bmaPanel{box-sizing:border-box;max-height:93dvh;width:min(610px,96vw);background:#102536;color:white;border:1px solid #50728b;border-radius:16px;padding:18px;font:14px/1.45 system-ui}
 #bmaPanel::backdrop{background:#04142077}#bmaPanel button,#bmaPanel select{max-width:100%;font:600 14px system-ui;padding:10px;margin:4px 0;border-radius:8px}
 #bmaPanel select{width:100%;background:white;color:#132939}#bmaPanel label{display:block;margin-top:13px;color:#acc8dc}#bmaPanel output{display:block;margin:14px 0;padding:12px;border-radius:8px;background:#115c54;white-space:pre-line}
 #bmaPanel button:disabled{opacity:.45}#bmaPanel small{color:#bed7e7;display:block;margin-top:8px}
 #bmaPanel{background:#273139;color:#eef4f6;padding:0 16px 16px;border:4px solid #45525c;border-radius:9px}
 #bmaPanel .bmHead{margin:0 -16px 12px;padding:12px 15px;background:#e7ebeb;color:#19363f;line-height:1.55}
 #bmaPanel .bmHead b{font:bold 21px Arial;color:#007c80;letter-spacing:.04em}
 #bmaPanel button{background:#42535f;color:white;border:1px solid #71848f;border-radius:5px;cursor:pointer}
 #bmaPanel #bmClose{float:right;background:#293a43;padding:6px 12px}
 #bmaPanel button:hover:enabled{filter:brightness(1.18)}
 #bmaPanel nav{display:flex;gap:5px;margin:9px 0}
 #bmaPanel nav button{flex:1;padding:9px 3px}
 #bmaPanel button[aria-pressed=true]{background:#007579;border-color:#6fe6e1}
 #bmaPanel .bmRow{border-top:1px solid #495865;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 0}
 #bmaPanel .bmRow small{margin:0}
 #bmaPanel .bmRow strong:before{content:'●';color:#57dcaf;padding-right:7px}
 #bmaPanel .bmRow[data-state=off] strong:before,#bmaPanel .bmRow[data-state=partial] strong:before{color:#ffd657}
 #bmaPanel .bmRow[data-state=alarm] strong:before{color:#ff5454}
 #bmaPanel .bmRow[data-state=off] button{background:#ffce52;color:#222}
 #bmaPanel .blocked{color:#ffce52;font-weight:700}
 #bmaPanel .pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #bmaPanel fieldset{border:1px solid #526471;min-width:0;padding:9px}
 #bmaPanel #bmGrid{max-height:32dvh;overflow:auto;scrollbar-color:#82969d #1e272e;padding-right:6px}
 #bmaPanel #bmHistory ol{list-style:none;padding:0;font-variant-numeric:tabular-nums}
 #bmaPanel #bmHistory li{border-top:1px solid #526471;padding:8px 0}
 #bmaPanel #bmNote{color:#ffd35c;margin:6px 0}
 #bmaPanel a{display:inline-block;margin-top:9px;color:#91e6eb}#bmaPanel .bmHead b{display:inline}#bmaPanel .bmHead{min-height:66px}#bmaPanel small{line-height:1.4}
 #bmaPanel output{font:600 14px/1.45 monospace;margin:8px 0}
 #bmaPanel #bmCount{margin-top:8px;display:block}
 @media(max-width:450px){#bmaPanel button,#bmaPanel select{font-size:12px;padding:8px}#bmaPanel nav button{font-size:12px}}
 </style><div class="bmHead"><button id="bmClose">Schliessen</button><b>SIEMENS</b> &nbsp; Cerberus<br>Simulation · Basel / 010095 bei Lift A3</div>
 <style>
 #bmaPanel input{border:1px solid #788d9b;width:65px;background:white;color:#172739;padding:7px;font-size:16px;border-radius:6px}
 #bmaPanel #bmClock{display:block;color:#ffda78;font:700 19px system-ui}
 #bmaPanel #bmAck,#bmTool{background:#08755e}#bmaPanel #bmFull{background:#a91b2b}
 #demoFlame{position:fixed;z-index:19;left:50%;top:50%;transform:translate(-50%,18px);pointer-events:none;text-align:center}
 #demoFlame i{display:block;margin:auto;width:32px;height:69px;background:linear-gradient(90deg,#19456f,#4f95bd,#144671);box-shadow:inset 0 14px #aeb8bf;border-radius:5px}
 #demoFlame i:before{content:'';display:block;transform-origin:bottom;margin:auto;position:relative;top:-38px;width:17px;height:37px;background:linear-gradient(#ff9f20,#ffee8b,#64bfff);box-shadow:0 0 22px #ff912f;border-radius:80% 15% 50% 50%;animation:flame54 .17s alternate infinite}
 @keyframes flame54{to{transform:scaleY(.7) skew(8deg)}}
 #demoFlame b{display:block;color:white;padding:6px 12px;background:#162536;border-radius:6px}
 </style>
 <output aria-live="polite"></output><span id="bmClock"></span>
 <button id="bmAck">Quittieren</button> <button id="bmFull">Testalarm sofort</button>
 <button id="bmHome">Zur Zentrale</button> <button id="bmHorn">Zum Horn</button> <button id="bmQuiet">Ton aus</button> <button id="bmReset">Rückstellen</button>
 <div id="bmFaults"></div><span id="bmCount"></span>
 <nav><button data-bm-tab>Meldertest</button><button data-bm-tab>Gruppen / Linien</button><button data-bm-tab>Ereignisse</button></nav>
 <section id="bmExercise"><label>Alarmquelle<select id="bmSource"></select></label>
 <div id="bmRoute"></div>
 <button id="bmGo" style="background:#be2337">Testalarm auslösen</button> <button id="bmView">Ansehen</button>
 <button id="bmTool">Virtuelles Feuerzeug</button>
 <small id="bmHelp">Für den Feuerzeugtest einen BM wählen. Nur Simulation, keine echte Flamme verwenden.</small>
 <details><summary style="cursor:pointer;margin-top:12px">Übungszeiten einstellen</summary>
 <label>Quittieren innerhalb von <input id="bmDelay" type="number" min="1" max="600" value="15"> s</label>
 <label>Erkundungszeit <input id="bmTime" type="number" min="1" max="1800" value="60"> s</label>
 <small>Beispielwerte für den nächsten Test. Ohne Quittierung oder nach Ablauf der Erkundung startet der Sammelalarm im Modell. Handtaster lösen ihn sofort aus.</small></details>
 <label>Türindikatoren und Signalgeber<select id="bmOut"></select></label>
 <button id="bmLocate">Ansehen</button> <button id="bmTest">Anzeigetest · 5 s</button>
 <label>Handfeuerlöscher<select id="bmExt"></select></label><button id="bmShow">Standort ansehen</button>
 <small>Keine Verbindung zur realen Anlage oder Feuerwehr. Vorraum 010095 bei Lift A3 gemäss FWLP. Räume und Montagehöhen schematisch. Modellmasse in den ergänzten EG-Bereichen wie im Studio angenommen.</small></section>`;
 const q=id=>dlg.querySelector('#bm'+id),status=dlg.querySelector('output');
 let circuit;

 const screen=centrale(scene),flame=document.createElement('div');
 flame.id='demoFlame';flame.hidden=true;flame.innerHTML='<i></i><b></b>';document.body.append(flame);
 let phase=0,until=0,seconds=0,ignition,timer;
 function clock(){
  const left=until?Math.max(0,Math.ceil((until-performance.now())/1000)):0;
  const countdown=until?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'';
  const title=['Bereit','Quittieren','Erkundung','Testalarm'][phase];
  q('Clock').textContent=until?title+' · '+countdown:'';
  key.textContent=phase?'BMA · '+title+' '+countdown:circuit?.preview()?'BMA · '+circuit.preview()+' aus':'BMA';
  const first=[...active][0];screen(title,first?first.id+' · '+room(first)+(active.size>1?'  +'+(active.size-1):''):undefined,first?[countdown,circuit.description(first)].filter(Boolean).join(' · '):countdown,phase===3?2:+!!phase,circuit?.preview()||0);draw()
 }
 function change(next,duration=0){
  clearInterval(timer);phase=next;until=duration?performance.now()+duration*1000:0;
  if(until)timer=setInterval(()=>{
   if(performance.now()>=until){change(3);return}clock()
  },500);
  muted=phase===2;
  sound();paint();
  if(phase)circuit.record(['','Quittierung offen','Erkundung','Sammelalarm im Modell'][phase]+(duration?' · '+duration+' s':''));
  if(phase)log('BMZ · '+['','Quittierung offen','Erkundung','Sammelalarm im Modell'][phase]+(duration?' · '+duration+' s':''))
 }
 function delay(name){
  const f=q(name);f.value=Math.min(+f.max,Math.max(1,Math.round(Number(f.value)||Number(f.defaultValue))));return Number(f.value)
 }
 function cancelTool(){clearTimeout(ignition);flame.hidden=true}
 
 const active=new Set(),lights=new Map(),meshMap=new Map();
 const targets=alarmTargets({dlg,scene,focus,draw,stop,show,active});
 let audio,osc,volume,muted=false,test,timeout;
 const emit=(p,r,d)=>{
  const o=new T.Mesh(new T.SphereGeometry(r,16,10),new T.MeshBasicMaterial({color:0xff2418,toneMapped:false}));
  o.position.set(...p);o.visible=false;o.userData.decor=true;scene.add(o);lights.set(d,o)
 };
 for(const d of [...sources,...outputs]){
  for(const m of d.mesh||[])meshMap.set(m,d);
  const [x,y,z]=d.xyz;
  if(d.id==='HFM698'||d.id==='HFM699'){d.normal=d.id==='HFM698'?2:1;emit([x+(d.normal===1?.09:0),y+(d.normal===2?.09:0),z+.05],.024,d)}else if(d.id==='HFM697'){
   manualPoint(scene,d);
   emit([27.258,y,z+.076],.012,d)
  }else if(d.k==='SG'||d.k==='BM')emit([d===horn?65.315:x,y,z-(z<3?0:.039)],d.k==='SG'?.107:.026,d);
  if(sources.includes(d))q('Source').add(new Option(d.id+' · '+room(d)+(d.k==='FW'?' · Gr. '+d.fw[2]:''),d.id))
 }
 const halos=new Map();
 scene.traverse(o=>{if(o.userData.alarmLens)lights.set(items.find(d=>d.id===o.userData.alarmLens),o)});
 const glow=document.createElement('canvas');glow.width=glow.height=96;
 const context=glow.getContext('2d'),gradient=context.createRadialGradient(48,48,0,48,48,48);
 gradient.addColorStop(0,'#ff3c0c');gradient.addColorStop(.24,'#ff1000ac');gradient.addColorStop(1,'#ff0d0000');
 context.fillStyle=gradient;context.fillRect(0,0,96,96);
 const haloMap=new T.CanvasTexture(glow);haloMap.colorSpace=T.SRGBColorSpace;
 for(const [d,o] of lights)if(d&&isIndicator(d)){
  const halo=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,toneMapped:false}));
  halo.position.copy(o.position);halo.position.addScaledVector(o.getWorldDirection(new T.Vector3()),.015);halo.scale.set(.205,.158,1);halo.userData.decor=true;
  scene.add(halo);halos.set(d,halo);o.material.toneMapped=false
 }
 for(const [i,e] of extinguishers.entries())q('Ext').add(new Option(e[3],i));
 function on(d){return test===d||active.has(d)||active.size>0&&(d.k==='SG'&&phase===3||isIndicator(d)&&[...active].some(s=>lamp(s)?.id===d.id))}
 function paint(){
  for(const [d,o] of lights)if(d){
   if(isIndicator(d)){o.material.color.setHex(on(d)?0xff1305:0x440f0c);halos.get(d).visible=on(d)}else o.visible=on(d)
  }
  const ix=q('Out').selectedIndex;q('Out').replaceChildren();
  for(const d of outputs)q('Out').add(new Option((on(d)?'● EIN':'○ AUS')+' · '+d.id+' · '+d.room,d.id));
  q('Out').selectedIndex=Math.max(0,ix);
  const labels=outputs.filter(d=>isIndicator(d)&&on(d)).map(d=>d.room);
  status.textContent=(active.size?'TESTALARM · '+[...active].map(d=>d.id+' '+room(d)).join(', '):'Bereit')+'\nSignalgeber aktiv · '+outputs.filter(d=>d.k==='SG'&&on(d)).length+' / 6\nTürindikatoren · '+(labels.join(', ')||'aus');
  status.style.background=phase===3?'#ac1b2f':phase?'#7f4a10':'#115c54';
  q('Ack').disabled=phase!==1;q('Full').disabled=phase!==1&&phase!==2;
  circuit.render();targets.render(circuit);
  q('Tool').disabled=!!circuit.why(source())||source().k!=='BM'||active.has(source())||!flame.hidden;
  q('Time').disabled=q('Delay').disabled=!!phase;
  clock();
  key.style.background=active.size?'#bd1829':circuit.preview()?'#885000':'';
  q('Quiet').disabled=!active.size;q('Quiet').textContent=muted?'Ton ein':'Ton aus';
  q('View').disabled=false;
  q('Go').textContent=source().k==='HFM'?'Handtaster '+source().fw[2]+' drücken':'Testalarm auslösen';
  q('Go').disabled=!!circuit.why(source())||active.has(source());draw()
 }
 function sound(){
  if(!active.size||muted){osc?.stop();osc=null;return}
  if(osc){osc.frequency.value=phase===3?660:420;return}
  try{
   audio??=new AudioContext();audio.resume().catch(()=>{});osc=audio.createOscillator();volume=audio.createGain();
   osc.frequency.value=phase===3?660:420;volume.gain.value=.022;osc.connect(volume).connect(audio.destination);osc.start()
  }catch{say('Simulation ohne Ton')}
 }
 function source(){return sources.find(d=>d.id===q('Source').value)}
 function output(){return outputs[q('Out').selectedIndex]}
 function show(d){
  stop();targets.clear();circuit.tab(0);if(sources.includes(d)){q('Source').value=d.id;circuit.sync(d)}
  if(outputs.includes(d))q('Out').value=d.id;paint();if(!dlg.open)dlg.showModal()
 }
 function locate(d){dlg.close();focus(d.id==='HFM697'?new T.Vector3(27.265,2.95,1.4):new T.Vector3(...d.xyz),d.id+' · '+room(d),d.id==='HFM697'?1:d.normal)}
 function start(d){
  q('Source').value=d.id;
  if(circuit.why(d)){
   cancelTool();const msg=d.id+' · Test gesperrt · '+circuit.why(d);
   circuit.record(msg);say(msg);paint();return
  }
  circuit.sync(d);if(active.has(d))return show(d);
  circuit.record(d.id+' · '+room(d)+' · Test ausgelöst');
  active.add(d);muted=false;document.dispatchEvent(new Event('bma-demo'));
  cancelTool();seconds=delay('Time');
  change(d.k==='HFM'||active.size>1?3:1,d.k==='HFM'||active.size>1?0:delay('Delay'));
  log('BMA-Test · '+d.id+' · '+room(d));say('Testalarm · '+room(d)+' · Zentrale über BMA')
 }
 q('Source').value='BM2';
 circuit=switchboard({dlg,sources,active,paint,log,select:q('Source'),showTest:show});
 q('Ack').onclick=()=>{if(phase===1)change(2,seconds)};
 q('Full').onclick=()=>change(3);
 q('Horn').onclick=()=>{dlg.close();focus(new T.Vector3(...horn.xyz),'Horn · Eingang 010095',-1)};q('Home').onclick=()=>{dlg.close();entrance()};
 q('Tool').onclick=()=>{
  const d=source();if(d.k!=='BM')return;
  cancelTool();locate(d);
  try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
  flame.querySelector('b').textContent='Simulation · '+d.id;flame.hidden=false;
  ignition=setTimeout(()=>start(d),2300)
 };
 key.onclick=()=>show();q('Close').onclick=()=>dlg.close();dlg.onkeydown=e=>e.stopPropagation();
 q('Source').onchange=()=>{circuit.sync(source());paint()};q('View').onclick=()=>locate(source());q('Locate').onclick=()=>locate(output());
 q('Go').onclick=()=>start(source());
 q('Quiet').onclick=()=>{muted=!muted;sound();paint()};
 q('Reset').onclick=()=>{circuit.record('Test zurückgestellt · Schaltzustände bleiben erhalten');active.clear();muted=false;clearTimeout(timeout);test=null;cancelTool();change(0);log('BMA-Test zurückgestellt')};
 q('Test').onclick=()=>{test=output();clearTimeout(timeout);paint();locate(test);timeout=setTimeout(()=>{test=null;paint()},5000)};
 q('Show').onclick=()=>{const [x,y,z,room]=extinguishers[q('Ext').selectedIndex];dlg.close();focus(new T.Vector3(x,y,z),'Handfeuerlöscher · '+room)};
 paint();
 return {show,routes(){show();circuit.tab(1)},hit(u,i,p){
  if(u.horn){show(horn);return true}
  if(u.bmz){
   if(p.x<54.431&&p.z<1.245){show();circuit.tab(1);return true}
   if(p.x<54.431&&p.z>1.245&&p.z<1.322&&p.y>14.685&&p.y<15.335){
    const btn=q(p.y>15.12?'Ack':p.y>14.90?'Quiet':'Reset');
    if(!btn.disabled){btn.click();say(btn.textContent==='Rückstellen'?'Übung zurückgestellt':key.textContent);return true}
   }
   show();return true
  }
  const d=u.alarm||(u.alarmLens&&items.find(v=>v.id===u.alarmLens))||(u.g===8&&meshMap.get(i));
  if(d){if(d.k==='HFM')start(d);else show(d);return true}
  if(u.g===10){
   const ix=extinguishers.findIndex(([x,y,z])=>Math.hypot(x-p.x,y-p.y)<.21&&Math.abs(z-p.z)<.37);
   if(ix>=0){q('Ext').selectedIndex=ix;show();return true}
  }
  return false
 }}
}
