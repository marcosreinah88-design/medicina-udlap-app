"""Arma pics.json (lista A2 de figuras.py) para patch_anatomia2_imgs.py. Uso: build_pics.py <figs.tsv> <salida.json>"""
import sys,os,re,json,html
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,'figuras.py')).read())
mods={}
for l in open(sys.argv[1],encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=2: mods[p[0]]=p[1].strip()
CROP={'2418':'se omitieron las micrografías','2308':'se omitió la micrografía','2310':'se omitió la micrografía','2605':'se omitió la micrografía','1818':'se omitió la micrografía','Figure_28_02_06':'se omitieron las micrografías'}
SVG={'couinaud':'**Segmentos de Couinaud** (I–VIII): la línea de Cantlie (vesícula → vena cava) separa el hígado derecho del izquierdo; el segmento I (caudado) drena directo a la cava.',
     'hernias':'**Hernias inguinales**: la directa sale por el triángulo de Hesselbach, medial a los vasos epigástricos inferiores; la indirecta entra por el anillo inguinal profundo, lateral a ellos, y baja por el conducto.'}
def h(s): return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',html.escape(s,quote=False))
out=[]
for src,o,t,pie in A2:
    if src.endswith('.svg'):
        out.append([src,t,h(SVG[o]),'Esquema propio']); continue
    c='OpenStax, Anatomy & Physiology 2e, sección «%s» · CC BY 4.0'%mods[src]
    for k,v in CROP.items():
        if src.startswith(k): c+=' · '+v
    out.append([o+'.webp',t,h(pie),c+' · rótulos traducidos al español'])
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(len(out))
