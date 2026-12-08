/* Navolta – Managementbericht: A4 quer, Logo pro Seite, vollständige Projekt-Kennzahlen. */
(function(){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
const money=v=>new Intl.NumberFormat("de-CH",{minimumFractionDigits:2,maximumFractionDigits:2}).format(number(v));
const percent=n=>n==null||!Number.isFinite(n)?"–":new Intl.NumberFormat("de-CH",{maximumFractionDigits:1}).format(n)+" %";
const png=new URL("navolta-logo.png",location.href).href;
function dataRows(ps,actual,forecast){
 return ps.map(p=>{
  const budget=number(p.budget),spent=number(actual(p));
  const progress=p.progress==null||p.progress===""?null:Number(p.progress);
  return {name:p.name||"Projekt ohne Name",id:p.id||"",budget,spent,rest:budget-spent,
          progress:Number.isFinite(progress)?progress:null,forecast:number(forecast(p)),status:p.status||"Nicht erfasst"};
 });
}
function badge(x){const s=String(x||"").toLowerCase();return /abgeschlossen|fertig|erledigt/.test(s)?"done":/warn|risiko|kritisch/.test(s)?"risk":/aktiv|arbeit|laufend/.test(s)?"active":"neutral"}
function pageGroups(rows){
 const list=[];let pos=0,first=true;
 while(pos<rows.length){const chunk=[];let used=0,limit=first?7.9:11.7;
  while(pos<rows.length){
   const r=rows[pos],units=1+Math.max(0,Math.ceil(String(r.name).length/48)-1)*0.48;
   if(chunk.length&&used+units>limit)break;
   chunk.push(r);used+=units;pos++;
  }
  list.push(chunk);first=false;
 }
 return list.length?list:[[]];
}
function kpi(title,value,detail,extra=""){
 return '<div class="mg-kpi '+extra+'"><label>'+esc(title)+'</label><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></div>';
}
function rowsHTML(rows){
 return rows.map(r=>{
  const width=r.progress===null?0:Math.max(0,Math.min(100,r.progress));
  const state=badge(r.status);
  return '<tr><td class="mg-project"><b>'+esc(r.name)+'</b><small>'+esc(r.id)+'</small></td>'+
   '<td class="numeric">CHF '+money(r.budget)+'</td>'+
   '<td class="numeric">CHF '+money(r.spent)+'</td>'+
   '<td class="numeric '+(r.rest<0?"negative":"")+'">CHF '+money(r.rest)+'</td>'+
   '<td class="progress"><div class="meter"><i style="width:'+width+'%"></i></div> '+percent(r.progress)+'</td>'+
   '<td class="numeric">CHF '+money(r.forecast)+'</td>'+
   '<td><span class="status '+state+'">'+esc(r.status)+'</span></td></tr>';
 }).join("");
}
const css=[
'@page{size:A4 landscape;margin:0}',
'*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
'html,body{margin:0;padding:0;background:#eff3f8;color:#183750;font:9pt Arial,Helvetica,sans-serif}',
'.mg-sheet{position:relative;width:297mm;height:210mm;background:#fff;overflow:hidden;margin:0 auto 8mm;page-break-after:always;break-after:page}',
'.mg-sheet:last-of-type{page-break-after:auto;break-after:auto}',
'.mg-header{position:absolute;top:8mm;left:14mm;right:14mm;height:22mm;border-bottom:.5mm solid #1683b6;display:flex;justify-content:space-between;align-items:flex-start}',
'.mg-header h1{font:700 20pt Arial,sans-serif;margin:0 0 2mm;color:#123550}',
'.mg-header p{margin:0;font-size:9pt;color:#64788a}',
'.mg-header img{width:74mm;height:18mm;object-fit:contain;object-position:right top}',
'.mg-body{position:absolute;left:14mm;right:14mm;top:34mm;bottom:17mm;overflow:hidden}',
'.mg-summary{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2mm;margin:0 0 6mm}',
'.mg-kpi{background:#edf5fa;border:1px solid #c7dbe8;border-radius:2mm;padding:3mm 2mm;min-height:25mm}',
'.mg-kpi label{display:block;font:700 8pt Arial;color:#3d6681}',
'.mg-kpi strong{display:block;margin:2mm 0 1mm;font:700 13pt Arial;color:#173f5b;white-space:nowrap}',
'.mg-kpi small{display:block;font:7pt Arial;color:#6b8191}',
'.mg-kpi.negative strong{color:#b62939}',
'.mg-section-title{margin:0 0 3mm;display:flex;justify-content:space-between;align-items:baseline}',
'.mg-section-title h2{margin:0;font:700 12pt Arial;color:#166a97}',
'.mg-section-title span{color:#72889c;font-size:8pt}',
'.mg-table{width:100%;border-collapse:collapse;table-layout:fixed;font:8.2pt Arial}',
'.mg-table th{background:#195d86;color:#fff;font:700 8pt Arial;text-align:left;padding:2.8mm 2.2mm}',
'.mg-table td{padding:2.7mm 2.2mm;line-height:1.18;vertical-align:middle;border-bottom:.35mm solid #d6e2ea;overflow-wrap:anywhere}',
'.mg-table tbody tr:nth-child(even){background:#f3f8fa}',
'.mg-table tr{break-inside:avoid}',
'.mg-project b{font-size:8.2pt}.mg-project small{display:block;margin-top:1mm;color:#6c8292;font-size:7pt}',
'.mg-table .numeric{text-align:right;white-space:nowrap;font:8pt Arial;font-variant-numeric:tabular-nums}',
'.mg-table .negative{color:#b52b38;font-weight:700}',
'.mg-table .progress{white-space:nowrap;font-size:8pt}',
'.meter{display:inline-block;width:43%;height:3mm;border-radius:3mm;background:#dce7ef;overflow:hidden;vertical-align:middle}',
'.meter i{display:block;height:100%;background:#348acc;border-radius:3mm}',
'.status{display:inline-block;max-width:100%;overflow-wrap:anywhere;background:#e8eef5;color:#35556c;padding:1.5mm 2mm;border-radius:2mm;font-size:7.5pt}',
'.status.done{background:#dcf2e7;color:#157046}.status.risk{background:#fff0d9;color:#995323}.status.active{background:#e0efff;color:#185d9a}',
'.mg-note{margin-top:4mm;font-size:7.3pt;color:#62798a;line-height:1.35}',
'.mg-footer{position:absolute;left:14mm;right:14mm;bottom:7mm;height:7mm;border-top:.35mm solid #1683b6;padding-top:1.7mm;display:flex;justify-content:space-between;font-size:8pt;color:#52738a}',
'.mg-actions{position:sticky;top:0;z-index:10;background:white;padding:12px;text-align:center}',
'.mg-actions button{padding:11px 18px;background:#146da3;color:#fff;border:0;border-radius:7px;cursor:pointer}',
'@media screen{.mg-sheet{box-shadow:0 4px 20px #001b3330}}',
'@media print{html,body{background:white!important}.mg-actions{display:none!important}.mg-sheet{margin:0!important;box-shadow:none!important}}'
].join("");
function print(projects,getActual,getForecast){
 if(!Array.isArray(projects)){alert("Keine Projektdaten verfügbar");return}
 const rows=dataRows(projects,getActual,getForecast),groups=pageGroups(rows);
 const total=rows.reduce((a,r)=>a+r.budget,0),spent=rows.reduce((a,r)=>a+r.spent,0),rest=total-spent;
 const tracked=rows.filter(r=>r.progress!==null);
 const avg=tracked.length?tracked.reduce((a,r)=>a+r.progress,0)/tracked.length:null;
 const consumed=total>0?spent/total*100:null;
 const values='<div class="mg-summary">'+
  kpi("Projektanzahl",String(rows.length),"Erfasste Projekte")+
  kpi("Gesamtbudget","CHF "+money(total),"Summe der Budgets")+
  kpi("Ist-Kosten","CHF "+money(spent),"Mit Stunden und Material")+
  kpi("Restbudget","CHF "+money(rest),"Budget minus Ist-Kosten",rest<0?"negative":"")+
  kpi("Budgetverbrauch",percent(consumed),"Anteil am Budget")+
  kpi("Ø Fortschritt",percent(avg),"Mittel der erfassten Projekte")+'</div>';
 const now=new Date().toLocaleString("de-CH",{timeZone:"Europe/Zurich"});
 const note="Restbudget = Budget minus Ist-Kosten. Ein negatives Restbudget bedeutet eine Überschreitung. Fertigstellung und Status stammen aus den Projektdaten. Die Prognose folgt der in der App verwendeten vereinfachten Hochrechnung (Ist-Kosten / Fortschritt; bei 0 % nur Ist-Kosten).";
 const htmlPages=groups.map((g,i)=>{
  const head='<header class="mg-header"><div><h1>Managementbericht</h1><p>Stand: '+esc(now)+' · '+rows.length+' Projekte'+(i?" · Fortsetzung":"")+'</p></div><img src="'+png+'" alt="Navolta AG"></header>';
  const foot='<footer class="mg-footer"><span>Navolta AG &nbsp; | &nbsp; Managementbericht / Projektcontrolling</span><span>Seite '+(i+1)+' / '+groups.length+'</span></footer>';
  const tab='<table class="mg-table"><colgroup><col style="width:31%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:13%"><col style="width:11%"><col style="width:12%"></colgroup>'+
   '<thead><tr><th>Projekt / Nr.</th><th>Budget</th><th>Ist-Kosten</th><th>Restbudget</th><th>Fertigstellung</th><th>Prognose</th><th>Status</th></tr></thead><tbody>'+rowsHTML(g)+'</tbody></table>';
  return '<section class="mg-sheet">'+head+'<main class="mg-body">'+(i===0?values:"")+'<div class="mg-section-title"><h2>Projektübersicht</h2><span>'+g.length+' Projekte auf dieser Seite</span></div>'+tab+(i===groups.length-1?'<p class="mg-note">'+esc(note)+'</p>':"")+'</main>'+foot+'</section>';
 }).join("");
 const html='<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Managementbericht – Navolta AG</title><style>'+css+'</style></head><body><div class="mg-actions"><button onclick="window.print()">Als PDF speichern / Drucken</button> &nbsp; A4 Querformat · '+groups.length+' Seiten</div>'+htmlPages+'</body></html>';
 const w=window.open("","_blank");if(!w){alert("Bitte Pop-ups erlauben");return}
 w.document.open();w.document.write(html);w.document.close();
 const pictures=[...w.document.querySelectorAll(".mg-header img")];let printed=false;
 const run=()=>{if(printed||w.closed)return;printed=true;w.focus();w.print()};
 if(pictures.every(x=>x.complete))setTimeout(run,400);
 else{Promise.all(pictures.map(x=>x.complete?Promise.resolve():new Promise(done=>{x.onload=done;x.onerror=done}))).then(run);setTimeout(run,1900)}
}
window.NavoltaManagementPDF={print};
})();