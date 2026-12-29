/* ENGLISH ALIVE v5 — offline cache (network-first so updates show up, cache as fallback offline) */
const CACHE = 'english-alive-v5';
const OLD_CACHES = ['english-alive-v1', 'english-alive-v2', 'english-alive-v3', 'english-alive-v4'];
const ASSETS = ['./index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {})).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      const stale = keys.filter(k => k !== CACHE && (OLD_CACHES.includes(k) || k.startsWith('english-alive-')));
      return Promise.all(stale.map(k => caches.delete(k)));
    }).then(() => self.clients.claim())
  );
});
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(event.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(event.request).then(hit => hit || caches.match('./index.html')))
  );
});
