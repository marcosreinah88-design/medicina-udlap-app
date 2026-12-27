#!/usr/bin/env python3
"""Arma la EDICIÓN DE VENTA de la app a partir de site/, sin tocar site/ (la edición personal de Marcos).

Paso 1 (dic 2026): cambia las llaves internas por neutras, pone el logo propio (logo.svg), íconos y pantallas
de arranque, y cambia la paleta: verde → azul marino, naranja → frambuesa.

Uso:  python3 tools-venta/armar.py <carpeta de salida> [--sitio site] [--marca "Carrera de Medicina"]

- La salida es contenido privado: NO va al repo público (va a un repo o servidor privado).
- site/ no cambia, así que no hay que firmar nada. La salida lleva un manifest.json SIN firma.
- Al final revisa que no aparezca la universidad (MALAS); si queda algo, lo lista y sale con error.
"""
import argparse, base64, colorsys, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
TEXTO = ('.html', '.js', '.json', '.css', '.webmanifest', '.md')

# ---------------------------------------------------------------- textos
# Lo único que todavía lleva el nombre viejo: el gist se busca por su descripción y su archivo, y las llaves de
# cifrado salen de estas «sal». En la edición personal NO se tocan (se perdería la sincronización y los mazos).
INTERNAS = ['Medicina UDLAP · sincronización cifrada (no borrar)', 'Medicina UDLAP · sincronización (no borrar)',
            'medicina-udlap/sync/v2', 'medicina-udlap/anking/v1', 'medicina-udlap/', 'medicina-udlap.json',
            'carrera-cal-udlap',
            'https://github.com/marcosreinah88-design/medicina-udlap-app/settings/secrets/actions/new']

# nombre, escudo, lema y equipos de la universidad: no deben aparecer en ninguna edición
MALAS = re.compile(r'udlap|universidad de las am[eé]ricas|\baztecas\b|blackboard|sapientiae dilectione|nos engrandecer[aá]|templo del dolor'
                   r'|\bonefa\b|colegios residenciales|\bLMR\d{4}\b', re.I)

def reemplazos(marca):
    """(buscar, poner) de la edición de venta: llaves internas neutras y avisos sin enlace al repo personal."""
    return [
        ('carrera-cal-udlap', 'carrera-cal-escolar'),
        ('medicina-udlap.json', 'carrera-medicina.json'),
        ('https://github.com/marcosreinah88-design/medicina-udlap-app/settings/secrets/actions/new', 'https://github.com/settings/tokens'),
        ('medicina-udlap/', 'carrera-medicina/'),
        ('Medicina UDLAP', marca),
    ]

# ---------------------------------------------------------------- colores
# verde (H 145–170) → azul marino; naranja (H 14–30) → frambuesa. Solo colores intensos y de tono
# medio: los pasteles del cielo y del volcán se quedan como están.
NO_TOCAR = {'ffc9a8', 'efb47e'}

def mover(r, g, b):
    H, L, S = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    H *= 360
    if S < .45 or L < .06 or L > .72:
        return None
    if 145 <= H <= 170:
        H += 44
    elif 14 <= H <= 30:
        H = (H - 41) % 360
    else:
        return None
    r2, g2, b2 = colorsys.hls_to_rgb(H / 360, L, S)
    return tuple(round(x * 255) for x in (r2, g2, b2))

def hex_(m):
    h = m.group(1)
    if h.lower() in NO_TOCAR:
        return m.group(0)
    n = mover(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
    return m.group(0) if n is None else '#%02x%02x%02x' % n

def rgb_(m):
    n = mover(int(m.group(2)), int(m.group(3)), int(m.group(4)))
    return m.group(0) if n is None else '%s(%d,%d,%d' % (m.group(1), *n)

def recolor(s):
    s = re.sub(r'#([0-9a-fA-F]{6})(?![0-9a-fA-F])', hex_, s)
    s = re.sub(r'%23([0-9a-fA-F]{6})(?![0-9a-fA-F])', lambda m: '%23' + hex_(m)[1:] if hex_(m) != m.group(0) else m.group(0), s)
    return re.sub(r'(rgba?)\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})', rgb_, s)

# ---------------------------------------------------------------- imágenes
def node(js, *args):
    subprocess.run(['node', '-e', js, *args], check=True, cwd=RAIZ)

def render_logo(out, colores_originales=False):
    """logo.svg → img/logo.jpg (sello, 600 px) y logo-carga.jpg (300 px, se incrusta en la pantalla de carga); logo-chico.svg → img/logo-chico.jpg (96 px, encabezado y pie);
    logo-icono.svg → íconos 180/192/512 px. Los SVG van en verde y naranja; sin colores_originales se recolorean."""
    tmp = tempfile.mkdtemp()
    for n in ('logo', 'logo-chico', 'logo-icono'):
        t = open(os.path.join(AQUI, n + '.svg'), encoding='utf-8').read()
        open(os.path.join(tmp, n + '.svg'), 'w', encoding='utf-8').write(t if colores_originales else recolor(t))
    js = r"""
const {chromium}=require('playwright');const fs=require('fs');const [dir,out]=process.argv.slice(1);
(async()=>{const b=await chromium.launch();
 for(const [s,n,f,t] of [['logo',600,'img/logo.jpg','jpeg'],['logo',300,'logo-carga.jpg','jpeg'],['logo-chico',96,'img/logo-chico.jpg','jpeg'],['logo-icono',180,'icon-180.png','png'],['logo-icono',192,'icon-192.png','png'],['logo-icono',512,'icon-512.png','png']]){
  const src='data:image/svg+xml;base64,'+fs.readFileSync(dir+'/'+s+'.svg').toString('base64');
  const p=await b.newPage({viewport:{width:n,height:n}});
  await p.setContent(`<body style="margin:0"><img src="${src}" style="width:${n}px;height:${n}px;display:block">`);
  await p.waitForTimeout(150);
  await p.screenshot({path:out+'/'+f,type:t,...(t==='jpeg'?{quality:92}:{})});await p.close()}
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});"""
    node(js, tmp, out)
    shutil.rmtree(tmp)

def render_arranque(out, transformar, logo_b64):
    """Pantallas de arranque del iPhone con la pantalla de carga ya cambiada (como tools-carga/splash.js)."""
    bloque = open(os.path.join(RAIZ, 'tools-carga', 'carga.html'), encoding='utf-8').read()
    bloque = transformar(bloque.replace('{{ESCUDO}}', logo_b64))
    bloque = re.sub(r'<script>[\s\S]*?</script>', '', bloque)
    app = open(os.path.join(out, 'app.html'), encoding='utf-8').read()
    css = re.search(r'href="fonts/([^"]+\.css)"', app).group(1)
    html = f'<!doctype html><html lang="es"><meta charset="utf-8"><link rel="stylesheet" href="fonts/{css}"><body style="margin:0">{bloque}</body></html>'
    tmp = os.path.join(out, '__arranque.html')
    open(tmp, 'w', encoding='utf-8').write(html)
    js = r"""
const {chromium}=require('playwright');const fs=require('fs');const [out,tam]=process.argv.slice(1);
(async()=>{const b=await chromium.launch();
 for(const [w,h,d] of JSON.parse(fs.readFileSync(tam))){
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,colorScheme:'light',reducedMotion:'reduce'});
  const p=await c.newPage();await p.goto('file://'+out+'/__arranque.html');await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:`${out}/img/arranque/${w*d}x${h*d}.png`});await c.close()}
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});"""
    try:
        node(js, out, os.path.join(RAIZ, 'tools-carga', 'tamanos.json'))
    finally:
        os.remove(tmp)
    from PIL import Image
    for f in glob.glob(os.path.join(out, 'img', 'arranque', '*.png')):
        Image.open(f).convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                                              dither=Image.Dither.FLOYDSTEINBERG).save(f)

# ---------------------------------------------------------------- armado
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('salida')
    ap.add_argument('--sitio', default=os.path.join(RAIZ, 'site'))
    ap.add_argument('--marca', default='Carrera de Medicina')
    ap.add_argument('--colores-originales', action='store_true',
                    help='Conserva la paleta verde #00573c y naranja #f26b21 (solo cambia llaves internas y logo).')
    ap.add_argument('--personal', action='store_true',
                    help='Para la edición personal: conserva llaves internas de sincronización, cifrado de AnKing/Leal, '
                         'gist y avisos (si cambian, se pierde la sincronización entre aparatos).')
    a = ap.parse_args()
    sitio, out = os.path.abspath(a.sitio), os.path.abspath(a.salida)
    if not a.personal and (out == sitio or out.startswith(sitio + os.sep) or out.startswith(RAIZ + os.sep)):
        sys.exit('La salida debe quedar fuera del repo (es contenido privado y site/ es tu edición personal).')

    destino = None
    if out == sitio:
        # edición personal en su lugar: se arma en una carpeta temporal y luego reemplaza site/
        destino, out = out, tempfile.mkdtemp(prefix='venta-')
        shutil.rmtree(out)
    if os.path.exists(out):
        shutil.rmtree(out)
    shutil.copytree(sitio, out)
    p = os.path.join(out, 'manifest.sig')
    if os.path.exists(p):
        os.remove(p)

    # el sello incrustado en la pantalla de carga (tools-carga/escudo.b64) se cambia por el nuevo
    escudo = os.path.join(RAIZ, 'tools-carga', 'escudo.b64')
    previo_b64 = open(escudo).read().strip()
    render_logo(out, a.colores_originales)
    carga = os.path.join(out, 'logo-carga.jpg')
    logo_b64 = base64.b64encode(open(carga, 'rb').read()).decode()
    os.remove(carga)

    reps = reemplazos(a.marca)
    def transformar(s):
        guard = {}
        if a.personal:
            for i, k in enumerate(INTERNAS):
                if k in s:
                    guard['\x00INT%d\x00' % i] = k
                    s = s.replace(k, '\x00INT%d\x00' % i)
        s = s.replace(previo_b64, logo_b64)
        # en chico (encabezado de las guías y pie) va solo el escudo: el sello no se lee
        s = s.replace('<img src="img/logo.jpg" alt="" width="300" height="300">', '<img src="img/logo-chico.jpg" alt="" width="96" height="96">')
        for viejo, nuevo in reps:
            s = s.replace(viejo, nuevo)
        if not a.colores_originales:
            s = recolor(s)
        for g, k in guard.items():
            s = s.replace(g, k)
        return s

    cambiados = 0
    for raiz, _, fs in os.walk(out):
        for f in fs:
            if not f.endswith(TEXTO):
                continue
            p = os.path.join(raiz, f)
            s = open(p, encoding='utf-8').read()
            t = transformar(s)
            if f in ('index.html', 'app.html') and raiz == out and 'ventaSinEsc' not in t:
                t = t.replace('</head>', CSS_ESCONDER + '</head>', 1) if '</head>' in t else t + '\n' + CSS_ESCONDER + '\n'
            if t != s:
                open(p, 'w', encoding='utf-8').write(t)
                cambiados += 1

    render_arranque(out, transformar, logo_b64)

    # manifest sin firma (pwa/sw.js toma de aquí la versión)
    files = {}
    for raiz, _, fs in os.walk(out):
        for f in fs:
            p = os.path.join(raiz, f)
            rel = os.path.relpath(p, out).replace(os.sep, '/')
            if rel in ('manifest.json', 'manifest.sig', '_headers'):
                continue
            files[rel] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    json.dump({'version': int(time.time()), 'files': files}, open(os.path.join(out, 'manifest.json'), 'w'))

    # revisión final
    restos = []
    for raiz, _, fs in os.walk(out):
        for f in fs:
            p = os.path.join(raiz, f)
            try:
                s = open(p, encoding='utf-8').read()
            except (UnicodeDecodeError, OSError):
                continue
            if a.personal:
                for k in INTERNAS + ['medicina-udlap-app']:   # el nombre del repo se permite (como en revisar.py)
                    s = s.replace(k, '')
            for m in MALAS.finditer(s):
                restos.append((os.path.relpath(p, out), s[max(0, m.start() - 60):m.end() + 40].replace('\n', ' ')))
    print(f'Edición de venta en {out}: {cambiados} archivos de texto cambiados, logo e íconos nuevos.')
    if restos:
        print(f'Quedan {len(restos)} menciones:')
        for r in restos[:60]:
            print('  ', r)
        sys.exit(1)
    print('Sin menciones de la universidad.')
    if destino:
        shutil.rmtree(destino)
        shutil.move(out, destino)
        open(escudo, 'w').write(logo_b64)
        print(f'site/ reemplazado. Ahora firma: python3 tools-subrayar/firmar.py <clave-privada.pem>')

if __name__ == '__main__':
    main()
