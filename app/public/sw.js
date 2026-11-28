/* Awanta · service worker mínimo.
   - Precarga solo la página sin conexión y los íconos.
   - Navegación: siempre red primero; sin red, la página sin conexión.
   - Cachea solo archivos estáticos con hash de /_next/static (inmutables).
   - NUNCA cachea /api, respuestas del RPC (otro origen) ni HTML con datos: los saldos y
     movimientos siempre vienen frescos de la red. */
const VERSION = "awanta-v1";
const SHELL = ["/offline.html", "/mano-icon-192.png", "/mano-icon-512.png", "/favicon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Otros orígenes (RPC de devnet, fuentes, exploradores): no se tocan.
  if (url.origin !== self.location.origin) return;
  // Datos y API: siempre red, nunca caché.
  if (url.pathname.startsWith("/api/")) return;

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && res.type === "basic") {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
