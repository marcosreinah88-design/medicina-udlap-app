/* Reto en vivo: escenario a pantalla completa (verde profundo, también en modo claro):
   sala, cuenta, pregunta, resultado y fin con podio. Expone window.ComunidadReto.monta(ctx)
   que devuelve {destruye}. Lo que se ve depende de la hora del servidor (reloj.js), así que todos los
   aparatos cambian a la vez; el sondeo solo trae datos. Todo el texto entra con textContent. */
(function () {
  'use strict';

  var LETRAS = ['A', 'B', 'C', 'D', 'E'];
  var REACCIONES = [['👏', 'Aplauso'], ['🔥', 'Fuego'], ['😂', 'Risa'], ['😱', 'Susto'], ['🧠', 'Cerebro'], ['❤️', 'Corazón']];
  var CLAVE_ABRIR_RETO = 'comunidad.abrirReto';
  var MODOS = { todo: ['nota', 'Música y efectos'], efectos: ['sonido', 'Solo efectos'], nada: ['mudo', 'Sin sonido'] };

  // Trazos de órganos (copiados de tools-estudio/arte-materias.js, solo contorno).
  var FONDO = [
    ['M24 41C11 32 6 25 6 17.5a8.5 8.5 0 0 1 18-3 8.5 8.5 0 0 1 18 3C42 25 37 32 24 41z', 22, 28, 3.4, -10],
    ['M20 15C14 14 7 26 7 37c0 5 4 5 7 4 4-1 6-3 6-7zM28 15c6-1 13 11 13 22 0 5-4 5-7 4-4-1-6-3-6-7zM24 5v15', 170, 18, 3.2, 8],
    ['M20 7C10 7 6 15 6 24s4 17 13 17c6 0 7-5 5-9-2-3-2-6 0-9 3-5 4-16-4-16z', 232, 150, 3.4, -6],
    ['M23 10c-2-4-9-4-10 1-5 0-7 5-5 9-3 4-1 9 3 10 0 5 5 8 9 6 1 2 2 2 3 2zM25 10c2-4 9-4 10 1 5 0 7 5 5 9 3 4 1 9-3 10 0 5-5 8-9 6-1 2-2 2-3 2z', 40, 220, 3.6, 12],
    ['M19 5v9c0 4-3 6-5 9-5 8-1 19 10 19 11 0 17-9 17-18 0-6-4-10-9-10-3 0-5 2-6 1V5', 196, 262, 3.2, -14]
  ];

  function svgEl(nombre, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', nombre);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    return el;
  }

  function fondo() {
    var wrap = document.createElement('div');
    wrap.className = 'reto-fondo';
    wrap.setAttribute('aria-hidden', 'true');
    var svg = svgEl('svg', { viewBox: '0 0 300 300', preserveAspectRatio: 'xMidYMid slice', focusable: 'false' });
    FONDO.forEach(function (f) {
      var g = svgEl('g', { transform: 'translate(' + f[1] + ' ' + f[2] + ') rotate(' + f[4] + ') scale(' + f[3] + ')' });
      g.appendChild(svgEl('path', { d: f[0], fill: 'none', stroke: '#ffffff', 'stroke-opacity': '0.09', 'stroke-width': '0.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(g);
    });
    wrap.appendChild(svg);
    return wrap;
  }

  function corona() {
    var s = svgEl('svg', { viewBox: '0 0 40 24', class: 'corona', 'aria-hidden': 'true', focusable: 'false' });
    s.appendChild(svgEl('path', { d: 'M3 21L6 7L14 15L20 4L26 15L34 7L37 21Z', fill: '#f2c94c', stroke: '#7a5a00', 'stroke-width': '1.4', 'stroke-linejoin': 'round' }));
    s.appendChild(svgEl('circle', { cx: '6', cy: '5', r: '2', fill: '#f2c94c', stroke: '#7a5a00', 'stroke-width': '1' }));
    s.appendChild(svgEl('circle', { cx: '20', cy: '3', r: '2', fill: '#f2c94c', stroke: '#7a5a00', 'stroke-width': '1' }));
    s.appendChild(svgEl('circle', { cx: '34', cy: '5', r: '2', fill: '#f2c94c', stroke: '#7a5a00', 'stroke-width': '1' }));
    return s;
  }

  function monta(ctx) {
    var D = ctx.datos;
    var ui = ctx.ui;
    var h = ui.h;
    var FX = window.ComunidadEfectos;
    var MU = window.ComunidadMusica;
    var AV = window.ComunidadAvatares;
    var R = window.ComunidadReloj.crea();
    var id = ctx.id;
    var vivo = true;
    var ocupado = false;
    var pendiente = false;      // pidieron sondear mientras había una llamada en curso
    var tm = null;
    var cuadroId = null;
    var errores = 0;
    var intentoUnir = false;
    var ultimo = null;          // última respuesta de c_reto
    var claveFase = null;       // fase:i (o sala) de lo pintado
    var momento = null;         // parte de la fase que ya se mostró
    var preguntaVista = null;   // {i, pregunta}: el servidor no la repite
    var eleccion = null;        // {i, opcion, t, estado}: mi respuesta, aunque la red falle
    var timers = [];
    var vista = {};             // elementos vivos de la pantalla actual
    var filas = new Map();
    var enSala = {};
    var reacVistas = {};
    var lugares = {};
    var puntosVistos = {};
    var bloqueo = null;
    var pidiendo = false;
    var ultimaReac = 0;
    var tablaEl = h('ul', { class: 'tabla-reto', 'aria-label': 'Puntos de la sala' });
    var cuerpo = h('div', { class: 'reto-cuerpo' });
    var raiz = h('section', { class: 'reto pant' });
    var red = h('p', { class: 'reto-red', role: 'status', hidden: true, text: 'Reconectando…' });
    var zonaReac = h('div', { class: 'reac-zona', 'aria-hidden': 'true' });
    var barraReac = h('div', { class: 'reac-barra', role: 'group', 'aria-label': 'Reaccionar', hidden: true },
      REACCIONES.map(function (r, n) {
        return h('button', { type: 'button', class: 'reac-btn', 'aria-label': r[1], text: r[0], on: { click: function () { reacciona(n); } } });
      }));
    var sonidoBtn = h('button', { type: 'button', class: 'reto-sonido', on: { click: function () {
      var modo = { todo: 'efectos', efectos: 'nada', nada: 'todo' }[ui.audio()];
      ui.ponAudio(modo);
      pintaSonido();
      ui.aviso(MODOS[modo][1], '');
      if (modo === 'nada' || modo === 'efectos') MU.para();
      if (modo !== 'nada') { FX.despierta(); FX.suena('entra'); }
      if (modo === 'todo') ambienta();
    } } });

    var MAL = window.ComunidadMaldades.crea({
      ui: ui, fx: FX, raiz: raiz, quieto: quieto, aplica: function (x) { if (vivo) aplica(x); }, sondea: function () { if (vivo) sondea(); },
      ahora: function () { return R.ahora(); }, estado: function () { return ultimo; },
      llama: function (fn, p) { return D.llama(fn, Object.assign({ reto: id }, p), 5000); }
    });

    document.body.classList.add('escena-reto');
    raiz.appendChild(fondo());
    raiz.appendChild(h('div', { class: 'reto-barra-alta' },
      h('button', { type: 'button', class: 'reto-salir', text: 'Salir', on: { click: function () { ctx.ir('#inicio'); } } }),
      red, sonidoBtn));
    raiz.appendChild(cuerpo);
    raiz.appendChild(zonaReac);
    raiz.appendChild(barraReac);
    ctx.sala.replaceChildren(raiz);
    pintaSonido();

    function pintaSonido() {
      var modo = ui.audio();
      sonidoBtn.replaceChildren(ui.ico(MODOS[modo][0], 22));
      sonidoBtn.setAttribute('data-modo', modo);
      sonidoBtn.setAttribute('aria-label', 'Sonido: ' + MODOS[modo][1] + '. Toca para cambiar');
    }

    // Qué música va con lo que se está viendo.
    function ambienta() {
      var f = ultimo && ultimo.fase;
      if (!f) return;
      if (f === 'sala') { MU.pon('sala'); MU.prepara('pregunta').then(null, function () { /* sin audio */ }); }
      else if (f === 'cuenta') { MU.pon('sala'); MU.baja(true); }
      else if (f === 'pregunta') MU.pon('pregunta');
      else if (f === 'resultado') { MU.pon('pregunta'); MU.baja(true); }
      else if (f === 'fin') { if (R.ahora() - ultimo.desde > 4000) MU.pon('fiesta'); else { MU.para(); MU.prepara('fiesta').then(null, function () { /* sin audio */ }); } }
    }

    // La barra del reloj se mueve sola (la anima el navegador, no este código) y sigue la hora del servidor.
    function corre(el, de, a, ini, fin) {
      var x = { ini: ini, an: el.animate([{ transform: 'scaleX(' + de + ')' }, { transform: 'scaleX(' + a + ')' }], { duration: Math.max(1, fin - ini), fill: 'both', easing: 'linear' }) };
      x.an.currentTime = Math.max(0, R.ahora() - ini);
      vista.corre = x;
    }

    function ajustaBarra() {
      var x = vista.corre;
      if (!x) return;
      var t = Math.max(0, R.ahora() - x.ini);
      if (Math.abs((x.an.currentTime || 0) - t) > 70 && x.an.playState === 'running') x.an.currentTime = t;
    }

    function quieto() { return ui.reducir(); }

    function pon(fn, ms) {
      timers.push(setTimeout(function () { if (vivo) fn(); }, Math.max(0, ms)));
    }

    function limpiaTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function ambiente(nombre) { raiz.setAttribute('data-ambiente', nombre); }

    /* ----- Sincronía: sondeo, hora del servidor y reintentos ----- */

    function programa(ms) {
      clearTimeout(tm);
      tm = null;
      if (!vivo || ms === null || document.hidden) return;
      tm = setTimeout(sondea, Math.max(0, ms));
    }

    // Cada cuánto preguntar. Los cambios por reloj se piden justo cuando toca.
    function siguiente(r) {
      var base = { sala: 1200, cuenta: 1500, pregunta: eleccion && eleccion.i === r.i ? 600 : 900, resultado: 1500, fin: 1500 }[r.fase] || 1500;
      if (r.sigue) {
        var falta = r.sigue - R.ahora();
        if (falta < base) return Math.max(60, falta + 25);
      }
      return base;
    }

    function sondea() {
      if (!vivo) return;
      if (ocupado) { pendiente = true; return; }
      if (document.hidden) { programa(null); return; }
      ocupado = true;
      var p = { reto: id };
      if (preguntaVista) p.tengo = preguntaVista.i;
      var envio = performance.now();
      D.llama('c_reto', p, ultimo && ultimo.fase !== 'sala' ? 2500 : 5000).then(function (r) {
        ocupado = false;
        if (!vivo) return;
        R.muestra(envio, performance.now(), Number(r.ahora));
        errores = 0;
        red.hidden = true;
        aplica(r);
      }, function (e) {
        ocupado = false;
        if (!vivo) return;
        if (e && e.clave === 'no_existe') { muestraAviso(ultimo ? 'Este reto se cerró.' : 'Este reto ya empezó o ya no existe. Pide el siguiente.'); return; }
        if (e && e.clave === 'red') {
          errores++;
          if (errores > 1) red.hidden = false;
          // El juego sigue con el reloj local; se insiste pronto porque los demás no esperan.
          programa(Math.min(2000, 120 * Math.pow(2, errores - 1)));
          return;
        }
        if (sinCodigo(e)) return;
        ui.avisaErr(e);
        programa(3000);
      }).then(function () {
        if (pendiente && vivo) { pendiente = false; programa(0); }
      });
    }

    // La sacaron del grupo o salió desde otro aparato: el código ya no sirve y hay que volver a entrar.
    function sinCodigo(e) {
      if (!e || e.clave !== 'codigo') return false;
      vivo = false;
      clearTimeout(tm);
      ctx.ir('#inicio');
      return true;
    }

    function aplica(r) {
      // Una respuesta que se atrasó en la red no regresa el juego a una pantalla anterior.
      if (ultimo && orden(r) < orden(ultimo)) { programa(200); return; }
      if (r.pregunta) preguntaVista = { i: r.i, pregunta: r.pregunta };
      else if (preguntaVista && preguntaVista.i === r.i) r.pregunta = preguntaVista.pregunta;
      if ((r.fase === 'pregunta' || r.fase === 'resultado') && !r.pregunta) { preguntaVista = null; programa(400); return; }

      var yo = (r.jugadores || []).filter(function (j) { return j.yo; })[0];
      if (!yo) {
        if (r.fase !== 'sala') { muestraAviso('Este reto ya empezó y no estabas en la sala.'); return; }
        une();
        return;
      }
      ultimo = r;

      var clave = r.fase === 'sala' || r.fase === 'cuenta' || r.fase === 'fin' ? r.fase : r.fase + ':' + r.i;
      if (clave !== claveFase) {
        claveFase = clave;
        momento = null;
        limpiaTimers();
        MAL.termina();
        MAL.cierra();
        cuerpo.classList.remove('urgente');
        vista = {};
        if (r.fase === 'sala') pintaSala(r);
        else if (r.fase === 'cuenta') pintaCuenta(r);
        else if (r.fase === 'pregunta') pintaPregunta(r);
        else if (r.fase === 'resultado') pintaResultado(r);
        else if (r.fase === 'fin') pintaFin(r);
        window.scrollTo(0, 0);
        (r.jugadores || []).forEach(function (j) { AV.prepara(j.avatar); });
        ambienta();
        marca();
      } else if (r.fase === 'sala') {
        actualizaSala(r);
      } else if (r.fase === 'pregunta') {
        actualizaPregunta(r);
      }
      ajustaBarra();
      if (r.fase === 'sala' && barraReac.parentNode !== vista.sitio) vista.sitio.appendChild(barraReac);
      else if (r.fase !== 'sala' && r.fase !== 'fin' && barraReac.parentNode !== raiz) raiz.appendChild(barraReac);
      barraReac.classList.toggle('muelle', barraReac.parentNode === raiz);
      var muelle = MAL.entre(r, !!vista.lista);
      barraReac.hidden = muelle || !(r.fase === 'sala' || r.fase === 'fin' || r.fase === 'resultado' || (r.fase === 'pregunta' && eleccion && eleccion.i === r.i));
      vuelanReacciones(r);
      programa(siguiente(r));
    }

    function orden(r) {
      return (r.i || 0) * 10 + { sala: -20, cuenta: -10, pregunta: 1, resultado: 2, fin: 1000 }[r.fase];
    }

    function une() {
      if (intentoUnir) { programa(700); return; }
      intentoUnir = true;
      D.llama('c_reto_unir', { reto: id }, 6000).then(function () {
        intentoUnir = false;
        programa(0);
      }, function (e) {
        intentoUnir = false;
        if (!vivo) return;
        if (e && e.clave === 'red') { programa(1000); return; }
        if (sinCodigo(e)) return;
        if (e && e.clave === 'no_existe') muestraAviso('Este reto ya empezó. Pide el siguiente.');
        else { ui.avisaErr(e); programa(3000); }
      });
    }

    function muestraAviso(texto) {
      clearTimeout(tm);
      tm = null;
      limpiaTimers();
      ultimo = null;
      claveFase = 'aviso';
      barraReac.hidden = true;
      cuerpo.replaceChildren(h('div', { class: 'reto-aviso' },
        h('h2', { text: 'No se puede seguir' }),
        h('p', { text: texto }),
        h('button', { type: 'button', class: 'reto-btn-or', text: 'Volver al inicio', on: { click: function () { ctx.ir('#inicio'); } } })));
    }

    // Se llama en cada cuadro: decide qué se ve según la hora del servidor, igual en todos los aparatos.
    function marca() {
      if (!vivo || !ultimo || claveFase === 'aviso') return;
      var ahora = R.ahora();
      var f = ultimo.fase;
      if (f === 'cuenta') marcaCuenta(ahora);
      else if (f === 'pregunta') marcaPregunta(ahora);
      else if (f === 'resultado' && momento !== 'revela' && ahora >= ultimo.abre) { momento = 'revela'; revela(); }
    }

    function lazo() {
      if (!vivo) return;
      marca();
      cuadroId = requestAnimationFrame(lazo);
    }

    /* ----- Reacciones ----- */

    function reacciona(n) {
      var ahora = performance.now();
      if (ahora - ultimaReac < 750) return;
      ultimaReac = ahora;
      vuela(n, null, barraReac.children[n]);
      FX.suena('pop');
      FX.vibra(10);
      D.llama('c_reto_reaccion', { reto: id, n: n }, 3000).then(null, function () { /* una reacción perdida no importa */ });
    }

    function vuela(n, apodo, desde) {
      if (!REACCIONES[n]) return;
      var x = desde ? desde.getBoundingClientRect().left + desde.offsetWidth / 2 : 40 + Math.random() * (window.innerWidth - 80);
      var el = h('div', { class: 'reac', style: 'left:' + Math.round(x) + 'px;--dx:' + Math.round(Math.random() * 60 - 30) + 'px' },
        h('span', { text: REACCIONES[n][0] }), apodo ? h('b', { text: apodo }) : null);
      zonaReac.appendChild(el);
      setTimeout(function () { el.remove(); }, 2300);
    }

    function vuelanReacciones(r) {
      (r.jugadores || []).forEach(function (j) {
        if (!j.reac || j.yo || reacVistas[j.id] === j.reac[1]) return;
        reacVistas[j.id] = j.reac[1];
        vuela(j.reac[0], j.apodo);
      });
    }

    /* ----- Sala ----- */

    function pintaSala(r) {
      ambiente('sala');
      var url = ui.linkGrupo(id);
      var tema = r.tema_nombre || 'Mezcla de temas';
      vista.conteo = h('p', { class: 'reto-contador', role: 'status', 'aria-live': 'polite' });
      vista.rejilla = h('div', { class: 'reto-caen', role: 'list', 'aria-label': 'Jugadores en la sala' });
      vista.tarjetas = {};
      var compartir = h('button', { type: 'button', class: 'reto-btn-l', text: 'Compartir link', on: { click: function () {
        ui.compartirLink(url, 'Reto en vivo').then(function (res) {
          if (res === 'copiado') ui.aviso('Link copiado', '');
          else if (res === 'nada') ui.aviso('No pude copiarlo; cópialo de la barra', 'error');
        });
      } } });
      var empezar = h('button', { type: 'button', class: 'reto-btn-or brillo', text: 'Empezar', on: { click: function () {
        empezar.disabled = true;
        FX.despierta();
        FX.vibra(20);
        (function empieza(intento) {
          D.llama('c_reto_empezar', { reto: id }, 3000).then(sondea, function (e) {
            if (!vivo || claveFase !== 'sala') return;
            // Si se cortó justo después de empezar, el siguiente sondeo lo muestra.
            if (e && e.clave === 'red' && intento < 5) { sondea(); setTimeout(function () { if (vivo && claveFase === 'sala') empieza(intento + 1); }, 400); return; }
            if (sinCodigo(e)) return;
            empezar.disabled = false;
            if (e && e.clave === 'no_existe') sondea();
            else ui.avisaErr(e);
          });
        })(0);
      } } });
      cuerpo.replaceChildren(
        h('div', { class: 'reto-sala-in' },
          h('header', { class: 'reto-cab' },
            h('p', { class: 'reto-etiqueta', text: 'Reto en vivo · ' + (r.total || '') + ' preguntas' }),
            h('h1', { class: 'reto-titulo', text: tema }),
            r.solo ? h('p', { class: 'reto-aviso-datos', text: 'Este banco es solo tuyo: aquí juegas contra los automáticos.' }) : compartir),
          vista.conteo,
          vista.rejilla,
          vista.sitio = h('div', { class: 'reac-sitio' }),
          r.creador && 'rivales' in r ? panelRivales(r) : null,
          vista.maldades = MAL.sala(r),
          r.creador ? empezar : h('p', { class: 'reto-espera', role: 'status' }, 'Esperando a que empiece', h('span', { class: 'puntos', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))),
          h('p', { class: 'reto-aviso-datos', text: 'Aquí todos ven los puntos de todos. Entrar es voluntario.' }),
          h('button', { type: 'button', class: 'reto-link', text: 'Cambiar mi personaje', on: { click: function () {
            ui.editor.abre(ctx.yo(), function () { sondea(); });
          } } }),
          h('button', { type: 'button', class: 'reto-link', text: 'Salir de la sala', on: { click: salirSala } })));
      actualizaSala(r);
    }

    // Quien creó el reto elige cuántos rivales automáticos y qué tan buenos son.
    function panelRivales(r) {
      var n = r.rivales || 0;
      var nivel = r.rivales_nivel || Math.min(3, 1 + Math.floor((((ctx.yo() || {}).nivel || 1) - 1) / 3));
      var cuantos = [0, 1, 2, 3, 4].map(function (v) {
        return h('button', { type: 'button', text: v ? String(v) : 'Nadie', on: { click: function () { n = v; manda(); } } });
      });
      var niveles = ['Tranquilos', 'Parejos', 'Difíciles'].map(function (t, i) {
        return h('button', { type: 'button', text: t, on: { click: function () { nivel = i + 1; manda(); } } });
      });
      var filaNivel = h('div', { class: 'riv-seg', role: 'group', 'aria-label': 'Qué tan buenos son' }, niveles);
      function pintaP() {
        cuantos.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n)); });
        niveles.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === nivel)); });
        filaNivel.hidden = !n;
      }
      function manda() {
        pintaP();
        D.llama('c_reto_rivales', { reto: id, n: n, nivel: nivel }, 5000).then(function () { sondea(); }, function (e) { if (vivo) ui.avisaErr(e); });
      }
      pintaP();
      return h('section', { class: 'riv', 'aria-label': 'Rivales automáticos' },
        h('h2', { text: 'Rivales automáticos' }),
        h('div', { class: 'riv-seg', role: 'group', 'aria-label': 'Cuántos' }, cuantos),
        filaNivel);
    }

    function gente(js) {
      var riv = js.filter(function (j) { return j.rival; }).length;
      var per = js.length - riv;
      return per + (per === 1 ? ' listo' : ' listos') + (riv ? ' y ' + riv + (riv === 1 ? ' automático' : ' automáticos') : '');
    }

    function auto(j) { return j.rival ? h('span', { class: 'auto', text: 'Automático' }) : null; }

    function actualizaSala(r) {
      var js = r.jugadores || [];
      var estan = {};
      vista.conteo.textContent = gente(js);
      if (vista.maldades) vista.maldades.__pon(r);
      js.forEach(function (j, idx) {
        estan[j.id] = true;
        var ya = vista.tarjetas[j.id];
        if (ya) {
          if (ya.__av !== j.avatar) { ya.__av = j.avatar; ya.querySelector('.mece').replaceChildren(ui.avatar(j.avatar, 72)); }
          return;
        }
        var nuevo = !enSala[j.id] && !quieto();
        enSala[j.id] = true;
        var el = h('div', { class: 'reto-jug' + (nuevo ? ' caer' : ''), role: 'listitem', style: nuevo ? 'animation-delay:' + Math.min(idx, 8) * 90 + 'ms' : null },
          h('div', { class: 'mece', style: 'animation-delay:-' + ((idx * 0.7) % 3).toFixed(1) + 's' }, ui.avatar(j.avatar, 72)),
          h('span', { class: 'reto-apodo', text: j.apodo + (j.yo ? ' (tú)' : '') }),
          auto(j) || (j.nivel ? h('span', { class: 'reto-nivel', text: 'Nivel ' + j.nivel }) : null));
        el.__av = j.avatar;
        vista.tarjetas[j.id] = el;
        vista.rejilla.appendChild(el);
        if (nuevo) pon(function () { FX.onda(el, '#7fd1a8', 90); FX.suena('entra'); }, Math.min(idx, 8) * 90 + 520);
      });
      Object.keys(vista.tarjetas).forEach(function (k) {
        if (estan[k]) return;
        vista.tarjetas[k].remove();
        delete vista.tarjetas[k];
      });
    }

    function salirSala() {
      D.llama('c_reto_salir', { reto: id }, 6000).then(function () {
        vivo = false;
        clearTimeout(tm);
        ctx.ir('#inicio');
      }, function (e) { ui.avisaErr(e); });
    }

    /* ----- Cuenta regresiva ----- */

    function pintaCuenta(r) {
      ambiente('cuenta');
      vista.num = h('div', { class: 'reto-cuenta-num', 'aria-hidden': 'true' });
      cuerpo.replaceChildren(
        h('div', { class: 'reto-sala-in reto-centro' },
          h('p', { class: 'reto-etiqueta', text: 'Prepárate' }),
          h('div', { class: 'reto-cuenta' }, vista.num),
          h('div', { class: 'reto-fila-av' }, (r.jugadores || []).slice(0, 12).map(function (j) { return h('div', { class: 'reto-mini' }, ui.avatar(j.avatar, 40)); }))));
      ui.anuncia('El reto empieza en 3 segundos');
    }

    function marcaCuenta(ahora) {
      var falta = ultimo.cierra - ahora;
      var n = falta <= 0 ? '¡Ya!' : falta > 3000 ? '¡Listos!' : String(Math.ceil(falta / 1000));
      if (n === momento) return;
      momento = n;
      vista.num.replaceChildren(h('span', { class: (n.length > 1 ? 'palabra ' : '') + (quieto() ? '' : 'golpe'), text: n }));
      if (n === '¡Ya!') { FX.suena('ya'); FX.estalla(vista.num, 30); FX.vibra(40); }
      else if (n.length === 1) { FX.suena('tic'); FX.onda(vista.num, ['#7fd1a8', '#f2c94c', '#f26b21'][3 - Number(n)] || '#fff', 190); FX.vibra(12); }
    }

    /* ----- Pregunta: primero se lee; las opciones salen a la misma hora para todos ----- */

    function pintaPregunta(r) {
      ambiente('pregunta');
      var q = r.pregunta;
      if (r.mia !== null && r.mia !== undefined) eleccion = { i: r.i, opcion: r.mia, estado: 'llego' };
      vista.barra = h('i');
      vista.seg = h('span', { class: 'reto-seg', 'aria-hidden': 'true' });
      vista.contes = h('p', { class: 'reto-contestaron', role: 'status' });
      vista.fila = h('div', { class: 'reto-fila-av' });
      vista.envio = h('p', { class: 'reto-envio', role: 'status' });
      vista.contestaron = {};
      vista.opciones = h('div', { class: 'reto-opciones guardadas' });
      vista.botones = (q.opciones || []).map(function (texto, j) {
        var b = h('button', { type: 'button', class: 'ans reto-op', 'data-c': LETRAS[j], disabled: true, 'aria-label': 'Opción ' + LETRAS[j] + ': ' + texto, style: '--j:' + j },
          h('span', { class: 'L', 'aria-hidden': 'true', text: LETRAS[j] }),
          h('span', { class: 'txt', text: texto }));
        b.addEventListener('click', function () { responde(j, b); });
        vista.opciones.appendChild(b);
        return b;
      });
      var yo = (r.jugadores || []).filter(function (j) { return j.yo; })[0];
      cuerpo.replaceChildren(
        h('div', { class: 'reto-top' },
          h('div', { class: 'reto-marcador' },
            h('span', { class: 'reto-chip', text: 'Pregunta ' + (r.i + 1) + ' de ' + (r.total || '') }),
            r.i > 0 && yo ? h('span', { class: 'reto-chip puntos-mios', text: yo.puntos + ' pts · ' + yo.lugar + '.º' }) : null,
            MAL.fichas(r)),
          vista.seg),
        h('div', { class: 'reto-barra' }, vista.barra),
        vista.tarjeta = h('div', { class: 'reto-tarjeta' + (quieto() ? '' : ' voltea') }, q.pista ? h('p', { class: 'pista', text: q.pista }) : null, h('h1', { class: 'reto-enunciado', tabindex: '-1', text: q.texto })),
        vista.opciones,
        vista.envio,
        vista.contes,
        vista.fila);
      vista.hueco = h('div', { class: 'reto-hueco' });
      vista.opciones.parentNode.insertBefore(vista.hueco, vista.opciones);
      vista.hueco.appendChild(vista.opciones);
      if (R.ahora() < r.abre) MAL.avisa(r, vista.hueco);
      ui.anuncia('Pregunta ' + (r.i + 1) + '. ' + q.texto);
      if (eleccion && eleccion.i === r.i) pintaEleccion();
      actualizaPregunta(r);
    }

    function marcaPregunta(ahora) {
      var r = ultimo;
      if (ahora < r.abre) {
        // La barra se llena mientras se lee.
        if (momento !== 'lee') { momento = 'lee'; vista.seg.textContent = ''; cuerpo.classList.add('leyendo'); corre(vista.barra, 0, 1, r.desde, r.abre); }
        return;
      }
      if (momento === null || momento === 'lee') {
        momento = 'abierta';
        corre(vista.barra, 1, 0, r.cierra - r.dura_ms, r.cierra);
        cuerpo.classList.remove('leyendo');
        vista.opciones.classList.remove('guardadas');
        MAL.termina();
        if (!quieto() && ahora - r.abre < 1200) { vista.opciones.classList.add('salen'); FX.suena('abre'); }
        if (!(eleccion && eleccion.i === r.i)) { vista.botones.forEach(function (b) { b.disabled = false; }); MAL.golpea(r, vista.tarjeta, vista.opciones, vista.botones); }
      }
      var falta = Math.max(0, r.cierra - ahora);
      var sec = Math.ceil(falta / 1000);
      if (sec !== vista.sec) {
        vista.sec = sec;
        vista.seg.textContent = String(sec);
        var libre = !(eleccion && eleccion.i === r.i);
        cuerpo.classList.toggle('urgente', sec <= 5 && sec > 0 && libre);
        if (sec === 5) MU.prisa(true);
        if (libre && sec <= 5 && sec > 0) { FX.suena('tic'); }
        if (sec === 10 || sec === 5) ui.anuncia('Quedan ' + sec + ' segundos');
      }
      if (falta <= 0 && momento !== 'cerrada') {
        momento = 'cerrada';
        MAL.termina();
        cuerpo.classList.remove('urgente');
        vista.botones.forEach(function (b) { b.disabled = true; });
        if (!(eleccion && eleccion.i === r.i)) vista.envio.textContent = 'Se acabó el tiempo';
        FX.vibra(30);
      }
    }

    function actualizaPregunta(r) {
      if (r.mia !== null && r.mia !== undefined && !(eleccion && eleccion.i === r.i && eleccion.estado === 'llego')) {
        eleccion = { i: r.i, opcion: r.mia, estado: 'llego' };
        pintaEleccion();
      }
      var js = (r.jugadores || []).filter(function (j) { return j.activo; });
      var n = js.filter(function (j) { return j.contesto; }).length;
      vista.contes.textContent = n ? n + ' de ' + js.length + (n === 1 ? ' ya contestó' : ' ya contestaron') : '';
      js.forEach(function (j) {
        if (!j.contesto || vista.contestaron[j.id]) return;
        vista.contestaron[j.id] = true;
        vista.fila.appendChild(h('div', { class: 'reto-mini' + (quieto() ? '' : ' salta'), role: 'img', 'aria-label': j.apodo + ' ya contestó' }, ui.avatar(j.avatar, 40)));
        if (!j.yo) FX.suena('pop');
      });
    }

    function pintaEleccion() {
      if (!vista.botones) return;
      MAL.termina();
      vista.botones.forEach(function (b, idx) {
        b.disabled = true;
        b.classList.toggle('elegida', idx === eleccion.opcion);
        b.classList.toggle('apagada', idx !== eleccion.opcion);
      });
      vista.envio.textContent = eleccion.estado === 'llego' ? 'Respuesta enviada' : eleccion.estado === 'tarde' ? 'Tu respuesta no alcanzó a llegar' : 'Enviando…';
      vista.envio.className = 'reto-envio ' + eleccion.estado;
      cuerpo.classList.remove('urgente');
    }

    function responde(j, boton) {
      if (!ultimo || ultimo.fase !== 'pregunta' || (eleccion && eleccion.i === ultimo.i)) return;
      var t = R.ahora();
      if (t < ultimo.abre || t > ultimo.cierra) return;
      eleccion = { i: ultimo.i, opcion: j, t: Math.round(t), estado: 'va' };
      pintaEleccion();
      barraReac.hidden = false;
      FX.suena('toca');
      FX.vibra(18);
      FX.onda(boton.querySelector('.L'), '#ffffff', 110);
      envia(eleccion, ultimo.sigue, 0);
    }

    // Insiste hasta que llegue o cierre la pregunta. El servidor no la cuenta dos veces.
    function envia(el, limite, intento) {
      var envio = performance.now();
      var llego = null;
      D.llama('c_reto_responder', { reto: id, i: el.i, opcion: el.opcion, t: el.t }, 2500).then(function (r) {
        el.estado = 'llego';
        if (r && r.fase) { llego = r; R.muestra(envio, performance.now(), Number(r.ahora)); }
      }, function (e) {
        if (!vivo) return;
        if (e && e.clave === 'red' && R.ahora() < limite) {
          if (intento > 0) red.hidden = false;
          setTimeout(function () { if (vivo) envia(el, limite, intento + 1); }, Math.min(1000, 200 * (intento + 1)));
          return;
        }
        el.estado = 'tarde';
      }).then(function () {
        if (!vivo || el.estado === 'va') return;
        if (eleccion === el && ultimo && ultimo.fase === 'pregunta' && ultimo.i === el.i) pintaEleccion();
        // La respuesta ya trae cómo va el reto: se ahorra otra vuelta a la base.
        if (llego) aplica(llego); else sondea();
      });
    }

    /* ----- Resultado: suspenso y revelación a la misma hora ----- */

    function sube(el, desde, hasta, ms, signo, fin) {
      if (quieto() || desde === hasta) { el.textContent = (signo || '') + hasta + (fin || ''); return; }
      var ini = performance.now();
      (function paso() {
        if (!el.isConnected && performance.now() - ini > 60) return;
        var p = Math.min(1, (performance.now() - ini) / ms);
        el.textContent = (signo || '') + Math.round(desde + (hasta - desde) * (1 - Math.pow(1 - p, 3))) + (fin || '');
        if (p < 1) requestAnimationFrame(paso);
      })();
    }

    function pintaResultado(r) {
      ambiente('suspenso');
      var q = r.pregunta;
      vista.yo = ui.avatar((r.jugadores.filter(function (j) { return j.yo; })[0] || {}).avatar, 96);
      vista.titulo = h('h2', { class: 'reto-res-tit', role: 'status', text: '¿Quién acertó?' });
      vista.mas = h('span', { class: 'reto-mas' });
      vista.racha = h('p', { class: 'reto-racha', hidden: true });
      vista.detalle = h('div', { class: 'reto-detalle', hidden: true });
      vista.opciones = h('div', { class: 'reto-opciones res' });
      var total = (r.reparto || []).reduce(function (a, b) { return a + b; }, 0);
      vista.botones = (q.opciones || []).map(function (texto, j) {
        var c = r.reparto ? r.reparto[j] || 0 : null;
        var b = h('div', { class: 'ans reto-op' + (j === r.mia ? ' elegida' : ''), 'data-c': LETRAS[j] },
          c === null ? null : h('i', { class: 'lleno', style: '--f:' + (total ? (c / total).toFixed(3) : 0) }),
          h('span', { class: 'L', 'aria-hidden': 'true', text: LETRAS[j] }),
          h('span', { class: 'txt', text: texto }),
          c === null ? null : h('span', { class: 'votos', text: String(c), 'aria-label': c + (c === 1 ? ' voto' : ' votos') }));
        vista.opciones.appendChild(b);
        return b;
      });
      cuerpo.replaceChildren(
        h('div', { class: 'reto-res' },
          h('p', { class: 'reto-etiqueta', text: 'Pregunta ' + (r.i + 1) + ' de ' + (r.total || '') }),
          h('div', { class: 'reto-yo', 'aria-hidden': 'true' }, vista.yo),
          vista.titulo,
          vista.masWrap = h('p', { class: 'reto-mas-wrap' }, vista.mas, vista.racha)),
        h('p', { class: 'reto-pregunta-res', text: q.texto }),
        vista.opciones,
        vista.detalle);
      if (R.ahora() < r.abre) FX.suena('redoble');
    }

    function revela() {
      var r = ultimo;
      var contesto = r.mia !== null && r.mia !== undefined;
      var ok = contesto && r.mia === r.correcta;
      var racha = (r.mis && r.mis.racha) || 0;
      var titulo = ok ? ['¡Acertaste!', '¡Exacto!', '¡Bien ahí!', '¡Imparable!'][Math.min(3, Math.max(0, racha - 1))] : contesto ? 'Esta no fue' : 'Se acabó el tiempo';
      ambiente(ok ? 'bien' : 'mal');
      vista.titulo.textContent = titulo;
      vista.opciones.classList.add('revela');
      vista.botones.forEach(function (b, j) {
        if (j === r.correcta) b.appendChild(h('span', { class: 'marca', role: 'img', 'aria-label': 'Correcta', text: '✓' }));
        b.classList.add(j === r.correcta ? 'correcta' : 'apagada');
      });
      AV.gesto(vista.yo, ok ? 'feliz' : 'triste');
      if (!quieto()) { vista.titulo.classList.add(ok ? 'estampa' : 'tiembla'); vista.yo.classList.add(ok ? 'brinca' : 'encoge'); }
      ui.anuncia(titulo + (ok ? ' Ganaste ' + r.gane + ' puntos.' : ' La correcta es la ' + LETRAS[r.correcta] + '.'));
      MAL.cuentas(r, ok).forEach(function (el) { vista.masWrap.appendChild(el); });
      if (ok) {
        sube(vista.mas, 0, Number(r.gane) || 0, 800, '+');
        if (racha >= 2) {
          vista.racha.hidden = false;
          var fuego = ui.ico('flama', Math.min(34, 18 + racha * 3));
          fuego.classList.add('llama-viva');
          vista.racha.replaceChildren(fuego, document.createTextNode(racha + ' seguidas'));
        }
        FX.estalla(vista.botones[r.correcta], 34, '#f2c94c');
        FX.vibra([20, 40, 30]);
        FX.suena('ok', racha);
      } else {
        vista.mas.textContent = 'Sin puntos esta vez';
        vista.mas.classList.add('nada');
        FX.onda(vista.botones[r.correcta], '#7fd1a8', 150);
        FX.suena('mal');
      }
      pon(function () {
        vista.detalle.hidden = false;
        vista.detalle.replaceChildren(
          r.porque ? h('div', { class: 'reto-porque' }, h('b', { text: 'Por qué' }), h('span', { text: r.porque })) : '',
          h('h2', { class: 'reto-h2', text: 'Así van' }),
          tablaEl);
        // Primero como iban, para que se vea quién rebasa a quién.
        ordenaTabla(r.jugadores, puntosVistos, false);
        // Acerca la explicación y la tabla, salvo que la persona ya esté leyendo en otra parte.
        if (!quieto() && window.scrollY < 8) {
          var y = vista.detalle.getBoundingClientRect().bottom - window.innerHeight + 90;
          var tope = vista.titulo.getBoundingClientRect().height + 150;
          if (y > 0) window.scrollTo({ top: Math.min(y, tope + 60), behavior: 'smooth' });
        }
        pon(function () {
          ordenaTabla(r.jugadores, null, true);
          vista.lista = true;
          if (ultimo && ultimo.fase === 'resultado' && MAL.entre(ultimo, true)) barraReac.hidden = true;
        }, 800);
      }, quieto() ? 0 : 900);
    }

    /* ----- Tabla con rebases ----- */

    function ordenaTabla(jugadores, conPuntos, anima) {
      var max = 1;
      var lista = jugadores.map(function (j) {
        var p = conPuntos ? conPuntos[j.id] || 0 : j.puntos;
        max = Math.max(max, p, j.puntos);
        return { j: j, p: p };
      }).sort(function (a, b) { return b.p - a.p || a.j.apodo.localeCompare(b.j.apodo); });
      var antes = new Map();
      if (anima && !quieto()) filas.forEach(function (li, k) { antes.set(k, li.getBoundingClientRect().top); });
      var estan = {};
      lista.forEach(function (x, idx) {
        var j = x.j;
        estan[j.id] = true;
        var li = filas.get(j.id);
        if (!li) {
          li = h('li', null, h('i', { class: 'fondo' }), h('span', { class: 'pos' }), ui.avatar(j.avatar, 40), h('span', { class: 'nom' }), auto(j), h('span', { class: 'cambio' }), h('span', { class: 'pts' }));
          filas.set(j.id, li);
        }
        var lugar = idx && lista[idx - 1].p === x.p ? lista[idx - 1].lugar : idx + 1;
        x.lugar = lugar;
        li.className = (j.yo ? 'yo ' : '') + (j.activo && j.enlinea !== false ? '' : 'fuera');
        li.querySelector('.pos').textContent = String(lugar);
        li.querySelector('.nom').textContent = j.apodo + (j.yo ? ' (tú)' : '');
        li.querySelector('.fondo').style.transform = 'scaleX(' + (x.p / max).toFixed(3) + ')';
        var cambio = li.querySelector('.cambio');
        cambio.textContent = '';
        // Contento quien sumó en esta pregunta.
        if (conPuntos) AV.gesto(li.querySelector('.av'), j.puntos > x.p ? 'feliz' : 'triste');
        if (conPuntos) { li.querySelector('.pts').textContent = String(x.p); lugares[j.id] = lugar; }
        else {
          sube(li.querySelector('.pts'), puntosVistos[j.id] || 0, x.p, 700);
          var salto = (lugares[j.id] || lugar) - lugar;
          if (salto > 0 && ultimo && ultimo.i > 0) {
            cambio.textContent = '▲ ' + salto;
            if (j.yo) ui.anuncia('Subiste al lugar ' + lugar);
            if (j.yo) FX.suena('sube');
          }
          puntosVistos[j.id] = x.p;
        }
        tablaEl.appendChild(li);
      });
      filas.forEach(function (li, k) { if (!estan[k]) { li.remove(); filas.delete(k); } });
      antes.forEach(function (y, k) {
        var li = filas.get(k);
        if (!li) return;
        var dy = y - li.getBoundingClientRect().top;
        if (Math.abs(dy) < 1) return;
        li.style.zIndex = dy > 0 ? '2' : '1';
        li.style.transition = 'none';
        li.style.transform = 'translateY(' + dy + 'px)' + (dy > 0 ? ' scale(1.03)' : '');
        void li.offsetWidth;
        li.style.transition = 'transform .75s cubic-bezier(.3, 1.2, .4, 1)';
        li.style.transform = '';
      });
    }

    /* ----- Final ----- */

    function pintaFin(r) {
      ambiente('fin');
      var lista = (r.jugadores || []).slice().sort(function (a, b) { return a.lugar - b.lugar || b.puntos - a.puntos; });
      var tres = lista.slice(0, 3);
      var yo = lista.filter(function (j) { return j.yo; })[0];
      var ya = quieto() || R.ahora() - r.desde > 12000; // quien recarga al final no vuelve a esperar
      var mis = r.mis || { aciertos: 0, mejor: 0 };
      var porPos = {};
      var alturas = { 1: 132, 2: 96, 3: 68 };
      [1, 2, 3].forEach(function (pos) {
        var j = tres[pos - 1];
        if (!j) { porPos[pos] = h('div', { class: 'pod-vacio' }); return; }
        porPos[pos] = h('div', { class: 'pod p' + pos + (ya ? ' sube' : ' oculto'), role: 'listitem', 'aria-label': pos + '.º ' + j.apodo + ', ' + j.puntos + ' puntos' },
          h('div', { class: 'pod-av' }, pos === 1 ? corona() : null, ui.avatar(j.avatar, 76, 'feliz')),
          h('b', { text: j.apodo + (j.yo ? ' (tú)' : '') }),
          auto(j),
          h('span', { class: 'pod-pts', text: ya ? j.puntos + ' pts' : '' }),
          h('div', { class: 'pod-base', 'aria-hidden': 'true', style: 'height:' + alturas[pos] + 'px', text: pos + '.º' }));
      });
      var nivelA = mis.xp_total === undefined ? null : ui.editor.barra(mis.xp_total, mis.xp);
      var subio = nivelA && window.ComunidadPersonaje.nivel(mis.xp_total) > window.ComunidadPersonaje.nivel(mis.xp_total - mis.xp);
      var resto = h('div', { class: 'reto-despues' + (ya ? '' : ' oculto') },
        vista.sitio = h('div', { class: 'reac-sitio' }, barraReac),
        h('p', { class: 'reto-nota', text: yo && !yo.puntos ? 'Esta vez no sumaste. ¿Revancha?' : yo ? (yo.lugar === 1 ? '¡Ganaste' : 'Quedaste en el lugar ' + yo.lugar) + ' con ' + yo.puntos + ' puntos' + (yo.lugar === 1 ? '!' : '') : '' }),
        h('div', { class: 'reto-mis' },
          h('div', null, h('b', { text: mis.aciertos + '/' + r.total }), h('span', { text: 'aciertos' })),
          h('div', null, h('b', { text: String(mis.mejor) }), h('span', { text: 'mejor racha' }))),
        nivelA ? h('div', { class: 'reto-xp' }, h('p', { text: (subio ? '¡Subiste de nivel! ' : '') + '+' + mis.xp + ' de experiencia' }), nivelA) : null,
        h('div', { class: 'reto-acc-fin' },
          r.creador ? h('button', { type: 'button', class: 'reto-btn-or', text: 'Revancha', on: { click: revancha } }) : null,
          h('button', { type: 'button', class: r.creador ? 'reto-btn-l' : 'reto-btn-or', text: 'Otro reto', on: { click: function () {
            try { sessionStorage.setItem(CLAVE_ABRIR_RETO, '1'); } catch (e) { /* sin sessionStorage */ }
            ctx.ir('#inicio');
          } } }),
          h('button', { type: 'button', class: 'reto-btn-l', text: 'Compartir resultado', on: { click: function () { compartirImagen(dibujaPodio(tres)); } } })),
        lista.length > 3 ? h('h2', { class: 'reto-h2', text: 'Tabla final' }) : null,
        lista.length > 3 ? tablaEl : null);
      cuerpo.replaceChildren(
        h('div', { class: 'reto-fin' },
          h('h1', { class: 'reto-titulo', text: '¡Fin del reto!' }),
          h('div', { class: 'podio-esc' + (ya ? ' luz' : ''), role: 'list', 'aria-label': 'Podio' }, porPos[2], porPos[1], porPos[3]),
          resto));
      ordenaTabla(r.jugadores, null, false);
      if (ya) return;

      // Mismo guion y misma hora para todos: 3.º, 2.º, redoble y 1.º.
      var t = function (ms) { return r.desde + ms - R.ahora(); };
      [[3, 700], [2, 1900], [1, 4000]].forEach(function (x) {
        pon(function () {
          var col = porPos[x[0]];
          var j = tres[x[0] - 1];
          if (!j) return;
          col.classList.remove('oculto');
          col.classList.add('sube');
          sube(col.querySelector('.pod-pts'), 0, j.puntos, 700, '', ' pts');
          FX.vibra(25);
          if (x[0] !== 1) { FX.suena('sube'); pon(function () { FX.onda(col.querySelector('.pod-av'), '#7fd1a8', 110); }, 350); return; }
          cuerpo.querySelector('.podio-esc').classList.add('luz');
          FX.suena('fin');
          MU.pon('fiesta');
          pon(function () { FX.estalla(col.querySelector('.pod-av'), 40, '#f2c94c'); FX.canones(120); }, 350);
          pon(function () { FX.canones(70); FX.lluvia(70); }, 1300);
          pon(function () { resto.classList.remove('oculto'); }, 1200);
        }, t(x[1]));
      });
      pon(function () { FX.suena('redoble'); }, t(3100));
    }

    // Mismo tema o banco, mismas preguntas en número y los mismos rivales.
    function revancha() {
      var b = this;
      var p = { n: [5, 8, 12].filter(function (x) { return x >= ultimo.total; })[0] || 12 };
      if (ultimo.banco) p.banco = ultimo.banco;
      else if (ultimo.tema) p.tema = ultimo.tema;
      ui.accion(b, function () { return ui.juegaYa(p, { n: ultimo.rivales || 0, nivel: ultimo.rivales_nivel || 1 }); });
    }

    // Imagen del podio: apodos y puntos, sin preguntas ni datos ajenos.
    function dibujaPodio(tres) {
      var c = document.createElement('canvas');
      c.width = 1080;
      c.height = 1350;
      var x = c.getContext('2d');
      if (!x) return null;
      var fuente = 'Archivo, system-ui, sans-serif';
      x.fillStyle = '#003b2a';
      x.fillRect(0, 0, c.width, c.height);
      x.textAlign = 'center';
      x.fillStyle = '#ffffff';
      x.font = '800 66px ' + fuente;
      x.fillText('Reto en vivo', 540, 150);
      x.fillStyle = '#d5e8df';
      x.font = '600 38px ' + fuente;
      x.fillText('Podio del grupo', 540, 214);
      var sitios = [
        { pos: 2, cx: 270, alto: 300, color: '#7fd1a8' },
        { pos: 1, cx: 540, alto: 430, color: '#f26b21' },
        { pos: 3, cx: 810, alto: 230, color: '#cfe6db' }
      ];
      sitios.forEach(function (s) {
        var j = tres[s.pos - 1];
        if (!j) return;
        var base = 1120;
        x.fillStyle = s.color;
        x.fillRect(s.cx - 115, base - s.alto, 230, s.alto);
        x.fillStyle = '#0e2219';
        x.font = '800 96px ' + fuente;
        x.fillText(String(s.pos), s.cx, base - s.alto / 2 + 34);
        x.fillStyle = '#ffffff';
        x.font = '800 44px ' + fuente;
        x.fillText(String(j.apodo || ''), s.cx, base - s.alto - 88, 260);
        x.fillStyle = '#d5e8df';
        x.font = '600 36px ' + fuente;
        x.fillText((j.puntos || 0) + ' puntos' + (j.rival ? ' (auto)' : ''), s.cx, base - s.alto - 36, 260);
      });
      x.fillStyle = '#cfe6db';
      x.font = '600 32px ' + fuente;
      x.fillText('Comunidad de estudio', 540, 1250);
      try { return c.toDataURL('image/png'); } catch (e) { return null; }
    }

    function compartirImagen(url) {
      if (!url) { ui.aviso('No pude preparar la imagen', 'error'); return; }
      var file = null;
      try {
        var bin = atob(url.split(',')[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        file = new File([arr], 'reto-podio.png', { type: 'image/png' });
      } catch (e) { file = null; }
      var puedeArchivo = false;
      try { puedeArchivo = !!(file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share); } catch (e) { puedeArchivo = false; }
      if (puedeArchivo) {
        navigator.share({ files: [file], title: 'Reto en vivo', text: 'Podio del reto' }).then(null, function () { /* cancelado */ });
        return;
      }
      var a = document.createElement('a');
      a.href = url;
      a.download = 'reto-podio.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      ui.aviso('Imagen lista para guardar', '');
    }

    /* ----- Visibilidad, red y arranque ----- */

    function despierta() {
      if (!vivo) return;
      if (document.hidden) { clearTimeout(tm); tm = null; return; }
      R.reinicia();
      pideBloqueo();
      sondea();
    }

    // Que la pantalla no se apague a media partida (si el aparato lo permite).
    function pideBloqueo() {
      try {
        if (!navigator.wakeLock || document.hidden || pidiendo || (bloqueo && !bloqueo.released)) return;
        pidiendo = true;
        navigator.wakeLock.request('screen').then(function (b) {
          pidiendo = false;
          if (!vivo) { b.release(); return; }
          bloqueo = b;
        }, function () { pidiendo = false; });
      } catch (e) { /* sin soporte */ }
    }

    document.addEventListener('visibilitychange', despierta);
    window.addEventListener('online', despierta);
    window.addEventListener('pageshow', despierta);
    pideBloqueo();
    lazo();
    // La base solo deja ver un reto a quien ya está dentro: primero se une y, si ya estaba o ya empezó, c_reto lo dice.
    (function entra(intento) {
      D.llama('c_reto_unir', { reto: id }, 6000).then(null, function (e) {
        if (vivo && e && e.clave === 'red' && intento < 5) {
          red.hidden = false;
          return new Promise(function (ok) { setTimeout(ok, 600); }).then(function () { return entra(intento + 1); });
        }
      }).then(function () { if (vivo && !ultimo) sondea(); });
    })(0);

    function destruye() {
      vivo = false;
      clearTimeout(tm);
      cancelAnimationFrame(cuadroId);
      limpiaTimers();
      FX.limpia();
      MU.para();
      if (bloqueo) bloqueo.release().then(null, function () { /* ya estaba libre */ });
      document.removeEventListener('visibilitychange', despierta);
      window.removeEventListener('online', despierta);
      window.removeEventListener('pageshow', despierta);
      document.body.classList.remove('escena-reto');
    }

    return { destruye: destruye };
  }

  window.ComunidadReto = { monta: monta };
})();
