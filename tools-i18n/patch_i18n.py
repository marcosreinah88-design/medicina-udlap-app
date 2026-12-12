#!/usr/bin/env python3
"""Conecta site/i18n.js a los HTML. Idempotente.

Uso: python3 tools-i18n/patch_i18n.py [archivo.html ...]   (por defecto site/index.html y site/app.html)

Inserta <!--i18n--><script src="i18n.js"></script><!--/i18n--> justo antes de </head>.
Si el HTML no tiene </head> (estos archivos no lo tienen), va antes de <body>, o al inicio.
Si las marcas ya existen, reemplaza lo que hay entre ellas.
"""
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..'))
BLOQUE = '<!--i18n--><script src="i18n.js"></script><!--/i18n-->'
RE_MARCAS = re.compile(r'<!--i18n-->.*?<!--/i18n-->', re.S)
RE_HEAD = re.compile(r'</head>', re.I)
RE_BODY = re.compile(r'<body[\s>]', re.I)


def nuevo_contenido(txt):
    if RE_MARCAS.search(txt):
        return RE_MARCAS.sub(lambda m: BLOQUE, txt, count=1)
    m = RE_HEAD.search(txt) or RE_BODY.search(txt)
    i = m.start() if m else 0
    return txt[:i] + BLOQUE + txt[i:]


def parchar(ruta):
    with open(ruta, encoding='utf-8', newline='') as f:
        txt = f.read()
    nuevo = nuevo_contenido(txt)
    if nuevo == txt:
        print(f'sin cambios: {ruta}')
        return
    with open(ruta, 'w', encoding='utf-8', newline='') as f:
        f.write(nuevo)
    print(f'parcheado: {ruta}')


def main():
    rutas = sys.argv[1:] or [os.path.join(RAIZ, 'site', 'index.html'), os.path.join(RAIZ, 'site', 'app.html')]
    for r in rutas:
        if not os.path.isfile(r):
            print(f'no existe: {r}', file=sys.stderr)
            sys.exit(1)
        parchar(r)


if __name__ == '__main__':
    main()
