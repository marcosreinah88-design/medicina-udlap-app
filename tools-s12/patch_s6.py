# Agrega las guías nuevas de 6º (armadas por build.py en site/s6/<id>/index.html) al anaquel original de 6º.
# - ARTEFACTOS: una tarjeta-carpeta por guía (bloque marcado /*s6guias:items*/), con el estilo del anaquel
#   (mismos campos que las demás: id, titulo, materia, codigo, color, descripcion, temas, modos) más `src`.
# - abrir(): una tarjeta con `src` abre su página directo en el marco (las guías no son artefactos srcdoc: cargan
#   amboss.js, tablas, etc. con rutas relativas) y «Abrir solo» apunta a esa página.
# - Estilo propio de la tarjeta de Dermatología (bloque <style data-s6guias>).
# Idempotente. Correrlo después de tools-anki/patch_anki.py (que reescribe el bloque de Anki de este mismo archivo).
# Uso: python3 tools-s12/patch_s6.py [ruta/a/s6/index.html ...]   (sin argumentos: site/s6/index.html)
#      Para la copia del artefacto: python3 tools-s12/patch_s6.py <copia>/s6/index.html
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
hub = json.load(open(os.path.join(HERE, 'hub.json'), encoding='utf-8'))
js = lambda v: json.dumps(v, ensure_ascii=False)

CODIGOS = {'dermatologia': 'DER', 'obstetricia': 'OBS'}  # guías de tools-s12 que van al anaquel de 6º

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
