# Índice de subtemas de cada guía (site/subtemas.json), en el orden de la página. Lo usa «Plan para hoy» de la portada
# para proponer lo que falta ver. Se rehace con la misma lista que los totales:
#   node tools-amboss/harvest.js > /tmp/sub.tsv && python3 tools-progreso/indice.py /tmp/sub.tsv
# También mete en tools-amboss/notas.src.js (NAVI) qué botón abre cada tema en las guías que lo arman al tocarlo; después: tools-amboss/build.py
# Formato: {"<página>":[[tema,[[subtema,llave],…]],…]}; la llave es la de carrera-vistos y __mn.ir().
import json,os,re,sys
SAL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site','subtemas.json')
lim=lambda x:re.sub(r'[✓★†*]','',re.sub(r'^\s*(clase|tema)?\s*\d+(\.\d+)*\s*[·.\-:)]?\s*','',' '.join(x.split()),flags=re.I)).strip()
o={};nav={}
for l in open(sys.argv[1],encoding='utf-8'):
    f,c,s,_,k,n=l.rstrip('\n').split('\t')
    if f in('x/svb/index.html','x/triage-clase/index.html'): continue   # diapositivas: sin vistos
    if k.startswith('›'): k=' '+k
    if k.endswith(' ›'): k+=' '   # la llave de un tema sin subtemas termina en « › »
    if n!='-1':
        b=nav.setdefault(f,{}).setdefault(k.split(' › ')[0],[])
        if int(n) not in b: b.append(int(n))
    c=lim(c);g=o.setdefault(f,[])
    if not g or g[-1][0]!=c: g.append([c,[]])
    g[-1][1].append([lim(s),k])
json.dump(o,open(SAL,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
NS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tools-amboss','notas.src.js')
t=open(NS,encoding='utf-8').read()
t=re.sub(r'/\*NAVI\*/.*?/\*/NAVI\*/',lambda m:'/*NAVI*/'+json.dumps(nav,ensure_ascii=False,separators=(',',':'))+'/*/NAVI*/',t,flags=re.S);open(NS,'w',encoding='utf-8').write(t)
print(len(o),'guías',sum(len(t[1]) for g in o.values() for t in g),'subtemas',os.path.getsize(SAL)//1024,'KB')
