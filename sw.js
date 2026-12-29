const CACHE = 'quran-v43';
const ASSETS = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './quran.json',
  './tajweed.json',
  './adhkar.json',
  './countries.json',
  './hadith.json',
  './stories.json',
  './videos.json',
  './amiri-quran.woff2',
  './uthmanic-hafs.woff2',
  './manifest.webmanifest',
  './logo-192.png',
  './logo.svg',
  './logo-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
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
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    // downloaded recitations: serve from cache first so listening works offline
    if (/\.mp3$/i.test(url.pathname) || req.destination === 'audio') {
      e.respondWith(
        caches.open('quran-audio').then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            c.put(req, copy).catch(() => {});
          }
          return res;
        })))
      );
    }
    return; // other cross-origin (prayer API) goes straight to the network
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      });
    })
  );
});
