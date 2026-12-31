#!/usr/bin/env python3
"""Arma site/llevar.js (llevar.src.js + la lista de guías de la portada) y copia tarjetas.src.js a site/llevar-tarjetas.js.
Uso: python3 tools-llevar/build.py            escribe site/llevar.js
     python3 tools-llevar/build.py --revisar  falla si site/llevar.js no está al día o falta una guía (sin escribir)"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = RAIZ / 'site'


def lista():
    banco = (RAIZ / 'tools-estudio' / 'banco.js').read_text(encoding='utf-8')
    archivos = dict(re.findall(r"\['([\w-]+)','([^']+\.html)'", banco))
    archivos['imagenologia'] = 's5/imagenologia/index.html'
    hub = (SITE / 'index.html').read_text(encoding='utf-8')
    g = hub[hub.index('const G=['):]
    g = g[:g.index('\n];')]
    r = []
    for m in re.finditer(r'\{id:"([^"]+)",sem:(\d+),icon:"[^"]*",color:"(#[0-9a-fA-F]{6})",area:"[^"]*",title:"([^"]*)"(.*?)desc:"([^"]*)"', g, re.S):
        i, sem, color, titulo, _, desc = m.groups()
        if i not in archivos or not (SITE / archivos[i]).exists():
            sys.exit(f'La guía «{i}» no tiene archivo conocido: agrégala en tools-estudio/banco.js')
        r.append([i, archivos[i], titulo, int(sem), color, desc[:300]])
    r.sort(key=lambda x: x[3])
    return r


def arma():
    src = (Path(__file__).parent / 'llevar.src.js').read_text(encoding='utf-8')
    pantalla = (Path(__file__).parent / 'pantalla.src.js').read_text(encoding='utf-8')
    g = lista()
    propias = set(re.findall(r'^ "([\w-]+)":\{', src, re.M))
    for i, f, *_ in g:
        s12 = 'const GUIA=' in (SITE / f).read_text(encoding='utf-8')
        if not s12 and i not in propias:
            sys.exit(f'La guía «{i}» es una página propia y falta en PROPIAS (llevar.src.js)')
    return src.replace('/*GUIAS*/[]/*FIN*/', json.dumps(g, ensure_ascii=False, separators=(',', ':'))).replace('/*PANTALLA*/', pantalla), len(g)


if __name__ == '__main__':
    t, n = arma()
    p = SITE / 'llevar.js'
    tj = (Path(__file__).parent / 'tarjetas.src.js').read_text(encoding='utf-8')
    ptj = SITE / 'llevar-tarjetas.js'
    if '--revisar' in sys.argv:
        if not p.exists() or p.read_text(encoding='utf-8') != t:
            sys.exit('site/llevar.js no está al día: corre python3 tools-llevar/build.py')
        if not ptj.exists() or ptj.read_text(encoding='utf-8') != tj:
            sys.exit('site/llevar-tarjetas.js no está al día: corre python3 tools-llevar/build.py')
        print(f'llevar.js al día: {n} guías')
    else:
        p.write_text(t, encoding='utf-8')
        ptj.write_text(tj, encoding='utf-8')
        print(f'site/llevar.js: {n} guías')
