from nucleo import *
R = np.array((1.02, .95, .93), F)          # cráneo compartido: a todos les queda la misma ropa
OJO = (.40, .02)                            # x, z de los ojos

def ojos(c, g, iris='#5a3413', claro='#c98a3c', x=OJO[0], z=OJO[1], r=.235, pupila='#120a08', blanco=None, borde='#1b100c', mira=(.0, .0)):
    """Ojos grandes y brillantes. g: normal | feliz | triste."""
    for s in (-1, 1):
        q, n = c.sup(s * x, z); n = n * .55 + np.array((0, -1, .02), F) * .45; n /= np.linalg.norm(n)
        if g == 'feliz':
            pts = []
            for t in np.linspace(-1, 1, 9):
                w, m = c.sup(s * x + t * r * .92, z - r * .28 + r * .82 * (1 - t * t)); pts.append(w + m * .02)
            tubo('ojo', pts, [.03 + .032 * math.sin(math.pi * (i + .6) / 9.2) for i in range(9)], borde); continue
        a, k0, k1, k2 = C(borde), C(iris), C(claro), C(pupila); w = None if blanco is None else C(blanco); mx, mz = mira[0] * 1., mira[1]
        def col(v):
            d = np.hypot(v[:, 0] - mx, v[:, 2] - mz); f = v[:, 1] < 0; u = np.clip((.62 - v[:, 2]) / 1.3, 0, 1)[:, None]
            o = k0 * (1 - u) + k1 * u
            ra = np.arctan2(v[:, 2], v[:, 0]); o = o * (1 + .14 * np.sin(ra * 23) * paso(.4, .75, d))[:, None]
            p = paso(.5, .44, np.hypot((v[:, 0] - mx) * 1.05, v[:, 2] - mz))[:, None]; o = o * (1 - p) + k2 * p
            b = paso(.72, .86, d)[:, None]; o = o * (1 - b) + (a if w is None else w) * b
            if w is not None: b = paso(.93, .99, np.hypot(v[:, 0], v[:, 2]))[:, None]; o = o * (1 - b) + a * b
            return np.where(f[:, None], np.clip(o, 0, 1), a).astype(F)
        e = q - n * r * .16; bola('ojo', e, (r * .93, r * .5, r * 1.08), 'ojo', col, n)
        x3 = np.cross(n, (0, 0, 1)); x3 /= np.linalg.norm(x3); x3 = x3 * np.sign(x3[0]); z3 = np.cross(x3, n); z3 *= np.sign(z3[2])
        def en(u, v, k=1.0):
            y = math.sqrt(max(0, 1 - u * u - v * v)); return e + x3 * u * r * .93 + z3 * v * r * 1.08 + n * y * r * .5 * k
        bola('brillo', en(-.32, .4, .98), (r * .27, r * .1, r * .3), 'luz', n=n); bola('brillo', en(.36, -.38, .98), (r * .12, r * .06, r * .12), 'luz', n=n)

def cejas(c, g, color, x=OJO[0], z=.36, largo=.17, gr=.036, enojo=0):
    for s in (-1, 1):
        inc = {'normal': .02, 'feliz': .05, 'triste': .13}[g] - enojo; alto = {'normal': 0, 'feliz': .07, 'triste': .05}[g]
        pts = []
        for t in np.linspace(-1, 1, 7):
            w, m = c.sup(s * (x + t * largo), z + alto - t * inc + .035 * (1 - t * t)); pts.append(w + m * .012)
        tubo('ceja', pts, [gr * (.62 + .5 * math.sin(math.pi * (i + 1) / 8)) for i in range(7)], color, 'pelo')

def linea(c, xz, r, color, sale=.004, mat='linea'):
    pts = []
    for x, z in xz: w, m = c.sup(x, z); pts.append(w + m * sale)
    tubo('linea', pts, r, color, mat)

def boca(c, g, z, ancho=.2, color='#3a1a14', gato=False, dentro='#7d1f2c', lengua='#f0788a'):
    """Se llama antes de hacer la malla: con «feliz» abre la boca en el cuerpo. Devuelve lo que se dibuja después."""
    if g == 'feliz':
        q, n = c.sup(0, z - .06); a = ancho * 1.0
        c.menos(inter(elip(q + (0, .02, .09), (a, .2, a * 1.25)), plano((0, 0, 1), q[2] + .085)), dentro, .035); c.boca = inter(elip(q + (0, .02, .09), (a + .012, .3, a * 1.25 + .012)), plano((0, 0, 1), q[2] + .097))
        c.mas(elip(q + (0, .115, -.13), (a * .66, .12, a * .5)), lengua, .02); return lambda: None
    if g == 'triste': return lambda: linea(c, [(t * ancho * .62, z - .05 - .07 * t * t) for t in np.linspace(-1, 1, 7)], .02, color)
    if gato: return lambda: [linea(c, [(s * ancho * t, z - .075 * math.sin(math.pi * min(1, t * 1.08)) + .02 * t * t) for t in np.linspace(0, 1, 8)], [.021] * 7 + [.014], color) for s in (-1, 1)]
    return lambda: linea(c, [(t * ancho, z - .085 * (1 - t * t)) for t in np.linspace(-1, 1, 9)], [.014] + [.021] * 7 + [.014], color)

def rubor(color, x=.62, z=-.27, r=.17, f=.5):
    k = C(color)
    def t(p, col):
        d = np.hypot((np.abs(p[:, 0]) - x), (p[:, 2] - z) * 1.25); w = (paso(r, r * .25, d) * f * (p[:, 1] < 0))[:, None]; return col * (1 - w) + k * w
    return t
def mancha(color, f, suave=.03):
    """f(p) < 0 dentro de la mancha."""
    k = C(color)
    def t(p, col): w = paso(suave, -suave, f(p))[:, None]; return col * (1 - w) + k * w
    return t
def torso(c, color, k=.14, ancho=.74, brazos=True, pata=None):
    c.mas(elip((0, .12, -1.42), (ancho, .52, .66)), color, k); c.mas(cono((0, .05, -.7), (0, .1, -1.2), .44, .55), color, .12)
    if brazos:
        c.mas(espejo(cono((ancho - .12, .02, -1.12), (ancho + .1, -.3, -1.52), .2, .19)), color, .1)
        if pata: c.mas(espejo(elip((ancho + .1, -.36, -1.56), (.22, .2, .2))), pata, .05, .03)
    return c
def pecho(c, color, r=(.44, .5, .56), z=-1.42): return c.mas(elip((0, -.07, z), r), color, .05, .06)
def esc(p, n=11, filas=9, giro=0.):
    """Tejas de plumas o escamas: 0 en el centro de cada una, 1 en el borde; y su número."""
    th = np.arctan2(p[:, 0], -p[:, 1]); ph = np.arctan2(p[:, 2], np.hypot(p[:, 0], p[:, 1]))
    ph = np.where(p[:, 2] < -.88, -.95 + (p[:, 2] + .88) * 1.25, ph)
    v = -ph / math.pi * 2 * filas; best = np.zeros(len(p), F); num = np.zeros(len(p), F)
    f0 = np.floor(v)
    for df in (1, 0, -1):          # la fila de arriba tapa a la de abajo
        fi = f0 + df; u = th / math.pi * n + .5 * (fi % 2); du = u - np.floor(u) - .5; dv = v - fi
        d = np.hypot(du * 1.9, (dv - .15) * .92); dentro = d < 1
        best = np.where(dentro, d, best); num = np.where(dentro, np.sin(np.floor(u) * 12.9 + fi * 78.2) * 43758.5 % 1, num)
    return best, num
def plumas(oscuro, n=13, filas=10, f=.55, var=.18, donde=None):
    k = C(oscuro)
    def t(p, col):
        d, m = esc(p, n, filas); w = paso(.62, 1, d) * f
        if donde is not None: w = w * donde(p); 
        w = w[:, None]; col = col * (1 + var * (m - .5))[:, None]; return col * (1 - w) + k * w
    return t
def tornasol(color, centro, r, f=.6):
    k = C(color); q = np.array(centro, F)
    def t(p, col): w = (paso(r, 0, np.linalg.norm(p - q, axis=1)) * f)[:, None]; return col * (1 - w) + k * w
    return t
def pluma(o, a, b, r, color, plana=2.6, k=.03): return o.mas(cono(a, b, r, r * .5, (1, plana)), color, k, .015)

def bigotes(c, color='#fff8ec', x=.27, z=-.33):
    for s in (-1, 1):
        for i, (dz, dy) in enumerate(((.1, -.02), (0, .0), (-.1, .03))):
            q, n = c.sup(s * x, z + dz * .45); tubo('big', [q, q + (s * .26, -.1 + dy, dz * .5 + .02), q + (s * .52, -.02 + dy, dz * 1.3 - .02)], [.011, .009, .003], color)

SIN = [False]                               # con sombrero: sin copete

def jaguar(g):
    o, cl, os = '#f0a63a', '#fff0d2', '#4a2410'
    c = Cuerpo('pelo'); c.mas(elip((0, 0, 0), R), o)
    c.mas(espejo(elip((.5, -.35, -.3), (.42, .45, .34))), o, .2)
    torso(c, o, pata=o); pecho(c, cl)
    c.mas(espejo(elip((.165, -.86, -.34), (.235, .2, .185))), cl, .09, .05); c.mas(elip((0, -.8, -.52), (.21, .2, .16)), cl, .08, .05)
    c.tinta(mancha(cl, lambda p: np.hypot((np.abs(p[:, 0]) - .4) / 1.2, p[:, 2] - .2) - .25 + (p[:, 1] > -.3) * 9, .05))
    # rosetas: anillo quebrado con centro más oscuro
    rng = np.random.default_rng(5); pts = [(.0, .62, .1), (.27, .68, .11), (.55, .52, .1), (.14, .43, .07), (.8, .28, .12), (.88, -.02, .11), (.82, -.3, .1), (.66, -.5, .08), (.36, .88, .08), (.72, .62, .08), (.0, .85, .08)]
    cu = Cuerpo(); cu.p = c.p[:2]; cen = []
    for x, z, r in pts:
        for s in ((-1, 1) if x else (1,)): q, _ = cu.sup(s * x, z); cen.append((q, r, rng.uniform(0, 6.28)))
    def ros(p, col):
        for q, r, a in cen:
            v = p - q; d = np.linalg.norm(v, axis=1); an = np.arctan2(v[:, 2], v[:, 0]); r2 = r * (1 + .16 * np.sin(3 * an + a))
            w = (paso(r2 * 1.05, r2 * .92, d) * paso(r2 * .5, r2 * .64, d) * paso(-.75, -.45, np.sin(2.5 * an + a)))[:, None]; dentro = (paso(r2 * .7, r2 * .5, d) * .5)[:, None]
            col = col * (1 - dentro) + C('#c9761c') * dentro; col = col * (1 - w) + C(os) * w
        return col
    c.tinta(ros); c.tinta(rubor('#ff8a5c', f=.35))
    for i, (x, z) in enumerate(((.17, -.36), (.25, -.3), (.27, -.41))): c.tinta(mancha(os, lambda p, x=x, z=z: np.where(p[:, 1] < -.7, np.hypot(np.abs(p[:, 0]) - x, p[:, 2] - z) - .016, 9), .01))
    or_ = Cuerpo('pelo'); or_.mas(espejo(elip((.7, .12, .72), (.32, .17, .33), (0, 22, 0))), o); or_.menos(espejo(elip((.71, -.07, .72), (.2, .14, .21), (0, 22, 0))), '#ffd9c0', .06)
    or_.tinta(mancha(os, lambda p: np.where(p[:, 1] > .06, -1, 1) * np.ones(len(p)), .05)); or_.malla('orejas')
    despues = boca(c, g, -.42, .2, os, True); c.malla('cuerpo'); despues()
    q, n = c.sup(0, -.2); bola('nariz', q - n * .01, (.135, .09, .092), 'nariz', '#5b2618', n)
    linea(c, [(0, -.27), (0, -.35), (0, -.42)], .017, os)
    ojos(c, g, '#6b3a08', '#ffb52e', borde='#1d0d06'); cejas(c, g, os); bigotes(c)
    return c

def ajolote(g):
    ro, cl = '#f7a8bf', '#ffd3dd'
    c = Cuerpo('humedo'); c.mas(elip((0, 0, -.02), R * (1.08, 1, .97)), ro); c.mas(espejo(elip((.55, -.3, -.32), (.45, .5, .32))), ro, .25)
    torso(c, ro, ancho=.66); pecho(c, cl, (.4, .48, .54))
    c.mas(elip((0, -.72, -.4), (.52, .28, .26)), cl, .22, .3); c.tinta(rubor('#ff5e86', .66, -.27, .2, .6))
    rng = np.random.default_rng(2)
    for x, z, r in ((.2, .62, .035), (.33, .72, .022), (-.28, .66, .03), (-.12, .75, .02), (.05, .55, .02), (.62, .5, .028), (-.66, .46, .026)):
        c.tinta(mancha('#e57a9b', lambda p, x=x, z=z, r=r: np.where(p[:, 1] < .2, np.hypot(p[:, 0] - x, p[:, 2] - z) - r, 9), .012))
    # branquias: tallo curvo con flecos
    for s in (-1, 1):
        for a, l, y in ((40, .72, .12), (9, .78, .05), (-22, .64, .12)):
            a = math.radians(a); u = np.array((s * math.cos(a), 0, math.sin(a)), F); per = np.array((-s * math.sin(a), 0, math.cos(a)), F); b = np.array((s * .82 * math.cos(a * 1.0), y, .8 * math.sin(a) + .04), F)
            sube = np.array((0, .12, .16), F)
            P = [b + u * l * t + sube * t * t for t in np.linspace(0, .82, 14)]
            br = Cuerpo('humedo', .015); br.mas(curva(P, list(np.linspace(.125, .045, 14)), 0), '#f07a9c')
            for i in range(1, 13, 2):
                for m in (-1, 1):
                    L = .27 * (1 - .035 * i); d = per * m * .85 + u * .55; br.mas(curva([P[i], P[i] + d * L * .55 + (0, -.05, 0), P[i] + d * L + u * .06 + (0, -.02, 0)], [.042, .036, .024], 0), '#e0315f', .02, .07)
            br.malla('branquia')
    d = boca(c, g, -.36, .27, '#8a2a45'); c.malla('cuerpo'); d()
    ojos(c, g, '#30131f', '#a34a68', x=.5, z=.06, r=.22, borde='#1c0a12'); cejas(c, g, '#e0708f', x=.5, z=.4, gr=.03)
    for s in (-1, 1): q, n = c.sup(s * .07, -.2); bola('n', q, (.016, .012, .012), 'linea', '#c0506f', n)
    return c


def colibri(g):
    v, v2, mg = '#12a06a', '#0b6b58', '#e3186b'
    c = Cuerpo('pluma'); c.mas(elip((0, 0, 0), R * (.98, 1, .98)), v); c.mas(espejo(elip((.4, -.35, -.32), (.4, .42, .34))), v, .2); torso(c, v, brazos=False, ancho=.66)
    c.mas(elip((0, -.1, -1.5), (.46, .5, .5)), '#f1f3e6', .05, .1)
    c.mas(elip((0, -.36, -.72), (.5, .42, .3)), mg, .1, .05); c.tinta(mancha(mg, lambda p: np.where(p[:, 1] < -.1, np.hypot(p[:, 0] / 1.35, (p[:, 2] + .66)) - .46, 9), .04))
    c.tinta(tornasol('#7be04f', (-.45, -.6, .75), .8, .75)); c.tinta(tornasol('#12b5b0', (.7, -.4, .35), .7, .6)); c.tinta(tornasol('#ff7a3c', (-.25, -.85, -.62), .4, .7)); c.tinta(tornasol('#7a1fd0', (.4, -.7, -.75), .35, .6))
    c.tinta(plumas('#06443a', 15, 11, .5, .35))
    c.tinta(mancha('#ffffff', lambda p: np.where(p[:, 1] < 0, np.hypot((np.abs(p[:, 0]) - .69) / .9, (p[:, 2] - .2)) - .085, 9), .02))
    if g == 'feliz': pass
    c.malla('cuerpo')
    b = Cuerpo('nariz', .014); q, n = c.sup(0, -.2); u = np.array((.5, -.86, -.1), F)
    b.mas(curva([q + (0, .1, 0), q + u * .45, q + u * .95 + (0, 0, .015), q + u * 1.45 + (0, 0, -.02)], [.12, .07, .05, .024]), '#2b2a33'); b.tinta(tornasol('#6a5a5a', q, .5, .6)); b.malla('pico')
    if g == 'feliz':
        b = Cuerpo('nariz', .014); b.mas(curva([q + (0, .1, -.09), q + u * .5 + (0, 0, -.09), q + u * 1.05 + (0, 0, -.13)], [.09, .05, .02]), '#3a3842'); b.malla('pico2')
    for s in (-1, 1):
        w = Cuerpo('pluma', .02); r0 = np.array((s * .62, .22, -1.05), F)
        for i, a in enumerate(np.linspace(-30, 62, 10)):
            a = math.radians(a + (12 if g == 'feliz' else -14 if g == 'triste' else 0)); L = .74 + .3 * math.sin(math.pi * (i + 1.5) / 11.5); d = np.array((s * math.cos(a), .12, math.sin(a)), F)
            pluma(w, r0 + (0, .03 * i, 0), r0 + d * L + (0, .03 * i, 0), .15, ('#0d5e63', '#12807c')[i % 2])
        for i, a in enumerate(np.linspace(-24, 52, 7)):
            a = math.radians(a + (12 if g == 'feliz' else -14 if g == 'triste' else 0)); d = np.array((s * math.cos(a), -.05, math.sin(a)), F); pluma(w, r0 + (0, -.08, 0), r0 + d * .52 + (0, -.08 - .02 * i, 0), .13, ('#17b877', '#0f9a66')[i % 2])
        w.malla('ala')
    ojos(c, g, '#1a1210', '#5a3a26', borde='#0a0806', z=.08); cejas(c, g, '#0a5745', z=.43, gr=.03); return c

def quetzal(g):
    v = '#0f9d58'
    c = Cuerpo('pluma'); c.mas(elip((0, 0, 0), R * (.98, 1, .98)), v); c.mas(espejo(elip((.4, -.35, -.32), (.42, .42, .34))), v, .2); torso(c, v, brazos=False, ancho=.7)
    c.mas(elip((0, -.13, -1.5), (.55, .5, .56)), '#d81f2f', .04, .03)
    c.tinta(tornasol('#9be23c', (-.4, -.6, .7), .85, .7)); c.tinta(tornasol('#0c7fa8', (.75, -.3, .1), .75, .6)); c.tinta(plumas('#064a34', 14, 10, .5, .3)); c.malla('cuerpo')
    # copete de plumas erizadas
    h = Cuerpo('pluma', .018)
    for i, t in enumerate(np.linspace(.5, 1.75, 9)):          # de la frente a la coronilla
        for s in (-.55, .55):
            y, z = -.93 * math.cos(t), .92 * math.sin(t); w = abs(s); b = np.array((s * .13, y, z - .05 * w), F); d = np.array((s * .26, y * .75 - .35 * (1.75 - t), z + .25), F); d /= np.linalg.norm(d); L = (.17 + .2 * math.sin(math.pi * (i + .6) / 9.2)) * (.95 + .35 * i / 8)
            h.mas(curva([b, b + d * L * .6, b + d * L + (0, -.05, .03)], [.085, .07, .03], 3), ('#2cc46b', '#86d943', '#14a862')[(i + int(s + 2)) % 3], .035, .02)
    if not SIN[0]: h.malla('copete')
    for s in (-1, 1):
        w = Cuerpo('pluma', .02); r0 = np.array((s * .6, .0, -.98), F)
        for i in range(5):
            a = math.radians(-88 + i * 13 + (26 if g == 'feliz' else 0)); d = np.array((s * math.cos(a), -.1, math.sin(a)), F); pluma(w, r0 + (0, .05 * i, 0), r0 + d * (.95 - .06 * i) + (0, .05 * i, 0), .15, ('#0e8a50', '#29c06d')[i % 2])
        w.malla('ala')
    k = Cuerpo('pluma', .02)   # cola larga
    for i, (x, z, co) in enumerate(((1.5, 1.05, '#1fbf6c'), (1.68, .62, '#0c9a72'))):
        k.mas(curva([(.3, .5, -1.5), (.95, .7, -1.2), (1.35, .8, -.5), (x, .8, .2), (x - .06, .75, z)], [.12, .16, .15, .12, .02]), co, .02)
    k.malla('cola')
    b = Cuerpo('nariz', .014); q, n = c.sup(0, -.22); ab = .1 if g == 'feliz' else 0
    b.mas(elip(q + (0, -.1, .02 + ab * .3), (.2, .3, .13), (18, 0, 0)), '#ffc83a'); b.mas(elip(q + (0, -.31, -.07 + ab * .3), (.085, .11, .11)), '#ffb020', .08); b.malla('pico')
    b = Cuerpo('nariz', .014); b.mas(elip(q + (0, -.06, -.12 - ab), (.15, .22, .07), (10 + ab * 200, 0, 0)), '#eda21c'); b.malla('pico2')
    if ab: bola('len', q + (0, -.12, -.1), (.09, .16, .05), 'nariz', '#e8566b')
    ojos(c, g, '#140f0d', '#54402a', borde='#070505', z=.07); cejas(c, g, '#0a5a38', z=.42, gr=.032); return c

def tlacuache(g):
    gr, bl = '#8c8a96', '#fbf6ee'
    c = Cuerpo('pelo'); c.mas(elip((0, .05, 0), R), gr); c.mas(espejo(elip((.42, -.3, -.3), (.42, .45, .34))), bl, .2, .12); c.mas(elip((0, -.28, .02), (.8, .7, .78)), bl, .1, .1)
    torso(c, gr, pata='#f2a9b4'); pecho(c, '#d9d5d8')
    c.mas(cono((0, -.6, -.26), (0, -1.28, -.3), .36, .14), bl, .16); c.tinta(rubor('#ff9fb0', .56, -.3, .17, .45))
    c.tinta(mancha('#4a4552', lambda p: np.where(p[:, 1] < 0, np.hypot((np.abs(p[:, 0]) - .4) / 1.05, (p[:, 2] - .05) / 1.25) - .24, 9), .045)); c.tinta(mancha('#a9a4b0', lambda p: np.where((p[:, 1] < .2) & (p[:, 2] > .1), np.abs(p[:, 0]) - .07 - .12 * (p[:, 2] - .3), 9), .07))
    o = Cuerpo('cuero'); o.mas(espejo(elip((.72, .1, .72), (.36, .13, .36), (0, 25, 0))), '#2b2830'); o.menos(espejo(elip((.73, -.08, .73), (.25, .13, .25), (0, 25, 0))), '#6b4a58', .05)
    o.tinta(mancha('#ff9fb4', lambda p: -(np.hypot(np.abs(p[:, 0]) - .72, p[:, 2] - .72) - .315), .03)); o.malla('orejas')
    k = Cuerpo('cuero', .02); k.mas(curva([(-.4, .5, -1.5), (-1.05, .6, -1.35), (-1.45, .6, -.85), (-1.42, .6, -.3), (-1.12, .55, -.1), (-.98, .5, -.35), (-1.14, .48, -.5)], [.15, .14, .12, .1, .085, .065, .045]), '#f0a0ae'); k.tinta(lambda p, col: col * (1 - .14 * paso(.3, .9, np.sin((p[:, 0] + p[:, 2] * 1.3) * 30)))[:, None]); k.malla('cola')
    d = boca(c, g, -.48, .19, '#5a2a35'); c.malla('cuerpo'); d()
    q, n = c.sup(0, -.27); bola('nariz', q - n * .02, (.14, .1, .105), 'nariz', '#ff7f9c', n)
    if g != 'triste':
        for s in (-1, 1): q, n = c.sup(s * .12, -.5 if g == 'normal' else -.45); bola('d', q + n * .005, (.024, .024, .045), 'nariz', '#ffffff')
    ojos(c, g, '#0d0b10', '#3d3346', borde='#050406', r=.215, z=.04); cejas(c, g, '#6d6875', z=.4, gr=.032); bigotes(c, '#5b5662', .3, -.34); return c

def xolo(g):
    p0, cl = '#5c5561', '#7d727c'
    c = Cuerpo('cuero'); c.mas(elip((0, .02, 0), R * (.96, 1, .98)), p0); c.mas(espejo(elip((.36, -.35, -.34), (.38, .42, .32))), p0, .2); torso(c, p0, ancho=.68, pata=p0)
    c.mas(elip((0, -.72, -.33), (.32, .52, .27)), cl, .16, .2); c.mas(espejo(elip((.13, -1.05, -.38), (.17, .17, .15))), cl, .08); c.tinta(rubor('#c26f78', .56, -.28, .17, .4))
    c.tinta(mancha('#9a8b90', lambda p: np.where(p[:, 1] < 0, np.hypot(p[:, 0] / .75, (p[:, 2] + 1.25)) - .3, 9), .12))
    o = Cuerpo('cuero', .013); f = lambda k: extru([(-.27 * k, 0), (.27 * k, 0), (.17 * k, .5 * k), (.0, .98 * k), (-.2 * k, .45 * k)], (.5, .12, .6), .12 * k, .115 * k, (0, 24, 0))
    o.mas(espejo(f(1)), p0); g2 = extru([(-.13, 0), (.14, 0), (.08, .4), (0, .68), (-.1, .36)], (.52, -.02, .7), .09, .05, (0, 24, 0)); o.menos(espejo(g2), '#d78f93', .06); o.malla('orejas')
    d = boca(c, g, -.5, .2, '#241c22', True, dentro='#6b1f2c'); c.malla('cuerpo'); d()
    q, n = c.sup(0, -.24); bola('nariz', q - n * .02, (.15, .1, .1), 'nariz', '#1d181c', n); linea(c, [(0, -.32), (0, -.4), (0, -.5)], .015, '#241c22')
    for i, z in enumerate((.56, .66)): linea(c, [(t * (.24 - .05 * i), z - .05 * math.cos(t * 1.5)) for t in np.linspace(-1, 1, 7)], [.006, .013, .015, .015, .015, .013, .006], '#3f3943', 0, 'cuero')
    m = Cuerpo('pelo', .018)
    for i in range(7): t = (i - 3) / 3; m.mas(curva([(t * .1, -.25 + .08 * abs(t), .88), (t * .2 + .03, -.36, 1.08 - .05 * abs(t)), (t * .32 + .09, -.5, 1.17 - .12 * abs(t))], [.075, .06, .02]), ('#d9803a', '#b9602a')[i % 2], .03)
    if not SIN[0]: m.malla('mechon')
    ojos(c, g, '#7a4a10', '#ffc04a', borde='#17110f'); cejas(c, g, '#3b343d', gr=.034); return c

def vaquita(g):
    gr, bl = '#8a9bb0', '#f0f5f8'
    c = Cuerpo('humedo'); c.mas(elip((0, 0, 0), R * (1.04, 1.02, 1)), gr); c.mas(espejo(elip((.4, -.35, -.35), (.5, .5, .36))), gr, .25); torso(c, gr, brazos=False, ancho=.8, k=.3)
    c.mas(elip((0, -.6, -.42), (.55, .42, .27)), '#b9c6d3', .2, .25); c.mas(elip((0, -.16, -1.45), (.58, .52, .7)), bl, .06, .12)
    c.tinta(mancha('#23262f', lambda p: np.where(p[:, 1] < 0, np.hypot((np.abs(p[:, 0]) - .42) / 1.02, (p[:, 2] - .03) / 1.12) - .3, 9), .015)); c.tinta(rubor('#ff97a8', .74, -.28, .15, .55))
    c.tinta(tornasol('#6d7f97', (0, .2, 1), .9, .6))
    if g != 'feliz':
        cu = Cuerpo(); cu.p = c.p[:]; cen = [cu.sup(t * .27, -.36 - ((.085 * (1 - t * t)) if g == 'normal' else .07 * t * t))[0] for t in np.linspace(-1, 1, 13)]
        c.tinta(mancha('#23262f', lambda p: np.min([np.linalg.norm(p - q, axis=1) for q in cen], axis=0) - .058, .015))
    else: c.tinta(mancha('#23262f', lambda p: np.where((p[:, 1] < -.6), np.hypot(p[:, 0] / 1.15, p[:, 2] + .46) - .29, 9), .03))
    a = Cuerpo('humedo', .02); a.mas(extru([(-.46, 0), (.42, 0), (.3, .2), (.24, .42), (.22, .62), (.1, .55), (-.12, .34), (-.3, .14)], (0, .62, .68), .13, .1), '#6d7f97'); a.malla('aleta')
    for s in (-1, 1): a = Cuerpo('humedo', .02); up = .5 if g == 'feliz' else 0; a.mas(cono((s * .7, 0, -1.08), (s * 1.28, -.12, -1.42 + up), .2, .1, (1, 1.7)), '#76879d'); a.malla('aleta')
    boca(c, g, -.38, .22, '#e9eef2', dentro='#7d1f2c'); c.malla('cuerpo')
    ojos(c, g, '#1c3a66', '#6fb4ea', x=.42, z=.03, r=.225, borde='#05060a' if g != 'feliz' else '#e9f0f5'); cejas(c, g, '#5d6d82', x=.42, z=.42, gr=.03)
    return c

def tortuga(g):
    v, cl = '#6fbf4b', '#e9f0a0'
    c = Cuerpo('cuero'); c.mas(elip((0, 0, 0), R * (1, 1, .97)), v); c.mas(espejo(elip((.42, -.35, -.32), (.46, .46, .35))), v, .22); torso(c, v, ancho=.6, pata=v)
    c.mas(elip((0, -.68, -.36), (.45, .36, .27)), '#a9dc6a', .18, .2); c.mas(elip((0, -.13, -1.45), (.56, .5, .62)), cl, .04, .04)
    c.tinta(lambda p, col: col * (1 - .22 * (np.where((p[:, 2] < -.95) & (p[:, 1] < -.2) & (np.abs(p[:, 0]) < .5), paso(.93, 1, np.cos((p[:, 2] + 1.2) * 18)) + paso(.02, .0, np.abs(p[:, 0])), 0)).clip(0, 1))[:, None])
    rng = np.random.default_rng(4); cu = Cuerpo(); cu.p = c.p[:2]; cen = []
    for x, z, r in ((0, .72, .15), (.33, .7, .13), (.17, .48, .1), (.6, .52, .12), (.82, .25, .11), (.86, -.05, .09), (.47, .87, .09)):
        for s in ((-1, 1) if x else (1,)): cen.append((cu.sup(s * x, z)[0], r))
    c.tinta(mancha('#3f8f3a', lambda p: np.min([np.linalg.norm(p - q, axis=1) - r for q, r in cen], axis=0), .02)); c.tinta(rubor('#ff9d6b', .62, -.25, .15, .45))
    # caparazón
    k = Cuerpo('concha', .024); q0 = np.array((0, .62, -.55), F); k.mas(elip(q0, (1.36, .55, 1.3)), '#a8662f'); k.mas(toro(q0 + (0, -.1, 0), 1.3, .15, (90, 0, 0)), '#d99a4a', .05, .02)
    def cap(p, col):
        a = np.arctan2(p[:, 2] - q0[2], p[:, 0]); r = np.hypot(p[:, 0], p[:, 2] - q0[2]); w = paso(.94, 1, np.cos(a * 13)) * (r > 1.17) + paso(.035, .0, np.abs(r - 1.16)) + paso(.95, 1, np.cos(a * 6.5)) * (r < 1.16); w = (np.clip(w, 0, 1) * .7)[:, None]; return col * (1 - w) + C('#5a2f14') * w
    k.tinta(cap); k.malla('caparazon')
    d = boca(c, g, -.36, .27, '#2d5a24'); c.malla('cuerpo'); d()
    for s in (-1, 1): q, n = c.sup(s * .07, -.2); bola('n', q, (.018, .012, .014), 'linea', '#3c6e2c', n)
    ojos(c, g, '#3a220c', '#c07a2a', borde='#140c06'); cejas(c, g, '#3f8f3a', gr=.034); return c

def aguila(g):
    m, o = '#7a4a26', '#e0a045'
    c = Cuerpo('pluma'); c.mas(elip((0, 0, 0), R * (.98, 1, .97)), m); c.mas(espejo(elip((.4, -.35, -.32), (.42, .42, .34))), m, .2); torso(c, m, brazos=False, ancho=.72); c.mas(elip((0, -.1, -1.5), (.5, .5, .56)), '#c58a45', .05, .1)
    for k in range(2):                      # golilla dorada
        for i, an in enumerate(np.linspace(-2.2, 2.2, 13 - k)):
            u = np.array((math.sin(an), -math.cos(an), 0), F); b = u * (.56 + .05 * k) + np.array((0, .04, -.62 - .13 * k), F); c.mas(cono(b, b + u * .2 + np.array((0, 0, -.27), F), .13, .03), ('#f0b95c', '#d9983f', '#e0a045')[(i + k) % 3], .035, .02)
    c.tinta(tornasol(o, (0, -.3, 1.05), .95, .95)); c.tinta(tornasol(o, (-.95, .1, .1), .7, .6)); c.tinta(tornasol(o, (.95, .1, .1), .7, .6)); c.tinta(plumas('#3c2010', 14, 10, .55, .3))
    c.mas(espejo(cono((.12, -.86, .27), (.68, -.66, .43 if g != 'triste' else .2), .085, .06)), '#5a3218', .06, .04) if g != 'feliz' else None
    c.malla('cuerpo')
    q, n = c.sup(0, -.2); ab = .1 if g == 'feliz' else 0
    b = Cuerpo('nariz', .014); b.mas(elip(q + (0, -.02, .02), (.27, .24, .2)), '#ffc21f'); b.mas(curva([q + (0, -.1, .04), q + (0, -.36, .02), q + (0, -.55, -.13), q + (0, -.56, -.34)], [.19, .165, .11, .025]), '#ffb21a', .08)
    b.tinta(mancha('#3a2c2a', lambda p: np.hypot(p[:, 1] - q[1] + .57, p[:, 2] - q[2] + .36) - .19, .08)); b.malla('pico')
    b = Cuerpo('nariz', .014); b.mas(elip(q + (0, -.12, -.17 - ab), (.18, .27, .075), (8 + ab * 200, 0, 0)), '#e8971a'); b.malla('pico2')
    if ab: bola('len', q + (0, -.16, -.13), (.09, .16, .05), 'nariz', '#e8566b')
    for s in (-1, 1): bola('n', q + (s * .13, -.2, .1), (.028, .02, .018), 'linea', '#7a4a10')
    for s in (-1, 1):
        w = Cuerpo('pluma', .02); r0 = np.array((s * .58, .05, -.98), F)
        for i in range(6):
            a = math.radians(-88 + i * 14 + (34 if g == 'feliz' else 0)); d = np.array((s * math.cos(a), -.05, math.sin(a)), F); pluma(w, r0 + (0, .05 * i, 0), r0 + d * (1.0 - .05 * i) + (0, .05 * i, 0), .15, ('#5a3218', '#8a5630')[i % 2])
        w.malla('ala')
    ojos(c, g, '#8a4a00', '#ffcf3a', borde='#1a0d05', z=.04, r=.22); return c

def armadillo(g):
    t, k = '#e3b58f', '#b07a50'
    c = Cuerpo('cuero'); c.mas(elip((0, 0, 0), R * (.98, 1, .97)), t); c.mas(espejo(elip((.4, -.35, -.33), (.42, .44, .33))), t, .2); torso(c, t, ancho=.6, pata='#d79a78'); pecho(c, '#f4d6bc')
    c.mas(cono((0, -.6, -.28), (0, -1.22, -.34), .34, .17), '#efc4a4', .16); c.tinta(rubor('#ff8f7a', .58, -.28, .17, .5))
    e = Cuerpo('concha', .02); cr = elip((0, .03, .02), R * (1.03, 1.03, 1.05)); e.mas(inter(inter(cr, lambda p: -(elip((0, .03, .02), R * .96)(p))), lambda p: -(p[:, 2] - .3 - .28 * p[:, 0] ** 2 + .22 * np.exp(-(p[:, 0] / .3) ** 2) + .25 * (p[:, 1] > 0) * p[:, 1])), k)
    def pl(p, col):
        x = p[:, 0] * 6.2; z = np.arctan2(p[:, 2], -p[:, 1]) * 5.6; f = np.floor(z); x = x + .5 * (f % 2); d = np.maximum(np.abs(x - np.floor(x) - .5), np.abs(z - f - .5)); w = (paso(.36, .47, d) * .6)[:, None]; m = np.sin(np.floor(x) * 12.9 + f * 78.2) * 43758.5 % 1
        col = col * (1 + .25 * (m - .5))[:, None]; return col * (1 - w) + C('#5f3a22') * w
    e.tinta(pl); e.malla('escudo')
    s0 = Cuerpo('concha', .024); q0 = np.array((0, .7, -.72), F); s0.mas(elip(q0, (1.22, .6, 1.12)), k)
    def ban(p, col):
        r = np.hypot(p[:, 0], (p[:, 2] - q0[2]) * 1.08); w = np.clip(paso(.8, 1, np.cos(r * 28)), 0, 1); a = np.arctan2(p[:, 2] - q0[2], p[:, 0]); w2 = paso(.9, 1, np.cos(a * 40 + np.floor(r * 28 / 6.283 + .5) * 3.14)) * .5; w = (np.clip(w + w2, 0, 1) * .6)[:, None]; return col * (1 - w) + C('#5f3a22') * w
    s0.tinta(ban); s0.malla('caparazon')
    o = Cuerpo('cuero', .02); o.mas(espejo(elip((.55, .16, 1.02), (.19, .1, .42), (0, 16, 0))), '#c98f6a'); o.menos(espejo(elip((.55, .04, 1.03), (.115, .09, .31), (0, 16, 0))), '#ffb7a4', .05); o.malla('orejas')
    d = boca(c, g, -.52, .17, '#6b3524'); c.malla('cuerpo'); d()
    q, n = c.sup(0, -.32); bola('nariz', q - n * .03, (.15, .09, .12), 'nariz', '#f5929a', n)
    for s in (-1, 1): bola('n', q + (s * .05, -.06, 0), (.022, .015, .03), 'linea', '#a04a55')
    ojos(c, g, '#2a160c', '#9a5a2a', borde='#120906', z=0, r=.22); cejas(c, g, '#6b4024', z=.35, gr=.03); return c

def coati(g):
    m, cr, os = '#a5602c', '#ffe9cc', '#3d2115'
    c = Cuerpo('pelo'); c.mas(elip((0, 0, 0), R), m); c.mas(espejo(elip((.44, -.33, -.3), (.42, .45, .34))), m, .2); torso(c, m, pata=os, ancho=.7); pecho(c, '#e9b57e')
    c.mas(cono((0, -.62, -.24), (0, -1.36, -.22), .33, .15), cr, .16, .1); c.mas(espejo(elip((.2, -.68, -.44), (.26, .24, .18))), cr, .1, .08)
    ab = np.abs
    c.tinta(mancha(os, lambda p: np.where(p[:, 1] < -.05, np.hypot((ab(p[:, 0]) - .42) / 1.25, (p[:, 2] - .02 + (ab(p[:, 0]) - .42) * .25) / 1.0) - .27, 9), .03))
    c.tinta(mancha(os, lambda p: np.where((p[:, 1] < -.6) & (p[:, 2] > -.24), ab(p[:, 0]) - .1 * np.clip((.62 - p[:, 2]) / .5, 0, 1), 9), .05))
    c.tinta(mancha(cr, lambda p: np.where(p[:, 1] < 0, np.hypot((ab(p[:, 0]) - .36) / 1.7, p[:, 2] - .37) - .07, 9), .035)); c.tinta(mancha(cr, lambda p: np.where(p[:, 1] < 0, np.hypot((ab(p[:, 0]) - .55) / 1.6, p[:, 2] + .27) - .07, 9), .035))
    o = Cuerpo('pelo'); o.mas(espejo(elip((.7, .1, .7), (.27, .16, .27), (0, 25, 0))), cr); o.menos(espejo(elip((.7, -.06, .7), (.17, .13, .17), (0, 25, 0))), os, .05); o.tinta(mancha(m, lambda p: -(p[:, 1] - .1), .05)); o.malla('orejas')
    k = Cuerpo('pelo', .022); P = [(.4, .55, -1.5), (1.05, .7, -1.3), (1.42, .75, -.75), (1.42, .75, -.1), (1.3, .7, .5), (1.42, .65, .92)]; k.mas(curva(P, [.2, .23, .23, .21, .17, .07]), '#c07a3e')
    PP = np.array(P, F); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(PP, axis=0), axis=1))]
    def an(p, col):
        best = np.full(len(p), 9., F); s = np.zeros(len(p), F)
        for i in range(len(P) - 1):
            b = PP[i+1] - PP[i]; t = np.clip((p - PP[i]) @ b / (b @ b), 0, 1); d = np.linalg.norm(p - PP[i] - t[:, None] * b, axis=1); s = np.where(d < best, L[i] + t * (L[i+1] - L[i]), s); best = np.minimum(d, best)
        w = paso(-.25, .25, np.sin(s * 14))[:, None]; return col * (1 - w) + C(os) * w
    k.tinta(an); k.malla('cola')
    d = boca(c, g, -.5, .2, os); c.malla('cuerpo'); d()
    q, n = c.sup(0, -.17); bola('nariz', q - n * .03, (.15, .11, .115), 'nariz', '#1c1110', n)
    ojos(c, g, '#4a2408', '#d98a2e', borde='#0f0705' if g != 'feliz' else cr, r=.21, z=.03); bigotes(c, '#fff3e0', .28, -.34); return c

def monarca(g):
    n0, na = '#40304f', '#ff8a1c'
    c = Cuerpo('pelo'); c.mas(elip((0, 0, 0), R * (.96, 1, .97)), n0); c.mas(espejo(elip((.4, -.35, -.33), (.44, .44, .34))), n0, .2); torso(c, n0, ancho=.56, brazos=False)
    c.tinta(mancha('#ffe3bd', lambda p: np.where(p[:, 1] < -.1, np.minimum(np.hypot((np.abs(p[:, 0]) - .34) / 1.18, (p[:, 2] - .02) / 1.15) - .35, np.hypot(p[:, 0] / 1.7, (p[:, 2] + .3)) - .33), 9), .03)); c.tinta(rubor('#ff7a4a', .56, -.28, .16, .6))
    for x, z, r in ((.2, .75, .05), (.45, .66, .055), (.68, .5, .05), (.84, .24, .05), (.88, -.06, .045), (0, .62, .045), (.0, -1.1, .06), (.2, -1.2, .06), (.36, -1.38, .06), (.0, -1.4, .06)): c.tinta(mancha('#ffffff', lambda p, x=x, z=z, r=r: np.where(p[:, 1] < .1, np.hypot(np.abs(p[:, 0]) - x, p[:, 2] - z) - r, 9), .012))
    for s in (-1, 1):
        pts = [(s * .26, -.3, .84), (s * .34, -.42, 1.16), (s * .52, -.5, 1.42)]; tubo('ant', pts, [.035, .028, .026], '#2a1e36'); bola('p', pts[-1], (.075, .075, .09), 'nariz', na)
    al = 14 if g == 'feliz' else -12 if g == 'triste' else 0
    for s in (-1, 1):
        for pol, raiz, y in (([(0, 0), (.25, .75), (.75, 1.25), (1.28, 1.42), (1.5, 1.15), (1.38, .6), (.95, .1), (.4, -.15)], (.35, .42, -.75), 0), ([(0, .1), (.45, .12), (.95, .0), (1.15, -.32), (.95, -.72), (.55, -.85), (.2, -.55)], (.35, .52, -.85), 0)):
            # esquinas redondeadas
            Q = np.array(pol, F)
            for _ in range(3): Q = np.stack([Q * .75 + np.roll(Q, -1, 0) * .25, Q * .25 + np.roll(Q, -1, 0) * .75], 1).reshape(-1, 2)
            a = math.radians(al); Q = Q @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]], F); Q = Q * (1.0, 1.0); w = Cuerpo('piel', .02); P = Q * (s, 1); P = P if s > 0 else P[::-1]
            f = extru(P, (s * raiz[0], raiz[1], raiz[2]), .06, .05); w.mas(f, na); centro = Q.mean(0); q0 = np.array((s * raiz[0], raiz[2]), F)
            def ve(p, col, Q=P, q0=q0):
                x = p[:, [0, 2]] - q0; d = np.full(len(x), 9., F)
                for i in range(len(Q)): A, B = Q[i], Q[i-1]; e = B - A; t = np.clip((x - A) @ e / (e @ e + 1e-9), 0, 1); d = np.minimum(d, np.linalg.norm(x - A - t[:, None] * e, axis=1))
                an = np.arctan2(x[:, 1], np.abs(x[:, 0])); r = np.linalg.norm(x, axis=1); u = np.clip(r / 1.6, 0, 1)[:, None]; col = C('#ffb02e') * (1 - u) + C('#f2601a') * u
                v = np.maximum(paso(.15, .12, d), paso(.03, .012, np.abs(np.sin(an * 5.2)) * r / 5.2 * 1.6) * (r > .3)); b = paso(.03, .015, np.abs(r - .62)) * 1; v = np.maximum(v, b)[:, None]; col = col * (1 - v) + C('#241a2e') * v
                pu = (paso(.055, .04, np.hypot(d - .075, (((an * r * 1) / .19) % 1 - .5) * .19)))[:, None]; return col * (1 - pu) + C('#ffffff') * pu
            w.tinta(ve); w.malla('ala')
    d = boca(c, g, -.33, .2, '#5a2a22'); c.malla('cuerpo'); d()
    ojos(c, g, '#3a1c50', '#a05ad0', borde='#160c1e'); cejas(c, g, '#2a1e36', gr=.03, z=.4); return c

ANIMALES = [ajolote, jaguar, colibri, quetzal, tlacuache, xolo, vaquita, tortuga, aguila, armadillo, coati, monarca]
