# Descargar mis apuntes (`site/llevar.js`)

Botón **«Descargar mis apuntes»** en la portada (en «Semestre por semestre»). Arma en el navegador un solo archivo `.copia` con todas las guías, un semestre o las materias que elijas. Se abre en APP-MED: Mis apuntes → Bajar y subir apuntes → Subir. Nada se sube a internet.

- **Cada guía va dos veces**: su texto en bloques (para editar, buscar, tarjetas y examen) y su diseño original (HTML y CSS ya pintados, con imágenes; sin scripts).
- **Cómo lo hace**: abre cada guía en un marco escondido con un almacén de mentira (no lee ni toca tu avance), recorre sus pantallas y guarda lo que se ve. Las imágenes repetidas van una vez. Los ids salen del contenido: volver a descargar no duplica en APP-MED.
- **No viaja**: avance, notas, subrayados, calificaciones, nombre ni claves. Tampoco lo que necesita scripts: calculadoras, mapas interactivos, simuladores y juegos. La pantalla final los enlista por materia (`falta`).
- **Formato**: el mismo de APP-MED (`apuntes/guardado.js`, líneas JSON comprimidas con gzip). Si cambia allá, cambiar aquí `llevar.src.js`.

## Al agregar o rearmar una guía
1. `python3 tools-llevar/build.py` (toma la lista de la portada; `--revisar` falla si falta una).
2. Si la guía tiene una forma nueva, agregar su receta en `PROPIAS` de `llevar.src.js` (pestañas, temas, qué no viaja).
3. `python3 tools-llevar/patch_llevar.py` si se rearmó la portada, y luego firmar como siempre.

`llevar.src.js` = exportador · `pantalla.src.js` = la ventana · `patch_llevar.py` = el botón.
