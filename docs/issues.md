# Fallos, bloqueos y lecciones

- 2026-12-11 · Workers de calculadoras: las pruebas pasaban pero varios cortes estaban corridos un punto (Child-Pugh: 2.0 mg/dL, 2.8 g/dL y 1.7 caían en la clase de abajo con `rangos` «≤»). Lección: en `rangos` el tope es inclusivo; para «< X» usar X − 0.01. Las pruebas deben incluir valores justo en el corte.
- 2026-12-11 · Worker de mapa: enlazó subtemas «Caso clínico»; un botón «Calcular: CAGE» en un caso regala el diagnóstico. Lección: excluir subtemas de casos.
- 2026-12-11 · Reviewer: sin validar min/max un valor imposible (plaquetas negativas) daba interpretación clínica. Arreglado en evaluar.js.
- 2026-12-11 · Un worker (gastro/cirugía) terminó sin reporte; su archivo sí estaba completo. Verificar siempre el archivo, no solo el reporte.
- 2026-12-11 · Revisión grill: el hallazgo de sync «sin espacio» se reportó como borrado en los dos aparatos; al reproducirlo, lo que pasa es que un cambio del otro aparato se revierte (y en un orden de llaves raro, se borra). Lección: reproducir con prueba antes de fijar la severidad.
- 2026-12-22 · Al revolver un examen, las preguntas que dicen «el caso anterior» o «el mismo de la 5» pierden su contexto. Lección: reescribirlas completas en `extras.txt` (Q) antes de armar el banco.
- 2026-12-22 · «Abrir exámenes» no hacía nada en el artefacto: su visor (iframe con sandbox) bloquea `parent.location.hash = …` desde un marco interior, aunque en la app y en local sí funciona. Lección: entre marcos usar `postMessage` y probar los botones en el visor del artefacto, no solo en local.
- 2026-12-22 · `tools-venta/armar.py site --personal` fallaba en la segunda corrida porque buscaba `img/udlap.jpg`, que él mismo borra. Ya no lo exige. Lección: correr dos veces todo script que se diga repetible.
- 2026-12-22 · «Seguir donde me quedé» abría otro tema al buscar el subtema por título (títulos repetidos o sin acentos). Lección: guardar la llave del subtema e ir directo a ella (`__mn.ir`); el buscador queda solo como respaldo.
- 2026-12-22 · «Seguir donde me quedé» se probó en una sola guía y fallaba en 11 (las que arman el tema al tocarlo o lo esconden en pestañas). Lección: lo que depende de cada guía se prueba en todas con `node tools-dev/test-seguir.js`.
