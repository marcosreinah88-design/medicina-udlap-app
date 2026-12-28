# Migrar el proyecto «Medicina» a otra cuenta de Claude

Paquete preparado el 7 dic 2026 y **actualizado el 11 dic 2026** con todo lo trabajado después (PR #114 a #130: Dermatología y Obstetricia de 6º, «Pase de visita», efectos de portada, visor compacto, opciones de estudio tipo Anki, revisión de repetidas y depuración, app de Mac 1.5.1). Todo lo de esta carpeta es público (el repo es público): **aquí no hay claves ni datos personales**. Las claves solo se nombran en [SECRETOS.md](SECRETOS.md); cópialas tú por un canal privado.

Archivos de esta carpeta:

| Archivo | Para qué |
|---|---|
| `MIGRACION.md` | Esta guía, paso a paso. |
| [`CONTEXTO-MEMORIA.md`](CONTEXTO-MEMORIA.md) | Todas las reglas y decisiones del proyecto, listo para pegar como instrucciones/memoria del proyecto nuevo. |
| [`ARTEFACTOS.md`](ARTEFACTOS.md) | Lista de artefactos (ID, link, fuente en el repo) y cómo regenerarlos. |
| [`ARCHIVOS-DEL-PROYECTO.md`](ARCHIVOS-DEL-PROYECTO.md) | Qué hay en los archivos del proyecto y qué es imprescindible volver a subir. |
| [`SECRETOS.md`](SECRETOS.md) | Solo los **nombres** de las claves y dónde están hoy. |
| [`PROMPT-CUENTA-NUEVA.md`](PROMPT-CUENTA-NUEVA.md) | Primer mensaje para pegar en el proyecto nuevo (le dice a Claude qué leer, qué revisar y cómo republicar). |
| `artefacto-hub/` | Copia exacta del artefacto «Carrera de Medicina» (versión del 11 dic 2026, `1796705409-3a6e`, 459 archivos) + `armar.py` para republicarlo. |

Además, este mismo PR agrega `tools-dev/` al repo: los parches que hasta hoy vivían solo en los archivos del proyecto (`project-files/dev/`), para que viajen con el repo.

## Qué NO depende de la cuenta de Claude (sigue funcionando igual)

- **App de Mac y app del cel (PWA)**: se actualizan desde GitHub (`marcosreinah88-design/medicina-udlap-app`) y GitHub Pages. No usan tu cuenta de Claude.
- **Sincronización Mac ↔ cel**: gist cifrado en tu GitHub (clave de GitHub pegada en cada aparato). No cambia.
- **Avisos al cel**: desde el 28 dic 2026 los manda un reloj en Supabase (ver `docs/avisos.md`).
- **Manuales CTO**: links a tu Google Drive. No cambian.
- **Plan de Volumen** (app de Mac/cel): vive en el repo `plan-volumen` y GitHub Pages.

Lo único que depende de la cuenta de Claude es: el **proyecto** (chat, hilos, memoria, archivos del proyecto) y los **artefactos** de claude.ai.

## Pasos en la cuenta nueva

### 1. Crear el proyecto y darle contexto
1. En la cuenta nueva crea un proyecto (por ejemplo «Medicina»).
2. Pega el contenido de [`CONTEXTO-MEMORIA.md`](CONTEXTO-MEMORIA.md) en las **instrucciones del proyecto** (o pídele al primer hilo que lo guarde en la memoria del proyecto, un archivo por tema).
3. Primer mensaje: pega el contenido de [`PROMPT-CUENTA-NUEVA.md`](PROMPT-CUENTA-NUEVA.md) (le pide leer `CONTEXTO.md` y `docs/migracion/`, guardar las reglas en memoria, revisar los archivos y republicar el artefacto).

### 2. Conectar GitHub y el repo
1. Conecta tu GitHub en la cuenta nueva: https://claude.ai/connect-github (usa la misma cuenta de GitHub, `marcosreinah88-design`).
2. Si te lo pide, instala la app de Claude en GitHub: https://github.com/apps/claude/installations/select_target y dale acceso a `medicina-udlap-app` (y a `plan-volumen` si vas a trabajar en ella).
3. En la configuración del proyecto nuevo agrega el repo `marcosreinah88-design/medicina-udlap-app`.

### 3. Volver a subir los archivos del proyecto
Los archivos del proyecto (`project-files`) **no se copian solos** entre cuentas. Descárgalos de este proyecto (o de tu Mac) y súbelos al proyecto nuevo. Qué subir y en qué orden: [`ARCHIVOS-DEL-PROYECTO.md`](ARCHIVOS-DEL-PROYECTO.md). Lo imprescindible:
- `anki/` completa (traducciones de AnKing, decisiones de tus tarjetas, depuración y repetidas).
- `apps/firma/` y `apps/anking-clave.txt` → **son secretos**: súbelos solo a los archivos del proyecto (privados), nunca al repo.
- Los PDF de clase que quieras seguir usando (ESQUIZOFRENIA, Adicciones, ECG en esquemas, Derma parte 1–3, Obste 2).
- `apps/Medicina-*.zip` (instaladores de la app de Mac **1.5.1**).
- Recomendado: `derma/` y `obstetricia/` (fuentes y textos con los que se armaron las guías de 6º; sin ellos no se pueden rehacer desde cero).

### 4. Republicar el artefacto principal desde el repo
El artefacto viejo (https://claude.ai/artifact/NLbeBLLrFPje9r4icw665p) es de la cuenta vieja: la cuenta nueva **no lo puede editar**. Hay que publicar uno nuevo (tendrá otro ID):

1. Pide en un hilo del proyecto nuevo que arme la carpeta y le aplique los 3 arreglos pendientes (los comandos exactos están en [`ARTEFACTOS.md`](ARTEFACTOS.md) → «Cómo republicar»): `armar.py` → `tools-auditoria/patch_hub.py` → `tools-portadas/patch_portadas.py --artefacto` + cambio del link de la corona. Luego que lo publique como artefacto nuevo titulado «Carrera de Medicina» (publish_files, `index.html` como entrada).
2. Son 459 archivos (~54 MB); un publish acepta hasta 256 archivos y 64 MB, así que va en **2 tandas**: la primera crea el artefacto con `index.html` y hasta 255 archivos más; la segunda republica con el resto (modo patch).
3. El artefacto usa base de datos (`db`) para el calendario y pendientes y la identidad del usuario: si al publicar pide declarar capacidades, declara las mismas (db, user, assets). Los datos del calendario guardados en el artefacto viejo **no pasan** (la app de Mac/cel tiene los suyos en el gist y no se pierden).
4. Comparte el artefacto nuevo si quieres que sea público como el viejo (eso se hace a mano desde claude.ai).
5. Guarda el link nuevo en la memoria del proyecto nuevo y cámbialo en `CONTEXTO-MEMORIA.md`.

Si después de esta fecha (11 dic 2026) cambias `site/`, `armar.py` avisa qué archivos cambiaron; para cambios nuevos usa los parches con `--artefacto` (ver [`ARTEFACTOS.md`](ARTEFACTOS.md)).

### 5. Actualizar los links que dependen de artefactos
- **Corona** (sobre la R de la portada): desde el 6 dic 2026 apunta a https://marcosreinah88-design.github.io/plan-volumen/ (la app Plan de Volumen en GitHub Pages, es OTRA app; **nunca se incrusta**). Ya no depende del artefacto de Claude, así que **no hay que cambiar nada** al migrar. Si algún día cambia:
  - Cambia la URL en `tools-portadas/src/core.js` (`CROWN_URL`), `main.js` (la expresión que reconoce el link para abrir la app Plan de Volumen en la Mac; ya reconoce la URL de GitHub Pages), corre `tools-portadas/build.py` + `patch_portadas.py`, firma y haz PR. En el artefacto: `patch_portadas.py --artefacto` sobre `index.html`.
  - Desde la portada también se puede apagar la corona o poner otro link: Configuración → Portada.
- **Material extra incrustado** (examen de práctica, exámenes por artículo, simulacros, simulador de Gastro): ya están **dentro** del artefacto principal; los IDs de sus originales solo salen como referencia en los parches de `tools-extra/`. No hay que hacer nada.
- **Simulador de Gastro suelto** (https://claude.ai/artifact/Q5L3ZfT9zy8HPm4LF3EaGS): si lo compartiste con alguien, ese link sigue en la cuenta vieja. Para tener uno en la cuenta nueva, rearmarlo desde `site/s5/simulador-casos-gastro` (ver [`ARTEFACTOS.md`](ARTEFACTOS.md)).

### 6. Copiar los secretos por un canal privado
Lista en [`SECRETOS.md`](SECRETOS.md). Los que viven en GitHub (MED_SYNC, MED_BARK, token de cron-job.org) **no se mueven**: siguen en tu GitHub. Solo hay que llevar a la cuenta nueva los que estaban en los archivos del proyecto (clave de firma y clave de AnKing).

### 7. Obsidian y la Mac
La bóveda CASA (`~/Desktop/Personal/CASA/`) y las carpetas de la Mac no cambian. En la cuenta nueva solo vuelve a aprobar las carpetas que uses (Documents, Desktop, Obsidian, Anki2) cuando el primer hilo las pida.

## Resumen de lo que tienes que hacer a mano

1. Crear el proyecto en la cuenta nueva y pegar `CONTEXTO-MEMORIA.md` como instrucciones.
2. Conectar GitHub en la cuenta nueva y agregar el repo `medicina-udlap-app`.
3. Bajar los archivos del proyecto (sobre todo `anki/`, `apps/firma/`, `apps/anking-clave.txt`, los zips de la app 1.5.1, `derma/`, `obstetricia/` y los PDF) y subirlos al proyecto nuevo.
4. Pegar [`PROMPT-CUENTA-NUEVA.md`](PROMPT-CUENTA-NUEVA.md) como primer mensaje: el proyecto nuevo publica el artefacto con `armar.py` y te da su link nuevo.
5. Compartir el artefacto nuevo (si lo quieres público) (la corona ya apunta a GitHub Pages: no hay que hacer nada con ella).
6. Volver a aprobar las carpetas de la Mac cuando te lo pidan.
