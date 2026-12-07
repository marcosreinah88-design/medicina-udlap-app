# Esquemas propios (SVG, en español) para la guía de Dermatología (6º). Dibujados desde cero: no copian figuras de libros.
# Uso: python3 tools-s12/esquemas_s6.py        (escribe en tools-s12/img/dermatologia/)
# Los esquemas con marcadores (^^ en la guía) no llevan texto dentro: los nombres salen al tocar el marcador.
import math, os
HERE = os.path.dirname(os.path.abspath(__file__))
GID = 'dermatologia'
F = 'font-family="Helvetica,Arial,sans-serif"'
ROJO = '#b3261e'; VERDE = '#00573c'; NAR = '#f26b21'; AZUL = '#2b6cb0'; GRIS = '#555'
EPI = '#f3cfae'; DER = '#e6a98e'; DERP = '#efbfa6'; HIP = '#fbe9a8'

def svg(name, w, h, body):
    d = os.path.join(HERE, 'img', GID); os.makedirs(d, exist_ok=True)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {F}><rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>'
    open(os.path.join(d, name), 'w', encoding='utf-8').write(s)

def T(x, y, s, size=14, c='#222', anchor='middle', w='normal'):
    s = str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{c}" text-anchor="{anchor}" font-weight="{w}">{s}</text>'

def TL(x, y, lines, size=12, c='#333', anchor='middle', w='normal', lh=None):
    lh = lh or size * 1.3
    return ''.join(T(x, y + i * lh, l, size, c, anchor, w) for i, l in enumerate(lines))

def R(x, y, w, h, fill, stroke='none', sw=1, rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'

# ───────────── 1. Capas de la piel (sin texto: marcadores) ─────────────
def capas():
    b = []
    X0, X1 = 40, 640
    # epidermis (5 estratos)
    estratos = [(40, 62, '#fbe3cf'), (62, 80, '#f9d9bd'), (80, 102, '#f1c6a4'), (102, 140, '#ecb99a'), (140, 160, '#d9a07a')]
    for y0, y1, col in estratos:
        b.append(R(X0, y0, X1 - X0, y1 - y0, col))
    # queratinocitos del espinoso / basal (círculos)
    for i in range(16):
        b.append(f'<circle cx="{70+i*36}" cy="121" r="9" fill="none" stroke="#c98d6a" stroke-width="1.4"/>')
        b.append(f'<ellipse cx="{70+i*36}" cy="150" rx="7" ry="9" fill="none" stroke="#a9704c" stroke-width="1.4"/>')
    for i in range(14):
        b.append(f'<circle cx="{88+i*38}" cy="91" r="2.2" fill="#8a4b30"/><circle cx="{98+i*38}" cy="95" r="2.2" fill="#8a4b30"/>')
    # melanocito en la basal
    b.append('<path d="M300 154 q-8 -12 0 -14 q8 2 0 14z M300 148 l-14 -6 M300 148 l14 -6 M300 150 l0 -14" stroke="#4a2c1a" stroke-width="2" fill="#4a2c1a"/>')
    # dermis papilar con papilas (límite ondulado)
    papilas = 'M40 160 ' + ' '.join(f'q15 -22 30 0 q15 22 30 0' for _ in range(10)) + ' L640 160'
    pts = []
    x = 40
    path = f'M40 160'
    for i in range(10):
        path += f' q15 24 30 0 q15 -24 30 0'.replace('q15 24 30 0 q15 -24 30 0', 'q15 26 30 0 q15 -4 30 0') if False else ''
    # límite ondulado simple
    path = 'M40 160 ' + ' '.join(f'Q{40+i*30+15} {190 if i%2==0 else 150} {40+(i+1)*30} 160' for i in range(20))
    b.append(R(X0, 160, X1 - X0, 80, DERP))
    b.append(f'<path d="{path} L640 160 L40 160Z" fill="#d9a07a" opacity=".0"/>')
    b.append(R(X0, 240, X1 - X0, 110, DER))
    # fibras de colágeno reticular
    for i in range(7):
        b.append(f'<path d="M{50+i*85} {265+(i%3)*22} q30 -14 70 4" stroke="#fff3e6" stroke-width="3" fill="none" opacity=".8"/>')
        b.append(f'<path d="M{70+i*85} {315+(i%2)*18} q35 12 75 -4" stroke="#fff3e6" stroke-width="3" fill="none" opacity=".8"/>')
    # hipodermis
    b.append(R(X0, 350, X1 - X0, 100, HIP))
    for i in range(8):
        for j in range(2):
            b.append(f'<ellipse cx="{80+i*72+(j*30)}" cy="{385+j*38}" rx="27" ry="19" fill="#fff4c4" stroke="#e0b94a" stroke-width="2"/>')
    # límites
    b.append(f'<line x1="{X0}" y1="160" x2="{X1}" y2="160" stroke="#a9704c" stroke-width="1.5" stroke-dasharray="5 4"/>')
    # folículo piloso con tallo, glándula sebácea y sudorípara
    b.append('<path d="M470 40 L470 40 L478 40 L478 300 Q478 340 492 350 L458 350 Q470 340 470 300Z" fill="#6b4a36" opacity=".95"/>')
    b.append('<ellipse cx="474" cy="352" rx="22" ry="14" fill="#c7a17f" stroke="#6b4a36" stroke-width="2"/>')
    b.append('<ellipse cx="520" cy="250" rx="22" ry="26" fill="#fff0b3" stroke="#d6a900" stroke-width="2.5"/>')  # sebácea
    b.append('<path d="M498 250 Q490 255 478 252" stroke="#d6a900" stroke-width="3" fill="none"/>')
    # sudorípara: ovillo en dermis reticular/hipodermis + conducto hacia la superficie
    b.append('<path d="M150 40 Q142 80 156 110 Q170 150 150 190 Q135 225 152 262 Q160 285 150 310" stroke="#3b78b8" stroke-width="3.5" fill="none"/>')
    b.append('<path d="M150 310 q-22 6 -18 24 q4 18 26 14 q22 -4 18 -24 q-4 -16 -22 -12 q-14 6 -6 18 q8 10 18 2" stroke="#2b6cb0" stroke-width="5" fill="none"/>')
    # vaso sanguíneo (asa capilar en papila + vaso grande en reticular)
    b.append('<path d="M240 235 L240 185 Q246 170 252 185 L252 235" stroke="#c0392b" stroke-width="3" fill="none"/>')
    b.append('<circle cx="338" cy="300" r="16" fill="#d94a3d" stroke="#8e1f15" stroke-width="2.5"/><circle cx="338" cy="300" r="8" fill="#f3b0aa"/>')
    # corpúsculo de Meissner (papila) y de Pacini (hipodermis)
    b.append('<ellipse cx="360" cy="180" rx="10" ry="16" fill="#cfe9d0" stroke="#2f7d3b" stroke-width="2"/><path d="M352 176 h16 M352 182 h16 M353 188 h14" stroke="#2f7d3b" stroke-width="1.6"/>')
    b.append('<ellipse cx="580" cy="400" rx="20" ry="26" fill="#e3ddf3" stroke="#6b3fa0" stroke-width="2"/><ellipse cx="580" cy="400" rx="12" ry="17" fill="none" stroke="#6b3fa0" stroke-width="2"/><ellipse cx="580" cy="400" rx="5" ry="9" fill="none" stroke="#6b3fa0" stroke-width="2"/>')
    # nervio
    b.append('<path d="M580 374 L580 330 Q580 270 560 220 Q545 190 560 180" stroke="#caa400" stroke-width="2.6" fill="none"/>')
    # llaves laterales (epidermis / dermis / hipodermis)
    for y0, y1, c in ((40, 160, VERDE), (160, 350, NAR), (350, 450, '#b58900')):
        b.append(f'<path d="M30 {y0} Q20 {y0} 20 {y0+8} L20 {y1-8} Q20 {y1} 30 {y1}" stroke="{c}" stroke-width="3" fill="none"/>')
    svg('capas-piel.svg', 680, 470, ''.join(b))
# posiciones de marcadores (% del ancho, % del alto) sobre 680x470
CAPAS_PINS = {
 'corneo': (350 / 680 * 100, 51 / 470 * 100), 'lucido': (420 / 680 * 100, 71 / 470 * 100), 'granuloso': (420 / 680 * 100, 91 / 470 * 100),
 'espinoso': (200 / 680 * 100, 121 / 470 * 100), 'basal': (200 / 680 * 100, 152 / 470 * 100),
 'papilar': (130 / 680 * 100, 200 / 470 * 100), 'reticular': (260 / 680 * 100, 295 / 470 * 100), 'hipodermis': (380 / 680 * 100, 410 / 470 * 100),
 'pelo': (474 / 680 * 100, 200 / 470 * 100), 'sebacea': (520 / 680 * 100, 250 / 470 * 100), 'sudor': (150 / 680 * 100, 325 / 470 * 100),
 'meissner': (360 / 680 * 100, 180 / 470 * 100), 'pacini': (580 / 680 * 100, 400 / 470 * 100), 'melanocito': (300 / 680 * 100, 146 / 470 * 100),
}

# ───────────── paneles de lesiones (cortes de piel) ─────────────
def corte(x0, y0, w, h, lesion, titulo, lineas, sy_off=58):
    sy = y0 + sy_off
    b = [R(x0, y0, w, h, '#fff', '#d5d5d5', 1, 8)]
    b.append(R(x0 + 6, sy, w - 12, 12, EPI))
    b.append(R(x0 + 6, sy + 12, w - 12, 36, DER))
    b.append(R(x0 + 6, sy + 48, w - 12, 18, HIP))
    b.append(lesion(x0, sy, w))
    b.append(T(x0 + w / 2, y0 + h - 40 + 0, titulo, 14, VERDE, w='bold'))
    b.append(TL(x0 + w / 2, y0 + h - 25, lineas, 11, '#444', lh=13))
    return ''.join(b)

def L_macula(x, sy, w):
    return R(x + 40, sy, w - 80, 12, '#8d5a3a')
def L_papula(x, sy, w):
    cx = x + w / 2
    return (f'<path d="M{cx-22} {sy} Q{cx-20} {sy-24} {cx} {sy-24} Q{cx+20} {sy-24} {cx+22} {sy}Z" fill="#eaa088" stroke="#b35a45" stroke-width="1.5"/>'
            f'<ellipse cx="{cx}" cy="{sy+18}" rx="18" ry="8" fill="#d9786a" opacity=".7"/>')
def L_placa(x, sy, w):
    return (f'<path d="M{x+14} {sy} L{x+22} {sy-14} L{x+w-22} {sy-14} L{x+w-14} {sy}Z" fill="#eaa088" stroke="#b35a45" stroke-width="1.5"/>'
            f'<path d="M{x+26} {sy-14} l6 -4 l8 4 l8 -4 l8 4" stroke="#fff" stroke-width="1.5" fill="none" opacity=".9"/>')
def L_nodulo(x, sy, w):
    cx = x + w / 2
    return (f'<path d="M{cx-30} {sy} Q{cx-28} {sy-26} {cx} {sy-26} Q{cx+28} {sy-26} {cx+30} {sy}Z" fill="#eaa088" stroke="#b35a45" stroke-width="1.5"/>'
            f'<ellipse cx="{cx}" cy="{sy+24}" rx="30" ry="22" fill="#d9786a" stroke="#a8473a" stroke-width="1.5"/>')
def L_vesicula(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-14} {sy} Q{cx-14} {sy-20} {cx} {sy-20} Q{cx+14} {sy-20} {cx+14} {sy}Z" fill="#dff1fb" stroke="#4a90c2" stroke-width="1.8"/>'
def L_ampolla(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-34} {sy} Q{cx-34} {sy-40} {cx} {sy-40} Q{cx+34} {sy-40} {cx+34} {sy}Z" fill="#dff1fb" stroke="#4a90c2" stroke-width="1.8"/>'
def L_pustula(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-14} {sy} Q{cx-14} {sy-20} {cx} {sy-20} Q{cx+14} {sy-20} {cx+14} {sy}Z" fill="#f5e27a" stroke="#b58a00" stroke-width="1.8"/>'
def L_roncha(x, sy, w):
    return (f'<path d="M{x+16} {sy} Q{x+30} {sy-9} {x+w/2} {sy-9} Q{x+w-30} {sy-9} {x+w-16} {sy}Z" fill="#f9e0d4" stroke="#d9786a" stroke-width="2.2"/>'
            f'<ellipse cx="{x+w/2}" cy="{sy+22}" rx="{w/2-24}" ry="12" fill="#f6d4c8" opacity=".85"/>')

def primarias():
    W, H = 180, 190
    items = [
        (L_macula, 'Mácula / mancha', ['plana, solo cambia el color', '≤1 cm mácula · >1 cm parche']),
        (L_papula, 'Pápula', ['elevada, sólida', '≤1 cm']),
        (L_placa, 'Placa', ['elevada, de meseta', '>1 cm (pápulas confluentes)']),
        (L_nodulo, 'Nódulo', ['sólido, llega a dermis', 'profunda · >1 cm']),
        (L_vesicula, 'Vesícula', ['contenido líquido', '≤1 cm']),
        (L_ampolla, 'Ampolla / bula', ['contenido líquido', '>1 cm']),
        (L_pustula, 'Pústula', ['contenido purulento', 'generalmente ≤1 cm']),
        (L_roncha, 'Roncha / habón', ['edema dérmico, fugaz', 'desaparece en <24 h']),
    ]
    b = [T(400, 28, 'Lesiones elementales primarias (corte de piel)', 18, '#222', w='bold')]
    for i, (fn, t, ls) in enumerate(items):
        x = 15 + (i % 4) * (W + 8); y = 48 + (i // 4) * (H + 12)
        b.append(corte(x, y, W, H, fn, t, ls))
    b.append(T(400, 48 + 2 * (H + 12) + 10, 'Epidermis (rosa claro) · dermis (rosa) · hipodermis (amarillo)', 12, GRIS))
    svg('lesiones-primarias.svg', 800, 48 + 2 * (H + 12) + 24, ''.join(b))

def L_escama(x, sy, w):
    cx = x + w / 2
    return ''.join(f'<path d="M{cx-34+i*17} {sy} q4 -14 14 -12 q2 6 -2 12z" fill="#fff" stroke="#9a9a9a" stroke-width="1.4" transform="rotate({-14+i*9} {cx-27+i*17} {sy})"/>' for i in range(5))
def L_costra(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-30} {sy} Q{cx-26} {sy-18} {cx-8} {sy-16} Q{cx+10} {sy-22} {cx+30} {sy}Z" fill="#c98a2b" stroke="#8a5a14" stroke-width="1.6"/><path d="M{cx-14} {sy-12} l8 3 M{cx+4} {sy-14} l10 4" stroke="#7a4a0a" stroke-width="1.4"/>'
def L_erosion(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-26} {sy} L{cx-22} {sy+12} L{cx+22} {sy+12} L{cx+26} {sy}Z" fill="#fff" stroke="none"/><line x1="{cx-22}" y1="{sy+12}" x2="{cx+22}" y2="{sy+12}" stroke="#c0392b" stroke-width="2.5"/>'
def L_ulcera(x, sy, w):
    cx = x + w / 2
    return f'<path d="M{cx-28} {sy} L{cx-24} {sy+38} L{cx+24} {sy+38} L{cx+28} {sy}Z" fill="#fff" stroke="none"/><path d="M{cx-24} {sy+38} L{cx+24} {sy+38}" stroke="#c0392b" stroke-width="2.5"/><path d="M{cx-26} {sy+12} L{cx-24} {sy+38} M{cx+26} {sy+12} L{cx+24} {sy+38}" stroke="#b35a45" stroke-width="1.5"/>'
def L_liquen(x, sy, w):
    pts = ' '.join(f'L{x+16+i*13} {sy-7 if i%2 else sy+0}' for i in range(0, 11))
    return (R(x + 16, sy - 9, w - 32, 9, '#e2a98a', '#b35a45', 1.5) + f'<path d="M{x+16} {sy-5}{pts}" stroke="#8a4a38" stroke-width="1.4" fill="none"/>'
            + f'<path d="M{x+30} {sy-9} l0 -4 M{x+60} {sy-9} l0 -4 M{x+90} {sy-9} l0 -4 M{x+120} {sy-9} l0 -4" stroke="#8a4a38" stroke-width="1.4"/>')
def L_cicatriz(x, sy, w):
    cx = x + w / 2
    return (f'<rect x="{cx-26}" y="{sy+1}" width="52" height="11" fill="#f6efe6"/><rect x="{cx-22}" y="{sy+12}" width="44" height="30" fill="#f2e3d6" stroke="#cfa98c" stroke-width="1.4" stroke-dasharray="3 2"/>'
            f'<path d="M{cx-18} {sy+18} l36 4 M{cx-18} {sy+26} l36 -3 M{cx-18} {sy+34} l36 3" stroke="#fff" stroke-width="2"/>')

def secundarias():
    W, H = 180, 190
    items = [
        (L_escama, 'Escama', ['queratina que se desprende', 'psoriasis, tiña versicolor…']),
        (L_costra, 'Costra', ['suero, sangre o pus secos', 'melicérica = amarillenta']),
        (L_erosion, 'Erosión', ['pierde epidermis', 'no deja cicatriz']),
        (L_ulcera, 'Úlcera', ['pierde dermis o más', 'deja cicatriz']),
        (L_liquen, 'Liquenificación', ['epidermis gruesa, surcos', 'marcados · rascado crónico']),
        (L_cicatriz, 'Cicatriz', ['fibrosis que repara', 'sin anexos ni pliegues']),
    ]
    b = [T(400, 28, 'Lesiones elementales secundarias (corte de piel)', 18, '#222', w='bold')]
    for i, (fn, t, ls) in enumerate(items):
        x = 15 + (i % 4) * (W + 8) + (0 if i < 4 else (W + 8) // 2); y = 48 + (i // 4) * (H + 12)
        b.append(corte(x, y, W, H, fn, t, ls))
    svg('lesiones-secundarias.svg', 800, 48 + 2 * (H + 12) + 6, ''.join(b))

# ───────────── ABCDE del melanoma ─────────────
def abcde():
    b = [T(400, 28, 'Regla ABCDE: lunar benigno (arriba) frente a sospechoso de melanoma (abajo)', 17, '#222', w='bold')]
    cols = [('A', 'Asimetría'), ('B', 'Bordes'), ('C', 'Color'), ('D', 'Diámetro'), ('E', 'Evolución')]
    for i, (l, t) in enumerate(cols):
        cx = 80 + i * 160
        b.append(T(cx, 60, f'{l} · {t}', 15, VERDE, w='bold'))
    # fila benigna y = 130 ; fila melanoma y = 290
    skin = lambda cx, cy: f'<circle cx="{cx}" cy="{cy}" r="62" fill="#f3d8c2" stroke="#e0bfa6" stroke-width="1.5"/>'
    for i in range(5):
        cx = 80 + i * 160
        for cy in (140, 300):
            b.append(skin(cx, cy))
    # benignos
    b.append('<circle cx="80" cy="140" r="26" fill="#8a5a3c"/>')                                     # A simétrico
    b.append('<circle cx="240" cy="140" r="26" fill="#8a5a3c"/>')                                    # B borde liso
    b.append('<circle cx="400" cy="140" r="26" fill="#8a5a3c"/>')                                    # C un color
    b.append('<circle cx="560" cy="140" r="14" fill="#8a5a3c"/>')                                    # D pequeño
    b.append('<circle cx="720" cy="140" r="22" fill="#8a5a3c"/>')                                    # E estable
    b.append('<line x1="80" y1="110" x2="80" y2="170" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 3"/>')
    # melanomas
    b.append('<path d="M60 285 Q58 262 84 266 Q112 262 110 292 Q104 320 76 322 Q66 330 58 312Z" fill="#3a2418"/>')       # A asimétrico
    b.append('<path d="M240 300 l-18 -14 l8 -10 l-6 -14 l16 4 l10 -16 l12 12 l16 -4 l-2 18 l16 10 l-14 10 l4 16 l-18 -2 l-8 14 l-12 -10z" fill="#5a3a26"/>')  # B borde irregular
    b.append('<path d="M380 300 Q372 270 398 268 Q426 268 424 296 Q418 326 392 322Z" fill="#3a2418"/><path d="M398 268 Q426 268 424 290 Q408 286 398 268Z" fill="#b3261e"/><path d="M384 306 Q396 322 414 316 Q404 302 384 306Z" fill="#d9c9b0"/><path d="M386 284 q6 -6 12 0" stroke="#2b6cb0" stroke-width="5" fill="none"/>')  # C varios colores
    b.append('<circle cx="560" cy="300" r="40" fill="#4a2f1f"/><path d="M526 300 H594" stroke="#fff" stroke-width="1" stroke-dasharray="3 3"/>')
    b.append('<line x1="520" y1="352" x2="600" y2="352" stroke="#222" stroke-width="2"/><line x1="520" y1="347" x2="520" y2="357" stroke="#222" stroke-width="2"/><line x1="600" y1="347" x2="600" y2="357" stroke="#222" stroke-width="2"/>')
    b.append(T(560, 372, '>6 mm', 12, '#222'))
    b.append('<circle cx="720" cy="300" r="20" fill="#7a5238" opacity=".65"/><path d="M706 292 q14 -22 38 -8 q10 22 -12 34 q-24 6 -28 -14z" fill="#4a2f1f"/>')   # E cambió
    b.append(T(720, 372, 'crece, cambia, sangra', 11, '#222'))
    for i, cap in enumerate(['mitades iguales', 'bordes lisos', 'un solo tono', '≤6 mm', 'sin cambios']):
        b.append(T(80 + i * 160, 230, cap, 11, GRIS))
    for i, cap in enumerate(['mitades distintas', 'bordes irregulares', 'varios colores', '', '']):
        b.append(T(80 + i * 160, 392 if i not in (3, 4) else 392, cap, 11, ROJO) if i not in (3, 4) else '')
    svg('abcde-melanoma.svg', 800, 410, ''.join(b))

# ───────────── Lesión en diana (eritema multiforme) ─────────────
def diana():
    b = [T(400, 28, 'Lesión «en diana» (tiro al blanco)', 18, '#222', w='bold')]
    cx, cy = 190, 190
    b.append(f'<circle cx="{cx}" cy="{cy}" r="120" fill="#f3d8c2"/><circle cx="{cx}" cy="{cy}" r="100" fill="#d9534f"/><circle cx="{cx}" cy="{cy}" r="72" fill="#f7e6dc"/><circle cx="{cx}" cy="{cy}" r="46" fill="#c9302c"/><circle cx="{cx}" cy="{cy}" r="22" fill="#7a1c1a"/>')
    b.append(T(cx, 335, 'Típica: 3 zonas', 15, VERDE, w='bold'))
    for (tx, ty, lx, ly, s) in ((330, 120, 270, 130, 'Anillo eritematoso externo'), (330, 190, 262, 190, 'Anillo pálido / edematoso'), (330, 255, 232, 232, 'Centro: vesícula o necrosis')):
        b.append(f'<line x1="{lx}" y1="{ly}" x2="{tx}" y2="{ty}" stroke="#555" stroke-width="1.5"/>')
        b.append(T(tx + 8, ty + 4, s, 13, '#222', 'start'))
    cx2, cy2 = 590, 190
    b.append(f'<circle cx="{cx2}" cy="{cy2}" r="90" fill="#f3d8c2"/><circle cx="{cx2}" cy="{cy2}" r="72" fill="#e27a74"/><circle cx="{cx2}" cy="{cy2}" r="40" fill="#f2b8b2"/>')
    b.append(T(cx2, 335, 'Atípica: 2 zonas, bordes mal definidos', 14, '#7a4a0a', w='bold'))
    svg('diana-eritema-multiforme.svg', 800, 350, ''.join(b))

# ───────────── Ciclo del pelo ─────────────
def ciclo():
    b = [T(400, 28, 'Ciclo del pelo', 18, '#222', w='bold')]
    fases = [('Anágeno', 'crecimiento', '2–6 años · ~85–90 %', '#2f7d3b', 150, 150), ('Catágeno', 'regresión', '2–3 semanas · ~1 %', '#e0a800', 330, 110), ('Telógeno', 'reposo', '~3 meses · ~10–15 %', '#b3261e', 510, 90), ('Exógeno', 'caída', '(Fase extra) el pelo se suelta', GRIS, 690, 90)]
    for i, (n, d, t, c, cx, hgt) in enumerate(fases):
        cx = 100 + i * 200
        b.append(R(cx - 70, 55, 140, 190, '#fdf6ee', '#e3cfba', 1.5, 10))
        b.append(R(cx - 70, 100, 140, 10, EPI)); b.append(R(cx - 70, 110, 140, 60, DER))
        top = 100 - hgt * .35
        h2 = {0: 72, 1: 52, 2: 34, 3: 0}[i]
        if i != 3:
            b.append(f'<path d="M{cx-3} {100-h2*0.4} L{cx-3} {100+h2} L{cx+3} {100+h2} L{cx+3} {100-h2*0.4}Z" fill="#6b4a36"/>' if i == 0 else f'<rect x="{cx-3}" y="{110}" width="6" height="{h2}" fill="#6b4a36"/>')
            b.append(f'<ellipse cx="{cx}" cy="{110+h2+8}" rx="{14 if i==0 else 9}" ry="{10 if i==0 else 7}" fill="#c7a17f" stroke="#6b4a36" stroke-width="2"/>')
        else:
            b.append(f'<path d="M{cx+20} 40 q10 28 4 54" stroke="#6b4a36" stroke-width="3" fill="none"/><rect x="{cx-3}" y="110" width="6" height="30" fill="#6b4a36" opacity=".5"/>')
        b.append(T(cx, 268, n, 16, c, w='bold')); b.append(T(cx, 286, d, 13, '#222'))
        b.append(T(cx, 304, t, 11, GRIS))
    svg('ciclo-pelo.svg', 800, 320, ''.join(b))

if __name__ == '__main__':
    capas(); primarias(); secundarias(); abcde(); diana(); ciclo()
    print('esquemas de Dermatología escritos en tools-s12/img/dermatologia/')
    for k, (x, y) in CAPAS_PINS.items():
        print(f'  pin {k}: {x:.1f},{y:.1f}')
