# tools-dev

Parches que hasta el 7 dic 2026 vivían solo en los archivos del proyecto de Claude (`project-files/dev/`). Se copiaron aquí tal cual para que viajen con el repo (migración a otra cuenta; ver `docs/migracion/`).

- Diseño del hub (aplicar en este orden si se rearma desde las fuentes): `patch_calendario_v2.py` → `patch_portada_v2.py` → `patch_botones.py`.
- Contenido de guías de 5º (idempotentes, sirven para `site/` y para la copia del artefacto): `patch_b3_fisio.py`, `patch_colangitis_fisio.py`, `patch_pancreatitis.py`, `patch_esquizofrenia_extra.py`, `patch_neuropsiq*.py`, `patch_adicciones*.py`, `buscador_*.py`.
- Otros: `patch_etapas.py`, `patch_materia_extra.py`, `anatomia2/`, `anatomia-imagenes/`, `imagenes-fisio/`, `estudio/` (copia vieja de tools-estudio).

- 11 dic 2026: se agregó `estudio-opciones/` (resumen del video de Anki ENARM). `dev/s6tema/` no se copió: su `index.html` es la copia del artefacto de 6º, que ya está en `docs/migracion/artefacto-hub/archivos/s6/index.html`.
