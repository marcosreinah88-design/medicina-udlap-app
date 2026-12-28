// Service worker de la lista de guardia: red primero (3 s), si falla, lo guardado.
// Nunca toca /api/: la lista siempre va a la red.
const VERSION = "guardia-equipo-v2";
const PRECARGA = [
  "/", "/index.html", "/pagina.js", "/equipo.js", "/manifest.webmanifest",
  "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png",
];
const LIMITE_RED = 3000;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECARGA)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  if (u.pathname.startsWith("/api/")) return;
  e.respondWith(redPrimero(e.request, u));
});

function conLimite(p, ms) {
  return new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error("tiempo")), ms);
    p.then((r) => { clearTimeout(t); res(r); }, (x) => { clearTimeout(t); rej(x); });
  });
}

async function redPrimero(req, u) {
  const c = await caches.open(VERSION);
  // Aunque tarde más de 3 s, lo que baje se guarda para la próxima vez.
  const red = fetch(req).then((r) => {
    if (!r.ok) throw new Error("estado " + r.status);
    if (PRECARGA.includes(u.pathname)) c.put(req, r.clone());
    return r;
  });
  try {
    return await conLimite(red, LIMITE_RED);
  } catch (x) {
    const en = await c.match(req, { ignoreSearch: true });
    if (en) return en;
    if (req.mode === "navigate") {
      const i = await c.match("/index.html");
      if (i) return i;
    }
    return new Response("Sin conexión", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
