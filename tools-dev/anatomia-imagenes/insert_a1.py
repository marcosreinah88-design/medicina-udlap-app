"""Inserta las figuras de Anatomía Humana I (lista A1 de figuras.py) en tools-s12/guias/s2-anatomia-humana-i.txt.
Idempotente: borra antes las líneas '^ ' que apunten a imágenes de esta lista o a los esquemas propios."""
import sys,os,re
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,'figuras.py')).read())
txt,figs_tsv=sys.argv[1],sys.argv[2]
mods={}
for l in open(figs_tsv,encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=2: mods[p[0]]=p[1].strip()
def credit(src):
    c='OpenStax, Anatomy & Physiology 2e, sección «%s» · CC BY 4.0'%mods[src]
    if src.startswith('1611'): c+=' · modificación de obra de Mikael Häggström'
    if src.startswith('1811'): c+=' · se omitió la micrografía'
    return c+' · rótulos traducidos al español'
items=[(t,s,'^ %s.webp :: %s :: %s'%(o,pie,credit(src))) for (src,o,t,s,pie) in A1]
items.insert(0,('Miembro superior: hombro, brazo y plexo braquial','Plexo braquial','^ plexo-braquial.svg :: Esquema del **plexo braquial**: raíces (C5–T1) → troncos → divisiones → cordones → ramas terminales (musculocutáneo, axilar, radial, mediano y cubital). :: Esquema propio'))
items.insert(0,('Cuello: fascias, triángulos, músculos y plexo cervical','Músculos y triángulos','^ triangulos-cuello.svg :: **Triángulos del cuello**: el esternocleidomastoideo separa el anterior (submandibular, submentoniano, carotídeo y muscular) del posterior (occipital y supraclavicular). :: Esquema propio'))
names={l.split(' ::')[0] for _,_,l in items}
L=[l for l in open(txt,encoding='utf-8').read().split('\n') if not (l.startswith('^ ') and l.split(' ::')[0] in names)]
out=[];tema=sub=None
pend={}
for t,s,l in items: pend.setdefault((t,s),[]).append(l)
def flush():
    if (tema,sub) in pend: out.extend(pend.pop((tema,sub)))
for l in L:
    if l.startswith('# '):
        flush(); tema=l[2:].strip(); sub=None
    elif l.startswith('## '):
        flush(); sub=l[3:].strip()
    elif l.startswith('? ') or l.startswith('Q '):
        flush(); sub=None
    out.append(l)
flush()
if pend: sys.exit('Sin lugar: %r'%list(pend))
open(txt,'w',encoding='utf-8').write('\n'.join(out))
print('ok',len(items))
