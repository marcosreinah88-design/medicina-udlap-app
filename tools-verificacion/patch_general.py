#!/usr/bin/env python3
"""Verificación médica del resto de las materias (1º a 6º) sin fuente en tools-s12, 23 dic 2026.

Uso: python3 tools-verificacion/patch_general.py
Idempotente: cada cambio busca el texto original una sola vez; si ya está el nuevo, no hace nada.
Las guías de tools-s12 (Dermatología, Obstetricia, Microbiología, Fisiología Clínica) se corrigen en su
fuente `tools-s12/guias/*.txt`. Fuentes de cada dato: docs/verificacion-medica.md
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from patch_farmaco import RAIZ, cambiar  # noqa: E402

ESTILO = 'border-left:4px solid #f26b21;background:color-mix(in srgb,currentColor 6%,transparent);padding:10px 14px;margin:14px 0;border-radius:8px'


def caja(titulo, *puntos):
    """Recuadro «Actualizado» que se lee igual en claro y en oscuro."""
    cuerpo = puntos[0] if len(puntos) == 1 else '<ul style="margin:6px 0 0;padding-left:20px">' + ''.join('<li>%s</li>' % p for p in puntos) + '</ul>'
    return '<div class="act-verif" style="%s"><b>%s †.</b> %s</div>' % (ESTILO, titulo, cuerpo)


def despues(ancla, texto):
    return (ancla, ancla + texto)


def antes(ancla, texto):
    return (ancla, texto + ancla)


C = {}

C['s4/apps/simulacion-iv.html'] = [
    ('<tr><td>QRS estrecho regular (TSV, flutter)</td><td class="dose">50–100 J</td></tr>',
     '<tr><td>QRS estrecho regular (TSV)</td><td class="dose">100 J †</td></tr>\n        <tr><td>Flutter auricular</td><td class="dose">200 J †</td></tr>'),
    ('<td class="dose">120–200 J bifásico</td>', '<td class="dose">200 J bifásico o más †</td>'),
    antes('    <p class="callout">Como lo vieron en clase: pide consentimiento, seda, pon gel',
          '    ' + caja('Actualizado (AHA 2025)',
                        'Las energías de la tabla ya son las de 2025. Antes se enseñaba 50–100 J para TSV y flutter y 120–200 J para FA, y muchos bancos lo siguen preguntando así.',
                        'La TV polimórfica se trata siempre como inestable: desfibrilar, no sincronizar.',
                        'La adenosina sirve en la taquicardia de QRS ancho solo si es regular, monomórfica y el paciente está estable.',
                        'Paro: primero acceso IV e intraósea si falla; amiodarona y lidocaína tienen evidencia equivalente; la doble desfibrilación secuencial no tiene utilidad establecida.') + '\n'),
    ('SpO₂ <span class="dose">92–98 %</span> (algunas tarjetas dicen 94–99 %; evita hiperoxia).',
     'SpO₂ <span class="dose">90–98 %</span> (AHA 2025†; antes 92–98 %, y algunas tarjetas dicen 94–99 %). Evita la hiperoxia.'),
    ('Control de temperatura (clásico <span class="dose">32–36 °C</span>) y evitar fiebre.',
     'Control de temperatura <span class="dose">32–37.5 °C</span> si no obedece órdenes (AHA 2025†; clásico 32–36 °C) y evitar fiebre.'),
    ('0.9 mg/kg</span> (máx 90 mg), 10 % en bolo, resto en 60 min.</li>',
     '0.9 mg/kg</span> (máx 90 mg), 10 % en bolo, resto en 60 min. Actualizado (AHA/ASA 2026)†: la <b>tenecteplasa</b> <span class="dose">0.25 mg/kg</span> (máx 25 mg) en un solo bolo es equivalente en esa ventana.</li>'),
    ('Rx de tórax y pelvis AP, eFAST.</p>',
     'Rx de tórax y pelvis AP, eFAST.</p>\n    ' + caja('Actualizado (ATLS 11.ª edición, 2025)',
        'Hemorragia: poco cristaloide, solo como puente; pasar pronto a sangre total o a componentes balanceados 1:1:1.',
        'Hipotensión permisiva hasta controlar el sangrado, <b>excepto en trauma craneoencefálico</b>, donde se cuida la PAS por arriba de 100–110 mmHg según la edad.',
        'La restricción de movimiento de la columna es selectiva, no para todos; para intubar se prefiere el videolaringoscopio.',
        'Tu clase usa 1 L de cristaloide tibio: así lo preguntan todavía, como tope y no como meta.')),
]

C['s4/apps/cirugia.html'] = [
    ('leucocitos &gt;12,000, &lt;4,000 o &gt;10% bandas.</div>`',
     'leucocitos &gt;12,000, &lt;4,000 o &gt;10% bandas.</div>\n' + caja('Actualizado (Sepsis-3 y Surviving Sepsis 2026)',
        'El SRIS describe la respuesta inflamatoria y todavía sirve para <b>tamizar</b>, pero ya no define sepsis. Sepsis = infección + disfunción orgánica (SOFA +2). Choque séptico = vasopresor para PAM ≥65 y lactato &gt;2 mmol/L a pesar de líquidos.') + '`'),
    ('No prolongar la profilaxis más de <b>24 h</b>.',
     'No prolongar la profilaxis más de <b>24 h</b>. Actualizado (OMS y CDC)†: lo recomendado es <b>suspenderla al cerrar la herida</b>; seguirla no baja la infección.'),
    ('Sin epinefrina en dedos, pene, nariz y orejas.',
     'Sin epinefrina en dedos, pene, nariz y orejas (regla de clase; actualizado†: en los dedos la evidencia actual muestra que lidocaína con epinefrina diluida es segura si no hay enfermedad vascular).'),
]

C['s4/apps/inmunologia.html'] = [
    antes('  <p class="prose">SIRS clínico: fiebre o hipotermia,',
          '  ' + caja('Actualizado (Sepsis-3, 2016)',
                      'Esta cadena es la clásica de tus notas. Desde 2016 <b>«sepsis grave» ya no existe</b>: sepsis es infección con disfunción de órganos, y choque séptico es sepsis que necesita vasopresor para PAM ≥65 y tiene lactato &gt;2 mmol/L aun con líquidos.') + '\n'),
    ('Choque séptico: no responde, requiere aminas."]',
     'Choque séptico: no responde, requiere aminas. Actualizado†: Sepsis-3 eliminó el término sepsis grave."]'),
    ('tétanos cada 10 años, neumococo cada 5)',
     'tétanos cada 10 años; el neumococo ya no se repite cada 5: hoy es una dosis única de conjugada, PCV20 en México desde los 60 años†)'),
]

C['s4/apps/nutricion.html'] = [
    ('potasio &lt;4 g/día (E1–2); calcio &lt;2000 mg/día."',
     'potasio &lt;4 g/día (E1–2); calcio &lt;2000 mg/día.",\n  "<b>Actualizado (KDIGO 2024)†</b>: proteína <b>0.8 g/kg/día</b> en G3–G5 sin diálisis y evitar más de 1.3 g/kg/día; la muy baja (0.3–0.4 g/kg con cetoanálogos) solo en casos elegidos y vigilados. Sodio <b>&lt;2 g/día</b>. Potasio y fósforo se ajustan a cada paciente, no con un tope fijo."'),
]

C['s4/apps/hematologia.html'] = [
    ('Recaída: vemurafenib (anti‑BRAF), moxetumomab.', 'Recaída: vemurafenib (anti‑BRAF) con o sin rituximab (el moxetumomab se retiró del mercado de EUA en 2023†).'),
]

C['s5/cirugia/index.html'] = [
    ('<b>prevalencia 5060 (3.7 %)</b>.</li></ul>',
     '<b>prevalencia 5060 (3.7 %)</b>.</li><li><b>Actualizado (GLOBOCAN 2024)†:</b> mundo 70 714 casos y 9240 muertes; México 2588 casos (18.º lugar), 749 muertes y prevalencia a 5 años de 8700. Los números de 2012 son los de tu clase y del examen.</li></ul>'),
    ('["Estadificación TNM, grado y riesgo",`',
     '["Estadificación TNM, grado y riesgo",`' + caja('Actualizado (TNM 8.ª edición)',
        'La clase usa el TNM de 2010. En el vigente <b>T2 = cuerpo esponjoso</b> y <b>T3 = cuerpo cavernoso</b>, con o sin invasión de la uretra, que ya no define la T. En el examen de la clase T3 sigue siendo uretra.')),
    ('T2 invade cuerpo esponjoso o cavernoso; T3 la uretra; T4 otras estructuras."',
     'T2 invade cuerpo esponjoso o cavernoso; T3 la uretra; T4 otras estructuras. Actualizado†: esto es el TNM 2010; en la 8.ª edición T2 es esponjoso y T3 cavernoso, con o sin uretra."'),
    ('"T2 = cuerpos esponjoso o cavernoso; T3 = uretra."',
     '"T2 = cuerpos esponjoso o cavernoso; T3 = uretra (TNM 2010, el de tu clase). En la 8.ª edición†: T2 esponjoso, T3 cavernoso."'),
]

C['s5/oftalmo/index.html'] = [
    ('Neonato: 25–50 mg/kg IV o IM dosis única (máx. 125 mg)', 'Neonato: 25–50 mg/kg IV o IM dosis única (máx. 250 mg, CDC†; antes 125 mg)'),
    ('Ceftriaxona 25–50 mg/kg (máx. 125 mg) dosis única', 'Ceftriaxona 25–50 mg/kg (máx. 250 mg†) dosis única'),
    ('<td>1 g dosis única (tracoma: 20 mg/kg dosis única)</td><td>Tratar a la pareja</td>',
     '<td>1 g dosis única (tracoma: 20 mg/kg dosis única)</td><td>Tratar a la pareja. Actualizado (CDC)†: en el adulto no embarazado la primera elección es doxiciclina 7 días; la azitromicina es la alternativa y la de elección en el embarazo</td>'),
    ('Prostaglandinas (1.ª línea), betabloqueadores, colinérgicos; trabeculoplastia;',
     'Prostaglandinas (1.ª línea), betabloqueadores, colinérgicos; trabeculoplastia (actualizado, AAO†: la selectiva con láser, SLT, ya es opción de <b>primera línea</b>, antes que las gotas);'),
]

C['s5/otorrino/index.html'] = [
    ('"Alergia o resistencia: claritromicina 500 mg VO o azitromicina 500 mg VO."',
     '"Alergia o resistencia: claritromicina 500 mg VO o azitromicina 500 mg VO.","Actualizado (CDC)†: la primera elección es penicilina V o amoxicilina sola por 10 días; no hay estreptococo A resistente a penicilina, así que el clavulanato no hace falta de entrada."'),
    ('"Niño con SAOS 40–50% en PSG:',
     '"Actualizado†: la tirzepatida es el primer fármaco aprobado (FDA, diciembre de 2024) para SAOS moderada a grave en adultos con obesidad, junto con dieta y ejercicio.","Niño con SAOS 40–50% en PSG:'),
    ('"Obstrucción glótica del 50% o dificultad respiratoria: operar."',
     '"Obstrucción glótica del 50% o dificultad respiratoria: operar.","Actualizado†: en agosto de 2025 la FDA aprobó la primera inmunoterapia para papilomatosis recurrente en adultos (zopapogene imadenovec); la cirugía sigue siendo la base."'),
]

C['s5/psiquiatria/index.html'] = [
    ('la ha probado (ENCODAT 2016‑17)</span></div>', 'la ha probado (ENCODAT 2016‑17). Actualizado†: 12.0 % en ENCODAT 2025</span></div>'),
]

C['s5/imagenologia/index.html'] = [
    ('hepatitis B y C 10%, NASH 10–15%.', 'hepatitis B y C 10%, NASH 10–15% (hoy se llama MASH†).'),
    ('se diagnostica hepatocarcinoma sin biopsia."',
     'se diagnostica hepatocarcinoma sin biopsia. Actualizado (LI-RADS)†: basta desde <b>1 cm<\\/b> si hay realce arterial y lavado."'),
    ('metralla en ojos, prótesis metálicas, claustrofobia."',
     'metralla en ojos, prótesis metálicas, claustrofobia. Actualizado†: muchos marcapasos y prótesis actuales son <b>compatibles con RM bajo condiciones</b>; se revisa el modelo antes de negar el estudio."'),
    ('heterogéneo, necrosis, hemorragia y anillo grueso."',
     'heterogéneo, necrosis, hemorragia y anillo grueso. Actualizado (OMS 2021)†: «difuso» y «anaplásico» ya son <b>astrocitoma IDH mutado grado 2, 3 o 4<\\/b>; glioblastoma se reserva para el <b>IDH no mutado<\\/b>."'),
    ('tamizaje de los 40 a los 69 años."', 'tamizaje de los 40 a los 69 años, cada 2 años†."'),
]

PIE = '  </section>'
C['s6/artefactos/infectologia.html'] = {
    'snc': caja('Actualizado',
        '<b>Criptococo con VIH (OMS 2022):</b> anfotericina B liposomal 10 mg/kg en dosis única, más flucitosina y fluconazol 14 días.',
        '<b>Neurocisticercosis (IDSA/ASTMH):</b> albendazol solo con 1–2 quistes viables y albendazol + praziquantel con más de 2; siempre esteroide antes, y fondo de ojo previo.'),
    'itu': caja('Actualizado (IDSA 2025)',
        'No complicada = infección limitada a la vejiga, sin fiebre ni datos sistémicos, en mujer <b>o en hombre</b>. Complicada = la que sale de la vejiga (fiebre, dolor lumbar, bacteriemia) o con sonda.',
        'En la complicada que mejora bastan 5–7 días de fluoroquinolona o 7 días de otro antibiótico.'),
    'cardio': caja('Actualizado (Duke-ISCVID 2023 y ESC 2023)',
        'Los criterios de Duke suman la TC cardiaca, el PET/TC y la inspección en cirugía como criterios mayores.',
        'El paciente estable puede terminar el tratamiento por vía oral después de la fase IV inicial.',
        'En <i>S. aureus</i> de válvula nativa ya no se agrega gentamicina.'),
    'gibact': caja('Actualizado',
        '<b><i>C. difficile</i>:</b> fidaxomicina es la preferida y vancomicina oral la alternativa; el metronidazol ya no es primera línea. El bezlotoxumab se dejó de vender en enero de 2025.',
        '<b>Tifoidea:</b> por la resistencia a fluoroquinolonas se empieza con ceftriaxona o azitromicina, y con carbapenémico si viene de zona con cepas extensamente resistentes.',
        '<b>Cólera:</b> hidratar es lo que salva; si se da antibiótico, doxiciclina en dosis única.'),
    'hepa': caja('Actualizado (OMS 2024 y AASLD/IDSA 2025)',
        '<b>Hepatitis B:</b> los umbrales para tratar bajaron y hoy se trata a más personas; primera línea tenofovir o entecavir.',
        '<b>Hepatitis C:</b> antivirales pangenotípicos de 8–12 semanas, sin ajuste por enfermedad renal.',
        '<b>Hepatitis D:</b> ya hay bulevirtida, que bloquea la entrada del virus (no está disponible en todos los países).'),
}

C['s6/artefactos/salud-publica.html'] = [
    ('Son <mark>11 funciones</mark>:</p>',
     'Son <mark>11 funciones</mark>:</p>\n  ' + caja('Actualizado (OPS 2020)', 'La OPS renovó la lista: siguen siendo 11, pero ordenadas en un ciclo de evaluar, formular políticas, asignar recursos y garantizar acceso. La tabla de abajo es la original, que es la de la clase.')),
    ('<li><b>IC 95%</b>: el área entre los percentiles 2.5 y 97.5.',
     '<li><b>IC 95%</b>: el área entre los percentiles 2.5 y 97.5. <b>Precisión†:</b> significa que, si el estudio se repitiera muchas veces, 95 de cada 100 intervalos contendrían el valor verdadero; no es «95 % de probabilidad» de que esté en este.'),
]

C['anki/infectologia.json'] = [
    ('"Ejemplo de evasión inmune por variación antigénica","Trypanosoma cruzi."',
     '"Ejemplo de evasión inmune por variación antigénica","Trypanosoma brucei (enfermedad del sueño). Corrección †: la tarjeta decía T. cruzi, que evade escondiéndose dentro de la célula."'),
]


def main():
    for ruta, cambios in C.items():
        p = os.path.join(RAIZ, ruta)
        s = o = open(p, encoding='utf-8').read()
        if isinstance(cambios, dict):  # una caja al final de cada <section id>
            for sec, texto in cambios.items():
                if texto in s:
                    continue
                k = s.index('id="%s"' % sec)
                f = s.index(PIE, k)
                s = s[:f] + '    ' + texto + '\n' + s[f:]
        else:
            for viejo, nuevo in cambios:
                if nuevo in s:
                    continue
                if s.count(viejo) == 1:
                    s = s.replace(viejo, nuevo)
                else:
                    s = cambiar(s, viejo, nuevo, ruta)
        if s != o:
            open(p, 'w', encoding='utf-8').write(s)
        print(ruta, 'cambiada' if s != o else 'sin cambios')


if __name__ == '__main__':
    main()
