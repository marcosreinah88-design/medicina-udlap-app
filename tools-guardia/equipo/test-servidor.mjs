// Pruebas del núcleo del servidor (web/lib/nucleo.js) con almacén en memoria y reloj falso.
// Uso: node --test tools-guardia/equipo/test-servidor.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { crear } from "./web/lib/nucleo.js";
import { almacenMemoria } from "./local.mjs";

const URL_API = "http://localhost/api/g";
// El id es el resumen de la clave de escritura (w).
const CLAVES = new Map();
function idDe(w) {
  const id = createHash("sha256").update(Buffer.from(w, "hex")).digest("hex").slice(0, 32);
  CLAVES.set(id, w);
  return id;
}
const ID = idDe("0123456789abcdef0123456789abcdef");
const ID2 = idDe("fedcba9876543210fedcba9876543210");
const MIN = 60000;
const HORA = 3600000;
const DIA = 24 * HORA;

// Ids inventados (no existen): hex válido, distintos de ID e ID2.
const inv = (i) => i.toString(16).padStart(32, "c");
const idN = (i) => idDe(i.toString(16).padStart(32, "0"));

function entorno() {
  let now = 1_000_000_000_000;
  const reloj = () => now;
  const almacen = almacenMemoria({ ahora: reloj });
  // Cuenta los viajes reales al almacén envolviendo sus métodos (local.mjs no se toca).
  const ops = { lee: 0, escribe: 0, limpia: 0 };
  for (const m of Object.keys(ops)) {
    const original = almacen[m];
    almacen[m] = (...a) => { ops[m]++; return original(...a); };
  }
  const manejar = crear(almacen, { ahora: reloj });
  return {
    almacen,
    ops,
    manejar,
    avanza: (ms) => { now += ms; },
    pide: (metodo, q = "", { cuerpo, ip = "10.0.0.1" } = {}) => {
      const headers = { "x-forwarded-for": ip };
      if (cuerpo !== undefined) headers["content-type"] = "text/plain;charset=UTF-8";
      return manejar(new Request(URL_API + q, { method: metodo, headers, body: cuerpo }));
    },
  };
}

const crearBody = (id, d = "AAAA") => JSON.stringify({ id, w: CLAVES.get(id), d, nueva: 1 });
const actualizarBody = (id, d, e) => JSON.stringify({ id, w: CLAVES.get(id), d, e });

test("crear y leer", async () => {
  const t = entorno();
  const r = await t.pide("POST", "", { cuerpo: crearBody(ID, "ZmFrZQ") });
  assert.equal(r.status, 200);
  const { e } = await r.json();
  assert.ok(e);
  const g = await t.pide("GET", `?id=${ID}`);
  assert.equal(g.status, 200);
  const cuerpo = await g.json();
  assert.equal(cuerpo.d, "ZmFrZQ");
  assert.equal(cuerpo.e, e);
});

test("igual: con el mismo etag responde sin d", async () => {
  const t = entorno();
  const { e } = await (await t.pide("POST", "", { cuerpo: crearBody(ID) })).json();
  const r = await t.pide("GET", `?id=${ID}&e=${encodeURIComponent(e)}`);
  assert.equal(r.status, 200);
  const cuerpo = await r.json();
  assert.equal(cuerpo.igual, 1);
  assert.equal(cuerpo.e, e);
  assert.equal("d" in cuerpo, false);
});

test("actualizar con etag correcto y choque con etag viejo", async () => {
  const t = entorno();
  const { e: e1 } = await (await t.pide("POST", "", { cuerpo: crearBody(ID) })).json();
  const ok = await t.pide("POST", "", { cuerpo: actualizarBody(ID, "Ym9yZGU", e1) });
  assert.equal(ok.status, 200);
  const { e: e2 } = await ok.json();
  assert.notEqual(e2, e1);
  const choque = await t.pide("POST", "", { cuerpo: actualizarBody(ID, "b3Rybw", e1) });
  assert.equal(choque.status, 409);
  const c = await choque.json();
  assert.equal(c.e, e2);
  assert.equal(c.d, "Ym9yZGU");
});

test("crear dos veces el mismo id da 409 con lo que hay", async () => {
  const t = entorno();
  await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") });
  const r = await t.pide("POST", "", { cuerpo: crearBody(ID, "DOS") });
  assert.equal(r.status, 409);
  assert.equal((await r.json()).d, "UNO");
});

test("lectura tras escritura ve lo nuevo (la memoria se actualiza)", async () => {
  const t = entorno();
  const { e: e1 } = await (await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") })).json();
  await t.pide("POST", "", { cuerpo: actualizarBody(ID, "DOS", e1) });
  const g = await (await t.pide("GET", `?id=${ID}&e=${e1}`)).json();
  assert.equal(g.d, "DOS");
});

test("404 si la guardia no existe, en leer y en actualizar", async () => {
  const t = entorno();
  assert.equal((await t.pide("GET", `?id=${ID}`)).status, 404);
  const r = await t.pide("POST", "", { cuerpo: actualizarBody(ID, "AAAA", "\"x\"") });
  assert.equal(r.status, 404);
  assert.ok((await r.json()).error);
});

test("id malo: 400 en leer y en escribir", async () => {
  const t = entorno();
  assert.equal((await t.pide("GET", "?id=xyz")).status, 400);
  assert.equal((await t.pide("GET", "")).status, 400);
  assert.equal((await t.pide("GET", `?id=${ID.toUpperCase()}`)).status, 400);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody("../../etc") })).status, 400);
});

test("d que no es base64url: 400", async () => {
  const t = entorno();
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID, "ab+/==") })).status, 400);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID, "") })).status, 400);
});

test("JSON malo y campos que faltan: 400", async () => {
  const t = entorno();
  assert.equal((await t.pide("POST", "", { cuerpo: "{no json" })).status, 400);
  assert.equal((await t.pide("POST", "", { cuerpo: "null" })).status, 400);
  assert.equal((await t.pide("POST", "", { cuerpo: JSON.stringify({ id: ID, w: CLAVES.get(ID), d: "AAAA" }) })).status, 400);
});

test("tamaño: 120000 caracteres pasa, 120001 da 413", async () => {
  const t = entorno();
  const prefijo = crearBody(ID, "").length;
  const justo = crearBody(ID, "A".repeat(120000 - prefijo));
  assert.equal(justo.length, 120000);
  assert.equal((await t.pide("POST", "", { cuerpo: justo })).status, 200);
  const mas = crearBody(ID2, "A".repeat(120001 - prefijo));
  assert.equal(mas.length, 120001);
  assert.equal((await t.pide("POST", "", { cuerpo: mas })).status, 413);
});

test("método no permitido: 405 con Allow", async () => {
  const t = entorno();
  const r = await t.pide("PUT", "", { cuerpo: "x" });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get("allow"), "GET, POST, OPTIONS");
});

test("OPTIONS: 204 con CORS", async () => {
  const t = entorno();
  const r = await t.pide("OPTIONS");
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
  assert.match(r.headers.get("access-control-allow-methods"), /POST/);
  assert.equal(await r.text(), "");
});

test("cabeceras de todas las respuestas", async () => {
  const t = entorno();
  const r = await t.pide("GET", `?id=${ID}`);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});

test("límite por minuto: 600 pasan, la 601 da 429", async () => {
  const t = entorno();
  // un id que existe: la memoria lo sirve sin gastar el cupo del almacén
  await t.pide("POST", "", { cuerpo: crearBody(ID) });
  for (let i = 0; i < 600; i++) {
    const r = await t.pide("GET", `?id=${ID}`, { ip: "1.1.1.1" });
    assert.equal(r.status, 200);
  }
  const bloqueada = await t.pide("GET", `?id=${ID}`, { ip: "1.1.1.1" });
  assert.equal(bloqueada.status, 429);
  // otra IP no se ve afectada
  assert.equal((await t.pide("GET", `?id=${ID}`, { ip: "2.2.2.2" })).status, 200);
  // al pasar el minuto vuelve
  t.avanza(MIN);
  assert.equal((await t.pide("GET", `?id=${ID}`, { ip: "1.1.1.1" })).status, 200);
});

test("límite de creaciones: 20 por hora, la 21 da 429", async () => {
  const t = entorno();
  const ids = Array.from({ length: 21 }, (_, i) => idDe((i + 1).toString(16).padStart(32, "0")));
  for (let i = 0; i < 20; i++) {
    assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ids[i]) })).status, 200);
  }
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ids[20]) })).status, 429);
  // las actualizaciones no cuentan como creaciones
  const { e } = await (await t.pide("GET", `?id=${ids[0]}`)).json();
  assert.equal((await t.pide("POST", "", { cuerpo: actualizarBody(ids[0], "BBBB", e) })).status, 200);
  t.avanza(HORA);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ids[20]) })).status, 200);
});

test("limpieza: se borran las de más de 4 días", async () => {
  const t = entorno();
  t.almacen.mapa.set(ID2, { d: "VIEJA", e: "\"old\"", subido: 1_000_000_000_000 - 5 * DIA });
  await t.pide("POST", "", { cuerpo: crearBody(ID) });
  assert.equal(t.almacen.mapa.has(ID2), false);
  assert.equal(t.almacen.mapa.has(ID), true);
});

test("más de 300 listas vigentes: 503 al crear", async () => {
  const t = entorno();
  for (let i = 0; i < 301; i++) {
    t.almacen.mapa.set(`${i.toString(16).padStart(32, "0")}`, { d: "X", e: "\"v\"", subido: 1_000_000_000_000 });
  }
  const r = await t.pide("POST", "", { cuerpo: crearBody(ID) });
  assert.equal(r.status, 503);
  assert.ok((await r.json()).error);
});

test("300 vigentes exactas: sí se puede crear", async () => {
  const t = entorno();
  for (let i = 0; i < 300; i++) {
    t.almacen.mapa.set(`${i.toString(16).padStart(32, "0")}`, { d: "X", e: "\"v\"", subido: 1_000_000_000_000 });
  }
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID) })).status, 200);
});

test("cuota del almacén: 503 con error", async () => {
  const t = entorno();
  t.almacen.fallo = Object.assign(new Error("tope"), { name: "BlobStoreSuspendedError", cuota: true });
  const r = await t.pide("GET", `?id=${ID}`);
  assert.equal(r.status, 503);
  assert.ok((await r.json()).error);
});

test("otro error del almacén: 500 sin detalles", async () => {
  const t = entorno();
  t.almacen.fallo = new Error(`SECRETO-${ID}`);
  const r = await t.pide("GET", `?id=${ID}`);
  assert.equal(r.status, 500);
  const txt = await r.text();
  assert.equal(txt.includes("SECRETO"), false);
  assert.equal(txt.includes(ID), false);
});

test("lecturas del mismo id dentro de 4 s van una vez al almacén", async () => {
  const t = entorno();
  await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") });
  // la escritura ya dejó la memoria llena; esperamos a que caduque
  t.avanza(5000);
  const antes = t.almacen.lecturas;
  for (let i = 0; i < 5; i++) await t.pide("GET", `?id=${ID}`);
  assert.equal(t.almacen.lecturas - antes, 1);
  t.avanza(5000);
  await t.pide("GET", `?id=${ID}`);
  assert.equal(t.almacen.lecturas - antes, 2);
});

test("la memoria no cambia el resultado con etag distinto", async () => {
  const t = entorno();
  const { e: e1 } = await (await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") })).json();
  // otro aparato cambia el blob directamente en el almacén
  t.almacen.mapa.set(ID, { d: "EXTERNO", e: "\"ext\"", subido: 1_000_000_000_000 });
  // dentro de 4 s la memoria manda: mismo etag que la escritura, así que dice "igual"
  const g = await (await t.pide("GET", `?id=${ID}&e=${e1}`)).json();
  assert.equal(g.igual, 1);
  // pasado el plazo, la lectura real trae el cambio externo
  t.avanza(5000);
  const h = await (await t.pide("GET", `?id=${ID}&e=${e1}`)).json();
  assert.equal(h.d, "EXTERNO");
  assert.equal(h.e, "\"ext\"");
});

test("etag demasiado largo: 400", async () => {
  const t = entorno();
  assert.equal((await t.pide("GET", `?id=${ID}&e=${"x".repeat(201)}`)).status, 400);
});

test("con el id pero sin la clave no se puede escribir", async () => {
  const t = entorno();
  const { e } = await (await t.pide("POST", "", { cuerpo: crearBody(ID) })).json();
  for (const w of [undefined, "", ID, CLAVES.get(ID2)]) {
    assert.equal((await t.pide("POST", "", { cuerpo: JSON.stringify({ id: ID, w, d: "BBBB", e }) })).status, 403);
  }
  assert.equal((await (await t.pide("GET", `?id=${ID}`)).json()).d, "AAAA");
});

test("toda respuesta lleva la hora del servidor", async () => {
  const t = entorno();
  for (const r of [await t.pide("GET", `?id=${ID}`), await t.pide("POST", "", { cuerpo: crearBody(ID) })]) {
    assert.ok(Math.abs((await r.json()).t - Date.now()) < 5000);
  }
});

test("ids inventados: 120 viajes al almacén por minuto, luego 429; con el tope diario, 503", async () => {
  const t = entorno();
  const ip = "3.3.3.3";
  let n = 0;
  for (; n < 120; n++) assert.equal((await t.pide("GET", `?id=${inv(n)}`, { ip })).status, 404);
  assert.equal(t.ops.lee, 120);
  const bloqueada = await t.pide("GET", `?id=${inv(n)}`, { ip });
  assert.equal(bloqueada.status, 429);
  assert.equal(bloqueada.headers.get("retry-after"), "60");
  assert.equal(t.ops.lee, 120); // lo rechazado no llega al almacén
  // cada minuto otros 120, hasta el tope diario de 2000 por IP
  while (n < 2000) {
    t.avanza(MIN);
    for (let k = 0; k < 120 && n < 2000; k++, n++) {
      assert.equal((await t.pide("GET", `?id=${inv(n)}`, { ip })).status, 404);
    }
  }
  assert.equal(t.ops.lee, 2000);
  const tope = await t.pide("GET", `?id=${inv(n)}`, { ip });
  assert.equal(tope.status, 503);
  assert.equal(tope.headers.get("retry-after"), "3600");
  assert.match((await tope.json()).error, /tope de hoy/);
  assert.equal(t.ops.lee, 2000);
});

test("repetir la creación de un id existente se frena a los 20 intentos", async () => {
  const t = entorno();
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") })).status, 200);
  // 19 repeticiones más: intentos 2 a 20, cada una 409
  for (let i = 0; i < 19; i++) {
    assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID, "DOS") })).status, 409);
  }
  const frenada = await t.pide("POST", "", { cuerpo: crearBody(ID, "DOS") });
  assert.equal(frenada.status, 429);
  assert.equal(frenada.headers.get("retry-after"), "3600");
  // una hora después vuelve a contar desde cero
  t.avanza(HORA);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(ID, "DOS") })).status, 409);
  assert.equal((await (await t.pide("GET", `?id=${ID}`)).json()).d, "UNO");
});

test("limpia: una vez en 20 creaciones seguidas y otra tras 10 min", async () => {
  const t = entorno();
  for (let i = 0; i < 20; i++) {
    assert.equal((await t.pide("POST", "", { cuerpo: crearBody(idN(i + 1)) })).status, 200);
  }
  assert.equal(t.ops.limpia, 1);
  // otra IP para no pegar en su límite horario
  t.avanza(9 * MIN);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(idN(21)), ip: "10.0.0.2" })).status, 200);
  assert.equal(t.ops.limpia, 1);
  t.avanza(MIN);
  assert.equal((await t.pide("POST", "", { cuerpo: crearBody(idN(22)), ip: "10.0.0.2" })).status, 200);
  assert.equal(t.ops.limpia, 2);
});

test("tope diario total con muchas IP, y se restablece al día siguiente", async () => {
  const t = entorno();
  // 25 IP de 120 lecturas agotan las 3000 del día de esta instancia
  for (let ip = 0; ip < 25; ip++) {
    for (let k = 0; k < 120; k++) {
      assert.equal((await t.pide("GET", `?id=${inv(ip * 120 + k)}`, { ip: `4.4.${ip}.1` })).status, 404);
    }
  }
  assert.equal(t.ops.lee, 3000);
  const otra = await t.pide("GET", `?id=${inv(9999)}`, { ip: "5.5.5.5" });
  assert.equal(otra.status, 503);
  assert.equal(t.ops.lee, 3000);
  t.avanza(DIA);
  assert.equal((await t.pide("GET", `?id=${inv(9999)}`, { ip: "5.5.5.5" })).status, 404);
  assert.equal(t.ops.lee, 3001);
});

test("tope diario de escrituras: la creación cuesta 2 (limpia y escribe); luego 503", async () => {
  // Se usan actualizaciones de una misma guardia: crear 600 toparía antes con LISTAS_MAX.
  const t = entorno();
  let { e } = await (await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") })).json();
  let ok = 0, r = null;
  for (let i = 0; i < 600; i++) {
    r = await t.pide("POST", "", { cuerpo: actualizarBody(ID, "DOS", e), ip: `6.6.${Math.floor(i / 250)}.${i % 250}` });
    if (r.status !== 200) break;
    e = (await r.json()).e;
    ok++;
  }
  // 600 en total: 2 de la creación (limpia y escribe) y 598 actualizaciones
  assert.equal(ok, 598);
  assert.equal(r.status, 503);
  assert.match((await r.json()).error, /tope de hoy/);
  assert.equal(t.ops.escribe, 599);
  assert.equal(t.ops.limpia, 1);
});

test("una lectura servida por la memoria sigue funcionando aunque el tope esté gastado", async () => {
  const t = entorno();
  await t.pide("POST", "", { cuerpo: crearBody(ID, "UNO") });
  // sin mover el reloj: 25 IP agotan las 3000 lecturas del día; la memoria de ID sigue viva
  for (let ip = 0; ip < 25; ip++) {
    for (let k = 0; k < 120; k++) await t.pide("GET", `?id=${inv(ip * 120 + k)}`, { ip: `7.7.${ip}.1` });
  }
  assert.equal((await t.pide("GET", `?id=${inv(9999)}`, { ip: "8.8.8.8" })).status, 503);
  const antes = t.ops.lee;
  const g = await t.pide("GET", `?id=${ID}`, { ip: "8.8.8.8" });
  assert.equal(g.status, 200);
  assert.equal((await g.json()).d, "UNO");
  assert.equal(t.ops.lee, antes); // la memoria no gasta
});
