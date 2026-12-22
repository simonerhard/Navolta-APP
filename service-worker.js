// Navolta Service Worker – Assets, nicht die Microsoft-Graph-JSON, speichern.
// Netz bevorzugen, damit neue GitHub-Versionen und SharePoint-Daten sichtbar bleiben.
const CACHE="navolta-app-static-v5";
const CORE=["/Navolta-APP/","/Navolta-APP/index.html","/Navolta-APP/navolta-logo.png","/Navolta-APP/navolta-app-192.png","/Navolta-APP/navolta-app-512.png","/Navolta-APP/navolta-app-icon.svg","/Navolta-APP/navolta-access.js","/Navolta-APP/navolta-task-gantt.js","/Navolta-APP/navolta-install.js","/Navolta-APP/navolta-shared-documents.js","/Navolta-APP/order-confirmations.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("navolta-app-static-")&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
const u=new URL(e.request.url);
if(u.origin!==location.origin||e.request.method!=="GET"||!u.pathname.startsWith("/Navolta-APP/"))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{})}return r}).catch(async()=>await caches.match(e.request)||Response.error()));
});
