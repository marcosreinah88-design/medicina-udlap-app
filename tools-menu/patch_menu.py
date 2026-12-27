# Menú «Más» de la portada: deja en la fila Calendario, Estudio (o Calculadoras) y Más; el resto va al panel.
# Uso: python3 tools-menu/patch_menu.py [site/index.html site/app.html]   (por defecto, esas dos)
# Idempotente: reemplaza los bloques <style id="menuMas"> y <script id="menuMas-js"> si ya existen.
# Va justo antes del bloque de tools-movil (o antes de </body>) para quedar después de inter.js.
import os
import re
import sys

D = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(D, '..'))
CSS = open(os.path.join(D, 'menu.css'), encoding='utf-8').read().strip()
JS = open(os.path.join(D, 'menu.js'), encoding='utf-8').read().strip()
BLK = '<style id="menuMas">\n' + CSS + '\n</style>\n<script id="menuMas-js">\n' + JS + '\n</script>\n'

archivos = sys.argv[1:] or [os.path.join(RAIZ, 'site', 'index.html'), os.path.join(RAIZ, 'site', 'app.html')]
for f in archivos:
    with open(f, encoding='utf-8', newline='') as fh:
        s = fh.read()
    s = re.sub(r'<style id="menuMas">.*?</style>\r?\n?', '', s, flags=re.S)
    s = re.sub(r'<script id="menuMas-js">.*?</script>\r?\n?', '', s, flags=re.S)
    i = s.find('<style id="movil">')
    if i < 0:
        j = s.rfind('</body>')
        i = j if j >= 0 else len(s)
        if i == len(s) and not s.endswith('\n'):
            s += '\n'
            i = len(s)
    s = s[:i] + BLK + s[i:]
    with open(f, 'w', encoding='utf-8', newline='') as fh:
        fh.write(s)
    print('ok', f)
