const CACHE = 'oldandroid-v11';
const ASSETS = [
  './',
  'index.html',
  'launcher.html',
  'launcher-preview.png',
  'launcher-drawer.png',
  'oldlauncher-icon.png',
  'icon.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.json',
  'qr.png',
  'oldandroid-1.2.apk',
  'oldandroid-1.2-special.apk',
  'oldandroid-1.2-special.zip',
  'oldlauncher-3.0.apk',
  'oldlauncher-3.0-standalone.apk',
  'oldlauncher-3.0-legacy.apk',
  'oldlauncher-3.0-universal.apk'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const request = event.request;
  const isDocument = request.mode === 'navigate' || request.destination === 'document';

  if (isDocument) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => caches.match(request).then((cached) => cached || caches.match('index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => caches.match('index.html'));
    })
  );
});