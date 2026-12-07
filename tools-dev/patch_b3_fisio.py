# Fisiopatología para los temas del Bloque III (hígado, vía biliar y páncreas) de 5º semestre.
# Uso: python3 patch_b3_fisio.py s5/gastro/index.html s5/hepatobiliar/index.html
# Idempotente: marca cada sección con data-fp="<id>" y no la repite.
import json, sys, textwrap

COL = {'gris': '#7A849A', 'amb': '#D99A00', 'nar': '#EF7B1A', 'roj': '#C0392B', 'ver': '#2E9E5B', 'azu': '#3B7DD8', 'mor': '#8E5BC2'}
NOTA = '<p class="fp-nota"><small>† Fisiopatología agregada como complemento al artículo de la clase.</small></p>'


def wrap(t, w, fs):
    return textwrap.wrap(t, max(8, int(w / (fs * 0.54))))


def figure(fid, label, rows, caption):
    """rows: lista de filas; cada fila es lista de (color, texto, negrita)."""
    W, y, parts, prev = 400, 6, [], None
    mk = f'ahfp-{fid}'
    for row in rows:
        n = len(row)
        fs = 11.5 if n == 1 else (11 if n == 2 else 10.5)
        lh = round(fs * 1.22, 2)
        if n == 1:
            xs, w = [50], 300
        else:
            w = (W - 12 - 8 * (n - 1)) / n
            xs = [6 + k * (w + 8) for k in range(n)]
        lines = [wrap(t, w - 12, fs) for _, t, _ in row]
        h = max(len(l) for l in lines) * lh + 18
        cx = [x + w / 2 for x in xs]
        if prev:
            py, pcx = prev
            if len(pcx) == n:
                for a in cx:
                    parts.append(f'<path d="M{a:g} {py} L{a:g} {y}" class="fx-arr" marker-end="url(#{mk})"/>')
            else:
                mid = (py + y) / 2
                for a in pcx:
                    for b in cx:
                        if len(pcx) == 1 or len(cx) == 1:
                            parts.append(f'<path d="M{a:g} {py} V{mid:g} H{b:g} V{y}" class="fx-arr" marker-end="url(#{mk})"/>')
        for (c, t, b), x, ls, ccx in zip(row, xs, lines, cx):
            col = COL[c]
            ty = round(y + h / 2 - (len(ls) - 1) * lh / 2 + fs * 0.09, 3)
            ts = ''.join(f'<tspan x="{ccx:g}" dy="{0 if k == 0 else lh}">{l}</tspan>' for k, l in enumerate(ls))
            fw = ' font-weight="700"' if b else ''
            parts.append(f'<rect x="{x:g}" y="{y}" width="{w:g}" height="{h:g}" rx="9" style="fill:{col};fill-opacity:0.13;stroke:{col};stroke-width:1.5"/>'
                         f'<text x="{ccx:g}" y="{ty}" font-size="{fs}" text-anchor="middle" class="fx-ink"{fw} dominant-baseline="middle">{ts}</text>')
        prev = (round(y + h, 2), cx)
        y = round(y + h + 22, 2)
    H = round(y - 22 + 6, 2)
    svg = (f'<svg viewBox="0 0 400 {H:g}" role="img" aria-label="{label}" class="fx" style="max-width:580px">'
           f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fx-arrhead"/></marker></defs>'
           + ''.join(parts) + '</svg>')
    return f'<figure class="fig" data-fig="{fid}-fp">{svg}<figcaption>{caption}</figcaption></figure>'


def callout(kind, k, t, body):
    tt = f'<span class="callout-t">{t}</span>' if t else ''
    return f'<aside class="callout {kind}"><div class="callout-h"><span class="callout-k">{k}</span>{tt}</div>{body}</aside>'


def clave(t, p): return callout('c-clave', 'Concepto clave', t, f'<p>{p}</p>')
def ojo(p): return callout('c-ojo', 'Ojo en el examen', '', f'<p>{p}</p>')
def perla(t, p): return callout('c-perla', 'Perla', t, f'<p>{p}</p>')


def tabla(cols, rows):
    th = ''.join(f'<th>{c}</th>' for c in cols)
    tb = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
    return f'<div class="tbl"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>'


def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def h5(t): return f'<h5>{t}</h5>'


MEC = ['Mecanismo', 'Lo que ves']

# ---------------------------------------------------------------- contenido por tema
# modo: 'new' = sección nueva (after = título de la sección tras la que va, o índice)
#       'append' = se agrega al final de una sección existente (target), opcionalmente renombrada
T = {}

T['pruebas'] = dict(mode='new', after='Fisiología detrás de cada prueba', title='Fisiopatología: los tres patrones de daño', h=(
    clave('Cada patrón tiene su mecanismo',
          'Las PFH no miden "función hepática" en general: miden <strong>tres cosas distintas</strong> que se rompen por mecanismos diferentes: '
          'el hepatocito que se <strong>muere</strong> (fuga de enzimas), la bilis que <strong>no sale</strong> (colestasis) y el hígado que <strong>deja de fabricar</strong> (falla de síntesis).')
    + figure('pruebas', 'Tres patrones de daño hepático', [
        [('gris', 'Agresión al hígado: virus, fármacos, alcohol, isquemia, autoinmunidad, obstrucción', True)],
        [('roj', 'Necrosis o apoptosis del hepatocito', False), ('amb', 'La bilis no fluye (colestasis)', False), ('mor', 'Se pierde masa de hepatocitos funcionales', False)],
        [('roj', 'Se rompe la membrana: ALT y AST salen a la sangre', False), ('amb', 'Ácidos biliares retenidos inducen más FA y GGT; la BD regresa a la sangre', False), ('mor', 'Baja la síntesis: ↓ albúmina, ↑ INR; no se conjuga ni excreta bilirrubina', False)],
        [('roj', 'Patrón hepatocelular (R ≥5)', True), ('amb', 'Patrón colestásico (R ≤2)', True), ('mor', 'Falla de síntesis', True)],
    ], 'Las transaminasas suben por <strong>fuga</strong>; la FA sube porque se <strong>fabrica más</strong> (tarda 1–2 días). Por eso en una obstrucción aguda por lito las transaminasas pueden subir primero.')
    + h5('Por qué sube cada prueba')
    + tabla(MEC, [
        ['Necrosis del hepatocito (virus, paracetamol, isquemia)', 'ALT y AST altas; &gt;1,000 UI/L en hepatitis viral aguda, tóxica o isquémica'],
        ['El alcohol daña la mitocondria y baja el piridoxal-5-fosfato que necesita la ALT', 'AST/ALT &gt;2 en hepatopatía por alcohol, con AST casi siempre &lt;300–400'],
        ['Colestasis: los ácidos biliares estimulan la síntesis de FA en la membrana canalicular', 'FA alta con GGT alta (si la GGT es normal, piensa en hueso)'],
        ['La bilirrubina conjugada no puede salir al intestino y regresa a la sangre', 'Ictericia, coluria, acolia y prurito'],
        ['Exceso de bilirrubina no conjugada (hemólisis) o poca conjugación (Gilbert: ↓ UGT1A1)', 'Hiperbilirrubinemia indirecta con transaminasas normales y sin coluria'],
        ['Pérdida de masa funcional: el factor VII dura ~6 h, la albúmina ~3 semanas', 'El INR se alarga en horas (marcador de falla aguda); la albúmina baja en semanas (crónica)'],
      ])
    + ojo('"¿Por qué la bilirrubina indirecta no da coluria?" Porque viaja <strong>unida a albúmina</strong> y no es hidrosoluble: no se filtra en el riñón. La <strong>directa</strong> sí es hidrosoluble y pasa a la orina.')
    + NOTA),
    cards=[['¿Por qué suben las transaminasas en la hepatitis?', 'Por fuga: la necrosis o apoptosis del hepatocito rompe la membrana y ALT (citosólica) y AST salen a la sangre.'],
           ['¿Por qué sube la FA en la colestasis?', 'Porque se fabrica más: los ácidos biliares retenidos inducen su síntesis en la membrana canalicular (tarda 1–2 días). La GGT confirma que es hepática.']],
    tf=[['El INR se altera antes que la albúmina en la falla hepática aguda.', True, 'El factor VII tiene vida media de ~6 h; la albúmina, de ~3 semanas.']])

T['virales'] = dict(mode='new', after='Las cinco de un vistazo', title='Fisiopatología: cómo dañan el hígado los virus', h=(
    clave('El daño lo hace tu sistema inmune',
          'Los virus de la hepatitis A, B y C casi <strong>no matan al hepatocito por sí mismos</strong> (no son citopáticos). El daño lo causan los <strong>linfocitos T CD8+</strong> y las células NK que atacan a los hepatocitos infectados. '
          'Por eso la fuerza de la respuesta inmune decide si la infección se cura, se vuelve crónica o se vuelve fulminante.')
    + figure('virales', 'Del virus a la hepatitis aguda o crónica', [
        [('gris', 'El virus entra al hepatocito y se replica (poco o nada citopático)', False)],
        [('azu', 'El hepatocito presenta péptidos virales en MHC I', False)],
        [('nar', 'CD8+ y NK lo destruyen: apoptosis y necrosis → ↑ ALT', True)],
        [('ver', 'Respuesta fuerte y amplia: elimina el virus (hepatitis aguda que se cura)', False), ('roj', 'Respuesta débil o tolerante: el virus persiste (infección crónica)', False)],
        [('ver', 'Si es excesiva: necrosis masiva = hepatitis fulminante', False), ('roj', 'Inflamación persistente → fibrosis → cirrosis → carcinoma hepatocelular', True)],
    ], 'La edad al contagio pesa mucho en la hepatitis B: el sistema inmune del recién nacido es tolerante, por eso ~90 % se vuelven crónicos, contra &lt;5 % de los adultos.')
    + h5('Cada virus, su truco')
    + tabla(['Virus', 'Mecanismo clave', '¿Se cronifica?'], [
        ['<strong>A</strong> (ARN)', 'Entra por vía fecal-oral, se replica en el hepatocito y sale a la bilis y las heces. Daño inmune (CD8+, NK).', 'No'],
        ['<strong>B</strong> (ADN)', 'Su ADN forma <strong>cccDNA</strong> en el núcleo y además se <strong>integra</strong> al genoma; la proteína HBx favorece el cáncer.', 'Sí: ~90 % neonatos, 20–50 % niños pequeños, &lt;5 % adultos'],
        ['<strong>C</strong> (ARN)', 'Muta muy rápido (<strong>cuasiespecies</strong>) y escapa a los anticuerpos; altera el metabolismo de lípidos y glucosa (esteatosis, resistencia a la insulina).', 'Sí: la mayoría (~75–85 %)'],
        ['<strong>D</strong> (ARN defectuoso)', 'Necesita el <strong>HBsAg</strong> del VHB para armarse; agrava la hepatitis B.', 'Coinfección: rara. Sobreinfección: casi siempre'],
        ['<strong>E</strong> (ARN)', 'Fecal-oral; más grave en el <strong>embarazo</strong> (3er trimestre).', 'Solo en inmunosuprimidos (genotipo 3)'],
      ])
    + h5('Por qué el VHB da cáncer aun sin cirrosis')
    + '<p>La integración del ADN viral y la proteína <strong>HBx</strong> alteran genes que controlan el ciclo celular. El VHC, en cambio, casi siempre necesita llegar a <strong>cirrosis</strong> antes del carcinoma.</p>'
    + ojo('La hepatitis fulminante no se debe a "más virus", sino a una <strong>respuesta inmune demasiado intensa</strong>: muchas veces la carga viral ya es baja cuando el paciente está más grave.')
    + NOTA),
    cards=[['¿Quién causa el daño hepático en las hepatitis A, B y C?', 'El sistema inmune: linfocitos T CD8+ y NK destruyen a los hepatocitos infectados. Los virus casi no son citopáticos.'],
           ['¿Por qué la hepatitis B neonatal se cronifica en ~90 %?', 'Porque el sistema inmune del recién nacido es tolerante al virus y no lo elimina; en adultos se cronifica &lt;5 %.']],
    tf=[['El VHB puede causar carcinoma hepatocelular sin cirrosis.', True, 'Su ADN se integra al genoma del hepatocito y la proteína HBx es oncogénica.']])

T['hai'] = dict(mode='append', target='Patogenia', rename='Fisiopatología (patogenia)', h=(
    h5('Del mecanismo a la clínica')
    + tabla(MEC, [
        ['Linfocitos y <strong>células plasmáticas</strong> atacan la placa limitante del lobulillo (hepatitis de interfase)', 'ALT y AST altas, a veces con cuadro de hepatitis aguda'],
        ['Las células plasmáticas producen inmunoglobulinas en exceso', '<strong>IgG alta</strong> (hipergammaglobulinemia)'],
        ['Pérdida de tolerancia a proteínas propias', 'Autoanticuerpos: ANA y antimúsculo liso (tipo 1); anti-LKM1 y anti-LC1 (tipo 2)'],
        ['Inflamación crónica activa a las células estelares', 'Fibrosis y, sin tratamiento, cirrosis'],
        ['El daño es inmunomediado', 'Responde a <strong>esteroides</strong> e inmunosupresores; la buena respuesta apoya el diagnóstico'],
      ])
    + ojo('En la histología, la <strong>hepatitis de interfase</strong>, las <strong>células plasmáticas</strong>, las <strong>rosetas</strong> y la <strong>emperipolesis</strong> son la huella de este ataque inmune.')
    + NOTA),
    cards=[['¿Por qué la IgG está alta en la hepatitis autoinmune?', 'Porque el infiltrado tiene muchas células plasmáticas que producen inmunoglobulinas en exceso (hipergammaglobulinemia).']],
    tf=[['En la hepatitis autoinmune el daño principal ocurre en la interfase entre el espacio porta y el lobulillo.', True, 'Es la hepatitis de interfase, con linfocitos y células plasmáticas.']])

T['cbp'] = dict(mode='append', target='Patogenia', rename='Fisiopatología (patogenia)', h=(
    h5('Del mecanismo a la clínica')
    + tabla(MEC, [
        ['Destrucción de los <strong>conductos biliares interlobulares pequeños</strong> (ductopenia)', 'Colestasis: <strong>FA y GGT altas</strong>; la bilirrubina sube hasta etapas avanzadas'],
        ['Ácidos biliares y autotaxina (ácido lisofosfatídico) retenidos', '<strong>Prurito</strong>'],
        ['Llega menos bilis al intestino', 'Mala absorción de grasas y vitaminas A, D, E y K; osteoporosis'],
        ['Lípidos retenidos (lipoproteína X)', 'Hipercolesterolemia y xantelasmas'],
        ['Autoinmunidad contra PDC-E2', '<strong>AMA</strong> positivos (&gt;90 %) e <strong>IgM</strong> alta'],
        ['Colestasis crónica → fibrosis biliar', 'Cirrosis e hipertensión portal en etapas tardías'],
      ])
    + clave('Por qué funcionan los fármacos',
            'El <strong>ácido ursodesoxicólico</strong> cambia la bilis por ácidos biliares hidrofílicos y menos tóxicos y ayuda a reconstruir el "paraguas de bicarbonato". '
            'El <strong>ácido obeticólico</strong> (agonista FXR) y los <strong>agonistas PPAR</strong> (fibratos, elafibranor, seladelpar) bajan la síntesis de ácidos biliares.')
    + NOTA),
    cards=[['¿Qué conductos destruye la colangitis biliar primaria?', 'Los conductos biliares interlobulares pequeños (ductopenia), por ataque inmune contra el PDC-E2 mitocondrial.']],
    tf=[['La colangitis biliar primaria daña sobre todo los conductos biliares grandes extrahepáticos.', False, 'Daña los pequeños interlobulares; los grandes son típicos de la colangitis esclerosante primaria.']])

T['masld'] = dict(mode='append', target='Fisiopatología y genética', prepend=True, rename='Fisiopatología y genética', h=(
    clave('Hipótesis de "impactos múltiples"',
          'No hay una sola causa. La <strong>resistencia a la insulina</strong> llena al hígado de grasa, y los <strong>lípidos tóxicos</strong> (no los triglicéridos en sí) lesionan al hepatocito. '
          'Sobre eso actúan la genética, la microbiota intestinal y el ambiente. Lo que define el pronóstico es la <strong>fibrosis</strong>.')
    + figure('masld', 'De la resistencia a la insulina a la fibrosis', [
        [('gris', 'Obesidad visceral y resistencia a la insulina', True)],
        [('amb', 'Más lipólisis: llegan muchos ácidos grasos libres al hígado', False), ('amb', 'Hiperinsulinemia y fructosa: lipogénesis de novo (SREBP-1c)', False), ('amb', 'Poca salida de grasa (VLDL) y β-oxidación saturada', False)],
        [('nar', 'Se acumulan triglicéridos: esteatosis (MASLD)', True)],
        [('roj', 'Lipotoxicidad: estrés del retículo, daño mitocondrial y radicales libres → balonización y apoptosis', False)],
        [('roj', 'Kupffer e inflamación (MASH) → células estelares activadas → fibrosis → cirrosis y CHC', True)],
    ], 'Los triglicéridos son en parte una forma "segura" de guardar grasa; el daño lo hacen ácidos grasos libres, ceramidas, diacilgliceroles y colesterol libre.')
    + h5('Genes que cambian el riesgo')
    + tabla(['Gen', 'Qué hace la variante'], [
        ['<strong>PNPLA3</strong> I148M', 'La proteína se queda pegada a las gotas de grasa y no las moviliza: más esteatosis, MASH, fibrosis y CHC'],
        ['<strong>TM6SF2</strong> E167K', 'Exporta menos VLDL: más grasa en el hígado, pero lípidos en sangre más bajos'],
        ['<strong>MBOAT7</strong> y <strong>GCKR</strong>', 'Alteran el remodelado de fosfolípidos y la lipogénesis'],
        ['<strong>HSD17B13</strong> (pérdida de función)', '<strong>Protege</strong> contra MASH y fibrosis'],
      ])
    + h5('Por qué es una enfermedad de todo el cuerpo')
    + ul(['El hígado con grasa también es <strong>resistente a la insulina</strong>: produce más glucosa y empeora la diabetes tipo 2 (la relación va en los dos sentidos).',
          'Libera lípidos aterogénicos y mediadores inflamatorios: la <strong>enfermedad cardiovascular</strong> es la primera causa de muerte.',
          'La microbiota y el intestino permeable mandan endotoxinas por la vena porta y alimentan la inflamación.'])
    + perla('Los fármacos atacan pasos de la cascada',
            '<strong>Resmetirom</strong> (agonista del receptor tiroideo β) aumenta la β-oxidación; los <strong>agonistas GLP-1</strong> bajan peso; la <strong>pioglitazona</strong> mejora la sensibilidad a la insulina (PPAR-γ).')
    + NOTA),
    cards=[['¿Qué causa el daño del hepatocito en la MASH?', 'La lipotoxicidad: ácidos grasos libres, ceramidas, diacilgliceroles y colesterol libre causan estrés del retículo, daño mitocondrial y radicales libres. Los triglicéridos en sí no son el principal tóxico.'],
           ['Variante genética que protege contra MASH y fibrosis', 'Pérdida de función de HSD17B13.']],
    tf=[['En la MASLD, lo que mejor predice la mortalidad es el grado de fibrosis.', True, 'La fibrosis define el pronóstico hepático y global.']])

T['cirrosis'] = dict(mode='new', after='Historia natural y estadios', title='Fisiopatología: de la lesión crónica a la cirrosis', h=(
    clave('Cicatriz + nódulos',
          'La cirrosis es la etapa final de cualquier lesión hepática crónica: la <strong>fibrosis</strong> rodea <strong>nódulos de regeneración</strong> y cambia la arquitectura del hígado. '
          'Eso causa dos problemas: <strong>falla de función</strong> (hay menos hepatocitos bien irrigados) e <strong>hipertensión portal</strong> (la sangre no puede pasar).')
    + figure('cirrosis', 'De la lesión crónica a la cirrosis', [
        [('gris', 'Lesión crónica: alcohol, virus B o C, MASLD, autoinmunidad, colestasis', False)],
        [('amb', 'Hepatocitos dañados y Kupffer liberan TGF-β, PDGF y radicales libres', False)],
        [('nar', 'Las células estelares (de Ito) se activan: pierden la vitamina A y se vuelven miofibroblastos', True)],
        [('nar', 'Colágeno I y III en el espacio de Disse; el sinusoide se "capilariza" (pierde sus poros)', False)],
        [('roj', 'Menos intercambio sangre-hepatocito: falla de síntesis y detoxificación', False), ('roj', 'Más resistencia al flujo + vasoconstricción: hipertensión portal', False)],
    ], 'Si la causa se quita a tiempo (antivirales, abstinencia de alcohol), las células estelares pueden desactivarse y la fibrosis puede retroceder en parte.')
    + h5('Del mecanismo a la clínica')
    + tabla(MEC, [
        ['Menos síntesis de proteínas', 'Albúmina baja, INR alargado'],
        ['Menos conjugación y excreción de bilirrubina', 'Ictericia'],
        ['Menos depuración de amonio y toxinas', 'Encefalopatía hepática'],
        ['Menos degradación de estrógenos', 'Telangiectasias (arañas vasculares), eritema palmar, ginecomastia, atrofia testicular'],
        ['Hiperesplenismo por hipertensión portal', 'Plaquetas bajas (y menos trombopoyetina hepática)'],
        ['Hipertensión portal y vasodilatación esplácnica', 'Várices, ascitis, esplenomegalia, red venosa colateral'],
      ])
    + NOTA),
    cards=[['Célula responsable de la fibrosis hepática', 'La célula estelar (de Ito): se activa por TGF-β y PDGF, se vuelve miofibroblasto y deposita colágeno I y III en el espacio de Disse.'],
           ['¿Por qué hay trombocitopenia en la cirrosis?', 'Por hiperesplenismo (secuestro en el bazo por hipertensión portal) y menos trombopoyetina hecha por el hígado.']],
    tf=[['La fibrosis hepática nunca retrocede, aunque se quite la causa.', False, 'Al eliminar la causa las células estelares se desactivan y la fibrosis puede retroceder en parte.']])

T['baveno'] = dict(mode='new', after='Conceptos, etapas y el papel del GPVH', title='Fisiopatología de la descompensación', h=(
    clave('Vasodilatación arterial periférica',
          'En la cirrosis con hipertensión portal, el <strong>óxido nítrico</strong> dilata las arterias esplácnicas. El riñón "cree" que falta volumen y activa todos los sistemas que retienen sodio y agua. '
          'De ahí salen la ascitis, la hiponatremia y el síndrome hepatorrenal.')
    + figure('baveno', 'Vasodilatación arterial y descompensación', [
        [('gris', 'Hipertensión portal clínicamente significativa (GPVH ≥10 mmHg)', True)],
        [('amb', 'Vasodilatación esplácnica (NO, CO, glucagón) y colaterales portosistémicas', False)],
        [('amb', 'Baja el volumen arterial efectivo; circulación hiperdinámica', False)],
        [('nar', 'Se activan renina-angiotensina-aldosterona, simpático y ADH', True)],
        [('roj', 'Retención de Na → ascitis', False), ('roj', 'Agua libre → hiponatremia', False), ('roj', 'Vasoconstricción renal → SHR-LRA', False)],
    ], 'La translocación de bacterias del intestino y la inflamación sistémica empeoran la vasodilatación: por eso una infección puede descompensar a un paciente estable.')
    + h5('Cada complicación, su mecanismo')
    + tabla(['Complicación', 'Mecanismo'], [
        ['<strong>Várices y sangrado</strong>', 'La sangre portal busca salida por colaterales (gastroesofágicas). Se forman con GPVH ≥10 y pueden sangrar con GPVH ≥12 mmHg'],
        ['<strong>Ascitis</strong>', 'Retención renal de sodio + presión sinusoidal alta + albúmina baja'],
        ['<strong>Hidrotórax hepático</strong>', 'La ascitis pasa al tórax por defectos del diafragma, empujada por la presión negativa del tórax (más a la derecha)'],
        ['<strong>Peritonitis bacteriana espontánea</strong>', 'Translocación de bacterias del intestino + líquido de ascitis con pocas opsoninas (proteínas bajas)'],
        ['<strong>Encefalopatía hepática</strong>', 'El amonio del intestino se salta al hígado por los cortocircuitos; en el astrocito forma glutamina, que lo hincha. Precipitan: sangrado, infección, estreñimiento, diuréticos'],
        ['<strong>SHR-LRA</strong>', 'Vasoconstricción renal extrema por la vasodilatación sistémica; el riñón está estructuralmente sano'],
      ])
    + ojo('Los <strong>betabloqueadores no selectivos</strong> bajan el gasto cardiaco (β1) y causan vasoconstricción esplácnica (β2): bajan el flujo portal. Por eso previenen la descompensación, no solo el sangrado.')
    + NOTA),
    cards=[['Hipótesis que explica la ascitis en la cirrosis', 'Vasodilatación arterial periférica: el NO dilata las arterias esplácnicas, baja el volumen arterial efectivo y se activan RAA, simpático y ADH, que retienen sodio y agua.'],
           ['¿Por qué el amonio causa encefalopatía hepática?', 'Pasa del intestino a la circulación sistémica por los cortocircuitos portosistémicos y el hígado no lo depura; en el astrocito forma glutamina, que lo hincha.']],
    tf=[['En el síndrome hepatorrenal el riñón tiene daño estructural grave.', False, 'Es funcional: vasoconstricción renal extrema con riñón estructuralmente sano.']])

T['litiasis'] = dict(mode='new', after='Cálculos de pigmento', title='Fisiopatología de las complicaciones: dónde se atora el lito', h=(
    clave('El lugar decide el cuadro',
          'Un cálculo en la vesícula casi nunca da síntomas (más del 80 % siguen asintomáticos). El problema empieza cuando <strong>se mueve y obstruye</strong>: el sitio donde se atora define la complicación.')
    + figure('litiasis', 'Complicaciones según el sitio de obstrucción', [
        [('gris', 'Cálculo en la vesícula (asintomático en la mayoría)', True)],
        [('amb', 'Conducto cístico, por horas', False), ('nar', 'Conducto cístico, persistente', False), ('roj', 'Colédoco', False), ('mor', 'Ámpula de Vater', False)],
        [('amb', 'Cólico biliar', True), ('nar', 'Colecistitis aguda', True), ('roj', 'Ictericia; si se infecta, colangitis', True), ('mor', 'Pancreatitis biliar', True)],
    ], 'Cólico biliar: la vesícula se contrae (CCK tras comida grasa) contra un cístico tapado. Si la obstrucción sigue, la lisolecitina inflama la pared y luego se infecta: colecistitis.')
    + h5('Del mecanismo a la clínica')
    + tabla(MEC, [
        ['Contracción de la vesícula contra el cístico obstruido', 'Cólico biliar: dolor en CSD o epigastrio de 30 min a horas, tras comida grasa; sin fiebre ni leucocitosis'],
        ['Obstrucción persistente → irritación química (lisolecitina) → isquemia e infección secundaria', 'Colecistitis: dolor &gt;6 h, Murphy, fiebre, leucocitosis'],
        ['Lito en el colédoco: la bilis no sale', 'Ictericia, coluria, acolia, FA y GGT altas'],
        ['Bilis estancada + bacterias', 'Colangitis (Charcot)'],
        ['Lito en el ámpula: reflujo y presión en el conducto pancreático', 'Pancreatitis aguda biliar'],
        ['Lito grande que erosiona hacia el intestino (fístula colecistoentérica)', 'Íleo biliar (obstrucción en el íleon terminal)'],
      ])
    + ojo('<strong>Síndrome de Mirizzi:</strong> un lito impactado en el cístico o en el bacinete comprime el <strong>conducto hepático común</strong> desde afuera y da ictericia sin lito en el colédoco.')
    + NOTA),
    cards=[['¿Por qué el cólico biliar aparece tras una comida grasa?', 'La grasa libera CCK, que contrae la vesícula contra un conducto cístico obstruido por un lito.'],
           ['Mecanismo del síndrome de Mirizzi', 'Un lito impactado en el cístico o en el bacinete de la vesícula comprime desde afuera el conducto hepático común y da ictericia.']],
    tf=[['La colecistitis aguda empieza casi siempre como una infección bacteriana primaria.', False, 'Empieza por obstrucción e inflamación química; la infección es secundaria.']])

T['pancreas'] = dict(mode='append', target='Fisiopatología', prepend=True, rename='Fisiopatología', h=(
    clave('Autodigestión',
          'La pancreatitis empieza cuando el <strong>tripsinógeno se activa dentro de la célula acinar</strong>, en vez de en el duodeno. La tripsina activa a las demás enzimas y el páncreas se digiere a sí mismo. '
          'Después, la inflamación se vuelve <strong>sistémica</strong> y es la que mata en la primera semana.')
    + figure('pancreas', 'Cascada de la pancreatitis aguda', [
        [('gris', 'Lito en el ámpula, alcohol, triglicéridos &gt;1,000 mg/dL, CPRE, hipercalcemia, fármacos', False)],
        [('amb', 'Calcio intracelular alto; el zimógeno se junta con la catepsina B en la célula acinar', False)],
        [('nar', 'Tripsinógeno → tripsina dentro del acino: activa elastasa, fosfolipasa A2 y lipasa', True)],
        [('nar', 'Autodigestión, necrosis acinar y de la grasa peripancreática', False)],
        [('roj', 'Citocinas (IL-1, IL-6, TNF-α): SIRS y fuga capilar', False), ('roj', 'Necrosis que se infecta por translocación intestinal (2–4 semanas)', False)],
        [('roj', 'Falla orgánica: pulmón, riñón, circulación', True)],
    ], 'Fase temprana (1ª semana): manda la respuesta inflamatoria y la falla orgánica. Fase tardía: mandan las complicaciones locales (necrosis, colecciones, infección).')
    + h5('Del mecanismo a la clínica')
    + tabla(MEC, [
        ['Enzimas que se escapan del acino dañado', 'Lipasa y amilasa &gt;3 veces el LSN'],
        ['Inflamación retroperitoneal y del plexo celíaco', 'Dolor epigástrico en cinturón que se irradia a la espalda'],
        ['Fuga capilar: líquido al tercer espacio', 'Hemoconcentración (hematocrito alto), BUN que sube, hipotensión'],
        ['La lipasa rompe la grasa y los ácidos grasos atrapan calcio (saponificación)', 'Hipocalcemia'],
        ['Daño a islotes y hormonas de estrés', 'Hiperglucemia'],
        ['Sangrado retroperitoneal en pancreatitis necrosante', 'Signos de Cullen (periumbilical) y Grey Turner (flancos)'],
      ])
    + h5('Cómo actúa cada causa')
    + ul(['<strong>Biliar:</strong> el lito en el ámpula obstruye el conducto pancreático y sube la presión ductal.',
          '<strong>Alcohol:</strong> sensibiliza al acino, forma tapones de proteína en los conductos y aumenta su permeabilidad.',
          '<strong>Hipertrigliceridemia:</strong> la lipasa rompe los triglicéridos en ácidos grasos libres, que son tóxicos para el acino y los capilares.',
          '<strong>Genética:</strong> mutaciones de <strong>PRSS1</strong> (tripsina que no se inactiva), <strong>SPINK1</strong> (falta el inhibidor de tripsina) y <strong>CFTR</strong>.'])
    + NOTA),
    cards=[['Paso inicial de la pancreatitis aguda', 'La activación del tripsinógeno a tripsina dentro de la célula acinar, que activa las demás enzimas y causa autodigestión.'],
           ['¿Por qué hay hipocalcemia en la pancreatitis?', 'Por saponificación: los ácidos grasos que libera la lipasa en la grasa necrosada atrapan calcio.']],
    tf=[['En la primera semana de la pancreatitis, la muerte se debe sobre todo a la necrosis infectada.', False, 'En la fase temprana manda la respuesta inflamatoria sistémica con falla orgánica; la necrosis infectada es tardía.']])

T['onco'] = dict(mode='new', after='Epidemiología en México y método del consenso', title='Fisiopatología: cómo se forma el cáncer gastrointestinal', h=(
    clave('Un camino lento que se puede interrumpir',
          'Los cánceres de esófago, estómago y colon casi siempre pasan por <strong>lesiones precursoras</strong> durante años: metaplasia, displasia o adenoma. '
          'Por eso sirve buscar a la población de riesgo y hacer endoscopia temprana: se puede quitar la lesión antes de que sea cáncer.')
    + figure('onco', 'Lesiones precursoras del cáncer de esófago, estómago y colon', [
        [('gris', 'Esófago: ERGE crónica', False), ('gris', 'Estómago: H. pylori', False), ('gris', 'Colon: mucosa normal', False)],
        [('amb', 'Esófago de Barrett (metaplasia intestinal)', False), ('amb', 'Gastritis crónica → atrofia → metaplasia intestinal', False), ('amb', 'Adenoma (mutación de APC)', False)],
        [('nar', 'Displasia de bajo y alto grado', False), ('nar', 'Displasia', False), ('nar', 'Adenoma avanzado (KRAS)', False)],
        [('roj', 'Adenocarcinoma de esófago', True), ('roj', 'Adenocarcinoma gástrico tipo intestinal', True), ('roj', 'Carcinoma colorrectal (TP53)', True)],
    ], 'La columna del estómago es la <strong>cascada de Correa</strong>; la del colon, la <strong>secuencia adenoma-carcinoma</strong> (unos 10 años), que es la razón de la colonoscopia de tamizaje.')
    + h5('Las otras vías')
    + ul(['<strong>Esófago escamoso:</strong> tabaco, alcohol, bebidas muy calientes, acalasia y cáusticos irritan el epitelio escamoso → displasia → carcinoma epidermoide (tercio medio y superior).',
          '<strong>Estómago difuso:</strong> pérdida de la <strong>E-cadherina</strong> (<em>CDH1</em>): las células se sueltan y crecen en "anillo de sello" sin formar glándulas; no sigue la cascada de Correa.',
          '<strong>Colon por inestabilidad de microsatélites:</strong> fallan los genes de reparación (MLH1, MSH2, MSH6, PMS2): síndrome de <strong>Lynch</strong>, o MLH1 apagado por metilación en casos esporádicos.',
          '<strong>Vía serrada:</strong> pólipos serrados con mutación de <strong>BRAF</strong> y metilación (CIMP), más en colon derecho.'])
    + h5('Por qué aparecen los datos de alarma')
    + tabla(MEC, [
        ['El tumor estrecha la luz del esófago', 'Disfagia progresiva: primero a sólidos y luego a líquidos'],
        ['Sangrado crónico de la mucosa tumoral', 'Anemia por deficiencia de hierro, sangre oculta en heces'],
        ['Estrechamiento del colon', 'Cambio en el hábito intestinal, heces delgadas, obstrucción'],
        ['Citocinas tumorales (TNF-α, IL-6) y poca ingesta', 'Pérdida de peso y anorexia'],
        ['Tumor del antro o del píloro', 'Saciedad temprana y vómito'],
      ])
    + NOTA),
    cards=[['Cascada de Correa', '<em>H. pylori</em> → gastritis crónica → gastritis atrófica → metaplasia intestinal → displasia → adenocarcinoma gástrico tipo intestinal.'],
           ['Genes de la secuencia adenoma-carcinoma colorrectal', 'APC (inicia el adenoma) → KRAS (adenoma avanzado) → TP53 (carcinoma).']],
    tf=[['El cáncer gástrico difuso sigue la cascada de Correa igual que el tipo intestinal.', False, 'El difuso se debe a pérdida de E-cadherina (CDH1) y no pasa por metaplasia intestinal.']])


def patch_topic(d, cfg, tid):
    secs = d['secs']
    if any('data-fp="' + tid + '"' in x['h'] for x in secs):
        return False
    marker = f'<div data-fp="{tid}" hidden></div>'
    if cfg['mode'] == 'new':
        k = next(i for i, x in enumerate(secs) if x['t'] == cfg['after'])
        secs.insert(k + 1, {'t': cfg['title'], 'h': marker + cfg['h']})
    else:
        x = next(x for x in secs if x['t'] == cfg['target'])
        x['h'] = (marker + cfg['h'] + x['h']) if cfg.get('prepend') else (x['h'] + marker + cfg['h'])
        if cfg.get('rename'):
            x['t'] = cfg['rename']
    d['cards'][0:0] = cfg['cards']
    d['tf'][0:0] = cfg['tf']
    return True


def patch(path):
    s = open(path, encoding='utf-8').read()
    css = '.fp-nota{color:var(--mut);margin-top:10px}'
    if '.fp-nota{' not in s:
        s = s.replace('.fig figcaption{', css + '.fig figcaption{', 1)
    n = 0
    for tid, cfg in T.items():
        i = s.find('{"id":"' + tid + '"')
        if i < 0:
            continue
        d, ln = json.JSONDecoder().raw_decode(s[i:])
        if patch_topic(d, cfg, tid):
            r = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
            s = s[:i] + r + s[i + ln:]
            n += 1
    open(path, 'w', encoding='utf-8').write(s)
    print(path, 'temas parchados:', n)


for p in sys.argv[1:]:
    patch(p)
