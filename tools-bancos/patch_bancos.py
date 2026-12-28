# Conecta los bancos de examen (s6/examenes/, armados por tools-bancos/build.py) al sitio. Idempotente.
# Regla de Marcos (22 dic 2026): en 6º solo las materias son expediente; los exámenes van como material extra
# dentro de su materia.
#  a) s6/index.html: pestañas «Guía | Material extra» del visor (bloque /*s6bancos:js*/ y <style data-s6bancos>).
#     Las guías y su portada las pone tools-s12/patch_s6.py.
#  b) index.html y app.html (con --artefacto solo index.html): 4 entradas en MAT (bloque /*bancos:mat*/), la nota del
#     6º de SEMS y que «Material extra de 6º semestre» incluya los exámenes en su materia (marcas /*bancos:extra*/).
# Uso: python3 tools-bancos/patch_bancos.py [--artefacto] [ruta del sitio, por defecto site/]
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
ARTEFACTO = '--artefacto' in ARGS
ARGS = [a for a in ARGS if a != '--artefacto']
ROOT = os.path.abspath(ARGS[0] if ARGS else os.path.join(HERE, '..', 'site'))

MAT = [  # id, título, materia, carpeta bajo site/
    ('banco-neurologia', 'Exámenes de Neurología', 'Neurología', 'examen-neurologia'),
    ('banco-nefrologia', 'Exámenes de Nefrología', 'Nefrología', 'examen-nefrologia'),
    ('banco-dermatologia', 'Exámenes de Dermatología', 'Dermatología', 'examen-dermatologia'),
    ('banco-obstetricia', 'Exámenes de Obstetricia', 'Obstetricia', 'examen-obstetricia'),
]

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
  t.innerHTML = [{id:a.id,titulo:"Guía"}, ...ex.map(x => ({id:x.id,titulo:"Material extra: "+x.titulo}))]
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
/* una página de la materia puede pedir abrir su material extra (parent.postMessage({s6extra:id})) */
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
    ('for(const it of items)if(String(it.fromSem)!==String(n)){const a=areaIn(it,n)',
     'for(const it of items)if(it.enMateria/*bancos:extra*/||String(it.fromSem)!==String(n)){const a=areaIn(it,n)'),
]

NOTA_VIEJA = 'note:"Infectología, Salud Pública, Dermatología y Obstetricia: agentes, LCR,'
NOTA_NUEVA = 'note:"Infectología, Salud Pública, Dermatología, Obstetricia, Neurología y Nefrología: agentes, LCR,'
ANCLA_MAT = re.compile(r'^(\s*\{id:"simulador-casos-gastro",title:"Simulador de casos clínicos de Gastro",kind:"artifact"[^\n]*\n)', re.M)

def fail(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


def estilo_portada():
    return '<style data-s6bancos>\n' + CSS_TABS + '</style>\n'


def mat_bloque():
    out = ['    {id:"%s",title:"%s",kind:"artifact",subject:"%s",fromSem:6,enMateria:true,src:"s6/%s/index.html"},' % (
        mid, titulo, materia, carpeta) for mid, titulo, materia, carpeta in MAT]
    return '    /*bancos:mat*/\n' + '\n'.join(out) + '\n    /*/bancos:mat*/\n'


def unico(texto, ancla, ruta):
    n = texto.count(ancla)
    if n != 1:
        fail('%s: el ancla aparece %d veces (debe ser 1): %s' % (ruta, n, ancla[:60]))


def parchar_s6(s, ruta):
    # a) expedientes provisionales de materias sin guía (dic 2026): ya no hay, se quitan si quedaron
    s = re.sub(r'  /\*s6bancos:items\*/\n.*?  /\*/s6bancos:items\*/\n', '', s, flags=re.S)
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
    s = re.sub(r'\.concat\(\(\(/\*bancos:extra\*/\{6:\[[^\]]*\]\}\)\[n\]\|\|\[\]\)\.map\(a=>\(\{area:a,title:a\}\)\)\)', '', s)
    for viejo, nuevo in EXTRA_REP:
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
