// Adaptador de Vercel para la lista de guardia: traduce el almacén a @vercel/blob 3.0.1.
// La lógica está en ../lib/nucleo.js. Blobs privados en "g/<id>".
import {
  put, get, list, del,
  BlobError, BlobNotFoundError, BlobPreconditionFailedError,
  BlobStoreSuspendedError, BlobServiceRateLimited, BlobServiceNotAvailable,
} from "@vercel/blob";
import { crear } from "../lib/nucleo.js";

// get() devuelve a veces el etag débil (W/"…", por la compresión) y put() solo acepta el fuerte en ifMatch.
const fuerte = (e) => (typeof e === "string" ? e.replace(/^W\//, "") : e);

const DIA = 24 * 3600 * 1000;

// Errores de cuota o de servicio: el núcleo responde 503.
function cuota(x) {
  const e = new Error("cuota");
  e.name = x.name;
  e.cuota = true;
  return e;
}

// Traduce un error de put. Con allowOverwrite:false, un blob que ya existe
// lo devuelve el servidor como error genérico (BlobUnknownError): se toma como choque.
function traduceEscritura(x, nueva) {
  if (x instanceof BlobPreconditionFailedError || x instanceof BlobNotFoundError) return { choque: true };
  if (x instanceof BlobStoreSuspendedError || x instanceof BlobServiceRateLimited || x instanceof BlobServiceNotAvailable) {
    throw cuota(x);
  }
  if (nueva && x instanceof BlobError && /exist/i.test(x.message)) return { choque: true };
  throw x;
}

export const almacen = {
  async lee(id, etag) {
    const r = await get(`g/${id}`, {
      access: "private",
      useCache: false,
      ifNoneMatch: etag || undefined,
    });
    if (!r) return null;
    if (r.statusCode === 304) return { igual: true, e: etag };
    const d = await new Response(r.stream).text();
    return { e: fuerte(r.blob.etag), d };
  },

  async escribe(id, d, { e, nueva }) {
    const base = {
      access: "private",
      contentType: "text/plain",
      cacheControlMaxAge: 60,
      addRandomSuffix: false,
    };
    try {
      const r = await put(`g/${id}`, d, nueva
        ? { ...base, allowOverwrite: false }
        // ifMatch e allowOverwrite:false son incompatibles en el SDK: aquí va true
        : { ...base, allowOverwrite: true, ifMatch: e });
      return { e: fuerte(r.etag) };
    } catch (x) {
      return traduceEscritura(x, nueva);
    }
  },

  // Borra las listas sin cambios en 4 días y devuelve cuántas quedan.
  async limpia() {
    const corte = Date.now() - 4 * DIA;
    const viejos = [];
    let quedan = 0;
    let cursor;
    do {
      const p = await list({ prefix: "g/", limit: 1000, cursor });
      for (const b of p.blobs) {
        if (new Date(b.uploadedAt).getTime() < corte) viejos.push(b.url);
        else quedan++;
      }
      cursor = p.hasMore ? p.cursor : undefined;
    } while (cursor);
    for (let i = 0; i < viejos.length; i += 100) await del(viejos.slice(i, i + 100));
    return quedan;
  },
};

const manejar = crear(almacen);

export async function GET(request) {
  return manejar(request);
}

export async function POST(request) {
  return manejar(request);
}

export async function OPTIONS(request) {
  return manejar(request);
}
