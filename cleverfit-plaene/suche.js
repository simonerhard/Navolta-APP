import './abgleich-daten.js';
import {parts} from './dispo.js';
import {items} from './elektropunkte.js';
export const plans={ist:'400 · Starkstrom',isw:'500 · Schwachstrom',iba:'300 · Brandmeldeanlage'};
const norm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
const aliases=[
 [/^dose ap$|^ad\d/i,'Abzweigdose Abzweigkasten Abzweigbox'],
 [/brandmelder|rauchmelder|meldepunkt/i,'Rauchmelder Brandmelder BMA'],
 [/handfeuermelder/i,'Handmelder Handtaster HFM'],
 [/bewegung/i,'PIR Präsenzmelder'],[/badg/i,'Patchleser Zutritt'],
 [/rj45|ukv|datenanschluss/i,'RJ45 UKV Netzwerk Datendose LAN'],
 [/wlan|access point/i,'WLAN Access Point'],[/notleuchte|fluchtweg|exit/i,'Notlicht Notbeleuchtung Notleuchte'],
 [/fluchtweg|exit/i,'Piktogramm'],[/leuchte/i,'Lampe Beleuchtung'],[/alarmgeber/i,'Horn Sirene'],
 [/indikator|brandmeldesignal/i,'Indikator'],[/steckdose/i,'Steckdose Steckdosen']
];
const unit=1.5/709;
const cabinet=parts.map(([id,x,y,w,page,note])=>({id,title:note.split(' · ')[0],source:'SGK',room:'Technikraum',note,page,k:'ist',tag:/offen|Entfall/i.test(note)?'Prüfen':'Disposition',xyz:[35.66-(x-354.5)*unit,19.82,1.26+(330.5-y)*unit]}));
export const entries=[...window.cfAudit,...cabinet].map(d=>{
 const device=d.source==='Installation',model=items.find(i=>i.id===d.id),sec=d.sec?'S'+d.sec:'';
 const source=({Licht:'Lichtplan',SGK:'Elektroschema · Standschrank',Audio:'Lautsprecher',Installation:'Installation',Modell:'Apparate · BIM'})[d.source]||d.source;
 const extra=aliases.filter(([r])=>r.test(d.title)).map(a=>a[1]).join(' ');
 const label=[d.id,d.title,d.f,d.via?'via P'+d.via:'',d.room,sec,source,d.k==='ist'?400:d.k==='iba'?300:500].filter(Boolean).join(' · ');
 const corpus=[label,plans[d.k],d.note,extra,d.k==='iba'?'BMA':'',d.source,model?.k,model?.fw?.[2],d.sec?'Schnitt '+d.sec:'',d.page?'Verteilung Schaltschrank Sicherung UV':'',device&&d.point<=42?'Abzweigdose Abzweigdosen':'',d.source==='Audio'?'Musik Boxen':'',d.source==='Modell'?'Apparatenplan':''].filter(Boolean).map(norm).join(' ');
 return {...d,normal:model?.normal??model?.face?.[3],device,sourceName:source,label,code:norm(d.id),body:corpus,accent:corpus.replace(/([aou])e/g,'$1')};
});
export function terms(q){
 return q.trim().toLowerCase().replace(/(\d+)\s*[-.]?\s*f\s*(?=\d)/g,'$1f').replace(/\b(solarium|rj|ls|nl|sd|bm|pir|ad|fw|p|s|led|hfm)\s+(?=\d)/g,'$1').split(/\s+/).map(norm).filter(Boolean)
}
export function findAll(q,scope='all'){
 const words=terms(q),exact=norm(q),circuit=words.find(t=>/^\d+f\d+$/.test(t));
 const rank=d=>circuit&&d.f?.toLowerCase().match(/\d+f\d+/g)?.includes(circuit)?(d.source==='Modell'?0:1):d.code===exact?(d.device?2:3):norm(d.title)===exact?4:d.code.startsWith(exact)?5:6;
 const found=entries.filter(d=>(scope==='all'||(plans[scope]?d.k===scope:scope==='sec'?d.sec:d.source===scope))&&words.every(t=>d.body.includes(t)||d.accent.includes(t.replace(/([aou])e/g,'$1'))));
 if(/^p\d+$/.test(exact)&&found.some(d=>d.code===exact))return found.filter(d=>d.code===exact).sort((a,b)=>rank(a)-rank(b));
 if(exact)found.sort((a,b)=>rank(a)-rank(b));
 return found
}
