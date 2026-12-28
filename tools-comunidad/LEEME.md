# Comunidad por materia (versión de prueba)

> **¿Vas a llevar este juego a otra app?** Lee primero [CONECTAR.md](CONECTAR.md): a qué base se conecta, los pasos y lo que no hay que copiar.

Página aparte de la app personal: práctica, fallas del grupo por tema, apuntes y preguntas de los compañeros, y tarjetas traídas de Gizmo. No lleva AnKing, Dr. Leal, CTO, exámenes ni el modo guardia. Plan aprobado por Marcos el 24 dic 2026; nadie está invitado todavía.

| Archivo | Qué es |
|---|---|
| `base.sql` | Tablas, permisos y funciones. Se corre una vez en Postgres 15 o más (Supabase). Idempotente. |
| `semilla.py` | Saca de `site/estudio-banco.json` las preguntas de la guía `gastro` (solo ese grupo, nunca los exámenes) y escribe `semilla.sql` (no se sube al repo). |
| `local.mjs` | Servidor de prueba: sirve `web/` y contesta `/rest/v1/rpc/<función>` con un Postgres local por `psql`. Sin dependencias. |
| `web/datos.js` | Cliente. Expone `ComunidadDatos`. |
| `web/gizmo.js` | Convierte texto o PDF en tarjetas. Expone `ComunidadGizmo`. |
| `web/pantallas.js`, `web/comunidad.css`, `web/index.html` | Pantallas. |
| `web/importar.js` | Lee archivos de otras apps (Anki, Excel, CSV, PDF, texto). Expone `ComunidadImportar`; usa `gizmo.js` para PDF y texto. |
| `web/reto.js`, `web/reto.css` | Reto en vivo: sala, cuenta, pregunta, resultado y podio. |
| `web/reloj.js` | Hora compartida con el servidor. Expone `ComunidadReloj`. |
| `web/efectos.js` | Partículas, sonidos (hechos en el aparato, sin archivos) y vibración. Expone `ComunidadEfectos`; con «Reducir movimiento» no dibuja nada. |
| `web/personaje.js` | Piezas del personaje (gorros, caras, cuellos, fondos) y los 10 niveles que las abren. Expone `ComunidadPersonaje`. |
| `web/editor.js` | Pantalla para armar el personaje, barra de nivel y aviso de nivel nuevo. Expone `ComunidadEditor`. |
| `web/bancos.js` | Bancos de preguntas propios: crear, traer, compartir, buscar y jugar. Expone `ComunidadBancos`. |
| `web/vendor/` | pdf.js (Apache 2.0), solo se baja al elegir un PDF. |
| `test-base.mjs`, `test-juego.mjs`, `test-migraciones.mjs`, `test-gizmo.mjs`, `test-importar.mjs`, `test-reloj.mjs` | Pruebas. |

## Privacidad
- Se guarda apodo, respuestas, aportes y tarjetas. Nunca nombre, correo ni teléfono.
- Se entra con el link del grupo (`#g=<invitación>`) y un apodo. La base devuelve un **código personal** que sirve para entrar en otro aparato; la base solo guarda su SHA-256.
- Tablas con RLS activa y sin políticas, y sin permisos para `anon`, `authenticated` ni `public`. Lo único que se puede llamar son las funciones de abajo. Las auxiliares (`c_falla`, `c_codigo`, `c_hash`…) no tienen EXECUTE para `anon`, `authenticated` ni `public`, aunque Supabase lo da por defecto en funciones nuevas; `base.sql` lo quita de forma explícita.
- El porcentaje del grupo sale solo si contestaron **5 personas o más** en ese tema. Antes de eso la función devuelve `null`; el número real nunca viaja.
- Nadie, tampoco quien administra, recibe las respuestas de otra persona.
- Las tarjetas son privadas. Compartir una crea un aporte.

## Funciones
Índices base 0: `opcion`, `correcta`, `i`, `mia` y `reparto` empiezan en 0 (la primera opción es la 0).

Todas: `POST /rest/v1/rpc/<nombre>` con cuerpo `{"p": {…}}` y respuesta JSON. En SQL: `create function public.<nombre>(p jsonb) returns jsonb`, `security definer`, `set search_path = ''`. `k` es el código personal. Un error se lanza con `raise exception using errcode='P0001', message='<clave>'`; claves: `codigo`, `invitacion`, `apodo`, `lleno`, `permiso`, `datos`, `tope`, `no_existe`.

| Función | Recibe | Devuelve |
|---|---|---|
| `c_entrar` | `{g, apodo}` | `{k, apodo}`. Apodo de 2 a 20 caracteres, único en el grupo sin importar mayúsculas. Máximo 30 personas. Máximo 60 entradas por grupo y día (`tope`; cuenta solo las que entran). |
| `c_estado` | `{k}` | `{yo:{id,apodo,rol}, grupo:{nombre,personas}, materia, minimo:5, temas:[{id,nombre,grupo,personas,tu,contestadas,total}], nuevos:[{id,tipo,titulo,apodo,estado,mio,fuente}], por_revisar, tarjetas:{total,hoy}}` + `grupo.invitacion` solo si quien llama es `admin`. |
| `c_practica` | `{k, tema?, n?}` | `{preguntas:[{id,tema,texto,opciones}]}` sin la respuesta. `n` de 1 a 30, 10 si falta. Primero las no contestadas, luego las falladas, luego el resto; al azar dentro de cada grupo. |
| `c_responder` | `{k, pregunta, opcion}` | `{ok, correcta, porque, puntos, racha}`. Una pregunta de un reto que no ha terminado da `datos` (si no, la correcta se vería antes de tiempo). |
| `c_subir` | `{k, tipo, tema, titulo, cuerpo, fuente, clinico}` | `{id, estado:"revisar"}` |
| `c_aporte` | `{k, id}` | el aporte completo: `{id,tipo,tema,titulo,cuerpo,fuente,clinico,estado,nota,apodo,mio}` |
| `c_pendientes` | `{k}` | `{aportes:[igual que c_aporte]}` que esta persona puede revisar |
| `c_revisar` | `{k, id, si, nota?}` | `{estado}` |
| `c_borrar_aporte` | `{k, id}` | `{}` solo el propio, o cualquiera del grupo si es admin |
| `c_personas` | `{k}` | `{personas:[{id,apodo,rol}]}` solo admin |
| `c_rol` | `{k, persona, rol}` | `{}` solo admin; `rol` = `alumno` o `medico`; no puede cambiar a un admin |
| `c_tarjetas_guardar` | `{k, tema?, tarjetas:[{f,r}]}` | `{guardadas, repetidas}`. Hasta 500 por llamada y 5 000 por persona; frente hasta 1 000 letras y reverso hasta 4 000 (los mismos topes están en pantallas.js). Se saltan las que ya tiene (mismo frente y reverso). |
| `c_tarjetas` | `{k, hoy?, desde?}` | `{tarjetas:[{id,tema,f,r,caja}], total}`. `total` = todas las tarjetas de la persona. Sin `hoy`: 200 por página; `desde` = cuántas se saltan (0 si falta). Con `hoy:true` solo las que tocan, máximo 50 |
| `c_tarjeta_repaso` | `{k, id, bien}` | `{caja, toca, puntos, racha}`. Bien: sube de caja y vuelve a los 1, 3, 7, 16, 35, 90 días (cajas 1 a 6), pero solo la primera vez del día; un segundo bien el mismo día no cambia nada. Mal: caja 0 y toca hoy. Puntos: 2 solo en el primer repaso del día de cada tarjeta. |
| `c_tarjeta_borrar` | `{k, id}` | `{}` |
| `c_salir` | `{k}` | `{}` borra persona, respuestas y tarjetas y aportes propios. El último admin no puede (`permiso`). |
| `c_nueva_invitacion` | `{k}` | `{invitacion}` nueva; la anterior deja de servir (`invitacion`). Solo `admin`. |
| `c_quitar_persona` | `{k, persona}` | `{}`; borra a esa persona igual que `c_salir`. Solo `admin`; no a un admin (ni a sí mismo: para eso, `c_salir`). |

Reglas de `c_estado`: `grupo` y `tu` son porcentajes enteros de **fallas** contando solo el **primer intento** de cada persona en cada pregunta. `personas` del tema es el número de quienes han contestado, con tope 5 (para decir «faltan 2»). `temas` va ordenado por `grupo` descendente (nulos al final) y luego por orden de la guía. `nuevos`: los 20 más recientes, aprobados del grupo más los propios en cualquier estado.

Aportes: `tipo` = `apunte` (cuerpo `{texto}`), `pregunta` (cuerpo `{texto, opciones:[2 a 5], correcta, porque}`) o `tarjeta` (cuerpo `{f, r}`). `fuente` obligatoria. Titulo hasta 120, fuente hasta 300, textos hasta 8 000 (opciones hasta 400). Todo entra en `revisar`. Lo revisa un `admin`; si `clinico` es verdadero (dosis o tratamiento), **solo** un `medico`. Nadie revisa lo suyo, salvo un admin en un aporte no clínico. Al aprobar una `pregunta` se vuelve practicable para ese grupo; al borrarla o rechazarla deja de serlo. Máximo 100 aportes en `revisar` por persona.

Preparar el grupo (solo desde el editor de SQL, sin permiso para nadie más): `select c_crear_grupo('Nombre del grupo', 'gastro', 'Apodo del admin')` → `{invitacion, k}`.

## Tablas
`c_grupo(id, nombre, materia, invitacion, entrar_dia, entrar_n)`, `c_persona(id, grupo, apodo, codigo_hash, rol, creado)`, `c_tema(id, materia, nombre, orden)`, `c_pregunta(id text, tema, grupo null = de todos, aporte null, texto, opciones jsonb, correcta, porque)`, `c_respuesta(persona, pregunta, primera boolean, ultima boolean, veces, ts, acierto_dia, pk(persona,pregunta))`, `c_aporte(...)`, `c_tarjeta(id, persona, tema null, f, r, caja, toca date, ts, repaso_dia, bien_dia)`. Las columnas nuevas de tablas ya creadas están en el bloque `alter table` de `base.sql`. Borrado en cascada. Ids `uuid` salvo tema (`int`) y pregunta.

## Cliente
`ComunidadDatos.crea({url, clave, guarda=localStorage, fetch})` → objeto con `llama(nombre, p)` (agrega `k`; la clave pública `sb_publishable_…` va solo en el encabezado `apikey`, nunca en `Authorization`), `codigo()`, `ponCodigo(k)`, `olvida()`. Lanza `Error` con `.clave` (una de las de arriba, o `red`).
`ComunidadGizmo.deTexto(texto)` → `{tarjetas:[{f,r}], dudosas:[{f,r,motivo}]}`; `ComunidadGizmo.deRenglones(paginas)` igual, con `paginas=[[{x,y,ancho,alto,t}]]`; `ComunidadGizmo.dePDF(File|ArrayBuffer)` → promesa de lo mismo; todo se lee en el aparato, el PDF nunca se sube.

## En línea (solo prueba de Marcos)
- **Base:** proyecto de Supabase de Marcos. Lo aplicado está en `supabase/migrations/`, en orden. Las dos primeras las aplicó el conector; las tres de `20261225020…` las pegó Marcos en el editor de SQL, así que no salen en la lista de migraciones de Supabase. La de `carga_unica` ya se usó y la función se borró sola. `base.sql` sigue siendo la fuente que se lee y se prueba.
- **Cambiar la base:** se edita `base.sql`, se escribe una migración nueva solo con lo que cambia (nunca se edita una ya aplicada) y se corre `test-migraciones.mjs`, que exige que las migraciones y `base.sql` dejen la misma base. Luego se aplica en Supabase y se compara `HUELLAS=1 node --test tools-comunidad/test-migraciones.mjs` con la consulta `HUELLA` corrida allá.
- **Página:** proyecto `comunidad-medicina` de Vercel, raíz `tools-comunidad/web`. Al publicar corre `web/armar.mjs`, que copia la página a `salida/` y escribe `config.js` con las variables `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`. Rechaza cualquier clave que no sea la pública. No está conectado a Git: un cambio en `web/` se publica creando un despliegue de producción desde la rama.
- El código personal y la invitación del grupo nunca van al repo ni al PR.
- El plan gratis de Supabase pausa el proyecto tras cerca de una semana sin uso; los datos se conservan y se reactiva desde su panel.

## Dentro de la app personal
Pedido de Marcos (24 dic 2026): «únelo a mi página». `python3 tools-comunidad/integra.py` copia `web/` a `site/comunidad/` con su propia política de seguridad y pone el botón «Jugar» (`#jugar`). El botón naranja de la portada está en `tools-paisaje/`. Es la misma base que la página suelta: quien entra por un lado juega con quien entra por el otro. Después de cambiar `web/` hay que correrlo otra vez y firmar `site/`. En la app de Mac se abre en el navegador, porque su política no deja salir a la base.
- El código personal se guarda en ese aparato (`comunidad.k`). La sincronización cifrada de la app personal también lo lleva a sus otros aparatos.
- Los links para invitar siempre llevan a la página suelta, nunca a la app personal.

## Aspecto, música y fluidez
- **Personajes** (`web/personajes/`, fuente en `personajes/`): modelados con código y dibujados en 3D. Cada uno es una pila de imágenes del mismo tamaño: animal con gesto (`3f` feliz, `3t` triste, `3n` normal; `s` = sin cresta) y piezas ajustadas a ese animal (`3h2` cabeza, `3f1` cara, `3n4` cuello). `i-*` son las colecciones y `c-*` las cartas. Rehacer: `pip install bpy scikit-image pillow` y `python genera.py <salida> 0,1,2` (unos 2 min por animal y procesador), `iconos.py <salida> esofago,higado`, `cartas.py <salida> niebla,hielo`.
- **Música** (`web/musica.js`): tres piezas originales escritas como notas y sintetizadas en el aparato: sala, pregunta (se apura en los últimos 5 s) y podio. El botón del reto cambia entre música y efectos, solo efectos y nada.
- **Fluidez**: solo se animan `transform` y `opacity`; nada más grande que la pantalla se mueve; el reloj lo anima el navegador; el lienzo de efectos se apaga cuando no hay nada. Antes de agregar algo animado, medirlo con el procesador frenado 4 veces.
- **Como app** (`web/app.js`): sin zoom ni arrastre a los lados, con barra de abajo. En la app personal, solo las imágenes se amplían con dos dedos (`tools-movil/`).
- **Biblioteca** (`web/biblioteca.js`): buscador, colecciones de temas y bancos en un solo lugar. Un tema nuevo entra solo a su colección por su nombre; si no coincide, cae en «Más temas».

## Juego
Pedido de Marcos (24 dic 2026): «bonito, dinámico y entretenido», como las apps para estudiar con amigos. Diseño propio: no se copian marcas, figuras, colores ni sonidos de otras apps.

- **Personaje**: `avatar` es un solo entero: animal (0 a 11) + 100 × fondo + 10 000 × cabeza + 1 000 000 × cara + 100 000 000 × cuello. La base rechaza piezas que el nivel no ha abierto (`c_avatar_ok`; las mismas cuentas están en `web/personaje.js`). `c_entrar` recibe `avatar` opcional (si falta, 0); `c_avatar {k, avatar}` lo cambia. Todo objeto con `apodo` lleva también `avatar`.
- **Puntos** (los calcula la base, nunca el cliente): acierto la primera vez que se contesta 10; acierto en otro caso 4, o 0 si ya hubo un acierto a esa pregunta hoy; falla 1 solo la primera vez que se contesta esa pregunta ese día (si no, 0); tarjeta repasada 2 solo una vez por tarjeta por día; aporte aprobado 25. Tabla `c_puntos(persona, dia date, puntos, pk(persona,dia))`. El día es el de `America/Mexico_City`.
- **Racha**: días seguidos con puntos, terminando hoy o ayer.
- `c_responder` devuelve además `puntos` (ganados) y `racha`. `c_tarjeta_repaso` también.
- `c_estado` agrega `juego:{hoy, semana, racha, meta:50}`, `liga:[{id,apodo,avatar,puntos,yo}]` (puntos desde el lunes, de mayor a menor, solo quien tenga puntos; quien elija no salir en la liga no aparece) y `retos:[{id,tema,apodo,avatar,fase,jugadores}]` del grupo en `sala` de los últimos 15 minutos. `yo` lleva `avatar` y `en_liga`.
- `c_liga {k, si}` activa o quita a la persona de la liga. Predeterminado: sale.

- **Niveles**: 10, de «Curioso» a «Leyenda». La experiencia (`c_xp`) son los puntos de siempre más lo ganado en retos: 3 por acierto y 15, 9 o 5 por quedar entre los tres primeros, contando a los rivales. No se guarda el nivel, se calcula. `c_estado.yo` lleva `xp` y `nivel`.

### Rivales automáticos
Pedido de Marcos: poder jugar cuando no hay nadie. `c_reto_rivales {k, reto, n, nivel}` pone hasta 4 rivales en la sala; solo quien creó el reto. Aciertan 45, 65 u 85 % según el nivel (1 a 3). Viven dentro de `c_reto.rivales`, no son personas: no cuentan en las fallas del grupo, la liga ni los puntos por lugar. En pantalla siempre dicen «Automático». Jugar solo contra ellos da los 5 puntos por jugar. Lo que contestan sale de una semilla guardada en la base, que nunca viaja; la gente del grupo se puede unir igual.

### Maldades y apuestas
Pedido de Marcos (24 dic 2026): apostar y hacerles maldades a los contrincantes. Código: `web/maldades.js` y las funciones de abajo. Quien crea el reto las puede quitar en la sala.

- **Cartas**: acertar da una carta (a lo más 2 en la mano); quien va en último siempre recibe una. La carta sale de una huella del servidor. Una por pregunta, y se juega durante el `resultado`.
- **Maldades** (contra otra persona o un automático, en la pregunta que sigue): `niebla` tapa las opciones, `hielo` las congela, `tinta` mancha la pregunta, `revoltijo` las cambia de lugar. Duran a lo más 6 s y se quitan con el dedo. Nunca quitan puntos, no cambian la respuesta y con «Reducir movimiento» no se mueven. Un toque para quitarlas nunca cuenta como respuesta: al romperse el hielo las opciones esperan a que la persona deje de tocar. A nadie le caen más de 2.
- **Para uno**: `escudo` le regresa la maldad a quien la echó; `doble` duplica los puntos de la que sigue.
- **Apuesta**: antes de la última pregunta (y de la de en medio si son 8 o 12) se apuesta nada, un cuarto, la mitad o todo; se gana o se pierde ese tanto, con un mínimo de 400 para que quien va en cero también juegue. Los puntos nunca bajan de cero. El resultado anterior dura 5 s más para decidir.
- Los automáticos también echan maldades, tardan más si les cae una y apuestan 25 o 50 %.
- La experiencia y la liga no usan los puntos del reto, así que apostar no las infla.

| Función | Recibe | Devuelve |
|---|---|---|
| `c_reto_trampas` | `{k, reto, si}` | `{}`; solo quien creó, en `sala` |
| `c_reto_carta` | `{k, reto, carta, a?}` | El estado del reto. `a` = id del jugador o `rival1` a `rival4`. `tope` si a esa persona ya le van a caer 2 |
| `c_reto_apostar` | `{k, reto, pct}` | El estado del reto. `pct` = 0, 25, 50 o 100; se puede cambiar hasta que empiece la pregunta |

`c_reto` agrega `trampas`, `apuesta`, `apostado` y `mis.aposto`. En `resultado`, si hay otra pregunta: `mano`, `jugada` y `sigue_apuesta`. En `pregunta`: `mano`, `golpes:[{de,a,tipo,rebote}]` y `mia_carta`. Lo que traman los demás no se dice antes. Tabla `c_reto_jugada(reto, i, de, a, tipo)`.

### Reto en vivo
El inicio busca retos abiertos cada 8 s mientras está a la vista (unos 8 minutos; luego espera a que se vuelva a abrir la pantalla) y muestra la invitación sola.

De 1 a 30 jugadores del mismo grupo contestan a la vez. **El reloj es el de la base**; no hay anfitrión que avance: cada llamada a `c_reto` avanza la fase si ya toca (con `select … for update`). Se espera solo a quien sigue activo y llamó a `c_reto` en los últimos 10 s (columna `visto`); la pregunta dura 20 s igual como máximo.

| Función | Recibe | Devuelve |
|---|---|---|
| `c_reto_crear` | `{k, tema?, n?}` | `{reto}`. `n` = 5, 8 (si falta) o 12. Quien crea queda unido. |
| `c_reto_unir` | `{k, reto}` | `{}` solo en `sala` (`no_existe` si ya empezó o caducó) |
| `c_reto_empezar` | `{k, reto}` | `{}` solo quien lo creó |
| `c_reto` | `{k, reto, tengo?}` | el estado, abajo. `tengo` = índice de la pregunta que ya se bajó, para no repetirla |
| `c_reto_responder` | `{k, reto, i, opcion, t?}` | El estado del reto, sin la pregunta (así no hay que preguntar otra vez); una sola respuesta por pregunta. `t` = hora del toque (ms del servidor): se respeta hasta 1.5 s atrás, para que la red lenta no quite puntos (alterarla daría a lo más 38 puntos por acierto; se acepta). Repetir la misma opción devuelve `{repetida:true}` sin contarla otra vez; otra opción o fuera de tiempo = `datos` |
| `c_reto_reaccion` | `{k, reto, n}` | `{}`; `n` de 0 a 5; una cada 700 ms |
| `c_reto_salir` | `{k, reto}` | `{}`. En `sala`: si sale quien creó, el reto se borra; si sale otra persona, sale de la lista. Después de empezar queda como jugador inactivo: conserva puntos y lugar, no se le espera y ya no puede contestar (`datos`). |

Fases: `sala` → `cuenta` (4 s) → `pregunta` (2.4 s para leer sin opciones, 20 a 60 s para contestar según lo largo del texto o hasta que contesten todos, y 0.7 s de gracia para lo que viene en camino) → `resultado` (1.4 s de suspenso y 8 a 15 s según la explicación) → siguiente `pregunta` … → `fin`.

`c_reto` devuelve `{fase, i, total, tema, creador:true|false, quedan_ms, dura_ms, jugadores:[{id,apodo,avatar,puntos,lugar,yo,contesto,activo,enlinea,reac:[n,ts]}], mis:{aciertos,racha,mejor}, ahora, desde, abre, cierra, sigue, pregunta:{texto,opciones}|null, mia, correcta, porque, reparto, gane}`.
- **Sincronía**: `ahora`, `desde`, `abre`, `cierra` y `sigue` son horas del servidor en ms. `reloj.js` calcula cuánto difiere cada aparato con la respuesta de menor viaje, y `reto.js` muestra opciones, cierre, resultado y podio cuando llega esa hora, no cuando llega la respuesta de la red. Los datos viajan durante la lectura y el suspenso, así que un aparato lento alcanza a los demás. Sin red el juego sigue con su reloj y reintenta la respuesta hasta el cierre.
- `correcta`, `porque`, `reparto` (cuántos eligieron cada opción), `mia` y `gane` (puntos de esta pregunta) solo en `resultado`; en `pregunta` son `null`, salvo `mia`. `reparto` solo si contestaron 5 o más; si no, `null` (no se ve quién eligió qué). **La respuesta correcta nunca viaja antes.** `puntos` de los demás tampoco cambia hasta `resultado`.
- Puntos por acierto: 500 a 1000 según rapidez (`500 + 500 * restante / duración`), más 100 por cada acierto seguido previo, hasta 300. Falla: 0.
- Al llegar a `fin` se suman a `c_puntos`: 5 por jugar y 20, 12 y 6 a los tres primeros (solo si jugaron 2 o más). Una sola vez.
- Las respuestas del reto cuentan como las de práctica para las fallas del grupo (primer intento), pero no dan puntos de práctica.
- Un reto se borra 24 h después de creado (se limpia al crear otro). Tablas `c_reto(id, grupo, creador, tema, preguntas text[], i, fase, desde timestamptz, cerrado, creado)`, `c_reto_jugador(reto, persona, puntos, seguidas, activo, visto)`, `c_reto_resp(reto, i, persona, opcion, ok, puntos, ts)`.
- En el reto, los jugadores sí ven los puntos de cada quien: por eso unirse es voluntario y la sala lo dice.

## Bancos de preguntas propios
Pedido de Marcos (24 dic 2026): cada quien sube sus preguntas, las deja privadas, las comparte con quien elija o las hace públicas para que otros las encuentren. Decisión que sigue en pie: solo se comparte **material propio y con fuente**; lo traído de otras apps empieza privado.

| Función | Recibe | Devuelve |
|---|---|---|
| `c_bancos` | `{k, que, busca?, desde?}` | Lista de 20 por página. `que` = `mios`, `conmigo`, `publicos` (con buscador sin acentos) o `reportados` (solo admin). |
| `c_banco` | `{k, id, llave?}` | Un banco. Con su `llave` (link) queda compartido con quien lo abre. Solo su autor ve las respuestas, la llave y con quién lo compartió. |
| `c_banco_guardar` | `{k, id?, titulo, materia, descripcion, fuente}` | `{id}`. Hasta 30 bancos por persona. |
| `c_banco_preguntas` | `{k, id, preguntas}` | Agrega o corrige. Hasta 100 por llamada y 500 por banco. |
| `c_banco_quitar_pregunta`, `c_banco_borrar` | | Solo su autor. |
| `c_banco_compartir` | `{k, id, publico?, personas?, llave?, propio?}` | La primera vez pide `propio: true` (si falta, no se comparte) y que el banco tenga fuente. Público pide 5 preguntas o más. `llave: 'nueva'` cambia el link; `'no'` lo apaga. |
| `c_banco_seguir` | `{k, id, si}` | Guarda o quita un banco público de «Conmigo». |
| `c_banco_reportar` | | Con 3 personas distintas se retira solo. |
| `c_banco_retirar` | | El admin del grupo de su autor lo retira o lo regresa. |

- `c_practica` y `c_reto_crear` aceptan `banco`. Sus respuestas no entran en las fallas del grupo.
- Para que nadie gane puntos con preguntas hechas a la medida: un banco da a lo más 4 puntos por acierto y solo en las primeras 10 respuestas del día, y en un reto con banco propio su autor recibe solo los 5 por jugar.
- Un banco público muestra el apodo de su autor y el aviso de que ningún médico lo ha revisado.
- Tablas: `c_banco`, `c_banco_acceso`, `c_banco_reporte`; `c_pregunta.banco` y `c_pregunta.num`; `c_reto.banco`.

## Traer de otras apps
Pedido de Marcos (24 dic 2026). Todo se lee en el aparato; el archivo nunca se sube. Las tarjetas quedan privadas. Nombres de otras apps solo en texto, sin logos.

| App | Cómo salen las tarjetas (revisado 24 dic 2026) | Se lee como |
|---|---|---|
| Gizmo | En el navegador: My decks → tres puntos → Print → Guardar como PDF. Probado con dos mazos públicos reales (24 dic 2026): las tarjetas de frente y reverso salen con «Front» y «Back»; las de completar no traen etiqueta ni dicen qué palabra se tapa, así que la app sugiere una y la persona la cambia con un toque. | PDF |
| Anki | Exportar el mazo (.apkg) | `.apkg`, `.colpkg` o texto |
| Quizlet | Solo en quizlet.com y solo mazos que hizo esa persona: tres puntos → Export → Copy text | texto pegado |
| Knowt | En la web: Materials → tres puntos → Export as PDF | PDF |
| RemNote | Tres puntos → Export → Anki (Only Cards) | `.apkg` |
| Brainscape | Menú del mazo → exportar. Pide su plan de paga | Excel o CSV |
| Kahoot | Reports → tres puntos → Download report (hay que haberlo jugado). También su plantilla de Excel | `.xlsx` |
| Excel, Google Sheets, Flashcard Lab | Guardar como CSV o Excel; columna 1 frente, columna 2 reverso | `.csv`, `.xlsx` |

`ComunidadImportar.deArchivo(File)` → promesa de `{origen, mazos:[{nombre, tarjetas:[{f,r}], dudosas:[{f,r,motivo}]}]}`; `ComunidadImportar.deTexto(texto)` igual con un mazo; `ComunidadImportar.aCSV(tarjetas)` → texto CSV con BOM para descargar las propias. El tipo se decide por el contenido, no por la extensión. Errores con `.clave`: `archivo_grande` (más de 200 MB; PDF 20 MB), `archivo_malo`, `archivo_vacio`, `pdf_sin_texto`, `navegador_viejo`.

En `c_practica` y `c_reto`, cada pregunta lleva `pista`: el tema, solo si no es un caso clínico (en un caso, decir el tema regala el diagnóstico).
