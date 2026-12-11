# Contexto y memoria del proyecto «Medicina»

Para pegar como **instrucciones del proyecto** o como memoria en la cuenta nueva. Resume todas las reglas y decisiones guardadas en la memoria del proyecto hasta el 11 dic 2026 (actualizado con los PR #114–#130). Sin claves ni datos personales (esos se pegan en la app, nunca en el código).

## Quién y qué
- Todo el material es de **Marcos David Reinah Guzmán**. En los artefactos y páginas va siempre ese nombre; nunca poner otro nombre de la cuenta. (Excepción ya existente: créditos de equipos de compañeros en psiquiatría.)
- El usuario habla español y es estudiante de **Médico Cirujano en la UDLAP**. Va en **5º semestre** (tiene guías adelantadas de 6º, pero NO ha pasado a 6º). Mínima aprobatoria UDLAP: **7.5**. La carrera son **8 semestres + Internado (MIP) + Servicio social** (no existen 9º ni 10º).
- Objetivo: un repositorio/galería bonito de artefactos de TODA la carrera, organizado por semestre, con cada artefacto funcional y completo.
- Solo opciones **gratis** (nada de APIs de paga).
- Antes de explorar el repo, leer `CONTEXTO.md` (raíz de medicina-udlap-app). Es el mapa técnico detallado de todo; este archivo es el resumen de reglas.
- Regla de trabajo (2 dic 2026): detenerse si se llega al 80 % del uso de 5 horas; trabajar en pasos cortos y subir avances seguido.
- Subagentes (6 dic 2026): **Haiku** para leer Google Drive (sacar texto de docs/PDF), **Sonnet** para lo demás (guías, parches, buscador, firmar, PR), **Opus** solo en tareas pesadas.

## Dónde vive cada cosa
- **Repo** `marcosreinah88-design/medicina-udlap-app` (público): `site/` es la página para la app de Mac y el cel; `tools-*/` son las fuentes y parches; `tools-dev/` son parches que antes vivían solo en los archivos del proyecto.
- **Artefacto principal** «Carrera de Medicina» (cuenta nueva, desde el 11 dic 2026: https://claude.ai/artifact/CLisyUpjqLN6bFndYMcsDx; cuenta vieja: https://claude.ai/artifact/NLbeBLLrFPje9r4icw665p). En la cuenta nueva se republica desde `docs/migracion/artefacto-hub/` (ver `MIGRACION.md`). Los semestres nuevos se agregan a este mismo artefacto.
- **App de Mac** (Electron, versión **1.5.1**; la Mac del usuario es chip Apple): se actualiza sola desde GitHub con manifiesto firmado (Ed25519). Zips en los archivos del proyecto (`apps/`). Si la Mac dice «dañada»: borrar la vieja, `ditto` la nueva a /Applications, `xattr -cr`, `codesign --force --deep --sign -` (el .command del zip lo hace). Desde la 1.5.1 ya no salen los avisos del llavero «Medicina UDLAP Safe Storage» (`use-mock-keychain` en main.js; ver `docs/llavero-mac.md`).
- **App del cel (PWA)**: https://marcosreinah88-design.github.io/medicina-udlap-app/app.html. El cel del usuario es **iPhone**.
- **Sincronización Mac ↔ cel**: gist cifrado (AES-256-GCM, llave HKDF de la clave de GitHub). La misma clave en todos los aparatos y en el secreto MED_SYNC.
- **Avisos push al cel**: GitHub Actions (`avisos.yml`) disparado por cron-job.org cada 5 min (workflow_dispatch); el cron de GitHub es respaldo. Guía `docs/avisos-cron-job.md`. Sonido propio en iPhone solo vía app Bark (secreto MED_BARK).
- **Plan de Volumen**: es otra app (gimnasio). Código real en el repo `marcosreinah88-design/plan-volumen` (GitHub Pages); la corona apunta a su URL de GitHub Pages (https://marcosreinah88-design.github.io/plan-volumen/); el artefacto viejo Rk2qXH6zwGc8jRwbc142mK ya no se usa.
- **Obsidian**: todo va en la bóveda **CASA** (`~/Desktop/Personal/CASA/`), dentro de la carpeta Personal; NO en la bóveda «Medicina UDLAP». Estructura: `00 Índice.md`, `01 Contexto.md`, `CLAUDE.md`, `Decisiones.md`, `Pendientes.md`, `Proyectos/`, `Medicina/Notas de clase/` (destino de «Mandar a Obsidian»), `Medicina/Notas de subtemas/`, `Sesiones/`, `Referencias/`, `Archivo/`, `Plantillas/`. Cada nota con `resumen:` en el frontmatter.
- **Notion**: notas de clase del usuario (Medicina › semestres); se usaron para Anatomía 2 y Oftalmología.
- **Manuales CTO**: 34 PDF en el Google Drive del usuario; la página solo enlaza (nunca subir los PDF de CTO al artefacto ni al repo).

## Reglas de diseño y contenido (no se rompen)
- **Todo el contenido vive dentro de la página**: artefactos nuevos se **incrustan**, no se enlazan. Excepciones: los CTO (links a Drive), la corona y el botón de AMBOSS (enlace externo que pidió el usuario; tiene cuenta pagada de AMBOSS).
- **Corona** sobre la R: hipervínculo a https://marcosreinah88-design.github.io/plan-volumen/ (la app Plan de Volumen de GitHub Pages; en la Mac abre la app Plan de Volumen si está instalada). No depende de ninguna cuenta de Claude y **NUNCA** se incrusta. Desde dic 2026 la corona se puede apagar y el nombre de la portada es configurable (Configuración → Portada).
- Portada: solo semestres, colores UDLAP **verde #00573c** y **naranja #f26b21**, escudo UDLAP, subtítulo «Repositorio de Marcos David Reinah Guzmán». 6 portadas alternativas elegibles; la **Original es siempre la predeterminada**.
- Al abrir un semestre se muestra **su página original tal como la dio el usuario** (1º mesa de laboratorio, 2º libretas, 3º archivero, 4º carpeta, 5º estante, 6º **«Pase de visita»**: piso de hospital con reloj real, tablillas y expedientes; antes era anaquel). Fuente del tema de 6º: `tools-s6/` (`patch_tema_s6.py [--artefacto]`). Cada guía conserva su diseño. El usuario quiere diseño personalizado por materia, no genérico.
- 7º y 8º salen vacíos («Pronto»). Si una materia aún no existe en un semestre, no se agrega su material extra ahí.
- Franja naranja «etapas»: `SEM_ACTUAL` sigue en **5**. Tener guías de 6º no significa estar en 6º. Solo cambiar cuando el usuario diga que ya pasó (SEM_ACTUAL, CURSO y ACTUALES en index.html, app.html y artefacto + textos «5º semestre»).
- Animaciones y volcán: sobrios, familia del naranja UDLAP, nada neón; todo se apaga con «Reducir movimiento».
- En las guías, lo agregado que no viene de los apuntes/artículo se marca con **†**. «Corrección» = estaba mal en sus notas; «complemento» = no venía.
- Guías nuevas pedidas «como la de Gastro»: fondo claro, letras de Gastro y un elemento propio de la materia (Dermatología = «Mapa de la piel»; Obstetricia = «recorrido del embarazo»).
- Dermatología (6º): las fotos recortadas de los apuntes del usuario se usan tal cual (decisión del usuario aunque el repo sea público), con pie «Foto de los apuntes de Dermatología».
- **No regalar diagnósticos**: en casos, simuladores y exámenes el tema/diagnóstico queda oculto hasta responder.
- Simulador de Gastro: casos **lineales** (una respuesta correcta por paso, tipo diagrama de flujo) y **solo de temas del Repaso Gastro Completo** (s5/gastro); no repetir casos que ya tiene bien.
- Imágenes: solo con licencia libre (OpenStax, CDC, NCI) o esquemas propios en SVG; nada recortado de libros con derechos reservados.
- Simuladores de casos de otras materias: **esperar a que el usuario los pida**.
- Anatomía Dental (1º) es materia **extra**: no cuenta para promedio ni metas (en el plan es «Optativa extra»; Ecosofía cubre la Optativa de Ciencias Naturales). No tiene guía (el usuario pidió quitarla). Ecosofía tampoco lleva guía.

## Datos personales y seguridad
- **Calificaciones, horario y cualquier dato personal NO van en el código** (repo público). El usuario los pega en la app y se sincronizan cifrados.
- Nunca subir al repo: clave privada de firma, clave de AnKing, `seed-cto.json`, PDF de CTO, claves de GitHub/Gemini. El workflow `revisar-secretos.yml` falla si detecta algo así.
- Cada cambio en `site/` necesita regenerar `site/manifest.json` y firmarlo (`python3 tools-subrayar/firmar.py <clave-privada.pem>`); sin firma la Mac rechaza la actualización sin avisar.
- CSP: connect-src solo self, api.github.com, gist.githubusercontent.com, generativelanguage.googleapis.com. Un dominio nuevo va en `build_site.py` y `main.js`.
- Rotar la clave de GitHub (si se filtra): pegar la nueva primero en el aparato más al día, luego en el otro, al final actualizar MED_SYNC.
- Asistente del Calendario: Gemini con clave gratis del usuario (pegada en la app).

## Funciones principales (resumen; detalles en CONTEXTO.md)
- Portada: buscador (con búsqueda avanzada por apartado/materia/semestre), modo oscuro, cielo que sigue la hora real de Puebla con volcanes y erupción del Popo, escudo = botón oculto, pantalla de carga con ECG.
- Calendario y pendientes (exámenes, banderas urgente/necesario/delegar/eliminar, Mi horario, Asistente Gemini, Plan de estudio por examen), Calificaciones (promedios, metas, plan de estudios), Mi progreso, Repaso de hoy, cuenta regresiva.
- Estudio (solo app): tarjetas con repetición estilo Anki, modo examen, Pomodoro, notas a Obsidian; modos Estudio normal / AnKing en español (35,034 tarjetas, cifradas) / **Ankis Dr. Leal** (11,140, cifradas con la misma clave; interruptor en Configuración). Pestañas Tarjetas repetidas y Depuración. Un solo botón Estudio (no poner botón AnKing aparte en la app; en el artefacto sí hay botón AnKing).
- En cada guía: subrayador, favoritas, tarjetas de Anki, casos clínicos (5º), Tablas, Escuchar (voz del aparato), notas por subtema, «Seguir leyendo en AMBOSS».
- Material extra (al final de la portada y de cada semestre): biblioteca CTO + Otros materiales con íconos y grupos.
- Portada con barra fija, «volver arriba», botones magnéticos, luz del cursor y tarjetas con inclinación (solo con mouse; nada en iPhone; se apagan con Reducir movimiento); también dentro de semestres y guías (`tools-interaccion/`).
- Visor compacto: una sola barra arriba al abrir una guía dentro de un semestre y un solo botón flotante de herramientas (`tools-compacto/`).
- Estudio con **opciones de mazo como Anki** y la recomendación debajo de cada ajuste (según el video ENARM del usuario: nuevas por día según su carga, repasos máx. 9999, nuevas primero; lo demás de fábrica; sin FSRS salvo que lo pida). Fuente `tools-opciones/`.
- Tarjetas repetidas: revisión de pendientes en la página (Son / No son / Después) y aviso «esta tarjeta ya existe» al agregar. Depuración: la revisión manual también se decide en la página.
- 6º semestre: guías de **Dermatología** (17 temas en 1º y 2º parcial, subtemas plegables, «Mapa de la piel») y **Obstetricia** (16 temas del PDF «Obste 2», 10 calculadoras obstétricas, juego V o F, «recorrido del embarazo»). Fuente: `tools-s12/guias/s6-*.txt` + `tools-s12/temas/*.html`.

## Historial de decisiones importantes (por fecha)
- 9 nov 2026: avisos por cron-job.org (PR #6). Uso sin internet del cel (PR #7).
- 13 nov: 1º y 2º semestre creados (PR #25); falta temario real de Simulación II (la guía actual es provisional).
- 14 nov: tus tarjetas de Anki revisadas (11,282; 1,008 quitadas con tu OK). Anatomía 2 con todas las notas de Notion (57 temas).
- 15 nov: AnKing en español terminado (35,034 tarjetas). Botón AMBOSS. Favoritas. Búsqueda avanzada. Volcán.
- 16 nov: 3º semestre (Fisiología Clínica, Microbiología, Simulación III, Propedéutica), imágenes en muchas guías, plan de estudio por examen, casos clínicos en las 8 guías de 5º.
- 17–19 nov: Psiquiatría temas 13 (neuropsiquiátricos) y 14 (adicciones).
- 23–29 nov: examen de práctica, exámenes por artículo, simulacros y simulador de casos de Gastro (158 casos, pacientes animados) incrustados en 5º; pancreatitis reescrita con Mittal 2025.
- 29 nov: Simulador de Gastro suelto para compartir (artefacto aparte, no se actualiza solo).
- 1 dic: portadas alternativas, nombre y corona configurables.
- 2 dic: auditoría de bugs (sync ya no borra todo), Mi progreso, Repaso de hoy, Tablas, voz, respaldo manual, laboratorios en Propedéutica, app de Mac 1.5.
- 3–4 dic: Ankis Dr. Leal (renombrado así en PR #111), tarjetas repetidas (855 grupos), depuración de Estudio normal (15,286 → 13,845).
- 6 dic: corona → app Plan de Volumen en GitHub Pages (PR #114).
- 6–8 dic: Dermatología de 6º (PR #115–#117; rediseño estilo Gastro PR #129).
- 6–7 dic: efectos de portada (PR #118, #119), opciones de estudio tipo Anki (PR #120, #123), app de Mac 1.5.1 sin avisos del llavero (PR #121), revisión de repetidas y depuración en la página (PR #122, #124, #125), visor compacto (PR #126).
- 7–8 dic: Obstetricia de 6º (PR #127; rediseño estilo Gastro PR #130) y 6º «Pase de visita» (PR #128).
- 7 dic: paquete de migración a otra cuenta (este archivo); actualizado el 11 dic con todo lo anterior.

## Pendientes conocidos
- Agregar calculadoras tipo MedCalc a la app (gratis, dentro de la página). Anotado en CASA/Pendientes.md.
- Dermatología: el PDF «Dermatología» (115 MB) y las fotos dentro de los Google Docs no se usaron (demasiado grandes para el conector).
- Temario de Simulación II (lo iba a mandar el usuario).
- Oftalmología: falta la parte de diagnóstico de sus apuntes que no estaba en Notion (si la manda).
- La copia del artefacto todavía necesita, antes de publicarla en la cuenta nueva: `tools-auditoria/patch_hub.py` (9 cambios) y la corona → GitHub Pages (`patch_portadas.py --artefacto` + link `crownA`). Comandos en `ARTEFACTOS.md`.
- Auditoría: cuota de localStorage silenciosa, origen github.io compartido con plan-volumen (no pedido).
- 277 tarjetas de la depuración y 163 grupos de repetidas quedan para revisión manual.
