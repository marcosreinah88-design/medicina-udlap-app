# Copia del artefacto «Carrera de Medicina»

Copia del artefacto https://claude.ai/artifact/NLbeBLLrFPje9r4icw665p tal como estaba el 11 dic 2026 (versión 1796705409-3a6e, 459 archivos, ~54 MB; antes: 7 dic, 455 archivos).

- `manifiesto.json`: cada archivo con su sha256. Los que son idénticos a `site/` llevan `desde_site` (no se duplican aquí).
- `archivos/`: los 55 archivos que difieren de `site/` (portada `index.html`, páginas de semestre y guías con Google Fonts —incluidas Dermatología y Obstetricia de 6º—, exámenes de Gastro, x/…). Todos bajados del artefacto y verificados con su sha256 (también `s5/imagenologia/index.html`, de 8 MB, ahora es copia exacta).
- `armar.py`: junta todo en una carpeta lista para publicar: `python3 docs/migracion/artefacto-hub/armar.py /tmp/artefacto-hub`.

Después de armar, aplicar los arreglos pendientes (auditoría y corona) antes de publicar. Pasos de publicación: ver `../MIGRACION.md` §4 y `../ARTEFACTOS.md`.
