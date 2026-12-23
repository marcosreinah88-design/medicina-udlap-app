"""Verificación médica de Gastro: mismas correcciones en exámenes, simulacros y simulador de casos.

Uso: python3 tools-verificacion/patch_gastro_extra.py <archivo.html|casos.json> …
Los tres exámenes del Bloque III citan el artículo del curso: la pregunta se queda como la pide el
artículo y la explicación agrega «Actualizado (guía año)†». Idempotente. Correrlo después de
tools-extra/patch_*.py si se rearman esas páginas. Fuentes: docs/verificacion-medica.md.
"""
import sys

OCA = " Actualizado†: el ácido obeticólico se retiró del mercado (Europa 2024, EUA 2025); hoy la segunda línea son los agonistas PPAR (elafibranor, seladelpar) o un fibrato."
SOF = "ya no se evita con TFGe <30 ni en diálisis (actualizado, AASLD-IDSA†)"
POR = " Actualizado†: el riesgo de cáncer es menor de lo que se creía; se opera sobre todo si la calcificación es parcial (en parches) o hay síntomas."
C = [
 # exámenes del Bloque III
 ("el sofosbuvir se evita solo con TFGe <30.", "el sofosbuvir " + SOF + "."),
 ("less than 30 mL/min per 1.73 m2\\\"*.", "less than 30 mL/min per 1.73 m2\\\"*. Actualizado (AASLD-IDSA)†: hoy se usa sin ajuste en cualquier grado de enfermedad renal, incluida la diálisis."),
 ("solo el interferón ha demostrado beneficio.", "el interferón pegilado ha demostrado beneficio. Actualizado†: la bulevirtida, que bloquea la entrada del virus, ya está aprobada y es el tratamiento preferido donde existe."),
 ("con dosis aprobadas se suspende en menos del 10 %.", "con dosis aprobadas se suspende en menos del 10 %." + OCA),
 ("(with a maximum dose of 10 mg twice per week)\\\"*.", "(with a maximum dose of 10 mg twice per week)\\\"*." + OCA),
 ("vigila creatinina, mialgias y la interacción con estatinas.", "vigila creatinina, mialgias y la interacción con estatinas." + OCA),
 ("in Western Pacific and African regions (68% of the cases)\\\"*.", "in Western Pacific and African regions (68% of the cases)\\\"*. Actualizado (OMS 2024)†: 254 millones."),
 ("La excepción clásica es la vesícula en porcelana.", "La excepción clásica es la vesícula en porcelana." + POR),
 ("which is associated with an increased risk of gallbladder cancer\\\"*.", "which is associated with an increased risk of gallbladder cancer\\\"*." + POR),
 # simulador de casos
 ("se usa andexanet o concentrado de complejo protrombínico.†", "se usa concentrado de complejo protrombínico (el andexanet se retiró del mercado de EUA en diciembre de 2025).†"),
 ("Considerar andexanet alfa por sangrado que amenaza la vida y no responde.", "Considerar concentrado de complejo protrombínico por sangrado que amenaza la vida y no responde (el andexanet se retiró en EUA en 2025†)."),
 ("vacuna posexposición (12 meses a 40 años).", "vacuna posexposición desde los 12 meses, sin límite de edad (en >40 años se puede sumar inmunoglobulina; actualizado, CDC†)."),
 ('"Ácido obeticólico o bezafibrato"', '"Agonista PPAR (elafibranor, seladelpar) o bezafibrato"'),
 ("(obeticólico, fibratos o agonistas PPAR) para frenar la progresión.†", "(agonistas PPAR o fibratos; el obeticólico se retiró del mercado) para frenar la progresión.†"),
 ("respuesta al año; 2.ª línea obeticólico o bezafibrato.", "respuesta al año; 2.ª línea agonista PPAR o bezafibrato (el obeticólico se retiró†)."),
 ("(elafibranor, seladelpar u obeticólico)", "(elafibranor o seladelpar)"),
 ("agregar fibrato/agonista PPAR u obeticólico.", "agregar agonista PPAR o fibrato (el obeticólico se retiró†)."),
 ("El obeticólico es segunda línea aprobada, pero empeora el prurito. †", "El obeticólico empeora el prurito y ya se retiró del mercado (Europa 2024, EUA 2025). †"),
 ("Segunda línea: obeticólico (empeora el prurito) o bezafibrato (lo mejora; vigilar creatinina).", "Segunda línea: agonista PPAR o bezafibrato (mejora el prurito; vigilar creatinina). El obeticólico lo empeoraba y se retiró†."),
 ("Asintomática → no operar, salvo vesícula en porcelana.", "Asintomática → no operar, salvo vesícula en porcelana (sobre todo si la calcificación es parcial†)."),
 ("Litiasis asintomática: no operar, excepto vesícula en porcelana.", "Litiasis asintomática: no operar, excepto vesícula en porcelana (sobre todo si la calcificación es parcial†)."),
]
for ruta in sys.argv[1:]:
    s = open(ruta, encoding="utf-8").read(); n = 0
    for v, k in C:
        if k in v: raise SystemExit("cambio mal escrito: " + v)
        # lo ya cambiado se protege para que correrlo dos veces no repita el agregado
        s = s.replace(k, "\0"); n += s.count(v); s = s.replace(v, "\0").replace("\0", k)
    open(ruta, "w", encoding="utf-8").write(s)
    print(ruta, n, "cambios")
