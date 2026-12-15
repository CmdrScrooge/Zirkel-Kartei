/* Automatisch erzeugt von werkzeuge/bauen.py. Offline-Speicher der Zirkel-Kartei. */
const CACHE = "zirkel-kartei-b45411e92a";
const DATEIEN = ["./", "index.html", "style.css", "timer.js", "app.js", "daten.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Erst aus dem Netz (damit neue Versionen ankommen), bei fehlendem WLAN aus dem Speicher.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) {
      const kopie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
