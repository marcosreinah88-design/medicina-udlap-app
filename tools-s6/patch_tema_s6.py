# Tema «Pase de visita» de la página de 6º semestre (site/s6/index.html).
# Reemplaza el estilo principal, el encabezado, la barra de búsqueda y stats()/chips()/render() del anaquel por el
# diseño de tema.css + tema.js (pared de hospital, reloj de pared, riel con tablillas, expedientes en tablilla).
# Conserva todo lo demás: ARTEFACTOS (bloques /*anki:items*/ y /*s6guias:items*/), abrir()/cerrar()/ruta(),
# el visor (#viewer, .vbar, #back, #frame) y Fav.init. Las clases .folder/.swatch/.code/.mono/.open siguen igual,
# así que los estilos por tarjeta de tools-s12/patch_s6.py se aplican solos.
# Idempotente. Orden: después de tools-anki/patch_anki.py y tools-s12/patch_s6.py (el orden entre ellos no importa).
# Uso: python3 tools-s6/patch_tema_s6.py [ruta/a/s6/index.html ...] [--artefacto]
#      --artefacto: fuentes por Google Fonts (la copia del artefacto no usa ../fonts).
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
CSS = open(os.path.join(HERE, 'tema.css'), encoding='utf-8').read()
JS = open(os.path.join(HERE, 'tema.js'), encoding='utf-8').read()
GF = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&amp;family=Caveat:wght@600;700&amp;display=swap'
LOCAL = '../fonts/gb11e8b6547.css'

HERO = '''<header class="hero">
  <div class="wrap">
    <div class="txt">
      <p class="kicker">Medicina · apuntes de Marcos <span class="live"><i></i>Pase de visita</span></p>
      <h1>6to <span class="hand">semestre</span></h1>
      <p class="lede">Cada materia es un expediente colgado en el piso. Toma una tablilla y se abre completa, con sus resúmenes, tarjetas, casos y exámenes.</p>
      <div class="stats" id="stats"></div>
    </div>
    <div class="ward" aria-label="Materias del semestre">
      <div class="clock" aria-hidden="true"><svg id="clock" viewBox="0 0 80 80"><circle class="face" cx="40" cy="40" r="37"/><g class="tks"></g><line class="h" x1="40" y1="42" x2="40" y2="22"/><line class="m" x1="40" y1="44" x2="40" y2="12"/><line class="s" x1="40" y1="47" x2="40" y2="9"/><circle cx="40" cy="40" r="2.6" fill="#f26b21"/></svg><span class="lbl" id="turno"></span></div>
      <div class="rail-w"><div class="rail" id="rail"></div></div>
    </div>
  </div>
  <div class="floor" aria-hidden="true"></div>
</header>
'''
MAIN = '''<main class="wrap">
  <div class="controls">
    <label class="find" for="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="find" type="search" placeholder="Buscar tema o enfermedad…" aria-label="Buscar en los expedientes"></label>
    <div class="chips" id="chips" role="group" aria-label="Filtrar por materia"></div>
    <span class="count" id="count"></span>
  </div>
  <div class="grid" id="grid"></div>
</main>
<footer class="s6f"><div class="wrap"><span>Cada expediente abre la guía original, sin cambios.</span><span>Tu avance se guarda en este aparato y se sincroniza.</span></div></footer>
'''

def sub1(pat, rep, s, what, flags=re.S):
    n = re.subn(pat, lambda m: rep, s, count=1, flags=flags)
    if n[1] != 1:
        raise SystemExit('no encontré ' + what)
    return n[0]

def patch(path, artefacto):
    s = open(path, encoding='utf-8').read()
    # 1) fuentes extra (Bricolage Grotesque + Caveat)
    s = re.sub(r'<link data-s6tema[^>]*>\n', '', s)
    href = GF if artefacto else LOCAL
    m = re.search(r'<link rel="stylesheet" href="[^"]*(?:fonts)[^"]*"[^>]*>\n', s)
    if not m:
        raise SystemExit(path + ': no encontré el link de fuentes')
    s = s[:m.end()] + '<link data-s6tema rel="stylesheet" href="%s">\n' % href + s[m.end():]
    # 2) estilo principal
    s = sub1(r'<style>\n/\* (?:Layout: un anaquel|s6tema).*?</style>', '<style>\n' + CSS + '</style>', s, 'el estilo principal')
    # 3) encabezado (patch_s6 mete su <style data-s6guias> justo antes de <header class="hero">)
    s = sub1(r'<header class="hero">.*?</header>\n', HERO, s, 'el encabezado')
    # 4) búsqueda + rejilla (+ pie)
    s = sub1(r'<main class="wrap">.*?</main>\n(?:<footer class="s6f">.*?</footer>\n)?', MAIN, s, 'la rejilla')
    # 5) visor: texto del botón de regresar
    s = s.replace('>← Anaquel</button>', '>← Pase de visita</button>')
    # 6) stats/chips/render
    s = sub1(r'/\*s6tema\*/\n.*?/\*/s6tema\*/\n|function stats\(\)\{.*?(?=\nconst cache = \{\};)', JS, s, 'stats()/render()')
    if '/*/s6tema*/\n\nconst cache' not in s and '/*/s6tema*/\nconst cache' in s:
        s = s.replace('/*/s6tema*/\nconst cache', '/*/s6tema*/\n\nconst cache')
    open(path, 'w', encoding='utf-8').write(s)
    print(path, 'ok')

args = [a for a in sys.argv[1:] if not a.startswith('--')]
for p in args or [os.path.join(SITE, 's6', 'index.html')]:
    patch(p, '--artefacto' in sys.argv)
