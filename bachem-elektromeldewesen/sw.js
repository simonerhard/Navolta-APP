const cache='bbu-elektro-v3'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./checks.js','./app.js','./pdf.js','./logo.png','./icon192.png','./icon512.png','./manifest.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!r.redirected){let copy=r.clone();caches.open(cache).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))})
