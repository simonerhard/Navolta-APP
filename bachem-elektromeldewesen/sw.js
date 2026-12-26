const cache='bbu-elektro-v6'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./checks.js','./app.js','./updates.js','./media.js','./pdf.js','./pdf-lib.min.js','./Formulare.pdf','./forms.js','./logo.png','./icon192.png','./icon512.png','./manifest.webmanifest','./Titel.jpg','./Anleitung.pdf','./Deutsch.vtt'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('bbu-elektro-')&&n!==cache).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{let r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||r.headers.has('range'))return
e.respondWith((async()=>{let c=await caches.open(cache);try{let res=await fetch(r);if(res.ok&&!res.redirected){try{await c.put(r,res.clone())}catch{}}return res}catch{return (await c.match(r))||new Response('Offline',{status:503})}})())})
