// Pruebas de la revisión por defecto: «Depuración» (site/estudio.js, depurar) y «Tarjetas repetidas» (site/anki/srs.js, repDec/repAll).
// Las funciones se leen de los archivos reales (no son copias): se extraen del código fuente y se ejecutan en un contexto aislado.
// Uso: node tools-dev/test-revision-anki.js   (sin internet ni dependencias)
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const SITE = path.join(__dirname, "..", "site");
const leer = (...r) => fs.readFileSync(path.join(SITE, ...r), "utf8");

/* ===== aparato de mentira: localStorage propio ===== */
function storage(init) {
  const data = new Map(Object.entries(init || {}));
  return {
    get length() { return data.size; },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem(k, v) { data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    _data: data,
  };
}

/* ===== depuración: funciones reales de estudio.js (depurar, depDec, get/set/J) ===== */
const ESTUDIO = leer("estudio.js");
function extraerDepurar() {
  const i = ESTUDIO.indexOf("  function depurar(D){");
  const fin = ESTUDIO.indexOf("\n  /* tus decisiones", i);
  if (i < 0 || fin < 0) throw new Error("No encontré depurar en estudio.js");
  const lineas = (re) => { const m = ESTUDIO.match(re); if (!m) throw new Error("Falta " + re); return m[0]; };
  return [lineas(/  const get=.*\n/), lineas(/  const J=.*\n/), lineas(/  const depDec=.*\n/), ESTUDIO.slice(i, fin), ""].join("\n");
}
const DEPURAR_SRC = extraerDepurar();
/* corre depurar(D) sobre las tarjetas; regresa el banco resultante (BANK.c sin las retiradas, BANK.depN) */
function depurar(D, cartas, dec) {
  const ctx = { localStorage: storage(dec ? { "carrera-depuracion-dec": JSON.stringify({ v: 1, d: dec }) } : {}), console };
  ctx.BANK = { c: cartas.map((c) => Object.assign({}, c)) };
  ctx.__D = D;
  vm.createContext(ctx);
  vm.runInContext(DEPURAR_SRC + "\ndepurar(__D);", ctx);
  return ctx.BANK;
}
/* el id de cada tarjeta (almacén|llave) lo calcula el mismo depurar: se captura con un «E» que anota las llaves que pide */
function idsDe(cartas) {
  const pedidas = [];
  depurar({ e: new Proxy({}, { get: (_, k) => { if (typeof k === "string") pedidas.push(k); return undefined; } }) }, cartas, {});
  return pedidas;
}

/* ===== repetidas: funciones reales de srs.js ===== */
const SRS_SRC = leer("anki", "srs.js");
/* carga srs.js (con un DOM de mentira) con un mapa de repetidas; regresa SRS ya cargado (o al momento, con «sinEsperar») */
async function srs(mapa, guardado, sinEsperar) {
  const ctx = {
    localStorage: storage(guardado || {}), console, URL,
    location: { href: "http://localhost/anki/srs.js" },
    fetch: () => Promise.resolve({ ok: true, json: async () => JSON.parse(JSON.stringify(mapa)) }),
    navigator: { userAgent: "prueba" }, matchMedia: () => ({ matches: false }),
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, setInterval() {},
    CustomEvent: function () {},
  };
  ctx.document = {
    currentScript: null, documentElement: { dataset: {} }, body: { dataset: {}, appendChild() {} }, head: { appendChild() {} },
    addEventListener() {}, removeEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {} }), activeElement: null,
  };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(SRS_SRC, ctx);
  if (!sinEsperar) await ctx.SRS.repLoad();
  return sinEsperar ? { SRS: ctx.SRS, cargado: ctx.SRS.repLoad() } : ctx.SRS;
}
const DEC = (d) => JSON.stringify({ v: 1, d });

let fails = 0, total = 0;
function check(name, cond, info) { total++; if (cond) console.log("  ✓ " + name); else { fails++; console.log("  ✗ " + name + (info ? "  → " + info : "")); } }

/* grupo base del mapa: dos tarjetas de guía que hoy no están agrupadas con nada */
const BASE = { n: { grupos: 1, tarjetas: 2, copias: 1, pendientes: 1 }, t: [], g: [[["repaso", "r1"], ["mazoX", "k2"]]] };
const CON_DEFECTO = (s, m) => Object.assign({}, BASE, { d: { "p:1": { s, o: "p", m } } });
const NUEVOS = [["repaso", "r2"], ["mazoY", "k9"]];

(async () => {
  console.log("1. Tarjetas repetidas: sin «d» en el mapa todo se comporta como antes");
  {
    const S = await srs(BASE, {});
    check("repDec vacío sin decisiones", Object.keys(S.repDec()).length === 0);
    const A = S.repAll();
    check("el grupo del mapa se mantiene", A.g.length === 1 && A.m.get("repaso|r1") === 0 && A.m.get("mazoX|k2") === 0);
    const S2 = await srs(BASE, { "carrera-repetidas-dec": DEC({ "p:2": { s: "si", o: "p", m: NUEVOS } }) });
    check("una decisión tuya «si» sigue agrupando sin «d»", S2.repAll().m.get("repaso|r2") === S2.repAll().m.get("mazoY|k9") && S2.repAll().m.get("repaso|r2") != null);
  }

  console.log("2. Tarjetas repetidas: un «si» por defecto agrupa y sincroniza en repAll");
  {
    const S = await srs(CON_DEFECTO("si", NUEVOS), {});
    check("repDec trae el valor por defecto", S.repDec()["p:1"] && S.repDec()["p:1"].s === "si");
    const A = S.repAll();
    check("las dos tarjetas quedan en el mismo grupo", A.m.get("repaso|r2") != null && A.m.get("repaso|r2") === A.m.get("mazoY|k9"));
    const st = S.repasoStore();
    const n = { q: 2, s: 0, e: 2500, i: 6, n: 3, l: 0, d: Date.now() + 864e5, u: Date.now(), nw: 0 };
    st.put("r2", Object.assign({}, n));
    S.repSync(st, "r2", Object.assign({}, n));
    check("contestar una sincroniza la otra del grupo", S.deckStore("mazoY").get("k9") && S.deckStore("mazoY").get("k9").e === 2500);
  }

  console.log("3. Tarjetas repetidas: la decisión del usuario gana");
  {
    const S = await srs(CON_DEFECTO("si", NUEVOS), { "carrera-repetidas-dec": DEC({ "p:1": { s: "no", o: "p", m: NUEVOS, t: 1 } }) });
    check("tu «no» gana sobre el «si» por defecto", S.repDec()["p:1"].s === "no");
    check("«no» no agrupa", S.repAll().m.get("repaso|r2") == null);
  }
  {
    const S = await srs(CON_DEFECTO("si", NUEVOS), { "carrera-repetidas-dec": DEC({ "p:1": { s: "x", t: 1 } }) });
    check("s:\"x\" devuelve la original: sin grupo nuevo", S.repAll().m.get("repaso|r2") == null && S.repAll().g.length === 1);
  }
  {
    const S = await srs(CON_DEFECTO("no", NUEVOS), {});
    check("un «no» por defecto no agrupa", S.repAll().m.get("repaso|r2") == null);
    check("un «no» por defecto queda en repDec", S.repDec()["p:1"].s === "no");
  }
  {
    const { SRS: S, cargado } = await srs(CON_DEFECTO("si", NUEVOS), {}, true);
    const antes = S.repAll();
    check("antes de cargar el mapa no hay grupo por defecto", antes.m.get("repaso|r2") == null);
    await cargado;
    check("al cargar el mapa se recalcula y ya agrupa", S.repAll().m.get("repaso|r2") != null && S.repAll().m.get("repaso|r2") === S.repAll().m.get("mazoY|k9"));
  }
  {
    const ctx = await srs(BASE, {});
    check("sin defecto ni decisión: no hay grupos extra", ctx.repAll().g.length === 1);
  }

  console.log("4. Depuración: los valores por defecto del registro se aplican");
  {
    const cartas = [
      { id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" },
      { id: "r2", gid: "g1", src: "guia", f: "Pregunta B", b: "Respuesta B" },
      { id: "r3", gid: "g1", src: "guia", f: "Pregunta C", b: "Respuesta C" },
    ];
    const [a, b, c] = ["repaso|r1", "repaso|r2", "repaso|r3"];
    const B = depurar({ m: { [a]: { s: "retirar" }, [b]: { s: "bien" } } }, cartas, null);
    check("«retirar» por defecto quita la tarjeta", B.c.length === 2 && !B.c.some((x) => x.id === "r1"));
    check("«bien» por defecto la deja tal cual", B.c.some((x) => x.id === "r2" && x.f === "Pregunta B" && !x.dep));
    check("depN cuenta las retiradas", B.depN === 1);
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({ m: { "repaso|r1": { s: "retirar" } } }, cartas, { "repaso|r1": { s: "bien" } });
    check("tu «bien» gana sobre el «retirar» por defecto", B.c.length === 1);
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({ m: { "repaso|r1": { s: "retirar" } } }, cartas, { "repaso|r1": { s: "x" } });
    check("s:\"x\" devuelve la tarjeta original (no se retira)", B.c.length === 1 && B.c[0].f === "Pregunta A" && !B.c[0].dep);
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({ m: { "repaso|r1": { s: "editar", e: ["Pregunta A corregida", null] } } }, cartas, {});
    check("«editar» por defecto cambia el frente y marca dep", B.c[0].f === "Pregunta A corregida" && B.c[0].b === "Respuesta A" && B.c[0].dep === 1);
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({ m: { "repaso|r1": { s: "editar", e: ["X", "Y"] } } }, cartas, { "repaso|r1": { s: "editar", e: ["Mía", null] } });
    check("tu corrección gana sobre la de los datos", B.c[0].f === "Mía" && B.c[0].b === "Respuesta A");
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({}, cartas, {});
    check("sin «m» todo se comporta como antes", B.c.length === 1 && B.c[0].f === "Pregunta A" && !B.c[0].dep && B.depN === 0);
  }
  {
    const cartas = [{ id: "r1", gid: "g1", src: "guia", f: "Pregunta A", b: "Respuesta A" }];
    const B = depurar({ m: {} }, cartas, null);
    check("«m» vacío equivale a no traer nada", B.c.length === 1 && !B.c[0].dep);
  }
  console.log("5. Depuración: las tarjetas de Anki conservan su avance (c.k0)");
  {
    const cartas = [{ id: "x", gid: "anki-MazoA", src: "anki", f: "Frente Anki", b: "Reverso Anki" }];
    const [id] = idsDe(cartas);
    check("se obtiene la llave real de la tarjeta de Anki", typeof id === "string" && id.startsWith("MazoA|"), id);
    const B = depurar({ m: { [id]: { s: "editar", e: ["Frente nuevo", null] } } }, cartas, {});
    check("«editar» por defecto cambia el frente de la tarjeta de Anki", B.c.length === 1 && B.c[0].f === "Frente nuevo");
    check("«editar» por defecto asigna c.k0 (avance ligado al texto original)", typeof B.c[0].k0 === "string" && B.c[0].k0.length > 0);
    const conK0 = [Object.assign({}, cartas[0], { k0: "orig" })];
    const B2 = depurar({ m: { [id]: { s: "editar", e: ["Frente nuevo", null] } } }, conK0, {});
    check("si ya tenía c.k0, se conserva", B2.c[0].k0 === "orig");
    const B3 = depurar({ m: { [id]: { s: "retirar" } } }, cartas, {});
    check("«retirar» por defecto quita la tarjeta de Anki", B3.c.length === 0 && B3.depN === 1);
  }

  console.log(`\n${total - fails}/${total} pruebas bien`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
