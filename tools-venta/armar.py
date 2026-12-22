#!/usr/bin/env python3
"""Arma la EDICIÓN DE VENTA de la app a partir de site/, sin tocar site/ (la edición personal de Marcos).

Paso 1 (dic 2026): quita todo lo que asocia la app a la UDLAP: nombre, escudo, colores verde y naranja,
lema, Blackboard, calendario escolar, partidos de los Aztecas, claves de materia (LMR…) y menciones en
textos, comentarios, avisos, sincronización y traducciones al inglés. Pone un logo propio (logo.svg),
íconos y pantallas de arranque nuevos, y cambia la paleta: verde → azul marino, naranja → frambuesa.

Uso:  python3 tools-venta/armar.py <carpeta de salida> [--sitio site] [--marca "Carrera de Medicina"]

- La salida es contenido privado: NO va al repo público (va a un repo o servidor privado).
- site/ no cambia, así que no hay que firmar nada. La salida lleva un manifest.json SIN firma.
- Al final revisa que no quede «udlap» en ningún archivo de texto ni el escudo en ninguna imagen
  incrustada; si queda algo, lo lista y sale con error.
"""
import argparse, base64, colorsys, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
TEXTO = ('.html', '.js', '.json', '.css', '.webmanifest', '.md')

# ---------------------------------------------------------------- textos
def reemplazos(marca):
    """Lista ordenada (más específico primero) de (buscar, poner). Se aplica en todos los archivos de texto."""
    return [
        # identificadores y llaves (no se ven, pero llevan el nombre)
        ('UDLAP_KIND', 'ESC_KIND'), ('const UDLAP=', 'const CALESC='), ('of UDLAP)', 'of CALESC)'),
        ('UDLAP.filter', 'CALESC.filter'), ('UDLAP.find', 'CALESC.find'),
        ('carrera-cal-udlap', 'carrera-cal-escolar'), ('calUdlap', 'calEscolar'),
        ('medicina-udlap/', 'carrera-medicina/'), ('medicina-udlap.json', 'carrera-medicina.json'),
        ('description=Medicina%20UDLAP', 'description=' + marca.replace(' ', '%20')),
        # créditos y encabezados
        ('Médico Cirujano UDLAP', 'Médico Cirujano'), ('Médico Cirujano (UDLAP)', 'Médico Cirujano'),
        ('Médico Cirujano · UDLAP', 'Médico Cirujano'), ('Medical Doctor · UDLAP', 'Medical Doctor'),
        ('plan Médico Cirujano UDLAP', 'plan de Médico Cirujano'),
        ('Plan de estudios oficial de Médico Cirujano UDLAP', 'Plan de estudios de Médico Cirujano'),
        ('según su portal UDLAP', 'según su portal escolar'),
        ('Medicina UDLAP · Plan 2014 · ', 'Medicina · '),
        ('Medicina UDLAP', marca),
        (', estudiante de Medicina en la UDLAP.', ', estudiante de Medicina.'),
        (', Medicine student at UDLAP.', ', Medicine student.'),
        ('estudiante de Medicina en la UDLAP', 'estudiante de Medicina'),
        ('a Medicine student at UDLAP', 'a Medicine student'),
        ('Medicina (UDLAP, México)', 'Medicina (México)'), ('Medicine student (UDLAP, Mexico)', 'Medicine student (Mexico)'),
        ('No es un sitio oficial de la universidad.', 'No es un sitio oficial de ninguna universidad.'),
        ('It is not an official university site.', 'It is not an official site of any university.'),
        ('Carrera de Medicina · UDLAP', 'Carrera de Medicina'), ('Hospital universitario · UDLAP', 'Hospital universitario'),
        ('University hospital · UDLAP', 'University hospital'), ('MONITOR UDLAP', 'MONITOR'),
        ('· UDLAP · Dirección Servicio social', '· Servicio social'), ('· UDLAP · Social Service Office', '· Social service'),
        # claves de materia y fuentes de clase
        ('(LMR3053, UDLAP, otoño 2026)', '(otoño 2026)'), ('LMR3053, UDLAP, otoño 2026', 'Otoño 2026'),
        ('(LMR3053, UDLAP)', ''), (' · LMR3053 · UDLAP', ''), ('LMR3053, UDLAP', ''),
        ('ponentes de la UDLAP', 'ponentes de clase'),
        # calificación mínima
        ('aprobado con la mínima UDLAP (7.5)', 'aprobado con la mínima (7.5)'),
        ('Aprobado con la mínima UDLAP (7.5).', 'Aprobado con la mínima (7.5).'),
        ('la mínima aprobatoria UDLAP', 'la mínima aprobatoria'),
        ('En la UDLAP es 7.5.', 'Por defecto, 7.5.'), ('"En la UDLAP es {0}."', '"Por defecto, {0}."'),
        ('"At UDLAP it is {0}."', '"Default: {0}."'),
        # escudo y lema
        ('Escudo de la UDLAP', 'Logo'), ('Escudo UDLAP', 'Logo'), ('UDLAP crest', 'Logo'), ('UDLAP Crest', 'Logo'),
        ('img/udlap.jpg', 'img/logo.jpg'),
        # calendario escolar, Blackboard y partidos (se esconden; los textos quedan neutros)
        ('Mostrar fechas UDLAP', 'Mostrar fechas escolares'), ('Show UDLAP dates', 'Show school dates'),
        ('Fechas UDLAP', 'Fechas escolares'), ('UDLAP dates', 'school dates'),
        ('fechas UDLAP', 'fechas escolares'), ('Días sin clases UDLAP', 'Días sin clases'),
        ('días sin clases UDLAP', 'días sin clases'), ('UDLAP days without classes', 'Days without classes'),
        ('Aztecas UDLAP', 'Partidos'), ('Abrir Blackboard UDLAP', 'Abrir Blackboard'),
        ('Open Blackboard UDLAP', 'Open Blackboard'), ('Blackboard UDLAP', 'Blackboard'),
        # comentarios de diseño
        ('verde UDLAP', 'verde de la marca'), ('naranja UDLAP', 'naranja de la marca'),
        ('Verde y naranja UDLAP', 'Colores de la marca'), ('Colores UDLAP', 'Colores de la marca'),
        ('verde/naranja UDLAP', 'colores de la marca'), ('UDLAP green', 'brand primary'),
        ('calendario escolar semestral UDLAP', 'calendario escolar semestral'),
        # portadas alternativas (texto escapado dentro de JS)
        ('\\u00b7 UDLAP \\u00b7 Direcci\\u00f3n Servicio social', '\\u00b7 Servicio social'),
        (' \\u00b7 UDLAP', ''),
        # avisos push: el enlace apuntaba al repo personal; la edición de venta necesita su propio servidor
        ('https://github.com/marcosreinah88-design/medicina-udlap-app/settings/secrets/actions/new', 'https://github.com/settings/tokens'),
        # lo que quede como « · UDLAP» al final de un encabezado
        (' · UDLAP', ''),
        # equipo, estadio y residencias de la universidad (datos vacíos; textos neutros)
        ('Partidos de los Aztecas', 'Partidos'), ('Aztecas', 'Equipo'),
        ('Colegios Residenciales', 'Residencias'), ('desde Cholula', 'desde Puebla'),
        ('Temporada 2026, liga mayor ONEFA. Las fechas de playoffs son tentativas.', ''),
    ]

QUITAR_RE = [
    # botón y acceso directo de Blackboard
    (r'(<a class="theme" id="bbBtn") href="https://click\.udlap\.mx/"', r'\1 href="#" hidden'),
    (r'<a href="https://click\.udlap\.mx/"[^>]*>[\s\S]*?</a>', ''),
    (r'window\.open\("https://click\.udlap\.mx/","_blank","noopener"\)', 'void 0'),
    # enlaces a udlap.mx (fuentes del calendario y de los partidos)
    (r'\s*Consulta <a href="https://www\.udlap\.mx[^"]*"[^>]*>[^<]*</a>\.', ''),
    (r'<a href="https://www\.udlap\.mx[^"]*"[^>]*>[^<]*</a>', ''),
    (r'"Revisa udlap\.mx/fba"', '""'),
    # banda institucional de la portada
    (r'<div class="inst mono"><b>UDLAP</b><i></i><span>Licenciatura en Medicina</span><i></i><span>Cholula, Puebla</span></div>',
     '<div class="inst mono"><span>Licenciatura en Medicina</span></div>'),
    # la palabra «UDLAP» dibujada al inicio del trazo de ECG de la portada
    (r'\s*<path class="trace word"[^>]*/>', ''),
    # lema de la universidad (portada y frases)
    (r'<div class="motto"><q>Sapientiae dilectione augebitur nos</q><small>El amor a la sabidur[ií]a nos engrandecer[aá]</small></div>', ''),
    (r'"(?:Sapientiae dilectione augebitur nos|El amor a la sabidur[ií]a nos engrandecer[aá])[^"]*":"[^"]*",?', ''),
    (r'<p class=\\"a-motto\\">.*?</p>', ''),
    # lema de la universidad entre las frases de la portada
    (r'\["[^"\]]*","Lema de la UDLAP"\],?', ''), (r'"Lema de la UDLAP":"UDLAP motto",?', ''),
    # claves de materia (LMR3053…) en encabezados
    (r' · LMR\d{4}(?= ·)', ''), (r' ?(?<![A-Za-z0-9+/])LMR\d{4}(?= )', ''),
    # traducciones de textos que ya no existen (partidos, estadio, liga)
    (r'"[^"]*(?:Templo del Dolor|ONEFA|Aztecas)[^"]*":"[^"]*",?', ''),
    # mosaicos de Blackboard en las portadas alternativas
    (r'\["board","Blackboard","bb"(?:,"[^"]*")?\],?', ''),
    # índice del buscador: la palabra suelta
    (r'(?<=[ "])udlap(?= )', ''),
    # datos del calendario escolar y de los partidos (los dejamos vacíos)
    (r'const CALESC=\[[\s\S]*?\}\];', 'const CALESC=[];'),
    (r'/\* Aztecas UDLAP, futbol americano[\s\S]*?\*/\s*const FBA=\[[\s\S]*?\n\];', 'const FBA=[];'),
    (r'/\* Partidos, futbol americano[\s\S]*?\*/\s*const FBA=\[[\s\S]*?\n\];', 'const FBA=[];'),
    (r'"\. Revisa udlap\.mx/fba"', '"."'),
]

# CSS que esconde lo que quedó sin datos (tarjetas y casillas del calendario escolar y de los partidos)
CSS_ESCONDER = ('<style id="ventaSinEsc">#bbBtn,#calUdCard,#calFbCard,.mtoggles,.mlegend .uleg'
                '{display:none!important}.aj-sw:has(#ajUd),.aj-sw:has(#ajFb){display:none!important}</style>')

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
    """logo.svg → img/logo.jpg (sello, 300 px); logo-chico.svg → img/logo-chico.jpg (96 px, encabezado y pie);
    logo-icono.svg → íconos 180/192/512 px. Los SVG van en verde y naranja; sin colores_originales se recolorean."""
    tmp = tempfile.mkdtemp()
    for n in ('logo', 'logo-chico', 'logo-icono'):
        t = open(os.path.join(AQUI, n + '.svg'), encoding='utf-8').read()
        open(os.path.join(tmp, n + '.svg'), 'w', encoding='utf-8').write(t if colores_originales else recolor(t))
    js = r"""
const {chromium}=require('playwright');const fs=require('fs');const [dir,out]=process.argv.slice(1);
(async()=>{const b=await chromium.launch();
 for(const [s,n,f,t] of [['logo',300,'img/logo.jpg','jpeg'],['logo-chico',96,'img/logo-chico.jpg','jpeg'],['logo-icono',180,'icon-180.png','png'],['logo-icono',192,'icon-192.png','png'],['logo-icono',512,'icon-512.png','png']]){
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
                    help='Conserva la paleta verde #00573c y naranja #f26b21 (solo quita escudo y textos).')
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
    for f in ('img/udlap.jpg', 'manifest.sig'):
        p = os.path.join(out, f)
        if os.path.exists(p):
            os.remove(p)

    # firmas del escudo viejo (para reemplazarlo donde va incrustado y para revisar al final)
    escudo_b64 = open(os.path.join(RAIZ, 'tools-carga', 'escudo.b64')).read().strip()
    # site/ ya va sin el escudo desde el 13 dic 2026: si el jpg no está, no hay nada que reemplazar
    jpg = os.path.join(sitio, 'img', 'udlap.jpg')
    jpg_b64 = base64.b64encode(open(jpg, 'rb').read()).decode() if os.path.exists(jpg) else None

    # el logo que ya traía site/ (también va incrustado en la pantalla de carga): se cambia por el nuevo
    previo = os.path.join(sitio, 'img', 'logo.jpg')
    previo_b64 = base64.b64encode(open(previo, 'rb').read()).decode() if os.path.exists(previo) else None
    render_logo(out, a.colores_originales)
    logo_b64 = base64.b64encode(open(os.path.join(out, 'img', 'logo.jpg'), 'rb').read()).decode()

    reps = reemplazos(a.marca)
    # en la edición personal estas cadenas internas no se tocan (el gist se busca por su descripción
    # y las llaves de cifrado salen de estas «sal»): se guardan antes y se regresan al final
    INTERNAS = ['Medicina UDLAP · sincronización cifrada (no borrar)', 'Medicina UDLAP · sincronización (no borrar)',
                'medicina-udlap/sync/v2', 'medicina-udlap/anking/v1', 'medicina-udlap/', 'medicina-udlap.json',
                'carrera-cal-udlap', 'description=Medicina%20UDLAP',
                'https://github.com/marcosreinah88-design/medicina-udlap-app/settings/secrets/actions/new']
    def transformar(s):
        guard = {}
        if a.personal:
            for i, k in enumerate(INTERNAS):
                if k in s:
                    guard['\x00INT%d\x00' % i] = k
                    s = s.replace(k, '\x00INT%d\x00' % i)
        s = s.replace(escudo_b64, logo_b64)
        if previo_b64:
            s = s.replace(previo_b64, logo_b64)
        # en chico (encabezado de las guías y pie) va solo el escudo: el sello no se lee
        s = s.replace('<img src="img/logo.jpg" alt="" width="300" height="300">', '<img src="img/logo-chico.jpg" alt="" width="96" height="96">')
        if jpg_b64:
            s = s.replace(jpg_b64, logo_b64)
        for viejo, nuevo in reps:
            s = s.replace(viejo, nuevo)
        for pat, nuevo in QUITAR_RE:
            s = re.sub(pat, nuevo, s)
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
            if escudo_b64[:200] in s or (jpg_b64 and jpg_b64[:200] in s):
                restos.append((os.path.relpath(p, out), 'escudo incrustado'))
            if a.personal:
                for k in INTERNAS:
                    s = s.replace(k, '')
            for m in re.finditer(r'(?i)udlap|Sapientiae dilectione|click\.udlap|class="trace word"|Aztecas|Templo del Dolor', s):
                restos.append((os.path.relpath(p, out), s[max(0, m.start() - 60):m.end() + 40].replace('\n', ' ')))
    print(f'Edición de venta en {out}: {cambiados} archivos de texto cambiados, logo e íconos nuevos.')
    if restos:
        print(f'Quedan {len(restos)} menciones:')
        for r in restos[:60]:
            print('  ', r)
        sys.exit(1)
    print('Sin menciones de la UDLAP ni del escudo.')
    if destino:
        shutil.rmtree(destino)
        shutil.move(out, destino)
        print(f'site/ reemplazado. Ahora firma: python3 tools-subrayar/firmar.py <clave-privada.pem>')

if __name__ == '__main__':
    main()
