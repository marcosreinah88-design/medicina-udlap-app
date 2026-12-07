# Esquemas propios (SVG) para la guía de Obstetricia, grupo b (amniotomía, tercer periodo, episiotomía/desgarros, puerperio).
# Dibujados desde cero. Uso: python3 tools-s12/esquemas_obs/b.py  (escribe en tools-s12/img/obstetricia/)
# Los esquemas con marcadores (^^) no llevan texto dentro. Al correr, imprime las coordenadas (en %) de cada marcador.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'img', 'obstetricia')
F = 'font-family="Helvetica,Arial,sans-serif"'
ROSA = '#c2185b'; LILA = '#7b4ea3'; VERDE = '#00573c'; NAR = '#f26b21'
PIEL = '#f3cfae'; ROSAL = '#f8d7e3'; LILAL = '#e6dcf0'; AGUA = '#dcecf7'

def svg(name, w, h, body):
    os.makedirs(OUT, exist_ok=True)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {F}><rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>'
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(s)

def T(x, y, s, size=14, c='#222', anchor='middle', w='normal'):
    s = str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{c}" text-anchor="{anchor}" font-weight="{w}">{s}</text>'

def R(x, y, w, h, fill, stroke='none', sw=1, rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'

def P(d, fill='none', stroke='#333', sw=2, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

def marks(title, w, h, pts):
    print(f'--- {title} ({w}x{h})')
    for x, y, lab in pts:
        print(f'^^ {x/w*100:.1f},{y/h*100:.1f} :: {lab}')

# ───────── 1. Amniotomía (sin texto, con marcadores) ─────────
def amniotomia():
    W, H = 600, 440
    b = []
    # pared uterina (miometrio) y cavidad con líquido
    b.append(P('M 150,270 C 90,200 110,30 300,24 C 490,30 510,200 450,270 L 450,300 L 150,300 Z', LILAL, LILA, 3))
    b.append(P('M 175,262 C 135,200 150,55 300,50 C 450,55 465,200 425,262 Z', AGUA, '#5b9bd5', 1.5))
    # cérvix (dos labios) y vagina
    b.append(P('M 150,300 L 150,262 C 200,262 235,262 262,268 L 262,330 L 235,330 Z', ROSAL, ROSA, 2))
    b.append(P('M 450,300 L 450,262 C 400,262 365,262 338,268 L 338,330 L 365,330 Z', ROSAL, ROSA, 2))
    b.append(P('M 235,330 L 215,425 M 365,330 L 385,425', 'none', ROSA, 3))
    b.append(R(236, 331, 128, 92, '#fff4f8'))
    b.append(P('M 235,330 L 215,425 M 365,330 L 385,425', 'none', ROSA, 3))
    # cabeza fetal encajada
    b.append(f'<circle cx="300" cy="215" r="64" fill="{PIEL}" stroke="#a9704c" stroke-width="2.5"/>')
    b.append(P('M 262,205 q 14,-10 28,0 M 310,205 q 14,-10 28,0 M 285,240 q 15,10 30,0', 'none', '#a9704c', 2))
    # membranas (bolsa de aguas) abombadas en el canal
    b.append(P('M 262,272 Q 300,372 338,272', ROSAL, NAR, 3, 'stroke-dasharray="1 0"'))
    b.append(P('M 268,274 Q 300,360 332,274', 'none', '#fff', 1.5))
    # amniótomo: mango largo con gancho
    b.append(P('M 352,436 L 306,338', 'none', '#555', 5))
    b.append(P('M 306,338 q -6,-10 6,-12', 'none', '#555', 4))
    b.append(P('M 352,436 L 306,338', 'none', '#bbb', 1.5))
    svg('b-amniotomia.svg', W, H, ''.join(b))
    marks('b-amniotomia.svg', W, H, [
        (130, 150, 'Pared del útero (miometrio)'), (225, 120, 'Líquido amniótico'),
        (300, 215, 'Cabeza fetal encajada'), (300, 322, 'Membranas corioamnióticas (bolsa de aguas)'),
        (205, 285, 'Cérvix (borrado, con dilatación de 4 cm o más)'), (330, 395, 'Amniótomo'),
        (250, 380, 'Vagina (el dedo guía y no se retira)')])

# ───────── 2. Acretismo placentario (sin texto, con marcadores) ─────────
def acretismo():
    W, H = 640, 380
    b = []
    for i, ox in enumerate((20, 230, 440)):
        # placenta
        b.append(R(ox, 20, 180, 70, '#e8a0b4', ROSA, 2, 18))
        # decidua (a los lados; en el centro falta)
        b.append(R(ox, 90, 55, 16, '#f6c1d2', ROSA, 1))
        b.append(R(ox + 125, 90, 55, 16, '#f6c1d2', ROSA, 1))
        # miometrio
        b.append(R(ox, 106, 180, 130, LILAL, LILA, 2))
        # serosa
        b.append(R(ox, 236, 180, 8, LILA, LILA, 1))
        # vejiga / órgano vecino
        b.append(R(ox, 244, 180, 100, '#fbe9a8', '#c9a227', 1.5))
        # vellosidades que invaden
        tip = (106, 176, 300)[i]
        b.append(P(f'M {ox+60},90 L {ox+120},90 L {ox+100},{tip-6} L {ox+90},{tip} L {ox+80},{tip-6} Z', '#c2185b', ROSA, 1.5))
    svg('b-acretismo.svg', W, H, ''.join(b))
    marks('b-acretismo.svg', W, H, [
        (110, 55, 'Placenta'), (45, 98, 'Decidua basal'), (150, 170, 'Miometrio'),
        (150, 240, 'Serosa (peritoneo)'), (110, 300, 'Vejiga u órgano vecino'),
        (110, 100, 'Acreta: vellosidades adheridas al miometrio sin penetrarlo'),
        (320, 170, 'Increta: las vellosidades invaden el espesor del miometrio'),
        (530, 285, 'Percreta: atraviesan miometrio y serosa hasta órganos vecinos')])

# ───────── 3. Periné y tipos de episiotomía (sin texto, con marcadores) ─────────
def episiotomia():
    W, H = 500, 420
    b = []
    b.append(P('M 250,20 C 130,40 110,290 150,370 C 190,410 310,410 350,370 C 390,290 370,40 250,20 Z', PIEL, '#a9704c', 2.5))
    # introito / labios
    b.append(f'<ellipse cx="250" cy="130" rx="46" ry="92" fill="{ROSAL}" stroke="{ROSA}" stroke-width="2.5"/>')
    b.append(f'<ellipse cx="250" cy="140" rx="22" ry="62" fill="#c76d85" stroke="{ROSA}" stroke-width="1.5"/>')
    # ano
    b.append(f'<circle cx="250" cy="335" r="20" fill="#b9856a" stroke="#7a4b35" stroke-width="2.5"/>')
    b.append(f'<circle cx="250" cy="335" r="6" fill="#7a4b35"/>')
    # horquilla posterior
    b.append(f'<circle cx="250" cy="222" r="4.5" fill="{VERDE}"/>')
    # episiotomía media
    b.append(P('M 250,222 L 250,300', 'none', VERDE, 5))
    # medio-lateral (45-60° desde la línea media)
    b.append(P('M 250,222 L 175,320', 'none', ROSA, 5))
    # en J
    b.append(P('M 250,222 L 250,268 C 250,290 298,300 304,336', 'none', NAR, 5))
    # tipo lateral (más horizontal)
    b.append(P('M 250,222 L 138,252', 'none', LILA, 4, 'stroke-dasharray="9 7"'))
    svg('b-episiotomia-perine.svg', W, H, ''.join(b))
    marks('b-episiotomia-perine.svg', W, H, [
        (250, 100, 'Introito vaginal'), (250, 222, 'Horquilla posterior (punto de inicio del corte)'),
        (215, 270, 'Cuerpo perineal'), (250, 335, 'Ano'),
        (250, 288, 'Episiotomía media (línea media)'), (190, 300, 'Episiotomía medio-lateral (45-60° desde la línea media)'),
        (290, 309, 'Episiotomía en «J»'), (170, 245, 'Episiotomía lateral (dibujada punteada)')])

# ───────── 4. Corte sagital del periné: grados de desgarro (sin texto, con marcadores) ─────────
def desgarros():
    W, H = 640, 360
    b = []
    # bloque de tejido (corte sagital: adelante = izquierda, atrás = derecha)
    b.append(R(60, 60, 460, 240, PIEL, '#a9704c', 2))
    b.append(R(190, 120, 145, 180, '#e8b896'))            # cuerpo perineal (músculos)
    # vagina (luz) y su mucosa
    b.append(R(100, 40, 90, 260, '#fff4f8'))
    b.append(P('M 100,40 L 100,300 M 190,40 L 190,300', 'none', ROSA, 5))
    # esfínter anal externo (oscuro), interno (rojo), mucosa rectal y canal anal
    for x in (335, 454):
        b.append(R(x, 110, 23, 190, '#8e3b2e'))
    for x in (358, 440):
        b.append(R(x, 110, 14, 190, '#d9534f'))
    b.append(R(372, 60, 68, 240, '#fff4f8'))
    b.append(P('M 372,60 L 372,300 M 440,60 L 440,300', 'none', '#e07a92', 5))
    b.append(P('M 60,300 L 520,300', 'none', '#7a4b35', 4))   # piel
    b.append(f'<circle cx="190" cy="300" r="6" fill="{VERDE}"/>')
    # desgarros: de más profundo a más superficial para que se vean todos
    for pts, col, end in (('M 190,300 L 372,160', ROSA, (372, 160)),
                          ('M 190,300 L 365,205', '#7b4ea3', (365, 205)),
                          ('M 190,300 L 355,240', '#c0392b', (355, 240)),
                          ('M 190,300 L 341,275', NAR, (341, 275)),
                          ('M 190,300 L 265,250', '#e0a800', (265, 250)),
                          ('M 190,300 L 207,282', '#2e9e5b', (207, 282))):
        b.append(P(pts, 'none', col, 4))
        b.append(f'<circle cx="{end[0]}" cy="{end[1]}" r="6" fill="{col}" stroke="#fff" stroke-width="1.5"/>')
    svg('b-desgarros-grados.svg', W, H, ''.join(b))
    marks('b-desgarros-grados.svg', W, H, [
        (145, 130, 'Luz de la vagina'), (190, 90, 'Mucosa (epitelio) vaginal'), (270, 165, 'Cuerpo perineal (músculos perineales)'),
        (406, 245, 'Canal anal'), (440, 90, 'Mucosa rectal (anal)'), (447, 200, 'Esfínter anal interno'),
        (466, 270, 'Esfínter anal externo'), (207, 282, '1.er grado: solo epitelio vaginal y piel'),
        (265, 250, '2.º grado: músculos perineales, sin esfínter anal externo'),
        (341, 275, '3a: lesiona menos de la mitad del esfínter anal externo'),
        (355, 240, '3b: lesiona más de la mitad del esfínter anal externo'),
        (365, 205, '3c: compromete también el esfínter anal interno'),
        (372, 160, '4.º grado: llega a la mucosa rectal')])

# ───────── 5. Involución uterina (con texto) ─────────
def pera(cx, base, h, w):
    # útero en pera: fondo arriba, cérvix abajo (base = y del cérvix)
    top = base - h
    return P(f'M {cx},{base} C {cx-w*0.5},{base-h*0.25} {cx-w},{top+h*0.35} {cx-w*0.6},{top+h*0.1} C {cx-w*0.3},{top-h*0.02} {cx+w*0.3},{top-h*0.02} {cx+w*0.6},{top+h*0.1} C {cx+w},{top+h*0.35} {cx+w*0.5},{base-h*0.25} {cx},{base} Z', ROSAL, ROSA, 2.5)

def involucion():
    W, H = 680, 330
    b = [T(W/2, 28, 'Involución uterina: peso del útero', 18, ROSA, w='bold')]
    base = 250
    datos = [(95, 'Inmediato', '≈ 1000 g', 120, 40), (265, '1 semana', '≈ 500 g', 90, 32), (435, '2 semanas', '≈ 300 g', 66, 26), (595, '4 semanas', '≈ 100 g', 42, 18)]
    b.append(P(f'M 20,{base} L 660,{base}', 'none', '#999', 1.5, 'stroke-dasharray="6 5"'))
    b.append(T(30, base + 14, 'Pubis (nivel de referencia)', 11, '#777', 'start'))
    for cx, tit, g, h, w in datos:
        b.append(pera(cx, base, h * 1.45, w * 1.6))
        b.append(T(cx, base + 34, tit, 14, VERDE, w='bold'))
        b.append(T(cx, base + 54, g, 14, '#333'))
    b.append(T(95, 64, 'Ombligo', 11, '#777'))
    b.append(P('M 30,70 L 160,70', 'none', '#bbb', 1, 'stroke-dasharray="3 4"'))
    b.append(T(W/2, 318, 'Tasa de involución: 0.5-1 cm/día; a las 6 semanas el útero ya es pregestacional', 12, '#555'))
    svg('b-involucion-uterina.svg', W, H, ''.join(b))

# ───────── 6. Línea del tiempo de los loquios (con texto) ─────────
def loquios():
    W, H = 680, 210
    b = [T(W/2, 28, 'Loquios: cómo cambia el color', 18, ROSA, w='bold')]
    segs = [(30, 150, '#b3261e', 'Lochia rubra', 'primeros 3 días', '#fff'),
            (180, 150, '#e07a92', 'Lochia serosa', 'del día 3-4 al 10 †', '#fff'),
            (330, 320, '#f3e3c3', 'Lochia alba', 'día 10 hasta 6 semanas', '#5a4a2a')]
    for x, w, col, a, c, tc in segs:
        b.append(R(x, 70, w, 56, col, 'none', 0, 10))
        b.append(T(x + w/2, 94, a, 15, tc, w='bold'))
        b.append(T(x + w/2, 114, c, 12, tc))
    b.append(T(100, 150, 'Sangre, decidua', 12, '#555'))
    b.append(T(250, 150, 'Menos sangre, más líquido', 12, '#555'))
    b.append(T(490, 150, 'Leucocitos, moco, células epiteliales', 12, '#555'))
    b.append(T(W/2, 190, 'Los loquios son decidua, eritrocitos, células epiteliales y bacterias (el olor es «de menstruación», no fétido)', 11, '#777'))
    svg('b-loquios.svg', W, H, ''.join(b))

if __name__ == '__main__':
    amniotomia(); acretismo(); episiotomia(); desgarros(); involucion(); loquios()
