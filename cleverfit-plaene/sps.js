import {channels,lines,addr,defaults,mins,clock,evaluate} from './sps-logik.js';
import {items} from './elektropunkte.js';
const days=['Mo','Di','Mi','Do','Fr','Sa','So'],names=['P','B','G'],modes=['Aus','Hand','Auto'];
const field=items.filter(d=>/^S[1-6]$/.test(d.id));
const label=['Grundlicht 1','Grundlicht 2','Cameo','Bilder','PopPack','Geräte 1','Geräte 2','Geräte 3'];
const buttons=['Technik · Wahlschalter','Kursraum S2','Kursraum S3','Kursraum S4','Theke S5','WC Herren S6'];
const opt=(arr,v)=>arr.map((a,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+a+'</option>').join('');
const bit=(a,v)=>'<span class="bit '+(v?'live':'')+'">'+a+' '+Number(v)+'</span>';
const wire=v=>'<span class="wire '+(v?'on':'')+'"></span>';
const status=v=>v?'Ein':'Aus';
const key='cf-basel-sps-zeiten-1';
export function simulation({apply,stop,say,go}){
 let s=defaults(),tab=0,win=null,timer=null,history=[],last;
 try{const t=JSON.parse(localStorage.getItem(key));if(Array.isArray(t)&&t.length===2&&t.every(r=>Array.isArray(r)&&r.length===6&&r.every(v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))))s.times=t}catch{}
 const panel=document.createElement('section'),btn=document.getElementById('spsBtn');
 panel.id='spsPanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','SPS-Simulation');
 document.body.append(panel);
 panel.innerHTML='<div class="bar title"><b>LOGO! · Simulation</b><button data-do="detach">Abtrennen</button><button data-do="hide" aria-label="Simulation ausblenden">−</button></div>'+
 '<div class="bar clock"><select aria-label="Wochentag" id="plDay">'+opt(days,0)+'</select><input aria-label="Simulationszeit" id="plTime" type="time" required><button data-do="run">Start ×60</button><button data-do="plus">+15 min</button></div>'+
 '<div class="tabs">'+['Logik','Abgänge','Zeiten','Verlauf'].map((t,i)=>'<button data-tab="'+i+'">'+t+'</button>').join('')+'</div><div class="body"></div>'+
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
   html=channels.map((name,i)=>{
    const a=2*i,signal=[P,B,G][i];
    return '<div class="card"><div class="bar between"><b>'+name+' <small>150S'+(a+1)+'</small></b><select aria-label="'+name+'" data-mode="'+i+'">'+opt(modes,s.modes[i])+'</select></div>'+
     '<div class="flow">'+bit('E0.'+(a+1),input[a+1])+' &amp; '+bit('W'+(i+1),windows[i])+wire(gate[i])+bit('UND',gate[i])+'</div>'+
     '<div class="flow">'+bit('E0.'+a,input[a])+' + '+bit('UND',gate[i])+(i===0?' + '+bit('E0.6',s.counter):'')+wire(signal)+bit(names[i],signal)+'</div></div>'
   }).join('')+'<div class="card">'+row('Theke · 150S7 / E0.6','counter',s.counter)+'<small>'+(P?'Putzlicht hat Vorrang. Cameo und Bilder sind gesperrt.':'1 = aktiv · 0 = aus · &amp; = UND · + = ODER')+'</small></div>'+note+
   '<div class="summary">'+out.map((v,i)=>'<button data-out="'+i+'" class="'+(v?'live ':'')+(s.force[i]!==null?'force':'')+'">'+addr(i)+' · '+status(v)+'<br>'+label[i]+'</button>').join('')+'</div>'+
   '<div class="card">'+row('Kursraum · S2–S4 / 53F5','course',s.course)+'<hr style="border:0;border-top:1px solid #dde6ee">'+row('WC Herren · S6','wc',s.wc)+'</div>'+
   '<h4>Schalter im Rundgang aufsuchen</h4><div class="bar">'+buttons.map((v,i)=>'<button data-go="'+i+'">'+v+'</button>').join('')+'</div>'+
   '<p class="note">S2–S4 schalten im Test gemeinsam. S5 als Theke und S6 als lokales Licht sind Modellannahmen. S1 öffnet das Bedienfeld. Notlicht bleibt unabhängig.</p>'
  }else if(tab===1){
   const f=[bit('P',P)+' + '+bit('B',B),bit('B',B)+' &amp; '+bit('¬P',!P)];
   html=note+lines.map(([name,coil,circuits],i)=>'<div id="out'+i+'" class="card '+(s.force[i]!==null?'force':'')+'"><div class="bar between"><b>'+addr(i)+' · '+name+'</b><select aria-label="'+addr(i)+' Handtest" data-test="'+i+'">'+opt(['Logik','Test Ein','Test Aus'],s.force[i]===null?0:s.force[i]?1:2)+'</select></div>'+
   '<div class="flow">'+(i<2?f[0]:i<4?f[1]:i===4?bit('P',P):bit('G',G))+wire(auto[i])+bit('Soll',auto[i])+' → '+bit('Ist (Sim.)',out[i])+'</div><small>'+coil+' · '+circuits+'</small></div>').join('')+
   '<p class="note">Die Lichtzonen sind schematisch aufgeteilt. Die Liste zeigt die beteiligten Schaltpfade. Ein Abgang kann mehrere geschaltete Zweige enthalten. 151Q5 ist vorläufig A0.1 zugeordnet. A1.1–A1.3 zeigen die logische Freigabe, der Wirksinn «Geräte Aus» ist offen. Dauerstrom für Massage und Power Plate prüfen.</p>'
  }else if(tab===2){
   html='<p class="note">Simulationsuhr oben einstellen oder mit einer Minute pro Sekunde laufen lassen. Start inklusive, Ende exklusiv. Gleiche Zeiten deaktivieren das Intervall.</p>'+s.times.map((r,j)=>'<div class="card"><b>'+(j?'Samstag und Sonntag':'Montag bis Freitag')+'</b><div class="timeRow"><span>Kanal</span><span>Ein</span><span>Aus</span></div>'+channels.map((name,i)=>'<div class="timeRow"><span>W'+(i+1)+' · '+name+'</span>'+[0,1].map(k=>'<input type="time" required aria-label="'+(j?'Wochenende ':'Werktage ')+name+(k?' Ende':' Start')+'" data-time="'+j+','+(i*2+k)+'" value="'+r[i*2+k]+'">').join('')+'</div>').join('')+'</div>').join('')+
    '<button data-do="save" class="primary">Wochenzeiten lokal speichern</button><p id="plSaved" role="status"></p><h4>Prüffälle · Automatik</h4><div class="bar">'+['Mo 04:30','Mo 05:50','Sa 08:10','So 22:03','Mo 12:00 · Theke','Alles aus'].map((t,i)=>'<button data-case="'+i+'">'+t+'</button>').join('')+'</div><p class="note">Prüffälle lösen Handtests und verwenden die eingestellten Wochenzeiten. Standardwerte setzen die Uhr auf Montag 12:00 und löschen gespeicherte Wochenzeiten.</p>'
  }else html='<b>Letzte Schaltvorgänge</b>'+history.map(t=>'<div class="history">'+t+'</div>').join('');
  const scroll=body.scrollTop;
  body.innerHTML=html+'<div class="bar"><a target="_blank" rel="noopener" href="'+new URL('technik/CleverFit_Basel_Siemens_LOGO_Vorabzug.pdf',location.href)+'">LOGO! · Vorabzug ↗</a><a target="_blank" rel="noopener" href="'+new URL('uv.pdf#page=29',location.href)+'">Schema ↗</a></div>';
  body.scrollTop=scroll;
 }
 function update(reason){
  const r=evaluate(s),diff=r.out.flatMap((v,i)=>last?.[i]===v?[]:[addr(i)+' '+status(v)]);
  if(diff.length||reason){history.unshift(days[s.day]+' '+clock(s.minute)+' · '+(reason||'Wochenzeit')+(diff.length?' · '+diff.join(', '):''));history.length=Math.min(60,history.length)}
  last=r.out;
  for(const el of document.querySelectorAll('[data-plc-state]'))el.textContent=feedback(el.dataset.plcState);
  apply(r.out,s.course,s.wc);
  btn.textContent='SPS'+(s.force.some(x=>x!==null)?' · Test':'');
  if(!panel.hidden)render()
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
 panel.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')hide()};
 panel.onchange=e=>{
  const t=e.target,d=t.dataset,v=+t.value;
  if(t.id==='plDay')s.day=v;
  if(t.id==='plTime'&&t.value)s.minute=mins(t.value);
  if(d.mode!=null)s.modes[d.mode]=v;
  if(d.test!=null)s.force[d.test]=v===0?null:v===1;
  if(d.time&&t.value){const [j,k]=d.time.split(',');s.times[j][k]=t.value}
  update(d.mode!=null?channels[d.mode]+' · '+modes[v]:d.test!=null?addr(+d.test)+' · '+t.selectedOptions[0].textContent:d.time?'Wochenzeit geändert':'Simulationszeit')
 };
 function local(k){s[k]=!s[k];const title=({counter:'Theke',course:'Kursraum',wc:'WC Herren'})[k]+' · '+status(s[k]);update(title);say('Simulation · '+title)}
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset,k=d.do;
  if(d.tab!=null)return show(+d.tab);
  if(d.out!=null){show(1);q('#out'+d.out).scrollIntoView({block:'nearest'});return}
  if(d.go!=null){if(!win)hide();go(field[+d.go]);return}
  if(k==='hide')return hide();
  if(k==='detach')return detach();
  if(k==='plus')return advance(15);
  if(k==='run'){if(timer)pause();else timer=setInterval(()=>advance(1),1000);return render()}
  if(k==='save'){try{localStorage.setItem(key,JSON.stringify(s.times));q('#plSaved').textContent='Auf diesem Gerät gespeichert.'}catch{q('#plSaved').textContent='Speichern im Browser nicht verfügbar.'}return}
  if(k==='reset'){pause();s=defaults();try{localStorage.removeItem(key)}catch{}update('Standardwerte');return}
  if(k==='release'){s.force.fill(null);return update('Handtests beendet')}
  if(d.case!=null){
   pause();const n=+d.case;[s.day,s.minute]=[[0,270],[0,350],[5,490],[6,1323],[0,720],[0,0]][n];
   s.counter=n===4;s.course=s.wc=n!==5;s.modes.fill(n===5?0:2);s.force.fill(null);update('Prüffall');show(0);return
  }
  if(['counter','course','wc'].includes(k))local(k)
 };
 function feedback(f){
  const selects=[['40F3','40F5','41F7','44F1','44F5','45F3','47F1','47F3'],['46F1','46F3','47F5','47F7'],['48F1','48F3','48F5']];
  return selects.flatMap((group,i)=>group.some(c=>f.split(' ').includes(c))?[addr(i+5)+' · '+status(last[i+5])]:[]).join(' / ')
 }
 function click(id){
  if(id==='S1')show();else if(['S2','S3','S4'].includes(id))local('course');else if(id==='S5')local('counter');else if(id==='S6')local('wc');else return false;
  return true
 }
 function board(id){
  const i=['-150S1','-150S3','-150S5'].indexOf(id);
  if(i<0)return false;
  s.modes[i]=(s.modes[i]+1)%3;const t=id+' · '+channels[i]+' · '+modes[s.modes[i]];update(t);say(t);return true
 }
 update('Start');
 return {feedback,show,click,board,hit:i=>{const d=field.find(v=>v.mesh.includes(i));return d&&click(d.id)}}
}
