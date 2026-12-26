export const codes={
 npk:{'1':'AP · Aufputz','2':'UP · Unterputz','3':'EB · Einbau','5':'EZ · Einzug','7':'AS · Anschluss'},
 va:{'00':'Komplettinstallation','09':'Arbeit','10':'AP · Holz','20':'AP · Beton / Mauerwerk','24':'AP · vorbereitet','30':'UP · Backstein','31':'UP · weiche Baustoffe','35':'UP · Beton','60':'Einzug · Rohr / Kanal','64':'Kabel befestigen','70':'Klemmenanschluss','71':'Apparateanschluss','81':'Adern anschliessen','100':'Material'}
}
export const names={ist:'400 Starkstrom',isw:'500 Schwachstrom',iba:'300 Brandmeldeanlage',lv:'LV',other:'Weitere'};
export const round=n=>Math.round(n*100)/100,fmt=n=>round(n).toLocaleString('de-CH',{maximumFractionDigits:2,minimumFractionDigits:0});
export function defaults(){return {version:1,mode:'npk',edit:{},extra:[],lv:[],scenario:false}}
export function auto(data){
 if(!data?.length)throw Error('Projektregister fehlt');
 const groups=new Map(),paths=[],rack=data.find(t=>t.source==='Modell'&&t.title==='Rack'),by=new Map(data.filter(t=>t.source==='Installation').map(t=>[t.point,t]));
 for(const d of data){
  const {k,title,id,source:s}=d;
  if(!['Installation','Audio','Licht','Modell'].includes(s)||title.includes('Altpunkt'))continue;
  if(s==='Modell'&&(k==='iba'||/RJ45|WLAN|Fluchtwegzeichen|Deckenleuchte/.test(title)))continue;
  const box=s==='Installation'&&k==='ist',socket=k==='ist'&&/Steckdose/.test(title);
  const title2=box?('Abzweigdose AP'+(title.includes('E60')?' E60':'')):s==='Audio'?'Lautsprecher · '+title:title;
  const cat=socket?'Steckdose':box?'Abzweigdose':s==='Licht'?'Licht':s==='Audio'?'Lautsprecher':'Apparat';
  const key=[k,s,title2].join('|');
  if(!groups.has(key))groups.set(key,{key,k,title:title2,cat,src:s,refs:[],base:0,n:1,unit:'St',ic:/\bAP\b/.test(title2)?'1':'',risk:0});
  const g=groups.get(key);g.base++;g.refs.push([id,d.room,d.f].filter(Boolean).join(' · '));if(/Prüfen|Symbolnähe/.test(d.tag))g.risk++;
  const start=box&&d.via?by.get(d.via):s==='Installation'&&k==='isw'&&d.f==='Rack 1'?rack:null;
  if(start&&start.xyz&&d.xyz){
   const dx=Math.abs(start.xyz[0]-d.xyz[0]),dy=Math.abs(start.xyz[1]-d.xyz[1]),n=title.includes('2×')?2:1;
   paths.push({key:'W'+id,k,title:box?'Kabel '+d.note:'Datenkabel Cat. 7',cat:'Kabel',src:'Szenario',refs:[start.id+' > '+id+' · '+fmt(dx)+' + '+fmt(dy)+' m'],base:round(dx+dy),n,unit:'m',ic:'5'})
  }
 }
 return {groups:[...groups.values()].sort((a,b)=>a.k.localeCompare(b.k)||a.title.localeCompare(b.title,'de')),paths}
}
export function code(r,mode){
 return mode==='npk'?(r.ic?.length===2?r.ic:r.ic?r.ic+'x':'offen'):(r.va||'offen')
}
export function rows(model,state){
 return [...model.groups,...(state.scenario?model.paths:[]),...state.extra,...state.lv].map(r=>{
  let a={...r,...state.edit[r.key]};
  a.qty=round(a.base*a.n);a.pos=state.mode==='npk'?a.npk:a.steiger;
  a.ok=a[state.mode==='npk'?'npkOk':'vaOk'];a.code=code(a,state.mode);a.open=!a.pos||!/^(?:\d{2,3})$/.test(a.code)||!a.ok;
  return a
 })
}
export const sum=(list,pred)=>round(list.filter(pred).reduce((a,r)=>a+r.qty,0));
export function stats(a){
 const used=a.filter(r=>!r.off),m=used.filter(r=>!['LV','Szenario'].includes(r.src)),lv=used.filter(r=>r.src==='LV'),estimate=used.filter(r=>r.src==='Szenario');
 return {socket:sum(m,r=>r.cat==='Steckdose'),box:sum(m,r=>r.cat==='Abzweigdose'),cable:sum(m,r=>r.cat==='Kabel'),wire:sum(m,r=>r.cat==='Draht'),lv:sum(lv,r=>r.cat==='Kabel'),estimate:sum(estimate,r=>r.cat==='Kabel'),open:used.filter(r=>r.open).length}
}
export function importLV(txt){
 const lines=txt.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(lines.shift()!=='Position;VA;Text;Menge;ME;BKP;Seite;Art')throw Error('Bitte die LV-Vorlage verwenden.');
 const result=lines.filter(Boolean).map((l,i)=>{
  let [id,va,title,q,unit,bkp,page,cat]=l.split(';');const base=Number(q?.replace(',','.'));
  if(!/^\d{1,15}$/.test(id)||!/^\d{2,3}$/.test(va)||!title||title.length>95||!(base>0&&base<1e7)||!['St','m'].includes(unit)||!bkp||!page||!['Kabel','Draht','Kanal','Rohr','Schiene','Steckdose','Sonstiges'].includes(cat)||unit==='St'&&(!Number.isInteger(base)||['Kabel','Draht'].includes(cat)))throw Error('LV-Zeile '+(i+2)+' prüfen');
  return {key:'LV|'+i+'|'+l,title,cat,unit,base,n:1,k:'lv',src:'LV',refPos:id,refVA:va,refs:['BKP '+bkp+' · S. '+page+' · Pos. '+id+' / '+va]}
 });
 if(!result.length||result.length>5000)throw Error('1 bis 5000 Zeilen importieren');return result
}
export const csvHeader='Position;VA;Text;Menge;ME;BKP;Seite;Art';
export function pdf(list,mode,date){
 const active=list.filter(r=>!r.off),s=stats(active),np=mode==='npk';
 const ink='0.035 0.16 0.24',teal='0.0 0.4 0.46',gray='0.31 0.39 0.45',light='0.925 0.96 0.97',white='1 1 1';
 const clean=s=>String(s??'').replace(/[–—]/g,'-').replace(/→/g,'>').replace(/[’‘]/g,"'").replace(/[^\x20-\xff]/g,'?').replace(/[()\\]/g,'\\$&');
 const pages=[];let y,cmd;
 function txt(x,z,str,size=9,b=false,c=ink){cmd+='BT /F'+(b?2:1)+' '+size+' Tf '+c+' rg '+x+' '+(842-z)+' Td ('+clean(str)+') Tj ET\n'}
 function rect(x,z,w,h,c){cmd+=c+' rg '+x+' '+(842-z-h)+' '+w+' '+h+' re f\n'}
 function start(){
  if(cmd)pages.push(cmd);cmd='';rect(0,0,595,83,ink);txt(32,29,'NAVOLTA   /   ENGINEERING',11,true,white);txt(32,60,'Elektroausmass   /   Clever Fit Basel',18,true,white);
  txt(446,28,date,10,true,white);txt(446,56,np?'NPK  /  EIT.swiss':'STEIGER  /  VA',10,true,white);
  rect(30,795,535,1,teal);txt(31,813,'Planstand 22.12.2026   ·   Kontrollausmass   ·   Mengen und Zuordnung vor Ort prüfen',8,false,gray);
  txt(519,813,'Seite '+(pages.length+1),8,true);y=107
 }
 function heading(s){rect(30,y-13,535,20,teal);txt(37,y,s,10,true,white);y+=28}
 function line(s,b=false){txt(33,y,s,9,b);y+=15}
 start();heading('01   /   Mengenübersicht im gewählten Umfang');
 line('Starkstrom-Steckdosenpunkte     '+fmt(s.socket)+' St       |       Abzweigdosen     '+fmt(s.box)+' St',true);
 line('Erfasste Kabel     '+(s.cable?fmt(s.cable)+' m':'offen')+'       |       Einzeldrähte     '+(s.wire?fmt(s.wire)+' m':'offen'),true);
 if(active.some(r=>r.src==='LV'))line('LV-Vergleich   /   Kabel und Leitungen in Meterpositionen     '+fmt(s.lv)+' m   ·   keine Addition zum Modell');
 const totals=(lv)=>['Rohr','Kanal','Schiene','Sonstiges'].map(cat=>[cat,sum(active,r=>(lv?r.src==='LV':r.src!=='LV'&&r.src!=='Szenario')&&r.unit==='m'&&r.cat===cat)]).filter(x=>x[1]).map(([cat,m])=>cat+' '+fmt(m)+' m').join('   /   ');
 if(totals(false))line('Erfasst   /   '+totals(false));
 if(totals(true))line('LV separat   /   '+totals(true));
 if(s.estimate)line('Szenario   /   horizontale Teilwege     '+fmt(s.estimate)+' m   ·   separate Schätzung');
 line(active.length+' Positionen   /   '+s.open+' ohne abgeschlossene Prüfung   /   '+list.filter(r=>r.off).length+' ausgeblendet');
 y+=9;heading('02   /   Grundlagen und Grenzen');
 line('Pro Typ eine Hauptquelle. Keine Addition der FWLP-Referenzen, Alt- oder doppelten Modellpunkte.');
 line('Plan 300 BMA, 400 Starkstrom, 500 Schwachstrom. Steckdosen als Apparate, nicht als Steckplätze.');
 line('Licht und Modell enthalten ungeprüfte Punkte. Die Abweichung 40 / 41 bei Notleuchten bleibt offen.');
 line('Kabel in Mantelmetern. Einzeldrähte = Weg mal Anzahl. Keine pauschalen Zuschläge oder Reserven.');
 line('Szenario = getrennte X- und Y-Teilstrecken ab Rack oder Dose. Keine Höhe oder UV-Zuleitung.');
 line('LV-Stückpositionen mit Grenzlängen sind keine Meterwerte. LV-Codes sind reine Quellenangaben.');
 line(np?'IC nach Ausführungsart und Montageverhältnis. x = offen. NPK-Nummer am Vertrag prüfen.':'VA und Steiger-Nummer am vertraglichen Katalog prüfen. Führende Nullen bleiben erhalten.');
 line('Keine Katalogvalidierung oder Abrechnungsfreigabe. Mengen ohne Preise.');y+=9;
 const groups=[['Plan und Modell',r=>!['LV','Szenario','Messung','Manuell'].includes(r.src)],['Messungen und Ergänzungen',r=>['Messung','Manuell'].includes(r.src)],['Szenario · nicht zum Ausmass addieren',r=>r.src==='Szenario'],['LV-Vergleich · eigene Mengenbasis',r=>r.src==='LV']];
 let j=2;
 for(const [title,pred] of groups){
  const rs=active.filter(pred);if(!rs.length)continue;j++;
  function head(){if(y>712)start();heading('0'+j+'   /   '+title);txt(34,y,'Position / '+(np?'IC':'VA'),8,true);txt(166,y,'Bezeichnung und Bezug',8,true);txt(452,y,'Menge',8,true);txt(518,y,'Prüfung',8,true);y+=9}
  head();
  for(const r of rs){
   const data=[r.title,(names[r.k]||r.k)+' · '+r.src+' · '+fmt(r.base)+' × '+r.n+(r.risk?' · '+r.risk+' Hinweise':''),r.refs.join(', ')].filter(Boolean);
   const lines=data.flatMap((v,i)=>{let a=[],n=i===0?43:53;while(v.length>n){let p=v.lastIndexOf(' ',n);if(p<n/2)p=n;a.push(v.slice(0,p));v=v.slice(p).trim()}return a.concat(v)});
   while(lines.length){
    if(y>726){start();head()}
    const batch=lines.splice(0,Math.min(12,Math.floor((775-y)/11)-1)),h=11*batch.length+10;
    const more=batch[0]!==data[0]&&!data[0].startsWith(batch[0]);
    rect(30,y,535,h-2,light);txt(34,y+12,more?'Fortsetzung':(r.pos||'offen').slice(0,21),8,true);
    if(!more){txt(34,y+23,(np?'IC ':'VA ')+r.code,8,false,teal);txt(451,y+12,fmt(r.qty)+' '+r.unit,8,true);txt(518,y+12,r.open?'offen':'geprüft',8,true,r.open?'0.62 0.27 0.01':teal)}
    batch.forEach((l,i)=>txt(166,y+12+11*i,l,i||more?7.5:9,!i&&!more,i?gray:ink));y+=h
   }
  }y+=14
 }
 pages.push(cmd);
 let obj=['','<< /Type /Catalog /Pages 2 0 R >>','',...['Helvetica','Helvetica-Bold'].map(n=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+n+' /Encoding /WinAnsiEncoding >>')];
 const kids=[];for(const content of pages){let id=obj.length;kids.push(id+' 0 R');obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(id+1)+' 0 R >>','<< /Length '+content.length+' >>\nstream\n'+content+'endstream')}
 obj[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 let out='%PDF-1.4\n',xref='xref\n0 '+obj.length+'\n0000000000 65535 f \n';for(let i=1;i<obj.length;i++){xref+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=i+' 0 obj\n'+obj[i]+'\nendobj\n'}
 out+=xref+'trailer\n<< /Size '+obj.length+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n';
 return Uint8Array.from(out,x=>x.charCodeAt(0))
}
