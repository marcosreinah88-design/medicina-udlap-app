# Decisiones

- 2026-12-11 · Calculadoras: una sola fuente declarativa (`tools-calc/defs/*.js`, esquema en `tools-calc/ESQUEMA.md`).
  El mismo `site/calculadoras.js` sirve para la sección del hub (ruta `#calculadoras`, `#calculadoras~<id>`) y para la
  ventana que se abre dentro de una guía, así la guía no navega fuera del tema.
- 2026-12-11 · Conexión con los temas: el botón «Calcular» se engancha en `tools-amboss/amboss.src.js` (mismo lugar que
  «Mi nota» y «Escuchar»), con una tabla `página|tema › subtema → [ids]` que arma `tools-calc/build.py`.
- 2026-12-11 · reflect: test-runner (cortes inclusivos en `rangos`), explore (sin subtemas de casos), code-review (validar rangos), por los fallos anotados en issues.md.

- 11 dic 2026: el arte de Cardiología, Gastro y Obstetricia y el mapa del cuerpo los redibujó el orquestador; los dibujos de los workers Haiku no daban la calidad que pidió Marcos. La maquetación también la hizo el orquestador (contexto completo del motor).

## 12 dic 2026 · Idioma ES/EN por diccionario en vivo
- Se traduce en el navegador (nodos de texto) con un diccionario en vez de tocar cada script: el hub se arma con decenas de parches y así no hay que mantener dos versiones. Contenido (guías, tarjetas, preguntas) sigue en español, como pidió Marcos. Español predeterminado.

## 13 dic 2026 · Edición de venta separada de la personal
- Marcos quiere vender la app (mensualidad, primero a compañeros de su carrera). Su edición personal (`site/`) se queda como está, con CTO, AnKing y Dr. Leal.
- La edición de venta se ARMA desde `site/` con `tools-venta/armar.py` y se guarda fuera del repo (contenido privado; código abierto). Paso 1: quitar todo lo que la asocia a su universidad (nombre, escudo, colores, lema, calendario escolar). Se eligió un script en vez de editar `site/` para no tocar la app que ya usa ni tener que firmar.
- 13 dic 2026 (después): Marcos pidió quitar la universidad también de su app personal. Se aplica con `armar.py site --personal`, que conserva las llaves internas (gist, sal de cifrado) para no romper la sincronización ni AnKing/Leal. No se renombra el repo ni la URL de Pages (rompería las actualizaciones de la Mac).
- 13 dic 2026 (más tarde): Marcos pidió conservar la paleta verde #00573c y naranja #f26b21 en su app; solo se quitan escudo y textos de la universidad. Opción `--colores-originales`.

## 22 dic 2026 · Bancos de exámenes sin contraseña
- Primero salieron cifrados con la clave de AnKing. Marcos pidió quitarla el mismo día: las preguntas son propias y no son material sensible, aunque el repo sea público. Van en claro en `site/s6/examenes/*.json`.
- La fuente (project-files/bancos) sigue fuera del repo porque trae calificaciones y notas de origen. `build.py` se detiene si algo de eso aparece en la salida.
- Las fotos se recortan a la lesión o al trazo (sin caras ni nombres). Las preguntas sin clave se muestran, pero no se califican.
- Edición de venta: quitar los bancos antes de armarla (contenido de terceros).
- **Expediente = materia.** Exámenes, bancos, simuladores y demás van como material extra dentro de su materia, nunca como expediente aparte (Marcos, 22 dic 2026).

## 22 dic 2026 · Guías escritas desde los exámenes
- Marcos pidió armar los apuntes de cada materia con los temas de sus exámenes, en el formato de Gastro. El contenido se escribió desde guías públicas (citadas en cada tema) y se marca como complemento; no se copió de CTO ni de otros manuales.
- Donde la clave del banco no coincide con la guía vigente, la guía dice las dos: lo que calificaron y lo que se recomienda hoy.
- Se quitó la página provisional «materia sin guía» de `tools-bancos/`.

## 22 dic 2026 · Logo personal MR
- Marcos eligió el escudo donde la serpiente forma la R (sello con su nombre y lema «Disco ut curem»). Dibujo original, sin elementos de ningún escudo universitario.
- En chico (encabezado, pie, íconos) va solo el escudo, porque el sello no se lee. Fuente: `tools-venta/generar_logo.py`.

## 22 dic 2026 · Portada Original = Paisaje de Puebla
- Marcos la eligió entre 3 (las otras: trazos de ECG y volcán con corazón, en project-files/portada-propuestas). La anterior no se borra: es la opción «Clásica».
- El relieve se calcula aparte y se guarda como imagen (8 archivos, menos de 300 KB en total): dibujarlo en el cel cada vez gastaría batería.
- «Seguir donde me quedé» va por la llave del subtema y no por el buscador, porque títulos como «Tratamiento» se repiten entre temas.

## 22 dic 2026 · Plan para hoy sin datos propios
- El plan se calcula cada vez con lo que ya guarda la app; así no hay otra lista que sincronizar ni que se atrase. En la portada sustituye a la tira «Repaso de hoy».
- La nieve parte de donde siempre ha estado (0 %) y baja hasta el pie de los volcanes (100 %); nunca se quita.

## 22 dic 2026 · Las otras portadas usan los mismos datos que la Original
- Racha, plan, última lección y % visto salen de `Progreso` y `Paisaje`, no de cuentas propias de cada portada. Los temas marcados a mano se suman a los subtemas vistos hoy.
- La alarma del Monitor solo suena por algo real: examen en 3 días o menos, o el pendiente más urgente.
- 23 dic 2026: Marcos pidió otra vez quitar todo lo de la universidad, «solo textos visibles». Ya casi no quedaba en `site/`: el diccionario inglés la había vuelto a meter al rearmarse desde `tools-i18n/en.tsv`. Se limpiaron las fuentes y `tools-venta/revisar.py` corre en cada PR. Se quedan: nombre del repo y URL de Pages, nombre de la app de Mac ya instalada (`productName`: de él depende la carpeta de datos) y las llaves internas de sincronización y cifrado.
- 23 dic 2026 (después): Marcos pidió limpiar también el resto del repo (documentación, scripts, copia del artefacto) sin romper la app. `armar.py` perdió la tabla de reemplazos (ya no hay nada que reemplazar) y `revisar.py` revisa todo el repo.

## 23 dic 2026 · Velocidad en el cel
- Se midió con un cel simulado (CPU 4 veces más lenta). Lo que trababa: `anim.js` revisaba todos los elementos de la guía alternando medir y cambiar clases, el comparador de tarjetas se preparaba al abrir la app sin que nadie lo pidiera, y la portada repintaba sin parar.
- No se usó `content-visibility` en los temas: solo ganaba cerca de 15 % y puede desviar los saltos a un subtema.

## 23 dic 2026 · Datos del cel en IndexedDB, sin mover los historiales
- La base de la sincronización pasa a IndexedDB: era una copia completa de todo y ocupaba la mitad de localStorage. Los historiales se quedan en localStorage porque decenas de páginas los leen directo; hoy pesan unos 60 KB.
- La base lleva una marca en localStorage. Sin ella, un localStorage vacío con la base viva se leería como «borré todo» y se borraría también en la Mac.
- Si el iPhone borra todos los datos de la app, IndexedDB se va también: ahí lo que salva es la sincronización o un respaldo descargado.
## 23 dic 2026 · Ligas por subtema
- Las ligas van en un archivo aparte con ids, sin repetir textos ni tocar el banco. La práctica usa el mismo avance que Estudio: no hay otra lista que sincronizar.
- Los casos cuya respuesta nombra el tema no salen al practicar ese subtema; solo en el repaso mezclado, con el tema oculto.
- Fallar una pregunta no mueve las fechas de las tarjetas: marca el subtema «Por reforzar».

## 23 dic 2026 · Revisión de pendientes de Anki como decisión por defecto
- Marcos pidió que las decidiéramos nosotros. Van en los datos del sitio y no en su almacenamiento: así no se escribe nada en sus aparatos, su decisión siempre gana y cada una se regresa con «Volver a revisar».
- Una tarjeta corta no se fusiona en una lista larga si el dato ya lo pregunta otra. Lo corregido con guías lleva † y, si cambia una cifra de sus apuntes, casi siempre dice también la suya.
- Dos tarjetas son repetidas solo si contestar una contesta por completo la otra.

## 23 dic 2026 · Banco ENARM/MIR/USMLE
- Página propia y no dentro de `estudio.js`: así no pesa en el cel y un archivo por especialidad se baja solo al usarse.
- Ritmo del simulacro según cada examen: ENARM 280 preguntas en 5 h, MIR 210 en 4 h 30 min (+3/−1), USMLE bloques de 20 en 30 min (vigente desde mayo de 2026). ENARM y MIR con 4 opciones, USMLE con 5.
- Los casos USMLE van en español; dos casos ENARM van en inglés porque el examen trae 30 preguntas en inglés.
- El contenido médico lo escribió el orquestador; el reviewer (Haiku) marcó como error que el soplo de la CIV aumente con la poscarga, y es correcto: se dejó.

## 23 dic 2026 · Exámenes calificados sin decir cómo le fue
- La fuente trae qué contestó Marcos y qué salió mal. Al repo solo salen la clave, de dónde sale y por qué las otras opciones no van: registros `N` (nota) y `C` (confianza) de `extras.txt`, y `build.py` se detiene si aparece «0/1», «1/1» o «salió mal».
- Donde la clave no coincide con la evidencia (betametasona y enterocolitis) se califica con la clave y se explica la diferencia.

## 23 dic 2026 · Banco de imágenes
- Las imágenes salen solo del depósito abierto de PMC con licencia CC BY/CC0, comprobada por artículo. Aunque el artículo sea abierto, no se usan las figuras que el pie atribuye a terceros.
- Al sincronizar, si los dos aparatos contestaron la misma pregunta gana la respuesta más reciente completa, no la suma.

## 23 dic 2026 · Entrenador de simulacros
- Se amplió el banco de casos en vez de hacer una página aparte: mismo avance, mismos ids, y el artefacto ya no admite archivos nuevos.
- El plan se fija una vez al día para que no cambie mientras se contesta. Los temas flojos se ocultan hasta terminar el repaso, porque el nombre del tema da la respuesta.
- El simulacro a medias no se sincroniza: dos aparatos con el mismo reloj se pisarían.
- Cada caso guarda la llave del subtema (no su posición), así una guía puede crecer sin romper los enlaces; `test.js` avisa si la llave ya no existe.
- 2026-12-23 · reflect: la skill frontend pide probar las páginas dentro del hub (tema oscuro y parpadeo), por los fallos del entrenador anotados en issues.md.

## 23 dic 2026 · Estudio menos cargado
- Regla de la página: una acción principal por pantalla; lo secundario va plegado o en «Más». No se quitó ninguna función.
- Los dibujos por materia viven en `tools-estudio/arte-materias.js` y `arte.py` los copia a `estudio.js` y `casos.js` (el artefacto no admite archivos nuevos).
- «Hoy» sugiere, en este orden: la materia del examen en los próximos 14 días, la última estudiada, la que tiene más repasos y la más grande del semestre.

## 23 dic 2026 · Vercel sin copias de prueba
- El proyecto de Vercel `carrera-de-medicina` ya no publica ramas ni PR (opción `previewDeploymentsDisabled` del proyecto, no hay `vercel.json`): solo `main`. Cada publicación guarda una copia completa de `site/` y el plan gratis tiene 10 GB.
- Para ver un cambio antes de fusionarlo: abrir `site/index.html` con Playwright.

## 23 dic 2026 · Algoritmos
- Es una sección de la app y no una página suelta: un solo archivo (`algoritmos.js`) que se baja al abrirla, para no hacer lenta la portada y porque el artefacto casi no admite archivos.
- Cada algoritmo es un árbol sin caminos que se junten, con una ruta (paciente) por final. Así la miniatura es el árbol real y cada rama se ilumina con su ruta.
- Una ruta está dominada solo si el último intento fue sin fallos. El nombre de la ruta (el diagnóstico) queda oculto hasta terminarla.
- Al reconstruir se ven los textos de las ramas a propósito: son la pista para ubicar el paso tapado.
- Donde las guías difieren (puerta-aguja, curva de glucosa, zona discriminatoria) el paso muestra ambas cifras o lo dice en «En tu examen».
- El reviewer (Haiku) marcó como error cifras que sí están en la guía vigente (200 J en fibrilación auricular, SpO2 90-98 % posparo, osmolalidad efectiva mayor de 300, 1 h de observación en anafilaxia leve): se dejaron. Se corrigieron huecos reales (60-99 latidos en el neonato, IIb de Forrest, *Listeria* sin tomografía, gravedad con CURB-65 bajo).

## 23 dic 2026 · Modo guardia
- La nota solo incluye lo que se contestó: lo que no se preguntó no aparece como «Niega».
- Las respuestas viven en `sessionStorage` y nunca se sincronizan: aunque no lleven nombre, son datos de un paciente. La app no pide nombre ni expediente.
- El cálculo por peso solo sale en dosis que de verdad van por kilo, con su tope. Paracetamol no lo lleva porque desde 50 kg la dosis es fija.
- Donde las fuentes difieren (vitamina K en sangrado digestivo, anti-D antes de la semana 12) la hoja dice ambas cosas y manda a decidir con el adscrito.
- Neutropenia febril no lleva fármaco: la dosis no se pudo confirmar en una guía abierta.

## 24 dic 2026 · Modo guardia, ampliación
- Marcos pidió las cuatro mejoras («Has todos»). Pediatría entra con peso de 0.5 a 80 kg y toda dosis por kilo lleva cálculo.
- Las notas del hospital se guardan y sincronizan porque no son de un paciente; lo que se marca sigue solo en `sessionStorage`.
- Regla de contenido: una dosis que no se vio en una página abierta no se escribe; se cambia por otro fármaco o se manda al protocolo del hospital.
- Alacrán: las fuentes mexicanas difieren en el número de frascos. Se pone la GPC y se avisa que Puebla y Veracruz usan otros.

## 24 dic 2026 · Pendientes del equipo
- Servidor propio en Vercel (función + Blob privado) y no ntfy.sh, que bloquea publicar desde páginas ajenas. Upstash da más cupo gratis, pero pide que Marcos acepte términos; queda como plan B si se llega al límite.
- Todo va cifrado con una llave que viaja solo en el link, después de `#`. El servidor no puede leer la lista.
- Límite gratis de Blob al mes: 10 000 lecturas y 2 000 escrituras; pasarse lo apaga 30 días. Por eso la consulta baja de 8 s a 5 min cuando nadie toca la pantalla.
- Solo número de cama, nunca nombres. La lista no entra a la sincronización Mac↔cel ni al respaldo.

## 24 dic 2026 · Marcador de guardia
- Los puntos premian terminar, cumplir la hora y anotar el resultado; agregar tareas no da puntos, para que nadie las invente. El último lugar es en broma («paga el café») y cada quien puede no jugar. La pantalla dice que no mide la calidad de la atención.

## 24 dic 2026 · Cuadro de pendientes
- Tres estados, como en papel: vacío, mitad en diagonal (ya se mandó, falta el resultado) y lleno. Se guarda en un campo nuevo (`s`) y `x` conserva su significado, así las guardias abiertas y las versiones anteriores siguen sirviendo. `s` solo se escribe al mandar, porque una lista llena está cerca del tope de 120 000 caracteres.
- Tocar un pico de la gráfica dice de quién es y qué fue. En pantalla se dice «pendientes», nunca «latidos», y no hay desglose por persona (pedido de Marcos).

## 24 dic 2026 · Carpeta de resultados
- Drive con permiso `drive.file` y no carpeta compartida del equipo: cada quien es dueño de lo suyo y la app no ve el resto de su Drive. El secreto de Google vive en Vercel; se descartó el flujo sin servidor porque Google ya no lo recomienda y pediría entrar cada hora.
- Alternativa para quien no quiera Drive: el menú de compartir del celular. En iPhone una página no puede crear carpetas en Archivos.

## 24 dic 2026 · Comunidad por materia
- Va aparte de la app personal: sin AnKing, Dr. Leal, CTO, exámenes ni modo guardia. Marcos eligió «Solo material propio»: con el grupo se comparte solo lo propio y con fuente; las tarjetas traídas de otras apps quedan privadas.
- La página solo llama funciones de la base; ninguna tabla se puede leer directo. El porcentaje del grupo sale con 5 personas o más y nadie, ni el administrador, ve las respuestas de otra persona.
- Los archivos de otras apps se leen en el aparato y no se suben.
- Reto: todo cambia por la hora del servidor, no por la llegada de la red. Se manda la pregunta 2.4 s antes de abrir las opciones para que un celular lento alcance a los demás. Sin canal en tiempo real: con consultas cortas basta y no gasta conexiones del plan gratis.
- Aceptado: si dos grupos usan la misma pregunta de la guía, alguien del otro grupo puede ver su respuesta en práctica durante el reto. Bloquearla para todos dejaría que un grupo estorbe a otro.
- En línea: la dirección y la clave pública de Supabase viven en las variables de Vercel. `web/armar.mjs` rechaza cualquier clave que no empiece con `sb_publishable_`.
- `base.sql` sigue siendo la fuente; `supabase/migrations/` es lo aplicado. Una prueba exige que las dos dejen la misma base.
- Las preguntas se cargaron con una función de un solo uso que pide un código y se borra al terminar, en lugar de pasar 344 KB por el editor.

## 25 dic 2026 · Comunidad: rivales y bancos
- Los rivales automáticos no son personas en la base: viven dentro del reto. Así no ensucian liga ni fallas del grupo, y siempre se dice que son automáticos.
- El nivel se calcula con la experiencia y no se guarda; la base valida las piezas del personaje.
- Bancos: nacen privados. Compartir pide declarar que es material propio y poner la fuente. Con 3 reportes se retiran solos. Dan pocos puntos para que nadie suba en la liga con preguntas a la medida.
- La base se actualiza antes que la página: la página nueva necesita las funciones nuevas.

## 25 dic 2026 · Comunidad: dentro de la app, maldades y personajes
- Marcos quiere el juego dentro de su app personal, que es la completa y no se vende. Se copia a `site/comunidad/` con su propia política de seguridad; el resto de la app sigue sin poder hablar con la base.
- Una sola base para la app personal y la página suelta: así juegan todos juntos aunque entren por lados distintos.
- Las maldades solo estorban unos segundos y se quitan con el dedo. No cambian la respuesta ni quitan puntos, para que gane quien sabe. La apuesta es la única que baja puntos, y la decide cada quien.
- La app de venta se conecta a esta misma base; `tools-comunidad/CONECTAR.md` lo explica a quien copie el código. La base solo se cambia desde este repo.
- La carta y el azar salen del servidor. Lo que le van a echar a alguien no viaja hasta que empieza la pregunta.
- Personajes en capas de imagen en lugar de dibujo SVG: se ven mejor y cuestan menos al celular que una figura con cientos de trazos.
- Música escrita y sintetizada por nosotros: sin archivos de audio, sin licencias y sin parecerse a la de otra app.

## 26 dic 2026 · Sello sin nombre
- Marcos sintió que «Marcos Reinah» y «Medicina» estaban de más en el sello. Eligió «Scientia et ars · MMXXVI» en letras chicas, con el aro más angosto y el escudo 12 % más grande. Los íconos no cambian: solo llevan el escudo.
- `img/logo.jpg` sube a 600 px para que las letras chicas se vean nítidas; en la pantalla de carga va incrustado a 300 px.

## 26 dic 2026 · Menos botones arriba
- Marcos vio la portada saturada de botones. Arriba quedan Calendario, Estudio y «Más»; lo demás va en el menú. Un botón nuevo entra al menú, no a la fila.

## 28 dic 2026 · Cupos gratis
- Los cinco proyectos de Vercel comparten un solo cupo (100 GB y 1 millón de peticiones al mes). Quedarse en planes gratis es el freno contra cobros: antes de pasar a uno de pago hay que poner tope de gasto.
- Los topes de `nucleo.js` viven en la memoria de cada instancia: alargan de minutos a días lo que tarda un abusador en agotar Blob, no lo impiden. Se dejaron por encima del uso de una guardia pesada para no frenar a un hospital que sale por una sola IP.

## 28 dic 2026 · Paisajes por estado
- El estado se elige a mano en Configuración (`carrera-portada-estado`, se sincroniza; vacío = Puebla). No se usa la ubicación: pediría permiso y cambiaría la portada sin avisar.
- Cada estado es una imagen con las 4 horas apiladas, una para compu y otra para cel: 62 archivos en vez de 248 y solo se carga la elegida. En el cel bajan después de la portada, con las guías (`basic` en `pwa/sw.js`).
- Los letreros llevan lugar y estado, sin alturas ni cifras, porque no se verificaron. La nieve de avance y las erupciones quedan solo en Puebla (Colima sí tiene humo y erupción).

- 28 dic 2026 · Avisos al cel: se deja cron-job.org (dejó de disparar el 17 dic sin avisar) y se usa el mismo mecanismo que Fitness, un reloj dentro de Supabase. El texto del aviso no sube: solo la hora y un código. Sin usuarios anónimos: cada cel tiene un secreto al azar y la base guarda su huella.
