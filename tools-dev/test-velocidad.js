// Velocidad en el cel (tools-velocidad, anim.js): las tarjetas de las guías sí aparecen al deslizar, solo quedan 3 páginas en memoria,
// la portada no compara tarjetas al arrancar y no hay errores. Uso: node tools-dev/test-velocidad.js   (≈30 s; usa Playwright)
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "site"), T = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", webp: "image/webp", woff2: "font/woff2" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; fs.readFile(path.join(ROOT, u), (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": T[u.split(".").pop()] || "application/octet-stream" }); r.end(b); }); });
(async () => {
  await new Promise((z) => srv.listen(8132, z)); let mal = 0; const ok = (n, c, i) => { console.log((c ? "ok   " : "MAL  ") + n + (c || i == null ? "" : " → " + JSON.stringify(i))); if (!c) mal++; };
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await c.newPage(), er = [];
  p.on("pageerror", (e) => er.push(e.message)); await p.goto("http://localhost:8132/app.html"); await p.waitForTimeout(5000);
  ok("al arrancar no se carga el comparador de tarjetas", await p.evaluate(() => !window.Similares));
  const abre = async (h, ms) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(ms); return p.frames().find((f) => f.url().includes(h.slice(6))); };
  for (const g of ["guia-cardiologia", "guia-gastro", "guia-psiquiatria"]) {
    const f = await abre(g, 2500);
    const r = await f.evaluate(async () => {
      const zz = (ms) => new Promise((z) => setTimeout(z, ms)), H = document.documentElement.scrollHeight; let vio = 0;
      for (const paso of [300, 2600]) for (let y = 0; y < Math.min(H, 12000); y += paso) { scrollTo(0, y); await zz(40); vio += document.querySelectorAll(".an-ir").length ? 1 : 0; }
      await zz(1700); const tapadas = [...document.querySelectorAll(".an-ir")].filter((e) => { const q = e.getBoundingClientRect(); return q.bottom > 40 && q.top < innerHeight - 80; }).length; return { vio, tapadas };
    });
    ok(g + ": ninguna tarjeta se queda invisible", r.tapadas === 0, r);
  }
  await abre("guia-esofago", 1200); await abre("guia-cirugia", 1200);
  const m = await p.evaluate(() => [...document.querySelectorAll("#frames iframe")].map((f) => f.hidden)); ok("quedan 3 páginas en memoria y una a la vista", m.length === 3 && m.filter((x) => !x).length === 1, m);
  await abre("guia-cardiologia", 2500); ok("una guía ya cerrada se vuelve a abrir", await p.evaluate(() => [...document.querySelectorAll("#frames iframe")].some((f) => !f.hidden && /cardiologia/.test(f.src))));
  await p.waitForTimeout(3000); ok("sin errores", !er.length, er); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
