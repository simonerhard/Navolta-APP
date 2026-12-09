const scope = new URL(self.registration.scope);
const offline = '<!doctype html><html lang="de-CH"><meta charset="utf-8"><title>Navolta</title><h1>Navolta Subunternehmerportal</h1><p>Das Portal benötigt eine Internetverbindung.</p></html>';

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || url.origin !== scope.origin ||
      ![scope.pathname, scope.pathname + 'index.html'].includes(url.pathname)) return;

  event.respondWith(fetch(event.request).catch(() => new Response(offline, {
    headers: {'Content-Type': 'text/html; charset=utf-8'}
  })));
});
