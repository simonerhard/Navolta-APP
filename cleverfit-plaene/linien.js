// Lokaler Übungszustand. Keine Kommunikation mit einer realen Zentrale.
export function switchboard({dlg,sources,active,paint,log,select,showTest}){
 const ids=['601','602','603','697','698','699','1400','1600','1904','1905','1906','Grün','Rot','BIM'];
 const lines=['L1520','Übung B'];
 const label=k=>lines.includes(k)?'Linie '+k:k==='BIM'?'BIM · offen':k==='Grün'||k==='Rot'?'Planfarbe '+k+' · offen':'Gruppe '+k;
 const off=new Set(),route=new Map(),history=[];
 const initial=d=>({group:d.fw?.[2]||'BIM',line:d.fw?'L1520':'Übung B'});
 for(const d of sources)route.set(d.id,initial(d));
 const path=d=>route.get(d.id);
 const blocked=d=>{const r=path(d);return [r.line,r.group].filter(k=>off.has(k))};
 const why=d=>blocked(d).map(label).join(' + ');
 const matches=k=>sources.filter(d=>[path(d).group,path(d).line].includes(k));
 const q=id=>dlg.querySelector('#bm'+id);
 const area=document.createElement('section');area.id='bmRouting';area.hidden=true;
 area.innerHTML=`<div id="bmGrid"></div><p id="bmNote" role="status"></p>
 <fieldset><legend>Zuordnung für diese Übung</legend>
 <select aria-label="Meldepunkt" id="bmPoint"></select>
 <div class="pair"><select aria-label="Linie" id="bmLine"></select><select aria-label="Gruppe" id="bmGroup"></select></div>
 <button id="bmApply">Zuordnen</button> <button id="bmTry">Melder prüfen</button>
 </fieldset>
 <small>Plan 70118668 · L1520. Farbmarkierungen und BIM-Melder ohne bestätigte Gruppe sind als offen geführt. Übung B ist eine virtuelle Linie. Die Zuordnung ist lokal und endet beim Neuladen.</small>
 <a href="fwlp.pdf" target="_blank" rel="noopener">Siemens-Plan ansehen ↗</a>`;
 dlg.append(area);
 const events=document.createElement('section');events.hidden=true;events.id='bmHistory';
 events.innerHTML='<h3>Ereignisse · aktuelle Übung</h3><ol></ol>';dlg.append(events);
 const tabs=dlg.querySelectorAll('[data-bm-tab]');
 function tab(n){
  for(const [i,b] of [...tabs].entries())b.setAttribute('aria-pressed',String(n===i));
  q('Exercise').hidden=n!==0;area.hidden=n!==1;events.hidden=n!==2;
  dlg.scrollTop=0
 }
 tabs.forEach((b,i)=>b.onclick=()=>tab(i));
 function record(t){
  history.unshift(new Date().toLocaleTimeString('de-CH')+'   '+t);
  history.length=Math.min(80,history.length);
  events.querySelector('ol').replaceChildren(...history.map(v=>{const el=document.createElement('li');el.textContent=v;return el}))
 }
 function notify(t){q('Note').textContent=t;record(t);log(t)}
 for(const d of sources)q('Point').add(new Option(d.id+' · '+d.room,d.id));
 for(const k of lines)q('Line').add(new Option(label(k),k));
 for(const k of ids)q('Group').add(new Option(label(k),k));
 const point=()=>sources.find(d=>d.id===q('Point').value);
 function sync(d){
  q('Point').value=d.id;q('Line').value=path(d).line;q('Group').value=path(d).group
 }
 q('Point').onchange=()=>sync(point());
 q('Apply').onclick=()=>{
  const d=point();if(active.has(d)){q('Note').textContent='Aktive Meldung bleibt zugeordnet.';return}
  route.set(d.id,{line:q('Line').value,group:q('Group').value});
  notify('Übung · '+d.id+' → '+path(d).line+' / '+label(path(d).group));paint()
 };
 q('Try').onclick=()=>{const d=point();select.value=d.id;showTest(d)};
 const rows=new Map();
 for(const k of [...lines,...ids]){
  const row=document.createElement('div');row.className='bmRow';
  const info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');
  name.textContent=label(k);info.append(name,detail);
  const b=document.createElement('button');b.type='button';b.dataset.circuit=k;
  b.onclick=()=>{
   const was=off.has(k);
   if(!was&&matches(k).some(d=>active.has(d))){q('Note').textContent='Aktive Meldung bleibt eingeschaltet.';return}
   if(was)off.delete(k);else off.add(k);
   notify(label(k)+' · '+(was?'eingeschaltet':'ausgeschaltet'));paint()
  };
  row.append(info,b);rows.set(k,{row,b,detail});q('Grid').append(row)
 }
 function render(){
  for(const [k,{row,b,detail}] of rows){
   const ds=matches(k),enabled=ds.filter(d=>!blocked(d).length).length,alarm=ds.some(d=>active.has(d));
   row.dataset.state=alarm?'alarm':off.has(k)?'off':enabled<ds.length?'partial':'on';
   b.disabled=alarm||(!ds.length&&!off.has(k));b.textContent=off.has(k)?'Einschalten':'Ausschalten';
   b.setAttribute('aria-label',label(k)+' '+b.textContent);
   detail.textContent=(alarm?'Alarm':off.has(k)?'Aus':!ds.length?'Nicht belegt':!enabled?'Gesperrt':enabled<ds.length?'Teilweise aktiv':'Ein')+' · '+enabled+'/'+ds.length+' aktiv'
  }
  const disabled=sources.filter(d=>blocked(d).length).length;
  q('Count').textContent=disabled?disabled+' von '+sources.length+' Meldepunkten aus':'Alle '+sources.length+' Meldepunkte ein';
  q('Count').className=off.size?'blocked':'';
  for(const [i,d] of sources.entries()){
   const txt=d.id+' · '+d.room+' · '+label(path(d).group)+(why(d)?' · AUS':'');
   if(select.options[i].text!==txt)select.options[i].text=txt
  }
  q('Route').textContent=why(current())?'Aus · '+why(current()):path(current()).line+' / '+label(path(current()).group);
  q('Route').className=why(current())?'blocked':''
 }
 const current=()=>sources.find(d=>d.id===select.value);
 sync(current());tab(0);record('Simulation bereit');
 return {description:d=>path(d).line+" / "+label(path(d).group),render,record,tab,sync,why,preview:()=>off.size,summary:()=>[...off].map(label).join(', ')}
}
