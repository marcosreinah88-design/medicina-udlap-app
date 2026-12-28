#!/usr/bin/env python3
"""Arma el banco de imágenes a partir de preguntas/*.txt, creditos.json y las fotos.

Uso:
  python3 tools-imagenes/build.py                      → site/x/imagenes/
  python3 tools-imagenes/build.py --paquete <carpeta>  → versión para el artefacto: 5 archivos,
                                                         con las fotos dentro de los JSON

Formato de preguntas/<categoría>.txt (una línea por campo; vacías y // se ignoran):
  @id ecg
  @n Electrocardiogramas
  #P fa | enarm | Fibrilación auricular     (id = el de fotos.txt; no cambiarlo: guarda el avance)
  V Viñeta
  Q ¿Pregunta?
  + Opción correcta | Por qué es correcta
  - Opción incorrecta | Por qué no           (4 opciones en ENARM y MIR, 5 en USMLE)
  I Qué se ve en la imagen
  E Perla
  F clave, clave                             (fuentes.json de aquí o de tools-casos-examen)
"""
import base64
import json
import re
import shutil
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
SITIO = RAIZ / "site/x/imagenes"
FOTOS = SITIO / "fotos"
EXAMENES = {"enarm": 4, "mir": 4, "usmle": 5}
ORDEN = ["ecg", "radiologia", "dermatologia", "histologia"]
CAMPOS = {"V": "v", "Q": "q", "I": "i", "E": "e"}


def falla(ruta, n, msg):
    sys.exit(f"ERROR {ruta}:{n}: {msg}")


def leer_json(ruta):
    return json.loads(ruta.read_text("utf-8"))


def cerrar(p, ruta):
    n = p.pop("_n")
    for campo in ("v", "q", "i", "e", "f"):
        if not p.get(campo):
            falla(ruta, n, f"a {p['id']} le falta el campo {campo.upper()}")
    buenas = [o for s, o in p["o"] if s == "+"]
    if len(buenas) != 1:
        falla(ruta, n, f"{p['id']} necesita exactamente una opción «+»")
    if len(p["o"]) != EXAMENES[p["x"]]:
        falla(ruta, n, f"{p['id']}: {p['x'].upper()} lleva {EXAMENES[p['x']]} opciones y tiene {len(p['o'])}")
    # La correcta va primero en los datos; la página revuelve el orden al mostrarlas.
    p["o"] = buenas + [o for s, o in p["o"] if s == "-"]


def leer_categoria(ruta, fuentes, creditos, vistos):
    cat = {"v": 1, "id": "", "n": "", "fuentes": {}, "preguntas": []}
    p = None
    for n, linea in enumerate(ruta.read_text("utf-8").splitlines(), 1):
        linea = linea.strip()
        if not linea or linea.startswith("//"):
            continue
        clave, _, valor = linea.partition(" ")
        valor = valor.strip()
        if clave in ("@id", "@n"):
            cat[clave[1:]] = valor
        elif clave == "#P":
            if p:
                cerrar(p, ruta)
            partes = [x.strip() for x in valor.split("|")]
            if len(partes) != 3 or partes[1] not in EXAMENES:
                falla(ruta, n, "#P lleva: id | enarm, mir o usmle | tema")
            if partes[0] in vistos:
                falla(ruta, n, f"id repetido: {partes[0]}")
            if partes[0] not in creditos:
                falla(ruta, n, f"{partes[0]} no está en creditos.json (corre fotos.py)")
            vistos.add(partes[0])
            p = {"id": partes[0], "x": partes[1], "t": partes[2], "o": [], "_n": n}
            cat["preguntas"].append(p)
        elif p is None:
            falla(ruta, n, "línea antes de la primera #P")
        elif clave in CAMPOS:
            p[CAMPOS[clave]] = valor
        elif clave in "+-":
            texto, _, razon = valor.partition("|")
            if not texto.strip() or not razon.strip():
                falla(ruta, n, "la opción lleva: texto | por qué")
            p["o"].append((clave, [texto.strip(), razon.strip()]))
        elif clave == "F":
            p["f"] = [k.strip() for k in valor.split(",") if k.strip()]
            for k in p["f"]:
                if k not in fuentes:
                    falla(ruta, n, f"fuente desconocida: {k}")
                cat["fuentes"][k] = fuentes[k]
        else:
            falla(ruta, n, f"línea no reconocida: {linea[:40]}")
    if p:
        cerrar(p, ruta)
    if cat["id"] != ruta.stem or not cat["n"]:
        falla(ruta, 1, "@id debe ser el nombre del archivo y hace falta @n")
    return cat


def foto(id_, creditos, dentro):
    c = dict(creditos[id_])
    archivo = FOTOS / c.pop("archivo")
    if not archivo.exists():
        sys.exit(f"ERROR: falta la foto de {id_} (corre fotos.py {id_})")
    src = "fotos/" + archivo.name
    if dentro:
        src = "data:image/webp;base64," + base64.b64encode(archivo.read_bytes()).decode()
    return {"s": src, "w": c.pop("ancho"), "h": c.pop("alto"), "c": c}


def escribir(ruta, datos):
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), "utf-8")


def main():
    args = sys.argv[1:]
    paquete = "--paquete" in args
    args = [a for a in args if a != "--paquete"]
    if paquete != bool(args):
        sys.exit(__doc__)
    salida = Path(args[0]).resolve() if paquete else SITIO
    salida.mkdir(parents=True, exist_ok=True)
    fuentes = {**leer_json(RAIZ / "tools-casos-examen/fuentes.json"), **leer_json(AQUI / "fuentes.json")}
    creditos = leer_json(AQUI / "creditos.json")
    vistos = set()
    indice = {"v": 1, "cat": []}
    for id_ in ORDEN:
        cat = leer_categoria(AQUI / "preguntas" / f"{id_}.txt", fuentes, creditos, vistos)
        for p in cat["preguntas"]:
            p["foto"] = foto(p["id"], creditos, paquete)
        escribir(salida / f"{id_}.json", cat)
        indice["cat"].append({"id": id_, "n": cat["n"], "p": [[p["id"], p["x"]] for p in cat["preguntas"]]})
    sin_pregunta = set(creditos) - vistos
    if sin_pregunta:
        sys.exit("ERROR: fotos sin pregunta: " + ", ".join(sorted(sin_pregunta)))
    if paquete:
        html = (AQUI / "pagina.html").read_text("utf-8")
        css = (AQUI / "imagenes.css").read_text("utf-8")
        js = (AQUI / "imagenes.js").read_text("utf-8")
        datos = json.dumps(indice, ensure_ascii=False, separators=(",", ":"))
        html = html.replace('<link rel="stylesheet" href="imagenes.css">', f"<style>\n{css}</style>")
        html = html.replace('<script src="imagenes.js" defer></script>',
                            f"<script>window.IMAGENES_INDICE={datos};</script>\n<script>\n{js}</script>")
        (salida / "index.html").write_text(html, "utf-8")
    else:
        escribir(salida / "indice.json", indice)
        shutil.copyfile(AQUI / "pagina.html", salida / "index.html")
        for nombre in ("imagenes.js", "imagenes.css"):
            shutil.copyfile(AQUI / nombre, salida / nombre)
    print(f"Listo: {len(vistos)} preguntas en {len(ORDEN)} categorías → {salida}")


if __name__ == "__main__":
    main()
