/* 莫莫无闻背单词 · 离线缓存：整页 + 图标，缓存优先，断网也能打开 */
const V = 'mmbk-20261210-1';
const ASSETS = ['./', './index.html', './manifest.json',
                './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => c.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) {
        /* 后台顺手更新，下次打开就是新版 */
        fetch(req).then(res => {
          if (res && res.ok) caches.open(V).then(c => c.put(req, res.clone())).catch(() => {});
        }).catch(() => {});
        return hit;
      }
      return fetch(req).then(res => {
        try {
          const copy = res.clone();
          caches.open(V).then(c => c.put(req, copy)).catch(() => {});
        } catch (err) {}
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
