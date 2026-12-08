/* Navolta Projektcontrolling – Tages-Gantt für Aufgaben je Projekt. Heute rot. */
(function(){
"use strict";
const e=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>{const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Zurich",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return g("year")+"-"+g("month")+"-"+g("day")};
const parse=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||"")?new Date(v+"T12:00:00Z"):null;
const date=(d,n)=>{const x=parse(d);if(!x)return d;x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const label=d=>d?.slice(8,10)+"."+d?.slice(5,7)+".";
const opts=()=>Array.isArray(data?.projects)?data.projects:[];
const tasks=()=>Array.isArray(data?.tasks)?data.tasks:[];
let selectedProject="all";
let spanDays=21;
function render(){
 const root=document.getElementById("content");if(!root)return;
 const isGantt=/gantt/i.test(document.querySelector("#heading")?.textContent||document.querySelector("h2")?.textContent||"")||
   document.querySelector("#nav [data-view=gantt].active")||
   document.querySelector("#nav [data-view=tasks].active");
 const inTasks=!!document.querySelector("#nav [data-view=tasks].active");
 if(!isGantt||root.querySelector("#nv-today-gantt"))return;
 const d=today(),days=Array.from({length:spanDays},(_,i)=>date(d,i-7)),projects=opts().filter(p=>selectedProject==="all"||String(p.id)===selectedProject);
 const sections=[];
 let dueToday=0,openToday=0;
 for(const p of projects){
  const projectTasks=tasks().map((t,i)=>({...t,_index:i})).filter(t=>String(t.project)===String(p.id)&&[t.due,t.start,t.end].some(Boolean));
  if(!projectTasks.length)continue;
  const rows=[];
  for(const t of projectTasks){
   const a=t.start||t.due||t.end,b=t.end||t.due||t.start;
   const lo=a<b?a:b,hi=b>a?b:a;
   const current=(lo<=d&&d<=hi)||(t.due===d);
   if(current){dueToday++;if(!t.done)openToday++}
   const color=current?"#cf2336":(t.done?"#419874":"#3274af");
   let cells="";
   for(const day of days){
    const active=day>=lo&&day<=hi,exact=day===t.due;
    cells+='<td class="'+(day===d?"nv-today-column ":"")+(active?"nv-has-task":"")+'">'+(active?'<div class="nv-gantt-block'+(current?" nv-block-today":"")+'" style="background:'+color+'" title="'+e(t.title)+" · "+e(lo)+" bis "+e(hi)+(t.done?" · Erledigt":" · Offen")+'">'+(exact?"◆":"")+'</div>':"")+'</td>';
   }
   rows.push('<tr'+(current?' class="nv-gantt-row-today"':'')+'><td class="nv-task-name">'+(current?'<span class="nv-today-pill">HEUTE</span> ':'')+'<strong>'+e(t.title)+'</strong><small>'+e(t.owner||"Nicht zugewiesen")+' · '+(t.done?"Erledigt":"Offen")+' · '+label(t.due||lo)+'</small></td>'+cells+'</tr>');
  }
  sections.push('<tr class="nv-project-line"><th colspan="'+(days.length+1)+'">'+e(p.name)+' <small>('+projectTasks.length+' Aufgaben)</small></th></tr>'+rows.join(""));
 }
 const thead=days.map(x=>'<th class="'+(x===d?"nv-today-head":"")+'">'+label(x)+'<small>'+["So","Mo","Di","Mi","Do","Fr","Sa"][parse(x).getUTCDay()]+'</small></th>').join("");
 const panel=document.createElement("section");
 panel.className="panel";panel.id="nv-today-gantt";
 panel.innerHTML='<div class="nv-today-top"><div><h3>Gantt-Zeitstrahl · Aufgaben pro Projekt</h3><p>Heute: <b>'+label(d)+'</b> · <b>'+openToday+'</b> offene Aufgaben für heute · insgesamt <b>'+dueToday+'</b> heute eingeplant</p></div><div><label>Projekt <select id="nv-gantt-project-filter"><option value="all">Alle Projekte</option>'+opts().map(p=>'<option value="'+e(p.id)+'" '+(selectedProject===String(p.id)?'selected':'')+'>'+e(p.name)+'</option>').join("")+'</select></label> <label>Zeitraum <select id="nv-gantt-range"><option value="14" '+(spanDays===14?'selected':'')+'>14 Tage</option><option value="21" '+(spanDays===21?'selected':'')+'>21 Tage</option><option value="30" '+(spanDays===30?'selected':'')+'>30 Tage</option><option value="60" '+(spanDays===60?'selected':'')+'>60 Tage</option></select></label> <button class="btn secondary" type="button" id="nv-gantt-today-only">Nur heute</button> <button class="btn secondary" type="button" id="nv-gantt-all">Alle Aufgaben</button></div></div>'+
 '<p class="nv-today-legend"><span class="nv-key-red"></span> Heute eingeplant / fällig &nbsp; <span class="nv-key-blue"></span> Andere offene Aufgaben &nbsp; <span class="nv-key-green"></span> Erledigt</p>'+
 '<div class="nv-today-scroll"><table class="nv-today-table"><thead><tr><th>Projekt / Aufgabe</th>'+thead+'</tr></thead><tbody>'+ (sections.join("")||'<tr><td colspan="'+(days.length+1)+'">Keine Aufgaben mit Terminen erfasst.</td></tr>')+'</tbody></table></div>';
 root.prepend(panel);
 const cssId="nv-today-gantt-css";
 if(!document.getElementById(cssId)){const css=document.createElement("style");css.id=cssId;css.textContent=
 '#nv-today-gantt{margin-bottom:20px}#nv-today-gantt .nv-today-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}#nv-today-gantt .nv-today-top p{font-size:13px;color:#5c6c79;margin:5px 0}#nv-today-gantt .nv-today-top label{font-size:12px;color:#42566d}#nv-today-gantt .nv-today-top select{padding:6px 8px;border:1px solid #bed0df;border-radius:6px;background:white;color:#24394c}#nv-today-gantt .nv-today-legend{font-size:12px;color:#536474}#nv-today-gantt .nv-today-legend span{display:inline-block;width:12px;height:11px;border-radius:3px;margin-right:4px}.nv-key-red{background:#cf2336}.nv-key-blue{background:#3274af}.nv-key-green{background:#419874}.nv-today-scroll{overflow:auto;width:100%;max-height:65vh;border:1px solid #dbe6ee;border-radius:9px}.nv-today-table{border-collapse:separate;border-spacing:0;min-width:1150px;width:100%;font:12px Arial,sans-serif}.nv-today-table th,.nv-today-table td{padding:7px 3px;border-bottom:1px solid #e5ecf2;border-right:1px solid #eef2f6;vertical-align:middle}.nv-today-table thead th{position:sticky;top:0;z-index:3;background:#ecf3f8;color:#253e52;text-align:center;min-width:38px}.nv-today-table thead th:first-child{left:0;z-index:5;min-width:255px;text-align:left}.nv-today-table thead th small{display:block;font-size:10px;font-weight:400}.nv-today-table .nv-task-name{position:sticky;left:0;z-index:2;background:#fff;padding:8px 10px;min-width:255px;max-width:310px}.nv-today-table .nv-task-name strong{display:inline;font-size:12px}.nv-today-table .nv-task-name small{display:block;color:#667989;font-size:10px;margin-top:4px}.nv-today-table .nv-project-line th{position:sticky;left:0;background:#e9f1fa;text-align:left;color:#24435d;padding:9px 12px;font-size:12px}.nv-today-table .nv-project-line small{font-weight:400}.nv-today-table .nv-today-column{background:#fff0f2}.nv-today-table .nv-today-head{background:#ffdce0!important;color:#a8192e}.nv-gantt-block{height:15px;border-radius:3px;color:#fff;text-align:center;line-height:15px;font-size:9px}.nv-gantt-block.nv-block-today{box-shadow:0 0 0 1px #ac2033}.nv-today-pill{background:#cf2336;color:#fff;font:bold 9px Arial;padding:2px 5px;border-radius:3px}.nv-today-table .nv-gantt-row-today .nv-task-name{border-left:4px solid #cf2336}#nv-today-gantt.nv-filter-today .nv-today-table tbody tr:not(.nv-project-line):not(.nv-gantt-row-today){display:none}@media print{#nv-today-gantt .nv-today-scroll{max-height:none;overflow:visible}#nv-today-gantt .nv-today-top button{display:none}}';
 document.head.appendChild(css)}
 panel.querySelector("#nv-gantt-today-only").onclick=()=>panel.classList.add("nv-filter-today");
 panel.querySelector("#nv-gantt-all").onclick=()=>panel.classList.remove("nv-filter-today");
 panel.querySelector("#nv-gantt-project-filter").onchange=ev=>{selectedProject=ev.target.value;panel.remove();render()};
 panel.querySelector("#nv-gantt-range").onchange=ev=>{spanDays=Number(ev.target.value)||21;panel.remove();render()};
}
function nav(){const n=document.querySelector("#nav");if(!n)return;if(!n.querySelector('[data-view="gantt"]')){const b=document.createElement("button");b.dataset.view="gantt";b.textContent="▥ Gantt-Aufgaben";b.addEventListener("click",()=>{if(typeof window.nvOpenGantt==="function")window.nvOpenGantt()});n.appendChild(b)}}
document.addEventListener("DOMContentLoaded",()=>{nav();const content=document.getElementById("content");if(content){const watcher=new MutationObserver(()=>{if(!content.querySelector("#nv-today-gantt"))queueMicrotask(render)});watcher.observe(content,{childList:true});render()}});
})();