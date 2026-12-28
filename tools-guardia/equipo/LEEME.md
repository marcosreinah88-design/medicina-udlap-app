# Guardia en equipo

Lista de pendientes compartida del turno. Quien tiene la app la usa en `#guardia~equipo`; el resto abre un link en cualquier navegador, sin cuenta ni app. La misma lógica y las mismas pantallas sirven para los dos.

| Archivo | Qué es |
|---|---|
| `datos.src.js` | Datos, mezcla, cifrado y sincronización. Sin DOM. Expone `GuardiaDatos`. |
| `carpeta.src.js` | Resultados (foto o PDF) en la carpeta de cada quien. Sin DOM. Expone `GuardiaCarpeta`. |
| `pantallas.src.js` | Pantallas. Expone `GuardiaEquipo.monta(caja, opciones)`. |
| `estilos.css` | Clases `ge-`, sobre los colores `--gd-*` de `../estilos.css`. |
| `qr.min.js` | Generador de QR (MIT). Expone `GuardiaQR.qrcode`. |
| `build.py` | Junta todo: dentro de `site/guardia.js` (lo llama `../build.py`) y en `web/equipo.js`. |
| `web/` | Lo que publica Vercel (proyecto `guardia-equipo`, raíz `tools-guardia/equipo/web`): página, service worker y `api/g.js`. |
| `test.js` | Pruebas sin navegador ni internet. |

## Privacidad
- El link lleva la llave después de `#`; el navegador nunca la manda al servidor. La lista viaja y se guarda cifrada (AES-256-GCM). El servidor solo ve un id y texto ilegible.
- Nunca se pide nombre ni expediente: solo cama. La imagen del marcador lleva apodos y conteos, nada de camas ni tareas.
- La guardia caduca 72 h después de crearse: cada aparato borra su copia al abrirla y el servidor borra el texto cifrado en los días siguientes. Al terminarla se vacía para todos.
- La copia local (`guardia-equipo`) no entra a la sincronización Mac↔cel ni al respaldo.

## Datos (`estado`)
```
{ v:1,
  n:[nombre, ts, autor], ini: ms de creación, fin:[0|1, ts, autor],
  t:{ <id>: { c:[cama], q:[qué hay que hacer], h:["HH:MM" o ""], u:[0|1 urgente], a:[id de persona o ""], x:[0|1 hecho], s:[0|1 ya se mandó; falta si nunca se mandó], r:[resultado], m:[id del motivo o ""], b:[0|1 borrado], k: ms de creación } },
  p:{ <id>: { n:[nombre], j:[0|1 no juega en el marcador] } },
  c:{ <cama normalizada>: { g:["" | "estable" | "vigilar" | "grave"], d:[resumen], v:[qué vigilar] } } }
```
Cada campo es `[valor, ts, autor]`. Al juntar dos copias gana, campo por campo, el `ts` mayor; si empatan, el autor mayor en orden de texto. `ts = max(Date.now(), mayor ts visto + 1)`, para que un cel con la hora mal no gane siempre ni pierda siempre. `fin` y `b` son la excepción: el 1 gana siempre, y una tarea borrada conserva solo esa marca. Tope: 150 tareas vivas. Juntar es conmutativo, asociativo e idempotente. `ini` y `k`: gana el menor.

## El cuadro
Como en papel: vacío (sin hacer), mitad en diagonal (ya se mandó, falta el resultado) y lleno (listo). `cuadro(tarea)` lo calcula: `x=1` lleno, si no `s=1` mitad, si no vacío; se cambia con `ponCuadro`. Cada toque llena más; lleno, se vacía. «Deshacer» regresa un paso. Lo mandado sigue contando como pendiente, deja de salir «Atrasado» y conserva los puntos de «a tiempo» si se mandó a su hora. En las hojas de motivo el mismo cuadro va en «Pedir» (1 pedido, 2 falta resultado, 3 con resultado, solo en la sesión) y «Mandar a pendientes» lleva el estado; lo que ya tiene resultado no se manda.

## Carpeta de resultados
La app no guarda fotos ni PDF. Cada quien elige dónde se quedan: su Google Drive (se crean las carpetas solas) u otro lugar (menú de compartir del celular o descarga). Los archivos van directo del aparato a Google; el servidor de la guardia solo cambia y renueva las llaves (`api/drive.js`, `lib/drive.js`) y no guarda nada.
- Permiso `drive.file`: la app solo ve lo que ella creó. Conexión por código con PKCE y regreso a la misma página (`state=ge.…`).
- Acomodo predeterminado: `Resultados de guardia / Guardia / Cama 5 / fecha hora estudio`. Se editan los niveles, su orden, el nombre del archivo y la carpeta principal. Si las carpetas no dicen la cama, va en el nombre; sin nivel Guardia, la carpeta de la cama lleva la fecha, porque la cama 5 de otra guardia es otra persona.
- Cada carpeta lleva una marca en `appProperties` (`gecarp`) y cada archivo la de su paciente (`geres`): si la persona renombra o mueve algo en Drive, se sigue encontrando.
- Las fotos se vuelven a dibujar (máx. 2600 px, JPEG) para quitar ubicación y datos del celular.
- La llave vive en `guardia-carpeta` (localStorage), fuera de la sincronización y del respaldo.
- Activar Drive: en Vercel, proyecto `guardia-equipo`, variables `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` (nunca en el repo) y volver a publicar. Cliente de Google tipo «Aplicación web», con regreso a `https://marcosreinah88-design.github.io/medicina-udlap-app/app.html` y `https://guardia-equipo.vercel.app/`. Sin ellas solo sale «Otro lugar».

## Marcador
Un juego entre compañeros; `marcador(estado)` lo calcula en cada aparato, no se guarda mientras la guardia sigue. Hecho 10, urgente +5, a tiempo +5 (hasta 15 min después de la hora), con resultado +2 (`PUNTOS`). Los puntos son de quien tomó la tarea; si nadie la tomó, de quien la marcó. Quien queda al final «paga el café» solo con dos o más personas, tres o más hechos y diferencia de puntos. Premios en `PREMIOS`; empatan por el orden de la tabla. Cada quien puede salirse con «No jugar».

`lat` lleva un pico por pendiente hecho: `[minuto desde el inicio, posición en filas]`. Con eso se dibuja el electrocardiograma: el papel abarca 12 h (luego 24, 36, 48 y 72), la línea llega a la hora actual y se redibuja cada 30 s. Al tocarla, `eligePico` busca el pico más cercano al dedo. En pantalla se dice «pendientes», nunca «latidos» (pedido de Marcos). `pico(lat)` da los 60 minutos con más hechos, desde tres.

Al terminar, quien cierra trae primero lo último del servidor y deja `z:[marcador, ts, autor]`: solo apodos y conteos, para que todos vean el mismo resultado. `z` solo vale con `fin=1`. Cada aparato lo conserva 7 días o hasta empezar otra guardia.

## Servidor: `api/g.js`
- `GET /api/g?id=<id>&e=<etag>` → 200 `{e,d}`; 200 `{e,igual:1}` si no cambió; 404 `{error}` si no existe.
- `POST /api/g`, cuerpo `text/plain` con JSON `{id,d,e}` (o `{id,d,nueva:1}`) → 200 `{e}`; 409 `{e,d}` con lo que hay si alguien guardó antes; 404 si ya no existe; 400, 413 (más de 120 000 caracteres), 429, 503.
- `POST` lleva además `w`, la clave de escritura (sale del secreto). `id` es el resumen SHA-256 de `w`: quien solo vea el id en un registro puede leer texto cifrado, pero no escribir (403).
- Toda respuesta trae `t`, la hora del servidor. Con ella cada cel corrige su reloj; la caducidad nunca se decide con la hora del cel.
- `api/limpia.js`: cron diario que borra listas sin cambios en 4 días. Pide `CRON_SECRET` (vive solo en Vercel).
- `id`: 32 hexadecimales. `d`: base64url. Va con CORS `*` (no hay cookies ni sesión) y `text/plain` para no gastar una petición previa.
- Límites gratis de Vercel Blob al mes: 10 000 lecturas y 2 000 escrituras. Pasarse lo apaga 30 días; por eso el ritmo de consulta baja cuando nadie toca la pantalla y se detiene con la pantalla apagada.
- Frenos de `nucleo.js` (en memoria de cada instancia: reducen el daño, no son garantía): 120 viajes al almacén por minuto e IP (429, `retry-after` 60); por día, 2000 lecturas y 400 escrituras por IP y 3000 y 600 en la instancia (503 «Se alcanzó el tope de hoy», `retry-after` 3600). Lo rechazado no cuenta; la memoria de 4 s y los vuelos en curso no gastan.
- Creaciones: cada intento cuenta aunque el id ya exista (20 por hora e IP). `limpia()` corre como mucho cada 10 min por instancia y entre una y otra se usa el conteo guardado más las creaciones con éxito.
- Recargar: si la copia guardada tiene etag y se leyó hace menos de 1 min, la primera lectura espera el ritmo de 8 s. Con cambios sin enviar no se manda el etag, para que el servidor no diga «igual».

## Rearmar y probar
`python3 tools-guardia/build.py` → `node tools-guardia/equipo/test.js` → `node --test tools-guardia/equipo/test-servidor.mjs tools-guardia/equipo/test-carpeta.mjs` → firmar `site/`.
Ver en navegador: `node tools-guardia/equipo/local.mjs 8091` (almacén en memoria).
En la app de Mac y en el Repositorio principal la red está cerrada a este servidor: ahí sale un botón que abre la lista en el navegador.
