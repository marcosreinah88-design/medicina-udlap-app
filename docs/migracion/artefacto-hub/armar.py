#!/usr/bin/env python3
"""Arma la carpeta completa del artefacto «Carrera de Medicina» (459 archivos)
para publicarla en otra cuenta de Claude.

Uso (desde la raíz del repo):
    python3 docs/migracion/artefacto-hub/armar.py /tmp/artefacto-hub

- Los archivos que son idénticos a los de site/ se copian de site/ (manifiesto.json → desde_site).
- Los que difieren (portada, guías con Google Fonts, etc.) vienen de archivos/.
- Al final revisa el sha256 de cada archivo contra el manifiesto.
Si cambiaste site/ después de esta copia (11 dic 2026), un archivo «desde_site» puede
ya no coincidir: el script lo avisa y usa el de site/ igual.
"""
import hashlib, json, os, shutil, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
if len(sys.argv) != 2:
    sys.exit(__doc__)
destino = os.path.abspath(sys.argv[1])
man = json.load(open(os.path.join(AQUI, 'manifiesto.json'), encoding='utf-8'))
avisos = 0
for f in man['archivos']:
    origen = (os.path.join(RAIZ, 'site', f['desde_site']) if 'desde_site' in f
              else os.path.join(AQUI, 'archivos', f['path']))
    sal = os.path.join(destino, f['path'])
    os.makedirs(os.path.dirname(sal), exist_ok=True)
    shutil.copyfile(origen, sal)
    h = hashlib.sha256(open(sal, 'rb').read()).hexdigest()
    if h != f['sha256']:
        avisos += 1
        print('AVISO: cambió desde la copia:', f['path'])
print(len(man['archivos']), 'archivos en', destino, '·', avisos, 'avisos')
