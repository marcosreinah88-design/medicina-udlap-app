// Pruebas de la carpeta de resultados (carpeta.src.js) y de la conexión con Drive (web/lib/drive.js), con un Google simulado.
// Uso: node --test tools-guardia/equipo/test-carpeta.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { crear } from "./web/lib/drive.js";

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
await import("./carpeta.src.js");
const C = globalThis.GuardiaCarpeta;
const ms = new Date(2026, 11, 24, 16, 41).getTime(), ini = new Date(2026, 11, 23, 20, 0).getTime();
const ctx = (o) => ({ guardia: "Guardia 23 dic", gid: "g1", cama: "5", ck: "5", estudio: "BH de control", ms, ini, ...o });

test("acomodo predeterminado: guardia, paciente y archivo con fecha", () => {
  const a = C.acomodo(null);
  assert.deepEqual(C.carpetas(a, ctx()), ["Resultados de guardia", "Guardia 23 dic", "Cama 5"]);
  assert.equal(C.archivo(a, ctx(), "jpg", 1), "2026-12-24 16.41 BH de control.jpg");
  assert.equal(C.archivo(a, ctx(), "pdf", 2), "2026-12-24 16.41 BH de control (2).pdf");
});
test("la cama nunca se pierde: sin carpeta de paciente va en el nombre; sin nivel guardia lleva la fecha", () => {
  assert.match(C.archivo(C.acomodo({ niveles: ["fecha"] }), ctx(), "jpg", 1), /^Cama 5 /);
  assert.match(C.archivo(C.acomodo(null), ctx(), "jpg", 1, true), /^Cama 5 /);
  assert.deepEqual(C.carpetas(C.acomodo({ niveles: ["paciente"] }), ctx()), ["Resultados de guardia", "Cama 5 (2026-12-23)"]);
});
test("acomodo ajeno o dañado se limpia", () => {
  assert.deepEqual(C.acomodo({ niveles: ["x", "fecha", "fecha"], nombre: [], raiz: " a/b:c " }), { raiz: "a b c", niveles: ["fecha"], nombre: ["fecha", "hora", "estudio"] });
  assert.equal(C.archivo(C.acomodo(null), ctx({ estudio: "../../a\\b?" }), "jpg", 1).includes("/"), false);
});

// Google simulado: carpetas y archivos en memoria
function google() {
  const fs = [], vistos = [];
  let n = 0, caduco = false, falla = 0;
  const res = (s, j) => new Response(JSON.stringify(j), { status: s });
  const pide = async (u, o = {}) => {
    u = String(u); vistos.push((o.method || "GET") + " " + u);
    if (u.endsWith("/api/drive")) return res(200, { at: "nueva", dura: 3600 });
    if (caduco && o.headers.authorization !== "Bearer nueva") return res(401, {});
    const url = new URL(u);
    if ((o.method || "GET") === "GET") {
      const q = url.searchParams.get("q"), [, k, v] = q.match(/key='(\w+)' and value='(\w+)'/);
      return res(200, { files: fs.filter((f) => !f.trashed && f.appProperties[k] === v) });
    }
    if (url.pathname.startsWith("/upload/") && falla && ++n >= falla) { falla = 0; return res(500, {}); }
    const cuerpo = typeof o.body === "string" ? o.body : await o.body.text();
    const f = { id: "f" + fs.length, webViewLink: "https://drive.google.com/x", ...JSON.parse(cuerpo.match(/\{.*\}/)[0]) };
    fs.push(f); return res(200, f);
  };
  return { fs, vistos, pide, caduca: () => { caduco = true; }, falla: (x) => { n = 0; falla = x; } };
}
const foto = () => ({ blob: new Blob(["x"]), ext: "jpg", tipo: "image/jpeg" });

test("subir crea las carpetas una sola vez y no repite", async () => {
  const g = google(); globalThis.fetch = g.pide;
  C.pon({ modo: "drive", rt: "r", at: "a", exp: Date.now() + 1e6 });
  const a = C.acomodo(null);
  await C.sube("https://s", a, ctx(), [foto()]);
  await C.sube("https://s", a, ctx({ estudio: "EGO" }), [foto(), foto()]);
  const carp = g.fs.filter((f) => f.mimeType);
  assert.deepEqual(carp.map((f) => f.name), ["Resultados de guardia", "Guardia 23 dic", "Cama 5"]);
  assert.deepEqual([carp[1].parents, carp[2].parents], [[carp[0].id], [carp[1].id]]);
  assert.equal((await C.dePaciente("https://s", ctx())).length, 3);
  assert.equal((await C.dePaciente("https://s", ctx({ gid: "g2" }))).length, 0, "la cama 5 de otra guardia es otro paciente");
  carp[2].name = "Paciente de la 5";
  await C.sube("https://s", a, ctx(), [foto()]);
  assert.equal(g.fs.filter((f) => f.mimeType).length, 3, "renombrada en Drive, se sigue encontrando");
  carp[2].trashed = true;
  await C.sube("https://s", a, ctx(), [foto()]);
  assert.equal(g.fs.filter((f) => f.mimeType).length, 4, "borrada en Drive, se crea otra");
});
test("si una falla, al reintentar no se duplican las que ya subieron", async () => {
  const g = google(); globalThis.fetch = g.pide;
  C.pon({ rt: "r", at: "a", exp: Date.now() + 1e6 });
  const ps = [foto(), foto()]; g.falla(2);
  await assert.rejects(C.sube("https://s", C.acomodo(null), ctx(), ps), { cod: "drive" });
  await C.sube("https://s", C.acomodo(null), ctx(), ps);
  assert.equal(g.fs.filter((f) => !f.mimeType).length, 2);
});
test("llave vencida: se renueva sola y sigue", async () => {
  const g = google(); g.caduca(); globalThis.fetch = g.pide;
  C.pon({ rt: "r", at: "vieja", exp: Date.now() + 1e6 });
  await C.sube("https://s", C.acomodo(null), ctx(), [foto()]);
  assert.equal(C.lee().at, "nueva");
});
test("vuelta de Google: exige el estado propio y el permiso", async () => {
  C.pon({ pend: { st: "ge.abc", v: "v", r: "r", t: Date.now() } });
  assert.equal(await C.vuelve("https://s", "?code=1&state=otra"), false);
  await assert.rejects(C.vuelve("https://s", "?code=1&state=ge.zzz"), { cod: "estado" });
  C.pon({ pend: { st: "ge.abc", v: "v", r: "r", t: Date.now() } });
  globalThis.fetch = async () => new Response(JSON.stringify({ at: "a", rt: "r", dura: 3600, scope: "email" }));
  await assert.rejects(C.vuelve("https://s", "?code=1&state=ge.abc"), { cod: "permiso" });
  C.pon({ pend: { st: "ge.abc", v: "v", r: "r", t: Date.now() } });
  await assert.rejects(C.vuelve("https://s", "?error=access_denied&state=ge.abc"), { cod: "no" });
});

const O = "https://guardia-equipo.vercel.app";
const post = (b, o = O) => new Request(O + "/api/drive", { method: "POST", headers: o ? { origin: o } : {}, body: typeof b === "string" ? b : JSON.stringify(b) });
test("servidor: apagado sin claves, y nunca enseña el secreto", async () => {
  assert.deepEqual(await (await crear({})(new Request(O + "/api/drive"))).json(), { id: "" });
  assert.equal((await crear({})(post({ a: "ref", rt: "x" }))).status, 503);
  const t = await (await crear({ id: "cli", secreto: "SECRETO" })(new Request(O + "/api/drive"))).text();
  assert.ok(t.includes("cli") && !t.includes("SECRETO"));
});
test("servidor: solo orígenes, regresos y campos conocidos", async () => {
  let pedido = null;
  const m = crear({ id: "cli", secreto: "s", pide: async (u, o) => { pedido = new URLSearchParams(o.body); return new Response(JSON.stringify({ access_token: "at", refresh_token: "rt", expires_in: 3599, scope: "x" })); } });
  assert.equal((await m(post({ a: "ref", rt: "x" }, "https://malo.com"))).status, 403);
  assert.equal((await m(post({ a: "ref", rt: "x" }, null))).status, 403);
  assert.equal((await m(post({ a: "code", code: "c", v: "v", r: "https://malo.com/" }))).status, 400);
  for (const b of ["nada", "null", { a: "ref" }, { a: "ref", rt: "con espacio" }]) assert.equal((await m(post(b))).status, 400);
  assert.equal((await m(post("x".repeat(9000)))).status, 413);
  assert.equal(pedido, null);
  assert.deepEqual(await (await m(post({ a: "code", code: "c", v: "v", r: O + "/" }))).json(), { at: "at", dura: 3599, scope: "x", rt: "rt" });
  assert.equal(pedido.get("code_verifier"), "v");
});
test("servidor: permiso retirado da 401; otra falla, 502", async () => {
  const con = (e) => crear({ id: "c", secreto: "s", pide: async () => new Response(JSON.stringify({ error: e }), { status: 400 }) });
  assert.equal((await con("invalid_grant")(post({ a: "ref", rt: "x" }))).status, 401);
  assert.equal((await con("invalid_client")(post({ a: "ref", rt: "x" }))).status, 502);
});
