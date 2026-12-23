#!/usr/bin/env python3
"""Falla si en site/ (o la carpeta que se le pase) vuelve a aparecer la UDLAP. Corre en cada PR (pruebas.yml).
Solo se permiten las cadenas internas de INTERNAS (armar.py): si cambiaran se rompería la sincronización, el
cifrado de los mazos o el enlace al repo."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from armar import INTERNAS, RAIZ, TEXTO

MALAS = re.compile(r'udlap|universidad de las am[eé]ricas|\baztecas\b|blackboard|sapientiae dilectione|templo del dolor|\bonefa\b|colegios residenciales', re.I)

def main():
    base = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'site')
    malas = 0
    for raiz, _, fs in os.walk(base):
        for f in fs:
            if not f.endswith(TEXTO):
                continue
            p = os.path.join(raiz, f)
            s = open(p, encoding='utf-8').read()
            for k in INTERNAS:
                s = s.replace(k, '')
            for m in MALAS.finditer(s):
                malas += 1
                print(f'{os.path.relpath(p, base)}: …{s[max(0, m.start() - 50):m.end() + 40]!r}…')
    print(f'{malas} menciones de la UDLAP.' if malas else 'Sin menciones de la UDLAP.')
    sys.exit(1 if malas else 0)

if __name__ == '__main__':
    main()
