/* Reloj compartido del reto. Cada respuesta del servidor trae su hora; con el viaje de ida y vuelta
   se calcula cuánto difiere este aparato y todos cambian de pantalla en el mismo instante.
   Expone window.ComunidadReloj.crea(mono) con {muestra, ahora, listo, reinicia, error}. */
(function (global) {
  'use strict';

  var VENTANA = 90000; // las muestras viejas se tiran: el reloj del aparato se va corriendo
  var MAX = 16;

  function crea(mono) {
    mono = mono || function () { return performance.now(); };
    var muestras = [];
    var desfase = null;
    var mejor = null;

    // envio y llegada en el reloj propio (mono); servidor es la hora del servidor al contestar.
    function muestra(envio, llegada, servidor) {
      var viaje = llegada - envio;
      if (!(viaje >= 0) || !isFinite(servidor)) return;
      muestras.push({ viaje: viaje, desfase: servidor + viaje / 2 - llegada, en: llegada });
      muestras = muestras.filter(function (m) { return llegada - m.en < VENTANA; }).slice(-MAX);
      // El viaje más corto es el que menos se equivoca: su error no pasa de la mitad del viaje.
      mejor = muestras.reduce(function (a, b) { return b.viaje < a.viaje ? b : a; });
      desfase = mejor.desfase;
    }

    return {
      muestra: muestra,
      ahora: function () { return mono() + (desfase === null ? 0 : desfase); },
      listo: function () { return desfase !== null; },
      error: function () { return mejor ? mejor.viaje / 2 : Infinity; },
      // Al volver de segundo plano el reloj propio pudo detenerse.
      reinicia: function () { muestras = []; }
    };
  }

  global.ComunidadReloj = { crea: crea };
})(typeof window !== 'undefined' ? window : globalThis);
