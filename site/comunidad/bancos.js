/* Bancos de preguntas propios: crearlos, traer preguntas, compartirlos, buscarlos y jugarlos.
   window.ComunidadBancos = {crea(ui) → {lista, uno}, leeTexto, deTarjetas}. Los archivos se leen en el aparato. */
(function () {
  'use strict';

  var LETRAS = ['A', 'B', 'C', 'D', 'E'];
  var MAX_TEXTO = 2000;      // los mismos topes que c_banco_preguntas en base.sql
  var MAX_OPCION = 400;
  var MAX_BANCO = 500;

  function limpio(t) { return String(t === null || t === undefined ? '' : t).trim(); }

  /* ---------- Leer preguntas (sin pantalla, se prueban aparte) ---------- */

  var RE_OPCION = /^\s*([*✓✔]|\[x\])?\s*\(?([a-eA-E])[).:\-]\s*(.+)$/i;
  var RE_CLAVE = /^\s*(?:respuestas?(?:\s+correctas?)?|correctas?|answer|correct(?:\s+answer)?|clave)\s*[:=]\s*\(?([a-e])\)?(?:[).\s:-].*)?$/i;
  var RE_PORQUE = /^\s*(?:por\s?qu[eé]|explicaci[oó]n|justificaci[oó]n|explanation|retroalimentaci[oó]n|feedback|comentario)\s*[:=]\s*(.*)$/i;
  var RE_NUMERO = /^\s*(?:pregunta\s*)?\d{1,3}\s*[).:\-]\s*/i;

  // Preguntas escritas con sus opciones: «1. ¿…?», «a) …», la correcta con * o «Respuesta: b», y «Porque: …» si hay.
  // Devuelve [{texto, opciones, correcta, porque}]; correcta es -1 si no se dice cuál es.
  function leeTexto(texto) {
    var lista = [];
    var q = null;
    var parte = '';
    var vacia = false;
    function nueva(t) { q = { texto: t.replace(RE_NUMERO, ''), opciones: [], correcta: -1, porque: '' }; lista.push(q); parte = 'texto'; }
    String(texto || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (l) {
      if (!l.trim()) { vacia = true; return; }
      var tras = vacia;
      vacia = false;
      var m;
      if (q && (m = RE_CLAVE.exec(l)) && q.opciones.length) { q.correcta = m[1].toLowerCase().charCodeAt(0) - 97; parte = 'clave'; return; }
      if (q && (m = RE_PORQUE.exec(l)) && q.opciones.length) { q.porque = m[1].trim(); parte = 'porque'; return; }
      m = RE_OPCION.exec(l);
      if (m && q && parte !== 'porque' && m[2].toLowerCase().charCodeAt(0) - 97 === q.opciones.length && q.opciones.length < 5) {
        var t = m[3].trim();
        var marca = !!m[1];
        if (/\s*(\*|✓|✔|\((?:correcta|correct|x)\))\s*$/i.test(t)) { marca = true; t = t.replace(/\s*(\*|✓|✔|\((?:correcta|correct|x)\))\s*$/i, ''); }
        if (marca) q.correcta = q.opciones.length;
        q.opciones.push(t);
        parte = 'opcion';
        return;
      }
      if (!q || (q.opciones.length && (tras || RE_NUMERO.test(l) || parte === 'clave'))) { nueva(l.trim()); return; }
      if (parte === 'texto') q.texto = (q.texto + ' ' + l.trim()).trim();
      else if (parte === 'opcion') q.opciones[q.opciones.length - 1] += ' ' + l.trim();
      else q.porque = (q.porque + ' ' + l.trim()).trim();
    });
    return lista.filter(function (x) { return x.texto && x.opciones.length > 1; }).map(function (x) {
      if (x.correcta >= x.opciones.length) x.correcta = -1;
      return x;
    });
  }

  function igual(t) { return limpio(t).toLowerCase().replace(/\s+/g, ' ').replace(/[.;,]+$/, ''); }

  // Tarjetas → preguntas. Si la tarjeta trae opciones (Kahoot, Excel) se respetan; si no, las otras tres salen de
  // las respuestas de las demás tarjetas, eligiendo las de tamaño parecido para que no se note cuál es.
  function deTarjetas(tarjetas, azar) {
    var rnd = azar || Math.random;
    var fuera = 0;
    var lista = [];
    var cortas = [];
    var ya = {};
    tarjetas.forEach(function (t) {
      var r = limpio(t.r);
      if (!t.opciones && r && r.length <= 200 && !ya[igual(r)]) { ya[igual(r)] = 1; cortas.push(r); }
    });
    function mezcla(a) {
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
      return a;
    }
    tarjetas.forEach(function (t) {
      var f = limpio(t.f);
      var r = limpio(t.r);
      if (t.opciones) {
        lista.push({ texto: f, opciones: t.opciones.slice(0, 5), correcta: t.correcta, porque: limpio(t.porque) });
        return;
      }
      if (!f || !r || r.length > 200 || f.length > MAX_TEXTO || cortas.length < 4) { fuera++; return; }
      var otras = mezcla(cortas.filter(function (x) { return igual(x) !== igual(r); })).slice(0, 24)
        .sort(function (a, b) { return Math.abs(a.length - r.length) - Math.abs(b.length - r.length); }).slice(0, 3);
      var ops = mezcla(otras.concat([r]));
      lista.push({ texto: f, opciones: ops, correcta: ops.indexOf(r), porque: '', armada: true });
    });
    return { preguntas: lista, fuera: fuera };
  }

  // Qué le falta a una pregunta para poder guardarse ('' si está bien).
  function falta(q) {
    var ops = q.opciones.map(limpio);
    if (!limpio(q.texto)) return 'Escribe la pregunta.';
    if (limpio(q.texto).length > MAX_TEXTO) return 'La pregunta es muy larga. Déjala en ' + MAX_TEXTO + ' letras.';
    if (ops.length < 2 || ops.some(function (o) { return !o; })) return 'Escribe al menos dos opciones, sin dejar huecos.';
    if (ops.some(function (o) { return o.length > MAX_OPCION; })) return 'Una opción es muy larga. Déjala en ' + MAX_OPCION + ' letras.';
    if (!(q.correcta >= 0 && q.correcta < ops.length)) return 'Toca la opción correcta.';
    if (limpio(q.porque).length > MAX_TEXTO) return 'La explicación es muy larga. Déjala en ' + MAX_TEXTO + ' letras.';
    return '';
  }

  /* ---------- Pantallas ---------- */

  function crea(ui) {
    var h = ui.h;
    var btn = ui.btn;
    var D = ui.datos;
    var turno = 0;         // cada pantalla nueva invalida las respuestas que venían en camino

    function preguntas(n) { return n + (n === 1 ? ' pregunta' : ' preguntas'); }
    function campo(id, titulo, el, ayuda) {
      return h('div', { class: 'campo' }, h('label', { for: id }, h('span', { text: titulo })), el, ayuda ? h('small', { text: ayuda }) : null);
    }
    function pagina(nodos) { ui.pinta(h('section', { class: 'pant' }, nodos)); }
    function cargando() { pagina(h('p', { class: 'cargando', role: 'status', text: 'Cargando…' })); }
    function fallo(e, otra) {
      pagina(h('div', { class: 'vacio' }, h('h2', { text: e && e.clave === 'no_existe' ? 'Este banco no está disponible' : 'No pude cargar esto' }),
        h('p', { class: 'nota', text: e && e.clave === 'no_existe' ? 'Su autor dejó de compartirlo o lo borró.' : ui.msgError(e) }),
        e && e.clave === 'no_existe' ? btn('Ver otros bancos', 'btn-p bloque', function () { ui.ir('#bancos~publicos'); }) : btn('Reintentar', 'btn-p bloque', otra)));
    }

    /* ----- Listas ----- */

    var VISTAS = [['mios', 'Míos'], ['conmigo', 'Guardados'], ['publicos', 'Descubrir']];
    var VACIO = {
      mios: ['Todavía no tienes bancos', 'Haz uno con tus preguntas. Nace privado: solo lo ves tú.'],
      conmigo: ['Nada guardado todavía', 'Aquí quedan los bancos que te comparten y los públicos que guardes.'],
      publicos: ['No hay bancos con eso', 'Prueba con otra palabra, o haz tú el primero.'],
      reportados: ['Nada por revisar', 'Aquí llegan los bancos de tu grupo que alguien reporte.']
    };

    function lista(que) {
      var mio = ++turno;
      if (!VACIO[que]) que = 'mios';
      ui.cabecera('Bancos de preguntas', { atras: '#biblioteca' });
      var caja = h('div', { class: 'bancos' });
      var mas = h('div');
      var busca = h('input', { class: 'in', id: 'ba-busca', type: 'search', maxlength: '60', autocomplete: 'off', placeholder: 'Tema, materia o apodo' });
      var espera = null;
      var n = 0;
      var pedido = 0;

      function pide(desde) {
        var este = ++pedido;
        if (!desde) { n = 0; caja.setAttribute('aria-busy', 'true'); }
        return D.llama('c_bancos', { que: que, busca: que === 'publicos' ? busca.value.trim() : '', desde: desde || 0 }).then(function (r) {
          if (mio !== turno || este !== pedido) return;
          caja.removeAttribute('aria-busy');
          if (!desde) caja.replaceChildren();
          n += r.bancos.length;
          r.bancos.forEach(function (b) { caja.appendChild(ficha(b)); });
          if (!n) caja.replaceChildren(h('div', { class: 'vacio' }, h('h2', { text: VACIO[que][0] }), h('p', { text: VACIO[que][1] })));
          mas.replaceChildren();
          if (n < r.total) mas.appendChild(btn('Ver más', 'btn-l', function () { ui.accion(this, function () { return pide(n); }); }));
        }, function (e) {
          if (mio !== turno || este !== pedido) return;
          caja.replaceChildren(h('p', { class: 'msg-error', role: 'alert', text: ui.msgError(e) }), btn('Reintentar', 'btn-g', function () { pide(0); }));
        });
      }

      busca.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(function () { pide(0); }, 300); });
      caja.appendChild(h('p', { class: 'cargando', role: 'status', text: 'Cargando…' }));
      pagina([
        h('div', { class: 'seg', role: 'group', 'aria-label': 'Qué bancos ver' }, VISTAS.map(function (v) {
          return h('button', { type: 'button', 'aria-pressed': String(v[0] === que), text: v[1], on: { click: function () { ui.ir('#bancos~' + v[0]); } } });
        })),
        que === 'publicos' ? campo('ba-busca', 'Buscar', busca) : null,
        caja, mas,
        que === 'mios' ? btn('Crear un banco', 'btn-p bloque', function () { datos(null); }) : null,
        ui.estado().yo.rol === 'admin' && que !== 'reportados' ? h('a', { class: 'btn btn-l', href: '#bancos~reportados', text: 'Ver reportes de tu grupo' }) : null]);
      pide(0);
    }

    function ficha(b) {
      return h('a', { class: 'banco', href: '#banco~' + b.id },
        h('div', { class: 'banco-tx' },
          h('b', { text: b.titulo }),
          b.materia ? h('span', { text: b.materia }) : null,
          h('span', { class: 'banco-pie' }, preguntas(b.preguntas) + (b.hechas ? ', llevas ' + b.hechas : '')),
          b.motivos ? h('span', { class: 'msg-error', text: b.motivos.length + (b.motivos.length === 1 ? ' reporte: ' : ' reportes: ') + b.motivos.join(' · ') }) : null),
        h('div', { class: 'banco-de' }, b.mio
          ? h('span', { class: 'etiqueta' + (b.bloqueado ? ' clinico' : ''), text: b.bloqueado ? 'Retirado' : b.publico ? 'Público' : b.personas ? 'Compartido' : 'Privado' })
          : [ui.avatar(b.avatar, 36), h('span', { text: b.apodo })]));
    }

    /* ----- Crear o cambiar datos ----- */

    function datos(b, alGuardar) {
      var ti = h('input', { class: 'in', id: 'ba-titulo', type: 'text', maxlength: '80', value: b ? b.titulo : '' });
      var ma = h('input', { class: 'in', id: 'ba-materia', type: 'text', maxlength: '60', list: 'ba-materias', value: b ? b.materia : '' });
      var de = h('textarea', { class: 'area', id: 'ba-desc', rows: '2', maxlength: '300', value: b ? b.descripcion : '' });
      var fu = b && (b.propio || b.fuente) ? h('input', { class: 'in', id: 'ba-fuente', type: 'text', maxlength: '300', value: b.fuente }) : null;
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      var ok = btn(b ? 'Guardar' : 'Crear', 'btn-p bloque', function () {
        if (!ti.value.trim()) { msg.textContent = 'Ponle un nombre.'; ti.focus(); return; }
        if (fu && b.propio && !fu.value.trim()) { msg.textContent = 'Lo compartido necesita su fuente.'; fu.focus(); return; }
        ui.accion(ok, function () {
          return D.llama('c_banco_guardar', { id: b ? b.id : null, titulo: ti.value.trim(), materia: ma.value.trim(), descripcion: de.value.trim(), fuente: fu ? fu.value.trim() : '' }).then(function (r) {
            hoja.cierra(true);
            if (alGuardar) alGuardar(); else ui.ir('#banco~' + r.id);
          }, function (e) { msg.textContent = e && e.clave === 'tope' ? 'Ya tienes 30 bancos. Borra uno para hacer otro.' : ui.msgError(e); });
        });
      });
      var hoja = ui.abreHoja(b ? 'Datos del banco' : 'Banco nuevo', h('div', { class: 'seccion' },
        b ? null : h('p', { class: 'nota', text: 'Nace privado. Después decides si lo compartes.' }),
        campo('ba-titulo', 'Nombre', ti),
        campo('ba-materia', 'Materia o tema (opcional)', ma),
        h('datalist', { id: 'ba-materias' }, (ui.estado().temas || []).map(function (t) { return h('option', { value: t.nombre }); })),
        campo('ba-desc', 'Descripción (opcional)', de),
        fu ? campo('ba-fuente', 'Fuente', fu) : null,
        msg, ok, btn('Cancelar', 'btn-l', function () { hoja.cierra(); })));
    }

    /* ----- Un banco ----- */

    function uno(arg) {
      var mio = ++turno;
      var partes = String(arg || '').split('~');
      ui.cabecera('Banco de preguntas', { atras: '#biblioteca' });
      cargando();
      var p = { id: partes[0] };
      if (/^[0-9a-f]{32}$/.test(partes[1] || '')) p.llave = partes[1];
      D.llama('c_banco', p).then(function (b) {
        if (mio !== turno) return;
        // La llave del link ya se usó: se quita de la barra para que no se comparta sin querer.
        if (p.llave) history.replaceState(null, '', location.pathname + location.search + '#banco~' + b.id);
        pintaUno(b);
      }, function (e) { if (mio === turno) fallo(e.clave === 'datos' ? { clave: 'no_existe' } : e, function () { uno(arg); }); });
    }

    function recarga(b) { return D.llama('c_banco', { id: b.id }).then(pintaUno, ui.avisaErr); }

    function juego(b) {
      if (!b.preguntas) return null;
      return h('div', { class: 'seccion' },
        btn('Practicar', 'btn-p bloque', function () { ui.ir('#practica~' + b.id); }),
        h('div', { class: 'fila-btns' },
          btn('Jugar contra automáticos', 'btn-g', function () { ui.accion(this, function () { return ui.juegaYa({ banco: b.id, n: 5 }); }); }),
          b.mio && !b.propio ? null : btn('Retar al grupo', 'btn-g', function () { ui.abreHojaReto(b); })));
    }

    function pintaUno(b) {
      ui.cabecera(b.mio ? 'Tu banco' : 'Banco de preguntas', { atras: b.mio ? '#biblioteca' : '#bancos~' + (b.guardado ? 'conmigo' : 'publicos') });
      var estado = b.bloqueado ? 'Retirado por reportes. Solo lo ves tú y el admin de tu grupo.'
        : b.publico ? 'Público: cualquiera que use la página lo encuentra.'
          : b.personas || b.llave ? 'Compartido: solo lo ve quien tú elegiste' + (b.llave ? ' o quien tenga el link.' : '.')
            : 'Privado: solo lo ves tú.';
      var cab = h('div', { class: 'banco-cab' },
        b.materia ? h('p', { class: 'banco-mat', text: b.materia }) : null,
        h('h1', { text: b.titulo }),
        b.descripcion ? h('p', { text: b.descripcion }) : null,
        h('p', { class: 'nota', text: preguntas(b.preguntas) + (b.hechas ? ', llevas ' + b.hechas : '') + (b.personas ? (b.personas === 1 ? '. Lo tiene 1 persona' : '. Lo tienen ' + b.personas + ' personas') : '') + '.' }),
        b.mio ? null : h('div', { class: 'banco-autor' }, ui.avatar(b.avatar, 44), h('span', { text: 'De ' + b.apodo })),
        b.fuente ? h('p', { class: 'nota', text: 'Fuente: ' + b.fuente }) : null,
        b.mio ? null : h('p', { class: 'recuerdo', text: 'Ningún médico ha revisado este banco. Confirma dosis y tratamientos.' }));
      if (b.mio) return pagina([cab, juego(b), h('section', { class: 'seccion' },
        h('p', { class: 'recuerdo', text: estado }),
        b.preguntas ? btn('Compartir', 'btn-g bloque', function () { compartir(b); }) : null), misPreguntas(b), ajustes(b)]);
      if (b.modera && b.lista) return pagina([cab, moderar(b), h('section', { class: 'seccion' }, h('h2', { text: 'Preguntas' }), b.lista.map(renglon))]);
      pagina([cab, juego(b),
        (b.muestra || []).length ? h('section', { class: 'seccion' }, h('header', null, h('h2', { text: 'Algunas preguntas' })),
          h('div', { class: 'lista' }, b.muestra.map(function (t) { return h('div', { class: 'fila' }, h('span', { class: 'txt', text: t })); }))) : null,
        h('section', { class: 'seccion' },
          btn(b.guardado ? 'Quitar de guardados' : 'Guardar en mi lista', b.guardado ? 'btn-l' : 'btn-g bloque', function () {
            ui.accion(this, function () {
              return D.llama('c_banco_seguir', { id: b.id, si: !b.guardado }).then(function () {
                ui.aviso(b.guardado ? 'Ya no está en tu lista' : 'Guardado en tu lista', '');
                if (b.guardado && !b.publico) ui.ir('#bancos~conmigo'); else return recarga(b);
              });
            });
          }),
          b.reportado ? h('p', { class: 'nota', text: 'Ya lo reportaste. Gracias.' }) : btn('Reportar', 'btn-l', function () { reportar(b); }))]);
    }

    function renglon(q) {
      return h('details', { class: 'preg' }, h('summary', { text: q.texto }),
        h('ol', { class: 'preg-ops' }, q.opciones.map(function (o, j) { return h('li', { class: j === q.correcta ? 'ok' : null, text: o + (j === q.correcta ? ' ✓' : '') }); })),
        q.porque ? h('p', { class: 'nota', text: q.porque }) : null);
    }

    function misPreguntas(b) {
      var vistas = 30;
      var caja = h('div', { class: 'seccion' });
      function pinta() {
        caja.replaceChildren.apply(caja, b.lista.slice(0, vistas).map(function (q) {
          var el = renglon(q);
          el.appendChild(h('div', { class: 'fila-btns' },
            btn('Corregir', 'btn-g', function () { editaPregunta(b, q); }),
            btn('Quitar', 'btn-l', function () {
              ui.accion(this, function () {
                return D.llama('c_banco_quitar_pregunta', { id: b.id, pregunta: q.id }).then(function () { ui.aviso('Pregunta quitada', ''); return recarga(b); });
              });
            })));
          return el;
        }).concat(b.lista.length > vistas ? [btn('Ver más (' + (b.lista.length - vistas) + ')', 'btn-l', function () { vistas += 50; pinta(); })] : []));
      }
      pinta();
      return h('section', { class: 'seccion' },
        h('header', null, h('h2', { text: 'Preguntas' }), b.lista.length ? null : h('p', { text: 'Escríbelas una por una o tráelas de un archivo.' })),
        h('div', { class: 'fila-btns' },
          btn('Escribir una', b.lista.length ? 'btn-g' : 'btn-p', function () { editaPregunta(b, null); }),
          btn('Traer varias', 'btn-g', function () { traer(b); })),
        caja);
    }

    function ajustes(b) {
      var confirma = h('div', { class: 'confirma', hidden: true, role: 'group', 'aria-label': 'Confirmar borrar' },
        h('p', { text: '¿Borrar «' + b.titulo + '» con sus ' + preguntas(b.preguntas) + '? También se les quita a quienes lo compartiste. No se puede deshacer.' }),
        h('div', { class: 'fila-btns' },
          btn('Sí, borrar', 'btn-peligro', function () {
            ui.accion(this, function () { return D.llama('c_banco_borrar', { id: b.id }).then(function () { ui.aviso('Banco borrado', ''); ui.ir('#biblioteca'); }); });
          }),
          btn('No, déjalo', 'btn-g', function () { confirma.hidden = true; borrar.hidden = false; })));
      var borrar = btn('Borrar banco', 'btn-l', function () { confirma.hidden = false; borrar.hidden = true; }, { style: 'color:var(--error)' });
      return h('section', { class: 'seccion' }, btn('Cambiar nombre y datos', 'btn-l', function () { datos(b, function () { recarga(b); }); }), borrar, confirma);
    }

    /* ----- Una pregunta ----- */

    // Campos de una pregunta. q se cambia al escribir.
    function campos(q, id) {
      var tx = h('textarea', { class: 'area', id: id + '-t', rows: '3', maxlength: String(MAX_TEXTO), value: q.texto });
      var pq = h('textarea', { class: 'area', id: id + '-p', rows: '2', maxlength: String(MAX_TEXTO), value: q.porque });
      var caja = h('div', { class: 'ops-ed', role: 'radiogroup', 'aria-label': 'Opciones. Marca la correcta' });
      tx.addEventListener('input', function () { q.texto = tx.value; });
      pq.addEventListener('input', function () { q.porque = pq.value; });
      function pinta() {
        caja.replaceChildren.apply(caja, q.opciones.map(function (o, j) {
          var inp = h('input', { class: 'in', type: 'text', maxlength: String(MAX_OPCION), 'aria-label': 'Opción ' + LETRAS[j], placeholder: 'Opción ' + LETRAS[j], value: o });
          inp.addEventListener('input', function () { q.opciones[j] = inp.value; });
          var rad = h('button', { type: 'button', class: 'op-ok', role: 'radio', 'aria-checked': String(j === q.correcta), 'aria-label': 'La correcta es ' + LETRAS[j], text: j === q.correcta ? '✓' : LETRAS[j], on: { click: function () { q.correcta = j; pinta(); } } });
          return h('div', { class: 'op-ed' }, rad, inp, q.opciones.length > 2 ? h('button', { type: 'button', class: 'op-x', 'aria-label': 'Quitar opción ' + LETRAS[j], text: '×', on: { click: function () {
            q.opciones.splice(j, 1);
            if (q.correcta === j) q.correcta = -1; else if (q.correcta > j) q.correcta--;
            pinta();
          } } }) : null);
        }).concat(q.opciones.length < 5 ? [btn('Agregar opción', 'btn-l', function () { q.opciones.push(''); pinta(); })] : []));
      }
      pinta();
      return [campo(id + '-t', 'Pregunta', tx), h('div', { class: 'campo' }, h('span', { text: 'Opciones' }), h('small', { text: 'Toca la letra de la correcta.' }), caja), campo(id + '-p', 'Por qué (opcional)', pq)];
    }

    function manda(q) {
      var x = { texto: limpio(q.texto), opciones: q.opciones.map(limpio), correcta: q.correcta, porque: limpio(q.porque) };
      if (q.id) x.id = q.id;
      return x;
    }

    function editaPregunta(b, vieja) {
      var q = vieja ? { id: vieja.id, texto: vieja.texto, opciones: vieja.opciones.slice(), correcta: vieja.correcta, porque: vieja.porque }
        : { texto: '', opciones: ['', '', '', ''], correcta: -1, porque: '' };
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      function guarda(boton, otra) {
        // Las opciones vacías del final no cuentan.
        while (q.opciones.length > 2 && !limpio(q.opciones[q.opciones.length - 1]) && q.correcta !== q.opciones.length - 1) q.opciones.pop();
        msg.textContent = falta(q);
        if (msg.textContent) return;
        ui.accion(boton, function () {
          return D.llama('c_banco_preguntas', { id: b.id, preguntas: [manda(q)] }).then(function (r) {
            ui.aviso(vieja ? 'Pregunta corregida' : r.repetidas ? 'Esa pregunta ya estaba' : 'Pregunta guardada', '');
            hoja.cierra(true);
            return recarga(b).then(function () { if (otra) editaPregunta(b, null); });
          }, function (e) { msg.textContent = e && e.clave === 'tope' ? 'Este banco ya tiene ' + MAX_BANCO + ' preguntas.' : ui.msgError(e); });
        });
      }
      var hoja = ui.abreHoja(vieja ? 'Corregir pregunta' : 'Pregunta nueva', h('div', { class: 'seccion' }, campos(q, 'pr'), msg,
        btn('Guardar', 'btn-p bloque', function () { guarda(this, false); }),
        vieja ? null : btn('Guardar y escribir otra', 'btn-g bloque', function () { guarda(this, true); }),
        btn('Cancelar', 'btn-l', function () { hoja.cierra(); })));
    }

    /* ----- Traer varias ----- */

    var EJEMPLO = '1. ¿Qué válvula separa la aurícula y el ventrículo izquierdos?\na) Tricúspide\nb) Mitral *\nc) Aórtica\nd) Pulmonar\nPorque: tiene dos valvas y está del lado izquierdo.';

    function traer(b) {
      var mio = ++turno;
      ui.cabecera('Traer preguntas', { atras: '#banco~' + b.id, sub: b.titulo });
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      var area = h('textarea', { class: 'area', id: 'tp-texto', rows: '8', spellcheck: 'false', placeholder: EJEMPLO });
      var entrada = h('input', { type: 'file', class: 'sr', tabindex: '-1', 'aria-label': 'Elegir archivo' });
      ui.lectorListo().then(null, function () { /* se reintenta al elegir archivo */ });
      function lee(boton, promesa) {
        msg.textContent = '';
        ui.accion(boton, function () {
          return promesa().then(function (tarjetas) {
            if (mio !== turno) return;
            var r = deTarjetas(tarjetas);
            if (!r.preguntas.length) { msg.textContent = tarjetas.length ? 'Hacen falta al menos 4 respuestas cortas y distintas para armar opciones.' : 'No encontré preguntas ahí.'; return; }
            revisa(b, r.preguntas, r.fuera);
          }, function (e) { msg.textContent = ui.origenes().msg[e && e.clave] || ui.msgError(e); });
        });
      }
      var elegir = btn('Elegir archivo', 'btn-g bloque', function () { entrada.click(); });
      entrada.addEventListener('change', function () {
        var f = entrada.files && entrada.files[0];
        entrada.value = '';
        if (!f) return;
        if (/\.(txt|md)$/i.test(f.name) && f.size < 2e6) {
          f.text().then(function (t) {
            var l = leeTexto(t);
            if (l.length) revisa(b, l, 0); else deArchivo(f);
          }, function () { deArchivo(f); });
        } else deArchivo(f);
      });
      function deArchivo(f) {
        lee(elegir, function () {
          return ui.lectorListo().then(function () { return window.ComunidadImportar.deArchivo(f); }).then(function (r) {
            return [].concat.apply([], r.mazos.map(function (m) { return m.tarjetas; }));
          });
        });
      }
      var mias = btn('Usar mis tarjetas', 'btn-g bloque', function () {
        lee(mias, function () {
          var todas = [];
          return (function pide() {
            return D.llama('c_tarjetas', { desde: todas.length }).then(function (r) {
              todas = todas.concat(r.tarjetas);
              return r.tarjetas.length && todas.length < Math.min(r.total, 1000) ? pide() : todas;
            });
          })();
        });
      });
      pagina([
        h('h1', { text: 'Trae tus preguntas' }),
        h('p', { class: 'nota', text: 'Todo se lee en tu aparato y lo revisas antes de guardar.' }),
        msg,
        h('section', { class: 'seccion' },
          campo('tp-texto', 'Pega preguntas con sus opciones', area, 'Marca la correcta con * o escribe «Respuesta: b». «Porque:» es opcional.'),
          btn('Leer lo que pegué', 'btn-p bloque', function () {
            var l = leeTexto(area.value);
            msg.textContent = l.length ? '' : 'No encontré preguntas con opciones a), b), c). Revisa el ejemplo.';
            if (l.length) revisa(b, l, 0);
          })),
        h('section', { class: 'seccion' },
          h('h2', { text: 'O desde un archivo' }),
          h('p', { class: 'nota', text: 'Reporte de Kahoot y Excel con opciones entran completos. De Gizmo, Anki, Quizlet y demás entran las tarjetas, y las opciones se arman con las otras respuestas del mazo.' }),
          elegir, entrada,
          ui.estado().tarjetas && ui.estado().tarjetas.total ? mias : null)]);
    }

    function revisa(b, preg, fuera) {
      ++turno;
      ui.cabecera('Revisar preguntas', { atras: '#banco~' + b.id, sub: b.titulo });
      var vistas = 15;
      var cupo = MAX_BANCO - b.preguntas;
      var malas = preg.filter(falta);
      preg = malas.concat(preg.filter(function (q) { return malas.indexOf(q) < 0; }));
      var armadas = preg.some(function (q) { return q.armada; });
      var caja = h('div', { class: 'seccion' });
      var estado = h('p', { class: 'nota', role: 'status' });
      var guardar = btn('', 'btn-p bloque', function () {
        var buenas = preg.filter(function (q) { return !falta(q); }).slice(0, cupo);
        ui.accion(guardar, function () {
          var i = 0, nuevas = 0;
          return (function lote() {
            if (i >= buenas.length) { ui.aviso(nuevas + (nuevas === 1 ? ' pregunta guardada' : ' preguntas guardadas'), ''); ui.ir('#banco~' + b.id); return null; }
            guardar.textContent = 'Guardando ' + i + ' de ' + buenas.length + '…';
            return D.llama('c_banco_preguntas', { id: b.id, preguntas: buenas.slice(i, i + 50).map(manda) }).then(function (r) { nuevas += r.nuevas; i += 50; return lote(); });
          })().then(null, function (e) { ui.avisaErr(e); cuenta(); });
        });
      });
      function cuenta() {
        var ok = preg.filter(function (q) { return !falta(q); }).length;
        var van = Math.min(ok, cupo);
        guardar.textContent = 'Guardar ' + preguntas(van);
        guardar.disabled = !van;
        estado.textContent = [ok < preg.length ? (preg.length - ok) + ' por revisar no se guardan.' : '', ok > cupo ? 'Un banco llega a ' + MAX_BANCO + ' preguntas.' : '', fuera ? fuera + ' tarjetas quedaron fuera por no tener una respuesta corta.' : ''].filter(Boolean).join(' ');
      }
      function fila(q, k) {
        var mal = falta(q);
        var el = h('details', { class: 'preg' + (mal ? ' mal' : ''), open: !!mal }, h('summary', { text: q.texto || 'Sin texto' }), mal ? h('p', { class: 'msg-error', text: mal }) : null, campos(q, 'rv' + k),
          btn('Quitar', 'btn-l', function () { preg.splice(preg.indexOf(q), 1); pinta(); }));
        el.addEventListener('input', cuenta);
        el.addEventListener('click', function () { setTimeout(cuenta, 0); });
        return el;
      }
      function pinta() {
        caja.replaceChildren.apply(caja, preg.slice(0, vistas).map(fila).concat(preg.length > vistas ? [btn('Ver más (' + (preg.length - vistas) + ')', 'btn-l', function () { vistas += 30; pinta(); })] : []));
        cuenta();
      }
      pinta();
      pagina([h('h1', { text: 'Encontré ' + preguntas(preg.length) }),
        armadas ? h('p', { class: 'recuerdo', text: 'Las opciones se armaron con otras respuestas de tus tarjetas. Dales una mirada: puede haber dos correctas.' }) : null,
        guardar, estado, caja]);
    }

    /* ----- Compartir ----- */

    function compartir(b) {
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      var publico = b.publico;
      var elegidos = {};
      b.gente.forEach(function (x) { if (x.tiene) elegidos[x.id] = true; });
      var propio = h('input', { type: 'checkbox', id: 'co-propio' });
      var fuente = h('input', { class: 'in', id: 'co-fuente', type: 'text', maxlength: '300', value: b.fuente });
      var hoja;

      // Antes de compartir por primera vez: material propio y su fuente.
      function listo() {
        if (!b.propio && !propio.checked) { msg.textContent = 'Confirma que las preguntas son tuyas.'; propio.focus(); return null; }
        if (!fuente.value.trim()) { msg.textContent = 'Escribe la fuente: libro, guía o tus notas.'; fuente.focus(); return null; }
        msg.textContent = '';
        if (fuente.value.trim() === b.fuente) return Promise.resolve();
        return D.llama('c_banco_guardar', { id: b.id, titulo: b.titulo, materia: b.materia, descripcion: b.descripcion, fuente: fuente.value.trim() }).then(function () { b.fuente = fuente.value.trim(); });
      }
      function manda(boton, p, despues) {
        var abre = p.publico || p.llave === 'nueva' || (p.personas && p.personas.length);
        var antes = abre ? listo() : Promise.resolve();
        if (!antes) return;
        ui.accion(boton, function () {
          p.id = b.id;
          if (abre) p.propio = true;
          return antes.then(function () { return D.llama('c_banco_compartir', p); }).then(function (r) {
            if (abre) b.propio = true;
            b.llave = r.llave;
            b.publico = r.publico;
            despues();
          }, function (e) { msg.textContent = e && e.clave === 'permiso' ? 'Este banco está retirado por reportes. Pide al admin que lo revise.' : ui.msgError(e); });
        });
      }

      var modos = [[false, 'Privado', 'Solo tú y quienes elijas'], [true, 'Público', 'Cualquiera lo encuentra; se ve tu apodo']].map(function (m) {
        return h('button', { type: 'button', class: 'modo', 'aria-pressed': String(publico === m[0]), on: { click: function () {
          publico = m[0];
          modos.forEach(function (x, i) { x.setAttribute('aria-pressed', String(!!i === publico)); });
        } } }, h('b', { text: m[1] }), h('span', { text: m[2] }));
      });
      var link = h('div', { class: 'seccion' });
      function pintaLink() {
        var url = b.llave ? ui.raizPublica() + '#banco~' + b.id + '~' + b.llave : '';
        link.replaceChildren(h('h3', { text: 'Con un link' }),
          h('p', { class: 'nota', text: b.llave ? 'Quien lo abra y ya use la página se queda con el banco.' : 'Para gente que no está en tu grupo pero ya usa la página.' }),
          b.llave ? h('div', { class: 'fila-btns' },
            btn('Mandar link', 'btn-g', function () { ui.compartirLink(url, b.titulo).then(function (r) { if (r === 'copiado') ui.aviso('Link copiado', ''); }); }),
            btn('Apagar link', 'btn-l', function () { manda(this, { llave: 'no' }, pintaLink); }))
            : btn('Crear link', 'btn-g', function () { manda(this, { llave: 'nueva' }, pintaLink); }));
      }
      pintaLink();
      var grupo = b.gente.length ? h('div', { class: 'lista gente' }, b.gente.map(function (x) {
        var c = h('input', { type: 'checkbox', checked: !!x.tiene });
        c.addEventListener('change', function () { if (c.checked) elegidos[x.id] = true; else delete elegidos[x.id]; });
        return h('label', { class: 'fila' }, ui.avatar(x.avatar, 36), h('span', { class: 'txt' }, h('b', { text: x.apodo }), x.grupo ? null : h('span', { text: 'Entró por link' })), c);
      })) : h('p', { class: 'nota', text: 'Todavía no hay nadie más en tu grupo.' });
      var guardar = btn('Guardar', 'btn-p bloque', function () {
        if (publico && b.preguntas < 5) { msg.textContent = 'Para hacerlo público necesita al menos 5 preguntas.'; return; }
        manda(guardar, { publico: publico, personas: Object.keys(elegidos) }, function () { hoja.cierra(true); ui.aviso('Listo', ''); });
      });
      hoja = ui.abreHoja('Compartir banco', h('div', { class: 'seccion' },
        h('div', { class: 'modos', role: 'group', 'aria-label': 'Quién lo ve' }, modos),
        b.propio ? null : h('label', { class: 'marca-chk' }, propio, 'Las preguntas son mías, no copiadas de exámenes, libros ni otras apps'),
        campo('co-fuente', 'Fuente', fuente, 'De dónde sale lo que preguntas: libro, guía o tus notas.'),
        h('h3', { text: 'Con gente de tu grupo' }), grupo,
        link, msg, guardar, btn('Cancelar', 'btn-l', function () { hoja.cierra(); })), function () { recarga(b); });
    }

    /* ----- Reportes ----- */

    function reportar(b) {
      var motivos = ['Tiene errores peligrosos', 'Es copiado de un examen o libro', 'Trae datos de pacientes', 'Es ofensivo o no tiene que ver'];
      var hoja = ui.abreHoja('¿Qué tiene de malo?', h('div', { class: 'seccion' }, motivos.map(function (m) {
        return btn(m, 'btn-g bloque', function () {
          ui.accion(this, function () {
            return D.llama('c_banco_reportar', { id: b.id, motivo: m }).then(function () { hoja.cierra(true); ui.aviso('Gracias. Lo va a revisar un admin.', ''); ui.ir('#bancos~publicos'); });
          });
        });
      }), btn('Cancelar', 'btn-l', function () { hoja.cierra(); })));
    }

    function moderar(b) {
      function pon(si) {
        return function () {
          ui.accion(this, function () {
            return D.llama('c_banco_retirar', { id: b.id, si: si }).then(function () { ui.aviso(si ? 'Banco retirado' : 'Banco devuelto', ''); ui.ir('#bancos~reportados'); });
          });
        };
      }
      return h('section', { class: 'seccion' }, h('p', { class: 'recuerdo', text: b.bloqueado ? 'Está retirado: nadie más lo ve.' : 'Alguien lo reportó. Revísalo y decide.' }),
        h('div', { class: 'fila-btns' }, b.bloqueado ? null : btn('Retirarlo', 'btn-peligro', pon(true)), btn(b.bloqueado ? 'Devolverlo' : 'Está bien, quitar reportes', 'btn-g', pon(false))));
    }

    return { ficha: ficha, nuevo: function () { datos(null); }, lista: lista, uno: uno };
  }

  window.ComunidadBancos = { crea: crea, leeTexto: leeTexto, deTarjetas: deTarjetas, falta: falta };
})();
