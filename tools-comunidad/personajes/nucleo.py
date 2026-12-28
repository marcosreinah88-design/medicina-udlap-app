"""Núcleo: figuras por campos de distancia (numpy) → malla con color → Blender Cycles."""
import bpy, numpy as np, math, os
from skimage.measure import marching_cubes
from mathutils import Vector, Matrix
F = np.float32

def hexa(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)
def C(c): return hexa(c) if isinstance(c, str) else np.asarray(c, F)
def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def giro(rx=0, ry=0, rz=0):
    return np.array(Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(ry), 3, 'Y') @ Matrix.Rotation(math.radians(rx), 3, 'X'), F)

# ---- primitivas: p (N,3) → distancia
def elip(c, r, rot=None):
    c = np.array(c, F); r = np.array(r if hasattr(r, '__len__') else (r,) * 3, F)
    R = None if rot is None else giro(*rot)
    def f(p):
        q = p - c
        if R is not None: q = q @ R
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1) + 1e-6
        return k0 * (k0 - 1) / k1
    return f
def cono(a, b, ra, rb, aplana=None):
    """Cápsula de radios distintos. aplana=(eje, factor): la hace plana en ese eje."""
    a = np.array(a, F); b = np.array(b, F); ba = b - a; l = float(ba @ ba)
    def f(p):
        q = p - a
        t = np.clip(q @ ba / l, 0, 1); d = q - t[:, None] * ba
        if aplana: d = d.copy(); d[:, aplana[0]] *= aplana[1]
        return (np.linalg.norm(d, axis=1) - (ra + (rb - ra) * t)) / (max(1, aplana[1]) if aplana else 1)
    return f
def suaviza(pts, rs, n=6):
    """Catmull-Rom: puntos y radios intermedios para que las colas y tallos no se vean quebrados."""
    P = np.array([np.append(np.array(a, F), r) for a, r in zip(pts, rs)], F); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); o = []
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = Q[i-1:i+3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o.append(P[-1]); o = np.array(o, F); return o[:, :3], np.maximum(o[:, 3], .004)
def curva(pts, rs, n=6):
    if n and len(pts) > 2: pts, rs = suaviza(pts, rs, n)
    fs = [cono(pts[i], pts[i+1], rs[i], rs[i+1]) for i in range(len(pts) - 1)]
    return lambda p: np.min([f(p) for f in fs], axis=0)
def toro(c, R, r, rot=None, plano=1):
    c = np.array(c, F); M = None if rot is None else giro(*rot)
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        return np.hypot(np.hypot(q[:, 0], q[:, 1]) - R, q[:, 2] * plano) - r
    return f
def caja(c, b, r=.03, rot=None):
    c = np.array(c, F); b = np.array(b, F) - r; M = None if rot is None else giro(*rot)
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        d = np.abs(q) - b
        return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - r
    return f
def disco(c, R, h, r=.03, rot=None):
    c = np.array(c, F); M = None if rot is None else giro(*rot)
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        dx = np.hypot(q[:, 0], q[:, 1]) - R + r; dz = np.abs(q[:, 2]) - h + r
        return np.hypot(np.maximum(dx, 0), np.maximum(dz, 0)) + np.minimum(np.maximum(dx, dz), 0) - r
    return f
def cascara(f, g): return lambda p: np.abs(f(p)) - g
def corta(f, h): return lambda p: np.maximum(f(p), -h(p))
def inter(f, h): return lambda p: np.maximum(f(p), h(p))
def plano(n, d):
    n = np.array(n, F); n = n / np.linalg.norm(n); return lambda p: p @ n - d
def espejo(f):
    def g(p):
        q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return f(q)
    return g
def extru(poli, c, h, r=.03, rot=None):
    """Polígono 2D (x,z) con grosor en y."""
    P = np.array(poli, F); c = np.array(c, F); M = None if rot is None else giro(*rot)
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        x = q[:, [0, 2]]; d = np.full(len(x), 1e9, F); s = np.ones(len(x), F); n = len(P)
        for i in range(n):
            a = P[i]; b = P[i-1]; e = b - a; w = x - a
            t = np.clip(w @ e / (e @ e), 0, 1); k = w - t[:, None] * e; d = np.minimum(d, (k * k).sum(1))
            c1 = x[:, 1] >= a[1]; c2 = x[:, 1] < b[1]; c3 = e[0] * w[:, 1] > e[1] * w[:, 0]
            s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        dx = s * np.sqrt(d) + r; dz = np.abs(q[:, 1]) - h + r
        return np.hypot(np.maximum(dx, 0), np.maximum(dz, 0)) + np.minimum(np.maximum(dx, dz), 0) - r
    return f

class Cuerpo:
    """Unión suave de primitivas con color."""
    def __init__(s, mat='piel', res=.022, pelo=0): s.p = []; s.mat = mat; s.res = res; s.tintas = []; s.pelo = pelo; s.boca = None
    def mas(s, f, color, k=.08, kc=None): s.p.append(('u', f, C(color), k, kc if kc is not None else k)); return s
    def menos(s, f, color=None, k=.04): s.p.append(('r', f, None if color is None else C(color), k, k)); return s
    def tinta(s, f): s.tintas.append(f); return s      # f(p, col) → col
    def d(s, p, color=False):
        p = np.asarray(p, F); D = None
        for op, f, c, k, kc in s.p:
            e = f(p).astype(F)
            if D is None: D = e; col = np.tile(c, (len(p), 1)) if color else None; continue
            if op == 'u':
                h = np.clip(.5 + .5 * (D - e) / k, 0, 1)
                if color: hc = np.clip(.5 + .5 * (D - e) / kc, 0, 1)[:, None]; col = col * (1 - hc) + c * hc
                D = D * (1 - h) + e * h - k * h * (1 - h)
            else:
                h = np.clip(.5 - .5 * (D + e) / k, 0, 1)
                if color and c is not None: hc = h[:, None]; col = col * (1 - hc) + c * hc
                D = D * (1 - h) - e * h + k * h * (1 - h)
        return (D, col) if color else D
    def sup(s, x, z, y0=-2.6, y1=1.):
        """Punto de la superficie visto desde el frente, y su normal."""
        y = np.arange(y0, y1, .01, dtype=F); P = np.stack([np.full_like(y, x), y, np.full_like(y, z)], 1)
        d = s.d(P); i = int(np.argmax(d < 0))
        if d[i] >= 0: i = int(np.argmin(np.abs(d)))
        q = P[i]; e = .01; I = np.eye(3, dtype=F) * e
        n = s.d(q + I) - s.d(q - I); return q, n / np.linalg.norm(n)
    def malla(s, nombre, caja_=None):
        lo, hi = caja_ or s.limites(); r = s.res
        ax = [np.arange(lo[i], hi[i] + r, r, dtype=F) for i in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); sh = G.shape[:3]; G = G.reshape(-1, 3)
        D = np.concatenate([s.d(G[i:i+400000]) for i in range(0, len(G), 400000)]).reshape(sh)
        v, t, _, _ = marching_cubes(D, 0, spacing=(r,) * 3); v = (v + np.array(lo)).astype(F)
        e = r * .7; I = np.eye(3, dtype=F) * e
        n = np.stack([s.d(v + I[i]) - s.d(v - I[i]) for i in range(3)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        _, col = s.d(v, True); col0 = col
        for f in s.tintas: col = f(v, col)
        if s.boca is not None: w = paso(.012, -.004, s.boca(v))[:, None]; col = col * (1 - w) + col0 * w   # las manchas no pintan el interior de la boca
        return pon(nombre, v, t, col, n, s.mat)
    def limites(s):
        r = .09; ax = [np.arange(a, b, r, dtype=F) for a, b in ((-2.6, 2.6), (-2.6, 2.2), (-2.2, 2.8))]
        G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); q = G[s.d(G) < r * 1.2]
        return q.min(0) - .08, q.max(0) + .08

def pon(nombre, v, t, col, n, mat):
    me = bpy.data.meshes.new(nombre); me.from_pydata(v.tolist(), [], t.tolist())
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.concatenate([np.clip(col, 0, 1), np.ones((len(v), 1), F)], 1).astype(F).ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if n is not None: me.normals_split_custom_set_from_vertices(n.tolist())
    me.materials.append(material(mat)); o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o)
    return o

MATS = dict(  # rugosidad, sss, barniz, brillo de tela, metal, relieve
    piel=(.52, .12, .05, .25, 0, 0), pelo=(.62, .1, 0, .5, 0, .25), pluma=(.42, .06, .2, .5, 0, .12), humedo=(.3, .18, .45, 0, 0, 0),
    cuero=(.45, .05, .2, .1, 0, .3), ojo=(.25, 0, .55, 0, 0, 0), nariz=(.25, .05, .6, 0, 0, 0), tela=(.8, .02, 0, .8, 0, .35),
    plastico=(.22, .02, .6, 0, 0, 0), metal=(.22, 0, .3, 0, 1, 0), linea=(.5, 0, 0, 0, 0, 0), concha=(.35, .04, .5, 0, 0, .15))
def material(nombre):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if nombre == 'luz':
        b.inputs['Base Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 1.1; return m
    if nombre == 'vidrio':
        b.inputs['Base Color'].default_value = (.75, .9, 1, 1); b.inputs['Alpha'].default_value = .05; b.inputs['Roughness'].default_value = .1; b.inputs['Coat Weight'].default_value = .3; return m
    r, sss, coat, sheen, metal, rel = MATS[nombre]
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = r; b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .45, .3); b.inputs['Subsurface Scale'].default_value = .12
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08 if nombre in ('ojo', 'nariz') else .2
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .4; b.inputs['Metallic'].default_value = metal
    if rel:
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = {'tela': 60, 'cuero': 22, 'concha': 9}.get(nombre, 16); no.inputs['Detail'].default_value = 6
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        if nombre == 'pelo': no.inputs['Scale'].default_value = 26
        if nombre in ('pelo', 'pluma'): mp.inputs['Scale'].default_value = (2.2, 1, .5)
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], no.inputs['Vector'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = rel; bu.inputs['Distance'].default_value = .05
        nt.links.new(no.outputs['Fac'] if 'Fac' in no.outputs else no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m

def bola(nombre, c, r, mat, color='#ffffff', n=None, rot=None):
    """Esfera aplastable; n = normal de la superficie (su eje y local mira hacia afuera)."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40); o = bpy.context.object; o.name = nombre
    for p in o.data.polygons: p.use_smooth = True
    r = r if hasattr(r, '__len__') else (r,) * 3; o.scale = r; o.location = [float(x) for x in c]
    if n is not None:
        y = -Vector([float(x) for x in n]); x = y.cross(Vector((0, 0, 1))).normalized(); z = x.cross(y).normalized()
        o.rotation_euler = Matrix((x, y, z)).transposed().to_euler()
    if mat not in ('luz', 'vidrio'):
        a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        v = np.array([w.co for w in o.data.vertices], F); col = color(v) if callable(color) else np.tile(C(color), (len(v), 1))
        a.data.foreach_set('color', np.concatenate([col, np.ones((len(v), 1), F)], 1).astype(F).ravel())
    o.data.materials.append(material(mat)); return o

def tubo(nombre, pts, r, color, mat='linea', cierra=False):
    cu = bpy.data.curves.new(nombre, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); rs = r if hasattr(r, '__len__') else [r] * len(pts)
    for q, a, b in zip(sp.points, pts, rs): q.co = (*[float(x) for x in a], 1); q.radius = float(b)
    sp.use_endpoint_u = True; sp.order_u = 3; sp.resolution_u = 8; sp.use_cyclic_u = cierra
    o = bpy.data.objects.new(nombre, cu); bpy.context.scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.append(C(color), 1), len(me.vertices)).astype(F))
    for p in me.polygons: p.use_smooth = True
    me.materials.clear(); me.materials.append(material(mat)); o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o)
    if not cierra:
        for q, b in ((pts[0], rs[0]), (pts[-1], rs[-1])): bola(nombre + 'p', q, b, mat, color)
    return o

def limpia():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def luz(pos, tam, w, color=(1, 1, 1), a=(0, 0, .1)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = w; l.color = color; o = bpy.data.objects.new('l', l); o.location = pos
    o.rotation_euler = (Vector(a) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def escena(tam=384, muestras=48):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = muestras; s.cycles.use_denoising = True; s.cycles.seed = 3
    s.render.resolution_x = s.render.resolution_y = tam; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'
    s.cycles.max_bounces = 6; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    ca = bpy.data.cameras.new('c'); ca.lens = 106; ca.sensor_width = 36; o = bpy.data.objects.new('c', ca); s.collection.objects.link(o)
    o.location = (0, -10.6, 1.1); o.rotation_euler = (Vector((0, 0, .17)) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    w = bpy.data.worlds.get('W') or bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.86, .92, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    luz((-3.4, -4.6, 5.4), 2.8, 400, (1, .95, .88)); luz((5, -4, .5), 4, 80, (.85, .92, 1)); luz((-3.2, 3.6, 2.6), 1.8, 260, (1, .93, .85)); luz((3.4, 3.6, 2.2), 1.8, 330, (.88, .95, 1))
def toma(ruta): s = bpy.context.scene; s.render.filepath = ruta; bpy.ops.render.render(write_still=True)

def rayo(c, a, z, x0=0., y0=.06):
    """Superficie del cuerpo a la altura z, mirando desde afuera en el ángulo a (0 = al frente)."""
    u = np.array((math.sin(a), -math.cos(a), 0), F); t = np.arange(2.4, 0, -.01, dtype=F); P = np.array((x0, y0, z), F) + t[:, None] * u
    d = c.d(P); q = P[int(np.argmax(d < 0))]; e = .01; I = np.eye(3, dtype=F) * e; n = c.d(q + I) - c.d(q - I); return q, n / np.linalg.norm(n)
