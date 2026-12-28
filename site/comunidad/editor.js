/* Editor del personaje, insignia y barra de nivel. window.ComunidadEditor.crea(ui) devuelve
   {pieza, abre, barra, insignia, sube}. Las piezas y los niveles están en personaje.js. */
(function () {
  'use strict';

  function crea(ui) {
    var h = ui.h;
    var P = window.ComunidadPersonaje;
    var AV = window.ComunidadAvatares;
    var FX = window.ComunidadEfectos;
    var CANDADO = '<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="10" rx="2.500"/>';

    function candado() {
      var t = document.createElement('template');
      t.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + CANDADO + '</svg>';
      return t.content.firstChild;
    }

    // Vista previa, pestañas y rejilla. Devuelve {el, valor()}.
    function pieza(opts) {
      var p = P.lee(opts.avatar || 0);
      if (p.animal >= AV.total) p.animal = 0;
      var nivel = opts.nivel || 1;
      var parte = P.PARTES[0];
      var previa = h('div', { class: 'ed-previa' });
      var nombre = h('p', { class: 'ed-nombre', role: 'status' });
      var grid = h('div', { class: 'rejilla-av ed-rejilla', role: 'group' });
      var tabs = P.PARTES.map(function (x) {
        return h('button', { type: 'button', 'aria-pressed': String(x === parte), text: x.nombre, on: { click: function () {
          parte = x;
          tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', String(P.PARTES[i] === parte)); });
          pintaGrid();
        } } });
      });

      function dicho() {
        var puesto = P.PARTES.filter(function (x) { return x.lista && x.id !== 'fondo' && p[x.id]; })
          .map(function (x) { return x.lista[p[x.id]][0].toLowerCase(); });
        return AV.nombre(p.animal) + (puesto.length ? ' con ' + puesto.join(' y ').replace(/ y (?=.* y )/g, ', ') : '');
      }

      function pintaPrevia(salta) {
        previa.replaceChildren(ui.avatar(P.arma(p), 128));
        nombre.textContent = dicho();
        if (salta && !ui.reducir()) {
          previa.classList.remove('salta');
          void previa.offsetWidth;
          previa.classList.add('salta');
        }
        if (opts.alCambiar) opts.alCambiar(P.arma(p));
      }

      function pintaGrid() {
        grid.setAttribute('aria-label', parte.nombre);
        var total = parte.lista ? parte.lista.length : AV.total;
        var botones = [];
        for (var n = 0; n < total; n++) botones.push(boton(n));
        grid.replaceChildren.apply(grid, botones);
      }

      function boton(n) {
        var q = {};
        Object.keys(p).forEach(function (k) { q[k] = p[k]; });
        q[parte.id] = n;
        var pide = parte.lista ? P.abre(parte.id, n) : 1;
        var cerrada = pide > nivel;
        var nom = parte.lista ? parte.lista[n][0] : AV.nombre(n);
        var b = h('button', {
          type: 'button', class: 'av-btn' + (cerrada ? ' cerrada' : ''), 'aria-pressed': String(p[parte.id] === n),
          'aria-disabled': cerrada ? 'true' : null, 'aria-label': nom + (cerrada ? ', se abre en el nivel ' + pide : '')
        }, ui.avatar(P.arma(q), 52), cerrada ? h('span', { class: 'ed-nivel', 'aria-hidden': 'true' }, candado(), 'Nivel ' + pide) : null);
        b.addEventListener('click', function () {
          if (cerrada) { ui.aviso(nom + ' se abre en el nivel ' + pide + '. Sube jugando y practicando.', ''); return; }
          p[parte.id] = n;
          grid.querySelectorAll('.av-btn').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          FX.suena('pop');
          pintaPrevia(true);
        });
        return b;
      }

      var azar = h('button', { type: 'button', class: 'btn btn-g ed-azar', text: 'Sorpréndeme', on: { click: function () {
        p = P.alAzar(nivel, AV.total);
        FX.suena('entra');
        pintaPrevia(true);
        pintaGrid();
      } } });
      pintaPrevia(false);
      pintaGrid();
      return {
        el: h('div', { class: 'editor' }, previa, nombre, azar, h('div', { class: 'ed-tabs', role: 'group', 'aria-label': 'Partes del personaje' }, tabs), grid),
        valor: function () { return P.arma(p); }
      };
    }

    // Hoja para cambiarlo ya dentro. alGuardar(numero) se llama cuando la base lo aceptó.
    function abre(yo, alGuardar) {
      var ed = pieza({ avatar: yo.avatar, nivel: yo.nivel });
      var guardar = ui.btn('Guardar', 'btn-p bloque', function () {
        ui.accion(guardar, function () {
          var n = ed.valor();
          return ui.datos.llama('c_avatar', { avatar: n }).then(function () {
            yo.avatar = n;
            hoja.cierra();
            FX.suena('fin');
            if (alGuardar) alGuardar(n);
          });
        });
      });
      var hoja = ui.abreHoja('Tu personaje', h('div', { class: 'seccion' }, ed.el,
        h('div', { class: 'ed-pie' }, guardar, ui.btn('Cancelar', 'btn-l', function () { hoja.cierra(); }))));
    }

    function insignia(nivel) {
      return h('span', { class: 'nivel-chip', title: 'Nivel ' + nivel, 'aria-label': 'Nivel ' + nivel, text: String(nivel) });
    }

    // Barra de avance. Con ganados, se llena desde lo que había antes.
    function barra(xp, ganados) {
      var a = P.avance(xp);
      var antes = P.avance(xp - (ganados || 0));
      var i = h('i');
      var desde = antes.nivel === a.nivel ? antes.frac : 0;
      i.style.transform = 'scaleX(' + (ganados && !ui.reducir() ? desde : a.frac).toFixed(3) + ')';
      if (ganados) setTimeout(function () { i.style.transform = 'scaleX(' + a.frac.toFixed(3) + ')'; }, 500);
      return h('div', { class: 'nivel-barra' },
        h('div', { class: 'nivel-tx' }, h('b', { text: 'Nivel ' + a.nivel + ' · ' + a.nombre }),
          h('span', { text: a.sigue === null ? 'Llegaste al último' : xp + ' de ' + a.sigue })),
        h('div', { class: 'nivel-riel', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(a.frac * 100)), 'aria-label': 'Avance al siguiente nivel' }, i));
    }

    // Piezas que se abren entre dos niveles, dibujadas sobre el animal de la persona.
    function piezas(yo, desde, hasta) {
      var lista = [];
      for (var n = desde + 1; n <= hasta; n++) lista = lista.concat(P.nuevas(n));
      var base = P.lee(yo.avatar);
      return h('ul', { class: 'ed-nuevas' }, lista.slice(0, 8).map(function (x) {
        var q = { animal: base.animal, fondo: 0, cabeza: 0, cara: 0, cuello: 0 };
        q[x.parte] = x.n;
        return h('li', null, ui.avatar(P.arma(q), 60), h('span', { text: x.parte === 'fondo' ? 'Fondo ' + x.nombre.toLowerCase() : x.nombre }));
      }));
    }

    // Festejo de nivel nuevo.
    function sube(yo, antes, alCambiar) {
      var a = P.avance(yo.xp);
      var hoja = ui.abreHoja('¡Subiste al nivel ' + a.nivel + '!', h('div', { class: 'seccion subes' },
        h('div', { class: 'ed-previa salta' }, ui.avatar(yo.avatar, 128)),
        h('p', { class: 'ed-rango', text: a.nombre }),
        h('p', { class: 'nota', text: 'Se abrió algo nuevo para tu personaje:' }),
        piezas(yo, antes, a.nivel),
        ui.btn('Cambiar mi personaje', 'btn-p bloque', function () { hoja.cierra(true); abre(yo, alCambiar); }),
        ui.btn('Después', 'btn-l', function () { hoja.cierra(); })));
      FX.suena('fin');
      FX.canones(110);
      FX.lluvia(50);
    }

    return { pieza: pieza, abre: abre, barra: barra, insignia: insignia, sube: sube, piezas: piezas };
  }

  window.ComunidadEditor = { crea: crea };
})();
