# Arma site/s7/index.html: la página del 7º semestre («Unidad coronaria»: central de monitores, un monitor por materia).
# Por ahora solo Cardiología tiene guía (decisión de Marcos, dic 2026); las demás materias del plan salen como
# «Cama libre · Pronto». Para abrir otra materia: agregar su guía (tools-s12/guias/s7-<id>.txt) y ponerle `id` aquí.
# Uso: python3 tools-s7/build_s7.py [ruta de salida]   (idempotente; luego firmar el manifiesto)
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'site', 's7', 'index.html')
hub = json.load(open(os.path.join(ROOT, 'tools-s12', 'hub.json'), encoding='utf-8'))
G = {g['id']: g for g in hub['G'] if g.get('sem') == 7}

PLAN = [  # orden del plan de estudios de 7º
    dict(materia='Geriatría', codigo='GER'),
    dict(materia='Ginecología', codigo='GIN'),
    dict(materia='Endocrinología', codigo='END'),
    dict(materia='Reumatología', codigo='REU'),
    dict(materia='Pediatría I', codigo='PED'),
    dict(materia='Cardiología', codigo='CAR', id='cardiologia', color='#c0392b'),
    dict(materia='Campos Clínicos III', codigo='CC3'),
    dict(materia='Casos Clínicos III', codigo='CA3'),
]
items = []
for i, p in enumerate(PLAN):
    it = dict(cama=f'{i+1:02d}', materia=p['materia'], codigo=p['codigo'])
    g = G.get(p.get('id'))
    if g:
        it.update(id=g['id'], titulo=g.get('title', p['materia']), color=p.get('color', '#c0392b'),
                  descripcion=g.get('desc', ''), temas=g.get('temas', []), stats=g.get('stats', []),
                  src=f"{g['id']}/index.html")
    items.append(it)

tpl = open(os.path.join(HERE, 'pagina.html'), encoding='utf-8').read()
html = tpl.replace('/*ITEMS*/[]', json.dumps(items, ensure_ascii=False))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(html)
print(OUT, sum(1 for x in items if x.get('id')), 'guías,', len(items), 'camas')
