// Ưu tiên bản mới trên mạng, mất mạng thì dùng cache
const CACHE = "lich-su-chung-khoan-v1";
const FILES = ["./", "index.html", "style.css?v=18", "data.js?v=18", "app.js?v=18", "vendor/chart.umd.min.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("lich-su-chung-khoan-") && k !== CACHE).map(k => caches.delete(k))))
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
