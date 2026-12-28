/* 12 animales de México modelados en 3D (fuente: tools-comunidad/personajes/).
   Un personaje son capas del mismo tamaño: el animal con su gesto y encima lo que trae puesto,
   ya ajustado a ese animal. window.ComunidadAvatares: avatar(n, tamaño, gesto), gesto(el, g), prepara(n). */
(function () {
  'use strict';

  var P = window.ComunidadPersonaje;
  var CARPETA = 'personajes/';

  var NOMBRES = [
    'Ajolote', 'Jaguar', 'Colibrí', 'Quetzal', 'Tlacuache', 'Xoloitzcuintle',
    'Vaquita marina', 'Tortuga', 'Águila', 'Armadillo', 'Coatí', 'Mariposa monarca'
  ];

  // Fondo de cada animal: [claro, oscuro]. No usan los cinco colores de respuesta.
  var FONDOS = [
    ['#d5f3ef', '#8fd6d0'], ['#cfe9d2', '#86c79a'], ['#ffe3ef', '#f3a9c8'], ['#ffeec2', '#f4cd72'], ['#ffd9c9', '#f5a98d'], ['#fbe3a8', '#eebf5a'],
    ['#d3ecff', '#8cc6f0'], ['#fff0b8', '#f2d25f'], ['#cfe4f7', '#8fb9e0'], ['#d9efc4', '#9fce7d'], ['#d2efe0', '#86ccaa'], ['#dcd6fa', '#a99bec']
  ];

  // Quetzal y xolo tienen cresta: con algo que cubre la cabeza se usa su versión sin ella.
  var CON_CRESTA = { 3: true, 5: true };
  var CUBRE = { 1: true, 2: true, 4: true, 7: true, 8: true, 9: true, 11: true, 12: true, 99: true };
  var GESTOS = { feliz: 'f', triste: 't', normal: 'n' };

  function limpio(n) {
    var p = P.lee(n);
    if (p.animal >= NOMBRES.length) p.animal = 0;
    if (!P.existe('cabeza', p.cabeza)) p.cabeza = 0;
    if (!P.existe('cara', p.cara)) p.cara = 0;
    if (!P.existe('cuello', p.cuello)) p.cuello = 0;
    return p;
  }

  function base(p, g) {
    return CARPETA + p.animal + (CON_CRESTA[p.animal] && CUBRE[p.cabeza] ? 's' : '') + (GESTOS[g] || 'n') + '.webp';
  }

  function capas(p, g) {
    var l = [base(p, g)];
    if (p.cuello) l.push(CARPETA + p.animal + 'n' + p.cuello + '.webp');
    if (p.cara) l.push(CARPETA + p.animal + 'f' + p.cara + '.webp');
    if (p.cabeza) l.push(CARPETA + p.animal + 'h' + p.cabeza + '.webp');
    return l;
  }

  function avatar(n, tam, g) {
    var p = limpio(n);
    var fondo = P.FONDOS[p.fondo] && p.fondo ? P.FONDOS[p.fondo].slice(1) : FONDOS[p.animal];
    var el = document.createElement('span');
    el.className = 'av';
    el.style.setProperty('--t', (tam || 40) + 'px');
    el.style.background = 'radial-gradient(circle at 38% 28%, ' + fondo[0] + ', ' + fondo[1] + ')';
    el.setAttribute('data-animal', String(p.animal));
    var fig = document.createElement('span');
    fig.className = 'av-f';
    capas(p, g).forEach(function (ruta) {
      var im = document.createElement('img');
      im.alt = '';
      im.draggable = false;
      im.decoding = 'async';
      im.src = ruta;
      fig.appendChild(im);
    });
    el.appendChild(fig);
    el.__p = p;
    return el;
  }

  // Cambia la cara de un avatar ya puesto en la pantalla.
  function gesto(el, g) {
    if (!el || !el.__p) return;
    el.querySelector('img').src = base(el.__p, g);
  }

  // Trae los gestos antes de necesitarlos, para que el cambio no parpadee.
  var listos = {};
  function prepara(n) {
    var p = limpio(n);
    ['feliz', 'triste'].forEach(function (g) {
      var ruta = base(p, g);
      if (listos[ruta]) return;
      listos[ruta] = new Image();
      listos[ruta].src = ruta;
    });
  }

  window.ComunidadAvatares = {
    total: NOMBRES.length,
    nombre: function (n) { return NOMBRES[n % 100] || NOMBRES[0]; },
    avatar: avatar, gesto: gesto, prepara: prepara, capas: function (n, g) { return capas(limpio(n), g); }
  };
})();
