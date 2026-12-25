/* Pantallas de la comunidad por materia. Expone window.ComunidadUI (lo usa reto.js).
   Todo texto del usuario entra con textContent; el SVG de aquí es constante. */
(function () {
  'use strict';

  var COM = window.COMUNIDAD || {};
  var FX = window.ComunidadEfectos;
  var D = window.ComunidadDatos.crea({ url: COM.url || '', clave: COM.clave || '' });
  var AV = window.ComunidadAvatares;
  var P = window.ComunidadPersonaje;
  var ED = null;           // editor.js y bancos.js: se arman al final, cuando ya existe ui
  var BA = null;
  var BI = null;           // biblioteca.js
  var MINIMO = 5;
  var META = 50;
  var LETRAS = ['A', 'B', 'C', 'D', 'E'];
  var CLAVE_INV = 'comunidad.g';
  var CLAVE_AUDIO = 'comunidad.audio';
  var CLAVE_ABRIR_RETO = 'comunidad.abrirReto';
  var CLAVE_NIVEL = 'comunidad.nivel';
  var HITOS = { 3: '¡Tres seguidas!', 5: '¡Cinco seguidas, imparable!', 10: '¡Diez seguidas, leyenda!' };
  var anilloDesde = null;  // fracción previa de la meta diaria; el anillo de Inicio se llena desde ahí

  var MSG = {
    codigo: 'Ese código no existe. Revísalo o pide el link del grupo.',
    invitacion: 'El link del grupo no es válido o ya no sirve. Pide uno nuevo.',
    apodo: 'Ese apodo ya lo usa alguien del grupo, o no tiene de 2 a 20 caracteres.',
    lleno: 'El grupo ya tiene 30 personas.',
    permiso: 'No tienes permiso para hacer eso.',
    datos: 'Revisa lo que escribiste; algo no cuadra.',
    tope: 'Llegaste al límite. Borra algo o espera a que lo revisen.',
    no_existe: 'Eso ya no existe o ya terminó.',
    red: 'Sin conexión por ahora. Intenta de nuevo en un momento.'
  };

  var ICO = {
    flama: '<path fill="currentColor" stroke="none" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 4 4 0-3-1-6 0-9z"/>',
    sonido: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    nota: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/>',
    mudo: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500L21 21"/>',
    casa: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>',
    libros: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.500 5l3.800-.9 3.200 15.300-3.800.8z" transform="translate(-1.500 0)"/>',
    cara: '<circle cx="12" cy="8" r="4"/><path d="M4 20.500c0-4.500 3.500-7 8-7s8 2.500 8 7z"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    apunte: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    pregunta: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M9.8 9.2a2.2 2.2 0 1 1 3 2c-.6.3-.8.6-.8 1.2"/>',
    tarjeta: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M7 11h10"/>',
    rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    uno: '<path d="M4 6h16M4 12h10M4 18h7"/>'
  };

  // Estado de la sesión en memoria
  var estado = null;
  var salir = null;
  var seq = 0;
  var hojaActual = null;
  var repasarYa = false;
  var main = document.getElementById('principal');
  var cab = document.getElementById('cab');
  var avisos = document.getElementById('avisos');
  var anuncio = document.getElementById('anuncio');
  var zonaFlota = null;

  /* ---------- DOM ---------- */

  function anade(padre, kid) {
    if (kid === null || kid === undefined || kid === false || kid === true) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { anade(padre, k); }); return; }
    if (kid instanceof Node) { padre.appendChild(kid); return; }
    padre.appendChild(document.createTextNode(String(kid)));
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    var k;
    attrs = attrs || {};
    for (k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'text') el.textContent = String(v);
      else if (k === 'class') el.className = String(v);
      else if (k === 'on') { Object.keys(v).forEach(function (ev) { el.addEventListener(ev, v[ev]); }); }
      else if (k === 'value') el.value = String(v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
    for (var i = 2; i < arguments.length; i++) anade(el, arguments[i]);
    return el;
  }

  function svgEl(nombre, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', nombre);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    return el;
  }

  function ico(nombre, tam) {
    var t = document.createElement('template');
    var relleno = nombre === 'flama' ? '' : ' fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
    t.innerHTML = '<svg viewBox="0 0 24 24" width="' + (tam || 20) + '" height="' + (tam || 20) + '"' + relleno +
      ' aria-hidden="true" focusable="false">' + ICO[nombre] + '</svg>';
    return t.content.firstChild;
  }

  function avatar(n, tam, gesto) { return AV.avatar(n || 0, tam || 40, gesto); }

  function btn(texto, clase, fn, extra) {
    var attrs = { type: 'button', class: 'btn ' + (clase || ''), on: { click: fn } };
    Object.keys(extra || {}).forEach(function (k) { attrs[k] = extra[k]; });
    return h('button', attrs, texto);
  }

  function pinta(nodos) {
    main.replaceChildren();
    anade(main, nodos);
  }

  function reemplaza(el, nodos) {
    el.replaceChildren();
    anade(el, nodos);
  }

  function limpia() {
    if (hojaActual) { hojaActual.cierra(true); hojaActual = null; }
    if (salir) {
      var f = salir;
      salir = null;
      try { f(); } catch (e) { /* la pantalla anterior ya no existe */ }
    }
    main.replaceChildren();
  }

  function cabecera(titulo, opts) {
    opts = opts || {};
    var hijos = [];
    if (!opts.atras && COM.volver) hijos.push(h('a', { class: 'ico-btn', href: COM.volver, 'aria-label': 'Volver a mi app' }, ico('atras', 20)));
    if (opts.atras) {
      hijos.push(h('a', { class: 'ico-btn', href: opts.atras, 'aria-label': 'Volver' }, ico('atras', 20)));
    }
    hijos.push(h('div', { class: 't' }, h('b', { text: titulo }), opts.sub ? h('span', { text: opts.sub }) : null));
    if (estado && estado.yo && D.codigo() && opts.atras) {
      hijos.push(h('a', { class: 'av-btn-cab', href: '#yo', 'aria-label': 'Tu perfil: ' + estado.yo.apodo }, avatar(estado.yo.avatar, 40)));
    }
    cab.replaceChildren(h('div', { class: 'cab-in' }, hijos));
  }

  function ir(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  function temaNombre(id) {
    var t = estado && estado.temas ? estado.temas.filter(function (x) { return x.id === id; })[0] : null;
    return t ? t.nombre : '';
  }

  function normCodigo(t) { return String(t || '').replace(/[^0-9a-f]/gi, '').toLowerCase(); }

  // El código se muestra en dos renglones de grupos de 4 (32 caracteres en total).
  function codigoNodos(k) {
    var n = normCodigo(k) || String(k || '');
    var g = (n.match(/.{1,4}/g) || []).map(function (x) { return x.toUpperCase(); });
    return [h('span', { text: g.slice(0, 4).join(' ') }), h('span', { text: g.slice(4, 8).join(' ') })];
  }

  function pct(v) { return v === null || v === undefined ? '—' : v + ' %'; }

  function personas(n) { return n + (n === 1 ? ' persona' : ' personas'); }

  function msgError(e) {
    return (e && MSG[e.clave]) || 'Algo salió mal. Intenta de nuevo.';
  }

  /* ---------- Avisos y sonido ---------- */

  function aviso(texto, tipo, clave) {
    var el = h('div', { class: 'aviso ' + (tipo || '') + (clave ? ' fijo' : ''), role: tipo === 'error' ? 'alert' : 'status' }, texto);
    if (clave) el.setAttribute('data-clave', clave);
    avisos.appendChild(el);
    if (!clave) {
      setTimeout(function () { el.remove(); }, tipo === 'error' ? 4200 : 2600);
    }
    return el;
  }

  function quitaAviso(clave) {
    var hijos = Array.prototype.slice.call(avisos.children);
    hijos.forEach(function (el) { if (el.getAttribute('data-clave') === clave) el.remove(); });
  }

  function avisaErr(e) {
    if (e && e.clave === 'red') { if (!avisos.querySelector('[data-clave="red"]')) aviso('Reconectando…', '', 'red'); return; }
    aviso(msgError(e), 'error');
  }

  function anuncia(texto) {
    anuncio.textContent = '';
    setTimeout(function () { anuncio.textContent = texto; }, 60);
  }

  function reducir() {
    if (document.documentElement.classList.contains('reduce-motion')) return true;
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // 'todo' (música y efectos), 'efectos' o 'nada'.
  function audio() {
    try { var v = window.localStorage.getItem(CLAVE_AUDIO); return v === 'efectos' || v === 'nada' ? v : 'todo'; } catch (e) { return 'todo'; }
  }

  function ponAudio(v) {
    try { window.localStorage.setItem(CLAVE_AUDIO, v); } catch (e) { /* sin almacenamiento */ }
  }

  function sonidoOn() { return audio() !== 'nada'; }

  function sonido(nombre) { FX.suena(nombre); }

  function flota(texto, neg) {
    if (!zonaFlota) {
      zonaFlota = h('div', { class: 'flota-zona', 'aria-hidden': 'true' });
      document.body.appendChild(zonaFlota);
    }
    var el = h('div', { class: 'flota' + (neg ? ' neg' : ''), text: texto });
    zonaFlota.appendChild(el);
    setTimeout(function () { el.remove(); }, 1100);
  }

  function copia(texto) {
    function viejo() {
      var ta = h('textarea', { class: 'sr', 'aria-hidden': 'true' });
      ta.value = texto;
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return viejo(); });
    }
    return Promise.resolve(viejo());
  }

  function compartirLink(url, titulo) {
    if (navigator.share) {
      return navigator.share({ title: titulo, url: url }).then(function () { return 'compartido'; }, function () { return copia(url).then(function (ok) { return ok ? 'copiado' : 'nada'; }); });
    }
    return copia(url).then(function (ok) { return ok ? 'copiado' : 'nada'; });
  }

  // Acción con botón ocupado: evita dobles toques.
  function accion(boton, fn) {
    if (boton.__ocupado) return Promise.resolve();
    boton.__ocupado = true;
    boton.setAttribute('aria-busy', 'true');
    boton.disabled = true;
    return Promise.resolve().then(fn).then(null, function (e) { avisaErr(e); }).then(function () {
      boton.__ocupado = false;
      boton.removeAttribute('aria-busy');
      boton.disabled = false;
    });
  }

  // Hoja inferior (diálogo). Escape y el velo la cierran.
  function abreHoja(titulo, contenido, alCerrar) {
    var velo = h('div', { class: 'velo', on: { click: function () { cierra(); } } });
    var hoja = h('div', { class: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'hoja-titulo' },
      h('div', { class: 'hoja-in' }, h('h2', { id: 'hoja-titulo', text: titulo }), contenido));
    var previo = document.activeElement;
    function tecla(ev) { if (ev.key === 'Escape') cierra(); }
    document.body.appendChild(velo);
    document.body.appendChild(hoja);
    document.addEventListener('keydown', tecla);
    requestAnimationFrame(function () { velo.classList.add('on'); hoja.classList.add('on'); });
    setTimeout(function () {
      var f = hoja.querySelector('select, input, button');
      if (f) f.focus({ preventScroll: true });
    }, 30);
    var sesion = {
      el: hoja,
      cierra: cierra
    };
    function cierra(sinFoco) {
      if (!hoja.parentNode) return;
      document.removeEventListener('keydown', tecla);
      hoja.classList.remove('on');
      velo.classList.remove('on');
      setTimeout(function () { hoja.remove(); velo.remove(); }, 260);
      if (hojaActual === sesion) hojaActual = null;
      if (!sinFoco && previo && previo.focus) previo.focus();
      if (alCerrar) alCerrar();
    }
    hojaActual = sesion;
    return sesion;
  }

  /* ---------- Enrutado ---------- */

  function leeInvitacion() {
    try { return window.localStorage.getItem(CLAVE_INV); } catch (e) { return null; }
  }

  function guardaInvitacion(g) {
    try { window.localStorage.setItem(CLAVE_INV, g); } catch (e) { /* sin almacenamiento */ }
  }

  function cargaEstado() {
    return D.llama('c_estado', {}, 8000).then(function (e) { estado = e; quitaAviso('red'); return e; });
  }

  var destino = '#inicio';   // a dónde ir después de entrar (el link de un reto trae el suyo)

  function alDestino() { var d = destino; destino = '#inicio'; if (location.hash === d) route(); else ir(d); }

  // Los links para invitar llevan siempre a la página pública, aunque se juegue desde otra app.
  function raizPublica() { return COM.publica || location.origin + location.pathname; }

  function linkGrupo(reto) {
    var g = (estado && estado.grupo && estado.grupo.invitacion) || leeInvitacion();
    var base = raizPublica();
    if (!g) return base + (reto ? '#reto~' + reto : '');
    return base + '#g=' + encodeURIComponent(g) + (reto ? '&reto=' + reto : '');
  }

  function route() {
    var mio = ++seq;
    limpia();
    var raw = location.hash.replace(/^#/, '');

    if (raw.indexOf('g=') === 0) {
      var trozos = raw.slice(2).split('&reto=');
      guardaInvitacion(trozos[0]);
      raw = /^[0-9a-f-]{36}$/i.test(trozos[1] || '') ? 'reto~' + trozos[1] : 'inicio';
      destino = '#' + raw;
      history.replaceState(null, '', location.pathname + location.search + destino);
    }

    if (!D.codigo()) {
      if (/^banco~/.test(raw)) destino = '#' + raw;
      pantallaEntrar();
      return;
    }

    var partes = raw.split('~');
    var nombre = partes[0] || 'inicio';
    var arg = partes.slice(1).join('~');

    main.setAttribute('aria-busy', 'true');
    if (!estado) main.replaceChildren(h('p', { class: 'cargando', role: 'status', text: 'Cargando…' }));
    cargaEstado().then(function () {
      if (mio !== seq) return;
      route.fallas = 0;
      main.removeAttribute('aria-busy');
      despacha(nombre, arg);
      // Entrada con movimiento solo al cambiar de pantalla, no al repintarla.
      var pant = main.querySelector('.pant:not(.reto)');
      if (pant) pant.classList.add('llega');
      if (mio === seq) main.focus({ preventScroll: true });
    }, function (e) {
      if (mio !== seq) return;
      main.removeAttribute('aria-busy');
      if (e && e.clave === 'codigo') {
        D.olvida();
        pantallaEntrar();
        return;
      }
      // La red del cel se corta seguido: se insiste solo antes de pedirle algo a la persona.
      if (e && e.clave === 'red' && (route.fallas = (route.fallas || 0) + 1) < 5) {
        if (!estado) main.replaceChildren(h('p', { class: 'cargando', role: 'status', text: 'Conectando…' }));
        setTimeout(function () { if (mio === seq) route(); }, 400 * route.fallas);
        return;
      }
      route.fallas = 0;
      pantallaError(e, route);
    });
  }

  // Barra de abajo: las cuatro partes de la app, siempre a un toque. No sale mientras se juega o se practica.
  var PARTES_APP = [['inicio', 'Jugar', 'rayo'], ['biblioteca', 'Biblioteca', 'libros'], ['tarjetas', 'Tarjetas', 'tarjeta'], ['yo', 'Tú', 'cara']];
  var DENTRO = { coleccion: 'biblioteca', fallas: 'biblioteca', bancos: 'biblioteca', banco: 'biblioteca', gizmo: 'tarjetas', traer: 'tarjetas', subir: 'inicio', aporte: 'inicio', revisar: 'inicio', reto: null, practica: null };
  var barra = h('nav', { class: 'abajo', hidden: true, 'aria-label': 'Partes de la app' }, PARTES_APP.map(function (x) {
    return h('a', { href: '#' + x[0], 'data-parte': x[0] }, ico(x[2], 24), h('span', { text: x[1] }));
  }));
  document.body.appendChild(barra);

  function pintaBarra(nombre) {
    var parte = nombre in DENTRO ? DENTRO[nombre] : nombre;
    barra.hidden = !parte;
    document.body.classList.toggle('con-barra', !!parte);
    barra.childNodes.forEach(function (a) {
      if (a.getAttribute('data-parte') === parte) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function despacha(nombre, arg) {
    pintaBarra(nombre);
    switch (nombre) {
      case 'biblioteca': return BI.pantalla();
      case 'coleccion': return BI.coleccion(arg);
      case 'fallas': return pantallaFallas();
      case 'practica': return pantallaPractica(arg && !/-/.test(arg) ? Number(arg) : null, /-/.test(arg) ? arg : null);
      case 'bancos': return BA.lista(arg);
      case 'banco': return BA.uno(arg);
      case 'reto': return pantallaReto(arg);
      case 'tarjetas': return pantallaTarjetas();
      case 'gizmo': return pantallaTraer('gizmo');
      case 'traer': return pantallaTraer(arg || null);
      case 'subir': return pantallaSubir();
      case 'aporte': return pantallaAporte(arg);
      case 'revisar': return pantallaRevisar();
      case 'yo': return pantallaYo();
      default: return pantallaInicio();
    }
  }

  function pantallaError(e, reintentar) {
    cabecera('Comunidad de estudio', {});
    pinta(h('section', { class: 'pant' },
      h('div', { class: 'vacio' },
        h('h2', { text: 'No pude cargar esto' }),
        h('p', { class: 'msg-error', role: 'alert', text: msgError(e) }),
        btn('Reintentar', 'btn-p bloque', function () { reintentar(); }))));
    if (e && e.clave === 'red') aviso('Reconectando…', '', 'red');
  }

  /* ---------- Entrar ---------- */

  function pantallaEntrar() {
    limpia();
    pintaBarra('reto');
    cabecera('Comunidad de estudio', {});
    var inv = leeInvitacion();
    var sinLink = !inv && !D.codigo();
    var editor = ED.pieza({ avatar: P.arma(P.alAzar(1, AV.total)), nivel: 1 });
    var msg = h('p', { class: 'msg-error', role: 'alert' });
    var apodoIn = h('input', { class: 'in', id: 'apodo', type: 'text', maxlength: '20', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'ayuda-apodo' });
    var enviar = h('button', { type: 'submit', class: 'btn btn-p bloque', text: 'Entrar' });
    var codigoIn = h('input', { class: 'in', id: 'codigo-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    var panelCodigo = h('div', { class: 'seccion', hidden: true, id: 'panel-codigo' });
    var formulario = h('form', { class: 'seccion', novalidate: true, on: { submit: function (ev) {
      ev.preventDefault();
      msg.textContent = '';
      var apodo = apodoIn.value.trim();
      if (apodo.length < 2 || apodo.length > 20) {
        msg.textContent = 'Tu apodo debe tener de 2 a 20 caracteres.';
        apodoIn.setAttribute('aria-invalid', 'true');
        apodoIn.focus();
        return;
      }
      apodoIn.removeAttribute('aria-invalid');
      accion(enviar, function () {
        return D.llama('c_entrar', { g: inv || undefined, apodo: apodo, avatar: editor.valor() }).then(function (r) {
          D.ponCodigo(r.k);
          pantallaCodigo(r.k);
        }, function (e) {
          msg.textContent = msgError(e);
          if (e && e.clave === 'red') aviso('Reconectando…', '', 'red');
        });
      });
    } } },
      h('div', { class: 'campo' },
        h('label', { for: 'apodo' }, h('span', { text: 'Tu apodo' })),
        apodoIn,
        h('small', { id: 'ayuda-apodo', text: 'De 2 a 20 letras o números. Así te ven tus compañeros.' })),
      h('div', { class: 'seccion' },
        h('span', { class: 'campo' }, h('span', { text: 'Arma tu personaje' })),
        editor.el),
      msg,
      enviar);

    var btnCodigo = h('button', { type: 'button', class: 'btn btn-l', 'aria-expanded': 'false', 'aria-controls': 'panel-codigo', text: 'Ya tengo un código', on: { click: function () {
      var abierto = !panelCodigo.hidden;
      panelCodigo.hidden = abierto;
      btnCodigo.setAttribute('aria-expanded', String(!abierto));
      if (!abierto) codigoIn.focus();
    } } });

    var msgCod = h('p', { class: 'msg-error', role: 'alert' });
    panelCodigo.appendChild(h('div', { class: 'campo' }, h('label', { for: 'codigo-in' }, h('span', { text: 'Tu código personal' })), codigoIn, h('small', { text: 'Son 32 letras y números. Puedes pegarlo con espacios, guiones o mayúsculas.' })));
    panelCodigo.appendChild(msgCod);
    panelCodigo.appendChild(btn('Entrar con mi código', 'btn-g bloque', function (ev) {
      var k = normCodigo(codigoIn.value);
      msgCod.textContent = '';
      if (!k) { msgCod.textContent = 'Escribe tu código.'; return; }
      if (k.length !== 32) { msgCod.textContent = 'Tu código tiene 32 letras y números. Revísalo y vuelve a intentar.'; return; }
      D.ponCodigo(k);
      accion(ev.currentTarget, function () {
        return cargaEstado().then(function () { alDestino(); }, function (e) {
          if (e && e.clave === 'codigo') D.olvida();
          msgCod.textContent = msgError(e);
        });
      });
    }));

    var hero = h('div', { class: 'hero-entrada' },
      h('div', { class: 'esc-gente', 'aria-hidden': 'true' }, [1, 0, 3, 11].map(function (n, i) { return h('div', { class: 'esc-av', style: '--i:' + i }, avatar(n, 60, 'feliz')); })),
      h('h1', { text: 'Estudia con tu grupo' }),
      h('p', { text: sinLink ? 'Entra con tu código personal. Solo se pide una vez en este aparato.' : 'Práctica, retos en vivo y tarjetas. Sin nombre real: solo un apodo y tu personaje.' }));
    // Sin el link del grupo no se puede crear cuenta: se pide el código de una vez.
    if (sinLink) {
      panelCodigo.hidden = false;
      pinta(h('section', { class: 'pant entrada' }, hero, panelCodigo,
        h('p', { class: 'nota', text: '¿Todavía no tienes cuenta? Abre el link de invitación de tu grupo.' })));
      return;
    }
    pinta(h('section', { class: 'pant entrada' }, hero, formulario,
      h('div', { class: 'seccion' }, btnCodigo, panelCodigo)));
  }

  function pantallaCodigo(k) {
    cabecera('Tu código', {});
    var out = h('output', { class: 'codigo-grande', id: 'codigo-personal' }, codigoNodos(k));
    var copiar = btn('Copiar', 'btn-g bloque', function () {
      copia(normCodigo(k) || k).then(function (ok) { copiar.textContent = ok ? '¡Copiado!' : 'Mantén presionado el código y cópialo'; });
    });
    pinta(h('section', { class: 'pant entrada' },
      h('div', { class: 'hero-entrada' },
        h('h1', { text: '¡Ya estás dentro!' }),
        h('p', { text: 'Este es tu código personal.' })),
      out,
      copiar,
      h('p', { class: 'linea-explica', text: 'Guárdalo: sirve para no perder tu avance si entras desde otro aparato.' }),
      btn('Continuar', 'btn-p bloque', function () { alDestino(); })));
  }

  /* ---------- Inicio ---------- */

  // Anillo de la meta diaria. Si llega desde una fracción menor, se llena con animación.
  function anilloMeta(desde, hasta, hoy, meta) {
    var circ = 2 * Math.PI * 24;
    var inicial = (desde !== hasta && !reducir()) ? desde : hasta;
    var svg = svgEl('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(svgEl('circle', { cx: 28, cy: 28, r: 24, class: 'pista' }));
    var av = svgEl('circle', { cx: 28, cy: 28, r: 24, class: 'avance', 'stroke-dasharray': circ.toFixed(2), 'stroke-dashoffset': (circ * (1 - inicial)).toFixed(2) });
    svg.appendChild(av);
    if (inicial !== hasta) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { av.style.strokeDashoffset = (circ * (1 - hasta)).toFixed(2) + 'px'; });
      });
    }
    return h('div', { class: 'anillo', role: 'img', 'aria-label': 'Puntos de hoy: ' + hoy + ' de ' + meta },
      svg,
      h('div', { class: 'cifra', 'aria-hidden': 'true' }, h('span', { text: String(hoy) }), h('small', { text: 'de ' + meta })));
  }

  function franja(e) {
    var hoy = e.juego.hoy || 0;
    var meta = e.juego.meta || META;
    var frac = Math.max(0, Math.min(1, hoy / meta));
    var desde = anilloDesde !== null ? anilloDesde : frac;
    anilloDesde = null;
    var racha = e.juego.racha || 0;
    var fuego = ico('flama', 20);
    if (racha > 0) fuego.classList.add('llama-viva');
    return h('section', { class: 'franja', 'aria-label': 'Tu avance' },
      h('a', { class: 'av-btn', href: '#yo', 'aria-label': 'Tu perfil: ' + e.yo.apodo }, avatar(e.yo.avatar, 48)),
      h('a', { class: 'apodo', href: '#yo', tabindex: '-1' }, h('b', { text: e.yo.apodo }), ED.barra(e.yo.xp || 0)),
      h('div', { class: 'racha', role: 'img', 'aria-label': racha + (racha === 1 ? ' día' : ' días') + ' de racha' },
        fuego, h('span', { text: String(racha), 'aria-hidden': 'true' })),
      anilloMeta(desde, frac, hoy, meta));
  }

  // Escenario del reto: el mismo mundo del juego, con la gente del grupo. Si hay una sala abierta, invita a entrar.
  function escenarioReto(e) {
    var retos = e.retos || [];
    var sala = retos.filter(function (r) { return r.fase === 'sala'; })[0];
    var curso = retos.filter(function (r) { return r.fase !== 'sala'; })[0];
    var gente = (e.liga || []).slice(0, 5);
    if (!gente.length) gente = [e.yo];
    var quien = sala && (sala.apodo || 'Alguien');
    return h('section', { class: 'escenario' + (sala ? ' abierto' : ''), id: 'escenario', 'data-sala': sala ? sala.id + ':' + sala.jugadores : curso ? curso.id : '', 'aria-label': 'Reto en vivo' },
      h('div', { class: 'esc-gente', 'aria-hidden': 'true' }, sala
        ? h('div', { class: 'esc-av solo' }, avatar(sala.avatar, 76))
        : gente.map(function (p, i) { return h('div', { class: 'esc-av', style: '--i:' + i }, avatar(p.avatar, 52)); })),
      h('h2', { text: sala ? quien + ' te está retando' : 'Reto en vivo' }),
      h('p', { text: sala ? (sala.banco || temaNombre(sala.tema) ? (sala.banco || BI.corto(temaNombre(sala.tema))) + '. ' : '') + personas(sala.jugadores || 1) + ' en la sala' : 'Todos contestan a la vez. Gana quien acierta más rápido.' }),
      sala
        ? h('a', { class: 'btn btn-p btn-xl bloque brillo', href: '#reto~' + sala.id }, ico('rayo', 22), 'Entrar al reto')
        : h('button', { type: 'button', class: 'btn btn-p btn-xl bloque brillo', on: { click: function () { abreHojaReto(); } } }, ico('rayo', 22), 'Retar al grupo'),
      sala ? null : h('button', { type: 'button', class: 'btn esc-ya bloque', on: { click: function () { var b = this; accion(b, function () { return juegaYa({ n: 5 }); }); } } }, 'Jugar ahora contra automáticos'),
      sala ? h('button', { type: 'button', class: 'esc-otro', text: 'Abrir otro reto', on: { click: function () { abreHojaReto(); } } }) : null,
      !sala && curso ? h('p', { class: 'esc-curso', text: 'Hay un reto en curso. Puedes entrar al siguiente.' }) : null);
  }

  // Mientras el inicio está a la vista, busca retos nuevos para que aparezcan solos.
  function vigilaRetos() {
    var vivo = true;
    var vueltas = 0;
    var reloj = setInterval(function () {
      if (document.hidden || hojaActual) return;
      if (++vueltas > 60) { clearInterval(reloj); return; }
      D.llama('c_estado', {}, 8000).then(function (e) {
        var viejo = document.getElementById('escenario');
        if (!vivo || !viejo) return;
        estado = e;
        var nuevo = escenarioReto(e);
        if (nuevo.getAttribute('data-sala') === viejo.getAttribute('data-sala')) return;
        var conFoco = viejo.contains(document.activeElement);
        var esNuevo = nuevo.classList.contains('abierto') && !viejo.classList.contains('abierto');
        viejo.replaceWith(nuevo);
        if (conFoco) nuevo.querySelector('.btn').focus({ preventScroll: true });
        if (esNuevo) {
          nuevo.classList.add('late-esc');
          sonido('entra');
          anuncia(nuevo.querySelector('h2').textContent);
        }
      }, function () { /* sin red: se vuelve a intentar en la siguiente vuelta */ });
    }, 8000);
    salir = function () { vivo = false; clearInterval(reloj); };
  }

  function destacado(e, t, idx) {
    var sinGrupo = e.grupo.personas < MINIMO;
    var faltan = MINIMO - e.grupo.personas;
    var intro = 'Practica para ver al grupo';
    if (t) {
      if (idx === 0) intro = 'Lo que más falla tu grupo';
      else if (t.tu !== null && t.grupo !== null && t.tu > t.grupo) intro = 'Aquí fallas más que tu grupo';
      else intro = 'También le cuesta al grupo';
    }
    var cifras;
    if (sinGrupo) {
      cifras = h('p', { class: 'intro', text: 'Faltan ' + faltan + ' ' + (faltan === 1 ? 'persona' : 'personas') + ' para ver al grupo' });
    } else if (!t || t.grupo === null) {
      cifras = h('p', { class: 'intro', text: 'Pocas respuestas en este tema todavía. Practica y aparecerá.' });
    } else {
      cifras = h('div', { class: 'cifras' },
        h('div', null, h('b', { text: pct(t.grupo) }), h('span', { text: 'fallas del grupo' })),
        h('div', null, h('b', { text: pct(t.tu) }), h('span', { text: 'fallas tuyas' })));
    }
    var deco = svgEl('svg', { viewBox: '0 0 48 48', class: 'deco', 'aria-hidden': 'true', focusable: 'false', fill: 'none', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var p1 = svgEl('path', { d: 'M19 5v9c0 4-3 6-5 9-5 8-1 19 10 19 11 0 17-9 17-18 0-6-4-10-9-10-3 0-5 2-6 1V5', stroke: '#cfe6db' });
    var p2 = svgEl('path', { d: 'M17 32c5 3 11 2 15-3M20 25c3 2 7 1 9-2M13 36c-4 0-6 3-6 7', stroke: '#ff9c5c' });
    deco.appendChild(p1);
    deco.appendChild(p2);
    return h('section', { class: 'destacado', 'aria-labelledby': 'dest-titulo' },
      deco,
      h('div', { class: 'intro', text: intro }),
      h('h2', { id: 'dest-titulo', text: t ? BI.corto(t.nombre) : 'Práctica mixta' }),
      cifras,
      t ? btn('Practicar 10 preguntas', 'btn-p', function () { ir('#practica~' + t.id); }) : btn('Practicar 10 preguntas', 'btn-p', function () { ir('#practica'); }),
      sinGrupo ? null : h('a', { class: 'dest-mas', href: '#fallas', text: 'Ver todos los temas' }));
  }

  // Todos los temas, del que más se falla al que menos.
  function pantallaFallas() {
    cabecera('En qué falla tu grupo', { atras: '#inicio' });
    var temas = estado.temas || [];
    pinta(h('section', { class: 'pant' },
      h('p', { class: 'nota', text: 'La barra es tu grupo y la raya eres tú. Nadie ve quién falló.' }),
      h('div', { class: 'lista' }, temas.map(function (t) {
        return h('button', { type: 'button', class: 'fila-btn', on: { click: function () { BI.hojaTema(t); } } },
          h('div', { class: 'fila', style: 'flex-direction:column;align-items:stretch;gap:6px' },
            h('span', { style: 'display:flex;justify-content:space-between;gap:12px' },
              h('b', { text: BI.corto(t.nombre), style: 'font-weight:700;font-size:15px' }),
              h('b', { text: t.grupo === null ? 'Faltan ' + Math.max(1, MINIMO - (t.personas || 0)) : pct(t.grupo), style: 'font-weight:800;font-size:15px;white-space:nowrap' })),
            raya(t)));
      }))));
  }

  function raya(t) {
    var r = h('span', { class: 'raya', 'aria-hidden': 'true' });
    var g = h('i');
    if (t.grupo !== null) {
      g.style.width = t.grupo + '%';
      r.appendChild(g);
    }
    if (t.tu !== null) {
      var m = h('em');
      m.style.left = t.tu + '%';
      r.appendChild(m);
    }
    return r;
  }

  function seccionLiga(e) {
    var liga = e.liga || [];
    if (!liga.length) {
      return h('section', { class: 'seccion' },
        h('header', null, h('h2', { text: 'Liga de la semana' })),
        h('div', { class: 'vacio' }, h('p', { text: 'Nadie ha sumado puntos esta semana. Practica para abrir la liga.' }),
          btn('Practicar', 'btn-p', function () { ir('#practica'); })));
    }
    var orden = [liga[1] || null, liga[0] || null, liga[2] || null];
    var podio = h('div', { class: 'podio', role: 'list' }, orden.map(function (p, i) {
      var pos = i === 1 ? 1 : (i === 0 ? 2 : 3);
      if (!p) return h('div', { class: 'p', role: 'listitem' });
      return h('div', { class: 'p ' + (pos === 1 ? 'uno' : pos === 2 ? 'dos' : 'tres') + (p.yo ? ' yo' : ''), role: 'listitem', 'aria-label': pos + '.º ' + p.apodo + ', ' + p.puntos + ' puntos' },
        h('div', { class: 'av-marco' }, avatar(p.avatar, 52), p.nivel ? ED.insignia(p.nivel) : null),
        h('b', { text: p.apodo + (p.yo ? ' (tú)' : '') }),
        h('span', { text: p.puntos + ' pts' }),
        h('div', { class: 'base', 'aria-hidden': 'true', text: String(pos) }));
    }));
    var resto = liga.slice(3).map(function (p, i) {
      return h('div', { class: 'fila' + (p.yo ? ' yo' : ''), style: p.yo ? 'background:var(--chip)' : null },
        h('span', { class: 'num', text: String(i + 4), style: 'width:22px;text-align:center' }),
        h('div', { class: 'av-marco sin' }, avatar(p.avatar, 40), p.nivel ? ED.insignia(p.nivel) : null),
        h('div', { class: 'txt' }, h('b', { text: p.apodo + (p.yo ? ' (tú)' : '') })),
        h('span', { class: 'num', text: p.puntos + ' pts' }));
    });
    return h('section', { class: 'seccion' },
      h('header', null, h('h2', { text: 'Liga de la semana' }), h('p', { text: 'Puntos desde el lunes.' })),
      podio,
      resto.length ? h('div', { class: 'lista' }, resto) : null);
  }

  function seccionNuevos(e) {
    var nuevos = (e.nuevos || []).slice(0, 6);
    var lista;
    if (!nuevos.length) {
      lista = h('div', { class: 'vacio' }, h('p', { text: 'Aún no hay aportes nuevos. Sube el primero.' }));
    } else {
      lista = h('div', { class: 'lista' }, nuevos.map(function (n) {
        var estadoTxt = n.estado === 'aprobado' ? 'Revisado' : (n.estado === 'revisar' ? 'Por revisar' : 'No aprobado');
        var icono = n.tipo === 'pregunta' ? 'pregunta' : (n.tipo === 'tarjeta' ? 'tarjeta' : 'apunte');
        return h('a', { class: 'fila', href: '#aporte~' + n.id, style: 'color:inherit;text-decoration:none' },
          ico(icono, 26),
          h('div', { class: 'txt' }, h('b', { text: n.titulo }),
            h('span', { text: (n.mio ? 'Tuyo' : 'De ' + n.apodo) + (n.fuente ? ' · con fuente' : '') })),
          h('span', { class: 'num', text: estadoTxt, style: 'font-size:13px;color:' + (n.estado === 'aprobado' ? 'var(--ok)' : 'var(--muted)') }));
      }));
    }
    return h('section', { class: 'seccion' }, h('header', null, h('h2', { text: 'Nuevo del grupo' })), lista);
  }

  function acciones(e) {
    var puedeRevisar = e.yo.rol === 'admin' || e.yo.rol === 'medico';
    var hoy = e.tarjetas ? e.tarjetas.hoy : 0;
    return h('section', { class: 'seccion' },
      btn('Subir apunte o pregunta', 'btn-g bloque', function () { ir('#subir'); }),
      puedeRevisar ? btn('Revisar aportes' + (e.por_revisar ? ' (' + e.por_revisar + ')' : ''), 'bloque', function () { ir('#revisar'); }) : null,
      hoy ? btn('Repasar ' + hoy + (hoy === 1 ? ' tarjeta' : ' tarjetas') + ' de hoy', 'bloque', function () { ir('#tarjetas'); }) : null);
  }

  function pintaInicio() {
    if (!estado) return;
    var e = estado;
    cabecera(e.grupo.nombre, { sub: 'Tu grupo, ' + personas(e.grupo.personas) });
    var temas = e.temas || [];
    var tSel = temas[0] || null;
    var idx = tSel ? 0 : -1;
    var bloques = [franja(e)];
    bloques.push(escenarioReto(e));
    bloques.push(destacado(e, tSel, idx));
    bloques.push(seccionLiga(e));
    bloques.push(seccionNuevos(e));
    bloques.push(acciones(e));
    pinta(h('div', { class: 'pant' }, bloques));
    try {
      if (sessionStorage.getItem(CLAVE_ABRIR_RETO)) {
        sessionStorage.removeItem(CLAVE_ABRIR_RETO);
        abreHojaReto();
      }
    } catch (err) { /* sin sessionStorage */ }
    festejaNivel(e.yo);
  }

  // Si subió de nivel desde la última vez que vio el inicio, lo festeja una vez y enseña lo que se abrió.
  function festejaNivel(yo) {
    var clave = CLAVE_NIVEL + '.' + yo.id;
    var visto = null;
    try { visto = Number(window.localStorage.getItem(clave)) || null; window.localStorage.setItem(clave, String(yo.nivel)); } catch (err) { return; }
    if (visto && yo.nivel > visto && !hojaActual) ED.sube(yo, visto, function () { pintaInicio(); });
  }

  function pantallaInicio() {
    cabecera(estado.grupo.nombre, { sub: 'Tu grupo, ' + personas(estado.grupo.personas) });
    pintaInicio();
    vigilaRetos();
  }

  // Crea un reto con rivales automáticos y va a la sala; quien quiera del grupo puede entrar antes de empezar.
  function juegaYa(p, rivales) {
    var niv = estado.yo.nivel || 1;
    var riv = rivales || { n: 3, nivel: niv <= 3 ? 1 : niv <= 6 ? 2 : 3 };
    return D.llama('c_reto_crear', p).then(function (r) {
      var listo = function () { ir('#reto~' + r.reto); };
      if (!riv.n) return listo();
      return D.llama('c_reto_rivales', { reto: r.reto, n: riv.n, nivel: riv.nivel }).then(listo);
    });
  }

  // Hoja para armar un reto. banco = {id, titulo} o tema = {id, nombre}; sin nada, mezcla de todo.
  function abreHojaReto(banco, tema) {
    var n = 5;
    var de = banco ? { tipo: 'banco', id: banco.id, titulo: banco.titulo, col: 'banco' } : tema ? { tipo: 'tema', id: tema.id, titulo: BI.corto(tema.nombre), col: null } : null;
    var segBotones = [5, 8, 12].map(function (v) {
      return h('button', { type: 'button', 'aria-pressed': String(v === n), 'data-n': String(v), text: String(v), on: { click: function () {
        n = v;
        segBotones.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-n')) === n)); });
      } } });
    });
    var msg = h('p', { class: 'msg-error', role: 'alert' });
    var elegido = h('button', { type: 'button', class: 'elegido', on: { click: cambia } });
    function parametros() {
      var p = { n: n };
      if (de) p[de.tipo] = de.id;
      return p;
    }
    var crear = btn('Retar al grupo', 'btn-p bloque', null);
    var solo = btn('Jugar ya contra automáticos', 'btn-g bloque', null);
    function manda(boton, fn) {
      msg.textContent = '';
      accion(boton, function () {
        return fn().then(function () { if (hojaActual) hojaActual.cierra(true); }, function (e) { msg.textContent = msgError(e); });
      });
    }
    crear.addEventListener('click', function () { manda(crear, function () { return D.llama('c_reto_crear', parametros()).then(function (r) { ir('#reto~' + r.reto); }); }); });
    solo.addEventListener('click', function () { manda(solo, function () { return juegaYa(parametros()); }); });
    function pintaElegido() {
      var id = !de ? 'mezcla' : de.col || (window.ComunidadBiblioteca.agrupa([tema])[0] || {}).id;
      elegido.replaceChildren(id === 'banco' ? ico('pregunta', 34) : BI.dibujo(id, 52),
        h('span', { class: 'txt' }, h('small', { text: 'Preguntas de' }), h('b', { text: de ? de.titulo : 'Mezcla de todo' })),
        h('span', { class: 'cambia', text: 'Cambiar' }));
    }
    var armado = h('div', { class: 'seccion' }, elegido,
      h('div', { class: 'campo' }, h('span', { text: 'Cuántas' }), h('div', { class: 'seg', role: 'group', 'aria-label': 'Cuántas preguntas' }, segBotones)),
      msg, crear, solo);
    var caja = h('div', null, armado);
    function cambia() {
      caja.replaceChildren(BI.selector(function (x) { de = x; tema = null; pintaElegido(); caja.replaceChildren(armado); elegido.focus({ preventScroll: true }); }));
    }
    pintaElegido();
    abreHoja('Reto en vivo', caja);
  }

  /* ---------- Reto (lo monta reto.js) ---------- */

  function pantallaReto(id) {
    if (!id) { ir('#inicio'); return; }
    if (!window.ComunidadReto) {
      pantallaError({ clave: 'red' }, route);
      return;
    }
    var ctx = {
      id: id,
      datos: D,
      ui: ui,
      avatar: avatar,
      yo: function () { return estado ? estado.yo : null; },
      sala: main,
      ir: ir,
      cabecera: cabecera
    };
    var r = window.ComunidadReto.monta(ctx);
    salir = r && r.destruye ? r.destruye : null;
  }

  /* ---------- Práctica ---------- */

  // De un tema, de un banco (su id) o mezclada.
  function pantallaPractica(tema, banco) {
    var otra = '#practica' + (tema || banco ? '~' + (tema || banco) : '');
    cabecera('Práctica', { atras: banco ? '#banco~' + banco : '#inicio', sub: banco ? 'Banco de preguntas' : tema ? temaNombre(tema) : 'Mezcla de temas' });
    var cont = h('section', { class: 'pant', 'aria-live': 'off' });
    var pie = null;
    var sigBtn = null;
    var temps = [];
    var st = {
      preguntas: [], i: 0, aciertos: 0, puntos: 0, fallas: [], combo: 0, contestada: false,
      racha: estado.juego.racha || 0, repaso: false, ronda: 1,
      hoyBase: estado.juego.hoy || 0, metaDada: false, metaDesde: 0
    };
    pinta(cont);
    cont.appendChild(h('p', { class: 'cargando', role: 'status', text: 'Cargando preguntas…' }));

    function teclado(ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var k = ev.key;
      var q = st.preguntas[st.i];
      if (/^[1-5]$/.test(k)) {
        if (!st.contestada && q && Number(k) <= q.opciones.length) {
          ev.preventDefault();
          responde(Number(k) - 1);
        }
      } else if (k === 'Enter') {
        if (st.contestada && sigBtn && document.activeElement !== sigBtn) {
          ev.preventDefault();
          siguiente();
        }
      }
    }
    document.addEventListener('keydown', teclado);
    salir = function () {
      document.removeEventListener('keydown', teclado);
      temps.forEach(function (t) { clearTimeout(t); });
      temps = [];
    };

    D.llama('c_practica', banco ? { banco: banco, n: 10 } : tema ? { tema: tema, n: 10 } : { n: 10 }).then(function (r) {
      st.preguntas = r.preguntas || [];
      if (!st.preguntas.length) {
        cont.replaceChildren(h('div', { class: 'vacio' },
          h('h2', { text: 'Por ahora no hay preguntas aquí' }),
          h('p', { text: 'Este tema no tiene preguntas para ti todavía. Prueba otro tema o sube una pregunta con fuente.' }),
          btn('Volver al inicio', 'btn-p bloque', function () { ir('#inicio'); })));
        return;
      }
      pintaPregunta();
    }, function (e) {
      cont.replaceChildren(h('div', { class: 'vacio' }, h('p', { class: 'msg-error', role: 'alert', text: msgError(e) }),
        btn('Reintentar', 'btn-p bloque', function () { route(); })));
    });

    function pintaPregunta() {
      var q = st.preguntas[st.i];
      var total = st.preguntas.length;
      var barra = h('i');
      barra.style.transform = 'scaleX(' + (st.i / total) + ')';
      var combo = h('span', { class: 'combo', hidden: true, 'aria-live': 'polite' });
      var explica = h('div', { class: 'explica', hidden: true, id: 'explica' });
      sigBtn = h('button', { type: 'button', class: 'btn btn-p', id: 'sig', disabled: true, text: st.i + 1 === total ? 'Ver resultado' : 'Siguiente', on: { click: siguiente } });
      var pieDiv = h('div', { class: 'pie-fijo' }, h('div', { class: 'pie-fijo-in' }, sigBtn));
      cont.replaceChildren(
        h('div', { class: 'progreso' },
          h('div', { class: 'meta' }, h('span', { text: 'Pregunta ' + (st.i + 1) + ' de ' + total }), h('span', { text: st.puntos + ' pts' })),
          h('div', { class: 'barra-av', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(st.i), 'aria-label': 'Avance' }, barra)),
        h('p', { class: 'pista', hidden: !q.pista || !!tema, text: q.pista || '' }),
        h('h1', { class: 'enunciado', tabindex: '-1', text: q.texto }),
        combo,
        h('div', { class: 'opciones' }, q.opciones.map(function (t, j) {
          return h('button', { type: 'button', class: 'ans', style: '--j:' + j, 'data-c': LETRAS[j], 'data-j': String(j), on: { click: function () { responde(j); } } },
            h('span', { class: 'L', 'aria-hidden': 'true', text: LETRAS[j] }),
            h('span', { class: 'txt', text: t }));
        })),
        explica,
        h('div', { class: 'pie-espacio', 'aria-hidden': 'true' }));
      if (pie) pie.remove();
      pie = pieDiv;
      main.appendChild(pie);
      st.comboEl = combo;
      st.explicaEl = explica;
      pintaCombo();
    }

    function pintaCombo() {
      if (!st.comboEl) return;
      if (st.combo >= 2) {
        st.comboEl.hidden = false;
        st.comboEl.textContent = st.combo + ' seguidas';
        st.comboEl.classList.remove('pop');
        void st.comboEl.offsetWidth;
        st.comboEl.classList.add('pop');
      } else {
        st.comboEl.hidden = true;
      }
    }

    function responde(j) {
      if (st.contestada) return;
      var q = st.preguntas[st.i];
      st.contestada = true;
      var botones = Array.prototype.slice.call(cont.querySelectorAll('.ans'));
      botones.forEach(function (b) { b.setAttribute('aria-disabled', 'true'); });
      var elegido = botones[j];
      if (elegido) elegido.classList.add('bien');
      D.llama('c_responder', { pregunta: q.id, opcion: j }).then(function (r) {
        muestra(r, j, botones, q);
      }, function (e) {
        st.contestada = false;
        botones.forEach(function (b) { b.removeAttribute('aria-disabled'); b.classList.remove('bien'); });
        avisaErr(e);
      });
    }

    function muestra(r, j, botones, q) {
      var ok = !!r.ok;
      var c = typeof r.correcta === 'number' ? r.correcta : -1;
      var pts = Number(r.puntos) || 0;
      if (ok) st.aciertos++;
      else st.fallas.push(q);
      st.combo = ok ? st.combo + 1 : 0;
      st.puntos += pts;
      if (r.racha !== undefined && r.racha !== null) st.racha = r.racha;

      botones.forEach(function (b, idx) {
        b.classList.remove('bien');
        if (idx === c) {
          b.classList.add('bien');
          b.appendChild(h('span', { class: 'marca', text: '✓ Correcta' }));
        } else if (idx === j && !ok) {
          b.classList.add('mal');
          b.appendChild(h('span', { class: 'marca', text: 'Tu respuesta' }));
        } else {
          b.classList.add('va-atenuada');
        }
      });
      if (ok && botones[j]) {
        botones[j].classList.add('late');
      }
      st.explicaEl.hidden = false;
      st.explicaEl.replaceChildren(
        h('b', { class: ok ? 'resultado-ok' : 'resultado-mal', text: ok ? '¡Bien!' : 'No es esta. La correcta es la ' + (c >= 0 ? LETRAS[c] : '') + '.' }),
        h('span', { text: r.porque || '' }));
      if (ok) {
        FX.suena('ok', st.combo);
        FX.vibra([20, 40, 30]);
        FX.estalla(botones[c], 34, '#f2c94c');
        FX.onda(botones[c], '#f2c94c', 150);
        if (HITOS[st.combo]) FX.canones(90);
      } else {
        sonido('mal');
      }
      if (ok) {
        celebraAvatar();
        if (HITOS[st.combo]) hitoRacha(st.combo);
      }
      revisaMeta(pts);
      if (pts > 0) flota('+' + pts, false);
      pintaCombo();
      if (sigBtn) {
        sigBtn.disabled = false;
        sigBtn.focus({ preventScroll: true });
      }
      anuncia(ok ? 'Correcta' : 'Incorrecta. La correcta es la ' + (c >= 0 ? LETRAS[c] : ''));
    }

    function celebraAvatar() {
      if (reducir()) return;
      var el = h('div', { class: 'celebra', 'aria-hidden': 'true' }, avatar(estado.yo.avatar, 88, 'feliz'), h('span', { text: '¡Bien!' }));
      main.appendChild(el);
      temps.push(setTimeout(function () { el.remove(); }, 1250));
    }

    function hitoRacha(n) {
      var txt = HITOS[n];
      var el = h('div', { class: 'hito', role: 'status', text: txt });
      main.appendChild(el);
      temps.push(setTimeout(function () { el.remove(); }, 1350));
      anuncia(txt);
    }

    function revisaMeta(pts) {
      if (st.metaDada || !pts) return;
      var antes = st.hoyBase + st.puntos - pts;
      var ahora = st.hoyBase + st.puntos;
      if (antes < META && ahora >= META) {
        st.metaDada = true;
        st.metaDesde = Math.max(0, Math.min(1, antes / META));
        anilloDesde = st.metaDesde;
        aviso('¡Meta del día cumplida!', '');
        FX.canones(80);
      }
    }

    function metaBloque() {
      var hoy = st.hoyBase + st.puntos;
      return h('div', { class: 'meta-dia' },
        anilloMeta(st.metaDesde, 1, hoy, META),
        h('div', null, h('b', { text: '¡Meta del día cumplida!' }), h('p', { class: 'nota', text: 'Llegaste a ' + META + ' puntos hoy: ' + hoy + '.' })));
    }

    function siguiente() {
      if (!st.contestada) return;
      st.i++;
      st.contestada = false;
      if (st.i >= st.preguntas.length) resumen();
      else pintaPregunta();
    }

    function resumen() {
      if (zonaFlota) zonaFlota.replaceChildren();
      document.querySelectorAll('.hito, .celebra').forEach(function (n) { n.remove(); });
      var total = st.preguntas.length;
      var acertó = total ? st.aciertos / total : 0;
      if (acertó >= 0.7) { FX.suena('fin'); FX.canones(120); FX.lluvia(60); }
      var nodos = [
        h('h1', { text: st.repaso ? 'Repaso listo' : '¡Listo!' }),
        h('div', { class: 'gran', text: st.aciertos + '/' + total }),
        h('p', { class: 'nota', text: 'aciertos' }),
        h('div', { class: 'stats' },
          h('div', null, h('b', { text: String(st.puntos) }), h('span', { text: 'puntos' })),
          h('div', null, h('b', { text: String(st.racha) }), h('span', { text: st.racha === 1 ? 'día de racha' : 'días de racha' })),
          h('div', null, h('b', { text: String(st.fallas.length) }), h('span', { text: 'para repasar' })))
      ];
      if (st.metaDada) nodos.push(metaBloque());
      var acciones = [];
      if (st.fallas.length) {
        acciones.push(btn('Repasar las que fallé (' + st.fallas.length + ')', 'btn-p bloque', function () {
          st.preguntas = st.fallas.slice();
          st.fallas = [];
          st.aciertos = 0;
          st.i = 0;
          st.repaso = true;
          st.ronda++;
          pintaPregunta();
        }));
      }
      acciones.push(btn('Otra ronda de 10', acciones.length ? 'btn-g bloque' : 'btn-p bloque', function () { ir(otra); }));
      if (banco) acciones.push(h('a', { class: 'btn btn-l', href: '#banco~' + banco, text: 'Volver al banco' }));
      acciones.push(h('a', { class: 'btn btn-l', href: '#inicio', text: 'Volver al inicio' }));
      if (pie) { pie.remove(); pie = null; }
      cont.replaceChildren(h('section', { class: 'pant resumen' }, nodos, h('div', { class: 'seccion' }, acciones)));
      anuncia('Terminaste. ' + st.aciertos + ' de ' + total + ' aciertos.');
    }
  }

  /* ---------- Tarjetas ---------- */

  var PAGINA_TARJETAS = 200;

  function sinAcentos(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function descargaTexto(texto, nombre, tipo) {
    var url = URL.createObjectURL(new Blob([texto], { type: tipo + ';charset=utf-8' }));
    var a = h('a', { href: url, download: nombre, class: 'sr' });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }

  function pantallaTarjetas() {
    cabecera('Mis tarjetas', {});
    var cont = h('section', { class: 'pant' });
    pinta(cont);
    cont.appendChild(h('p', { class: 'cargando', role: 'status', text: 'Cargando tarjetas…' }));
    var cargadas = [];
    var total = 0;
    var listaEl = h('div', { class: 'lista' });
    var cuentaEl = h('p', { class: 'nota', role: 'status' });
    var verMas = null;
    var buscaEn = h('input', { class: 'in', id: 'tj-buscar', type: 'search', autocomplete: 'off', spellcheck: 'false', placeholder: 'Escribe una palabra', 'aria-describedby': 'tj-buscar-ayuda' });
    var descMsg = h('p', { class: 'msg-error', role: 'alert' });
    var descarga = null;

    function pagina() {
      return D.llama('c_tarjetas', { desde: cargadas.length }).then(function (r) {
        var lote = r.tarjetas || [];
        if (typeof r.total === 'number') total = r.total;
        cargadas = cargadas.concat(lote);
        return lote.length;
      });
    }

    function cargaTodas() {
      if (cargadas.length >= total) return Promise.resolve();
      return pagina().then(function (n) {
        if (!n) return null;
        return cargaTodas();
      });
    }

    function filtradas() {
      var q = sinAcentos(buscaEn.value.trim());
      if (!q) return cargadas;
      return cargadas.filter(function (t) {
        return sinAcentos(t.f + ' ' + t.r + ' ' + (t.tema ? temaNombre(t.tema) : '')).indexOf(q) >= 0;
      });
    }

    function pintaLista() {
      var lista = filtradas();
      var q = buscaEn.value.trim();
      listaEl.replaceChildren();
      lista.forEach(function (t) { listaEl.appendChild(itemTarjeta(t)); });
      if (!lista.length && q) listaEl.appendChild(h('p', { class: 'vacio', text: 'Ninguna tarjeta tiene esa palabra.' }));
      cuentaEl.textContent = q
        ? lista.length + ' de ' + cargadas.length + ' que coinciden'
        : 'Mostrando ' + cargadas.length + ' de ' + total;
      if (verMas) {
        verMas.hidden = !!q || cargadas.length >= total;
        verMas.textContent = 'Ver ' + Math.min(PAGINA_TARJETAS, total - cargadas.length) + ' más';
      }
    }

    buscaEn.addEventListener('input', function () {
      if (buscaEn.value.trim() && cargadas.length < total) {
        cargaTodas().then(pintaLista, function (e) { avisaErr(e); });
      } else {
        pintaLista();
      }
    });

    verMas = btn('Ver más', 'btn-l', null);
    verMas.addEventListener('click', function () {
      accion(verMas, function () {
        return pagina().then(pintaLista);
      });
    });

    descarga = btn('Descargar mis tarjetas', 'btn-g bloque', null);
    descarga.addEventListener('click', function () {
      descMsg.textContent = '';
      accion(descarga, function () {
        return cargaTodas().then(lectorListo).then(function () {
          var csv = window.ComunidadImportar.aCSV(cargadas.map(function (t) { return { f: t.f, r: t.r }; }));
          descargaTexto(csv, 'mis-tarjetas.csv', 'text/csv');
          aviso('Descargado: ' + cargadas.length + ' tarjetas', '');
        });
      }).then(null, function () { descMsg.textContent = 'No pude preparar el archivo. Intenta de nuevo.'; });
    });

    Promise.all([pagina(), D.llama('c_tarjetas', { hoy: true })]).then(function (res) {
      var hoy = res[1].tarjetas || [];
      if (repasarYa && hoy.length) { repasarYa = false; repaso(hoy.slice()); return; }
      repasarYa = false;
      var nodos = [];
      if (!total) {
        nodos.push(h('div', { class: 'vacio' },
          h('h2', { text: 'Aún no tienes tarjetas' }),
          h('p', { text: 'Tráelas de tu app de tarjetas, o crea una a mano.' }),
          h('a', { class: 'btn btn-p bloque', href: '#traer', text: 'Traer mis tarjetas' }),
          h('details', null, h('summary', { class: 'btn btn-g bloque', style: 'display:flex;list-style:none', text: 'Crear una a mano' }), formCrear())));
      } else {
        nodos.push(h('p', { class: 'nota', text: total + ' en total · ' + hoy.length + ' para repasar hoy' }));
        if (hoy.length) {
          nodos.push(btn('Repasar ahora (' + hoy.length + ')', 'btn-p bloque', function () { repaso(hoy.slice()); }));
        } else {
          nodos.push(h('div', { class: 'vacio' }, h('p', { text: 'Nada para repasar hoy. Vuelve mañana.' })));
        }
        nodos.push(h('details', null, h('summary', { class: 'btn btn-l', text: 'Crear una tarjeta a mano' }), formCrear()));
        nodos.push(h('section', { class: 'seccion' },
          h('header', null, h('h2', { text: 'Todas' })),
          h('div', { class: 'campo' }, h('label', { for: 'tj-buscar' }, h('span', { text: 'Buscar' })), buscaEn),
          cuentaEl,
          listaEl,
          verMas,
          descarga,
          descMsg));
        pintaLista();
      }
      reemplaza(cont, nodos);
    }, function (e) {
      cont.replaceChildren(h('div', { class: 'vacio' }, h('p', { class: 'msg-error', role: 'alert', text: msgError(e) }),
        btn('Reintentar', 'btn-p bloque', function () { pantallaTarjetas(); })));
    });

    function formCrear() {
      var f = h('textarea', { class: 'area', id: 'tj-f', rows: '2' });
      var r = h('textarea', { class: 'area', id: 'tj-r', rows: '2' });
      var sel = temasSelect('tj-tema');
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      var guardar = btn('Guardar tarjeta', 'btn-p bloque', null);
      guardar.addEventListener('click', function () {
        msg.textContent = '';
        if (!f.value.trim() || !r.value.trim()) { msg.textContent = 'Escribe el frente y el reverso.'; return; }
        var larga = muyLarga(f.value, r.value);
        if (larga) { msg.textContent = larga; return; }
        var p = { tarjetas: [{ f: f.value.trim(), r: r.value.trim() }] };
        if (sel.value) p.tema = Number(sel.value);
        accion(guardar, function () {
          return D.llama('c_tarjetas_guardar', p).then(function (res) {
            aviso(res.guardadas ? 'Tarjeta guardada' : 'Ya la tenías', '');
            pantallaTarjetas();
          }, function (e) { msg.textContent = msgError(e); });
        });
      });
      return h('div', { class: 'seccion', style: 'padding-top:12px' },
        h('div', { class: 'campo' }, h('label', { for: 'tj-f' }, h('span', { text: 'Frente: la pregunta' })), f),
        h('div', { class: 'campo' }, h('label', { for: 'tj-r' }, h('span', { text: 'Reverso: la respuesta' })), r),
        h('div', { class: 'campo' }, h('label', { for: 'tj-tema' }, h('span', { text: 'Tema (opcional)' })), sel),
        msg, guardar);
    }

    function itemTarjeta(t) {
      var zona = h('div', { class: 'fila', style: 'flex-direction:column;align-items:stretch;gap:8px' });
      var borrar = btn('Borrar', 'btn-l', null, { style: 'min-height:44px;color:var(--error);text-decoration:none' });
      var pedirFuente = null;
      var comparte = btn('Compartir con el grupo', 'btn-l', function () {
        if (pedirFuente) { pedirFuente.hidden = !pedirFuente.hidden; return; }
        pedirFuente = formCompartir(t);
        zona.appendChild(pedirFuente);
      }, { style: 'min-height:44px;text-decoration:none' });
      var pendiente = false;
      borrar.addEventListener('click', function () {
        if (!pendiente) {
          pendiente = true;
          borrar.textContent = 'Toca otra vez para borrar';
          return;
        }
        accion(borrar, function () {
          return D.llama('c_tarjeta_borrar', { id: t.id }).then(function () {
            cargadas = cargadas.filter(function (x) { return x.id !== t.id; });
            total = Math.max(0, total - 1);
            pintaLista();
          }, function (e) { avisaErr(e); });
        });
      });
      zona.appendChild(h('div', { class: 'txt', style: 'display:flex;flex-direction:column;gap:2px' },
        h('b', { text: t.f, style: 'font-size:15px' }),
        h('span', { text: t.r, style: 'font-size:14px;color:var(--muted)' }),
        h('span', { text: 'Caja ' + t.caja + (t.tema ? ' · ' + temaNombre(t.tema) : ''), style: 'font-size:13px;color:var(--muted)' })));
      zona.appendChild(h('div', { class: 'fila-btns' }, comparte, borrar));
      return zona;
    }

    function formCompartir(t) {
      var fuente = h('textarea', { class: 'area', rows: '2', id: 'cf-' + t.id, maxlength: '300' });
      var clinico = h('input', { type: 'checkbox', id: 'cc-' + t.id });
      var msg = h('p', { class: 'msg-error', role: 'alert' });
      var sel = temasSelect('ct-' + t.id);
      if (t.tema) sel.value = String(t.tema);
      var enviar = btn('Compartir', 'btn-p bloque', null);
      enviar.addEventListener('click', function () {
        msg.textContent = '';
        if (!fuente.value.trim()) { msg.textContent = 'Pon la fuente: libro, guía o clase.'; return; }
        if (!sel.value) { msg.textContent = 'Elige un tema.'; return; }
        accion(enviar, function () {
          return D.llama('c_subir', {
            tipo: 'tarjeta', tema: Number(sel.value), titulo: t.f.slice(0, 120),
            cuerpo: { f: t.f, r: t.r }, fuente: fuente.value.trim(), clinico: clinico.checked
          }).then(function () {
            aviso('Enviada. La revisa alguien del grupo.', '');
            pantallaTarjetas();
          }, function (e) { msg.textContent = msgError(e); });
        });
      });
      return h('div', { class: 'seccion', style: 'padding:6px 0 4px' },
        h('p', { class: 'recuerdo', text: 'Solo material tuyo, con su fuente. Sin exámenes, diapositivas ni datos de pacientes' }),
        h('div', { class: 'campo' }, h('label', { for: 'cf-' + t.id }, h('span', { text: 'Fuente' })), fuente),
        h('div', { class: 'campo' }, h('label', { for: 'ct-' + t.id }, h('span', { text: 'Tema' })), sel),
        h('label', { class: 'marca-chk' }, clinico, 'Tiene dosis o tratamiento'),
        msg, enviar);
    }

    function repaso(lista) {
      var idx = 0;
      var aciertos = 0;
      var puntos = 0;
      var girada = false;
      var x0 = null;
      var movido = false;
      var deslizable = null;
      var ocupado = false;
      function pintaTarjeta() {
        girada = false;
        var c = lista[idx];
        var escena = h('div', { class: 'escena deslizable' });
        var volteo = h('div', { class: 'volteo', role: 'button', tabindex: '0', 'aria-label': 'Tarjeta: toca para ver la respuesta', on: {
          click: function () { if (!movido) voltea(); },
          keydown: function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); voltea(); } }
        } },
          h('div', { class: 'cara frente' }, h('small', { text: 'Frente' }), h('span', { text: c.f })),
          h('div', { class: 'cara reverso' }, h('small', { text: 'Reverso' }), h('span', { text: c.r })));
        escena.appendChild(volteo);
        deslizable = escena;
        escena.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; movido = false; escena.classList.remove('tarjeta-suelta'); });
        escena.addEventListener('pointermove', function (ev) {
          if (x0 === null || !girada) return;
          var dx = ev.clientX - x0;
          if (Math.abs(dx) > 8) {
            movido = true;
            try { escena.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
          }
          if (movido) escena.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 25) + 'deg)';
        });
        escena.addEventListener('pointerup', function (ev) {
          if (x0 === null) return;
          var dx = ev.clientX - x0;
          x0 = null;
          escena.classList.add('tarjeta-suelta');
          escena.style.transform = '';
          if (girada && Math.abs(dx) > 90) responde(dx > 0);
        });
        escena.addEventListener('pointercancel', function () { x0 = null; escena.style.transform = ''; });
        var bien = h('button', { type: 'button', class: 'btn btn-p', disabled: true, text: 'La sabía', on: { click: function () { responde(true); } } });
        var mal = h('button', { type: 'button', class: 'btn btn-g', disabled: true, text: 'No la sabía', on: { click: function () { responde(false); } } });
        btnsRep = [bien, mal];
        cont.replaceChildren(
          h('div', { class: 'progreso' }, h('div', { class: 'meta' }, h('span', { text: 'Tarjeta ' + (idx + 1) + ' de ' + lista.length }), h('span', { text: 'Toca la tarjeta para voltearla' })),
            h('div', { class: 'barra-av' }, h('i', { style: 'transform:scaleX(' + (idx / lista.length) + ')' }))),
          escena,
          h('p', { class: 'nota', text: 'Desliza a la derecha si la sabías, a la izquierda si no.' }),
          h('div', { class: 'fila-btns' }, mal, bien));
      }
      var btnsRep = [];
      function voltea() {
        girada = !girada;
        var v = cont.querySelector('.volteo');
        if (v) v.classList.toggle('girada', girada);
        btnsRep.forEach(function (b) { b.disabled = !girada; });
      }
      function responde(bienRes) {
        if (ocupado || !girada) return;
        ocupado = true;
        D.llama('c_tarjeta_repaso', { id: lista[idx].id, bien: bienRes }).then(function (r) {
          ocupado = false;
          if (bienRes) aciertos++;
          var p = Number(r.puntos) || 0;
          puntos += p;
          if (p > 0) flota('+' + p, false);
          idx++;
          if (idx >= lista.length) resumenRep();
          else pintaTarjeta();
        }, function (e) { ocupado = false; avisaErr(e); });
      }
      function resumenRep() {
        cont.replaceChildren(h('section', { class: 'pant resumen' },
          h('h1', { text: 'Repaso listo' }),
          h('div', { class: 'gran', text: aciertos + '/' + lista.length }),
          h('p', { class: 'nota', text: 'las sabías' }),
          h('div', { class: 'stats' }, h('div', null, h('b', { text: String(puntos) }), h('span', { text: 'puntos' }))),
          h('div', { class: 'seccion' },
            btn('Volver a mis tarjetas', 'btn-p bloque', function () { pantallaTarjetas(); }),
            h('a', { class: 'btn btn-l', href: '#inicio', text: 'Volver al inicio' }))));
        sonido('fin');
        FX.canones(100);
      }
      pintaTarjeta();
      cabecera('Repaso', { atras: '#tarjetas' });
      void deslizable;
    }
  }

  function temasSelect(id) {
    var temas = (estado && estado.temas) || [];
    return h('select', { class: 'sel', id: id },
      h('option', { value: '', text: 'Sin tema' }),
      temas.map(function (t) { return h('option', { value: String(t.id), text: t.nombre }); }));
  }

  /* ---------- Traer mis tarjetas (importar.js y gizmo.js se cargan solo al entrar aquí) ---------- */

  var ARCHIVO_COMUN = '.pdf,.csv,.tsv,.txt,.xlsx,application/pdf,text/csv,text/plain,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  var TOPE_TARJETAS = 5000;
  var TR_MSG = {
    archivo_grande: 'Ese archivo pasa del límite: 200 MB, o 20 MB si es PDF.',
    archivo_malo: 'No pude leer ese archivo. ¿Es del tipo que elegiste?',
    archivo_vacio: 'Ese archivo está vacío.',
    pdf_sin_texto: 'Ese PDF no tiene texto (parece una imagen). Prueba pegar el texto.',
    navegador_viejo: 'Tu navegador es muy viejo para leer este archivo. Prueba con uno más nuevo.',
    lector: 'No se pudo cargar el lector. Recarga la página e intenta de nuevo.'
  };

  var ORIGENES = [
    { id: 'gizmo', nombre: 'Gizmo', ini: 'G', color: 'v', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Abre Gizmo en el navegador y entra a My decks.', 'En los tres puntos del mazo, toca Print.', 'Elige Guardar como PDF y sube ese archivo aquí.'],
      limite: 'Solo desde el navegador, no desde la app.' },
    { id: 'anki', nombre: 'Anki', ini: 'A', color: 'n', principal: 'archivo', accept: null,
      pasos: ['Exporta el mazo como archivo .apkg.', 'Sube ese archivo aquí.'],
      limite: 'Se lee el archivo tal cual; no se conecta a Anki.' },
    { id: 'quizlet', nombre: 'Quizlet', ini: 'Q', color: 'v', principal: 'texto', accept: ARCHIVO_COMUN,
      pasos: ['Entra a quizlet.com desde el navegador, no desde la app.', 'Abre un mazo tuyo, toca los tres puntos y elige Export.', 'Elige Copy text, vuelve aquí y pega el texto.'],
      limite: 'Solo mazos que hiciste tú, y solo desde la web.' },
    { id: 'knowt', nombre: 'Knowt', ini: 'K', color: 'c', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Abre tu material en la web de Knowt.', 'Toca los tres puntos y elige Export as PDF.', 'Sube ese PDF aquí.'],
      limite: 'Solo desde la web de Knowt.' },
    { id: 'remnote', nombre: 'RemNote', ini: 'R', color: 'n', principal: 'archivo', accept: null,
      pasos: ['Abre el documento con tus tarjetas en RemNote.', 'Toca los tres puntos y elige Export.', 'Elige Anki (Only Cards) y sube el .apkg aquí.'],
      limite: 'Solo se exportan las tarjetas (Only Cards).' },
    { id: 'brainscape', nombre: 'Brainscape', ini: 'B', color: 'c', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Abre el mazo en Brainscape.', 'En su menú, elige exportar.', 'Sube el Excel o CSV aquí.'],
      limite: 'Exportar pide su plan de paga.' },
    { id: 'kahoot', nombre: 'Kahoot', ini: 'K', color: 'n', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Entra a Reports del juego que jugaste.', 'Toca los tres puntos y elige Download report.', 'Sube el .xlsx aquí.'],
      limite: 'Hay que haberlo jugado antes de poder exportarlo.' },
    { id: 'excel', nombre: 'Excel o Sheets', ini: 'E', color: 'v', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Pon el frente en la columna 1 y el reverso en la columna 2.', 'Guarda como CSV o como Excel (.xlsx).', 'Sube el archivo aquí.'],
      limite: 'Solo se leen las dos primeras columnas.' },
    { id: 'otra', nombre: 'Otra app', ini: '+', color: 'c', principal: 'archivo', accept: ARCHIVO_COMUN,
      pasos: ['Exporta o guarda tus tarjetas como CSV, Excel (.xlsx) o PDF con texto.', 'Si es CSV o Excel: frente en la columna 1 y reverso en la columna 2.', 'Sube el archivo aquí o pega el texto.'],
      limite: 'Si la app no exporta ninguno de esos formatos, no se puede leer.' }
  ];

  var tr = { paso: 'origenes', origen: null, archivo: '', viene: 'origenes', mazos: [], tarjetas: [], visibles: 20, tema: '', guardadas: 0, repetidas: 0, progreso: 0, error: '' };
  var lectorP = null;

  function cargaScript(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { ok(); };
      s.onerror = function () { s.remove(); mal(new Error('script')); };
      document.body.appendChild(s);
    });
  }

  function lectorListo() {
    if (window.ComunidadImportar) return Promise.resolve();
    if (!lectorP) {
      lectorP = (window.ComunidadGizmo ? Promise.resolve() : cargaScript('gizmo.js'))
        .then(function () { return cargaScript('importar.js'); })
        .then(function () {
          if (!window.ComunidadImportar) throw new Error('lector');
        })
        .then(null, function () {
          lectorP = null;
          var e = new Error('lector');
          e.clave = 'lector';
          throw e;
        });
    }
    return lectorP;
  }

  function pantallaTraer(idOrigen) {
    cabecera('Traer mis tarjetas', { atras: '#tarjetas' });
    lectorListo().then(null, function () { /* se reintenta al elegir archivo */ });
    var o = idOrigen ? ORIGENES.filter(function (x) { return x.id === idOrigen; })[0] : null;
    tr.error = '';
    if (o) { tr.origen = o; tr.paso = 'como'; tr.viene = 'como'; }
    else { tr.origen = null; tr.paso = 'origenes'; tr.viene = 'origenes'; }
    trPinta();
  }

  function trPinta() {
    var nodos;
    if (tr.paso === 'origenes') nodos = trOrigenes();
    else if (tr.paso === 'como') nodos = trComo();
    else if (tr.paso === 'pegar') nodos = trPegar();
    else if (tr.paso === 'leyendo') nodos = trLeyendo();
    else if (tr.paso === 'mazos') nodos = trMazos();
    else if (tr.paso === 'revisar') nodos = trRevisar();
    else if (tr.paso === 'guardando') nodos = trGuardando();
    else nodos = trListo();
    pinta(h('section', { class: 'pant' }, nodos));
  }

  function trOrigenes() {
    return [
      h('div', null,
        h('h1', { text: '¿De dónde vienen?' }),
        h('p', { class: 'nota', text: 'Tus tarjetas se leen en tu aparato y no se suben. Quedan solo para ti hasta que decidas compartirlas.' })),
      h('div', { class: 'origenes', role: 'group', 'aria-label': 'Apps de origen' },
        ORIGENES.map(function (o) {
          return h('button', { type: 'button', class: 'origen', on: { click: function () {
            tr.origen = o;
            tr.error = '';
            tr.paso = 'como';
            tr.viene = 'como';
            trPinta();
          } } },
            h('span', { class: 'ini ' + o.color, 'aria-hidden': 'true', text: o.ini }),
            h('span', { text: o.nombre }));
        }))
    ];
  }

  function trComo() {
    var o = tr.origen;
    var entrada = h('input', { type: 'file', class: 'sr', id: 'tr-archivo', tabindex: '-1', 'aria-label': 'Elegir archivo de ' + o.nombre });
    if (o.accept) entrada.setAttribute('accept', o.accept);
    entrada.addEventListener('change', function () {
      var f = entrada.files && entrada.files[0];
      entrada.value = '';
      if (f) trLeeArchivo(f, 'como');
    });
    function elegir() { entrada.click(); }
    var zona = h('div', { class: 'soltar', role: 'button', tabindex: '0', 'aria-label': 'Suelta aquí el archivo, o pulsa para elegirlo', text: 'Suelta el archivo aquí (en computadora)', on: {
      click: elegir,
      keydown: function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(); } },
      dragenter: function (ev) { ev.preventDefault(); zona.classList.add('on'); },
      dragover: function (ev) { ev.preventDefault(); zona.classList.add('on'); },
      dragleave: function () { zona.classList.remove('on'); },
      drop: function (ev) {
        ev.preventDefault();
        zona.classList.remove('on');
        var f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) trLeeArchivo(f, 'como');
      } } });
    var pegar = btn('Pegar el texto', o.principal === 'texto' ? 'btn-p bloque' : 'btn-l', function () { tr.error = ''; tr.paso = 'pegar'; tr.viene = 'pegar'; trPinta(); });
    var archivo = btn('Elegir archivo', o.principal === 'texto' ? 'btn-l' : 'btn-p bloque', elegir);
    var botones = o.principal === 'texto' ? [pegar, zona, archivo] : [archivo, zona, pegar];
    return [
      h('div', null,
        h('h1', { text: 'Traer desde ' + o.nombre }),
        h('p', { class: 'limite', text: o.limite })),
      h('ol', { class: 'pasos' }, o.pasos.map(function (p, i) {
        return h('li', null, h('span', { 'aria-hidden': 'true', text: String(i + 1) }), h('span', { text: p }));
      })),
      h('div', { class: 'seccion' }, botones, entrada),
      tr.error ? h('p', { class: 'msg-error', role: 'alert', text: tr.error }) : null,
      btn('Volver a las apps', 'btn-l', function () { tr.origen = null; tr.error = ''; tr.paso = 'origenes'; trPinta(); })
    ];
  }

  function trPegar() {
    var o = tr.origen;
    var area = h('textarea', { class: 'area', id: 'tr-texto', rows: '9', spellcheck: 'false' });
    var msg = h('p', { class: 'msg-error', role: 'alert', text: tr.error || '' });
    return [
      h('div', null,
        h('h1', { text: 'Pega el texto de ' + o.nombre }),
        h('p', { class: 'limite', text: o.limite })),
      h('div', { class: 'campo' }, h('label', { for: 'tr-texto' }, h('span', { text: 'Texto del mazo' })), area),
      msg,
      btn('Leer el texto', 'btn-p bloque', function () {
        if (!area.value.trim()) { msg.textContent = 'Pega el texto primero.'; return; }
        trLeeTexto(area.value);
      }),
      btn('Elegir archivo en lugar de pegar', 'btn-l', function () { tr.error = ''; tr.paso = 'como'; trPinta(); }),
      btn('Volver', 'btn-l', function () { tr.error = ''; tr.paso = 'como'; trPinta(); })
    ];
  }

  function trLeyendo() {
    var quien = tr.viene === 'texto' ? 'el texto' : '«' + tr.archivo + '»';
    return [h('div', { class: 'cargando' },
      h('span', { class: 'spinner', 'aria-hidden': 'true' }),
      h('p', { role: 'status', text: 'Leyendo ' + quien + ' en tu aparato…' }),
      h('p', { class: 'nota', text: 'El archivo no se sube.' }))];
  }

  function trLeeArchivo(file, volver) {
    tr.error = '';
    tr.archivo = file.name || 'archivo';
    tr.viene = volver || 'como';
    tr.paso = 'leyendo';
    trPinta();
    lectorListo().then(function () {
      return window.ComunidadImportar.deArchivo(file);
    }).then(function (r) {
      trRecibe(r);
    }, function (e) {
      trFalla(e);
    });
  }

  function trLeeTexto(texto) {
    tr.error = '';
    tr.archivo = 'texto';
    tr.viene = 'pegar';
    tr.paso = 'leyendo';
    trPinta();
    lectorListo().then(function () {
      return window.ComunidadImportar.deTexto(texto);
    }).then(function (r) {
      trRecibe(r);
    }, function (e) {
      trFalla(e);
    });
  }

  function trFalla(e) {
    tr.paso = tr.viene === 'pegar' ? 'pegar' : 'como';
    tr.error = (e && TR_MSG[e.clave]) || 'No pude leer eso. Prueba con otro formato o pega el texto.';
    trPinta();
  }

  function trRecibe(r) {
    var origen = r && r.mazos ? r.mazos : [{ nombre: tr.archivo || 'Mazo', tarjetas: (r && r.tarjetas) || [], dudosas: (r && r.dudosas) || [] }];
    tr.mazos = origen.map(function (m) {
      return { nombre: m.nombre || 'Mazo', tarjetas: m.tarjetas || [], dudosas: m.dudosas || [], sel: true };
    }).filter(function (m) { return m.tarjetas.length || m.dudosas.length; });
    if (!tr.mazos.length) {
      tr.paso = tr.viene === 'pegar' ? 'pegar' : 'como';
      tr.error = 'No encontré tarjetas en eso. ¿Es el archivo que exportaste?';
      trPinta();
      return;
    }
    if (tr.mazos.length > 1) {
      tr.paso = 'mazos';
      trPinta();
      return;
    }
    trArma();
  }

  function trArma() {
    var todas = [];
    tr.titulos = 0;
    tr.mazos.forEach(function (m) {
      if (!m.sel) return;
      m.dudosas.forEach(function (d) {
        if (d.frase) { trFrase(d.f, todas); return; }
        todas.push({ f: d.f || '', r: d.r || '', motivo: d.motivo || 'Revísala' });
      });
      m.tarjetas.forEach(function (t) { todas.push({ f: t.f || '', r: t.r || '', motivo: muyLarga(t.f || '', t.r || '') || null }); });
    });
    tr.tarjetas = todas;
    tr.visibles = 20;
    tr.error = '';
    tr.paso = 'revisar';
    trPinta();
  }

  // Gizmo imprime sus frases para completar sin decir qué palabra tapa: se propone una y se cambia tocando otra.
  function trFrase(texto, todas) {
    var G = window.ComunidadGizmo;
    var i = texto.split(/\s+/).length > 3 ? G.tapaSugerida(texto) : -1;
    if (i < 0) { tr.titulos++; return; }
    var c = G.tapa(texto, i);
    todas.push({ f: c.f, r: c.r, motivo: null, frase: texto, tapa: i });
  }

  function trMazos() {
    var total = tr.mazos.reduce(function (a, m) { return a + (m.sel ? m.tarjetas.length + m.dudosas.length : 0); }, 0);
    var lista = h('div', { class: 'lista', role: 'group', 'aria-label': 'Mazos del archivo' }, tr.mazos.map(function (m) {
      var n = m.tarjetas.length + m.dudosas.length;
      var cb = h('input', { type: 'checkbox' });
      cb.checked = m.sel;
      cb.addEventListener('change', function () { m.sel = cb.checked; trPinta(); });
      return h('label', { class: 'mazo' }, cb,
        h('span', { class: 'nm', text: m.nombre }),
        h('span', { class: 'cnt', text: n + (n === 1 ? ' tarjeta' : ' tarjetas') }));
    }));
    var tope = total > TOPE_TARJETAS ? h('p', { class: 'aviso-tope', role: 'status', text: 'Son ' + total + ' tarjetas. El tope es de 5 000 por persona: solo se guardan las primeras 5 000.' }) : null;
    var seguir = btn('Seguir con ' + total + (total === 1 ? ' tarjeta' : ' tarjetas'), 'btn-p bloque', function () { trArma(); });
    seguir.disabled = !total;
    return [
      h('div', null,
        h('h1', { text: 'Vienen ' + tr.mazos.length + ' mazos' }),
        h('p', { class: 'nota', text: 'Elige cuáles traer. Podrás revisar las tarjetas antes de guardar.' })),
      lista,
      tope,
      seguir,
      btn('Volver', 'btn-l', function () { tr.paso = 'como'; trPinta(); })
    ];
  }

  // Los mismos topes que c_tarjetas_guardar en base.sql.
  var MAX_FRENTE = 1000;
  var MAX_REVERSO = 4000;
  function muyLarga(f, r) {
    if (f.trim().length > MAX_FRENTE) return 'El frente es muy largo. Déjalo en ' + MAX_FRENTE + ' letras.';
    if (r.trim().length > MAX_REVERSO) return 'El reverso es muy largo. Déjalo en ' + MAX_REVERSO + ' letras.';
    return '';
  }
  function trCompleta(t) { return !!(t.f.trim() && t.r.trim() && !muyLarga(t.f, t.r)); }

  function trQuitar(t) {
    return btn('Quitar', 'btn-l tr-quitar', function () {
      tr.tarjetas = tr.tarjetas.filter(function (x) { return x !== t; });
      trPinta();
    }, { 'aria-label': 'Quitar la tarjeta ' + (t.f.trim().slice(0, 40) || 'sin frente') });
  }

  // Las que se leyeron bien van en un renglón; se abren solo para corregirlas.
  function trEditor(t) {
    if (t.frase && !t.abierta) {
      var linea = h('p', { class: 'tr-frase' });
      t.frase.split(/\s+/).filter(Boolean).forEach(function (p, i) {
        linea.appendChild(h('button', { type: 'button', class: 'pal', 'aria-pressed': String(i === t.tapa), text: p, on: { click: function () {
          var c = window.ComunidadGizmo.tapa(t.frase, i);
          if (!c.r) return;
          t.tapa = i;
          t.f = c.f;
          t.r = c.r;
          linea.querySelectorAll('.pal').forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
        } } }));
        linea.appendChild(document.createTextNode(' '));
      });
      return h('div', { class: 'tr-fila' }, linea, trQuitar(t));
    }
    if (!t.motivo && !t.abierta && trCompleta(t)) {
      return h('div', { class: 'tr-fila' },
        h('div', { class: 'tr-txt' }, h('b', { text: t.f }), h('span', { text: t.r })),
        btn('Editar', 'btn-l', function () { t.abierta = true; trPinta(); }, { 'aria-label': 'Editar la tarjeta ' + t.f.trim().slice(0, 40) }));
    }
    var f = h('textarea', { class: 'area', rows: '2', 'aria-label': 'Frente', placeholder: 'Frente' });
    var rr = h('textarea', { class: 'area', rows: '2', 'aria-label': 'Reverso', placeholder: 'Reverso' });
    f.value = t.f;
    rr.value = t.r;
    f.addEventListener('input', function () { t.f = f.value; if (tr.alEditar) tr.alEditar(); });
    rr.addEventListener('input', function () { t.r = rr.value; if (tr.alEditar) tr.alEditar(); });
    return h('div', { class: t.motivo ? 'dudosa' : 'tarjeta-edit' },
      t.motivo ? h('div', { class: 'motivo', text: t.motivo }) : null,
      f, rr, trQuitar(t));
  }

  function trRevisar() {
    var todas = tr.tarjetas;
    var dudosas = todas.filter(function (t) { return t.motivo; });
    var orden = dudosas.concat(todas.filter(function (t) { return !t.motivo; }));
    var n = todas.length;
    var frases = todas.filter(function (t) { return t.frase; }).length;
    var notaFrases = frases ? h('p', { class: 'nota', text: (frases === 1 ? 'Hay 1 frase para completar. ' : 'Hay ' + frases + ' frases para completar. ') + 'Lo marcado se tapa al repasar; toca otra palabra para cambiarla.' }) : null;
    var notaTitulos = tr.titulos ? h('p', { class: 'nota', text: tr.titulos === 1 ? 'Dejamos fuera 1 título sin respuesta.' : 'Dejamos fuera ' + tr.titulos + ' títulos sin respuesta.' }) : null;
    var tema = temasSelect('tr-tema');
    tema.value = tr.tema;
    tema.addEventListener('change', function () { tr.tema = tema.value; });
    var msg = h('p', { class: 'msg-error', role: 'alert', text: tr.error || '' });
    var tope = n > TOPE_TARJETAS ? h('p', { class: 'aviso-tope', role: 'status', text: 'Hay ' + n + ' tarjetas. El tope es de 5 000 por persona: solo se guardan las primeras 5 000.' }) : null;
    var mas = orden.length > tr.visibles ? btn('Ver más (' + (orden.length - tr.visibles) + ')', 'btn-l', function () {
      tr.visibles += 20;
      trPinta();
    }) : null;
    var guardar = btn('', 'btn-p bloque', function () {
      msg.textContent = '';
      var validas = tr.tarjetas.filter(trCompleta);
      if (!validas.length) { msg.textContent = 'No hay tarjetas completas para guardar.'; return; }
      trGuarda(validas.slice(0, TOPE_TARJETAS));
    });
    var fuera = h('p', { class: 'nota', style: 'text-align:center', role: 'status' });
    tr.alEditar = function () {
      var c = tr.tarjetas.filter(trCompleta).length;
      var falta = tr.tarjetas.length - c;
      guardar.textContent = 'Guardar ' + c + (c === 1 ? ' tarjeta' : ' tarjetas');
      fuera.textContent = (falta ? (falta === 1 ? '1 por revisar se queda fuera. ' : falta + ' por revisar se quedan fuera. ') : '') + 'Se guardan solo para ti.';
    };
    tr.alEditar();
    return [
      h('div', null,
        h('h1', { text: n ? 'Encontré ' + n + (n === 1 ? ' tarjeta' : ' tarjetas') : 'No encontré tarjetas' }),
        h('p', { class: 'nota', text: dudosas.length ? 'Revisa ' + dudosas.length + ' que no se leyeron bien. Van primero.' : 'Todas se leyeron bien. Puedes revisarlas antes de guardar.' }),
        notaFrases, notaTitulos),
      tope,
      h('div', { class: 'seccion' }, orden.slice(0, tr.visibles).map(trEditor)),
      mas,
      h('div', { class: 'seccion', style: 'margin-top:auto' },
        h('div', { class: 'campo' }, h('label', { for: 'tr-tema' }, h('span', { text: 'Tema (opcional)' })), tema),
        msg,
        guardar,
        fuera),
      btn('Volver', 'btn-l', function () { tr.error = ''; tr.paso = 'como'; trPinta(); })
    ];
  }

  function trGuarda(lista) {
    tr.paso = 'guardando';
    tr.progreso = 0;
    tr.guardadas = 0;
    tr.repetidas = 0;
    trPinta();
    var i = 0;
    var tema = tr.tema ? Number(tr.tema) : null;
    function lote() {
      if (i >= lista.length) {
        tr.paso = 'listo';
        tr.progreso = 1;
        trPinta();
        sonido('fin');
        FX.canones(120); FX.lluvia(60);
        return Promise.resolve();
      }
      var parte = lista.slice(i, i + 100).map(function (t) { return { f: t.f.trim(), r: t.r.trim() }; });
      var p = { tarjetas: parte };
      if (tema) p.tema = tema;
      return D.llama('c_tarjetas_guardar', p).then(function (res) {
        tr.guardadas += res.guardadas || 0;
        tr.repetidas += res.repetidas || 0;
        i += parte.length;
        tr.progreso = i / lista.length;
        trPinta();
        return lote();
      });
    }
    lote().then(null, function (e) {
      tr.paso = 'revisar';
      trPinta();
      avisaErr(e);
    });
  }

  function trGuardando() {
    var pct = Math.round(tr.progreso * 100);
    var barra = h('i');
    barra.style.width = pct + '%';
    return [
      h('h1', { text: 'Guardando tus tarjetas' }),
      h('div', { class: 'progreso-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, barra),
      h('p', { class: 'nota', role: 'status', text: 'No cierres la página.' })
    ];
  }

  function trListo() {
    return [
      h('div', { class: 'resumen mas-listo' },
        h('h1', { text: '¡Listo!' }),
        h('div', { class: 'gran', text: String(tr.guardadas) }),
        h('p', { class: 'nota', text: tr.guardadas === 1 ? 'tarjeta guardada' : 'tarjetas guardadas' + (tr.repetidas ? '. Ya tenías ' + tr.repetidas + ' igual.' : '.') }),
        h('div', { class: 'seccion' },
          btn('Repasar ahora', 'btn-p bloque', function () { repasarYa = true; ir('#tarjetas'); }),
          h('a', { class: 'btn btn-l', href: '#tarjetas', text: 'Ver mis tarjetas' }),
          h('a', { class: 'btn btn-l', href: '#inicio', text: 'Volver al inicio' })))
    ];
  }

  /* ---------- Subir ---------- */

  function pantallaSubir() {
    cabecera('Subir', { atras: '#inicio' });
    var tipo = 'apunte';
    var msg = h('p', { class: 'msg-error', role: 'alert' });
    var tema = temasSelect('su-tema');
    var titulo = h('input', { class: 'in', id: 'su-titulo', type: 'text', maxlength: '120' });
    var fuente = h('textarea', { class: 'area', id: 'su-fuente', rows: '2', maxlength: '300' });
    var texto = h('textarea', { class: 'area', id: 'su-texto', rows: '6', maxlength: '8000' });
    var pregunta = h('textarea', { class: 'area', id: 'su-preg', rows: '3', maxlength: '8000' });
    var porque = h('textarea', { class: 'area', id: 'su-porque', rows: '3', maxlength: '8000' });
    var clinico = h('input', { type: 'checkbox', id: 'su-clin' });
    var opciones = [];
    var correcta = 0;
    var radiosOp = [];
    var bloqueOpc = h('div', { class: 'seccion' });
    var bloquePreg = h('div', { class: 'seccion' });
    var segTipo = [];

    function pintaOpciones() {
      bloqueOpc.replaceChildren();
      opciones.forEach(function (ti, j) {
        var inp = h('input', { class: 'in', type: 'text', maxlength: '400', 'aria-label': 'Opción ' + LETRAS[j] });
        inp.value = ti.value || '';
        inp.addEventListener('input', function () { ti.value = inp.value; });
        var rad = h('input', { type: 'radio', name: 'su-correcta', value: String(j), 'aria-label': 'Es la correcta: ' + LETRAS[j], checked: j === correcta });
        rad.addEventListener('change', function () { correcta = j; });
        radiosOp[j] = rad;
        bloqueOpc.appendChild(h('div', { class: 'campo' },
          h('span', { text: 'Opción ' + LETRAS[j] }),
          h('div', { style: 'display:flex;gap:10px;align-items:center' }, inp,
            h('label', { style: 'display:flex;align-items:center;gap:6px;flex:none;font-size:14px;font-weight:700;color:var(--ink)' }, rad, 'Correcta'))));
      });
      if (opciones.length < 5) bloqueOpc.appendChild(btn('Agregar opción', 'btn-l', function () { opciones.push({ value: '' }); pintaOpciones(); }));
    }
    opciones.push({ value: '' }, { value: '' }, { value: '' }, { value: '' });

    function pintaTipo() {
      bloquePreg.replaceChildren();
      if (tipo === 'pregunta') {
        bloquePreg.appendChild(h('div', { class: 'campo' }, h('label', { for: 'su-preg' }, h('span', { text: 'Pregunta' })), pregunta));
        bloquePreg.appendChild(bloqueOpc);
        bloquePreg.appendChild(h('div', { class: 'campo' }, h('label', { for: 'su-porque' }, h('span', { text: 'Por qué es la correcta' })), porque));
        pintaOpciones();
      } else {
        bloquePreg.appendChild(h('div', { class: 'campo' }, h('label', { for: 'su-texto' }, h('span', { text: 'Texto del apunte' })), texto));
      }
    }

    segTipo = ['apunte', 'pregunta'].map(function (t) {
      return h('button', { type: 'button', 'aria-pressed': String(t === tipo), 'data-t': t, text: t === 'apunte' ? 'Apunte' : 'Pregunta', on: { click: function () {
        tipo = t;
        segTipo.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === tipo)); });
        pintaTipo();
      } } });
    });

    var enviar = btn('Enviar a revisión', 'btn-p bloque', null);
    enviar.addEventListener('click', function () {
      msg.textContent = '';
      var t = titulo.value.trim();
      var fu = fuente.value.trim();
      var cuerpo;
      if (!t) return err('Ponle un título.', titulo);
      if (!tema.value) return err('Elige un tema.', tema);
      if (!fu) return err('Pon la fuente: libro, guía o clase.', fuente);
      if (tipo === 'apunte') {
        if (!texto.value.trim()) return err('Escribe el texto del apunte.', texto);
        cuerpo = { texto: texto.value.trim() };
      } else {
        if (!pregunta.value.trim()) return err('Escribe la pregunta.', pregunta);
        var ops = [];
        var idxCorrecta = -1;
        opciones.forEach(function (o, j) {
          var v = (o.value || '').trim();
          if (v) {
            if (j === correcta) idxCorrecta = ops.length;
            ops.push(v);
          }
        });
        if (ops.length < 2) return err('Escribe al menos dos opciones.', null);
        if (idxCorrecta < 0) return err('Marca cuál opción es la correcta.', null);
        if (!porque.value.trim()) return err('Explica por qué es la correcta.', porque);
        cuerpo = { texto: pregunta.value.trim(), opciones: ops, correcta: idxCorrecta, porque: porque.value.trim() };
      }
      accion(enviar, function () {
        return D.llama('c_subir', {
          tipo: tipo, tema: Number(tema.value), titulo: t, cuerpo: cuerpo, fuente: fu, clinico: clinico.checked
        }).then(function () {
          aviso('Enviado. Lo revisa alguien del grupo.', '');
          ir('#inicio');
        }, function (e) { msg.textContent = msgError(e); });
      });
    });

    function err(texto, foco) {
      msg.textContent = texto;
      if (foco) foco.focus();
      return undefined;
    }

    pintaTipo();
    pinta(h('section', { class: 'pant' },
      h('h1', { text: 'Sube un apunte o una pregunta' }),
      h('div', { class: 'seg', role: 'group', 'aria-label': 'Tipo' }, segTipo),
      h('p', { class: 'recuerdo', text: 'Solo material tuyo, con su fuente. Sin exámenes, diapositivas ni datos de pacientes' }),
      h('div', { class: 'campo' }, h('label', { for: 'su-tema' }, h('span', { text: 'Tema' })), tema),
      h('div', { class: 'campo' }, h('label', { for: 'su-titulo' }, h('span', { text: 'Título' })), titulo),
      bloquePreg,
      h('div', { class: 'campo' }, h('label', { for: 'su-fuente' }, h('span', { text: 'Fuente' })), fuente, h('small', { text: 'Libro, guía, artículo o clase con su nombre.' })),
      h('label', { class: 'marca-chk' }, clinico, 'Tiene dosis o tratamiento'),
      h('p', { class: 'nota', text: 'Si tiene dosis o tratamiento, solo lo revisa un médico.' }),
      msg,
      enviar));
  }

  /* ---------- Aportes y revisar ---------- */

  function pantallaAporte(id) {
    cabecera('Aporte', { atras: '#inicio' });
    var cont = h('section', { class: 'pant' });
    pinta(cont);
    cont.appendChild(h('p', { class: 'cargando', role: 'status', text: 'Cargando…' }));
    D.llama('c_aporte', { id: id }).then(function (a) {
      var yo = estado.yo;
      var puedeRevisar = a.estado === 'revisar' && !a.mio && (yo.rol === 'admin' || yo.rol === 'medico');
      var puedeBorrar = a.mio || yo.rol === 'admin';
      var etiquetas = [];
      var tipoTxt = a.tipo === 'pregunta' ? 'Pregunta' : (a.tipo === 'tarjeta' ? 'Tarjeta' : 'Apunte');
      etiquetas.push(h('span', { class: 'etiqueta', text: tipoTxt }));
      etiquetas.push(h('span', { class: 'etiqueta' + (a.estado === 'aprobado' ? ' revisado' : ''), text: a.estado === 'aprobado' ? 'Revisado' : (a.estado === 'revisar' ? 'Por revisar' : 'No aprobado') }));
      if (a.clinico) etiquetas.push(h('span', { class: 'etiqueta clinico', text: 'Dosis o tratamiento' }));
      var cuerpo = [];
      var c = a.cuerpo || {};
      if (a.tipo === 'pregunta') {
        cuerpo.push(h('p', { class: 'enunciado', text: c.texto || '' }));
        cuerpo.push(h('ol', { class: 'opcion-lista', style: 'padding-left:22px;margin:0' }, (c.opciones || []).map(function (o, j) {
          return h('li', { class: j === c.correcta ? 'ok' : '', text: LETRAS[j] + '. ' + o + (j === c.correcta ? '  ✓' : '') });
        })));
        cuerpo.push(h('div', { class: 'explica' }, h('b', { text: 'Por qué' }), h('span', { text: c.porque || '' })));
      } else if (a.tipo === 'tarjeta') {
        cuerpo.push(h('div', { class: 'explica' }, h('b', { text: 'Frente' }), h('span', { text: c.f || '' }), h('b', { text: 'Reverso' }), h('span', { text: c.r || '' })));
      } else {
        cuerpo.push(h('p', { class: 'cuerpo-txt', text: c.texto || '' }));
      }
      var acciones = [];
      if (puedeRevisar) {
        var nota = h('textarea', { class: 'area', rows: '2', id: 'rev-nota', 'aria-label': 'Nota para quien lo subió' });
        var msg = h('p', { class: 'msg-error', role: 'alert' });
        var si = btn('Aprobar', 'btn-p bloque', null);
        var no = btn('Rechazar', 'btn-peligro bloque', null);
        function revisa(valor, boton) {
          accion(boton, function () {
            var p = { id: id, si: valor };
            if (nota.value.trim()) p.nota = nota.value.trim();
            return D.llama('c_revisar', p).then(function () {
              aviso(valor ? 'Aprobado' : 'Rechazado', '');
              ir('#revisar');
            }, function (e) { msg.textContent = msgError(e); });
          });
        }
        si.addEventListener('click', function () { revisa(true, si); });
        no.addEventListener('click', function () { revisa(false, no); });
        acciones.push(h('div', { class: 'seccion' },
          h('div', { class: 'campo' }, h('label', { for: 'rev-nota' }, h('span', { text: 'Nota (opcional)' })), nota),
          msg,
          h('div', { class: 'fila-btns' }, si, no)));
      }
      if (puedeBorrar) {
        var borrar = btn('Borrar', 'btn-peligro bloque', null);
        var pend = false;
        borrar.addEventListener('click', function () {
          if (!pend) { pend = true; borrar.textContent = 'Toca otra vez para borrar'; return; }
          accion(borrar, function () {
            return D.llama('c_borrar_aporte', { id: id }).then(function () {
              aviso('Borrado', '');
              ir('#inicio');
            }, function (e) { avisaErr(e); });
          });
        });
        acciones.push(borrar);
      }
      reemplaza(cont, [
        h('div', { class: 'etiquetas' }, etiquetas),
        h('h1', { text: a.titulo }),
        h('p', { class: 'nota', text: (a.apodo ? 'De ' + a.apodo : '') + (a.tema ? ' · ' + temaNombre(a.tema) : '') }),
        h('p', { class: 'nota', text: a.fuente ? 'Fuente: ' + a.fuente : '' }),
        cuerpo,
        a.nota ? h('div', { class: 'recuerdo', text: 'Nota de revisión: ' + a.nota }) : null,
        a.clinico && !puedeRevisar && !a.mio ? h('p', { class: 'nota', text: 'Con dosis o tratamiento: solo lo revisa un médico.' }) : null,
        acciones]);
    }, function (e) {
      cont.replaceChildren(h('div', { class: 'vacio' }, h('p', { class: 'msg-error', role: 'alert', text: msgError(e) })));
    });
  }

  function pantallaRevisar() {
    cabecera('Revisar', { atras: '#inicio' });
    var cont = h('section', { class: 'pant' });
    pinta(cont);
    cont.appendChild(h('p', { class: 'cargando', role: 'status', text: 'Cargando…' }));
    D.llama('c_pendientes', {}).then(function (r) {
      var lista = r.aportes || [];
      if (!lista.length) {
        cont.replaceChildren(h('div', { class: 'vacio' }, h('h2', { text: 'Nada por revisar ahora' }), h('p', { text: 'Buen trabajo. Vuelve más tarde.' })));
        return;
      }
      cont.replaceChildren(
        h('p', { class: 'nota', text: lista.length + ' por revisar. Lo que tenga dosis o tratamiento lo revisa solo un médico.' }),
        h('div', { class: 'lista' }, lista.map(function (a) {
          return h('a', { class: 'fila', href: '#aporte~' + a.id, style: 'color:inherit;text-decoration:none' },
            h('div', { class: 'txt' }, h('b', { text: a.titulo }), h('span', { text: (a.tipo === 'pregunta' ? 'Pregunta' : a.tipo === 'tarjeta' ? 'Tarjeta' : 'Apunte') + ' · de ' + a.apodo + (a.clinico ? ' · dosis o tratamiento' : '') })));
        })));
    }, function (e) {
      cont.replaceChildren(h('div', { class: 'vacio' }, h('p', { class: 'msg-error', role: 'alert', text: msgError(e) }), btn('Reintentar', 'btn-p bloque', function () { pantallaRevisar(); })));
    });
  }

  /* ---------- Yo ---------- */

  function pantallaYo() {
    var e = estado;
    cabecera('Tu perfil', {});
    var rolTxt = { alumno: 'Alumno', medico: 'Médico', admin: 'Admin' }[e.yo.rol] || e.yo.rol;
    var cont = h('section', { class: 'pant' });

    // Perfil
    var xp = e.yo.xp || 0;
    var siguiente = P.avance(xp).nivel < P.NIVELES.length ? h('div', { class: 'seccion' },
      h('p', { class: 'nota', text: 'En el nivel ' + (P.avance(xp).nivel + 1) + ' se abre:' }),
      ED.piezas(e.yo, P.avance(xp).nivel, P.avance(xp).nivel + 1)) : null;
    var perfil = h('div', { class: 'perfil' },
      h('button', { type: 'button', class: 'av-grande', 'aria-label': 'Cambiar mi personaje', on: { click: cambiaPersonaje } }, avatar(e.yo.avatar, 128)),
      h('div', { class: 'apodo-grande', text: e.yo.apodo }),
      h('p', { class: 'nota', text: rolTxt }),
      btn('Cambiar mi personaje', 'btn-g', cambiaPersonaje),
      ED.barra(xp),
      h('p', { class: 'nota', text: 'Cada punto y cada reto te suben. Los niveles no se pierden.' }),
      siguiente);

    function cambiaPersonaje() { ED.abre(e.yo, function () { pantallaYo(); }); }

    // Código
    var codBox = h('div', { class: 'codigo-caja', hidden: true, id: 'yo-codigo' });
    var verBtn = h('button', { type: 'button', class: 'btn btn-g bloque', 'aria-expanded': 'false', 'aria-controls': 'yo-codigo', text: 'Ver mi código' });
    verBtn.addEventListener('click', function () {
      var abierto = !codBox.hidden;
      if (abierto) { codBox.hidden = true; verBtn.textContent = 'Ver mi código'; verBtn.setAttribute('aria-expanded', 'false'); return; }
      reemplaza(codBox, codigoNodos(D.codigo() || ''));
      codBox.hidden = false;
      verBtn.textContent = 'Ocultar mi código';
      verBtn.setAttribute('aria-expanded', 'true');
    });
    var copiaCod = btn('Copiar mi código', 'btn-l', function () {
      copia(D.codigo() || '').then(function (ok) { aviso(ok ? 'Código copiado' : 'No pude copiarlo; cópialo a mano', ok ? '' : 'error'); });
    });
    var sec = h('section', { class: 'seccion' },
      h('header', null, h('h2', { text: 'Tu código' }), h('p', { text: 'Sirve para entrar desde otro aparato. No lo compartas.' })),
      verBtn, codBox, copiaCod);

    // Ajustes
    var liga = e.yo.en_liga !== false;
    var swLiga = h('button', { type: 'button', role: 'switch', 'aria-checked': String(liga), 'aria-label': 'Salir en la liga', on: { click: function () {
      var nuevo = swLiga.getAttribute('aria-checked') !== 'true';
      accion(swLiga, function () {
        return D.llama('c_liga', { si: nuevo }).then(function () {
          swLiga.setAttribute('aria-checked', String(nuevo));
          estado.yo.en_liga = nuevo;
        }, function (er) { avisaErr(er); });
      });
    } } });
    var opsAudio = [['todo', 'Música y efectos'], ['efectos', 'Solo efectos'], ['nada', 'Nada']].map(function (o) {
      return h('button', { type: 'button', 'aria-pressed': String(audio() === o[0]), text: o[1], on: { click: function () {
        ponAudio(o[0]);
        opsAudio.forEach(function (b) { b.setAttribute('aria-pressed', String(b === this)); }, this);
        if (o[0] !== 'nada') { FX.despierta(); sonido('entra'); }
      } } });
    });
    var ajustes = h('section', { class: 'seccion' },
      h('header', null, h('h2', { text: 'Ajustes' })),
      h('div', { class: 'lista' },
        h('div', { class: 'interruptor' }, h('span', { text: 'Salir en la liga de la semana' }), swLiga),
        h('div', { class: 'interruptor vertical' }, h('span', { text: 'Sonido del juego' }), h('div', { class: 'seg', role: 'group', 'aria-label': 'Sonido del juego' }, opsAudio))));

    var bloques = [perfil, sec, ajustes];

    // Admin
    if (e.yo.rol === 'admin') {
      var copiarGrupo = btn('Copiar link del grupo', 'btn-g bloque', function () {
        var g = (e.grupo && e.grupo.invitacion) || leeInvitacion();
        if (!g) { aviso('Este aparato no tiene el link del grupo guardado.', 'error'); return; }
        var url = raizPublica() + '#g=' + encodeURIComponent(g);
        copia(url).then(function (ok) { aviso(ok ? 'Link copiado' : 'No pude copiarlo', ok ? '' : 'error'); });
      });
      var siInv = btn('Sí, hacer un link nuevo', 'btn-peligro', function (ev) {
        accion(ev.currentTarget, function () {
          return D.llama('c_nueva_invitacion', {}).then(function (r) {
            if (!r || !r.invitacion) throw new Error('datos');
            guardaInvitacion(r.invitacion);
            if (e.grupo) e.grupo.invitacion = r.invitacion;
            confirmaInv.hidden = true;
            cambiarInv.hidden = false;
            aviso('Link nuevo listo. Compártelo otra vez con tu grupo.', '');
          });
        });
      });
      var noInv = btn('No, dejarlo así', 'btn-g', function () { confirmaInv.hidden = true; cambiarInv.hidden = false; });
      var confirmaInv = h('div', { class: 'confirma', hidden: true, role: 'group', 'aria-label': 'Confirmar cambio de link' },
        h('p', { text: 'El link actual dejará de servir. Quienes ya entraron siguen dentro.' }),
        h('div', { class: 'fila-btns' }, siInv, noInv));
      var cambiarInv = btn('Cambiar el link del grupo', 'btn-l bloque', function () { confirmaInv.hidden = false; cambiarInv.hidden = true; });
      var listaPersonas = h('div', { class: 'lista', 'aria-live': 'polite' }, h('p', { class: 'cargando', text: 'Cargando personas…' }));
      bloques.push(h('section', { class: 'seccion' },
        h('header', null, h('h2', { text: 'Administrar' }), h('p', { text: 'Solo tú ves esta parte. Los médicos revisan lo clínico.' })),
        copiarGrupo, cambiarInv, confirmaInv, listaPersonas));
      D.llama('c_personas', {}).then(function (r) {
        var ps = r.personas || [];
        reemplaza(listaPersonas, ps.map(filaPersona));
      }, function (er) { listaPersonas.replaceChildren(h('p', { class: 'msg-error', role: 'alert', text: msgError(er) })); });
    }

    function filaPersona(p) {
      var sel = h('select', { class: 'sel', 'aria-label': 'Rol de ' + p.apodo, disabled: p.rol === 'admin' });
      ['alumno', 'medico'].forEach(function (rol) {
        var o = h('option', { value: rol, text: rol === 'alumno' ? 'Alumno' : 'Médico' });
        if (p.rol === rol) o.selected = true;
        sel.appendChild(o);
      });
      if (p.rol === 'admin') sel.appendChild(h('option', { value: 'admin', text: 'Admin', selected: true }));
      sel.addEventListener('change', function () {
        D.llama('c_rol', { persona: p.id, rol: sel.value }).then(function () { aviso('Rol cambiado', ''); }, function (er) { avisaErr(er); });
      });
      var fila = h('div', { class: 'fila-persona' }, avatar(p.avatar || 0, 36), h('span', { class: 'txt', text: p.apodo }), sel);
      if (p.rol === 'admin') return fila;
      var confirma = h('div', { class: 'confirma', hidden: true, role: 'group', 'aria-label': 'Confirmar quitar a ' + p.apodo },
        h('p', { text: '¿Quitar a ' + p.apodo + ' del grupo? Se borran sus respuestas, tarjetas, bancos y aportes. No se puede deshacer.' }),
        h('div', { class: 'fila-btns' },
          btn('Sí, quitar', 'btn-peligro', function (ev) {
            accion(ev.currentTarget, function () {
              return D.llama('c_quitar_persona', { persona: p.id }).then(function () {
                wrap.remove();
                aviso(p.apodo + ' ya no está en el grupo', '');
              }, function (er) { avisaErr(er); });
            });
          }),
          btn('No, déjala', 'btn-g', function () { confirma.hidden = true; quitarP.hidden = false; })));
      var quitarP = btn('Quitar', 'btn-l', function () { confirma.hidden = false; quitarP.hidden = true; }, { style: 'min-height:44px;color:var(--error);text-decoration:none' });
      fila.appendChild(quitarP);
      var wrap = h('div', null, fila, confirma);
      return wrap;
    }

    // Borrar cuenta
    var panelBorrar = h('div', { class: 'seccion', hidden: true });
    var quitar = h('button', { type: 'button', class: 'btn btn-peligro bloque', text: 'Borrar mi cuenta' });
    quitar.addEventListener('click', function () { panelBorrar.hidden = false; quitar.hidden = true; });
    panelBorrar.appendChild(h('p', { class: 'recuerdo', text: 'Se borran tu apodo, respuestas, tarjetas, bancos y aportes propios. No se puede deshacer.' }));
    panelBorrar.appendChild(h('div', { class: 'fila-btns' },
      btn('Sí, borrar todo', 'btn-peligro', function (ev) {
        accion(ev.currentTarget, function () {
          return D.llama('c_salir', {}).then(function () {
            D.olvida();
            estado = null;
            aviso('Tu cuenta se borró', '');
            history.replaceState(null, '', location.pathname + location.search + '#inicio');
            route();
          }, function (er) { avisaErr(er); });
        });
      }),
      btn('No, déjala', 'btn-g', function () { panelBorrar.hidden = true; quitar.hidden = false; })));
    bloques.push(h('section', { class: 'seccion' }, quitar, panelBorrar));

    reemplaza(cont, bloques);
    pinta(cont);
  }

  /* ---------- Interfaz compartida (para reto.js) ---------- */

  var ui = {
    h: h,
    avatar: avatar,
    aviso: aviso,
    quitaAviso: quitaAviso,
    avisaErr: avisaErr,
    sonido: sonido,
    sonidoOn: sonidoOn,
    musicaOn: function () { return audio() === 'todo'; },
    audio: audio,
    ponAudio: ponAudio,
    reducir: reducir,
    flota: flota,
    anuncia: anuncia,
    copia: copia,
    compartirLink: compartirLink,
    linkGrupo: linkGrupo,
    raizPublica: raizPublica,
    msgError: msgError,
    ir: ir,
    temaNombre: temaNombre,
    ico: ico,
    btn: btn,
    accion: accion,
    abreHoja: abreHoja,
    cabecera: cabecera,
    pinta: pinta,
    datos: D,
    estado: function () { return estado; },
    juegaYa: juegaYa,
    abreHojaReto: abreHojaReto,
    lectorListo: lectorListo,
    origenes: function () { return { lista: ORIGENES, msg: TR_MSG }; }
  };
  window.ComunidadUI = ui;
  ED = ui.editor = window.ComunidadEditor.crea(ui);
  BA = window.ComunidadBancos.crea(ui);
  BI = window.ComunidadBiblioteca.crea(ui, BA);

  /* ---------- Arranque ---------- */

  try {
    var tema = window.localStorage.getItem('comunidad.tema');
    if (tema === 'oscuro') document.documentElement.setAttribute('data-theme', 'dark');
    else if (tema === 'claro') document.documentElement.setAttribute('data-theme', 'light');
    if (window.localStorage.getItem('comunidad.reducir') === '1') document.documentElement.classList.add('reduce-motion');
  } catch (e) { /* sin almacenamiento */ }

  window.addEventListener('hashchange', route);
  route();
})();
