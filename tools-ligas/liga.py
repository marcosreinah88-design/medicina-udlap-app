# Propone a qué subtema va cada tarjeta y pregunta de Estudio (site/estudio-banco.json) por parecido de texto (TF-IDF).
# Uso: python3 tools-ligas/liga.py s5 <textos.json> <carpeta de salida>
#   textos.json: salida de textos.js · deja auto.tsv (seguras) y lote-NN.txt (dudosas, para revisarlas una por una).
# Las decisiones (auto + revisión) se guardan en tools-ligas/<sem>.tsv; build.py arma site/ligas/<sem>.json con ellas.
import json,math,os,re,sys,unicodedata,collections
AQUI=os.path.dirname(os.path.abspath(__file__));SITE=os.path.join(AQUI,'..','site')
from guias import ESTRICTAS,GUIAS,corto,salta
sem,txt,sal=sys.argv[1:4];os.makedirs(sal,exist_ok=True)
T=json.load(open(txt,encoding='utf-8'));IDX=json.load(open(SITE+'/subtemas.json',encoding='utf-8'));B=json.load(open(SITE+'/estudio-banco.json',encoding='utf-8'))
def plano(s): return ''.join(c for c in unicodedata.normalize('NFD',str(s)) if unicodedata.category(c)!='Mn').lower()
VACIAS=set('para como cual cuales cuando donde entre sobre desde hasta segun este esta estos estas pero porque tiene tienen paciente pacientes caso clinico anos siguiente siguientes correcta correcto opcion todas ninguna puede pueden debe deben mas menos sin con del los las una uno que por son ser muy the and'.split())
def fichas(s): return [w[:6] for w in re.findall(r'[a-z0-9]+',plano(s)) if len(w)>2 and w not in VACIAS]
gn={g[0]:i for i,g in enumerate(B['g'])}
auto=open(sal+'/auto.tsv','w',encoding='utf-8');dud=collections.defaultdict(list);cuenta=collections.Counter()
for pag,ids in GUIAS[sem].items():
    subs=[(t[0],n,k) for t in IDX[pag] for n,k in t[1] if not salta(t[0],n)]
    docs=[]
    for t,n,k in subs:
        c=collections.Counter(fichas(T[pag].get(k,'')))
        for w in fichas(n): c[w]+=6
        for w in fichas(t): c[w]+=4
        docs.append(c)
    N=len(docs);df=collections.Counter(w for d in docs for w in d);idf={w:math.log(1+N/df[w]) for w in df}
    vec=[]
    for d in docs:
        v={w:(1+math.log(c))*idf[w] for w,c in d.items()};m=math.sqrt(sum(x*x for x in v.values())) or 1
        vec.append({w:x/m**.7 for w,x in v.items()})
    tem=[set(fichas(t)) for t,_,_ in subs]
    for gid in ids:
        gi=gn[gid]
        for tipo,lista in(('q',B['q']),('c',B['c'])):
            for x in lista:
                if x[1]!=gi: continue
                resp=x[4][x[5]] if tipo=='q' else x[4]
                c=collections.Counter(fichas(x[3])+fichas(resp)*2+(fichas(x[6]) if tipo=='q' else []))
                q={w:(1+math.log(n))*idf[w] for w,n in c.items() if w in idf};m=math.sqrt(sum(v*v for v in q.values())) or 1
                te=set(fichas(x[2]))
                p=[]
                for i,v in enumerate(vec):
                    s=sum(a*v.get(w,0) for w,a in q.items())/m
                    if te and tem[i]: s*=1+1.2*len(te&tem[i])/len(te|tem[i])
                    p.append((s,i))
                p.sort(reverse=True);s1,i1=p[0];s2=p[1][0]
                sure=corto(pag) not in ESTRICTAS and s1>0 and s1/(s2 or 1e-9)>1.75 and len(q)>=4
                cuenta[gid,'auto' if sure else 'dudosa']+=1
                if sure: auto.write(f'{x[0]}\t{pag}\t{subs[i1][2]}\t{s1/(s2 or 1e-9):.2f}\n')
                else: dud[pag].append((i1,tipo,x,resp,[i for _,i in p[:7]]))
    # lotes por guía, con las del mismo tema juntas
    L=sorted(dud[pag],key=lambda z:z[0])
    for n in range(0,len(L),220):
        with open(f"{sal}/lote-{corto(pag)}-{n//220:02d}.txt",'w',encoding='utf-8') as f:
            f.write('SUBTEMAS\n')
            for i in sorted({i for z in L[n:n+220] for i in z[4]}): f.write(f'{i} = {subs[i][0]} › {subs[i][1]}\n')
            f.write('\nTARJETAS Y PREGUNTAS (id | candidatos | tema original | pregunta => respuesta)\n')
            for _,tipo,x,r,c in L[n:n+220]: f.write(' '.join(f"{x[0]} | {','.join(map(str,c))} | {x[2]} | {x[3][:330]} => {r[:160]}".split())+'\n')
    json.dump([s[2] for s in subs],open(f"{sal}/subs-{corto(pag)}.json",'w',encoding='utf-8'),ensure_ascii=False)
for k,v in sorted(cuenta.items()): print(*k,v)
