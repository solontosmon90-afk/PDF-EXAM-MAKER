/* Service worker: network-first, falls back to the cache when offline.
   Bump CACHE whenever the app shell changes. */
const CACHE = 'rq-v41';
const SHELL = [
  './', 'index.html', 'manifest.json',
  'css/app.css', 'css/workarea.css', 'css/todo.css',
  'js/config.js', 'js/workarea.js', 'js/calendarSync.js', 'js/todo.js', 'js/app.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
const HOSTS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rq-') && k !== CACHE).map(k => caches.delete(k))))
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !(u.origin === location.origin || HOSTS.includes(u.hostname))) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)) } return r })
      .catch(() => caches.match(e.request))
  );
});
