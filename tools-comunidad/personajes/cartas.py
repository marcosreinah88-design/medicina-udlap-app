"""Cartas del reto (maldades, escudo y doble) con la misma luz y materiales que los animales."""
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

def niebla():
    c = Cuerpo('humedo'); c.mas(elip((0, 0, .1), (.72, .6, .72)), '#dfe6ff')
    for x, z, r in [(-.72, -.18, .5), (.74, -.12, .52), (-.42, .55, .46), (.38, .62, .5), (-.05, -.42, .5), (1.12, -.36, .28), (-1.12, -.4, .3)]: c.mas(elip((x, .05, z), (r, r * .9, r)), '#cdd8ff', .14)
    cara(c, 0, .12, .27, .16, rub='#9fb0ff'); c.malla('m')
    for i, (x, z) in enumerate([(-.7, -1.02), (.1, -1.1), (.75, -1.0)]): tubo('v' + str(i), [(x + t * .28, 0, z + .05 * math.sin(t * 5)) for t in np.linspace(-1, 1, 9)], .06, '#a9b9f5', 'plastico')
def hielo():
    R1 = (8, 0, -20); c = Cuerpo('humedo'); c.mas(caja((0, .1, -.08), (.9, .9, .9), .2, R1), '#7fd0f5'); 
    c.mas(elip((-.05, .02, .84), (.98, .9, .22)), '#ffffff', .12); c.mas(elip((-.5, -.62, .66), (.2, .2, .34)), '#ffffff', .1); c.mas(elip((.42, -.75, .7), (.17, .17, .26)), '#ffffff', .1)
    cara(c, -.02, .0, .27, .16, rub='#5aa9ff'); c.malla('m')
def tinta():
    c = Cuerpo('humedo'); c.mas(elip((0, 0, .38), (.86, .78, .82)), '#7a54e0')
    for i, a in enumerate([-1.15, -.72, -.25, .25, .72, 1.15]):
        c.mas(curva([(a * .55, -.1, -.1), (a * .9, -.22, -.62), (a * 1.05, -.2, -.98), (a * 1.32, -.22, -.95 + .08 * (i % 2))], [.27, .2, .15, .1]), '#6a45d0', .12)
    cara(c, 0, .3, .29, .17, rub='#ff7fb0'); c.malla('m')
    for i, (x, z, r) in enumerate([(-1.12, .9, .17), (1.15, 1.02, .22), (1.3, .5, .1), (-1.3, .45, .09)]): bola('g' + str(i), (x, -.2, z), (r, r, r * 1.05), 'ojo', '#241a4d')
def revoltijo():
    c = Cuerpo('humedo')
    for i, (z, R, r) in enumerate([(1.0, .95, .2), (.62, .82, .21), (.22, .68, .21), (-.18, .52, .2), (-.55, .36, .18), (-.88, .2, .15), (-1.15, .08, .1)]):
        c.mas(elip((.1 * math.sin(i * 1.7), 0, z), (R + r * .4, (R + r * .4) * .8, r * 1.12)), ['#2fc6b4', '#48d9c6'][i % 2], .07)
    c.mas(elip((0, -.12, .4), (.66, .6, .4)), '#48d9c6', .1); cara(c, .02, .44, .27, .16, rub='#ff9d7a'); c.malla('m')
    bola('h', (1.28, -.2, .25), (.16, .05, .1), 'plastico', '#ffd257', rot=(0, 40, 0)); bola('h2', (-1.2, -.2, -.2), (.15, .05, .1), 'plastico', '#ff8d5c', rot=(0, -30, 0)); bola('h3', (.95, -.2, -.85), (.12, .05, .08), 'plastico', '#7fd36f', rot=(0, 20, 0))
def escudo():
    f = [(0, 1.12), (.4, .98), (.95, .86), (.95, .1), (.8, -.42), (.45, -.86), (0, -1.15)]; p = f + [(-x, z) for x, z in f[1:-1]][::-1]
    g = Cuerpo('metal' if False else 'plastico'); g.mas(extru(p, (0, .16, 0), .16, .12), '#ffc93f'); g.malla('g')
    c = Cuerpo('humedo'); c.mas(inter(extru([(x * .82, z * .82) for x, z in p], (0, 0, 0), .3, .16), elip((0, .5, 0), (1.5, .86, 1.7))), '#26a86b'); cara(c, 0, .14, .28, .165, rub='#ff9d7a'); c.malla('m')
def doble():
    g = Cuerpo('plastico'); g.mas(disco((0, .1, 0), 1.18, .16, .12, (90, 0, 0)), '#f7b21c'); g.malla('g')
    c = Cuerpo('plastico'); c.mas(disco((0, .0, 0), .95, .16, .08, (90, 0, 0)), '#ffd75a'); c.malla('m')
    y = -.2
    tubo('x', [(-.62, y, .22), (-.18, y, -.28)], .1, '#8a4b00', 'plastico'); tubo('x2', [(-.18, y, .22), (-.62, y, -.28)], .1, '#8a4b00', 'plastico')
    tubo('d', [(.1, y, .28), (.2, y, .48), (.42, y, .52), (.6, y, .36), (.52, y, .1), (.28, y, -.16), (.1, y, -.42), (.36, y, -.42), (.64, y, -.42)], .1, '#8a4b00', 'plastico')
for f in [globals()[x] for x in sys.argv[2].split(',')]:
    limpia(); escena(T, 48); f(); r = f'{TMP}/c_{f.__name__}.png'; toma(r)
    im = Image.open(r).convert('RGBA'); im.save(f'{SAL}/c-{f.__name__}.webp', 'WEBP', quality=88, method=6)
