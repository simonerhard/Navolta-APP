export const channels=['Putzlicht','Betriebslicht','Geräte'];
export const lines=[
 ['Grundlicht 1','151Q1–3','52F1/3/5/7 · 53F1 · anteilig 51F1 und 54F5'],
 ['Grundlicht 2','151Q4–5','53F3/7 · 54F1/3 (151Q5 offen)'],
 ['Cameo','151Q6–8','51F1 · 52F1/3/5/7 · 53F1/3/7 · 54F1/3'],
 ['Bilder / Spiegel','152Q1','51F3/5/7'],
 ['PopPack','152Q2','51F1 · Reinigung'],
 ['Geräte 1','153Q1–4','40F3/5 · 41F7 · 44F1/5 · 45F3 · 47F1/3'],
 ['Geräte 2','153Q5–8','46F1/3 · 47F5/7'],
 ['Geräte 3','154Q1–3','48F1/3/5']
];
export const addr=i=>'A'+(i>>2)+'.'+(i%4);
export const defaults=()=>({day:0,minute:720,modes:[2,2,2],desk:'Auto',counter:false,course:true,wc:true,force:Array(8).fill(null),
 times:[['04:00','05:45','05:45','23:05','06:00','23:00'],['06:00','07:45','07:45','22:05','08:00','22:00']]});
export function mins(s){const [h,m]=s.split(':').map(Number);return 60*h+m}
export function clock(m){return [Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':')}
export function evaluate(s){
 const windows=channels.map((_,i)=>{
  const [a,b]=s.times[+(s.day>=5)].slice(2*i,2*i+2).map(mins);
  const [p,q]=s.times[+((s.day+6)%7>=5)].slice(2*i,2*i+2).map(mins);
  return (s.minute>=a&&(a>b||s.minute<b))||(p>q&&s.minute<q)
 });
 const input=s.modes.flatMap(m=>[m===1,m===2]).concat(s.counter,false);
 const gate=windows.map((v,i)=>v&&s.modes[i]===2);
 let [P,B,G]=gate.map((v,i)=>v||s.modes[i]===1||i===0&&s.counter);
 const master=s.desk&&s.desk!=='Auto';
 if(master){P=s.desk==='Putzlicht';B=s.desk==='Betrieb'}
 const auto=[P||B,P||B,B&&!P,B&&!P,P,G,G,G];
 if(master)auto.fill(P||B,0,5);
 const out=auto.map((v,i)=>s.force[i]??v);
 return {windows,input,gate,P,B,G,auto,out}
}
