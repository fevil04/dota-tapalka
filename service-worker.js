/* Dota Clicker — Service Worker. Офлайн-кэш основных ресурсов (cache-first + обновление в фоне). */
const VERSION = '1.0.0';
const CACHE_NAME = `dota-clicker-v${VERSION}`;
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/app.js',
  './js/core.js',
  './js/data.js',
  './js/art.js',
  './fonts/philosopher-cyr.woff2',
  './fonts/philosopher-lat.woff2',
  './fonts/rubik-cyr.woff2',
  './fonts/rubik-lat.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('dota-clicker-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigation = request.mode === 'navigate';
    const cacheKey = isNavigation ? new URL('./index.html', self.registration.scope).href : request;
    const cached = await cache.match(cacheKey, { ignoreSearch: !isNavigation });

    // Сеть обновляет кэш в фоне, а пользователь сразу получает быстрый ответ из кэша.
    const networkPromise = fetch(request)
      .then(async response => {
        if (response && response.ok && response.type === 'basic') {
          await cache.put(cacheKey, response.clone());
        }
        return response;
      })
      .catch(() => null);

    if (cached) {
      event.waitUntil(networkPromise.catch(() => {}));
      return cached;
    }

    const fresh = await networkPromise;
    if (fresh) return fresh;

    if (isNavigation) {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    return new Response('Ресурс недоступен без соединения.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  })());
});
