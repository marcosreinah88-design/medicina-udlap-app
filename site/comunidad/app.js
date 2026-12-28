/* Que la página se sienta como app: sin ampliar con dos dedos ni con doble toque, y sin arrastrar imágenes.
   El texto sigue el tamaño de letra del sistema, así que quien lo necesita grande no pierde nada. */
(function () {
  'use strict';

  function no(ev) { if (ev.cancelable) ev.preventDefault(); }

  // Safari en iPhone no hace caso de user-scalable, así que el gesto se detiene aquí.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, no, { passive: false }); });
  document.addEventListener('touchmove', function (ev) { if (ev.touches.length > 1) no(ev); }, { passive: false });
  document.addEventListener('dblclick', function (ev) { if (!/^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) no(ev); }, { passive: false });
  document.addEventListener('dragstart', function (ev) { if (ev.target.tagName === 'IMG') no(ev); });
})();
