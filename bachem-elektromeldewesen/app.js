const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths=['M4 4h10l6 6v11H4z M14 4v6h6M8 14h8M8 17h6','M13 2 4 14h7l-1 8 10-13h-8z','M2 12h4l3-8 5 16 3-8h5','M9 5H4v16h16V5h-5M9 3h6v5H9zM8 14l3 3 5-6','M3 18a10 10 0 1 1 18 0H3M12 15l5-6','M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6','M3 21V4h12v17M15 10h6v11H1M7 8h4M7 12h4M7 16h4','M3 5h18v14H3zM3 6l9 7 9-7','M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6','M3 7h18v13H3zM7 7V4h10v3M3 12h18M12 11v3','M12 2v20M2 12h20M5 5l14 14M19 5 5 19','M4 5h16M4 12h16M4 19h16M8 2v6m8 1v6m-8 1v6']
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
$('pdf').insertAdjacentHTML('afterbegin',icon(8));$('mail').insertAdjacentHTML('afterbegin',icon(7));$('storage').insertAdjacentHTML('afterbegin',icon(11))
const addr='bbu.elektrosicherheit@bachem.com',key='bbu.v1',ia='Installationsart:Neuanlage|Erweiterung / Änderung|Demontage|Periodische Kontrolle;Schutzsystem:TN-S|TN-C|TN-C-S|TT|IT|Schema III|Andere;Raumart / Ex-Zone;Stoffgruppe / Temperaturklasse;Nennspannung (V);Nennleistung (kVA);Nennstrom (A);Arbeitsbeginn@;Inbetriebnahme@;Installationsbeschrieb*',test='Prüfnummer;Prüfdatum@;Prüfperson;Messgerät / Seriennummer;Prüfumfang*;Ergebnis:Ohne festgestellte Mängel|Mängel festgestellt|Nachprüfung offen|Mängel behoben',measure='Stromkreis / Abgang;Leitung / Querschnitt;Schutzorgan / In;RPE (Ω);Riso (MΩ);Prüfspannung (V);Ik (A);Zs (Ω);RCD (mA / ms);Beurteilung;Bemerkung*',device='Geräteart;Hersteller;Typ;Anzahl;Phasen / Spannung;Betriebsart;Leistung (kW);Scheinleistung (kVA);Nennstrom (A);Anlaufstrom (A);Kapazität (kWh);Weitere Gerätedaten*'
const docs=[
['Installationsanzeige','IA',0,ia+';Entscheid EW:Ausstehend|Bewilligt|Mit Vorbehalt|Abgelehnt;Eingangsdatum@;Visum / Auflagen'],
['Technisches Anschlussgesuch','TAG',1,'Netzbetreiber;VNB Objekt-Nr.;VNB TAG-Nr.;Parzelle;Zähler-Nr.;Hausanschluss (HAK);Anschluss:Neu|Bestehend|Änderung;Inbetriebnahme@;Blindstromkompensation;Max. Einspeisung (kW);Netzbezug (kVA);Lastmanagement;Netzparallelbetrieb / Inselbetrieb;Regelung / Schnittstelle;Bemerkungen zum Anschluss*','Gerät',device],
['Netzrückwirkungen','NR',2,'Netzanschlusspunkt;Netzdaten;Betriebsweise;Beurteilung / Datenblatt*','Verbraucher',device+';Anläufe pro Stunde;Oberschwingungen / Flicker'],
['Erstprüfung','EP',3,test,'Stromkreis',measure],
['Messprotokoll','MP',4,test,'Messung',measure],
['Checkliste','CL',3,test],
['Schlusskontrolle','SK',5,test+';Sicherheitsberater;Protokoll-Nr.;Massnahmen*'],
['Sicherheitsnachweis','SiNa',5,'Kontrollart:Schlusskontrolle|Technische Kontrolle|Periodische Kontrolle|Abnahmekontrolle;Kontrollperiode:1 Jahr|3 Jahre|5 Jahre|10 Jahre|20 Jahre|Andere;Schutzsystem:TN-S|TN-C|TN-C-S|TT|IT|Schema III|Andere;Raumart / Ex-Zone;MSRE-Schema;Protokoll-Nr.;'+test+';Fachkundige Person;Kontrollberechtigte Person;Datum der Übergabe@;Nachweise / Unterschriften*'],
['Abnahmekontrolle','AK',3,test+';Kontrollbericht;Nachkontrolle@'],
['Mängelbericht','MB',0,'Kontrolldatum@;Kontrollorgan / Kontakt;Bericht-Nr.','Mangel','Priorität:1 – Sofort|2 – Mit Frist|3 – Empfehlung;Ort / Betriebsmittel;Mangel*;Massnahme*;Zuständigkeit;Frist@;Behoben am@;Nachweis / Visum'],
['Ex-Prüfung','EX',5,'Prüfplan:Ex d|Ex e|Ex i|Ex t|Ex p;Zone Gas / Staub;Betriebsmittel;Kennzeichnung;'+test,'Messung',measure],
['Zusatzprotokoll','ZP',9,'Dokumenttyp:Motoren|Motoren Foto|Ik Berechnung FU|Ik Berechnung Gruppe|EX-i Messprotokoll|EX-i Übereinstimmungserklärung|EX-i Nachweis|Bauartnachweis|Stücknachweis|Etikette|Funktionserhalt|Bodenableitfähigkeit|Erdungsmessung|Beleuchtungsmessung|Dokumentationskontrolle|Kontrollbericht|EX-Zone Messprotokoll|Mängel Datenblatt|Erstprüfung EN 60079_EX;'+test,'Position','Bezeichnung;Referenz / Foto;Sollwert mit Einheit;Istwert mit Einheit;Beurteilung;Beschreibung*']]
const common='Anlage / Apparatur;Gebäude;Raum;Stockwerk;Auftrags-Nr. Besteller;Auftrags-Nr. Installateur;Laufnummer Netzbetreiber;Projekt / MAPPS-Nr.;Schema-Nr.',contacts='Eigentümer;Adresse;Telefon;Auftraggeber;Kontakt Auftraggeber;Adresse Auftraggeber;Installationsfirma;Installateur-Nr.;Fachkundiger;Adresse Installationsfirma;Telefon / E-Mail;Kontrollorgan;Kontrollorgan-Nr.;Kontrollberechtigte Person;Adresse Kontrollorgan;Kontakt Kontrollorgan;Unabhängigkeit / Akkreditierung;Sachbearbeitung;E-Mail Sachbearbeitung',flow='Status:Entwurf|In Bearbeitung|Zur Prüfung|Eingereicht|Rückfrage|Abgeschlossen|Entfällt;Zuständig;Frist@;Dokumentdatum@;Versandt am@;Version;Rückmeldung / nächste Schritte*'
function validProject(x){
 let vals=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.values(o).every(v=>typeof v==='string')
 let form=o=>o&&Array.isArray(o.rows)&&o.rows.length>0&&o.rows.every(vals)&&Object.entries(o).every(([k,v])=>k==='rows'||typeof v==='string')
 let valid=y=>vals(y.c)&&Array.isArray(y.d)&&y.d.length===docs.length&&y.d.every(form)&&(!y.more||Object.values(y.more).every(form))&&(y.last==null||Number.isInteger(y.last)&&!!docs[y.last])
 return valid(x)&&(!x.log||Array.isArray(x.log)&&x.log.length<=25&&x.log.every(e=>typeof e.state==='string'&&valid(JSON.parse(e.state))&&Object.keys(JSON.parse(e.state)).every(n=>['last','d','c','more'].includes(n))))
}
function fresh(){return {c:{Eigentümer:'Bachem AG',Adresse:'Hauptstrasse 144, 4416 Bubendorf',Telefon:'+41 58 595 20 21'},d:docs.map(()=>({Status:'Entwurf',rows:[{}]}))}}
let list=[fresh()],idx=0,k=0,files=[],p,d,doc,rows
try{let a=JSON.parse(localStorage.getItem(key));if(a?.length)list=a}catch{}
const label=a=>[a.c['Anlage / Apparatur'],a.c.Gebäude,a.c.Raum].filter(Boolean).join(' · ')||'Neue Anlage'
function save(){p.last=k;persist();progress();$('project').innerHTML=list.map((a,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>'+esc(label(a))+'</option>').join('')}
function choose(i){checkpoint('Anlage gewechselt');idx=i;go(list[i].last||0)}
function add(){list.push(fresh());choose(list.length-1)}
function variant(name){checkpoint('Typ gewechselt');attempt=false;
 let group=k===10?'Prüfplan':'Dokumenttyp'
 let id=k+'_'+(d[group]||'')
 p.more??={}
 p.more[id]=d
 let fallback={Status:'Entwurf',rows:[{}],[group]:name}
 d=p.d[k]=p.more[k+'_'+name]||fallback
 rows=d.rows;files=[];$('includeDetails').checked=false;$('attach').value='';showFiles();render();save();if(k===11)$('form').querySelector('[data-name=Dokumenttyp]')?.scrollIntoView({block:'start'})
}
function go(i){checkpoint('Formular gewechselt');attempt=false;k=i;p=list[idx];d=p.d[k];doc=docs[k];rows=d.rows;files=[];$('includeDetails').checked=false;$('attach').value='';showFiles();render();save();window.scrollTo(0,0)}
function showFiles(){
 $('dropMsg').textContent=''
 $('size').textContent=files.length+' Beilage'+(files.length===1?'':'n')+' · '+(files.reduce((a,f)=>a+f.size,0)/1000000).toLocaleString('de-CH',{maximumFractionDigits:2})+' / 18 MB'
 $('files').innerHTML=files.map((f,i)=>'<div class=file>'+icon(0)+'<span>'+esc(f.name)+'<br><small>'+Math.ceil(f.size/1000)+' KB</small></span><button onclick="files.splice('+i+',1);showFiles()">Entfernen</button></div>').join('')
}
function addFiles(batch){
 const messages=[]
 for(let f of batch){
 let why=''
 if(!/\.(pdf|jpe?g|png|xlsx|zip)$/i.test(f.name))why='Dateiformat nicht unterstützt'
 else if(/\s/.test(f.name))why='Leerzeichen durch Unterstriche ersetzen'
 else if(!f.size)why='Datei leer'
 else if(files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))why='bereits ausgewählt'
 else if(files.reduce((a,b)=>a+b.size,0)+f.size>18000000)why='Gesamtgrösse über 18 MB'
 if(why)messages.push(f.name+' – '+why)
 else files.push(f)
 }
 showFiles();$('dropMsg').textContent=messages.join(' · ')
}
$('attach').onchange=e=>{addFiles([...e.target.files]);e.target.value=''}
$('drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('attach').click()}}
for(let event of ['dragenter','dragover','dragleave','drop'])document.addEventListener(event,e=>{
 if(!Array.from(e.dataTransfer.types).includes('Files'))return
 e.preventDefault()
 let inside=$('drop').contains(e.target)
 $('drop').classList.toggle('hot',inside&&event!=='dragleave'&&event!=='drop')
 if(event==='dragover')e.dataTransfer.dropEffect=inside?'copy':'none'
 if(event==='drop'&&inside&&!document.querySelector('dialog[open]'))addFiles(e.dataTransfer.files)
})
const fieldName=x=>x.split(':')[0].replace(/[*@]/g,'')
function field(spec,source='d',display=''){
 let [raw,opts]=spec.split(':'),name=fieldName(spec),obj=source==='c'?p.c:source==='d'?d:rows[+source],val=obj[name]||'',info='data-src="'+source+'" data-name="'+esc(name)+'"',ph={'Anlage / Apparatur':'z. B. LR09-10',Gebäude:'z. B. G',Raum:'z. B. G-009',Stockwerk:'z. B. EG','Geräteart':'z. B. PV, WP, Speicher, Ladestation'}
 return '<label class="'+(raw.endsWith('*')?'wide':'')+'">'+esc(display||name)+(opts?'<select '+info+'><option value="">Auswählen</option>'+opts.split('|').map(o=>'<option '+(o===val?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':raw.endsWith('*')?'<textarea '+info+'>'+esc(val)+'</textarea>':'<input '+info+' type="'+(raw.endsWith('@')?'date':'text')+'" placeholder="'+esc(ph[name]||'')+'" value="'+esc(val)+'">')+'</label>'}
function grid(s,src){return '<div class=grid>'+s.split(';').map(x=>field(x,src)).join('')+'</div>'}
function panel(i,title,content,extra=''){return '<div class=panel><div class=line><h2>'+icon(i)+title+'</h2>'+extra+'</div>'+content+'</div>'}
function plan(){return k===5?'Checkliste':k===10?d.Prüfplan:''}
function isHeading(t){return t==='Sicherheitseinrichtungen überprüft:'||t==='Prüfplan EN 60079-17 oder gleichwertig'||(t!=='NOT-AUS'&&t===t.toUpperCase()&&t.length>3)}
function questions(){let a=plan();if(!checks[a])return '';return panel(3,'Prüfpunkte '+esc(a),checks[a].map((t,i)=>isHeading(t)?'<h3>'+esc(t)+'</h3>':'<div class=check><span>'+esc(t)+'</span>'+field(a+i+':i.O.|n.i.O.|n.a.','d',' ')+field(a+i+' Notiz','d',' ')+'</div>').join(''))}
function navigation(){$('nav').innerHTML=docs.map(([t,b,i],j)=>({0:'Anmeldung',3:'Prüfung',7:'Nachweise'}[j]?'<h3>'+({0:'Anmeldung',3:'Prüfung',7:'Nachweise'}[j])+'</h3>':'')+'<button class="'+(k===j?'active':'')+'" onclick="go('+j+')">'+icon(i)+(j===1?'Anschlussgesuch (TAG)':t)+(p.d[j].Status!=='Entwurf'?'<span class=dot></span>':'')+'</button>').join('')+'<hr><button onclick="training()">Schulungsvideo</button><a href="Anleitung.pdf" download>'+icon(8)+'Anleitung (PDF)</a>'}
function render(){
 navigation();$('phase').textContent='Bubendorf   /   '+doc[1];$('title').textContent=doc[0]
 $('form').innerHTML=panel(6,'Anlagendaten',grid(common,'c')+'<hr><details><summary>Eigentümer, Installateur und Kontrollorgan</summary>'+grid(contacts,'c')+'</details>','<span class=pill id=pill>'+esc(d.Status)+'</span>')+
 panel(doc[2],['Installation','Anschlussdaten','Netzdaten'][k]||'Kontrollangaben',((k===10||k===11)?'<p style="margin-bottom:16px">Zuerst die Art auswählen. Jeder Typ hat eigene Eingaben und Beilagen werden beim Wechsel zurückgesetzt.</p>':'')+grid(doc[3]))+
 bar8()+(doc[4]&&!(k===11&&terminal8())?panel(11,doc[4]+' erfassen',rows.map((r,j)=>'<div class="line rowBtns"><strong>'+doc[4]+' '+(j+1)+'</strong>'+(rows.length>1?'<button onclick="rows.splice('+j+',1);change();render();save()">Entfernen</button>':'')+'</div>'+grid(doc[5],String(j))+'<hr>').join('')+'<button onclick="rows.push({});change();render();save()">＋ '+doc[4]+' hinzufügen</button>'):'')+questions()+panel(9,'Bearbeitung und Termine',grid(flow));decorate();photoPanel8();update8()}
$('form').oninput=e=>{let {src,name}=e.target.dataset;if(!name)return;let o=src==='c'?p.c:src==='d'?d:rows[+src];if(name==='Prüfplan'||name==='Dokumenttyp'){variant(e.target.value);return}o[name]=e.target.value;change();if(name==='Status'){$('pill').textContent=d.Status;navigation()}save();if(name==='Prüfplan')render()}
const closeBtn='<button onclick="$(&quot;dlg&quot;).close()">Schliessen</button>'
function modal(s){$('dlg').innerHTML=s;$('dlg').showModal()}
function manage(){checkpoint('Datenverwaltung');modal('<h2>Anlagen verwalten</h2><p>Die Eingaben bleiben in diesem Browser. Die Sicherung enthält alle Anlagen mit Historie, ohne Fotos und Dateianhänge. Importierte Anlagen werden ergänzt.</p><div class=actions><button onclick="download(new Blob([JSON.stringify(list)]),\'Bachem-Anlagen.json\')">Alle sichern</button><button onclick="$(\'imp\').click()">Importieren</button><input type=file accept=.json id=imp style="display:none" onchange="restore(this)">'+closeBtn+'</div><hr><h2>'+esc(label(p))+'</h2>'+docs.map(([t],i)=>'<p>'+t+' · '+esc(p.d[i].Status)+' '+esc(p.d[i].Frist||'')+'</p>').join('')+'<button onclick="removeProject()">Anlage löschen</button>')}
function removeProject(){
 const target=p
 modal('<h2>Anlage löschen?</h2><strong>'+esc(label(target))+'</strong><p>Eintrag '+(idx+1)+' von '+list.length+' · '+esc(target.c['Auftrags-Nr. Besteller']||'')+'</p><p>Alle Formulare und die Historie dieser Anlage werden in diesem Browser endgültig gelöscht. Bereits exportierte Dateien bleiben erhalten.</p><div class=actions><button autofocus onclick="$(&quot;dlg&quot;).close()">Abbrechen</button><button id=erase>Endgültig löschen</button></div>')
 $('erase').onclick=()=>{
 if(conflict||list[idx]!==target)return alert('Die Daten haben sich geändert. Bitte sichern und neu laden.')
 const next=list.filter((_,i)=>i!==idx),pos=Math.max(0,Math.min(idx,next.length-1))
 if(!next.length)next.push(fresh())
 try{localStorage.setItem(key,JSON.stringify(next))}catch{return alert('Löschen konnte nicht gespeichert werden.')}
 clearTimeout(timer);dirty=false;list=next;$('dlg').close();choose(pos);clean8()
 }
}
async function restore(input){try{let a=JSON.parse(await input.files[0].text()),valid=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>typeof v==='string'||(k==='rows'&&Array.isArray(v)&&v.length&&v.every(valid)));if(!Array.isArray(a)||!a.length||!a.every(x=>validProject(x)&&valid(x.c)&&(!x.more||Object.values(x.more).every(y=>valid(y)&&Array.isArray(y.rows)))&&x.d?.length===docs.length&&x.d.every(y=>valid(y)&&Array.isArray(y.rows))))throw 1;let i=list.length;list.push(...a);$('dlg').close();choose(i)}catch{alert('Ungültige Anlagensicherung.')}}
choose(list[Number(localStorageSafe())]?Number(localStorageSafe()):0)
function localStorageSafe(){try{return localStorage.getItem(lastKey)||0}catch{return 0}}
let installer
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e})
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
async function installNow(){if(installer){await installer.prompt();await installer.userChoice;installer=null;$('dlg').close()}}
function installInfo(){modal('<h2><img width=65 src="icon192.png" alt="">BBU Elektro installieren</h2>'+(matchMedia('(display-mode: standalone)').matches?'<p>Die App läuft bereits im eigenen Fenster.</p>':installer?'<button class=primary onclick="installNow()">Jetzt installieren</button>':'<p>Öffnen Sie den App-Link direkt in Edge, Chrome oder Safari.</p>')+'<b>Windows mit Edge</b><p>Im Menü (…) unter Apps «Diese Website als App installieren» wählen. Anschliessend mit der rechten Maustaste auf das geöffnete App-Symbol klicken und «An Taskleiste anheften» wählen.</p><b>Android mit Chrome</b><p>Menü (⋮) öffnen, «Zum Startbildschirm hinzufügen» und «Installieren» wählen.</p><b>iPhone oder iPad mit Safari</b><p>«Teilen» öffnen und «Zum Home-Bildschirm» wählen. Falls angeboten, «Als Web-App öffnen» aktivieren und «Hinzufügen» antippen.</p><p>Daten bleiben im jeweiligen Browser. Vor einem Gerätewechsel unter «Daten» sichern.</p>'+closeBtn)}
