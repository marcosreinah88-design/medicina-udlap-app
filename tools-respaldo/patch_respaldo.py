# Conecta site/respaldo.js (copia de seguridad manual: exportar/importar con vista previa y fusión segura) al hub.
# Idempotente. Uso: python3 tools-respaldo/patch_respaldo.py site/index.html site/app.html [copia del artefacto…]
# En la copia del artefacto hay que publicar respaldo.js en la raíz (va con <script src>).
import sys,re
def patch(p):
    s=open(p,encoding='utf-8').read();o=s
    a='$a("#ajExport").addEventListener("click",()=>{'
    if 'Respaldo.exportar' not in s:
        if a not in s: print('  sin bloque de respaldo:',p); return
        s=s.replace(a,'window.Respaldo&&Respaldo.extras(msg);\n  '+a+'if(window.Respaldo)return Respaldo.exportar(msg);',1)
        b='$a("#ajImport").addEventListener("change",ev=>{'
        s=s.replace(b,b+'if(window.Respaldo)return Respaldo.importar(ev,msg);',1)
    if 'src="respaldo.js"' not in s:
        m=re.search(r'<script src="sync\.js"[^>]*></script>',s)
        tag='<script src="respaldo.js"></script>'
        if m: s=s[:m.start()]+tag+s[m.start():]
        else:
            i=s.rfind('</body>'); s=s[:i]+tag+s[i:]
    if s!=o: open(p,'w',encoding='utf-8').write(s); print('  parchado',p)
    else: print('  ya estaba',p)
for p in sys.argv[1:] or ['site/index.html','site/app.html']: patch(p)
