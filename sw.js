const CACHE_NAME = 'belajar-inggris-v25';
const LOCAL_ASSETS = [
  './',
  './belajar-inggris.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './correct.mp3'
];
const CDN_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS).catch(() => {});
      await Promise.all(
        CDN_ASSETS.map((url) =>
          fetch(url, { mode: 'cors' })
            .then((res) => (res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Refresh in background for same-origin requests
        if (new URL(request.url).origin === self.location.origin) {
          fetch(request).then((res) => {
            if (res && res.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, res));
            }
          }).catch(() => {});
        }
        return cached;
      }

      return fetch(request)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('./belajar-inggris.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
