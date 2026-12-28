# Esquemas propios del grupo d de Obstetricia (hemorragias, RPM, pretérmino, diabetes, cáncer)
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'obstetricia')
os.makedirs(OUT, exist_ok=True)
ROSA, LILA, VERDE, NAR = '#c2185b', '#7b4ea3', '#00573c', '#f26b21'
FONT = 'font-family="Helvetica,Arial,sans-serif"'

def save(name, w, h, body):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
           f'<rect width="{w}" height="{h}" fill="#ffffff"/>{body}</svg>')
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(svg)


def feto(cx, cy, hx, hy, ang=0):
    """Feto reconocible: cabeza + cuerpo + brazos y piernas. Cabeza en (hx,hy)."""
    k = 1 if hy < cy else -1   # piernas del lado opuesto a la cabeza
    return (f'<g stroke="{NAR}" stroke-width="2" fill="#ffd9b8" stroke-linejoin="round">'
            f'<path d="M{cx-14},{cy+k*40} q-22,{k*30} 6,{k*44} M{cx+14},{cy+k*40} q22,{k*30} -6,{k*46}" fill="none" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M{cx-22},{cy-k*24} q-18,{-k*14} -4,{-k*32} M{cx+22},{cy-k*24} q18,{-k*14} 4,{-k*32}" fill="none" stroke-width="7" stroke-linecap="round"/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="32" ry="46"/>'
            f'<rect x="{(cx+hx)/2-7}" y="{min(cy,hy)}" width="14" height="{abs(hy-cy)}" stroke="none"/>'
            f'<circle cx="{hx}" cy="{hy}" r="21"/></g>')

# 1. Placenta previa total (sin etiquetas: marcadores en la guía)
save('d1-placenta-previa.svg', 400, 320, f'''
<path d="M200,20 C310,20 330,120 300,190 C285,225 250,235 245,262 L155,262 C150,235 115,225 100,190 C70,120 90,20 200,20 Z" fill="#fdf0f6" stroke="{LILA}" stroke-width="5"/>
<path d="M200,30 C295,30 312,120 286,184 C272,214 240,226 236,250 L164,250 C160,226 128,214 114,184 C88,120 105,30 200,30 Z" fill="#fff" stroke="{LILA}" stroke-width="2" opacity=".9"/>
<ellipse cx="200" cy="105" rx="62" ry="38" fill="#fde7f0" stroke="{ROSA}" stroke-width="1.5" opacity=".0"/>
{feto(200, 90, 200, 190)}
<path d="M118,196 C140,232 260,232 282,196 L282,214 C258,252 142,252 118,214 Z" fill="#e0679a" stroke="{ROSA}" stroke-width="3"/>
<path d="M200,222 L200,262" stroke="{ROSA}" stroke-width="2" stroke-dasharray="4 3"/>
<rect x="186" y="250" width="28" height="60" fill="#fff" stroke="{LILA}" stroke-width="4"/>
<rect x="190" y="252" width="20" height="56" fill="#f3e5f5"/>
<path d="M190,246 L210,246" stroke="{VERDE}" stroke-width="4" stroke-linecap="round"/>
''')

# 2. DPPNI con hematoma retroplacentario
save('d1-dppni.svg', 400, 300, f'''
<ellipse cx="200" cy="150" rx="140" ry="120" fill="#fdf0f6" stroke="{LILA}" stroke-width="5"/>
<ellipse cx="200" cy="150" rx="120" ry="100" fill="#ffffff" stroke="{LILA}" stroke-width="2"/>
<ellipse cx="86" cy="150" rx="8" ry="38" fill="#b71c1c"/>
<ellipse cx="102" cy="150" rx="15" ry="56" fill="#e0679a" stroke="{ROSA}" stroke-width="2"/>
<path d="M115,152 C145,150 175,185 214,170" fill="none" stroke="{VERDE}" stroke-width="4" stroke-linecap="round"/>
{feto(245, 140, 245, 70)}
''')

# 3. Capas de las membranas ovulares (de la cavidad a la madre)
save('d2-membranas.svg', 400, 300, f'''
<rect x="0" y="0" width="400" height="70" fill="#e3f2fd"/>
<circle cx="70" cy="35" r="5" fill="#bbdefb"/><circle cx="160" cy="22" r="4" fill="#bbdefb"/><circle cx="300" cy="40" r="6" fill="#bbdefb"/>
<rect x="0" y="70" width="400" height="30" fill="#b3e5fc" stroke="{LILA}" stroke-width="1.5"/>
<rect x="0" y="100" width="400" height="30" fill="#f3e5f5" stroke="{LILA}" stroke-width="1.5"/>
<path d="M0,112 Q50,100 100,112 T200,112 T300,112 T400,112" fill="none" stroke="{LILA}" stroke-width="1.5"/>
<rect x="0" y="130" width="400" height="35" fill="#f8bbd0" stroke="{ROSA}" stroke-width="1.5"/>
<rect x="0" y="165" width="400" height="95" fill="#ffe0b2" stroke="{NAR}" stroke-width="1.5"/>
<circle cx="60" cy="205" r="9" fill="#ffcc80"/><circle cx="150" cy="225" r="11" fill="#ffcc80"/><circle cx="250" cy="200" r="8" fill="#ffcc80"/><circle cx="340" cy="228" r="10" fill="#ffcc80"/>
<rect x="0" y="260" width="400" height="40" fill="#fce4ec" stroke="{ROSA}" stroke-width="1.5"/>
''')

# 4. Línea del tiempo de edad gestacional (con etiquetas, sin marcadores)
x0, ppw = 30, 540 / 28.0
def X(w): return x0 + (w - 16) * ppw
bands = [(16, 20, '#e0e0e0', 'Aborto', '#444'), (20, 28, '#c2185b', 'Extremo', '#fff'), (28, 32, '#7b4ea3', 'Moderado', '#fff'),
         (32, 37, '#f26b21', 'Pretérmino tardío', '#fff'), (37, 42, '#00573c', 'Término', '#fff'), (42, 44, '#9e9e9e', 'Post', '#fff')]
b = ''
for a, z, c, t, tc in bands:
    b += f'<rect x="{X(a):.1f}" y="60" width="{X(z)-X(a):.1f}" height="48" fill="{c}" stroke="#fff" stroke-width="2"/>'
    b += f'<text x="{(X(a)+X(z))/2:.1f}" y="89" text-anchor="middle" {FONT} font-size="11" font-weight="bold" fill="{tc}">{t}</text>'
for w in (16, 20, 28, 32, 37, 42, 44):
    b += f'<line x1="{X(w):.1f}" y1="108" x2="{X(w):.1f}" y2="118" stroke="#555"/><text x="{X(w):.1f}" y="134" text-anchor="middle" {FONT} font-size="12" fill="#333">{w}</text>'
b += f'<text x="300" y="30" text-anchor="middle" {FONT} font-size="14" font-weight="bold" fill="{ROSA}">Semanas de gestación</text>'
b += f'<text x="300" y="165" text-anchor="middle" {FONT} font-size="11" fill="#555">Viabilidad en discusión alrededor de las 24 semanas</text>'
save('d3-edad-gestacional.svg', 600, 180, b)

# 5. Perfil de acción de insulinas (diagrama de barras tipo Gantt)
def hx(h): return 110 + h * 18
rows = [('Lispro / Aspart', 0.25, 4.5, 1.5, ROSA), ('Regular', 0.5, 7, 3, LILA), ('NPH', 2, 15.5, 6, NAR), ('Glargina', 1, 24, None, VERDE)]
b = f'<text x="300" y="26" text-anchor="middle" {FONT} font-size="14" font-weight="bold" fill="{VERDE}">Duración aproximada de acción (horas)</text>'
for i, (n, s, e, p, c) in enumerate(rows):
    y = 55 + i * 42
    b += f'<text x="102" y="{y+17}" text-anchor="end" {FONT} font-size="12" fill="#333">{n}</text>'
    b += f'<rect x="{hx(s):.1f}" y="{y}" width="{hx(e)-hx(s):.1f}" height="24" rx="5" fill="{c}" opacity=".75"/>'
    if p:
        b += f'<circle cx="{hx(p):.1f}" cy="{y+12}" r="7" fill="#fff" stroke="{c}" stroke-width="3"/>'
for h in range(0, 25, 4):
    b += f'<line x1="{hx(h)}" y1="45" x2="{hx(h)}" y2="222" stroke="#ddd"/><text x="{hx(h)}" y="240" text-anchor="middle" {FONT} font-size="11" fill="#555">{h}</text>'
b += f'<text x="300" y="256" text-anchor="middle" {FONT} font-size="10" fill="#777">Círculo = pico de acción; la glargina no tiene pico</text>'
save('d4-insulinas.svg', 560, 266, b)

# 6. Escala de radiación fetal
def rx(c): return 150 + c * 18
b = f'<text x="375" y="24" text-anchor="middle" {FONT} font-size="14" font-weight="bold" fill="{ROSA}">Dosis fetal (cGy)</text>'
b += f'<rect x="{rx(0)}" y="40" width="{rx(5)-rx(0)}" height="22" fill="#a5d6a7"/><rect x="{rx(5)}" y="40" width="{rx(10)-rx(5)}" height="22" fill="#fff59d"/>'
b += f'<rect x="{rx(10)}" y="40" width="{rx(20)-rx(10)}" height="22" fill="#ffab91"/><rect x="{rx(20)}" y="40" width="{rx(25)-rx(20)}" height="22" fill="#ef9a9a"/>'
b += f'<text x="{(rx(0)+rx(5))/2}" y="55" text-anchor="middle" {FONT} font-size="10" fill="#1b5e20">aceptable (5)</text>'
b += f'<text x="{(rx(10)+rx(20))/2}" y="55" text-anchor="middle" {FONT} font-size="10" fill="#bf360c">umbral de daño 10-20</text>'
for c in range(0, 26, 5):
    b += f'<text x="{rx(c)}" y="78" text-anchor="middle" {FONT} font-size="10" fill="#555">{c}</text>'
items = [('Rx de tórax', 0, 0.2), ('Mastografía', 0.01, 0.04), ('Rx abdominal', 0.15, 0.26), ('TC de abdomen', 0.8, 3), ('TC de pelvis', 2.5, 8.9)]
for i, (n, lo, hi) in enumerate(items):
    y = 95 + i * 28
    w = max(rx(hi) - rx(lo), 5)
    b += f'<rect x="{rx(lo):.1f}" y="{y}" width="{w:.1f}" height="16" rx="4" fill="{LILA}" opacity=".8"/>'
    b += f'<text x="{rx(0)-10}" y="{y+12}" text-anchor="end" {FONT} font-size="11" fill="#333">{n}</text>'
b += f'<line x1="{rx(5)}" y1="36" x2="{rx(5)}" y2="240" stroke="{VERDE}" stroke-dasharray="4 3"/><line x1="{rx(10)}" y1="36" x2="{rx(10)}" y2="240" stroke="{NAR}" stroke-dasharray="4 3"/>'
save('d5-radiacion.svg', 640, 250, b)
