/* Installierbare Navolta Projektcontrolling Web-App (PWA) */
(function(){
"use strict";
if("serviceWorker" in navigator){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js",{scope:"./"}).catch(e=>console.warn("Navolta PWA:",e)));
}
let installPrompt=null;
const css=document.createElement("style");
css.textContent="#nv-install-btn{position:fixed;left:10px;bottom:10px;z-index:970000;border:1px solid #2d8ebd;background:#083e67;color:white;border-radius:10px;padding:10px 13px;display:flex;align-items:center;gap:8px;box-shadow:0 3px 14px #001b3340;font:600 12px Arial,sans-serif;cursor:pointer}#nv-install-btn[hidden]{display:none!important}#nv-install-btn img{width:26px;height:26px;border-radius:7px}@media print{#nv-install-btn{display:none!important}}";
document.head.appendChild(css);
const btn=document.createElement("button");
btn.id="nv-install-btn";btn.type="button";
btn.innerHTML='<img src="navolta-app-icon.svg" alt="Navolta AG"><span>Navolta-App installieren</span>';
document.body.appendChild(btn);
const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
if(standalone)btn.hidden=true;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;btn.hidden=false});
window.addEventListener("appinstalled",()=>{installPrompt=null;btn.hidden=true});
btn.onclick=async()=>{
 if(installPrompt){const e=installPrompt;installPrompt=null;await e.prompt();return}
 const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent);
 const desktop=/Windows|Macintosh|Linux/i.test(navigator.userAgent)&&!/(Android|Mobile)/i.test(navigator.userAgent);
 alert(ios?
 "Navolta auf dem iPhone installieren:\n1. In Safari öffnen.\n2. Teilen-Symbol wählen.\n3. «Zum Home-Bildschirm» auswählen.\n4. «Hinzufügen» bestätigen.":
 desktop?
 "Navolta auf Windows/Mac installieren:\n1. Diese Adresse in Chrome oder Microsoft Edge öffnen.\n2. «App installieren» in der Adressleiste oder im Browser-Menü auswählen.\n3. Unter Windows das App-Symbol mit Rechtsklick «An Taskleiste anheften» wählen.":
 "Navolta auf Android installieren:\n1. Die Seite in Chrome öffnen.\n2. Menü ⋮ antippen.\n3. «App installieren» oder «Zum Startbildschirm hinzufügen» wählen.");
};
})();