# Conecta los bancos de examen (s6/examenes/, armados por tools-bancos/build.py) al sitio. Idempotente.
# Regla de Marcos (22 dic 2026): en 6º solo las materias son expediente; los exámenes van como material extra
# dentro de su materia.
#  a) s6/index.html: expedientes de Neurología y Nefrología (bloque /*s6bancos:items*/, después de /*s6guias:items*/),
#     su portada (<style data-s6bancos>) y las pestañas «Guía | Material extra» del visor (bloque /*s6bancos:js*/).
#     OJO: tools-s12/patch_s6.py borra todo lo que hay entre /*s6guias:items*/ y su cierre; correr patch_bancos.py
#     después de patch_s6.py.
#  b) s6/neurologia y s6/nefrologia: página de la materia mientras no tenga guía (materia.html). Cuando haya guía,
#     quitar la materia de TARJETAS/PAL/SVG y de SIN_GUIA.
#  c) index.html y app.html (con --artefacto solo index.html): 4 entradas en MAT (bloque /*bancos:mat*/), la nota del
#     6º de SEMS y que «Material extra de 6º semestre» incluya los exámenes en su materia (marcas /*bancos:extra*/).
# Uso: python3 tools-bancos/patch_bancos.py [--artefacto] [ruta del sitio, por defecto site/]
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
ARTEFACTO = '--artefacto' in ARGS
ARGS = [a for a in ARGS if a != '--artefacto']
ROOT = os.path.abspath(ARGS[0] if ARGS else os.path.join(HERE, '..', 'site'))

MODOS = []  # «Material extra» lo agrega el bloque s6bancos:js a toda materia que tenga exámenes
TEMAS = {
    'neurologia': ['Semiología', 'Cefalea', 'EVC', 'Epilepsia', 'Conciencia y coma', 'Demencia y Parkinson',
                   'Desmielinizantes', 'Infecciones', 'Neuropatías'],
    'nefrologia': ['Lesión renal aguda', 'Electrolitos', 'Calcio y vitamina D', 'Litiasis', 'Fisiología renal'],
}
TARJETAS = [  # id, título, materia, código, color, descripción, carpeta bajo s6/
    ('neurologia', 'Neurología', 'Neurología', 'NEU', '#3b4a9e',
     'Tu materia de Neurología. La guía de estudio todavía no está lista; en Material extra ya están los exámenes por parcial, con explicación.', 'neurologia'),
    ('nefrologia', 'Nefrología', 'Nefrología', 'NEF', '#0f7c86',
     'Tu materia de Nefrología. La guía de estudio todavía no está lista; en Material extra ya están los exámenes por parcial, con explicación.', 'nefrologia'),
]
MAT = [  # id, título, materia, carpeta bajo site/
    ('banco-neurologia', 'Exámenes de Neurología', 'Neurología', 'examen-neurologia'),
    ('banco-nefrologia', 'Exámenes de Nefrología', 'Nefrología', 'examen-nefrologia'),
    ('banco-dermatologia', 'Exámenes de Dermatología', 'Dermatología', 'examen-dermatologia'),
    ('banco-obstetricia', 'Exámenes de Obstetricia', 'Obstetricia', 'examen-obstetricia'),
]

FUENTES_GOOGLE = ('https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,700&family=Public+Sans:wght@400;600;700'
                  '&family=IBM+Plex+Mono:wght@500&display=swap')
SIN_GUIA = [t[2] for t in TARJETAS]

# pestañas del visor de 6º: la guía de la materia y su material extra
CSS_TABS = """.vtabs{display:flex;gap:6px;overflow-x:auto;padding-block:8px;background:#0f1d19;padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px))}
.vtabs button{flex:0 0 auto;min-height:36px;padding:6px 14px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:transparent;color:#e8f1ed;font:600 .88rem var(--font-body);cursor:pointer}
.vtabs button:hover{border-color:rgba(255,255,255,.5)}
.vtabs button[aria-pressed="true"]{background:#e8f1ed;border-color:#e8f1ed;color:#0f1d19}
"""
HTML_TABS = '  <div class="vtabs" id="vtabs" role="group" aria-label="Partes de la materia" hidden></div><!--s6bancos-->\n'
JS_TABS = """/*s6bancos:js*/
/* material extra de cada materia: se abre dentro de su expediente, no es un expediente aparte */
const MATEXTRA = %s;
ARTEFACTOS.forEach(a => { if (MATEXTRA[a.materia]) a.modos = [...a.modos, "Material extra"]; });
const materiaDeExtra = id => ARTEFACTOS.find(a => (MATEXTRA[a.materia] || []).some(x => x.id===id));
function pestanas(a, activa){
  const ex = MATEXTRA[a.materia] || [], t = $("#vtabs");
  t.hidden = !ex.length;
  t.innerHTML = [{id:a.id,titulo:a.sinGuia?"Materia":"Guía"}, ...ex.map(x => ({id:x.id,titulo:"Material extra: "+x.titulo}))]
    .map(x => `<button type="button" data-tab="${esc(x.id)}" aria-pressed="${x.id===activa}">${esc(x.titulo)}</button>`).join("");
}
function abrirExtra(id){
  const a = materiaDeExtra(id), x = MATEXTRA[a.materia].find(x => x.id===id), fr = $("#frame");
  $("#vtitle").textContent = a.titulo;
  $("#viewer").style.setProperty("--vsw", a.color);
  $("#solo").href = x.src;
  $("#viewer").hidden = false;
  document.body.style.overflow = "hidden";
  $("#vload").hidden = false;
  pestanas(a, id);
  fr.removeAttribute("srcdoc");
  fr.onload = () => { $("#vload").hidden = true; };
  fr.src = x.src;
}
$("#vtabs").addEventListener("click", e => {
  const b = e.target.closest("[data-tab]"); if (b) location.hash = b.dataset.tab;
});
/* la página de la materia (sin guía) pide abrir su material extra */
window.addEventListener("message", e => {
  const id = e.source===$("#frame").contentWindow && e.data && e.data.s6extra;
  if (id && materiaDeExtra(id)) location.hash = id;
});
/*/s6bancos:js*/
"""
RUTA_V = '  if (id && ARTEFACTOS.some(a => a.id===id)) abrir(id); else cerrar(false);\n'
RUTA_N = '  if (id && materiaDeExtra(id)) abrirExtra(id); /*s6bancos*/\n  else if (id && ARTEFACTOS.some(a => a.id===id)) { abrir(id); pestanas(ARTEFACTOS.find(a => a.id===id), id); } else cerrar(false);\n'

# «Material extra de 6º semestre» de la portada
EXTRA_REP = [
    ('const gs=G.filter(g=>String(g.sem)===String(n));const sub=',
     'const gs=G.filter(g=>String(g.sem)===String(n)).concat(((/*bancos:extra*/%s)[n]||[]).map(a=>({area:a,title:a})));const sub='),
    ('for(const it of items)if(String(it.fromSem)!==String(n)){const a=areaIn(it,n)',
     'for(const it of items)if(it.enMateria/*bancos:extra*/||String(it.fromSem)!==String(n)){const a=areaIn(it,n)'),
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
}
# degradado, color oscuro del texto "Abrir" en modo oscuro, por tarjeta
PAL = {
    'neurologia': ('#6d7fd0', '#3b4a9e', '#2e3b85', '#1f2a63', '#2e3b85', '#a9b7ff', 'rgba(10,14,40,.4)', 'rgba(230,236,255,.22)', 124, 70),
    'nefrologia': ('#4fb7bf', '#0f7c86', '#0d6870', '#0a5a61', '#0d6870', '#8fdbe2', 'rgba(4,40,44,.4)', 'rgba(220,250,250,.22)', 120, 80),
}


def fail(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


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


def estilo_portada():
    return '<style data-s6bancos>\n' + ''.join(css_portada(t[0]) for t in TARJETAS) + CSS_TABS + '</style>\n'


def tarjetas():
    out = []
    for tid, titulo, materia, cod, color, desc, carpeta in TARJETAS:
        temas = TEMAS[tid]
        out.append('  {id:%s,titulo:%s,materia:%s,codigo:%s,color:%s,descripcion:%s,temas:%s,modos:%s,src:%s,sinGuia:true},' % (
            json.dumps(tid, ensure_ascii=False), json.dumps(titulo, ensure_ascii=False),
            json.dumps(materia, ensure_ascii=False), json.dumps(cod, ensure_ascii=False),
            json.dumps(color), json.dumps(desc, ensure_ascii=False),
            json.dumps(temas, ensure_ascii=False), json.dumps(MODOS, ensure_ascii=False),
            json.dumps(carpeta + '/index.html')))
    return '  /*s6bancos:items*/\n' + '\n'.join(out) + '\n  /*/s6bancos:items*/\n'


def mat_bloque():
    out = ['    {id:"%s",title:"%s",kind:"artifact",subject:"%s",fromSem:6,enMateria:true,src:"s6/%s/index.html"},' % (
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
    # pestañas del visor
    s = s.replace(HTML_TABS, '')
    ancla = '  <p class="vload" id="vload">'
    unico(s, ancla, ruta)
    s = s.replace(ancla, HTML_TABS + ancla, 1)
    s = re.sub(r'/\*s6bancos:js\*/\n.*?/\*/s6bancos:js\*/\n', '', s, flags=re.S)
    extra = {m: [{'id': c, 'titulo': 'Exámenes', 'src': c + '/index.html'}] for _, _, m, c in MAT}
    unico(s, 'function ruta(){\n', ruta)
    s = s.replace('function ruta(){\n', JS_TABS % json.dumps(extra, ensure_ascii=False) + 'function ruta(){\n', 1)
    if RUTA_N not in s:
        unico(s, RUTA_V, ruta)
        s = s.replace(RUTA_V, RUTA_N, 1)
    return s


def parchar_mat(s, ruta, nota=True):
    s = re.sub(r'    /\*bancos:mat\*/\n.*?    /\*/bancos:mat\*/\n', '', s, flags=re.S)
    m = list(ANCLA_MAT.finditer(s))
    if len(m) != 1:
        fail('%s: la línea de simulador-casos-gastro en MAT aparece %d veces (debe ser 1)' % (ruta, len(m)))
    i = m[0].end()
    s = s[:i] + mat_bloque() + s[i:]
    # material extra del semestre, dentro de su materia
    for viejo, nuevo in EXTRA_REP:
        nuevo = nuevo.replace('%s', '{6:%s}' % json.dumps(SIN_GUIA, ensure_ascii=False))
        if nuevo not in s:
            unico(s, viejo, ruta)
            s = s.replace(viejo, nuevo, 1)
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

    # página de cada materia sin guía
    with open(os.path.join(HERE, 'materia.html'), encoding='utf-8') as f:
        plantilla = f.read()
    for tid, titulo, _, _, color, _, carpeta in TARJETAS:
        pag = plantilla.replace('{{titulo}}', titulo).replace('{{color}}', color).replace('{{extra}}', 'examen-' + tid)
        if ARTEFACTO:
            pag = pag.replace('../../fonts/g973afc81ad.css', FUENTES_GOOGLE)
        ruta = os.path.join(ROOT, 's6', carpeta, 'index.html')
        if not os.path.isfile(ruta) or open(ruta, encoding='utf-8').read() != pag:
            cambios.append((ruta, pag))

    # todo validado en memoria; ahora sí se escribe
    for ruta, nuevo in cambios:
        os.makedirs(os.path.dirname(ruta), exist_ok=True)
        with open(ruta, 'w', encoding='utf-8', newline='') as f:
            f.write(nuevo)
    print('bancos: %d archivo(s) actualizado(s)%s' % (len(cambios), ' (ya estaban al día)' if not cambios else ''))
    for ruta, _ in cambios:
        print('  ' + os.path.relpath(ruta, ROOT))


if __name__ == '__main__':
    main()
