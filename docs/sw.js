/* Service worker.
   - the app's own files: network-first (so updates show up right away), cache as the offline fallback.
   - Firebase SDK / fonts / KaTeX / pdf.js (versioned, they never change): cache-first in a separate cache, so they are
     downloaded ONCE instead of on every launch. That cache survives app updates.
   Bump CACHE whenever the app shell changes. */
const CACHE = 'rq-v64', EXT = 'rq-ext-v1';
const SHELL = [
  './', 'index.html', 'manifest.json',
  'css/app.css', 'css/workarea.css', 'css/todo.css', 'css/shop.css', 'css/fx.css', 'css/crest.css', 'css/anime.css',
  'js/config.js', 'js/workarea.js', 'js/calendarSync.js', 'js/todo.js', 'js/music.js', 'js/shop.js', 'js/fx.js', 'js/fxcore.js', 'js/fxcomic.js', 'js/fxanimefx.js', 'js/fxcrest.js', 'js/fxanime.js', 'js/fxhover.js', 'js/fxshows.js', 'js/fxshows2.js', 'js/app.js', 'js/whiteboard.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
const HOSTS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rq-') && k !== CACHE && k !== EXT).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

const trim = (c, max) => c.keys().then(k => k.length > max ? Promise.all(k.slice(0, k.length - max).map(r => c.delete(r))) : 0);   // the font / library cache never grows past ~250 files
const put = (name, req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(name).then(c => c.put(req, copy).then(() => name === EXT ? trim(c, 250) : 0)).catch(() => { }) } return res };

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin && u.pathname.includes('/music/') && !u.pathname.endsWith('.json')) return;   // audio streams straight from the network: never copied into the cache (saves storage)
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r, { cache: 'no-cache' }).then(res => put(CACHE, r, res))
        .catch(() => caches.match(r).then(hit => hit || (r.mode === 'navigate' ? caches.match('./') : undefined)))
    );
  } else if (HOSTS.includes(u.hostname)) {
    if (u.hostname === 'fonts.googleapis.com') {                       // the font CSS can change: show the cached copy, refresh it in the background
      e.respondWith(caches.open(EXT).then(c => c.match(r).then(hit => {
        const net = fetch(r).then(res => put(EXT, r, res)).catch(() => hit);
        return hit || net;
      })));
    } else {                                                           // versioned, immutable files: cache-first
      e.respondWith(caches.open(EXT).then(c => c.match(r).then(hit => hit || fetch(r).then(res => put(EXT, r, res)))));
    }
  }
});
