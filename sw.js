const V='bk-20261209-11';
const CORE = ['./', './index.html', './manifest.json', './v-index.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V)
    .then(c => Promise.all(CORE.map(u => c.add(new Request(u, {cache:'reload'})).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => {
    if (hit) return hit;
    return fetch(e.request).then(res => {
      try { const c = res.clone(); caches.open(V).then(cc => cc.put(e.request, c)).catch(()=>{}); } catch(err) {}
      return res;
    }).catch(() => caches.match('./index.html'));
  }));
});
