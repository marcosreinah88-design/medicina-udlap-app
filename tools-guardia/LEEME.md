# Modo guardia

Sección de la app (`#guardia`) para usar en el hospital desde el cel. Se elige el motivo de consulta y se ve, en pestañas: alarma, preguntar, pedir, dosis y nota. Tres grupos: adultos, gineco-obstetricia y pediatría (59 motivos).

- `motivos/*.txt`: el contenido. `fuentes*.json`: fuentes propias (se suman a las de `tools-casos-examen/fuentes.json` y `tools-algoritmos/fuentes.json`).
- `motor.src.js` y `estilos.css`: la sección. `build.py` los junta con el contenido en `site/guardia.js`.
- `patch_hub.py [--artefacto] [sitio]`: botón de arriba y cargador. `guardia.js` solo se baja al abrir la sección.
- Atajo de la portada: `tools-paisaje/paisaje.src.js`.

Rearmar: `build.py` → `patch_hub.py` → `node tools-guardia/test.js` → firmar.

## Formato
    @m abdomen | Dolor abdominal | panza, apendicitis     motivo: id, nombre y palabras de búsqueda
    @g grupo | Sección                                    dónde sale en la pantalla de inicio (lista GRUPOS de build.py)
    @f clave, clave                                       fuentes
    @a id, id                                             algoritmos relacionados (opcional)
    @c id, id                                             calculadoras relacionadas (opcional)
    ! señal | qué hacer ya                                dato de alarma
    ? pregunta | frase para la nota                       sale como «Refiere…» o «Niega…»
    E qué explorar | frase para la nota                   sale como «Con…» o «Sin…»
    P estudio | para qué                                  se pide a todos
    S sospecha | estudios                                 según sospecha
    D fármaco | para qué | dosis | cuidado                fármaco habitual
    C min | max | tope | unidad | etiqueta | mínimo       (opcional, después de una D) cálculo por kg de esa dosis;
                                                          tope 0 = sin tope; etiqueta opcional si el número es solo una parte (Bolo) o el total; unidad: las de UNIDADES en build.py;
                                                          mínimo opcional: dosis de la que no se baja (necesita etiqueta)
    N1 texto                                              padecimiento actual, con ___ para llenar
    N2 texto                                              diagnóstico presuntivo a considerar
    N3 texto                                              plan

`build.py` se detiene si falta una parte, si un id se repite o si no existe la fuente, el algoritmo o la calculadora.

## Reglas
- Las dosis salen de la fuente citada. Se escribe siempre vía, intervalo y máximo cuando lo hay.
- Lo que se marca vive solo en `sessionStorage` (`guardia-sesion`): no se guarda en el aparato ni se sincroniza. La app nunca pide nombre, expediente ni otro dato que identifique al paciente.
- «Lo de tu hospital» y «Mi formato de nota» viven en `localStorage` (`carrera-guardia-mias`) y se sincronizan: no son datos de pacientes.
- En pediatría toda dosis con «/kg» lleva `C`, y el peso va de 0.5 a 80 kg.
- La nota sigue los apartados de la NOM-004-SSA3-2012.
