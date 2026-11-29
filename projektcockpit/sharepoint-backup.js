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
const scopes=['Files.ReadWrite.All'];
const {redirectUri}=cfg;
const backupIdKey='navolta-projektcockpit-backup-id';
let backupId;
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
async function graph(url,options,token){
 const res=await fetch(url,{...options,headers:{Authorization:'Bearer '+token,...(options?.headers||{})}});
 if(!res.ok){let detail='';try{detail=(await res.text()).slice(0,350)}catch{}throw Error('Microsoft Graph '+res.status+(detail?': '+detail:''))}
 return res;
}
function targetUrl(name,action='content'){
 const drive=encodeURIComponent(cfg.driveId),folder=encodeURIComponent(cfg.backupFolderId),file=encodeURIComponent(name);
 return 'https://graph.microsoft.com/v1.0/drives/'+drive+'/items/'+folder+':/'+file+':/'+action;
}
async function uploadLarge(url,name,blob,token){
 const session=await graph(url.replace(/\/content$/,'/createUploadSession'),{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({item:{name,'@microsoft.graph.conflictBehavior':'replace'}})
 },token);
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
async function uploadSnapshot(state,interactive=false){
 const token=await accessToken(interactive);
 const snapshot={schema:1,exported:new Date().toISOString(),state};
 const blob=new Blob([JSON.stringify(snapshot)],{type:'application/json'});
 const name=filename();
 const url=targetUrl(name);
 if(blob.size<=3_500_000)await graph(url,{method:'PUT',headers:{'Content-Type':'application/json'},body:blob},token);
 else await uploadLarge(url,name,blob,token);
 status('In SharePoint gesichert · '+new Date().toLocaleTimeString('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'}));
}
async function runUpload(interactive=false){
 if(!latestState)return;
 if(uploading){rerun=true;return}
 uploading=true;rerun=false;status('Sicherung wird in SharePoint gespeichert …');
 try{await uploadSnapshot(latestState,interactive)}
 catch(e){
  console.error('Navolta SharePoint backup:',e);
  status(/Interaktion|login_required|consent_required|interaction_required|SharePoint einmal verbinden/i.test(String(e))?'Bitte SharePoint verbinden oder Anmeldung erneuern.':'SharePoint-Sicherung fehlgeschlagen · '+e.message);
 }finally{
  uploading=false;
  if(rerun){rerun=false;clearTimeout(timer);timer=setTimeout(()=>runUpload(false),1000)}
 }
}
function queue(state){
 try{latestState=JSON.parse(JSON.stringify(state))}catch(e){status('Sicherung konnte nicht vorbereitet werden.');return}
 if(!account){status('Automatische Sicherung bereit · SharePoint einmal verbinden.');return}
 clearTimeout(timer);timer=setTimeout(()=>runUpload(false),8000);
}
async function connect(){
 if(connectButton)connectButton.disabled=true;
 status('Verbinde mit SharePoint …');
 try{
  await init();
  await accessToken(true);
  if(latestState)await runUpload(false);
  else status('SharePoint verbunden · nächste Änderung wird automatisch gesichert.');
 }catch(e){console.error('Navolta SharePoint connection:',e);status('SharePoint-Verbindung fehlgeschlagen · '+e.message)}
 finally{if(connectButton)connectButton.disabled=false}
}
if(connectButton)connectButton.addEventListener('click',connect);
window.navoltaSharePointBackup={queue,connect,backupNow:()=>runUpload(true)};
init().then(()=>{
 if(account){status('SharePoint verbunden · lade letzte Sicherung hoch …');if(latestState)runUpload(false)}
 else status('Automatische Sicherung bereit · SharePoint einmal verbinden.');
 setInterval(()=>{if(account&&latestState)runUpload(false)},15*60*1000);
}).catch(e=>status('SharePoint nicht verfügbar · '+e.message));
})();