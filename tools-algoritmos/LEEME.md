# Algoritmos: mapa de rutas

Sección propia de la app (`#algoritmos`): 25 algoritmos clínicos que se recorren paso a paso. Cada **ruta** es un paciente ficticio que llega a un final distinto del árbol.

- `algoritmos/*.txt`: el contenido, por especialidad. `fuentes.json`: fuentes propias (se suman a las de `tools-casos-examen/fuentes.json`).
- `motor.src.js` y `estilos.css`: la sección. `build.py` los junta con el contenido en `site/algoritmos.js` y llena la tabla de botones «Ver algoritmo» de `tools-amboss/algo.src.js`.
- `patch_hub.py [--artefacto] [sitio]`: botón de arriba, cargador, Mi progreso y sincronización. `algoritmos.js` solo se baja al abrir la sección.
- Atajo de la portada y renglón de «Plan para hoy»: `tools-paisaje/`. Paso «Repasar algoritmos» del entrenador: `tools-casos-examen/casos.js`.

Rearmar: `build.py` → `tools-amboss/build.py` → `patch_hub.py` → `node tools-algoritmos/test.js` → firmar.

## Formato
    @e cardiologia | Cardiología             especialidad
    @a car-dolor | Dolor torácico agudo      algoritmo
    @f clave, clave                          fuentes
    @g s7/…/index.html | tema › subtema      subtema con botón (llave de site/subtemas.json)
    @x ENARM | nota                          una por examen: ENARM, MIR y USMLE
    D id | título | pregunta                 decisión, con dos ramas «>» o más
    > rama | texto | paso siguiente
    A id | título correcto | pregunta        acción, con 2 distractores «-»
    - distractor | por qué no
    > paso siguiente                         si no lo hay, es un final
    W por qué
    K corte exacto
    R 1 | nombre | paciente                  ruta; el nombre queda oculto hasta terminarla
    . paso rama | dato que da el paciente    uno por cada decisión del camino

`*texto*` sale en cursiva. `build.py` se detiene si un paso queda suelto, si a un paso se llega por dos caminos, si falta una ruta para un final o si no existe una fuente o guía.

## Reglas
- Pacientes ficticios. Los cortes salen de la fuente citada; si dos guías difieren, se dice en «En tu examen».
- No cambiar ids publicados de algoritmos ni de rutas: el avance (`carrera-algoritmos`, `{v,r:{"algo/ruta":{u,n,ok,k,s,d}},m:{algo:{u,p}}}`) se guarda por id.
- Repaso: la ruta fallada vuelve al día siguiente; la dominada, a los 3, 7, 16, 35 y 90 días.
