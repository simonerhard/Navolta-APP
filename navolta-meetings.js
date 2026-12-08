/* Navolta AG: Sitzungsprotokoll gemäss Vorlage vom 08.12.2026 */
(function(){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate=v=>{v=String(v||"");return /^\d{4}-\d{2}-\d{2}$/.test(v)?v.substring(8,10)+"."+v.substring(5,7)+"."+v.substring(0,4):v};
const lines=v=>String(v??"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const cell=v=>esc(v).replace(/\n/g,"<br>");
const table=(hs,rs,ws)=>'<table class="nv-t"><colgroup>'+hs.map((_,i)=>'<col style="width:'+ws[i]+'%">').join("")+'</colgroup><thead><tr>'+hs.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rs.map(r=>'<tr>'+r.map(x=>'<td>'+cell(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
const style=String.raw`@page{size:A4 portrait;margin:26mm 16mm 19mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:9.5pt/1.42 Arial,Helvetica,sans-serif;color:#293b4d;margin:0}
.nv-h{position:fixed;top:-24mm;left:0;right:0;height:22mm;border-bottom:1px solid #d5dfe7;background:white;display:flex;justify-content:flex-end}
.nv-h img{width:56mm;height:19mm;object-fit:contain;object-position:right center}
.nv-f{position:fixed;bottom:-15mm;left:0;right:0;background:white;font:8pt Arial,sans-serif;color:#70808c;display:flex;justify-content:space-between}
.nv-f:before{content:"Navolta AG  |  Fiechtenweg 4, 4147 Aesch BL  |  navolta.ch"}
.nv-f:after{content:"Seite " counter(page)}
h1{font:700 19pt Arial,sans-serif;color:#253a4b;margin:2mm 0 4mm}
h2{font:700 13pt Arial,sans-serif;color:#1684b6;margin:7mm 0 3mm}
h3{font:700 10pt Arial,sans-serif;margin:4mm 0 2mm}
p{margin:2mm 0 3mm} .nv-sub{font:9.5pt Arial,sans-serif;color:#6a7885;margin-bottom:6mm}
ul{padding-left:5mm;margin:2mm 0 5mm}li{margin-bottom:2mm}
.nv-t{width:100%;border-collapse:collapse;table-layout:fixed;margin:3mm 0 6mm;font:9pt Arial,sans-serif}
.nv-t thead{display:table-header-group}.nv-t tr{break-inside:avoid}
.nv-t th,.nv-t td{padding:2.6mm 2.2mm;text-align:left;vertical-align:top;border-bottom:1px solid #d8e2e9;overflow-wrap:anywhere}
.nv-t th{background:#e6f0f8;border-bottom:2px solid #86b8d1;font-weight:bold}
.nv-t tbody tr:nth-child(even){background:#f4f8fa}
.nv-page{break-before:page;page-break-before:always}
.nv-note{font:8.5pt Arial,sans-serif;color:#667884;margin-top:5mm}
.nv-print{background:#156fa2;color:#fff;padding:10px 16px;border:0;border-radius:7px}
@media screen{body{max-width:210mm;min-height:297mm;padding:27mm 16mm 19mm;margin:16px auto;box-shadow:0 3px 20px #0002}.nv-h{position:absolute;top:0;left:16mm;right:16mm}.nv-f{position:relative;bottom:auto;margin-top:24mm}}
@media print{.nv-print{display:none}body{margin:0!important}.nv-h{position:fixed;top:-24mm;left:0;right:0}.nv-f{position:fixed;bottom:-15mm;left:0;right:0}}`;
function minutesPdf(i){
 const raw=data.minutes[i];if(!raw){alert("Protokoll nicht gefunden");return}
 const m={...raw,agenda:Array.isArray(raw.agenda)?raw.agenda:[],actions:Array.isArray(raw.actions)?raw.actions:[]};
 const project=data.projects.find(x=>String(x.id)===String(m.project))?.name||m.project||"";
 const agenda=m.agenda.map((a,i)=>[String(i+1).padStart(2,"0"),a.content||"",[a.result,a.presenter?("Vortrag: "+a.presenter):"",a.start,a.duration?a.duration+" Min.":null].filter(Boolean).join(" / ")]);
 const decisions=[...lines(m.decisions).map(x=>x.replace(/^[-•*]\s*/,"")),...(m.decisionItems||[]).map(x=>[x.title,x.text].filter(Boolean).join(": ")).filter(Boolean)].map((x,i)=>["B"+String(i+1).padStart(2,"0"),x]);
 const actions=m.actions.map((a,i)=>["P"+String(i+1).padStart(2,"0"),(a.title||"")+(a.done?" (Erledigt)":""),a.owner||"Offen",a.due||"Offen"]);
 const n=lines(m.notes);
 const notes=[];
 let open=false;
 for(let i=0;i<n.length;i++){
  const line=n[i],next=n[i+1]||"";
  const heading=!/^[-•*]/.test(line)&&line.length<70&&(/^[-•*]/.test(next)||/:$/.test(line));
  if(heading){if(open)notes.push("</ul>");notes.push("<h3>"+esc(line.replace(/:$/,""))+"</h3><ul>");open=true}
  else{if(!open){notes.push("<ul>");open=true}notes.push("<li>"+esc(line.replace(/^[-•*]\\s*/,""))+"</li>")}
 }
 if(open)notes.push("</ul>");
 for(const it of m.noteItems||[]){if(it.title)notes.push("<h3>"+esc(it.title)+"</h3>");if(it.text)notes.push("<p>"+esc(it.text).replace(/\\r?\\n/g,"<br>")+"</p>")}
 const notesHtml=notes.join("");
 const info=table(["Projekt","Datum / Ort"],[[project,[fmtDate(m.date),m.location].filter(Boolean).join(" / ")]],[64,36])
  +table(["Team / Moderator","Zeit / Teilnehmende"],[[[m.team,m.moderator].filter(Boolean).join(" / "),[[m.start,m.end].filter(Boolean).join("–"),lines(m.participants).join(", ")].filter(Boolean).join(" / ")]],[64,36]);
 const body='<h1>Sitzungsprotokoll</h1><p class="nv-sub">'+esc([m.topic,m.team,fmtDate(m.date)].filter(Boolean).join(" | "))+'</p>'+info+
 '<h2>1. Besprechungsnotizen</h2>'+(notesHtml||'<p>Keine Besprechungsnotizen erfasst.</p>')+
 '<section class="nv-page"><h2>2. Protokoll / Traktanden</h2>'+table(["Nr.","Traktandum","Ergebnis / Schwerpunkt"],agenda.length?agenda:[["–","Keine Traktanden erfasst",""]],[8,47,45])+
 '<h2>3. Beschlüsse</h2>'+table(["ID","Beschluss / Vereinbarung"],decisions.length?decisions:[["–","Keine Beschlüsse erfasst"]],[10,90])+'</section>'+
 '<section class="nv-page"><h2>4. Pendenzen / Massnahmen</h2>'+table(["ID","Massnahme","Verantwortlich","Fällig"],actions.length?actions:[["–","Keine Pendenzen erfasst","",""]],[8,45,30,17])+
 '<p class="nv-note">Hinweis: Entwurf zur Prüfung. Nicht bestätigte technische Angaben, Zuständigkeiten und Termine vor Freigabe verifizieren.</p></section>';
 const url=new URL("navolta-logo.png",location.href).href;
 const html='<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Sitzungsprotokoll – '+esc(m.topic||"Navolta")+'</title><style>'+style+'</style></head><body><div class="nv-h"><img src="'+url+'" alt="Navolta AG"></div><div class="nv-f"></div>'+body+'<button class="nv-print" onclick="window.print()">Als PDF speichern</button></body></html>';
 const w=window.open("","_blank");if(!w){alert("Bitte Pop-ups zulassen");return}
 w.document.open();w.document.write(html);w.document.close();
 const logo=w.document.querySelector(".nv-h img");let printed=false;
 const print=()=>{if(printed||w.closed)return;printed=true;w.focus();w.print()};
 if(logo&&!logo.complete){logo.onload=print;logo.onerror=print;setTimeout(print,1400)}else setTimeout(print,350);
}
window.minutePDF=minutesPdf;
})();