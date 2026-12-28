# Artefactos del proyecto

Los artefactos son de la cuenta que los publicó. La cuenta nueva **no puede editarlos**: los que se sigan usando hay que publicarlos otra vez (salen con ID nuevo). Los links viejos siguen funcionando mientras exista la cuenta vieja y el artefacto esté compartido.

## Cuenta nueva (11 dic 2026)

| Artefacto | Link | Notas |
|---|---|---|
| **Carrera de Medicina** (principal) | https://claude.ai/artifact/CLisyUpjqLN6bFndYMcsDx | Republicado con `armar.py` + `tools-auditoria/patch_hub.py` + `patch_portadas.py --artefacto` + corona → GitHub Pages. 459 archivos; capacidades `db`, `user`, `assets`. Los cambios nuevos van aquí. |

## Artefactos vivos (cuenta vieja)

| Artefacto | Link | Qué es | Fuente en el repo | ¿Republicar? |
|---|---|---|---|---|
| **Carrera de Medicina** (principal) | https://claude.ai/artifact/NLbeBLLrFPje9r4icw665p | El hub con 1º–8º semestre, calendario, calificaciones, material extra. 459 archivos, público. Usa `db` (calendario/pendientes por usuario). | `docs/migracion/artefacto-hub/` (copia exacta del 11 dic 2026, versión `1796705409-3a6e`) + `site/` | **Sí** (ver abajo) |
| Plan de Volumen Marcos | https://claude.ai/artifact/Rk2qXH6zwGc8jRwbc142mK | Otra app (gimnasio). La corona ya **no** apunta aquí: desde el 6 dic 2026 va a https://marcosreinah88-design.github.io/plan-volumen/. **Nunca se incrusta.** | Repo `plan-volumen` (la app real va por GitHub Pages) | No hace falta para Medicina |
| Simulador de Casos Gastro (suelto) | https://claude.ai/artifact/Q5L3ZfT9zy8HPm4LF3EaGS | Copia independiente para compartir (158 casos en un JSON incrustado). | Se arma desde `site/s5/simulador-casos-gastro/` | Solo si lo quieres compartir desde la cuenta nueva |
| Propuestas de portada | https://claude.ai/artifact/WCoZDQKZqAoi5NRJa4oah1 | Vista previa de los 6 diseños de portada (ya están en la página). | `tools-portadas/` | No hace falta |

## Artefactos originales que ya están incrustados (solo referencia)
Su contenido ya vive dentro del artefacto principal y de `site/`; no hay que republicarlos.

| Original | Dónde quedó |
|---|---|
| 3º semestre `1FcRB9ctwBBxAxrgyCe3yF` | `s3/` |
| 4º semestre `VPwDe9cf2md8KRY9ng9Mku` | `s4/` |
| 5º semestre `MNHJ8Whztx5djFYQeL8tvS` | `s5/` |
| 6º semestre `Jzug6YcXWD1eHBUh6efukW` | `s6/` |
| Salud Pública `1gdXtEjCvzmd13cQ7ydSDL` | `s6/artefactos/salud-publica.html` |
| Oftalmología `EyY8FsqhHfX8m9qoK6SguP` | `s5/oftalmo/` |
| Examen de práctica Bloque III `Gb9ShPxBwujrQ9SxSmAKuK` | `s5/examen-bloque-iii/` (`tools-extra/patch_examen_b3.py`) |
| Exámenes por artículo `JdigMESSa1SVLhkZsgdT6n` | `s5/examenes-por-articulo/` (`tools-extra/patch_examen_articulos.py`) |
| Simulacros Bloque III `6q5pmDMQsFxCtNZkfhrPZC` | `s5/simulacros-bloque-iii/` (`tools-extra/patch_simulacros_b3.py`) |
| Guardia de Gastro `BU7D323awy9cYsXa3FvGAw` | `s5/simulador-casos-gastro/` (`tools-extra/patch_simulador_casos.py`) |

## Cómo republicar el artefacto principal

```bash
python3 docs/migracion/artefacto-hub/armar.py /tmp/artefacto-hub     # 459 archivos · 0 avisos
# antes de publicar: correcciones de la auditoría que faltaban en el artefacto (9 cambios)
python3 tools-auditoria/patch_hub.py /tmp/artefacto-hub/index.html
# corona → app Plan de Volumen en GitHub Pages (la copia exacta todavía apunta al artefacto viejo)
python3 tools-portadas/patch_portadas.py --artefacto /tmp/artefacto-hub/index.html
sed -i.bak 's|class="crownA" href="https://claude.ai/artifact/Rk2qXH6zwGc8jRwbc142mK"|class="crownA" href="https://marcosreinah88-design.github.io/plan-volumen/"|' /tmp/artefacto-hub/index.html && rm /tmp/artefacto-hub/index.html.bak
```

Luego publicar `/tmp/artefacto-hub/` con la herramienta de artefactos (publish_files): `index.html` es la entrada; título «Carrera de Medicina»; icono genérico (por ejemplo «book»). Como son 459 archivos y el límite es 256 por publicación, van en dos tandas (la segunda como republish en modo patch). Guardar el link nuevo en la memoria del proyecto.

### Diferencias entre `site/` (app) y el artefacto
- Las guías del artefacto cargan las fuentes desde Google Fonts; las de `site/` usan `../../fonts/*.css` (las descarga `fonts.py`).
- La portada del artefacto (`index.html`) no tiene envoltorio `<!doctype…<body>` al republicar si se lee con `read_artifact` (quitarlo; si no, el publish se rechaza como «sin cambios»).
- Probado el 11 dic 2026: con estos 4 comandos queda sin ningún link al artefacto viejo de Plan de Volumen y la auditoría aplicada.
- El artefacto **no tiene Estudio** (ni Dr. Leal, ni repetidas/depuración como pestaña); sí tiene `anki/`, AnKing (página `x/anking` y botón en portada), casos, tablas, progreso, repaso, respaldo (botones ocultos).
- `s5/imagenologia/index.html` (8 MB) ya es copia exacta del artefacto: se bajó por partes con `read_file` (offset/limit) y se verificó su sha256. Así se bajan archivos de más de 4 MB.

## Cómo aplicar cambios nuevos al artefacto (parches con modo artefacto)
Casi todos los parches son **idempotentes** y aceptan la copia del artefacto (ruta del `index.html` o de la carpeta, o `--artefacto` / `SITE=`). Orden si se rearma desde cero el hub: los de diseño (`tools-dev/patch_calendario_v2.py` → `patch_portada_v2.py` → `patch_botones.py`) y luego los demás.

| Función | Parche | Cómo se llama para el artefacto |
|---|---|---|
| Portadas, nombre y corona | `tools-portadas/build.py` + `patch_portadas.py` | `--artefacto <index.html>` |
| Ajustes del iPhone | `tools-movil/patch_movil.py` | `--artefacto <copia>` |
| Exámenes/simuladores de Gastro | `tools-extra/patch_examen_b3.py`, `patch_examen_articulos.py`, `patch_simulacros_b3.py`, `patch_simulador_casos.py`, `patch_examen_gastro.py` | `<sitio> --artefacto` |
| Simulador: orden sin repetir | `tools-extra/simulador_orden.py` | sobre el `index.html` armado |
| Cielo, volcán, carga | `tools-sky/patch_sky.py`, `tools-volcan/patch_volcan.py`, `tools-carga/patch_carga.py` | ruta de la copia |
| Subrayador, animaciones | `tools-subrayar/patch_subrayar.py`, `tools-anim/patch_anim.py` | ruta de la copia (en línea) |
| Buscador y búsqueda avanzada | `tools-buscador/patch_buscador.py`, `patch_avanzada.py` | ruta de la copia |
| AMBOSS, notas, voz | `tools-amboss/patch_amboss.py` (publicar `amboss.js`) | `SITE=<copia>` |
| Anki, AnKing | `tools-anki/patch_anki.py` (`SITE=`), `patch_anking_btn.py`, `patch_anking_back.py` | ruta/`SITE=` |
| Casos clínicos 5º | `tools-casos/build.py`, `tools-casos/patch_hub.py` | carpeta/ruta de la copia |
| Favoritas | `tools-fav/patch_favoritos.py` | carpeta de la copia |
| Material extra (íconos y grupos) | `tools-xmat/patch_xmat.py` | carpeta de la copia |
| Plan de estudio | `tools-plan/patch_plan.py` | ruta de la copia |
| Repaso de hoy, progreso, respaldo | `tools-repaso/patch_repaso.py`, `tools-progreso/patch_progreso.py`, `tools-respaldo/patch_respaldo.py` | ruta de la copia (publicar el .js en la raíz) |
| Auditoría de bugs | `tools-auditoria/patch_hub.py` | ruta de la copia |
| Efectos de portada (barra fija, magnético, luz, tilt) | `tools-interaccion/patch_inter.py` | `--artefacto <index.html>` (va antes del bloque de tools-movil) |
| Visor compacto (una barra, botón único) | `tools-compacto/patch_compacto.py` | ruta de la copia (antes de `</body>`) |
| Opciones de estudio tipo Anki | `tools-opciones/patch_opciones.py` | carpeta de la copia |
| Repetidas / depuración (revisión en la página) | `tools-repetidas/patch_revision.py`, `tools-depuracion/patch_revision.py` | solo app (el artefacto no tiene Estudio) |
| 6º «Pase de visita» | `tools-s6/patch_tema_s6.py` | `<copia>/s6/index.html --artefacto` (Google Fonts); re-aplicar después de `patch_s6.py`/`patch_anki` |
| Dermatología 6º | `tools-s12/build.py` (guía) + `tools-s12/patch_tema_derma.py` | `<copia>/s6/dermatologia/index.html --google` |
| Obstetricia 6º | `tools-s12/build.py` (guía) + `tools-s12/aplicar_tema_obstetricia.py` | `<copia>/s6/obstetricia/index.html --artefacto` |
| Guías de 1º–3º | `tools-s12/build.py` → `patch_hub.py`, `patch_s3.py` | copiar guías cambiando `../fonts` por Google Fonts y correr `patch_hub.py` sobre el `index.html` |
| Farmacología (esquemas) | `tools-farmaco/patch_farmaco.py` | carpeta de la copia |
| Gastro / Oftalmo (imágenes, diagnóstico) | `tools-gastro/patch.py`, `tools-oftalmo/patch.py`, `patch_diag.py` | ruta de la copia |
| Guías de 5º (parches de contenido) | `tools-dev/patch_*.py` (pancreatitis, neuropsiq, adicciones, esquizofrenia, colangitis, Bloque III) | ruta de la guía en la copia |
| Portada «Paisaje de Puebla» | `tools-volcan/patch_volcan.py`, `tools-portadas/patch_portadas.py --artefacto`, `tools-paisaje/patch_paisaje.py` (en ese orden) | `<copia>/index.html`; copiar también `paisaje.js`, `img/paisaje/`, `progreso.js`, `repaso.js`, `subtemas.json`, `i18n-en.js` y `amboss.js` (con su propia tabla) |

Después de cambiar `site/`: `python3 tools-subrayar/firmar.py <clave-privada.pem>` y PR a `main`.

## Simulador de Gastro suelto
Se arma desde `site/s5/simulador-casos-gastro/`: `index.html` sin envoltorio + `casos.json` incrustado como `<script type="application/json">` (en vez de `fetch`), fuentes por Google Fonts y crédito a Marcos David Reinah Guzmán. Publicar como artefacto aparte. No se actualiza solo: rehacerlo si cambian los casos.
