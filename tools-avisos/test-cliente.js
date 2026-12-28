// Pruebas del cliente de avisos: site/avisos.js + site/sync.js en Chromium (Playwright) y el manejador «push» de pwa/sw.js.
// El servidor (Supabase) es de mentira: page.route responde. Push y Notification son simulados en localhost.
// Uso: node tools-avisos/test-cliente.js   (≈1 min como máximo; sin internet ni dependencias nuevas)
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, ".."), SITE = path.join(ROOT, "site");
const API = "https://anxlfgusyvubstldzyvr.supabase.co";
const PUB = Buffer.alloc(65, 7).toString("base64url"); // 87 caracteres, como la llave pública real
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".css": "text/css; charset=utf-8", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8" };

let fails = 0, total = 0;
function check(name, cond, info) { total++; if (cond) console.log("  ✓ " + name); else { fails++; console.log("  ✗ " + name + (info ? "  → " + info : "")); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function espera(cond, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { if (await cond()) return true; await sleep(200); } return false; }

function servidor() {
  return new Promise((ok) => {
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
      if (p === "/") p = "/index.html";
      const f = path.join(SITE, p);
      if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(0, "127.0.0.1", () => ok(srv));
  });
}

/* simulados de push, notificaciones y service worker: se instalan antes de que cargue la página */
function simulados(cfg) {
  if (!sessionStorage.getItem("__sembrado")) {
    sessionStorage.setItem("__sembrado", "1");
    if (cfg.lista) localStorage.setItem("medicina-avisos", cfg.lista);
    if (cfg.token) localStorage.setItem("__medsync_token", cfg.token);
    if (cfg.pushSubs) localStorage.setItem("medicina-push-subs", cfg.pushSubs);
    if (cfg.pushdev) localStorage.setItem("__medsync_pushdev", cfg.pushdev);
  }
  window.__push = { sub: null, subscribeCalls: [], notes: [], permReq: 0 };
  const mkSub = (opt) => {
    const key = opt.applicationServerKey, kb = key instanceof ArrayBuffer ? key : key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength);
    const endpoint = "https://push.ejemplo.test/" + Math.random().toString(36).slice(2, 10);
    return { endpoint, options: { applicationServerKey: kb }, toJSON() { return { endpoint, keys: { p256dh: "p256-" + endpoint.slice(-8), auth: "auth-" + endpoint.slice(-6) } }; },
      unsubscribe() { window.__push.sub = null; return Promise.resolve(true); } };
  };
  const pm = { getSubscription() { return Promise.resolve(window.__push.sub); }, subscribe(opt) { window.__push.subscribeCalls.push(opt); window.__push.sub = mkSub(opt); return Promise.resolve(window.__push.sub); } };
  const reg = { pushManager: pm, scope: location.origin + "/", active: { postMessage() {} }, waiting: null, installing: null,
    showNotification(t, o) { window.__push.notes.push([t, o]); return Promise.resolve(); }, update() { return Promise.resolve(); }, addEventListener() {} };
  const sw = { ready: Promise.resolve(reg), controller: null, register() { return Promise.resolve(reg); }, getRegistration() { return Promise.resolve(reg); },
    getRegistrations() { return Promise.resolve([reg]); }, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(navigator, "serviceWorker", { value: sw, configurable: true });
  window.PushManager = class PushManager {};
  class Notificacion {}
  Notificacion.permission = "granted";
  Notificacion.requestPermission = () => { window.__push.permReq++; return Promise.resolve("granted"); };
  window.Notification = Notificacion;
}

async function nuevaPagina(browser, srv, cfg, nube) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 800 } });
  const page = await ctx.newPage();
  const errores = [];
  page.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
  page.on("pageerror", (e) => errores.push(String(e && e.message || e)));
  await page.route(API + "/**", async (route) => {
    const req = route.request(), u = new URL(req.url()), cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors, body: "" });
    if (u.pathname === "/functions/v1/med-avisos") return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ ok: true, pub: PUB }) });
    if (u.pathname === "/rest/v1/rpc/med_avisos_guardar") { nube.subidas.push(JSON.parse(req.postData() || "{}")); return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "1" }); }
    if (u.pathname === "/rest/v1/rpc/med_avisos_borrar") { nube.borrados.push(JSON.parse(req.postData() || "{}")); return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "null" }); }
    return route.fulfill({ status: 404, headers: cors, body: "{}" });
  });
  /* GitHub: sin internet para la sincronización; responde error rápido */
  await page.route("https://api.github.com/**", (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
  await page.route(/^https:\/\/(?!anxlfgusyvubstldzyvr).*/, (route) => route.abort());
  await page.addInitScript(simulados, cfg);
  await page.goto("http://localhost:" + srv.address().port + "/app.html", { waitUntil: "load" });
  /* la propia página escribe medicina-avisos al cargar (en localhost): la lista de prueba se pone después */
  if (cfg.lista) await page.evaluate((v) => localStorage.setItem("medicina-avisos", v), cfg.lista);
  return { ctx, page, errores };
}

const ahora = Date.now();
const LISTA = [
  { id: "a1", at: ahora + 3600e3, title: "Comida", body: "Hora de comer", route: "calendario" },
  { id: "a2", at: ahora + 7200e3, title: "Gimnasio", body: "Pierna hoy", route: "calendario" },
  { id: "viejo", at: ahora - 3600e3, title: "Pasado", body: "ya", route: "calendario" },
  { id: "lejos", at: ahora + 40 * 86400e3, title: "Muy lejos", body: "nada", route: "calendario" },
];

async function pruebasCliente(browser, srv) {
  const nube = { subidas: [], borrados: [] };
  let sal = null, secreto = null;

  console.log("1. Activar sube solo la hora y el código; el texto se queda en el cel");
  {
    nube.subidas = []; nube.borrados = [];
    const { ctx, page, errores } = await nuevaPagina(browser, srv, { lista: JSON.stringify(LISTA) }, nube);
    const r = await page.evaluate(() => window.MedAvisos.activar().then(() => "ok", (e) => "error: " + e.message));
    check("activar() termina bien", r === "ok", r);
    check("pidió permiso de notificaciones", await page.evaluate(() => window.__push.permReq) === 1);
    check("subió una vez", nube.subidas.length === 1, "subidas: " + nube.subidas.length);
    const cuerpo = nube.subidas[0] || {};
    check("el cuerpo tiene solo p_a, p_sub y p_items", Object.keys(cuerpo).sort().join() === "p_a,p_items,p_sub", Object.keys(cuerpo).join());
    check("p_a es un secreto de 43 caracteres", /^[\w-]{43}$/.test(cuerpo.p_a || ""), cuerpo.p_a);
    secreto = cuerpo.p_a;
    check("la suscripción va con endpoint y llaves", !!(cuerpo.p_sub && cuerpo.p_sub.endpoint && cuerpo.p_sub.keys && cuerpo.p_sub.keys.p256dh && cuerpo.p_sub.keys.auth));
    const items = cuerpo.p_items || [];
    check("suben 2 avisos (los de 1 y 2 h); no el pasado ni el de 40 días", items.length === 2, "items: " + items.length);
    check("cada aviso trae solo at y k", items.every((x) => Object.keys(x).sort().join() === "at,k"));
    check("el código tiene 16 caracteres base64url", items.every((x) => /^[\w-]{16}$/.test(x.k)));
    check("las horas son las de la lista (ms)", items.length === 2 && items[0].at === Math.round(LISTA[0].at) && items[1].at === Math.round(LISTA[1].at));
    sal = await page.evaluate(() => localStorage.getItem("__medsync_av_s"));
    const esperados = LISTA.slice(0, 2).map((x) => crypto.createHash("sha256").update(sal + "|" + x.id + "|" + Math.round(x.at)).digest("base64url").slice(0, 16));
    check("los códigos son SHA-256(sal|id|hora) recortado", items.length === 2 && items.map((x) => x.k).join() === esperados.join(), items.map((x) => x.k).join() + " vs " + esperados.join());
    const crudo = JSON.stringify(cuerpo);
    check("el cuerpo nunca contiene el título ni el texto", !/Comida|Gimnasio|Pierna|Hora de comer|Pasado/.test(crudo));
    const idb = await page.evaluate(() => new Promise((ok, no) => {
      const r = indexedDB.open("med-avisos", 1);
      r.onsuccess = () => { const db = r.result; const st = db.transaction("t").objectStore("t"); const kq = st.getAllKeys(); kq.onsuccess = () => { const vq = st.getAll(); vq.onsuccess = () => { db.close(); ok({ keys: kq.result, vals: vq.result }); }; }; };
      r.onerror = () => no(r.error);
    }));
    check("los textos quedan en IndexedDB del cel (llave = código)", idb.keys.length === 2 && idb.keys.every((k) => items.some((x) => x.k === k)));
    check("el texto del aviso está en el cel", idb.vals.some((v) => v.title === "Comida" && v.body === "Hora de comer"));
    check("estado activo", await page.evaluate(() => window.MedAvisos.activo()) === true);
    check("sin errores de CSP en app.html", !errores.some((m) => /Content[- ]Security[- ]Policy|viola/i.test(m)), errores.filter((m) => /Content/i.test(m)).join(" | "));
    globalThis.__ctxActivo = { ctx, page };
  }

  console.log("2. Cambiar medicina-avisos vuelve a subir (sola, unos segundos después)");
  {
    const { page } = globalThis.__ctxActivo;
    const antes = nube.subidas.length;
    await page.evaluate((L) => localStorage.setItem("medicina-avisos", JSON.stringify(L)), LISTA.slice(0, 3).concat([{ id: "a3", at: ahora + 10800e3, title: "Cena", body: "x", route: "calendario" }]));
    const subio = await espera(() => nube.subidas.length > antes, 15000);
    check("sube sola tras el cambio", subio);
    const ult = nube.subidas[nube.subidas.length - 1] || { p_items: [] };
    check("ahora suben 3 avisos", ult.p_items.length === 3, "items: " + ult.p_items.length);
    check("sigue sin texto en el cuerpo", !/Cena|Comida|Gimnasio/.test(JSON.stringify(ult)));
  }

  console.log("3. Sin cambios no sube");
  {
    const { page } = globalThis.__ctxActivo;
    const n = nube.subidas.length;
    const ok = await page.evaluate(() => window.MedAvisos.sube(false));
    await sleep(1500);
    check("sube(false) sin cambios no manda nada", nube.subidas.length === n && ok === true, "subidas " + n + " → " + nube.subidas.length);
    await page.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); });
    await sleep(800);
    check("volver a la app sin cambios no manda nada", nube.subidas.length === n);
  }

  console.log("4. Prueba de un aviso: sale en 60 s y sube forzado");
  {
    const { page } = globalThis.__ctxActivo;
    const n = nube.subidas.length;
    const ok = await page.evaluate(() => window.MedAvisos.prueba());
    check("prueba() devuelve true", ok === true);
    check("prueba sube forzado", nube.subidas.length === n + 1);
    const ult = nube.subidas[nube.subidas.length - 1] || { p_items: [] };
    const pr = ult.p_items.length ? ult.p_items.length : 0;
    check("la prueba va en la lista (4 avisos con ella)", pr === 4, "items: " + pr);
    const kPrueba = await page.evaluate(() => JSON.parse(localStorage.getItem("__medsync_av_pr") || "null"));
    check("el aviso de prueba queda pendiente con hora ≈ ahora+60 s", !!kPrueba && Math.abs(kPrueba.at - (Date.now() + 60000)) < 90000);
  }

  console.log("5. Apagar llama a borrar y limpia el cel");
  {
    const { ctx, page } = globalThis.__ctxActivo;
    await page.evaluate(() => window.MedAvisos.apagar());
    check("apagar llama a med_avisos_borrar", nube.borrados.length === 1);
    check("borrar manda el mismo secreto del aparato", nube.borrados.length === 1 && nube.borrados[0].p_a === secreto);
    check("apagado: activo() es false y no queda secreto", await page.evaluate(() => window.MedAvisos.activo() === false && !localStorage.getItem("__medsync_av_a")));
    const dbs = await page.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : []));
    check("apagar borra los textos del cel", !dbs.includes("med-avisos"), dbs.join());
    await ctx.close();
  }

  console.log("6. El aparato viejo (GitHub) sale de medicina-push-subs al activar desde la app");
  {
    const nube2 = { subidas: [], borrados: [] };
    const subs = JSON.stringify([{ id: "cel-viejo", sub: { endpoint: "https://viejo.test/x" } }, { id: "otro", sub: { endpoint: "https://otro.test/y" } }]);
    const { ctx, page, errores } = await nuevaPagina(browser, srv, { token: "ghp_" + "a".repeat(30), pushSubs: subs, pushdev: "cel-viejo" }, nube2);
    await page.click("#syncBtn");
    await page.waitForSelector("#syncDlg");
    const txt = await page.textContent("#syncDlg");
    check("muestra el aviso de cambio al sistema nuevo", /Los avisos por GitHub ya no son puntuales/.test(txt));
    await page.click('#syncDlg [data-a="push"]');
    await espera(() => page.evaluate(() => window.MedAvisos.activo()), 8000);
    const despues = await page.evaluate(() => ({ subs: localStorage.getItem("medicina-push-subs"), dev: localStorage.getItem("__medsync_pushdev") }));
    const lista = JSON.parse(despues.subs || "[]").map((x) => x.id);
    check("el aparato viejo salió de medicina-push-subs", !lista.includes("cel-viejo"), lista.join());
    check("el otro aparato se queda", lista.includes("otro"));
    check("se borró la marca pushdev", despues.dev === null);
    check("ya activo en el sistema nuevo", await page.evaluate(() => window.MedAvisos.activo()));
    const dentro = await page.textContent("#syncDlg");
    check("muestra «Avisos en este cel: activados»", /Avisos en este cel: activados/.test(dentro));
    check("sin paso del secreto MED_SYNC", !/MED_SYNC/.test(dentro));
    await page.click('#syncDlg [data-a="ptest"]');
    const msg = await espera(async () => (await page.textContent("#pushMsg")).length > 0, 5000);
    check("el botón de prueba muestra el mensaje de listo", msg && /Listo: cierra la app/.test(await page.textContent("#pushMsg")), msg ? await page.textContent("#pushMsg") : "sin mensaje");
    check("sin errores de CSP en app.html (activar con sync)", !errores.some((m) => /Content[- ]Security[- ]Policy|viola/i.test(m)), errores.filter((m) => /Content/i.test(m)).join(" | "));
    await ctx.close();
  }
}

/* ===== el manejador «push» de pwa/sw.js, en un vm con IndexedDB de mentira ===== */
async function pruebaSW() {
  console.log("7. sw.js: push busca el texto por código, con respaldo genérico y formato viejo");
  const fuente = fs.readFileSync(path.join(ROOT, "pwa", "sw.js"), "utf8");
  check("pwa/sw.js y site/sw.js son idénticos", fs.readFileSync(path.join(SITE, "sw.js"), "utf8") === fuente);
  const handlers = {}, mostrados = [], posteados = [];
  let datos = {}, modo = "ok";
  const idb = {
    open() {
      const r = {};
      const db = { objectStoreNames: { contains: () => true }, close() {}, transaction() { return { objectStore() { return { get(k) { const q = {}; setTimeout(() => { q.result = datos[k]; if (q.onsuccess) q.onsuccess(); }, 0); return q; } }; } }; } };
      if (modo !== "colgado") setTimeout(() => { r.result = db; if (r.onsuccess) r.onsuccess(); }, 0);
      return r;
    },
  };
  const self = {
    addEventListener(t, f) { handlers[t] = f; },
    registration: { scope: "http://localhost/", showNotification(t, o) { mostrados.push({ t, o }); return Promise.resolve(); } },
    clients: { matchAll: async () => [{ postMessage(m) { posteados.push(m); } }] },
  };
  const ctx = vm.createContext({ self, indexedDB: idb, setTimeout, Promise, JSON, Math, Date, Array, Object, String, Number, Set, Map, Error, TypeError, Uint8Array, TextEncoder, crypto: globalThis.crypto, location: { origin: "http://localhost", href: "http://localhost/sw.js" }, console });
  vm.runInContext(fuente, ctx);
  const push = async (d) => {
    mostrados.length = 0; posteados.length = 0;
    const espera2 = [];
    handlers.push({ data: { json: () => d, text: () => String(d) }, waitUntil(p) { espera2.push(p); } });
    await Promise.all(espera2);
    return mostrados[0];
  };

  datos = { CODIGO1: { title: "Comida", body: "A las 2", route: "examenes", id: "a1", at: 1 } };
  let n = await push({ k: "CODIGO1" });
  check("encuentra el texto por código", !!n && n.t === "Comida" && n.o.body === "A las 2", JSON.stringify(n && { t: n.t, b: n.o.body }));
  check("usa la ruta y el id del texto", !!n && n.o.data.route === "examenes" && n.o.tag === "a1" && n.o.renotify === true);
  check("avisa a las ventanas abiertas", posteados.some((m) => m.type === "med-aviso"));

  n = await push({ k: "NO-EXISTE" });
  check("si no encuentra el código, muestra el genérico", !!n && n.t === "Carrera de Medicina" && n.o.body === "Tienes un aviso. Toca para verlo.", JSON.stringify(n && { t: n.t, b: n.o.body }));

  n = await push({ id: "viejo1", title: "Examen", body: "Mañana", route: "calendario" });
  check("formato viejo {id,title,body,route} sigue funcionando", !!n && n.t === "Examen" && n.o.body === "Mañana" && n.o.tag === "viejo1" && n.o.data.route === "calendario");

  modo = "colgado";
  const t0 = Date.now();
  n = await push({ k: "LENTO" });
  const tard = Date.now() - t0;
  check("si la base no responde en 3 s, sale el genérico", !!n && n.t === "Carrera de Medicina" && tard < 4500, "tardó " + tard + " ms");
  modo = "ok";
}

(async () => {
  const srv = await servidor();
  const browser = await chromium.launch();
  try {
    await pruebasCliente(browser, srv);
  } finally {
    await browser.close();
    srv.close();
  }
  await pruebaSW();
  console.log(`\n${total - fails}/${total} pruebas bien`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
