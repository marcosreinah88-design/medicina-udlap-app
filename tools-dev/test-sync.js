// Pruebas de la sincronización (site/sync.js) con dos aparatos de mentira y un GitHub de mentira.
// Uso: node tools-dev/test-sync.js   (sin internet ni dependencias)
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "..", "site", "sync.js"), "utf8");
const API = "https://api.prueba";

/* ===== GitHub de mentira: gists con historial ===== */
function server() {
  const gists = {}; let n = 0, v = 0;
  const copy = (g) => JSON.parse(JSON.stringify(g));
  const view = (g) => ({ id: g.id, description: g.description, files: Object.fromEntries(Object.entries(g.files).map(([k, f]) => [k, { content: f.content, truncated: false }])), history: g.history.map((h) => ({ version: h.version })) });
  async function handle(url, opt) {
    const u = new URL(url), m = (opt.method || "GET").toUpperCase(), parts = u.pathname.split("/").filter(Boolean);
    const body = opt.body ? JSON.parse(opt.body) : null;
    const ok = (o, st = 200) => ({ ok: true, status: st, json: async () => o });
    if (parts[0] !== "gists") return { ok: false, status: 404, json: async () => ({}) };
    if (parts.length === 1 && m === "GET") return ok(Object.values(gists).map(view));
    if (parts.length === 1 && m === "POST") {
      const id = "g" + ++n, ver = "v" + ++v, files = {};
      for (const k in body.files) files[k] = { content: body.files[k].content };
      gists[id] = { id, description: body.description, files, history: [{ version: ver, files: copy(files) }] };
      return ok(view(gists[id]), 201);
    }
    const g = gists[parts[1]]; if (!g) return { ok: false, status: 404, json: async () => ({}) };
    if (parts.length === 3 && m === "GET") { const h = g.history.find((x) => x.version === parts[2]); return ok(view(Object.assign({}, g, { files: h.files }))); }
    if (m === "GET") return ok(view(g));
    if (m === "PATCH") {
      for (const k in body.files) g.files[k] = { content: body.files[k].content };
      g.history.unshift({ version: "v" + ++v, files: copy(g.files) });
      return ok(view(g));
    }
    if (m === "DELETE") { delete gists[parts[1]]; return { ok: true, status: 204, json: async () => ({}) }; }
    return { ok: false, status: 400, json: async () => ({}) };
  }
  return { gists, handle, patches: () => Object.values(gists).reduce((a, g) => a + g.history.length - 1, 0) };
}

/* ===== un aparato: su propio localStorage (con tope opcional) y su copia de sync.js ===== */
function device(srv, token, cap = Infinity) {
  const data = new Map();
  const ls = {
    get length() { return data.size; },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem(k, v) {
      v = String(v); let size = 0;
      for (const [a, b] of data) if (a !== k) size += a.length + b.length;
      if (size + k.length + v.length > cap) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
      data.set(k, v);
    },
    removeItem: (k) => data.delete(k),
  };
  ls.setItem("__medsync_token", token);
  /* sessionStorage: solo de esta pestaña, nunca se sincroniza */
  const ses = new Map();
  const ss = { getItem: (k) => (ses.has(k) ? ses.get(k) : null), setItem: (k, v) => ses.set(k, String(v)), removeItem: (k) => ses.delete(k) };
  const win = { sessionStorage: ss,
    __MEDSYNC_API: API, localStorage: ls, location: { protocol: "http:", hostname: "localhost", href: "http://localhost/", hash: "" },
    document: { readyState: "loading", hidden: false, getElementById: () => null, createElement: () => ({ style: {}, querySelector: () => ({}) }), body: { appendChild() {} }, head: { appendChild() {} } },
    navigator: { onLine: true, userAgent: "prueba" },
    addEventListener() {}, dispatchEvent() {}, setTimeout() {}, setInterval() {}, matchMedia: () => ({ matches: false }),
    fetch: (url, opt) => srv.handle(url, opt || {}),
    crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, Uint8Array, StorageEvent: function () {}, Date, JSON, Math, Object, Set, Map, Array, String, Error, Promise, Number, isFinite,
  };
  win.window = win; win.self = win;
  vm.createContext(win);
  vm.runInContext(SRC, win);
  return { ls, ss, data, run: (manual, force) => win.__medSyncRun(manual, force), merge: (k, l, r) => win.__medMerge(k, l, r) };
}

let fails = 0, total = 0;
function check(name, cond, info) { total++; if (cond) console.log("  ✓ " + name); else { fails++; console.log("  ✗ " + name + (info ? "  → " + info : "")); } }

(async () => {
  console.log("1. Dos aparatos con la misma clave se juntan");
  {
    const s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem("carrera-notas", "de A"); await A.run(true);
    B.ls.setItem("carrera-plan", "de B"); await B.run(true); await A.run(true);
    check("A recibe lo de B", A.ls.getItem("carrera-plan") === "de B");
    check("B recibe lo de A", B.ls.getItem("carrera-notas") === "de A");
    A.ls.removeItem("carrera-notas"); await A.run(true); await B.run(true);
    check("un borrado de verdad sí llega al otro aparato", B.ls.getItem("carrera-notas") === null);
  }

  console.log("2. Sin espacio: no se pierde nada de lo que no cupo");
  {
    const s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem("carrera-examenes", "parcial 1"); await A.run(true);
    B.ls.setItem("carrera-tarjetas", "x".repeat(5000)); await B.run(true);
    // C: aparato nuevo con espacio justo para lo suyo, no para lo grande que llega
    const C = device(s, "ghp_misma", 2000);
    C.ls.setItem("carrera-mio", "de C"); await C.run(true);
    check("C no guardó la base como si tuviera todo", !C.ls.getItem("__medsync_base2") || !JSON.parse(C.ls.getItem("__medsync_base2"))["carrera-tarjetas"]);
    await C.run(true); await C.run(true);
    await A.run(true); await B.run(true);
    check("lo grande sigue en el otro aparato", B.ls.getItem("carrera-tarjetas") === "x".repeat(5000));
    check("lo grande sigue en A", A.ls.getItem("carrera-tarjetas") === "x".repeat(5000));
    check("los exámenes siguen en B", B.ls.getItem("carrera-examenes") === "parcial 1");
  }

  console.log("2b. Sin espacio con la base guardada: un cambio del otro aparato que no cupo no se revierte");
  {
    const s = server(), A = device(s, "ghp_misma"), C = device(s, "ghp_misma", 7000);
    A.ls.setItem("carrera-a", "a"); A.ls.setItem("carrera-z", "z".repeat(3000)); await A.run(true); await C.run(true);
    check("C tiene lo de A", C.ls.getItem("carrera-z") === "z".repeat(3000));
    // en A: una cosa crece mucho y otra se achica (eso libera espacio en C justo después del fallo)
    A.ls.setItem("carrera-a", "a".repeat(2600)); A.ls.setItem("carrera-z", "z"); await A.run(true);
    await C.run(true); await C.run(true); await C.run(true); await A.run(true);
    check("el cambio de A no se revirtió", A.ls.getItem("carrera-a") === "a".repeat(2600));
  }

  console.log("3. Otra clave: no pisa la copia del otro aparato");
  {
    const s = server(), A = device(s, "ghp_vieja"), B = device(s, "ghp_nueva");
    A.ls.setItem("carrera-examenes", "de A"); await A.run(true);
    const g = Object.values(s.gists)[0], antes = g.files["medicina-udlap.json"].content, n0 = s.patches();
    B.ls.setItem("carrera-plan", "de B"); await B.run(true); await B.run(true);
    check("B no reemplazó la copia cifrada de A", g.files["medicina-udlap.json"].content === antes && s.patches() === n0);
    await A.run(true);
    check("A sigue sincronizando normal", A.ls.getItem("carrera-examenes") === "de A" && g.files["medicina-udlap.json"].content !== null);
    await B.run(true, true);
    check("«Usar lo de este aparato» sí reemplaza la copia", g.files["medicina-udlap.json"].content !== antes);
    A.ls.setItem("__medsync_token", "ghp_nueva"); A.ls.removeItem("__medsync_base2"); await A.run(true);
    check("A con la clave nueva junta lo suyo y lo de B", A.ls.getItem("carrera-plan") === "de B" && A.ls.getItem("carrera-examenes") === "de A");
    await B.run(true);
    check("B recibe lo de A", B.ls.getItem("carrera-examenes") === "de A");
  }

  console.log("4. Banco de casos del entrenador: por pregunta gana la más reciente; simulacros por id, los 30 más recientes");
  {
    const s = server(), A = device(s, "ghp_misma");
    const L = JSON.stringify({ v: 1, r: { q1: { u: 100, n: 1, ok: 0 }, q2: { u: 300, n: 1, ok: 1 } }, s: [{ id: "a1", u: 10 }] });
    const R = JSON.stringify({ v: 1, r: { q1: { u: 200, n: 2, ok: 1 }, q3: { u: 50, n: 1, ok: 0 } }, s: [{ id: "b1", u: 20 }] });
    const m = JSON.parse(A.merge("carrera-banco-casos", L, R));
    check("q1: gana la respuesta con u más reciente (la de B)", m.r.q1.u === 200 && m.r.q1.ok === 1);
    check("q2 y q3 se conservan", m.r.q2 && m.r.q2.u === 300 && m.r.q3 && m.r.q3.u === 50);
    check("simulacros de los dos aparatos, por id", m.s.map((x) => x.id).join() === "a1,b1");
    const many = (p, n) => Array.from({ length: n }, (_, i) => ({ id: p + i, u: i + 1 }));
    const M = JSON.parse(A.merge("carrera-banco-casos", JSON.stringify({ v: 1, r: {}, s: many("a", 25) }), JSON.stringify({ v: 1, r: {}, s: many("b", 25) })));
    check("simulacros: se quedan 30", M.s.length === 30);
    check("simulacros: ordenados por u y con los más recientes", M.s[0].u === 11 && M.s[29].u === 25 && M.s.every((x, i, a) => !i || a[i - 1].u <= x.u));
    const plan = (t, d) => JSON.stringify({ d, rep: [], nue: [], t });
    check("plan de simulacros: gana el más reciente (t), completo", A.merge("carrera-plan-casos", plan(5, "2026-12-23"), plan(9, "2026-12-23")) === plan(9, "2026-12-23"));
    check("plan de simulacros: el local también gana si es más reciente", A.merge("carrera-plan-casos", plan(9, "2026-12-23"), plan(5, "2026-12-23")) === plan(9, "2026-12-23"));
  }

  console.log("5. Simulacro a medias no viaja; el banco sí se junta entre aparatos");
  {
    const s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem("carrera-banco-casos-sim", JSON.stringify({ x: "a medias" }));
    A.ls.setItem("carrera-banco-casos", JSON.stringify({ v: 1, r: { q1: { u: 100, n: 1, ok: 0 } }, s: [] }));
    await A.run(true);
    await B.run(true);
    check("el simulacro a medias no llega al otro aparato", B.ls.getItem("carrera-banco-casos-sim") === null);
    check("el banco de casos sí llega", B.ls.getItem("carrera-banco-casos") !== null && JSON.parse(B.ls.getItem("carrera-banco-casos")).r.q1.u === 100);
    B.ls.setItem("carrera-banco-casos", JSON.stringify({ v: 1, r: { q1: { u: 100, n: 1, ok: 0 }, q2: { u: 400, n: 1, ok: 1 } }, s: [] }));
    await B.run(true); await A.run(true);
    check("A recibe la pregunta nueva de B", JSON.parse(A.ls.getItem("carrera-banco-casos")).r.q2.u === 400);
  }

  console.log("6. Banco de imágenes: contestado en los dos aparatos, gana la respuesta más reciente");
  {
    const K = "carrera-banco-imagenes", s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem(K, JSON.stringify({ v: 1, r: { fa: { u: 10, n: 1, ok: 0 } } })); await A.run(true); await B.run(true);
    A.ls.setItem(K, JSON.stringify({ v: 1, r: { fa: { u: 20, n: 3, ok: 0 }, wpw: { u: 20, n: 1, ok: 1 } } }));
    B.ls.setItem(K, JSON.stringify({ v: 1, r: { fa: { u: 30, n: 2, ok: 1 }, tv: { u: 25, n: 1, ok: 0 } } }));
    await A.run(true); await B.run(true); await A.run(true);
    const a = JSON.parse(A.ls.getItem(K)).r, b = JSON.parse(B.ls.getItem(K)).r;
    check("la repetida queda completa con la más reciente", a.fa.u === 30 && a.fa.ok === 1 && a.fa.n === 2);
    check("se juntan las de los dos", !!a.wpw && !!a.tv && !!b.wpw && !!b.tv);
  }

  console.log("7. Algoritmos: rutas recorridas en los dos aparatos, gana la más reciente");
  {
    const K = "carrera-algoritmos", s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem(K, JSON.stringify({ v: 1, r: { "car-tep/1": { u: 10, n: 1, ok: 0 } }, m: {} })); await A.run(true); await B.run(true);
    A.ls.setItem(K, JSON.stringify({ v: 1, r: { "car-tep/1": { u: 20, n: 2, ok: 0 }, "car-tep/2": { u: 20, n: 1, ok: 1 } }, m: { "car-tep": { u: 21, p: 70 } } }));
    B.ls.setItem(K, JSON.stringify({ v: 1, r: { "car-tep/1": { u: 30, n: 2, ok: 1 }, "gin-hta/1": { u: 25, n: 1, ok: 0 } }, m: { "gin-hta": { u: 22, p: 90 } } }));
    await A.run(true); await B.run(true); await A.run(true);
    const a = JSON.parse(A.ls.getItem(K)), b = JSON.parse(B.ls.getItem(K));
    check("la ruta repetida queda con la más reciente", a.r["car-tep/1"].u === 30 && b.r["car-tep/1"].ok === 1);
    check("se juntan las rutas y los mapas de los dos", [a, b].every((x) => x.r["car-tep/2"] && x.r["gin-hta/1"] && x.m["car-tep"] && x.m["gin-hta"]));
  }

  console.log("8. Notas de guardia: se juntan por motivo, gana la más reciente, un borrado no revive y f igual");
  {
    const K = "carrera-guardia-mias", s = server(), A = device(s, "ghp_misma"), B = device(s, "ghp_misma");
    A.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "nota A", u: 10 } }, f: { t: "f-A", u: 10 } })); await A.run(true); await B.run(true);
    A.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "nota A", u: 10 }, fiebre: { t: "fiebre de A", u: 20 } }, f: { t: "f-A", u: 10 } }));
    B.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "dolor editado en B", u: 30 }, tos: { t: "tos de B", u: 25 } }, f: { t: "f-B", u: 40 } }));
    await A.run(true); await B.run(true); await A.run(true);
    const a = JSON.parse(A.ls.getItem(K)), b = JSON.parse(B.ls.getItem(K));
    check("motivos distintos de dos aparatos se juntan (fiebre de A, tos de B)", [a, b].every((x) => x.m.fiebre && x.m.tos));
    check("mismo motivo: gana la más reciente (dolor de B)", a.m.dolor.t === "dolor editado en B" && b.m.dolor.u === 30);
    check("f: gana el de u mayor (f-B) en los dos", a.f.t === "f-B" && b.f.t === "f-B");

    const s2 = server(), C = device(s2, "ghp_x"), D = device(s2, "ghp_x");
    C.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "texto", u: 10 } }, f: { t: "", u: 0 } })); await C.run(true); await D.run(true);
    C.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "", u: 50 } }, f: { t: "", u: 0 } })); await C.run(true);
    D.ls.setItem(K, JSON.stringify({ v: 1, m: { dolor: { t: "texto", u: 10 }, tos: { t: "tos de D", u: 60 } }, f: { t: "", u: 0 } }));
    await D.run(true); await C.run(true); await D.run(true);
    check("borrado (t vacío con u mayor) no revive en ningún aparato", JSON.parse(D.ls.getItem(K)).m.dolor.t === "" && JSON.parse(C.ls.getItem(K)).m.dolor.t === "");
    check("lo que sí se agregó en D llega a C", JSON.parse(C.ls.getItem(K)).m.tos.t === "tos de D");

    const M = JSON.parse(A.merge(K, JSON.stringify({ v: 1, m: { x: { t: "a", u: 1 } } }), JSON.stringify({ v: 1, f: { t: "b", u: 2 } })));
    check("tolera que falte m o f en uno de los lados", !!M.m.x && M.f.t === "b");

    const G = device(server(), "ghp_g");
    G.ss.setItem("guardia-sesion", JSON.stringify({ x: 1 }));
    G.ls.setItem("carrera-mio", "x"); await G.run(true); await G.run(true);
    check("guardia-sesion (sessionStorage) no entra a la sincronización", G.ls.getItem("guardia-sesion") === null && G.ss.getItem("guardia-sesion") !== null);

    /* «guardia-equipo» (lista de pendientes del equipo): ni viaja a otro aparato ni se borra al sincronizar */
    const s3 = server(), E1 = device(s3, "ghp_e"), E2 = device(s3, "ghp_e");
    E1.ls.setItem("guardia-equipo", "mia"); E1.ls.setItem("carrera-mio", "x");
    await E1.run(true); await E2.run(true); await E1.run(true);
    check("guardia-equipo no viaja a otro aparato (sí llega carrera-mio)", E2.ls.getItem("guardia-equipo") === null && E2.ls.getItem("carrera-mio") === "x");
    check("guardia-equipo no se borra al sincronizar", E1.ls.getItem("guardia-equipo") === "mia");
    E2.ls.setItem("guardia-equipo", "otra"); await E2.run(true); await E1.run(true); await E2.run(true);
    check("guardia-equipo de otro aparato no pisa ni borra la de este", E1.ls.getItem("guardia-equipo") === "mia" && E2.ls.getItem("guardia-equipo") === "otra");
  }

  console.log(`\n${total - fails}/${total} pruebas bien`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
