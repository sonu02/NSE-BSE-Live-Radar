const CACHE_NAME = 'nse-bse-radar-v76-fund-resilient-fix';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = req.url;

  // Always fetch live news and stock price APIs fresh from network (never cache)
  const isLiveApi = (
    url.includes('rss2json.com') ||
    url.includes('news.google.com') ||
    url.includes('google.com/finance') ||
    url.includes('economictimes') ||
    url.includes('moneycontrol') ||
    url.includes('livemint') ||
    url.includes('groww.in') ||
    url.includes('allorigins.win') ||
    url.includes('corsproxy.io') ||
    url.includes('codetabs.com') ||
    url.includes('yahoo.com') ||
    url.includes('nseindia.com') ||
    url.includes('bseindia.com') ||
    url.includes('script.google.com') ||
    url.includes('script.googleusercontent.com')
  );
  if (isLiveApi || req.method !== 'GET') {
    e.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // Network-first for HTML/navigation so Chrome reload always gets the latest app & data
  if (req.mode === 'navigate' || url.endsWith('.html') || url.endsWith('/')) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first with network fallback for static assets (icon, manifest)
  e.respondWith(
    caches.match(req).then((res) => res || fetch(req).catch(() => caches.match('./index.html')))
  );
});
