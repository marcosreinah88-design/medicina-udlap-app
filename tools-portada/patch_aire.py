# Aire en la parte de arriba de la portada (dic 2026): la fila de botones (Calendario … Configuración) ya no
# choca con la línea «UDLAP · Licenciatura en Medicina · Cholula, Puebla», y la corona tiene espacio entre
# «Marcos David» y la R. Solo CSS; la corona sigue siendo solo un enlace. Idempotente.
# Uso: python3 tools-portada/patch_aire.py [html…]   (sin argumentos: site/index.html y site/app.html; sirve con la copia del artefacto)
import os,re,sys
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
CSS=('<style id="aireTop">'
 '@media (min-width:901px){header.hero.gut{padding-top:92px}}'
 'header.hero h1>span:last-child{margin-top:.36em}'
 '</style>')
for f in sys.argv[1:] or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<style id="aireTop">.*?</style>','',s,flags=re.S)
    i=s.rfind('</body>')
    s=s[:i]+CSS+s[i:] if i>=0 else CSS+s
    open(f,'w',encoding='utf-8').write(s);print('aire en la portada:',f)
