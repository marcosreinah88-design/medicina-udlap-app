# Conecta site/guardado.js (copia de rescate y base de la sincronización en IndexedDB) justo antes de sync.js.
# Uso: python3 tools-velocidad/patch_guardado.py [html…]   (sin argumentos: site/index.html y site/app.html; idempotente)
import os,sys
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
A='<script src="sync.js"></script>';B='<script src="guardado.js"></script>'
for f in sys.argv[1:] or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]:
    s=open(f,encoding='utf-8').read()
    if B not in s:
        if s.count(A)!=1: sys.exit(f'{f}: no encuentro sync.js')
        s=s.replace(A,B+A);open(f,'w',encoding='utf-8').write(s)
    print('guardado:',f)
