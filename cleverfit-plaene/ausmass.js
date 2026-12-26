import {bill,sector,cableTypes,auto,defaults,rows,code,stats,fmt,pdf,codes,names,csvHeader,importLV} from './ausmass-core.js';
const model=auto(window.cfAudit),storage='navolta.cf.ausmass.v1',esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
let state=defaults(),data=[],pending=null,issue='';
function read(){try{let z=JSON.parse(localStorage.getItem(storage));if(z?.version===1)state=z}catch{issue='Lokaler Speicher nicht verfügbar.'}}
read();
const panel=document.createElement('dialog');
panel.id='measureList';panel.setAttribute('aria-label','Elektroausmass');
panel.innerHTML=`<style>
#measureList{box-sizing:border-box;width:min(1140px,97vw);max-width:97vw;max-height:94dvh;padding:0;overflow:auto;border:0;border-radius:14px;color:#102d44;background:#f2f6f8;font:14px/1.45 system-ui}
#measureList::backdrop{background:#02192fc4}
#measureList *{box-sizing:border-box}
#measureList .aTop,#measureList .aBar,#measureList summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#measureList .aTop{background:#08283d;color:white;padding:12px 15px;position:sticky;top:0;z-index:4}
#measureList .aTop strong{font-size:19px;margin-right:auto}
#measureList :is(button,input,select){font:inherit;color:#0b2a43;padding:8px 10px;border:1px solid #bdd1dc;border-radius:7px;background:white;min-height:36px;max-width:100%}
#measureList button{cursor:pointer;font-weight:600}
#measureList .aPrimary,#aEntry,#aTake{background:#006984;color:white;border:0;border-radius:7px;padding:10px}
#measureList .aBody{padding:14px}
#measureList .aCards{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:8px;margin:10px 0}
#measureList .aCards div,#measureList details,#measureList form{padding:12px;background:white;border:1px solid #dbe5e9;border-radius:10px;margin:5px 0}
#measureList .aCards strong{display:block;font-size:22px;color:#00687c}
#measureList summary{cursor:pointer;font-weight:650}
#measureList summary:before{content:'+';color:#008192;font-size:18px}
#measureList details[open]>summary:before{content:'−'}
#measureList .aName{flex:1 1 215px}
#measureList .aVal{font-size:16px;min-width:100px;text-align:right}
#measureList .aStatus{color:#8b4c10;background:#fff2d9;padding:4px 7px;border-radius:6px;font-size:12px}
#measureList .aOk{color:#086252;background:#def6f0}
#measureList .aEdit{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin-top:12px}
#measureList label{font-size:13px;font-weight:600;display:block;text-align:left}
#measureList label :is(select,input:not([type=checkbox])){width:100%;display:block}
#measureList input[type=checkbox]{min-height:0}
#measureList p,#measureList small{font-size:13px;color:#3e5b70;margin:7px 0;overflow-wrap:anywhere}
#measureList .aRefs{overflow:auto;max-height:130px;padding:9px;background:#edf5f8}
#measureList .aMessage{color:#854100;font-weight:650}
#measureList .aBar{margin:10px 0}
#measureList :is(input,select):focus{outline:2px solid #0888a7}
#measureList [hidden]{display:none!important}
#measureList a{color:#006080}
#aEntry{display:block;width:100%;text-align:left;margin:5px 0;cursor:pointer}
@media(max-width:600px){#measureList .aTop{padding:8px}#measureList .aTop strong{font-size:16px}#measureList .aBody{padding:8px}#measureList .aName{flex-basis:78%}#measureList .aVal{text-align:left}#measureList .aTop select{max-width:50%}}
</style>
<div class="aTop"><strong>Elektroausmass</strong><select id="aMode" aria-label="Ausmassart"><option value="npk">NPK · EIT.swiss / IC</option><option value="va">Steiger · VA</option></select><button id="aPdf" class="aPrimary">PDF erstellen</button><button id="aClose">Schliessen</button></div>
<div class="aBody">
<b>Clever Fit Basel · Kontrollausmass</b><p id="aInfo"></p>
<div class="aBar"><label><input type="checkbox" id="aAssume"> <b>Ausmass automatisch annehmen</b></label><span id="aNotice"></span></div>
<details id="aRules"><summary>Annahmen für Leitungen und Montage anpassen</summary>
<form id="aParams"><div class="aEdit">
<label>Trassenhöhe (m)<input name="height" type="number" min="0.1" max="20" step="0.01" required></label>
<label>Zuschlag (%)<input name="margin" type="number" min="0" max="100" required></label>
<label>Steckdosen<select name="wireType"><option value="wire">Einzeldrähte</option><option value="cable">Kabel</option></select></label>
<label>Drähte je Weg<input name="cores" type="number" min="1" max="30" required></label></div>
<button class="aPrimary" type="submit">Neu berechnen</button></form>
<p>Die App rechnet rechtwinklig über die Trasse, einschliesslich bekannter Höhen. Fehlende Höhen liegen auf Trassenniveau. Einzelwege ab UV oder Notlichtverteiler zu den Dosen, Datenleitungen ab Rack. Steckdosen ab der nächsten Dose derselben Sicherung, sonst ab UV. CEE und T25 als Kabel. Keine Durchschlaufung. Suche nach «Ersatzstart» zum Prüfen.</p>
<p>Nur Teilmengen. Endleitungen zu Licht, Audio und BMA fehlen. Schätzung, Aufmass und LV getrennt halten. Manuell gespeicherte Wege bleiben bei Neuberechnung fixiert. Mit «Änderung zurücknehmen» gilt wieder der Rechenwert.</p>
<p>Der Stern * kennzeichnet Montagevorschläge. Für den Einzug ist Rohr oder Kanal angenommen, für AP Beton oder vorbereitete Dosenbefestigung, für UP Backstein und für FLF und Leuchten Einbau. Montageverhältnis normal. Positionen einzeln ändern und prüfen.</p></details>
<details id="aSummary"><summary>Stückzahlen und Leitungslängen je Bereich</summary><div id="aTotals" class="aCards"></div><p>394 Leuchten aus 23 Strängen. Die Automatik ergänzt die Differenz zu 413 Plansymbolen und eine Notleuchte ohne Standort. Lichtzubehör inklusive Schienen separat. FWZ-P kennzeichnet Fluchtwegzeichen.</p><p>Für Licht und Notlicht wird je Dose eine Folge benachbarter Punkte geschätzt. Lautsprecher ab Rack, BMA ab Zentrale mit Rückweg. Reines Mengenmodell. Unbekannte Anschlüsse S47 und NL41 je 5 m, Verstärker und SPS je 1 m. Stückkorrekturen ändern die Leitungswege nicht. Zugehörige Wege einzeln prüfen.</p></details>
<div id="aCards"  class="aCards"></div>
<div class="aBar"><button id="aAdd" class="aPrimary">+ Leitung oder Material</button><button id="aAuto">Alles automatisch berechnen</button><button id="aPieces">Stückliste anzeigen</button><button id="aShort" class="aPrimary">Stückliste PDF</button><button id="aCsv">CSV</button><button id="aAll">Alle anzeigen</button></div>
<form id="aForm" hidden>
<strong id="aFrom"></strong>
<div class="aEdit">
<label>Art<select name="kind"><option>Kabel</option><option>Draht</option><option>Rohr</option><option>Kanal</option><option>Schiene</option><option>Steckdose</option><option>Apparat</option><option>Sonstiges</option></select></label>
<label>Typ und Querschnitt<input name="typeText" maxlength="85" placeholder="z. B. 3 × 2,5 mm²" required></label>
<label>Einheit<select name="unit"><option>m</option><option>St</option></select></label>
<label>Weg in m oder Stück<input name="lengthM" inputmode="decimal" required></label>
<label>Anzahl parallel / Drähte<input type="number" name="count" min="1" max="10000" value="1" step="1" required></label>
<label>Plan<select name="trade"><option value="ist">400 Starkstrom</option><option value="isw">500 Schwachstrom</option><option value="iba">300 Brandmeldung</option><option value="other">Weitere</option></select></label>
<label>Raum / Stromkreis<input name="ref" placeholder="P20 · 52F7" maxlength="95"></label>
</div><p>Kabel je Mantel zählen. Bei Einzeldrähten den Weg mit der Drahtanzahl multiplizieren. Beispiel: 10 m × 3 Drähte ergeben 30 m. Ein dreiadriges Kabel auf demselben Weg ergibt 10 m.</p>
<button class="aPrimary" type="submit">Übernehmen</button> <button type="button" id="aCancel">Abbrechen</button> <span id="aError" role="alert"></span>
</form>
<details id="aSettings"><summary>Grundlagen, Teilwege und LV-Import</summary>
<p>Die App zählt je Betriebsmittelgruppe aus einer Hauptquelle. Abzweigdosen, Datenpunkte und Brandmeldung stammen aus dem Installationsregister. Für Beleuchtung und Lautsprecher gelten Licht- und Audioverzeichnis. Bei den übrigen Apparaten zählt das Modell. Referenzpläne und Altpositionen werden nicht nochmals gezählt. Die Notlichtlegende nennt 41, im Register sind 40 Notleuchten.</p>
<p>Messung übernehmen: «Messen» im Plan, Modell oder Rundgang öffnen. Bei Bedarf «Mehrpunkt» und «Diagonal · frei» wählen. Nach zwei Punkten auf «+ Ausmass» tippen. Kontrolliere die Richtung, die Bezugspunkte und im Plan den Massstab. Höhenwechsel separat erfassen.</p>
<label><input type="checkbox" id="aScenario"> Frühere XY-Schätzung anzeigen (nur bei ausgeschalteter Automatik)</label>
<p>Je Datenpunkt ein rechtwinkliger XY-Weg ab Rack 1, bei explizit doppeltem RJ45 zwei. Dazu zwei Verbindungen zwischen Abzweigdosen. Ohne Höhen, Umwege, Reserve oder Verteilerzuleitungen. Keine Annahme über die Zahl der Einzeldrähte. Nie mit Messungen oder LV addieren.</p>
<p>NPK und Steiger führen eigene Positionsfelder. IC-Hilfe nach EIT.swiss 2026, Kapitel 7. VA-Auswahl nach Steiger 2025, Abschnitt 21.10–11. Andere projektspezifische VA können eingegeben werden. Keine Lizenzdatenbank oder Preisberechnung. Prüfe den vereinbarten Katalog und die Ausführung vor Ort.</p>
<div class="aBar"><button id="aSample">LV-Vorlage CSV</button><label>LV-Mengen laden · lokal<input id="aImport" type="file" accept=".csv,text/csv"></label><button id="aCopy">LV-Positionen und VA als Steiger-Vorschlag</button><button id="aRemove">LV entfernen</button></div>
<p>Import ersetzt nach Bestätigung ausschliesslich den LV-Vergleich. Nur Mengendaten im Vorlagenformat verwenden, ohne Preise. VA/IC aus dem LV bleiben Quellenangaben. Daten werden lokal im aktuellen Browser gespeichert. Auf gemeinsam genutzten Geräten nach Export die LV-Daten entfernen.</p></details>
<div class="aBar"><input type="search" id="aQuery" placeholder="Suchen · SD35, P20, Kabel …" aria-label="Position suchen"><select id="aFilter" aria-label="Gewerk"><option value="">Alle Gewerke</option></select><select id="aState" aria-label="Prüfstatus"><option value="">Alle Positionen</option><option value="open">Offene Prüfung</option><option value="off">Ausgeschlossen</option><option value="parts">Stückliste ohne LV</option><option value="auto">Automatisch angenommen</option><option value="custom">Eigene Messungen</option></select></div>
<p id="aCount" aria-live="polite"></p><p class="aMessage" id="aMsg" role="status"></p><div id="aList"></div>
</div>`;
document.body.append(panel);
const $=id=>panel.querySelector('#a'+id),form=$('Form'),fields=form.elements;
const opts=(items,v)=>Object.entries(items).sort(([a],[b])=>!a?-1:!b?1:0).map(([k,name])=>'<option value="'+esc(k)+'" '+(k===(v??'')?'selected':'')+'>'+esc(name)+'</option>').join('');
$('Filter').insertAdjacentHTML('beforeend',opts(names,''));
const entry=document.createElement('button');entry.id='aEntry';entry.textContent='Ausmass · Mengen und PDF';entry.onclick=()=>open();
const nav=document.getElementById('docsOpen')||document.getElementById('tabs')||document.getElementById('measure')||document.getElementById('meter');
if(nav)nav.before(entry);
function save(){
 try{localStorage.setItem(storage,JSON.stringify(state));issue=''}catch{issue='Speichern fehlgeschlagen. PDF und CSV jetzt sichern.'}
}
function resetFilter(){$('Query').value=$('Filter').value=$('State').value=''}
function render(){
 const active=state.assume!==false,pr=$('Params').elements;
 $('Assume').checked=active;$('Scenario').disabled=active;$('Rules').hidden=!active;
 pr.height.value=state.height??3.36;pr.margin.value=state.margin??0;pr.cores.value=state.cores??3;pr.wireType.value=state.socketCable?'cable':'wire';
 $('Notice').textContent=active?'Teilmengen · getrennt von Messung und LV · * Montage angenommen':'Nur erfasste Werte und gewählte Vergleiche';
 $('Mode').value=state.mode;$('Scenario').checked=!active&&state.scenario;
 const np=state.mode==='npk',field=np?'npk':'steiger',q=$('Query').value.toLowerCase().split(/\s+/),k=$('Filter').value,status=$('State').value;
 $('Info').textContent=(np?'NPK-Position und Installationscode je Gruppe prüfen. Ein x bedeutet, dass das Montageverhältnis fehlt.':'Steiger-Nummer und Verlegungsart je Gruppe prüfen. Führende Nullen bei Fremdmaterial beibehalten.')+' Änderungen bleiben in diesem Browser.';
 data=rows(model,state).filter(r=>(!k||r.k===k)&&(!status||({parts:r.unit==='St'&&r.src!=='LV'&&!r.off,off:r.off,open:r.open&&!r.off,auto:r.src==="Annahme",custom:['Manuell','Messung'].includes(r.src)})[status])&&q.every(w=>[sector(r),r.cat,r.title,r.src,r.pos,r.code,...r.refs].join(' ').toLowerCase().includes(w)));
 const fallback=data.filter(r=>!r.off&&r.src==='Annahme'&&r.refs[1]?.includes('Ersatzstart')).length;
 if(fallback)$('Notice').textContent+=' · '+fallback+' Ersatzstarts ab UV prüfen';
 const s=stats(data),cards=[['Steckdosen',s.socket+' St'],['Abzweigdosen',s.box+' St'],['Kabel erfasst',s.cable?fmt(s.cable)+' m':'offen'],['Draht erfasst',s.wire?fmt(s.wire)+' m':'offen']];
 const pieces=bill(data),sub=[...new Set(pieces.map(sector))].map(t=>[t,pieces.filter(r=>sector(r)===t).reduce((v,r)=>v+r.qty,0)+' St']);
 const meters=pieces.reduce((n,r)=>n+(r.rail||0)*r.qty,0);
 if(meters)sub.push(['DALI-Schienen',fmt(meters)+' m']);
 $('Totals').innerHTML=[...sub,...cableTypes(data).map(([t,m])=>[t+' · Annahme',fmt(m)+' m'])].map(([t,v])=>'<div>'+esc(t)+'<strong>'+esc(v)+'</strong></div>').join('');
 cards.push(...sub.filter(([t])=>['Beleuchtung','Audio','Notlicht','Brandmeldung'].includes(t)));
 if(active)cards.splice(2,0,['Kabel · Annahme',fmt(s.guess)+' m'],['Draht · Annahme',fmt(s.cores)+' m']);
 if(state.lv.length)cards.push(['LV · Kabel separat',fmt(s.lv)+' m']);if(!active&&state.scenario)cards.push(['Teilwege · Schätzung',fmt(s.estimate)+' m']);
 $('Cards').innerHTML=cards.map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('');
 $('Msg').textContent=issue;$('Count').textContent=data.length+' Gruppen · '+s.open+' offen. Suche zeigt ganze Gruppen. PDF und CSV verwenden die sichtbaren Gruppen ohne ausgeschlossene Positionen.';
  function showRows(start){
 $('List').insertAdjacentHTML('beforeend',data.slice(start,start+60).map((r,i)=>{
 i+=start;
 const own=['Messung','Manuell'].includes(r.src);
 return `<details data-i="${i}"><summary><span class="aName">${esc(r.title)}<small style="display:block">${names[r.k]} · ${r.src} · ${np?'IC':'VA'} ${esc(r.code)}${r.suggested?' *':''} · ${esc(r.pos||'Pos. offen')}</small></span><span class="aVal">${fmt(r.qty)} ${r.unit}</span><span class="aStatus ${!r.open&&!r.off?'aOk':''}">${r.off?'ausgeschlossen':r.open?'prüfen':'geprüft'}</span></summary>
 <p class="aRefs">${esc(r.refs.join('  /  '))}</p>
 <p>${r.risk?esc(r.risk)+' Punkte mit Prüfhinweis oder nur Symbolnähe. ':''}${r.src==='Vorschlag'?'Angenommene Stückzahl. ':r.src==='Annahme'||r.src==='Szenario'?'Geschätzter Weg, keine Abrechnung. ':''}${r.orig!=null?(r.src==='Annahme'?'Manuell fixiert · ursprünglicher Weg ':'Ausgangsmenge ')+fmt(r.orig):''}</p>
 <form data-row="${i}"><div class="aEdit"><label>${np?'NPK-Position':'Steiger-Nummer'}<input name="pos" maxlength="20" value="${esc(r[field])}"></label>
 ${np?`<label>Montageart<select name="kind">${opts({'':'offen',...codes.npk},r.ic?.[0])}</select></label><label>Montageverhältnis<select name="level">${opts({'':'offen',0:'0 · sehr einfach',1:'1 · einfach',2:'2 · normal',3:'3 · aufwändig'},r.ic?.[1])}</select></label>`:`<label>VA · 2–3 Ziffern<input list="vaSelect" name="va" pattern="[0-9]{2,3}" value="${esc(r.va)}" placeholder="offen"></label>`}
 <label>${r.unit==='m'?'Weg (m)':'Anzahl'}<input name="base" inputmode="decimal" required value="${r.base}" ${['LV','Szenario'].includes(r.src)?'readonly':''}></label>
 ${(own||r.src==='Annahme')&&r.unit==='m'?'<label>Faktor<input name="factor" type="number" min="1" max="10000" step="1" required value="'+r.n+'"></label>':''}
 <label><input type="checkbox" name="ok" ${r.ok?'checked':''}> Angaben geprüft</label><label><input type="checkbox" name="off" ${r.off?'checked':''}> Ausschliessen</label></div>
 <div class="aBar"><button type="submit" class="aPrimary">Speichern</button><button type="button" data-reset="${i}">Änderung zurücknehmen</button>${own?'<button data-del="'+i+'" type="button">Entfernen</button>':''}</div><small role="alert"></small></form></details>`
 }).join('')||'<p>Keine passenden Positionen.</p>');
 if(data.length>start+60){const btn=document.createElement('button');btn.textContent='Weitere Positionen anzeigen · '+(data.length-start-60)+' übrig';btn.onclick=()=>{btn.remove();showRows(start+60)};$('List').append(btn)}
 }
 $('List').replaceChildren();showRows(0);
}
const dl=document.createElement('datalist');dl.id='vaSelect';dl.innerHTML=opts(codes.va,'');panel.append(dl);
const num=v=>Number(v.trim().replace(',','.'));
function apply(){save();render()}
$('List').onsubmit=e=>{
 e.preventDefault();const f=e.target,r=data[f.dataset.row],el=f.elements,err=f.querySelector('small'),np=state.mode==='npk',v=num(el.base.value);
 if(!Number.isFinite(v)||v<=0||v>1e7||(r.unit==='St'&&!Number.isInteger(v))){err.textContent='Positive Menge eingeben. Stück nur ganzzahlig.';return}
 const codeVal=np?el.kind.value+el.level.value:el.va.value;
 if(np&&el.level.value&&!el.kind.value){err.textContent='Montageart wählen.';return}
 if(el.ok.checked&&(!el.pos.value.trim()||codeVal.length<2)){err.textContent='Für den Prüfvermerk Position und Code vervollständigen.';return}
 state.edit[r.key]={...state.edit[r.key],base:v,orig:r.orig??r.base,n:el.factor?+el.factor.value:r.n,[np?'ic':'va']:codeVal,[np?'npk':'steiger']:el.pos.value.trim(),[np?'npkOk':'vaOk']:el.ok.checked,off:el.off.checked};
 if(v!==r.base||el.factor&&+el.factor.value!==r.n)state.edit[r.key][np?'vaOk':'npkOk']=false;
 apply()
};
$('List').onclick=e=>{
 const {reset,del}=e.target.dataset;if(reset==null&&del==null)return;
 const r=data[reset??del];if(!confirm(del!=null?'Diese eigene Position entfernen?':'Eingaben für diese Gruppe in beiden Ausmassarten zurücknehmen?'))return;
 if(del!=null)state.extra=state.extra.filter(x=>x.key!==r.key);delete state.edit[r.key];apply()
};
function add(m){
 form.reset();pending=m;form.hidden=false;$('From').textContent=m?'Messung · '+m.source+' · '+fmt(m.length)+' m':'Material ergänzen';
 if(m){fields.lengthM.value=String(Math.round(m.length*10000)/10000);fields.trade.value=m.k||'other';fields.ref.value=m.ref||''}
 $('Error').textContent='';fields.typeText.focus();form.scrollIntoView({block:'center'})
}
fields.kind.onchange=()=>{fields.unit.value=['Apparat','Steckdose'].includes(fields.kind.value)?'St':'m'};
form.onsubmit=e=>{
 e.preventDefault();let unit=fields.unit.value,base=num(fields.lengthM.value),cat=fields.kind.value,n=+fields.count.value,desc=fields.typeText.value.trim();
 if(!desc||!Number.isFinite(base)||base<=0||base>1e7||unit==='St'&&(!Number.isInteger(base)||['Kabel','Draht','Rohr','Kanal','Schiene'].includes(cat))||unit==='m'&&['Steckdose','Apparat'].includes(cat)){ $('Error').textContent='Typ, positive Menge und passende Einheit prüfen.';return }
 const r={key:'E'+Date.now(),cat,base,n,unit,title:cat+' · '+desc,src:pending?'Messung':'Manuell',refs:[pending?.source,fields.ref.value.trim()].filter(Boolean),k:fields.trade.value};
 if(state.extra.some(x=>x.title===r.title&&x.base===base&&x.n===n&&x.refs.join()==r.refs.join())&&!confirm('Gleiche Position vorhanden. Nochmals hinzufügen?'))return;
 state.extra.unshift(r);form.hidden=true;resetFilter();$('State').value='custom';apply();$('List').querySelector('details').open=true
};
function open(m){
 read();resetFilter();form.hidden=true;render();if(!panel.open)panel.showModal();panel.scrollTop=0;if(m)add(m)
}
window.cfAusmass=open;
$('Close').onclick=()=>panel.close();$('Cancel').onclick=()=>form.hidden=true;$('Add').onclick=()=>add(null);
$('Mode').onchange=e=>{state.mode=e.target.value;apply()};
$('Assume').onchange=e=>{state.assume=e.target.checked;resetFilter();apply()};
$('Params').onsubmit=e=>{e.preventDefault();const p=e.target.elements;Object.assign(state,{height:+p.height.value,margin:+p.margin.value,cores:+p.cores.value,socketCable:p.wireType.value==='cable',assume:true});resetFilter();apply()};
$('Scenario').onchange=e=>{state.scenario=e.target.checked;apply()};
$('Query').oninput=render;$('State').onchange=$('Filter').onchange=render;
$('All').onclick=()=>{resetFilter();render()};
$('Pieces').onclick=()=>{resetFilter();$('State').value='parts';render();$('Summary').open=true};
$('Short').onclick=()=>{if(!bill(data).length){$('Msg').textContent='Keine Stückpositionen im Filter.';return}download('Stueckliste_'+state.mode+'.pdf',pdf(data,state.mode,new Date().toLocaleDateString('de-CH'),true),'application/pdf')};
$('Auto').onclick=()=>{state.assume=true;save();resetFilter();Object.assign(model,auto(window.cfAudit));render();$('Msg').textContent=issue||'Stückliste und Leitungswege berechnet. Gespeicherte Korrekturen bleiben erhalten.'};
function download(name,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function report(csv){
 const a=data.filter(x=>!x.off);if(!a.length){$('Msg').textContent='Keine aktiven Positionen im Filter.';return}
 const title='Ausmass_'+(state.mode==='npk'?'NPK':'Steiger')+'_'+new Date().toLocaleDateString('de-CH');
 if(!csv)return download(title+'.pdf',pdf(data,state.mode,new Date().toLocaleDateString('de-CH')),'application/pdf');
 const out=[['Quelle','Gewerk','Position',state.mode==='npk'?'IC':'VA','Text','Weg / St','Faktor','Menge','Einheit','Prüfung','Bezug'],...a.map(r=>[r.src,names[r.k],r.pos,r.code,r.title,r.base,r.n,r.qty,r.unit,r.suggested?'Montage angenommen':r.open?'offen':'geprüft',r.refs.join(' / ')])];
 download(title+'.csv','\ufeff'+out.map(row=>row.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')
}
$('Pdf').onclick=()=>report(false);$('Csv').onclick=()=>report(true);
$('Sample').onclick=()=>download('Vorlage_LV.csv','\ufeff'+csvHeader+'\r\n','text/csv;charset=utf-8');
function clearLV(){for(const r of state.lv)delete state.edit[r.key];state.lv=[]}
$('Remove').onclick=()=>{if(state.lv.length&&confirm('Lokalen LV-Vergleich entfernen?')){clearLV();resetFilter();apply()}};
$('Import').onchange=async e=>{
 try{const f=e.target.files[0];if(!f)return;if(f.size>2500000)throw Error('Datei zu gross');const a=importLV(await f.text());
 if(state.lv.length&&!confirm('Gespeicherten LV-Vergleich ersetzen?'))return;
 clearLV();state.lv=a;resetFilter();$('Filter').value='lv';apply()
 }catch(err){$('Msg').textContent=err.message}finally{e.target.value=''}
};
if(location.hash==='#ausmass')open();

$('Copy').onclick=()=>{
 if(!state.lv.length){alert('Zuerst die LV-Mengen laden.');return}
 if(!confirm('Entsprechen die importierten Positionen und VA dem vereinbarten Steiger-Katalog? Nur leere Felder im LV-Vergleich werden ergänzt. Jede Position bleibt einzeln zu prüfen.'))return;
 for(const r of state.lv){
 const a=state.edit[r.key]??={};
 if(!a.steiger&&!a.va){a.steiger=r.refPos;a.va=r.refVA;a.vaOk=false}
 }
 state.mode='va';resetFilter();$('Filter').value='lv';apply()
};
