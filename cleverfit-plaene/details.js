// Blickpunkt und Ziel im Koordinatensystem des Modells (m).
const views=[
['Studioleitung · Arbeitsplätze',50.7,6.1,1.47,48.2,6.14,1.15],
['Studioleitung · Eingang',45.8,4.6,1.55,48,4.54,1.61],
['Getränkestationen',45.22,4.53,1.46,45.23,7.57,1.06],
['Lounge · Anschluss',36.96,5.86,1.5,37,8,1.46],
['Empfang · Monitor',31.91,8.5,1.64,31.9,10,1.96],
['Empfang · Theke rechts',31.12,8.5,1.37,32.86,8.35,.99],
['Empfang · Theke links',31.08,8.52,1.35,29.35,8.55,1],
['Empfang · Bedienung',31.28,9.55,1.37,31.11,7.5,1],
['Empfang · Thekenfront',29.87,5.8,1.29,29.73,7.35,.74],
['Garderobe Herren · Eingang',49.5,13.32,1.5,51,13.84,1.25],
['Föhnplatz Herren',42.6,11.18,1.57,42.918,12.738,1.43],
['WC Herren · Waschtisch',45.37,14.48,1.37,45.41,12.97,1.02],
['WC Herren · Urinale',43.33,15.15,1.45,43.32,16.88,1.17],
['WC · Türschalter',40.8,18.2,1.42,39.79,18.09,1.17],
['Putzraum · Anschlüsse',42,18.73,1.48,43.24,18.59,1.34],
['WC Damen · Waschtisch',45.4,20.1,1.37,45.36,21.65,1.02],
['Föhnplatz Damen',42.6,23.45,1.57,42.918,21.891,1.43],
['Garderobe Damen · Bank',49.63,22.35,1.5,50.43,19.84,1.15],
['Damen · Fluchtwegzeichen',49.29,20.75,1.69,50.97,20.72,2.51],
['Training · Spiegelwand',40.55,29.21,1.48,40.55,26.74,1.08],
['Korridor · Türindikatoren',39.4,20.27,1.62,37.81,20.27,2.17],
['Korridor · Badgeleser',39.38,13.23,1.49,37.77,13.23,1.2],
['Solarium 1 · Wandgerät',36.1,10.35,1.62,35.93,8.21,2.33],
['Solarium · Steckdosen',36.32,13.23,1.33,37.68,13.23,.62],
['Technik · Anlageschalter',36.25,20.88,1.49,37.61,20.95,1.36],
['Solarium · Geräteanschlüsse',36.61,10.43,1.45,34.24,10.44,.52],
['Solarium 2 · Wandgerät',36.1,13.6,1.62,35.93,11.35,2.33],
['Technik · Rack',36.84,20.77,1.51,35.15,21.08,1.23],
['Training · Body Builder',31.38,23.7,1.58,34.07,23.7,1.5],
['Personal · Küche',35.94,25.21,1.52,35.94,22.2,1.14],
['Training · Privattüren',30,16.35,1.53,30,19.2,1.28],
['Training · Wandbild Basel',29.5,13.64,1.56,34.08,13.64,1.26],
['Spiegelwand · Ost',48.6,39.55,1.57,48.6,43.27,1.12],
['Spiegelwand · Mitte',36,39.62,1.55,36,43.27,1.1],
['Spiegelwand · West',19.2,39.68,1.54,19.2,43.28,1.1],
['Training · Ausgang',19.5,37.36,1.53,16.63,37.36,1.52],
['Training · Stütze',19.4,26.17,1.5,21.43,26.18,1.21],
['Cardio · Wandbild',4.9,25.6,1.61,4.28,21.67,1.45],
['Kursraum · Eingang',11.03,23.81,1.59,11.03,21.68,1.77],
['Training · Logo',17.39,17.95,1.52,14.15,17.95,1.6],
['Freihanteln · Spiegel',12.32,9.88,1.49,12.32,12.91,1.14],
['Freihanteln · Seitenwand',10.24,4.16,1.49,7.83,4.77,1.1],
['Kursraum · West',1.13,18.64,1.42,1.03,21.54,.74],
['Kursraum · Schaltergruppe',11.06,18.64,1.44,11.06,21.53,1.31],
['Multimediaverteiler',13.78,20.01,1.51,12.52,20.02,1.44],
['Kursraum · Medienanschlüsse',9.95,15.43,1.26,11.81,15.15,.65],
['Kursraum · Deckenbereich',9.2,16.97,1.63,8.91,12.99,3.28],
['Training · Türgruppe',15.33,41.25,1.48,16.53,40.3,1.24]
];
const extra=[
 [3,'Lounge · Tische und Stühle',39.41,5.96,1.68,43.14,3.84,.74],
 [21,'Personal · Indikator',39.23,24.29,1.59,37.8,24.29,2.24],
 [21,'Lager · Indikator',39.22,18.2,1.59,37.8,18.2,2.24],
 [22,'Solarium 1 · Leser',39.3,9.8,1.52,37.77,9.8,1.18],
 [22,'Massage · Leser',39.3,16,1.52,37.77,16,1.18],
 [24,'Solarium 1 · Steckdose',36.42,9.8,1.32,37.68,9.8,.59],
 [24,'Massage · Steckdose',36.42,16,1.32,37.68,16,.59],
 [25,'Personal · Schalter',36.18,24.99,1.5,37.68,24.99,1.17],
 [25,'Lager · Schalter',36.18,18.88,1.5,37.68,18.88,1.17],
 [26,'Solarium 2 · Anschlüsse',36.61,13.55,1.45,34.24,13.49,.52],
 [26,'Massage · Anschlüsse',36.17,16.58,1.25,34.21,16.58,.61],
 [30,'Küche ohne Fronten',35.94,25.21,1.52,35.94,22.2,1.14],
 [46,'HDMI und RJ45',10.4,15,1.12,11.81,15,.47],
 [3,'Anschlüsse links',44.53,6.64,.49,44.515,8,.325],
 [3,'Anschlüsse rechts · T25',46.01,6.64,.49,46.005,8,.325]
];
export const details=[...views.map((v,i)=>[i+1,...v]),...extra];
export function detailIndex(n){
 const i=Number(new URLSearchParams(location.search).get('detail')??-1);
 return Number.isInteger(i)&&details[i]?.[0]===n?i:n-1
}
export function navigation(select,walk,visit){
 const group=document.createElement('optgroup'),more=document.createElement('optgroup');
 group.label='Detailansichten · S1 bis S48';more.label='Weitere Blickwinkel';
 details.forEach(([s,title],i)=>(i<48?group:more).append(new Option('S'+s+' · '+title,'D'+i)));
 select.append(group,more);
 const bar=document.createElement('span');bar.id='detailNav';bar.hidden=true;
 bar.innerHTML='<button aria-label="Vorheriger Schnitt">‹</button><button title="Originalschnitt in der App öffnen">Schnitt</button><button aria-label="Nächster Schnitt">›</button>';
 if(walk)document.getElementById('quick').append(bar);else select.after(bar);
 const style=document.createElement('style');style.textContent='#detailNav:not([hidden]){display:inline-flex;align-items:center;gap:3px;padding:0}#detailNav button{padding:6px 9px;font-size:12px}#detailNav button:not(:nth-child(2)){font:700 20px/1 system-ui;padding:5px 10px}#vanity{max-width:min(235px,calc(100vw - 180px))}#links #vanity{min-width:123px}#vanity:has(option[value="0"]:checked){width:139px}#place{width:min(225px,40vw)}';document.head.append(style);
 let active=-1;
 const [prev,open,next]=bar.children;const link=document.getElementById(walk?'back':'tour'),original=link.href;
 function reset(){link.href=original;active=-1;bar.hidden=true;if(!walk)select.value='0'}
 function show(i){
  if(!details[i])return;
  const [s,title,...coords]=details[i];
  if(visit(coords,title,s)===false){reset();select.value='';return}
  active=i;select.value='D'+i;bar.hidden=false;open.textContent='S'+s+' öffnen';
  (walk?document.getElementById('back'):document.getElementById('tour')).href=(walk?'modell':'rundgang')+'.html?detail='+i+'#S'+s;
  select.blur()
 }
 prev.onclick=()=>show((details[active][0]+46)%48);
 next.onclick=()=>show(details[active][0]%48);
 open.onclick=()=>{const s=details[active][0];if(parent!==window)parent.postMessage({kind:'cut',num:s},location.origin);else location.href='./#S'+s};
 const old=select.onchange;
 select.onchange=e=>{const key=select.value;if(key.startsWith('D'))show(+key.slice(1));else{reset();old?.(e)}};
 return {show,reset}
}
