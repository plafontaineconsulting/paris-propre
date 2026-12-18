const CACHE = 'ppp-shell-v36';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './data/convention.js', './data/brassens.js?v=0.8', './data/convention-block.js?v=0.7.3',
  './data/paris-network.js?v=0.9', './data/paris-buildings.js?v=0.9', './landmarks.js?v=0.9',
  './scene-3d.html', './scene-3d.css', './scene-3d.js?v=0.9',
  './city-3d.js?v=0.9', './traffic.js?v=0.9', './fleet-budget.js?v=0.9', './sectors.js?v=0.9', './service-mail.js?v=0.9', './finance.js?v=0.9', './crews.js?v=0.6.2', './drive-3d.js?v=0.9', './drive-3d.css?v=0.9', './app-ui.css?v=0.9', './ui/plan-p2.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('ppp-shell-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch {
      return request.mode === 'navigate' ? (await cache.match('./index.html')) : Response.error();
    }
  }));
});
