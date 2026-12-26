/* Offline support. Online visits always fetch fresh files; the cache is used when offline. */
const CACHE = 'student-portal-v2';
const FILES = [
  './',
  'index.html',
  'admin.html',
  'manifest.webmanifest',
  'css/style.css',
  ...['helpers', 'data', 'state', 'pages', 'pdf', 'tables', 'features', 'i18n', 'app', 'pwa', 'config', 'api', 'backend', 'admin'].map(
    (n) => `js/${n}.js`,
  ),
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        return req.mode === 'navigate' ? caches.match('index.html') : Response.error();
      }),
  );
});
