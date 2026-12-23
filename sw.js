// Guarda la web y el catálogo para que la app abra aunque falle la red.
// El audio y las portadas no se tocan.
const CACHE = "mi-musica-v1";
const FILES = ["./", "index.html", "catalogo.json", "manifest.webmanifest", "icon-192.png", "icon-512.png"]
  .map(f => new URL(f, self.location).href);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(FILES.map(f => c.add(f))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Primero la red (así los cambios se ven al momento); sin conexión, la copia guardada.
self.addEventListener("fetch", e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== "GET" || !FILES.includes(u)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(u, copy))); }
    return r;
  }).catch(async () => (await caches.match(u)) || Response.error()));
});
