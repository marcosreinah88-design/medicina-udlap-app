#!/usr/bin/env python3
# Pancreatitis aguda (Bloque III, 5º): reescribe el tema «pancreas» completo con el artículo
# Mittal N, Oza VM, Muniraj T, Kothari TH. Diagnosis and Management of Acute Pancreatitis.
# Diagnostics 2025;15(3):258 (CC BY 4.0). Conserva los esquemas que ya tenía la guía y la
# fisiopatología complementaria (†); suma las figuras 1–6 del artículo y la 7 redibujada en español.
# Uso: python3 patch_pancreatitis.py s5/gastro/index.html s5/hepatobiliar/index.html
# Idempotente: marca data-pa="2" y no repite.
import json, re, sys

MARK = '<div data-pa="2" hidden></div>'
CRED = 'Mittal N, et al. <i>Diagnostics</i> 2025;15(3):258, figura {n} · CC BY 4.0'
C = '#B5487E'


def callout(kind, k, t, body):
    tt = f'<span class="callout-t">{t}</span>' if t else ''
    return f'<aside class="callout {kind}"><div class="callout-h"><span class="callout-k">{k}</span>{tt}</div>{body}</aside>'


def clave(t, p): return callout('c-clave', 'Concepto clave', t, f'<p>{p}</p>')
def ojo(p): return callout('c-ojo', 'Ojo en el examen', '', f'<p>{p}</p>')
def alerta(t, p): return callout('c-alerta', 'Alerta', t, f'<p>{p}</p>')
def perla(t, p): return callout('c-perla', 'Perla', t, f'<p>{p}</p>')
def h5(t): return f'<h5>{t}</h5>'
def p(t): return f'<p>{t}</p>'
def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def tabla(cols, rows):
    th = ''.join(f'<th>{c}</th>' for c in cols)
    tb = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
    return f'<div class="tbl"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>'


IMGS = {  # archivo: (figura del artículo, ancho, alto, pie)
    'pa-tc-necrosante.webp': (1, 1000, 718, 'TC con contraste: <strong>pancreatitis necrosante grave</strong>'),
    'pa-histo-hemorragia.webp': (2, 1000, 750, 'Histología (H&amp;E, 10×): pancreatitis aguda <strong>con hemorragia</strong> entre los acinos inflamados'),
    'pa-histo.webp': (3, 994, 745, 'Histología (H&amp;E, 10×): pancreatitis aguda, inflamación del parénquima acinar'),
    'pa-tc-won.webp': (4, 780, 864, 'TC: pancreatitis con <strong>necrosis encapsulada</strong> (walled-off necrosis, WON)'),
    'pa-tc-colecc.webp': (5, 819, 852, 'TC: pancreatitis <strong>intersticial</strong> aguda con una <strong>colección líquida peripancreática</strong> en formación'),
    'pa-tc-pseudoquiste.webp': (6, 833, 787, 'TC: <strong>pseudoquiste</strong> del páncreas'),
}


def foto(name, P):
    n, w, h, cap = IMGS[name]
    alt = re.sub(r'<[^>]+>', '', cap).replace('&amp;', '&')
    return (f'<figure class="fig" data-gx="{name}"><button type="button" class="fig-img" data-zoom="{P}{name}" aria-label="Ampliar imagen">'
            f'<img src="{P}{name}" width="{w}" height="{h}" loading="lazy" alt="{alt}"></button>'
            f'<figcaption>{cap} <span class="fig-hint">Toca para ampliar.</span><small class="gx-cred">{CRED.format(n=n)}</small></figcaption></figure>')


def fig7():
    """Figura 7 del artículo redibujada en español: de la pancreatitis aguda a la crónica."""
    s = []
    s.append('<defs><linearGradient id="pa7g" x1="0" x2="1" y1="0" y2="0">'
             '<stop offset="0" stop-color="#8FA8D8"/><stop offset=".3" stop-color="#9CCB4A"/>'
             '<stop offset=".62" stop-color="#EBC34A"/><stop offset="1" stop-color="#D9452B"/></linearGradient>'
             '<marker id="pa7a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fx-arrhead"/></marker></defs>')
    # factores
    s.append('<path d="M10 22 H386" class="fx-arr" stroke-dasharray="5 4" marker-end="url(#pa7a)"/>')
    s.append('<text x="10" y="12" font-size="10.5" class="fx-mut" font-weight="700">Genética · alcohol · tabaco · ataques de pancreatitis aguda o recurrente</text>')
    # barra de progresión
    s.append('<path d="M10 34 H350 V28 L392 46 L350 64 V58 H10 Z" style="fill:url(#pa7g);fill-opacity:.85"/>')
    s.append('<text x="20" y="49" font-size="11" font-weight="700" dominant-baseline="middle" style="fill:#1d2430">Progresión con cada episodio</text>')
    # etapas
    xs = [10, 105, 200, 295]
    names = ['Latente', 'Compensada', 'Transicional', 'Descompensada']
    for x, n in zip(xs, names):
        s.append(f'<rect x="{x}" y="92" width="91" height="20" rx="4" style="fill:{C};fill-opacity:.13;stroke:{C};stroke-width:1"/>')
        s.append(f'<text x="{x + 45.5}" y="102.5" font-size="10.5" text-anchor="middle" class="fx-ink" font-weight="700" dominant-baseline="middle">{n}</text>')
    s.append(f'<rect x="113" y="70" width="75" height="18" rx="9" style="fill:#8E5BC2;fill-opacity:.18;stroke:#8E5BC2;stroke-width:1"/>'
             '<text x="150.5" y="79.5" font-size="10" text-anchor="middle" class="fx-ink" font-weight="700" dominant-baseline="middle">PC temprana</text>')
    # gráfica
    s.append('<path d="M10 120 V210 H392" class="fx-arr" style="fill:none"/>')
    s.append('<path d="M112 210 C116 140 124 126 140 126 C200 130 270 170 330 196" style="fill:none;stroke:#EF7B1A;stroke-width:2.2"/>')
    s.append('<path d="M196 210 C236 160 270 136 392 132" style="fill:none;stroke:#7A849A;stroke-width:2.2"/>')
    s.append('<text x="150" y="158" font-size="10" class="fx-ink"><tspan x="150" dy="0" style="fill:#EF7B1A;font-weight:700">Dolor abdominal</tspan></text>')
    s.append('<text x="392" y="162" font-size="10" text-anchor="end" class="fx-ink"><tspan x="392" dy="0">Deterioro de la función</tspan><tspan x="392" dy="12">exocrina y endocrina</tspan></text>')
    # cuña de cambios estructurales
    s.append(f'<path d="M10 232 L392 222 V262 L10 242 Z" style="fill:{C};fill-opacity:.16"/>')
    s.append('<text x="10" y="276" font-size="10" class="fx-ink"><tspan x="10" dy="0">Cambios del parénquima y los conductos:</tspan><tspan x="10" dy="12">tempranos, dilatación de ramas laterales</tspan></text>')
    s.append('<text x="392" y="276" font-size="10" text-anchor="end" class="fx-ink" font-weight="700"><tspan x="392" dy="0">Atrofia, dilatación del</tspan><tspan x="392" dy="12">conducto principal, calcificaciones</tspan></text>')
    svg = ('<svg viewBox="0 0 400 296" role="img" aria-label="Progresión de la pancreatitis aguda a crónica" class="fx" style="max-width:580px">'
           + ''.join(s) + '</svg>')
    return ('<figure class="fig" data-fig="pancreas-cronica">' + svg +
            '<figcaption>De la pancreatitis <strong>aguda</strong> a la <strong>crónica</strong>: los factores y los episodios repetidos '
            'empujan de la etapa latente a la descompensada. El <strong>dolor</strong> domina al inicio; al final manda la '
            '<strong>insuficiencia exocrina y endocrina</strong>. Redibujado en español de la figura 7 del artículo (Mittal y cols., 2025).</figcaption></figure>')


def grab(h, attr):
    m = re.search(r'<figure class="fig" ' + attr + r'.*?</figure>', h, flags=re.S)
    return m.group(0) if m else ''


def build(old, P):
    """old: dict título → html de las secciones actuales."""
    o = lambda t: old.get(t, '')
    f_dx = grab(o('Diagnóstico'), 'data-fig="pancreas-dx"')
    f_etio = grab(o('Etiologías'), 'data-fig="pancreas-etio"')
    f_atl = grab(o('Gravedad: Atlanta revisada y colecciones'), 'data-fig="pancreas-atlanta"')
    f_man = grab(o('Manejo hospitalario'), 'data-fig="pancreas-manejo"')
    f_step = grab(o('Necrosis, infección y abordaje escalonado'), 'data-fig="pancreas-stepup"')
    fis = o('Fisiopatología')
    f_fp = grab(fis, 'data-fig="pancreas-fp"')
    f_anat = grab(fis, 'data-gx="pancreas-anatomia.webp"')
    # bloque complementario (†) de la fisiopatología: de la tabla «Del mecanismo a la clínica» a la nota †
    m = re.search(r'<h5>Del mecanismo a la clínica</h5>.*?<p class="fp-nota">.*?</p>', fis, flags=re.S)
    comp = m.group(0) if m else ''
    auto = re.search(r'<aside class="callout c-clave"><div class="callout-h"><span class="callout-k">Concepto clave</span><span class="callout-t">Autodigestión</span>.*?</aside>', fis, flags=re.S)
    auto = auto.group(0) if auto else ''
    water = re.search(r'<aside class="callout c-alerta"><div class="callout-h"><span class="callout-k">Alerta</span><span class="callout-t">WATERFALL.*?</aside>', o('Manejo hospitalario'), flags=re.S)
    water = water.group(0) if water else ''
    t_colec = re.search(r'<h5>Colecciones \(Atlanta revisada\)†</h5><div class="tbl">.*?</div>', o('Gravedad: Atlanta revisada y colecciones'), flags=re.S)
    t_colec = t_colec.group(0) if t_colec else ''

    S = []
    # 1 ---------------------------------------------------------------------------------------
    S.append(('Definición y epidemiología', MARK +
        p('<strong>Definición:</strong> inflamación del <strong>páncreas exocrino</strong> que produce <strong>dolor abdominal intenso</strong>, '
          '<strong>elevación de amilasa y lipasa</strong> y/o <strong>disfunción orgánica</strong>. Es una causa frecuente de hospitalización y su '
          'incidencia <strong>ha aumentado</strong> en las últimas décadas.') +
        h5('Cifras') +
        tabla(['Dato', 'Valor'], [
            ['Incidencia global', '<strong>30–40 casos por 100 000 personas por año</strong>'],
            ['Incidencia en niños', '<strong>10–15 por 100 000</strong> niños'],
            ['Mortalidad', '<strong>1–5 %</strong>: por <strong>necrosis</strong> pancreática con <strong>falla orgánica múltiple</strong>'],
            ['Costo promedio por episodio', '~<strong>10 000 dólares</strong> (EUA)'],
            ['Embarazo', '~<strong>1 de cada 5000</strong> embarazos (más que en la población general)'],
            ['Recurrencia', '~<strong>20 %</strong> tras el primer episodio; la mitad de ellos llega a <strong>pancreatitis crónica</strong>'],
        ]) +
        p('Algunos episodios llevan a <strong>hospitalizaciones prolongadas</strong> con impacto en la calidad de vida por <strong>dolor crónico</strong> y carga socioeconómica. '
          'Hay más de <strong>80 000</strong> referencias en PubMed, pero <strong>pocos ensayos aleatorizados</strong> de tratamientos dirigidos.') +
        callout('c-clave', 'Concepto clave', 'Sin fármaco específico',
                '<p>Todavía <strong>no existe un fármaco con licencia internacional</strong> que trate la pancreatitis. La mortalidad ha bajado por <strong>mejor manejo de soporte</strong>, '
                'pero preocupa el <strong>aumento de episodios</strong>. Por eso importa tanto encontrar la <strong>causa</strong> y las <strong>complicaciones</strong>: ambas cambian el manejo hospitalario y ambulatorio.</p>') +
        ojo('No hay tratamiento farmacológico específico. Si una opción ofrece &quot;el fármaco que detiene la autodigestión&quot;, es distractor: el tratamiento es <strong>oxígeno, líquidos, analgesia y nutrición</strong>.')))
    # 2 ---------------------------------------------------------------------------------------
    S.append(('Diagnóstico',
        p('Se necesitan <strong>2 de 3 criterios</strong> (Atlanta revisada):') +
        '<ol><li><strong>Dolor abdominal irradiado a la espalda</strong>.</li><li><strong>Lipasa o amilasa séricas ≥3 veces</strong> el límite superior normal (LSN).</li>'
        '<li><strong>Hallazgos de pancreatitis en TC o RM</strong>.</li></ol>' + f_dx +
        alerta('Cuidado con los criterios', 'Los <strong>dos primeros criterios solos</strong> (dolor + enzimas) pueden <strong>dejar sin identificar a una cuarta parte</strong> de los pacientes con pancreatitis aguda. Ahí la imagen confirma.') +
        h5('TC o RM: qué pesar antes de pedirla') +
        tabla(['Estudio', 'Ventaja', 'Desventaja'], [
            ['<strong>TC</strong>', 'Más accesible y barata; la de elección para evaluar complicaciones', '<strong>Medio de contraste</strong> (con sus propios riesgos) y <strong>radiación ionizante</strong>; varias TC a lo largo de la vida tienen <strong>efecto acumulativo</strong>'],
            ['<strong>RM</strong>', 'Sin radiación ionizante', '<strong>Más cara</strong> que la TC'],
        ]) +
        foto('pa-tc-necrosante.webp', P) +
        h5('Cuadro clínico') +
        tabla(['Síntoma o signo', 'Frecuencia'], [
            ['Dolor <strong>epigástrico o difuso</strong>', '<strong>80–90 %</strong>'],
            ['<strong>Náusea y vómito</strong>', '<strong>50–80 %</strong>'],
            ['Distensión abdominal, fiebre, <strong>taquicardia</strong>, taquipnea', 'Variables'],
        ]) +
        p('Por lo amplio de los síntomas, hay que valorar con cuidado a cada paciente antes de dar el diagnóstico.') +
        h5('Estudios iniciales al ingreso') +
        ul(['<strong>Amilasa y lipasa</strong> séricas', '<strong>Perfil de lípidos con triglicéridos</strong> (¿hipertrigliceridemia como causa única o parte de una causa multifactorial?)',
            '<strong>Inmunoglobulinas</strong> (IgG4: pancreatitis autoinmune)', '<strong>Biometría hemática</strong> completa, <strong>electrolitos</strong> y <strong>química sanguínea completa</strong>',
            '<strong>Hemoglobina glucosilada (HbA1c)</strong>', '<strong>US transabdominal</strong> (de cuadrante superior derecho): litos y dilatación de la vía biliar']) +
        ojo('El criterio es <strong>≥3 veces</strong> el LSN, no &quot;elevada&quot;. Y la imagen del criterio 3 es <strong>TC o RM</strong>; el US sirve para buscar la <strong>causa</strong> (litos), no como criterio.')))
    # 3 ---------------------------------------------------------------------------------------
    S.append(('Etiologías',
        p('Una <strong>buena historia clínica al ingreso</strong> es clave para saber la causa. Las causas son: <strong>litos biliares</strong>, <strong>alcohol</strong>, '
          '<strong>autoinmune</strong>, <strong>tabaquismo</strong>, <strong>hipertrigliceridemia</strong>, <strong>páncreas divisum</strong>, <strong>obesidad</strong>, '
          '<strong>fármacos</strong> y <strong>post-CPRE</strong>; a veces es <strong>multifactorial</strong>.') + f_etio +
        h5('Litos biliares: causa n.º 1') +
        ul(['La causa <strong>más común en el mundo</strong>: ~<strong>50 %</strong> de los casos en Occidente.',
            'La prevalencia de colelitiasis <strong>aumenta con la edad</strong> y es mayor en <strong>mujeres</strong> (<strong>66 %</strong> de las pancreatitis biliares).',
            'Por eso casi todos los hospitalizados reciben <strong>US de cuadrante superior derecho</strong>: descarta pancreatitis biliar y busca <strong>dilatación de la vía biliar</strong>, que puede indicar <strong>colangitis</strong> que requiera <strong>CPRE</strong>.']) +
        h5('Alcohol: causa n.º 2') +
        ul(['~<strong>33 %</strong> de los casos en Norteamérica y Europa.',
            '<strong>Atracón</strong> (binge drinking) = <strong>≥5 bebidas por sesión</strong>: <strong>70 g</strong> de alcohol en hombres y <strong>56 g</strong> en mujeres. Los casos se disparan en <strong>temporada de fiestas</strong>.',
            'Patrón típico: consumo durante <strong>varios años</strong> antes del episodio.',
            'El <strong>tabaquismo</strong> es un factor de riesgo importante de pancreatitis aguda, aguda recurrente y crónica.',
            'El consumo <strong>bajo</strong> (&lt;2 bebidas/día en hombres, &lt;1 en mujeres) podría <strong>proteger a no fumadores</strong> del <strong>primer</strong> episodio (estimula la secreción ductal), pero <strong>no</strong> de los siguientes.']) +
        h5('Hipertrigliceridemia: causa n.º 3') +
        tabla(['Grado (Endocrine Society)', 'Triglicéridos'], [['Leve', '<strong>150–500 mg/dL</strong>'], ['Moderada', '<strong>500–1000 mg/dL</strong>'], ['Grave', '<strong>&gt;1000 mg/dL</strong>']]) +
        ul(['<strong>9 %</strong> de los episodios en una revisión sistemática global; en un centro de alto volumen de China, <strong>33 %</strong>.',
            'Por cada <strong>100 mg/dL arriba de 1000</strong>, la incidencia sube ~<strong>4 %</strong>.',
            'Pide <strong>perfil de lípidos al ingreso</strong>: el pronóstico es <strong>peor</strong> cuando es la causa <strong>primaria</strong>.']) +
        h5('Fármacos: ~5 %') +
        ul(['Historia completa y <strong>conciliación de medicamentos</strong>, incluidos <strong>suplementos herbolarios</strong>.',
            'La mayoría la causa <strong>en la primera semana</strong> de iniciarse, pero muchos tardan <strong>semanas o meses</strong>.',
            'Se clasifican en <strong>4 clases</strong>; <strong>clase I</strong> = al menos un reporte de caso con <strong>recurrencia al reexponer</strong> el fármaco.',
            'Hay datos de <strong>toxicidad dependiente de la dosis</strong> de algunos fármacos y metabolitos.']) +
        tabla(['Grupo', 'Fármacos clase I'], [
            ['Antibióticos', '<strong>Tetraciclinas</strong>, <strong>TMP-SMX</strong> (cotrimoxazol)'],
            ['Esteroides', 'Prednisona, dexametasona, <strong>estradiol</strong>'],
            ['Antiepilépticos', 'Carbamazepina, <strong>ácido valproico</strong>'],
            ['Antihipertensivos', '<strong>Lisinopril</strong>, losartán, <strong>furosemida</strong>'],
            ['Opioides', 'Codeína']]) +
        h5('Pancreatitis post-CPRE') +
        ul(['La CPRE explica <strong>1–2 %</strong> de los episodios de pancreatitis.',
            'En una revisión sistemática de <strong>más de 100 ensayos</strong>, la pancreatitis post-CPRE fue ~<strong>9 %</strong>, y hasta <strong>14 %</strong> en pacientes de alto riesgo.',
            'Aumentan el riesgo: <strong>varios intentos de canulación</strong> del colédoco, <strong>canulación accidental del conducto pancreático</strong> y <strong>procedimientos prolongados</strong>.',
            'Mayor riesgo: <strong>mujeres jóvenes</strong> con <strong>colédoco pequeño</strong> y <strong>disfunción del esfínter de Oddi</strong>.']) +
        h5('Otras causas (raras)') +
        tabla(['Causa', 'Qué hacer'], [
            ['<strong>Trauma</strong>, <strong>hipercalcemia</strong>', 'Soporte y corregir la causa'],
            ['<strong>Virus</strong>: coxsackie B, citomegalovirus, parotiditis, SARS-CoV-2', 'Soporte + tratar la infección viral al mismo tiempo'],
            ['<strong>Cirugía de derivación cardiaca</strong> (bypass)', 'Mecanismo <strong>isquémico</strong>; casi siempre mejora al mejorar la función cardiaca'],
            ['<strong>Picadura de alacrán</strong>', 'Avisar a <strong>toxicología</strong> local; se puede usar <strong>antiveneno</strong> (no hay grandes estudios)']]) +
        p('Estas causas raras también pueden agravar un episodio; hay que buscarlas para <strong>prevenir recurrencias y complicaciones</strong>.') +
        ojo('&quot;Causa más común&quot; = <strong>litos</strong>. &quot;Segunda&quot; = <strong>alcohol</strong>. &quot;Tercera&quot; = <strong>hipertrigliceridemia</strong> (piensa en <strong>&gt;1000 mg/dL</strong>). '
            'Post-CPRE: el perfil de más riesgo es <strong>mujer joven con colédoco pequeño y disfunción del esfínter de Oddi</strong>.')))
    # 4 ---------------------------------------------------------------------------------------
    S.append(('Fisiopatología',
        '<div data-fp="pancreas" hidden></div>' +
        p('Entender los mecanismos es lo que permitiría crear tratamientos que limiten el daño pancreático y sistémico. Según el artículo:') +
        '<ol>'
        '<li><strong>Disparador → célula acinar y ductal:</strong> el evento desencadenante <strong>altera la señalización del calcio intracelular</strong> y con ello el <strong>acoplamiento estímulo-secreción</strong>.</li>'
        '<li><strong>Más tóxico = más daño:</strong> con una exposición alta, cae la producción de <strong>ATP</strong>: <strong>autofagia defectuosa</strong>, localización de <strong>endolisosomas</strong>, activación del <strong>inflamasoma</strong>, liberación de <strong>citocinas</strong> y <strong>necrosis celular</strong>.</li>'
        '<li><strong>Citocinas:</strong> <strong>TNF-α</strong> e interleucinas <strong>1α, 1β, 6 y 18</strong> montan una respuesta proinflamatoria potente que <strong>agrava la lesión inicial</strong>.</li>'
        '<li><strong>De local a sistémico:</strong> la cascada viaja por la <strong>circulación linfática y sistémica</strong> al <strong>hígado, pulmones, corazón, riñones y tubo digestivo</strong> → <strong>lesión multiorgánica</strong>. El <strong>SIRS</strong> es un dato clínico temprano que <strong>persiste en la pancreatitis grave</strong>.</li>'
        '<li><strong>Intestino:</strong> la inflamación del tubo digestivo causa <strong>translocación bacteriana</strong>; la especie importa: las <strong>enterococáceas</strong> son las que más se asocian a enfermedad grave.</li>'
        '<li><strong>Obesidad:</strong> predice gravedad <strong>moderada</strong> y empeora el daño por <strong>lipólisis de adipocitos</strong> en el páncreas y el tejido adiposo.</li>'
        '</ol>' +
        h5('Lo que se ve al microscopio') +
        p('<strong>Inflamación</strong> del parénquima, que puede acompañarse de <strong>hemorragia microscópica</strong>.') +
        foto('pa-histo-hemorragia.webp', P) + foto('pa-histo.webp', P) +
        ojo('La nutrición oral o enteral <strong>previene la translocación bacteriana</strong> y reduce la respuesta inflamatoria: por eso se prefiere al ayuno prolongado y a la vía parenteral.') +
        h5('Complemento: autodigestión y clínica†') + auto + f_fp + comp + f_anat))
    # 5 ---------------------------------------------------------------------------------------
    S.append(('Gravedad: Atlanta revisada y colecciones',
        p('La gravedad se <strong>predice al ingreso</strong>, pero la gravedad <strong>real</strong> se define cuando pasa el tiempo suficiente.') + f_atl +
        h5('Clasificación de Atlanta revisada (la más aceptada)') +
        tabla(['Grado', 'Definición', 'Frecuencia', 'Curso'], [
            ['<strong>Leve</strong>', '<strong>Sin</strong> inflamación local <strong>ni</strong> falla orgánica', '<strong>65–70 %</strong>', 'Curso sin complicaciones; los síntomas se resuelven en pocos días'],
            ['<strong>Moderadamente grave</strong>', 'Falla orgánica <strong>transitoria (&lt;48 h)</strong> o <strong>complicaciones locales</strong>', '<strong>20–25 %</strong>', 'Colección líquida o necrosis local; hospitalización prolongada'],
            ['<strong>Grave</strong>', 'Falla orgánica <strong>persistente (&gt;48 h)</strong>', '<strong>~10 %</strong>', 'Dolor intenso, déficit nutricional, estancia <strong>&gt;4 semanas</strong>; cuidados intensivos con intervenciones']]) +
        h5('Clasificación basada en determinantes (DBC)') +
        tabla(['Categoría', 'Definición'], [
            ['Leve', 'Sin necrosis ni falla orgánica'],
            ['Moderada', '<strong>Necrosis estéril</strong> o falla orgánica <strong>transitoria (&lt;48 h)</strong>'],
            ['Grave', '<strong>Necrosis infectada</strong> o falla orgánica <strong>persistente (&gt;48 h)</strong>'],
            ['Crítica', '<strong>Necrosis infectada y</strong> falla orgánica persistente']]) +
        p('La evidencia reciente indica que la <strong>necrosis infectada pesa menos en la mortalidad</strong> de lo que se pensaba. Ambas clasificaciones ayudan, pero la categorización <strong>óptima sigue sin existir</strong>.') +
        h5('Limitaciones y predictores') +
        ul(['A veces hay que <strong>esperar más de 24 h</strong> para poder clasificar.',
            'Durante el episodio hay <strong>fuga irreversible de proteínas plasmáticas</strong> por el endotelio: identificar a quien hará esta <strong>fuga capilar</strong> podría <strong>prevenir la falla multiorgánica</strong>.',
            'La <strong>albúmina</strong> tiene buena correlación para <strong>predecir falla multiorgánica</strong>.',
            'La <strong>genética</strong> podría ayudar a predecir la gravedad (hay asociaciones de genes, pero los datos son limitados).']) +
        t_colec + foto('pa-tc-colecc.webp', P) + foto('pa-tc-won.webp', P) + foto('pa-tc-pseudoquiste.webp', P) +
        ojo('Lo que separa <strong>moderadamente grave</strong> de <strong>grave</strong> es la <strong>duración de la falla orgánica</strong>: <strong>&lt;48 h</strong> transitoria (moderadamente grave) contra <strong>&gt;48 h</strong> persistente (grave). Una colección sin falla orgánica es <strong>moderadamente grave</strong>, no grave.')))
    # 6 ---------------------------------------------------------------------------------------
    S.append(('Poblaciones especiales',
        tabla(['Población', 'Qué cambia', 'Qué hacer'], [
            ['<strong>Anciano</strong>', 'Los litos aumentan con la edad: la <strong>biliar</strong> es la causa más común. <strong>Fragilidad y comorbilidades</strong> empeoran el pronóstico. <strong>30–40 % idiopática</strong> pese a la imagen y la endoscopia modernas. La <strong>polifarmacia</strong> causa pancreatitis por fármacos que pasa inadvertida. Riesgo de <strong>tumor</strong> que obstruye la cabeza del páncreas. La <strong>autoinmune</strong> es común.',
             'Revisar fármacos, descartar <strong>tumor</strong> y pedir <strong>IgG4</strong> sérica'],
            ['<strong>Niño</strong>', 'Incidencia menor (<strong>10–15 por 100 000</strong>); <strong>mismos criterios</strong>. Síntomas más comunes: dolor abdominal, distensión, náusea y vómito.',
             '<strong>US transabdominal</strong> como imagen preferida (evita el contraste). Faltan ensayos grandes'],
            ['<strong>Embarazo</strong>', '~<strong>1 de cada 5000</strong> embarazos, más que en la población general: los <strong>cambios hormonales</strong> alteran el flujo biliar y forman más <strong>litos</strong>. La <strong>terapia hormonal de reemplazo</strong> dio un riesgo relativo de <strong>1.57</strong> (cohorte de 31 494 mujeres). La pancreatitis por <strong>hipertrigliceridemia</strong> se ha ligado a <strong>estrógenos para tratamiento de fertilidad</strong>.',
             'El pronóstico materno y fetal ha mejorado mucho gracias a la tecnología, la <strong>imagen avanzada (US endoscópico)</strong> y el <strong>diagnóstico temprano</strong>']]) +
        ojo('Anciano con &quot;primer episodio idiopático&quot;: no te quedes ahí. Busca <strong>tumor de cabeza de páncreas</strong>, <strong>fármacos</strong> y <strong>IgG4</strong> (autoinmune). En el <strong>niño</strong>, la imagen de entrada es el <strong>US</strong>.')))
    # 7 ---------------------------------------------------------------------------------------
    S.append(('Manejo hospitalario',
        p('Se vigilan con regularidad los <strong>requerimientos de oxígeno</strong> y los <strong>signos vitales</strong>. El tratamiento inicial tiene cuatro pilares: <strong>oxígeno, líquidos IV, control del dolor y nutrición</strong>.') + f_man +
        h5('Oxígeno') +
        tabla(['Situación', 'Meta o conducta'], [
            ['General', 'SpO2 <strong>94–99 %</strong>; registrar el dispositivo, el flujo y la saturación'],
            ['<strong>EPOC</strong> u <strong>obesidad mórbida</strong>', 'SpO2 <strong>88–92 %</strong>'],
            ['SpO2 inicial <strong>&lt;85 %</strong>', '<strong>Mascarilla con reservorio</strong> y bajar al estabilizarse (el artículo escribe «1 L/min»; la guía BTS que cita usa <strong>15 L/min</strong>†)'],
            ['Desaturación', '<strong>Gasometría arterial</strong> y ajustar el oxígeno']]) +
        h5('Líquidos IV') +
        ul(['Lo clave es darlos bien <strong>en las primeras 24 h</strong>: baja el SIRS y la falla orgánica.',
            'Ritmo recomendado por la revisión: <strong>5–10 mL/kg/h</strong>. Corrigen la pérdida al <strong>tercer espacio</strong> y la <strong>hipoperfusión</strong>, contrarrestando el daño de la microcirculación pancreática y sistémica.',
            'Metas: <strong>FC &lt;120 lpm</strong> y <strong>uresis &gt;0.5 mL/kg/h</strong>.',
            'Evitar la <strong>sobrecarga de volumen</strong>: en cuidados críticos aumenta el riesgo de <strong>muerte</strong> por su efecto en todos los órganos.',
            '<strong>Ringer lactato</strong> mejor que solución salina en la reanimación inicial (ensayo de 40 pacientes, confirmado en otro más pequeño).',
            'Falta investigar cada fase de la fluidoterapia: <strong>ROSE</strong> = <strong>R</strong>eanimación, <strong>O</strong>ptimización, <strong>E</strong>stabilización y <strong>E</strong>vacuación.']) +
        water +
        h5('Dolor') +
        ul(['<strong>Opioides</strong>: seguros y eficaces al inicio (ensayos aleatorizados).',
            '<strong>AINE</strong> como alternativa después, <strong>no</strong> si hay <strong>daño renal</strong>.',
            'La <strong>vía oral temprana</strong>, si no empeora el dolor, puede <strong>reducir su intensidad y duración</strong>.',
            'Intensidad y duración del dolor son proporcionales a la <strong>gravedad</strong> y al <strong>total de opioide</strong> usado.',
            'El dolor y el <strong>estrés psicológico</strong> van de la mano: ofrecer <strong>apoyo psicológico</strong> con la misma importancia.']) +
        h5('Nutrición') +
        ul(['La pancreatitis causa un <strong>estado hipermetabólico</strong>: pérdida de masa corporal, <strong>resistencia a la insulina</strong>, catabolismo proteico y lipólisis; lo empeoran la mala nutrición y las infecciones.',
            '<strong>Vía oral temprana</strong> si se tolera; si no, <strong>suplementos líquidos</strong> o <strong>sonda enteral en las primeras 48 h</strong>.',
            'La vía oral o enteral <strong>previene la translocación bacteriana</strong> y reduce la respuesta proinflamatoria.',
            'Si la nutrición es insuficiente se puede <strong>combinar enteral + parenteral</strong>, pero no ha demostrado ser mejor que la oral o la enteral.']) +
        ojo('Pancreatitis = <strong>no ayuno prolongado</strong>. La respuesta correcta suele ser <strong>vía oral temprana</strong> o <strong>enteral</strong>, no nutrición parenteral total. Y los líquidos van con <strong>metas</strong> (FC, uresis), sin sobrecargar.')))
    # 8 ---------------------------------------------------------------------------------------
    S.append(('Necrosis, infección y abordaje escalonado',
        ul(['<strong>Dolor abdominal intenso por más de 3 días</strong>: medir marcadores de inflamación (<strong>PCR</strong> y <strong>VSG</strong>) y pedir <strong>TC</strong>.',
            'Identificar a tiempo las <strong>complicaciones locales</strong>: ante <strong>necrosis</strong> o <strong>colección</strong>, primero se coloca un <strong>drenaje endoscópico o percutáneo</strong>.',
            'Si la TC muestra <strong>gas</strong> o hay datos de <strong>infección</strong>: <strong>acelerar el drenaje</strong> o hacer <strong>necrosectomía</strong>, con <strong>antibióticos</strong> si hubo translocación bacteriana.']) +
        f_step +
        h5('Abordaje escalonado (step-up)') +
        tabla(['Estudio', 'Qué mostró'], [
            ['<strong>van Santvoort y cols.</strong> (ensayo controlado)', 'El <strong>step-up</strong> (mínimamente invasivo primero) frente a la necrosectomía abierta <strong>redujo de forma significativa morbilidad y mortalidad</strong>; cambió el paradigma'],
            ['Estudio de <strong>2019</strong> (drenaje temprano contra tardío en necrosis infectada)', 'El <strong>momento</strong> del drenaje se debe <strong>individualizar</strong> según el estado clínico'],
            ['Revisiones recientes', 'Indicaciones de necrosectomía endoscópica, momento de intervenir, vía percutánea y/o endoscópica y valor del <strong>equipo multidisciplinario</strong>']]) +
        p('En resumen: el manejo de las colecciones necróticas es <strong>individualizado y conservador</strong>, y el <strong>step-up</strong> reduce morbilidad, mortalidad y estancia.') +
        ojo('Necrosis infectada → <strong>drenaje</strong> (endoscópico o percutáneo) primero y escala solo si no mejora. La necrosectomía abierta temprana es la respuesta incorrecta.')))
    # 9 ---------------------------------------------------------------------------------------
    S.append(('Síndrome compartimental abdominal',
        clave('Una de las complicaciones más temidas',
              'En la pancreatitis grave, el <strong>edema peripancreático e intraabdominal</strong> y la acumulación de líquido sobredistienden el abdomen → '
              '<strong>hipertensión intraabdominal</strong> → <strong>presión intraabdominal elevada</strong> → <strong>menor perfusión</strong> de los órganos vitales → <strong>falla multiorgánica</strong>.') +
        ul(['<strong>Reconocerlo e intervenir temprano</strong> es lo clave.',
            'Las intervenciones quirúrgicas, sobre todo las <strong>mínimamente invasivas</strong>, han evolucionado (el detalle quirúrgico queda fuera del artículo).']) +
        ojo('Pancreatitis grave + abdomen tenso y distendido + falla orgánica que empeora (oliguria, ventilación difícil): piensa en <strong>síndrome compartimental abdominal</strong>. La sobrecarga de líquidos lo favorece†.')))
    # 10 --------------------------------------------------------------------------------------
    S.append(('Secuelas: diabetes e insuficiencia exocrina',
        h5('Diabetes') +
        ul(['Los episodios repetidos <strong>cicatrizan el parénquima</strong>, afectan la producción de insulina y llevan a <strong>resistencia a la insulina</strong>.',
            '<strong>Tu y cols.</strong>: ~<strong>60 %</strong> desarrolla <strong>intolerancia a la glucosa</strong> en los <strong>5 años</strong> tras el primer ataque.',
            'Tras una <strong>necrosectomía</strong> el riesgo de diabetes es <strong>aún mayor</strong>.',
            'Si hay <strong>hipoglucemias</strong> con los medicamentos: <strong>bomba de insulina subcutánea continua</strong>.']) +
        h5('Insuficiencia exocrina y reemplazo enzimático') +
        tabla(['Punto', 'Dato'], [
            ['Frecuencia', '<strong>&gt;50 %</strong> después del episodio; baja en los meses siguientes'],
            ['Indicación obligada', '<strong>Necrosis pancreática &gt;50 %</strong>'],
            ['Otra indicación', 'Pancreatitis <strong>moderadamente grave o grave</strong> que ya come, <strong>hasta que la elastasa fecal sea normal</strong> de forma constante (<strong>&gt;200 µg/g</strong>)'],
            ['Productos', '<strong>Creon®</strong> o <strong>Zenpep®</strong> (pancrelipasa): ambos con <strong>lipasa</strong>, la enzima clave de la digestión'],
            ['Dosis mínima', '<strong>50 000 U con cada comida</strong> y la <strong>mitad (25 000 U) con cada colación</strong>; subir según la <strong>esteatorrea</strong>'],
            ['Referencia fisiológica', 'El páncreas adulto secreta <strong>1–2 millones de U de lipasa al día</strong>, además de proteasas, hidrolasas de carbohidratos y de lípidos, y nucleasas']]) +
        ojo('Elastasa fecal <strong>&gt;200 µg/g</strong> = normal. Dosis de inicio: <strong>50 000 U por comida, 25 000 U por colación</strong>. Necrosis <strong>&gt;50 %</strong> = enzimas sí o sí.')))
    # 11 --------------------------------------------------------------------------------------
    S.append(('Prevención de recurrencias',
        p('Tras el primer ataque, ~<strong>20 %</strong> recurre y <strong>la mitad</strong> de ellos desarrolla <strong>pancreatitis crónica</strong>, sobre todo <strong>hombres que beben y fuman</strong>. Para cada causa hay una estrategia:') +
        tabla(['Causa', 'Cómo prevenir la recurrencia'], [
            ['<strong>Alcohol y tabaco</strong>', '<strong>Abstinencia</strong>. Estudio islandés: en 5 años recurrió <strong>1/3</strong> de los que siguieron bebiendo y <strong>ninguno</strong> de los abstemios'],
            ['<strong>Biliar</strong>', '<strong>Colecistectomía</strong> (lo más eficaz)'],
            ['<strong>Hipertrigliceridemia</strong>', 'Triglicéridos <strong>&lt;1000 mg/dL</strong> (ideal <strong>&lt;500</strong>): 1.º <strong>estilo de vida</strong> (ejercicio, dieta, <strong>omega-3</strong>); 2.º <strong>fibratos ± estatinas</strong>; resistente: <strong>plasmaféresis</strong>'],
            ['<strong>Fármacos</strong>', '<strong>Suspender de inmediato</strong>; reiniciar solo si las alternativas no funcionan'],
            ['<strong>Autoinmune</strong>', '<strong>Prednisolona 2 mg/kg (máx. 60 mg/día)</strong>, bajar <strong>5–10 mg por semana</strong>, mantenimiento <strong>5 mg/día por 6 meses</strong> con seguimiento estrecho; si resiste o recae: <strong>rituximab</strong> o <strong>azatioprina</strong>'],
            ['<strong>Fibrosis quística</strong> con suficiencia pancreática', '<strong>Moduladores de CFTR</strong> (ivacaftor, tezacaftor)']]) +
        fig7() +
        clave('Conclusión del artículo', 'La mortalidad ha bajado por mejor manejo, pero los episodios van en aumento. El manejo inicial es de <strong>soporte</strong> (oxígeno, líquidos, analgesia y nutrición), '
              'hay que <strong>encontrar la causa</strong> para evitar recurrencias, y faltan <strong>ensayos clínicos</strong> que den fármacos específicos. Se necesita <strong>seguimiento regular</strong>.') +
        ojo('Pancreatitis por <strong>hipertrigliceridemia</strong>: la meta es <strong>&lt;1000 mg/dL</strong> y lo ideal <strong>&lt;500 mg/dL</strong>; <strong>fibratos</strong> son el fármaco de primera línea tras el estilo de vida.')))
    return [{'t': t, 'h': h} for t, h in S]


ESENCIAL_ADD = [
    '<li><strong>Otras causas:</strong> trauma, hipercalcemia, virus (coxsackie B, CMV, parotiditis, SARS-CoV-2), cirugía de derivación cardiaca (isquémica) y picadura de alacrán.</li>',
    '<li><strong>Post-CPRE:</strong> más riesgo con varios intentos de canulación, canulación del conducto pancreático y procedimientos largos; perfil: <strong>mujer joven</strong> con colédoco pequeño y <strong>disfunción del esfínter de Oddi</strong>.</li>',
    '<li><strong>Anciano:</strong> 30–40 % idiopática, descartar tumor, polifarmacia e IgG4. <strong>Niño:</strong> US como imagen. <strong>Embarazo:</strong> 1/5000; THR RR 1.57.</li>',
    '<li><strong>Síndrome compartimental abdominal:</strong> edema → presión intraabdominal alta → hipoperfusión → falla multiorgánica; reconocerlo temprano.</li>',
]

CARDS_ADD = [
    ['¿Qué altera primero el disparador de la pancreatitis en la célula acinar según Mittal y cols.?', 'La señalización del calcio intracelular y el acoplamiento estímulo-secreción.'],
    ['Citocinas que median la respuesta proinflamatoria de la pancreatitis', 'TNF-α e interleucinas 1α, 1β, 6 y 18.'],
    ['Bacterias más asociadas a pancreatitis grave por translocación', 'Enterococáceas.'],
    ['Perfil de mayor riesgo de pancreatitis post-CPRE', 'Mujer joven con colédoco pequeño y disfunción del esfínter de Oddi.'],
    ['Factores técnicos que aumentan la pancreatitis post-CPRE', 'Varios intentos de canulación, canulación accidental del conducto pancreático y procedimiento prolongado.'],
    ['Pancreatitis tras cirugía de derivación cardiaca: mecanismo y evolución', 'Isquémica; casi siempre mejora al mejorar la función cardiaca.'],
    ['Imagen preferida en la pancreatitis del niño y por qué', 'US transabdominal, para evitar el contraste.'],
    ['Riesgo relativo de pancreatitis con terapia hormonal de reemplazo', '1.57 (cohorte de 31 494 mujeres).'],
    ['Las 4 fases de la fluidoterapia (ROSE)', 'Reanimación, optimización, estabilización y evacuación.'],
    ['Laboratorio con buena correlación para predecir falla multiorgánica en pancreatitis', 'La albúmina.'],
    ['Síndrome compartimental abdominal en pancreatitis: mecanismo', 'Edema peripancreático e intraabdominal → hipertensión y presión intraabdominal alta → menor perfusión → falla multiorgánica.'],
    ['Tratamiento si un paciente con diabetes pospancreatitis tiene hipoglucemias con sus fármacos', 'Bomba de insulina subcutánea continua.'],
    ['¿Hasta cuándo se dan enzimas en pancreatitis moderadamente grave o grave que ya come?', 'Hasta que la elastasa fecal sea normal de forma constante (>200 µg/g).'],
    ['¿Cuánta lipasa secreta al día el páncreas adulto normal?', '1–2 millones de unidades.'],
]

MCQ_ADD = [
    {'q': 'Mujer de 28 años con disfunción del esfínter de Oddi y colédoco de calibre pequeño a quien se le hará CPRE. Según Mittal y cols., ¿qué es cierto?',
     'o': ['Tiene el perfil de mayor riesgo de pancreatitis post-CPRE', 'La CPRE causa ~30 % de todas las pancreatitis', 'Los intentos repetidos de canulación disminuyen el riesgo', 'Su riesgo es menor que el de un hombre mayor', 'La canulación del conducto pancreático es protectora'],
     'a': 0, 'e': 'Las <strong>mujeres jóvenes</strong> con <strong>colédoco pequeño</strong> y <strong>disfunción del esfínter de Oddi</strong> tienen el mayor riesgo. Varios intentos de canulación, la canulación accidental del conducto pancreático y los procedimientos largos lo aumentan.'},
    {'q': 'Niño de 9 años con dolor abdominal, distensión y vómito; lipasa 5 veces el LSN. ¿Qué imagen prefiere el artículo?',
     'o': ['TC con contraste', 'RM con gadolinio', 'US transabdominal', 'CPRE diagnóstica', 'Radiografía simple de abdomen'],
     'a': 2, 'e': 'En niños los criterios son los mismos y la imagen preferida es el <strong>US transabdominal</strong>, para <strong>evitar la exposición al contraste</strong>.'},
    {'q': 'Paciente con pancreatitis grave, abdomen muy distendido y tenso, oliguria que empeora y presiones de la vía aérea altas. ¿Qué complicación sospechas?',
     'o': ['Pseudoquiste no complicado', 'Síndrome compartimental abdominal', 'Insuficiencia pancreática exocrina', 'Pancreatitis autoinmune', 'Colangitis'],
     'a': 1, 'e': 'El <strong>edema peripancreático e intraabdominal</strong> eleva la <strong>presión intraabdominal</strong>, baja la perfusión de los órganos y lleva a <strong>falla multiorgánica</strong>: <strong>síndrome compartimental abdominal</strong>. Lo clave es reconocerlo temprano.'},
    {'q': 'Según el artículo, ¿qué opción describe mejor la fisiopatología inicial de la pancreatitis aguda?',
     'o': ['Infección bacteriana primaria del páncreas', 'Alteración de la señalización del calcio intracelular en células acinares y ductales', 'Déficit primario de insulina', 'Obstrucción arterial del tronco celíaco', 'Depósito de amiloide'],
     'a': 1, 'e': 'El disparador <strong>altera el calcio intracelular</strong> y el acoplamiento estímulo-secreción; con más tóxico cae el ATP y vienen autofagia defectuosa, inflamasoma, citocinas (TNF-α, IL-1α, IL-1β, IL-6, IL-18) y necrosis.'},
]

TF_ADD = [
    ['Según Mittal y cols., la necrosis infectada es el factor que más pesa en la mortalidad de la pancreatitis.', False, 'La evidencia reciente indica que la necrosis infectada tiene un impacto <strong>menor</strong> en la mortalidad.'],
    ['La combinación de nutrición enteral y parenteral es superior a la vía oral o enteral sola.', False, 'Se puede considerar si la nutrición es insuficiente, pero no ha demostrado ser mejor.'],
    ['El consumo bajo de alcohol podría proteger a no fumadores del primer episodio de pancreatitis, pero no de los siguientes.', True, 'Por estimular la secreción ductal; no protege de episodios posteriores.'],
    ['En la pancreatitis por picadura de alacrán se avisa a toxicología y puede usarse antiveneno.', True, 'Aunque no hay grandes estudios al respecto.'],
]

PEARLS_ADD = [
    'Fisiopatología (artículo): calcio intracelular alterado → menos ATP → autofagia defectuosa, inflamasoma, citocinas (TNF-α, IL-1, IL-6, IL-18) → SIRS y falla multiorgánica.',
    'Post-CPRE: mujer joven, colédoco pequeño, disfunción del esfínter de Oddi, varios intentos de canulación.',
    'Niños: US transabdominal. Embarazo: 1/5000, más litos; THR RR 1.57.',
    'Síndrome compartimental abdominal: presión intraabdominal alta → hipoperfusión → falla multiorgánica.',
]


def patch_topic(t, P):
    old = {s['t']: s['h'] for s in t['secs']}
    if any('data-pa="2"' in s['h'] for s in t['secs']):
        return False
    t['secs'] = build(old, P)
    if 'Otras causas:' not in t['esencial']:
        t['esencial'] = t['esencial'].replace('</ul>', ''.join(ESENCIAL_ADD) + '</ul>')
    fr = {c[0] for c in t['cards']}
    t['cards'] += [c for c in CARDS_ADD if c[0] not in fr]
    qs = {q['q'] for q in t['mcq']}
    t['mcq'] += [q for q in MCQ_ADD if q['q'] not in qs]
    ts = {x[0] for x in t['tf']}
    t['tf'] += [x for x in TF_ADD if x[0] not in ts]
    t['pearls'] += [x for x in PEARLS_ADD if x not in t['pearls']]
    return True


def main():
    for f in sys.argv[1:]:
        s = open(f, encoding='utf-8').read()
        i = s.index('window.RB=')
        j = s.index('</script>', i)
        raw = s[i + 10:j]
        body = raw.rstrip()
        semi = body.endswith(';')
        d = json.loads(body.rstrip(';'))
        t = next(x for x in d['topics'] if x['id'] == 'pancreas')
        h = ''.join(x['h'] for x in t['secs'])
        m = re.search(r'src="([^"]*)pancreas-anatomia\.webp"', h)
        P = m.group(1) if m else 'img/ref/'
        if not patch_topic(t, P):
            print(f, 'ya estaba'); continue
        js = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        s = s[:i + 10] + js + (';' if semi else '') + s[j:]
        open(f, 'w', encoding='utf-8').write(s)
        print(f, 'ok', len(t['secs']), 'secciones; imágenes en', P)


if __name__ == '__main__':
    main()
