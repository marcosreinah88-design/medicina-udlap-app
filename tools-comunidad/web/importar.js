/*
 * Comunidad · Traer de otras apps → tarjetas.
 * Script clásico (IIFE) que expone globalThis.ComunidadImportar.
 * Todo se lee en el aparato: el archivo nunca sale de aquí.
 *
 * API:
 *   deArchivo(File|Blob|ArrayBuffer) → Promise<{origen, mazos:[{nombre, tarjetas:[{f,r}], dudosas:[{f,r,motivo}]}]}>
 *   deTexto(texto)                   → igual, con un solo mazo
 *   aCSV(tarjetas)                   → texto CSV con BOM, para descargar las tarjetas propias
 * Errores: Error con .clave: archivo_grande, archivo_malo, archivo_vacio, pdf_sin_texto, navegador_viejo.
 *
 * Dependencias: gizmo.js (ComunidadGizmo, para PDF y texto suelto) y, solo si hace falta zstd,
 * ./vendor/fzstd.js (global fzstd), que se carga con un <script> la primera vez.
 * Sin eval ni wasm: la CSP es script-src 'self'.
 */
(function (global) {
  'use strict';

  const TOPE_ARCHIVO = 200 * 1024 * 1024;
  const TOPE_PDF = 20 * 1024 * 1024;
  const TOPE_DESCOMPRIMIDO = 600 * 1024 * 1024;

  // Ruta de este script: sirve para encontrar ./vendor/fzstd.js al cargarlo.
  const RUTA_BASE = (function () {
    try {
      if (typeof document !== 'undefined') {
        const cur = document.currentScript;
        return cur && cur.src ? cur.src : document.baseURI;
      }
    } catch (e) {
      /* sin documento: se queda en null */
    }
    return null;
  })();

  function err(clave, mensaje) {
    const e = new Error(mensaje || clave);
    e.clave = clave;
    return e;
  }
  const malo = (msg) => err('archivo_malo', msg || 'El archivo está dañado o no se entiende.');

  const ceder = () => new Promise((ok) => setTimeout(ok, 0));

  const u16 = (b, o) => b[o] | (b[o + 1] << 8);
  const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  const u16be = (b, o) => (b[o] << 8) | b[o + 1];
  const u32be = (b, o) => ((b[o] << 24) >>> 0) + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]);

  const SEP_MAPA = '\x1f';

  // ---------- Bytes y texto ----------

  async function aBytes(x) {
    if (!x) throw err('archivo_vacio', 'No llegó ningún archivo.');
    if (typeof x.arrayBuffer === 'function') return new Uint8Array(await x.arrayBuffer());
    const tag = Object.prototype.toString.call(x);
    if (tag === '[object ArrayBuffer]') return new Uint8Array(x);
    if (ArrayBuffer.isView(x)) return new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
    throw malo('No es un archivo.');
  }

  function decodificaUtf16(b, be) {
    let datos = b.subarray(0, b.length - (b.length % 2));
    if (be) {
      const sw = new Uint8Array(datos.length);
      for (let i = 0; i < datos.length; i += 2) {
        sw[i] = datos[i + 1];
        sw[i + 1] = datos[i];
      }
      datos = sw;
    }
    return new TextDecoder('utf-16le').decode(datos);
  }

  function decodificaTexto(b) {
    if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) return decodificaUtf16(b.subarray(2), false);
    if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) return decodificaUtf16(b.subarray(2), true);
    if (b.length >= 3 && b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) {
      return new TextDecoder('utf-8').decode(b.subarray(3));
    }
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(b);
    } catch (e) {
      /* no es UTF-8: se prueba windows-1252 */
    }
    try {
      return new TextDecoder('windows-1252').decode(b);
    } catch (e) {
      let s = '';
      for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      return s;
    }
  }

  function tieneBOMUtf16(b) {
    return b.length >= 2 && ((b[0] === 0xff && b[1] === 0xfe) || (b[0] === 0xfe && b[1] === 0xff));
  }

  // Texto con bytes nulos en el inicio (sin BOM UTF-16) es binario.
  function pareceBinario(b) {
    const n = Math.min(b.length, 4096);
    for (let i = 0; i < n; i++) if (b[i] === 0) return true;
    return false;
  }

  const ENT = {
    nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '–', mdash: '—', hellip: '…',
    deg: '°', middot: '·', laquo: '«', raquo: '»', times: '×', micro: 'µ', plusmn: '±', le: '≤', ge: '≥',
    rarr: '→', larr: '←', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', mu: 'μ', lsquo: '‘', rsquo: '’',
    ldquo: '“', rdquo: '”', iexcl: '¡', iquest: '¿', copy: '©', reg: '®',
  };

  function desescapaHTML(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : m;
      }
      const v = ENT[e.toLowerCase()];
      return v !== undefined ? v : m;
    });
  }

  function desescapaXML(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => {
      if (e[0] === '#') {
        const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : m;
      }
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()];
    });
  }

  function normalizaTexto(s) {
    return s
      .split('\n')
      .map((l) => l.replace(/[ \t\f\v\r\u00a0]+/g, ' ').trim())
      .filter((l) => l !== '')
      .join('\n');
  }

  // ---------- HTML → texto ----------

  function htmlATextoRegex(h) {
    const s = String(h)
      .replace(/\r\n?|\n/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<img\b[^>]*>/gi, '')
      .replace(/<br\b[^>]*>/gi, '\n')
      .replace(/<li\b[^>]*>/gi, '\n• ')
      .replace(/<\/?(p|div|ul|ol|li|tr|table|h[1-6]|blockquote|pre|section|article|header|footer)\b[^>]*>/gi, '\n')
      .replace(/<\/?(td|th)\b[^>]*>/gi, ' ')
      .replace(/<[^>]*>/g, '');
    return normalizaTexto(desescapaHTML(s));
  }

  const BLOQUES = new Set(['P', 'DIV', 'UL', 'OL', 'LI', 'TR', 'TABLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER']);
  const IGNORA = new Set(['STYLE', 'SCRIPT', 'IMG', 'TEMPLATE', 'NOSCRIPT', 'HEAD']);

  function htmlATextoDOM(h) {
    const doc = new DOMParser().parseFromString(
      '<!doctype html><html><body>' + String(h).replace(/\r\n?|\n/g, ' ') + '</body></html>',
      'text/html'
    );
    let s = '';
    const camina = (nodo) => {
      for (const hijo of nodo.childNodes) {
        if (hijo.nodeType === 3) {
          s += hijo.nodeValue;
        } else if (hijo.nodeType === 1) {
          const t = hijo.tagName.toUpperCase();
          if (IGNORA.has(t)) continue;
          if (t === 'BR') {
            s += '\n';
            continue;
          }
          if (t === 'LI') {
            s += '\n• ';
            camina(hijo);
            s += '\n';
            continue;
          }
          const bloque = BLOQUES.has(t);
          if (bloque) s += '\n';
          else if (t === 'TD' || t === 'TH') s += ' ';
          camina(hijo);
          if (bloque) s += '\n';
        }
      }
    };
    camina(doc.body);
    return normalizaTexto(s);
  }

  // [sound:…] de Anki (audio) no es texto de estudio.
  const quitaSonido = (s) => String(s).replace(/\[sound:[^\]]*\]/g, '');

  function htmlATexto(h) {
    const s = quitaSonido(h == null ? '' : h);
    if (typeof DOMParser !== 'undefined') {
      try {
        return htmlATextoDOM(s);
      } catch (e) {
        /* si el DOM falla, se usa el camino sin DOM */
      }
    }
    return htmlATextoRegex(s);
  }

  // ---------- Nombres de mazo ----------

  function nombreMazo(crudo) {
    if (!crudo) return 'Sin mazo';
    const partes = String(crudo)
      .split(/\x1f|::/)
      .map((x) => x.trim())
      .filter(Boolean);
    return partes.length ? partes.join(' › ') : 'Sin mazo';
  }

  // ---------- Tarjetas de una nota (Anki) ----------

  function numerosCloze(t) {
    const set = new Set();
    const re = /\{\{c(\d+)::/g;
    let m;
    while ((m = re.exec(t))) set.add(Number(m[1]));
    return [...set].sort((a, b) => a - b);
  }

  // Devuelve {f, r, motivo?} o null si no hay nada que estudiar (o no hay ese número de cloze).
  function construyeTarjeta(campos, cloze, n, convierte) {
    if (/image-occlusion:/i.test(campos.join(SEP_MAPA))) return { f: '', r: '', motivo: 'Image occlusion' };
    const conImg = campos.some((c) => /<img\b/i.test(c));
    let f;
    let r;
    if (cloze) {
      const texto = convierte(campos[0] || '');
      const propias = [];
      const re = /\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g;
      f = texto.replace(re, (m, num, inner, pista) => {
        if (Number(num) !== n) return inner;
        propias.push(inner);
        return pista ? '[' + pista + ']' : '[…]';
      });
      if (!propias.length) return null;
      const extra = campos.slice(1).map(convierte).filter(Boolean).join('\n');
      r = [propias.join(' / '), extra].filter(Boolean).join('\n');
    } else {
      f = convierte(campos[0] || '');
      r = campos.slice(1).map(convierte).filter(Boolean).join('\n');
    }
    if (f === '' && r === '' && !conImg) return null;
    let motivo = null;
    if (conImg) motivo = f === '' ? 'Es una imagen' : 'Tenía una imagen';
    else if (f === '') motivo = 'Falta la pregunta';
    else if (r === '') motivo = 'Falta la respuesta';
    return { f, r, motivo };
  }

  function acumulador() {
    return new Map();
  }

  function agregaAMazo(mapa, nombre, item) {
    let m = mapa.get(nombre);
    if (!m) {
      m = { nombre, tarjetas: [], dudosas: [] };
      mapa.set(nombre, m);
    }
    if (item.motivo) m.dudosas.push({ f: item.f, r: item.r, motivo: item.motivo });
    else m.tarjetas.push({ f: item.f, r: item.r });
  }

  function mazosOrdenados(mapa) {
    return [...mapa.values()]
      .filter((m) => m.tarjetas.length || m.dudosas.length)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  // ---------- ZIP (directorio central propio) ----------

  function leeZip(b) {
    const n = b.length;
    if (n < 22) throw malo();
    let fin = -1;
    const minimo = Math.max(0, n - 22 - 0xffff);
    for (let i = n - 22; i >= minimo; i--) {
      if (u32(b, i) === 0x06054b50) {
        fin = i;
        break;
      }
    }
    if (fin < 0) throw malo();
    const total = u16(b, fin + 10);
    const tamCD = u32(b, fin + 12);
    const offCD = u32(b, fin + 16);
    if (total === 0xffff || offCD === 0xffffffff || offCD + tamCD > n) throw malo();
    const entradas = new Map();
    const dec = new TextDecoder('utf-8');
    let p = offCD;
    for (let k = 0; k < total; k++) {
      if (p + 46 > n || u32(b, p) !== 0x02014b50) throw malo();
      const nl = u16(b, p + 28);
      const el = u16(b, p + 30);
      const cl = u16(b, p + 32);
      if (p + 46 + nl > n) throw malo();
      const nombre = dec.decode(b.subarray(p + 46, p + 46 + nl));
      entradas.set(nombre, {
        metodo: u16(b, p + 10),
        comp: u32(b, p + 20),
        tam: u32(b, p + 24),
        off: u32(b, p + 42),
      });
      p += 46 + nl + el + cl;
    }
    return { entradas };
  }

  async function inflata(datos) {
    if (typeof DecompressionStream === 'undefined') {
      throw err('navegador_viejo', 'Este navegador no puede leer el archivo comprimido; prueba con una versión nueva.');
    }
    const flujo = new ReadableStream({
      start(c) {
        c.enqueue(datos);
        c.close();
      },
    }).pipeThrough(new DecompressionStream('deflate-raw'));
    const lector = flujo.getReader();
    const partes = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        total += value.length;
        if (total > TOPE_DESCOMPRIMIDO) {
          await lector.cancel().catch(() => {});
          throw err('archivo_grande', 'Un archivo dentro del paquete pasa de 600 MB descomprimido.');
        }
        partes.push(value);
      }
    } catch (e) {
      if (e && e.clave) throw e;
      throw malo('Un archivo dentro del paquete está dañado.');
    }
    const out = new Uint8Array(total);
    let o = 0;
    for (const p of partes) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  }

  // Solo se leen las entradas que se piden; la media no se descomprime.
  async function leeEntrada(b, e) {
    if (e.tam > TOPE_DESCOMPRIMIDO) throw err('archivo_grande', 'Un archivo dentro del paquete es demasiado grande.');
    if (e.off + 30 > b.length || u32(b, e.off) !== 0x04034b50) throw malo();
    const ini = e.off + 30 + u16(b, e.off + 26) + u16(b, e.off + 28);
    const fin = ini + e.comp;
    if (fin > b.length) throw malo();
    const datos = b.subarray(ini, fin);
    if (e.metodo === 0) return datos;
    if (e.metodo === 8) return inflata(datos);
    throw malo('Método de compresión no soportado.');
  }

  function esZipBytes(b) {
    return b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04;
  }

  // ---------- zstd (fzstd, cargado solo si hace falta) ----------

  async function cargaFzstd() {
    if (global.fzstd && typeof global.fzstd.Decompress === 'function') return global.fzstd;
    if (typeof document === 'undefined' || !RUTA_BASE) {
      throw err('navegador_viejo', 'Falta el descompresor zstd en esta página.');
    }
    await new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = new URL('vendor/fzstd.js', RUTA_BASE).href;
      s.onload = ok;
      s.onerror = () => mal(err('navegador_viejo', 'No se pudo cargar el descompresor zstd.'));
      document.head.appendChild(s);
    });
    if (!(global.fzstd && typeof global.fzstd.Decompress === 'function')) {
      throw err('navegador_viejo', 'No se pudo usar el descompresor zstd.');
    }
    return global.fzstd;
  }

  function esZstd(b) {
    return b.length >= 4 && b[0] === 0x28 && b[1] === 0xb5 && b[2] === 0x2f && b[3] === 0xfd;
  }

  // Por pedazos y con tope: un archivo pequeño puede inflarse hasta tumbar la página.
  async function descomprimeZstd(b, tope = TOPE_DESCOMPRIMIDO) {
    const fz = await cargaFzstd();
    const partes = [];
    let total = 0;
    try {
      const flujo = new fz.Decompress((parte) => {
        total += parte.length;
        if (total > tope) throw err('archivo_grande', 'La colección pasa de 600 MB descomprimida.');
        partes.push(parte);
      });
      const PASO = 1 << 18;
      for (let i = 0; i < b.length; i += PASO) flujo.push(b.subarray(i, i + PASO), i + PASO >= b.length);
    } catch (e) {
      if (e && e.clave) throw e;
      throw malo('La colección comprimida está dañada.');
    }
    const out = new Uint8Array(total);
    let en = 0;
    for (const parte of partes) {
      out.set(parte, en);
      en += parte.length;
    }
    return out;
  }

  // ---------- SQLite (solo lectura, b-tree de tablas) ----------

  const MAGIA = [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00];

  function esSQLite(b) {
    if (b.length < 100) return false;
    for (let i = 0; i < 16; i++) if (b[i] !== MAGIA[i]) return false;
    return true;
  }

  function abreSQLite(b) {
    if (!esSQLite(b)) throw malo('No es una base SQLite.');
    let ps = u16be(b, 16);
    if (ps === 1) ps = 65536;
    if (ps < 512 || ps > 65536 || (ps & (ps - 1)) !== 0) throw malo('Tamaño de página no válido.');
    const U = ps - b[20];
    if (U < 480) throw malo('Espacio reservado no válido.');
    const npag = Math.floor(b.length / ps);
    if (npag < 1) throw malo('Base truncada.');
    const cod = u32be(b, 56);
    const enc = cod === 2 ? 'utf-16le' : cod === 3 ? 'utf-16be' : 'utf-8';
    return { b, ps, U, npag, enc };
  }

  function varint(b, p, fin) {
    let v = 0;
    for (let i = 0; i < 8; i++) {
      if (p + i >= fin) throw malo();
      const c = b[p + i];
      v = v * 128 + (c & 0x7f);
      if (!(c & 0x80)) return [v, p + i + 1];
    }
    if (p + 8 >= fin) throw malo();
    return [v * 256 + b[p + 8], p + 9];
  }

  function enteroConSigno(b, d, n) {
    let v = 0;
    for (let i = 0; i < n; i++) v = v * 256 + b[d + i];
    if (b[d] & 0x80) v -= Math.pow(2, 8 * n);
    return v;
  }

  // Registro SQLite: cabecera de tipos de serie + cuerpo.
  function registro(db, b, fin) {
    const [hdr, p1] = varint(b, 0, fin);
    if (hdr > fin) throw malo();
    const tipos = [];
    let q = p1;
    while (q < hdr) {
      const [t, q2] = varint(b, q, hdr);
      tipos.push(t);
      q = q2;
    }
    if (q !== hdr) throw malo();
    const vals = [];
    let d = hdr;
    for (const t of tipos) {
      if (t === 0) {
        vals.push(null);
        continue;
      }
      if (t === 8) {
        vals.push(0);
        continue;
      }
      if (t === 9) {
        vals.push(1);
        continue;
      }
      if (t === 7) {
        if (d + 8 > fin) throw malo();
        vals.push(new DataView(b.buffer, b.byteOffset + d, 8).getFloat64(0));
        d += 8;
        continue;
      }
      if (t >= 1 && t <= 6) {
        const n = [1, 2, 3, 4, 6, 8][t - 1];
        if (d + n > fin) throw malo();
        vals.push(enteroConSigno(b, d, n));
        d += n;
        continue;
      }
      if (t >= 12) {
        const n = t % 2 === 0 ? (t - 12) / 2 : (t - 13) / 2;
        if (d + n > fin) throw malo();
        const trozo = b.subarray(d, d + n);
        vals.push(t % 2 === 0 ? trozo : new TextDecoder(db.enc).decode(trozo));
        d += n;
        continue;
      }
      throw malo();
    }
    return vals;
  }

  // Celda de hoja de tabla: [rowid, ...columnas]; desborde en páginas encadenadas.
  function celdaHoja(db, celda, finPag) {
    const b = db.b;
    const U = db.U;
    const [P, p1] = varint(b, celda, finPag);
    const [R, p2] = varint(b, p1, finPag);
    const ini = p2;
    const maxLocal = U - 35;
    let local = P;
    if (P > maxLocal) {
      const minLocal = Math.floor(((U - 12) * 32) / 255) - 23;
      const K = minLocal + ((P - minLocal) % (U - 4));
      local = K <= maxLocal ? K : minLocal;
    }
    if (ini + local > finPag) throw malo();
    let datos;
    if (P <= maxLocal) {
      datos = b.subarray(ini, ini + P);
    } else {
      if (ini + local + 4 > finPag) throw malo();
      const partes = [b.subarray(ini, ini + local)];
      let resto = P - local;
      let pg = u32be(b, ini + local);
      const vis = new Set();
      while (resto > 0) {
        if (pg < 1 || pg > db.npag || vis.has(pg)) throw malo();
        vis.add(pg);
        const o = (pg - 1) * db.ps;
        const cant = Math.min(U - 4, resto);
        partes.push(b.subarray(o + 4, o + 4 + cant));
        resto -= cant;
        pg = u32be(b, o);
        if (resto > 0 && pg === 0) throw malo();
      }
      datos = new Uint8Array(P);
      let o = 0;
      for (const x of partes) {
        datos.set(x, o);
        o += x.length;
      }
    }
    const vals = registro(db, datos, datos.length);
    if (vals.length === 0 || vals[0] === null) vals[0] = R;
    return vals;
  }

  // Recorre el árbol de una tabla (páginas 0x0D hojas, 0x05 interiores). Valida punteros y ciclos.
  async function filasDeTabla(db, raiz) {
    const b = db.b;
    const ps = db.ps;
    const filas = [];
    const visitadas = new Set();
    const pila = [[raiz, 0]];
    let hojas = 0;
    while (pila.length) {
      const [pn, prof] = pila.pop();
      if (prof > 40) throw malo('El árbol de páginas es demasiado profundo.');
      if (pn < 1 || pn > db.npag) throw malo('Número de página fuera de rango.');
      if (visitadas.has(pn)) throw malo('Hay un ciclo entre páginas.');
      visitadas.add(pn);
      const off = (pn - 1) * ps;
      const fin = off + ps;
      const h = off + (pn === 1 ? 100 : 0);
      if (h + 8 > fin) throw malo();
      const tipo = b[h];
      const nc = u16be(b, h + 3);
      if (tipo === 0x0d) {
        const ptrIni = h + 8;
        if (ptrIni + 2 * nc > fin) throw malo();
        for (let i = 0; i < nc; i++) {
          const celda = off + u16be(b, ptrIni + 2 * i);
          if (celda < ptrIni + 2 * nc || celda >= fin) throw malo();
          filas.push(celdaHoja(db, celda, fin));
        }
        hojas++;
        if (hojas % 40 === 0) await ceder();
      } else if (tipo === 0x05) {
        const ptrIni = h + 12;
        if (ptrIni + 2 * nc > fin) throw malo();
        const hijos = [];
        for (let i = 0; i < nc; i++) {
          const celda = off + u16be(b, ptrIni + 2 * i);
          if (celda < ptrIni || celda + 4 > fin) throw malo();
          hijos.push(u32be(b, celda));
        }
        if (h + 12 > fin) throw malo();
        hijos.push(u32be(b, h + 8));
        for (let i = hijos.length - 1; i >= 0; i--) {
          if (hijos[i] === 0) throw malo();
          pila.push([hijos[i], prof + 1]);
        }
      } else {
        throw malo('Tipo de página no esperado.');
      }
    }
    return filas;
  }

  async function tablasDe(db) {
    const mapa = new Map();
    for (const f of await filasDeTabla(db, 1)) {
      if (f[0] === 'table' && typeof f[2] === 'string') mapa.set(f[2], f[3]);
    }
    return mapa;
  }

  // Lee notas, cartas y mazos de una colección de Anki (esquema nuevo o legacy).
  async function leeColeccion(db) {
    const tablas = await tablasDe(db);
    if (!tablas.has('notes') || !tablas.has('cards')) throw malo('La base no tiene tablas de Anki.');
    const notas = new Map();
    for (const f of await filasDeTabla(db, tablas.get('notes'))) {
      notas.set(Number(f[0]), f[6] == null ? '' : String(f[6]));
    }
    const cartas = [];
    for (const f of await filasDeTabla(db, tablas.get('cards'))) {
      cartas.push({ nid: Number(f[1]), did: Number(f[2]), ord: Number(f[3]) });
    }
    const mazos = new Map();
    if (tablas.has('decks')) {
      // Esquema nuevo: tabla decks (el nombre trae \x1f entre niveles).
      for (const f of await filasDeTabla(db, tablas.get('decks'))) mazos.set(Number(f[0]), String(f[1]));
    } else if (tablas.has('col')) {
      // Esquema viejo: JSON en col.decks ("::" entre niveles).
      const col = await filasDeTabla(db, tablas.get('col'));
      let obj = {};
      try {
        obj = JSON.parse(String((col[0] && col[0][10]) || '{}'));
      } catch (e) {
        throw malo('La lista de mazos está dañada.');
      }
      for (const k of Object.keys(obj)) mazos.set(Number(k), String(obj[k] && obj[k].name));
    }
    cartas.sort((a, b) => a.nid - b.nid || a.ord - b.ord);
    return { notas, cartas, mazos };
  }

  // Colección binaria (apkg, colpkg o .anki2 suelto) → mazos.
  async function mazosDeColeccion(datos) {
    const db = abreSQLite(datos);
    const { notas, cartas, mazos } = await leeColeccion(db);
    const convierte = htmlATexto;
    const acum = acumulador();
    const vistas = new Set();
    let n = 0;
    for (const c of cartas) {
      const flds = notas.get(c.nid);
      if (flds === undefined) continue;
      const campos = flds.split(SEP_MAPA);
      const cloze = /\{\{c\d+::/.test(flds);
      const item = construyeTarjeta(campos, cloze, cloze ? c.ord + 1 : null, convierte);
      if (!item) continue;
      // Una nota con varias cartas que dan lo mismo cuenta una vez.
      const clave = c.nid + '\x00' + item.f + '\x00' + item.r + '\x00' + (item.motivo || '');
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      agregaAMazo(acum, nombreMazo(mazos.get(c.did)), item);
      if (++n % 300 === 0) await ceder();
    }
    return mazosOrdenados(acum);
  }

  // ---------- Anki en texto («#separator:…») ----------

  const SEPS = { tab: '\t', semicolon: ';', comma: ',', pipe: '|' };

  function esAnkiTexto(texto) {
    return /^#(separator|html|notetype column|deck column|tags column|guid column)\s*:/im.test(texto.slice(0, 2000));
  }

  // CSV con comillas solo al inicio de campo (lo que escribe Anki y Excel).
  function parseaCSV(t, d) {
    const filas = [];
    let fila = [];
    let campo = '';
    let inicio = true;
    let i = 0;
    const n = t.length;
    while (i < n) {
      const c = t[i];
      if (inicio && c === '"') {
        i++;
        let q = '';
        while (i < n) {
          if (t[i] === '"') {
            if (t[i + 1] === '"') {
              q += '"';
              i += 2;
              continue;
            }
            i++;
            break;
          }
          q += t[i];
          i++;
        }
        campo = q;
        inicio = false;
        continue;
      }
      inicio = false;
      if (c === d) {
        fila.push(campo);
        campo = '';
        inicio = true;
        i++;
      } else if (c === '\n') {
        fila.push(campo);
        filas.push(fila);
        fila = [];
        campo = '';
        inicio = true;
        i++;
      } else if (c === '\r') {
        i++;
      } else {
        campo += c;
        i++;
      }
    }
    if (campo !== '' || fila.length) {
      fila.push(campo);
      filas.push(fila);
    }
    return filas;
  }

  function deAnkiTexto(texto) {
    const lineas = texto.split('\n');
    const cab = {};
    let i = 0;
    while (i < lineas.length && lineas[i].charAt(0) === '#') {
      const m = /^#\s*([^:]+?)\s*:\s*(.*?)\s*$/.exec(lineas[i].replace(/\r$/, ''));
      if (m) cab[m[1].toLowerCase()] = m[2].toLowerCase();
      i++;
    }
    const sep = SEPS[cab.separator] || (cab.separator && cab.separator.length === 1 ? cab.separator : '\t');
    const html = cab.html === 'true';
    const colIdx = (k) => (cab[k] && /^\d+$/.test(cab[k]) ? Number(cab[k]) - 1 : -1);
    const ntIdx = colIdx('notetype column');
    const deckIdx = colIdx('deck column');
    const meta = new Set([ntIdx, deckIdx, colIdx('tags column'), colIdx('guid column')]);
    const convierte = html ? htmlATexto : (s) => normalizaTexto(quitaSonido(s));
    const acum = acumulador();
    const filas = parseaCSV(lineas.slice(i).join('\n'), sep);
    for (const fila of filas) {
      const campos = [];
      for (let j = 0; j < fila.length; j++) if (!meta.has(j)) campos.push(fila[j] || '');
      if (!campos.some((c) => c.trim() !== '')) continue;
      const nt = ntIdx >= 0 ? fila[ntIdx] || '' : '';
      const mazo = nombreMazo(deckIdx >= 0 ? fila[deckIdx] : null);
      const cloze = /cloze/i.test(nt) || /\{\{c\d+::/.test(campos.join(SEP_MAPA));
      if (cloze) {
        for (const num of numerosCloze(convierte(campos[0] || ''))) {
          const item = construyeTarjeta(campos, true, num, convierte);
          if (item) agregaAMazo(acum, mazo, item);
        }
      } else {
        const item = construyeTarjeta(campos, false, null, convierte);
        if (item) agregaAMazo(acum, mazo, item);
      }
    }
    return mazosOrdenados(acum);
  }

  // ---------- Tablas (Excel, CSV): columnas 1 y 2, Brainscape, encabezados conocidos ----------

  const CAB_FRENTE = ['front', 'frente', 'anverso', 'term', 'término', 'termino', 'question', 'pregunta', 'q. prompt', 'q.prompt', 'concepto'];
  const CAB_REVERSO = ['back', 'reverso', 'dorso', 'definition', 'definición', 'definicion', 'answer', 'respuesta', 'a. body', 'a.body'];

  function pon(out, f, r) {
    f = String(f == null ? '' : f).trim();
    r = String(r == null ? '' : r).trim();
    if (!f && !r) return;
    if (!f) out.dudosas.push({ f, r, motivo: 'Falta la pregunta' });
    else if (!r) out.dudosas.push({ f, r, motivo: 'Falta la respuesta' });
    else out.tarjetas.push({ f, r });
  }

  // Brainscape: «Q. Prompt», «Q. Body» → frente; «A. Body» (y demás «A.») → reverso.
  function esBrainscape(cab) {
    return cab.some((c) => /^q\./i.test(c)) && cab.some((c) => /^a\./i.test(c));
  }

  function tablaATarjetas(filas, out) {
    if (!filas.length) return out;
    const conOpciones = buscaKahoot(filas);
    if (conOpciones) return kahootATarjetas(filas, conOpciones, out);
    const cab = filas[0].map((c) => String(c == null ? '' : c).trim());
    if (esBrainscape(cab)) {
      const iq = [];
      const ia = [];
      cab.forEach((c, j) => {
        if (/^q\./i.test(c)) iq.push(j);
        else if (/^a\./i.test(c)) ia.push(j);
      });
      for (let i = 1; i < filas.length; i++) {
        const fila = filas[i];
        const f = iq.map((j) => fila[j] || '').filter((x) => String(x).trim()).join('\n');
        const r = ia.map((j) => fila[j] || '').filter((x) => String(x).trim()).join('\n');
        pon(out, f, r);
      }
      return out;
    }
    const esCab =
      cab.length >= 2 && CAB_FRENTE.includes(cab[0].toLowerCase()) && CAB_REVERSO.includes(cab[1].toLowerCase());
    for (let i = esCab ? 1 : 0; i < filas.length; i++) {
      const fila = filas[i];
      pon(out, fila[0], fila[1]);
    }
    return out;
  }

  // CSV/TXT con tabla: tabulador, punto y coma o coma (la mayoría de renglones con 2 o más columnas).
  function detectaTabla(texto) {
    for (const d of ['\t', ';', ',']) {
      const filas = parseaCSV(texto, d).filter((f) => f.some((c) => c.trim() !== ''));
      if (filas.length < 2) continue;
      const conDos = filas.filter((f) => f.length >= 2).length;
      if (conDos < 0.9 * filas.length) continue;
      const cuenta = new Map();
      for (const f of filas) cuenta.set(f.length, (cuenta.get(f.length) || 0) + 1);
      const moda = Math.max(...cuenta.values());
      if (moda < 0.8 * filas.length) continue;
      return { d, filas };
    }
    return null;
  }

  // ---------- Excel (.xlsx) ----------

  function atributo(s, nombre) {
    const m = new RegExp('\\s' + nombre + '="([^"]*)"').exec(' ' + s);
    return m ? desescapaXML(m[1]) : null;
  }

  function colIndice(ref) {
    const m = /^([A-Z]+)/.exec(ref);
    if (!m) return null;
    let n = 0;
    for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  function textosDe(xml) {
    const out = [];
    const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
    let m;
    while ((m = re.exec(xml))) out.push(desescapaXML(m[1]));
    return out.join('');
  }

  function valorCelda(inner, t, sst) {
    if (t === 'inlineStr') {
      const m = /<is>([\s\S]*?)<\/is>/.exec(inner);
      return m ? textosDe(m[1]) : '';
    }
    const mv = /<v>([\s\S]*?)<\/v>/.exec(inner);
    const v = mv ? desescapaXML(mv[1]) : '';
    if (t === 's') return sst[Number(v)] || '';
    if (t === 'b') return v === '1' ? 'TRUE' : 'FALSE';
    if (t === 'e') return '';
    return v;
  }

  async function filasDeHoja(xml, sst) {
    const filas = [];
    const reFila = /<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g;
    let m;
    let k = 0;
    while ((m = reFila.exec(xml))) {
      const cuerpo = m[1] || '';
      const fila = [];
      const reCelda = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
      let c;
      while ((c = reCelda.exec(cuerpo))) {
        const ref = atributo(c[1], 'r');
        const col = ref ? colIndice(ref) : fila.length;
        if (col === null) throw malo('Referencia de celda no válida.');
        while (fila.length < col) fila.push('');
        fila[col] = valorCelda(c[2] || '', atributo(c[1], 't'), sst);
      }
      filas.push(fila);
      if (++k % 2000 === 0) await ceder();
    }
    return filas;
  }

  // Encabezado de Kahoot (plantilla o reporte): Question / Answer N / Correct answer(s), en los primeros 15 renglones.
  // También en español y con letras: Pregunta / Opción A / Correcta / Explicación.
  function buscaKahoot(filas) {
    const tope = Math.min(15, filas.length);
    for (let i = 0; i < tope; i++) {
      const cab = filas[i].map((c) => String(c == null ? '' : c).trim());
      const pregunta = cab.findIndex((c) => /^(question|pregunta)\b/i.test(c));
      const correcta = cab.findIndex((c) => /^(correct answer|(respuesta |opci[oó]n )?correcta)/i.test(c));
      const resp = [];
      cab.forEach((c, j) => {
        const m = /^(?:answer|opci[oó]n|respuesta|inciso)\s*(\d+|[a-e])$/i.exec(c.replace(/\s*[-(:].*$/, ''));
        if (m) resp.push({ n: /\d/.test(m[1]) ? Number(m[1]) : m[1].toLowerCase().charCodeAt(0) - 96, j });
      });
      if (pregunta >= 0 && correcta >= 0 && resp.length >= 2) {
        resp.sort((a, b) => a.n - b.n);
        return { fila: i, pregunta, correcta, resp, porque: cab.findIndex((c) => /^(explicaci[oó]n|explanation|por ?qu[eé]|justificaci[oó]n)/i.test(c)) };
      }
    }
    return null;
  }

  function kahootATarjetas(filas, k, out) {
    const vistas = new Set();
    for (let i = k.fila + 1; i < filas.length; i++) {
      const fila = filas[i];
      const q = String(fila[k.pregunta] || '').trim();
      if (!q || vistas.has(q)) continue;
      vistas.add(q);
      let c = String(fila[k.correcta] || '').trim();
      if (/^[a-e][).]?$/i.test(c)) c = String(c.toLowerCase().charCodeAt(0) - 96);
      let r;
      if (/^\d+(\s*[,;]\s*\d+)*$/.test(c)) {
        r = c
          .split(/\s*[,;]\s*/)
          .map((x) => {
            const hit = k.resp.find((y) => y.n === Number(x));
            return hit ? String(fila[hit.j] || '').trim() : '';
          })
          .filter(Boolean)
          .join('; ');
      } else {
        r = c;
      }
      const antes = out.tarjetas.length;
      pon(out, q, r);
      // Con una sola correcta, la tarjeta conserva sus opciones: los bancos de preguntas las usan.
      const ops = k.resp.map((y) => String(fila[y.j] == null ? '' : fila[y.j]).trim()).filter(Boolean);
      const i1 = ops.indexOf(r);
      if (out.tarjetas.length > antes && ops.length >= 2 && ops.length <= 5 && i1 >= 0) {
        Object.assign(out.tarjetas[antes], { opciones: ops, correcta: i1, porque: k.porque >= 0 ? String(fila[k.porque] || '').trim() : '' });
      }
    }
    return out;
  }

  async function deXlsx(b, z, base) {
    const wbE = z.entradas.get('xl/workbook.xml');
    if (!wbE) throw malo('El libro de Excel no tiene workbook.xml.');
    const wb = new TextDecoder('utf-8').decode(await leeEntrada(b, wbE));
    const relE = z.entradas.get('xl/_rels/workbook.xml.rels');
    const rels = new Map();
    if (relE) {
      const rx = new TextDecoder('utf-8').decode(await leeEntrada(b, relE));
      const re = /<Relationship\b([^>]*)\/?>/g;
      let m;
      while ((m = re.exec(rx))) rels.set(atributo(m[1], 'Id'), atributo(m[1], 'Target'));
    }
    let sst = [];
    const sstE = z.entradas.get('xl/sharedStrings.xml');
    if (sstE) {
      const sx = new TextDecoder('utf-8').decode(await leeEntrada(b, sstE));
      const re = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
      let m;
      while ((m = re.exec(sx))) sst.push(textosDe(m[1]));
    }
    const hojas = [];
    const reHoja = /<(?:\w+:)?sheet\b([^>]*)\/?>/g;
    let m;
    while ((m = reHoja.exec(wb))) {
      const nombre = atributo(m[1], 'name') || 'Hoja';
      const rid = atributo(m[1], 'r:id');
      const destino = rels.get(rid);
      let ruta = null;
      if (destino) ruta = destino.charAt(0) === '/' ? destino.slice(1) : 'xl/' + destino;
      else ruta = 'xl/worksheets/sheet' + (hojas.length + 1) + '.xml';
      const e = z.entradas.get(ruta);
      if (!e) continue;
      const xml = new TextDecoder('utf-8').decode(await leeEntrada(b, e));
      hojas.push({ nombre, filas: await filasDeHoja(xml, sst) });
    }
    if (!hojas.length) throw malo('El libro no tiene hojas legibles.');

    // Si hay un reporte de Kahoot, sus otras hojas (p. ej. «Resumen» con nombres de jugadores) no se leen.
    const kahoot = hojas.map((h) => ({ h, k: buscaKahoot(h.filas) })).filter((x) => x.k);
    const usar = kahoot.length
      ? kahoot.map((x) => ({ nombre: x.h.nombre, out: kahootATarjetas(x.h.filas, x.k, { tarjetas: [], dudosas: [] }) }))
      : hojas.map((h) => ({ nombre: h.nombre, out: tablaATarjetas(h.filas, { tarjetas: [], dudosas: [] }) }));
    const conDatos = usar.filter((u) => u.out.tarjetas.length || u.out.dudosas.length);
    let origen = kahoot.length ? 'kahoot' : 'excel';
    if (!kahoot.length && hojas.some((h) => esBrainscape(h.filas[0] ? h.filas[0].map((c) => String(c || '')) : []))) {
      origen = 'brainscape';
    }
    const mazos = conDatos.map((u) => ({
      nombre: conDatos.length === 1 ? base : u.nombre,
      tarjetas: u.out.tarjetas,
      dudosas: u.out.dudosas,
    }));
    return { origen, mazos };
  }

  // ---------- PDF ----------

  function esPDFBytes(b) {
    const cab = String.fromCharCode.apply(null, b.subarray(0, Math.min(1024, b.length)));
    return cab.indexOf('%PDF-') >= 0;
  }

  async function dePDFArchivo(b, base) {
    if (b.length > TOPE_PDF) throw err('archivo_grande', 'El PDF pasa de 20 MB.');
    const G = global.ComunidadGizmo;
    if (!G) throw err('navegador_viejo', 'Falta gizmo.js en la página.');
    const copia = b.slice().buffer;
    let res;
    try {
      res = await G.dePDF(copia);
    } catch (e) {
      if (e && e.clave === 'pdf_malo') throw malo('El PDF está dañado.');
      if (e && e.clave === 'pdf_grande') throw err('archivo_grande', 'El PDF pasa de 20 MB.');
      throw e;
    }
    return { origen: 'pdf', mazos: [{ nombre: base, tarjetas: res.tarjetas, dudosas: res.dudosas }] };
  }

  // ---------- Texto suelto ----------

  function deTextoBase(texto, base) {
    if (esAnkiTexto(texto)) return { origen: 'anki', mazos: deAnkiTexto(texto) };
    const tabla = detectaTabla(texto);
    if (tabla) {
      const out = tablaATarjetas(tabla.filas, { tarjetas: [], dudosas: [] });
      return {
        origen: tabla.d === '\t' ? 'texto' : 'csv',
        mazos: [{ nombre: base, tarjetas: out.tarjetas, dudosas: out.dudosas }],
      };
    }
    const G = global.ComunidadGizmo;
    if (!G) throw err('navegador_viejo', 'Falta gizmo.js en la página.');
    const g = G.deTexto(texto);
    return { origen: 'texto', mazos: [{ nombre: base, tarjetas: g.tarjetas, dudosas: g.dudosas }] };
  }

  function quitaExtension(nombre) {
    return String(nombre || '').replace(/\.[^./\\]+$/, '').trim();
  }

  // Un archivo sin ninguna tarjeta ni dudosa se trata como vacío (y así lo dice la pantalla).
  async function deArchivo(archivo) {
    const res = await leeArchivo(archivo);
    const hay = res.mazos.some((m) => m.tarjetas.length || m.dudosas.length);
    if (!hay) throw err('archivo_vacio', 'No encontré tarjetas en el archivo.');
    return res;
  }

  async function leeArchivo(archivo) {
    const tam = archivo ? Number(archivo.size) : 0;
    if (tam > TOPE_ARCHIVO) throw err('archivo_grande', 'El archivo pasa de 200 MB.');
    const base = quitaExtension(archivo && archivo.name) || 'Mazo importado';
    const b = await aBytes(archivo);
    if (b.length === 0) throw err('archivo_vacio', 'El archivo está vacío.');
    if (b.length > TOPE_ARCHIVO) throw err('archivo_grande', 'El archivo pasa de 200 MB.');

    if (esPDFBytes(b)) return dePDFArchivo(b, base);

    if (esZipBytes(b)) {
      const z = leeZip(b);
      if (z.entradas.has('xl/workbook.xml')) return deXlsx(b, z, base);
      const nombre = ['collection.anki21b', 'collection.anki21', 'collection.anki2'].find((x) => z.entradas.has(x));
      if (!nombre) throw malo('El comprimido no es de Anki ni de Excel.');
      let datos = await leeEntrada(b, z.entradas.get(nombre));
      if (esZstd(datos)) datos = await descomprimeZstd(datos);
      return { origen: 'anki', mazos: await mazosDeColeccion(datos) };
    }

    if (esSQLite(b)) return { origen: 'anki', mazos: await mazosDeColeccion(b) };

    if (!tieneBOMUtf16(b) && pareceBinario(b)) throw malo('Es un archivo binario que no se reconoce.');
    const texto = decodificaTexto(b);
    if (!texto.trim()) throw err('archivo_vacio', 'El archivo está vacío.');
    return deTextoBase(texto, base);
  }

  function deTexto(texto) {
    const t = typeof texto === 'string' ? texto : '';
    if (!t.trim()) throw err('archivo_vacio', 'No hay texto.');
    return deTextoBase(t, 'Texto pegado');
  }

  // ---------- Salida ----------

  function aCSV(tarjetas) {
    const cel = (s) => {
      const t = String(s == null ? '' : s);
      return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    };
    const filas = ['Frente,Reverso'].concat((tarjetas || []).map((t) => cel(t.f) + ',' + cel(t.r)));
    return '\uFEFF' + filas.join('\r\n') + '\r\n';
  }

  global.ComunidadImportar = {
    deArchivo,
    deTexto,
    aCSV,
    _pruebas: {
      htmlATexto,
      htmlATextoRegex,
      htmlATextoDOM: typeof DOMParser !== 'undefined' ? htmlATextoDOM : null,
      leeZip,
      descomprimeZstd,
      abreSQLite,
      decodificaTexto,
      detectaTabla,
      parseaCSV,
      construyeTarjeta,
      nombreMazo,
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
