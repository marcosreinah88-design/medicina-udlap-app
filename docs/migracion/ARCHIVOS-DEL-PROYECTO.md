# Archivos del proyecto (project-files)

Los archivos del proyecto **no pasan solos** a la cuenta nueva. Bájalos del proyecto viejo (o de tu Mac) y súbelos al proyecto nuevo. Total actual ≈ 3.2 GB, pero lo imprescindible pesa mucho menos.

Leyenda: **🔴 imprescindible** · **🟡 útil** · **⚪ prescindible** (se puede rehacer o ya está en el repo/Drive) · **🔒 privado** (nunca al repo).

## Raíz

| Archivo / carpeta | Tamaño | Qué es | Prioridad |
|---|---|---|---|
| `ESQUIZOFRENIA.pdf` | 82 MB | PDF del equipo (psiquiatría, tema 11) | 🟡 ya está completo en la guía; súbelo si quieres re-revisar |
| `PATOLOGÍAS EN LAS ADICcIONES_….pdf` | 73 MB | PDF del equipo (psiquiatría, tema 14) | 🟡 igual que arriba |
| `ECG_en_esquemas.pdf` | 32 MB | «Electro en esquemas» (Fisiología Clínica) | 🟡 ya integrado |
| `CTO *.pdf` (26 archivos) | ~1 GB | Manuales CTO | ⚪ los originales están en tu Google Drive; la página solo enlaza a Drive |
| `uploads/hearth/` (68 archivos) | 212 MB | Lo que fuiste subiendo en el chat (nombrados por ID) | ⚪ ya procesado |

## `anki/` 🔴 (35 MB)
Súbela completa: son decisiones y trabajo que costó horas de revisión y no está en el repo.

| Carpeta | Qué es |
|---|---|
| `anki/anking/` | Traducción de AnKing: `notes.json`, `out/` (398 lotes traducidos), `in/`, `steps.json`, `SPEC.md`, `PROMPT.txt`, `check.py`, `anking_build.py`. Necesario para regenerar los mazos AnKing. |
| `anki/dec/` + `tarjetas-a-eliminar.md` | Qué se corrigió o quitó de tus tarjetas de Anki. |
| `anki/depuracion/` | Decisiones de la depuración de Estudio normal (inv.json, e1, e2out, e3out, plan.json). |
| `anki/repetidas/` | Candidatos y decisiones de tarjetas repetidas (`dec/final.tsv`). |
| `anki/tools/`, `anki/tools-anki/` | Herramientas de revisión. |

## `apps/` (812 MB)

| Archivo | Qué es | Prioridad |
|---|---|---|
| `apps/firma/` (`clave-privada-firma.pem`, `clave-publica-firma.pem`, `LEEME.txt`) | Firma de actualizaciones de la app de Mac | 🔴🔒 |
| `apps/anking-clave.txt` | Clave de cifrado de AnKing, Dr. Leal y repetidas | 🔴🔒 |
| `apps/Medicina-UDLAP-chip-Apple.zip`, `Medicina-UDLAP-Intel.zip` | App de Mac 1.5 (instaladores actuales) | 🔴 |
| `apps/anterior-v1.4/`, `apps/anterior-v1.3/` | Versiones anteriores de la app (1.3 = macOS 11–12) | ⚪ |

## Otras carpetas

| Carpeta | Tamaño | Qué es | Prioridad |
|---|---|---|---|
| `dev/` | 0.8 MB | Parches de guías y portada | ⚪ **ya copiados al repo en `tools-dev/`** (este PR) |
| `medicina/` | 3.5 MB | `kardex-para-pegar.txt`, `horario-para-pegar.txt`, capturas de calificaciones y horario, `calendario/` | 🟡🔒 datos personales: solo si los quieres a mano; nunca al repo |
| `respaldo/` | 403 MB | Respaldo completo del 9 nov 2026 (`carpeta/` con LEEME, sitio, código, seguridad, notas; `app.part*`, `bundle.part*`, `parte1/2.zip`) y respaldo de la bóveda CASA | ⚪ viejo; el repo y este paquete lo reemplazan. 🔒 trae una copia de las claves de firma |
| `contexto/`, `obsidian-casa/` | 0.2 MB | Copias de notas de la bóveda CASA y del script de reorganización | ⚪ la bóveda vive en tu Mac |
| `avisos-sonido/` | 0.2 MB | Sonido propio de avisos (`.caf` para Bark, `.mp3`) | ⚪ también en `docs/sonido/` del repo |
| `simulador/`, `capturas/` | 7 MB | Video y capturas de muestra | ⚪ |

## Mínimo para que la cuenta nueva trabaje igual
1. `anki/` completa.
2. `apps/firma/` y `apps/anking-clave.txt` (privados).
3. Los dos zips de la app de Mac 1.5.
4. Opcional: los PDF de clase (ESQUIZOFRENIA, Adicciones, ECG) y `medicina/` (privado).
