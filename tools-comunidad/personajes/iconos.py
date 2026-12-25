"""Dibujos de las colecciones de la biblioteca: órganos con cara, con la misma luz y materiales que los animales."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from animales import *; from PIL import Image
SAL = sys.argv[1]; TMP = os.environ.get('TMPDIR', '/tmp'); T = 288
def cara(c, x, z, dx=.26, r=.15, iris='#5a3413', gesto='normal', boca_=True, rub='#ff6f7f'):
    """Ojos y sonrisa centrados en (x, z) de la superficie."""
    for s in (-1, 1):
        q, n = c.sup(x + s * dx, z); n = n * .4 + np.array((0, -1, .02), F) * .6; n /= np.linalg.norm(n); e = q - n * r * .16
        bola('ojo', e, (r * .93, r * .5, r * 1.08), 'ojo', '#1d120e', n)
        bola('b', e + np.array((-.32 * r, -r * .5, .42 * r), F), (r * .3, r * .1, r * .32), 'luz', n=n); bola('b', e + np.array((.34 * r, -r * .47, -.36 * r), F), (r * .13, r * .07, r * .13), 'luz', n=n)
    if boca_: linea(c, [(x + t * .13, z - .2 - .07 * (1 - t * t)) for t in np.linspace(-1, 1, 9)], [.012] + [.024] * 7 + [.012], '#4a1216')
    k = C(rub)
    def t(p, col):
        d = np.hypot(np.abs(p[:, 0] - x) - dx * 1.75, (p[:, 2] - z + .17) * 1.2); w = (paso(.13, .02, d) * .6 * (p[:, 1] < 0))[:, None]; return col * (1 - w) + k * w
    c.tinta(t)
def esofago():
    c = Cuerpo('humedo'); c.mas(curva([(-.2, 0, 1.7), (-.16, 0, 1.2), (.12, 0, .72), (.42, 0, .1), (.28, 0, -.55), (-.32, 0, -.78), (-.88, 0, -.42), (-1.12, 0, -.85)], [.2, .21, .46, .72, .7, .47, .29, .23]), '#ff9aa8')
    c.mas(toro((-.17, 0, 1.12), .2, .07), '#f0637a', .05, .03); c.mas(toro((-.86, 0, -.45), .25, .07, (0, 55, 0)), '#f0637a', .05, .03)
    cara(c, .38, .02); c.malla('m')
def intestino():
    P = [(-.62, 0, -1.02), (-.95, 0, -.75), (-.98, 0, 0), (-.9, 0, .85), (-.35, 0, .98), (.4, 0, .92), (.95, 0, .95), (1.0, 0, .1), (.92, 0, -.65), (.45, 0, -.98), (.1, 0, -1.0), (.08, 0, -1.4)]
    q, r = suaviza(P, [.25, .3, .3, .31, .29, .29, .31, .29, .27, .24, .2, .18], 8)
    c = Cuerpo('humedo'); c.mas(curva(q, [a * (1 + .13 * math.sin(i * 1.45)) for i, a in enumerate(r)], 0), '#ffb27a')
    d = Cuerpo('humedo'); d.mas(curva([(-.5, .02, .48), (.45, .02, .5), (.52, .02, .2), (-.45, .02, .16), (-.52, .02, -.14), (.45, .02, -.16), (.5, .02, -.46), (-.42, .02, -.5), (-.5, .02, -.72)], [.17] * 9, 8), '#ff8d9c')
    k = Cuerpo('humedo'); k.mas(elip((0, -.18, .05), (.62, .34, .5)), '#ffa9b4'); cara(k, 0, .12, .24, .14)
    for x in (c, d, k): x.malla('m')
def higado():
    c = Cuerpo('humedo'); c.mas(elip((-.42, 0, .22), (.98, .62, .86)), '#b8493c'); c.mas(elip((.45, 0, .5), (.9, .5, .5), (0, -8, 0)), '#b8493c', .3); c.menos(elip((.55, 0, -.6), (1.0, 1.4, .55), (0, -14, 0)), None, .16)
    def t(p, col): w = (paso(.05, .0, np.abs(p[:, 0] - .28 - .1 * p[:, 2])) * .55)[:, None]; return col * (1 - w) + C('#8c2f27') * w
    c.tinta(t); cara(c, -.42, .3, .28, .165, rub='#ff8f7a'); c.malla('m')
    v = Cuerpo('humedo'); v.mas(cono((-.1, .02, -.42), (-.28, -.12, -.95), .14, .3), '#63bf6b'); v.malla('v')
def via():
    c = Cuerpo('humedo'); c.mas(cono((.1, 0, .55), (-.18, 0, -.55), .34, .82), '#7fd36f', .2); c.mas(curva([(.1, 0, .55), (.3, 0, .98), (.05, 0, 1.18), (.42, 0, 1.36)], [.3, .2, .17, .15]), '#5fbd5c', .16)
    c.mas(curva([(.95, .05, 1.75), (.62, .05, 1.45), (.8, .05, .6), (1.0, .05, -.4), (.85, .05, -1.3)], [.15, .17, .17, .17, .17]), '#f2c14d', .1, .05); c.mas(cono((.42, .05, 1.36), (.72, .05, 1.2), .15, .16), '#8fc456', .08)
    cara(c, -.16, -.4, .29, .165, rub='#ff9d6b'); c.malla('m')
def cancer():
    c = Cuerpo('humedo'); c.mas(elip((-.15, .1, .3), .84), '#ff7ea6'); G = (1 + 5 ** .5) / 2
    for i in range(26):
        z = 1 - 2 * (i + .5) / 26; a = 2 * math.pi * i / G; r = math.sqrt(1 - z * z); u = np.array((r * math.cos(a), r * math.sin(a), z))
        if u[1] < -.62: continue
        c.mas(elip(np.array((-.15, .1, .3)) + u * .86, .2 + .05 * math.sin(i * 2.3)), '#f2578a', .1)
    cara(c, -.15, .32, .28, .17); c.malla('m')
    l = Cuerpo('plastico'); l.mas(toro((.12, -1.02, -.02), .78, .1, (90, 0, 0)), '#ffd257'); l.malla('l')
    m = Cuerpo('plastico'); m.mas(cono((.72, -1.02, -.62), (1.18, -1.05, -1.12), .12, .17), '#6b4bd1'); m.malla('k')
    bola('v', (.12, -1.02, -.02), (.76, .04, .76), 'vidrio')
def mezcla():
    R1 = (8, 0, -24); M = giro(*R1); b = np.array((0, .1, .05), F); c = Cuerpo('plastico'); c.mas(caja(b, (.98, .98, .98), .3, R1), '#fff6e6'); c.malla('m')
    col = ['#f26b21', '#1f8fd6', '#d93a78', '#0c9a6b']
    for i, (x, z) in enumerate([(-.55, .55), (.55, .55), (-.55, -.55), (.55, -.55)]): bola('p', b + M @ np.array((x, -.97, z)), (.15, .05, .15), 'plastico', col[i], n=M @ np.array((0, -1., 0)))
    for i, (y, z) in enumerate([(-.5, .5), (.0, .0), (.5, -.5)]): bola('p', b + M @ np.array((-.97, y, z)), (.15, .05, .15), 'plastico', col[i], n=M @ np.array((-1., 0, 0)))
    bola('p', b + M @ np.array((0, 0, .97)), (.2, .2, .05), 'plastico', '#f26b21')
    n = M @ np.array((0, -1., 0)); e = b + M @ np.array((0, -.98, .08))
    for s in (-1, 1):
        q = e + M @ np.array((s * .24, 0, 0)); bola('o', q, (.15, .08, .18), 'ojo', '#1d120e', n); bola('b', q + np.array((-.05, -.085, .07)), (.05, .02, .055), 'luz', n=n)
    tubo('s', [e + M @ np.array((t * .15, -.005, -.27 - .07 * (1 - t * t))) for t in np.linspace(-1, 1, 7)], .025, '#4a1216')
for f in [globals()[x] for x in sys.argv[2].split(',')]:
    limpia(); escena(T, 48); f(); r = f'{TMP}/i_{f.__name__}.png'; toma(r)
    im = Image.open(r).convert('RGBA'); im.save(f'{SAL}/i-{f.__name__}.webp', 'WEBP', quality=88, method=6)
