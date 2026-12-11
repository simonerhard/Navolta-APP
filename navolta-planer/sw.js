const CACHE = 'navolta-shell-v4';
const SHELL = ['./', './style.css', './app.js', './report.js', './logo.png', './report-logo.jpg', './icon-192.png', './icon-512.png', './manifest.webmanifest'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('navolta-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin || event.request.method !== 'GET' || url.pathname.includes('/api/')) return;
  // Revalidate on each load. Graph responses and sign-in callbacks never enter this cache.
  if (url.search || !SHELL.some(path => new URL(path, self.registration.scope).pathname === url.pathname)) return;
  event.respondWith(fetch(event.request).then(response => response.ok ? response : caches.match(event.request).then(cached => cached || response)).catch(async () => await caches.match(event.request) || Response.error()));
});
self.addEventListener('push', event => {
  let data = {};
  try { data=event.data?.json()||{}; } catch { /* The generic completion notice still works. */ }
  event.waitUntil(self.registration.showNotification('Navolta Planer', {
    body: data.body || 'Eine Aufgabe wurde abgeschlossen.',
    icon: './icon-192.png',
    tag: data.event || 'navolta-completed'
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(self.registration.scope));
});
