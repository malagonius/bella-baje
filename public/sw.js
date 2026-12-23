const prefisso = "bella-baje-";
const cacheAttiva = `${prefisso}6`;
const risorse = [
  "/", "/stile.css", "/app.js", "/calendario.js", "/messaggi.js",
  "/cuore.svg", "/rametto.svg", "/manifest.webmanifest", "/icona-192.png", "/icona-512.png",
];

self.addEventListener("install", (evento) => {
  self.skipWaiting();
  evento.waitUntil(caches.open(cacheAttiva).then((cache) =>
    cache.addAll(risorse.map((url) => new Request(url, { cache: "reload" }))),
  ));
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil((async () => {
    const chiavi = await caches.keys();
    await Promise.all(chiavi.filter((chiave) => chiave.startsWith(prefisso) && chiave !== cacheAttiva)
      .map((chiave) => caches.delete(chiave)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !risorse.includes(url.pathname)) return;
  evento.respondWith((async () => {
    const cache = await caches.open(cacheAttiva);
    return (await cache.match(url.pathname)) ?? fetch(request);
  })());
});
