/* Navolta AG – Gemeinsame Dokumentenablage für Simon / Fitim.
   Originaldateien nach Microsoft SharePoint (GL); lokal bestehende Dokumente
   bleiben unangetastet und koennen bewusst migriert werden. */
(function(){
"use strict";
const ROOT="Navolta-App-Dokumente";
const API="https://graph.microsoft.com/v1.0";
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const htmlDate=x=>{try{return new Date(x).toLocaleString("de-CH")}catch{return"–"}};
let folderPromise=null,current={area:"",project:""},busy=false;
function sp(){const api=window.NAVOLTA_SHARED_GRAPH;if(!api)throw Error("Microsoft SharePoint ist noch nicht verbunden.");if(!api.ready())throw Error("Bitte zuerst Microsoft 365 anmelden und den SharePoint-Datenabgleich abschliessen.");return api}
async function base(){const a=sp(),v=await a.folder();return {a,drive:v.drive,root:v.folder}}
async function ensureFolder(){
 if(folderPromise)return folderPromise;
 folderPromise=(async()=>{
  const {a,drive,root}=await base(),base=API+"/drives/"+encodeURIComponent(drive)+"/items/"+encodeURIComponent(root);
  let found=null;
  try{const r=await a.request(base+":/"+encodeURIComponent(ROOT)+":");found=await r.json()}
  catch(e){if(e.status!==404)throw e}
  if(!found){
   try{const r=await a.request(base+"/children",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:ROOT,folder:{}, "@microsoft.graph.conflictBehavior":"fail"})});found=await r.json()}
   catch(e){if(e.status===409){const r=await a.request(base+":/"+encodeURIComponent(ROOT)+":");found=await r.json()}else throw e}
  }
  if(!found?.folder)throw Error("Die SharePoint-Dokumentenablage ist kein Ordner.");
  return {a,drive,folder:found.id,webUrl:found.webUrl||""};
 })().catch(e=>{folderPromise=null;throw e});
 return folderPromise;
}
const stateKey=(area,project)=>JSON.stringify([area,project]);
async function keyPrefix(area,project){
 const bytes=new TextEncoder().encode(stateKey(area,project));
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 return "NV_"+[...new Uint8Array(digest)].slice(0,10).map(x=>x.toString(16).padStart(2,"0")).join("")+"_";
}
function scrub(name){return String(name||"Dokument").replace(/[\\/:*?"<>|#%]/g,"_").slice(0,95)}
async function cloudFiles(area,project){
 const {a,drive,folder}=await ensureFolder();
 const url=API+"/drives/"+encodeURIComponent(drive)+"/items/"+encodeURIComponent(folder)+"/children?$top=200";
 const prefix=await keyPrefix(area,project),items=[];let next=url,pages=0;
 while(next&&pages++<15){
  const r=await a.request(next),json=await r.json();
  for(const x of json.value||[])if(x.file&&(area==="all"?x.name?.startsWith("NV_"):x.name?.startsWith(prefix))){
   const j=x.name.indexOf("__");items.push({...x,displayName:j>=0?x.name.slice(j+2):x.name})}
  next=json["@odata.nextLink"]||null;
 }
 return items.sort((x,y)=>String(y.lastModifiedDateTime||"").localeCompare(String(x.lastModifiedDateTime||"")));
}
function fileName(area,project,file,token){
 return keyPrefix(area,project).then(prefix=>prefix+(token||Date.now()+"-"+Math.random().toString(36).slice(2,9))+"__"+scrub(file.name));
}
async function putShared(area,project,file,token){
 if(!(file instanceof Blob))throw Error("Datei ist kein gültiges Blob.");
 if(file.size>200*1024*1024)throw Error("Maximal 200 MB je Dokument.");
 const {a,drive,folder}=await ensureFolder(),name=await fileName(area,project,file,token);
 const path=API+"/drives/"+encodeURIComponent(drive)+"/items/"+encodeURIComponent(folder)+":/"+encodeURIComponent(name)+":";
 if(file.size<=4*1024*1024){
  const r=await a.request(path+"/content",{method:"PUT",headers:{"Content-Type":"application/octet-stream","If-None-Match":"*"},body:file});
  return r.json();
 }
 const session=await a.request(path+"/createUploadSession",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({item:{"@microsoft.graph.conflictBehavior":"fail",name}})});
 const {uploadUrl}=await session.json();
 if(!uploadUrl)throw Error("Upload-Sitzung konnte nicht erstellt werden.");
 const size=5*320*1024;let last=null;
 for(let offset=0;offset<file.size;offset+=size){
  const end=Math.min(file.size,offset+size),part=file.slice(offset,end);
  const res=await fetch(uploadUrl,{method:"PUT",headers:{"Content-Range":"bytes "+offset+"-"+(end-1)+"/"+file.size},body:part});
  if(!res.ok)throw Error("SharePoint Upload "+res.status);
  last=await res.json();
 }
 return last;
}
async function openBlob(file){
 const {a,drive}=await ensureFolder(),r=await a.request(API+"/drives/"+encodeURIComponent(drive)+"/items/"+encodeURIComponent(file.id)+"/content"),blob=await r.blob(),url=URL.createObjectURL(blob);
 const link=document.createElement("a");link.href=url;link.download=file.displayName||file.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),40000);
}
async function removeCloud(file){
 if(!confirm("Dokument für alle berechtigten SharePoint-Benutzer löschen: "+(file.displayName||file.name)+"?"))return;
 const {a,drive}=await ensureFolder();
 await a.request(API+"/drives/"+encodeURIComponent(drive)+"/items/"+encodeURIComponent(file.id),{method:"DELETE"});
 await refresh();
}
function queryDB(name,store="files",index=null,key=null){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(name);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains(store)){db.close();resolve([]);return}
   const tx=db.transaction(store,"readonly"),s=tx.objectStore(store),r=index&&s.indexNames.contains(index)?s.index(index).getAll(key):s.getAll();
   r.onsuccess=()=>{db.close();resolve(r.result||[])};r.onerror=()=>{db.close();reject(r.error)};
  };req.onerror=()=>reject(req.error);
 });
}
async function localFiles(area,project){
 if(area==="all")return [];
 if(area==="task")return queryDB("navolta-task-documents","files","taskId",project);
 const all=await queryDB("navolta-documents-v3");
 return all.filter(x=>x.area===area&&String(x.project||"")===String(project||""));
}
function localFileMarker(area,project,file){return "navolta-shared-migrated:"+area+":"+project+":"+(file.id??file.name)}
const css=document.createElement("style");
css.textContent='#nv-shared-modal{position:fixed;inset:0;z-index:970000;background:#061b31ac;display:none;align-items:center;justify-content:center;padding:14px;font:13px Arial,sans-serif}#nv-shared-modal.visible{display:flex}#nv-shared-modal .nv-shared-card{background:#fff;max-width:850px;width:100%;max-height:90vh;overflow:auto;padding:22px;border-radius:13px;color:#203b50;box-shadow:0 8px 32px #0004}#nv-shared-modal h2{margin:0 0 7px;font-size:19px}#nv-shared-modal .nv-shared-h{display:flex;align-items:center;justify-content:space-between;gap:8px}#nv-shared-modal .nv-shared-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0}#nv-shared-modal button{background:#125e98;color:#fff;border:0;border-radius:7px;padding:8px 12px;cursor:pointer}#nv-shared-modal button.secondary{background:#5f7389}#nv-shared-modal button:disabled{opacity:.5}#nv-shared-modal .nv-doc-line{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #e2eaf0}#nv-shared-modal small{display:block;color:#61788e;margin-top:3px}#nv-shared-modal .nv-message{margin:8px 0;padding:9px;background:#eff6fc;border-radius:5px;color:#2b5d7d}#nv-shared-modal .nv-warning{background:#fff5e9;color:#945b1c;padding:9px;margin:8px 0}';
document.head.append(css);
const originalOpen=window.nvDocOpen;
const originalTaskOpen=window.openTaskDocs;
const modal=document.createElement("div");modal.id="nv-shared-modal";
modal.innerHTML='<section class="nv-shared-card" role="dialog" aria-modal="true" aria-label="Gemeinsame Dokumentenablage"><div class="nv-shared-h"><h2>Navolta – Gemeinsame Dokumente</h2><button id="nv-shared-close" class="secondary">Schliessen ×</button></div><div id="nv-shared-target"></div><div class="nv-shared-actions"><label>Dokumente auswählen <input id="nv-shared-files" type="file" multiple></label><button id="nv-shared-upload">In SharePoint ablegen</button><button id="nv-shared-refresh" class="secondary">Aktualisieren</button><button id="nv-shared-migrate" class="secondary">Lokale Dokumente übertragen</button><button id="nv-shared-local" class="secondary">Lokale Ablage anzeigen</button></div><p id="nv-shared-message" class="nv-message">Bereit</p><div id="nv-shared-list"></div><div id="nv-local-list"></div></section>';
document.body.append(modal);
const $=id=>document.getElementById(id);
$("nv-shared-close").onclick=()=>modal.classList.remove("visible");
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("visible")});
function msg(s,error=false){const x=$("nv-shared-message");x.textContent=s;x.style.color=error?"#a3202a":"#2b5d7d"}
async function refresh(){
 if(!current.area)return;
 msg("SharePoint-Dokumente werden geladen …");
 try{
  const [cloud,local]=await Promise.all([cloudFiles(current.area,current.project),localFiles(current.area,current.project)]);
  const list=$("nv-shared-list");list.replaceChildren();
  const h=document.createElement("h3");h.textContent="Gemeinsam in SharePoint ("+cloud.length+")";list.append(h);
  if(!cloud.length){const p=document.createElement("p");p.textContent="Für diesen Bereich noch keine gemeinsamen Dokumente in SharePoint.";list.append(p)}
  for(const f of cloud){
   const row=document.createElement("div");row.className="nv-doc-line";const label=document.createElement("div");const strong=document.createElement("strong");strong.textContent=f.displayName||f.name;const small=document.createElement("small");small.textContent=(f.size/1024).toFixed(1)+" KB · "+htmlDate(f.lastModifiedDateTime)+" · Gemeinsame Ablage";label.append(strong,small);
   const actions=document.createElement("div");
   const open=document.createElement("button");open.textContent="Öffnen";open.onclick=()=>openBlob(f).catch(e=>msg(e.message,true));
   const del=document.createElement("button");del.textContent="Löschen";del.className="secondary";del.onclick=()=>removeCloud(f).catch(e=>msg(e.message,true));actions.append(open,del);
   row.append(label,actions);list.append(row);
  }
  const localArea=$("nv-local-list");localArea.replaceChildren();
  const left=local.filter(f=>localStorage.getItem(localFileMarker(current.area,current.project,f))!=="yes");
  if(left.length){
   const d=document.createElement("div");d.className="nv-warning";d.textContent=left.length+" bisher nur lokal gespeicherte Dokumente gefunden. Diese Dateien sieht die andere Person erst nach «Lokale Dokumente übertragen». Originale bleiben lokal erhalten.";localArea.append(d);
  }
  $("nv-shared-migrate").disabled=current.area==="all"||!left.length;
  msg("Verbunden: "+(window.NAVOLTA_SHARED_GRAPH?.account()||"Microsoft 365")+". Beide Benutzer sehen dieselben SharePoint-Dokumente, sofern sie Zugriff auf den Geschäftsleitungsordner besitzen.");
 }catch(e){msg("Gemeinsame Dokumente nicht abrufbar: "+e.message,true);$("nv-shared-list").textContent="Bitte Microsoft 365-Anmeldung und Zugriff auf den SharePoint-Ordner prüfen."}
}
async function view(area,project){
 current={area:String(area||"general"),project:String(project||"")};
 const all=current.area==="all";
 $("nv-shared-upload").disabled=all;
 $("nv-shared-migrate").disabled=all;
 $("nv-shared-local").disabled=all;
 $("nv-shared-files").disabled=all;
 $("nv-shared-target").textContent="Bereich: "+current.area+" · Projekt / Zuordnung: "+(current.project||"Allgemein");
 modal.classList.add("visible");await refresh();
}
$("nv-shared-refresh").onclick=()=>refresh();
$("nv-shared-local").onclick=()=>{
 if(current.area==="all")return;
 modal.classList.remove("visible");
 if(current.area==="task"){
  const i=data.tasks.findIndex(t=>String(t.docId||"")===current.project);
  if(i>=0&&typeof originalTaskOpen==="function")return originalTaskOpen(i);
 }else if(typeof originalOpen==="function")return originalOpen(current.area,current.project);
 alert("Lokale Ablage für diesen Bereich nicht gefunden.");
};
$("nv-shared-upload").onclick=async()=>{
 if(busy)return;const files=Array.from($("nv-shared-files").files);if(!files.length){msg("Bitte eine oder mehrere Dateien auswählen.",true);return}
 busy=true;$("nv-shared-upload").disabled=true;
 let success=0;
 try{for(const file of files){msg("Lade nach SharePoint hoch: "+file.name+" ("+(success+1)+"/"+files.length+")");await putShared(current.area,current.project,file);success++}
 $("nv-shared-files").value="";await refresh();msg(success+" Dokument(e) zentral für Simon und Fitim gespeichert.");
 }catch(e){msg("Upload unterbrochen nach "+success+" Dateien: "+e.message,true)}
 finally{busy=false;$("nv-shared-upload").disabled=false}
};
$("nv-shared-migrate").onclick=async()=>{
 if(busy)return;
 const docs=(await localFiles(current.area,current.project)).filter(f=>localStorage.getItem(localFileMarker(current.area,current.project,f))!=="yes");
 if(!docs.length){msg("Keine lokalen Dokumente zu übertragen.");return}
 if(!confirm(docs.length+" lokale Datei(en) in die gemeinsame SharePoint-Ablage übertragen? Lokale Originale bleiben erhalten."))return;
 busy=true;$("nv-shared-migrate").disabled=true;let count=0;
 try{for(const f of docs){
  if(!(f.blob instanceof Blob)){msg("Datei konnte nicht gelesen werden: "+f.name,true);continue}
  msg("Übertrage lokale Datei: "+f.name);
  const original=new File([f.blob],f.name||"Dokument",{type:f.type||f.blob.type||"application/octet-stream"});
  await putShared(current.area,current.project,original,"lokal-"+String(f.id)+"-"+Date.now());
  localStorage.setItem(localFileMarker(current.area,current.project,f),"yes");count++;
 }await refresh();msg(count+" lokale Datei(en) in SharePoint übernommen. Originale wurden beibehalten.");
 }catch(e){msg("Übertragung unterbrochen ("+count+" Dateien): "+e.message,true)}
 finally{busy=false;$("nv-shared-migrate").disabled=false}
};
// Alte Ablage erhalten, aber alle neuen Dateiaktionen auf den zentralen SharePoint-Dialog leiten.
window.nvDocOpen=view;
window.openTaskDocs=async function(i){
 const t=data?.tasks?.[i];if(!t)return;
 if(!t.docId){t.docId="task-"+(crypto.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("navolta-v1",JSON.stringify(data))}
 await view("task",t.docId);
};
window.NAVOLTA_SHARED_DOCS={open:view,refresh,upload:putShared};
const nav=document.getElementById("nav");
if(nav&&!nav.querySelector("#nv-open-shared-documents")){
 const btn=document.createElement("button");btn.id="nv-open-shared-documents";btn.textContent="📁 Gemeinsame Dokumente";
 btn.addEventListener("click",()=>view("all",""));nav.appendChild(btn);
}
setInterval(()=>{if(modal.classList.contains("visible")&&!busy)refresh()},60000);
window.addEventListener("focus",()=>{if(modal.classList.contains("visible")&&!busy)refresh()});
})();