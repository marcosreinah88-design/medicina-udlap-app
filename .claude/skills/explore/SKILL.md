---
name: explore
description: Cómo mapear este repo y devolver un resumen con rutas, no volcados de archivos.
---
- Empieza por `CONTEXTO.md` (tabla Ruta → Qué es). No recorras `site/` a ciegas: es enorme (index.html ~740 KB).
- Fuentes en `tools-*/`; salida generada en `site/`. Busca con `grep -o '.\{0,120\}PALABRA.\{0,120\}'` en archivos minificados.
- Guías: lista de subtemas con `node tools-amboss/harvest.js > /tmp/sub.tsv` (columnas: página, tema, subtema, …).
- Hub: rutas con `go("<ruta>")`; abrir guía en subtema: `go("guia-<id>~<texto>")`; guías en `G`, archivo con `guideFile(g)`.
- Devuelve: rutas exactas, líneas relevantes (cortas) y una conclusión. Nunca pegues archivos completos.
- Al enlazar herramientas a subtemas, nunca uses subtemas de casos clínicos o exámenes (regalan el diagnóstico).
