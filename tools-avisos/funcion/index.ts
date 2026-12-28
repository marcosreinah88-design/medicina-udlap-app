/* ===== Avisos al celular de Carrera de Medicina (función de Supabase "med-avisos")
   GET  → {ok, pub}: la llave pública VAPID, para que la app suscriba el celular (es pública por diseño).
          La primera vez que alguien la pide, la función crea el juego de llaves y lo guarda en la base
          (med_avisos_llaves). Siempre usa lo que devuelve la base, así dos llamadas a la vez no crean dos juegos.
   POST → la llama SOLO el reloj de la base (tools-avisos/reloj.sql, cada minuto y solo si toca algo), con la
          contraseña x-avisos-reloj que la base creó sola en Vault. Toma los avisos que tocan (med_avisos_tomar),
          los manda por Web Push y marca los entregados (med_avisos_hecho).
   El mensaje solo lleva el código del aviso {k}; el texto lo arma el celular.
   Sin secretos en el código: la llave privada y la contraseña viven en la base (Vault) y en la configuración de la función.
   Registros: solo conteos, nunca direcciones, códigos ni llaves. ===== */
import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { llaveVapid, peticion, b64u, type Sub } from "./webpush.ts";

var SUJETO = "https://marcosreinah88-design.github.io/medicina-udlap-app/";
var LOTE = 500, A_LA_VEZ = 25, TTL = 10800;
var CORS_GET = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info" };

function json(status: number, body: unknown, extra?: Record<string, string>) {
  return new Response(JSON.stringify(body), { status: status, headers: Object.assign({ "Content-Type": "application/json" }, extra || {}) });
}
function claveSecreta() {
  try { var k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); if (k && k["default"]) return k["default"]; } catch (_e) { /* clave vieja */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
function admin() {
  return createClient(Deno.env.get("SUPABASE_URL") || "", claveSecreta(), { auth: { persistSession: false } });
}

// Llaves ya leídas de la base, guardadas en memoria entre llamadas (la función se queda viva un rato).
var LLAVES: { pub: string; priv: string } | null = null;
var CRYPTO: Promise<CryptoKey> | null = null;

function llavesValidas(l: unknown): l is { pub: string; priv: string } {
  var o = l as { pub?: unknown; priv?: unknown } | null;
  return !!o && typeof o.pub === "string" && typeof o.priv === "string" &&
    /^[A-Za-z0-9_-]{87}$/.test(o.pub) && /^[A-Za-z0-9_-]{43}$/.test(o.priv);
}

// Juego nuevo de llaves VAPID P-256 (ECDSA), en base64url, como lo pide Web Push.
async function generaLlaves() {
  var par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  var pub = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  var jwk = await crypto.subtle.exportKey("jwk", par.privateKey);
  return { pub: b64u(pub), priv: String(jwk.d) };
}

// Lee las llaves de la base; si no hay, las crea y guarda. Devuelve lo que quedó guardado (o null).
async function llavesDeBase(db: ReturnType<typeof admin>) {
  if (llavesValidas(LLAVES)) return LLAVES;
  var r = await db.rpc("med_avisos_llaves", { p_pub: null, p_priv: null });
  if (r.error) { console.log("No pude leer las llaves de avisos."); return null; }
  if (!llavesValidas(r.data)) {
    var nuevas = await generaLlaves();
    var g = await db.rpc("med_avisos_llaves", { p_pub: nuevas.pub, p_priv: nuevas.priv });
    if (g.error) { console.log("No pude guardar las llaves de avisos."); return null; }
    r = g;
  }
  if (!llavesValidas(r.data)) return null;
  LLAVES = r.data;
  return LLAVES;
}

Deno.serve(async function (req) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_GET });
  if (req.method === "GET") {
    var db = admin();
    var l = await llavesDeBase(db);
    if (!l) return json(503, { ok: false, error: "sin-llaves" }, CORS_GET);
    return json(200, { ok: true, pub: l.pub }, Object.assign({ "Cache-Control": "public, max-age=300" }, CORS_GET));
  }
  if (req.method !== "POST") return json(405, { ok: false, error: "metodo" });

  var db2 = admin();
  var ok = await db2.rpc("med_avisos_reloj_ok", { p_t: (req.headers.get("x-avisos-reloj") || "").slice(0, 200) });
  if (ok.error || ok.data !== true) return json(401, { ok: false });

  var ll = await llavesDeBase(db2);
  if (!ll) { console.log("Faltan las llaves de avisos en la base."); return json(503, { ok: false, error: "sin-llaves" }); }
  if (!CRYPTO) { CRYPTO = llaveVapid(ll.priv, ll.pub); CRYPTO.catch(function () { CRYPTO = null; }); }
  var llave: CryptoKey;
  try { llave = await CRYPTO; } catch (_e) { console.log("Las llaves VAPID no son válidas."); CRYPTO = null; return json(500, { ok: false, error: "llaves" }); }

  var r = await db2.rpc("med_avisos_tomar", { p_lim: LOTE });
  if (r.error) { console.log("No pude leer la cola de avisos."); return json(500, { ok: false, error: "base" }); }
  var filas = (r.data || []) as Array<Sub & { sub: string; k: string }>;

  var entregados: Array<{ s: string; k: string }> = [];
  var muertos: string[] = [];
  var pospuestos = 0, rechazados = 0;
  for (var i = 0; i < filas.length; i += A_LA_VEZ) {
    await Promise.all(filas.slice(i, i + A_LA_VEZ).map(async function (f) {
      try {
        var p = await peticion(f, JSON.stringify({ k: f.k }), { llave: llave, pub: ll!.pub, sub: SUJETO, ttl: TTL });
        var ac = new AbortController(), to = setTimeout(function () { ac.abort(); }, 15000);
        var res = await fetch(p.url, Object.assign({}, p.init, { signal: ac.signal, redirect: "manual" as RequestRedirect }));
        clearTimeout(to);
        await res.body?.cancel();
        var c = res.status;
        if ((c >= 200 && c < 300) || c === 400 || c === 403 || c === 413) {
          entregados.push({ s: f.sub, k: f.k }); // rechazo definitivo: se quita de la cola, no sirve reintentar
          if (c >= 300) { rechazados++; console.log("Un envío fue rechazado (código " + c + ")."); }
        } else if (c === 404 || c === 410) {
          muertos.push(f.sub);
        } else {
          pospuestos++; // se reintenta solo: la toma lo deja con prox = ahora + 2 min
        }
      } catch (_e) { pospuestos++; }
    }));
  }
  var muertosU = Array.from(new Set(muertos));
  if (filas.length) {
    var h = await db2.rpc("med_avisos_hecho", { p_ok: entregados, p_muertos: muertosU });
    if (h.error) console.log("No pude marcar los avisos entregados.");
  }
  console.log("Avisos: " + filas.length + " tomados, " + (entregados.length - rechazados) + " entregados, " + rechazados + " rechazados, " + pospuestos +
    " pospuestos, " + muertosU.length + " suscripciones vencidas.");
  return json(200, { ok: true, n: filas.length, env: entregados.length - rechazados, fal: pospuestos + rechazados });
});
