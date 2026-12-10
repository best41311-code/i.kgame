const V = 'auraclash-v2';
const FILES = ['./', './index.html', './manifest.json', './logo-a.jpeg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))
  );
  self.clients.claim();
});

/* الإنترنت أولاً: أي تحديث ترفعه يظهر فوراً، والنسخة المخزنة تعمل عند انقطاع الإنترنت */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && new URL(r.url).origin === location.origin) {
        const cp = res.clone();
        caches.open(V).then(c => c.put(r, cp));
      }
      return res;
    }).catch(() => caches.match(r))
  );
});
