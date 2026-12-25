"""Genera las capas finales: base de cada animal por gesto, y cada pieza ajustada a ese animal con su sombra."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ropa import *; from PIL import Image
SAL = sys.argv[1]; TMP = os.environ.get('TMPDIR', '/tmp'); QUIEN = [int(x) for x in sys.argv[2].split(',')]; T = 384; SOLO = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(SAL, exist_ok=True); COPETE = {'quetzal', 'xolo'}
def lee(r): return np.asarray(Image.open(r).convert('RGBA'), F) / 255
def guarda(a, r, q=86): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(r, 'WEBP', quality=q, method=6)
def monta(an, g, sin):
    limpia(); escena(T, 40); SIN[0] = sin; c = ANIMALES[an](g); c.quien = ANIMALES[an].__name__; return c
for an in QUIEN:
    n = ANIMALES[an].__name__; tmp = f'{TMP}/tmp{an}'
    for sin in ((False, True) if n in COPETE else (False,)):
        for g in ('feliz', 'triste', 'normal'):
            if SOLO and g != 'normal': continue
            c = monta(an, g, sin); r = f'{tmp}_{g}.png'; toma(r)
            if not SOLO or 'base' in SOLO: guarda(lee(r), f'{SAL}/{an}{"s" if sin else ""}{g[0]}.webp')
        A = lee(f'{tmp}_normal.png'); base = [o for o in bpy.data.objects if o.type == 'MESH']; nb = {o.name for o in base}; bpy.context.scene.cycles.samples = 28
        for t, L in (('h', CABEZA), ('f', CARA), ('n', CUELLO)):
            for k, f in L.items():
                cub = t == 'h' and k in CUBRE
                if (n in COPETE and cub != sin) or (SOLO and f'{t}{k}' not in SOLO): continue
                try: f(c)
                except Exception as e: print('FALLO', n, t, k, e, flush=True); continue
                toma(tmp + '_b.png'); B = lee(tmp + '_b.png')
                for o in base: o.is_holdout = True
                toma(tmp + '_m.png'); M = lee(tmp + '_m.png')
                for o in base: o.is_holdout = False
                for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.name not in nb]: bpy.data.objects.remove(o)
                la, lb = A[..., :3].mean(-1) + .02, B[..., :3].mean(-1) + .02; s = np.clip((1 - lb / la - .05) * 1.05, 0, .6) * (A[..., 3] > .98) * (M[..., 3] < .98)
                a = M[..., 3]; t_ = a + s * (1 - a); rgb = M[..., :3] * (a / np.maximum(t_, 1e-4))[..., None] + np.array((.12, .05, .04)) * (s * (1 - a) / np.maximum(t_, 1e-4))[..., None]
                guarda(np.dstack([rgb, t_]), f'{SAL}/{an}{t}{k}.webp', 82)
        print('listo', n, sin, flush=True)
