#!/usr/bin/env python3
"""Copia los dibujos por materia (arte-materias.js) a los archivos que los usan. Se puede correr varias veces.

Uso: python3 tools-estudio/arte.py   (después: python3 tools-casos-examen/build.py y firmar)
"""
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
ARTE = (AQUI / "arte-materias.js").read_text("utf-8")
BLOQUE = re.compile(r"/\*arte1\*/\n.*?/\*/arte1\*/\n", re.S)

for ruta in [RAIZ / "site/estudio.js", RAIZ / "tools-casos-examen/casos.js"]:
    s = ruta.read_text("utf-8")
    if len(BLOQUE.findall(s)) != 1:
        sys.exit(f"ERROR {ruta}: falta el bloque /*arte1*/ … /*/arte1*/ (o está repetido)")
    n = BLOQUE.sub(lambda _: ARTE, s)
    if n != s:
        ruta.write_text(n, "utf-8")
    print("cambió:" if n != s else "sin cambios:", ruta.relative_to(RAIZ))
