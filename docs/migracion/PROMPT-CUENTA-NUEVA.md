<!-- Para pegar como primer mensaje en el proyecto nuevo (actualizado el 11 dic 2026). -->
Hola. Este es mi proyecto de Medicina, que acabo de migrar desde otra cuenta de Claude. Quiero que te conectes a todo y quedes listo para seguir trabajando en la página y la app exactamente como antes. Hazlo en este orden y avísame en cada paso qué necesitas que yo apruebe.

## 1. Quién soy y reglas básicas
- Todo el material es de **Marcos David Reinah Guzmán** (estudiante de Médico Cirujano en la UDLAP, 5º semestre). En la página y los artefactos va siempre ese nombre, nunca otro.
- Hablo español. Solo quiero opciones gratis (nada de APIs de paga).
- El repo es PÚBLICO: nunca subas claves, contraseñas, calificaciones, horario ni datos personales.

## 2. GitHub
- Mi cuenta de GitHub es `marcosreinah88-design`. Repo principal: `marcosreinah88-design/medicina-udlap-app` (la página, la app de Mac y la versión del cel). Repo secundario: `marcosreinah88-design/plan-volumen` (otra app; solo si te lo pido).
- Si no tienes acceso, dime y yo conecto GitHub en https://claude.ai/connect-github e instalo la app de Claude en https://github.com/apps/claude/installations/select_target dándole acceso a esos repos.
- Trabaja siempre en una rama y abre un PR; no hagas push a main.

## 3. Lee primero el paquete de migración (está en el repo)
Antes de hacer cualquier otra cosa, lee en este orden:
1. `CONTEXTO.md` (raíz del repo): mapa técnico de todo.
2. `docs/migracion/MIGRACION.md`: guía de la migración.
3. `docs/migracion/CONTEXTO-MEMORIA.md`: TODAS las reglas y decisiones del proyecto. **Guárdalo en la memoria del proyecto** (un archivo por tema, con un índice) para que cualquier hilo nuevo lo sepa.
4. `docs/migracion/ARTEFACTOS.md`, `ARCHIVOS-DEL-PROYECTO.md` y `SECRETOS.md`.
5. La carpeta `tools-dev/` (parches que antes vivían solo en los archivos del proyecto).

## 4. Archivos del proyecto
Ya subí (o voy a subir) a los archivos de este proyecto, desde mi carpeta Escritorio/migracion-medicina:
- `anki.zip` → descomprímelo como carpeta `anki/` en los archivos del proyecto (traducciones de AnKing, decisiones de mis tarjetas, depuración y repetidas).
- `apps/firma/` (clave de firma de la app de Mac) y `apps/anking-clave.txt` (clave de AnKing/Dr. Leal). Son SECRETOS: solo en los archivos del proyecto, nunca en el repo, en un PR ni en un mensaje.
- `apps/Medicina-UDLAP-chip-Apple.zip` y `apps/Medicina-UDLAP-Intel.zip` (app de Mac 1.5.1).
- `derma/` y `obstetricia/` (fuentes de las guías de Dermatología y Obstetricia de 6º).
Revisa que estén y dime si falta algo.

## 5. Republicar el artefacto principal
El artefacto «Carrera de Medicina» era de la cuenta vieja y no lo puedes editar. Publícalo de nuevo:
1. `python3 docs/migracion/artefacto-hub/armar.py /tmp/artefacto-hub`
2. `python3 tools-auditoria/patch_hub.py /tmp/artefacto-hub/index.html`
3. Corona → GitHub Pages: `python3 tools-portadas/patch_portadas.py --artefacto /tmp/artefacto-hub/index.html` y el cambio del link `crownA` que viene en `docs/migracion/ARTEFACTOS.md`. Revisa que `grep -c Rk2qXH6zwGc8jRwbc142mK /tmp/artefacto-hub/index.html` dé 0.
4. Publica `/tmp/artefacto-hub/` como artefacto nuevo titulado «Carrera de Medicina» (`index.html` de entrada; son 459 archivos, así que van en 2 tandas).
5. Dame el link nuevo y guárdalo en la memoria del proyecto como el «Repositorio principal». De ahora en adelante los cambios a la página van a ese artefacto y a `site/` del repo (con firma, ver CONTEXTO.md).
- La corona sobre la R apunta a https://marcosreinah88-design.github.io/plan-volumen/ (mi app Plan de Volumen en GitHub Pages; no depende de ninguna cuenta de Claude). NUNCA la incrustes; solo es un link.

## 6. Mi Mac y Obsidian
- Tengo la app de escritorio de Claude en mi Mac. Pídeme acceso a estas carpetas cuando las necesites:
  - `~/Desktop` (ahí está la bóveda de Obsidian y la carpeta migracion-medicina)
  - `~/Documents`
  - `~/Library/Application Support/obsidian`
  - `~/Library/Application Support/Anki2` (solo lectura de mi Anki; no lo modifiques)
- **Obsidian**: TODO lo de Obsidian va en la bóveda **CASA**: `~/Desktop/Personal/CASA/` (NO en la bóveda «Medicina UDLAP»). Lee primero `00 Índice.md`, `01 Contexto.md` y `CLAUDE.md` de esa bóveda. Cada nota lleva `resumen:` en el frontmatter y una línea en el índice de su carpeta. Notas de clase en `Medicina/Notas de clase/<materia>/`.
- Agrega en `CASA/Decisiones.md` una nota corta: «<fecha de hoy>: el proyecto Medicina se mudó a otra cuenta de Claude; paquete en docs/migracion del repo».

## 7. Lo que NO cambia (no lo toques)
- La app de Mac y la del cel se actualizan solas desde GitHub; la sincronización Mac↔cel usa un gist cifrado con mi clave de GitHub; los avisos al cel salen de GitHub Actions + cron-job.org (secretos MED_SYNC y MED_BARK ya están en GitHub). Nada de eso depende de la cuenta de Claude.
- Los manuales CTO son links a mi Google Drive.

## 8. Cuando termines
Dame un resumen corto: a qué quedaste conectado, el link del artefacto nuevo, qué guardaste en memoria y qué me falta hacer a mano. Después de eso seguimos trabajando en la aplicación como siempre.
