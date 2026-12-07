# Agrega las guías nuevas de 6º (armadas por build.py en site/s6/<id>/index.html) al anaquel original de 6º.
# - ARTEFACTOS: una tarjeta-carpeta por guía (bloque marcado /*s6guias:items*/), con el estilo del anaquel
#   (mismos campos que las demás: id, titulo, materia, codigo, color, descripcion, temas, modos) más `src`.
# - abrir(): una tarjeta con `src` abre su página directo en el marco (las guías no son artefactos srcdoc: cargan
#   amboss.js, tablas, etc. con rutas relativas) y «Abrir solo» apunta a esa página.
# Idempotente. Correrlo después de tools-anki/patch_anki.py (que reescribe el bloque de Anki de este mismo archivo).
# Uso: python3 tools-s12/patch_s6.py [ruta/a/s6/index.html ...]   (sin argumentos: site/s6/index.html)
#      Para la copia del artefacto: python3 tools-s12/patch_s6.py <copia>/s6/index.html
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
hub = json.load(open(os.path.join(HERE, 'hub.json'), encoding='utf-8'))
js = lambda v: json.dumps(v, ensure_ascii=False)

def entries():
    out = []
    for g in hub['G']:
        if g['sem'] != 6 or g['id'] != 'dermatologia':
            continue
        out.append('  {id:%s,titulo:%s,materia:%s,codigo:%s,color:%s,descripcion:%s,temas:%s,modos:%s,src:%s},'
                   % (js(g['id']), js(g['title']), js(g['area']), js('DER'), js(g['color']), js(g['desc']), js(g['toc']),
                      js(['Estudiar', 'Tarjetas', 'Examen']), js(g['id'] + '/index.html')))
    return out

OLD1 = '$("#solo").href = `artefactos/${a.id}.html`;'
NEW1 = '$("#solo").href = a.src || `artefactos/${a.id}.html`; /*s6guias*/'
OLD2 = '  fr.srcdoc = "";\n  try{'
NEW2 = ('  if (a.src){ fr.removeAttribute("srcdoc"); fr.onload = () => { $("#vload").hidden = true; }; fr.src = a.src; return; } /*s6guias*/\n'
        '  fr.srcdoc = "";\n  try{')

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
    open(path, 'w', encoding='utf-8').write(s)
    print(path, 'ok', len(entries()), 'guías')

for p in sys.argv[1:] or [os.path.join(SITE, 's6', 'index.html')]:
    patch(p)
