// Service worker: network-first for everything (so a deploy is picked up on the
// next open and HTML/CSS/JS never mix versions), cache only as offline fallback.
// Bump CACHE when the asset list changes; old caches are deleted on activate.
const CACHE = 'larpbank-v14';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './css/app.css',
  './js/data.js', './js/login.js', './js/settings.js', './js/ads.js', './js/inbox.js', './js/pay.js', './js/flow.js', './js/app.js',
  './assets/faceid.svg',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './fonts/lato-400-latin.woff2', './fonts/lato-400-ext.woff2',
  './fonts/lato-700-latin.woff2', './fonts/lato-700-ext.woff2',
  './fonts/lato-900-latin.woff2', './fonts/lato-900-ext.woff2'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
    .catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
