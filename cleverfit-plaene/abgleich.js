(()=>{
const rows=window.cfAudit,dialog=document.createElement('dialog'),launch=document.createElement('button');
launch.textContent='Abgleich · Betriebsmittel';launch.style.cssText='width:100%;text-align:left;background:#06465c;color:white;margin:4px 0';$('docsOpen').before(launch);
dialog.id='auditPanel';dialog.setAttribute('aria-label','Planabgleich');document.body.append(dialog);
dialog.innerHTML=`<style>
#auditPanel{padding:0;width:min(1120px,96vw);max-width:96vw;height:min(840px,94dvh);max-height:94dvh;overflow:hidden;border:none;border-radius:15px;background:#eef4f7;color:#163249;font:14px/1.45 system-ui}
#auditPanel::backdrop{background:#062438ad}
#auditPanel .layout{display:flex;height:100%;flex-direction:column}
#auditPanel .head{background:#0b3048;color:white;padding:14px 20px}
#auditPanel .head b{font-size:20px}
#auditPanel .head small{display:block;color:#a8deeb}
#auditPanel .tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:10px 16px}
#auditPanel :is(select,input,button,a){font:600 13px system-ui;background:white;color:#0d4059;border:1px solid #bfd3dd;border-radius:8px;padding:9px 11px;cursor:pointer;text-decoration:none;min-width:0;max-width:100%}
#auditPanel input{flex:1;min-width:135px;font-size:16px}
#auditPanel .split{display:grid;grid-template-columns:44% 1fr;min-height:0;flex:1;background:white}
#auditPanel .entries,#auditPanel .detail{overflow:auto;overscroll-behavior:contain}
#auditPanel .entries{border-right:1px solid #ccdae2}
#auditPanel .entries button{background:white;border:none;width:100%;text-align:left;padding:12px 16px;border-bottom:1px solid #e0e8ee;border-radius:0;display:block}
#auditPanel .entries button:hover,#auditPanel .entries button[aria-pressed=true]{background:#e4f5fb;box-shadow:inset 4px 0 #008aac}
#auditPanel small{display:block;font-size:12px;font-weight:500;color:#476379;margin-top:4px}
#auditPanel .detail{padding:18px 22px}
#auditPanel h2{font-size:20px;margin:4px 0}
#auditPanel em{font:700 12px system-ui;float:right;border-radius:6px;padding:4px 7px;background:#dfedf7;color:#17516e}
#auditPanel em[data-s="Prüfen"]{background:#fff1cc;color:#814200}
#auditPanel em[data-s="Angepasst"]{background:#d6f4e9;color:#00634e}
#auditPanel .preview{position:relative;overflow:hidden;aspect-ratio:2/1;border:1px solid #cad8e0;border-radius:10px;margin-top:14px}
#auditPanel canvas{display:block;width:100%;height:auto}
#auditPanel .links{display:flex;flex-wrap:wrap;gap:6px;margin-top:15px}
#auditPanel .links button:first-child{background:#006384;color:white}
#auditPanel .note{background:#e9f5f6;padding:10px 13px;border-left:3px solid #008575}
#auditPanel .legend{font-size:12px;padding:0 17px 10px;color:#3c556a}
@media(max-width:720px){
#auditPanel .head{padding:9px 12px}#auditPanel .head b{font-size:16px}
#auditPanel .split{grid-template-columns:1fr;grid-template-rows:30% 70%}
#auditPanel .entries{border-bottom:3px solid #a1b8c8}
#auditPanel .tools{padding:7px}#auditPanel .tools>*{flex:1 1 30%}
#auditPanel .detail{padding:10px 14px}#auditPanel .legend{max-height:50px;overflow:auto;padding:0 10px 4px}
}</style>
<div class="layout"><div class="head"><button style="float:right">Schliessen</button><b>Planabgleich · Basel</b><small>Installation 300 / 400 / 500 · 22.12.2026</small></div>
<div class="tools"><input type="search" aria-label="Betriebsmittel suchen im Abgleich" placeholder="z. B. AD5, 45F7, LS12"><select aria-label="Plan"></select><select aria-label="Status"></select><select aria-label="Quelle"></select><select aria-label="Schnitt"></select><button>CSV ↓</button></div>
<div class="legend"><strong aria-live="polite"></strong> · Mehrere Quellen können dasselbe Gerät zeigen. Symbolnähe ist ein Suchhinweis. Plan 400 enthält 40 Notleuchten, die ältere Liste 41. Die Differenz bleibt offen.</div><div class="split"><div class="entries"></div><div class="detail"></div></div></div>`;
const [close,download]=dialog.querySelectorAll('button'),[planFilter,status,source,section]=dialog.querySelectorAll('select'),input=dialog.querySelector('input'),result=dialog.querySelector('strong'),list=dialog.querySelector('.entries'),detail=dialog.querySelector('.detail');
for(const [s,n,opts] of [[planFilter,'Alle Pläne',instKeys],[status,'Alle Status',['Angepasst','Prüfen','Planbezug','Planpunkt','Symbolnähe','Referenz']],[source,'Alle Quellen',[...new Set(rows.map(d=>d.source))]],[section,'Alle Schnitte',Array.from({length:48},(_,i)=>i+1)]]){
 s.add(new Option(n,''));for(const val of opts)s.add(new Option(s===section?'S'+val:names[val]||val,val))
}
let filtered=[],active,chosen;
const f=n=>Number(n).toFixed(2).replace('.',','),fmt=a=>a?'X '+f(a[0])+' · Y '+f(a[1])+(a[2]==null?'':' · Z '+f(a[2]))+' m':'–';
const px=([x,y])=>[901+x*157.5,7652-y*157.5];
function preview(d){
 const p=d.uv||px(d.xyz),m=px(d.xyz),old=d.old&&px(d.old);
 const canvas=detail.querySelector('canvas'),c=canvas.getContext('2d');
 const scale=Math.min(1.7,200/Math.max(1,...[m,old].filter(Boolean).map(v=>Math.hypot(v[0]-p[0],v[1]-p[1]))));
 const x=p[0]-480/scale,y=p[1]-240/scale;
 function mark(){
  for(const [xy,color,r] of [[old,'#bc4600',34],[m,'#0062ae',24],[d.uv,'#00886e',15]]){
   if(!xy)continue;
   c.beginPath();c.arc((xy[0]-x)*scale,(xy[1]-y)*scale,r,0,Math.PI*2);
   c.lineWidth=8;c.strokeStyle='white';c.stroke();c.lineWidth=5;c.strokeStyle=color;c.stroke()
  }
 }
 for(let i=0;i<12;i++){
  const l=i%4*3150,t=Math.floor(i/4)*2625;
  if(l>x+960/scale||l+3150<x||t>y+480/scale||t+2625<y)continue;
  const im=new Image();im.onload=()=>{if(canvas.isConnected){c.drawImage(im,(l-x)*scale,(t-y)*scale,3150*scale,2625*scale);mark()}};im.src=d.k+i+'.webp'
 }
}
function show(d,button){
 chosen?.setAttribute('aria-pressed','false');chosen=button;chosen.setAttribute('aria-pressed','true');active=d;
 detail.innerHTML='<em data-s="'+d.tag+'">'+d.tag+'</em><small>'+names[d.k]+' · '+d.source+'</small><h2>'+d.id+' · '+d.title+'</h2><div>'+[d.room,d.sec?'S'+d.sec:'',d.f].filter(Boolean).join(' · ')+'</div>'+
 (d.xyz?'<div class="preview"><canvas width="960" height="480"></canvas></div><small><b style="color:#0062ae">◯ Lage</b>'+(d.uv?' · <b style="color:#00886e">◯ Plansymbol</b>':'')+(d.old?' · <b style="color:#bc4600">◯ bisher</b>':'')+' · '+fmt(d.xyz)+'</small>':'')+
 (d.old?'<small>Vorher '+fmt(d.old)+' · Δ XY ≈ '+f(Math.hypot(d.xyz[0]-d.old[0],d.xyz[1]-d.old[1]))+' m</small>':'')+
 '<p class="note">'+d.note+'</p><div class="links"></div><small>Rasterplan 1:100 · Höhen aus dem Modell oder schematisch. Für die Ausführung gilt der Originalplan.</small>';
 detail.scrollTop=0;
 function link(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=()=>{dialog.close();side.classList.remove('show');fn()};detail.querySelector('.links').append(b)}
 if(d.xyz){
  preview(d);
  link('Im Plan anzeigen',()=>{openPlan(d.k);if(d.source==='Audio')window.chooseSpeaker(d.id);else if(d.source==='Installation'){pick.value=d.point;pick.onchange()}else centrePoint(...(d.uv||px(d.xyz)))});
  for(const [file,title] of [['modell','3D-Modell'],['rundgang','Rundgang']])link(title,()=>{
   if(d.source==='Installation'){openPlan(d.k);pick.value=d.point;pick.onchange();intoDetail(file)}
   else window.cfJump(file,{x:d.xyz[0],y:d.xyz[1],z:d.xyz[2],id:d.id},d.source==='Audio'?'audio':'standort')
  })
 }
 if(d.sec)link('Schnitt S'+d.sec,()=>openPlan('S'+d.sec));
 if(d.source==='Licht')link('Lichtplan',()=>window.showLightPoint(d.id));
 if(d.source==='FWLP')link('FWLP',()=>openPlan('fwlp'));
 if(d.f.match(/\d+F\d/))link('Elektroschema',()=>{const num=d.f.match(/(\d+)F/)[1],i=schemaPages.findIndex(p=>p.startsWith(num+' ·'));if(i>=0)setUV(i+1);else openPlan('uv')})
}
function filter(){
 const term=input.value.toLowerCase().trim(),words=term.replace(/(\d+)\s*f\s*(\d+)/g,'$1f$2').split(/\s+/);
 filtered=rows.filter(d=>(!planFilter.value||d.k===planFilter.value)&&(!source.value||d.source===source.value)&&(!section.value||+section.value===d.sec)&&(!status.value||d.tag===status.value)&&words.every(t=>[d.id,d.f,d.title,d.room,d.note,d.sec?'S'+d.sec:''].join(' ').toLowerCase().includes(t)));
 filtered.sort((a,b)=>Number(b.id.toLowerCase()===term)-Number(a.id.toLowerCase()===term)||Number(b.tag==='Angepasst')-Number(a.tag==='Angepasst'));
 result.textContent=filtered.length+' Einträge · '+filtered.filter(d=>d.tag==='Prüfen').length+' zu prüfen';
 list.replaceChildren();list.scrollTop=0;detail.textContent='Keine Treffer. Filter ändern.';download.disabled=!filtered.length;
 for(const d of filtered){const b=document.createElement('button');b.innerHTML='<em data-s="'+d.tag+'">'+d.tag+'</em>'+d.id+' · '+d.title+'<small>'+[d.source,d.room,d.f,d.sec?'S'+d.sec:''].filter(Boolean).join(' · ')+'</small>';b.onclick=()=>show(d,b);list.append(b)}
 if(filtered.length)show(filtered[0],list.firstChild)
}
for(const control of [input,status,source,section,planFilter])control.oninput=filter;
download.onclick=()=>{
 const data=[['Quelle','ID','Betriebsmittel','Plan','Status','Raum','Schnitt','Bezug','X m','Y m','Z m','Bisher X','Bisher Y','Hinweis'],...filtered.map(d=>[d.source,d.id,d.title,names[d.k],d.tag,d.room,d.sec||'',d.f,...(d.xyz||['','','']),...(d.old?.slice(0,2)||['','']),d.note])];
 const csv=data.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='CleverFit_Basel_Planabgleich.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
};
close.onclick=()=>dialog.close();launch.onclick=()=>{side.classList.remove('show');dialog.showModal();filter()};
if(location.hash==='#abgleich')launch.click();
})();
