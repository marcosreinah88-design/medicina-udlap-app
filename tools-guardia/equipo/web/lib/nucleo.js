// Núcleo de la lista de guardia: validación, límites y respuestas HTTP.
// Sin dependencias. El almacén se inyecta, así corre en Vercel (api/g.js) y en local/pruebas.
//
// almacen = {
//   lee(id, etag|null)           → null (no existe) | {igual:true, e} | {e, d}
//   escribe(id, d, {e, nueva})   → {e} | {choque:true}
//   limpia()                     → número de listas que quedan (borra las de más de 4 días)
// }
// Errores del almacén: si traen cuota=true, la respuesta es 503; cualquier otro, 500 sin detalles.

const TAM_MAX = 120000;            // caracteres del cuerpo y de d
const ID_RE = /^[0-9a-f]{32}$/;
const D_RE = /^[A-Za-z0-9_-]+$/;   // base64url
const W_RE = /^[0-9a-f]{32}$/;
const LIM_MIN = 600;               // peticiones por minuto y IP (todo un hospital puede salir por la misma)
const LIM_CREA = 20;               // creaciones por hora y IP
const MINUTO = 60000;
const HORA = 3600000;
const CACHE_MS = 4000;             // coalescer lecturas del mismo id
const CACHE_MAX = 300;
const LISTAS_MAX = 300;

const CABS = {
  "access-control-allow-origin": "*",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

// Toda respuesta lleva la hora del servidor (t): los celulares corrigen con ella su reloj.
function json(status, cuerpo, extra = {}) {
  return new Response(JSON.stringify({ ...cuerpo, t: Date.now() }), {
    status,
    headers: { ...CABS, ...extra, "content-type": "application/json; charset=utf-8" },
  });
}

const error = (status, msg, extra) => json(status, { error: msg }, extra);

function errorAlmacen(x) {
  // Solo el nombre del error: nada de ids ni de datos en el registro.
  console.error("almacen:", (x && x.name) || "error");
  if (x && x.cuota === true) return error(503, "Sin cuota de almacenamiento este mes. Intenta más tarde.");
  return error(500, "Error interno");
}

function ipDe(req) {
  const v = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return v.slice(0, 64) || "anon";
}

export function crear(almacen, { ahora } = {}) {
  const t = () => (typeof ahora === "function" ? ahora() : Date.now());

  // Límites en memoria por instancia (ventanas fijas).
  const ips = new Map();
  function podarIps(now) {
    for (const [ip, r] of ips) {
      if (now - r.m[1] >= MINUTO && now - r.h[1] >= HORA) ips.delete(ip);
    }
  }
  function registro(ip, now) {
    let r = ips.get(ip);
    if (!r) {
      if (ips.size > 5000) podarIps(now);
      r = { m: [0, now], h: [0, now] };
      ips.set(ip, r);
    }
    return r;
  }
  function minuto(ip) {
    const now = t();
    const r = registro(ip, now);
    if (now - r.m[1] >= MINUTO) r.m = [0, now];
    r.m[0]++;
    return r.m[0] <= LIM_MIN;
  }
  function creaOk(ip) {
    const now = t();
    const r = registro(ip, now);
    if (now - r.h[1] >= HORA) r.h = [0, now];
    return r.h[0] < LIM_CREA;
  }
  // El id es el resumen de la clave de escritura: quien solo conoce el id no puede escribir.
  async function esDuena(id, w) {
    const b = Uint8Array.from(w.match(/../g), (x) => parseInt(x, 16));
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", b)).slice(0, 16);
    return Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("") === id;
  }

  // Memoria de lecturas: el mismo id dentro de 4 s no va dos veces al almacén.
  const memo = new Map();   // id → {e, d, ts}
  const vuelo = new Map();  // clave id|etag → promesa
  function podarMemo(now) {
    for (const [id, c] of memo) if (now - c.ts >= CACHE_MS) memo.delete(id);
    if (memo.size > CACHE_MAX) memo.clear();
  }
  function lee(id, etag) {
    const now = t();
    const c = memo.get(id);
    if (c && now - c.ts < CACHE_MS) {
      // Solo si no hay novedad o el cel no trae nada; si trae otra versión, puede ser más nueva que esta.
      if (etag && etag === c.e) return Promise.resolve({ igual: true, e: c.e });
      if (!etag) return Promise.resolve({ e: c.e, d: c.d });
    }
    const clave = id + "|" + (etag || "");
    let p = vuelo.get(clave);
    if (!p) {
      p = almacen.lee(id, etag || null).then((r) => {
        if (r && r.d !== undefined) {
          if (memo.size >= CACHE_MAX) podarMemo(t());
          memo.set(id, { e: r.e, d: r.d, ts: t() });
        }
        return r;
      }).finally(() => vuelo.delete(clave));
      vuelo.set(clave, p);
    }
    return p;
  }

  async function leer(req) {
    const sp = new URL(req.url).searchParams;
    const id = sp.get("id");
    if (typeof id !== "string" || !ID_RE.test(id)) return error(400, "id no válido");
    const etag = sp.get("e");
    if (etag && etag.length > 200) return error(400, "e no válido");
    const r = await lee(id, etag || null);
    if (!r) return error(404, "La guardia no existe");
    if (r.igual) return json(200, { e: r.e, igual: 1 });
    return json(200, { e: r.e, d: r.d });
  }

  async function escribir(req, ip) {
    const largo = Number(req.headers.get("content-length") || 0);
    if (largo > TAM_MAX * 2) return error(413, "Demasiado grande");
    const texto = await req.text();
    if (texto.length > TAM_MAX) return error(413, "Demasiado grande");
    let c;
    try {
      c = JSON.parse(texto);
    } catch {
      return error(400, "JSON no válido");
    }
    if (!c || typeof c !== "object") return error(400, "Datos no válidos");
    const { id, w, d, e, nueva } = c;
    if (typeof id !== "string" || !ID_RE.test(id)) return error(400, "id no válido");
    if (typeof w !== "string" || !W_RE.test(w) || !(await esDuena(id, w))) return error(403, "No se puede escribir");
    if (typeof d !== "string" || !D_RE.test(d)) return error(400, "d no es base64url");
    const esNueva = nueva === 1 || nueva === true;
    if (!esNueva && (typeof e !== "string" || !e || e.length > 200)) return error(400, "falta e");

    if (esNueva) {
      if (!creaOk(ip)) return error(429, "Demasiadas guardias creadas. Intenta más tarde.", { "retry-after": "3600" });
      const quedan = await almacen.limpia();
      if ((typeof quedan === "number" ? quedan : 0) > LISTAS_MAX) {
        return error(503, "Hay demasiadas guardias activas. Intenta más tarde.");
      }
    }

    const r = await almacen.escribe(id, d, { e: esNueva ? null : e, nueva: esNueva });
    if (r.choque) {
      memo.delete(id);
      const actual = await almacen.lee(id, null);
      if (!actual) {
        return esNueva ? error(500, "Error interno") : error(404, "La guardia ya no existe");
      }
      return json(409, { e: actual.e, d: actual.d });
    }
    if (esNueva) registro(ip, t()).h[0]++;
    memo.set(id, { e: r.e, d, ts: t() });
    return json(200, { e: r.e });
  }

  async function atiende(req) {
    const m = req.method;
    if (m === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...CABS,
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "content-type",
          "access-control-max-age": "600",
        },
      });
    }
    if (m !== "GET" && m !== "POST") return error(405, "Método no permitido", { allow: "GET, POST, OPTIONS" });
    const ip = ipDe(req);
    if (!minuto(ip)) return error(429, "Demasiadas peticiones. Espera un minuto.", { "retry-after": "60" });
    return m === "GET" ? leer(req) : escribir(req, ip);
  }

  return async function manejar(req) {
    try {
      return await atiende(req);
    } catch (x) {
      return errorAlmacen(x);
    }
  };
}
