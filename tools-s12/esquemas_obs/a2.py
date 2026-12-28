#!/usr/bin/env python3
"""Esquemas propios del grupo a2 (control prenatal y bienestar fetal).
Escribe SVG en tools-s12/img/obstetricia/ e imprime las coordenadas (en %) de los marcadores."""
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'obstetricia')
OUT = os.path.normpath(OUT)
os.makedirs(OUT, exist_ok=True)

ROSA, LILA, VERDE, NARANJA = '#c2185b', '#7b4ea3', '#00573c', '#f26b21'
GRIS = '#555555'


def svg(w, h, body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" '
            'font-family="Arial, sans-serif">\n<rect width="%d" height="%d" fill="#ffffff"/>\n%s\n</svg>\n'
            % (w, h, w, h, w, h, body))


def pct(x, y, w, h):
    return '%.1f,%.1f' % (x / w * 100, y / h * 100)


def write(name, content):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(content)


MARKS = {}

# 1. Calendario de consultas
W, H = 800, 260


def xw(w):
    return 50 + (w - 4) * 700 / 38.0


b = []
b.append('<rect x="%.1f" y="60" width="%.1f" height="140" fill="#fce4ec"/>' % (xw(4), xw(14) - xw(4)))
b.append('<rect x="%.1f" y="60" width="%.1f" height="140" fill="#ede3f5"/>' % (xw(14), xw(28) - xw(14)))
b.append('<rect x="%.1f" y="60" width="%.1f" height="140" fill="#e0efe8"/>' % (xw(28), xw(42) - xw(28)))
b.append('<line x1="50" y1="130" x2="750" y2="130" stroke="%s" stroke-width="4"/>' % GRIS)
for w in range(4, 43, 2):
    b.append('<line x1="%.1f" y1="122" x2="%.1f" y2="138" stroke="%s" stroke-width="1.5"/>' % (xw(w), xw(w), GRIS))
visitas = [7, 12, 17, 22, 28, 32, 36, 39.5]
cols = [ROSA, ROSA, LILA, LILA, VERDE, VERDE, VERDE, NARANJA]
MARKS['cal'] = []
for i, (v, c) in enumerate(zip(visitas, cols)):
    x = xw(v)
    b.append('<circle cx="%.1f" cy="130" r="17" fill="%s" stroke="#ffffff" stroke-width="3"/>' % (x, c))
    MARKS['cal'].append(pct(x, 130, W, H))
write('a2-cpn-calendario.svg', svg(W, H, '\n'.join(b)))

# 2. Piramide de riesgo
W, H = 600, 400
apex, base_y, left, right = (300, 30), 370, 60, 540
fills = ['#c2185b', '#e57aa3', '#f9b27c', '#a8d5c0']  # muy alto, alto, intermedio, bajo
b = []
step = (base_y - apex[1]) / 4.0


def edge_x(y):
    t = (y - apex[1]) / (base_y - apex[1])
    return 300 - t * (300 - left), 300 + t * (right - 300)


MARKS['riesgo'] = []
for k in range(4):
    y0, y1 = apex[1] + k * step, apex[1] + (k + 1) * step
    xl0, xr0 = edge_x(y0)
    xl1, xr1 = edge_x(y1)
    b.append('<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="%s" stroke="#ffffff" stroke-width="3"/>'
             % (xl0, y0, xr0, y0, xr1, y1, xl1, y1, fills[k]))
    MARKS['riesgo'].append(pct(300, (y0 + y1) / 2, W, H))
write('a2-cpn-riesgo.svg', svg(W, H, '\n'.join(b)))

# 3. Perfil biofisico (5 paneles)
W, H = 800, 220
b = []
for i in range(5):
    x0 = i * 160
    b.append('<rect x="%d" y="10" width="150" height="200" rx="12" fill="#faf5fb" stroke="#e0d3ea"/>' % (x0 + 5))
cx = [80 + 160 * i for i in range(5)]
# 1 respiratorios: dos pulmones y ondas
b.append('<ellipse cx="55" cy="95" rx="22" ry="40" fill="#f8bbd0" stroke="%s" stroke-width="2"/>' % ROSA)
b.append('<ellipse cx="105" cy="95" rx="22" ry="40" fill="#f8bbd0" stroke="%s" stroke-width="2"/>' % ROSA)
b.append('<path d="M20 165 q15 -15 30 0 t30 0 t30 0 t30 0" fill="none" stroke="%s" stroke-width="3"/>' % ROSA)
# 2 movimientos corporales: figura con flechas
c = cx[1]
b.append('<circle cx="%d" cy="55" r="14" fill="#d1c4e9" stroke="%s" stroke-width="2"/>' % (c, LILA))
b.append('<line x1="%d" y1="70" x2="%d" y2="120" stroke="%s" stroke-width="5"/>' % (c, c, LILA))
b.append('<line x1="%d" y1="85" x2="%d" y2="65" stroke="%s" stroke-width="5"/>' % (c, c - 30, LILA))
b.append('<line x1="%d" y1="85" x2="%d" y2="105" stroke="%s" stroke-width="5"/>' % (c, c + 30, LILA))
b.append('<line x1="%d" y1="120" x2="%d" y2="150" stroke="%s" stroke-width="5"/>' % (c, c - 22, LILA))
b.append('<line x1="%d" y1="120" x2="%d" y2="150" stroke="%s" stroke-width="5"/>' % (c, c + 22, LILA))
b.append('<path d="M%d 165 q10 -12 20 0 M%d 175 q10 -12 20 0" fill="none" stroke="%s" stroke-width="2.5"/>' % (c - 40, c + 10, LILA))
# 3 tono: miembro que se flexiona y extiende
c = cx[2]
b.append('<polyline points="%d,140 %d,100 %d,60" fill="none" stroke="%s" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' % (c - 30, c, c + 10, VERDE))
b.append('<polyline points="%d,140 %d,100 %d,135" fill="none" stroke="#7fb59d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 12"/>' % (c - 30, c, c + 40))
b.append('<path d="M%d 170 q40 -20 70 0" fill="none" stroke="%s" stroke-width="3"/>' % (c - 35, VERDE))
# 4 reactividad: corazon + trazo con aceleracion
c = cx[3]
b.append('<path d="M%d 80 c-25 -30 -45 5 0 35 c45 -30 25 -65 0 -35 z" fill="#f48fb1" stroke="%s" stroke-width="2.5"/>' % (c, ROSA))
b.append('<polyline points="%d,165 %d,165 %d,165 %d,140 %d,165 %d,165 %d,165 %d,138 %d,165 %d,165" fill="none" stroke="%s" stroke-width="3"/>'
         % (c - 65, c - 40, c - 28, c - 18, c - 8, c + 5, c + 18, c + 30, c + 42, c + 65, ROSA))
# 5 liquido: bolsa con calibres
c = cx[4]
b.append('<rect x="%d" y="45" width="100" height="105" rx="10" fill="#d6eaf8" stroke="#5b9bd5" stroke-width="2"/>' % (c - 50))
b.append('<ellipse cx="%d" cy="105" rx="22" ry="26" fill="#f8bbd0" stroke="%s" stroke-width="2"/>' % (c - 10, ROSA))
b.append('<line x1="%d" y1="52" x2="%d" y2="95" stroke="%s" stroke-width="3"/>' % (c + 32, c + 32, NARANJA))
b.append('<line x1="%d" y1="52" x2="%d" y2="52" stroke="%s" stroke-width="3"/>' % (c + 25, c + 39, NARANJA))
b.append('<line x1="%d" y1="95" x2="%d" y2="95" stroke="%s" stroke-width="3"/>' % (c + 25, c + 39, NARANJA))
write('a2-bf-pbf.svg', svg(W, H, '\n'.join(b)))
MARKS['pbf'] = [pct(cx[i], 28, W, H) for i in range(5)]

# 4. Desaceleracion tardia
W, H = 800, 400
b = []
# paneles
b.append('<rect x="40" y="20" width="740" height="190" fill="#fdf2f7" stroke="#e8c4d4"/>')
b.append('<rect x="40" y="230" width="740" height="140" fill="#f4eefa" stroke="#d9c9ea"/>')
# FCF: base 100, desaceleracion tardia nadir en x=390 y=165
b.append('<path d="M50 100 L270 100 C330 100 340 110 360 140 C375 165 390 168 405 160 C440 135 460 105 500 100 L770 100" fill="none" stroke="%s" stroke-width="4"/>' % ROSA)
# contraccion: base 340, acme x=300 y=265
b.append('<path d="M50 345 L190 345 C230 345 260 290 300 262 C340 290 370 345 410 345 L770 345" fill="none" stroke="%s" stroke-width="4"/>' % LILA)
# lineas guia
b.append('<line x1="300" y1="25" x2="300" y2="365" stroke="%s" stroke-dasharray="6 6" stroke-width="2"/>' % VERDE)
b.append('<line x1="390" y1="25" x2="390" y2="365" stroke="%s" stroke-dasharray="6 6" stroke-width="2"/>' % NARANJA)
# corchete de retraso
b.append('<line x1="300" y1="215" x2="390" y2="215" stroke="%s" stroke-width="3"/>' % GRIS)
b.append('<polygon points="300,215 312,209 312,221" fill="%s"/>' % GRIS)
b.append('<polygon points="390,215 378,209 378,221" fill="%s"/>' % GRIS)
write('a2-bf-ptc.svg', svg(W, H, '\n'.join(b)))
MARKS['ptc'] = [pct(300, 262, W, H), pct(390, 166, W, H), pct(120, 100, W, H), pct(345, 215, W, H)]

if __name__ == '__main__':
    import json
    print(json.dumps(MARKS))
