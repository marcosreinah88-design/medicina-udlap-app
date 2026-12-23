---
name: frontend
description: Reglas de frontend del hub y las guías (JS sin framework, CSS propio).
---
- JS plano en IIFE, sin librerías ni CDN (la app funciona sin internet y la CSP bloquea dominios nuevos).
- Un script = una pieza (`site/<pieza>.js`) con fuente en `tools-<pieza>/` y `patch_*.py` idempotente que lo conecta
  a `site/index.html` y `site/app.html` (`<script src="x.js" defer>` después de repaso.js/progreso.js).
- Pantallas del hub: `<div class="cal" id="..." hidden role="dialog">` con `.vbar` (botón Inicio) y `.cal-body gut`.
  Ver `site/progreso.js` como modelo (mount/open/close/route con hashchange).
- Dentro de guías el CSS debe ser autocontenido (prefijo de clase propio); cada guía tiene su propio estilo.
- Colores: verde #00573c, naranja #f26b21. Modo oscuro: `html.dark`, `html[data-theme=dark]`, `body.dark` y
  `prefers-color-scheme`. Movimiento: respetar `prefers-reduced-motion` y `html.reduce-motion`.
- Accesibilidad mínima: `<label>` en cada campo, `type="button"`, foco visible, Escape cierra.
- Textos en español de México. Nada de datos personales en el código.
- Prohibido: `eval`, `innerHTML` con texto del usuario sin escapar, `alert/confirm` (usar mensajes en la página).
- Página que se abre dentro del hub (iframe): pruébala ahí, no solo suelta. Debe leer `carrera-theme` para el modo oscuro, y si redibuja la pantalla, anular el desvanecido de `anim.js` (`.an-ir`), porque parpadea.
- Una acción principal por pantalla; lo secundario va plegado o en «Más». Antes de usar un `data-…` nuevo, busca con grep que nadie más lo escuche.
