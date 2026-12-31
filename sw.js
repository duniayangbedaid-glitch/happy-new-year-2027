/* Service Worker — Happy New Year 2027 (Offline-Ready PWA) */
const CACHE_NAME = 'ny2027-static-v5';
const PRECACHE_URLS = [
  './',
  './index.html',
  './studio-kembang-api/',
  './studio-kembang-api/index.html',
  './kartu-ucapan/',
  './kartu-ucapan/index.html',
  './dinding-harapan/',
  './dinding-harapan/index.html',
  './resolusi-kapsul-waktu/',
  './resolusi-kapsul-waktu/index.html',
  './jam-dunia/',
  './jam-dunia/index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/og-preview-640.webp',
  './assets/og-preview-1200.webp',
  './assets/og-preview.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML documents (keeps content fresh)
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static assets (CSS, JS, images, icons)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      });
    })
  );
});
