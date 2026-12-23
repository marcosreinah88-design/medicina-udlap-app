# Tarjetas y preguntas ligadas a cada subtema

`site/ligas/<sem>.json` dice qué tarjetas y preguntas de Estudio van con cada subtema. Lo usa `site/practica.js`.
Hecho: **5º** (gastro, esófago, hepatobiliar, cirugía, oftalmo, otorrino, psiquiatría, imagenología), **4º** (hematología, farmacología II, inmunología, simulación IV, nutrición, cirugía) y **3º** (farmacología, anatomía, fisiología clínica, microbiología, simulación III, propedéutica).

## Agregar otro semestre
1. `guias.py`: qué grupos de Estudio van con cada guía. `salta()` excluye casos y autoevaluación (regalan el diagnóstico).
2. `node tools-ligas/textos.js s4 > /tmp/s4.json` (texto de cada subtema).
3. `python3 tools-ligas/liga.py s4 /tmp/s4.json /tmp/s4` → `auto.tsv` (seguras) y `lote-*.txt` (dudosas).
   Si la guía cubre solo parte de su mazo, ponerla en `ESTRICTAS`: ahí el parecido de palabras falla (Farmacología II: ~25 % mal) y todo va a revisión.
4. Revisar cada lote leyendo la tarjeta → `dec-*.tsv` (`id<TAB>número` o `-` si ningún subtema la trata).
5. `python3 tools-ligas/build.py --juntar s4 /tmp/s4` → `tools-ligas/s4.tsv` (fuente) y `site/ligas/s4.json`.
6. Agregar `"s4"` a `SEMS` en `site/practica.js`, correr las pruebas y firmar.
Si cambia el banco de Estudio basta `python3 tools-ligas/build.py`: las ids salen del texto; una tarjeta reescrita queda sin liga hasta clasificarla.

## Formato
`{"v":1,"i":{página:página de la que toma las ligas},"p":{página:{llave:{t,s,c:["almacén|llave"],q:[id],x:[id]}}}}`
`x` = casos cuya respuesta nombra el tema: solo salen en el repaso mezclado, que oculta el tema hasta contestar.

## Repaso espaciado de preguntas
En `carrera-preguntas-prog` cada pregunta gana `s` (racha) y `n` (cuándo toca). Fallar: mañana. Acertar una que ya habías
fallado: 3, 7, 16, 35 y 90 días. Lo guardado antes sirve igual. Las tarjetas siguen con `anki/srs.js`; aquí no se cambian sus fechas.

Pruebas: `node tools-ligas/test.js` y `node tools-ligas/test-app.js [capturas]` (app en cel y computadora).
