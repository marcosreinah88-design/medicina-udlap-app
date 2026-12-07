#!/usr/bin/env python3
"""Esquemas propios del grupo c (aborto, ectopico, enfermedad trofoblastica)."""
import os

OUT = '/home/user/medicina-udlap-app/tools-s12/img/obstetricia'
os.makedirs(OUT, exist_ok=True)

ROSA = '#c2185b'
LILA = '#7b4ea3'
VERDE = '#00573c'
NARANJA = '#f26b21'
ROSA_C = '#f8d7e5'
LILA_C = '#e6dcf1'
VERDE_C = '#cfe6dc'
NARANJA_C = '#fde0cf'
GRIS = '#555555'


def svg(w, h, body, name):
    s = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" '
         'font-family="Arial, Helvetica, sans-serif">\n<rect width="%d" height="%d" fill="#ffffff"/>\n%s\n</svg>\n'
         % (w, h, w, h, w, h, body))
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(s)


def pct(x, y, w, h):
    return '%.1f,%.1f' % (x / w * 100, y / h * 100)


def uterus(cx, top, fill=ROSA_C, stroke=ROSA, canal_open=0):
    """Utero en pera: devuelve (svg, cavidad)."""
    p = ('M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d L %d,%d L %d,%d Z' % (
        cx - 55, top + 45, cx - 55, top, cx, top, cx + 55, top, cx + 55, top + 45,
        cx + 28, top + 150, cx + 14, top + 205, cx - 14, top + 205, cx - 28, top + 150))
    s = '<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>' % (p, fill, stroke)
    cav = ('<path d="M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d Z" fill="#ffffff" stroke="%s" stroke-width="1.5"/>'
           % (cx - 38, top + 45, cx - 38, top + 18, cx, top + 18, cx + 38, top + 18, cx + 38, top + 45,
              cx + 6, top + 140, cx - 6, top + 140, stroke))
    s += cav
    # canal cervical
    if canal_open:
        s += '<rect x="%d" y="%d" width="%d" height="68" fill="#ffffff" stroke="%s" stroke-width="1.5"/>' % (cx - 7, top + 138, 14, stroke)
    else:
        s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3"/>' % (cx, top + 138, cx, top + 205, stroke)
    return s


# ---------------------------------------------------------------- aborto: tipos
def aborto_tipos():
    W, H = 800, 330
    b = ''
    top = 50
    centers = [100, 300, 500, 700]
    # panel A: amenaza
    cx = centers[0]
    b += uterus(cx, top, canal_open=0)
    b += '<circle cx="%d" cy="%d" r="18" fill="%s" stroke="%s" stroke-width="2"/>' % (cx, top + 70, LILA_C, LILA)
    b += '<circle cx="%d" cy="%d" r="6" fill="%s"/>' % (cx, top + 70, LILA)
    b += '<path d="M %d,%d q 3,14 -2,24" stroke="%s" stroke-width="3" fill="none"/>' % (cx - 2, top + 205, ROSA)
    # panel B: inevitable
    cx = centers[1]
    b += uterus(cx, top, canal_open=1)
    b += '<circle cx="%d" cy="%d" r="18" fill="%s" stroke="%s" stroke-width="2"/>' % (cx, top + 105, LILA_C, LILA)
    b += '<circle cx="%d" cy="%d" r="6" fill="%s"/>' % (cx, top + 105, LILA)
    b += '<circle cx="%d" cy="%d" r="4" fill="%s"/><circle cx="%d" cy="%d" r="4" fill="%s"/>' % (cx - 3, top + 215, ROSA, cx + 4, top + 228, ROSA)
    # panel C: incompleto
    cx = centers[2]
    b += uterus(cx, top, canal_open=1)
    b += '<ellipse cx="%d" cy="%d" rx="14" ry="8" fill="%s" stroke="%s" stroke-width="1.5"/>' % (cx - 12, top + 60, ROSA_C, ROSA)
    b += '<ellipse cx="%d" cy="%d" rx="10" ry="6" fill="%s" stroke="%s" stroke-width="1.5"/>' % (cx + 14, top + 85, ROSA_C, ROSA)
    b += '<ellipse cx="%d" cy="%d" rx="8" ry="12" fill="%s" stroke="%s" stroke-width="1.5"/>' % (cx, top + 165, LILA_C, LILA)
    b += '<circle cx="%d" cy="%d" r="4" fill="%s"/>' % (cx, top + 222, ROSA)
    # panel D: completo
    cx = centers[3]
    b += uterus(cx, top, canal_open=0)
    b += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2"/>' % (cx - 30, top + 45, cx + 30, top + 45, ROSA)
    b += '<circle cx="%d" cy="%d" r="4" fill="%s"/>' % (cx - 2, top + 225, ROSA)
    # separadores
    for x in (200, 400, 600):
        b += '<line x1="%d" y1="25" x2="%d" y2="305" stroke="#dddddd" stroke-dasharray="5 5"/>' % (x, x)
    svg(W, H, b, 'c1-aborto-tipos.svg')
    return [pct(c, 55, W, H) for c in centers]


# ---------------------------------------------------------------- aborto: usg
def aborto_usg():
    W, H = 800, 300
    b = '<line x1="50" y1="150" x2="750" y2="150" stroke="%s" stroke-width="5"/>' % GRIS
    items = [(5, 'Saco gestacional', ROSA), (6, 'Saco vitelino', LILA), (7.5, 'Latido (7-8 sem)', NARANJA),
             (10, 'Placenta (10 sem)', VERDE), (10.5, '', VERDE)]
    def X(w):
        return 50 + (w - 4) / 9.0 * 700
    for w in range(4, 14):
        x = X(w)
        b += '<line x1="%d" y1="142" x2="%d" y2="158" stroke="%s" stroke-width="2"/>' % (x, x, GRIS)
        b += '<text x="%d" y="180" font-size="14" text-anchor="middle" fill="%s">%d</text>' % (x, GRIS, w)
    b += '<text x="400" y="210" font-size="14" text-anchor="middle" fill="%s">Semanas de gestación</text>' % GRIS
    # 5 sem
    x = X(5)
    b += '<circle cx="%d" cy="100" r="22" fill="%s" stroke="%s" stroke-width="2"/>' % (x, ROSA_C, ROSA)
    b += '<circle cx="%d" cy="100" r="7" fill="#fff" stroke="%s" stroke-width="2"/>' % (x, LILA)
    b += '<text x="%d" y="58" font-size="13" text-anchor="middle" fill="%s">Saco gestacional</text>' % (x, ROSA)
    b += '<text x="%d" y="74" font-size="12" text-anchor="middle" fill="%s">+ saco vitelino</text>' % (x, LILA)
    # 7-8
    x = X(7.5)
    b += '<circle cx="%d" cy="100" r="22" fill="%s" stroke="%s" stroke-width="2"/>' % (x, NARANJA_C, NARANJA)
    b += '<path d="M %d,100 l 5,-9 l 5,18 l 5,-9" stroke="%s" stroke-width="2.5" fill="none"/>' % (x - 10, NARANJA)
    b += '<text x="%d" y="58" font-size="13" text-anchor="middle" fill="%s">Actividad cardiaca</text>' % (x, NARANJA)
    b += '<text x="%d" y="74" font-size="12" text-anchor="middle" fill="%s">7 a 8 sem</text>' % (x, NARANJA)
    # SV max a 7 sem
    # 8-12 LCC
    x1, x2 = X(8), X(12)
    b += '<rect x="%d" y="225" width="%d" height="26" rx="6" fill="%s" stroke="%s" stroke-width="2"/>' % (x1, x2 - x1, VERDE_C, VERDE)
    b += '<text x="%d" y="243" font-size="13" text-anchor="middle" fill="%s">LCC: edad gestacional (8 a 12 sem)</text>' % ((x1 + x2) / 2, VERDE)
    # 10 placenta
    x = X(10)
    b += '<ellipse cx="%d" cy="105" rx="28" ry="16" fill="%s" stroke="%s" stroke-width="2"/>' % (x, VERDE_C, VERDE)
    b += '<text x="%d" y="58" font-size="13" text-anchor="middle" fill="%s">Placenta</text>' % (x, VERDE)
    b += '<text x="%d" y="74" font-size="12" text-anchor="middle" fill="%s">10 sem</text>' % (x, VERDE)
    # sv desaparece
    x = X(12)
    b += '<text x="%d" y="100" font-size="12" text-anchor="middle" fill="%s">Saco vitelino ya no</text>' % (x + 20, LILA)
    b += '<text x="%d" y="116" font-size="12" text-anchor="middle" fill="%s">se ve (> 12 sem)</text>' % (x + 20, LILA)
    svg(W, H, b, 'c1-aborto-usg.svg')


# ---------------------------------------------------------------- ectopico
def ectopico():
    W, H = 800, 420
    b = ''
    # utero
    cx, top = 400, 215
    p = ('M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d L %d,%d L %d,%d Z' % (
        cx - 65, top + 50, cx - 65, top, cx, top, cx + 65, top, cx + 65, top + 50,
        cx + 32, top + 130, cx + 16, top + 175, cx - 16, top + 175, cx - 32, top + 130))
    b += '<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>' % (p, ROSA_C, ROSA)
    b += '<path d="M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d Z" fill="#fff" stroke="%s" stroke-width="1.5"/>' % (
        cx - 40, top + 55, cx - 40, top + 28, cx, top + 28, cx + 40, top + 28, cx + 40, top + 55, cx + 6, top + 125, cx - 6, top + 125, ROSA)
    b += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3"/>' % (cx, top + 125, cx, top + 175, ROSA)
    # trompas (derecha de la imagen y espejo)
    for sgn in (1, -1):
        def X(x):
            return cx + sgn * (x - cx)
        # intersticial
        b += '<line x1="%d" y1="238" x2="%d" y2="228" stroke="%s" stroke-width="10" stroke-linecap="round"/>' % (X(455), X(480), LILA)
        # istmo
        b += '<line x1="%d" y1="228" x2="%d" y2="205" stroke="%s" stroke-width="9" stroke-linecap="round"/>' % (X(480), X(550), LILA)
        # ampolla
        b += '<path d="M %d,205 Q %d,180 %d,165" stroke="%s" stroke-width="24" fill="none" stroke-linecap="round"/>' % (X(550), X(600), X(645), LILA_C)
        # fimbrias
        for dy, dx in ((-14, 12), (0, 18), (14, 12), (26, 4)):
            b += '<line x1="%d" y1="165" x2="%d" y2="%d" stroke="%s" stroke-width="4" stroke-linecap="round"/>' % (X(650), X(650 + dx + 12), 165 + dy, ROSA)
        # ovario
        b += '<ellipse cx="%d" cy="245" rx="36" ry="26" fill="%s" stroke="%s" stroke-width="3"/>' % (X(695), NARANJA_C, NARANJA)
        b += '<circle cx="%d" cy="238" r="7" fill="#fff" stroke="%s" stroke-width="2"/>' % (X(688), NARANJA)
        # ligamento utero-ovarico
        b += '<path d="M %d,255 Q %d,285 %d,262" stroke="%s" stroke-width="3" fill="none" stroke-dasharray="4 3"/>' % (X(470), X(580), X(668), GRIS)
    svg(W, H, b, 'c2-ectopico-localizaciones.svg')
    pts = {
        'intersticial': pct(466, 233, W, H),
        'istmo': pct(515, 216, W, H),
        'ampula': pct(600, 182, W, H),
        'fimbrias': pct(668, 168, W, H),
        'ovario': pct(695, 245, W, H),
        'cervix': pct(400, 385, W, H),
        'cicatriz': pct(400, 270, W, H),
    }
    return pts


# ---------------------------------------------------------------- mola
def utero_grande(cx, top):
    p = ('M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d L %d,%d L %d,%d Z' % (
        cx - 85, top + 60, cx - 85, top, cx, top, cx + 85, top, cx + 85, top + 60,
        cx + 42, top + 170, cx + 18, top + 225, cx - 18, top + 225, cx - 42, top + 170))
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>' % (p, ROSA_C, ROSA)


def mola():
    W, H = 800, 340
    b = ''
    # --- mola completa (izquierda): cavidad llena de vesiculas, sin feto
    cx = 210
    b += utero_grande(cx, 50)
    vesic = [(-45, 85), (-20, 78), (8, 80), (35, 85), (-55, 108), (-30, 102), (-5, 104), (22, 104), (48, 108),
             (-42, 128), (-16, 126), (10, 128), (36, 130), (-28, 150), (-2, 150), (24, 152), (-10, 172), (12, 174)]
    for dx, y in vesic:
        b += '<circle cx="%d" cy="%d" r="11" fill="#ffffff" stroke="%s" stroke-width="2"/>' % (cx + dx, y + 20, LILA)
        b += '<circle cx="%d" cy="%d" r="3" fill="%s" opacity="0.5"/>' % (cx + dx - 3, y + 17, LILA)
    # ovarios con quistes tecaluteinicos
    for ox in (cx - 150, cx + 150):
        b += '<ellipse cx="%d" cy="120" rx="30" ry="40" fill="%s" stroke="%s" stroke-width="3"/>' % (ox, NARANJA_C, NARANJA)
        for dx, dy in ((-10, -18), (8, -6), (-8, 10), (10, 22)):
            b += '<circle cx="%d" cy="%d" r="8" fill="#ffffff" stroke="%s" stroke-width="2"/>' % (ox + dx, 120 + dy, NARANJA)
    # --- mola parcial (derecha): feto + zona vesicular focal
    cx = 590
    b += utero_grande(cx, 50)
    # feto simple (cabeza y cuerpo)
    b += '<circle cx="%d" cy="110" r="16" fill="%s" stroke="%s" stroke-width="2"/>' % (cx - 25, VERDE_C, VERDE)
    b += '<path d="M %d,124 Q %d,170 %d,170 Q %d,150 %d,126" fill="%s" stroke="%s" stroke-width="2"/>' % (cx - 38, cx - 40, cx - 8, cx + 5, cx - 12, VERDE_C, VERDE)
    # amnios
    b += '<ellipse cx="%d" cy="140" rx="48" ry="60" fill="none" stroke="%s" stroke-width="2" stroke-dasharray="5 4"/>' % (cx - 22, VERDE)
    # vesiculas focales (lado derecho)
    for dx, y in [(38, 88), (58, 100), (36, 114), (60, 128), (40, 142), (56, 156)]:
        b += '<circle cx="%d" cy="%d" r="10" fill="#ffffff" stroke="%s" stroke-width="2"/>' % (cx + dx, y + 20, LILA)
    # placenta normal (izquierda)
    b += '<path d="M %d,95 Q %d,140 %d,180" stroke="%s" stroke-width="10" fill="none" stroke-linecap="round"/>' % (cx - 70, cx - 82, cx - 60, ROSA)
    b += '<line x1="400" y1="25" x2="400" y2="315" stroke="#dddddd" stroke-dasharray="5 5"/>'
    svg(W, H, b, 'c3-mola-completa-parcial.svg')
    return {
        'completa': pct(210, 285, W, H),
        'vesiculas': pct(210, 115, W, H),
        'quistes': pct(60, 120, W, H),
        'parcial': pct(590, 285, W, H),
        'feto': pct(565, 112, W, H),
        'focal': pct(640, 140, W, H),
    }


# ---------------------------------------------------------------- FIGO
def figo():
    W, H = 800, 300
    b = ''
    xs = [100, 300, 500, 700]

    def mini_utero(cx, top=45, tumor=False):
        p = ('M %d,%d Q %d,%d %d,%d Q %d,%d %d,%d L %d,%d L %d,%d L %d,%d L %d,%d Z' % (
            cx - 45, top + 35, cx - 45, top, cx, top, cx + 45, top, cx + 45, top + 35,
            cx + 22, top + 110, cx + 10, top + 150, cx - 10, top + 150, cx - 22, top + 110))
        s = '<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>' % (p, ROSA_C, ROSA)
        if tumor:
            s += '<circle cx="%d" cy="%d" r="14" fill="%s" stroke="%s" stroke-width="2"/>' % (cx + 8, top + 45, LILA, LILA)
        return s
    # I: solo utero
    b += mini_utero(xs[0], tumor=True)
    # II: utero + anexo + vagina
    cx = xs[1]
    b += mini_utero(cx, tumor=True)
    b += '<ellipse cx="%d" cy="95" rx="22" ry="16" fill="%s" stroke="%s" stroke-width="2"/>' % (cx + 85, NARANJA_C, NARANJA)
    b += '<circle cx="%d" cy="95" r="8" fill="%s"/>' % (cx + 85, LILA)
    b += '<line x1="%d" y1="80" x2="%d" y2="75" stroke="%s" stroke-width="6" stroke-linecap="round"/>' % (cx + 40, cx + 70, LILA_C)
    b += '<rect x="%d" y="200" width="30" height="42" rx="8" fill="%s" stroke="%s" stroke-width="2"/>' % (cx - 15, VERDE_C, VERDE)
    b += '<circle cx="%d" cy="224" r="7" fill="%s"/>' % (cx, LILA)
    # III: pulmones
    cx = xs[2]
    b += '<path d="M %d,65 Q %d,60 %d,105 Q %d,175 %d,195 Q %d,200 %d,185 Z" fill="%s" stroke="%s" stroke-width="3"/>' % (
        cx - 8, cx - 55, cx - 60, cx - 62, cx - 40, cx - 10, cx - 8, VERDE_C, VERDE)
    b += '<path d="M %d,65 Q %d,60 %d,105 Q %d,175 %d,195 Q %d,200 %d,185 Z" fill="%s" stroke="%s" stroke-width="3"/>' % (
        cx + 8, cx + 55, cx + 60, cx + 62, cx + 40, cx + 10, cx + 8, VERDE_C, VERDE)
    for dx, dy in ((-35, 110), (-25, 140), (35, 100), (30, 150)):
        b += '<circle cx="%d" cy="%d" r="8" fill="%s"/>' % (cx + dx, dy, LILA)
    b += '<line x1="%d" y1="40" x2="%d" y2="85" stroke="%s" stroke-width="5"/>' % (cx, cx, GRIS)
    # IV: cerebro e higado
    cx = xs[3]
    b += '<ellipse cx="%d" cy="85" rx="40" ry="32" fill="%s" stroke="%s" stroke-width="3"/>' % (cx - 25, ROSA_C, ROSA)
    b += '<path d="M %d,60 Q %d,85 %d,108 M %d,55 Q %d,80 %d,110" stroke="%s" stroke-width="2" fill="none"/>' % (cx - 40, cx - 30, cx - 40, cx - 15, cx - 5, cx - 10, ROSA)
    b += '<circle cx="%d" cy="78" r="8" fill="%s"/>' % (cx - 20, LILA)
    b += '<path d="M %d,165 Q %d,135 %d,150 Q %d,190 %d,200 Q %d,215 %d,185 Z" fill="%s" stroke="%s" stroke-width="3"/>' % (
        cx - 55, cx - 20, cx + 25, cx + 55, cx + 10, cx - 30, cx - 55, NARANJA_C, NARANJA)
    b += '<circle cx="%d" cy="172" r="8" fill="%s"/>' % (cx - 5, LILA)
    for x in (200, 400, 600):
        b += '<line x1="%d" y1="25" x2="%d" y2="275" stroke="#dddddd" stroke-dasharray="5 5"/>' % (x, x)
    svg(W, H, b, 'c3-figo-estadios.svg')
    return [pct(x, 120, W, H) for x in xs]


if __name__ == '__main__':
    print('aborto tipos', aborto_tipos())
    aborto_usg()
    print('ectopico', ectopico())
    print('mola', mola())
    print('figo', figo())
