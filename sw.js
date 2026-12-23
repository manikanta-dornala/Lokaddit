// Lokaddit service worker: the app shell works offline; content packs are network-first.
const CACHE = 'lokaddit-v3';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function store(request, response) {
  const copy = response.clone();
  caches.open(CACHE).then(c => c.put(request, copy));
  return response;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Immutable media assets (SVGs): cache-first for snappy loading.
  if (url.pathname.includes('/data/media/')) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => r.ok ? store(req, r) : r)));
    return;
  }

  // Content packs and registry: prefer fresh data, fall back to the last copy.
  if (url.pathname.includes('/data/')) {
    event.respondWith(fetch(req).then(r => store(req, r)).catch(() => caches.match(req)));
    return;
  }

  // Navigations (including #/ routes): prefer fresh shell so UI updates show immediately.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(r => r.ok ? store('index.html', r) : r).catch(() => caches.match('index.html')));
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => store(req, r)))
  );
});
