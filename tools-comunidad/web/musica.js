/* Música del juego, compuesta para esta página y hecha en el aparato (no hay archivos de audio).
   Cada pieza se calcula una sola vez fuera de línea y luego suena como un lazo: casi no gasta batería
   ni le quita fluidez al juego. Expone window.ComunidadMusica: pon(nombre), para(), prisa(si), baja(si), prepara(). */
(function () {
  'use strict';

  var TASA = 32000;
  var VOL = 0.5;
  var hechas = {};        // nombre → promesa del AudioBuffer
  var actual = null;      // {nombre, fuente, vol}
  var quiere = null;
  var bajo = false;

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /* Partituras: 8 compases de 4 tiempos. Los acordes van en notas MIDI. */
  var PIEZAS = {
    // Sala: paseo relajado, con marimba y bajo que camina.
    sala: {
      ppm: 104,
      acordes: [[50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64], [57, 61, 64, 67], [50, 57, 60, 65], [55, 59, 62, 65], [52, 55, 59, 62], [57, 61, 64, 67]],
      bajo: [[0, 0], [1.5, 0], [2, 7], [3.5, -2]],
      acorde: [0.5, 1.5, 2.75],
      melodia: [
        [0, 77], [0.75, 76], [1.5, 74], [2.5, 69], [4, 71], [4.75, 74], [5.5, 77], [6.5, 79], [8, 76], [8.75, 74], [9.5, 72], [10.5, 67], [12, 73], [12.75, 76], [13.5, 79], [14.5, 81],
        [16, 77], [16.75, 76], [17.5, 74], [18.5, 81], [20, 79], [20.75, 77], [21.5, 74], [22.5, 71], [24, 76], [25, 74], [26, 71], [27, 67], [28, 69], [28.5, 73], [29, 76], [30, 81]
      ],
      timbre: 'marimba', platillo: 0.5, palmas: true, bombo: [0, 2.5]
    },
    // Pregunta: tictac, bajo repetido y arpegio que no descansa.
    pregunta: {
      ppm: 122,
      acordes: [[45, 57, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [45, 57, 60, 64], [48, 55, 60, 64], [41, 57, 60, 65], [40, 56, 59, 64]],
      bajo: [[0, 0], [0.75, 0], [1.5, 0], [2, 12], [2.75, 0], [3.5, 7]],
      acorde: [],
      arpegio: true,
      melodia: [[7, 76], [7.5, 79], [15, 74], [15.5, 71], [23, 72], [23.5, 77], [30, 76], [30.5, 74], [31, 71], [31.5, 68]],
      timbre: 'campana', platillo: 0.5, palmas: false, bombo: [0, 1, 2, 3]
    },
    // Final: fiesta en mayor para el podio.
    fiesta: {
      ppm: 126,
      acordes: [[48, 60, 64, 67], [55, 59, 62, 67], [57, 60, 64, 69], [53, 60, 65, 69], [48, 60, 64, 67], [55, 59, 62, 67], [53, 60, 65, 69], [55, 59, 62, 65]],
      bajo: [[0, 0], [0.5, 12], [1, 0], [1.5, 12], [2, 0], [2.5, 12], [3, 7], [3.5, 12]],
      acorde: [0.5, 1.5, 2.5, 3.5],
      melodia: [
        [0, 79], [0.5, 76], [1, 79], [2, 84], [3, 83], [4, 81], [4.5, 79], [5, 74], [6, 79], [8, 76], [8.5, 72], [9, 76], [10, 81], [11, 79], [12, 77], [12.5, 76], [13, 72], [14, 77],
        [16, 79], [16.5, 76], [17, 79], [18, 84], [19, 86], [20, 83], [20.5, 81], [21, 79], [22, 83], [24, 81], [24.5, 84], [25, 81], [26, 77], [27, 81], [28, 79], [29, 81], [30, 83], [31, 86]
      ],
      timbre: 'marimba', platillo: 0.5, palmas: true, bombo: [0, 1, 2, 3]
    }
  };

  function ruido(c) {
    var b = c.createBuffer(1, Math.round(TASA * 0.3), TASA);
    var d = b.getChannelData(0);
    // Ruido fijo (siempre igual), sin depender del azar del navegador.
    var s = 7;
    for (var i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
    return b;
  }

  function calcula(pz) {
    var Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var tiempo = 60 / pz.ppm;
    var largo = pz.acordes.length * 4 * tiempo;
    var cola = 1;
    var c = new Off(1, Math.ceil((largo + cola) * TASA), TASA);
    var r = ruido(c);
    var sal = c.createDynamicsCompressor();
    sal.connect(c.destination);

    function nota(t, f, dura, tipo, vol, corte) {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = tipo;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      if (corte) {
        var q = c.createBiquadFilter();
        q.type = 'lowpass';
        q.frequency.setValueAtTime(corte, t);
        q.frequency.exponentialRampToValueAtTime(Math.max(120, corte / 5), t + dura);
        o.connect(q); q.connect(g);
      } else o.connect(g);
      g.connect(sal);
      o.start(t);
      o.stop(t + dura + 0.02);
    }

    function golpe(t, dura, vol, filtro, frec) {
      var s = c.createBufferSource();
      var q = c.createBiquadFilter();
      var g = c.createGain();
      s.buffer = r;
      q.type = filtro;
      q.frequency.value = frec;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      s.connect(q); q.connect(g); g.connect(sal);
      s.start(t);
      s.stop(t + dura + 0.02);
    }

    function bombo(t) {
      var o = c.createOscillator();
      var g = c.createGain();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
      g.gain.setValueAtTime(0.75, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(sal);
      o.start(t);
      o.stop(t + 0.22);
    }

    function solista(t, midi) {
      if (pz.timbre === 'marimba') {
        nota(t, hz(midi), 0.34, 'sine', 0.34);
        nota(t, hz(midi) * 4, 0.07, 'sine', 0.12);
      } else {
        nota(t, hz(midi), 0.7, 'sine', 0.2);
        nota(t, hz(midi) * 2.76, 0.4, 'sine', 0.06);
      }
    }

    pz.acordes.forEach(function (ac, k) {
      var ini = k * 4 * tiempo;
      pz.bajo.forEach(function (b) { nota(ini + b[0] * tiempo, hz(ac[0] - 12 + b[1]), tiempo * 0.62, 'triangle', 0.5, 900); });
      pz.acorde.forEach(function (x) { ac.slice(1).forEach(function (m) { nota(ini + x * tiempo, hz(m), 0.17, 'sawtooth', 0.075, 2400); }); });
      if (pz.arpegio) for (var i = 0; i < 16; i++) nota(ini + i * tiempo / 4, hz(ac[1 + [0, 1, 2, 1][i % 4]] + (i % 8 > 3 ? 12 : 0)), 0.12, 'square', i % 4 ? 0.045 : 0.075, 2600);
      pz.bombo.forEach(function (x) { bombo(ini + x * tiempo); });
      for (var j = 0; j < 4 / pz.platillo; j++) golpe(ini + j * pz.platillo * tiempo, j % 2 ? 0.05 : 0.03, j % 2 ? 0.17 : 0.09, 'highpass', 7500);
      if (pz.palmas) [1, 3].forEach(function (x) { golpe(ini + x * tiempo, 0.13, 0.34, 'bandpass', 1700); });
    });
    pz.melodia.forEach(function (m) { solista(m[0] * tiempo, m[1]); });

    return c.startRendering().then(function (b) {
      // La cola del final se suma al principio para que el lazo no se note.
      var n = Math.round(largo * TASA);
      var d = b.getChannelData(0);
      var lazo = c.createBuffer(1, n, TASA);
      var s = lazo.getChannelData(0);
      s.set(d.subarray(0, n));
      for (var i = n; i < d.length; i++) s[i - n] += d[i];
      return lazo;
    });
  }

  function prepara(nombre) {
    if (!hechas[nombre]) {
      try { hechas[nombre] = calcula(PIEZAS[nombre]); } catch (e) { hechas[nombre] = Promise.reject(e); }
      hechas[nombre].then(null, function () { /* sin audio: el juego sigue igual */ });
    }
    return hechas[nombre];
  }

  function nivel() { return bajo ? VOL * 0.3 : VOL; }

  function suelta(x, seg) {
    try {
      var t = x.vol.context.currentTime;
      x.vol.gain.cancelScheduledValues(t);
      x.vol.gain.setTargetAtTime(0, t, seg / 4);
      x.fuente.stop(t + seg);
    } catch (e) { /* ya estaba parada */ }
  }

  function pon(nombre) {
    quiere = nombre;
    bajo = false;
    if (actual && actual.nombre === nombre) { prisa(false); mueve(); return; }
    var UI = window.ComunidadUI;
    if (!UI || !UI.musicaOn()) return;
    prepara(nombre).then(function (buf) {
      if (quiere !== nombre || (actual && actual.nombre === nombre) || !UI.musicaOn()) return;
      var c = window.ComunidadEfectos.despierta();
      if (!c) return;
      if (actual) suelta(actual, 0.35);
      var f = c.createBufferSource();
      var g = c.createGain();
      f.buffer = buf;
      f.loop = true;
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(nivel(), c.currentTime + 0.25);
      f.connect(g);
      g.connect(c.destination);
      f.start();
      actual = { nombre: nombre, fuente: f, vol: g };
    }, function () { /* sin audio */ });
  }

  function para() {
    quiere = null;
    if (actual) suelta(actual, 0.5);
    actual = null;
  }

  function mueve() {
    if (!actual) return;
    var t = actual.vol.context.currentTime;
    actual.vol.gain.cancelScheduledValues(t);
    actual.vol.gain.setTargetAtTime(nivel(), t, 0.08);
  }

  // Los últimos segundos se aceleran.
  function prisa(si) {
    if (actual) actual.fuente.playbackRate.setTargetAtTime(si ? 1.16 : 1, actual.vol.context.currentTime, 0.15);
  }

  function baja(si) {
    if (bajo === !!si) return;
    bajo = !!si;
    mueve();
  }

  window.ComunidadMusica = { pon: pon, para: para, prisa: prisa, baja: baja, prepara: prepara, PIEZAS: PIEZAS, calcula: calcula };
})();
