/* Navolta Projektcontrolling – Aufgaben-Gantt 2.0. Alle Daten bleiben in data.tasks. */
(function(){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Zurich",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const valid=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""));
const ts=v=>Date.parse(v+"T12:00:00Z");
const plus=(v,n)=>new Date(ts(v)+n*86400000).toISOString().slice(0,10);
const fmt=v=>valid(v)?v.slice(8,10)+"."+v.slice(5,7)+".":"–";
const pn=p=>String(p.name||p.id||"Projekt");
const P=()=>Array.isArray(data?.projects)?data.projects:[];
const T=()=>Array.isArray(data?.tasks)?data.tasks:[];
const S={zoom:"month",at:today(),proj:"all",search:"",done:true,unplanned:true,onlyToday:false,collapsed:new Set()};
const scales={quarter:91,month:35,week:14,day:7};
const first=t=>valid(t.start)?t.start:valid(t.due)?t.due:valid(t.end)?t.end:"";
const last=t=>valid(t.end)?t.end:valid(t.due)?t.due:valid(t.start)?t.start:"";
const span=t=>{let a=first(t),b=last(t);if(a&&b&&a>b)[a,b]=[b,a];return {a,b}};
const kind=t=>{const r=span(t),d=today();if(!r.a)return"undated";if(r.a<=d&&d<=r.b||t.due===d)return"today";if(!t.done&&r.b<d)return"late";return t.done?"done":"open"};
const colors={today:"#d1253e",late:"#df8b35",done:"#27966e",open:"#386da0",project:"#467588"};
function groups(){
 const q=S.search.toLowerCase();
 return P().filter(p=>S.proj==="all"||String(p.id)===S.proj).map(p=>({p,rows:T().map((t,i)=>({...t,ix:i})).filter(t=>String(t.project)===String(p.id)).filter(t=>S.done||!t.done).filter(t=>S.unplanned||span(t).a).filter(t=>!S.onlyToday||kind(t)==="today").filter(t=>!q||String(t.title||"").toLowerCase().includes(q)||String(t.owner||"").toLowerCase().includes(q)||pn(p).toLowerCase().includes(q)).sort((a,b)=>(first(a)||"9999").localeCompare(first(b)||"9999"))})).filter(g=>g.rows.length);
}
function dates(){const n=scales[S.zoom],off=S.zoom==="quarter"?7:S.zoom==="month"?5:S.zoom==="week"?3:1;return Array.from({length:n},(_,i)=>plus(S.at,i-off))}
function bar(ds,a,b,col){
 const count=ds.length,base=ds[0];let result="";
 if(a&&b&&a<=ds.at(-1)&&b>=base){const left=Math.max(0,Math.round((ts(a)-ts(base))/86400000));const end=Math.min(count-1,Math.round((ts(b)-ts(base))/86400000));result='<span class="ng-bar" style="left:calc('+(100*left/count).toFixed(4)+'% + 2px);width:calc('+(100*(end-left+1)/count).toFixed(4)+'% - 4px);background:'+col+'"></span>'}
 const now=Math.round((ts(today())-ts(base))/86400000);
 const grid=ds.map(d=>'<i class="'+(d===today()?"ng-cell-today":"")+([0,6].includes(new Date(ts(d)).getUTCDay())?" ng-weekend":"")+'"></i>').join("");
 return '<div class="ng-track" style="--columns:'+count+'"><div class="ng-cells">'+grid+'</div>'+result+(now>=0&&now<count?'<span class="ng-today-line" style="left:'+(100*(now+.5)/count).toFixed(4)+'%"></span>':"")+'</div>';
}
function rowHtml(g,ds){
 let datesFrom=g.rows.map(t=>span(t).a).filter(Boolean).sort(),datesTo=g.rows.map(t=>span(t).b).filter(Boolean).sort();
 let id=String(g.p.id),closed=S.collapsed.has(id);
 let out='<div class="ng-row ng-project"><button class="ng-name" data-fold="'+esc(id)+'"><b>'+(closed?"▸ ":"▾ ")+esc(pn(g.p))+'</b><small>'+g.rows.length+' Aufgaben</small></button>'+bar(ds,datesFrom[0],datesTo.at(-1),colors.project)+'</div>';
 if(closed)return out;
 for(const t of g.rows){
  const k=kind(t),r=span(t),badge=k==="today"?"HEUTE":k==="late"?"ÜBERFÄLLIG":k==="undated"?"OHNE TERMIN":"";
  out+='<div class="ng-row '+(k==="today"?"ng-hot":"")+'"><button class="ng-name ng-task" data-edit="'+t.ix+'">'+(badge?'<strong class="ng-badge '+k+'">'+badge+'</strong>':"")+'<b>'+esc(t.title||"Aufgabe")+'</b><small>'+esc(t.owner||"Nicht zugewiesen")+' · '+(t.done?"Erledigt":"Offen")+'</small></button>'+bar(ds,r.a,r.b,colors[k]||colors.open)+'</div>';
 }
 return out;
}
function draw(){
 const root=document.getElementById("content");if(!root)return;
 const d=dates(),gr=groups(),total=gr.reduce((n,x)=>n+x.rows.length,0),td=gr.reduce((n,x)=>n+x.rows.filter(t=>kind(t)==="today"&&!t.done).length,0),late=gr.reduce((n,x)=>n+x.rows.filter(t=>kind(t)==="late").length,0);
 const opts=P().map(p=>'<option value="'+esc(p.id)+'" '+(S.proj===String(p.id)?"selected":"")+'>'+esc(pn(p))+'</option>').join("");
 const zoom=[["quarter","Quartal"],["month","Monat"],["week","Woche"],["day","Tag"]].map(x=>'<button data-zoom="'+x[0]+'" class="'+(S.zoom===x[0]?"selected":"")+'">'+x[1]+'</button>').join("");
 let months="",from=0;
 for(let i=0;i<=d.length;i++)if(i===d.length||d[i].slice(0,7)!==d[from].slice(0,7)){months+='<span style="grid-column:span '+(i-from)+'">'+esc(new Date(ts(d[from])).toLocaleDateString("de-CH",{month:"long",year:"numeric",timeZone:"UTC"}))+'</span>';from=i}
 const days=d.map(x=>'<span class="'+(x===today()?"today":"")+'"><b>'+x.slice(8)+'</b><small>'+["So","Mo","Di","Mi","Do","Fr","Sa"][new Date(ts(x)).getUTCDay()]+'</small></span>').join("");
 const controls='<div class="ng-top"><div><h3>Gantt-Übersicht · Aufgaben</h3><p>Aufgaben je Projekt – heutige Termine rot. Aufgaben anklicken, um Termine zu ändern.</p></div><button id="ng-print">PDF / Drucken</button></div>'+
 '<div class="ng-control"><div class="ng-zoom">'+zoom+'</div><button id="ng-back">‹</button><button id="ng-now">Heute</button><button id="ng-forward">›</button><b>'+fmt(d[0])+' – '+fmt(d.at(-1))+'</b></div>'+
 '<div class="ng-filters"><label>Projekt <select id="ng-proj"><option value="all">Alle Projekte</option>'+opts+'</select></label><label>Suche <input id="ng-search" type="search" placeholder="Aufgabe, Zuständiger" value="'+esc(S.search)+'"></label><label><input type="checkbox" id="ng-done" '+(S.done?"checked":"")+'> Erledigte</label><label><input type="checkbox" id="ng-unscheduled" '+(S.unplanned?"checked":"")+'> Ohne Termin</label><label><input type="checkbox" id="ng-only" '+(S.onlyToday?"checked":"")+'> Nur heute</label></div>'+
 '<p class="ng-stats"><span>'+total+' Aufgaben</span><span class="red">'+td+' heute offen</span><span class="orange">'+late+' überfällig</span> <span>Rot = heute · Orange = überfällig · Blau = offen · Grün = erledigt</span></p>';
 const headers='<div class="ng-row ng-head"><div class="ng-name">Projekt / Aufgabe</div><div class="ng-axis" style="--columns:'+d.length+'"><div class="ng-months">'+months+'</div><div class="ng-days">'+days+'</div></div></div>';
 root.innerHTML='<section id="nv-gantt-full">'+controls+'<div class="ng-scroll">'+headers+(gr.length?gr.map(g=>rowHtml(g,d)).join(""):'<div class="ng-empty">Keine Aufgaben vorhanden. Aufgaben und Termine werden aus deinen Projektdaten übernommen.</div>')+'</div></section>';
 document.getElementById("heading").textContent="Gantt-Übersicht";
 document.getElementById("subtitle").textContent="Zeitstrahl der Aufgaben nach Projekt, mit Terminen und Verantwortlichen";
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("active",b.dataset.view==="taskgantt"));
 document.querySelectorAll("#nv-gantt-full [data-zoom]").forEach(b=>b.onclick=()=>{S.zoom=b.dataset.zoom;S.at=today();draw()});
 document.getElementById("ng-back").onclick=()=>{S.at=plus(S.at,-({quarter:91,month:30,week:7,day:1}[S.zoom]));draw()};
 document.getElementById("ng-forward").onclick=()=>{S.at=plus(S.at,({quarter:91,month:30,week:7,day:1}[S.zoom]));draw()};
 document.getElementById("ng-now").onclick=()=>{S.at=today();draw()};
 document.getElementById("ng-print").onclick=()=>window.print();
 document.getElementById("ng-proj").onchange=ev=>{S.proj=ev.target.value;draw()};
 document.getElementById("ng-search").oninput=ev=>{const i=ev.target.selectionStart;S.search=ev.target.value;draw();const el=document.getElementById("ng-search");el.focus();el.setSelectionRange(i,i)};
 document.getElementById("ng-done").onchange=ev=>{S.done=ev.target.checked;draw()};
 document.getElementById("ng-unscheduled").onchange=ev=>{S.unplanned=ev.target.checked;draw()};
 document.getElementById("ng-only").onchange=ev=>{S.onlyToday=ev.target.checked;draw()};
 document.querySelectorAll("[data-fold]").forEach(b=>b.onclick=()=>{const id=b.dataset.fold;S.collapsed.has(id)?S.collapsed.delete(id):S.collapsed.add(id);draw()});
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(Number(b.dataset.edit)));
}
function edit(i){
 const t=T()[i];if(!t)return;
 let dlg=document.getElementById("ng-edit");
 if(!dlg){dlg=document.createElement("dialog");dlg.id="ng-edit";document.body.append(dlg)}
 const r=span(t);
 dlg.innerHTML='<form><h3>Aufgabe bearbeiten</h3><label>Bezeichnung<input name="title" required value="'+esc(t.title||"")+'"></label><label>Verantwortlich<input name="owner" value="'+esc(t.owner||"")+'"></label><label>Beginn<input type="date" name="start" value="'+esc(t.start||r.a)+'"></label><label>Ende<input type="date" name="end" value="'+esc(t.end||r.b)+'"></label><label>Fällig<input type="date" name="due" value="'+esc(t.due||"")+'"></label><label class="ng-check"><input type="checkbox" name="done" '+(t.done?"checked":"")+'> Erledigt</label><div><button type="button" id="ng-cancel">Abbrechen</button><button type="submit">Speichern</button></div></form>';
 dlg.showModal();document.getElementById("ng-cancel").onclick=()=>dlg.close();
 dlg.querySelector("form").onsubmit=ev=>{ev.preventDefault();const f=new FormData(ev.currentTarget);if(f.get("start")&&f.get("end")&&f.get("start")>f.get("end")){alert("Ende liegt vor Beginn.");return}t.title=String(f.get("title")||"");t.owner=String(f.get("owner")||"");t.start=f.get("start")||"";t.end=f.get("end")||"";t.due=f.get("due")||"";t.done=ev.currentTarget.elements.done.checked;dlg.close();if(typeof save==="function")save();draw()};
}
function css(){
 if(document.getElementById("ng-style"))return;
 const el=document.createElement("style");el.id="ng-style";
 el.textContent='#nv-gantt-full{background:#fff;border:1px solid #dbe5ef;border-radius:12px;padding:16px;color:#263d56}#nv-gantt-full *{box-sizing:border-box}#nv-gantt-full button{cursor:pointer}#nv-gantt-full .ng-top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}#nv-gantt-full h3{font-size:21px;margin:0 0 5px}#nv-gantt-full p{font-size:12px;color:#637588;margin:4px 0 12px}.ng-control,.ng-filters{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0}.ng-control button,.ng-top button{border:1px solid #cbd9e5;background:#fff;border-radius:6px;padding:9px 12px;color:#254a6b}.ng-zoom{display:flex;gap:3px}.ng-zoom button.selected{background:#165ed7!important;color:white!important;border-color:#165ed7!important}.ng-filters{padding:10px 0;border-top:1px solid #e4ebf1;border-bottom:1px solid #e4ebf1}.ng-filters label{display:inline-flex;align-items:center;gap:6px;font-size:12px}.ng-filters select,.ng-filters input[type=search]{padding:8px;border:1px solid #cad9e4;border-radius:5px;max-width:235px}.ng-stats{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.ng-stats span{padding:6px 9px;border-radius:5px;background:#f0f5f9}.ng-stats .red{background:#ffe4e8;color:#ab2237}.ng-stats .orange{background:#fff0db;color:#a35c22}.ng-scroll{max-height:68vh;overflow:auto;border:1px solid #d8e3eb;border-radius:7px}.ng-row{display:flex;min-width:max-content;border-bottom:1px solid #e4ebf1;min-height:43px}.ng-name{width:305px;min-width:305px;position:sticky;left:0;z-index:2;background:white;border:0;border-right:1px solid #d6e2eb;text-align:left;padding:9px 11px;color:#29445c}.ng-name b{font-size:12px}.ng-name small{display:block;color:#6d8192;margin-top:4px;font-size:10px}.ng-project .ng-name{background:#e8f1f8}.ng-project .ng-name small{margin-left:auto;display:inline}.ng-task{padding-left:27px}.ng-hot .ng-name{border-left:4px solid #d1253e;padding-left:23px}.ng-badge{background:#d1253e;color:#fff;padding:2px 4px;border-radius:3px;font-size:9px;margin-right:5px}.ng-badge.late{background:#e9a256}.ng-badge.undated{background:#758da2}.ng-track,.ng-axis{flex:1;min-width:calc(var(--columns) * 27px);position:relative}.ng-cells,.ng-days,.ng-months{display:grid;grid-template-columns:repeat(var(--columns),minmax(27px,1fr))}.ng-cells{position:absolute;inset:0}.ng-cells i{border-right:1px solid #edf2f5}.ng-cells .ng-weekend{background:#f0f3f7}.ng-cells .ng-cell-today{background:#ffeaed}.ng-bar{position:absolute;top:12px;height:18px;border-radius:4px;min-width:3px;z-index:2}.ng-project .ng-bar{height:10px;top:17px}.ng-today-line{position:absolute;inset-block:0;border-left:2px solid #d1253e;z-index:1}.ng-head{position:sticky;top:0;z-index:5;background:#edf3f8}.ng-axis{background:#edf3f8}.ng-months{height:28px}.ng-months span{font-weight:700;padding:6px;border-right:1px solid #d7e2ed;font-size:11px}.ng-days{height:36px}.ng-days span{text-align:center;border-right:1px solid #d7e2ed;font-size:11px}.ng-days small{display:block;font-size:9px;color:#6b8295}.ng-days .today{background:#ffdce1;color:#bd2537}.ng-empty{padding:30px;color:#627d91}.ng-track{min-height:43px}#ng-edit{border:0;border-radius:12px;padding:0;width:min(500px,94vw)}#ng-edit::backdrop{background:#10243f99}#ng-edit form{padding:22px}#ng-edit label{display:block;margin:11px 0;font-size:13px}#ng-edit label input{display:block;width:100%;padding:9px;border:1px solid #cbd7e3;border-radius:5px}#ng-edit .ng-check input{display:inline;width:auto}#ng-edit form div{display:flex;justify-content:flex-end;gap:10px}#ng-edit button{padding:10px;border-radius:6px;border:1px solid #b8cee1}#ng-edit button[type=submit]{background:#186fba;color:#fff}@media(max-width:650px){.ng-name{width:205px;min-width:205px}.ng-filters label{font-size:11px}}@media print{#nv-gantt-full{padding:0;border:0}.ng-control,.ng-filters,.ng-top button{display:none!important}.ng-scroll{max-height:none;overflow:visible}}';
 document.head.appendChild(el);
}
function activate(){
 const nav=document.getElementById("nav");if(nav&&!nav.querySelector('[data-view="taskgantt"]')){const b=document.createElement("button");b.dataset.view="taskgantt";b.textContent="▥ Aufgaben-Gantt";const place=nav.querySelector('[data-view="tasks"]');place?place.after(b):nav.append(b);b.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();view="taskgantt";window.render()})}
 const old=window.render;
 if(typeof old==="function"&&!old.__taskgantt){const wrapper=function(){if(view==="taskgantt"){css();draw();return}return old.apply(this,arguments)};wrapper.__taskgantt=true;window.render=wrapper}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",activate,{once:true});else activate();
window.NAVOLTA_GANTT={show:()=>{view="taskgantt";window.render()},refresh:draw};
})();