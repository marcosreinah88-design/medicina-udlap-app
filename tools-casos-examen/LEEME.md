# Casos clínicos ENARM · MIR · USMLE

- `casos/<especialidad>.txt`: los casos. `fuentes.json`: guías citadas (solo públicas o con DOI).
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
