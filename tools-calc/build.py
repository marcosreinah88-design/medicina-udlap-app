# Arma site/calculadoras.js (motor + defs/*.js + TEMAS de mapa.tsv) y la tabla de botones de las guías
# (tools-amboss/calc.src.js). Al final corre tools-amboss/build.py para regenerar site/amboss.js.
# Uso: python3 tools-calc/build.py        (SITE=<carpeta> para escribir también en una copia del artefacto)
# mapa.tsv: id<TAB>página<TAB>tema<TAB>subtema   (página = ruta como data-amb-p, p. ej. s7/cardiologia/index.html;
#           tema y subtema tal cual salen en tools-amboss/harvest.js; subtema vacío = tema sin subtemas)
import os,re,sys,json,subprocess,unicodedata
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..')
SITE=os.environ.get('SITE') or os.path.join(ROOT,'site')
DEFS=os.path.join(HERE,'defs'); MAPA=os.path.join(HERE,'mapa.tsv'); MOTOR=os.path.join(HERE,'motor.src.js')
EVAL=os.path.join(HERE,'evaluar.js'); CALCSRC=os.path.join(ROOT,'tools-amboss','calc.src.js')
AMB=os.path.join(ROOT,'tools-amboss','build.py')

def norm(s):  # IDÉNTICA a la de tools-amboss/build.py
    s=unicodedata.normalize('NFD',s); s=''.join(c for c in s if unicodedata.category(c)!='Mn').lower()
    s=re.sub(r'^\s*(clase|tema)?\s*\d+(\.\d+)*\s*[·.\-:)]?\s*','',s)
    s=re.sub(r'\s*\d+\s*(img|imagen(es)?|tarjetas?)\b.*$','',s)
    s=re.sub(r'[✓★†*]','',s); return re.sub(r'\s+',' ',s).strip()

# 1) definiciones: id y nombre de cada CALC({...}) de nivel superior (el primer id:/nombre: de cada bloque)
ARTED=os.path.join(HERE,'arte')
arte_src=''.join(open(os.path.join(ARTED,f),encoding='utf-8').read()+'\n' for f in sorted(os.listdir(ARTED)) if f.endswith('.js')) if os.path.isdir(ARTED) else ''
defs_files=sorted(f for f in os.listdir(DEFS) if f.endswith('.js')) if os.path.isdir(DEFS) else []
defs_src=''
calcs={}  # id -> nombre
for f in defs_files:
    t=open(os.path.join(DEFS,f),encoding='utf-8').read(); defs_src+=t+'\n'
    for bloque in t.split('CALC(')[1:]:
        mi=re.search(r'\bid:"([^"]+)"',bloque); mn=re.search(r'\bnombre:"([^"]+)"',bloque)
        if mi: calcs[mi.group(1)]=mn.group(1) if mn else mi.group(1)

# 2) mapa.tsv
if not os.path.exists(MAPA):
    open(MAPA,'w',encoding='utf-8').write('# id_calculadora\tpágina\ttema\tsubtema   (tema y subtema tal cual salen en tools-amboss/harvest.js)\n')
maps=[]  # (id, página, tema, subtema)
for ln in open(MAPA,encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    p=ln.split('\t'); p+=['']*(4-len(p)); maps.append(tuple(x.strip() for x in p[:4]))
errores=0
faltan=sorted({m[0] for m in maps if m[0] not in calcs})
if faltan:
    print('AVISO: mapa.tsv trae ids que no existen en defs/: '+', '.join(faltan),file=sys.stderr); errores=1

# 3) TEMAS = {id:[[página,tema,subtema],…]}
temas={}
for i,pg,tm,sb in maps: temas.setdefault(i,[]).append([pg,tm,sb])

def js_json(o):  # JSON seguro para ir dentro de un comentario/literal JS
    return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('*/','*\\/')

# 4) site/calculadoras.js
if not os.path.exists(MOTOR):
    print('AVISO: falta tools-calc/motor.src.js; no se escribe site/calculadoras.js',file=sys.stderr)
else:
    partes=['/* Calculadoras tipo MDCalc (fuente: tools-calc/, se arma con python3 tools-calc/build.py) */\n(function(){ if(window.Calc)return; var DEFS=[];function CALC(d){DEFS.push(d)}\n',
        open(EVAL,encoding='utf-8').read(), defs_src, 'var ARTE={};var CUERPO="";\n', arte_src,
        'var TEMAS=/*TEMAS*/'+js_json(temas)+'/*FIN-TEMAS*/;\n',
        open(MOTOR,encoding='utf-8').read(), '\n})();\n']
    os.makedirs(SITE,exist_ok=True)
    open(os.path.join(SITE,'calculadoras.js'),'w',encoding='utf-8').write(''.join(partes))
    print('calculadoras.js:',len(calcs),'calculadoras,',len(maps),'enlaces a guías')

# 5) tabla para las guías: «página|norm(tema) › norm(subtema)» → [[id,nombre],…]
tab={}
for i,pg,tm,sb in maps:
    if i not in calcs: continue
    key=pg+'|'+norm(tm)+' › '+norm(sb)
    tab.setdefault(key,[])
    if [i,calcs.get(i,i)] not in tab[key]: tab[key].append([i,calcs.get(i,i)])
src=open(CALCSRC,encoding='utf-8').read()
src=re.sub(r'/\*CALCTAB\*/.*?/\*FIN-CALCTAB\*/',lambda m:'/*CALCTAB*/'+js_json(tab)+'/*FIN-CALCTAB*/',src,flags=re.S)
open(CALCSRC,'w',encoding='utf-8').write(src)
print('calc.src.js: tabla con',len(tab),'claves')

# 6) regenerar site/amboss.js
r=subprocess.run([sys.executable,AMB])
if r.returncode: errores=errores or 1
sys.exit(1 if errores else 0)
