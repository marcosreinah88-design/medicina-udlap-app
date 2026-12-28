# Conecta los avisos (site/avisos.js) a la página y a la app. Idempotente: correrlo dos veces no cambia nada.
# Uso: python3 tools-avisos/patch_avisos.py
#  - copia tools-avisos/avisos.js a site/avisos.js
#  - en site/index.html y site/app.html:
#     · agrega el servidor de avisos (Supabase) a connect-src de la CSP
#     · pone <script src="avisos.js"></script> justo ANTES de sync.js (avisos.js debe cargar primero)
#    (sin defer: sync.js no tiene defer, y un defer dejaría avisos.js después de sync.js)
import os, re, shutil, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, ".."))
site = os.path.join(root, "site")
ORIGEN = "https://anxlfgusyvubstldzyvr.supabase.co"
TAG = '<script src="avisos.js"></script>'
ANCLA = '<script src="sync.js"></script>'

def parchea_html(path):
    s = open(path, encoding="utf-8").read()
    antes = s
    # 1) CSP: connect-src (solo esa directiva)
    m = re.search(r"connect-src [^;\"]*", s)
    if not m:
        sys.exit(f"{path}: no encontré connect-src en la CSP")
    if ORIGEN not in m.group(0):
        s = s[:m.start()] + m.group(0).replace("connect-src ", "connect-src " + ORIGEN + " ", 1) + s[m.end():]
    # 2) script antes de sync.js
    if TAG not in s:
        if s.count(ANCLA) != 1:
            sys.exit(f"{path}: debía haber exactamente un {ANCLA} (hay {s.count(ANCLA)})")
        s = s.replace(ANCLA, TAG + ANCLA, 1)
    if s != antes:
        open(path, "w", encoding="utf-8").write(s)
        print("cambié", os.path.relpath(path, root))
    else:
        print("sin cambios", os.path.relpath(path, root))

# 3) copia del módulo
fuente = os.path.join(here, "avisos.js")
destino = os.path.join(site, "avisos.js")
if not os.path.isfile(fuente):
    sys.exit("No encontré tools-avisos/avisos.js")
if not os.path.exists(destino) or open(fuente, "rb").read() != open(destino, "rb").read():
    shutil.copyfile(fuente, destino)
    print("copié site/avisos.js")
else:
    print("sin cambios site/avisos.js")

for f in ("index.html", "app.html"):
    parchea_html(os.path.join(site, f))
