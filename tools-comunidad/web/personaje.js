/* Personaje: piezas que se ponen sobre el animal y niveles que las van abriendo.
   Un personaje es un solo número (lo valida la base, base.sql › c_avatar_ok):
   animal + 100 × fondo + 10 000 × cabeza + 1 000 000 × cara + 100 000 000 × cuello.
   window.ComunidadPersonaje: lee, arma, dibuja, abiertas, nivel… Dibujos propios en SVG. */
(function () {
  'use strict';

  var TOPES = [0, 50, 150, 300, 550, 900, 1400, 2100, 3000, 4500];
  var NIVELES = ['Curioso', 'Novato', 'Estudiante', 'Explorador', 'Interno', 'Pasante', 'Residente', 'Especialista', 'Jefe de guardia', 'Leyenda'];

  // [nombre, claro, oscuro]. El 0 es el color de cada animal.
  var FONDOS = [
    ['El de tu animal'], ['Cielo', '#bfe3fb', '#7fc0ee'], ['Limón', '#fbf0a3', '#f0d64f'], ['Menta', '#bdf0d6', '#6fd3a6'],
    ['Coral', '#ffd0c2', '#ff9f86'], ['Lavanda', '#dccffb', '#ae93f0'], ['Atardecer', '#ffd58a', '#f5796c'], ['Océano', '#8fd8ea', '#2f7fc4'],
    ['Selva', '#b9dd7e', '#2f8f5b'], ['Quirófano', '#a6e3dc', '#2a9d8f'], ['Noche', '#5a6bb8', '#1c2456'], ['Oro', '#ffe9a0', '#d79a16']
  ];

  // Cada pieza se dibuja alrededor de (0, 0): lo alto de la cabeza, el centro de los ojos o el cuello.
  var T = '#26313a';
  var CABEZA = [
    ['Nada'],
    ['Gorra', '<path d="M-10 0Q-10-10 0-10Q10-10 10 0z" fill="#e4572e"/><path d="M6-2Q17-3 18 1Q12 2 6 1z" fill="#b83c18"/><circle cy="-10" r="1.4" fill="#b83c18"/><path d="M0-10V0" stroke="#b83c18" stroke-width=".9"/>'],
    ['Gorro quirúrgico', '<path d="M-11.5 2Q-14-10 0-11Q14-10 11.5 2Q0-2-11.5 2z" fill="#3aa99f"/><path d="M-11.5 2Q0-2 11.5 2L11.3-1Q0-5-11.3-1z" fill="#2a8178"/><path d="M-5-7l2 2m0-2l-2 2M4-8l2 2m0-2l-2 2" stroke="#d8f5f1" stroke-width="1" stroke-linecap="round"/>'],
    ['Moño', '<path d="M0-3L-9-8.500V2.500zM0-3L9-8.500V2.500z" fill="#f0568b"/><circle cy="-3" r="2.700" fill="#c93268"/>'],
    ['Gorro de fiesta', '<path d="M-7.500 1L0-17L7.500 1Q0 3.500-7.500 1z" fill="#6c5ce7"/><path d="M-5.300-4.500L4-7M-3-10.500L6-3" stroke="#ffd34d" stroke-width="1.700"/><circle cy="-17" r="2.400" fill="#ff6b6b"/>'],
    ['Flor de cempasúchil', '<g transform="translate(7 -1)"><g fill="#f59a1b"><circle cx="0" cy="-5" r="3.200"/><circle cx="4.700" cy="-1.500" r="3.200"/><circle cx="3" cy="4" r="3.200"/><circle cx="-3" cy="4" r="3.200"/><circle cx="-4.700" cy="-1.500" r="3.200"/></g><circle r="3.600" fill="#d96c06"/><circle r="1.500" fill="#ffd34d"/></g>'],
    ['Audífonos', '<path d="M-13 9Q-15-9 0-9Q15-9 13 9" fill="none" stroke="#3b4252" stroke-width="2.600"/><rect x="-16" y="6" width="5.500" height="9" rx="2.600" fill="#ff5c5c"/><rect x="10.500" y="6" width="5.500" height="9" rx="2.600" fill="#ff5c5c"/>'],
    ['Birrete', '<path d="M-7-3V2Q0 5 7 2V-3z" fill="#1f2a37"/><path d="M0-10L15-4.500L0 1L-15-4.500z" fill="#2f3e50"/><path d="M0-4.500L11-3V4" fill="none" stroke="#f2c94c" stroke-width="1.300"/><circle cx="11" cy="5" r="1.700" fill="#f2c94c"/>'],
    ['Sombrero de charro', '<path d="M-19-1Q-17-6-10-3Q0 1 10-3Q17-6 19-1Q12 5 0 5Q-12 5-19-1z" fill="#7a4a22"/><path d="M-7-2Q-5-14 0-14Q5-14 7-2Q0 1-7-2z" fill="#935b2b"/><path d="M-6.700-4Q0-1 6.700-4" stroke="#f2c94c" stroke-width="1.500" fill="none"/><path d="M-17-1.500Q0 6 17-1.500" stroke="#f2c94c" stroke-width="1" fill="none" stroke-dasharray="2 1.600"/>'],
    ['Sombrero de copa', '<path d="M-7-14H7L6 0H-6z" fill="#2b2f3a"/><path d="M-6.400-4.500H6.400L6 0H-6z" fill="#e4572e"/><rect x="-12" y="-1" width="24" height="3" rx="1.500" fill="#1d2029"/>'],
    ['Aureola', '<ellipse cy="-7" rx="9.500" ry="3" fill="none" stroke="#ffd34d" stroke-width="2.200"/><ellipse cy="-7.600" rx="9.500" ry="3" fill="none" stroke="#fff6cf" stroke-width=".7"/>'],
    ['Penacho', '<g stroke="#0d6b4c" stroke-width=".6"><path d="M0-1L-14-9Q-13-14-9-13z" fill="#e4572e"/><path d="M0-1L-9-15Q-6-19-3-16z" fill="#1fa37a"/><path d="M0-1L-3-18Q0-22 3-18z" fill="#f2c94c"/><path d="M0-1L9-15Q6-19 3-16z" fill="#1fa37a"/><path d="M0-1L14-9Q13-14 9-13z" fill="#e4572e"/></g><path d="M-10 2Q0-5 10 2L9-2Q0-8-9-2z" fill="#d79a16"/><circle cy="-3.500" r="1.800" fill="#3ac0d6"/>'],
    ['Corona', '<path d="M-10 1L-12-11L-5-5L0-14L5-5L12-11L10 1Q0 4-10 1z" fill="#ffd34d" stroke="#b67a0a" stroke-width="1" stroke-linejoin="round"/><circle cy="-3" r="1.900" fill="#e0315b"/><circle cx="-6" cy="-2.500" r="1.300" fill="#2f9be0"/><circle cx="6" cy="-2.500" r="1.300" fill="#2f9be0"/>']
  ];
  // Solo la usan los rivales automáticos: así se reconocen a simple vista.
  var ANTENAS = '<path d="M-5 0L-8-10M5 0L8-10" stroke="#5b6770" stroke-width="1.700" stroke-linecap="round"/><circle cx="-8" cy="-11" r="2.600" fill="#ff5c5c"/><circle cx="8" cy="-11" r="2.600" fill="#38c6f4"/><path d="M-6 1Q0-3 6 1" stroke="#5b6770" stroke-width="2" fill="none"/>';

  var CARA = [
    ['Nada'],
    ['Lentes', '<g fill="#ffffff" fill-opacity=".35" stroke="' + T + '" stroke-width="1.700"><circle cx="-5.500" r="4.600"/><circle cx="5.500" r="4.600"/></g><path d="M-1-.8Q0-1.800 1-.8" stroke="' + T + '" stroke-width="1.700" fill="none"/>'],
    ['Lentes de sol', '<path d="M-11-3.500H11L10 2Q8 5 4.500 4Q1.500 3 .8-.8H-.8Q-1.500 3-4.500 4Q-8 5-10 2z" fill="#20242c"/><path d="M-8.500-1.500L-5.500 1.500M3.500-1.500L6.500 1.500" stroke="#fff" stroke-opacity=".6" stroke-width="1.100" stroke-linecap="round"/>'],
    ['Corazones', '<g fill="#ff4d79" stroke="#b81f49" stroke-width=".9"><path d="M-5.500 4.500L-10.300-.5Q-11.500-4-8.300-4.300Q-6.300-4.300-5.500-2.500Q-4.700-4.300-2.700-4.300Q.5-4-.7-.5z"/><path d="M5.500 4.500L10.300-.5Q11.500-4 8.300-4.300Q6.300-4.300 5.500-2.500Q4.700-4.300 2.700-4.300Q-.5-4 .7-.5z"/></g>'],
    ['Antifaz', '<path d="M-12-4.500Q-6-6 0-3Q6-6 12-4.500Q12 4.500 5.500 4.500Q1.500 4.500 0 1.500Q-1.500 4.500-5.500 4.500Q-12 4.500-12-4.500z" fill="#6c3fc5"/><g fill="#fff"><ellipse cx="-5.500" cy="0" rx="2.900" ry="2.100"/><ellipse cx="5.500" cy="0" rx="2.900" ry="2.100"/></g><g fill="#16131f"><circle cx="-5.200" r="1.400"/><circle cx="5.800" r="1.400"/></g>'],
    ['Monóculo', '<circle cx="5.500" r="5" fill="#ffffff" fill-opacity=".35" stroke="#c98a12" stroke-width="1.700"/><path d="M8 4.500Q12 9 9 14" stroke="#c98a12" stroke-width="1" fill="none"/>'],
    ['Pixel', '<path d="M-12-3.500H12V-.5H10.500V2.500H8.500V4H3.500V2.500H2V-.5H-1V2.500H-2.500V4H-7.500V2.500H-9V-.5H-12z" fill="#15171c"/><path d="M-7.500-2H-6V-.5H-4.500V1H-6V-.5H-7.500zM4-2H5.500V-.5H7V1H5.500V-.5H4z" fill="#fff"/>'],
    ['Estrellas', '<g fill="#ffd34d" stroke="#b67a0a" stroke-width=".8" stroke-linejoin="round"><path d="M-5.500-5.800L-3.900-2L0-1.700L-3 .9L-2 4.800L-5.500 2.600L-9 4.800L-8 .9L-11-1.700L-7.100-2z"/><path d="M5.500-5.800L7.100-2L11-1.700L8 .9L9 4.800L5.500 2.600L2 4.800L3 .9L0-1.700L3.900-2z"/></g>']
  ];

  var CUELLO = [
    ['Nada'],
    ['Estetoscopio', '<path d="M-8-3Q-8 6 0 6Q8 6 8-3" fill="none" stroke="#2b3a4a" stroke-width="2"/><path d="M0 6V9" stroke="#2b3a4a" stroke-width="2"/><circle cy="10" r="2.900" fill="#cfd8df" stroke="#2b3a4a" stroke-width="1.200"/>'],
    ['Corbatín', '<path d="M0 1L-7.500-3.500V5.500zM0 1L7.500-3.500V5.500z" fill="#e4572e"/><circle cy="1" r="2.200" fill="#a83310"/>'],
    ['Paliacate', '<path d="M-10-3Q0 3 10-3Q8 4 0 11Q-8 4-10-3z" fill="#d7263d"/><g fill="#fff"><circle cx="-4" cy="2" r=".9"/><circle cx="0" cy="5.500" r=".9"/><circle cx="4" cy="2" r=".9"/><circle cx="0" cy="1.500" r=".7"/></g>'],
    ['Bufanda', '<path d="M-10-3Q0 3 10-3V2Q0 8-10 2z" fill="#2f80c2"/><path d="M3 3L9 1.500L10 12H5z" fill="#2569a1"/><path d="M-6-.8V4M-1 .6V5.600M5.600 9H9.700" stroke="#fff" stroke-opacity=".75" stroke-width="1.300"/>'],
    ['Collar de flores', '<path d="M-10-3Q0 11 10-3" fill="none" stroke="#2f8f5b" stroke-width="1.400"/><g fill="#ff6fa3"><circle cx="-9" cy="-1" r="2.500"/><circle cx="0" cy="4.200" r="2.500"/><circle cx="9" cy="-1" r="2.500"/></g><g fill="#ffd34d"><circle cx="-5" cy="2.500" r="2.500"/><circle cx="5" cy="2.500" r="2.500"/></g>'],
    ['Medalla', '<path d="M-7-4L0 5L7-4" fill="none" stroke="#d7263d" stroke-width="2.600"/><circle cy="7.500" r="4.200" fill="#ffd34d" stroke="#b67a0a" stroke-width="1"/><path d="M0 5L.8 6.900L2.700 7L1.200 8.300L1.700 10.200L0 9.100L-1.700 10.200L-1.200 8.300L-2.700 7L-.8 6.900z" fill="#b67a0a"/>']
  ];

  // Dónde va cada pieza en cada animal: [x, y, tamaño, giro].
  var ANCLAS = [
    { cabeza: [24, 15, 1], cara: [24, 23, 1], cuello: [24, 35, 0.95] },
    { cabeza: [24, 12.5, 1], cara: [24, 22, 1.05], cuello: [24, 38, 1] },
    { cabeza: [33, 15.5, 0.62], cara: [34.5, 18.8, 0.55], cuello: [28.5, 25, 0.6, -25] },
    { cabeza: [24.5, 9.8, 0.72], cara: [26, 15.2, 0.68], cuello: [24.5, 22, 0.75] },
    { cabeza: [16, 13.8, 0.85], cara: [13.5, 20.3, 0.72], cuello: [20, 30.5, 0.75] },
    { cabeza: [23.5, 15.5, 0.85], cara: [22, 23, 0.82], cuello: [23, 35.5, 0.85] },
    { cabeza: [14.5, 24, 0.8, -14], cara: [24, 27, 1.15], cuello: [23, 36.5, 0.9] },
    { cabeza: [8.5, 21.5, 0.6], cara: [7.2, 25.2, 0.55], cuello: [11, 31, 0.6] },
    { cabeza: [24, 12, 0.92], cara: [26, 20.5, 0.85], cuello: [24, 32, 0.95] },
    { cabeza: [36.5, 18, 0.65], cara: [37.5, 21.5, 0.6], cuello: [31.5, 28, 0.65] },
    { cabeza: [17.5, 10.8, 0.8], cara: [16.5, 18, 0.68], cuello: [20, 28, 0.8] },
    { cabeza: [24, 13, 0.55], cara: [24, 15.2, 0.5], cuello: [24, 20, 0.55] }
  ];

  var PARTES = [
    { id: 'animal', nombre: 'Animal', peso: 1 },
    { id: 'cabeza', nombre: 'Cabeza', peso: 10000, lista: CABEZA },
    { id: 'cara', nombre: 'Cara', peso: 1000000, lista: CARA },
    { id: 'cuello', nombre: 'Cuello', peso: 100000000, lista: CUELLO },
    { id: 'fondo', nombre: 'Fondo', peso: 100, lista: FONDOS }
  ];

  function lee(n) {
    n = Math.floor(Number(n));
    if (!(n >= 0 && n <= 999999999)) n = 0;
    return { animal: n % 100, fondo: Math.floor(n / 100) % 100, cabeza: Math.floor(n / 10000) % 100, cara: Math.floor(n / 1000000) % 100, cuello: Math.floor(n / 100000000) };
  }

  function arma(p) {
    return p.animal + 100 * p.fondo + 10000 * p.cabeza + 1000000 * p.cara + 100000000 * p.cuello;
  }

  function pieza(dibujo, a) {
    return '<g transform="translate(' + a[0] + ' ' + a[1] + ')' + (a[3] ? ' rotate(' + a[3] + ')' : '') + ' scale(' + a[2] + ')">' + dibujo + '</g>';
  }

  // Piezas del personaje p sobre su animal, de atrás hacia adelante.
  function encima(p) {
    var a = ANCLAS[p.animal] || ANCLAS[0];
    var s = '';
    if (CUELLO[p.cuello] && p.cuello) s += pieza(CUELLO[p.cuello][1], a.cuello);
    if (CARA[p.cara] && p.cara) s += pieza(CARA[p.cara][1], a.cara);
    if (p.cabeza === 99) s += pieza(ANTENAS, a.cabeza);
    else if (CABEZA[p.cabeza] && p.cabeza) s += pieza(CABEZA[p.cabeza][1], a.cabeza);
    return s;
  }

  // Nivel en el que se abre la pieza n de una parte. Igual que c_avatar_ok en base.sql.
  function abre(parte, n) {
    for (var v = 1; v <= NIVELES.length; v++) if (n <= tope(parte, v)) return v;
    return Infinity;
  }

  function tope(parte, nivel) {
    if (parte === 'fondo') return 5 + Math.floor((nivel - 1) * 2 / 3);
    if (parte === 'cabeza') return 3 + (nivel - 1);
    if (parte === 'cara') return 2 + Math.floor(nivel / 2);
    if (parte === 'cuello') return 2 + Math.floor((nivel - 1) / 2);
    return 11;
  }

  function nivel(xp) {
    var n = 1;
    while (n < TOPES.length && xp >= TOPES[n]) n++;
    return n;
  }

  // {nivel, nombre, desde, sigue, frac}. En el último nivel, sigue es null.
  function avance(xp) {
    var n = nivel(xp);
    var sigue = n < TOPES.length ? TOPES[n] : null;
    return { nivel: n, nombre: NIVELES[n - 1], desde: TOPES[n - 1], sigue: sigue, frac: sigue === null ? 1 : (xp - TOPES[n - 1]) / (sigue - TOPES[n - 1]) };
  }

  // Piezas que se abren justo en ese nivel: [{parte, n, nombre}].
  function nuevas(n) {
    var r = [];
    PARTES.forEach(function (p) {
      if (!p.lista) return;
      for (var i = tope(p.id, n - 1) + 1; i <= tope(p.id, n) && i < p.lista.length; i++) r.push({ parte: p.id, n: i, nombre: p.lista[i][0] });
    });
    return r;
  }

  function alAzar(nivelActual, animales) {
    var p = { animal: Math.floor(Math.random() * animales) };
    PARTES.forEach(function (x) {
      if (!x.lista) return;
      var max = Math.min(x.lista.length - 1, tope(x.id, nivelActual));
      p[x.id] = Math.random() < (x.id === 'cabeza' ? 0.1 : 0.35) ? 0 : 1 + Math.floor(Math.random() * max);
    });
    return p;
  }

  window.ComunidadPersonaje = {
    PARTES: PARTES, FONDOS: FONDOS, NIVELES: NIVELES,
    lee: lee, arma: arma, encima: encima, abre: abre, tope: tope, nivel: nivel, avance: avance, nuevas: nuevas, alAzar: alAzar
  };
})();
