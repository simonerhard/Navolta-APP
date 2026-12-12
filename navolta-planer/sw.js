const CACHE='navolta-shell-v8';
const SCOPE=self.registration.scope;
const SHELL=['./','./style.css?v=8','./config.js?v=8','./app.js?v=8','./schedule.js','./report.js','./logo.png',
  './report-logo.jpg','./icon-192.png','./icon-512.png','./manifest.webmanifest','./vendor/msal-browser.min.js'];
const CACHE_URLS=new Set(SHELL.map(file=>new URL(file,SCOPE).href));
const DB_NAME='navolta-planer-meldungen';
const KEEP_DAYS=30;
let database;

function openDatabase() {
  database ||= new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('events',{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  }).catch(error=>{database=null;throw error;});
  return database;
}
async function notificationState({incoming, markRead=false}={}) {
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction('events',incoming||markRead?'readwrite':'readonly');
    const events=transaction.objectStore('events');
    const request=events.getAll();
    let state={items:[],count:0};
    request.onsuccess=()=>{
      let items=request.result;
      if(incoming) {
        const boundary=Date.now()-KEEP_DAYS*86400000;
        for(const expired of items.filter(item=>item.at<boundary)) events.delete(expired.id);
        items=items.filter(item=>item.at>=boundary);
        if(!items.some(item=>item.id===incoming.id)) {
          events.add(incoming);
          items.push(incoming);
        }
      }
      if(markRead) {
        for(const item of items.filter(entry=>entry.unread)) {
          item.unread=false;
          events.put(item);
        }
      }
      const unread=items.filter(item=>item.unread).sort((a,b)=>b.at-a.at);
      state={count:unread.length,items:unread.slice(0,100)};
    };
    transaction.oncomplete=()=>resolve(state);
    transaction.onerror=()=>reject(transaction.error);
    transaction.onabort=()=>reject(transaction.error);
  });
}
async function updateBadge(state) {
  try {
    if(state.count) await navigator.setAppBadge?.(state.count);
    else await navigator.clearAppBadge?.();
  } catch { /* The app still shows its own counter. */ }
  const windows=await clients.matchAll({type:'window'});
  for(const window of windows) window.postMessage({type:'notifications:update',state});
}

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('navolta-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!CACHE_URLS.has(event.request.url)) return;
  // Only cache the app shell. Authentication callbacks and API data stay outside the cache.
  event.respondWith(fetch(event.request).then(async response=>response.ok?response:await caches.match(event.request)||response)
    .catch(async()=>await caches.match(event.request)||Response.error()));
});
self.addEventListener('message',event=>{
  const markRead=event.data?.type==='notifications:clear';
  if(!markRead&&event.data?.type!=='notifications:read') return;
  if(!event.ports[0]) return;
  event.waitUntil(notificationState({markRead}).then(async state=>{
    if(markRead) await updateBadge(state);
    event.ports[0].postMessage(state);
  }).catch(()=>event.ports[0].postMessage({items:[],count:0})));
});
self.addEventListener('push',event=>{
  let data={};
  try { data=event.data?.json()||{}; } catch { /* Use the generic notification text. */ }
  const id=typeof data.event==='string'&&data.event.length<=100?data.event:crypto.randomUUID();
  const test=data.test===true;
  const options={
    body:test?'Push ist auf diesem Gerät aktiv.':'Eine Aufgabe im gemeinsamen Planner wurde abgeschlossen.',
    icon:new URL('./icon-192.png',SCOPE).href,
    tag:id,
    renotify:false
  };
  event.waitUntil(Promise.all([
    self.registration.showNotification('Navolta Planer',options),
    notificationState({incoming:{id,test,at:Date.now(),unread:true}}).then(updateBadge).catch(()=>{})
  ]));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const target=new URL('./?meldungen=1',SCOPE).href;
    const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
    const existing=windows.find(window=>window.url.startsWith(SCOPE));
    if(existing) {
      await existing.focus();
      existing.postMessage({type:'notifications:open'});
      return;
    }
    await clients.openWindow(target);
  })());
});
