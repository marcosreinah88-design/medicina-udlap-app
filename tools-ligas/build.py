# Arma site/ligas/<sem>.json con las decisiones de tools-ligas/<sem>.tsv (id de Estudio, página, llave del subtema).
# Uso: python3 tools-ligas/build.py [sem…]                 (sin argumentos: todos los que tengan .tsv)
#      python3 tools-ligas/build.py --juntar s5 <carpeta>  (primero junta auto.tsv y dec-*.tsv de liga.py en tools-ligas/s5.tsv)
# Formato de salida, explicado en LEEME.md. Se quitan las tarjetas retiradas en la depuración y las ligas a subtemas que ya no existen.
import glob,json,os,re,sys,unicodedata,collections
AQUI=os.path.dirname(os.path.abspath(__file__));SITE=os.environ.get('SITE') or os.path.join(AQUI,'..','site')
from guias import GUIAS,IGUAL,NOMBRES,corto,salta
lee=lambda p:json.load(open(os.path.join(SITE,p),encoding='utf-8'))
def juntar(sem,car):
    pag={corto(p):p for p in GUIAS[sem]};o={}
    for l in open(car+'/auto.tsv',encoding='utf-8'):
        i,p,k=l.rstrip('\n').split('\t')[:3];o[i]=(p,k)
    for f in glob.glob(car+'/dec-*.tsv'):
        g=re.search(r'dec-(.+)-\d+\.tsv',f)[1];S=json.load(open(f'{car}/subs-{g}.json',encoding='utf-8'))
        for l in open(f,encoding='utf-8'):
            i,n=l.rstrip('\n').split('\t')
            if n!='-': o[i]=(pag[g],S[int(n)])
    with open(f'{AQUI}/{sem}.tsv','w',encoding='utf-8') as f:
        for i in sorted(o,key=lambda i:(o[i],i)): f.write('\t'.join((i,*o[i]))+'\n')
a=sys.argv[1:]
if a[:1]==['--juntar']: juntar(a[1],a[2]);a=[a[1]]
h=lambda s:__import__('functools').reduce(lambda x,c:(x*33^c)&0xffffffff,[int.from_bytes(s.encode('utf-16-le')[i:i+2],'little') for i in range(0,len(s.encode('utf-16-le')),2)],5381)
def b36(n):
    r=''
    while n: n,d=divmod(n,36);r='0123456789abcdefghijklmnopqrstuvwxyz'[d]+r
    return r or '0'
plano=lambda s:''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn').lower()
fic=lambda s:{w[:7] for w in re.findall(r'[a-z0-9]+',plano(s)) if len(w)>3}
GEN=fic('enfermedad trastorno trastornos sindrome cancer aguda agudo cronica cronico patologias infecciones infeccion tipo alto bajo tubo otros relacionados abdomen torax guias tokio caso clinico tumores patologia')
B=lee('estudio-banco.json');IDX=lee('subtemas.json');R=set(lee('estudio-depuracion.json').get('r',[]))
X={x[0]:x for x in B['q']+B['c']};os.makedirs(SITE+'/ligas',exist_ok=True)
for sem in a or sorted(f[:-4] for f in os.listdir(AQUI) if f.endswith('.tsv')):
    P={};n=collections.Counter()
    nom={p:{k:(t[0],s) for t in IDX[p] for s,k in t[1]} for p in GUIAS[sem]}
    for l in open(f'{AQUI}/{sem}.tsv',encoding='utf-8'):
        i,p,k=l.rstrip('\n').split('\t');x=X.get(i)
        if not x or k not in nom[p] or salta(*nom[p][k]): n['sin destino']+=1;continue
        t,s=nom[p][k];s=NOMBRES.get(k,s);e=P.setdefault(p,{}).setdefault(k,{'t':t,'s':s,'c':[],'q':[],'x':[]})
        if i[0]=='q':
            # caso cuya respuesta nombra el tema: verlo desde ese tema regala el diagnóstico → solo en el repaso mezclado
            caso=re.search(r'\b(hombre|mujer|paciente|niñ[oa]|joven|masculino|femenin[oa]|varón|lactante|recién nacid[oa]|estudiante) \b|^caso clínico|\baños\b',x[3],re.I)
            tit=fic(t+' '+s)-GEN
            c='x' if caso and tit&fic(x[4][x[5]]) else 'q'
            e[c].append(i);n[c]+=1
        else:
            g=B['g'][x[1]][0];ref=f"{g[5:]}|{b36(h(x[3]+'|'+x[4]))}" if g.startswith('anki-') else 'repaso|'+i
            if ref in R: n['retiradas']+=1;continue
            if ref not in e['c']: e['c'].append(ref);n['c']+=1
    o={'v':1,'i':{a:b for a,b in IGUAL.items() if a.startswith(sem)},'p':P}
    f=f'{SITE}/ligas/{sem}.json';open(f,'w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
    tot=sum(1 for p in nom for k,v in nom[p].items() if not salta(*v))
    print(sem,dict(n),f'· {sum(map(len,P.values()))} de {tot} subtemas con práctica ·',os.path.getsize(f)//1024,'KB')
