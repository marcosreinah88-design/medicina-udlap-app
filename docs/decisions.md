# Decisiones

- 2026-12-11 · Calculadoras: una sola fuente declarativa (`tools-calc/defs/*.js`, esquema en `tools-calc/ESQUEMA.md`).
  El mismo `site/calculadoras.js` sirve para la sección del hub (ruta `#calculadoras`, `#calculadoras~<id>`) y para la
  ventana que se abre dentro de una guía, así la guía no navega fuera del tema.
- 2026-12-11 · Conexión con los temas: el botón «Calcular» se engancha en `tools-amboss/amboss.src.js` (mismo lugar que
  «Mi nota» y «Escuchar»), con una tabla `página|tema › subtema → [ids]` que arma `tools-calc/build.py`.
- 2026-12-11 · reflect: test-runner (cortes inclusivos en `rangos`), explore (sin subtemas de casos), code-review (validar rangos), por los fallos anotados en issues.md.

- 11 dic 2026: el arte de Cardiología, Gastro y Obstetricia y el mapa del cuerpo los redibujó el orquestador; los dibujos de los workers Haiku no daban la calidad que pidió Marcos. La maquetación también la hizo el orquestador (contexto completo del motor).

## 12 dic 2026 · Idioma ES/EN por diccionario en vivo
- Se traduce en el navegador (nodos de texto) con un diccionario en vez de tocar cada script: el hub se arma con decenas de parches y así no hay que mantener dos versiones. Contenido (guías, tarjetas, preguntas) sigue en español, como pidió Marcos. Español predeterminado.
