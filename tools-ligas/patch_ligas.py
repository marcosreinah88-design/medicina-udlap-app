# Conecta site/practica.js («Practicar» por subtema) al hub. Uso: python3 tools-ligas/patch_ligas.py [html…]  (idempotente)
# Va antes de repaso.js, que muestra «Subtemas por reforzar». El artefacto no lo lleva (no tiene Estudio).
import os,sys
site=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
tag='<script src="practica.js"></script>';a='<script src="repaso.js"></script>'
for f in sys.argv[1:] or [os.path.join(site,'index.html'),os.path.join(site,'app.html')]:
    s=open(f,encoding='utf-8').read()
    if tag in s: print('ya estaba',f);continue
    if a not in s: sys.exit(f+': falta repaso.js')
    open(f,'w',encoding='utf-8').write(s.replace(a,tag+a,1));print('ok',f)
