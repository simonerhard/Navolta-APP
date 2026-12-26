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
window.addEventListener('storage',ev=>{if(ev.key===key){conflict=true;$('saved').textContent='Andere Sitzung geändert – Daten sichern und neu laden'}})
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
function progress(){
 let all=fields(),miss=[]
 for(let el of all){
 el.required=true
 let invalid=!el.value.trim()||!el.validity.valid
 if(invalid)miss.push(el)
 el.classList.toggle('bad',invalid&&attempt)
 el.setAttribute('aria-invalid',String(invalid&&attempt))
 }
 $('count').textContent=miss.length?miss.length+' von '+all.length+' Feldern offen':'Alle '+all.length+' Felder ausgefüllt'
 $('jump').hidden=!miss.length
 $('count').style.color=attempt&&miss.length?'#a33117':'#13487a'
 $('meter').max=all.length;$('meter').value=all.length-miss.length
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
 if(dateFlags.includes(name)){
 let wrapper=el.parentElement,button=document.createElement('button')
 let flag=name==='Frist'?'Keine Frist':name==='Nachkontrolle'?'Nicht vorgesehen':name==='Arbeitsbeginn'||name==='Inbetriebnahme'?'Noch nicht festgelegt':'Noch nicht erfolgt'
 let stored=d[name]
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
