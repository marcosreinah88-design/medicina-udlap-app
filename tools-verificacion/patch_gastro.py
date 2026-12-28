#!/usr/bin/env python3
"""Verificación médica de Gastroenterología (23 dic 2026): corrige y marca lo desactualizado.

Uso: python3 tools-verificacion/patch_gastro.py site/s5/gastro/index.html site/s5/hepatobiliar/index.html site/s5/esofago/index.html

Las tres páginas guardan los temas en `window.RB`; un tema que no esté en la página se salta.
Es idempotente: si el texto nuevo ya está, no hace nada; si no encuentra ni el viejo ni el nuevo, falla.
Fuentes y razones: docs/verificacion-medica.md
"""
import json
import re
import sys

RB = re.compile(r'<script>window\.RB=(\{.*?\});</script>', re.S)
C = []  # (tema, ruta, viejo, nuevo)


def r(tema, ruta, viejo, nuevo):
    C.append((tema, ruta, viejo, nuevo))


def aviso(tema, sec, titulo, cuerpo):
    """Recuadro al final de la sección `sec`."""
    C.append((tema, 'secs/%d/h' % sec, None,
              '<aside class="callout c-alerta"><div class="callout-h"><span class="callout-k">%s †</span></div>%s</aside>' % (titulo, cuerpo)))


# ── Esófago y estómago ──────────────────────────────────────────────
r('erge', 'nums/2/0', '6 semanas', '6–8 semanas')
r('erge', 'nums/2/1', 'confirma el diagnóstico clínico', 'apoya el diagnóstico, no lo confirma †')
r('erge', 'pearls/4', 'Respuesta a IBP por 6 semanas confirma ERGE, pero la respuesta a placebo es común.',
  'La respuesta a IBP (6 semanas en el artículo, 8 en la guía ACG 2022 †) apoya ERGE, pero no la confirma: la respuesta a placebo es común.')
r('erge', 'cards/8/1', '6 semanas, una vez al día.', '8 semanas, una vez al día antes de comer (ACG 2022 †); el artículo dice 6.')
aviso('erge', 5, 'Actualizado (ACG 2022 y Lyon 2.0, 2023)',
      '<ul><li>La prueba con IBP dura <strong>8 semanas</strong>, una vez al día antes de comer. Que mejore <strong>no confirma</strong> ERGE.</li>'
      '<li><strong>Confirman ERGE:</strong> esofagitis <strong>Los Ángeles B, C o D</strong>, Barrett con biopsia, estenosis péptica o pH &lt;4 más del <strong>6 %</strong> del tiempo sin IBP. El grado A no basta.</li>'
      '<li>Con pH &lt;4 entre 4 y 6 % del tiempo el resultado es dudoso; menos de 4 % va en contra.</li>'
      '<li>Si haces endoscopia para diagnosticar, suspende el IBP <strong>2 a 4 semanas</strong> antes.</li></ul>')

HP = ('<ul><li><strong>Primera línea en México: cuádruple con bismuto por 14 días.</strong> El V Consenso Mexicano (2026) la prefiere porque la resistencia a claritromicina supera 15 % (cerca de 24 %).</li>'
      '<li>Triple con claritromicina: solo si la <strong>susceptibilidad está demostrada</strong> (ACG 2024) o la resistencia local es baja.</li>'
      '<li>Concomitante: alternativa si no hay bismuto (México). La ACG 2024 no la sugiere sobre la cuádruple con bismuto.</li>'
      '<li>Alternativas de la ACG 2024 sin alergia a penicilina: triple con <strong>rifabutina</strong> o doble con <strong>vonoprazán + amoxicilina</strong>, 14 días.</li>'
      '<li>Si falla la cuádruple con bismuto: <strong>rifabutina</strong> triple. Levofloxacino, solo con cepa sensible: en México la resistencia a quinolonas ronda 60 %.</li>'
      '<li>Sin tetraciclina, la doxiciclina es sustituto aceptado en México.</li></ul>')
aviso('ulcera', 3, 'Actualizado (V Consenso Mexicano 2026 y ACG 2024)', HP)
aviso('hpylori', 4, 'Actualizado (V Consenso Mexicano 2026 y ACG 2024)', HP)
r('ulcera', 'esencial', '<strong>cuádruple con bismuto</strong> o concomitante.', '<strong>cuádruple con bismuto</strong> (concomitante solo si no hay bismuto †).')
r('ulcera', 'algos/1/nodes/b/text', '14 días; metronidazol si alergia a penicilina.',
  '14 días; metronidazol si alergia a penicilina. La ACG 2024 pide además susceptibilidad demostrada †.')
r('ulcera', 'algos/1/nodes/c/q', 'cuádruple con bismuto o concomitante. ¿Falló?', 'cuádruple con bismuto 14 días (concomitante solo si no hay bismuto †). ¿Falló?')
r('ulcera', 'algos/1/nodes/d/q', 'cuádruple con bismuto o con levofloxacino. ¿Falló otra vez?',
  'cuádruple con bismuto si no se usó; si ya se usó, rifabutina triple (ACG 2024 †). Levofloxacino solo con cepa sensible †. ¿Falló otra vez?')
r('ulcera', 'mcq/4/e', 'se prefiere cuádruple con bismuto o concomitante;', 'se prefiere cuádruple con bismuto (concomitante solo si no hay bismuto †);')
r('hpylori', 'algos/0/nodes/e/text', '14 días. Si falla:', '14 días, de preferencia con susceptibilidad demostrada (ACG 2024 †). Si falla:')
r('hpylori', 'algos/0/nodes/g/text', 'Segunda línea con <strong>levofloxacino</strong> (si es sensible o resistencia &lt;15%); si no,',
  'Segunda línea con <strong>levofloxacino</strong> solo si la cepa es sensible (en México la resistencia ronda 60 % †); si no,')
r('hpylori', 'mcq/8/e', 'ir a rescate.', 'ir a rescate. Precisión †: en México la resistencia ronda 60 %, así que sin prueba de sensibilidad la opción es rifabutina triple (ACG 2024).')

ANDEX = 'Andexanet alfa salió del mercado de EUA en diciembre de 2025 por trombosis (14.6 % contra 6.9 % con el manejo habitual).'
r('stda', 'secs/2/h', '(idarucizumab, andexanet alfa)', '(idarucizumab para dabigatrán; andexanet alfa ya no se vende en EUA †)')
r('stda', 'secs/5/h', 'Baveno VII lo recomienda en várices esofágicas o GOV1/GOV2 controladas pero con alto riesgo.',
  'Baveno VIII (2026) lo recomienda en ≤72 h, idealmente &lt;24 h: Child-Pugh C 10–13, Child-Pugh B &gt;7 con sangrado activo o GPVH ≥20 mmHg †.')
r('stda', 'pearls/13', 'DOAC: solo suspender.', 'DOAC: solo suspender. La guía ACG-CAG 2022 no sugiere la vitamina K, porque tarda †.')
r('stda', 'cards/27/1', 'Vitamina K + complejo protrombínico de 4 factores.',
  'Complejo protrombínico de 4 factores. El artículo agrega vitamina K; la ACG-CAG 2022 no la sugiere porque tarda †.')
r('stda', 'mcq/10/e', 'requiere menos volumen que el plasma.',
  'requiere menos volumen que el plasma. Precisión †: la ACG-CAG 2022 no sugiere agregar vitamina K en el sangrado agudo, porque tarda al menos 24 h.')
aviso('stda', 2, 'Actualizado (ACG-CAG 2022 y FDA 2025)',
      '<ul><li><strong>Warfarina:</strong> lo que revierte rápido es el <strong>complejo protrombínico</strong>. El artículo agrega vitamina K; la guía ACG-CAG 2022 no la sugiere en el sangrado agudo, porque el INR tarda al menos 24 h en cambiar.</li>'
      '<li><strong>Apixabán y rivaroxabán:</strong> ' + ANDEX + ' La base sigue siendo suspender y reanimar.</li></ul>')

# ── Intestino ───────────────────────────────────────────────────────
r('celiaquia', 'mcq/1/e', 'aún no se recomienda en adultos;', 'no se recomienda en adultos según la ACG 2023 (la guía europea 2025 lo permite de forma condicional solo en menores de 45 años †);')
aviso('celiaquia', 3, 'Actualizado (guía europea ESsCD 2025)',
      '<p>La guía europea ya permite, de forma <strong>condicional</strong>, el diagnóstico sin biopsia en <strong>menores de 45 años</strong> con tTG-IgA <strong>≥10× LSN</strong> y una segunda muestra positiva, decidido por el especialista junto con el paciente. '
      'La ACG 2023 mantiene la biopsia en todos los adultos. En un examen, contesta <strong>biopsia en el adulto</strong> salvo que pregunten por la guía europea.</p>')
r('crohn', 'secs/5/h', 'Evidencia alta; primero en pacientes ya expuestos a biológicos',
  'Evidencia alta; tras un anti-TNF se prefiere sobre ustekinumab (ACG 2025 †)')
aviso('crohn', 5, 'Actualizado (ACG 2025)',
      '<ul><li>Los anti-p19 (IL-23) ya son tres: <strong>risankizumab, guselkumab y mirikizumab</strong>, para inducir y mantener.</li>'
      '<li>En enfermedad moderada a grave <strong>no hace falta fallar antes</strong> a tiopurinas o metotrexato para iniciar terapia avanzada.</li>'
      '<li>La mesalazina sigue sin recomendarse; la sulfasalazina solo cabe en enfermedad leve del colon.</li></ul>')
r('cuci', 'secs/5/h', '<td>Mirikizumab (anti-p19 IL-23)</td>', '<td>Mirikizumab (anti-p19 IL-23); también guselkumab y risankizumab †</td>')
aviso('cuci', 5, 'Actualizado (ACG 2025)',
      '<ul><li>Anti-p19 recomendados para inducir: <strong>guselkumab, mirikizumab y risankizumab</strong>.</li>'
      '<li>Moduladores S1P: <strong>ozanimod y etrasimod</strong>.</li>'
      '<li>Se recomienda <strong>vedolizumab sobre adalimumab</strong>. Tiopurina o metotrexato solos no sirven para inducir.</li>'
      '<li>En colitis grave aguda faltan datos para usar tofacitinib o upadacitinib de rutina: el rescate sigue siendo infliximab o ciclosporina.</li></ul>')
aviso('estrenimiento', 5, 'Actualizado (AGA-ACG 2023)',
      '<ul><li><strong>Recomendación fuerte:</strong> PEG; bisacodilo o picosulfato por periodos cortos (menos de 4 semanas) o de rescate; y, si fallan los de venta libre, linaclotida, plecanatida o prucaloprida.</li>'
      '<li><strong>Recomendación condicional:</strong> psyllium, sena, óxido de magnesio, lactulosa y lubiprostona.</li></ul>')
r('hemorragia', 'secs/3/h', '<b>andexanet alfa</b> para apixabán y rivaroxabán.</li>', '<b>andexanet alfa</b> para apixabán y rivaroxabán (guía de 2023; ver la actualización abajo †).</li>')
r('hemorragia', 'algos/1/nodes/rev/text', 'andexanet alfa (apixabán, rivaroxabán).',
  'andexanet alfa (apixabán, rivaroxabán), retirado de EUA en diciembre de 2025 por trombosis †.')
r('hemorragia', 'cards/11/1', 'Andexanet alfa (si la dosis fue en las últimas 24 h).',
  'Andexanet alfa, según la guía ACG 2023 (dosis en las últimas 24 h). Retirado de EUA en diciembre de 2025 por trombosis †.')
r('hemorragia', 'mcq/9/e', 'secuestra a los inhibidores del factor Xa.', 'secuestra a los inhibidores del factor Xa. ' + ANDEX + ' †')
r('hemorragia', 'mcq/17/q', '¿Qué reversor usas?', '¿Qué reversor específico indica la guía ACG 2023?')
r('hemorragia', 'mcq/17/e', '<strong>últimas 24 h</strong>.', '<strong>últimas 24 h</strong>. ' + ANDEX + ' †')
aviso('hemorragia', 3, 'Actualizado (FDA, diciembre de 2025)',
      '<p>' + ANDEX + ' La FDA concluyó que sus riesgos superan los beneficios. La guía ACG 2023 es anterior y todavía lo menciona. '
      'La base del manejo no cambia: suspender, reanimar y localizar el sangrado. <strong>Idarucizumab</strong> sigue vigente para dabigatrán.</p>')

# ── Hígado ──────────────────────────────────────────────────────────
r('virales', 'nums/0/0', '257 millones', '254 millones')
r('virales', 'nums/0/1', 'en el mundo (2015)', 'en el mundo (OMS, 2022 †)')
r('virales', 'nums/1/0', '&gt;71 millones', '50 millones')
r('virales', 'nums/1/1', 'de personas infectadas por VHC', 'de personas infectadas por VHC (OMS, 2022 †)')
r('virales', 'comps/1/rows/1/1', '<strong>257 millones</strong> con infección crónica', '<strong>254 millones</strong> con infección crónica (OMS, 2022 †)')
r('virales', 'comps/1/rows/1/2', '<strong>&gt;71 millones</strong> infectados', '<strong>50 millones</strong> infectados (OMS, 2022 †)')
r('virales', 'cards/15/1', '&gt;71 millones.', '50 millones (OMS, 2022 †). El artículo de 2021 decía &gt;71 millones.')
r('virales', 'esencial', 'Solo el <strong>interferón</strong> tiene beneficio probado.', 'Tratamiento de elección actual: <strong>bulevirtida</strong>, sola o con interferón pegilado †.')
r('virales', 'pearls/12', 'solo el interferón tiene beneficio probado.', 'se trata con bulevirtida, sola o con interferón pegilado †.')
r('virales', 'pearls/10', 'sofosbuvir se evita con TFGe &lt;30.', 'sofosbuvir ya se puede usar con TFGe &lt;30 y en diálisis, sin ajustar la dosis †.')
r('virales', 'secs/0/h', '<td><strong>PEG-IFN</strong> (RVS ≤25 %)</td>', '<td><strong>Bulevirtida</strong> † ± PEG-IFN (solo PEG-IFN: RVS ≤25 %)</td>')
r('virales', 'secs/11/h', 'excreción <strong>renal</strong> → evitar con <strong>TFGe &lt;30 mL/min/1.73 m²</strong>.',
  'excreción <strong>renal</strong>. Antes se evitaba con TFGe &lt;30 mL/min/1.73 m²; <strong>hoy se usa sin ajustar la dosis, también en diálisis</strong> †.')
r('virales', 'secs/11/h', 'Dos contraindicaciones que se preguntan', 'Dos precauciones que se preguntan')
r('virales', 'secs/3/h', '<strong>vacuna</strong> de <strong>12 meses a 40 años</strong>;', '<strong>vacuna</strong> desde los <strong>12 meses, sin límite de edad</strong> †;')
r('virales', 'pearls/14', 'profilaxis con vacuna de 12 meses a 40 años.', 'profilaxis con vacuna desde los 12 meses, sin límite de edad †.')
r('virales', 'comps/0/rows/10/1', 'Vacuna (12 meses a 40 años);', 'Vacuna (desde los 12 meses, sin límite de edad †);')
aviso('virales', 3, 'Actualizado (CDC)',
      '<ul><li>Sano de 12 meses a 40 años: una dosis de vacuna en las 2 semanas tras la exposición.</li>'
      '<li><strong>Mayor de 40 años: también vacuna</strong>; la inmunoglobulina (0.1 mL/kg) se agrega según el riesgo.</li>'
      '<li>Inmunocompromiso o hepatopatía crónica: vacuna <strong>más</strong> inmunoglobulina.</li></ul>')
aviso('virales', 7, 'Actualizado (OMS 2024, EASL 2025 y AASLD/IDSA 2025)',
      '<ul><li><strong>Con cirrosis:</strong> tratar siempre que haya ADN detectable, sin importar la ALT.</li>'
      '<li><strong>OMS 2024:</strong> tratar con fibrosis significativa (APRI &gt;0.5 o rigidez &gt;7 kPa), o con ADN &gt;2,000 UI/mL y ALT ≥30 U/L en hombres o ≥19 en mujeres.</li>'
      '<li><strong>EASL 2025:</strong> ADN ≥2,000 UI/mL más ALT alta, fibrosis, riesgo de CHC, inmunosupresión o riesgo de transmisión.</li>'
      '<li><strong>AASLD/IDSA 2025:</strong> conserva ALT ≥2× LSN con ADN &gt;2,000 (HBeAg −) o &gt;20,000 (HBeAg +). Agrega a los inmunotolerantes <strong>mayores de 40 años</strong> o con inflamación o fibrosis ≥F2.</li>'
      '<li><strong>Embarazo:</strong> tenofovir desde la semana 28 si el ADN es &gt;200,000 UI/mL.</li></ul>')
aviso('virales', 11, 'Actualizado (AASLD-IDSA)',
      '<ul><li><strong>Hepatitis C aguda:</strong> se trata al diagnosticar la viremia, sin esperar 6 meses a ver si se elimina sola.</li>'
      '<li><strong>Enfermedad renal o diálisis:</strong> los antivirales directos recomendados no necesitan ajuste, incluidos los que llevan sofosbuvir (ficha de la FDA cambiada en 2019).</li></ul>')
aviso('virales', 12, 'Actualizado (EMA 2023, FDA y AASLD 2026)',
      '<ul><li>Todo HBsAg positivo se busca VHD <strong>al menos una vez</strong>: anticuerpo y, si es positivo, ARN.</li>'
      '<li><strong>Bulevirtida</strong> ya está aprobada en Europa y, desde mayo de 2026, en EUA (8.5 mg subcutáneos al día). Es el fármaco preferido en adultos con viremia y enfermedad compensada, sola o con interferón pegilado.</li>'
      '<li>El interferón solo queda como alternativa si no hay bulevirtida. Suspenderla puede causar exacerbación grave de hepatitis B y D.</li></ul>')
r('virales', 'algos/1/nodes/agudaexp/text', '<strong>Hepatitis C aguda.</strong>', '<strong>Hepatitis C aguda.</strong> Trátala desde ahora, sin esperar 6 meses †.')

aviso('hai', 7, 'Actualizado (EASL 2025)',
      '<ul><li>El <strong>micofenolato</strong> ya es alternativa de <strong>primera línea</strong> a la azatioprina, con eficacia similar o mejor y menos efectos adversos.</li>'
      '<li>Es <strong>teratógeno</strong>: si hay posibilidad de embarazo, se prefiere azatioprina.</li>'
      '<li>La <strong>budesonida</strong> ya no se recomienda como primera línea.</li></ul>')
r('hai', 'mcq/17/e', 'es la segunda línea de elección ante intolerancia.', 'es la segunda línea de elección ante intolerancia. La EASL 2025 ya lo acepta también de primera línea †.')

OCA = 'retirado del mercado de EUA en 2025 †'
r('cbp', 'esencial', '<strong>ácido obeticólico</strong> (agonista FXR, aprobado; 5 → 10 mg/d; empeora el prurito) o <strong>bezafibrato</strong> 400 mg/d (pan-PPAR, fuera de indicación).',
  '<strong>agonistas PPAR</strong>: <strong>elafibranor</strong> o <strong>seladelpar</strong> †, o <strong>bezafibrato</strong> 400 mg/d (fuera de indicación). El ácido obeticólico (FXR) fue ' + OCA + '.')
r('cbp', 'pearls/8', 'Ácido obeticólico: agonista FXR, 5 mg → 10 mg; en Child-Pugh B/C 5 mg por semana; empeora el prurito.',
  'Segunda línea actual: agonistas PPAR (elafibranor, seladelpar) †. El ácido obeticólico (agonista FXR, empeora el prurito) fue ' + OCA + '.')
r('cbp', 'secs/6/h', '<tspan x="200" dy="13.42">ácido obeticólico</tspan><tspan x="200" dy="13.42">(aprobado) o</tspan><tspan x="200" dy="13.42">bezafibrato (fuera</tspan><tspan x="200" dy="13.42">de indicación)</tspan>',
  '<tspan x="200" dy="13.42">agonista PPAR:</tspan><tspan x="200" dy="13.42">elafibranor o</tspan><tspan x="200" dy="13.42">seladelpar †, o</tspan><tspan x="200" dy="13.42">bezafibrato</tspan>')
aviso('cbp', 6, 'Actualizado (AGA/AASLD 2026)',
      '<ul><li>El <strong>ácido obeticólico salió del mercado</strong> de EUA en 2025. Ya no es la segunda línea.</li>'
      '<li>Si el AUDC no basta, se agrega un <strong>agonista PPAR</strong>; si no se tolera, se usa en su lugar. Los aprobados desde 2024 son <strong>elafibranor</strong> y <strong>seladelpar</strong>.</li>'
      '<li>Seladelpar mejora el prurito, al contrario del ácido obeticólico.</li>'
      '<li>Medir la <strong>rigidez hepática</strong> ayuda a estimar el riesgo, y el AUDC se mantiene después del trasplante.</li></ul>')
r('cbp', 'secs/7/h', '<th scope="row">Inhibidores de SLC10A2</th><td>Solo ensayos</td>', '<th scope="row">Inhibidores de SLC10A2 (linerixibat)</th><td>Considerar en prurito moderado a grave (AGA/AASLD 2026 †)</td>')
r('cbp', 'comps/0/rows/0/2', 'Segunda línea aprobada', 'Era la segunda línea; ' + OCA)
r('cbp', 'comps/0/rows/7/2', 'Aprobado FDA y EMA', 'R' + OCA[1:])
r('cbp', 'comps/0/key', 'el AOC (FXR) es lo aprobado pero empeora el prurito, y el bezafibrato (pan-PPAR) lo mejora pero vigila creatinina y estatinas.',
  'se agrega un agonista PPAR (elafibranor o seladelpar †). El bezafibrato (pan-PPAR) mejora el prurito, pero vigila creatinina y estatinas. El AOC (FXR) lo empeoraba y fue ' + OCA + '.')
r('cbp', 'algos/1/nodes/oca/text', None,
  'Agregar un <strong>agonista PPAR</strong>: <strong>elafibranor</strong> o <strong>seladelpar</strong> (AGA/AASLD 2026 †). Alternativa fuera de indicación: <strong>bezafibrato 400 mg/d</strong> (cuidado con estatinas y creatinina). El ácido obeticólico fue ' + OCA + '.')
r('cbp', 'algos/1/nodes/ocab/text', None,
  'Decide con el hepatólogo y valora trasplante: hay pocos datos de segunda línea en enfermedad avanzada. El ácido obeticólico, que se usaba a dosis semanal, fue ' + OCA + '.')
r('cbp', 'cards/18/1', '5 mg/d; titular', 'Histórico: fue ' + OCA + '. Era 5 mg/d; titular')
r('cbp', 'mcq/8/o/4', 'considerar ácido obeticólico', 'agregar un agonista PPAR (elafibranor o seladelpar)')
r('cbp', 'mcq/8/e', 'la segunda línea aprobada es el <strong>ácido obeticólico</strong> (o bezafibrato fuera de indicación).',
  'la segunda línea actual es un <strong>agonista PPAR</strong> (AGA/AASLD 2026 †). El ácido obeticólico fue ' + OCA + '.')
r('cbp', 'mcq/9/q', '¿Cómo se dosifica el ácido obeticólico', '¿Cómo se dosificaba el ácido obeticólico (retirado de EUA en 2025 †)')
r('cbp', 'mcq/14/e', 'datos iniciales positivos.', 'la guía AGA/AASLD 2026 ya propone considerar linerixibat en prurito moderado a grave †.')

r('masld', 'nums/5/1', 'resmetirom: primer fármaco aprobado (FDA) para MASH', 'resmetirom: primer fármaco aprobado (FDA) para MASH; semaglutida se sumó en agosto de 2025 †')
r('masld', 'algos/0/nodes/tx/text', 'incretinas como semaglutida 2.4 mg/semana.', 'incretinas como semaglutida 2.4 mg/semana (aprobada por la FDA para MASH en agosto de 2025 †).')
aviso('masld', 8, 'Actualizado (FDA, agosto de 2025)',
      '<p>La <strong>semaglutida 2.4 mg por semana</strong> ya tiene aprobación acelerada de la FDA para <strong>MASH con fibrosis moderada a avanzada</strong>. Ya son dos fármacos aprobados: resmetirom y semaglutida. Ninguno está aprobado en cirrosis.</p>')

r('cirrosis', 'cards/16/1', '&gt;40 kPa sugiere HPCS; ≤40 kPa ayuda a descartarla.',
  'Baveno VII: &gt;40 kPa sugiere HPCS y ≤40 kPa ayuda a descartarla. Baveno VIII (2026): la confirma &gt;55 kPa †.')
aviso('cirrosis', 5, 'Actualizado (Baveno VIII, 2026)',
      '<ul><li>La tabla de arriba usa Baveno VII. En Baveno VIII la rigidez del bazo que <strong>confirma</strong> HPCS es <strong>&gt;55 kPa</strong> (equipo de 100 Hz); &lt;40 kPa sirve para evitar la endoscopia.</li>'
      '<li>El corte de ≥25 kPa <strong>no aplica en MASLD con obesidad</strong>: ahí se usa ANTICIPATE-NASH ≥75 %.</li>'
      '<li>No cambia el descarte: ≤15 kPa con plaquetas ≥150 × 10⁹/L.</li></ul>')

# ── Vías biliares y páncreas ────────────────────────────────────────
r('litiasis', 'pearls/10', 'salvo vesícula en porcelana.', 'salvo vesícula en porcelana, sobre todo con calcificación en parches †.')
r('litiasis', 'algos/1/nodes/porc/text', 'la vesícula en porcelana se asocia a cáncer de vesícula.',
  'la vesícula en porcelana se asocia a cáncer de vesícula, sobre todo si la calcificación es en parches. Si es completa y homogénea, sin síntomas, se puede observar †.')
r('litiasis', 'mcq/8/e', 'aun sin síntomas.', 'aun sin síntomas. Precisión †: el riesgo mayor es con calcificación <strong>en parches</strong>, como en este caso; si es completa y homogénea se puede observar.')
aviso('litiasis', 8, 'Actualizado (WSES 2020 y revisión de 2021)',
      '<ul><li><strong>Colecistitis aguda:</strong> operar lo antes posible. El límite de «temprana» es <strong>7 días desde el ingreso y 10 días desde el inicio de los síntomas</strong>, no solo las primeras 24 h.</li>'
      '<li><strong>Vesícula en porcelana:</strong> el riesgo de cáncer es menor de lo que se creía (0 a 6 % en series recientes) y se concentra en la calcificación <strong>en parches</strong> de la mucosa. Si es completa y no hay síntomas, observar es válido.</li></ul>')
aviso('colangitis', 8, 'Complemento (ASGE 2021)',
      '<p>La guía de EUA pone un plazo general: <strong>CPRE en ≤48 h</strong>. Con choque séptico que no responde a líquidos, considerar en <strong>&lt;24 h</strong>. Es compatible con Tokio 2018.</p>')

r('pancreas', 'nums/4/0', '5–10 mL/kg/h', '1.5 mL/kg/h')
r('pancreas', 'nums/4/1', 'ritmo de líquidos IV recomendado por la revisión en las primeras 24 h', 'ritmo de líquidos IV en la guía ACG 2024 †; el artículo todavía dice 5–10')
r('pancreas', 'esencial', 'en las primeras 24 h a <strong>5–10 mL/kg/h</strong>, de preferencia',
  'en las primeras 24 h a <strong>1.5 mL/kg/h</strong>, con bolo de 10 mL/kg solo si hay hipovolemia (ACG 2024 †; el artículo dice 5–10 mL/kg/h), de preferencia')
r('pancreas', 'secs/6/h', '>5–10 mL/kg/h en 24 h, Ringer<', '>1.5 mL/kg/h (ACG 2024 †), Ringer<')
r('pancreas', 'secs/6/h', 'Ritmo recomendado por la revisión: <strong>5–10 mL/kg/h</strong>.',
  'Ritmo actual: <strong>1.5 mL/kg/h</strong>, con bolo de 10 mL/kg solo si hay hipovolemia (ACG 2024 †). El artículo dice 5–10 mL/kg/h, ya desactualizado.')
r('pancreas', 'pearls/7', '(5–10 mL/kg/h en la revisión)', '(1.5 mL/kg/h según ACG 2024 †; el artículo dice 5–10)')
r('pancreas', 'cards/18/0', 'Ritmo de líquidos que recomienda la revisión', 'Ritmo de líquidos en la pancreatitis aguda')
r('pancreas', 'cards/18/1', '5–10 mL/kg/h en las primeras 24 h.', '1.5 mL/kg/h, con bolo de 10 mL/kg solo si hay hipovolemia (ACG 2024 †). El artículo dice 5–10 mL/kg/h.')
r('pancreas', 'mcq/15/q', '¿Qué ritmo de líquidos recomienda la revisión en las primeras 24 h?', 'No tiene hipovolemia. ¿Qué ritmo de líquidos recomienda la guía ACG 2024?')
r('pancreas', 'mcq/15/o/0', '1–2 mL/kg/h', '1.5 mL/kg/h')
r('pancreas', 'mcq/15/a', 4, 0)
r('pancreas', 'mcq/15/e', None,
  'El ritmo moderado es <strong>1.5 mL/kg/h</strong>, con bolo de 10 mL/kg solo si hay hipovolemia (ACG 2024 †). En WATERFALL el ritmo agresivo no mejoró la evolución y causó más sobrecarga. El artículo dice 5–10 mL/kg/h, ya desactualizado. Metas: <strong>FC &lt;120</strong> y <strong>uresis &gt;0.5 mL/kg/h</strong>.')
aviso('pancreas', 6, 'Actualizado (ACG 2024)',
      '<ul><li>No dar <strong>antibiótico profiláctico</strong>, ni en la forma grave: solo si hay sospecha de infección.</li>'
      '<li>En la forma leve, vía oral en <strong>24 a 48 h</strong> con dieta baja en grasa, sin pasar por líquidos claros.</li>'
      '<li>Biliar <strong>sin colangitis</strong>: no hacer CPRE temprana.</li>'
      '<li>Para prevenir la pancreatitis post-CPRE en alto riesgo: <strong>indometacina rectal</strong> y stent pancreático.</li></ul>')


def nodo(t, ruta):
    p = [int(x) if x.isdigit() else x for x in ruta.split('/')]
    o = t
    for x in p[:-1]:
        o = o[x]
    return o, p[-1]


def main(rutas):
    for ruta in rutas:
        s = open(ruta, encoding='utf-8').read()
        m = RB.search(s)
        d = json.loads(m[1])
        temas = {t['id']: t for t in d['topics']}
        n = 0
        for tema, camino, viejo, nuevo in C:
            if tema not in temas:
                continue
            o, k = nodo(temas[tema], camino)
            v = o[k]
            if not isinstance(v, str):
                if v != nuevo:
                    assert v == viejo, (tema, camino, v)
                    o[k] = nuevo
                    n += 1
                continue
            if nuevo in v:
                continue
            if viejo is None:
                o[k] = v + nuevo if camino.startswith('secs/') else nuevo
            else:
                assert v.count(viejo) == 1, (ruta, tema, camino, v.count(viejo), viejo[:60])
                o[k] = v.replace(viejo, nuevo)
            n += 1
        if n:
            j = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
            s = s[:m.start(1)] + j + s[m.end(1):]
            open(ruta, 'w', encoding='utf-8').write(s)
        print(ruta, n, 'cambios')


if __name__ == '__main__':
    main(sys.argv[1:])
