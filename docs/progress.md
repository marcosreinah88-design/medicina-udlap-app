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
- [x] `tools-portada/patch_aire.py`: botones ya no chocan con la línea de la universidad; corona con espacio.
- [x] Rediseño de `tools-calc/motor.src.js` (worker builder): banda hero, íconos por especialidad, Recientes, barra de escala, dos columnas.
- [x] Firmado, PR y artefacto.

## 11 dic 2026 · Calculadoras v3 (arte por especialidad)
- Portada con mapa del cuerpo (tools-calc/arte/cuerpo.js) y «salas» por especialidad con su ilustración y patrón (arte/a-*, b-*). Ruta nueva `#calculadoras~@<especialidad>`.
- Cada calculadora lleva el arte de su materia en el encabezado (también en la ventana de las guías). Fondo con cuadrícula y luces suaves. Sin chips de filtro.

## 11 dic 2026 · Arreglos de la revisión grill
- [x] `site/sync.js`: sin espacio ya no guarda la base ni sube nada (antes un cambio del otro aparato que no cabía se revertía en los dos); con otra clave ya no pisa el gist (botón «Usar lo de este aparato»).
- [x] `tools-dev/test-sync.js` (14 pruebas; la versión anterior falla 2) y `.github/workflows/pruebas.yml` (calculadoras + sync + `node --check`) en cada PR.
- [x] `build_site.py` ya no borra `site/` si falta `../hub`; fuera `site/_headers` (GitHub Pages lo ignora).
- [ ] Pendiente: versión del cel en un origen propio (comparte origen github.io con plan-volumen). Mover base e historiales grandes a IndexedDB.

## 12 dic 2026 · Opción inglés/español
- [x] `tools-i18n/`: extractor de textos (4,383), 9 lotes traducidos por 9 workers Haiku en paralelo + 1 worker Haiku armó el motor (`i18n.src.js`, `build.py`, `patch_i18n.py`, `test.js`). 3,694 pares en `en.tsv`.
- [x] Botón ES / EN arriba y sección en Configuración; recuerda la elección; vuelve a español sin recargar.
- [x] Nombres de materias y guías en inglés (98 nuevos, 51 frases corregidas) y letras del calendario (M T W T F S S).

## 22 dic 2026 · Exámenes interactivos de 6º (Neurología, Nefrología, Dermatología, Obstetricia)
- [x] `tools-bancos/`: página de exámenes (`examen.js`/`examen.css`, worker Haiku), `build.py` (arma los bancos; sin cifrar desde el mismo 22 dic, a pedido de Marcos) y `patch_bancos.py` (tarjetas en 6º y Otros materiales). 353 preguntas: 89 de Neuro, 31 de Nefro, 64 de Derma y 169 de Obste.
- [x] Neurología y Nefrología entran a «Pase de visita» solo con su banco de exámenes.
- [x] Corrección de Marcos (mismo día): en 6º solo las materias son expediente. Los exámenes pasan a **Material extra** dentro de su materia (pestaña del visor y sección «Material extra de 6º semestre»). Quedan 7 expedientes.
- [ ] Pendiente: guía de Neurología con los apuntes de Marcos (bóveda CASA) y la de Nefrología.

## 22 dic 2026 · Apuntes de 6º desde los temas de los exámenes
- [x] Guías nuevas: Neurología (10 temas, 54 subtemas, 131 tarjetas, 52 preguntas, 5 calculadoras) y Nefrología (9 temas, 32 subtemas, 89 tarjetas, 37 preguntas, 6 calculadoras).
- [x] Bloque «De tus exámenes †»: 6 temas en Obstetricia y 3 en Dermatología.
- [x] Conectadas al anaquel de 6º, buscador, tablas, Estudio, AMBOSS (108 términos), notas y Mi progreso. Los exámenes siguen como Material extra.
- [ ] Nefrología solo cubre el examen que hay (Parcial 2): faltan ERC, glomerulopatías a fondo y diálisis.

## 22 dic 2026 · Portada «Paisaje de Puebla»
- [x] 3 propuestas en maqueta; Marcos eligió el paisaje y pidió que se viera el Iztaccíhuatl (redibujado como la mujer dormida, con versión propia para el cel).
- [x] `tools-paisaje/`: portada Original nueva; la anterior queda como «Clásica» en Configuración.
- [x] «Hoy de un vistazo» con «Seguir donde me quedé», atajos, anillos por semestre y pantalla de carga con el trazo que se vuelve volcán.
- [x] Firmado, PR y artefacto.

## 22 dic 2026 · Racha, plan para hoy, nieve y temporadas
- [x] Racha con las últimas 12 semanas, Plan para hoy, nieve por avance del semestre con erupción al completarlo, temporadas.
- [x] «Seguir donde me quedé» llega al subtema en las 38 guías (`tools-dev/test-seguir.js`: 266 subtemas).

## 22 dic 2026 · Portada y actualización en el cel
- [x] La versión nueva llega sola al cel (sw.js, pwa.js); barra de arriba sin cortes de 320 a 480 px; el cielo llega hasta la hora del iPhone.

## 22 dic 2026 · Las otras portadas
- [x] Ascenso con relieve real, Monitor, Constelaciones, Hospital en isla, Juego con camino y Metro con tablero que ya no corta palabras.
- [x] Las 6 con «Seguir donde me quedé», «Plan para hoy» y % visto real; en inglés también.
- [x] Revisadas de 320 a 1920 px, modo oscuro, Reducir movimiento y sin datos guardados.

## 23 dic 2026 · Sin la universidad en textos visibles
- [x] Diccionario inglés, fuentes de guías, avisos al cel, ventana de la Mac y enlace de la clave sin la universidad; `tools-venta/revisar.py` lo vigila en cada PR.
- [x] También documentación, scripts, copia del artefacto y escudo viejo; `revisar.py` revisa todo el repo.

## 23 dic 2026 · Práctica por subtema (parte 1: 5º)
- [x] `tools-ligas/`: 2,890 tarjetas y 2,184 preguntas de 5º ligadas a 516 de sus 635 subtemas; botón «Practicar» en cada uno.
- [x] Las preguntas falladas vuelven espaciadas (1, 3, 7, 16, 35, 90 días) y «Subtemas por reforzar» en Repaso de hoy, con repaso mezclado.
- [x] Parte 2, 4º: 3,907 tarjetas y 422 preguntas en 433 de sus 476 subtemas.
- [x] Parte 3, 3º: 1,310 tarjetas y 224 preguntas en 260 de sus 293 subtemas, todas leídas una por una.
- [x] Partes 4 a 7: 1º (141 de 151 subtemas), 2º (122 de 130), 6º (431 de 460) y 7º (69 de 79); 2,633 tarjetas y 875 preguntas. Con esto quedan los 7 semestres.
- [x] 54 tarjetas falsas fuera de Estudio (colores, íconos e ids de imagen que `banco.js` tomaba como tarjetas).

## 23 dic 2026 · Pendientes de Anki revisadas
- [x] 277 tarjetas de depuración: 200 corregidas, 67 se quedan igual y 10 retiradas; otras 11 fuera de la lista se ajustaron por repetir el mismo error. Quedan 13,832 en Estudio normal.
- [x] 163 grupos repetidos: 18 confirmados y 145 descartados.
- [x] Todo se ve con su motivo en Estudio → Depuración → Revisión manual y en Tarjetas repetidas, y se puede deshacer una por una.

## 23 dic 2026 · Verificación médica, parte 1: Cardiología
- [x] 15 temas, 154 tarjetas y 80 preguntas revisados; 22 puntos corregidos o actualizados, con registro y fuentes en `docs/verificacion-medica.md`.

## 23 dic 2026 · Verificación médica, parte 2: Gastroenterología
- [x] 28 temas de la guía (y sus copias en Esófago y Hepatobiliar) contrastados; `tools-verificacion/patch_gastro.py`.
- [x] Las mismas correcciones en exámenes, simulacros, casos y simulador (`patch_gastro_extra.py`); `ids.py` conserva la depuración y las repetidas de las tarjetas que cambiaron.
- [x] Siguieron las demás materias (parte 3, abajo).

## 23 dic 2026 · Casos clínicos ENARM · MIR · USMLE
- [x] Página con práctica y simulacro cronometrado (`tools-casos-examen/`), sin peso extra en la portada: los casos se bajan al empezar.
- [x] Cardiología: 42 casos y 61 preguntas (ENARM 33, MIR 14, USMLE 14), con fuentes citadas y revisión cruzada con `verificacion-medica.md`.
- [x] Las otras 15 especialidades (Marcos: «Continúa y acaba»): 197 casos y 233 preguntas más; total 239 casos y 294 preguntas. Revisión médica por 3 revisores, cotejada con las fuentes.
- [ ] Ampliar las especialidades cortas (13 a 21 preguntas) si Marcos lo pide.

## 23 dic 2026 · Exámenes de Obstetricia: parciales 2 y 3
- [x] «Sin identificar» pasa a Parcial 2 con el número real de cada pregunta (55 de 60) y Parcial 3 nuevo (47 de 50). El avance guardado se pasa solo a los ids nuevos (`id_anterior` → `migrar()` en `examen.js`).
- [x] Guía de Obstetricia: 3 temas al final (Hodge y registro fetal; placentación, amenorrea y adolescente; repaso del tercer parcial). Quedan 25 temas y 173 subtemas.
- [ ] Faltan en el banco: parcial 2, preguntas 14, 31, 32, 34 y 35; parcial 3, preguntas 13, 30 y 35.

## 23 dic 2026 · Verificación médica, parte 3: todas las demás materias
- [x] Farmacología (`patch_farmaco.py`), 4º, 5º, Infectología y Salud Pública (`patch_general.py`), y Dermatología, Obstetricia, Microbiología y Fisiología Clínica en su fuente. Registro en `verificacion-medica.md`.
- [x] Respuestas «por confirmar» (27 dic): 38 de 55 resueltas, 17 siguen abiertas (lista en `verificacion-medica.md`).
- [ ] Nefrología espera a Marcos. Las tarjetas de Anki no se han revisado una por una.

## 23 dic 2026 · Banco de imágenes
- [x] `tools-imagenes/` → `site/x/imagenes/`: 77 preguntas con imagen (17 ECG, 22 radiografía y tomografía, 21 dermatología, 17 histología). Todas las imágenes CC BY, con crédito al contestar.
- [x] Estudio → Modo examen, Otros materiales, Mi progreso y sincronización entre aparatos. `node tools-imagenes/test.js` corre en cada PR.

## 2026-12-23 · Entrenador de simulacros según tus fallos
- [x] 171 preguntas nuevas (117 casos): ENARM 280 (un examen completo), MIR 105 (medio), USMLE 80 (4 bloques). Revisadas por 3 agentes y corregidas.
- [x] Simulacro de hasta 280 con pausa, reparto parejo o por debilidad, y aciertos por especialidad.
- [x] Plan de hoy con repaso espaciado, temas flojos (guía y tarjetas), casos nuevos y simulacro semanal; renglón en «Plan para hoy».
- [x] Fusionado (PR 166) y en el artefacto «Repositorio principal».
- [ ] Faltan 105 preguntas para un MIR completo y más bloques de USMLE.
- [ ] 126 casos sin guía en la app (la materia o el tema todavía no existe).

## 2026-12-23 · Estudio menos cargado
- [x] Tarjetas abre con «qué estudiar hoy» y un botón; las materias van en mosaico por semestre, cada una con su dibujo. Examen, Contador y Notas muestran solo lo principal; los ajustes van plegados.
- [x] Estadísticas, depuradas y repetidas pasan a «Más». El entrenador abre con el plan y muestra solo el paso que sigue.
- [ ] Marcos revisa cómo se ve.

## 23 dic 2026 · Algoritmos
- [x] `tools-algoritmos/` → `site/algoritmos.js`: 25 algoritmos y 138 rutas en 10 especialidades, con porqué, corte exacto y fuente en cada paso, y notas de ENARM, MIR y USMLE.
- [x] Conectado a portada, guías, «Plan para hoy», entrenador, Mi progreso y sincronización. Prueba en cada PR.
- [ ] Marcos revisa cómo se ve y qué algoritmos faltan.
- [ ] La revisión médica la hicieron agentes; falta la de un médico.

## 23 dic 2026 · Modo guardia
- [x] `tools-guardia/` → `site/guardia.js`: 15 motivos con datos de alarma, preguntas, estudios, dosis (calculadora por peso) y nota de ingreso según la NOM-004.
- [x] Atajo en la portada, sin internet, inglés en la interfaz y prueba en cada PR.
- [ ] Falta que un médico revise las dosis. Las revisaron agentes contra fuentes públicas.
- [x] Pediatría y más urgencias: ver la ampliación del 24 dic.

## 24 dic 2026 · Modo guardia, ampliación
- [x] De 15 a 59 motivos: 42 de adulto, 7 de gineco-obstetricia y 10 de pediatría, con grupos y secciones en la pantalla de inicio.
- [x] Escalas y mapas de algoritmos se abren dentro de la hoja; el resultado de la escala puede pasar a la nota.
- [x] «Lo de tu hospital» por motivo y «Mi formato de nota», guardados en el aparato y sincronizados.
- [x] La nota se llena con alarmas, respuestas, signos vitales, estudios, sospechas y fármacos marcados.
- [x] Dosis mínima (piso) en los cálculos por kilo.
- [ ] Falta que un médico revise las dosis. Las revisaron agentes contra fuentes públicas.
- [ ] Sin dosis a propósito, por no confirmarla en una fuente abierta: ácido acetilsalicílico en Kawasaki, adrenalina de 1 mg/mL nebulizada en crup, vasopresores en pediatría, dosis inicial de lactulosa y etanol en metanol.

## 24 dic 2026 · Pendientes del equipo
- [x] Lista compartida de la guardia: cama, qué hacer, hora, urgente, quién la toma, hecho con resultado. Link o QR, sin cuenta ni app.
- [x] Entrega de guardia por cama para copiar y lista por persona para WhatsApp.
- [x] En la app: mandar lo marcado en un motivo a los pendientes y abrir la hoja desde cada tarea.
- [x] Pruebas con cuatro celulares simulados y 35 % de fallas de red: los cuatro terminan con la misma lista.
- [ ] Probarlo en celulares reales durante una guardia.

## 24 dic 2026 · Pendientes del equipo: diseño nuevo y marcador
- [x] Encabezado con el pulso del turno (un latido por cada pendiente hecho), placa de cama, agregar en un renglón, «Primero» (urgente o atrasado) y «Después».
- [x] Pestaña «Marcador»: podio, puntos, premios, último lugar «paga el café», imagen y texto para el grupo, «No jugar». Resultados finales iguales en todos los aparatos.

## 24 dic 2026 · Electrocardiograma de la guardia
- [x] El trazo es una línea de tiempo con horas: avanza hasta la hora actual y late cuando se marca hecho un pendiente. Franja en los 60 minutos más pesados. En Marcador, un trazo por persona con el tiempo desde su último latido. También en resultados e imagen.
- [x] Pedido de Marcos: sin trazos por persona ni la palabra «latidos». Al tocar la gráfica sale quién hizo el pendiente, qué fue, la hora y la cama; con flechas se pasa al de al lado. En los resultados finales solo queda hora y persona.
- [x] Cuadro de tres estados (vacío, mitad en diagonal, lleno) en Pendientes, Entrega, lista para WhatsApp y «Pedir» de cada motivo; filtro «Falta resultado».

## 24 dic 2026 · Resultados en la carpeta de cada quien
- [x] Subir foto o PDF desde un pendiente a la carpeta propia (Google Drive u otro lugar), sin guardar nada en la app. Acomodo por paciente predeterminado y editable. Pruebas con un Google simulado.
- [ ] Activar Google Drive: falta crear el cliente de Google y poner sus dos claves en Vercel (pasos en `tools-guardia/equipo/LEEME.md`).
- [x] «Terminar guardia» a la vista al final de las tres pestañas, con confirmación que avisa cuántos pendientes quedan (antes estaba en Marcador → Más).

## 24 dic 2026 · Comunidad por materia (versión de prueba)
- [x] `tools-comunidad/`: página aparte con práctica, reto en vivo, liga semanal, fallas del grupo, apuntes y tarjetas propias. Gastroenterología, gente inventada.
- [x] Traer tarjetas de Gizmo, Anki, Quizlet, Knowt, RemNote, Brainscape, Kahoot y Excel o Sheets, revisarlas y descargarlas.
- [x] Reto completo con cinco celulares simulados contra la base real; seis importaciones de principio a fin.
- [ ] Ponerla en línea solo para Marcos (falta su cuenta gratis de Supabase). Nadie invitado.
- [x] Lectura de Gizmo probada con dos mazos públicos reales: 57 tarjetas y 180 frases, todas completas.
- [x] Reto sincronizado por hora del servidor: cinco celulares simulados muestran las opciones con menos de 50 ms de diferencia, también con red mala (retrasos de hasta 1.1 s y 14 % de llamadas cortadas), sin perder respuestas.
- [x] Diseño nuevo del reto, inicio y práctica: efectos, reacciones, tabla con rebases y podio por pasos.
- [ ] Probar un reporte real de Kahoot (el de prueba se armó imitando el formato) y el reto en teléfonos reales.
- [ ] Que un médico revise las 690 preguntas, sobre todo las 55 con dosis, antes de invitar a alguien.

## 24 dic 2026 · Comunidad en línea (prueba solo para Marcos)
- [x] Base en el Supabase de Marcos: 11 tablas cerradas y 53 funciones, comparadas por huella con `base.sql`; 28 temas y 690 preguntas.
- [x] Página en Vercel (`comunidad-medicina`), configurada al publicar por `web/armar.mjs`. Sin conexión a Git: hay que publicarla a mano.
- [x] Partida completa contra la base real con cinco celulares simulados (25 de 25 respuestas; opciones con 19 a 121 ms de diferencia, 177 ms por consulta) y sonda de seguridad sin fallas.
- [ ] Probar en teléfonos reales. Revisión médica de las preguntas antes de invitar a alguien.

## 25 dic 2026 · Comunidad: rivales, personaje, niveles y bancos propios
- [x] Rivales automáticos («Jugar ahora», 1 a 4, tres dificultades), siempre marcados como «Automático».
- [x] Personaje con gorro, cara, cuello y fondo; 10 niveles que abren piezas.
- [x] Bancos propios: privados, para quien elija, por link o públicos con buscador; reportes y retiro.
- [x] 110 pruebas y ensayo de la actualización en una copia con datos: mismas cuentas antes y después.
- [ ] Marcos pega la actualización en su Supabase; luego se publica la página y se juega una partida real.

## 25 dic 2026 · Comunidad: dentro de la app, 3D, música, maldades y fluidez
- [x] El juego es sección de la app personal (`tools-comunidad/integra.py` → `site/comunidad/`, botones «Jugar» y «Jugar en vivo»). Comparte base con la página suelta.
- [x] 12 personajes y 26 piezas en 3D con tres gestos, dibujos de colecciones y de cartas (`tools-comunidad/personajes/`).
- [x] Música original en tres piezas; botón de música, solo efectos o nada.
- [x] Reto más fluido: sin capas gigantes animadas, reloj animado por el navegador y una vuelta menos a la base por respuesta.
- [x] Biblioteca con buscador y colecciones en lugar de la lista larga de temas; barra de abajo.
- [x] Sin zoom ni arrastre a los lados en el juego y en la app personal (solo las imágenes se amplían).
- [x] Maldades, cartas y apuestas: base, pantallas y pruebas. Migración `20261225050000_comunidad_maldades.sql`.
- [x] Marcos aplicó esa migración el 24 dic en la noche: 84 funciones. Probado un reto completo contra la base real, con cartas y apuesta.
- [x] `tools-comunidad/CONECTAR.md`: leyenda para que la otra app sepa a qué base conectarse.
- [ ] Probar en teléfonos reales; reporte real de Kahoot; revisión médica de las 690 preguntas antes de invitar.

## 26 dic 2026 · Menú «Más»
- [x] `tools-menu/`: de 10 botones arriba a 3; la barra fija también. En tableta los botones ya no se salen de la pantalla ni tapan el sello.

## 27 dic 2026 · Volcanes más grandes en la portada
- [x] Relieve de computadora redibujado (2400 × 790) con el Izta completo; la portada llena la ventana. El cel no cambia.
- [x] Noche con Vía Láctea y erupción nueva (columna de ceniza, fuente de lava, brasas y coladas).

## 28 dic 2026 · Datos guardados más seguros
- [x] Datos guardados e importados siempre se pintan como texto o número (portada, Estudio, Progreso, tarjetas y guías).
- [x] `tools-seguridad/patch_politica.py`: política de contenido en todas las páginas, revisada en cada PR.
- [x] Pasado al artefacto «Repositorio principal».
- [x] `tools-seguridad/patch_datos.py`: exámenes y simulador de 5º y `respaldo.js` limpian lo guardado al leerlo.
- [ ] Pasar ese segundo cambio al artefacto cuando se fusione.

## 28 dic 2026 · Recargar sin parar no agota la guardia
- [x] Revisado: GitHub Pages y Actions, Vercel Hobby y Supabase Free no cobran por pasarse; cortan el servicio. Lo más frágil era el cupo de Vercel Blob de Pendientes del equipo.
- [x] Recargar respeta el ritmo de consulta (40 recargas en 22 s: de 40 lecturas a 3) y el servidor frena por minuto, por día y por intento de crear.
- [x] Marcos aprobó cerrar al público `carrera-de-medicina` en Vercel: ya pide su cuenta (Vercel Authentication en todas las publicaciones).
- [ ] Marcos crea en el panel de Vercel la regla de límite de `guardia-equipo` (300 por minuto a `/api/`): el conector no tiene permiso.

## 28 dic 2026 · Un paisaje por cada estado
- [x] Marcos aprobó la lista («va, ármalos igual de bonitos que el de Puebla»). 31 escenas nuevas en `tools-paisaje/estados/` (Puebla no cambia y sigue siendo la predeterminada).
- [x] Selector «Estado del paisaje» en Configuración → Portada (diseño Original).
- [ ] El artefacto «Repositorio principal» no los lleva: ya está en su tope de 512 archivos.

## 28 dic 2026 · Avisos al cel sin cron-job.org
- [x] Copiado de Fitness: reloj en Supabase, cola y función `med-avisos` (`tools-avisos/`, guía `docs/avisos.md`). 16 pruebas de base y 45 del cel.
- [ ] Marcos pega el SQL en Supabase, se fusiona, toca «Activar avisos» y se confirma el aviso de prueba.
- [ ] Después: borrar `avisos.yml`, `tools-push/` y el trabajo de cron-job.org.
