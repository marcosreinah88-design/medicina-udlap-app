# Banco de imágenes médicas

77 preguntas con imagen real para ENARM, MIR y USMLE: 17 de ECG, 22 de radiografía y tomografía, 21 de dermatología y 17 de histología y frotis. Se abre en Estudio → Modo examen y en Otros materiales (`#mat-imagenes`).

## Archivos
- `fotos.txt`: `id | PMC | figura | recorte | cambios`. `fotos.py` baja cada figura del depósito abierto de PMC, comprueba la licencia, recorta y escribe `site/x/imagenes/fotos/` y `creditos.json`.
- `preguntas/<categoría>.txt`: las preguntas. `@id`, examen y tema; `V` viñeta, `Q` pregunta, `+` correcta y `-` incorrectas (cada una con su explicación), `I` qué ver en la imagen, `E` para recordar, `F` fuentes.
- `fuentes.json`: fuentes propias; se suman a las de `tools-casos-examen/fuentes.json`.
- `build.py`: arma `site/x/imagenes/`. Con `--paquete <carpeta>` arma la versión de 5 archivos del artefacto.
- `patch_hub.py`: engancha el banco en la página, Estudio, Mi progreso y la sincronización (repetible). Con `--artefacto <carpeta>`, solo en Otros materiales.
- `test.js`: revisa preguntas, imágenes, créditos y licencias.

## Reglas
- Solo imágenes CC BY o CC0 de artículos no retractados. Se descartan las que el pie atribuye a terceros (Radiopaedia, «con permiso de»): la licencia del artículo no las cubre.
- Antes de agregar una imagen hay que **verla** y compararla con su pie. La pregunta solo puede afirmar lo que se ve o lo que dice el pie.
- Edad, sexo y datos visibles de la viñeta no deben contradecir la imagen. Los casos son ficticios.
- El tema, el crédito y el nombre del artículo se muestran hasta después de contestar; el nombre del archivo tampoco revela el diagnóstico.
- No cambiar ids publicados: el avance (`carrera-banco-imagenes`) se guarda por id.

## Agregar una pregunta
1. Fila en `fotos.txt` y `python3 tools-imagenes/fotos.py`; ver la imagen que resulta.
2. Pregunta en `preguntas/`, con fuentes.
3. `python3 tools-imagenes/build.py && node tools-imagenes/test.js`
4. `python3 tools-imagenes/patch_hub.py` si cambió el número de preguntas, y firmar el manifiesto.
