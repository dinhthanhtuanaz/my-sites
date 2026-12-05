// Ưu tiên bản mới trên mạng, mất mạng thì dùng cache
const CACHE = "data-bank-chung-v1";
const FILES = ["./", "index.html", "assets/style.css", "assets/app.js", "assets/vendor/chart.umd.min.js", "data/data.js", "data/pb.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("data-bank-chung-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy))); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
