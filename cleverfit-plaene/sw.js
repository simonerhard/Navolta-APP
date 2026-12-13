const version='navolta-cleverfit-20261213-1';
const files=['./','index.html','points.js','app.js','logo.png','manifest.webmanifest','180.png','192.png','512.png',...['map','power','light',...Array.from({length:48},(_,i)=>'S'+(i+1))].flatMap(k=>[k+'.pdf',k+'.webp'])];
self.oninstall=e=>e.waitUntil((async()=>{const c=await caches.open(version);for(let i=0;i<files.length;i+=6)await c.addAll(files.slice(i,i+6));await self.skipWaiting()})());
self.onactivate=e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('navolta-cleverfit-')&&k!==version)await caches.delete(k);await clients.claim()})());
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))};
