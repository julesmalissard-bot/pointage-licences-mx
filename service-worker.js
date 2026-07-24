const APP_CACHE = 'mx-app-v1';
const RUNTIME_CACHE = 'mx-runtime-v1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => n !== APP_CACHE && n !== RUNTIME_CACHE)
          .map((n) => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  );
});

// Stratégie : app shell -> cache d'abord.
// Tout le reste (dont le moteur OCR et Excel chargés depuis internet la 1ère fois)
// -> réseau d'abord, mais mis en cache pour être réutilisable hors-ligne ensuite.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkResp) => {
          if (networkResp && networkResp.status === 200) {
            const clone = networkResp.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
          } else if (networkResp && networkResp.type === 'opaque') {
            const clone = networkResp.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return networkResp;
        })
        .catch(() => cached);

      // App shell : sers le cache tout de suite si dispo, sinon attends le réseau.
      // Ressources externes (OCR, Excel) : sers le cache si dispo pour aller plus vite,
      // tout en mettant à jour en tâche de fond si le réseau répond.
      return cached || fetchPromise;
    })
  );
});
