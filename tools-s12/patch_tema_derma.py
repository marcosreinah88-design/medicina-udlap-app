#!/usr/bin/env python3
"""Cambia el tema visual de la guía de Dermatología en una página ya armada (sin correr build.py).
Uso: python3 tools-s12/patch_tema_derma.py [ruta de s6/dermatologia/index.html] [--google]
Reemplaza el bloque que empieza con «<!-- Tema visual propio de la guía de Dermatología» hasta el cierre del head
por tools-s12/temas/dermatologia.html. Idempotente. --google: para la copia del artefacto (fuentes por Google Fonts)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
ruta = args[0] if args else os.path.join(HERE, '..', 'site', 's6', 'dermatologia', 'index.html')
s = open(ruta, encoding='utf-8').read()
nuevo = open(os.path.join(HERE, 'temas', 'dermatologia.html'), encoding='utf-8').read().rstrip('\n')
if '--google' in sys.argv:
    nuevo = nuevo.replace('<link rel="stylesheet" href="../../fonts/gd3a0505237.css">',
        '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800'
        '&family=JetBrains+Mono:wght@400;500;600;700&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap">')
ini = s.find('<!-- Tema visual propio de la guía de Dermatología')
if ini < 0:
    sys.exit('No encontré el tema de Dermatología en ' + ruta)
fin = s.find('\n</head>', ini)
s2 = s[:ini] + nuevo + s[fin:]
if s2 != s:
    open(ruta, 'w', encoding='utf-8').write(s2)
    print('Tema de Dermatología actualizado en', ruta)
else:
    print('Sin cambios:', ruta)
