import {channels,lines,addr,defaults,mins,clock,evaluate} from './sps-logik.js';
import {items} from './elektropunkte.js';
import {detectorBank,validDelay,standardDelay} from './pir.js';
import {units,clockLeft} from './wellness.js';
const pirKey='cf-basel-pir-v1';
const days=['Mo','Di','Mi','Do','Fr','Sa','So'],names=['P','B','G'],modes=['Aus','Hand','Auto'];
const field=items.filter(d=>/^S[1-6]$/.test(d.id));
const switches=items.filter(d=>/^S([1-6]|1[0-4])$/.test(d.id));
const label=['Grundlicht 1','Grundlicht 2','Cameo','Bilder','PopPack','Geräte 1','Geräte 2','Geräte 3'];
const buttons=['Technik · Wahlschalter','Kursraum S2','Kursraum S3','Kursraum S4','Theke S5','WC Herren S6'];
const opt=(arr,v)=>arr.map((a,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+a+'</option>').join('');
const bit=(a,v)=>'<span class="bit '+(v?'live':'')+'">'+a+' '+Number(v)+'</span>';
const wire=v=>'<span class="wire '+(v?'on':'')+'"></span>';
const status=v=>v?'Ein':'Aus';
const key='cf-basel-sps-zeiten-1';
export function simulation({sessions,seeBed,deskAction,apply,stop,say,go,pirChanged,visitPir}){
 let s=defaults(),tab=0,win=null,timer=null,history=[],last;
 try{const t=JSON.parse(localStorage.getItem(key));if(Array.isArray(t)&&t.length===2&&t.every(r=>Array.isArray(r)&&r.length===6&&r.every(v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))))s.times=t}catch{}
 const bank=detectorBank((i,d)=>{
  pirChanged(i,d.on);
  history.unshift(days[s.day]+' '+clock(s.minute)+' · '+d.id+' · '+d.name+' · PIR-Signal '+status(d.on)+(d.on?' · Bewegung':' · Nachlauf beendet'));
  history.length=Math.min(history.length,60)
 });
 try{const saved=JSON.parse(localStorage.getItem(pirKey));bank.sensors.forEach((d,i)=>{if(validDelay(saved?.[i]))d.delay=saved[i]})}catch{}
 function livePir(){
  if(panel.hidden)return;
  const active=bank.sensors.filter(d=>d.on);
  const current=bank.sensors[bank.room]||active[0];
  const overview=q('[data-pir-overview]');
  if(overview)overview.textContent=current?current.id+' · '+current.name+' · '+(current.motion?'Bewegung':current.on?'Nachlauf '+current.seconds+' s':'PIR aus'):'Bewegungsmelder · alle aus';
  q('[data-tab="4"]').textContent='PIR'+(active.length?' ('+active.length+')':'');
  if(tab!==4)return;
  bank.sensors.forEach((d,i)=>{
   const out=q('#pirFlow'+i);
   out.innerHTML=bit('Bewegung',d.motion)+wire(d.motion)+'<span class="bit '+(d.on?'live':'')+'">TOF '+d.seconds+' s</span>'+wire(d.on)+bit('PIR',d.on)+' '+bit('Licht',s.desk==='Auto'?d.on:s.desk!=='Aus');
   out.parentNode.classList.toggle('inside',i===bank.room)
  })
 }
 function liveBeds(){
  if(panel.hidden||![0,5].includes(tab))return;
  const caption=q('[data-well]');
  if(caption){const on=units.filter(d=>d.until);caption.textContent=on.length?on.map(d=>d.name+' '+clockLeft(d)).join(' · '):'Solarien und Massage · alle aus'}
  if(tab===5)for(const d of units){
   const row=q('#bed'+d.i);if(!row)continue;
   const label=clockLeft(d)+' · '+d.reason;
   if(row.dataset.state===label)continue;
   row.dataset.state=label;
   row.innerHTML=bit(d.id,!!d.until)+wire(d.until)+bit('Timer '+clockLeft(d),!!d.until)+' &amp; '+bit('A1.1',sessions.power)+wire(d.until)+bit('Ein',!!d.until);
  }
 }
 function motion(now,x,y,yaw,pitch){
  liveBeds();
  if(bank.tick(now,x,y,yaw,pitch)){
   if(!panel.hidden&&tab===3&&history[0]!==lastLog)render();
   else livePir()
  }
 }
 let lastLog;
 function pirPage(){
  return '<div class="card"><b>Nachlaufzeit in Sekunden</b><div class="bar" style="margin:7px 0"><input id="pirAll" aria-label="Nachlaufzeit für alle in Sekunden" type="number" required min="1" max="3600" value="'+bank.sensors[0].delay+'"><button data-do="pirAll" class="primary">Für alle setzen</button></div><small>Eintritt, Gehen und Umsehen starten die Zeit neu. Die Ausschaltverzögerung (TOF) läuft in Echtzeit, unabhängig von der Wochenuhr. 1 bis 3600 s.</small><div id="pirSave" role="status"></div></div>'+
   bank.sensors.map((d,i)=>'<div class="card"><div class="bar between"><b>'+d.id+' · '+d.name+'</b><div class="bar"><input type="number" required min="1" max="3600" aria-label="'+d.id+' Nachlaufzeit in Sekunden" data-delay="'+i+'" value="'+d.delay+'"> s <button data-room="'+i+'">Zum Raum</button></div></div><div class="flow" id="pirFlow'+i+'"></div></div>').join('')+
   '<p class="note">Lokale Lichtschaltung im Modell. Die sieben Raumzonen sind angenähert. Im LOGO!-Vorabzug sind keine eigenen PIR-Eingänge belegt. Notlicht und Steckdosen bleiben unabhängig. Standard im Modell sind '+standardDelay+' s.</p>'
 }
 const panel=document.createElement('section'),btn=document.getElementById('spsBtn');
 panel.id='spsPanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','SPS-Simulation');
 document.body.append(panel);
 panel.innerHTML='<div class="bar title"><b>LOGO! · Simulation</b><button data-do="detach">Abtrennen</button><button data-do="hide" aria-label="Simulation ausblenden">−</button></div>'+
 '<div class="bar clock"><select aria-label="Wochentag" id="plDay">'+opt(days,0)+'</select><input aria-label="Simulationszeit" id="plTime" type="time" required><button data-do="run">Start ×60</button><button data-do="plus">+15 min</button></div>'+
 '<div class="tabs">'+['Logik','Abgänge','Zeiten','Verlauf','PIR','Geräte'].map((t,i)=>'<button data-tab="'+i+'">'+t+'</button>').join('')+'</div><div class="body"></div>'+
 '<div class="bar bottom"><span>Nur Modell · keine Anlagenverbindung</span><button data-do="reset">Standardwerte</button></div>';
 const q=a=>panel.querySelector(a),body=q('.body');
 function render(){
  const {windows,input,gate,P,B,G,auto,out}=evaluate(s);
  q('#plDay').value=s.day;q('#plTime').value=clock(s.minute);q('[data-do=run]').textContent=timer?'Pause':'Start ×60';
  panel.querySelectorAll('[data-tab]').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  const row=(title,key,v)=>'<div class="bar between"><b>'+title+'</b><button data-do="'+key+'" aria-pressed="'+v+'">'+status(v)+'</button></div>';
  const forced=s.force.some(v=>v!==null);
  const note=forced?'<div class="warn">Handtest aktiv · Orange markierte Ausgänge sind übersteuert. <button data-do="release">Freigeben</button></div>':'';
  let html='';
  if(tab===0){
   html='<button data-well data-tab="5" class="primary" style="width:100%;margin-bottom:5px"></button><button data-do="pir" data-pir-overview></button>'+channels.map((name,i)=>{
    const a=2*i,signal=[P,B,G][i];
    return '<div class="card"><div class="bar between"><b>'+name+' <small>150S'+(a+1)+'</small></b><select aria-label="'+name+'" data-mode="'+i+'">'+opt(modes,s.modes[i])+'</select></div>'+
     '<div class="flow">'+bit('E0.'+(a+1),input[a+1])+' &amp; '+bit('W'+(i+1),windows[i])+wire(gate[i])+bit('UND',gate[i])+'</div>'+
     '<div class="flow">'+bit('E0.'+a,input[a])+' + '+bit('UND',gate[i])+(i===0?' + '+bit('E0.6',s.counter):'')+wire(signal)+bit(names[i],signal)+'</div></div>'
   }).join('')+'<div class="card">'+'<div class="bar between"><b>Theke · S5</b><button data-do="desk">iPad öffnen</button></div><div class="bar">'+['Betrieb','Putzlicht','Aus','Auto'].map(v=>'<button data-master="'+v+'" aria-pressed="'+(s.desk===v)+'">'+v+'</button>').join('')+'</div>'+'<small>'+(s.desk!=='Auto'?'Theke hat Vorrang vor Uhr, PIR und lokalen Schaltern. Handtests bleiben möglich.':P?'Putzlicht hat Vorrang. Cameo und Bilder sind gesperrt.':'1 = aktiv · 0 = aus · &amp; = UND · + = ODER')+'</small></div>'+note+
   '<div class="summary">'+out.map((v,i)=>'<button data-out="'+i+'" class="'+(v?'live ':'')+(s.force[i]!==null?'force':'')+'">'+addr(i)+' · '+status(v)+'<br>'+label[i]+'</button>').join('')+'</div>'+
   '<div class="card">'+row('Kursraum · S2–S4 / 53F5','course',s.desk==='Auto'?s.course:s.desk!=='Aus')+'<hr style="border:0;border-top:1px solid #dde6ee">'+row('WC Herren · S6','wc',s.desk==='Auto'?s.wc:s.desk!=='Aus')+'</div>'+
   '<h4>Schalter im Rundgang aufsuchen</h4><div class="bar">'+buttons.map((v,i)=>'<button data-go="'+i+'">'+v+'</button>').join('')+'</div>'+
   '<p class="note">S2–S4 schalten im Test gemeinsam. S5 als Theke und S6 als lokales Licht sind Modellannahmen. S1 öffnet das Bedienfeld. Notlicht bleibt unabhängig.</p>'
  }else if(tab===1){
   const f=[bit('P',P)+' + '+bit('B',B),bit('B',B)+' &amp; '+bit('¬P',!P)];
   html=note+lines.map(([name,coil,circuits],i)=>'<div id="out'+i+'" class="card '+(s.force[i]!==null?'force':'')+'"><div class="bar between"><b>'+addr(i)+' · '+name+'</b><select aria-label="'+addr(i)+' Handtest" data-test="'+i+'">'+opt(['Logik','Test Ein','Test Aus'],s.force[i]===null?0:s.force[i]?1:2)+'</select></div>'+
   '<div class="flow">'+(i<5&&s.desk!=='Auto'?bit('Theke · '+s.desk,auto[i]):i<2?f[0]:i<4?f[1]:i===4?bit('P',P):bit('G',G))+wire(auto[i])+bit('Soll',auto[i])+' → '+bit('Ist (Sim.)',out[i])+'</div><small>'+coil+' · '+circuits+'</small></div>').join('')+
   '<p class="note">Die Lichtzonen sind schematisch aufgeteilt. Die Liste zeigt die beteiligten Schaltpfade. Ein Abgang kann mehrere geschaltete Zweige enthalten. 151Q5 ist vorläufig A0.1 zugeordnet. A1.1–A1.3 zeigen die logische Freigabe, der Wirksinn «Geräte Aus» ist offen. Dauerstrom für Massage und Power Plate prüfen.</p>'
  }else if(tab===2){
   html='<p class="note">Simulationsuhr oben einstellen oder mit einer Minute pro Sekunde laufen lassen. Start inklusive, Ende exklusiv. Gleiche Zeiten deaktivieren das Intervall.</p>'+s.times.map((r,j)=>'<div class="card"><b>'+(j?'Samstag und Sonntag':'Montag bis Freitag')+'</b><div class="timeRow"><span>Kanal</span><span>Ein</span><span>Aus</span></div>'+channels.map((name,i)=>'<div class="timeRow"><span>W'+(i+1)+' · '+name+'</span>'+[0,1].map(k=>'<input type="time" required aria-label="'+(j?'Wochenende ':'Werktage ')+name+(k?' Ende':' Start')+'" data-time="'+j+','+(i*2+k)+'" value="'+r[i*2+k]+'">').join('')+'</div>').join('')+'</div>').join('')+
    '<button data-do="save" class="primary">Wochenzeiten lokal speichern</button><p id="plSaved" role="status"></p><h4>Prüffälle · Automatik</h4><div class="bar">'+['Mo 04:30','Mo 05:50','Sa 08:10','So 22:03','Mo 12:00 · Theke','Alles aus'].map((t,i)=>'<button data-case="'+i+'">'+t+'</button>').join('')+'</div><p class="note">Prüffälle lösen Handtests und verwenden die eingestellten Wochenzeiten. Standardwerte setzen die Uhr auf Montag 12:00 und löschen gespeicherte Wochenzeiten.</p>'
  }else if(tab===5){
   html='<b>Badge und Laufzeit</b><p class="note">Der Badge setzt den Timer. A1.1 muss freigegeben sein. Bei Zeitablauf, Stopp oder fehlender Freigabe schaltet das Gerät aus. Die Laufzeiten zählen in Echtzeit.</p>'+units.map(d=>
   '<div class="card"><div class="bar between"><b>'+d.name+' · '+d.circuit+'</b><b>'+status(!!d.until)+'</b></div><div class="flow" id="bed'+d.i+'"></div><p>'+d.reason+' · Soll '+d.seconds+' s</p><div class="bar"><button data-see="'+d.id+'">Zum Gerät</button><button data-end="'+d.id+'" '+(d.until?'':'disabled')+'>Stopp</button></div></div>').join('')+'<p class="note">Funktionssimulation · keine reale Anlagensteuerung</p>'
  }else if(tab===4)html=pirPage();else html='<b>Letzte Schaltvorgänge</b>'+history.map(t=>'<div class="history">'+t+'</div>').join('');
  const scroll=body.scrollTop;
  body.innerHTML=html+'<div class="bar"><a target="_blank" rel="noopener" href="'+new URL('technik/CleverFit_Basel_Siemens_LOGO_Vorabzug.pdf',location.href)+'">LOGO! · Vorabzug ↗</a><a target="_blank" rel="noopener" href="'+new URL('uv.pdf#page=29',location.href)+'">Schema ↗</a></div>';
  body.scrollTop=scroll;lastLog=history[0];livePir();liveBeds();
 }
 function update(reason){
  const r=evaluate(s),diff=r.out.flatMap((v,i)=>last?.[i]===v?[]:[addr(i)+' '+status(v)]);
  if(diff.length||reason){history.unshift(days[s.day]+' '+clock(s.minute)+' · '+(reason||'Wochenzeit')+(diff.length?' · '+diff.join(', '):''));history.length=Math.min(60,history.length)}
  last=r.out;sessions.supply(r.out[5]);
  for(const el of document.querySelectorAll('[data-plc-state]'))el.textContent=feedback(el.dataset.plcState);
  apply(r.out,s.course,s.wc,s.desk,bank.sensors);
  btn.textContent='SPS'+(s.force.some(x=>x!==null)?' · Test':'');
  if(!panel.hidden){if(tab===4&&!reason){q('#plDay').value=s.day;q('#plTime').value=clock(s.minute)}else render()}
 }
 function pause(){clearInterval(timer);timer=null}
 function advance(n){s.minute+=n;s.day=(s.day+Math.floor(s.minute/1440))%7;s.minute%=1440;update('')}
 function dock(){document.body.append(panel);q('[data-do=detach]').textContent='Abtrennen';win=null}
 function hide(){panel.hidden=true;btn.setAttribute('aria-pressed','false');if(win){const w=win;dock();w.close()}}
 function show(n=0){stop();tab=n;panel.hidden=false;btn.setAttribute('aria-pressed','true');body.scrollTop=0;render();win?.focus()}
 function detach(){
  if(win){const w=win;dock();w.close();return}
  win=window.open('','_blank','popup,width=470,height=810');
  if(!win){say('Fenster blockiert · Simulation bleibt im Rundgang');return}
  const w=win;w.document.title='Clever Fit · SPS-Simulation';w.document.documentElement.lang='de-CH';
  const link=w.document.createElement('link');link.rel='stylesheet';link.href=new URL('sps.css',location.href);w.document.head.append(link);
  w.document.body.className='spsWindow';w.document.body.append(panel);q('[data-do=detach]').textContent='Andocken';
  w.addEventListener('pagehide',()=>{if(win===w){dock();hide()}},{once:true})
 }
 btn.onclick=()=>panel.hidden?show():win?win.focus():hide();
 window.addEventListener('pagehide',()=>{pause();if(win)hide()});
 panel.onfocusin=e=>{if(e.target.matches('input,select')){pause();q('[data-do=run]').textContent='Start ×60'}};
 panel.onkeydown=e=>{if(e.target.matches('input,select')||e.key==='Escape')e.stopPropagation();if(e.key==='Escape')hide()};
 panel.onchange=e=>{
  const t=e.target,d=t.dataset,v=+t.value;
  if(t.id==='pirAll')return;
  if(d.delay!=null){savePir(t,+d.delay);return}
  if(t.id==='plDay')s.day=v;
  if(t.id==='plTime'&&t.value)s.minute=mins(t.value);
  if(d.mode!=null)s.modes[d.mode]=v;
  if(d.test!=null)s.force[d.test]=v===0?null:v===1;
  if(d.time&&t.value){const [j,k]=d.time.split(',');s.times[j][k]=t.value}
  update(d.mode!=null?channels[d.mode]+' · '+modes[v]:d.test!=null?addr(+d.test)+' · '+t.selectedOptions[0].textContent:d.time?'Wochenzeit geändert':'Simulationszeit')
 };
 function savePir(input,index){
  const n=Number(input.value),msg=q('#pirSave');
  if(!validDelay(n)){input.reportValidity();input.value=bank.sensors[index??0].delay;msg.textContent='Bitte 1 bis 3600 ganze Sekunden wählen.';return}
  bank.sensors.forEach((d,i)=>{if(index==null||index===i){d.delay=n;q('[data-delay="'+i+'"]').value=n}});
  try{localStorage.setItem(pirKey,JSON.stringify(bank.sensors.map(d=>d.delay)));msg.textContent='Lokal gespeichert · '+n+' s'}catch{msg.textContent='Für diesen Rundgang übernommen.'}
 }
 function master(mode){
  s.desk=mode;s.counter=mode==='Putzlicht';s.force.fill(null,0,5);update('Theke · '+mode)
 }
 function run(){if(timer)pause();else timer=setInterval(()=>advance(1),1000);update(timer?'Simulation gestartet':'Simulation pausiert')}
 function local(k){if(s.desk!=='Auto'){say('Theke hat Vorrang · für lokale Schalter Auto wählen');return}s[k]=!s[k];const title=({counter:'Theke',course:'Kursraum',wc:'WC Herren'})[k]+' · '+status(s[k]);update(title);say('Simulation · '+title)}
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset,k=d.do;
  if(k==='desk')return deskAction('pad');if(d.master)return master(d.master);
  if(d.end)return sessions.end(units.find(v=>v.id===d.end),'Stopp');
  if(d.see){if(!win)hide();seeBed(units.find(v=>v.id===d.see));return}
  if(d.tab!=null)return show(+d.tab);
  if(d.out!=null){show(1);q('#out'+d.out).scrollIntoView({block:'nearest'});return}
  if(d.go!=null){if(!win)hide();go(field[+d.go]);return}
  if(k==='pir')return show(4);
  if(k==='pirAll')return savePir(q('#pirAll'));
  if(d.room!=null){visitPir(+d.room);bank.reenter();return}
  if(k==='hide')return hide();
  if(k==='detach')return detach();
  if(k==='plus')return advance(15);
  if(k==='run')return run()
  if(k==='save'){try{localStorage.setItem(key,JSON.stringify(s.times));q('#plSaved').textContent='Auf diesem Gerät gespeichert.'}catch{q('#plSaved').textContent='Speichern im Browser nicht verfügbar.'}return}
  if(k==='reset'){pause();sessions.reset();bank.reset();try{localStorage.removeItem(pirKey)}catch{}s=defaults();try{localStorage.removeItem(key)}catch{}update('Standardwerte');return}
  if(k==='release'){s.force.fill(null);return update('Handtests beendet')}
  if(d.case!=null){
   pause();const n=+d.case;[s.day,s.minute]=[[0,270],[0,350],[5,490],[6,1323],[0,720],[0,0]][n];
   s.desk=n===4?'Putzlicht':n===5?'Aus':'Auto';s.counter=n===4;s.course=s.wc=n!==5;s.modes.fill(n===5?0:2);s.force.fill(null);update('Prüffall');show(0);return
  }
  if(['counter','course','wc'].includes(k))local(k)
 };
 function feedback(f){
  const selects=[['40F3','40F5','41F7','44F1','44F5','45F3','47F1','47F3'],['46F1','46F3','47F5','47F7'],['48F1','48F3','48F5']];
  return selects.flatMap((group,i)=>group.some(c=>f.split(' ').includes(c))?[addr(i+5)+' · '+status(last[i+5])]:[]).join(' / ')
 }
 function click(id){
  if(id==='S1')show();else if(['S2','S3','S4'].includes(id))local('course');else if(/^S(5|1[0-4])$/.test(id))deskAction(id);else if(id==='S6')local('wc');else return false;
  return true
 }
 function board(id){
  const i=['-150S1','-150S3','-150S5'].indexOf(id);
  if(i<0)return false;
  s.modes[i]=(s.modes[i]+1)%3;const t=id+' · '+channels[i]+' · '+modes[s.modes[i]];update(t);say(t);return true
 }
 update('Start');
 return {motion,feedback,show,hide,click,board,master,run,log:update,state:()=>({mode:s.desk,time:days[s.day]+' '+clock(s.minute),running:!!timer,out:last}),hit:i=>{const d=switches.find(v=>v.mesh.includes(i));return d&&click(d.id)}}
}
