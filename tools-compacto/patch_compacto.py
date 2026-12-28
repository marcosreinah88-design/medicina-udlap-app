# Visor compacto: una sola barra arriba al abrir una guía dentro de un semestre (se esconde al bajar en cel/tableta)
# y los botones flotantes de las guías (Casos clínicos, Anki, Tablas, Quitar subrayados) juntos en un solo botón.
# Uso: python3 tools-compacto/patch_compacto.py site/index.html site/app.html
#      python3 tools-compacto/patch_compacto.py <copia del artefacto.html>      (igual)
# Idempotente: reemplaza los bloques <style id="compacto"> y <script id="compacto-js"> si ya existen.
# Va al final (después de tools-movil) para ganarle a los estilos anteriores; se mete a los marcos desde la portada,
# así que no hay que tocar las páginas de cada semestre ni las guías (y no se deshace al regenerarlas).
import re,sys,os
D=os.path.dirname(os.path.abspath(__file__))
CSS=open(os.path.join(D,'compacto.css'),encoding='utf-8').read().strip()
JS=open(os.path.join(D,'compacto.js'),encoding='utf-8').read().strip()
BLK='<style id="compacto">\n'+CSS+'\n</style>\n<script id="compacto-js">\n'+JS+'\n</script>\n'
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<style id="compacto">.*?</style>\n?','',s,flags=re.S)
    s=re.sub(r'<script id="compacto-js">.*?</script>\n?','',s,flags=re.S)
    i=s.rfind('</body>')
    if i<0:
        if not s.endswith('\n'): s+='\n'
        s+=BLK
    else: s=s[:i]+BLK+s[i:]
    open(f,'w',encoding='utf-8').write(s);print("ok",f)
