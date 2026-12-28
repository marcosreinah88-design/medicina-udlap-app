// Guardia en equipo: datos, mezcla, cifrado y sincronización. Sin DOM.
// Expone globalThis.GuardiaDatos. Ver LEEME.md de esta carpeta.
(function () {
  "use strict";

  const C = globalThis.crypto;
  const te = new TextEncoder();
  const td = new TextDecoder();
  const DIA = 86400000;
  const VIVAS_MAX = 150; // tareas sin borrar por guardia: con esto la lista cifrada cabe en el servidor

  // Reloj corregido con la hora del servidor: un cel con la hora mal no gana, no pierde ni caduca la guardia.
  let desfase = 0;
  const hoy = () => Date.now() + desfase;
  const RE_SECRETO = /^[A-Za-z0-9_-]{22}$/;
  const RE_ID = /^[a-z0-9]{4,16}$/;
  const RE_MOTIVO = /^[a-z0-9-]{2,40}$/;
  const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
  const ESTADOS = ["", "estable", "vigilar", "grave"];
  const LIM = { cama: 14, q: 160, r: 160, d: 200, v: 200, nombre: 24, guardia: 40 };

  // ---- utilidades

  const nulo = () => Object.create(null);
  const tiene = (o, k) => o !== null && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  // JSON con claves ordenadas: sirve para comparar estados sin depender del orden de inserción.
  const ser = (x) =>
    JSON.stringify(x, (k, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]]))
        : v
    );

  function b64u(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function deB64u(s) {
    const std = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(std.padEnd(Math.ceil(std.length / 4) * 4, "="));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const hex = (bytes) => Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
  function azar(n, abc) {
    const b = C.getRandomValues(new Uint8Array(n));
    return Array.from(b, (x) => abc[x % abc.length]).join("");
  }

  function texto(v, max) {
    if (typeof v !== "string") return undefined;
    return v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max).trim();
  }
  // Cama sin «cama» inicial, en minúsculas y sin acentos. Idempotente.
  function normCama(s) {
    if (typeof s !== "string") return "";
    let x = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    while (/^cama\b/.test(x)) x = x.replace(/^cama\b\s*/, "");
    return x.slice(0, LIM.cama).trim();
  }

  // Validadores por campo. Devuelven el valor limpio o undefined si no sirve.
  const V = {
    nombre: (v) => texto(v, LIM.guardia),
    pnombre: (v) => texto(v, LIM.nombre),
    cama: (v) => (typeof v === "string" ? normCama(v) : undefined),
    bit: (v) => (v === 0 || v === 1 ? v : undefined),
    hora: (v) => (v === "" || (typeof v === "string" && RE_HORA.test(v)) ? v : undefined),
    id: (v) => (v === "" || (typeof v === "string" && RE_ID.test(v)) ? v : undefined),
    motivo: (v) => (v === "" || (typeof v === "string" && RE_MOTIVO.test(v)) ? v : undefined),
    estado: (v) => (ESTADOS.includes(v) ? v : undefined),
    q: (v) => texto(v, LIM.q),
    r: (v) => texto(v, LIM.r),
    d: (v) => texto(v, LIM.d),
    v: (v) => texto(v, LIM.d),
  };
  const CAMPOS_T = { c: V.cama, q: V.q, h: V.hora, u: V.bit, a: V.id, x: V.bit, s: V.bit, r: V.r, m: V.motivo, b: V.bit }; // s = 1: ya se mandó, falta el resultado
  const CAMPOS_P = { n: V.pnombre, j: V.bit }; // j = 1: no juega en el marcador
  const CAMPOS_C = { g: V.estado, d: V.d, v: V.v };

  // Triplete [valor, ts, autor] de datos ajenos. Descarta ts no finito o > 24 h al futuro.
  function campo(f, valida) {
    if (!Array.isArray(f) || f.length < 3) return null;
    const [val, ts, autor] = f;
    if (typeof ts !== "number" || !Number.isFinite(ts) || ts > hoy() + DIA) return null;
    if (typeof autor !== "string") return null;
    const v = valida(val);
    if (v === undefined) return null;
    return [v, ts, autor.slice(0, 40)];
  }
  // Registro (t, p o c) limpio, o null si no le queda ningún campo válido.
  function registro(src, campos) {
    if (!src || typeof src !== "object") return null;
    const r = nulo();
    let algo = false;
    for (const f of Object.keys(campos)) {
      const c = campo(src[f], campos[f]);
      if (c) { r[f] = c; algo = true; }
    }
    return algo ? r : null;
  }

  // Orden total para resolver un campo: gana ts mayor; empate, autor mayor; último desempate, valor.
  // Con porValor (fin) gana el 1: una guardia terminada no vuelve a abrirse.
  function cmpTrip(x, y, porValor) {
    if (porValor && x[0] !== y[0]) return x[0] < y[0] ? -1 : 1;
    if (x[1] !== y[1]) return x[1] < y[1] ? -1 : 1;
    if (x[2] !== y[2]) return x[2] < y[2] ? -1 : 1;
    return cmp(JSON.stringify(x[0]), JSON.stringify(y[0]));
  }
  const gana = (x, y, porValor) => (!x ? y : !y ? x : cmpTrip(x, y, porValor) >= 0 ? x : y);
  const minimo = (x, y) => (x === undefined ? y : y === undefined ? x : Math.min(x, y));
  const unionClaves = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();

  function fusionaRegistro(x, y, campos) {
    if (!x) return y || null;
    if (!y) return x;
    const r = nulo();
    for (const f of Object.keys(campos)) {
      const g = gana(x[f], y[f], f === "b");
      if (g) r[f] = g;
    }
    const k = minimo(x.k, y.k);
    if (k !== undefined) r.k = k;
    return Object.keys(r).length ? r : null;
  }

  // Una tarea borrada no vuelve: solo queda su marca, para que la lista no crezca.
  function poda(rec) {
    if (!rec.b || rec.b[0] !== 1) return rec;
    const r = nulo();
    r.b = rec.b;
    return r;
  }

  // Marcador final (lo que queda al terminar): solo apodos y conteos. Nada de camas ni tareas.
  const PREMIOS_K = ["codigo", "reloj", "buho", "rayo", "nota", "dedo"];
  function marcadorLimpio(m) {
    if (!m || typeof m !== "object" || !Array.isArray(m.filas)) return undefined;
    const num = (x, max) => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(max, Math.round(x))) : 0);
    const filas = [], lugar = new Map(); // lugar: posición original → posición ya limpia
    for (const [i, f] of m.filas.slice(0, 60).entries()) {
      if (!f || typeof f !== "object" || typeof f.id !== "string" || !RE_ID.test(f.id)) continue;
      lugar.set(i, filas.length);
      filas.push({
        id: f.id, n: texto(f.n, LIM.nombre) || "Sin nombre", pts: num(f.pts, 99999), h: num(f.h, 999), u: num(f.u, 999),
        p: num(f.p, 999), pend: num(f.pend, 999), l: num(f.l, 99), cafe: f.cafe ? 1 : 0, j: f.j ? 1 : 0,
      });
    }
    const premios = [];
    for (const x of Array.isArray(m.premios) ? m.premios.slice(0, 12) : []) {
      if (x && PREMIOS_K.includes(x.k) && filas.some((f) => f.id === x.id)) premios.push({ k: x.k, id: x.id, v: num(x.v, 9999) });
    }
    const dur = num(m.dur, 10 * DIA), lat = [];
    for (const x of Array.isArray(m.lat) ? m.lat.slice(0, VIVAS_MAX) : []) {
      if (Array.isArray(x) && Number.isFinite(x[0])) lat.push([num(x[0], Math.floor(dur / 60000)), lugar.has(x[1]) ? lugar.get(x[1]) : -1]);
    }
    lat.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { ini: num(m.ini, 1e14), n: texto(m.n, LIM.guardia) || "", total: num(m.total, 9999), pend: num(m.pend, 9999), dur, filas, premios, lat };
  }

  // Deja un estado de datos ajenos en forma segura. Tolera null, tipos raros y __proto__.
  function limpia(e) {
    if (e === null || typeof e !== "object") e = {};
    const r = { t: nulo(), p: nulo(), c: nulo() };
    if (typeof e.ini === "number" && Number.isFinite(e.ini) && e.ini > hoy() - 10 * DIA && e.ini < hoy() + DIA) r.ini = e.ini;
    const n = campo(e.n, V.nombre);
    if (n) r.n = n;
    const fin = campo(e.fin, V.bit);
    if (fin) r.fin = fin;
    const z = fin && fin[0] === 1 ? campo(e.z, marcadorLimpio) : null;
    if (z) r.z = z;
    if (e.t && typeof e.t === "object") {
      for (const id of Object.keys(e.t)) {
        if (!RE_ID.test(id)) continue;
        const src = e.t[id];
        const rec = registro(src, CAMPOS_T);
        if (!rec || !(rec.q || rec.b)) continue;
        if (typeof src.k === "number" && Number.isFinite(src.k)) rec.k = src.k;
        r.t[id] = poda(rec);
      }
    }
    if (e.p && typeof e.p === "object") {
      for (const id of Object.keys(e.p)) {
        if (!RE_ID.test(id)) continue;
        const rec = registro(e.p[id], CAMPOS_P);
        if (rec) r.p[id] = rec;
      }
    }
    if (e.c && typeof e.c === "object") {
      for (const k0 of Object.keys(e.c)) {
        const k = normCama(k0);
        if (!k) continue;
        const rec = registro(e.c[k0], CAMPOS_C);
        if (rec) r.c[k] = fusionaRegistro(r.c[k], rec, CAMPOS_C);
      }
    }
    return r;
  }

  // ---- secreto y cifrado

  function nuevoSecreto() {
    return b64u(C.getRandomValues(new Uint8Array(16)));
  }

  // Saca el secreto de un link (…/#g=XXXX, con texto alrededor) o de un secreto solo.
  function secretoDe(texto0) {
    if (typeof texto0 !== "string") return null;
    const m = /#g=([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/.exec(texto0);
    if (m) return m[1];
    const s = texto0.trim();
    return RE_SECRETO.test(s) ? s : null;
  }

  // Deriva del secreto la clave de escritura (w), el id público y la llave AES-GCM.
  async function llaves(secreto) {
    if (typeof secreto !== "string" || !RE_SECRETO.test(secreto)) throw new Error("secreto no válido");
    const raw = deB64u(secreto);
    const base = await C.subtle.importKey("raw", raw, "HKDF", false, ["deriveBits", "deriveKey"]);
    const salt = te.encode("guardia-equipo/v1");
    const idBits = await C.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt, info: te.encode("escribe") }, base, 128
    );
    const llave = await C.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt, info: te.encode("llave") },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
    // El id que ve el servidor es el resumen de la clave de escritura: con el id se lee, pero no se escribe.
    const escribe = new Uint8Array(idBits);
    const id = hex(new Uint8Array(await C.subtle.digest("SHA-256", escribe)).slice(0, 16));
    return { id, llave, w: hex(escribe) };
  }

  // iv(12) + ct en base64url. El id va como datos adicionales: otra guardia no descifra.
  async function cifra(llave, id, estado) {
    const iv = C.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(
      await C.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(id) }, llave, te.encode(JSON.stringify(estado)))
    );
    const out = new Uint8Array(12 + ct.length);
    out.set(iv, 0);
    out.set(ct, 12);
    return b64u(out);
  }
  async function descifra(llave, id, d) {
    if (typeof d !== "string" || !/^[A-Za-z0-9_-]+$/.test(d)) throw new Error("formato no válido");
    const bytes = deB64u(d);
    if (bytes.length < 29) throw new Error("texto demasiado corto");
    const pt = await C.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.slice(0, 12), additionalData: te.encode(id) }, llave, bytes.slice(12)
    );
    return JSON.parse(td.decode(pt));
  }

  // ---- estado

  function vacio(nombre, autor, ahora) {
    const a = String(autor || "").slice(0, 40);
    const t = Number.isFinite(ahora) ? ahora : hoy();
    return { v: 1, n: [texto(nombre, LIM.guardia) || "", t, a], ini: t, fin: [0, t, a], t: nulo(), p: nulo(), c: nulo() };
  }

  function junta(a, b) {
    const A = limpia(a), B = limpia(b);
    const r = { v: 1 };
    const n = gana(A.n, B.n, false);
    if (n) r.n = n;
    const fin = gana(A.fin, B.fin, true);
    if (fin) r.fin = fin;
    const inis = [A.ini, B.ini].filter((x) => x !== undefined);
    r.ini = inis.length ? Math.min(...inis) : hoy();
    r.t = nulo(); r.p = nulo(); r.c = nulo();
    // Guardia terminada: no queda nada de tareas, camas ni personas; solo el marcador final.
    if (fin && fin[0] === 1) {
      const z = gana(A.z, B.z, false);
      if (z) r.z = z;
    }
    if (!(fin && fin[0] === 1)) {
      for (const id of unionClaves(A.t, B.t)) {
        const rec = fusionaRegistro(A.t[id], B.t[id], CAMPOS_T);
        if (rec) r.t[id] = poda(rec);
      }
      for (const id of unionClaves(A.p, B.p)) {
        const rec = fusionaRegistro(A.p[id], B.p[id], CAMPOS_P);
        if (rec) r.p[id] = rec;
      }
      for (const k of unionClaves(A.c, B.c)) {
        const rec = fusionaRegistro(A.c[k], B.c[k], CAMPOS_C);
        if (rec) r.c[k] = rec;
      }
    }
    return r;
  }

  // Mayor ts visto en el estado (para que un cambio nuevo siempre gane).
  function maxTs(e) {
    let m = 0;
    const mira = (x) => { if (Array.isArray(x) && typeof x[1] === "number" && x[1] > m) m = x[1]; };
    mira(e.n); mira(e.fin);
    for (const id of Object.keys(e.t || {})) for (const f of Object.keys(e.t[id])) mira(e.t[id][f]);
    for (const id of Object.keys(e.p || {})) for (const f of Object.keys(e.p[id])) mira(e.p[id][f]);
    for (const k of Object.keys(e.c || {})) for (const f of Object.keys(e.c[k])) mira(e.c[k][f]);
    return m;
  }
  const tsNuevo = (e) => Math.max(hoy(), maxTs(e) + 1);

  // Cambia un campo. ruta: ["t",id,campo] | ["p",id,"n"] | ["c",cama,campo] | ["n"] | ["fin"]
  function pon(e, autor, ruta, valor) {
    const ts = tsNuevo(e);
    const a = String(autor || "").slice(0, 40);
    let dest, clave, valida;
    if (ruta[0] === "t") {
      if (!tiene(e.t, ruta[1])) throw new Error("no existe la tarea");
      dest = e.t[ruta[1]]; clave = ruta[2]; valida = CAMPOS_T[clave];
    } else if (ruta[0] === "p") {
      if (!RE_ID.test(ruta[1])) throw new Error("id de persona no válido");
      if (!tiene(e.p, ruta[1])) e.p[ruta[1]] = nulo();
      dest = e.p[ruta[1]]; clave = ruta[2]; valida = CAMPOS_P[clave];
    } else if (ruta[0] === "c") {
      const cama = normCama(ruta[1]);
      if (!cama) throw new Error("cama no válida");
      if (!tiene(e.c, cama)) e.c[cama] = nulo();
      dest = e.c[cama]; clave = ruta[2]; valida = CAMPOS_C[clave];
    } else if (ruta[0] === "n" && ruta.length === 1) {
      dest = e; clave = "n"; valida = V.nombre;
    } else if (ruta[0] === "fin" && ruta.length === 1) {
      dest = e; clave = "fin"; valida = V.bit;
    } else {
      throw new Error("ruta no válida");
    }
    const v = valida ? valida(valor) : undefined;
    if (v === undefined) throw new Error("valor no válido para " + clave);
    dest[clave] = [v, ts, a];
    if (ruta[0] === "t" && clave === "b" && v === 1) e.t[ruta[1]] = poda(dest);
    if (ruta[0] === "fin" && v === 1 && !e.z) {
      const m = marcador(e);
      if (m.total) e.z = [marcadorLimpio(m), ts, a];
    }
    if (ruta[0] === "fin" && v === 1) { e.t = nulo(); e.c = nulo(); e.p = nulo(); }
  }

  // Crea una tarea y devuelve su id.
  function tarea(e, autor, d) {
    if (Object.keys(e.t).filter((x) => !(e.t[x].b && e.t[x].b[0] === 1)).length >= VIVAS_MAX) throw new Error("lista llena");
    const ts = tsNuevo(e);
    const a = String(autor || "").slice(0, 40);
    const val = {
      c: V.cama(d.c ?? ""), q: V.q(d.q ?? ""), h: V.hora(d.h ?? ""),
      a: V.id(d.a ?? ""), m: V.motivo(d.m ?? ""),
    };
    for (const f of Object.keys(val)) if (val[f] === undefined) throw new Error("tarea: " + f + " no válido");
    let id;
    do { id = azar(8, "abcdefghijklmnopqrstuvwxyz0123456789"); } while (tiene(e.t, id));
    // k único dentro de la guardia: así el orden de tareas creadas en el mismo ms es estable.
    const usados = new Set(Object.keys(e.t).map((x) => e.t[x].k));
    let k = Math.floor(hoy());
    while (usados.has(k)) k++;
    e.t[id] = {
      c: [val.c, ts, a], q: [val.q, ts, a], h: [val.h, ts, a],
      u: [d.u ? 1 : 0, ts, a], a: [val.a, ts, a], x: [0, ts, a], // `s` se escribe hasta que se manda: así la lista llena sigue cabiendo
      r: ["", ts, a], m: [val.m, ts, a], b: [0, ts, a], k,
    };
    return id;
  }

  const hayLugar = (e) => Object.keys(e.t || {}).length + Object.keys(e.c || {}).length + Object.keys(e.p || {}).length > 0;

  // Tareas no borradas, ya sin ts. No hechas primero; urgentes; por hora desde el inicio; luego k.
  // Hechas: la más reciente primero.
  function lista(e) {
    const inicio = new Date(e.ini ?? Date.now());
    const minIni = inicio.getHours() * 60 + inicio.getMinutes();
    const off = (h) => {
      if (!h) return Infinity;
      const [hh, mm] = h.split(":").map(Number);
      return (hh * 60 + mm - minIni + 1440) % 1440;
    };
    const filas = [];
    for (const id of Object.keys(e.t || {})) {
      const r = e.t[id];
      if (r.b && r.b[0] === 1) continue;
      const v = (k, d) => (r[k] ? r[k][0] : d);
      filas.push({
        id, c: v("c", ""), q: v("q", ""), h: v("h", ""), u: v("u", 0), a: v("a", ""),
        x: v("x", 0), s: v("s", 0), r: v("r", ""), m: v("m", ""), k: r.k ?? 0,
        ht: r.h ? r.h[1] : 0, st: r.s && r.s[0] === 1 ? r.s[1] : 0, sa: r.s ? r.s[2] : "", xt: r.x ? r.x[1] : 0, xa: r.x ? r.x[2] : "",
      });
    }
    filas.sort(
      (p, q) =>
        cmp(p.x, q.x) ||
        (p.x ? cmp(q.xt, p.xt) : cmp(q.u, p.u) || cmp(off(p.h), off(q.h))) ||
        cmp(p.k, q.k) ||
        cmp(p.id, q.id)
    );
    return filas;
  }

  function nombrePersona(e, a) {
    const p = tiene(e.p, a) ? e.p[a] : null;
    return (p && p.n && p.n[0]) || "Sin nombre";
  }

  // El cuadro de cada pendiente: 0 vacío (sin hacer), 1 mitad en diagonal (ya se mandó, falta el resultado), 2 lleno (listo).
  const cuadro = (t) => (t.x ? 2 : t.s ? 1 : 0);
  // Cambia el cuadro; solo escribe lo que cambia. Lo lleno conserva `s`: así «Deshacer» regresa a la mitad.
  function ponCuadro(e, autor, id, n) {
    const r = tiene(e.t, id) ? e.t[id] : null;
    if (!r) return;
    const x = n === 2 ? 1 : 0;
    if ((r.x ? r.x[0] : 0) !== x) pon(e, autor, ["t", id, "x"], x);
    if (n < 2 && (r.s ? r.s[0] : 0) !== n) pon(e, autor, ["t", id, "s"], n);
  }

  function textoLista(e) {
    const nombre = (e.n && e.n[0]) || "";
    const cabeza = "*Pendientes" + (nombre ? " de " + nombre : "") + "*";
    const pend = lista(e).filter((t) => !t.x);
    if (!pend.length) return cabeza + "\n\nSin pendientes.";
    // Grupos por persona; «Sin asignar» primero.
    const grupos = new Map();
    for (const t of pend) {
      if (!grupos.has(t.a)) grupos.set(t.a, []);
      grupos.get(t.a).push(t);
    }
    const claves = [...grupos.keys()].sort((x, y) => (x === "" ? -1 : y === "" ? 1 : 0));
    const bloques = claves.map((a) => {
      const nom = a === "" ? "Sin asignar" : nombrePersona(e, a);
      const lineas = grupos.get(a).map(
        (t) => (t.s ? "◪ " : "□ ") + (t.c ? "Cama " + t.c : "Sin cama") + ": " + t.q + (t.h ? " (" + t.h + ")" : "") + (t.u ? " URGENTE" : "") + (t.s ? " - falta resultado" : "")
      );
      return ["*" + nom + "*", ...lineas].join("\n");
    });
    return [cabeza, ...bloques].join("\n\n");
  }

  // Orden natural: «2» antes que «10».
  function natural(x, y) {
    const a = x.match(/\d+|\D+/g) || [];
    const b = y.match(/\d+|\D+/g) || [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const p = a[i], q = b[i];
      if (p === q) continue;
      if (/^\d/.test(p) && /^\d/.test(q)) {
        const d = Number(p) - Number(q);
        if (d) return d;
        continue;
      }
      return p < q ? -1 : 1;
    }
    return a.length - b.length;
  }

  function textoEntrega(e, fecha) {
    const nombre = (e.n && e.n[0]) || "";
    const fechaTxt =
      typeof fecha === "string" ? fecha
        : fecha instanceof Date || typeof fecha === "number" ? new Date(fecha).toLocaleDateString("es-MX")
          : "";
    const tareas = lista(e);
    const camas = new Set(Object.keys(e.c || {}).filter(Boolean));
    for (const t of tareas) if (t.c) camas.add(t.c);
    const ETQ = { estable: "Estable", vigilar: "Vigilar", grave: "Grave" };
    const bloques = [];
    for (const cama of [...camas].sort(natural)) {
      const info = (tiene(e.c, cama) ? e.c[cama] : null) || {};
      const g = info.g ? info.g[0] : "";
      const d = info.d ? info.d[0] : "";
      const vg = info.v ? info.v[0] : "";
      const mias = tareas.filter((t) => t.c === cama);
      const pend = mias.filter((t) => !t.x && !t.s && t.q).map((t) => t.q);
      const falta = mias.filter((t) => !t.x && t.s && t.q).map((t) => t.q);
      const hechos = mias.filter((t) => t.x && t.q).map((t) => t.q + (t.r ? " (" + t.r + ")" : ""));
      const lineas = [d, vg ? "Vigilar: " + vg : "", pend.length ? "Pendiente: " + pend.join("; ") : "", falta.length ? "Falta resultado: " + falta.join("; ") : "", hechos.length ? "Hecho: " + hechos.join("; ") : ""].filter(Boolean);
      if (!lineas.length) continue;
      bloques.push(["Cama " + cama + (ETQ[g] ? " · " + ETQ[g] : ""), ...lineas].join("\n"));
    }
    // Tareas sin cama, al final.
    const sinCama = tareas.filter((t) => !t.c);
    const pendSin = sinCama.filter((t) => !t.x && t.q).map((t) => "- " + t.q + (t.s ? " (falta resultado)" : ""));
    const hechSin = sinCama.filter((t) => t.x && t.q).map((t) => t.q + (t.r ? " (" + t.r + ")" : ""));
    const lineasSin = [...pendSin, hechSin.length ? "Hecho: " + hechSin.join("; ") : ""].filter(Boolean);
    if (lineasSin.length) bloques.push(["Pendientes sin cama", ...lineasSin].join("\n"));
    if (!bloques.length) return "Sin pendientes registrados.";
    const cabeza = "*Entrega de " + (nombre || "guardia") + "*" + (fechaTxt ? " · " + fechaTxt : "");
    return [cabeza, ...bloques].join("\n\n");
  }

  // ---- marcador: un juego entre compañeros, no una medida de la atención

  const PUNTOS = { hecho: 10, urgente: 5, tiempo: 5, resultado: 2 };
  const GRACIA = 15 * 60000;

  // Momento en que vence una tarea con hora: la primera vez que da esa hora desde que se le puso (con 30 min de margen).
  function vence(t) {
    if (!t.h || !t.ht) return 0;
    const [hh, mm] = t.h.split(":").map(Number);
    const desde = t.ht - 30 * 60000;
    const d = new Date(desde);
    d.setHours(hh, mm, 0, 0);
    if (d.getTime() < desde) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  const aTiempo = (t) => { const v = vence(t); return !!v && (t.st ? Math.min(t.st, t.xt) : t.xt) <= v + GRACIA; }; // lo que se mandó a tiempo cuenta, aunque el resultado tarde
  // Puntos de una tarea hecha. Son de quien la tomó; si nadie la tomó, de quien la marcó.
  const puntos = (t) =>
    PUNTOS.hecho + (t.u ? PUNTOS.urgente : 0) + (aTiempo(t) ? PUNTOS.tiempo : 0) + (t.r ? PUNTOS.resultado : 0);
  const duenoDe = (t) => t.a || t.xa;

  function marcador(e) {
    const ts = lista(e);
    const hechas = ts.filter((t) => t.x);
    const gente = new Map();
    const ficha = (id) => {
      if (!gente.has(id)) {
        const p = tiene(e.p, id) ? e.p[id] : null;
        gente.set(id, { id, n: nombrePersona(e, id), pts: 0, h: 0, u: 0, p: 0, pend: 0, l: 0, cafe: 0, j: p && p.j && p.j[0] === 1 ? 1 : 0, r: 0, noche: 0, pide: 0, mins: [] });
      }
      return gente.get(id);
    };
    for (const id of Object.keys(e.p || {})) if (e.p[id].n) ficha(id);
    for (const t of ts) if (!t.x && RE_ID.test(t.a)) ficha(t.a).pend++;
    for (const t of hechas) {
      const id = duenoDe(t);
      if (!RE_ID.test(id)) continue;
      const f = ficha(id);
      f.pts += puntos(t); f.h++;
      if (t.u) f.u++;
      if (aTiempo(t)) f.p++;
      if (t.r) f.r++;
      if (new Date(t.xt).getHours() < 6) f.noche++;
      const ra = e.t[t.id].a;
      const min = ra && ra[0] ? (t.xt - ra[1]) / 60000 : 0;
      if (min >= 1) f.mins.push(min);
      const pidio = e.t[t.id].q ? e.t[t.id].q[2] : "";
      if (pidio && pidio !== id && gente.has(pidio)) gente.get(pidio).pide++;
    }
    const filas = [...gente.values()].sort((a, b) => a.j - b.j || b.pts - a.pts || b.h - a.h || cmp(a.n, b.n) || cmp(a.id, b.id));
    const juegan = filas.filter((f) => !f.j);
    juegan.forEach((f, i) => { f.l = i && juegan[i - 1].pts === f.pts ? juegan[i - 1].l : i + 1; });
    // El último lugar solo se anuncia cuando ya hay juego: dos o más personas, tres o más hechos y diferencia de puntos.
    const minimoPts = juegan.length ? juegan[juegan.length - 1].pts : 0;
    if (juegan.length >= 2 && hechas.length >= 3 && juegan[0].pts > minimoPts) for (const f of juegan) if (f.pts === minimoPts) f.cafe = 1;

    const premios = [];
    const mejor = (k, val, min) => {
      let g = null;
      for (const f of juegan) if (val(f) >= min && (!g || val(f) > val(g))) g = f;
      if (g) premios.push({ k, id: g.id, v: val(g) });
    };
    if (juegan.length >= 2) {
      mejor("codigo", (f) => f.u, 2);
      mejor("reloj", (f) => f.p, 2);
      mejor("buho", (f) => f.noche, 2);
      const media = (f) => { const m = f.mins.slice().sort((a, b) => a - b); return m[Math.floor((m.length - 1) / 2)]; };
      const rap = juegan.filter((f) => f.mins.length >= 3).sort((a, b) => media(a) - media(b))[0];
      if (rap) premios.push({ k: "rayo", id: rap.id, v: Math.max(1, Math.round(media(rap))) });
      mejor("nota", (f) => f.r, 2);
      mejor("dedo", (f) => f.pide, 3);
    }
    // Latidos: [minuto desde el inicio, posición de la persona en filas], uno por pendiente hecho.
    const ini = e.ini ?? hoy(), dur = Math.max(hoy() - ini, 60000), pos = new Map(filas.map((f, i) => [f.id, i]));
    const lat = hechas.map((t) => [
      Math.max(0, Math.min(Math.floor(dur / 60000), Math.floor((t.xt - ini) / 60000))), pos.get(duenoDe(t)) ?? -1,
    ]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return {
      n: (e.n && e.n[0]) || "", total: hechas.length, pend: ts.length - hechas.length, dur,
      filas: filas.map(({ id, n, pts, h, u, p, pend, l, cafe, j }) => ({ id, n, pts, h, u, p, pend, l, cafe, j })),
      premios, lat, ini,
    };
  }

  // La hora con más pendientes hechos: {d: minuto en que empieza, n: cuántos}. null si no pasa de 2.
  function pico(lat) {
    let g = null;
    for (let i = 0, j = 0; i < lat.length; i++) {
      if (j < i) j = i;
      while (j < lat.length && lat[j][0] < lat[i][0] + 60) j++;
      if (j - i > (g ? g.n : 2)) g = { d: lat[i][0], n: j - i };
    }
    return g;
  }

  const cuantos = (n, uno, varios) => n + " " + (n === 1 ? uno : varios);
  // [título, detalle con el dato]
  const PREMIOS = {
    codigo: ["Código rojo", (v) => cuantos(v, "urgente resuelto", "urgentes resueltos")],
    reloj: ["Reloj suizo", (v) => cuantos(v, "pendiente a tiempo", "pendientes a tiempo")],
    buho: ["Búho de guardia", (v) => cuantos(v, "hecho de madrugada", "hechos de madrugada")],
    rayo: ["Rayo", (v) => v + " min por pendiente"],
    nota: ["Todo por escrito", (v) => cuantos(v, "resultado anotado", "resultados anotados")],
    dedo: ["Dedo señalador", (v) => cuantos(v, "encargo a otros", "encargos a otros")],
  };
  const juntaNombres = (ns) => (ns.length < 2 ? ns.join("") : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1]);

  function textoMarcador(m, final) {
    const de = (id) => (m.filas.find((f) => f.id === id) || {}).n || "";
    const med = ["", "\u{1F947}", "\u{1F948}", "\u{1F949}"];
    const bloques = ["*" + (final ? "Resultados" : "Así va el marcador") + (m.n ? " de " + m.n : "") + "*\n" + cuantos(m.total, "pendiente hecho", "pendientes hechos") + " entre todos"];
    const juegan = m.filas.filter((f) => !f.j);
    if (juegan.length) bloques.push(juegan.map((f) => (med[f.l] || f.l + ".") + " " + f.n + ": " + cuantos(f.pts, "punto", "puntos") + " (" + cuantos(f.h, "hecho", "hechos") + ")").join("\n"));
    if (m.premios.length) bloques.push(m.premios.map((x) => "*" + PREMIOS[x.k][0] + ":* " + de(x.id) + ", " + PREMIOS[x.k][1](x.v)).join("\n"));
    const cafe = juegan.filter((f) => f.cafe).map((f) => f.n);
    if (cafe.length) bloques.push("\u2615 " + (final ? "" : "Por ahora, ") + juntaNombres(cafe) + (cafe.length > 1 ? " pagan" : " paga") + " el café.");
    return bloques.join("\n\n");
  }

  const caduca = (e, ahora) => ahora - e.ini >= 72 * 3600000;

  // ---- sincronización

  // o: {url, secreto, estado, e, nueva, guarda(estado, meta), avisa(info), fetch, ahora, tiempo}
  // tiempo (opcional) = {set(fn, ms) → id, clear(id)}; sirve para pruebas sin esperar.
  function sincro(o) {
    const ahora = o.ahora || (() => Date.now());
    const f = o.fetch || globalThis.fetch;
    const tm = o.tiempo || { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h) };
    const guarda = o.guarda || (() => {});
    const avisa = o.avisa || (() => {});
    const url = o.url;

    let estado = o.estado;
    let e = o.e ?? null;
    let llave = null, id = null, w = null, valido = false, oido = false;
    const listo = llaves(o.secreto).then(
      (k) => { llave = k.llave; id = k.id; w = k.w; valido = true; },
      () => {}
    );

    let sucio = !!o.nueva, cambios = 0, ultimo = o.ultimo || 0;
    let ultimaAct = -Infinity, ultimaLectura = -Infinity, ultimoCambio = -Infinity;
    let vis = true, parado = true, enCurso = false, enviando = false, noExiste = false;
    let base = "al-dia", fallos = 0, esperaHasta = 0, tProx = null;

    const reloj = () => ahora() + desfase;
    const terminada = () => !!estado.fin && estado.fin[0] === 1;
    // La caducidad solo se decide con la hora del servidor, nunca con la del cel.
    const caducada = () => oido && caduca(estado, reloj());
    const cerrada = () => terminada() || caducada();
    // Si terminó o caducó, vacía tareas, camas y personas. Solo «terminada» se manda: caducar borra lo de este aparato.
    function cierraSi() {
      if (!cerrada()) return;
      if (!terminada()) sucio = false;
      if (!hayLugar(estado)) return;
      estado = { ...estado, t: nulo(), c: nulo(), p: nulo() };
      if (terminada()) sucio = true;
    }
    // Aprende la hora del servidor. La primera vez baja a «ahora» lo que este cel marcó en el futuro.
    function oye(t) {
      if (typeof t !== "number" || !Number.isFinite(t)) return;
      const dif = t - ahora();
      desfase = Math.abs(dif) > 120000 ? dif : 0;
      if (oido) return;
      oido = true;
      const tope = reloj(), mal = tope + 600000;
      const baja = (r) => {
        for (const f of Object.keys(r)) if (Array.isArray(r[f]) && r[f][1] > mal) r[f] = [r[f][0], tope, r[f][2]];
      };
      const x = JSON.parse(JSON.stringify(estado));
      baja(x);
      for (const g of ["t", "p", "c"]) for (const k of Object.keys(x[g] || {})) baja(x[g][k]);
      if (e === null && o.nueva && Math.abs(x.ini - tope) > 600000 && desfase) x.ini = tope;
      estado = x;
    }
    const info = () => ({
      estatus: cerrada() ? "cerrada" : noExiste ? "no-existe" : enviando ? "enviando" : base,
      ultimo,
      sucio,
    });
    const persiste = () => guarda(estado, { e, sucio, ultimo });
    const notifica = () => avisa(info());
    const espera = (ms) => new Promise((res) => tm.set(res, ms));
    const tasa = () => {
      const d = ahora() - ultimaAct;
      return d < 45000 ? 8000 : d < 180000 ? 20000 : d < 600000 ? 60000 : 300000;
    };
    function bien() { fallos = 0; esperaHasta = 0; base = "al-dia"; ultimo = ahora(); }
    function falla(st) {
      enviando = false;
      base = st === 503 ? "llena" : st === 413 || st === 400 ? "muy-grande" : "sin-red";
      fallos++;
      if (base !== "sin-red") { esperaHasta = ahora() + 600000; return; }
      esperaHasta = ahora() + [5, 10, 20, 40, 60][Math.min(fallos - 1, 4)] * 1000;
    }

    async function peticion(m, cuerpo, destino) {
      const op = { method: m };
      if (cuerpo) {
        op.headers = { "Content-Type": "text/plain;charset=UTF-8" };
        op.body = JSON.stringify(cuerpo);
      }
      let res;
      try { res = await f(destino || url, op); } catch (err) { return { status: 0, json: null }; }
      let json = null;
      try { json = await res.json(); } catch (err) { json = null; }
      if (json) oye(json.t);
      return { status: res.status, json };
    }

    async function lee() {
      const cuando = cambios;
      ultimaLectura = ahora();
      const q = url + (url.includes("?") ? "&" : "?") + "id=" + id + (e !== null ? "&e=" + encodeURIComponent(e) : "");
      const r = await peticion("GET", null, q);
      if (r.status === 200 && r.json && r.json.igual) { bien(); return; }
      if (r.status === 404) { noExiste = true; return; }
      if (r.status !== 200 || !r.json) { falla(r.status); return; }
      let remoto;
      try { remoto = await descifra(llave, id, r.json.d); } catch (err) { falla(0); return; }
      const canon = junta(remoto, remoto);
      const antes = ser(estado);
      e = r.json.e ?? e;
      estado = junta(estado, remoto);
      cierraSi();
      sucio = cambios !== cuando || ser(estado) !== ser(canon);
      if (ser(estado) !== antes) ultimaAct = ahora(); // cambio recibido: consultar más seguido
      bien();
    }

    async function envia() {
      let r409 = 0;
      for (;;) {
        // Guardia nueva: antes de crearla se pregunta la hora, para que nazca con la fecha correcta.
        if (e === null && !oido) {
          const h = await peticion("GET", null, url + (url.includes("?") ? "&" : "?") + "id=" + id);
          if (!oido) { falla(h.status); return; }
          cierraSi();
          if (caducada()) return;
        }
        const cuando = cambios;
        const snap = estado;
        enviando = true;
        let d;
        try { d = await cifra(llave, id, snap); } catch (err) { falla(0); return; }
        const cuerpo = e === null ? { id, w, d, nueva: 1 } : { id, w, d, e };
        const r = await peticion("POST", cuerpo);
        enviando = false;
        if (r.status === 200 && r.json) {
          e = r.json.e ?? e;
          bien();
          sucio = cambios !== cuando;
          return;
        }
        if (r.status === 409 && r.json) {
          let remoto;
          try { remoto = await descifra(llave, id, r.json.d); } catch (err) { falla(0); return; }
          e = r.json.e ?? e;
          const canon = junta(remoto, remoto);
          estado = junta(estado, remoto);
          cierraSi();
          sucio = cambios !== cuando || ser(estado) !== ser(canon);
          bien();
          persiste();
          r409++;
          if (!sucio) return;
          if (r409 > 5) { falla(409); return; } // sigue chocando: esperar en vez de gastar el cupo
          await espera(100 + Math.random() * 500);
          if (parado) return;
          continue;
        }
        if (r.status === 404) {
          // Ya no existe: se vuelve a crear solo si no caducó ni terminó.
          if (cuerpo.nueva || cerrada()) { noExiste = true; return; }
          e = null;
          continue;
        }
        falla(r.status);
        return;
      }
    }

    async function ciclo() {
      if (enCurso || parado || !valido) return;
      enCurso = true;
      try {
        cierraSi();
        if (sucio) { if (!noExiste) await envia(); }
        else if (!noExiste && !cerrada()) await lee();
      } catch (err) {
        falla(0);
      }
      enCurso = false;
      persiste();
      notifica();
      programa();
    }

    function programa() {
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
      if (parado || !valido || enCurso) return;
      let cuando = null;
      if (sucio) {
        if (!noExiste) cuando = Math.max(ultimoCambio + 1200, esperaHasta);
      } else if (vis && !noExiste && !cerrada()) {
        cuando = Math.max(ultimaLectura + tasa(), esperaHasta);
      }
      if (cuando === null) return;
      tProx = tm.set(() => { tProx = null; ciclo(); }, Math.max(0, cuando - ahora()));
    }

    function ya() {
      if (parado || !valido || enCurso) return;
      if (!sucio && !vis) return;
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
      const cuando = sucio
        ? Math.max(0, esperaHasta - ahora())
        : Math.max(ultimaLectura + 2000, esperaHasta) - ahora();
      tProx = tm.set(() => { tProx = null; ciclo(); }, Math.max(0, cuando));
    }

    function cambia(fn) {
      const r = fn(estado);
      if (r !== undefined && r !== null && typeof r === "object") estado = r;
      cierraSi();
      cambios++;
      sucio = true;
      noExiste = false;
      ultimoCambio = ahora();
      ultimaAct = ahora();
      persiste();
      notifica();
      programa();
    }

    async function arranca() {
      parado = false;
      await listo;
      if (!valido) { base = "sin-red"; notifica(); return; }
      ultimaAct = ahora();
      // Recargar la página respeta el ritmo: si se leyó hace menos de 1 min, no lee de inmediato.
      const hace = ahora() - ultimo;
      if (e !== null && !sucio && hace >= 0 && hace < 60000) ultimaLectura = ultimo;
      cierraSi();
      persiste();
      notifica();
      programa();
    }

    function para() {
      parado = true;
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
    }

    function actividad() {
      ultimaAct = ahora();
      if (!enCurso) programa();
    }

    function visible(b) {
      vis = !!b;
      if (vis) ya(); else programa();
    }

    return {
      get estado() { return estado; },
      cambia, arranca, para, actividad, visible, ya, info,
    };
  }

  globalThis.GuardiaDatos = {
    nuevoSecreto, secretoDe, llaves, cifra, descifra, vacio, junta, pon, tarea,
    normCama, lista, textoLista, textoEntrega, caduca, sincro,
    marcador, marcadorLimpio, pico, textoMarcador, vence, puntos, duenoDe, cuadro, ponCuadro, PREMIOS, PUNTOS,
  };
})();
