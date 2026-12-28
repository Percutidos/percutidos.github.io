// Con conexión se usa siempre la última versión; sin conexión, la última guardada.
const CACHE = "percutidos-3";
const FILES = ["./", "manifest.webmanifest", "icono-192.png", "icono-512.png", "icono-180.png", "manual.pdf"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("percutidos-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.endsWith(".mp4")) return;      // el video se ve siempre directo de la web
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.status === 200) cache.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const saved = await cache.match(e.request, { ignoreSearch: true });
    if (!saved) return net;
    // Si la red tarda más de 3 segundos, abre con lo guardado
    return Promise.race([net, new Promise(ok => setTimeout(ok, 3000, saved))]).catch(() => saved);
  })());
});
