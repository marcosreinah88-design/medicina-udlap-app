#!/usr/bin/env python3
"""Falla si en el repo vuelve a aparecer la universidad (nombre, lema, equipos). Corre en cada PR (pruebas.yml).
Uso: python3 tools-venta/revisar.py [carpeta]   (sin carpeta: todos los archivos de git)
Se permite solo lo que rompería algo si cambiara: INTERNAS (armar.py), el nombre del repo y el de la app de Mac."""
import os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from armar import INTERNAS, MALAS, RAIZ, TEXTO

# aquí vive el nombre de la app de Mac ya instalada (su carpeta de datos depende de él) y la lista de palabras
EXENTOS = {'package.json', 'pack.py', 'tools-venta/armar.py', 'tools-venta/revisar.py', 'tools-bancos/build.py'}
REPO = 'medicina-udlap-app'
PISTAS = ('udlap', 'universidad de las am', 'azteca', 'blackboard', 'sapientiae', 'nos engrandecer', 'templo del dolor', 'onefa', 'colegios resid', 'lmr')

def main():
    if len(sys.argv) > 1:
        base = sys.argv[1]
        rutas = [os.path.relpath(os.path.join(r, f), base) for r, _, fs in os.walk(base) for f in fs]
    else:
        base = RAIZ
        rutas = subprocess.run(['git', 'ls-files', '-z'], cwd=base, capture_output=True, text=True, check=True).stdout.split('\0')
    malas = 0
    for ruta in sorted(filter(None, rutas)):
        p = os.path.join(base, ruta)
        if ruta in EXENTOS or not os.path.isfile(p) or not ruta.endswith(TEXTO + ('.py', '.yml', '.txt', '.tsv')):
            continue
        s = open(p, encoding='utf-8').read()
        b = s.lower()   # filtro rápido: los archivos traen megas de imágenes incrustadas
        if not any(x in b for x in PISTAS):
            continue
        for k in INTERNAS + [REPO]:
            s = s.replace(k, '')
        for m in MALAS.finditer(s):
            # dentro de una imagen o un mazo en base64 las letras coinciden por azar
            if re.fullmatch(r'[A-Za-z0-9+/=]{60}', s[max(0, m.start() - 30):m.start() + 30]):
                continue
            malas += 1
            print(f'{ruta}: …{s[max(0, m.start() - 50):m.end() + 40]!r}…')
    print(f'{malas} menciones de la universidad.' if malas else 'Sin menciones de la universidad.')
    sys.exit(1 if malas else 0)

if __name__ == '__main__':
    main()
