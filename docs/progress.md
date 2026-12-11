# Progreso

## 2026-12-11 · Calculadoras tipo MDCalc
- [x] Omega setup instalado (CLAUDE.md, docs/, .claude/agents, .claude/skills).
- [x] Motor `tools-calc/motor.src.js` → `site/calculadoras.js` (sección #calculadoras + ventana dentro de las guías).
- [x] 66 calculadoras en `tools-calc/defs/*.js` (4 archivos por especialidad), con pruebas: `node tools-calc/test.js` 66/66.
- [x] Mapa calculadora ↔ subtema (`tools-calc/mapa.tsv`, 104 enlaces en 55 calculadoras) y botón «Calcular» en cada subtema.
- [x] Revisión médica del orquestador (cortes corregidos) y revisión de código (rangos min/max, división entre 0, ids inexistentes).
- [x] Firmado, PR abierto.
- [ ] Pendiente: llevar las calculadoras al artefacto «Repositorio principal» (copia aparte de la página).
- [ ] Sin tema en las guías (no existe el subtema): CHA₂DS₂-VASc, HAS-BLED, 4Ts, Khorana, Maddrey, SC Mosteller, ABCD2, qSOFA, SOFA, Apgar. Se conectan solas al agregar ese tema a mapa.tsv.

## 2026-12-11 · Portada con aire y Calculadoras rediseñadas
- [x] `tools-portada/patch_aire.py`: botones ya no chocan con la línea UDLAP; corona con espacio.
- [x] Rediseño de `tools-calc/motor.src.js` (worker builder): banda hero, íconos por especialidad, Recientes, barra de escala, dos columnas.
- [x] Firmado, PR y artefacto.

## 11 dic 2026 · Calculadoras v3 (arte por especialidad)
- Portada con mapa del cuerpo (tools-calc/arte/cuerpo.js) y «salas» por especialidad con su ilustración y patrón (arte/a-*, b-*). Ruta nueva `#calculadoras~@<especialidad>`.
- Cada calculadora lleva el arte de su materia en el encabezado (también en la ventana de las guías). Fondo con cuadrícula y luces suaves. Sin chips de filtro.
