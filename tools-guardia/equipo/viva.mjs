// Prueba corta contra el servidor real: crea una guardia de mentira, la comparte entre dos aparatos y la termina.
// Uso: node tools-guardia/equipo/viva.mjs [https://guardia-equipo.vercel.app]   (gasta unas 10 operaciones del cupo gratis)
import { readFileSync } from "node:fs";
import { runInThisContext } from "node:vm";

const BASE = (process.argv[2] || "https://guardia-equipo.vercel.app").replace(/\/+$/, "");
runInThisContext(readFileSync(new URL("./datos.src.js", import.meta.url), "utf8"));
const G = globalThis.GuardiaDatos;
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
let fallas = 0;
const revisar = (n, bien, extra = "") => { if (!bien) fallas++; console.log((bien ? "✓ " : "✗ ") + n + (bien ? "" : " " + extra)); };
async function hasta(fn, ms = 25000) { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await pausa(300); } return false; }

const registro = [];
const pide = async (u, o) => { const r = await fetch(u, o); const j = await r.clone().json().catch(() => ({})); registro.push((o.method || "GET") + " " + r.status + (j.e ? " " + j.e.slice(0, 12) : "")); return r; };
const cel = (sec, estado, nueva) => G.sincro({ url: BASE + "/api/g", secreto: sec, estado, nueva, fetch: pide });

for (const p of ["/", "/equipo.js", "/pagina.js", "/sw.js"]) {
  const r = await fetch(BASE + p);
  revisar("abre " + p, r.status === 200, String(r.status));
}
const sec = G.nuevoSecreto();
const A = cel(sec, G.vacio("Prueba", "ana1", Date.now()), true);
await A.arranca();
A.cambia((e) => { G.tarea(e, "ana1", { c: "1", q: "Prueba A" }); });
revisar("crea la guardia", await hasta(() => A.info().ultimo && !A.info().sucio), registro.join(", "));

const vacia = G.vacio("", "luis", 0);
const B = cel(sec, vacia, false);
await B.arranca(); B.ya();
revisar("otro aparato la ve", await hasta(() => G.lista(B.estado).length === 1), registro.join(", "));

// los dos escriben a la vez: uno choca (409) y se juntan
A.cambia((e) => { G.tarea(e, "ana1", { c: "2", q: "Prueba A2" }); });
B.cambia((e) => { G.tarea(e, "luis", { c: "3", q: "Prueba B" }); });
const iguales = await hasta(() => { A.ya(); B.ya(); return G.lista(A.estado).length === 3 && G.lista(B.estado).length === 3 && !A.info().sucio && !B.info().sucio; }, 40000);
revisar("dos cambios a la vez no se pisan", iguales, registro.join(", "));

const { id } = await G.llaves(sec);
const ajeno = await fetch(BASE + "/api/g", { method: "POST", body: JSON.stringify({ id, w: "0".repeat(32), d: "AAAA", nueva: 1 }) });
revisar("sin la clave no deja escribir", ajeno.status === 403, String(ajeno.status));
const limpia = await fetch(BASE + "/api/limpia");
revisar("la limpieza pide su clave", limpia.status === 401, String(limpia.status));

A.cambia((e) => { G.pon(e, "ana1", ["fin"], 1); });
revisar("al terminar se vacía", await hasta(() => A.info().estatus === "cerrada" && !A.info().sucio), registro.join(", "));
B.ya();
revisar("el otro aparato se entera", await hasta(() => { B.ya(); return B.info().estatus === "cerrada"; }), registro.join(", "));
A.para(); B.para();
console.log(registro.join(", "));
process.exit(fallas ? 1 : 0);
