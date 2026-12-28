#!/usr/bin/env node
// Pruebas de datos.src.js (guardia en equipo). Sin dependencias ni internet.
//   node tools-guardia/equipo/test.js
// Usa un servidor falso en memoria y un reloj inyectado: no espera tiempos reales.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

vm.runInThisContext(fs.readFileSync(path.join(__dirname, "datos.src.js"), "utf8"));
const G = globalThis.GuardiaDatos;
const URL_API = "https://guardia.test/api/g";
const T0 = Date.now();
const H = 3600000;

let total = 0, fallas = 0;
const revisar = (nombre, bien) => { total++; if (!bien) { fallas++; console.error("✗ " + nombre); } };
async function prueba(nombre, fn) {
  try { await fn(); } catch (err) { total++; fallas++; console.error("✗ " + nombre + ": " + (err && err.message)); }
}
// Serialización con claves ordenadas, para comparar estados.
const ser = (x) =>
  JSON.stringify(x, (k, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]]))
      : v
  );

// ---- generador determinista
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function estadoAleatorio(r) {
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  const ts = () => T0 - 500 + Math.floor(r() * 1000);
  const trip = (vals) => [pick(vals), ts(), pick(["ana", "luis", "x"])];
  const e = {
    v: 1,
    n: trip(["Guardia A", "Guardia B"]),
    ini: pick([T0, T0 + 500, T0 - 1000]),
    fin: [r() < 0.15 ? 1 : 0, ts(), pick(["ana", "luis", "x"])],
    t: {}, p: {}, c: {},
  };
  for (const id of ["t1aa", "t2bb", "t3cc", "t4dd"]) {
    if (r() < 0.7) {
      e.t[id] = {
        c: trip(["", "5", "6"]), q: trip(["BH", "Gasometría", "Cultivo"]),
        h: trip(["", "22:00", "02:00"]), u: trip([0, 1]), a: trip(["", "per1", "per2"]),
        x: trip([0, 1]), r: trip(["", "Hb 9"]), m: trip(["", "abdomen"]), b: trip([0, 1]),
        k: pick([T0, T0 + 5]),
      };
    }
  }
  for (const id of ["per1", "per2"]) if (r() < 0.6) e.p[id] = { n: trip(["Dra. Ana", "Dr. Luis"]) };
  for (const k of ["5", "6"]) if (r() < 0.6) e.c[k] = { g: trip(["", "estable", "vigilar", "grave"]), d: trip(["resumen", ""]), v: trip(["", "FC"]) };
  return e;
}

// ---- reloj con timers manuales
const microtareas = () => new Promise((res) => setTimeout(res, 2));
// El cifrado corre en hilos reales: el reloj falso espera a que no quede ninguno en curso antes de avanzar.
let cifrando = 0;
for (const m of ["importKey", "deriveBits", "deriveKey", "digest", "encrypt", "decrypt"]) {
  const s = globalThis.crypto.subtle, real = s[m].bind(s);
  Object.defineProperty(s, m, { configurable: true, value: (...x) => { cifrando++; return real(...x).finally(() => { cifrando--; }); } });
}
async function vaciar() {
  for (let quietas = 0; quietas < 3;) {
    await new Promise((r) => setImmediate(r));
    quietas = cifrando ? 0 : quietas + 1;
  }
  await microtareas();
}
function reloj() {
  let desfase = 0, seq = 0, cola = [];
  return {
    ahora: () => T0 + desfase,
    tiempo: {
      set(fn, ms) { const h = ++seq; cola.push({ h, at: desfase + ms, fn }); return h; },
      clear(h) { cola = cola.filter((x) => x.h !== h); },
    },
    async avanza(ms) {
      const fin = desfase + ms;
      for (;;) {
        await vaciar();
        cola.sort((a, b) => a.at - b.at || a.h - b.h);
        if (!cola.length || cola[0].at > fin) break;
        const t = cola.shift();
        desfase = Math.max(desfase, t.at);
        t.fn();
      }
      await vaciar();
      desfase = fin;
    },
  };
}

// ---- servidor falso con la API de api/g.js
function servidor() {
  const docs = new Map();
  const respuesta = (status, json) => ({ status, ok: status < 300, json: async () => ({ ...json, t: S.hora() }) });
  const S = {
    hora: () => Date.now(), gets: 0, urls: [], posts: 0, n409: 0, gate: null, abre: null,
    doc: (id) => docs.get(id),
    borra: (id) => docs.delete(id),
    retiene() { S.gate = new Promise((r) => (S.abre = r)); },
    suelta() { const a = S.abre; S.gate = null; if (a) a(); },
    cliente() {
      const c = { caido: false, fallaCon: 0 };
      c.fetch = async (url, op) => {
        if (c.caido) throw new TypeError("sin red");
        if (c.fallaCon) return respuesta(c.fallaCon, { error: "fallo" });
        return procesa(url, op);
      };
      return c;
    },
  };
  async function procesa(url, op) {
    const u = new URL(url);
    if (op.method === "GET") {
      S.gets++;
      S.urls.push(url);
      const doc = docs.get(u.searchParams.get("id"));
      if (!doc) return respuesta(404, { error: "no existe" });
      if (u.searchParams.get("e") === String(doc.e)) return respuesta(200, { e: doc.e, igual: 1 });
      return respuesta(200, { e: doc.e, d: doc.d });
    }
    S.posts++;
    const b = JSON.parse(op.body);
    const doc = docs.get(b.id);
    let res;
    if (b.nueva) {
      if (doc) { S.n409++; res = respuesta(409, { e: doc.e, d: doc.d }); }
      else { docs.set(b.id, { d: b.d, e: 1 }); res = respuesta(200, { e: 1 }); }
    } else if (!doc) {
      res = respuesta(404, { error: "no existe" });
    } else if (String(b.e) !== String(doc.e)) {
      S.n409++;
      res = respuesta(409, { e: doc.e, d: doc.d });
    } else {
      doc.d = b.d;
      doc.e++;
      res = respuesta(200, { e: doc.e });
    }
    if (S.gate) await S.gate;
    return res;
  }
  return S;
}

// Otra copia del módulo con su propio reloj, como en otro cel.
function modulo(ahora) {
  class Fecha extends Date { constructor(...a) { super(...(a.length ? a : [ahora()])); } static now() { return ahora(); } }
  const g = { crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, Date: Fecha, setTimeout, clearTimeout, Uint8Array };
  g.globalThis = g;
  require("vm").runInNewContext(require("fs").readFileSync(require("path").join(__dirname, "datos.src.js"), "utf8"), g);
  return g.GuardiaDatos;
}
function cliente(R, Z, sec, opc = {}) {
  const red = Z.cliente();
  if (!opc.ahora) Z.hora = R.ahora;
  const s = (opc.G || G).sincro({
    url: URL_API, secreto: sec, estado: opc.estado, nueva: !!opc.nueva, e: opc.e, ultimo: opc.ultimo,
    guarda: opc.guarda || (() => {}), avisa: () => {}, fetch: red.fetch, ahora: opc.ahora || R.ahora, tiempo: R.tiempo,
  });
  s.red = red;
  return s;
}
// Crea la guardia en el servidor falso y devuelve la copia que guardaría la app (estado, etag, última lectura).
async function creaGuardia(R, Z, sec) {
  const c = { est: G.vacio("Guardia 1", "ana", R.ahora()), e: null, ult: 0 };
  const A = cliente(R, Z, sec, {
    estado: c.est, nueva: true,
    guarda: (x, m) => { c.est = x; if (m.e != null) c.e = m.e; if (m.ultimo) c.ult = m.ultimo; },
  });
  A.arranca();
  await R.avanza(10000);
  A.para();
  return c;
}
// Lo que hay en el servidor, descifrado.
async function enServidor(Z, sec) {
  const k = await G.llaves(sec);
  const doc = Z.doc(k.id);
  return doc ? G.descifra(k.llave, k.id, doc.d) : null;
}

(async () => {
  // ---- junta: conmutativa, asociativa e idempotente (200 rondas)
  {
    const r = rng(7);
    let ok1 = true, ok2 = true, ok3 = true;
    for (let i = 0; i < 200; i++) {
      const a = estadoAleatorio(r), b = estadoAleatorio(r), c = estadoAleatorio(r);
      if (ser(G.junta(a, b)) !== ser(G.junta(b, a))) ok1 = false;
      if (ser(G.junta(G.junta(a, b), c)) !== ser(G.junta(a, G.junta(b, c)))) ok2 = false;
      if (ser(G.junta(a, a)) !== ser(G.junta(G.junta(a, a), a))) ok3 = false;
      if (ser(G.junta(G.junta(a, b), b)) !== ser(G.junta(a, b))) ok3 = false;
    }
    revisar("junta conmutativa (200 rondas)", ok1);
    revisar("junta asociativa (200 rondas)", ok2);
    revisar("junta idempotente (200 rondas)", ok3);
  }

  // ---- __proto__, tipos raros y ts futuro
  {
    const base = G.vacio("Base", "ana", T0);
    base.t.t1aa = { q: ["BH", T0, "ana"], k: T0 };
    const hostil = JSON.parse(
      '{"t":{"__proto__":{"q":["x",' + T0 + ',"a"]}},"c":{"__proto__":{"g":["grave",' + T0 + ',"a"]}},"p":null,"n":7,"ini":"x","fin":"1"}'
    );
    const r1 = G.junta(base, hostil);
    revisar("__proto__ no contamina Object.prototype", ({}).q === undefined && ({}).g === undefined);
    revisar("__proto__ en c queda como clave propia, no como prototipo", Object.prototype.hasOwnProperty.call(r1.c, "__proto__") && Object.getPrototypeOf(r1.c) === null);
    revisar("__proto__ en t se descarta", !Object.prototype.hasOwnProperty.call(r1.t, "__proto__"));
    revisar("tipos raros: n numérico y fin texto no cambian nada", r1.n[0] === "Base" && r1.fin[0] === 0);
    revisar("tipos raros: null y mapas no objeto", ser(G.junta(base, { t: null, c: 5, p: "x" })) === ser(G.junta(base, null)));
    const futuro = G.vacio("Futuro", "luis", T0);
    futuro.n = ["Hackeado", Date.now() + 25 * H, "luis"];
    revisar("ts a más de 24 h al futuro se descarta", G.junta(base, futuro).n[0] === "Base");
    const cerca = G.vacio("Lejano", "luis", T0);
    cerca.n = ["Lejano", Date.now() + 23 * H, "luis"];
    revisar("ts a 23 h al futuro se acepta", G.junta(base, cerca).n[0] === "Lejano");
    const nan = G.vacio("Nan", "luis", T0);
    nan.n = ["Nan", NaN, "luis"];
    nan.ini = "raro";
    revisar("ts NaN se descarta y ini raro se ignora", G.junta(base, nan).n[0] === "Base" && G.junta(base, nan).ini === T0);
  }

  // ---- cifrado
  await prueba("cifrado ida y vuelta, llave y id equivocados", async () => {
    const sec = G.nuevoSecreto();
    revisar("secreto de 22 caracteres base64url", /^[A-Za-z0-9_-]{22}$/.test(sec));
    const k = await G.llaves(sec);
    revisar("id de 32 hex", /^[0-9a-f]{32}$/.test(k.id));
    const otra = await G.llaves(G.nuevoSecreto());
    const e = G.vacio("Cifra", "ana", T0);
    G.tarea(e, "ana", { c: "5", q: "BH" });
    const d = await G.cifra(k.llave, k.id, e);
    revisar("cifrado ida y vuelta", ser(await G.descifra(k.llave, k.id, d)) === ser(e));
    revisar("el texto cifrado es base64url", /^[A-Za-z0-9_-]+$/.test(d));
    let mal = false;
    try { await G.descifra(otra.llave, k.id, d); } catch (err) { mal = true; }
    revisar("llave equivocada: descifra lanza", mal);
    mal = false;
    try { await G.descifra(k.llave, otra.id, d); } catch (err) { mal = true; }
    revisar("id distinto (datos adicionales): descifra lanza", mal);
  });

  // ---- secretoDe
  await prueba("secretoDe con texto de WhatsApp", async () => {
    const sec = G.nuevoSecreto();
    const link = "https://guardia-equipo.vercel.app/#g=" + sec;
    revisar("link con texto alrededor", G.secretoDe("Entra aquí: " + link + " ¡gracias!") === sec);
    revisar("link seguido de punto", G.secretoDe(link + ".") === sec);
    revisar("secreto solo", G.secretoDe(sec) === sec);
    revisar("secreto con espacios y salto", G.secretoDe("  " + sec + "\n") === sec);
    revisar("secreto corto dentro de #g=", G.secretoDe("#g=" + sec.slice(0, 10)) === null);
    revisar("secreto de 23 caracteres en link", G.secretoDe("https://x/#g=" + sec + "A") === null);
    revisar("otro fragmento (#k=) no sirve", G.secretoDe("https://x/#k=" + sec) === null);
    revisar("texto sin secreto", G.secretoDe("hola, llego a las 9") === null && G.secretoDe(null) === null);
  });

  // ---- normCama y textos
  revisar("normCama quita «cama» repetida y acentos", G.normCama("Cama  5") === "5" && G.normCama("cama cama 3") === "3" && G.normCama("Cámara") === "camara");
  revisar("normCama es idempotente", ["Cama 12B", "cama cama 3", "CAMA"].every((s) => G.normCama(G.normCama(s)) === G.normCama(s)));

  {
    const ini = new Date(2026, 11, 24, 21, 0).getTime();
    const e = G.vacio("Guardia lunes", "ana", ini);
    G.pon(e, "ana", ["p", "per1", "n"], "Dra. Ana");
    const t1 = G.tarea(e, "ana", { c: "5", q: "BH de control", h: "22:00", u: 1, a: "per1" });
    G.tarea(e, "ana", { c: "6", q: "Gasometría" });
    G.tarea(e, "ana", { q: "Llamar a Cirugía" });
    G.pon(e, "ana", ["c", "5", "g"], "vigilar");
    G.pon(e, "ana", ["c", "5", "d"], "Post-op 2 días");
    G.pon(e, "ana", ["c", "5", "v"], "Diuresis");
    const t2 = lista2(e, "Gasometría");
    revisar("textoLista: exacto", G.textoLista(e) ===
      "*Pendientes de Guardia lunes*\n\n*Sin asignar*\n□ Cama 6: Gasometría\n□ Sin cama: Llamar a Cirugía\n\n*Dra. Ana*\n□ Cama 5: BH de control (22:00) URGENTE");
    G.pon(e, "ana", ["t", t2, "r"], "pH 7.31");
    G.pon(e, "ana", ["t", t2, "x"], 1);
    revisar("textoEntrega: exacto", G.textoEntrega(e, "24/12/2026") ===
      "*Entrega de Guardia lunes* · 24/12/2026\n\nCama 5 · Vigilar\nPost-op 2 días\nVigilar: Diuresis\nPendiente: BH de control\n\nCama 6\nHecho: Gasometría (pH 7.31)\n\nPendientes sin cama\n- Llamar a Cirugía");
    revisar("textoEntrega: orden natural (2 antes que 10)", (() => {
      const x = G.vacio("N", "ana", ini);
      G.tarea(x, "ana", { c: "10", q: "Diez" });
      G.tarea(x, "ana", { c: "2", q: "Dos" });
      const s = G.textoEntrega(x);
      return s.indexOf("Cama 2") < s.indexOf("Cama 10");
    })());
    revisar("textoEntrega sin nada", G.textoEntrega(G.vacio("X", "ana", ini)) === "Sin pendientes registrados.");
    revisar("textoLista sin pendientes", G.textoLista(G.vacio("X", "ana", ini)) === "*Pendientes de X*\n\nSin pendientes.");
  }
  function lista2(e, q) { return G.lista(e).find((t) => t.q === q).id; }

  // ---- orden de lista cruzando medianoche
  {
    const ini = new Date(2026, 11, 24, 21, 0).getTime();
    const e = G.vacio("G", "ana", ini);
    G.tarea(e, "ana", { c: "1", q: "A 01:00", h: "01:00" });
    const idB = G.tarea(e, "ana", { c: "2", q: "B 23:30", h: "23:30" });
    G.tarea(e, "ana", { c: "3", q: "C 22:00", h: "22:00" });
    G.tarea(e, "ana", { c: "4", q: "D sin hora" });
    G.tarea(e, "ana", { c: "5", q: "E urgente", h: "02:30", u: 1 });
    const orden = () => G.lista(e).map((t) => t.q).join(" | ");
    revisar("lista: urgente, luego 22:00, 23:30, 01:00 y sin hora al final",
      orden() === "E urgente | C 22:00 | B 23:30 | A 01:00 | D sin hora");
    G.pon(e, "ana", ["t", idB, "x"], 1);
    revisar("lista: hechas al final, la más reciente primero",
      orden() === "E urgente | C 22:00 | A 01:00 | D sin hora | B 23:30");
  }

  // ---- fin, caducidad y mezcla de fin
  {
    const a = G.vacio("F", "ana", T0);
    G.tarea(a, "ana", { c: "5", q: "BH" });
    G.pon(a, "ana", ["c", "5", "g"], "grave");
    const b = G.vacio("F", "luis", T0);
    G.pon(b, "luis", ["fin"], 1);
    const j = G.junta(a, b);
    revisar("fin=1 vacía t, c y p, y conserva n, ini y fin", Object.keys(j.t).length === 0 && Object.keys(j.c).length === 0 && j.fin[0] === 1 && j.ini === T0 && j.n[0] === "F");
    const otro = G.junta(j, G.junta(b, a));
    revisar("fin=1 no se reabre al juntar con copias viejas", otro.fin[0] === 1 && Object.keys(otro.t).length === 0);
    revisar("caduca: 72 h desde ini", !G.caduca({ ini: T0 }, T0 + 71 * H) && G.caduca({ ini: T0 }, T0 + 72 * H));
  }

  // ---- sincronización con servidor falso
  await prueba("3 clientes concurrentes terminan con el mismo estado", async () => {
    const R = reloj(), Z = servidor();
    const sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Guardia 1", "ana", R.ahora()), nueva: true });
    const B = cliente(R, Z, sec, { estado: G.vacio("Guardia 1", "luis", R.ahora()) });
    const C = cliente(R, Z, sec, { estado: G.vacio("Guardia 1", "cel", R.ahora()) });
    A.arranca(); B.arranca(); C.arranca();
    A.cambia((e) => { G.tarea(e, "ana", { c: "5", q: "BH de control", h: "22:00" }); });
    B.cambia((e) => { G.tarea(e, "luis", { c: "6", q: "Gasometría", u: 1 }); });
    C.cambia((e) => { G.pon(e, "cel", ["p", "per1", "n"], "Dra. Ana"); G.tarea(e, "cel", { c: "7", q: "Cultivo" }); });
    await R.avanza(90000);
    const sa = ser(A.estado), sb = ser(B.estado), sc = ser(C.estado);
    revisar("3 clientes: mismo estado", sa === sb && sb === sc);
    const srv = await enServidor(Z, sec);
    revisar("3 clientes: el servidor tiene lo mismo", srv !== null && ser(srv) === sa);
    revisar("3 clientes: 3 tareas y la persona", Object.keys(A.estado.t).length === 3 && Object.keys(A.estado.p).length === 1);
    revisar("3 clientes: hubo conflictos (409) y se resolvieron", Z.n409 > 0);
    revisar("3 clientes: todos al día y sin cambios pendientes",
      [A, B, C].every((s) => s.info().estatus === "al-dia" && !s.info().sucio));
    [A, B, C].forEach((s) => s.para());
  });

  await prueba("sin red y luego reconexión sin perder nada", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Red", "ana", R.ahora()), nueva: true });
    A.arranca();
    await R.avanza(5000);
    A.red.caido = true;
    A.cambia((e) => { G.tarea(e, "ana", { c: "1", q: "Uno" }); });
    A.cambia((e) => { G.tarea(e, "ana", { c: "2", q: "Dos" }); });
    await R.avanza(3 * 60000);
    revisar("sin red: estatus sin-red", A.info().estatus === "sin-red");
    revisar("sin red: se conserva lo local", Object.keys(A.estado.t).length === 2);
    A.red.caido = false;
    await R.avanza(2 * 60000);
    const srv = await enServidor(Z, sec);
    revisar("reconexión: el servidor recibe todo", srv && Object.keys(srv.t).length === 2);
    revisar("reconexión: vuelve a al-dia", A.info().estatus === "al-dia" && !A.info().sucio);
    A.para();
  });

  await prueba("error 503 muestra «llena»", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Llena", "ana", R.ahora()), nueva: true });
    A.arranca();
    await R.avanza(2000);
    A.red.fallaCon = 503;
    A.cambia((e) => { G.tarea(e, "ana", { c: "1", q: "X" }); });
    await R.avanza(20000);
    revisar("503: estatus llena", A.info().estatus === "llena");
    A.red.fallaCon = 0;
    await R.avanza(11 * 60000);
    revisar("503 resuelto: al-dia", A.info().estatus === "al-dia");
    A.para();
  });

  await prueba("cambio hecho durante un envío no se pierde", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Envío", "ana", R.ahora()), nueva: true });
    A.arranca();
    Z.retiene();
    A.cambia((e) => { G.tarea(e, "ana", { c: "1", q: "Uno" }); });
    await R.avanza(1500);
    revisar("durante envío: estatus enviando", A.info().estatus === "enviando");
    A.cambia((e) => { G.tarea(e, "ana", { c: "2", q: "Dos" }); });
    Z.suelta();
    await R.avanza(30000);
    const srv = await enServidor(Z, sec);
    revisar("cambio durante envío llega al servidor", srv && Object.keys(srv.t).length === 2);
    revisar("cambio durante envío: sin pendientes", !A.info().sucio);
    A.para();
  });

  await prueba("fin borra t, c y p en todos los aparatos", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Cierre", "ana", R.ahora()), nueva: true });
    const B = cliente(R, Z, sec, { estado: G.vacio("Cierre", "luis", R.ahora()) });
    const C = cliente(R, Z, sec, { estado: G.vacio("Cierre", "cel", R.ahora()) });
    [A, B, C].forEach((s) => s.arranca());
    A.cambia((e) => { G.tarea(e, "ana", { c: "5", q: "BH" }); G.pon(e, "ana", ["c", "5", "g"], "estable"); });
    await R.avanza(40000);
    C.red.caido = true;
    C.cambia((e) => { G.tarea(e, "cel", { c: "9", q: "Sin enviar" }); });
    B.cambia((e) => { G.pon(e, "luis", ["fin"], 1); });
    await R.avanza(40000);
    C.red.caido = false;
    await R.avanza(90000);
    const vacioEn = (s) => Object.keys(s.estado.t).length === 0 && Object.keys(s.estado.c).length === 0 && Object.keys(s.estado.p).length === 0;
    revisar("fin: los tres aparatos quedan cerrados", [A, B, C].every((s) => s.info().estatus === "cerrada"));
    revisar("fin: los tres aparatos vacían t, c y p", [A, B, C].every(vacioEn));
    const srv = await enServidor(Z, sec);
    revisar("fin: el servidor queda vacío y con fin=1", srv && srv.fin[0] === 1 && Object.keys(srv.t).length === 0 && srv.n[0] === "Cierre");
    [A, B, C].forEach((s) => s.para());
  });

  await prueba("caducidad: vacía este aparato, no toca el servidor y deja de consultar", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Vieja", "ana", R.ahora()), nueva: true });
    A.arranca();
    A.cambia((e) => { G.tarea(e, "ana", { c: "5", q: "Pendiente viejo" }); });
    await R.avanza(5000);
    const envios = Z.posts;
    await R.avanza(73 * H);
    revisar("caducada: estatus cerrada", A.info().estatus === "cerrada");
    revisar("caducada: local vacío", Object.keys(A.estado.t).length === 0);
    revisar("caducada: no manda nada", Z.posts === envios);
    const lecturas = Z.gets;
    await R.avanza(10 * 60000);
    revisar("caducada: deja de consultar", Z.gets === lecturas);
    A.para();
  });

  await prueba("cel con la hora mal: ni borra ni pisa la guardia de los demás", async () => {
    for (const mal of [365 * 24 * H, -365 * 24 * H, 30 * H]) {
      const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
      const reLoco = () => R.ahora() + mal;
      const GA = modulo(R.ahora), GB = modulo(reLoco);
      const A = cliente(R, Z, sec, { G: GA, estado: GA.vacio("Hora", "ana", R.ahora()), nueva: true });
      A.arranca();
      A.cambia((e) => { GA.tarea(e, "ana", { c: "5", q: "BH" }); });
      await R.avanza(5000);
      const B = cliente(R, Z, sec, { G: GB, estado: GB.vacio("", "luis", reLoco()), ahora: reLoco });
      B.arranca();
      await R.avanza(5000);
      B.cambia((e) => { GB.tarea(e, "luis", { c: "6", q: "EGO" }); });
      await R.avanza(30000);
      const srv = await enServidor(Z, sec);
      revisar("hora mal " + mal / H + " h: siguen las dos tareas", srv && Object.keys(srv.t).length === 2 && srv.fin[0] === 0);
      revisar("hora mal " + mal / H + " h: los dos ven lo mismo", G.lista(A.estado).length === 2 && G.lista(B.estado).length === 2 && B.info().estatus === "al-dia");
      A.cambia((e) => { GA.pon(e, "ana", ["t", Object.keys(e.t)[0], "x"], 1); });
      await R.avanza(30000);
      revisar("hora mal " + mal / H + " h: el cambio siguiente gana", G.lista(B.estado).some((x) => x.x === 1));
      A.para(); B.para();
    }
  });

  await prueba("borrar no deja crecer la lista y 150 vivas es el tope", async () => {
    const st = G.vacio("Tope", "ana");
    for (let i = 0; i < 400; i++) { const id = G.tarea(st, "ana", { c: "1", q: "x".repeat(160) }); G.pon(st, "ana", ["t", id, "b"], 1); }
    for (let i = 0; i < 150; i++) G.tarea(st, "ana", { c: "12345678901234", q: "x".repeat(160) });
    let lleno = false;
    try { G.tarea(st, "ana", { q: "otra" }); } catch (x) { lleno = true; }
    revisar("tope de 150 tareas vivas", lleno);
    const k = await G.llaves(G.nuevoSecreto());
    revisar("150 vivas y 400 borradas caben en 120 000", (await G.cifra(k.llave, k.id, st)).length < 119000);
  });

  await prueba("cuadro: vacío, mitad y lleno", async () => {
    const e = G.vacio("Cuadro", "ana", T0), id = G.tarea(e, "ana", { c: "5", q: "BH" });
    G.tarea(e, "ana", { c: "5", q: "EGO" });
    const de = (st) => G.lista(st).find((t) => t.id === id);
    revisar("nace vacío", G.cuadro(de(e)) === 0);
    const viejo = JSON.parse(ser(e));
    for (const t of Object.values(viejo.t)) delete t.s;
    revisar("lista de una versión anterior, sin el campo, es vacío", G.cuadro(de(viejo)) === 0);
    G.ponCuadro(viejo, "luis", id, 1);
    revisar("versión anterior: se puede mandar", G.cuadro(de(viejo)) === 1);
    G.ponCuadro(e, "luis", id, 1);
    revisar("mitad: ya se mandó, sigue pendiente y dice quién", G.cuadro(de(e)) === 1 && !de(e).x && de(e).sa === "luis" && G.marcador(e).total === 0);
    revisar("WhatsApp: mitad con su cuadro y en palabras", G.textoLista(e).includes("◪ Cama 5: BH - falta resultado") && G.textoLista(e).includes("□ Cama 5: EGO"));
    revisar("entrega: lo mandado va aparte de lo pendiente", /Pendiente: EGO\nFalta resultado: BH/.test(G.textoEntrega(e, "24/12/2026")));
    const a = JSON.parse(ser(e)), b = JSON.parse(ser(e));
    G.ponCuadro(a, "ana", id, 2); G.ponCuadro(b, "luis", id, 1);
    revisar("lleno gana al juntar con quien no lo cambió", G.cuadro(de(G.junta(a, b))) === 2 && ser(G.junta(a, b)) === ser(G.junta(b, a)));
    revisar("juntar con una versión que no conoce el campo no lo borra", G.cuadro(de(G.junta(e, viejo))) >= 1);
    const ts = JSON.stringify(a.t[id]);
    G.ponCuadro(a, "ana", id, 2);
    revisar("repetir el mismo estado no escribe nada", JSON.stringify(a.t[id]) === ts);
    G.ponCuadro(a, "ana", id, 0);
    revisar("vaciar quita las dos marcas", G.cuadro(de(a)) === 0 && a.t[id].s[0] === 0);
    const H = 3600000, now = Date.now(), base = { x: 1, u: 0, r: "", h: new Date(now - 3 * H).toTimeString().slice(0, 5), ht: now - 4 * H, xt: now };
    revisar("mandado a tiempo cuenta aunque el resultado tarde", G.puntos({ ...base, st: now - 3 * H }) === 15 && G.puntos({ ...base, st: 0 }) === 10);
  });

  await prueba("marcador: puntos, lugares, premios y cierre", async () => {
    const H = 3600000, now = Date.now(), e = G.vacio("Marca", "ana1", now - 8 * H);
    for (const [id, n] of [["ana1", "Ana"], ["luis", "Luis"], ["eva1", "Eva"]]) G.pon(e, id, ["p", id, "n"], n);
    const hace = (h, d) => {
      const id = G.tarea(e, d.por || "ana1", { c: "5", q: "Dato secreto", u: d.u, a: d.a });
      const t = e.t[id];
      for (const f of Object.keys(t)) if (Array.isArray(t[f])) t[f][1] = now - (h + 1) * H;
      if (d.hora) { const z = new Date(now - h * H + d.hora * 60000); t.h = [String(z.getHours()).padStart(2, "0") + ":" + String(z.getMinutes()).padStart(2, "0"), now - (h + 1) * H, "ana1"]; }
      if (d.r) t.r[0] = d.r;
      if (d.x) t.x = [1, now - h * H, d.x];
      return id;
    };
    hace(6, { a: "ana1", x: "ana1", u: 1, r: "9" });      // 10 + 5 + 2
    hace(5, { a: "ana1", x: "luis", u: 1 });               // 15 para Ana, aunque la marcó Luis
    hace(4, { x: "luis", hora: 30 });                      // sin dueño: 10 + 5 a tiempo para Luis
    hace(3, { a: "luis", x: "luis", hora: -40 });          // tarde: 10
    hace(2, { a: "luis" });
    const m = G.marcador(e), de = (id) => m.filas.find((f) => f.id === id);
    revisar("puntos de quien la tomó o la marcó", de("ana1").pts === 32 && de("luis").pts === 25 && de("eva1").pts === 0);
    revisar("lugares y último lugar", de("ana1").l === 1 && de("luis").l === 2 && de("eva1").cafe === 1 && !de("luis").cafe);
    revisar("a tiempo solo con hora cumplida", de("luis").p === 1);
    revisar("premio de urgentes", m.premios.some((x) => x.k === "codigo" && x.id === "ana1" && x.v === 2));
    revisar("total y pendientes", m.total === 4 && m.pend === 1 && m.lat.length === 4 && m.lat[0][0] === 120 && m.filas[m.lat[0][1]].id === "ana1");
    G.pon(e, "eva1", ["p", "eva1", "j"], 1);
    const m2 = G.marcador(e);
    revisar("quien no juega no paga el café", m2.filas[2].id === "eva1" && m2.filas[2].cafe === 0 && m2.filas[1].cafe === 1);
    const otra = JSON.parse(JSON.stringify(e));
    G.pon(e, "ana1", ["fin"], 1);
    const j = G.junta(otra, e);
    revisar("al terminar queda el marcador y nada más", j.z && j.z[0].total === 4 && !Object.keys(j.t).length && !Object.keys(j.p).length && !JSON.stringify(j).includes("secreto"));
    revisar("junta igual en los dos sentidos", JSON.stringify(G.junta(e, otra).z) === JSON.stringify(j.z));
    revisar("sin terminar, un marcador ajeno se ignora", !G.junta({ ...otra, z: j.z }, otra).z);
    const malo = G.marcadorLimpio({ filas: [{ id: "__proto__" }, { id: "abcd", n: 5, pts: "x", h: Infinity }], premios: [{ k: "constructor", id: "abcd", v: 1 }], lat: [[5, 1], [Infinity, 0], [1e9, 0], "x"], dur: 6e5 });
    revisar("marcador ajeno se limpia", malo.filas.length === 1 && malo.filas[0].pts === 0 && !malo.premios.length && JSON.stringify(malo.lat) === "[[5,0],[10,-1]]");
    const L = (...x) => x.map((q) => [q, 0]);
    revisar("hora más pesada", JSON.stringify(G.pico(L(0, 10, 200, 210, 220, 259, 260, 400))) === '{"d":200,"n":4}' && G.pico(L(1, 2)) === null && G.pico([]) === null);
    revisar("texto para el grupo", /Ana: 32 puntos \(2 hechos\)/.test(G.textoMarcador(m, true)) && /Eva paga el café/.test(G.textoMarcador(m, true)));
    const solo = G.vacio("Solo", "ana1"); G.pon(solo, "ana1", ["p", "ana1", "n"], "Ana");
    revisar("una sola persona: sin último lugar ni premios", !G.marcador(solo).filas[0].cafe && !G.marcador(solo).premios.length);
  });

  await prueba("borrado en servidor: se recrea con el cambio", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Borrada", "ana", R.ahora()), nueva: true });
    A.arranca();
    A.cambia((e) => { G.tarea(e, "ana", { c: "1", q: "Antes" }); });
    await R.avanza(30000);
    const k = await G.llaves(sec);
    Z.borra(k.id);
    await R.avanza(90000);
    revisar("borrada: estatus no-existe", A.info().estatus === "no-existe");
    A.cambia((e) => { G.tarea(e, "ana", { c: "2", q: "Después" }); });
    await R.avanza(30000);
    const srv = await enServidor(Z, sec);
    revisar("borrada: vuelve a existir con el cambio nuevo", srv && Object.values(srv.t).some((t) => t.q[0] === "Después"));
    A.para();
  });

  await prueba("cliente sin ver la pantalla no consulta", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const A = cliente(R, Z, sec, { estado: G.vacio("Oculta", "ana", R.ahora()), nueva: true });
    A.arranca();
    await R.avanza(5000);
    A.visible(false);
    const g0 = Z.gets;
    await R.avanza(3 * 60000);
    revisar("pantalla apagada: sin consultas", Z.gets === g0);
    A.para();
  });

  // ---- recargas: no leer de inmediato si se leyó hace poco (ritmo de 8 s)
  await prueba("recarga con e y ultimo de hace 1 s: no pide hasta 8 s y luego pide con &e=", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const c = await creaGuardia(R, Z, sec);
    const g0 = Z.gets;
    const B = cliente(R, Z, sec, { estado: c.est, e: c.e, ultimo: R.ahora() - 1000 });
    B.arranca();
    await R.avanza(6900); // 7,9 s desde la última lectura
    revisar("recarga: no pide antes de 8 s", Z.gets === g0);
    await R.avanza(200); // 8,1 s
    revisar("recarga: pide a los 8 s, con &e=", Z.gets === g0 + 1 && Z.urls[Z.urls.length - 1].includes("&e="));
    B.para();
  });

  await prueba("30 recargas seguidas (cada 1 s) hacen como mucho 5 lecturas", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const c = await creaGuardia(R, Z, sec);
    const g0 = Z.gets;
    // cada recarga es una copia nueva que recuerda lo que guardó la anterior
    for (let k = 0; k < 30; k++) {
      const r = cliente(R, Z, sec, {
        estado: c.est, e: c.e, ultimo: c.ult,
        guarda: (x, m) => { c.est = x; if (m.e != null) c.e = m.e; if (m.ultimo) c.ult = m.ultimo; },
      });
      r.arranca();
      await R.avanza(1000);
      r.para();
    }
    const lecturas = Z.gets - g0;
    revisar("30 recargas: como mucho 5 lecturas", lecturas <= 5);
    revisar("30 recargas: alguna lee cuando pasan 8 s", lecturas >= 1);
  });

  await prueba("con ultimo de hace 2 min lee de inmediato", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const c = await creaGuardia(R, Z, sec);
    const g0 = Z.gets;
    const B = cliente(R, Z, sec, { estado: c.est, e: c.e, ultimo: R.ahora() - 2 * 60000 });
    B.arranca();
    await R.avanza(500);
    revisar("ultimo de hace 2 min: lee de inmediato", Z.gets === g0 + 1);
    B.para();
  });

  await prueba("sin e lee de inmediato", async () => {
    const R = reloj(), Z = servidor(), sec = G.nuevoSecreto();
    const c = await creaGuardia(R, Z, sec);
    const g0 = Z.gets;
    const B = cliente(R, Z, sec, { estado: c.est, ultimo: R.ahora() - 1000 });
    B.arranca();
    await R.avanza(500);
    revisar("sin e: lee de inmediato", Z.gets === g0 + 1);
    B.para();
  });

  console.log(`${total - fallas}/${total} pruebas bien: junta, cifrado, lista, textos y sincro`);
  process.exit(fallas ? 1 : 0);
})();
