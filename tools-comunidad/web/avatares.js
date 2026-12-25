/* 12 animales de México en SVG plano. window.ComunidadAvatares.avatar(n, tamaño) → <svg>. Lo que traen puesto está en personaje.js. */
(function () {
  'use strict';

  var NOMBRES = [
    'Ajolote', 'Jaguar', 'Colibrí', 'Quetzal', 'Tlacuache', 'Xoloitzcuintle',
    'Vaquita marina', 'Tortuga', 'Águila', 'Armadillo', 'Coatí', 'Mariposa monarca'
  ];

  // Fondos pastel propios; no usan los cinco colores de respuesta.
  var FONDOS = [
    '#fbe0e8', '#fde7bf', '#d9f2e4', '#d4eee0', '#e6e2ee', '#e9e3da',
    '#d6eaf6', '#e0efcf', '#f7e3d3', '#efdcc5', '#f5e2cc', '#fbe9c8'
  ];

  // Dibujos constantes (no contienen datos del usuario).
  var DIBUJOS = [
    // 0 ajolote
    '<path d="M11 19l-6-4M11 24l-7 0M11 29l-6 4M37 19l6-4M37 24l7 0M37 29l6 4" stroke="#e0527e" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="24" cy="36" rx="7" ry="4.5" fill="#f5b3c4"/>' +
    '<ellipse cx="24" cy="25" rx="13" ry="11" fill="#f5b3c4"/>' +
    '<circle cx="19" cy="23" r="2.7" fill="#2b1a22"/><circle cx="29" cy="23" r="2.7" fill="#2b1a22"/>' +
    '<circle cx="19.9" cy="22.1" r="0.9" fill="#fff"/><circle cx="29.9" cy="22.1" r="0.9" fill="#fff"/>' +
    '<path d="M20 30q4 3 8 0" stroke="#2b1a22" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    // 1 jaguar
    '<circle cx="13" cy="14" r="5" fill="#e0a040"/><circle cx="35" cy="14" r="5" fill="#e0a040"/>' +
    '<circle cx="13" cy="14" r="2.2" fill="#7a4a1a"/><circle cx="35" cy="14" r="2.2" fill="#7a4a1a"/>' +
    '<circle cx="24" cy="25" r="14" fill="#e0a040"/>' +
    '<ellipse cx="24" cy="32" rx="8" ry="6" fill="#f7e3b8"/>' +
    '<circle cx="11.5" cy="25" r="1.7" fill="#5a3010"/><circle cx="36.5" cy="25" r="1.7" fill="#5a3010"/>' +
    '<circle cx="15" cy="34" r="1.4" fill="#5a3010"/><circle cx="33" cy="34" r="1.4" fill="#5a3010"/>' +
    '<ellipse cx="18.5" cy="22" rx="2.4" ry="2.8" fill="#222"/><ellipse cx="29.5" cy="22" rx="2.4" ry="2.8" fill="#222"/>' +
    '<path d="M21 29h6l-3 3.2z" fill="#3a2010"/>' +
    '<path d="M24 32v2m-3 1q3 2 6 0" stroke="#3a2010" stroke-width="1.4" stroke-linecap="round" fill="none"/>',
    // 2 colibrí
    '<path d="M19 27L8 40l6-4z" fill="#1f8a5c"/>' +
    '<path d="M14 22Q6 12 16 8Q20 14 22 22z" fill="#8fdcb5"/>' +
    '<ellipse cx="23" cy="27" rx="10" ry="6" transform="rotate(-25 23 27)" fill="#3bb37a"/>' +
    '<circle cx="33" cy="20" r="5.5" fill="#3bb37a"/>' +
    '<circle cx="34" cy="24" r="2.2" fill="#e0403a"/>' +
    '<path d="M37.5 19L46 15" stroke="#2a2a2a" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="35" cy="18.5" r="1.3" fill="#111"/>',
    // 3 quetzal
    '<path d="M24 31C20 38 12 44 4 45" stroke="#1f7a4d" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<path d="M24 31C18 40 14 44 8 46" stroke="#4fb07a" stroke-width="1.8" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="24" cy="27" rx="8" ry="8" fill="#e0403a"/>' +
    '<circle cx="25" cy="16" r="7" fill="#2f8f5b"/>' +
    '<path d="M19 13Q14 6 20 3Q22 8 22 11z" fill="#e8a33a"/>' +
    '<path d="M31 16L36 18L31 20z" fill="#f2c94c"/>' +
    '<circle cx="27.5" cy="15" r="1.4" fill="#111"/>',
    // 4 tlacuache: cara blanca, orejas negras redondas, hocico rosa y cola
    '<path d="M36 33Q46 35 45 24Q44 17 41 18" stroke="#d68f9a" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="26" cy="31" rx="12" ry="9" fill="#8e8e98"/>' +
    '<circle cx="11.5" cy="13" r="4.2" fill="#1e1e1e"/><circle cx="20" cy="11.5" r="4.2" fill="#1e1e1e"/>' +
    '<circle cx="16" cy="22" r="9" fill="#9a9aa3"/>' +
    '<ellipse cx="11.5" cy="24" rx="6.5" ry="5.5" fill="#f7f7f7"/>' +
    '<path d="M8 22L3 24.5L8 26.5z" fill="#f0a3b8"/>' +
    '<circle cx="3.6" cy="24.5" r="1.7" fill="#e7508a"/>' +
    '<circle cx="14.5" cy="20" r="1.5" fill="#111"/>',
    // 5 xoloitzcuintle
    '<path d="M13 19L9 5l13 9z" fill="#5d5a5e"/>' +
    '<path d="M26 14L35 6l1 12z" fill="#5d5a5e"/>' +
    '<rect x="14" y="34" width="4" height="8" rx="2" fill="#5d5a5e"/>' +
    '<rect x="27" y="34" width="4" height="8" rx="2" fill="#5d5a5e"/>' +
    '<ellipse cx="23" cy="26" rx="12" ry="11" fill="#6f6a6f"/>' +
    '<path d="M28 20L42 27L28 33z" fill="#6f6a6f"/>' +
    '<circle cx="40.5" cy="27" r="2" fill="#111"/>' +
    '<circle cx="19" cy="23" r="2" fill="#111"/>',
    // 6 vaquita marina: gris, anillo negro en el ojo, labios negros
    '<path d="M22 19L26 11L30 20z" fill="#7b8a96"/>' +
    '<path d="M40 27L46 21L46 35L40 30z" fill="#8d9aa6"/>' +
    '<path d="M8 30Q8 22 22 22Q38 22 40 30Q40 37 24 37Q8 37 8 30z" fill="#8d9aa6"/>' +
    '<ellipse cx="24" cy="33" rx="13" ry="3.6" fill="#e8eef2"/>' +
    '<circle cx="18" cy="27" r="4.8" fill="#fff" stroke="#1e1e1e" stroke-width="2.2"/><circle cx="18" cy="27" r="2" fill="#1e1e1e"/>' +
    '<circle cx="30" cy="27" r="4.8" fill="#fff" stroke="#1e1e1e" stroke-width="2.2"/><circle cx="30" cy="27" r="2" fill="#1e1e1e"/>' +
    '<path d="M7 31.5Q10 34.5 13.5 31.5" stroke="#1e1e1e" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
    // 7 tortuga
    '<ellipse cx="13" cy="35" rx="3.5" ry="2.5" fill="#9bc26b"/><ellipse cx="35" cy="35" rx="3.5" ry="2.5" fill="#9bc26b"/>' +
    '<path d="M7 31Q7 13 24 13Q41 13 41 31z" fill="#2f8f5b"/>' +
    '<path d="M7 31H41V34Q24 37 7 34z" fill="#1f6b44"/>' +
    '<path d="M24 13V31M15 21L24 26L33 21" stroke="#1f6b44" stroke-width="1.8" fill="none"/>' +
    '<circle cx="8" cy="26" r="5.5" fill="#9bc26b"/>' +
    '<circle cx="6.5" cy="25" r="1.2" fill="#111"/>',
    // 8 águila
    '<ellipse cx="24" cy="37" rx="13" ry="8" fill="#5a3a22"/>' +
    '<circle cx="24" cy="22" r="11" fill="#f5f1e6"/>' +
    '<path d="M33 18Q39 17 38 23Q36 21 33 22z" fill="#e9a83a"/>' +
    '<path d="M24 17Q28 14 33 16" stroke="#5a3a22" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
    '<circle cx="28.5" cy="20" r="2" fill="#111"/>',
    // 9 armadillo: bandas del caparazón, hocico largo y orejas
    '<path d="M10 28Q10 17 23 17Q36 17 36 28Q36 38 23 38Q10 38 10 28z" fill="#c9a27a"/>' +
    '<path d="M13 23Q23 20 33 23M11 29Q23 26 35 29M14 34Q23 31.5 32 34" stroke="#8b6a4a" stroke-width="1.8" stroke-linecap="round" fill="none"/>' +
    '<path d="M10 28L3 30" stroke="#8b6a4a" stroke-width="2.4" stroke-linecap="round"/>' +
    '<ellipse cx="17" cy="38" rx="3" ry="2.6" fill="#8b6a4a"/><ellipse cx="30" cy="38" rx="3" ry="2.6" fill="#8b6a4a"/>' +
    '<circle cx="36" cy="14.5" r="3" fill="#8b6a4a"/><circle cx="41" cy="16" r="2.6" fill="#8b6a4a"/>' +
    '<ellipse cx="36" cy="23" rx="6" ry="5.5" fill="#b48a60"/>' +
    '<path d="M40 20.5L47 23.5L40 26z" fill="#8b6a4a"/>' +
    '<circle cx="36.5" cy="21" r="1.2" fill="#111"/>',
    // 10 coatí: hocico largo claro, antifaz y cola anillada alzada
    '<path d="M32 36Q42 34 42 22Q42 12 38 9" stroke="#6b3f22" stroke-width="4.6" stroke-linecap="round" fill="none"/>' +
    '<path d="M32 36Q42 34 42 22Q42 12 38 9" stroke="#e7c9a0" stroke-width="1.8" stroke-dasharray="2.2 3.6" fill="none"/>' +
    '<ellipse cx="24" cy="31" rx="12" ry="9" fill="#b5763a"/>' +
    '<circle cx="18" cy="19" r="9" fill="#b5763a"/>' +
    '<circle cx="13" cy="11" r="2.8" fill="#8a4f2a"/><circle cx="22" cy="10" r="2.8" fill="#8a4f2a"/>' +
    '<path d="M15 19L2 22Q1 25.5 6 26.5L16 25z" fill="#e7c9a0"/>' +
    '<path d="M10 15.5Q15 13 22 15.5L21 21Q15 19.5 10 22z" fill="#3a2216"/>' +
    '<circle cx="14.5" cy="18" r="1.3" fill="#fff"/><circle cx="18.5" cy="18" r="1.3" fill="#fff"/>' +
    '<circle cx="2.2" cy="23" r="1.5" fill="#111"/>',
    // 11 mariposa monarca
    '<path d="M23 23C12 6 2 10 3 20C4 30 14 34 23 26z" fill="#f08a24"/>' +
    '<path d="M25 23C36 6 46 10 45 20C44 30 34 34 25 26z" fill="#f08a24"/>' +
    '<path d="M23 25C14 30 9 36 14 40C18 42 22 34 23 28z" fill="#e8781a"/>' +
    '<path d="M25 25C34 30 39 36 34 40C30 42 26 34 25 28z" fill="#e8781a"/>' +
    '<path d="M23 24L6 16M23 24L5 22M23 24L10 33M25 24L42 16M25 24L43 22M25 24L38 33" stroke="#2a1a0a" stroke-width="1" opacity=".7"/>' +
    '<g fill="#fff"><circle cx="5" cy="13" r="1"/><circle cx="4" cy="26" r="1"/><circle cx="12" cy="37" r="1"/>' +
    '<circle cx="43" cy="13" r="1"/><circle cx="44" cy="26" r="1"/><circle cx="36" cy="37" r="1"/></g>' +
    '<path d="M23 13Q20 7 17 7M25 13Q28 7 31 7" stroke="#1e1e1e" stroke-width="1.2" fill="none"/>' +
    '<rect x="22.5" y="16" width="3" height="22" rx="1.5" fill="#1e1e1e"/>' +
    '<circle cx="24" cy="15" r="2.6" fill="#1e1e1e"/>'
  ];

  var serie = 0;

  function animalDe(n) {
    var a = window.ComunidadPersonaje.lee(n).animal;
    return a < DIBUJOS.length ? a : 0;
  }

  // n = número del personaje (personaje.js): animal y lo que trae puesto.
  function avatar(n, tamano) {
    var P = window.ComunidadPersonaje;
    var p = P.lee(n);
    p.animal = animalDe(n);
    var t = tamano || 40;
    var f = P.FONDOS[p.fondo];
    var fondo = FONDOS[p.animal];
    var defs = '';
    if (p.fondo && f) {
      var id = 'avf' + (++serie);
      defs = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="' + f[1] + '"/><stop offset="1" stop-color="' + f[2] + '"/></linearGradient></defs>';
      fondo = 'url(#' + id + ')';
    }
    // Con algo en la cabeza, el animal baja un poco para que quepa.
    var baja = p.cabeza ? ' transform="translate(4.300 9) scale(.82)"' : '';
    var plantilla = document.createElement('template');
    plantilla.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="' + t + '" height="' + t +
      '" aria-hidden="true" focusable="false" class="av">' + defs + '<circle cx="24" cy="24" r="24" fill="' + fondo + '"/>' +
      '<g' + baja + '>' + DIBUJOS[p.animal] + P.encima(p) + '</g></svg>';
    return plantilla.content.firstChild;
  }

  window.ComunidadAvatares = {
    avatar: avatar,
    nombre: function (n) { return NOMBRES[animalDe(n)]; },
    total: DIBUJOS.length
  };
})();
