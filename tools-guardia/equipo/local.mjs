// Servidor local para probar la lista en el navegador: node local.mjs [puerto]
// Sirve web/ con las cabeceras de web/vercel.json y /api/g con un almacén en memoria.
// Sin dependencias. Los datos se pierden al cerrarlo.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { crear } from "./web/lib/nucleo.js";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
const WEB = join(AQUI, "web");
const CUATRO_DIAS = 4 * 24 * 3600 * 1000;

// Almacén en memoria con la misma semántica que api/g.js (ifMatch, allowOverwrite, etc.).
export function almacenMemoria({ ahora = () => Date.now() } = {}) {
  const mapa = new Map(); // id → {d, e, subido}
  let version = 0;
  const s = {
    mapa,
    lecturas: 0,
    fallo: null, // error que lanzan las siguientes operaciones (para pruebas de cuota)
    async lee(id, etag) {
      if (s.fallo) throw s.fallo;
      s.lecturas++;
      const c = mapa.get(id);
      if (!c) return null;
      if (etag && etag === c.e) return { igual: true, e: c.e };
      return { e: c.e, d: c.d };
    },
    async escribe(id, d, { e, nueva }) {
      if (s.fallo) throw s.fallo;
      if (nueva) {
        if (mapa.has(id)) return { choque: true };
      } else {
        const c = mapa.get(id);
        if (!c || c.e !== e) return { choque: true };
      }
      version++;
      const ne = `"v${version}"`;
      mapa.set(id, { d, e: ne, subido: ahora() });
      return { e: ne };
    },
    async limpia() {
      if (s.fallo) throw s.fallo;
      const corte = ahora() - CUATRO_DIAS;
      for (const [id, c] of mapa) if (c.subido < corte) mapa.delete(id);
      return mapa.size;
    },
  };
  return s;
}

// Cabeceras de vercel.json: "/(.*)" aplica a todo; el resto, ruta exacta.
function cabecerasDeVercel() {
  const cfg = JSON.parse(readFileSync(join(AQUI, "web", "vercel.json"), "utf8"));
  return (cfg.headers || []).map((h) => ({ src: h.source, headers: h.headers }));
}

function cabecerasPara(reglas, ruta) {
  const out = {};
  for (const r of reglas) {
    const coincide = r.src.includes("(.*)") ? ruta.startsWith(r.src.split("(")[0]) : ruta === r.src;
    if (coincide) for (const h of r.headers) out[h.key] = h.value;
  }
  return out;
}

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

export function servidor() {
  const manejar = crear(almacenMemoria());
  const reglas = cabecerasDeVercel();

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const extra = cabecerasPara(reglas, url.pathname);
      for (const [k, v] of Object.entries(extra)) res.setHeader(k.toLowerCase(), v);

      if (url.pathname === "/api/g") {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const body = chunks.length ? Buffer.concat(chunks).toString("utf8") : undefined;
        const r = await manejar(new Request(url, {
          method: req.method,
          headers: {
            "content-type": req.headers["content-type"] || "text/plain;charset=UTF-8",
            "x-forwarded-for": String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "local"),
          },
          body: req.method === "POST" ? body : undefined,
        }));
        const buf = Buffer.from(await r.arrayBuffer());
        const h = Object.fromEntries(r.headers);
        res.writeHead(r.status, { ...extra, ...h, "content-length": buf.length });
        res.end(req.method === "HEAD" ? undefined : buf);
        return;
      }

      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { allow: "GET, HEAD" }).end("Método no permitido");
        return;
      }
      let rel = decodeURIComponent(url.pathname);
      if (rel === "/") rel = "/index.html";
      const ruta = resolve(join(WEB, normalize(rel)));
      if (!ruta.startsWith(WEB + "/") || !existsSync(ruta) || !statSync(ruta).isFile()) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("No existe");
        return;
      }
      const tipo = TIPOS[extname(ruta)] || "application/octet-stream";
      res.writeHead(200, { ...extra, "content-type": tipo });
      res.end(req.method === "HEAD" ? undefined : await readFile(ruta));
    } catch (e) {
      console.error("local:", e && e.name);
      if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      res.end("Error interno");
    }
  });
}

// Solo arranca el servidor si se ejecuta directamente (no al importar el almacén en pruebas).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const puerto = Number(process.argv[2] || 8080);
  servidor().listen(puerto, "127.0.0.1", () => {
    console.log(`Lista de guardia en http://127.0.0.1:${puerto}/  (Ctrl+C para parar)`);
  });
}
