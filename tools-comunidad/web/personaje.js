/* Personaje: piezas que se ponen sobre el animal y niveles que las van abriendo.
   Un personaje es un solo número (lo valida la base, base.sql › c_avatar_ok):
   animal + 100 × fondo + 10 000 × cabeza + 1 000 000 × cara + 100 000 000 × cuello.
   window.ComunidadPersonaje: lee, arma, existe, abre, nivel… */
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

  // Las piezas están modeladas en 3D (tools-comunidad/personajes/ropa.py) con estos mismos números.
  var CABEZA = [['Nada'], ['Gorra'], ['Gorro quirúrgico'], ['Moño'], ['Gorro de fiesta'], ['Flor de cempasúchil'], ['Audífonos'], ['Birrete'], ['Sombrero de charro'], ['Sombrero de copa'], ['Aureola'], ['Penacho'], ['Corona']];
  var CARA = [['Nada'], ['Lentes'], ['Lentes de sol'], ['Corazones'], ['Antifaz'], ['Monóculo'], ['Pixel'], ['Estrellas']];

  var CUELLO = [['Nada'], ['Estetoscopio'], ['Corbatín'], ['Paliacate'], ['Bufanda'], ['Collar de flores'], ['Medalla']];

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

  // La cabeza 99 son las antenas: solo las usan los rivales automáticos, para reconocerlos a simple vista.
  function existe(parte, n) {
    var x = PARTES.filter(function (q) { return q.id === parte; })[0];
    return !!(x && x.lista && x.lista[n]) || (parte === 'cabeza' && n === 99);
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
    lee: lee, arma: arma, existe: existe, abre: abre, tope: tope, nivel: nivel, avance: avance, nuevas: nuevas, alAzar: alAzar
  };
})();
