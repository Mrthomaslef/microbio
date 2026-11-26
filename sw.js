/* Network-first : toujours la dernière version, cache en repli hors-ligne. Aucune donnée patient n'est mise en cache. */
const CACHE = "microbio-v5";
const ASSETS = ["./", "index.html", "css/app.css?v=5", "js/parser.js?v=5", "js/app.js?v=5", "data/demo.js?v=5", "manifest.json", "assets/icon.svg", "assets/apple-touch-icon.png",
  "memo/", "memo/index.html", "memo/styles.css?v=1", "memo/app.js?v=1", "memo/data/embedded_data.js?v=1"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match("index.html"))));
});
