# Esquemas propios (SVG) del grupo a1 de Obstetricia: pelvis, genitales internos, altura uterina y hemodilución.
# Dibujados desde cero (no copian figuras de libros). Uso: python3 tools-s12/esquemas_obs/a1.py
# Escribe en tools-s12/img/obstetricia/. Los esquemas con marcadores (^^) no llevan texto: los nombres salen al tocar.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'img', 'obstetricia')
F = 'font-family="Helvetica,Arial,sans-serif"'
ROSA = '#c2185b'; LILA = '#7b4ea3'; VERDE = '#00573c'; NAR = '#f26b21'; GRIS = '#555'
ROSAL = '#f8d7e4'; LILAL = '#e6dcf0'; VERDEL = '#d6eadf'; NARL = '#fde0cf'

def svg(name, w, h, body):
    os.makedirs(OUT, exist_ok=True)
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {F}>'
         f'<rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>')
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(s)

def T(x, y, s, size=14, c='#222', anchor='middle', w='normal'):
    s = str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" text-anchor="{anchor}" font-weight="{w}">{s}</text>'

def P(d, fill='none', stroke='none', sw=1, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'

def L(x1, y1, x2, y2, c, sw=3, dash=''):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round"{da}/>'

def C(x, y, r, fill, stroke='none', sw=1):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'

def E(x, y, rx, ry, fill, stroke='none', sw=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'

# ───────── 1. Estrecho superior con diámetros (sin texto: marcadores) ─────────
# Vista desde arriba: pubis adelante (arriba), sacro atrás (abajo). viewBox 640x520
def pelvis_diametros():
    b = []
    inlet = ('M 320 110 C 440 110 520 180 520 260 C 520 340 460 410 400 412 C 370 412 345 395 320 372 '
             'C 295 395 270 412 240 412 C 180 410 120 340 120 260 C 120 180 200 110 320 110 Z')
    # hueso: anillo exterior
    b.append(P('M 320 88 C 460 88 545 170 545 260 C 545 360 470 440 400 438 C 370 438 345 420 320 400 '
               'C 295 420 270 438 240 438 C 170 440 95 360 95 260 C 95 170 180 88 320 88 Z', ROSAL, ROSA, 2))
    b.append(P(inlet, '#fff', ROSA, 3))
    # pubis (sínfisis) y sacro
    b.append(f'<rect x="285" y="90" width="70" height="22" rx="8" fill="{LILAL}" stroke="{LILA}" stroke-width="2"/>')
    b.append(P('M 250 440 C 270 410 300 385 320 372 C 340 385 370 410 390 440 L 380 490 C 350 505 290 505 260 490 Z', LILAL, LILA, 2))
    b.append(C(320, 372, 7, NAR))
    # diámetros
    b.append(L(320, 372, 320, 114, ROSA, 4))               # conjugado obstétrico
    b.append(L(122, 262, 518, 262, VERDE, 4))              # transverso
    b.append(L(190, 150, 470, 350, NAR, 4, '10 6'))        # oblicuo
    b.append(L(450, 150, 170, 350, NAR, 3, '2 7'))
    for x, y in [(190, 150), (470, 350), (450, 150), (170, 350)]:
        b.append(C(x, y, 6, '#fff', NAR, 3))
    svg('a1-pelvis-diametros.svg', 640, 520, ''.join(b))

# ───────── 2. Cuatro tipos de pelvis (estrecho superior, con rótulos) ─────────
def pelvis_tipos():
    b = [T(320, 28, 'Estrecho superior según el tipo de pelvis (vista desde arriba, pubis hacia arriba)', 15, '#222', 'middle', 'bold')]
    cells = [(0, 0, 'Ginecoide', ROSA, 'redondeada · AP ≈ transverso (11 / 12 cm)'),
             (320, 0, 'Antropoide', LILA, 'ovalada AP · AP > transverso'),
             (0, 250, 'Androide', NAR, 'triangular (corazón) · AP < transverso'),
             (320, 250, 'Platipeloide', VERDE, 'ovalada transversal · AP 10 / T 12 cm')]
    for ox, oy, nom, col, desc in cells:
        cx, cy = ox + 160, oy + 135
        if nom == 'Ginecoide':
            sh = f'<ellipse cx="{cx}" cy="{cy}" rx="85" ry="78" fill="{ROSAL}" stroke="{col}" stroke-width="3"/>'
            ap = (cy - 78, cy + 78); tr = (cx - 85, cx + 85)
        elif nom == 'Antropoide':
            sh = f'<ellipse cx="{cx}" cy="{cy}" rx="65" ry="95" fill="{LILAL}" stroke="{col}" stroke-width="3"/>'
            ap = (cy - 95, cy + 95); tr = (cx - 65, cx + 65)
        elif nom == 'Androide':
            sh = P(f'M {cx} {cy-80} C {cx+45} {cy-78} {cx+95} {cy+20} {cx+70} {cy+60} C {cx+45} {cy+85} {cx+15} {cy+70} {cx} {cy+55} '
                   f'C {cx-15} {cy+70} {cx-45} {cy+85} {cx-70} {cy+60} C {cx-95} {cy+20} {cx-45} {cy-78} {cx} {cy-80} Z', NARL, col, 3)
            ap = (cy - 80, cy + 55); tr = (cx - 85, cx + 85)
        else:
            sh = f'<ellipse cx="{cx}" cy="{cy}" rx="105" ry="55" fill="{VERDEL}" stroke="{col}" stroke-width="3"/>'
            ap = (cy - 55, cy + 55); tr = (cx - 105, cx + 105)
        b.append(sh)
        b.append(L(cx, ap[0], cx, ap[1], '#444', 2, '6 4'))
        b.append(L(tr[0], cy, tr[1], cy, '#444', 2, '6 4'))
        b.append(T(cx, oy + 52, nom, 16, col, 'middle', 'bold'))
        b.append(T(cx, oy + 238, desc, 11, GRIS))
    svg('a1-pelvis-tipos.svg', 640, 500, ''.join(b))

# ───────── 3. Genitales internos, vista frontal (sin texto: marcadores) ─────────
def genitales_internos():
    b = []
    def side(m):  # m = 1 derecha de la imagen, -1 izquierda (espejo)
        X = lambda x: 300 + m * (x - 300)
        s = []
        s.append(f'<path d="M {X(372)} 195 L {X(420)} 178" stroke="{ROSA}" stroke-width="9" fill="none" stroke-linecap="round"/>')      # istmo
        s.append(f'<path d="M {X(420)} 178 C {X(445)} 165 {X(470)} 175 {X(485)} 198" stroke="{LILA}" stroke-width="18" fill="none" stroke-linecap="round"/>')  # ampolla
        s.append(f'<path d="M {X(485)} 198 L {X(500)} 224" stroke="{NAR}" stroke-width="12" fill="none" stroke-linecap="round"/>')      # infundíbulo
        for dx, dy in [(-12, 0), (-4, 6), (6, 8), (14, 4)]:                                                                            # fimbrias
            s.append(f'<line x1="{X(500)}" y1="224" x2="{X(500 + dx * 1.2)}" y2="{224 + 14 + dy}" stroke="{NAR}" stroke-width="3" stroke-linecap="round"/>')
        s.append(f'<ellipse cx="{X(490)}" cy="285" rx="32" ry="22" fill="{VERDEL}" stroke="{VERDE}" stroke-width="3"/>')               # ovario
        s.append(f'<circle cx="{X(482)}" cy="280" r="5" fill="#fff" stroke="{VERDE}" stroke-width="1.5"/>')
        s.append(f'<circle cx="{X(498)}" cy="290" r="4" fill="#fff" stroke="{VERDE}" stroke-width="1.5"/>')
        s.append(f'<line x1="{X(380)}" y1="262" x2="{X(458)}" y2="282" stroke="{GRIS}" stroke-width="3" stroke-dasharray="5 4"/>')    # lig. útero-ovárico
        return ''.join(s)
    b.append(side(1)); b.append(side(-1))
    # útero
    b.append(P('M 300 140 C 360 140 390 170 385 220 C 380 280 340 320 332 345 L 330 385 L 270 385 L 268 345 '
               'C 260 320 220 280 215 220 C 210 170 240 140 300 140 Z', ROSAL, ROSA, 3))
    b.append(P('M 262 200 L 338 200 L 304 328 L 296 328 Z', '#fff', LILA, 2))        # cavidad
    b.append(P('M 270 345 L 330 345 L 330 385 L 270 385 Z', '#f3b6cf', ROSA, 2))     # cérvix
    b.append(L(300, 345, 300, 385, '#fff', 4))                                        # canal
    # vagina
    b.append(P('M 270 385 L 258 525 L 342 525 L 330 385 Z', '#f7c5d8', ROSA, 3))
    b.append(P('M 290 395 L 285 520 M 310 395 L 315 520', 'none', '#fff', 2))
    svg('a1-genitales-internos.svg', 600, 560, ''.join(b))

# ───────── 4. Altura del fondo uterino por semanas (con rótulos) ─────────
def altura_uterina():
    b = []
    b.append(P('M 130 100 C 120 200 140 300 130 400 C 125 470 150 540 200 570 L 320 570 C 370 540 395 470 390 400 '
               'C 380 300 400 200 390 100 Z', '#fdf1f5', ROSA, 3))
    # referencias
    b.append(L(200, 135, 320, 135, GRIS, 3)); b.append(T(260, 125, 'Apéndice xifoides', 12, GRIS))
    b.append(C(260, 330, 7, '#fff', GRIS, 3)); b.append(T(75, 335, 'Ombligo', 12, GRIS))
    b.append(L(215, 495, 305, 495, GRIS, 3)); b.append(T(75, 500, 'Sínfisis del pubis', 12, GRIS))
    # arcos (fondo uterino)
    marks = [(12, 470, LILA), (16, 420, LILA), (20, 330, VERDE), (24, 288, LILA), (28, 245, LILA), (32, 200, LILA), (36, 150, ROSA), (40, 178, NAR)]
    for sem, y, col in marks:
        w = 110 if sem >= 24 else 75
        w = {12: 55, 16: 75, 20: 95, 24: 110, 28: 120, 32: 128, 36: 130, 40: 124}[sem]
        b.append(P(f'M {260-w} {y+38} Q 260 {y-34} {260+w} {y+38}', 'none', col, 3 if sem in (20, 36) else 2, 'stroke-dasharray="7 4"' if sem == 40 else ''))
        b.append(T(260 + w + 12, y + 30, f'{sem} sem', 12, col, 'start', 'bold'))
    b.append(T(260, 30, 'Altura del fondo uterino (esquema)', 16, '#222', 'middle', 'bold'))
    b.append(T(260, 52, '20-22 sem: cicatriz umbilical · 36 sem: borde costal · 40 sem: baja un poco', 11, GRIS))
    svg('a1-altura-uterina.svg', 520, 600, ''.join(b))

# ───────── 5. Hemodilución: plasma vs eritrocitos (esquema ilustrativo) ─────────
def hemodilucion():
    b = []
    X0, X1, Y0, Y1 = 70, 600, 330, 50      # eje x: 0-40 sem; eje y: 0-60 %
    fx = lambda w: X0 + (X1 - X0) * w / 40
    fy = lambda p: Y0 - (Y0 - Y1) * p / 60
    b.append(L(X0, Y0, X1, Y0, '#444', 2)); b.append(L(X0, Y0, X0, Y1, '#444', 2))
    for w in (0, 8, 16, 24, 32, 40):
        b.append(L(fx(w), Y0, fx(w), Y0 + 6, '#444', 2)); b.append(T(fx(w), Y0 + 22, w, 12, GRIS))
    for p in (0, 10, 20, 30, 40, 50, 60):
        b.append(L(X0 - 6, fy(p), X0, fy(p), '#444', 2)); b.append(T(X0 - 10, fy(p) + 4, p, 12, GRIS, 'end'))
        if p: b.append(L(X0, fy(p), X1, fy(p), '#eee', 1))
    b.append(T((X0 + X1) / 2, Y0 + 48, 'Semanas de gestación', 13, '#333'))
    b.append(f'<text x="22" y="{(Y0+Y1)/2}" font-size="13" fill="#333" text-anchor="middle" transform="rotate(-90 22 {(Y0+Y1)/2})">Aumento sobre el valor no embarazada (%)</text>')
    pl = [(0, 0), (8, 8), (16, 24), (24, 38), (32, 47), (40, 45)]
    er = [(0, 0), (8, 3), (16, 8), (24, 15), (32, 22), (40, 28)]
    vt = [(0, 0), (8, 6), (16, 18), (24, 30), (32, 38), (40, 38)]
    def curve(pts, col, dash=''):
        d = 'M ' + ' L '.join(f'{fx(w):.1f} {fy(p):.1f}' for w, p in pts)
        return P(d, 'none', col, 4, f'stroke-linecap="round" stroke-linejoin="round"{" stroke-dasharray=%s" % chr(34)+dash+chr(34) if dash else ""}')
    b.append(curve(pl, ROSA)); b.append(curve(er, LILA)); b.append(curve(vt, VERDE, '8 5'))
    b.append(T(fx(40) - 6, fy(45) - 12, 'Volumen plasmático (sube más)', 12, ROSA, 'end', 'bold'))
    b.append(T(fx(40) - 6, fy(28) + 20, 'Masa eritrocitaria (sube menos)', 12, LILA, 'end', 'bold'))
    b.append(T(fx(30), fy(38) + 24, 'Volumen sanguíneo total', 12, VERDE, 'middle', 'bold'))
    b.append(f'<rect x="{fx(26)}" y="{Y1}" width="{fx(34)-fx(26)}" height="{Y0-Y1}" fill="{NAR}" opacity="0.12"/>')
    b.append(T(fx(30), Y1 + 14, 'Máxima hemodilución', 11, NAR, 'middle', 'bold'))
    b.append(T(fx(30), Y1 + 28, '(anemia fisiológica)', 11, NAR))
    b.append(T(320, 25, 'Hemodilución del embarazo (esquema ilustrativo)', 15, '#222', 'middle', 'bold'))
    svg('a1-hemodilucion.svg', 640, 400, ''.join(b))

if __name__ == '__main__':
    pelvis_diametros(); pelvis_tipos(); genitales_internos(); altura_uterina(); hemodilucion()
    print('a1: 5 esquemas escritos en', os.path.normpath(OUT))
