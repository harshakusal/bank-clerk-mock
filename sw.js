// PrepNova service worker — network-first for everything, so users always get the newest HTML/JS after a deploy.
// The cache is only an offline fallback. Cross-origin requests (API/AI/news) are never touched.
const C = 'prepnova-v2';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request; const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then((c) => c.put(req, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)).then((r) => r || Response.error()))
  );
});
