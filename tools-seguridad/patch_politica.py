#!/usr/bin/env python3
"""Política de contenido en todas las páginas de site/: ningún atributo on…= (onclick=, onsubmit=…) corre.

Los eventos se conectan con addEventListener o con .onclick desde el JS, que no se bloquean.
Idempotente. Correrlo después de rearmar una guía o el hub, y antes de firmar.
Uso: python3 tools-seguridad/patch_politica.py [--revisar]   (--revisar no escribe: falla si falta algo; corre en cada PR)
"""
import re, sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
REGLA = "script-src-attr 'none'"
META = f"""<meta http-equiv="Content-Security-Policy" content="{REGLA}; object-src 'none'; base-uri 'self'">"""
CSP = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">')
LUGAR = [r'<meta charset=[^>]*>', r'<head[^>]*>', r'<html[^>]*>', r'<!doctype[^>]*>']


def pon(s):
    m = CSP.search(s)
    if m:
        c = m.group(1)
        # script-src 'self' sin 'unsafe-inline' (Comunidad) ya los bloquea
        guion = re.search(r"script-src ([^;]*)", c)
        if "script-src-attr" in c or (guion and "'unsafe-inline'" not in guion.group(1)):
            return s
        nuevo = re.sub(r"(script-src [^;]*;)", lambda x: f"{x.group(1)} {REGLA};", c, count=1) if guion else f"{REGLA}; {c}"
        return s[:m.start(1)] + nuevo + s[m.end(1):]
    for p in LUGAR:
        x = re.search(p, s[:5000], re.I)
        if x:
            return s[:x.end()] + META + s[x.end():]
    return META + s


def main():
    revisar, faltan = "--revisar" in sys.argv, []
    paginas = sorted(SITE.rglob("*.html"))
    for f in paginas:
        s = f.read_bytes().decode("utf-8")
        n = pon(s)
        if n != s:
            faltan.append(f.relative_to(SITE).as_posix())
            if not revisar:
                f.write_bytes(n.encode("utf-8"))
    if revisar and faltan:
        sys.exit("Falta la política de contenido (python3 tools-seguridad/patch_politica.py) en:\n  " + "\n  ".join(faltan))
    print(f"{len(paginas)} páginas, {len(faltan)} cambiadas")


if __name__ == "__main__":
    main()
