const CACHE_NAME = 'nse-bse-radar-v79-two-way-sync-fix';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.url.includes('script.google.com') || req.url.includes('yahoo.com') || req.url.includes('news.google.com')) {
    e.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }
  e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req)));
});
