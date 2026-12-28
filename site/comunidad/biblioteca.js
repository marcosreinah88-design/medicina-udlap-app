/* Biblioteca: un solo lugar para encontrar qué estudiar. Arriba se busca; abajo están los temas de la materia
   en colecciones y los bancos propios, guardados y públicos. También presta su selector a la hoja del reto.
   window.ComunidadBiblioteca.crea(ui, bancos) → {pantalla, coleccion, fallas, hojaTema, selector, corto}. */
(function () {
  'use strict';

  // [clave, nombre, color claro, color oscuro, qué temas entran]. El orden importa: gana la primera que coincide.
  var COLECCIONES = [
    ['cancer', 'Cáncer digestivo', '#8d6be0', '#5a3bb0', /cáncer/i],
    ['esofago', 'Esófago y estómago', '#f58a4b', '#c9470f', /esófago|acalasia|barrett|péptic|dispepsia|gastroparesia|helicobacter|tubo digestivo alto/i],
    ['higado', 'Hígado', '#e8ac3a', '#a5660a', /hepátic|hepatitis|biliar primaria|cirrosis/i],
    ['via', 'Vía biliar y páncreas', '#4b93e0', '#1f529f', /litiasis|colangitis|pancreat/i],
    ['intestino', 'Intestino', '#e7669c', '#a92763', /diarrea|ciclospor|celiaca|crohn|colitis|intestinal|estreñimiento|digestiva baja/i]
  ];
  var ORDEN = ['esofago', 'intestino', 'higado', 'via', 'cancer', 'otros'];
  var OTROS = ['otros', 'Más temas', '#4aa3d8', '#1d5f94', null];

  var CORTOS = {
    'Enfermedad ácido-péptica (úlcera péptica)': 'Úlcera péptica',
    'Enfermedad hepática esteatósica asociada a disfunción metabólica (MASLD)': 'Hígado graso metabólico (MASLD)',
    'Cirrosis: prevenir la descompensación y la muerte': 'Cirrosis: prevenir complicaciones',
    'Hipertensión portal y cirrosis descompensada: Baveno VIII': 'Hipertensión portal (Baveno VIII)',
    'Colangitis aguda: guías de Tokio 2018': 'Colangitis aguda',
    'Detección y referencia oportuna del cáncer gastrointestinal (AMG)': 'Detección del cáncer digestivo'
  };

  function corto(nombre) { return CORTOS[nombre] || nombre; }

  function llano(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  function agrupa(temas) {
    var g = {};
    temas.forEach(function (t) {
      var c = COLECCIONES.filter(function (x) { return x[4].test(t.nombre); })[0] || OTROS;
      var x = g[c[0]] = g[c[0]] || { id: c[0], nombre: c[1], claro: c[2], oscuro: c[3], temas: [], total: 0, hechas: 0 };
      x.temas.push(t);
      x.total += t.total || 0;
      x.hechas += Math.min(t.contestadas || 0, t.total || 0);
    });
    return ORDEN.filter(function (k) { return g[k]; }).map(function (k) {
      g[k].temas.sort(function (a, b) { return corto(a.nombre).localeCompare(corto(b.nombre), 'es'); });
      return g[k];
    });
  }

  // Temas que coinciden con lo escrito: todas las palabras, sin acentos y en cualquier orden.
  function filtra(temas, q) {
    var pal = llano(q).split(/\s+/).filter(Boolean);
    return temas.filter(function (t) {
      var donde = llano(t.nombre + ' ' + corto(t.nombre));
      return pal.every(function (p) { return donde.indexOf(p) >= 0; });
    });
  }

  function crea(ui, BA) {
    var h = ui.h;
    var btn = ui.btn;
    var D = ui.datos;
    var turno = 0;

    function preguntas(n) { return n + (n === 1 ? ' pregunta' : ' preguntas'); }
    function temas() { return (ui.estado() && ui.estado().temas) || []; }

    function dibujo(id, tam) {
      return h('img', { src: 'personajes/i-' + (id === 'otros' ? 'mezcla' : id) + '.webp', alt: '', width: String(tam), height: String(tam), decoding: 'async', draggable: 'false' });
    }

    function buscador(alEscribir, id) {
      var espera = null;
      var campo = h('input', { class: 'in', id: id, type: 'search', maxlength: '60', autocomplete: 'off', enterkeyhint: 'search', placeholder: 'Busca un tema o un banco', 'aria-label': 'Buscar un tema o un banco' });
      campo.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(function () { alEscribir(campo.value.trim()); }, 220); });
      return { el: h('div', { class: 'bi-busca' }, ui.ico('lupa', 22), campo), campo: campo };
    }

    // Cuánto llevas de un tema, en un círculo pequeño.
    function avance(hechas, total) {
      var f = total ? Math.min(1, hechas / total) : 0;
      return h('span', { class: 'bi-av', style: '--f:' + (f * 360).toFixed(0) + 'deg', 'aria-hidden': 'true' }, h('i', { text: f >= 1 ? '✓' : Math.round(f * 100) + '%' }));
    }

    function filaTema(t, alTocar) {
      return h('button', { type: 'button', class: 'bi-tema', on: { click: function () { alTocar(t); } } },
        h('span', { class: 'txt' }, h('b', { text: corto(t.nombre) }), h('span', { text: preguntas(t.total || 0) })),
        avance(t.contestadas || 0, t.total || 0));
    }

    function tarjeta(c, alTocar) {
      return h('button', { type: 'button', class: 'bi-col', style: '--c1:' + c.claro + ';--c2:' + c.oscuro, on: { click: alTocar } },
        dibujo(c.id, 84),
        h('b', { text: c.nombre }),
        h('span', { text: c.pie || preguntas(c.total) }));
    }

    function mezcla() {
      return { id: 'mezcla', nombre: 'Mezcla de todo', claro: '#2f9a86', oscuro: '#00573c', pie: preguntas(temas().reduce(function (a, t) { return a + (t.total || 0); }, 0)) };
    }

    function rejilla(alMezcla, alCol) {
      return h('div', { class: 'bi-cols' }, tarjeta(mezcla(), alMezcla), agrupa(temas()).map(function (c) { return tarjeta(c, function () { alCol(c); }); }));
    }

    function bloque(titulo, contenido, mas) {
      return h('section', { class: 'seccion' }, h('header', { class: 'bi-tit' }, h('h2', { text: titulo }), mas || null), contenido);
    }

    /* ----- Pantalla ----- */

    function pantalla() {
      var mio = ++turno;
      ui.cabecera('Biblioteca', {});
      var normal = h('div', { class: 'pant' });
      var hallado = h('div', { class: 'pant', hidden: true });
      var b = buscador(function (q) { busca(q, normal, hallado); }, 'bi-q');
      var mios = h('div', { class: 'bancos', 'aria-busy': 'true' });
      var otros = h('div', { class: 'bancos', 'aria-busy': 'true' });
      var guardados = h('div');
      normal.appendChild(rejilla(function () { hojaMezcla(); }, function (c) { ui.ir('#coleccion~' + c.id); }));
      normal.appendChild(bloque('Mis bancos', mios, btn('Crear', 'btn-l', function () { BA.nuevo(); })));
      normal.appendChild(guardados);
      normal.appendChild(bloque('De otras personas', otros, h('a', { class: 'btn btn-l', href: '#bancos~publicos', text: 'Ver todos' })));
      if (ui.estado().yo.rol === 'admin') normal.appendChild(h('a', { class: 'btn btn-l', href: '#bancos~reportados', text: 'Ver reportes de tu grupo' }));
      ui.pinta(h('section', { class: 'pant' }, b.el, normal, hallado));

      function trae(que, caja, cuantos, vacio) {
        return D.llama('c_bancos', { que: que }).then(function (r) {
          if (mio !== turno) return;
          caja.removeAttribute('aria-busy');
          caja.replaceChildren.apply(caja, r.bancos.slice(0, cuantos).map(BA.ficha));
          if (!r.bancos.length && vacio) caja.appendChild(h('p', { class: 'bi-nada', text: vacio }));
          if (r.total > cuantos && que !== 'publicos') caja.appendChild(h('a', { class: 'btn btn-l', href: '#bancos~' + que, text: 'Ver los ' + r.total }));
          return r;
        }, function () {
          if (mio !== turno) return;
          caja.removeAttribute('aria-busy');
          caja.replaceChildren(h('p', { class: 'bi-nada', text: 'Sin conexión. Vuelve a entrar en un momento.' }));
        });
      }
      trae('mios', mios, 4, 'Haz el tuyo o tráelo de un archivo. Nace privado.');
      trae('publicos', otros, 5, 'Todavía nadie comparte bancos públicos.');
      var gu = h('div', { class: 'bancos' });
      trae('conmigo', gu, 4, '').then(function (r) { if (mio === turno && r && r.bancos.length) guardados.replaceWith(bloque('Guardados', gu)); });
    }

    var pedido = 0;
    function busca(q, normal, hallado) {
      var este = ++pedido;
      normal.hidden = !!q;
      hallado.hidden = !q;
      if (!q) { hallado.replaceChildren(); return; }
      var loc = filtra(temas(), q);
      var caja = h('div', { class: 'bancos', 'aria-busy': 'true' });
      hallado.replaceChildren.apply(hallado, [
        loc.length ? bloque('Temas', h('div', { class: 'lista' }, loc.map(function (t) { return filaTema(t, hojaTema); }))) : null,
        bloque('Bancos', caja)].filter(Boolean));
      juntaBancos(q).then(function (l) {
        if (este !== pedido) return;
        caja.removeAttribute('aria-busy');
        caja.replaceChildren.apply(caja, l.length ? l.map(BA.ficha) : [h('p', { class: 'bi-nada', text: loc.length ? 'Ningún banco con esas palabras.' : 'Nada con esas palabras. Prueba con otra o haz tú el banco.' })]);
      }, function (e) {
        if (este !== pedido) return;
        caja.replaceChildren(h('p', { class: 'msg-error', role: 'alert', text: ui.msgError(e) }));
      });
    }

    // Los propios y guardados se filtran aquí; los públicos los busca la base.
    function juntaBancos(q) {
      var pal = llano(q).split(/\s+/).filter(Boolean);
      return Promise.all([D.llama('c_bancos', { que: 'mios' }), D.llama('c_bancos', { que: 'conmigo' }), D.llama('c_bancos', { que: 'publicos', busca: q })]).then(function (r) {
        var vistos = {};
        var propios = r[0].bancos.concat(r[1].bancos).filter(function (b) {
          var d = llano(b.titulo + ' ' + (b.materia || '') + ' ' + (b.apodo || ''));
          return pal.every(function (p) { return d.indexOf(p) >= 0; });
        });
        return propios.concat(r[2].bancos).filter(function (b) { if (vistos[b.id]) return false; vistos[b.id] = true; return true; });
      });
    }

    /* ----- Una colección y un tema ----- */

    function coleccion(id) {
      turno++;
      var c = agrupa(temas()).filter(function (x) { return x.id === id; })[0];
      if (!c) { ui.ir('#biblioteca'); return; }
      ui.cabecera(c.nombre, { atras: '#biblioteca' });
      ui.pinta(h('section', { class: 'pant' },
        h('div', { class: 'bi-cab', style: '--c1:' + c.claro + ';--c2:' + c.oscuro }, dibujo(c.id, 104),
          h('div', null, h('h1', { text: c.nombre }), h('p', { text: c.temas.length + (c.temas.length === 1 ? ' tema, ' : ' temas, ') + preguntas(c.total) }))),
        h('div', { class: 'lista' }, c.temas.map(function (t) { return filaTema(t, hojaTema); }))));
    }

    function hojaTema(t) {
      var datos = [];
      if (t.contestadas) datos.push('Llevas ' + t.contestadas + ' contestadas y fallas ' + t.tu + ' %.');
      if (t.grupo !== null && t.grupo !== undefined) datos.push('Tu grupo falla ' + t.grupo + ' %.');
      var hoja = ui.abreHoja(corto(t.nombre), h('div', { class: 'seccion' },
        h('p', { class: 'nota', text: preguntas(t.total || 0) + '. ' + datos.join(' ') }),
        btn('Practicar 10', 'btn-p bloque', function () { hoja.cierra(true); ui.ir('#practica~' + t.id); }),
        btn('Jugar en vivo', 'btn-g bloque', function () { hoja.cierra(true); ui.abreHojaReto(null, t); })));
    }

    function hojaMezcla() {
      var hoja = ui.abreHoja('Mezcla de todo', h('div', { class: 'seccion' },
        h('p', { class: 'nota', text: 'Preguntas de todos los temas: primero las que no has visto y las que fallaste.' }),
        btn('Practicar 10', 'btn-p bloque', function () { hoja.cierra(true); ui.ir('#practica'); }),
        btn('Jugar en vivo', 'btn-g bloque', function () { hoja.cierra(true); ui.abreHojaReto(); })));
    }

    /* ----- Selector para el reto: devuelve {tipo, id, titulo, col} ----- */

    function selector(alElegir) {
      var normal = h('div', { class: 'seccion' });
      var lista = h('div', { class: 'seccion', hidden: true });
      var este = 0;
      var b = buscador(escribe, 'bi-sel');
      function tema(t) { alElegir({ tipo: 'tema', id: t.id, titulo: corto(t.nombre), col: agrupa([t])[0].id }); }
      function filaBanco(x) {
        return h('button', { type: 'button', class: 'bi-tema', on: { click: function () { alElegir({ tipo: 'banco', id: x.id, titulo: x.titulo, col: 'banco' }); } } },
          h('span', { class: 'txt' }, h('b', { text: x.titulo }), h('span', { text: preguntas(x.preguntas) + (x.mio ? '' : ', de ' + x.apodo) })));
      }
      function abre(c) {
        normal.hidden = true;
        lista.hidden = false;
        lista.replaceChildren(btn('Volver a las colecciones', 'btn-l', vuelve), h('div', { class: 'lista' }, c.temas.map(function (t) { return filaTema(t, tema); })));
      }
      function vuelve() { este++; b.campo.value = ''; lista.hidden = true; normal.hidden = false; }
      function escribe(q) {
        if (!q) { vuelve(); return; }
        var yo = ++este;
        var loc = filtra(temas(), q);
        var caja = h('div', { class: 'lista' }, loc.map(function (t) { return filaTema(t, tema); }));
        normal.hidden = true;
        lista.hidden = false;
        lista.replaceChildren(caja);
        juntaBancos(q).then(function (l) {
          if (yo !== este) return;
          l.filter(function (x) { return x.preguntas; }).forEach(function (x) { caja.appendChild(filaBanco(x)); });
          if (!caja.children.length) lista.replaceChildren(h('p', { class: 'bi-nada', text: 'Nada con esas palabras.' }));
        }, function () { /* quedan los temas */ });
      }
      var mios = h('div');
      normal.appendChild(rejilla(function () { alElegir(null); }, abre));
      normal.appendChild(mios);
      D.llama('c_bancos', { que: 'mios' }).then(function (r) {
        var l = r.bancos.filter(function (x) { return x.preguntas; });
        if (l.length) mios.replaceWith(h('h3', { text: 'Mis bancos' }), h('div', { class: 'lista' }, l.map(filaBanco)));
      }, function () { /* sin red: quedan los temas */ });
      return h('div', { class: 'seccion bi-sel' }, b.el, normal, lista);
    }

    return { pantalla: pantalla, coleccion: coleccion, hojaTema: hojaTema, selector: selector, corto: corto, dibujo: dibujo };
  }

  window.ComunidadBiblioteca = { crea: crea, agrupa: agrupa, filtra: filtra, corto: corto };
})();
