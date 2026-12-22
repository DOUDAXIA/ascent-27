const CACHE_NAME = 'ascent-27-v7';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/index-DO4Mzdxl.js',
  './assets/index-Po4vbvqL.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))),
  ).then(() => self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).origin !== self.location.origin) return;

  const cachePromise = caches.open(CACHE_NAME);
  const networkUpdate = fetch(event.request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        cachePromise
          .then((cache) => cache.put(event.request, copy))
          .catch(() => {});
      }
      return response;
    })
    .catch(async () => (await caches.match(event.request)) || caches.match('./index.html'));

  // waitUntil must be registered while the fetch event is still being dispatched.
  event.waitUntil(networkUpdate.then(() => undefined).catch(() => undefined));
  event.respondWith(
    caches.match(event.request).then((cached) => cached || networkUpdate),
  );
});
