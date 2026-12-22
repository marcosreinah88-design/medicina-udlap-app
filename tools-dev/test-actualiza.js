// Actualización en el cel (site/sw.js + pwa.js): abre la app, publica otra versión y revisa que llegue sola, completa y sin ciclos.
// Uso: node tools-dev/test-actualiza.js   (≈1 min; usa Playwright y un sitio chico de mentira con los dos archivos reales)
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto"), { chromium } = require("playwright");
const S = (f) => fs.readFileSync(path.join(__dirname, "..", "site", f), "utf8");
let sitio = {}, falla = new Set(), recargas = 0;
const pon = (v, guia) => { sitio = { "app.html": `<!doctype html><title>x</title><body><h1 id=v>${v}</h1><script src="dato.js"></script><script src="pwa.js"></script>`, "dato.js": `window.DATO="${v}"`, "pwa.js": S("pwa.js"), "s1/guia.html": guia }; };
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const srv = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split("?")[0].slice(1)) || "app.html";
  const t = f === "manifest.json" ? JSON.stringify({ files: Object.fromEntries(Object.entries(sitio).map(([k, x]) => [k, sha(x)])) }) : f === "sw.js" ? S("sw.js") : sitio[f];
  if (t == null || falla.has(f)) { r.writeHead(500); return r.end(); }
  r.writeHead(200, { "Content-Type": /js$/.test(f) ? "text/javascript" : /json$/.test(f) ? "application/json" : "text/html; charset=utf-8" }); r.end(t);
});
const zz = (ms) => new Promise((z) => setTimeout(z, ms));
(async () => {
  await new Promise((z) => srv.listen(8131, z)); pon("uno", "g1");
  const b = await chromium.launch(), p = await b.newPage(); let mal = 0;
  const ok = (n, c) => { console.log((c ? "ok   " : "MAL  ") + n); if (!c) mal++; };
  p.on("load", () => recargas++);
  const ver = () => p.evaluate(() => [document.querySelector("#v").textContent, window.DATO].join());
  const vuelve = () => p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await p.goto("http://localhost:8131/app.html"); await zz(2500); await p.reload(); await zz(1500);
  ok("abre desde lo guardado", (await ver()) === "uno,uno");
  pon("dos", "g2"); falla.add("s1/guia.html"); recargas = 0; await vuelve(); await zz(9000);
  ok("llega sola aunque falle una guía", (await ver()) === "dos,dos");
  ok("recarga una sola vez", recargas === 1);
  falla.clear(); pon("tres", "g2"); falla.add("dato.js"); await vuelve(); await zz(9000);
  ok("portada a medias: se queda completa la anterior", (await ver()) === "dos,dos");
  await p.reload(); await zz(500); ok("y al recargar no mezcla versiones", (await ver()) === "dos,dos");
  await zz(9000); falla.clear(); await p.evaluate(() => { location.hash = "guia-x"; }); recargas = 0; await vuelve(); await zz(3500);
  ok("dentro de una guía no recarga: pregunta", recargas === 0 && (await p.locator("text=Hay una versión nueva").count()) === 1);
  await p.evaluate(() => { location.hash = ""; }); await vuelve(); await zz(1500);
  ok("al volver a la portada se aplica", (await ver()) === "tres,tres");
  await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
