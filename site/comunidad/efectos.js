/* Efectos del juego: partículas en un solo lienzo, sonidos hechos en el aparato y vibración.
   Con «Reducir movimiento» no se dibuja nada. Expone window.ComunidadEfectos. */
(function () {
  'use strict';

  var COLORES = ['#f26b21', '#f2c94c', '#7fd1a8', '#ffffff', '#ff8fb1', '#5cc8e6'];
  var lienzo = null;
  var ctx = null;
  var W = 0;
  var H = 0;
  var partes = [];
  var corre = false;
  var antes = 0;
  var actx = null;
  var escala = 1;
  var ligero = 1;          // baja si el aparato no alcanza a dibujar

  function reducir() { return window.ComunidadUI ? window.ComunidadUI.reducir() : true; }

  function mide() {
    // Los papelitos no necesitan toda la resolución: así cuesta menos de la mitad.
    escala = Math.min(1.25, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    lienzo.width = Math.round(W * escala);
    lienzo.height = Math.round(H * escala);
  }

  function prepara() {
    if (reducir()) return false;
    if (!lienzo) {
      lienzo = document.createElement('canvas');
      lienzo.className = 'fx';
      lienzo.setAttribute('aria-hidden', 'true');
      ctx = lienzo.getContext && lienzo.getContext('2d');
      if (!ctx) return false;
      document.body.appendChild(lienzo);
      window.addEventListener('resize', mide);
      mide();
    }
    return !!ctx;
  }

  function entre(a, b) { return a + Math.random() * (b - a); }

  function estrella(r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = i * Math.PI / 5 - Math.PI / 2;
      var d = i % 2 ? r * 0.45 : r;
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fill();
  }

  function cuadro(t) {
    var paso = t - antes;
    var dt = Math.min(34, paso) / 16.7;
    antes = t;
    // Si va lento, se dibujan menos la próxima vez y ahora mismo.
    if (paso > 30 && paso < 200 && ligero > 0.35) { ligero *= 0.93; if (partes.length > 60) partes.length = Math.floor(partes.length * 0.93); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    partes = partes.filter(function (p) {
      if (p.espera > 0) { p.espera -= dt * 16.7; return true; }
      p.vida -= dt * 16.7;
      if (p.vida <= 0 || p.y > H + 40) return false;
      p.vy += p.g * dt;
      p.vx *= Math.pow(p.roce, dt);
      p.vy *= Math.pow(p.roce, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      ctx.setTransform(escala, 0, 0, escala, p.x * escala, p.y * escala);
      ctx.globalAlpha = Math.min(1, p.vida / 400);
      if (p.forma === 'onda') {
        var av = 1 - p.vida / p.total;
        ctx.globalAlpha = (1 - av) * 0.7;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 10 * (1 - av) + 1;
        ctx.beginPath();
        ctx.arc(0, 0, p.r * (0.25 + av * (2 - av)), 0, 7);
        ctx.stroke();
      } else {
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        if (p.forma === 'estrella') estrella(p.r);
        else if (p.forma === 'punto') { ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.fill(); }
        else {
          // Papelito que gira en el aire.
          ctx.scale(1, Math.cos(p.rot * 1.7));
          ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
        }
      }
      return true;
    });
    if (partes.length) requestAnimationFrame(cuadro);
    else { corre = false; lienzo.hidden = true; }
  }

  function echa(lista) {
    partes = partes.concat(ligero < 1 ? lista.filter(function (p, i) { return p.forma === 'onda' || i % 20 < ligero * 20; }) : lista).slice(-260);
    if (!corre && partes.length) {
      corre = true;
      lienzo.hidden = false;
      antes = performance.now();
      requestAnimationFrame(cuadro);
    }
  }

  function parte(o) {
    var p = { x: 0, y: 0, vx: 0, vy: 0, g: 0.32, roce: 0.985, r: 5, rot: entre(0, 6), vr: entre(-0.2, 0.2), vida: 1400, espera: 0, forma: 'papel', col: COLORES[Math.floor(Math.random() * COLORES.length)] };
    Object.keys(o).forEach(function (k) { p[k] = o[k]; });
    p.total = p.vida;
    return p;
  }

  function centro(el) {
    var b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }

  // Estallido de estrellas y puntos desde un elemento.
  function estalla(el, n, col) {
    if (!prepara() || !el || !el.isConnected) return;
    var c = centro(el);
    var l = [parte({ x: c.x, y: c.y, forma: 'onda', r: 120, vida: 520, g: 0, col: col || '#f2c94c' })];
    for (var i = 0; i < (n || 26); i++) {
      var a = entre(0, Math.PI * 2);
      var v = entre(3, 11);
      l.push(parte({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: entre(3, 8), forma: i % 3 ? 'punto' : 'estrella', vida: entre(600, 1100), roce: 0.95, col: col && i % 2 ? col : undefined }));
      if (!l[l.length - 1].col) l[l.length - 1].col = COLORES[i % COLORES.length];
    }
    echa(l);
  }

  function onda(el, col, r) {
    if (!prepara() || !el || !el.isConnected) return;
    var c = centro(el);
    echa([parte({ x: c.x, y: c.y, forma: 'onda', r: r || 160, vida: 650, g: 0, col: col || '#ffffff' })]);
  }

  // Dos cañones de papelitos desde las esquinas de abajo.
  function canones(n) {
    if (!prepara()) return;
    var l = [];
    for (var i = 0; i < (n || 110); i++) {
      var izq = i % 2 === 0;
      var a = izq ? entre(-1.35, -0.85) : entre(-2.3, -1.8);
      var v = entre(0.55, 1) * Math.min(27, 9 + H / 45);
      l.push(parte({ x: izq ? -8 : W + 8, y: H * 0.92, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: entre(4, 8), vida: entre(1800, 3000), roce: 0.978, g: 0.3, espera: entre(0, 260) }));
    }
    echa(l);
  }

  // Lluvia suave para la pantalla final.
  function lluvia(n) {
    if (!prepara()) return;
    var l = [];
    for (var i = 0; i < (n || 70); i++) l.push(parte({ x: entre(0, W), y: entre(-80, -10), vx: entre(-0.6, 0.6), vy: entre(1, 3), g: 0.03, r: entre(3, 7), vida: entre(3000, 4600), espera: entre(0, 2200) }));
    echa(l);
  }

  /* ----- Sonidos: cortos y hechos en el aparato; se quitan con el botón del juego o en Tu perfil ----- */

  var SONIDOS = {
    tic: [[880, 0, 0.07, 'square', 0.06]],
    ya: [[660, 0, 0.12, 'triangle', 0.2], [1320, 0.1, 0.3, 'triangle', 0.2]],
    entra: [[420, 0, 0.09, 'sine', 0.2], [760, 0.06, 0.12, 'sine', 0.18]],
    abre: [[520, 0, 0.08, 'triangle', 0.14], [660, 0.06, 0.08, 'triangle', 0.14], [780, 0.12, 0.08, 'triangle', 0.14], [1040, 0.18, 0.14, 'triangle', 0.14]],
    toca: [[300, 0, 0.06, 'square', 0.07], [600, 0.04, 0.09, 'triangle', 0.16]],
    redoble: [[90, 0, 0.09, 'square', 0.07], [90, 0.16, 0.09, 'square', 0.07], [96, 0.32, 0.09, 'square', 0.08], [96, 0.45, 0.09, 'square', 0.09], [104, 0.57, 0.09, 'square', 0.1], [112, 0.67, 0.09, 'square', 0.11]],
    mal: [[240, 0, 0.16, 'sawtooth', 0.08], [180, 0.14, 0.26, 'sawtooth', 0.08]],
    sube: [[520, 0, 0.09, 'triangle', 0.16], [780, 0.08, 0.09, 'triangle', 0.16], [1040, 0.16, 0.18, 'triangle', 0.16]],
    volar: [[300, 0, 0.1, 'sine', 0.12], [460, 0.07, 0.1, 'sine', 0.12], [700, 0.14, 0.14, 'sine', 0.1]],
    pop: [[700, 0, 0.05, 'sine', 0.14], [980, 0.03, 0.06, 'sine', 0.12]],
    fin: [[523, 0, 0.16, 'triangle', 0.2], [659, 0.14, 0.16, 'triangle', 0.2], [784, 0.28, 0.16, 'triangle', 0.2], [1046, 0.42, 0.5, 'triangle', 0.22], [784, 0.42, 0.5, 'triangle', 0.12]]
  };

  function audio() {
    try {
      if (!actx) {
        // En iPhone: respeta el botón de silencio y no corta la música que ya esté sonando.
        if (navigator.audioSession) navigator.audioSession.type = 'ambient';
        actx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (actx.state !== 'running' && !document.hidden) actx.resume();
    } catch (e) { actx = null; }
    return actx;
  }

  // Cada acierto seguido suena un escalón más arriba.
  function suena(nombre, escalon) {
    if (!window.ComunidadUI || !window.ComunidadUI.sonidoOn() || !audio()) return;
    var notas = SONIDOS[nombre];
    if (nombre === 'ok') {
      var k = Math.pow(2, Math.min(7, escalon || 0) / 12 * 2);
      notas = [[587 * k, 0, 0.12, 'triangle', 0.2], [880 * k, 0.1, 0.3, 'triangle', 0.2]];
    }
    if (!notas) return;
    try {
      var t0 = actx.currentTime + 0.01;
      notas.forEach(function (n) {
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = n[3];
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t0 + n[1]);
        g.gain.exponentialRampToValueAtTime(n[4], t0 + n[1] + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + n[2]);
        o.connect(g);
        g.connect(actx.destination);
        o.start(t0 + n[1]);
        o.stop(t0 + n[1] + n[2] + 0.03);
      });
    } catch (e) { /* sin audio */ }
  }

  function vibra(patron) {
    if (reducir()) return;
    try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(patron); } catch (e) { /* no vibra */ }
  }

  function limpia() {
    partes = [];
  }

  // El navegador solo deja sonar después de un toque; y en segundo plano se calla.
  document.addEventListener('pointerup', function () { if (window.ComunidadUI && window.ComunidadUI.sonidoOn()) audio(); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (!actx) return;
    if (document.hidden) actx.suspend(); else if (window.ComunidadUI && window.ComunidadUI.sonidoOn()) actx.resume();
  });

  window.ComunidadEfectos = { estalla: estalla, onda: onda, canones: canones, lluvia: lluvia, suena: suena, vibra: vibra, despierta: audio, limpia: limpia };
})();
