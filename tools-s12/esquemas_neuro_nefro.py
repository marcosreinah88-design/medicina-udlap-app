# Esquemas propios (SVG, en español) de las guías de Neurología y Nefrología (6º). Dibujados desde cero.
# Uso: python3 tools-s12/esquemas_neuro_nefro.py    (escribe en tools-s12/img/neurologia/ e img/nefrologia/)
# Los que llevan marcadores (^^ en la guía) no tienen texto dentro: los nombres salen al tocar el marcador.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
F = 'font-family="Helvetica,Arial,sans-serif"'
AZ = '#3b4a9e'; NAR = '#e0621c'; GR = '#555'; TEAL = '#0f7c86'; ROJO = '#b3261e'

def svg(gid, name, w, h, body):
    d = os.path.join(HERE, 'img', gid); os.makedirs(d, exist_ok=True)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {F}><rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>'
    open(os.path.join(d, name), 'w', encoding='utf-8').write(s)

def T(x, y, s, size=14, c='#222', a='middle', w='normal'):
    s = str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" text-anchor="{a}" font-weight="{w}">{s}</text>'

def P(d, c, sw=6, fill='none', extra=''):
    return f'<path d="{d}" stroke="{c}" stroke-width="{sw}" fill="{fill}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

# ── Neurología 1: vía visual (con marcadores) ──
def via():
    b = '<path d="M300 20C470 20 560 150 560 290S450 505 300 505 40 430 40 290 130 20 300 20Z" fill="#f4f1fa" stroke="#d9d3ea" stroke-width="2"/>'
    for x in (150, 450):
        b += f'<circle cx="{x}" cy="62" r="34" fill="#fff" stroke="#8a86a5" stroke-width="3"/><circle cx="{x}" cy="38" r="9" fill="#8a86a5"/>'
    # fibras temporales (no se cruzan) y nasales (se cruzan); color = lado del cerebro al que llegan
    I, D = '#3b4a9e', '#e0621c'
    b += P('M136 92C160 150 250 170 282 200C262 236 220 262 196 292', I) + P('M464 92C440 150 350 170 318 200C338 236 380 262 404 292', D)
    b += P('M164 92C190 140 270 165 300 192C330 226 372 258 394 292', D) + P('M436 92C410 140 330 165 300 192C270 226 228 258 206 292', I)
    b += f'<ellipse cx="200" cy="298" rx="20" ry="13" fill="{I}"/><ellipse cx="400" cy="298" rx="20" ry="13" fill="{D}"/>'
    b += P('M196 310C200 370 236 420 268 452', I, 5) + P('M404 310C400 370 364 420 332 452', D, 5)
    b += P('M184 306C110 300 96 372 160 402C206 424 240 440 262 462', I, 5) + P('M416 306C490 300 504 372 440 402C394 424 360 440 338 462', D, 5)
    b += f'<path d="M246 446q26 -10 46 6v42q-34 4-58-20z" fill="{I}" opacity=".85"/><path d="M354 446q-26 -10-46 6v42q34 4 58-20z" fill="{D}" opacity=".85"/>'
    svg('neurologia', 'via-visual.svg', 600, 520, b)

# ── Neurología 2: síndromes medulares ──
def medula():
    b = ''
    casos = [('Posterior', 'vibración y posición'), ('Anterior', 'fuerza, dolor y temperatura'), ('Central', 'dolor y temperatura «en capa»'), ('Hemisección', 'Brown-Séquard')]
    for i, (n, s) in enumerate(casos):
        cx, cy = 165 + (i % 2) * 320, 130 + (i // 2) * 270
        cid = f'c{i}'
        b += f'<clipPath id="{cid}"><ellipse cx="{cx}" cy="{cy}" rx="118" ry="84"/></clipPath>'
        b += f'<ellipse cx="{cx}" cy="{cy}" rx="118" ry="84" fill="#f1eef8" stroke="#8a86a5" stroke-width="2.5"/>'
        g = f'<g clip-path="url(#{cid})" fill="{NAR}" opacity=".62">'
        if i == 0: g += f'<path d="M{cx} {cy-6}L{cx-46} {cy-90}H{cx+46}Z"/>'
        if i == 1: g += f'<path d="M{cx-130} {cy-18}H{cx-34}V{cy-4}H{cx+34}V{cy-18}H{cx+130}V{cy+90}H{cx-130}Z"/>'
        if i == 2: g += f'<ellipse cx="{cx}" cy="{cy}" rx="44" ry="27"/>'
        if i == 3: g += f'<rect x="{cx}" y="{cy-90}" width="130" height="180"/>'
        b += g + '</g>'
        # sustancia gris en H
        b += f'<path d="M{cx-50} {cy-52}q16 26 22 42h56q6 -16 22 -42q14 22 -4 50q26 20 10 46q-22 12 -34 -30h-44q-12 42 -34 30q-16 -26 10 -46q-18 -28 -4 -50z" fill="#b9b3cc" fill-opacity=".75" stroke="#7d7899" stroke-width="1.5"/>'
        b += f'<path d="M{cx} {cy-84}V{cy-14}" stroke="#7d7899" stroke-width="1.5"/><circle cx="{cx}" cy="{cy}" r="4" fill="#fff" stroke="#7d7899"/>'
        b += T(cx, cy + 112, n, 18, '#22264a', w='bold') + T(cx, cy + 132, s, 13.5, GR)
    b += T(325, 22, 'Arriba = posterior', 12.5, GR)
    svg('neurologia', 'sindromes-medulares.svg', 650, 545, b)

# ── Neurología 3: niveles del tallo ──
def tallo():
    N = [('Hemisferios y diencéfalo', '#e6e2f4', 'pequeñas, reactivas', 'decorticación', 'Cheyne-Stokes', 5),
         ('Mesencéfalo', '#d3d8f0', 'medias, fijas', 'descerebración', 'hiperventilación', 11),
         ('Puente', '#f7dcc8', 'puntiformes', 'descerebración o flacidez', 'apnéustica', 2),
         ('Bulbo', '#f5cbc4', 'sin respuesta', 'flacidez', 'atáxica (Biot)', 11)]
    b = T(395, 26, 'Pupilas', 14, GR, w='bold') + T(560, 26, 'Postura y respiración', 14, GR, w='bold')
    formas = ['M60 60q100 -30 200 0q34 50 -40 80h-120q-74 -30 -40 -80z', 'M108 150h104l-12 62h-80z', 'M102 222h116q22 40 -4 76h-108q-26 -36 -4 -76z', 'M122 308h76l-14 88h-48z']
    ys = [100, 182, 262, 352]
    for (n, c, p, po, r, rad), f, y in zip(N, formas, ys):
        b += f'<path d="{f}" fill="{c}" stroke="#8a86a5" stroke-width="2"/>'
        b += T(160, y + 5, n, 13.5, '#22264a', w='bold')
        for x in (372, 418):
            b += f'<circle cx="{x}" cy="{y-10}" r="16" fill="#cfe0ea" stroke="#6b7f8c" stroke-width="1.5"/><circle cx="{x}" cy="{y-10}" r="{rad}" fill="#1b1b1b"/>'
        b += T(395, y + 24, p, 12.5, '#333') + T(560, y - 6, po, 14, '#222') + T(560, y + 14, r, 14, NAR, w='bold')
        b += f'<path d="M320 {y+38}H680" stroke="#e5e2ee"/>' if n != 'Bulbo' else ''
    svg('neurologia', 'niveles-tallo.svg', 700, 415, b)

# ── Nefrología 1: nefrona (con marcadores) ──
def nefrona():
    b = '<rect x="0" y="0" width="660" height="235" fill="#e9f5f5"/><rect x="0" y="235" width="660" height="265" fill="#f8efe6"/>'
    b += T(16, 24, 'Corteza', 13, GR, 'start') + T(16, 258, 'Médula', 13, GR, 'start')
    b += '<circle cx="120" cy="115" r="44" fill="#fff" stroke="#0f7c86" stroke-width="7"/>'
    b += P('M96 100q12 -22 24 0t24 0M94 122q13 22 26 0t26 0', ROJO, 5) + P('M60 78L96 98M60 150L94 124', ROJO, 6)
    b += P('M163 115q26 -46 50 -10t44 -8t34 34q-6 30 -34 20t-12 40q8 14 8 44', TEAL, 13)
    b += P('M253 235V430q0 34 30 34t30 -34V330', '#69b3ba', 7) + P('M313 330V200q0 -40 34 -46', '#0b5a62', 13)
    b += P('M347 154q26 -52 48 -14t46 -4t40 24', '#d98a2b', 12) + P('M481 160q34 6 34 44V480', '#8c4fa0', 15)
    svg('nefrologia', 'nefrona.svg', 660, 500, b)

# ── Nefrología 2: ECG en potasio ──
def ecg():
    import math
    def g(x, m, s): return math.exp(-((x - m) ** 2) / (2 * s * s))
    def tr(x0, y0, w, fn, c):
        d = ''.join(f'{"L" if i else "M"}{x0+i*w/160:.1f} {y0-fn(i/160):.1f}' for i in range(161))
        return P(d, c, 2.6)
    qrs = lambda x, k=1, w=1: -8*g(x, .335, .012*w) + 62*k*g(x, .37, .014*w) - 16*g(x, .405, .013*w)
    L = [('K bajo (<3)', 'T aplanada, onda U', lambda x: 7*g(x, .18, .035) + qrs(x) - 5*g(x, .5, .05) + 5*g(x, .62, .05) + 16*g(x, .78, .045), '#2f6db0'),
         ('Normal', '', lambda x: 8*g(x, .18, .035) + qrs(x) + 17*g(x, .66, .055), '#1f7a45'),
         ('K alto (>6)', 'T picuda, P baja', lambda x: 3*g(x, .16, .035) + qrs(x, .9, 1.2) + 52*g(x, .64, .032), NAR),
         ('Muy alto (>8)', 'QRS ancho, sinusoidal', lambda x: 38*math.sin((x*2.0-.22)*2*math.pi), ROJO)]
    b = ''
    for i, (n, s, fn, c) in enumerate(L):
        x = 14 + i * 172
        b += f'<rect x="{x}" y="12" width="160" height="170" rx="10" fill="#fffaf6" stroke="#eadfd6"/>'
        for k in range(1, 8): b += f'<path d="M{x+k*20} 12V182M{x} {12+k*21}H{x+160}" stroke="#f3e3d8" stroke-width="1"/>'
        b += tr(x + 4, 118, 152, fn, c) + T(x + 80, 206, n, 15, c, w='bold') + T(x + 80, 226, s, 12.5, GR)
    svg('nefrologia', 'ecg-potasio.svg', 702, 240, b)

via(); medula(); tallo(); nefrona(); ecg()
print('esquemas listos')
