/* Navolta Projektcontrolling – zusaetzliche lokale Zugangssperre.
   Der SharePoint-Zugriff wird NUR durch Microsoft 365 authentifiziert.
   Die Browser-Passwortmaske allein ist kein serverseitiger Zugriffsschutz. */
(function(){
"use strict";
const USERS=["navolta@navolta.ch","info@navolta.ch","se@navolta.ch"];
const SALT="bmF2b2x0YS1naXRodWItcGFnZXMtcGFzc3BocmFzZS0yMDI2LXYy";
const EXPECTED="XuABXjEWa4zo4pYU5Mo1Tckl8Gv8MbgzlzqTFNkpndg=";
const SESSION="navolta-app-local-access-v2";
const EMAILKEY="navolta-app-local-email-v2";
const ALLOW_TIME=12*60*60*1000;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const saved=()=>{try{const d=JSON.parse(sessionStorage.getItem(SESSION)||"null");return d&&USERS.includes(d.email)&&Date.now()-d.time<ALLOW_TIME?d:null}catch{return null}};
const logged=()=>!!saved();
function unlock(){document.documentElement.classList.remove("nv-locked");document.getElementById("nv-password-gate")?.remove();window.dispatchEvent(new Event("navolta-app-unlocked"))}
window.NV_GATE={isUnlocked:logged,getEmail:()=>saved()?.email||"",lock:()=>{sessionStorage.removeItem(SESSION);location.reload()}};
if(logged()){document.documentElement.classList.remove("nv-locked");return}
document.documentElement.classList.add("nv-locked");
const css=document.createElement("style");
css.id="navolta-auth-style";
css.textContent='html.nv-locked body{overflow:hidden!important}html.nv-locked body>*:not(#nv-password-gate){visibility:hidden!important}#nv-password-gate{visibility:visible!important;position:fixed;inset:0;background:linear-gradient(140deg,#061b31,#124c78);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,sans-serif;color:#162d44}#nv-password-gate *{box-sizing:border-box}#nv-password-gate form{background:white;border:1px solid #c4d7e6;padding:27px;width:min(410px,100%);border-radius:16px;box-shadow:0 20px 58px #0005}#nv-password-gate img{display:block;width:100%;height:78px;object-fit:contain;margin:0 auto 12px}#nv-password-gate h2{font:700 19px Arial,sans-serif;color:#183e5d;margin:4px 0 8px}#nv-password-gate p{font:13px/1.5 Arial,sans-serif;color:#637a8e}#nv-password-gate label{font:700 12px Arial,sans-serif;display:block;margin:14px 0 6px}#nv-password-gate input,#nv-password-gate select{border:1px solid #b8cedb;border-radius:7px;padding:11px 12px;font:14px Arial,sans-serif;width:100%}#nv-password-gate button{background:#106fa7;color:white;border:0;border-radius:7px;padding:12px;width:100%;font:700 14px Arial,sans-serif;cursor:pointer;margin-top:16px}#nv-password-error{color:#b22135!important;min-height:17px;margin:10px 0 0}';
document.head.appendChild(css);
const gate=document.createElement("div");gate.id="nv-password-gate";
gate.innerHTML='<form id="nv-access-form"><img src="navolta-logo.png" alt="Navolta AG"><h2>Projektcontrolling</h2><p>Interne Anmeldung. Nach der Freigabe wird der aktuelle Datenstand über Microsoft 365 und SharePoint synchronisiert.</p><label for="nv-user">Navolta-Konto</label><select id="nv-user" required>'+USERS.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("")+'</select><label for="nv-pass">Passwort</label><input id="nv-pass" type="password" autocomplete="current-password" required><button type="submit">App öffnen</button><p id="nv-password-error" role="alert"></p><p style="font-size:11px">Zusätzliche lokale Passwortabfrage. Für den tatsächlichen Datenzugriff ist danach die Microsoft-365-Anmeldung erforderlich.</p></form>';
document.body.appendChild(gate);
const last=sessionStorage.getItem(EMAILKEY);if(USERS.includes(last))document.getElementById("nv-user").value=last;
function toBytes(v){return Uint8Array.from(atob(v),c=>c.charCodeAt(0))}
function bytes64(b){return btoa(String.fromCharCode(...new Uint8Array(b)))}
async function check(password){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
 const b=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:toBytes(SALT),iterations:170000},key,256);
 return bytes64(b)===EXPECTED
}
gate.querySelector("form").addEventListener("submit",async e=>{
 e.preventDefault();
 const form=e.currentTarget;const button=form.querySelector("button");const email=gate.querySelector("#nv-user").value;
 const pwd=gate.querySelector("#nv-pass"),err=gate.querySelector("#nv-password-error");
 button.disabled=true;err.textContent="";
 try{
  if(!USERS.includes(email)||!await check(pwd.value)){err.textContent="E-Mail oder Passwort nicht korrekt.";pwd.value="";return}
  sessionStorage.setItem(SESSION,JSON.stringify({email,time:Date.now()}));
  sessionStorage.setItem(EMAILKEY,email);pwd.value="";unlock();
 }catch(ex){err.textContent="Anmeldung nicht moeglich. Bitte die App via HTTPS oeffnen."}
 finally{button.disabled=false}
});
})();
