# «Mi progreso» + cuenta regresiva (site/progreso.js). Idempotente.
# 1) Mete en progreso.js la tabla de subtemas por guía (totales.json; rehacerla con:
#    node tools-amboss/harvest.js > /tmp/sub.tsv && python3 tools-progreso/patch_progreso.py --totales /tmp/sub.tsv)
# 2) Conecta <script src="progreso.js"> después de repaso.js en index.html/app.html, o antes de </body> en la copia del artefacto.
# Uso: python3 tools-progreso/patch_progreso.py [html…]      (sin argumentos: site/index.html y site/app.html)
import os,re,sys,json,collections
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','site')
args=sys.argv[1:]
if args[:1]==['--totales']:
    c=collections.Counter(l.split('\t')[0] for l in open(args[1],encoding='utf-8') if l.strip())
    c={k:v for k,v in sorted(c.items()) if k not in ('x/svb/index.html','x/triage-clase/index.html')}  # diapositivas: sin notas ni vistos
    json.dump(c,open(os.path.join(HERE,'totales.json'),'w'),ensure_ascii=False,indent=0); args=args[2:]
tot=json.load(open(os.path.join(HERE,'totales.json'),encoding='utf-8'))
for js in [os.path.join(SITE,'progreso.js')]+[os.path.join(os.path.dirname(a),'progreso.js') for a in args if os.path.exists(os.path.join(os.path.dirname(a),'progreso.js'))]:
    s=open(js,encoding='utf-8').read()
    s=re.sub(r'/\*TOT\*/.*?/\*/TOT\*/','/*TOT*/'+json.dumps(tot,ensure_ascii=False,separators=(',',':'))+'/*/TOT*/',s,flags=re.S)
    open(js,'w',encoding='utf-8').write(s)
files=args or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]
TAG='<script src="progreso.js" defer></script>'
for f in files:
    s=open(f,encoding='utf-8').read()
    s=s.replace(TAG,'')
    m=re.search(r'<script[^>]*src="repaso\.js"[^>]*></script>',s)
    if m: s=s[:m.end()]+TAG+s[m.end():]
    else:
        i=s.rfind('</body>'); s=s[:i]+TAG+s[i:] if i>=0 else s+TAG
    open(f,'w',encoding='utf-8').write(s); print('progreso.js conectado en',f)
