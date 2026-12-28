// Guardado seguro (site/guardado.js) + sincronización, en Chromium con IndexedDB de verdad, dos aparatos y un GitHub de mentira.
// Uso: node tools-dev/test-guardado.js [ruta de otro sync.js para el aparato «Mac»]   (≈30 s; usa Playwright)
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const PUERTO = 8133 + (process.argv[2] ? 1 : 0), S = (f) => fs.readFileSync(path.join(__dirname, "..", "site", f), "utf8"), VIEJO = process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : null;
const cab = '<!doctype html><meta charset="utf-8"><title>x</title><body><script>window.__MEDSYNC_API="/api"</script>';
const pag = { "/cel": cab + "<script>" + S("guardado.js") + "</script><script>" + S("sync.js") + "</script>", "/mac": cab + (VIEJO ? "" : "<script>" + S("guardado.js") + "</script>") + "<script>" + (VIEJO || S("sync.js")) + "</script>", "/guia": "<!doctype html><title>guia</title>guia" };
let gist = null, v = 0, lento = 0;
const srv = http.createServer((q, r) => {
  let b = ""; q.on("data", (x) => (b += x)); q.on("end", () => {
    const u = q.url.split("?")[0], J = (o, s = 200) => { r.writeHead(s, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
    if (!u.startsWith("/api")) { r.writeHead(pag[u] ? 200 : 404, { "content-type": "text/html; charset=utf-8" }); return r.end(pag[u] || ""); }
    if (u === "/api/gists" && q.method === "GET") return J(gist ? [gist] : []);
    if (u === "/api/gists") { const j = JSON.parse(b); gist = { id: "g1", description: j.description, files: j.files, history: [{ version: "v" + ++v }] }; return J(gist, 201); }
    if (q.method === "PATCH") { Object.assign(gist.files, JSON.parse(b).files); gist.history.unshift({ version: "v" + ++v }); }
    const t = JSON.stringify(gist); setTimeout(() => J(JSON.parse(t)), q.method === "GET" ? lento : 0);
  });
});
const zz = (ms) => new Promise((z) => setTimeout(z, ms)); let mal = 0, n = 0;
const ok = (t, c, i) => { n++; console.log((c ? "  ✓ " : "  ✗ ") + t + (c || i === undefined ? "" : "  → " + JSON.stringify(i))); if (!c) mal++; };
(async () => {
  await new Promise((z) => srv.listen(PUERTO, z)); const b = await chromium.launch();
  const aparato = async (ruta, antes) => {
    const c = await b.newContext(); if (antes) await c.addInitScript(antes); const p = await c.newPage(); p.on("pageerror", (e) => ok("sin errores en " + ruta, false, e.message));
    const o = { c, p, abre: async () => { await p.goto("http://localhost:" + PUERTO + ruta); await zz(500); }, pon: (k, x) => p.evaluate(([k, x]) => localStorage.setItem(k, x), [k, x]), lee: (k) => p.evaluate((k) => localStorage.getItem(k), k),
      quita: (k) => p.evaluate((k) => localStorage.removeItem(k), k), sync: async () => { await p.evaluate(() => __medSyncRun(true)).catch(() => {}); await zz(450); /* si llegaron cambios, la página se recarga */ }, clave: () => p.evaluate(() => localStorage.setItem("__medsync_token", "ghp_prueba")) };
    await o.abre(); return o;
  };
  console.log("1. Pasa la base a IndexedDB y sigue sincronizando igual");
  const mac = await aparato("/mac"), cel = await aparato("/cel");
  await mac.clave(); await mac.pon("carrera-notas", "mis notas"); await mac.pon("carrera-borrame", "x"); await mac.sync();
  await cel.pon("__medsync_gist2", "g1"); await cel.pon("__medsync_base2", JSON.stringify({ "carrera-notas": "mis notas", "carrera-borrame": "x" }));
  await cel.pon("carrera-notas", "mis notas"); await cel.pon("carrera-racha", '{"dias":40}'); await cel.clave(); await cel.sync(); await mac.sync();
  ok("la base vieja se usó (lo borrado aquí se borra allá)", (await mac.lee("carrera-borrame")) === null);
  ok("la base ya no ocupa localStorage", (await cel.lee("__medsync_base2")) === null && !!(await cel.lee("__medsync_bid")));
  ok("la Mac recibe lo del cel", (await mac.lee("carrera-racha")) === '{"dias":40}');
  await mac.pon("carrera-plan", "de la Mac"); await mac.sync(); await cel.sync(); ok("el cel recibe lo de la Mac", (await cel.lee("carrera-plan")) === "de la Mac");
  await cel.quita("carrera-plan"); await cel.abre(); await cel.sync(); await mac.sync(); ok("un borrado de verdad sí viaja (con la base de IndexedDB, tras reabrir)", (await mac.lee("carrera-plan")) === null);

  console.log("2. Se vacía localStorage pero IndexedDB sigue");
  ok("hizo copia de rescate", await cel.p.evaluate(() => Guardado.ready.then(() => Guardado.copia()).then(() => Guardado.cuando() > 0)));
  await cel.p.evaluate(() => localStorage.clear()); await cel.abre(); await zz(900);
  ok("la racha y las notas regresan solas", (await cel.lee("carrera-racha")) === '{"dias":40}' && (await cel.lee("carrera-notas")) === "mis notas");
  await cel.sync(); await mac.sync(); ok("en la Mac no se borró nada", (await mac.lee("carrera-racha")) === '{"dias":40}' && (await mac.lee("carrera-notas")) === "mis notas");
  await cel.p.evaluate(async () => { await Guardado.quita("copia"); localStorage.clear(); }); await cel.abre(); await cel.clave(); await cel.sync(); await mac.sync();
  ok("sin copia de rescate y con la base huérfana: tampoco se borra en la Mac", (await mac.lee("carrera-racha")) === '{"dias":40}' && (await cel.lee("carrera-racha")) === '{"dias":40}');

  console.log("3. Se llena el espacio dentro de una guía");
  await cel.p.evaluate(() => new Promise((z) => { const f = document.createElement("iframe"); f.src = "/guia"; f.onload = () => setTimeout(z, 50); document.body.appendChild(f); }));
  const err = await cel.p.evaluate(() => { let s = "y".repeat(1 << 20), k = 0; while (s.length > 20) { try { Storage.prototype.setItem.call(localStorage, "__medsync_lleno" + k++, s); } catch (e) { s = s.slice(s.length / 2); } }
    try { frames[0].localStorage.setItem("carrera-anki-prueba", JSON.stringify({ c: { a: { u: 5, n: 3, t: "z".repeat(3000) } } })); return ""; } catch (e) { return e.name; } });
  await zz(400); ok("el aviso de espacio sale y el avance queda aparte", err === "QuotaExceededError" && (await cel.p.evaluate(() => Guardado.pendientes())) === 1 && (await cel.p.locator("#syncToast").count()) === 1);
  await cel.p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("__medsync_lleno")) localStorage.removeItem(k); }); await cel.abre();
  ok("al haber espacio el avance se guarda", JSON.parse((await cel.lee("carrera-anki-prueba")) || "{}").c?.a?.u === 5); await cel.sync(); await mac.sync(); ok("y llega a la Mac", !!(await mac.lee("carrera-anki-prueba")));

  console.log("4. Preguntas contestadas en los dos aparatos");
  const it = (u, okk, s) => JSON.stringify({ items: [{ id: "q1", ok: okk, ko: 0, last: 1, u, s }] });
  await cel.pon("carrera-preguntas-prog", it("2026-12-01", 1, 0)); await cel.sync(); await mac.sync(); await mac.pon("carrera-preguntas-prog", it("2026-12-20", 3, 2)); await cel.pon("carrera-preguntas-prog", it("2026-12-10", 2, 1)); await mac.sync(); await cel.sync(); await mac.sync();
  const q = [JSON.parse(await cel.lee("carrera-preguntas-prog")).items[0].u, JSON.parse(await mac.lee("carrera-preguntas-prog")).items[0].u]; ok("gana la más reciente en los dos", q[0] === "2026-12-20" && q[1] === "2026-12-20", q);

  await cel.pon("carrera-notas-x", '{"a":"1","b":"1"}'); await cel.sync(); await mac.sync(); await mac.pon("carrera-notas-x", '{"a":"1","b":"mac"}'); await mac.sync();
  await zz(9000); lento = 700; const s1 = cel.p.evaluate(() => __medSyncRun(true)).catch(() => {}); await zz(300); await cel.pon("carrera-notas-x", '{"a":"cel","b":"1"}'); await s1; lento = 0; await zz(300); await cel.sync(); await mac.sync();
  const x = [await cel.lee("carrera-notas-x"), await mac.lee("carrera-notas-x")].map((t) => JSON.parse(t)); ok("lo que escribes mientras sincroniza no se pierde", x.every((e) => e.a === "cel" && e.b === "mac"), x);
  await cel.pon("carrera-w", "1"); await cel.p.evaluate(async () => { const o = Storage.prototype.setItem; await Guardado.ready; const pd = { "carrera-w": { v: "2", was: "1", t: 1 } }; await Guardado.pon("pend", pd); localStorage.removeItem("carrera-w"); }); await cel.abre(); await zz(300);
  ok("lo que no cupo y luego borraste no revive", (await cel.lee("carrera-w")) === null);

  console.log("5. IndexedDB no sirve: todo sigue como antes");
  const sin = await aparato("/cel", () => { IDBFactory.prototype.open = () => { throw new Error("no hay"); }; }); await sin.clave(); await sin.sync();
  ok("sincroniza y guarda la base en localStorage", (await sin.lee("carrera-racha")) === '{"dias":40}' && !!(await sin.lee("__medsync_base2")));
  await b.close(); srv.close(); console.log(`\n${n - mal}/${n} pruebas bien`); process.exit(mal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
