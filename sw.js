// Offline cache for Pokémon Master Trainer.
// Bump CACHE when the cached file list changes.
const CACHE = 'pmt-offline-v3';
const FILES = [
  './',
  'index.html',
  'styles.css',
  'data.js',
  'rules.js',
  'board.js',
  'battles.js',
  'save.js',
  'game.js',
  'manifest.webmanifest',
  'assets/fonts/lilita-one.woff2',
  'assets/fonts/manrope-var.woff2',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'assets/icons/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: try the network first so updates show up, then fall back to the saved page offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Other files: serve the saved copy first, and refresh the cache in the background.
  event.respondWith(
    caches.match(req).then(saved => {
      const fresh = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      });
      return saved || fresh;
    })
  );
});
