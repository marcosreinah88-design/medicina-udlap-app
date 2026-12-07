# Efectos interactivos de la portada: barra fija, «Volver arriba», botones magnéticos, luz que sigue al cursor
# y tarjetas con inclinación (inter.css + inter.js).
# Uso: python3 tools-interaccion/patch_inter.py site/index.html site/app.html
#      python3 tools-interaccion/patch_inter.py --artefacto <copia del artefacto.html>   (igual; la barra ya no deja hueco arriba porque --mv-top vale 0 ahí)
# Idempotente: reemplaza los bloques <style id="inter"> y <script id="inter-js"> si ya existen.
# Va justo antes del bloque de tools-movil (o al final del archivo) para quedar después de anim.js.
import re,sys,os
D=os.path.dirname(os.path.abspath(__file__))
CSS=open(os.path.join(D,'inter.css'),encoding='utf-8').read().strip()
JS=open(os.path.join(D,'inter.js'),encoding='utf-8').read().strip()
BLK='<style id="inter">\n'+CSS+'\n</style>\n<script id="inter-js">\n'+JS+'\n</script>\n'
for f in [a for a in sys.argv[1:] if a!='--artefacto']:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<style id="inter">.*?</style>\n?','',s,flags=re.S)
    s=re.sub(r'<script id="inter-js">.*?</script>\n?','',s,flags=re.S)
    i=s.find('<style id="movil">')
    if i<0:
        j=s.rfind('</body>')
        i=j if j>=0 else len(s)
        if i==len(s) and not s.endswith('\n'): s+='\n';i=len(s)
    s=s[:i]+BLK+s[i:]
    open(f,'w',encoding='utf-8').write(s);print("ok",f)
