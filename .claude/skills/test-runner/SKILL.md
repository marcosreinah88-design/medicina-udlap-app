---
name: test-runner
description: Cómo correr y escribir pruebas en este repo.
---
- Calculadoras: `node tools-calc/test.js` corre las `pruebas` de cada definición y sale con código ≠0 si falla alguna.
- Prueba nueva: agrega `{v:{campo:valor…}, r:<valor esperado>}` a `pruebas` de la calculadora. Usa ejemplos publicados
  (artículo original, MDCalc) y anota en un comentario de dónde sale el valor.
- Sintaxis: `node --check <archivo.js>`.
- Visual: Playwright (`require('playwright')`, `chromium.launch()` sin opciones). Abre `file://…/site/index.html#calculadoras`,
  screenshot con deviceScaleFactor 1 para revisar tú; revisa `page.on('console')` y `pageerror`.
- Para aislar un fallo: corre solo esa calculadora con `node tools-calc/test.js <id>`.
- Reporta el error EXACTO (id, entrada, esperado, obtenido). No cambies el valor esperado para que pase.
- En `rangos` el tope es inclusivo (valor ≤ tope). Para cortes «< X» usa X − 0.01 y agrega una prueba con el valor EXACTO del corte.
