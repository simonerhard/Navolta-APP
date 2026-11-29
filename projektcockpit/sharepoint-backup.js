(function(){
'use strict';
// Public Microsoft Entra SPA identifiers and the Projektstatusbericht backup folder.
const cfg = {
 clientId: '37f518d3-a58a-4300-a806-4ed467f4ddac',
 tenantId: '396449b5-27ff-49b4-9679-bb4df66349fb',
 redirectUri: 'https://simonerhard.github.io/Navolta-APP/',
 driveId: 'b!b5iR_pRghEe1DiZpZl7_Knjq7Uzrl55Cg9dOf02SExyMjj2nhbNVT7cGKmo2_qh1',
 backupFolderId: '01L2JIA2REEEWNFD6BSRAJTILVV6KPZGCZ'
};
const statusEl=document.getElementById('sp-backup-status');
const connectButton=document.getElementById('sp-connect');
const folderButton=document.getElementById('sp-local-folder');
const folderName='Datensicherung Projektcockpit';
const directUploadLimit=250_000_000;
const scopes=['Files.ReadWrite.All'];
const {redirectUri}=cfg;
const backupIdKey='navolta-projektcockpit-backup-id';
let backupId, localFolder, folderSettings;
let client=null,account=null,readyPromise=null,latestState=null,timer=null,uploading=false,rerun=false;

function status(text){if(statusEl)statusEl.textContent=text}
function localDate(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date())}
function filename(){
 if(!backupId){
  try{backupId=localStorage.getItem(backupIdKey)}catch{}
  if(!/^[a-f0-9]{12}$/.test(backupId||'')){
   backupId=crypto.randomUUID().replace(/-/g,'').slice(0,12);
   try{localStorage.setItem(backupIdKey,backupId)}catch{}
  }
 }
 return 'Navolta-Cockpit-'+localDate()+'-'+backupId+'.json';
}
async function init(){
 if(!window.msal)throw Error('Microsoft-Anmeldung konnte nicht geladen werden.');
 if(!readyPromise)readyPromise=(async()=>{
  client=new msal.PublicClientApplication({
   auth:{clientId:cfg.clientId,authority:'https://login.microsoftonline.com/'+cfg.tenantId,redirectUri,navigateToLoginRequestUrl:false},
   cache:{cacheLocation:'sessionStorage'}
  });
  await client.initialize();
  const result=await client.handleRedirectPromise();
  account=result?.account||client.getAllAccounts()[0]||null;
  if(account)client.setActiveAccount(account);
 })().catch(e=>{readyPromise=null;throw e});
 await readyPromise;
 return client;
}
async function accessToken(interactive=false){
 await init();
 if(!account){
  if(!interactive)throw Error('SharePoint einmal verbinden.');
  const login=await client.loginPopup({scopes,redirectUri});
  account=login.account;client.setActiveAccount(account);
  return login.accessToken;
 }
 try{return (await client.acquireTokenSilent({scopes,account})).accessToken}
 catch(e){
  if(interactive){
   const result=await client.acquireTokenPopup({scopes,account,redirectUri});
   account=result.account||account;client.setActiveAccount(account);
   return result.accessToken;
  }
  throw e;
 }
}
async function graph(url,options,token,step){
 const res=await fetch(url,{...options,headers:{Authorization:'Bearer '+token,...(options?.headers||{})}});
 if(!res.ok){
  const detail=await res.json().catch(()=>({}));
  const requestId=res.headers.get('request-id')||detail.error?.innerError?.['request-id'];
  const error=Error(step+' · HTTP '+res.status+(detail.error?.code?' ('+detail.error.code+')':'')+(requestId?' · Anfrage '+requestId:''));
  error.httpStatus=res.status;
  throw error;
 }
 return res;
}
function targetUrl(name,action,usePath=false){
 const drive=encodeURIComponent(cfg.driveId);
 const folder=usePath ? 'root:/03_Projekte/'+encodeURIComponent(folderName)
  : 'items/'+encodeURIComponent(cfg.backupFolderId)+':';
 return 'https://graph.microsoft.com/v1.0/drives/'+drive+'/'+folder+'/'+encodeURIComponent(name)+':/'+action;
}
async function backupRequest(name,action,options,token,step){
 try{
  return await graph(targetUrl(name,action),options,token,step);
 }catch(error){
  if(![400,404].includes(error.httpStatus))throw error;
  return graph(targetUrl(name,action,true),options,token,step);
 }
}
async function uploadLarge(name,blob,token){
 const session=await backupRequest(name,'createUploadSession',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({item:{'@microsoft.graph.conflictBehavior':'replace'}})
 },token,'Upload-Sitzung erstellen');
 const {uploadUrl}=await session.json();
 if(!uploadUrl)throw Error('SharePoint hat keine Upload-Sitzung bereitgestellt.');
 const chunkSize=320*1024*10;
 for(let start=0;start<blob.size;start+=chunkSize){
  const end=Math.min(start+chunkSize,blob.size)-1;
  const response=await fetch(uploadUrl,{method:'PUT',headers:{'Content-Range':'bytes '+start+'-'+end+'/'+blob.size},body:blob.slice(start,end+1)});
  const finalChunk=end===blob.size-1;
  if(finalChunk ? ![200,201].includes(response.status) : response.status!==202){
   throw Error('SharePoint hat den Upload nicht bestätigt (HTTP '+response.status+').');
  }
 }
}
function folderSetting(value){
 return new Promise((resolve,reject)=>{
  const dbRequest=indexedDB.open('navolta-cockpit-backup-settings',1);
  dbRequest.onupgradeneeded=()=>dbRequest.result.createObjectStore('settings');
  dbRequest.onerror=()=>reject(dbRequest.error);
  dbRequest.onsuccess=()=>{
   const db=dbRequest.result;
   const read=value===undefined;
   const tx=db.transaction('settings',read?'readonly':'readwrite');
   const store=tx.objectStore('settings');
   const request=read?store.get('backupFolder'):store.put(value,'backupFolder');
   tx.oncomplete=()=>{db.close();resolve(request.result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
async function selectFolder(){
 try{
  const selected=await window.showDirectoryPicker({mode:'readwrite',id:'navolta-projektcockpit-backup'});
  if(selected.name!==folderName)throw Error('Bitte den synchronisierten Ordner «'+folderName+'» auswählen.');
  await folderSettings;
  localFolder=selected;
  try{await folderSetting(selected)}catch(error){console.error('Sicherungsordner merken:',error)}
  if(latestState)await runUpload();
  else status('Windows-Sicherungsordner verbunden.');
 }catch(error){
  if(error.name!=='AbortError')status('Windows-Sicherungsordner · '+error.message);
 }
}
async function uploadSnapshot(state,interactive,token){
 const snapshot={schema:1,exported:new Date().toISOString(),state};
 const blob=new Blob([JSON.stringify(snapshot)],{type:'application/json'});
 const name=filename();
 const folder=localFolder;
 const time=()=>new Date().toLocaleTimeString('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'});
 if(folder){
  if(await folder.queryPermission({mode:'readwrite'})!=='granted'){
   throw Error('Zugriff erneuern über «Windows-Sicherungsordner wählen».');
  }
  const entry=await folder.getFileHandle(name,{create:true});
  const writer=await entry.createWritable();
  try{
   await writer.write(blob);
   await writer.close();
  }catch(error){
   await writer.abort().catch(()=>{});
   throw error;
  }
  status('Im Windows-Sicherungsordner gespeichert · '+time());
  return;
 }
 token??=await accessToken(interactive);
 if(blob.size<=directUploadLimit){
  try{
   await backupRequest(name,'content',{
    method:'PUT',headers:{'Content-Type':'text/plain'},body:blob
   },token,'Sicherungsdatei schreiben');
  }catch(error){
   if(error.httpStatus!==413)throw error;
   await uploadLarge(name,blob,token);
  }
 }else await uploadLarge(name,blob,token);
 status('In SharePoint gesichert · '+time());
}
async function runUpload(interactive=false,token){
 await folderSettings;
 if(!latestState)return;
 if(uploading){rerun=true;return}
 uploading=true;rerun=false;status('Sicherung wird gespeichert …');
 try{await uploadSnapshot(latestState,interactive,token)}
 catch(e){
  console.error('Navolta backup:',e);
  if(localFolder)status('Windows-Sicherung fehlgeschlagen · '+e.message);
  else status(/Interaktion|login_required|consent_required|interaction_required|SharePoint einmal verbinden/i.test(String(e))?'Bitte SharePoint verbinden oder Anmeldung erneuern.':'SharePoint-Sicherung fehlgeschlagen · '+e.message);
 }finally{
  uploading=false;
  if(rerun){rerun=false;clearTimeout(timer);timer=setTimeout(()=>runUpload(false),1000)}
 }
}
function queue(state){
 try{latestState=JSON.parse(JSON.stringify(state))}catch(e){status('Sicherung konnte nicht vorbereitet werden.');return}
 folderSettings.then(()=>{
  if(!account&&!localFolder){status('Automatische Sicherung bereit · Sicherungsziel verbinden.');return}
  clearTimeout(timer);timer=setTimeout(()=>runUpload(false),8000);
 });
}
async function connect(){
 if(connectButton)connectButton.disabled=true;
 status('Verbinde mit SharePoint …');
 try{
  const token=await accessToken(true);
  await folderSettings;
  if(localFolder){
   await folderSetting(null);
   localFolder=null;
  }
  if(latestState)await runUpload(false,token);
  else status('SharePoint verbunden · nächste Änderung wird automatisch gesichert.');
 }catch(e){console.error('Navolta SharePoint connection:',e);status('SharePoint-Verbindung fehlgeschlagen · '+e.message)}
 finally{if(connectButton)connectButton.disabled=false}
}
folderSettings=folderSetting().then(saved=>{localFolder=saved||null}).catch(()=>{});
if(connectButton)connectButton.addEventListener('click',connect);
if(folderButton){
 folderButton.hidden=typeof window.showDirectoryPicker!=='function';
 folderButton.addEventListener('click',selectFolder);
}
window.navoltaSharePointBackup={queue,connect,backupNow:()=>runUpload(true)};
folderSettings.then(async()=>{
 if(!localFolder)await init();
 if(localFolder||account){
  if(latestState)runUpload(false);
  else status('Sicherungsziel verbunden.');
 }else status('Automatische Sicherung bereit · Sicherungsziel verbinden.');
}).catch(e=>status('SharePoint nicht verfügbar · '+e.message));
setInterval(()=>{if((localFolder||account)&&latestState)runUpload(false)},15*60*1000);
})();
