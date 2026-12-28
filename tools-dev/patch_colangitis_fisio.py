# Agrega la sección "Fisiopatología" a la guía "Colangitis aguda: guías de Tokio 2018" (5º semestre).
# Uso: python3 patch_colangitis_fisio.py archivo.html [archivo2.html ...]
# Sirve para s5/hepatobiliar/index.html y s5/gastro/index.html (misma guía en los dos). Es idempotente.
import json, sys

COL = {'gris': '#7A849A', 'amb': '#D99A00', 'nar': '#EF7B1A', 'roj': '#C0392B'}

def box(x, y, w, h, color, lines, bold=False, fs=11.5):
    lh = round(fs * 1.22, 2)
    cx = x + w / 2
    ty = round(y + h / 2 - (len(lines) - 1) * lh / 2 + fs * 0.09, 3)
    t = ''.join(f'<tspan x="{cx:g}" dy="{0 if k == 0 else lh}">{l}</tspan>' for k, l in enumerate(lines))
    fw = ' font-weight="700"' if bold else ''
    c = COL[color]
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="9" style="fill:{c};fill-opacity:0.13;stroke:{c};stroke-width:1.5"/>'
            f'<text x="{cx:g}" y="{ty}" font-size="{fs}" text-anchor="middle" class="fx-ink"{fw} dominant-baseline="middle">{t}</text>')

def arr(d):
    return f'<path d="{d}" class="fx-arr" marker-end="url(#ahcol1)"/>'

svg = ('<svg viewBox="0 0 400 394" role="img" aria-label="Cascada fisiopatológica de la colangitis aguda" class="fx" style="max-width:580px">'
       '<defs><marker id="ahcol1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fx-arrhead"/></marker></defs>'
       + box(6, 6, 188, 58, 'gris', ['Obstrucción biliar', 'litos del colédoco, estenosis,', 'tumor, stent ocluido'], fs=10.5)
       + box(206, 6, 188, 58, 'gris', ['Bacterias en la bilis', 'ascenso desde el duodeno', 'o por vía portal'], fs=10.5)
       + arr('M100 64 V74 H170 V86') + arr('M300 64 V74 H230 V86')
       + box(50, 86, 300, 44, 'amb', ['Colestasis + bilis infectada:', '↑ presión intrabiliar (&gt;20–25 cmH₂O)'], bold=True)
       + arr('M200 130 L200 148')
       + box(50, 148, 300, 44, 'amb', ['Se abren las uniones estrechas: reflujo', 'colangiovenoso y colangiolinfático'])
       + arr('M200 192 L200 210')
       + box(50, 210, 300, 44, 'nar', ['Bacteriemia y endotoxemia (LPS) →', 'TNF-α, IL-1, IL-6'])
       + arr('M200 254 L200 272')
       + box(50, 272, 300, 44, 'nar', ['Respuesta inflamatoria sistémica', '(fiebre, leucocitosis, PCR alta = criterio A)'], bold=True)
       + arr('M200 316 L200 334')
       + box(50, 334, 300, 54, 'roj', ['Sepsis → choque, confusión y falla', 'orgánica = grado III', '(péntada de Reynolds)'], bold=True)
       + '</svg>')

def callout(kind, k, t, body):
    tt = f'<span class="callout-t">{t}</span>' if t else ''
    return f'<aside class="callout {kind}"><div class="callout-h"><span class="callout-k">{k}</span>{tt}</div>{body}</aside>'

def tabla(cols, rows):
    th = ''.join(f'<th>{c}</th>' for c in cols)
    tb = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
    return f'<div class="tbl"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>'

H = (
    callout('c-clave', 'Concepto clave', 'Se necesitan dos cosas',
            '<p>La colangitis aparece cuando hay <strong>obstrucción de la vía biliar</strong> y además <strong>bacterias en la bilis</strong>. '
            'Ninguna basta sola: bacterias sin obstrucción (bactibilia) suelen no dar síntomas, y una obstrucción sin infección da <strong>ictericia</strong>, pero no colangitis.</p>')
    + '<figure class="fig" data-fig="colangitis-pato">' + svg +
    '<figcaption>La <strong>presión alta</strong> dentro de la vía biliar es la que empuja bacterias y endotoxinas a la sangre. '
    'Por eso el tratamiento tiene dos pilares: <strong>antibiótico</strong> y <strong>descomprimir</strong>.</figcaption></figure>'
    + '<h5>Por qué la bilis normal es estéril</h5>'
    + '<ul><li><strong>Esfínter de Oddi:</strong> barrera mecánica que impide que suba el contenido del duodeno.</li>'
      '<li><strong>Flujo continuo de bilis:</strong> lava la vía biliar hacia el intestino.</li>'
      '<li><strong>Sales biliares</strong> con efecto bacteriostático, <strong>IgA secretora</strong> y moco del epitelio.</li>'
      '<li><strong>Uniones estrechas</strong> entre hepatocitos y colangiocitos, y <strong>células de Kupffer</strong> que limpian las bacterias que llegan por la vena porta.</li></ul>'
    + '<p>La obstrucción rompe todas estas defensas a la vez: la bilis se estanca, las bacterias se multiplican y la presión sube.</p>'
    + '<h5>Cómo llegan las bacterias</h5>'
    + tabla(['Vía', 'Cuándo pesa más'], [
        ['Ascendente desde el duodeno', '<strong>La más común.</strong> Más aún si el esfínter ya no sirve: esfinterotomía, stent biliar, anastomosis bilioentérica.'],
        ['Portal (translocación intestinal)', 'Bacterias del intestino que pasan a la vena porta y llegan al hígado.'],
        ['Hematógena o linfática', 'Rara.'],
      ])
    + '<h5>Causas de la obstrucción</h5>'
    + tabla(['Causa', 'Comentario'], [
        ['<strong>Coledocolitiasis</strong>', 'La causa más frecuente.'],
        ['Estenosis benigna', 'Posquirúrgica, colangitis esclerosante primaria, pancreatitis crónica.'],
        ['Tumores', 'Páncreas, colangiocarcinoma, ámpula. La obstrucción tumoral completa se infecta con menos frecuencia, salvo que se haya manipulado la vía biliar.'],
        ['Manipulación de la vía biliar', 'CPRE, <strong>stent ocluido</strong>, anastomosis bilioentérica.'],
        ['Otras', 'Parásitos (<em>Ascaris</em>, <em>Clonorchis</em>), síndrome de Mirizzi, divertículo periampular.'],
      ])
    + '<h5>Gérmenes más frecuentes</h5>'
    + '<ul><li><strong>Gramnegativos entéricos:</strong> <em>E. coli</em> (el más común), <em>Klebsiella</em> y <em>Enterobacter</em>.</li>'
      '<li><strong>Grampositivos:</strong> <em>Enterococcus</em> y <em>Streptococcus</em>.</li>'
      '<li><strong>Anaerobios</strong> (<em>Bacteroides</em>, <em>Clostridium</em>): sobre todo con <strong>anastomosis bilioentérica</strong> y en adultos mayores.</li>'
      '<li>Muchas veces la infección es <strong>polimicrobiana</strong>. Por eso hay que tomar <strong>hemocultivo</strong> y <strong>cultivo de bilis</strong>.</li></ul>'
    + '<h5>Del mecanismo al signo</h5>'
    + tabla(['Mecanismo', 'Lo que ves', 'En TG18'], [
        ['Bacteriemia y endotoxinas → citocinas', 'Fiebre, escalofríos, leucocitosis o leucopenia, PCR alta', '<strong>Criterio A</strong> (inflamación sistémica)'],
        ['Bilis que no sale', 'Ictericia, BT ≥2 mg/dL, FA, GGT, AST y ALT altas', '<strong>Criterio B</strong> (colestasis)'],
        ['Presión retrógrada sobre el árbol biliar', 'Dilatación de la vía biliar; a veces se ve la causa (lito, estenosis, stent)', '<strong>Criterio C</strong> (imagen)'],
        ['Distensión de la vía biliar y de la cápsula de Glisson', 'Dolor en el cuadrante superior derecho o epigastrio', 'Parte de Charcot, <strong>no es criterio</strong>'],
        ['Sepsis con mala perfusión', 'Hipotensión, confusión, falla renal, CID', '<strong>Grado III</strong> (péntada de Reynolds)'],
      ])
    + callout('c-ojo', 'Ojo en el examen', '¿Por qué hay que drenar?',
              '<p>Con la vía biliar obstruida, el antibiótico <strong>casi no llega a la bilis</strong> (su excreción biliar cae) y la presión sigue empujando bacterias a la sangre. '
              'El antibiótico <strong>no sustituye</strong> la descompresión: el drenaje es el control de la fuente.</p>')
    + callout('c-perla', 'Perla', 'Transaminasas muy altas',
              '<p>Cuando un lito tapa el colédoco de golpe, AST y ALT pueden subir a <strong>cientos o más de 1,000 UI/L</strong> en las primeras horas y bajar en pocos días. '
              'No lo confundas con hepatitis: piensa en obstrucción aguda.</p>')
)

SEC = {'t': 'Fisiopatología', 'h': H}
CARDS = [
    ['Dos condiciones para que haya colangitis', 'Obstrucción de la vía biliar + bacterias en la bilis. La presión alta (&gt;20–25 cmH₂O) abre las uniones estrechas y causa reflujo colangiovenoso: bacteriemia y endotoxemia.'],
    ['Vía de entrada más común de las bacterias a la vía biliar', 'Ascendente desde el duodeno (más si hay esfinterotomía, stent o anastomosis bilioentérica); también portal por translocación.'],
    ['Germen más frecuente en la colangitis aguda', '<em>E. coli</em>; luego <em>Klebsiella</em>, <em>Enterobacter</em> y <em>Enterococcus</em>. Anaerobios con anastomosis bilioentérica. A menudo polimicrobiana.'],
    ['Por qué el antibiótico solo no basta en la colangitis', 'Con la vía obstruida el antibiótico casi no llega a la bilis y la presión sigue mandando bacterias a la sangre: hay que descomprimir (control de la fuente).'],
]
TF = [
    ['La sola presencia de bacterias en la bilis, sin obstrucción, basta para causar colangitis aguda.', False, 'Hace falta también obstrucción con presión alta; la bactibilia sola suele ser asintomática.'],
    ['El aumento de la presión intrabiliar causa reflujo colangiovenoso de bacterias y endotoxinas.', True, 'Por arriba de ~20–25 cmH₂O se abren las uniones estrechas y pasan a la sangre.'],
]
MCQ = [{
    'q': 'En la fisiopatología de la colangitis aguda, ¿qué mecanismo explica directamente la bacteriemia y la sepsis?',
    'o': ['Necrosis isquémica de la pared de la vesícula', 'Autodigestión por activación de tripsina', 'Reflujo colangiovenoso por aumento de la presión intrabiliar', 'Hemólisis con exceso de bilirrubina no conjugada', 'Inflamación granulomatosa de los conductos biliares'],
    'a': 2,
    'e': 'La obstrucción con bilis infectada sube la presión, se abren las uniones estrechas y bacterias y endotoxinas pasan a la sangre (<strong>reflujo colangiovenoso</strong>). Por eso hay que <strong>descomprimir</strong>.'}]
SRC = ' · Kimura Y, Takada T, Strasberg SM, et al. TG13 current terminology, etiology, and epidemiology of acute cholangitis and cholecystitis. J Hepatobiliary Pancreat Sci. 2013;20(1):8-23. · Gomi H, Solomkin JS, Schlossberg D, et al. Tokyo Guidelines 2018: antimicrobial therapy for acute cholangitis and cholecystitis. J Hepatobiliary Pancreat Sci. 2018;25(1):3-16.'

def patch(path):
    s = open(path, encoding='utf-8').read()
    i = s.find('{"id":"colangitis"')
    if i < 0:
        print('sin guía de colangitis:', path); return
    d, n = json.JSONDecoder().raw_decode(s[i:])
    if any(x['t'] == 'Fisiopatología' for x in d['secs']):
        print('ya tenía fisiopatología:', path); return
    if d['secs'][0]['t'] == 'Definición, fisiopatología e historia de las guías':
        d['secs'][0]['t'] = 'Definición e historia de las guías'
    d['secs'].insert(1, SEC)
    d['cards'][1:1] = CARDS
    d['tf'][1:1] = TF
    d['mcq'] += MCQ
    if 'Kimura Y' not in d['src']:
        d['src'] += SRC
    r = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    open(path, 'w', encoding='utf-8').write(s[:i] + r + s[i + n:])
    print('listo:', path)

for p in sys.argv[1:]:
    patch(p)
