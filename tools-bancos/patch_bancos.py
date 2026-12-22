# Conecta los bancos de examen (s6/examenes/, armados por tools-bancos/build.py) al sitio. Idempotente.
#  a) s6/index.html: 4 tarjetas en el anaquel de 6º (bloque /*s6bancos:items*/, justo después de /*s6guias:items*/)
#     y su estilo de portada (<style data-s6bancos>, antes de <header class="hero">).
#     OJO: tools-s12/patch_s6.py borra todo lo que hay entre /*s6guias:items*/ y su cierre; correr patch_bancos.py
#     después de patch_s6.py.
#  b) index.html y app.html (con --artefacto solo index.html): 4 entradas en la lista MAT (bloque /*bancos:mat*/)
#     después de la de simulador-casos-gastro, y la nota del 6º de SEMS.
# Uso: python3 tools-bancos/patch_bancos.py [--artefacto] [ruta del sitio, por defecto site/]
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
ARTEFACTO = '--artefacto' in ARGS
ARGS = [a for a in ARGS if a != '--artefacto']
ROOT = os.path.abspath(ARGS[0] if ARGS else os.path.join(HERE, '..', 'site'))

MODOS = ['Práctica', 'Examen', 'Repasar falladas']
TEMAS = {
    'neurologia': ['Semiología', 'Cefalea', 'EVC', 'Epilepsia', 'Conciencia y coma', 'Demencia y Parkinson',
                   'Desmielinizantes', 'Infecciones', 'Neuropatías'],
    'nefrologia': ['Lesión renal aguda', 'Electrolitos', 'Calcio y vitamina D', 'Litiasis', 'Fisiología renal'],
    'examen-dermatologia': ['Micosis', 'Parasitosis', 'Infecciones virales', 'Infecciones bacterianas',
                            'Reacciones cutáneas', 'Pápulo-escamosas', 'Tumores de piel', 'Casos clínicos'],
    'examen-obstetricia': ['Control prenatal', 'Pelvis', 'Estática fetal', 'Trabajo de parto', 'Inducción y oxitocina',
                           'Parto y desgarros', 'Preeclampsia', 'Diabetes gestacional', 'Hemorragias',
                           'Bienestar fetal', 'Puerperio'],
}
TAIL = ' tocas una opción y ves al momento si acertaste y por qué.'
TARJETAS = [  # id, título, materia, código, color, descripción, carpeta bajo s6/
    ('neurologia', 'Neurología', 'Neurología', 'NEU', '#3b4a9e',
     'Banco de preguntas de Neurología por parcial:' + TAIL, 'neurologia'),
    ('nefrologia', 'Nefrología', 'Nefrología', 'NEF', '#0f7c86',
     'Banco de preguntas de Nefrología por parcial:' + TAIL, 'nefrologia'),
    ('examen-dermatologia', 'Exámenes de Dermatología', 'Dermatología', 'DER', '#b4533c',
     'Exámenes de Dermatología por parcial, con fotos de lesiones cuando las hay:' + TAIL, 'examen-dermatologia'),
    ('examen-obstetricia', 'Exámenes de Obstetricia', 'Obstetricia', 'OBS', '#b0336f',
     'Exámenes de Obstetricia por parcial:' + TAIL, 'examen-obstetricia'),
]
MAT = [  # id, título, materia, carpeta bajo site/
    ('banco-neurologia', 'Exámenes de Neurología', 'Neurología', 'neurologia'),
    ('banco-nefrologia', 'Exámenes de Nefrología', 'Nefrología', 'nefrologia'),
    ('banco-dermatologia', 'Exámenes de Dermatología', 'Dermatología', 'examen-dermatologia'),
    ('banco-obstetricia', 'Exámenes de Obstetricia', 'Obstetricia', 'examen-obstetricia'),
]

NOTA_VIEJA = 'note:"Infectología, Salud Pública, Dermatología y Obstetricia: agentes, LCR,'
NOTA_NUEVA = 'note:"Infectología, Salud Pública, Dermatología, Obstetricia, Neurología y Nefrología: agentes, LCR,'
ANCLA_MAT = re.compile(r'^(\s*\{id:"simulador-casos-gastro",title:"Simulador de casos clínicos de Gastro",kind:"artifact"[^\n]*\n)', re.M)

SVG = {
    # neurona con trazo de EEG
    'neurologia': ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 130 70'>"
                   "<g fill='none' stroke='#dfe6ff' stroke-linecap='round'>"
                   "<path d='M36 30 C28 24 22 24 12 14 M24 22 C20 18 20 12 22 6 M34 38 C26 42 20 42 8 40 M22 42 C16 48 14 54 14 60 M40 44 C38 52 34 58 32 66 M42 26 C42 18 46 12 48 4 M45 14 C50 12 54 10 60 10' stroke-width='3'/>"
                   "<path d='M52 37 C66 42 84 30 104 36' stroke-width='3'/>"
                   "<path d='M104 36 C112 34 116 28 122 20 M104 36 C112 38 118 40 126 38 M104 36 C110 42 114 50 122 56' stroke-width='2.4'/></g>"
                   "<g fill='#a9b7ff' stroke='#dfe6ff' stroke-width='1'><rect x='60' y='34' width='13' height='8' rx='4' transform='rotate(2 66 38)'/><rect x='77' y='30' width='13' height='8' rx='4' transform='rotate(-8 83 34)'/></g>"
                   "<path d='M30 34 C31 26 38 23 44 26 C50 28 55 33 54 38 C52 45 45 47 39 46 C33 44 29 40 30 34Z' fill='#dfe6ff'/><circle cx='42' cy='36' r='5.5' fill='#3b4a9e'/><circle cx='43' cy='35' r='1.8' fill='#f26b21'/>"
                   "<g fill='#f26b21'><circle cx='122' cy='19' r='2.8'/><circle cx='126' cy='38' r='2.8'/><circle cx='122' cy='57' r='2.8'/></g></svg>"),
    # nefrona: riñón con túbulo
    'nefrologia': ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 80'>"
                   "<path d='M66 6 C90 2 106 20 105 42 C104 64 88 78 70 74 C56 70 56 58 62 52 C68 46 68 38 62 32 C54 24 54 10 66 6Z' fill='#d9f3f3' stroke='#8fd3d6' stroke-width='2.5'/>"
                   "<g fill='#58b3b8'><path d='M76 14 L90 18 L78 28Z'/><path d='M92 26 L98 40 L82 36Z'/><path d='M97 48 L90 62 L81 48Z'/><path d='M82 68 L70 66 L76 55Z'/></g>"
                   "<path d='M80 30 C74 36 72 38 64 41 M84 42 H64 M78 54 C74 48 72 45 64 43 M64 42 C50 42 46 50 44 78' fill='none' stroke='#ffe2b0' stroke-width='4.5' stroke-linecap='round'/>"
                   "<path d='M20 34 H62' stroke='#ff9c8a' stroke-width='4' stroke-linecap='round'/><path d='M20 42 H56' stroke='#9cc4ff' stroke-width='4' stroke-linecap='round'/></svg>"),
    # hoja de examen con piel
    'examen-dermatologia': ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 110 90'>"
                            "<rect x='14' y='6' width='80' height='78' rx='6' fill='%23fff7f0' stroke='%23e9c7b5' stroke-width='2'/>"
                            "<path d='M24 24h60M24 34h48M24 44h56M24 54h30' stroke='%23e0b49c' stroke-width='3' stroke-linecap='round'/>"
                            "<circle cx='74' cy='66' r='12' fill='%23f3c3a6' stroke='%23b4533c' stroke-width='2'/>"
                            "<circle cx='70' cy='63' r='2' fill='%238a3b28'/><circle cx='78' cy='69' r='1.6' fill='%238a3b28'/>"
                            "<path d='M84 24l4 4 8-9' fill='none' stroke='%23b4533c' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/>"
                            "</svg>"),
    # hoja de examen con pelvis/útero
    'examen-obstetricia': ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 110 90'>"
                           "<rect x='14' y='6' width='80' height='78' rx='6' fill='%23fdf0f6' stroke='%23e7b6cf' stroke-width='2'/>"
                           "<path d='M24 22h50M24 32h40M24 42h46' stroke='%23e0a6c3' stroke-width='3' stroke-linecap='round'/>"
                           "<path d='M56 48 C44 48 40 58 42 66 C44 74 52 76 56 80 C60 76 68 74 70 66 C72 58 68 48 56 48Z' fill='%23f2a5c8' stroke='%23b0336f' stroke-width='2'/>"
                           "<path d='M56 48 V40' stroke='%23b0336f' stroke-width='2'/>"
                           "<path d='M46 58 Q56 54 66 58' fill='none' stroke='%23b0336f' stroke-width='1.6'/>"
                           "</svg>"),
}
# degradado, color oscuro del texto "Abrir" en modo oscuro, por tarjeta
PAL = {
    'neurologia': ('#6d7fd0', '#3b4a9e', '#2e3b85', '#1f2a63', '#2e3b85', '#a9b7ff', 'rgba(10,14,40,.4)', 'rgba(230,236,255,.22)', 124, 70),
    'nefrologia': ('#4fb7bf', '#0f7c86', '#0d6870', '#0a5a61', '#0d6870', '#8fdbe2', 'rgba(4,40,44,.4)', 'rgba(220,250,250,.22)', 120, 80),
    'examen-dermatologia': ('#e7896b', '#c4634a', '#a24632', '#7a3326', '#a24632', '#f2a088', 'rgba(60,16,8,.35)', 'rgba(255,236,224,.3)', 110, 90),
    'examen-obstetricia': ('#d97aa6', '#c2457f', '#a02e66', '#6e2a6b', '#a02e66', '#f29cc4', 'rgba(60,8,36,.35)', 'rgba(255,235,245,.16)', 110, 90),
}


def fail(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


def css_portada(did):
    hi, c, c2, c3, open_c, dark, sombra, puntos, w, h = PAL[did]
    sel = '.folder[data-id="%s"]' % did
    url = 'url("data:image/svg+xml,%s") no-repeat right bottom/contain' % SVG[did]
    if did in ('neurologia', 'nefrologia'):
        before = 'background-image:radial-gradient(%s 1px,transparent 1.6px);background-size:12px 12px' % puntos
    else:
        before = 'background:repeating-radial-gradient(circle at 100%% 100%%,%s 0 1.2px,transparent 1.2px 11px)' % puntos
    return (
        '%s .swatch{background:radial-gradient(120%% 150%% at 100%% 0%%,%s 0%%,transparent 55%%),linear-gradient(135deg,%s 0%%,%s 50%%,%s 100%%)}\n'
        '%s .swatch::before{content:"";position:absolute;inset:0;%s}\n'
        '%s .swatch::after{content:"";position:absolute;right:8px;bottom:0;width:%dpx;height:%dpx;background:%s;filter:drop-shadow(0 6px 8px %s)}\n'
        '%s .swatch .mono{left:14px;right:auto;top:-18px;opacity:.13}\n'
        '%s .swatch .code{position:relative;z-index:1}\n'
        '%s:hover{border-color:%s}\n'
        '%s .open{color:%s}\n'
        '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) %s .open{color:%s}}\n'
        ':root[data-theme="dark"] %s .open{color:%s}\n'
    ) % (sel, hi, c, c2, c3, sel, before, sel, w, h, url, sombra, sel, sel, sel, c, sel, open_c, sel, dark, sel, dark)


def estilo_portada():
    return '<style data-s6bancos>\n' + ''.join(css_portada(t[0]) for t in TARJETAS) + '</style>\n'


def tarjetas():
    out = []
    for tid, titulo, materia, cod, color, desc, carpeta in TARJETAS:
        temas = TEMAS[tid]
        out.append('  {id:%s,titulo:%s,materia:%s,codigo:%s,color:%s,descripcion:%s,temas:%s,modos:%s,src:%s},' % (
            json.dumps(tid, ensure_ascii=False), json.dumps(titulo, ensure_ascii=False),
            json.dumps(materia, ensure_ascii=False), json.dumps(cod, ensure_ascii=False),
            json.dumps(color), json.dumps(desc, ensure_ascii=False),
            json.dumps(temas, ensure_ascii=False), json.dumps(MODOS, ensure_ascii=False),
            json.dumps(carpeta + '/index.html')))
    return '  /*s6bancos:items*/\n' + '\n'.join(out) + '\n  /*/s6bancos:items*/\n'


def mat_bloque():
    out = ['    {id:"%s",title:"%s",kind:"artifact",subject:"%s",fromSem:6,src:"s6/%s/index.html"},' % (
        mid, titulo, materia, carpeta) for mid, titulo, materia, carpeta in MAT]
    return '    /*bancos:mat*/\n' + '\n'.join(out) + '\n    /*/bancos:mat*/\n'


def unico(texto, ancla, ruta):
    n = texto.count(ancla)
    if n != 1:
        fail('%s: el ancla aparece %d veces (debe ser 1): %s' % (ruta, n, ancla[:60]))


def parchar_s6(s, ruta):
    # a) tarjetas, justo después de la línea /*s6guias:items*/
    s = re.sub(r'  /\*s6bancos:items\*/\n.*?  /\*/s6bancos:items\*/\n', '', s, flags=re.S)
    unico(s, '  /*s6guias:items*/\n', ruta)
    i = s.index('  /*s6guias:items*/\n') + len('  /*s6guias:items*/\n')
    s = s[:i] + tarjetas() + s[i:]
    # estilo de portada, antes de <header class="hero">
    s = re.sub(r'<style data-s6bancos>\n.*?</style>\n', '', s, flags=re.S)
    unico(s, '<header class="hero">', ruta)
    s = s.replace('<header class="hero">', estilo_portada() + '<header class="hero">', 1)
    return s


def parchar_mat(s, ruta, nota=True):
    s = re.sub(r'    /\*bancos:mat\*/\n.*?    /\*/bancos:mat\*/\n', '', s, flags=re.S)
    m = list(ANCLA_MAT.finditer(s))
    if len(m) != 1:
        fail('%s: la línea de simulador-casos-gastro en MAT aparece %d veces (debe ser 1)' % (ruta, len(m)))
    i = m[0].end()
    s = s[:i] + mat_bloque() + s[i:]
    # nota del 6º (SEMS)
    if NOTA_VIEJA in s:
        if s.count(NOTA_VIEJA) != 1:
            fail('%s: la nota del 6º aparece más de una vez' % ruta)
        s = s.replace(NOTA_VIEJA, NOTA_NUEVA, 1)
    elif NOTA_NUEVA not in s:
        fail('%s: no encuentro la nota del 6º de SEMS (ni la vieja ni la nueva)' % ruta)
    return s


def escribir_si_cambia(ruta, nuevo, cambios):
    with open(ruta, encoding='utf-8') as f:
        viejo = f.read()
    if viejo == nuevo:
        return
    cambios.append((ruta, nuevo))


def main():
    cambios = []
    s6 = os.path.join(ROOT, 's6', 'index.html')
    if not os.path.isfile(s6):
        fail('no existe %s' % s6)
    with open(s6, encoding='utf-8') as f:
        escribir_si_cambia(s6, parchar_s6(f.read(), s6), cambios)

    paginas = ['index.html'] if ARTEFACTO else ['index.html', 'app.html']
    for nombre in paginas:
        ruta = os.path.join(ROOT, nombre)
        if not os.path.isfile(ruta):
            fail('no existe %s' % ruta)
        with open(ruta, encoding='utf-8') as f:
            escribir_si_cambia(ruta, parchar_mat(f.read(), ruta), cambios)

    # todo validado en memoria; ahora sí se escribe
    for ruta, nuevo in cambios:
        with open(ruta, 'w', encoding='utf-8', newline='') as f:
            f.write(nuevo)
    print('bancos: %d archivo(s) actualizado(s)%s' % (len(cambios), ' (ya estaban al día)' if not cambios else ''))
    for ruta, _ in cambios:
        print('  ' + os.path.relpath(ruta, ROOT))


if __name__ == '__main__':
    main()
