/* Reto en vivo: escenario a pantalla completa (verde profundo, también en modo claro):
   sala, cuenta, pregunta, resultado y fin con podio. Expone window.ComunidadReto.monta(ctx)
   que devuelve {destruye}. El reloj es el del servidor (quedan_ms). Todo el texto entra con
   textContent; el SVG de aquí es constante. */
(function () {
  'use strict';

  var LETRAS = ['A', 'B', 'C', 'D', 'E'];
  var CLAVE_ABRIR_RETO = 'comunidad.abrirReto';
  var R_ANILLO = 28;
  var CIRC = 2 * Math.PI * R_ANILLO;
  var R_CUENTA = 92;
  var CIRC_CUENTA = 2 * Math.PI * R_CUENTA;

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

  // Anillo con número (pregunta) o anillo grande (cuenta). Devuelve {svg, arco}.
  function anillo(radio, circ, grosor, clase) {
    var tam = radio * 2 + grosor + 4;
    var c = tam / 2;
    var svg = svgEl('svg', { viewBox: '0 0 ' + tam + ' ' + tam, class: clase, 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(svgEl('circle', { cx: c, cy: c, r: radio, class: 'pista', fill: 'none', 'stroke-width': grosor }));
    var arco = svgEl('circle', { cx: c, cy: c, r: radio, class: 'arco', fill: 'none', 'stroke-width': grosor, 'stroke-linecap': 'round', 'stroke-dasharray': circ.toFixed(2), 'stroke-dashoffset': '0' });
    svg.appendChild(arco);
    return { svg: svg, arco: arco };
  }

  function monta(ctx) {
    var D = ctx.datos;
    var ui = ctx.ui;
    var h = ui.h;
    var id = ctx.id;
    var vivo = true;
    var ocupado = false;
    var tm = null;
    var tmReloj = null;
    var errores = 0;
    var intentoUnir = false;
    var ultimo = null;          // última respuesta de c_reto
    var t0 = 0;                 // hora local de llegada de la respuesta
    var quedanBase = 0;         // quedan_ms de esa respuesta
    var durActual = 20000;
    var claveFase = null;       // fase:i (o sala:firma) de lo pintado
    var respondido = false;
    var preguntaVista = null;   // {i, pregunta} por si resultado no la trae
    var timers = [];
    var tiempoTxt = null;
    var anunciado = null;
    var cuentaNum = null;
    var cuentaEl = null;
    var tiempoEl = null;
    var arcoEl = null;
    var anilloWrap = null;
    var barraEl = null;
    var contesEl = null;
    var filaEl = null;
    var esperaEl = null;
    var botonesRes = [];
    var contestaron = {};
    var tablaEl = h('ul', { class: 'tabla-reto', 'aria-label': 'Puntos de la sala' });
    var filas = new Map();
    var mostrados = {};
    var miRacha = 0;
    var mejorRacha = 0;
    var aciertos = 0;
    var cuerpo = h('div', { class: 'reto-cuerpo' });
    var raiz = h('section', { class: 'reto pant' });
    var salirBtn = h('button', { type: 'button', class: 'reto-salir', text: 'Salir', on: { click: function () { ctx.ir('#inicio'); } } });

    document.body.classList.add('escena-reto');
    raiz.appendChild(fondo());
    raiz.appendChild(salirBtn);
    raiz.appendChild(cuerpo);
    ctx.sala.replaceChildren(raiz);

    /* ----- Temporizadores propios (se limpian al salir) ----- */

    function pon(fn, ms) {
      var t = setTimeout(function () { fn(); }, ms);
      timers.push(t);
      return t;
    }

    function limpiaTimers() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
    }

    /* ----- Sondeo ----- */

    function programa(ms) {
      clearTimeout(tm);
      tm = null;
      if (!vivo || ms === null || ms === undefined || document.hidden) return;
      tm = setTimeout(sondea, ms);
    }

    function sondea() {
      if (!vivo || ocupado) return;
      if (document.hidden) { programa(null); return; }
      ocupado = true;
      D.llama('c_reto', { reto: id }).then(function (r) {
        ocupado = false;
        if (!vivo) return;
        errores = 0;
        ui.quitaAviso('red');
        aplica(r);
      }, function (e) {
        ocupado = false;
        if (!vivo) return;
        if (e && e.clave === 'no_existe') { muestraAviso('Este reto ya terminó o ya no existe.'); return; }
        if (e && e.clave === 'red') {
          errores++;
          ui.avisaErr(e);
          programa(Math.min(8000, 1000 * Math.pow(2, errores)));
          return;
        }
        ui.avisaErr(e);
        programa(3000);
      });
    }

    function aplica(r) {
      ultimo = r;
      t0 = performance.now();
      quedanBase = Number(r.quedan_ms) || 0;

      var yoEsta = (r.jugadores || []).some(function (j) { return j.yo; });
      if (r.fase === 'sala' && !yoEsta) {
        if (intentoUnir) { programa(1000); return; }
        intentoUnir = true;
        D.llama('c_reto_unir', { reto: id }).then(function () {
          intentoUnir = false;
          if (vivo) sondea();
        }, function (e) {
          intentoUnir = false;
          if (!vivo) return;
          if (e && e.clave === 'no_existe') muestraAviso('Este reto ya empezó. Pide el siguiente.');
          else ui.avisaErr(e);
        });
        return;
      }
      if (r.fase !== 'sala' && !yoEsta) {
        muestraAviso('Este reto ya empezó y no estabas en la sala.');
        return;
      }

      if (r.fase === 'pregunta' && r.pregunta) preguntaVista = { i: r.i, pregunta: r.pregunta };

      var firma = r.fase === 'sala' ? 'sala:' + (r.jugadores || []).map(function (j) { return j.id; }).join(',') : r.fase + ':' + r.i;
      if (firma !== claveFase) {
        claveFase = firma;
        if (r.fase === 'sala') pintaSala(r);
        else if (r.fase === 'cuenta') pintaCuenta(r);
        else if (r.fase === 'pregunta') pintaPregunta(r);
        else if (r.fase === 'resultado') pintaResultado(r);
        else if (r.fase === 'fin') pintaFin(r);
        else muestraAviso('Estado desconocido del reto.');
      } else if (r.fase === 'pregunta') {
        actualizaPregunta(r);
      }

      if (r.fase === 'fin') { programa(null); return; }
      programa(r.fase === 'sala' ? 3000 : 1000);
    }

    function muestraAviso(texto) {
      clearTimeout(tm);
      tm = null;
      limpiaTimers();
      cuerpo.replaceChildren(h('div', { class: 'reto-aviso' },
        h('h2', { text: 'No se puede seguir' }),
        h('p', { text: texto }),
        h('button', { type: 'button', class: 'btn btn-p bloque', text: 'Volver al inicio', on: { click: function () { ctx.ir('#inicio'); } } })));
    }

    /* ----- Reloj local (cuenta y tiempo) ----- */

    function restante() {
      return Math.max(0, quedanBase - (performance.now() - t0));
    }

    function reloj() {
      if (!vivo || !ultimo) return;
      if (ultimo.fase === 'cuenta' && cuentaEl) {
        var n = Math.max(1, Math.ceil(restante() / 1000));
        if (n !== cuentaNum) {
          cuentaNum = n;
          cuentaEl.replaceChildren(h('span', { class: ui.reducir() ? '' : 'entra-num', text: String(n) }));
        }
      } else if (ultimo.fase === 'pregunta' && tiempoEl) {
        var rest = restante();
        var frac = Math.max(0, Math.min(1, rest / durActual));
        if (arcoEl) arcoEl.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(1) + 'px';
        var sec = Math.ceil(rest / 1000);
        cuerpo.classList.toggle('urgente', sec <= 5);
        if (sec !== tiempoTxt) {
          tiempoTxt = sec;
          tiempoEl.textContent = String(sec);
          if ((sec === 10 || sec === 5) && anunciado !== sec) {
            anunciado = sec;
            ui.anuncia('Quedan ' + sec + ' segundos');
          }
        }
      }
    }

    /* ----- Sala ----- */

    function pintaSala(r) {
      limpiaTimers();
      cuerpo.classList.remove('urgente');
      cuentaEl = null;
      var url = ui.linkGrupo(id);
      var tema = typeof r.tema === 'number' ? ui.temaNombre(r.tema) : (r.tema || 'Mezcla de temas');
      var js = r.jugadores || [];
      var conteo = h('p', { class: 'reto-contador', role: 'status', 'aria-live': 'polite', text: js.length + (js.length === 1 ? ' listo' : ' listos') });
      var rejilla = h('div', { class: 'reto-caen', role: 'list', 'aria-label': 'Jugadores en la sala' },
        js.map(function (j, idx) {
          var nuevo = !mostrados[j.id];
          mostrados[j.id] = true;
          var cae = nuevo && !ui.reducir();
          return h('div', { class: 'reto-jug' + (cae ? ' caer' : ''), role: 'listitem' },
            h('div', { class: 'mece', style: 'animation-delay:-' + ((idx * 0.7) % 3).toFixed(1) + 's' }, ui.avatar(j.avatar, 72)),
            h('span', { class: 'reto-apodo', text: j.apodo + (j.yo ? ' (tú)' : '') }));
        }));
      var compartir = h('button', { type: 'button', class: 'reto-btn-l', text: 'Compartir link', on: { click: function () {
        ui.compartirLink(url, 'Reto en vivo').then(function (res) {
          if (res === 'copiado') ui.aviso('Link copiado', '');
          else if (res === 'nada') ui.aviso('No pude copiarlo; cópialo de la barra', 'error');
        });
      } } });
      var empezar = h('button', { type: 'button', class: 'reto-btn-or latido-suave', text: 'Empezar', on: { click: function () {
        if (empezar.__ocupado) return;
        empezar.__ocupado = true;
        empezar.disabled = true;
        D.llama('c_reto_empezar', { reto: id }).then(function () {
          empezar.__ocupado = false;
          sondea();
        }, function (e) {
          empezar.__ocupado = false;
          empezar.disabled = false;
          ui.avisaErr(e);
        });
      } } });
      cuerpo.replaceChildren(
        h('div', { class: 'reto-sala-in' },
          h('header', { class: 'reto-cab' },
            h('p', { class: 'reto-etiqueta', text: 'Reto en vivo · ' + (r.total || '') + ' preguntas' }),
            h('h1', { class: 'reto-titulo', text: 'Sala del reto' }),
            h('p', { class: 'reto-tema', text: tema }),
            compartir),
          conteo,
          rejilla,
          h('p', { class: 'reto-aviso-datos', text: 'Aquí todos ven los puntos de todos. Entrar es voluntario.' }),
          r.creador ? empezar : h('p', { class: 'reto-espera', role: 'status', text: 'Esperando a que empiece el reto…' }),
          h('button', { type: 'button', class: 'reto-link', text: 'Salir de la sala', on: { click: salirSala } })));
    }

    function salirSala() {
      D.llama('c_reto_salir', { reto: id }).then(function () {
        vivo = false;
        clearTimeout(tm);
        ctx.ir('#inicio');
      }, function (e) { ui.avisaErr(e); });
    }

    /* ----- Cuenta regresiva ----- */

    function pintaCuenta(r) {
      limpiaTimers();
      cuerpo.classList.remove('urgente');
      cuentaNum = null;
      cuentaEl = h('div', { class: 'reto-cuenta-num', 'aria-hidden': 'true' });
      var an = anillo(R_CUENTA, CIRC_CUENTA, 10, 'reto-anillo-grande');
      var cuentaBox = h('div', { class: 'reto-cuenta' }, an.svg, cuentaEl);
      cuerpo.replaceChildren(
        h('div', { class: 'reto-sala-in reto-centro' },
          h('p', { class: 'reto-etiqueta', text: 'Prepárate' }),
          cuentaBox,
          h('p', { class: 'reto-etiqueta', text: 'Pregunta ' + ((r.i || 0) + 1) + ' de ' + (r.total || '') })));
      var dura = Math.max(1, restante());
      if (ui.reducir()) {
        an.arco.style.strokeDashoffset = '0px';
      } else {
        an.arco.style.strokeDashoffset = CIRC_CUENTA.toFixed(1) + 'px';
        requestAnimationFrame(function () {
          void an.arco.getBoundingClientRect();
          an.arco.style.transition = 'stroke-dashoffset ' + Math.round(dura) + 'ms linear';
          an.arco.style.strokeDashoffset = '0px';
        });
      }
      reloj();
    }

    /* ----- Pregunta ----- */

    function pintaPregunta(r) {
      limpiaTimers();
      var q = r.pregunta || { texto: '', opciones: [] };
      var yaRespondi = r.mia !== null && r.mia !== undefined;
      respondido = yaRespondi;
      tiempoTxt = null;
      cuentaEl = null;
      anunciado = null;
      durActual = Number(r.dura_ms) || 20000;
      var frac = Math.max(0, Math.min(1, restante() / durActual));
      barraEl = h('i');
      barraEl.style.transform = 'scaleX(' + frac + ')';
      var an = anillo(R_ANILLO, CIRC, 6, 'reto-anillo');
      arcoEl = an.arco;
      arcoEl.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(1) + 'px';
      tiempoEl = h('span', { class: 'reto-seg', 'aria-hidden': 'true' });
      anilloWrap = h('div', { class: 'reto-anillo-wrap' }, an.svg, tiempoEl);
      contesEl = h('p', { class: 'reto-contestaron', role: 'status' });
      filaEl = h('div', { class: 'reto-fila-av' });
      esperaEl = h('p', { class: 'reto-espera', role: 'status', hidden: !yaRespondi, text: 'Listo, esperando a los demás' });
      contestaron = {};
      botonesRes = [];
      var opciones = (q.opciones || []).map(function (texto, j) {
        var b = h('button', { type: 'button', class: 'ans reto-op' + (ui.reducir() ? '' : ' entra-op'), 'data-c': LETRAS[j], 'aria-label': 'Opción ' + LETRAS[j] + ': ' + texto,
          style: ui.reducir() ? null : 'animation-delay:' + (j * 70) + 'ms' },
          h('span', { class: 'L', 'aria-hidden': 'true', text: LETRAS[j] }),
          h('span', { class: 'txt', text: texto }));
        b.addEventListener('click', function () { responde(j); });
        botonesRes.push(b);
        return b;
      });
      cuerpo.replaceChildren(
        h('div', { class: 'reto-top' },
          h('span', { class: 'reto-chip', text: 'Pregunta ' + ((r.i || 0) + 1) + ' de ' + (r.total || '') }),
          anilloWrap),
        h('div', { class: 'reto-barra' }, barraEl),
        h('div', { class: 'reto-tarjeta' }, q.pista ? h('p', { class: 'pista', text: q.pista }) : null, h('h1', { class: 'reto-enunciado', tabindex: '-1', text: q.texto })),
        h('div', { class: 'reto-opciones' }, opciones),
        esperaEl,
        contesEl,
        filaEl);
      window.scrollTo(0, 0);
      if (yaRespondi) marcaElegida(r.mia);
      actualizaConteo(r);
      if (!ui.reducir()) {
        requestAnimationFrame(function () {
          void barraEl.offsetWidth;
          barraEl.style.transition = 'transform ' + Math.max(0, Math.round(restante())) + 'ms linear';
          barraEl.style.transform = 'scaleX(0)';
        });
      }
      reloj();
    }

    function actualizaPregunta(r) {
      if (r.mia !== null && r.mia !== undefined && !respondido) {
        respondido = true;
        marcaElegida(r.mia);
      }
      actualizaConteo(r);
      reloj();
    }

    function actualizaConteo(r) {
      if (!contesEl) return;
      var js = r.jugadores || [];
      var n = js.filter(function (j) { return j.contesto; }).length;
      contesEl.textContent = n + ' de ' + js.length + ' ' + (n === 1 ? 'ya contestó' : 'ya contestaron');
      js.forEach(function (j) {
        if (!j.contesto || contestaron[j.id]) return;
        contestaron[j.id] = true;
        filaEl.appendChild(h('div', { class: 'reto-mini' + (ui.reducir() ? '' : ' salta'), role: 'img', 'aria-label': j.apodo + ' ya contestó' },
          ui.avatar(j.avatar, 40)));
      });
    }

    function marcaElegida(j) {
      botonesRes.forEach(function (b, idx) {
        b.setAttribute('aria-disabled', 'true');
        b.disabled = true;
        if (idx === j) b.classList.add('bien');
        else b.classList.add('apagada');
      });
      if (esperaEl) esperaEl.hidden = false;
    }

    function responde(j) {
      if (!ultimo || ultimo.fase !== 'pregunta' || respondido) return;
      respondido = true;
      marcaElegida(j);
      D.llama('c_reto_responder', { reto: id, i: ultimo.i, opcion: j }).then(function () {
        sondea();
      }, function (e) {
        respondido = false;
        botonesRes.forEach(function (b) { b.removeAttribute('aria-disabled'); b.disabled = false; b.classList.remove('bien', 'apagada'); });
        if (esperaEl) esperaEl.hidden = true;
        if (e && e.clave === 'datos') ui.aviso('Llegaste tarde a esta pregunta.', 'error');
        else ui.avisaErr(e);
        sondea();
      });
    }

    /* ----- Resultado ----- */

    function cuentaArriba(el, hasta) {
      if (ui.reducir() || !hasta) { el.textContent = hasta ? '+' + hasta : ''; return; }
      var ini = performance.now();
      var dur = 900;
      function paso(t) {
        if (!el.isConnected) return;
        var p = Math.min(1, (t - ini) / dur);
        el.textContent = '+' + Math.round(hasta * p);
        if (p < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    }

    function pintaResultado(r) {
      limpiaTimers();
      window.scrollTo(0, 0);
      cuerpo.classList.remove('urgente');
      var pre = r.pregunta || (preguntaVista && preguntaVista.i === r.i ? preguntaVista.pregunta : { texto: '', opciones: [] });
      var reparto = r.reparto || [];
      var total = reparto.reduce(function (a, b) { return a + b; }, 0);
      var contesto = r.mia !== null && r.mia !== undefined;
      var ok = contesto && r.mia === r.correcta;
      var gane = Number(r.gane) || 0;
      if (ok) { miRacha++; aciertos++; } else { miRacha = 0; }
      if (miRacha > mejorRacha) mejorRacha = miRacha;
      var titulo = ok ? '¡Acertaste!' : (contesto ? 'Fallaste' : 'Se acabó el tiempo');
      ui.anuncia(ok ? titulo + ' +' + gane : titulo + '. La correcta es la ' + LETRAS[r.correcta] + '.');
      ui.sonido(ok ? 'ok' : 'mal');

      var masEl = h('span', { class: 'reto-mas', text: '' });
      var racha = miRacha >= 2 ? h('p', { class: 'reto-racha', text: miRacha + ' seguidas' }) : null;
      var columnas = (pre.opciones || []).map(function (texto, j) {
        var c = reparto[j] || 0;
        var frac = total ? c / total : 0;
        var bf = h('i');
        bf.style.transform = 'scaleY(0)';
        return h('div', { class: 'reto-col' + (j === r.correcta ? ' correcta' : ''), role: 'img',
          'aria-label': LETRAS[j] + ': ' + c + (c === 1 ? ' voto' : ' votos') + (j === r.correcta ? ', correcta' : '') },
          h('span', { class: 'reto-votos', 'aria-hidden': 'true', text: String(c) }),
          h('div', { class: 'reto-barra-v' }, bf),
          h('span', { class: 'reto-letra', 'aria-hidden': 'true', text: LETRAS[j] + (j === r.correcta ? ' ✓' : '') }),
          h('span', { class: 'reto-sr' }, texto + ': ' + c + (c === 1 ? ' voto' : ' votos')));
      });
      // Con menos de 5 respuestas la base no manda el reparto (se sabría quién eligió qué): se ve solo la correcta.
      var reparteEl = r.reparto ? h('div', { class: 'reto-reparto' }, columnas)
        : h('div', { class: 'reto-correcta' },
          h('span', { class: 'reto-letra', text: LETRAS[r.correcta] }),
          h('span', { text: (pre.opciones || [])[r.correcta] || '' }));
      var porqueEl = h('div', { class: 'reto-porque' + (ui.reducir() ? ' mostrar' : '') },
        h('b', { text: 'Por qué' }), h('span', { text: r.porque || '' }));

      cuerpo.replaceChildren(
        h('div', { class: 'reto-res ' + (ok ? 'ok' : 'mal') },
          h('p', { class: 'reto-etiqueta', text: 'Pregunta ' + ((r.i || 0) + 1) + ' de ' + (r.total || '') }),
          h('div', { class: 'reto-tarjeta-mini' }, h('p', { text: pre.texto || '' })),
          h('h2', { class: 'reto-res-tit', role: 'status', text: titulo }),
          h('p', { class: 'reto-mas-wrap' }, masEl),
          racha),
        reparteEl,
        porqueEl,
        h('h2', { class: 'reto-h2', text: 'Puntos de la sala' }),
        tablaEl);

      var prevPos = capturaPos();
      actualizaTabla(r.jugadores || [], prevPos);

      if (ok) cuentaArriba(masEl, gane);
      else { masEl.textContent = contesto ? 'Sin puntos esta vez' : ''; masEl.classList.add('nada'); }

      var barras = reparteEl.querySelectorAll('.reto-barra-v i');
      var fracs = [];
      (pre.opciones || []).forEach(function (t, j) {
        var c = reparto[j] || 0;
        fracs.push(total ? c / total : 0);
      });
      function revela() {
        reparteEl.classList.add('mostrar');
        barras.forEach(function (bf, j) { bf.style.transform = 'scaleY(' + fracs[j] + ')'; });
        porqueEl.classList.add('mostrar');
      }
      if (ui.reducir()) revela();
      else pon(revela, 1100);
    }

    /* ----- Tabla con reordenado (FLIP) ----- */

    function capturaPos() {
      var pos = new Map();
      if (!tablaEl.isConnected) return pos;
      filas.forEach(function (li, idJ) { pos.set(idJ, li.getBoundingClientRect().top); });
      return pos;
    }

    function actualizaTabla(jugadores, prevPos) {
      var lista = jugadores.slice().sort(function (a, b) { return (a.lugar - b.lugar) || (b.puntos - a.puntos); });
      var vistos = {};
      lista.forEach(function (j) {
        vistos[j.id] = true;
        var li = filas.get(j.id);
        if (!li) {
          li = h('li', { 'data-id': j.id },
            h('span', { class: 'pos' }),
            ui.avatar(j.avatar, 36),
            h('span', { class: 'nom' }),
            h('span', { class: 'pts' }));
          filas.set(j.id, li);
        }
        li.className = j.yo ? 'yo' : '';
        li.querySelector('.pos').textContent = String(j.lugar || '');
        li.querySelector('.nom').textContent = j.apodo + (j.yo ? ' (tú)' : '');
        li.querySelector('.pts').textContent = String(j.puntos || 0);
        tablaEl.appendChild(li);
      });
      filas.forEach(function (li, idJ) {
        if (!vistos[idJ]) { li.remove(); filas.delete(idJ); }
      });
      if (ui.reducir()) return;
      lista.forEach(function (j) {
        var li = filas.get(j.id);
        var antes = prevPos.get(j.id);
        if (antes === undefined) return;
        var ahora = li.getBoundingClientRect().top;
        var dy = antes - ahora;
        if (Math.abs(dy) < 1) return;
        li.style.transition = 'none';
        li.style.transform = 'translateY(' + dy + 'px)';
        void li.offsetWidth;
        li.style.transition = 'transform .5s ease';
        li.style.transform = '';
      });
    }

    /* ----- Final: podio, confeti y compartir ----- */

    function pintaFin(r) {
      limpiaTimers();
      window.scrollTo(0, 0);
      cuerpo.classList.remove('urgente');
      var lista = (r.jugadores || []).slice().sort(function (a, b) { return (a.lugar - b.lugar) || (b.puntos - a.puntos); });
      var tres = lista.slice(0, 3);
      var yo = lista.filter(function (j) { return j.yo; })[0];
      var reducido = ui.reducir();
      var porPos = {};
      var retardos = { 3: 0, 2: 700, 1: 1400 };
      var alturas = { 1: 120, 2: 88, 3: 64 };

      [1, 2, 3].forEach(function (pos) {
        var j = tres[pos - 1];
        if (!j) { porPos[pos] = h('div', { class: 'pod-vacio' }); return; }
        porPos[pos] = h('div', { class: 'pod p' + pos + (reducido ? ' sube' : ' oculto'), role: 'listitem',
            'aria-label': pos + '.º ' + j.apodo + ', ' + j.puntos + ' puntos' },
          h('div', { class: 'pod-av' + (pos === 1 ? ' brinca' : '') }, pos === 1 ? corona() : null, ui.avatar(j.avatar, 72)),
          h('b', { text: j.apodo + (j.yo ? ' (tú)' : '') }),
          h('span', { text: j.puntos + ' pts' }),
          h('div', { class: 'pod-base', 'aria-hidden': 'true', style: 'height:' + alturas[pos] + 'px', text: pos + '.º' }));
      });
      var podio = h('div', { class: 'podio-esc', role: 'list', 'aria-label': 'Podio' }, porPos[2], porPos[1], porPos[3]);

      var mis = h('div', { class: 'reto-mis' },
        h('div', null, h('b', { text: String(aciertos) }), h('span', { text: 'aciertos de ' + (r.total || aciertos) })),
        h('div', null, h('b', { text: String(mejorRacha) }), h('span', { text: 'mejor racha' })));

      cuerpo.replaceChildren(
        h('div', { class: 'reto-fin' },
          h('p', { class: 'reto-etiqueta', text: 'Reto terminado' }),
          h('h1', { class: 'reto-titulo', text: '¡Fin del reto!' }),
          h('p', { class: 'reto-nota', text: yo ? 'Sumaste ' + (yo.puntos || 0) + ' puntos' + (yo.lugar && yo.lugar <= 3 ? ' y quedaste en el lugar ' + yo.lugar : '') : '' }),
          podio,
          mis,
          h('div', { class: 'reto-acc-fin' },
            h('button', { type: 'button', class: 'reto-btn-or', text: 'Otro reto', on: { click: function () {
              try { sessionStorage.setItem(CLAVE_ABRIR_RETO, '1'); } catch (e) { /* sin sessionStorage */ }
              ctx.ir('#inicio');
            } } }),
            h('button', { type: 'button', class: 'reto-btn-l', text: 'Compartir resultado', on: { click: function () {
              compartirImagen(dibujaPodio(tres));
            } } })),
          h('h2', { class: 'reto-h2', text: 'Tabla final' }),
          tablaEl));

      actualizaTabla(r.jugadores || [], capturaPos());

      if (reducido) {
        ui.sonido('fin');
        return;
      }
      [3, 2, 1].forEach(function (pos) {
        pon(function () {
          var col = porPos[pos];
          if (!col || !col.isConnected) return;
          col.classList.remove('oculto');
          col.classList.add('sube');
          if (pos === 1) {
            ui.sonido('fin');
            ui.confeti(140);
          }
        }, retardos[pos] + 200);
      });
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
        x.fillText((j.puntos || 0) + ' puntos', s.cx, base - s.alto - 36, 260);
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

    /* ----- Visibilidad y arranque ----- */

    function onVis() {
      if (!vivo) return;
      if (document.hidden) { clearTimeout(tm); tm = null; }
      else sondea();
    }

    document.addEventListener('visibilitychange', onVis);
    tmReloj = setInterval(reloj, 250);
    // La base solo deja ver un reto a quien ya está dentro: primero se une y, si ya estaba o ya empezó, c_reto lo dice.
    D.llama('c_reto_unir', { reto: id }).then(null, function () { /* c_reto da el motivo */ }).then(function () { if (vivo) sondea(); });

    function destruye() {
      vivo = false;
      clearTimeout(tm);
      clearInterval(tmReloj);
      limpiaTimers();
      document.removeEventListener('visibilitychange', onVis);
      document.body.classList.remove('escena-reto');
    }

    return { destruye: destruye };
  }

  window.ComunidadReto = { monta: monta };
})();
