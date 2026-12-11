# Conecta site/calculadoras.js a index.html y app.html (<script src="calculadoras.js" defer>), justo después de
# progreso.js, o de repaso.js, o antes de </body>. Idempotente: quita el tag antes de ponerlo.
# Uso: python3 tools-calc/patch_calc.py [html…]      (sin argumentos: site/index.html y site/app.html)
import os,re,sys
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.environ.get('SITE') or os.path.join(HERE,'..','site')
TAG='<script src="calculadoras.js" defer></script>'
files=sys.argv[1:] or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]
for f in files:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<script src="calculadoras\.js"[^>]*></script>\n?','',s)
    m=re.search(r'<script[^>]*src="progreso\.js"[^>]*></script>',s) or re.search(r'<script[^>]*src="repaso\.js"[^>]*></script>',s)
    if m: s=s[:m.end()]+TAG+s[m.end():]
    else:
        i=s.rfind('</body>'); s=s[:i]+TAG+s[i:] if i>=0 else s+TAG
    open(f,'w',encoding='utf-8').write(s); print('calculadoras.js conectado en',f)
