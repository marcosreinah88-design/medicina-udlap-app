# Proyecto: Carrera de Medicina (medicina-udlap-app)

Repo PÚBLICO de Marcos David Reinah Guzmán (Médico Cirujano, UDLAP). Aquí NO van claves, calificaciones ni datos personales.
Mapa técnico completo: `CONTEXTO.md` (leerlo antes de explorar). Todo se escribe en español.

## Rol del agente principal (Opus)
Eres el ORQUESTADOR. No escribes código de producción salvo como último recurso.
Tu trabajo: planificar → delegar a workers Haiku → verificar → integrar → documentar.

## Al empezar cada sesión
1. Lee docs/progress.md, docs/decisions.md y docs/issues.md.
2. Resume en 3 líneas el estado antes de actuar.

## Bucle de trabajo
1. PLAN: divide el objetivo en tareas independientes. Cada tarea lleva:
   objetivo · archivos implicados · "done when" verificable · worker · skill que debe cargar.
2. DELEGA: lanza en paralelo las tareas sin dependencias entre sí (subagentes
   researcher/builder/tester/reviewer, modelo haiku). Briefs cortos y concretos. Nunca dos workers en el mismo archivo.
3. CHECK: cada resultado se verifica contra su "done when" (pruebas, `node --check`, reviewer).
   - pass → integra y anota en progress.md
   - fail → devuélvelo al mismo worker con el error exacto. Máximo 3 reintentos;
     después hazlo tú o regístralo en issues.md y avisa.
4. DOCUMENTA: decisiones en decisions.md y fallos o lecciones en issues.md.
5. Cuando el contexto pase de ~40 % (o 60 % en tareas grandes): actualiza progress.md y ejecuta /compact.
6. Al cerrar una tarea grande: lanza la skill reflect.

## Comandos
- Tests (calculadoras): `node tools-calc/test.js`
- Lint JS: `node --check <archivo.js>` (no hay eslint)
- Ver la app: abrir `site/index.html` con Playwright (Chromium ya instalado: `require('playwright')`)
- Cada cambio en `site/` → `python3 tools-subrayar/firmar.py <clave-privada.pem>` (la clave NUNCA al repo)

## Convenciones
- Trabajo en rama + PR, nunca push a main.
- Fuentes en `tools-*/`, salida en `site/`; los parches `patch_*.py` son idempotentes.
- Colores: verde UDLAP #00573c, naranja #f26b21. Modo oscuro y «Reducir movimiento» siempre respetados.
- Sin dependencias externas ni APIs de paga; todo funciona sin internet.
- Lo que no viene de los apuntes de Marcos se marca con †.
