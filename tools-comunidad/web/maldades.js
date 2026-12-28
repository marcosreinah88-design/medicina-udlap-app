/* Maldades y apuestas del reto: el interruptor de la sala, las cartas entre pregunta y pregunta,
   la apuesta y lo que se ve cuando a alguien le cae una. Expone window.ComunidadMaldades.crea(o).
   Lo decide todo la base (c_reto_carta, c_reto_apostar); aquí solo se dibuja. Ninguna maldad quita puntos
   ni cambia la respuesta: solo estorba unos segundos, y se puede quitar con el dedo. */
(function () {
  'use strict';

  var CARTAS = {
    niebla: { n: 'Niebla', la: 'niebla', que: 'Le tapa las opciones' },
    hielo: { n: 'Hielo', la: 'hielo', que: 'Le congela las opciones' },
    tinta: { n: 'Tinta', la: 'tinta', que: 'Le mancha la pregunta' },
    revoltijo: { n: 'Revoltijo', la: 'un revoltijo', que: 'Le revuelve las opciones' },
    escudo: { n: 'Escudo', la: 'escudo', que: 'Regresa las maldades', mia: true },
    doble: { n: 'Doble', la: 'doble', que: 'Vales doble en la que sigue', mia: true }
  };
  var AYUDA = {
    niebla: 'Quita la niebla con el dedo',
    hielo: 'Toca el hielo cinco veces para romperlo',
    tinta: 'Limpia la tinta con el dedo',
    revoltijo: 'Fíjate bien: las opciones se cambian de lugar'
  };
  var APUESTAS = [[0, 'Nada'], [25, 'Un cuarto'], [50, 'La mitad'], [100, 'Todo']];
  var DURA = 6000;   // una maldad se quita sola en este tiempo
  // Lugar y tamaño de cada nube o mancha, en % de lo que tapan.
  var NUBES = [[14, 16, 62], [58, 10, 58], [88, 30, 56], [28, 46, 64], [70, 54, 62], [12, 80, 58], [50, 88, 62], [90, 84, 54]];
  var MANCHAS = [[16, 26, 30], [52, 18, 34], [84, 34, 30], [32, 66, 34], [68, 74, 32], [94, 80, 22]];

  function crea(o) {
    var ui = o.ui;
    var h = ui.h;
    var FX = o.fx;
    var muelle = null;       // panel de abajo entre preguntas
    var firma = '';          // lo que muestra el panel, para no volver a dibujarlo igual
    var eligiendo = null;    // carta para la que se está eligiendo a quién
    var mandando = false;
    var quitar = [];         // lo que hay que deshacer al terminar la pregunta
    var dobleEn = -1;

    function img(tipo, tam) {
      return h('img', { src: 'personajes/c-' + tipo + '.webp', alt: '', width: String(tam), height: String(tam), draggable: 'false' });
    }
    function nombre(r, quien) {
      var j = (r.jugadores || []).filter(function (x) { return x.id === quien; })[0];
      return j ? (j.yo ? 'ti' : j.apodo) : 'alguien';
    }
    function yo(r) { return (r.jugadores || []).filter(function (j) { return j.yo; })[0] || {}; }

    /* ----- Sala ----- */

    function sala(r) {
      if (!('trampas' in r)) return null;
      var si = r.trampas;
      var caja = h('section', { class: 'mal-sala', 'aria-label': 'Maldades y apuestas' },
        h('div', { class: 'mal-sala-dib', 'aria-hidden': 'true' }, img('tinta', 52), img('hielo', 52), img('doble', 52)),
        h('div', { class: 'mal-sala-tx' }, h('h2', { text: 'Maldades y apuestas' }),
          h('p', { text: 'Si aciertas ganas cartas para estorbarles a los demás. En la última pregunta puedes apostar tus puntos.' })));
      if (r.creador) {
        var sw = h('button', { type: 'button', class: 'mal-sw', role: 'switch', 'aria-label': 'Maldades y apuestas', 'aria-checked': String(si), on: { click: function () {
          si = !si;
          sw.setAttribute('aria-checked', String(si));
          FX.suena('pop');
          o.llama('c_reto_trampas', { si: si }).then(null, function (e) { si = !si; sw.setAttribute('aria-checked', String(si)); ui.avisaErr(e); });
        } } }, h('i'));
        caja.appendChild(sw);
      } else caja.hidden = !si;
      caja.__pon = function (x) { if (r.creador) { if (!mandando) { si = x.trampas; sw.setAttribute('aria-checked', String(si)); } } else caja.hidden = !x.trampas; };
      return caja;
    }

    /* ----- Entre preguntas: cartas y apuesta ----- */

    // Devuelve true si hay panel (y entonces la barra de reacciones no estorba).
    function entre(r, visible) {
      var hay = visible && r.fase === 'resultado' && ('mano' in r) && r.mano && (r.sigue_apuesta || r.mano.length > 0 || r.jugada);
      if (!hay) { cierra(); return false; }
      var f = JSON.stringify([r.i, r.mano, r.jugada, r.apostado, eligiendo]);
      if (muelle && f === firma) return true;
      var nuevo = !muelle;
      firma = f;
      if (nuevo) {
        muelle = h('section', { class: 'mal-muelle', 'aria-label': 'Antes de la que sigue' });
        o.raiz.appendChild(muelle);
        o.raiz.classList.add('con-muelle');
        FX.suena('sube');
      }
      var barra = h('i');
      muelle.replaceChildren(h('div', { class: 'mal-tiempo', 'aria-hidden': 'true' }, barra));
      var falta = Math.max(1, r.sigue - o.ahora());
      barra.animate([{ transform: 'scaleX(' + Math.min(1, falta / 12000) + ')' }, { transform: 'scaleX(0)' }], { duration: falta, fill: 'both' });
      if (eligiendo && r.mano.indexOf(eligiendo) >= 0 && !r.jugada) { muelle.appendChild(aQuien(r)); return true; }
      eligiendo = null;
      if (r.sigue_apuesta) muelle.appendChild(apuesta(r));
      if (r.jugada) muelle.appendChild(yaJugue(r));
      else if (r.mano.length) muelle.appendChild(cartas(r, nuevo));
      return true;
    }

    function cierra() {
      eligiendo = null;
      firma = '';
      if (!muelle) return;
      muelle.remove();
      muelle = null;
      o.raiz.classList.remove('con-muelle');
    }

    function apuesta(r) {
      var base = Math.max(400, yo(r).puntos || 0);
      return h('div', { class: 'mal-apuesta' },
        h('h2', { text: (r.i + 2 === r.total ? 'La última' : 'La que sigue') + ' es de apuesta. ¿Cuánto arriesgas?' }),
        h('div', { class: 'mal-fichas', role: 'group', 'aria-label': 'Cuánto apuestas' }, APUESTAS.map(function (a) {
          return h('button', { type: 'button', 'aria-pressed': String((r.apostado || 0) === a[0]), on: { click: function () {
            FX.suena(a[0] === 100 ? 'redoble' : 'pop');
            FX.vibra(a[0] ? 20 : 8);
            manda('c_reto_apostar', { pct: a[0] });
          } } }, h('b', { text: a[1] }), h('span', { text: a[0] ? '± ' + Math.round(base * a[0] / 100) : 'Sin riesgo' }));
        })));
    }

    function cartas(r, reparte) {
      return h('div', { class: 'mal-mano', role: 'group', 'aria-label': 'Tus cartas' }, r.mano.map(function (tipo, n) {
        var c = CARTAS[tipo];
        return h('button', { type: 'button', class: 'mal-carta' + (reparte && !o.quieto() ? ' reparte' : ''), 'data-t': tipo, style: '--n:' + n, on: { click: function () {
          FX.suena('toca');
          if (c.mia) manda('c_reto_carta', { carta: tipo });
          else { eligiendo = tipo; entre(o.estado(), true); }
        } } }, img(tipo, 64), h('span', null, h('b', { text: c.n }), h('small', { text: c.que })));
      }));
    }

    function aQuien(r) {
      var c = CARTAS[eligiendo];
      var carta = eligiendo;
      var otros = r.jugadores.filter(function (j) { return !j.yo && j.activo !== false; }).sort(function (a, b) { return b.puntos - a.puntos; });
      return h('div', { class: 'mal-quien' },
        h('div', { class: 'mal-quien-cab' }, img(carta, 44), h('h2', { text: '¿A quién le echas ' + c.la + '?' }),
          h('button', { type: 'button', class: 'mal-x', 'aria-label': 'Volver a tus cartas', on: { click: function () { eligiendo = null; entre(o.estado(), true); } } }, ui.ico('cerrar', 20))),
        h('div', { class: 'mal-gente' }, otros.map(function (j, i) {
          return h('button', { type: 'button', on: { click: function () {
            FX.suena('volar');
            FX.vibra(25);
            manda('c_reto_carta', { carta: carta, a: j.id }, 'A ' + j.apodo + ' ya le van a caer dos. Elige a alguien más.');
          } } }, ui.avatar(j.avatar, 56), h('b', { text: j.apodo }), h('small', { text: i === 0 ? 'Va primero' : j.puntos + ' pts' }));
        })));
    }

    function yaJugue(r) {
      var c = CARTAS[r.jugada.tipo];
      var tx = r.jugada.tipo === 'escudo' ? 'Escudo puesto para la que sigue' : r.jugada.tipo === 'doble' ? 'Vales doble en la que sigue' : 'Va ' + c.la + ' para ' + nombre(r, r.jugada.a);
      return h('p', { class: 'mal-lista', role: 'status' }, img(r.jugada.tipo, 44), h('b', { text: tx }));
    }

    function manda(fn, p, tope) {
      if (mandando) return;
      mandando = true;
      muelle.classList.add('va');
      o.llama(fn, p).then(function (r) {
        mandando = false;
        if (muelle) muelle.classList.remove('va');
        eligiendo = null;
        if (r && r.fase) o.aplica(r);
      }, function (e) {
        mandando = false;
        if (muelle) muelle.classList.remove('va');
        if (e && e.clave === 'tope') ui.aviso(tope || 'Ya no se puede', 'error');
        else if (e && e.clave === 'red') ui.aviso('No alcanzó a llegar. Toca otra vez.', 'error');
        else o.sondea();       // casi siempre: ya empezó la que sigue
      });
    }

    /* ----- Durante la pregunta ----- */

    // Mientras se lee: quién le echó qué a quién. En el hueco donde van a salir las opciones.
    function avisa(r, hueco) {
      if (r.mia_carta === 'doble') dobleEn = r.i;
      var g = r.golpes || [];
      if (!g.length) return;
      var mios = g.filter(function (x) { return x.a === yo(r).id; });
      var otros = g.filter(function (x) { return x.a !== yo(r).id; });
      var por = {};
      (r.jugadores || []).forEach(function (j) { por[j.id] = j; });
      var caja = h('div', { class: 'mal-avisos' + (o.quieto() ? ' quieto' : '') });
      mios.forEach(function (x, n) {
        var tx = x.rebote ? 'Tu maldad rebotó en un escudo' : (por[x.de] ? por[x.de].apodo : 'Alguien') + ' te echó ' + CARTAS[x.tipo].la;
        caja.appendChild(h('div', { class: 'mal-golpe', role: 'status', style: '--n:' + n }, img(x.tipo, 84), h('div', null, h('b', { text: tx }), h('span', { text: AYUDA[x.tipo] }))));
      });
      if (otros.length) caja.appendChild(h('div', { class: 'mal-otros' }, otros.slice(0, mios.length ? 2 : 5).map(function (x, n) {
        var a = por[x.a], de = por[x.de];
        if (!a || !de) return null;
        return h('p', { style: '--n:' + n }, x.rebote ? null : ui.avatar(de.avatar, 34, 'feliz'), img(x.tipo, 38), ui.avatar(a.avatar, 34, 'triste'),
          h('span', { text: x.rebote ? 'A ' + a.apodo + ' le rebotó' : de.apodo + ' a ' + a.apodo }));
      })));
      hueco.appendChild(caja);
      if (mios.length) { FX.suena('volar'); FX.vibra([30, 40, 30]); }
      quitar.push(function () { caja.remove(); });
    }

    // Al salir las opciones: lo que me cayó a mí.
    function golpea(r, tarjeta, opciones, botones) {
      termina();
      var resta = DURA - (o.ahora() - r.abre);
      if (resta < 500) return;
      (r.golpes || []).forEach(function (x) {
        if (x.a !== yo(r).id) return;
        if (x.tipo === 'niebla') tapa(opciones, 'mal-nube', NUBES, resta, opciones);
        else if (x.tipo === 'tinta') tapa(tarjeta, 'mal-mancha', MANCHAS, resta, opciones);
        else if (x.tipo === 'hielo') congela(opciones, resta);
        else revuelve(opciones, botones);
      });
    }

    // Que un toque para quitar la maldad no cuente como respuesta. Las opciones se ven apagadas y no hacen caso
    // hasta que la persona deja de tocar un momento (cada toque de más vuelve a empezar la espera, con un tope).
    function protege(opciones, ms) {
      var tope = performance.now() + 1800;
      var t = null;
      function para(e) { e.preventDefault(); e.stopPropagation(); }
      function otra(e) { if (e) e.stopPropagation(); clearTimeout(t); t = setTimeout(listo, Math.max(0, Math.min(ms, tope - performance.now()))); }
      function listo() {
        clearTimeout(t);
        opciones.classList.remove('espera');
        opciones.removeEventListener('click', para, true);
        opciones.removeEventListener('pointerdown', otra, true);
        opciones.removeEventListener('pointerup', otra, true);
      }
      opciones.classList.add('espera');
      opciones.addEventListener('click', para, true);
      opciones.addEventListener('pointerdown', otra, true);
      opciones.addEventListener('pointerup', otra, true);
      otra();
      quitar.push(listo);
    }

    // El navegador no convierte en clic ni en desliz un toque que cayó sobre la maldad.
    function noToque(e) { if (e.cancelable) e.preventDefault(); }

    // Un dedo que empezó limpiando no contesta al levantarse, aunque ya no quede nada encima de la opción.
    function sinResbalar(capa, opciones) {
      var hasta = 0;
      var limpiando = false;
      function baja(e) { limpiando = e.target.parentNode === capa; }
      function sube() { if (limpiando) hasta = performance.now() + 350; limpiando = false; }
      function toca(e) { if (limpiando || performance.now() < hasta) { e.preventDefault(); e.stopPropagation(); } }
      document.addEventListener('pointerdown', baja, true);
      document.addEventListener('pointerup', sube, true);
      document.addEventListener('pointercancel', sube, true);
      opciones.addEventListener('click', toca, true);
      quitar.push(function () {
        document.removeEventListener('pointerdown', baja, true);
        document.removeEventListener('pointerup', sube, true);
        document.removeEventListener('pointercancel', sube, true);
        opciones.removeEventListener('click', toca, true);
      });
    }

    function tapa(sobre, clase, lugares, resta, opciones) {
      var capa = h('div', { class: 'mal-capa', 'aria-hidden': 'true' });
      function fuera(el) {
        if (el.__va) return;
        el.__va = true;
        el.classList.add('fuera');
        setTimeout(function () { el.remove(); }, 400);
      }
      var todas = lugares.map(function (l, n) {
        var el = h('i', { class: clase + (o.quieto() ? ' quieto' : ''), style: 'left:' + l[0] + '%;top:' + l[1] + '%;width:' + l[2] + '%;--n:' + n + ';--g:' + ((n * 67) % 360) + 'deg' });
        capa.appendChild(el);
        return el;
      });
      // Con el dedo encima se va quitando todo lo que toque.
      function limpia(e) {
        var el = document.elementFromPoint(e.clientX, e.clientY);
        if (el && el.parentNode === capa) { fuera(el); FX.vibra(6); }
      }
      capa.addEventListener('pointerdown', function (e) { if (e.target.releasePointerCapture && e.pointerId !== undefined) { try { e.target.releasePointerCapture(e.pointerId); } catch (x) { /* no la tenía */ } } limpia(e); });
      capa.addEventListener('pointermove', limpia);
      capa.addEventListener('touchstart', noToque, { passive: false });
      sobre.appendChild(capa);
      sinResbalar(capa, opciones);
      var t = setTimeout(function () { todas.forEach(function (el, n) { setTimeout(function () { fuera(el); }, n * 50); }); }, Math.max(0, resta - 700));
      quitar.push(function () { clearTimeout(t); capa.remove(); });
    }

    function congela(opciones, resta) {
      var golpes = 0;
      var hielo = h('button', { type: 'button', class: 'mal-hielo', 'aria-label': 'Hielo: tócalo cinco veces para romperlo' }, img('hielo', 92), h('b', { text: 'Toca para romperlo' }), h('span', { class: 'mal-grietas', 'aria-hidden': 'true' }));
      function rompe() {
        if (!hielo.isConnected) return;
        FX.estalla(hielo, 34, '#bfe9ff');
        FX.suena('pop');
        hielo.remove();
        opciones.classList.remove('helada');
        protege(opciones, 420);
      }
      hielo.addEventListener('touchstart', noToque, { passive: false });
      hielo.addEventListener('pointerdown', golpe);
      hielo.addEventListener('click', function (e) { if (!e.detail) golpe(); });   // con teclado o lector de pantalla
      function golpe() {
        golpes++;
        hielo.setAttribute('data-g', String(golpes));
        FX.suena('tic');
        FX.vibra(15);
        if (!o.quieto()) hielo.animate([{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-1deg)' }, { transform: 'translateX(6px) rotate(1deg)' }, { transform: 'none' }], { duration: 170 });
        if (golpes >= 5) rompe();
      }
      opciones.classList.add('helada');
      opciones.appendChild(hielo);
      var t = setTimeout(rompe, resta);
      quitar.push(function () { clearTimeout(t); hielo.remove(); opciones.classList.remove('helada'); });
    }

    function revuelve(opciones, botones) {
      var veces = o.quieto() ? 1 : 3;
      var relojes = [];
      function una(n) {
        var antes = botones.map(function (b) { return b.getBoundingClientRect(); });
        // Cada vuelta recorre distinto, para que ninguna quede en su lugar.
        botones.forEach(function (b, i) { b.style.order = String((i * (botones.length % 2 ? 2 : 1) + n + 1) % botones.length); });
        if (o.quieto()) return;
        opciones.classList.add('gira');
        botones.forEach(function (b, i) {
          var r = b.getBoundingClientRect();
          b.animate([{ transform: 'translate(' + (antes[i].left - r.left) + 'px,' + (antes[i].top - r.top) + 'px)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.4, 1.2, .5, 1)' });
        });
        FX.suena('volar');
        relojes.push(setTimeout(function () { opciones.classList.remove('gira'); }, 400));
      }
      for (var n = 0; n < veces; n++) relojes.push(setTimeout(una, o.quieto() ? 0 : 650 + n * 1500, n));
      quitar.push(function () { relojes.forEach(clearTimeout); opciones.classList.remove('gira'); });
    }

    function termina() {
      quitar.forEach(function (f) { f(); });
      quitar = [];
    }

    // Etiquetas junto al número de pregunta.
    function fichas(r) {
      var x = [];
      if (r.apuesta) x.push(h('span', { class: 'reto-chip mal-ficha', text: r.apostado ? 'Apostaste ' + { 25: 'un cuarto', 50: 'la mitad', 100: 'todo' }[r.apostado] : 'Pregunta de apuesta' }));
      if (r.mia_carta) x.push(h('span', { class: 'reto-chip mal-mia' }, img(r.mia_carta, 24), CARTAS[r.mia_carta].n));
      return x;
    }

    // En el resultado: si valió doble y cómo salió la apuesta.
    function cuentas(r, ok) {
      var x = [];
      if (ok && dobleEn === r.i) x.push(h('span', { class: 'mal-doble' }, img('doble', 34), 'Doble'));
      var a = r.mis && r.mis.aposto;
      if (a) x.push(h('span', { class: 'mal-gana' + (a < 0 ? ' pierde' : ''), text: (a > 0 ? 'Apuesta ganada: +' : 'Apuesta perdida: −') + Math.abs(a) }));
      return x;
    }

    return { sala: sala, entre: entre, cierra: cierra, avisa: avisa, golpea: golpea, termina: termina, fichas: fichas, cuentas: cuentas };
  }

  window.ComunidadMaldades = { crea: crea, CARTAS: CARTAS };
})();
