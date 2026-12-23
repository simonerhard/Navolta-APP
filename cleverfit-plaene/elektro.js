import {terms} from './suche.js';
import {stationMode} from './getraenke.js';
import {kitchenView} from './ausbau.js';
import {items as allItems} from './elektropunkte.js';
const items=allItems.filter(d=>!['G14','G20'].includes(d.id)).map(d=>d.id==='HFM697'?{...d,xyz:[27.265,2.95,1.4],normal:1}:d);
import {parts} from './dispo.js';
import * as T from './three.js';
const groups={
 '40F3':'Solarium 1','40F5':'Solarium 2','41F3':'Inotec NLA 22.1','41F7':'Massage · Steckdose T23',
 '42F1':'Snackautomat','42F3':'Getränkestationen','42F5':'Drehkreuze','42F7':'Steckdosen Empfang','43F3':'Putzsteckdosen EG · Gr. 1','43F1':'Putzsteckdosen EG · Gr. 2','43F5':'Handyladestation','43F7':'Rack EV.22.1 Technik',
 '44F1':'Rack EV.22.1 · Musikanlage / Subwoofer','44F3':'Rack EV.17.1 Kursraum','44F5':'Rack EV.17.1 · Musikanlage / Lautsprecher','44F7':'Beamer und Lautsprechersteckdosen Kursraum',
 '45F1':'Küchensteckdose und Kühlschrank Personal','45F3':'TV-Geräte / Monitore','45F5':'Geschirrspüler Personal','45F7':'Waschmaschine / Tumbler / T23 Dyson',
 '46F1':'Föhntisch Herren','46F3':'Föhntisch Damen','46F5':'Wash & Dry Herren','46F7':'Wash & Dry Damen',
 '47F1':'Powerplate / Massagesessel','47F3':'Zirkel','47F5':'Laufbänder 1–3','47F7':'Laufbänder 4–5','48F1':'Laufbänder 6–8','48F3':'Velos / Stairmaster','48F5':'Crosstrainer',
 '50F1':'Licht Technik','50F3':'Licht und Steckdosen Büro / Zeiterfassung','50F5':'Licht Personalraum','50F7':'Licht Putzraum, Lagerraum, WC Personal und IV',
 '51F3':'Bilder / Spiegel Gr. 1 EG','51F1':'Licht Massage / Solarien','53F5':'Licht Kursraum','54F5':'Licht WC / Duschen / Putzraum / Spiegel'
};
const cats={CUT:'Schnittpläne · Apparate',OPEN:'BIM · ohne Schnitthöhe',IND:'Türindikatoren',BMA:'Brandmelder · BIM',HFM:'Handmelder · FWLP',FW:'Meldeplan · FWLP',DEV:'Trainingsgeräte · G-002',SD:'Steckdosen',S:'Schalter / Taster',PIR:'Bewegungsmelder',RJ:'RJ45 / UKV',A:'Weitere Anschlüsse',ALL:'Alle Punkte'};
const colors={BM:'#ba241f',SG:'#985710',HFM:'#d30024',FW:'#8834a6',SD:'#005d9e',RJ:'#006552',PIR:'#6838a1',S:'#864407',DEV:'#6d345a',A:'#30586a'};
const index=new Map();
for(const d of items)for(const i of d.mesh||[])index.set(i,d);
const fmt=n=>n.toFixed(3).replace('.',',');
export function electrical({scene,canvas,cam,walk,draw,focus,measuring,stop,limit,visible,switchAction,simulation,alarmAction}){
 const $=id=>document.getElementById(id),toggle=$('electric');
 let selected=null,cat=walk?'ALL':'BMA',enabled=!walk,shown=[],list=[];
 const kitchenPair=d=>d?.id==='PIR1'||d?.id==='SD35';
 const host=document.createElement('div');host.id='epPins';canvas.after(host);
 const box=document.createElement('section');box.id='epBox';box.hidden=true;
 box.innerHTML='<div class="epRow"><strong>Elektro · Basel</strong><button id="epClose">Schliessen</button></div><select id="epCat" aria-label="Kategorie"></select><input id="epSearch" type="search" placeholder="Schnitt (S30), Raum, Gruppe" aria-label="Suchen"><select id="epList" aria-label="Bauteil wählen"></select><div id="epDetail"></div>';
 document.body.append(box);
 const opts=$('epCat'),search=$('epSearch'),sel=$('epList'),info=$('epDetail');
 for(const [key,title] of Object.entries(cats))opts.add(new Option(title,key));
 const pins=items.map(d=>{
  const btn=document.createElement('button');btn.className='epPin';btn.style.background=colors[d.k];
  btn.title=d.id+' · '+d.title+' · '+d.room;btn.textContent=d.pos?'Nr. '+d.pos:d.id;btn.onclick=()=>open(d);btn.hidden=true;host.append(btn);
  const p=new T.Vector3(...d.xyz);if(walk&&d.k==='DEV')p.z=1.2;
  let symbol;
  if(d.fw){
   const manual=d.k==='HFM',code=d.fw[2],color=({'601':0xffe400,'602':0x00e6f2,'1906':0xad00ee,'1904':0x999999,'1905':0x9c9611,'1400':0x980000,'1600':0xc1ff83,'Grün':0x43c734,'Rot':0xc52121})[code]||0xef1031;
   const mesh=new T.Mesh(manual?new T.BoxGeometry(.14,.14,.14):new T.SphereGeometry(.086,12,10),new T.MeshBasicMaterial({color}));
   mesh.position.copy(p);mesh.visible=false;mesh.userData.decor=true;scene.add(mesh);symbol=mesh;
   btn.style.borderBottom='3px solid #'+new T.Color(color).getHexString();
   if(!manual)btn.textContent=/^\d+$/.test(code)?'Gr. '+code:d.id;
  }
  return {d,btn,p,symbol}
 });
 function refresh(){
  opts.value=cat;
  const q=search.value.trim().toLowerCase().replace(/^[-−]/,"");
  const words=terms(q);
  list=items.filter(d=>(!walk||d.k!=="PIR"||cat==="PIR")&&(cat==='ALL'||cat==='CUT'&&d.section||cat==='IND'&&d.title==='Türindikator'||cat==='OPEN'&&d.mesh&&d.h==null||cat===d.k||cat==='BMA'&&['BM','SG'].includes(d.k))&&(/^s[0-9]+$/.test(q)?d.section===+q.slice(1):!q||words.every(t=>terms([d.id,d.room,d.title,d.f,d.fw?.[2],...(d.f?d.f.split(' ').map(f=>groups[f]+' '+parts.find(p=>p[0]==='-'+f)?.[5]):[])].join(' ')).join(' ').includes(t))));
  const set=new Set(list);shown=pins.filter(o=>set.has(o.d));
  for(const o of pins)o.btn.hidden=true;
  sel.replaceChildren(new Option(list.length+' Punkte · Auswählen',''));
  list.forEach(d=>sel.add(new Option((d.section?"S"+d.section+" · ":"")+d.id+' · '+d.room+' · '+d.title+(d.f?' · '+d.f:''),d.id)));
  sel.value=selected&&set.has(selected)?selected.id:'';
  if(!selected&&q==='s47')info.innerHTML='<p>S47 · Kursraum. Grünes Symbol auf 3800 mm, horizontal 4500 mm ab Bezugskante. Gerätetyp und Zuordnung im Modell offen.</p><a href="S47.pdf" target="_blank" rel="noopener">S47 · Original öffnen</a>';
  else if(!selected)info.innerHTML='<p>Markierung antippen oder Bauteil auswählen. Die Trainingsgeräte folgen G-002 mit Anpassungen an die Raumgeometrie. Die Kennungen dienen der Navigation. Markierungen sind durch Wände sichtbar.</p><p>BIM zeigt modellierte Bauteile. FWLP zeigt separate Siemens-Plansymbole mit angenäherter Lage und ohne Höhenangaben. Überlappende Punkte sind über die Liste einzeln erreichbar.</p>';
  draw()
 }
 function change(){
  if(!walk)focus(null);if(selected?.section===30)kitchenView(false);selected=null;cat=opts.value;refresh()
 }
 opts.onchange=()=>{search.value='';change()};search.oninput=()=>{if(/^s[0-9]+$/i.test(search.value.trim()))opts.value="CUT";change()};
 search.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&list.length){e.preventDefault();sel.value=list[0].id;sel.onchange()}};
 sel.onchange=()=>{const d=list.find(i=>i.id===sel.value);if(d){details(d);locate(d)}};
 function locate(d){
  if(!d.xyz)return;
  kitchenView(d.section===30&&d.h<500);
  const p=new T.Vector3(...d.xyz);if(walk&&d.k==='DEV')p.z=1.2;focus(p,d);
  
  draw()
 }
 function hide(){box.hidden=true;toggle.textContent=enabled?'Elektro ✓':'Elektro';draw()}
 $('epClose').onclick=()=>{if(selected?.section===30)kitchenView(false);enabled=false;selected=null;if(walk&&cat==='PIR'){cat='ALL';search.value='';refresh()}hide()};
 toggle.onclick=()=>{
  if(!box.hidden){$('epClose').click();return}
  stop();enabled=true;box.hidden=false;toggle.textContent='Elektro ✓';refresh()
 };
 function open(d){
  if(!d||measuring())return false;if(d.section===30)kitchenView(d.h<500);
  stop();enabled=true;box.hidden=false;toggle.textContent='Elektro ✓';search.value='';
  cat=['BM','SG'].includes(d.k)?'BMA':cats[d.k]?d.k:'ALL';selected=d;refresh();details(d);return true
 }
 function details(d){
  stationMode(d.station||0);selected=d;info.replaceChildren();box.scrollTop=0;
  const add=(tag,text,href)=>{const a=document.createElement(tag);a.textContent=text;if(href){a.href=href;a.target='_blank';a.rel='noopener'}info.append(a);return a};
  add('h3',(d.pos?'Pos. '+d.pos:d.id)+' · '+d.title);add('strong',d.room);if(d.revision)add('p',d.revision);if(d.title.includes('Altpunkt'))add('p',d.note);
  const planKey=['BM','HFM','FW','SG'].includes(d.k)||d.title==='Türindikator'?'iba':d.k==='RJ'||/HDMI|WLAN|Badge|Rack|Multimedia|Türbedienung|Notöffnung/.test(d.title)?'isw':'ist';
  add('button','Installationsplan '+({iba:'300',ist:'400',isw:'500'})[planKey]+' · Position prüfen').onclick=()=>{const xy=d.xyz||d.xy;if(!xy)return window.open(planKey+'.pdf','_blank');const dest={cfInstall:planKey,x:xy[0],y:xy[1]};if(parent!==window)parent.postMessage(dest,location.origin);else window.open('./?xy='+xy.slice(0,2).join(',')+'#'+planKey,'_blank')};
  
  if(alarmAction&&(['BM','HFM','FW','SG'].includes(d.k)||d.title==='Türindikator'))add('button','BMA · Simulation öffnen').onclick=()=>alarmAction(d);
  if(simulation&&d.f&&simulation()?.feedback(d.f)){
   const v=add('button','');v.append('SPS · Freigabe im Modell ');
   const value=document.createElement('span');value.dataset.plcState=d.f;value.textContent=simulation().feedback(d.f);v.append(value);
   v.onclick=()=>simulation().show(1)
  }
  if(switchAction&&/Badge/i.test(d.title))add('button','Badge vorhalten').onclick=()=>switchAction(d.id);
  if(switchAction&&/^S([1-6]|1[0-4])$/.test(d.id)){
   const b=add('button',d.id==='S1'?'SPS öffnen':'Simulation · Schalter betätigen');
   b.onclick=()=>switchAction(d.id)
  }
  if(kitchenPair(d))add('p','S25 · Im Modell überdeckt die Löschdecke PIR1 und SD35. Der rote Umriss zeigt ihre Lage. Montageorte vor Ort abgleichen.');
  const page=d.ref===7337?29:d.station?28:d.h===900?30:d.k==='RJ'?48:d.k==='SD'&&/T23/.test(d.title)?35:d.k==='PIR'?5:window.cfTopic(d.room+' '+d.title);
  if(page>2){const b=add('button','Elektrohandbuch · S. '+page);b.onclick=()=>window.cfBook(page)}
  if(d.station===1)add('p','Modellkonflikt links · Der Sanitärablauf überlappt die RJ45-Dose. Positionen vor Ort prüfen.');
  if(d.station)add('p','S3 · Je Station 3 × T13 und 1 × UKV doppelt. Separate T25 rechts für den Snackautomaten.');if(d.h===900)add('p','Föhntisch · 2 × T13 und separater Föhnanschluss je Seite. Die Gruppenzuordnung der Föhne separat im Schema prüfen.');if(d.section){add('p',d.h!=null?d.h+' mm über Fertigboden':'Höhe aus BIM · keine bestätigte Schnitthöhe');if(d.datum)add('p',d.datum);
  if(d.section===30&&d.room.includes('Küche')){const b=add('button','Küchenfronten umschalten');let hidden=d.h<500;b.onclick=()=>{kitchenView(hidden=!hidden);draw()}}
  const link=add('a','Schnitt S'+d.section+' in der App','./#S'+d.section);if(parent!==window)link.onclick=e=>{e.preventDefault();parent.postMessage({kind:'cut',num:d.section},location.origin)};add('a','S'+d.section+' · PDF','S'+d.section+'.pdf')}
  if(d.mate)add('p','Bodenanschluss · '+d.spacing+' mm Achsabstand zu '+d.mate+' (BIM). Bezugspunkt im Bodenaufbau.');
  if(d.ceiling)add('p','Deckenmontage · Unterkante Decke Z '+d.ceiling+' mm im Modell. Darstellung gemäss Modellgeometrie.');
  else if(d.mesh&&!d.section&&!d.mate)add('p','Modellposition · Zuordnung zum Schnitt offen.');
  if(d.xyz){
   const [x,y,z]=d.xyz;
   add('p',(d.fw?'FWLP · ca. ':d.k==='DEV'?'Layout · ca. ':d.section?'Schnitt / Modell · ':'BIM · ')+'X '+fmt(x)+' / Y '+fmt(y)+(d.fw?' m · Höhe offen':d.k==='DEV'?' m · Layout, Höhe schematisch':' / Z '+fmt(z)+' m'));
   const row=add('div','');row.className='epRow';
   for(const [txt,act] of [['Anzeigen',()=>{locate(d);hide()}],['Einklappen',hide]]){const b=add('button',txt);b.onclick=act;row.append(b)}
  }
  if(d.k==='DEV')add('a','G-002 · Gerätelayout','technik/G-002.pdf');
  if(d.k==='DEV')add('small','G-002 · Modellierte Geräteform und angenäherter Standort. Die Positionsnummer ist keine Stromkreisnummer.');
  if(d.fw){
   const [u,v,g]=d.fw;
   add('p',/^\d+$/.test(g)?'Meldegruppe '+g+' · keine Sicherungsnummer':'Farbe '+g+' · Meldegruppe offen');
   add('p','Symbolposition aus Siemens 70118668, auf das Stützenraster übertragen. Darstellungshöhe schematisch. Der Plan verlangt eine Anpassung der Gruppeneinteilung.');
   const preview=add('div','');preview.className='epPlan';preview.style.backgroundPosition='calc(50% + '+(863.475-u)+'px) calc(50% + '+(610.45-v)+'px)';
   add('a','Original FWLP öffnen','fwlp.pdf')
  }else if(['BM','SG'].includes(d.k)){
   add('p','Brandmeldeanlage · Gruppenbezug im BIM offen. Im FWLP separat prüfen.');add('a','Siemens 70118668','fwlp.pdf')
  }else if(d.k==='RJ'){
   add('p','Datenanschluss · Kein eigener Sicherungsabgang aus dem Plan ersichtlich. Patchport und Endgerät sind nicht ausgewiesen.')
  }else if(d.f){
   add('p',d.note||'Schema nach Funktion und Bereich · Einzelzuordnung offen.');
   for(const f of d.f.split(' ')){
    const p=parts.find(p=>p[0]==='-'+f);if(!p)continue;
    add('a','+SS.22.1 / −'+f+' · '+groups[f]+'','uv.pdf#page='+p[4]);add('small',p[5])
   }
  }else add('p',d.note||'Sicherungsgruppe offen · keine eindeutige Zuordnung im Modell.');
  if(!d.fw){add('a','Apparateplan · Vorabzug','power.pdf');add('a','Verteilung +SS.22.1','uv.pdf#page=11')}
  if(d.k==='DEV'||d.title.includes('FLF')){
   const near=items.filter(p=>['RJ','SD'].includes(p.k)&&p!==d).map(p=>[p,Math.hypot(p.xyz[0]-d.xyz[0],p.xyz[1]-d.xyz[1])]).filter(([p,r])=>r<2.6&&p.xyz[2]<.2).sort((a,b)=>a[1]-b[1]);
   if(!near.length)add('p','Kein modellierter Bodenanschluss innerhalb von 2,60 m.');if(near.length){add('p','Bodenanschlüsse in der Nähe · Verbindung offen');for(const type of ['RJ','SD'])for(const [p,r]of near.filter(([p])=>p.k===type).slice(0,2)){const b=add('button',p.id+' · '+p.title+' · '+fmt(r)+' m');b.onclick=()=>open(p)}}
  }
  draw()
 }
 const ruler=document.createElement('canvas');host.prepend(ruler);ruler.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 const pen=ruler.getContext('2d');
 function dimension(w,h){
  if(ruler.width!==w||ruler.height!==h){ruler.width=w;ruler.height=h}
  pen.clearRect(0,0,w,h);
  const d=selected;if(!d?.mesh||!d.xyz||!walk&&d.xyz[2]>limit())return;
  const p=new T.Vector3(...d.xyz),q=p.clone();
  const label=d.mate?d.spacing+' mm · '+d.mate:d.h!=null?'S'+d.section+' · '+d.h+' mm':d.ceiling?'UK Decke · Z '+d.ceiling+' mm':'BIM · Z '+Math.round(p.z*1000)+' mm';
  q.z=d.h!=null?p.z-d.h/1000:p.z;
  if(d.mate)q.fromArray(items.find(v=>v.id===d.mate).xyz);
  p.project(cam);q.project(cam);
  if(Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1)return;
  const x=(1+p.x)*w/2,y=(1-p.y)*h/2,u=(1+q.x)*w/2,v=(1-q.y)*h/2;
  pen.font='bold 13px system-ui';const b=pen.measureText(label).width+20;
  const left=x+b+48>w?-1:1,dx=left*(kitchenPair(d)?56:32);
  if(d.section===30&&d.room.includes('Küche')){
   const edge=new T.Vector3(37.658,d.xyz[1],d.xyz[2]).project(cam),ex=(1+edge.x)*w/2,ey=(1-edge.y)*h/2;
   if(Math.abs(edge.z)<1&&ex>8&&ex<w-8&&Math.abs(x-ex)>108){
    pen.beginPath();pen.moveTo(ex,ey);pen.lineTo(ex,ey-56);pen.lineTo(x,y-56);pen.lineTo(x,y-41);
    pen.strokeStyle='#0a324a';pen.lineWidth=4;pen.stroke();pen.strokeStyle='#66f4ff';pen.lineWidth=2;pen.stroke();
    pen.fillStyle='#06354e';pen.fillRect((x+ex)/2-38,(ey+y)/2-68,76,23);pen.fillStyle='white';pen.fillText(Math.round((37.658-d.xyz[0])*1000)+' mm',(x+ex)/2-29,(ey+y)/2-52)
   }
  }
  pen.beginPath();pen.moveTo(x+(kitchenPair(d)?left*42:0),y);pen.lineTo(x+dx,y);
  if((d.mate||d.h!=null)&&Math.abs(q.z)<=1){pen.lineTo(u+dx,v);pen.lineTo(u,v);
   for(const [a,c] of [[x+dx,y],[u+dx,v]]){pen.moveTo(a-5,c+5);pen.lineTo(a+5,c-5)}}
  pen.strokeStyle='#0a324a';pen.lineWidth=4;pen.stroke();pen.strokeStyle='#66f4ff';pen.lineWidth=2;pen.stroke();
  const tx=Math.max(2,Math.min(w-b-2,x+dx+(left>0?0:-b))),ty=Math.max(4,Math.min(h-30,y-12));
  pen.fillStyle='#06354e';pen.fillRect(tx,ty,b,25);pen.fillStyle='white';pen.fillText(label,tx+10,ty+17)
 }
 function paint(){
  const compact=kitchenPair(selected)&&innerWidth<810;
  if(compact)box.style.cssText='top:auto;bottom:6px;max-height:24dvh;box-sizing:border-box';
  else if(box.style.maxHeight)box.style.cssText='';
  const on=enabled&&!measuring()&&visible();host.hidden=!on;
  if(walk){$('detectors').style.visibility=on?'hidden':''}
  for(const o of pins)if(o.symbol)o.symbol.visible=false;
  if(!on)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  dimension(w,h);const used=[],a=[];
  for(const o of shown){
   const {p,btn,d}=o;btn.hidden=true;if(walk&&d.k==='DEV'&&!$('gear').checked)continue;if(selected?.mesh&&d!==selected)continue;
   const r=p.distanceTo(cam.position),s=p.clone().project(cam);
   if(o.symbol)o.symbol.visible=walk?r<12||d===selected:p.z<=limit();
   if(s.z>1||s.z< -1||Math.abs(s.x)>.996||Math.abs(s.y)>.99||walk&&r>12&&selected!==d||!walk&&p.z>limit())continue;
   a.push([o,(1+s.x)*w/2,(1-s.y)*h/2,r])
  }
  a.sort((p,q)=>(q[0].d===selected)-(p[0].d===selected)||p[3]-q[3]);
  for(const [{btn,d},x,y] of a){
   if(used.some(([u,v])=>Math.abs(u-x)<42&&Math.abs(v-y)<25))continue;
   used.push([x,y]);btn.hidden=false;btn.style.left=x+'px';btn.style.top=(y-(kitchenPair(d)?(d.id==="PIR1"?60:-52):d.station?28:selected===d?22:0))+'px';btn.classList.toggle('epActive',d===selected)
  }
 }
 for(const d of items)d.xy=d.xyz;
 refresh();
 return {paint,open,kitchenPIR:()=>{const d=items.find(i=>i.id==='PIR1');if(d&&open(d))locate(d)},section:n=>{
   selected=null;cat='CUT';search.value='S'+n;enabled=true;box.hidden=true;toggle.textContent='Elektro ✓';refresh()
  },fw:()=>{cat='FW';enabled=true;refresh()},close:()=>$('epClose').click(),pick:i=>open(index.get(i)),fire:()=>{open(items[0]);selected=null;refresh()},device:q=>{
  if(q.device)return open(q.device);const title=q.name,run=title==='Laufband',bike=title==='Velo';
  return open({id:'Gerät',k:'DEV',title,room:'Trainingsgerät · CAD-Position, Form vereinfacht',xy:[q.x,q.y],f:run?'47F5 47F7 48F1':bike&&q.y>21?'48F3':'',note:run?'Gerätenummer im Modell offen. Abgänge nach Laufbandnummer gemäss Schema.':bike&&q.y>21?'Verbrauchergruppe laut Schema. Anschluss des einzelnen Velos offen.':'Kein einzelner elektrischer Anschluss für dieses Beispielgerät belegt.'})
 }}
}
