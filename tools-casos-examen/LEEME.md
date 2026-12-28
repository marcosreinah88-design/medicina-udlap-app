# Casos clínicos ENARM · MIR · USMLE

- `casos/<especialidad>.txt`: los casos. `fuentes.json`: guías citadas (solo públicas o con DOI).
- `guias.tsv`: a qué subtema de las guías corresponde cada caso (id, página y llave de `site/subtemas.json`). Un caso sin línea no tiene guía en la app. Al agregar casos, agregar su línea.
- `python3 tools-casos-examen/build.py` valida y escribe `site/x/casos-examen/`; `node tools-casos-examen/test.js` lo revisa.
- `python3 tools-casos-examen/patch_hub.py [--artefacto] [sitio]` conecta la página (Otros materiales, Estudio → Examen y Mi progreso). Idempotente.
- **Artefacto** (máximo 512 archivos): `build.py casos fuentes.json <carpeta> --paquete` junta las especialidades en `todo.json`; publicar esa carpeta y no los `.json` sueltos.
- Al final, firmar con `tools-subrayar/firmar.py`.

## Formato
Una línea por campo; `//` es comentario.

    @id cardiologia
    @n Cardiología
    #C car-e01 | enarm | Tema (oculto hasta responder)      ← «| en» al final si el caso va en inglés
    V Viñeta
    Q Pregunta (1 a 3 por caso)
    + Opción correcta | por qué
    - Opción incorrecta | por qué no
    E Perla
    F clave-de-fuente, otra

- Id: `<prefijo de la especialidad>-<e|m|u><número>`. **No cambiar ids ya publicados ni el orden de las preguntas de un caso:** el avance se guarda por id.
- ENARM y MIR: 4 opciones. USMLE: 5. La correcta va marcada con `+`; la página revuelve el orden.

## Reglas de contenido
- Casos ficticios y originales. Nada copiado de bancos comerciales, manuales ni mazos.
- Cada pregunta cita su fuente. Revisar antes `docs/verificacion-medica.md`.
- La viñeta y la pregunta no nombran el diagnóstico.

## Ritmo del simulacro
ENARM 64 s por pregunta (280 en 5 h), MIR 77 s (210 en 4 h 30 min), USMLE 90 s (20 en 30 min, desde mayo de 2026).

## Plan de hoy, repaso y simulacro largo
- **Avance** (`carrera-banco-casos`): `r[id] = {u, n, ok, k, s, d}`; `k` fallas, `s` aciertos seguidos después de fallar, `d` día en que vuelve a tocar. Una fallada vuelve al día siguiente; si aciertas, a los 3, 7, 16, 35 y 90 días. `s` = últimos 30 simulacros, con aciertos por especialidad en `e`.
- **Plan** (`carrera-plan-casos`): `{x examen, tam 10/20/40, d día, rep, nue, h temas estudiados, t}`. Se arma una vez al día: repaso de lo vencido, hasta 3 temas flojos (se muestran al terminar el repaso, para no dar la respuesta), casos nuevos con más peso en las especialidades que más falla, y un simulacro de 40 por semana.
- **Simulacro a medias** (`carrera-banco-casos-sim`): solo en ese aparato; no se sincroniza ni va al respaldo. Se puede pausar.
- **Con el hub** (`postMessage`, `med:"entrenador"`): `hola` → `listo`; `guia` abre el subtema. Lo atiende `tools-paisaje/paisaje.src.js`, que también pone el renglón en «Plan para hoy».
