// Offline cache. Network first, so new versions arrive whenever you're online;
// falls back to the cached copy when there's no connection.
const CACHE = 'gtt-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',  "./js/boot.js",  "./js/core.js",  "./js/kit.js",  "./js/lessons-basics.js",  "./js/lessons-chords.js",  "./js/lessons-harmony.js",  "./js/lessons-scales.js",  "./js/order.js",  "./js/songs.js",  "./js/theory.js",];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (r.type === 'basic' || r.type === 'cors')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('./index.html'))));
});
