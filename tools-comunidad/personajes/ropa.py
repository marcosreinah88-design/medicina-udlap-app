"""Lo que se ponen: se modela sobre cada animal para que siente bien."""
from animales import *
def P(*x): return np.array(x, F)
def gira(o, rx=0, ry=0, rz=0, en=(0, 0, 0)):
    M = Matrix.Translation(en) @ Matrix(giro(rx, ry, rz).tolist()).to_4x4() @ Matrix.Translation([-e for e in en]); o.matrix_world = M @ o.matrix_world
class Ropa(Cuerpo):
    """Cuerpo con su propio espacio: se modela derecho y luego se inclina."""
    def __init__(s, mat='tela', res=.018, incl=(0, 0, 0), en=(0, 0, 0)): super().__init__(mat, res); s.M = giro(*incl); s.e = P(*en)
    def malla(s, n, c=None):
        o = super().malla(n, c); m = Matrix(s.M.tolist()).to_4x4(); m.translation = [float(x) for x in s.e]; o.matrix_world = m; return o
def costura(color, f, w=.012): return mancha(color, lambda p: np.abs(f(p)) - w, .008)
CR = R * 1.055
def casquete(z, grueso=.05, k=1.0): e = elip((0, 0, 0), CR * k); i = elip((0, 0, 0), CR * k - grueso); return inter(corta(e, i), plano((0, -.2, -1), -z))
def gorra(c):
    o = Ropa('tela'); az, os = '#e8472b', '#96210f'; o.mas(casquete(.36, .06, 1.02), az, .01)
    vis = inter(inter(corta(elip((0, -.72, .5), (.66, .78, .2)), elip((0, -.74, .43), (.66, .78, .2))), plano((0, 1, 0), -.7)), plano((0, 0, -1), -.36)); o.mas(vis, os, .03, .01)
    o.tinta(lambda p, col: np.where(((p[:, 2] > .6))[:, None], col * (1 - .35 * paso(.03, .0, np.abs(np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 3)) * np.hypot(p[:, 0], p[:, 1])))[:, None], col))
    o.tinta(mancha('#fff4e0', lambda p: np.where((p[:, 1] < 0) & (p[:, 2] < .95), np.hypot(p[:, 0], (p[:, 2] - .78) * 1.05) - .15, 9), .012))
    x = lambda p: np.minimum(np.maximum(np.abs(p[:, 0]) - .035, np.abs(p[:, 2] - .78) - .09), np.maximum(np.abs(p[:, 0]) - .09, np.abs(p[:, 2] - .78) - .035))
    o.tinta(mancha('#e8472b', lambda p: np.where(p[:, 1] < 0, x(p), 9), .008)); o.mas(elip((0, 0, 1.03), (.07, .07, .045)), os, .01); o.malla('g')
def quirurgico(c):
    o = Ropa('tela'); v, os = '#2fb5a6', '#17806f'; e = elip((0, .06, .3), (1.04, .98, .86)); o.mas(inter(corta(e, elip((0, .06, .26), (.98, .93, .83))), plano((0, -.2, -1), -.48)), v, .01)
    o.mas(inter(corta(elip((0, .0, .04), CR * 1.045), elip((0, 0, .04), CR * .97)), inter(plano((0, -.2, -1), -.34), plano((0, .2, 1), .52))), os, .02, .005)
    def arr(p, col): a = np.arctan2(p[:, 0], -p[:, 1]); return col * (1 - .2 * paso(.55, 1, np.sin(a * 17 + 2 * np.sin(a * 5))) * paso(1.0, .6, p[:, 2]) * (p[:, 2] > .7))[:, None]
    o.tinta(arr); cu = [(-.5, .92), (.05, 1.02), (.52, .86), (-.22, .8), (.27, .82), (-.78, .74), (.76, .7)]
    def cruz(p):
        d = np.full(len(p), 9., F)
        for x, z in cu: a, b = np.abs(p[:, 0] - x), np.abs(p[:, 2] - z); d = np.minimum(d, np.minimum(np.maximum(a - .055, b - .018), np.maximum(a - .018, b - .055)))
        return np.where(p[:, 1] < .2, d, 9)
    o.tinta(mancha('#dffaf4', cruz, .008)); o.malla('g')
def mono(c):
    q = P(.42, -.36, .92); o = Ropa('tela', .015, (12, 22, 0), q); ro, os = '#ff4f8b', '#c9205e'
    for s in (-1, 1):
        o.mas(elip((s * .29, 0, .05), (.27, .13, .2), (0, s * -14, 0)), ro, .03); o.menos(elip((s * .42, -.16, .06), (.14, .07, .1)), os, .05); o.mas(cono((s * .06, .03, -.05), (s * .22, .02, -.3), .05, .09, (1, 1.8)), os, .03, .01)
    o.mas(elip((0, -.05, 0), (.1, .12, .11)), os, .03, .01); o.tinta(mancha('#ffd3e2', lambda p: np.min([np.hypot(np.hypot(p[:, 0] - x, p[:, 2] - z), 0) for x, z in ((-.2, .12), (-.36, .02), (.2, .1), (.34, .17), (.33, -.05), (-.3, .2), (-.18, -.03), (.17, -.04))], axis=0) - .028, .008)); o.malla('g')
def fiesta(c):
    o = Ropa('plastico', .016, (4, -9, 0), P(-.1, -.12, .82)); mo, am = '#6b4bf0', '#ffd23f'
    o.mas(lambda p: (np.hypot(p[:, 0], p[:, 1]) - .45 * np.clip(1 - p[:, 2] / .86, 0, 2)) * .87, mo, .01); o.menos(plano((0, 0, 1), -.02))
    def ray(p, col): a = np.arctan2(p[:, 0], -p[:, 1]); w = paso(-.15, .15, np.sin(a * 2 + p[:, 2] * 13))[:, None]; return col * (1 - w) + C(am) * w
    o.tinta(ray); o.malla('g', ((-.6, -.6, -.05), (.6, .6, .92)))
    b = Ropa('tela', .016, (4, -9, 0), P(-.1, -.12, .82)); rng = np.random.default_rng(1)
    for _ in range(26): d = rng.normal(size=3); d /= np.linalg.norm(d); b.mas(cono((0, 0, .86), P(0, 0, .86) + d * .13, .05, .035), '#ff5d73', .02)
    for i in range(20): a = i * math.tau / 20; b.mas(elip((.46 * math.cos(a), .46 * math.sin(a), .0), .07), ('#ff5d73', '#ffffff')[i % 2], .02, .01)
    b.malla('g2')
def flor(c):
    q = P(.52, -.5, .74); n = P(.42, -.62, .62); n /= np.linalg.norm(n); up = P(0, 0, 1); x = np.cross(-n, up); x /= np.linalg.norm(x); z = np.cross(x, -n)
    def cemp(q, k):
        for an, (r, h, m, l, incl, co) in enumerate(((.24, .0, 14, .13, .25, '#ee7205'), (.19, .05, 12, .115, .55, '#fb8a0a'), (.13, .1, 10, .1, .95, '#ff9f16'), (.07, .14, 7, .08, 1.5, '#ffb52a'), (.02, .16, 3, .05, 3, '#ffc94a'))):
            for i in range(m): a = i * math.tau / m + an * .5; u = x * math.cos(a) + z * math.sin(a); m_ = n + u * -.0 - u * incl * .0; bola('p', q + (u * r + n * h) * k, (l * k * .62, .03 * k, l * k), 'tela', co, None).rotation_euler = Matrix([list(map(float, v)) for v in (np.cross(u * 1.0 + n * incl * .6, n * 1.0 - u * incl * .6) / np.linalg.norm(np.cross(u + n * incl * .6, n - u * incl * .6)), (u * incl * .6 - n) / np.linalg.norm(u * incl * .6 - n), (u + n * incl * .6) / np.linalg.norm(u + n * incl * .6))]).transposed().to_euler()
    h = Cuerpo('plastico', .014)
    for a, l in ((2.6, .5), (3.5, .45), (-.9, .42)): u = x * math.cos(a) + z * math.sin(a); h.mas(cono(q + u * .2 - n * .03, q + u * l - n * .1, .1, .02, (1, 1.8)), '#2f9e4f', .03)
    h.malla('h'); cemp(q, 1.05); cemp(q + x * -.42 + z * .12 - n * .04, .68)
def audifonos(c):
    o = Cuerpo('plastico', .018); pts = [(1.1 * math.cos(a), .05, 1.07 * math.sin(a)) for a in np.linspace(.12, math.pi - .12, 15)]; o.mas(curva(pts, [.06] * 15, 2), '#2b3040')
    o.mas(curva(pts[4:11], [.09] * 7, 2), '#ff4d5e', .03, .01); o.malla('g')
    for s in (-1, 1): b = Cuerpo('plastico', .018); b.mas(disco((s * 1.06, .0, -.02), .33, .12, .06, (0, 90, 0)), '#2b3040'); b.mas(disco((s * 1.2, .0, -.02), .27, .08, .05, (0, 90, 0)), '#ff4d5e', .01); b.mas(disco((s * 1.285, .0, -.02), .13, .02, .015, (0, 90, 0)), '#ffffff', .005); b.malla('b')
def birrete(c):
    o = Ropa('tela', .018, (13, 0, 0)); ng = '#26324a'; o.mas(casquete(.38, .07, 1.02), ng, .01); o.mas(caja((0, -.02, 1.1), (.98, .98, .045), .025, (0, 0, 45)), '#30405e', .02); o.mas(elip((0, -.02, 1.16), (.07, .07, .035)), '#ffcf3f', .01, .005)
    o.tinta(costura('#ffcf3f', lambda p: np.where(p[:, 2] < .9, (p[:, 2] - .44 + .2 * p[:, 1]), 9), .018)); o.malla('g')
    b = Ropa('tela', .012, (13, 0, 0)); b.mas(curva([(0, -.02, 1.17), (.35, -.36, 1.17), (.62, -.6, 1.15), (.66, -.66, .98), (.66, -.67, .82)], [.022] * 5), '#ffcf3f')
    b.mas(elip((.66, -.67, .8), (.055, .055, .06)), '#f0a81c', .01)
    for i in range(9): a = i * math.tau / 9; b.mas(cono((.66 + .025 * math.cos(a), -.67 + .025 * math.sin(a), .76), (.66 + .06 * math.cos(a), -.67 + .06 * math.sin(a), .5), .02, .018), ('#ffcf3f', '#e89f14')[i % 2], .008)
    b.malla('b')
def charro(c):
    o = Ropa('tela', .02, (10, 0, 0), P(0, .02, .02)); ca, or_ = '#6e3b1c', '#ffcf5a'
    def ala(p): r = np.hypot(p[:, 0], p[:, 1] * 1.08); z = .5 + .34 * paso(.8, 1.7, r) + .02; return np.maximum(np.abs(p[:, 2] - z) - .035, r - 1.5) * .8
    o.mas(ala, ca, .01); o.mas(corta(elip((0, .0, .72), (.74, .7, .86)), plano((0, 0, 1), .5)), '#8a4d26', .08, .02); o.menos(elip((0, -.1, 1.72), (.13, .5, .22)), None, .1)
    def bord(p, col):
        r = np.hypot(p[:, 0], p[:, 1] * 1.08); a = np.arctan2(p[:, 0], -p[:, 1]); ab = p[:, 2] < .95; w = np.maximum(paso(.03, .015, np.abs(r - 1.42)), paso(.02, .008, np.abs(r - 1.13 - .07 * np.sin(a * 14)))) * (r > .85); w = np.maximum(w, paso(.02, .008, np.abs(r - 1.13 + .07 * np.sin(a * 14))) * (r > .85)); w = np.maximum(w, paso(.05, .035, np.abs(p[:, 2] - .74)) * (r < .8))
        w = np.maximum(w, paso(.02, .01, np.abs(np.hypot((np.abs(p[:, 0]) - .3) , p[:, 2] - 1.1) - .12)) * (r < .8) * (p[:, 1] < 0)); w = w[:, None]; return col * (1 - w) + C(or_) * w
    o.tinta(bord); o.malla('g', ((-1.7, -1.6, .3), (1.7, 1.6, 1.75)))
def copa(c):
    o = Ropa('tela', .018, (6, -8, 0), P(-.06, 0, .1)); ng = '#23242e'; o.mas(disco((0, -.02, .56), 1.0, .045, .04), ng, .01); o.mas(lambda p: np.maximum(np.hypot(p[:, 0], p[:, 1]) - (.6 + .09 * ((p[:, 2] - .56) / .9) ** 2 * 1.0), np.abs(p[:, 2] - 1.02) - .47) - .02, ng, .05)
    o.tinta(mancha('#e8472b', lambda p: np.where(np.hypot(p[:, 0], p[:, 1]) < .75, np.abs(p[:, 2] - .72) - .09, 9), .01)); o.malla('g')
def aureola(c):
    m = bpy.data.materials.get('oroluz') or bpy.data.materials.new('oroluz'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (1, .72, .15, 1); b.inputs['Emission Color'].default_value = (1, .66, .12, 1); b.inputs['Emission Strength'].default_value = .75; b.inputs['Roughness'].default_value = .25
    bpy.ops.mesh.primitive_torus_add(major_radius=.56, minor_radius=.075, major_segments=80, minor_segments=20, location=(0, .05, 1.36), rotation=(.18, 0, 0)); o = bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
def penacho(c):
    o = Cuerpo('pluma', .017); n = 13
    for i in range(n):
        a = math.radians(-78 + 156 * i / (n - 1)); L = .95 + .28 * math.cos(a) ** 2; u = P(math.sin(a), .1, math.cos(a)); b = P(0, .12, .55) + u * P(.55, 1, .3); co = ('#0f9f6e', '#e0312f', '#1fb7c9')[i % 3]
        o.mas(cono(b, b + u * L * .78, .1, .135, (1, 3.4)), co, .012, .004); o.mas(elip(b + u * L * .84, (.115, .05, .115)), '#ffcf3f', .02, .01); o.mas(elip(b + u * L * .85 + (0, -.03, 0), (.055, .04, .055)), '#16324a', .01, .004)
    def raq(p, col):
        q = p - P(0, .12, .55); return col * (1 - .05 * paso(.4, 1, np.sin(np.linalg.norm(q, axis=1) * 60)) * (p[:, 1] > -.6))[:, None]
    o.tinta(raq); o.malla('g')
    b = Ropa('metal', .016); b.mas(inter(corta(elip((0, 0, 0), CR * 1.07), elip((0, 0, 0), CR * .98)), inter(plano((0, -.2, -1), -.34), plano((0, .2, 1), .56))), '#f0b030'); b.malla('b')
    j = Cuerpo('plastico', .012)
    for i, x in enumerate((-.6, -.3, 0, .3, .6)): y = -math.sqrt(max(0, 1 - (x / 1.1) ** 2 - .3)) * 1.04; j.mas(elip((x, y * .93, .45 - .2 * y), .085 if x == 0 else .06), ('#18b5c4', '#e0312f')[i % 2], .005)
    j.malla('j')
def corona(c):
    o = Ropa('metal', .015, (-6, 0, 0), P(0, .0, .06)); au = '#ffc02e'
    def cor(p):
        r = np.hypot(p[:, 0], p[:, 1]); a = np.arctan2(p[:, 0], -p[:, 1]); R0 = .74 + .14 * (p[:, 2] - .6); t = np.abs(((a / math.tau * 7) % 1) - .5) * 2; alto = .86 + .42 * (1 - t) ** 1.15; return np.maximum(np.maximum(np.abs(r - R0) - .035, .56 - p[:, 2]), (p[:, 2] - alto) * .6)
    o.mas(cor, au, .01); o.mas(toro((0, 0, .6), .75, .06), '#f0a51c', .03, .01); o.mas(toro((0, 0, .82), .77, .025), '#f0a51c', .02, .01); o.malla('g')
    j = Ropa('plastico', .013, (-6, 0, 0), P(0, .0, .06))
    for i in range(7):
        a = (i + .5) * math.tau / 7 + math.pi / 7; u = P(math.sin(a), -math.cos(a), 0)
    for i in range(7): a = i * math.tau / 7 + math.pi / 7 * 1; u = P(math.sin(a), -math.cos(a), 0); j.mas(elip(u * .86 + P(0, 0, 1.3), .065), '#ffe08a', .005)
    for i in range(-3, 4): a = i * math.tau / 14; u = P(math.sin(a), -math.cos(a), 0); j.mas(elip(u * .81 + P(0, 0, .72), .075 if i % 2 == 0 else .05), ('#e5254f', '#2f8fe8')[i % 2], .005)
    j.malla('j')
def antenas(c):
    o = Cuerpo('metal', .015); o.mas(inter(corta(elip((0, 0, 0), CR * 1.05), elip((0, 0, 0), CR * .98)), lambda p: np.abs(p[:, 1] + .12) - .07), '#8fa3b5'); o.p[0] = ('u', inter(o.p[0][1], plano((0, 0, -1), -.2)), *o.p[0][2:])
    for s in (-1, 1): o.mas(curva([(s * .36, -.12, .92), (s * .42, -.14, 1.2), (s * .58, -.16, 1.46)], [.05, .035, .035]), '#8fa3b5', .04); bola('l', (s * .6, -.16, 1.52), .125, 'nariz', ('#ff5a5f', '#35c5ff')[s > 0])
    o.malla('g')

def marco(c, x, z):
    q, n = c.sup(x, z); return float(min(q[1], c.sup(0, .12)[0][1] + .02) - .2)
def ojo_de(c): return EX.get(c.quien, (OJO[0], OJO[1]))
EX = dict(ajolote=(.5, .06), colibri=(.4, .08), quetzal=(.4, .07), tlacuache=(.4, .04), vaquita=(.42, .03), aguila=(.4, .04), armadillo=(.4, 0), coati=(.4, .03))
def patas(c, x, y, z, color, mat='plastico'):
    for s in (-1, 1):
        l = [rayo(c, s * an, z + .06) for an in (1.15, 1.4, 1.7)]; tubo('pata', [(s * x, y + .01, z + .06)] + [q + n * .035 for q, n in l], [.03, .032, .032, .03], color, mat)
def puente(o, x, r, y, z, color, g=.034): o.mas(curva([(-x + r * .92, y, z + .06), (0, y - .03, z + .12), (x - r * .92, y, z + .06)], [g] * 3), color, .02)
def lentes(c):
    x, z = ojo_de(c); r = .335 if x < .45 else .36; y = marco(c, x, z); o = Cuerpo('plastico', .013)
    for s in (-1, 1): o.mas(toro((s * x, y, z), r, .042, (90, 0, 0)), '#2a2230', .01); bola('v', (s * x, y, z), (r, .02, r), 'vidrio')
    puente(o, x, r, y, z, '#2a2230'); o.malla('g'); patas(c, x + r, y, z, '#2a2230')
def sol(c):
    x, z = ojo_de(c); y = marco(c, x, z); o = Cuerpo('plastico', .013); l = Cuerpo('ojo', .013)
    for s in (-1, 1):
        pol = [(-.33, .24), (.36, .27), (.35, -.02), (.24, -.26), (-.12, -.27), (-.3, -.08)]; pol = [(s * a, b) for a, b in pol][::s]; g = [(a * 1.16, b * 1.18) for a, b in pol]
        o.mas(extru(g, (s * x, y, z), .045, .04), '#17181f', .02); l.mas(extru(pol, (s * x, y - .035, z), .035, .03), '#2b3a55')
    l.tinta(lambda p, col: C('#141a2a') * (1 - np.clip((p[:, 2] - z + .3) / .6, 0, 1))[:, None] + C('#5a7fb0') * np.clip((p[:, 2] - z + .3) / .6, 0, 1)[:, None]); l.tinta(mancha('#cfe4ff', lambda p: np.abs((np.abs(p[:, 0]) - x) + (p[:, 2] - z) * 1.1 + .1) - .035, .012))
    o.mas(caja((0, y, z + .17), (.2, .04, .05), .03), '#17181f', .03); o.malla('g'); l.malla('l'); patas(c, x + .38, y, z + .08, '#17181f')
def forma(c, f, col, vid, k):
    x, z = ojo_de(c); y = marco(c, x, z); o = Cuerpo('plastico', .013); l = Cuerpo('nariz', .013)
    for s in (-1, 1): p = f(k); o.mas(extru([(a * 1.2, b * 1.2) for a, b in p], (s * x, y, z - .01), .05, .045), col, .02); l.mas(extru([(a * .88, b * .88) for a, b in p], (s * x, y - .045, z - .01), .035, .03), vid)
    l.tinta(mancha('#ffffff', lambda p: np.abs((np.abs(p[:, 0]) - x) * np.sign(p[:, 0]) + (p[:, 2] - z) * 1.0 + .13) - .03, .012)); puente(o, x, .3, y, z, col, .04); o.malla('g'); l.malla('l'); patas(c, x + .3, y, z + .06, col)
def corazones(c): forma(c, lambda k: [(k * .0215 * 16 * math.sin(t) ** 3, k * .0215 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2)) for t in np.linspace(0, math.tau, 36, endpoint=False)][::-1], '#ff2f68', '#c4124a', .98)
def estrellas(c): forma(c, lambda k: [((k if i % 2 == 0 else k * .58) * math.sin(i * math.pi / 5), (k if i % 2 == 0 else k * .58) * math.cos(i * math.pi / 5)) for i in range(10)][::-1], '#ffc21f', '#ef8f0c', .38)
def antifaz(c):
    x, z = ojo_de(c); cu = Cuerpo('tela', .015); base = lambda p: c.d(p)
    reg = lambda p: np.minimum(np.hypot((np.abs(p[:, 0]) - x - .03) / 1.28, (p[:, 2] - z - .02 - .22 * (np.abs(p[:, 0]) - x)) / .98) - .36, np.maximum(np.abs(p[:, 0]) - x, np.abs(p[:, 2] - z - .06) - .13)); hoyo = lambda p: np.hypot((np.abs(p[:, 0]) - x) / .97, (p[:, 2] - z) / 1.1) - .245
    f = lambda p: np.maximum(np.maximum(np.maximum(np.abs(base(p) - .035) - .03, reg(p) * .9), -hoyo(p)), p[:, 1] + .1); cu.mas(f, '#6a35d6')
    cu.tinta(mancha('#ffcf3f', lambda p: np.minimum(np.abs(reg(p) + .03) - .016, np.abs(hoyo(p) - .035) - .014), .008)); cu.malla('g', ((-1.15, -1.3, -.6), (1.15, .0, .7)))
def monoculo(c):
    x, z = ojo_de(c); y = marco(c, x, z); o = Cuerpo('metal', .013); r = .335; o.mas(toro((x, y, z), r, .045, (90, 0, 0)), '#ffbe2e'); o.malla('g'); bola('v', (x, y, z), (r, .02, r), 'vidrio')
    pts = [(x + r * .8, y, z - r * .7)]
    for zz, dx in ((-.62, .42), (-.9, .36), (-1.12, .4)): pts.append((x + dx, min(-.35, float(c.sup(min(.62, x + dx), zz)[0][1])) - .1, zz))
    k = Cuerpo('metal', .012); PT, _ = suaviza([P(*q) for q in pts], [.02] * len(pts), 8)
    for q in PT: k.mas(elip(q, .03), '#ffbe2e', .004)
    k.malla('k')
def pixel(c):
    x, z = ojo_de(c); y = marco(c, x, z); u = .092; f = ['XXXXXXXXXXXXXXX', '.XXoXXX.XXoXXX.'[:15], '.XXXoXX.XXXoXX.', '..XXXX...XXXX..']; k = (x + .34) / (7.5 * u); o = Cuerpo('plastico', .012)
    # tiras horizontales para no sumar decenas de cubos
    for j, fila in enumerate(f):
        i = 0
        while i < 15:
            if fila[i] == '.': i += 1; continue
            e = i
            while e < 15 and fila[e] != '.': e += 1
            o.mas(caja((((i + e) / 2 - 7.5) * u * k, y, z + .15 - j * u * 1.25), ((e - i) / 2 * u * k, .05, u * .64), .008), '#15161c', .002); i = e
    def bl(p, col):
        i = np.floor(p[:, 0] / (u * k) + 7.5).astype(int); j = np.round((z + .15 - p[:, 2]) / (u * 1.25)).astype(int); w = np.zeros(len(p), bool)
        for a, b in ((3, 1), (10, 1), (4, 2), (11, 2)): w |= (i == a) & (j == b)
        return np.where(w[:, None], C('#ffffff'), col)
    o.tinta(bl); o.malla('g'); patas(c, x + .36, y, z + .12, '#15161c')

def aro(c, z, angs, sale=.03, cae=0.):
    return [rayo(c, a, z - cae * math.cos(a / 1.0) if abs(a) < math.pi / 2 else z)[0] + rayo(c, a, z)[1] * sale for a in angs]
def baja(c, pts, sale): return [c.sup(x, z)[0] + c.sup(x, z)[1] * sale for x, z in pts]
def estetoscopio(c):
    o = Cuerpo('plastico', .014); ne = '#26406a'; pts = baja(c, [(-.5, -.82), (-.45, -1.0), (-.28, -1.16), (0, -1.22), (.28, -1.16), (.45, -1.0), (.5, -.82)], .05); o.mas(curva([(-.55, .1, -.72)] + pts + [(.55, .1, -.72)], [.05] * 9, 4), ne)
    q, n = c.sup(.16, -1.34); q = q + n * .06; o.mas(curva([pts[3], (pts[3] + q) / 2 + n * .04, q], [.05] * 3, 4), ne, .02); o.malla('g')
    bola('m', q + n * .02, (.17, .055, .17), 'metal', '#d5dde6', n); bola('m2', q + n * .06, (.115, .035, .115), 'plastico', '#26406a', n); bola('m3', q + n * .085, (.05, .02, .05), 'metal', '#e8eef4', n)
def corbatin(c):
    q, n = c.sup(0, -.98); q = q + n * .09; o = Ropa('tela', .013, (-14, 0, 0), q); r1, os = '#e8472b', '#a3240f'
    for s in (-1, 1): o.mas(extru([(0, -.05), (s * .36, -.19), (s * .4, 0), (s * .36, .19), (0, .05)][::s], (0, 0, 0), .075, .06), r1, .03); o.menos(elip((s * .16, -.1, 0), (.1, .035, .025)), os, .04)
    o.mas(caja((0, -.03, 0), (.085, .09, .1), .04), os, .02, .01); o.tinta(mancha('#ffe3c9', lambda p: np.where(np.abs(p[:, 0]) > .11, np.hypot((p[:, 0] * 9) % 1 - .5, (p[:, 2] * 9 + .5) % 1 - .5) / 9 - .02, 9), .007)); o.malla('g')
def tela_cuello(c, col, mat='tela', z=-.84, g=.12): o = Cuerpo(mat, .016); an = np.linspace(-2.7, 2.7, 17); o.mas(curva([rayo(c, a, z)[0] + rayo(c, a, z)[1] * .02 for a in an], [g] * 17, 2), col); return o
def paliacate(c):
    ro = '#dd1f3a'; o = tela_cuello(c, ro, z=-.83, g=.095); b = lambda p: c.d(p)
    tri = lambda p: np.maximum(np.abs(p[:, 0]) * .8 + (-p[:, 2] - .8) * .82 - .47, p[:, 2] + .8)
    o.mas(lambda p: np.maximum(np.maximum(np.abs(b(p) - .035 - .012 * np.sin(p[:, 0] * 22)) - .028, tri(p)), p[:, 1] + .05), ro, .04)
    o.tinta(mancha('#ffffff', lambda p: np.where(p[:, 1] < 0, np.minimum(np.abs(tri(p) + .07) - .013, np.where(tri(p) < -.12, np.hypot(((p[:, 0] + .075) / .15) % 1 - .5, (p[:, 2] / .15) % 1 - .5) * .15 - .026, 9)), 9), .008)); o.malla('g')
def bufanda(c):
    az, cl = '#2b7fd0', '#eaf4ff'; o = tela_cuello(c, az, z=-.83, g=.16)
    q, n = c.sup(.3, -.98); o.mas(cono(q + n * .1, c.sup(.36, -1.5)[0] + n * .08, .17, .2, (1, 1.7)), az, .05)
    def ray(p, col): a = np.where((p[:, 2] < -1.02) & (p[:, 1] < 0), p[:, 2] * 1.6, np.arctan2(p[:, 0], -p[:, 1])); w = paso(.5, .62, np.sin(a * 12))[:, None]; return col * (1 - w) + C(cl) * w
    o.tinta(ray); o.tinta(lambda p, col: col * (1 - .16 * paso(.2, 1, np.sin(p[:, 2] * 70 + np.sin(p[:, 0] * 50))))[:, None]); o.malla('g')
def flores(c):
    co = ('#ff5fa2', '#ffd23f', '#ffffff', '#b06bf2', '#ff8a3c')
    for i, a in enumerate(np.linspace(-1.75, 1.75, 11)):
        z = -.86 - .24 * max(0, math.cos(a)) ** 1.5; q, n = rayo(c, a, z); n = n * .7 + P(0, -.3, .1); n /= np.linalg.norm(n); q = q + n * .05; x = np.cross(-n, P(0, 0, 1)); x /= np.linalg.norm(x); w = np.cross(x, -n); o = Cuerpo('tela', .014)
        for k in range(5): t = k * math.tau / 5 + i; u = x * math.cos(t) + w * math.sin(t); o.mas(elip(q + u * .085 + n * .01, .072), co[i % 5], .015)
        o.mas(elip(q + n * .06, .045), '#ffb01f' if i % 5 != 1 else '#e0692a', .008, .004); o.malla('f')
        if i % 2: h = Cuerpo('plastico', .014); u = P(0, 0, -1) * .8 + x * .5; h.mas(cono(q - n * .03, q + u * .2, .06, .02), '#2f9e4f'); h.malla('h')
def medalla(c):
    o = Cuerpo('tela', .014); q, n = c.sup(0, -1.27); q = q + n * .07
    for s in (-1, 1):
        a = c.sup(s * .46, -.84)[0] + P(0, -.03, 0); b = c.sup(s * .24, -1.04)[0] + P(0, -.05, 0); pts = [P(s * .56, .1, -.72), a, b, q + (s * .04, 0, .13)]; pp, _ = suaviza(pts, [.07] * 4, 6)
        for i in range(len(pp) - 1): o.mas(cono(pp[i], pp[i+1], .075, .075, (1, 2.2)), ('#d8213c' if s < 0 else '#c2162f'), .01)
    o.malla('g'); x = np.cross(-n, P(0, 0, 1)); x /= np.linalg.norm(x); w = np.cross(x, -n)
    M = Cuerpo('metal', .012); M.mas(lambda p: np.maximum(np.hypot((p - q) @ x, (p - q) @ w) - .2, np.abs((p - q) @ n) - .035) - .012, '#ffc02e'); M.menos(lambda p: np.maximum(np.hypot((p - q) @ x, (p - q) @ w) - .16, .025 - (p - q) @ n), '#f0a01a', .01)
    ps = [((.115 if i % 2 == 0 else .055) * math.sin(i * math.pi / 5), (.115 if i % 2 == 0 else .055) * math.cos(i * math.pi / 5)) for i in range(10)][::-1]; ex = extru(ps, (0, 0, 0), .05, .012); M.mas(lambda p: ex(np.stack([(p - q) @ x, -((p - q) @ n), (p - q) @ w], 1)), '#ffe08a', .006); M.malla('m')

CABEZA = {1: gorra, 2: quirurgico, 3: mono, 4: fiesta, 5: flor, 6: audifonos, 7: birrete, 8: charro, 9: copa, 10: aureola, 11: penacho, 12: corona, 99: antenas}
CARA = {1: lentes, 2: sol, 3: corazones, 4: antifaz, 5: monoculo, 6: pixel, 7: estrellas}
CUELLO = {1: estetoscopio, 2: corbatin, 3: paliacate, 4: bufanda, 5: flores, 6: medalla}
CUBRE = {1, 2, 4, 7, 8, 9, 11, 12, 99}       # con estas, los que tienen copete van sin él
