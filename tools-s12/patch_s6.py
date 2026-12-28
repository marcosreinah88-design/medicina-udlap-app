# Agrega las guías nuevas de 6º (armadas por build.py en site/s6/<id>/index.html) al anaquel original de 6º.
# - ARTEFACTOS: una tarjeta-carpeta por guía (bloque marcado /*s6guias:items*/), con el estilo del anaquel
#   (mismos campos que las demás: id, titulo, materia, codigo, color, descripcion, temas, modos) más `src`.
# - abrir(): una tarjeta con `src` abre su página directo en el marco (las guías no son artefactos srcdoc: cargan
#   amboss.js, tablas, etc. con rutas relativas) y «Abrir solo» apunta a esa página.
# - Estilo propio de cada tarjeta (bloque <style data-s6guias>).
# Idempotente. Correrlo después de tools-anki/patch_anki.py (que reescribe el bloque de Anki de este mismo archivo).
# Uso: python3 tools-s12/patch_s6.py [ruta/a/s6/index.html ...]   (sin argumentos: site/s6/index.html)
#      Para la copia del artefacto: python3 tools-s12/patch_s6.py <copia>/s6/index.html
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
hub = json.load(open(os.path.join(HERE, 'hub.json'), encoding='utf-8'))
js = lambda v: json.dumps(v, ensure_ascii=False)

CODIGOS = {'dermatologia': 'DER', 'obstetricia': 'OBS', 'neurologia': 'NEU', 'nefrologia': 'NEF'}  # guías de tools-s12 que van al anaquel de 6º

def entries():
    out = []
    for g in hub['G']:
        if g['sem'] != 6 or g['id'] not in CODIGOS:
            continue
        out.append('  {id:%s,titulo:%s,materia:%s,codigo:%s,color:%s,descripcion:%s,temas:%s,modos:%s,src:%s},'
                   % (js(g['id']), js(g['title']), js(g['area']), js(CODIGOS[g['id']]), js(g['color']), js(g['desc']), js(g['toc']),
                      js(['Estudiar', 'Tarjetas', 'Examen']), js(g['id'] + '/index.html')))
    return out

OLD1 = '$("#solo").href = `artefactos/${a.id}.html`;'
NEW1 = '$("#solo").href = a.src || `artefactos/${a.id}.html`; /*s6guias*/'
OLD2 = '  fr.srcdoc = "";\n  try{'
NEW2 = ('  if (a.src){ fr.removeAttribute("srcdoc"); fr.onload = () => { $("#vload").hidden = true; }; fr.src = a.src; return; } /*s6guias*/\n'
        '  fr.srcdoc = "";\n  try{')


# 3) estilo propio de la tarjeta de Dermatología (piel: terracota cálida, poros y un corte de piel en miniatura).
#    Solo toca .folder[data-id="dermatologia"]; las demás carpetas del anaquel quedan igual.
SKIN = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 130 70'%3E"
        "%3Cpath d='M8 28 L112 28 L124 16 L20 16Z' fill='%23fbe0cf'/%3E"
        "%3Cpath d='M112 28 L124 16 L124 70 L112 70Z' fill='%23d99278'/%3E"
        "%3Crect x='8' y='28' width='104' height='14' fill='%23f6cdb4'/%3E"
        "%3Cpath d='M8 42 Q16 50 24 42 T40 42 T56 42 T72 42 T88 42 T104 42 T112 42 V56 H8Z' fill='%23eaa88e'/%3E"
        "%3Crect x='8' y='56' width='104' height='14' fill='%23f6dc9f'/%3E"
        "%3Cg fill='%23fff4dc' stroke='%23e2b873' stroke-width='.8'%3E%3Ccircle cx='22' cy='63' r='5'/%3E%3Ccircle cx='40' cy='65' r='5'/%3E%3Ccircle cx='86' cy='63' r='5'/%3E%3Ccircle cx='102' cy='65' r='4'/%3E%3C/g%3E"
        "%3Cpath d='M62 28 C61 40 61 50 62 58 Q66 62 70 58 C71 50 71 40 70 28Z' fill='%23f7d3bd' stroke='%23a9644c' stroke-width='.9'/%3E"
        "%3Cpath d='M66 28 C67 16 72 8 80 2' fill='none' stroke='%234a2a1d' stroke-width='1.8' stroke-linecap='round'/%3E"
        "%3Cpath d='M8 50 C40 46 70 54 112 49' fill='none' stroke='%23c0392b' stroke-width='1.4' opacity='.8'/%3E"
        "%3C/svg%3E")
UTERO = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 95'%3E"
        "%3Cpath d='M30 30 Q14 14 6 26' stroke='%23f7c6dc' stroke-width='5' fill='none' stroke-linecap='round'/%3E"
        "%3Cpath d='M90 30 Q106 14 114 26' stroke='%23f7c6dc' stroke-width='5' fill='none' stroke-linecap='round'/%3E"
        "%3Ccircle cx='8' cy='34' r='6' fill='%23e3d3f5'/%3E%3Ccircle cx='112' cy='34' r='6' fill='%23e3d3f5'/%3E"
        "%3Cpath d='M60 8 C88 8 98 30 92 52 C88 66 74 72 68 76 V90 H52 V76 C46 72 32 66 28 52 C22 30 32 8 60 8Z' fill='%23fde4ef' stroke='%23f7c6dc' stroke-width='3'/%3E"
        "%3Ccircle cx='56' cy='30' r='10' fill='%23f6d2b4'/%3E%3Cpath d='M50 40 C40 50 48 64 62 62 C74 60 76 46 66 40Z' fill='%23f6d2b4'/%3E"
        "%3Cpath d='M51 30 q2 2 4 0 M58 30 q2 2 4 0' stroke='%238a4b62' stroke-width='1.4' fill='none'/%3E"
        "%3Cpath d='M58 50 l-3 -3 a2 2 0 0 1 3 -2 a2 2 0 0 1 3 2Z' fill='%23d6336c'/%3E%3C/svg%3E")

# portadas de Neurología y Nefrología: dibujo propio y degradado por tarjeta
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
}
# degradado, color oscuro del texto "Abrir" en modo oscuro, por tarjeta
PAL = {
    'neurologia': ('#6d7fd0', '#3b4a9e', '#2e3b85', '#1f2a63', '#2e3b85', '#a9b7ff', 'rgba(10,14,40,.4)', 'rgba(230,236,255,.22)', 124, 70),
    'nefrologia': ('#4fb7bf', '#0f7c86', '#0d6870', '#0a5a61', '#0d6870', '#8fdbe2', 'rgba(4,40,44,.4)', 'rgba(220,250,250,.22)', 120, 80),
}

def css_portada(did):
    hi, c, c2, c3, open_c, dark, sombra, puntos, w, h = PAL[did]
    sel = '.folder[data-id="%s"]' % did
    url = 'url("data:image/svg+xml,%s") no-repeat right bottom/contain' % SVG[did]
    before = ('background-image:radial-gradient(%s 1px,transparent 1.6px);background-size:12px 12px' % puntos)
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

STYLE = ('<style data-s6guias>\n'
         '.folder[data-id="dermatologia"] .swatch{background:radial-gradient(120% 150% at 100% 0%,#e7896b 0%,transparent 55%),linear-gradient(135deg,#c4634a 0%,#a24632 50%,#7a3326 100%)}\n'
         '.folder[data-id="dermatologia"] .swatch::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,236,224,.32) 1.1px,transparent 1.7px),radial-gradient(rgba(255,236,224,.18) .7px,transparent 1.2px);background-size:15px 15px,7px 9px;background-position:0 0,3px 4px}\n'
         '.folder[data-id="dermatologia"] .swatch::after{content:"";position:absolute;right:8px;bottom:0;width:132px;height:72px;background:url("' + SKIN + '") no-repeat right bottom/contain;filter:drop-shadow(0 6px 8px rgba(60,16,8,.35))}\n'
         '.folder[data-id="dermatologia"] .swatch .mono{left:14px;right:auto;top:-18px;opacity:.13}\n'
         '.folder[data-id="dermatologia"] .swatch .code{position:relative;z-index:1}\n'
         '.folder[data-id="dermatologia"]:hover{border-color:#b4533c}\n'
         '.folder[data-id="dermatologia"] .open{color:#a24632}\n'
         '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .folder[data-id="dermatologia"] .open{color:#f2a088}}\n'
         ':root[data-theme="dark"] .folder[data-id="dermatologia"] .open{color:#f2a088}\n'
         '.folder[data-id="obstetricia"] .swatch{background:radial-gradient(120% 150% at 100% 0%,#d97aa6 0%,transparent 55%),linear-gradient(135deg,#c2457f 0%,#a02e66 50%,#6e2a6b 100%)}\n'
         '.folder[data-id="obstetricia"] .swatch::before{content:"";position:absolute;inset:0;background:repeating-radial-gradient(circle at 100% 100%,rgba(255,235,245,.16) 0 1.2px,transparent 1.2px 11px)}\n'
         '.folder[data-id="obstetricia"] .swatch::after{content:"";position:absolute;right:10px;bottom:2px;width:96px;height:76px;background:url("' + UTERO + '") no-repeat right bottom/contain;filter:drop-shadow(0 6px 8px rgba(60,8,36,.35))}\n'
         '.folder[data-id="obstetricia"] .swatch .mono{left:14px;right:auto;top:-18px;opacity:.13}\n'
         '.folder[data-id="obstetricia"] .swatch .code{position:relative;z-index:1}\n'
         '.folder[data-id="obstetricia"]:hover{border-color:#b0336f}\n'
         '.folder[data-id="obstetricia"] .open{color:#a02e66}\n'
         '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .folder[data-id="obstetricia"] .open{color:#f29cc4}}\n'
         ':root[data-theme="dark"] .folder[data-id="obstetricia"] .open{color:#f29cc4}\n'
         + css_portada('neurologia') + css_portada('nefrologia') +
         '</style>\n')

def patch(path):
    s = open(path, encoding='utf-8').read()
    # 1) tarjetas
    s = re.sub(r'  /\*s6guias:items\*/\n.*?  /\*/s6guias:items\*/\n', '', s, flags=re.S)
    blk = '  /*s6guias:items*/\n' + '\n'.join(entries()) + '\n  /*/s6guias:items*/\n'
    anchor = '\n  {\n    id: "infectologia"'
    if '/*/anki:items*/\n' in s:
        i = s.index('/*/anki:items*/\n') + len('/*/anki:items*/\n')
        # saltar las líneas en blanco que ya hubiera
        j = i
        while s[j] == '\n':
            j += 1
        s = s[:i] + '\n' + blk + '\n' + s[j:]
    elif anchor in s:
        i = s.index(anchor) + 1
        s = s[:i] + blk + s[i:]
    else:
        raise SystemExit(f'{path}: no encontré dónde meter la tarjeta')
    # 2) abrir(): páginas con src
    if '/*s6guias*/' not in s:
        if OLD1 not in s or OLD2 not in s:
            raise SystemExit(f'{path}: no encontré abrir()')
        s = s.replace(OLD1, NEW1, 1).replace(OLD2, NEW2, 1)
    # 3) estilo de la tarjeta (idempotente)
    s = re.sub(r'<style data-s6guias>\n.*?</style>\n', '', s, flags=re.S)
    if '<header class="hero">' not in s:
        raise SystemExit(f'{path}: no encontré el encabezado del anaquel')
    s = s.replace('<header class="hero">', STYLE + '<header class="hero">', 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(path, 'ok', len(entries()), 'guías')

for p in sys.argv[1:] or [os.path.join(SITE, 's6', 'index.html')]:
    patch(p)
