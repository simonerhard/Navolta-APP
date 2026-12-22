/* Bachem LOTO: cached offline shell with network refresh */
const VERSION='bachem-loto-training-v8';
const ASSETS=['./','./index.html','./dokumente.html','./manifest.webmanifest','./icon.svg','./i18n.js','./docs-i18n.js','./install.js','./handbuch.html'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bachem-loto-training-')&&key!==VERSION).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    const cached=await cache.match(request);
    const update=fetch(request).then(response=>{
      if(response.ok)cache.put(request,response.clone()).catch(()=>{});
      return response;
    });
    if(cached){event.waitUntil(update.catch(()=>{}));return cached}
    return update.catch(()=>new Response('Offline', {status:503,headers:{'Content-Type':'text/plain'}}));
  })());
});
