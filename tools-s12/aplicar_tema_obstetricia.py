#!/usr/bin/env python3
"""Cambia el tema visual ya metido en una página armada de Obstetricia por el de tools-s12/temas/obstetricia.html,
sin volver a correr build.py (que rearma todas las guías). Idempotente.

  python3 tools-s12/aplicar_tema_obstetricia.py site/s6/obstetricia/index.html
  python3 tools-s12/aplicar_tema_obstetricia.py <copia del artefacto> --artefacto   (fuentes por Google Fonts)

Busca el bloque desde «<!-- Tema visual propio y calculadoras de la guía de Obstetricia» (o el <link> de fuentes
que va justo antes) hasta el </script> que cierra el registro de calculadoras (var W={...}).
"""
import pathlib, sys

AQUI = pathlib.Path(__file__).resolve().parent
TEMA = AQUI / "temas" / "obstetricia.html"
INICIO = "<!-- Tema visual propio y calculadoras de la guía de Obstetricia"
FUENTE_LOCAL = '<link rel="stylesheet" href="../../fonts/gd3a0505237.css">'
FUENTE_GOOGLE = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800'
                 '&family=JetBrains+Mono:wght@400..700&family=Source+Sans+3:ital,wght@0,400..800;1,400..700&display=swap">')


def bloque(s, desde=0):
    a = s.index(INICIO, desde)
    # el <link> de fuentes del tema nuevo va después del comentario; si una versión vieja lo dejó antes, también cuenta
    for f in (FUENTE_LOCAL, FUENTE_GOOGLE):
        if s[max(0, a - len(f) - 1):a].strip() == f:
            a = s.rindex(f, 0, a)
    b = s.index("</script>", s.index("var W={", a)) + len("</script>")
    return a, b


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dest = pathlib.Path(sys.argv[1])
    artefacto = "--artefacto" in sys.argv
    tema = TEMA.read_text(encoding="utf-8").strip()
    if artefacto:
        tema = tema.replace(FUENTE_LOCAL, FUENTE_GOOGLE)
    s = dest.read_text(encoding="utf-8")
    if INICIO not in s:
        sys.exit(f"{dest}: no tiene el tema de Obstetricia")
    a, b = bloque(s)
    nuevo = s[:a] + tema + s[b:]
    if nuevo == s:
        print(f"{dest}: ya estaba al día")
        return
    dest.write_text(nuevo, encoding="utf-8")
    print(f"{dest}: tema actualizado ({b - a:,} → {len(tema):,} caracteres)")


if __name__ == "__main__":
    main()
