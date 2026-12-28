const lastKey='bbu.v1.last', dateFlags=['Versandt am','Behoben am','Nachkontrolle','Eingangsdatum','Datum der Übergabe','Frist','Inbetriebnahme','Arbeitsbeginn']
let timer,dirty=false,attempt=false,conflict=false
const stamp=()=>new Date().toISOString()
const dateLabel=t=>new Date(t).toLocaleString('de-CH')
function persist(){
 try{
 if(conflict)throw Error()
 localStorage.setItem(key,JSON.stringify(list));localStorage.setItem(lastKey,String(idx));$('saved').textContent='Lokal gespeichert'
 }catch{$('saved').textContent=conflict?'Andere Sitzung geändert – Daten sichern':'Speicher voll oder gesperrt – Daten sichern';return false}
 return true
}
window.addEventListener('storage',ev=>{if(ev.key==='bbu.v1'&&typeof key!=='undefined'){conflict=true;$('saved').textContent='Andere Sitzung geändert – Daten sichern und neu laden'}})
function checkpoint(why='Zwischenstand',force=false){
 clearTimeout(timer)
 if(!p||(!force&&!dirty))return
 let state=JSON.stringify({c:p.c,d:p.d,more:p.more||{},last:k})
 let log=p.log??=[]
 if(log[0]?.state!==state||force){
 log.unshift({time:stamp(),why,state,section:doc[0]+(d.Prüfplan||d.Dokumenttyp?' · '+(d.Prüfplan||d.Dokumenttyp):'')})
 log.splice(25)
 }
 dirty=false
 return persist()
}
function change(){
 p.last=k;p.changed=stamp();dirty=true
 clearTimeout(timer);timer=setTimeout(()=>checkpoint('Automatisch gespeichert'),12000)
}
window.addEventListener('pagehide',()=>checkpoint('Bearbeitung pausiert'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint('Bearbeitung pausiert')})
function historyPanel(){
 checkpoint('Bearbeitung pausiert')
 let log=p.log||[]
 modal('<h2>Historie der Anlage</h2><b>'+esc(label(p))+'</b><p>Die letzten 25 Stände bleiben in diesem Browser. «Weiterarbeiten» lädt den gesamten Stand dieser Anlage. Die aktuelle Fassung bleibt als neuer Eintrag erhalten. Beilagen erneut auswählen.</p><div class=actions><button class=primary onclick="manualSave();historyPanel()">Stand speichern</button>'+closeBtn+'</div><hr>'+ (log.map((a,i)=>'<article class=version><small>'+esc(dateLabel(a.time))+' · '+esc(a.why)+'</small><b>'+esc(a.section)+'</b><button onclick="resume('+i+')">Weiterarbeiten</button></article>').join('')||'<p>Noch keine gespeicherten Stände.</p>'))
}
function manualSave(){if(checkpoint('Manuell gespeichert',true))$('saved').textContent='Stand gespeichert · '+new Date().toLocaleTimeString('de-CH')}
function resume(i){
 let item=p.log[i],old=JSON.parse(item.state)
 if(!confirm('Stand vom '+dateLabel(item.time)+' laden? Die aktuelle Fassung wird vorher gesichert.'))return
 if(!checkpoint('Vor Wiederaufnahme',true))return
 Object.assign(p,old);$('dlg').close();go(old.last);checkpoint('Wiederaufgenommen',true)
}
function fields(){return Array.from($('form').querySelectorAll('[data-name]'))}
function needed(el){
 const {name:t,src}=el.dataset
 if(src==='c')return ['Anlage / Apparatur','Gebäude','Raum','Installationsfirma','Sachbearbeitung'].includes(t)||
 ([0,1,7].includes(k)&&['Eigentümer','Adresse'].includes(t))||
 ([0,1].includes(k)&&['Auftraggeber','Telefon / E-Mail'].includes(t))||
 (k===7&&['Installateur-Nr.','Fachkundiger'].includes(t))||
 (k===8&&t==='Kontrollorgan')
 if(src!=='d'){
 if(k===11&&[26,27].includes(tab8())&&t==='Istwert mit Einheit')return true
 if(k===9&&t==='Frist')return rows[+src].Priorität?.startsWith('2')&&!rows[+src]['Behoben am']
 if(k===10&&!Object.values(rows[+src]).some(x=>x.trim()))return false
 return ({1:['Geräteart','Anzahl'],2:['Geräteart','Anzahl'],3:['Stromkreis / Abgang','Beurteilung'],4:['Stromkreis / Abgang','Beurteilung'],9:['Priorität','Mangel','Ort / Betriebsmittel','Massnahme','Zuständigkeit'],10:['Stromkreis / Abgang','Beurteilung'],11:['Bezeichnung','Beurteilung']}[k]||[]).includes(t)
 }
 if(plan()&&t.startsWith(plan())&&/^\d+( Notiz)?$/.test(t.slice(plan().length)))return !t.endsWith(' Notiz')||d[t.slice(0,-6)]==='n.i.O.'
 if(['Prüfdatum','Prüfperson','Prüfumfang','Ergebnis','Prüfplan','Dokumenttyp','Kontrolldatum','Kontrollorgan / Kontakt','Kontrollart','Installationsart','Installationsbeschrieb','Netzbetreiber','Anschluss','Netzanschlusspunkt','Betriebsweise','Zone Gas / Staub','Betriebsmittel','Kennzeichnung','Status'].includes(t))return true
 if(t==='Schutzsystem')return k===7||d.Installationsart!=='Demontage'
 if(t==='Kontrollperiode')return d.Kontrollart==='Periodische Kontrolle'
 if(t==='Messgerät / Seriennummer')return [3,4].includes(k)||[8,13,22,26,27].includes(tab8())
 if(t==='Massnahmen')return d.Ergebnis==='Mängel festgestellt'
 if(t==='Kontrollberechtigte Person')return k===7&&d.Kontrollart!=='Schlusskontrolle'
 return false
}
function progress(){
 let all=fields(),miss=[],total=0
 for(let el of all){
 el.required=needed(el)
 el.closest('label').classList.toggle('mandatory',el.required)
 if(el.required)total++
 let invalid=(el.required&&!el.value.trim())||!el.validity.valid
 if(invalid)miss.push(el)
 el.classList.toggle('bad',invalid&&attempt)
 el.setAttribute('aria-invalid',String(invalid&&attempt))
 }
 $('count').textContent=miss.length?miss.length+' von '+total+' Pflichtfeldern offen':'Alle '+total+' Pflichtfelder ausgefüllt'
 $('jump').hidden=!miss.length
 $('count').style.color=attempt&&miss.length?'#a33117':'#13487a'
 $('meter').max=total;$('meter').value=total-miss.length
 return miss
}
function jump(){
 attempt=true;let first=progress()[0]
 if(!first)return true
 let details=first.closest('details');if(details)details.open=true
 first.scrollIntoView({block:'center'});first.focus({preventScroll:true})
 first.setCustomValidity('Bitte dieses Feld ausfüllen.');first.setCustomValidity('')
 return false
}
function decorate(){
 for(let el of fields()){
 let name=el.dataset.name
 if(dateFlags.includes(name)&&!(name==='Frist'&&el.dataset.src!=='d')){
 let wrapper=el.parentElement,button=document.createElement('button')
 let flag=name==='Frist'?'Keine Frist':name==='Nachkontrolle'?'Nicht vorgesehen':name==='Arbeitsbeginn'||name==='Inbetriebnahme'?'Noch nicht festgelegt':'Noch nicht erfolgt'
 let stored=(el.dataset.src==='d'?d:rows[+el.dataset.src])[name]
 function toggle(on){el.type=on?'text':'date';el.readOnly=on;el.value=on?flag:'';button.textContent=on?'Datum eintragen':flag}
 button.type='button';button.className='flag';button.textContent=flag
 if(stored===flag)toggle(true)
 button.onclick=e=>{e.preventDefault();toggle(!el.readOnly);el.dispatchEvent(new Event('input',{bubbles:true}))}
 wrapper.append(button)
 }
 }
 progress()
}
let movieURL,loading=false
function training(pdfMode=false){
 $('folderFilm').pause();$('folderArea').hidden=true
 let t=$('training');t.showModal()
 $('viewer').hidden=!pdfMode;$('playerArea').hidden=pdfMode
 if(pdfMode){$('film').pause();$('reader').src='Anleitung.pdf#view=FitH'}
 else if(!movieURL&&!loading)loadFilm()
}
async function loadFilm(){
 loading=true
 let line=$('loading')
 try{
 let buffers=new Array(MEDIA.length),next=0,n=0
 line.textContent='Video wird geladen …'
 async function part(){while(next<buffers.length){let i=next++,r=await fetch('v2/'+MEDIA[i][0]);if(!r.ok)throw Error();let b=await r.arrayBuffer();if(b.byteLength!==MEDIA[i][1])throw Error();buffers[i]=b;line.textContent='Video laden · '+Math.round(++n*100/MEDIA.length)+' %'}}
 await Promise.all([part(),part(),part(),part()])
 movieURL=URL.createObjectURL(new Blob(buffers,{type:'video/mp4'}))
 $('film').src=movieURL;$('movieDownload').href=movieURL;$('movieDownload').hidden=false
 line.textContent='Bereit zum Abspielen'
 }catch{line.innerHTML='Video konnte nicht geladen werden. <button onclick="loadFilm()">Erneut versuchen</button>'}
 finally{loading=false}
}
