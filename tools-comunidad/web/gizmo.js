/*
 * Comunidad · Gizmo → tarjetas.
 * Script clásico (sin módulos) que expone globalThis.ComunidadGizmo.
 * Todo se hace en el aparato: el PDF nunca sale de aquí.
 *
 * API:
 *   deTexto(texto)        → { tarjetas:[{f,r}], dudosas:[{f,r,motivo}] }
 *   deRenglones(paginas)  → igual; paginas = [[{x,y,ancho,alto,t}]] (y crece hacia abajo)
 *   dePDF(File|ArrayBuffer) → promesa de lo mismo
 *
 * Nunca inventa texto: lo que no se entiende va a dudosas con un motivo.
 */
(function (global) {
  'use strict';

  const TOPE_CAR = 2000;
  const TOPE_BYTES = 20 * 1024 * 1024;
  const TOPE_PAG = 300;

  // Encabezados y pies típicos de «Imprimir → Guardar como PDF».
  const RE_PAG = /^\s*(p[áa]gina|page)\s+\d+\s*(de|of|\/)\s*\d+\s*$/i;
  const RE_FRAC = /^\s*\d{1,4}\s*\/\s*\d{1,4}\s*$/;
  const RE_URL = /^\s*(https?:\/\/|www\.)\S+\s*$/i;
  const RE_FECHA = /^\s*(\d{1,2}\s*[\/.\-]\s*\d{1,2}\s*[\/.\-]\s*\d{2,4}|\d{1,2}\s+de\s+[a-záéíóúñ]+\s+de\s+\d{4})(,?\s*\d{1,2}:\d{2}(:\d{2})?(\s*[ap]\.?\s*m\.?)?)?\s*$/i;

  const RE_GUION = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]-$/;
  const RE_MINUSC = /^[a-záéíóúüñ]/;

  const RE_ETQ_F = /^\s*(Q|P|Front|Frente|Question|Pregunta)\s*:\s*(.*)$/i;
  const RE_ETQ_R = /^\s*(A|R|Back|Reverso|Answer|Respuesta)\s*:\s*(.*)$/i;
  const RE_ETQ_EN_LINEA = /^(.*?\S)\s+(A|R|Back|Answer|Reverso|Respuesta):\s*(.*)$/;

  const RE_NUM = /^\s*(\d{1,3})[.)]\s+(\S.*)$/;
  const RE_CAB_F = /^(frente|front|pregunta|question|anverso|t[ée]rmino)$/i;
  const RE_CAB_R = /^(reverso|back|respuesta|answer|dorso|definici[oó]n)$/i;
  const RE_CAB_LINEA = /^\s*(frente|front|pregunta|question|anverso|t[ée]rmino)\s*(\t|\||;|,|\s{2,})\s*(reverso|back|respuesta|answer|dorso|definici[oó]n)\s*$/i;

  // Etiquetas SOLAS en su renglón (sin dos puntos), como las imprime Gizmo: «Front» / «Back».
  // Sensibles a mayúsculas a propósito: una «back» dentro de una frase nunca es etiqueta.
  const LAB_F = /^(Front|FRONT|Frente|FRENTE|Anverso|ANVERSO|T[ée]rmino|TÉRMINO|Termino|Pregunta|Question)$/;
  const LAB_B = /^(Back|BACK|Reverso|REVERSO|Dorso|DORSO|Respuesta|Answer|Definici[oó]n|DEFINICIÓN|Definicion)$/;

  const RE_FIN_TARJETA = /[.?!:;)»]$/;
  const RE_INICIO_TARJETA = /^(?:[A-ZÁÉÍÓÚÑ¿¡]|\d{1,3}[.)]\s|(?:Q|A|P|R|Front|Back|Frente|Reverso|Pregunta|Respuesta|Question|Answer)\s*:)/;
  const RE_OPCION = /(^|[\s(])([A-E])\)\s*\S/g;

  // Separadores por renglón, en orden de preferencia (los empates gana el de antes;
  // «: » va al final para no partir por él si hay otro igual de bueno).
  const SEPARADORES = [
    { nombre: 'tabulador', buscar: '\t' },
    { nombre: ' – ', buscar: ' – ' },
    { nombre: ' - ', buscar: ' - ' },
    { nombre: ';', buscar: ';' },
    { nombre: ': ', buscar: ': ' },
  ];

  function err(clave, mensaje) {
    const e = new Error(mensaje);
    e.clave = clave;
    return e;
  }

  function normWS(s) {
    return String(s).replace(/\s+/g, ' ').trim();
  }

  function clave(t) {
    return String(t).toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
  }

  function mediana(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  }

  function percentil(s, q) {
    return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))];
  }

  function bloquesDe(L) {
    const bloques = [];
    let cur = [];
    for (const l of L) {
      if (!l) {
        if (cur.length) bloques.push(cur);
        cur = [];
      } else cur.push(l);
    }
    if (cur.length) bloques.push(cur);
    return bloques;
  }

  function partePor(linea, sep) {
    const i = linea.indexOf(sep);
    if (i < 0) return null;
    const a = normWS(linea.slice(0, i));
    const b = normWS(linea.slice(i + sep.length));
    if (!a || !b) return null;
    return [a, b];
  }

  function mejorSeparador(lineas) {
    let mejor = null;
    let n = 0;
    for (const s of SEPARADORES) {
      let c = 0;
      for (const l of lineas) if (partePor(l, s.buscar)) c++;
      if (c > n) {
        n = c;
        mejor = s;
      }
    }
    return { sep: mejor, n };
  }

  function esOpcionMultiple(t) {
    const letras = new Set();
    const re = new RegExp(RE_OPCION.source, 'g');
    let m;
    while ((m = re.exec(t))) letras.add(m[2]);
    return letras.size >= 2;
  }

  // Único punto donde se decide tarjeta o duda.
  function emite(f, r, out) {
    f = normWS(f);
    r = normWS(r);
    if (!f && !r) return;
    let motivo = null;
    if (!f) motivo = 'Falta la pregunta';
    else if (!r) motivo = 'Falta la respuesta';
    else if (esOpcionMultiple(f + ' ' + r)) motivo = 'Parece de opción múltiple';
    else if (f.length > TOPE_CAR || r.length > TOPE_CAR) motivo = 'Muy larga';
    if (motivo) {
      // Nunca se recorta: la persona decide qué hacer con el texto completo.
      out.dudosas.push({ f, r, motivo });
    } else {
      out.tarjetas.push({ f, r });
    }
  }

  // Une trozos de una celda o de una tarjeta; quita el guion de corte de palabra.
  function joinPartes(trozos) {
    let acc = '';
    for (const t of trozos) {
      if (!t) continue;
      if (!acc) acc = t;
      else if (RE_GUION.test(acc) && RE_MINUSC.test(t)) acc = acc.slice(0, -1) + t;
      else acc += ' ' + t;
    }
    return acc;
  }

  function uneGuiones(L) {
    const out = [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      if (l && i + 1 < L.length && RE_GUION.test(l) && RE_MINUSC.test(L[i + 1])) {
        L[i + 1] = l.slice(0, -1) + L[i + 1];
        continue;
      }
      out.push(l);
    }
    return out;
  }

  // Renglones de texto: '' marca un espacio en blanco (separa tarjetas).
  function prepara(t) {
    let L = t
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((l) => l.replace(/\u00a0/g, ' ').replace(/^ +/, '').replace(/\s+$/, ''))
      .map((l) => (l.trim() === '' ? '' : l));

    const repes = new Map();
    for (const l of L) {
      if (!l) continue;
      const k = clave(l);
      repes.set(k, (repes.get(k) || 0) + 1);
    }
    L = L.filter(
      (l) =>
        !l ||
        !(
          RE_PAG.test(l) ||
          RE_FRAC.test(l) ||
          ((RE_URL.test(l) || RE_FECHA.test(l)) && repes.get(clave(l)) >= 2)
        )
    );
    L = uneGuiones(L);

    const res = [];
    for (const l of L) {
      if (!l && (res.length === 0 || res[res.length - 1] === '')) continue;
      res.push(l);
    }
    while (res.length && res[res.length - 1] === '') res.pop();

    return res;
  }

  // Encabezado de tabla («Frente  Reverso») en la primera línea con texto. Se quita después
  // de mirar el modo por etiquetas, porque un «Front<tab>Back» de arranque sí es etiqueta.
  function quitaCabecera(L) {
    const i = L.findIndex((l) => l !== '');
    if (i >= 0 && RE_CAB_LINEA.test(L[i])) L[i] = '';
    return L;
  }

  function procesaBloque(lin, sep, out) {
    if (!lin.length) return;
    if (lin.length === 1) {
      const p = sep ? partePor(lin[0], sep.buscar) : null;
      if (p) emite(p[0], p[1], out);
      else emite(lin[0], '', out);
      return;
    }
    const p0 = sep ? partePor(lin[0], sep.buscar) : null;
    if (p0) {
      emite(p0[0], [p0[1]].concat(lin.slice(1)).join(' '), out);
      return;
    }
    // Pregunta de varios renglones: termina en el primer renglón con «?» (entre los tres primeros).
    let k = 0;
    for (let i = 0; i < Math.min(3, lin.length - 1); i++) {
      if (/\?\s*$/.test(lin[i])) {
        k = i;
        break;
      }
    }
    emite(lin.slice(0, k + 1).join(' '), lin.slice(k + 1).join(' '), out);
  }

  function procesaBloques(L, out) {
    const hayVacio = L.some((l) => !l);
    const bloques = bloquesDe(L);
    if (!hayVacio && bloques.length === 1 && bloques[0].length > 2) {
      // Sin blancos ni separadores: se leen como pares frente/reverso alternados.
      const lin = bloques[0];
      for (let i = 0; i < lin.length; i += 2) emite(lin[i], lin[i + 1] || '', out);
    } else {
      for (const b of bloques) procesaBloque(b, null, out);
    }
  }

  function procesaSeparador(L, sep, out) {
    for (const bloque of bloquesDe(L)) {
      if (!bloque.some((l) => partePor(l, sep.buscar))) {
        procesaBloque(bloque, null, out);
        continue;
      }
      const tarjetas = [];
      let pend = [];
      for (const l of bloque) {
        const p = partePor(l, sep.buscar);
        if (p) {
          // Lo que estaba antes del primer separador no se funde: va a dudosas.
          if (!tarjetas.length && pend.length) emite(pend.join(' '), '', out);
          tarjetas.push({ f: [p[0]], r: [p[1]] });
          pend = [];
        } else if (tarjetas.length) {
          // Renglón sin el separador elegido: no se funde en silencio; queda visible en dudosas.
          emite(l, '', out);
        } else pend.push(l);
      }
      for (const t of tarjetas) emite(t.f.join(' '), t.r.join(' '), out);
    }
  }

  function procesaEtiquetas(L, out) {
    let cur = null;
    let campo = 'f';
    const cierra = () => {
      if (cur) emite(cur.f.join(' '), cur.r.join(' '), out);
      cur = null;
    };
    for (const l of L) {
      if (!l) continue;
      const mf = RE_ETQ_F.exec(l);
      if (mf) {
        cierra();
        cur = { f: [], r: [] };
        let resto = mf[2];
        const en = RE_ETQ_EN_LINEA.exec(resto);
        if (en) {
          cur.f.push(en[1]);
          cur.r.push(en[3]);
          campo = 'r';
        } else {
          if (resto) cur.f.push(resto);
          campo = 'f';
        }
        continue;
      }
      const mr = RE_ETQ_R.exec(l);
      if (mr) {
        if (cur && cur.r.length) cierra();
        if (!cur) cur = { f: [], r: [] };
        cur.r.push(mr[2]);
        campo = 'r';
        continue;
      }
      if (!cur) cur = { f: [], r: [] };
      (campo === 'r' ? cur.r : cur.f).push(l);
    }
    cierra();
  }

  // Modo por etiquetas sueltas («Front» / «Back» en su renglón).
  // filas: [{pi, y, celdas:[{x,t}]}] en orden de lectura; la celda debe ser la etiqueta completa.
  function esLabelF(c) {
    return LAB_F.test(c.t);
  }
  function esLabelB(c) {
    return LAB_B.test(c.t);
  }

  function modoEtiquetas(filas) {
    let nF = 0;
    let nB = 0;
    for (const f of filas) {
      for (const c of f.celdas) {
        if (esLabelF(c)) nF++;
        else if (esLabelB(c)) nB++;
      }
    }
    if (nF >= 2) return true;
    if (nF === 1 && nB === 1) {
      // Un solo par en el primer renglón es encabezado de tabla (lo trata el camino de tabla).
      const pr = filas[0];
      const hdr = pr && pr.celdas.some(esLabelF) && pr.celdas.some(esLabelB);
      return !hdr;
    }
    return false;
  }

  function nuevaTarjetaEtq() {
    return { hasF: false, hasB: false, sec: 'f', dos: false, colF: null, colB: null, cells: [] };
  }

  function porEtiquetas(filas, out) {
    const tarjetas = [];
    const pre = [];
    let cur = null;
    for (const fila of filas) {
      const celdas = fila.celdas.slice().sort((a, b) => a.x - b.x);
      const rowF = celdas.some(esLabelF);
      const rowB = celdas.some(esLabelB);
      // Un renglón con «Front» empieza tarjeta (salvo que la actual aún no tenga reverso ni
      // se haya iniciado por esta misma etiqueta).
      if (rowF && (!cur || cur.hasB || cur.hasF)) {
        cur = nuevaTarjetaEtq();
        tarjetas.push(cur);
      }
      for (const c of celdas) {
        if (esLabelF(c)) {
          if (!cur) {
            cur = nuevaTarjetaEtq();
            tarjetas.push(cur);
          }
          cur.hasF = true;
          cur.sec = 'f';
          if (cur.colF === null) cur.colF = c.x;
          continue;
        }
        if (esLabelB(c)) {
          if (!cur) {
            cur = nuevaTarjetaEtq();
            tarjetas.push(cur);
          }
          cur.hasB = true;
          cur.sec = 'r';
          if (cur.colB === null) cur.colB = c.x;
          if (rowF) cur.dos = true;
          continue;
        }
        if (!cur) pre.push(c.t);
        else cur.cells.push({ x: c.x, t: c.t, sec: cur.sec });
      }
    }
    if (pre.length) {
      out.dudosas.push({ f: joinPartes(pre), r: '', motivo: 'Antes de la primera etiqueta' });
    }
    for (const t of tarjetas) {
      let f;
      let r;
      if (t.dos && t.colF !== null && t.colB !== null && t.colF !== t.colB) {
        // Columnas lado a lado: cada texto va a la columna que le toca por posición.
        const mid = (t.colF + t.colB) / 2;
        const izqEsF = t.colF < t.colB;
        const fc = t.cells.filter((c) => (c.x < mid) === izqEsF).map((c) => c.t);
        const rc = t.cells.filter((c) => (c.x < mid) !== izqEsF).map((c) => c.t);
        f = joinPartes(fc);
        r = joinPartes(rc);
      } else {
        f = joinPartes(t.cells.filter((c) => c.sec === 'f').map((c) => c.t));
        r = joinPartes(t.cells.filter((c) => c.sec === 'r').map((c) => c.t));
      }
      emite(f, r, out);
    }
    return out;
  }

  function procesaNumerados(L, out, sepNum) {
    const pre = [];
    const items = [];
    let cur = null;
    for (const l of L) {
      if (!l) {
        if (cur) cur.push('');
        else pre.push('');
        continue;
      }
      const m = RE_NUM.exec(l);
      if (m) {
        cur = [m[2]];
        items.push(cur);
      } else if (cur) cur.push(l);
      else pre.push(l);
    }
    procesaBloques(pre, out);
    for (const it of items) procesaBloque(it.filter(Boolean), sepNum, out);
  }

  function parseCSV(t, d) {
    const filas = [];
    let fila = [];
    let campo = '';
    let comillas = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (comillas) {
        if (c === '"') {
          if (t[i + 1] === '"') {
            campo += '"';
            i++;
          } else comillas = false;
        } else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === d) {
        fila.push(campo);
        campo = '';
      } else if (c === '\n') {
        fila.push(campo);
        filas.push(fila);
        fila = [];
        campo = '';
      } else if (c !== '\r') campo += c;
    }
    if (campo !== '' || fila.length) {
      fila.push(campo);
      filas.push(fila);
    }
    return filas;
  }

  function detectaCSV(t) {
    if (t.indexOf('"') < 0) return null;
    let mejor = null;
    for (const d of [',', ';', '\t']) {
      const filas = parseCSV(t, d);
      const usables = filas.filter((f) => f.some((c) => c.trim() !== ''));
      const conDos = usables.filter((f) => f.length >= 2).length;
      if (conDos >= 2 && (!mejor || conDos > mejor.n)) mejor = { d, filas: usables, n: conDos, total: usables.length };
    }
    if (!mejor || mejor.n < 0.5 * mejor.total) return null;
    return mejor;
  }

  function procesaCSV(usables, d, out) {
    let ini = 0;
    if (
      usables.length &&
      usables[0].length >= 2 &&
      RE_CAB_F.test(normWS(usables[0][0])) &&
      RE_CAB_R.test(normWS(usables[0][1]))
    ) {
      ini = 1;
    }
    for (const f of usables.slice(ini)) emite(f[0] || '', f.slice(1).join(d), out);
  }

  function parseTexto(texto, opciones) {
    const out = { tarjetas: [], dudosas: [] };
    const t = typeof texto === 'string' ? texto : '';
    if (!t.trim()) return out;

    if (!opciones || opciones.csv !== false) {
      const csv = detectaCSV(t);
      if (csv) {
        procesaCSV(csv.filas, csv.d, out);
        return out;
      }
    }

    const L = prepara(t);
    const nb = L.filter(Boolean);
    if (!nb.length) return out;

    const nF = nb.filter((l) => RE_ETQ_F.test(l)).length;
    const nR = nb.filter((l) => RE_ETQ_R.test(l)).length;
    if (nF >= 1 && nR >= 1) {
      procesaEtiquetas(L, out);
      return out;
    }

    // Etiquetas sueltas («Front» / «Back», «Frente» / «Reverso», …) en su renglón.
    const filasTexto = [];
    for (const l of L) {
      if (!l) continue;
      const celdas = l
        .split('\t')
        .map((x, i) => ({ x: i, t: normWS(x) }))
        .filter((c) => c.t);
      if (celdas.length) filasTexto.push({ pi: 0, y: 0, celdas });
    }
    if (modoEtiquetas(filasTexto)) {
      return porEtiquetas(filasTexto, out);
    }
    quitaCabecera(L);
    const sinCab = L.filter(Boolean);
    if (!sinCab.length) return out;

    const nums = [];
    for (const l of sinCab) {
      const m = RE_NUM.exec(l);
      if (m) nums.push(+m[1]);
    }
    const creciente = nums.length >= 2 && nums.every((n, i) => i === 0 || n > nums[i - 1]);
    const mejor = mejorSeparador(sinCab);
    if (creciente) {
      const sepNum = mejor.sep && mejor.n >= nums.length * 0.5 ? mejor.sep : null;
      procesaNumerados(L, out, sepNum);
      return out;
    }

    if (mejor.sep && mejor.n >= 1 && mejor.n >= sinCab.length / 2) {
      procesaSeparador(L, mejor.sep, out);
      return out;
    }
    procesaBloques(L, out);
    return out;
  }

  function esPaginaOPie(texto) {
    return RE_PAG.test(texto) || RE_FRAC.test(texto) || RE_URL.test(texto) || RE_FECHA.test(texto);
  }

  // Renglón con celdas: items agrupados por posición horizontal.
  function normItem(it) {
    const h = Number(it.alto) > 0 ? Number(it.alto) : 10;
    const w = Number(it.ancho) > 0 ? Number(it.ancho) : String(it.t).length * h * 0.5;
    return { x: +it.x, y: +it.y, w, h, t: String(it.t) };
  }

  function celdasDe(items) {
    const cel = [];
    let c = null;
    let finAnt = null;
    for (const it of items) {
      const gap = finAnt === null ? 0 : it.x - finAnt;
      if (!c || gap > 0.9 * it.h) {
        c = { x: it.x, t: '' };
        cel.push(c);
      } else if (gap > 0.15 * it.h && !/\s$/.test(c.t) && !/^\s/.test(it.t)) {
        c.t += ' ';
      }
      c.t += it.t;
      finAnt = it.x + it.w;
    }
    return cel.map((x) => ({ x: x.x, t: normWS(x.t) })).filter((x) => x.t);
  }

  function agrupaLineas(items) {
    const ord = items.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    const grupos = [];
    let g = null;
    for (const it of ord) {
      if (g && Math.abs(it.y - g.y) <= Math.max(1, 0.5 * Math.min(g.h, it.h))) g.items.push(it);
      else {
        g = { y: it.y, h: it.h, items: [it] };
        grupos.push(g);
      }
    }
    const lineas = [];
    for (const gr of grupos) {
      const its = gr.items.slice().sort((a, b) => a.x - b.x);
      const celdas = celdasDe(its);
      if (!celdas.length) continue;
      const h = its.reduce((m, it) => Math.max(m, it.h), 0);
      lineas.push({ y: gr.y, h, celdas, texto: celdas.map((c) => c.t).join(' ') });
    }
    return lineas;
  }

  function saltoPagina(ultTexto, ratio, sigTexto) {
    if (ratio < 0.88) return true;
    return RE_FIN_TARJETA.test(ultTexto) && RE_INICIO_TARJETA.test(sigTexto);
  }

  function deRenglones(paginas) {
    const pags = Array.isArray(paginas) ? paginas : [];
    const P = [];
    for (const pag of pags) {
      const items = (Array.isArray(pag) ? pag : [])
        .filter((it) => it && typeof it.t === 'string' && it.t.trim() !== '' && Number.isFinite(+it.x) && Number.isFinite(+it.y))
        .map(normItem);
      let H = Number(pag && pag.altoPagina);
      if (!(H > 0)) H = items.reduce((m, it) => Math.max(m, it.y + it.h), 0) || 1;
      P.push({ H, lineas: agrupaLineas(items) });
    }

    // Se comparan con todo y números: «¿Escala 1?» y «¿Escala 6?» arriba de dos páginas son tarjetas distintas.
    const igual = (x) => normWS(x).toLowerCase();
    const ES_ETIQUETA = /^(front|back|frente|reverso|anverso|t[ée]rmino|definici[óo]n|term|definition|question|answer|pregunta|respuesta|[qapr])(\s*:)?(\s+(back|reverso|definici[óo]n|definition|answer|respuesta))?$/i;

    // Encabezados y pies: en franja superior/inferior y (patrón de página) o repetidos.
    const enBanda = (l, H) => l.y < 0.07 * H || l.y + l.h > 0.93 * H;
    const aparece = new Map();
    P.forEach((p, pi) =>
      p.lineas.forEach((l) => {
        if (!enBanda(l, p.H)) return;
        const k = igual(l.texto);
        if (!aparece.has(k)) aparece.set(k, new Set());
        aparece.get(k).add(pi);
      })
    );
    const minPag = Math.max(2, Math.ceil(P.length / 2));
    P.forEach((p, pi) => {
      p.lineas = p.lineas.filter((l) => {
        if (!enBanda(l, p.H)) return true;
        if (ES_ETIQUETA.test(l.texto.trim())) return true; // «Front» arriba de cada página no es encabezado
        const frac = /^\s*(\d+)\s*(?:\/|de|of)\s*(\d+)\s*$/i.exec(l.texto);
        if (frac) return !(+frac[1] === pi + 1 && +frac[2] === P.length); // «1/3» puede ser una respuesta
        if (esPaginaOPie(l.texto)) return false;
        if (P.length >= 2 && aparece.get(igual(l.texto)).size >= minPag) return false;
        return true;
      });
    });

    // Etiquetas «Front» / «Back» sueltas: cada etiqueta marca dónde empieza una tarjeta,
    // así que no hace falta adivinar por espacios (funciona aunque la tarjeta cruce de página).
    const filasEtq = [];
    P.forEach((p, pi) =>
      p.lineas.forEach((l) => filasEtq.push({ pi, y: l.y, celdas: l.celdas }))
    );
    if (modoEtiquetas(filasEtq)) {
      return porEtiquetas(filasEtq, { tarjetas: [], dudosas: [] });
    }

    // Espaciado de renglones (de un mismo pliego).
    const medH = mediana(P.flatMap((p) => p.lineas.map((l) => l.h))) || 10;
    const difs = [];
    for (const p of P) {
      for (let i = 1; i < p.lineas.length; i++) {
        const d = p.lineas[i].y - p.lineas[i - 1].y;
        if (d >= 0.6 * medH) difs.push(d);
      }
    }
    difs.sort((a, b) => a - b);
    let thrTabla = Infinity;
    let thrTexto = Infinity;
    if (difs.length) {
      // Renglón típico = percentil 10; se considera uniforme si ni el mayor hueco se separa del típico.
      const minD = percentil(difs, 0.1);
      const maxD = difs[difs.length - 1];
      if (maxD <= 1.25 * minD) thrTabla = 0; // todos iguales: cada renglón es una fila
      else {
        thrTabla = 1.45 * minD;
        thrTexto = 1.45 * minD;
      }
    }

    // ¿Tabla de dos columnas? Busca un arranque de columna derecha repetido.
    const tolX = Math.max(3, 0.5 * medH);
    const arranques = [];
    let conDos = 0;
    for (const p of P) {
      for (const l of p.lineas) {
        if (l.celdas.length >= 2) {
          conDos++;
          arranques.push(l.celdas[1].x);
        }
      }
    }
    arranques.sort((a, b) => a - b);
    let B = null;
    let n = 0;
    for (let i = 0; i < arranques.length; ) {
      let j = i;
      while (j + 1 < arranques.length && arranques[j + 1] - arranques[j] <= tolX) j++;
      if (j - i + 1 > n) {
        n = j - i + 1;
        B = arranques[i];
      }
      i = j + 1;
    }
    const tabla = n >= 3 && n >= 0.5 * conDos;

    const out = { tarjetas: [], dudosas: [] };

    if (tabla) {
      const esDer = (c) => c.x >= B - tolX / 2;
      const filas = [];
      let fila = null;
      let ult = null;
      P.forEach((p, pi) => {
        for (const l of p.lineas) {
          const izq = joinPartes(l.celdas.filter((c) => !esDer(c)).map((c) => c.t));
          const der = joinPartes(l.celdas.filter(esDer).map((c) => c.t));
          const texto = izq || der;
          let nueva;
          if (!ult) nueva = true;
          else if (ult.pi === pi) nueva = l.y - ult.y > thrTabla;
          else nueva = saltoPagina(ult.texto, ult.ratio, texto);
          if (nueva || !fila) {
            fila = { izq: [], der: [] };
            filas.push(fila);
          }
          if (izq) fila.izq.push(izq);
          if (der) fila.der.push(der);
          ult = { pi, y: l.y, texto, ratio: (l.y + l.h) / p.H };
        }
      });
      let ini = 0;
      if (filas.length && filas[0].izq.length && filas[0].der.length) {
        if (RE_CAB_F.test(joinPartes(filas[0].izq)) && RE_CAB_R.test(joinPartes(filas[0].der))) ini = 1;
      }
      for (const f of filas.slice(ini)) emite(joinPartes(f.izq), joinPartes(f.der), out);
      return out;
    }

    // Texto corrido: renglones con blanco donde hay espacio vertical grande.
    const L = [];
    let ult = null;
    P.forEach((p, pi) => {
      for (const l of p.lineas) {
        if (ult) {
          const corta = ult.pi === pi ? l.y - ult.y > thrTexto : saltoPagina(ult.texto, ult.ratio, l.texto);
          if (corta) L.push('');
        }
        L.push(l.texto);
        ult = { pi, y: l.y, texto: l.texto, ratio: (l.y + l.h) / p.H };
      }
    });
    return parseTexto(L.join('\n'), { csv: false });
  }

  async function dePDF(entrada) {
    let buf;
    if (typeof Blob !== 'undefined' && entrada instanceof Blob) {
      if (entrada.size > TOPE_BYTES) throw err('pdf_grande', 'El PDF pasa de 20 MB.');
      buf = await entrada.arrayBuffer();
    } else if (Object.prototype.toString.call(entrada) === '[object ArrayBuffer]') {
      buf = entrada; // sirve también de otro contexto (vm, iframe)
    } else if (ArrayBuffer.isView(entrada)) {
      buf = entrada.buffer.slice(entrada.byteOffset, entrada.byteOffset + entrada.byteLength);
    } else {
      throw err('pdf_malo', 'No es un PDF.');
    }
    if (buf.byteLength > TOPE_BYTES) throw err('pdf_grande', 'El PDF pasa de 20 MB.');
    const cab = new Uint8Array(buf, 0, Math.min(1024, buf.byteLength));
    let ini = '';
    for (let i = 0; i < cab.length; i++) ini += String.fromCharCode(cab[i]);
    if (ini.indexOf('%PDF-') < 0) throw err('pdf_malo', 'No es un PDF.');

    const pdfjs = await import('./vendor/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.mjs';

    let doc;
    try {
      doc = await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    } catch (e) {
      throw err('pdf_malo', 'No se pudo abrir el PDF.');
    }
    try {
      if (doc.numPages > TOPE_PAG) throw err('pdf_grande', 'El PDF tiene más de 300 páginas.');
      const pags = [];
      let letras = 0;
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const vp = page.getViewport({ scale: 1 });
        const tc = await page.getTextContent();
        const items = [];
        for (const it of tc.items) {
          if (!it.str || !it.str.trim()) continue;
          const tr = it.transform;
          const pt = vp.convertToViewportPoint(tr[4], tr[5]);
          const h = it.height || Math.abs(tr[3]) || 10;
          items.push({ x: pt[0], y: pt[1] - h, ancho: it.width || 0, alto: h, t: it.str });
          letras += it.str.trim().length;
        }
        items.altoPagina = vp.height;
        pags.push(items);
      }
      if (letras === 0) throw err('pdf_sin_texto', 'El PDF no tiene texto (parece escaneado).');
      return deRenglones(pags);
    } finally {
      try {
        await doc.destroy();
      } catch (e) {
        /* nada que hacer */
      }
    }
  }

  function parseTextoPublico(texto) {
    return parseTexto(texto);
  }

  global.ComunidadGizmo = {
    deTexto: parseTextoPublico,
    deRenglones,
    dePDF,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
