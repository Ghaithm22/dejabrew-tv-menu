// Deja Brew Screens: keeps the screens running through Wi-Fi drops.
// Photos, fonts and reels: cache first. Page and content.json: network first, cached copy when offline.
const C = 'dbtv-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'img/logo_white.png', 'img/qr-instagram.svg']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.headers.get('range')) return; // let video range requests go straight through
  const key = u.origin + u.pathname;
  if (/\/(img|fonts|reels)\//.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => c.match(key).then(hit => hit || fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(key, r.clone()); return r; }))));
  } else {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; }).catch(() => caches.match(key)));
  }
});
