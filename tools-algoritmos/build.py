#!/usr/bin/env python3
"""Arma site/algoritmos.js: textos de algoritmos/*.txt + fuentes + estilos.css + motor.src.js.

También escribe la tabla de botones «Ver algoritmo» en tools-amboss/algo.src.js.
Se detiene si un algoritmo está mal armado: rama sin destino, paso suelto, ruta que no llega al
final, fuente que no existe o guía que no está en site/subtemas.json.

Uso: python3 tools-algoritmos/build.py [salida, por defecto site/algoritmos.js]
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = AQUI.parent
EXAMENES = ("ENARM", "MIR", "USMLE")


def partes(linea, n, donde):
    p = [x.strip() for x in linea.split("|")]
    if len(p) != n or not all(p):
        raise SystemExit(f"{donde}: esperaba {n} partes separadas por «|»: {linea}")
    return p


def leer(ruta, esps, algos):
    """Convierte un .txt en especialidades y algoritmos. El formato está en LEEME.md."""
    esp = alg = nodo = rama_ruta = None
    for num, cruda in enumerate(ruta.read_text("utf-8").splitlines(), 1):
        linea = cruda.strip()
        donde = f"{ruta.name}:{num}"
        if not linea:
            continue
        marca, _, resto = linea.partition(" ")
        if marca == "@e":
            i, n = partes(resto, 2, donde)
            esp = i
            esps.append([i, n])
        elif marca == "@a":
            i, n = partes(resto, 2, donde)
            if i in algos:
                raise SystemExit(f"{donde}: id repetido {i}")
            alg = algos[i] = {"id": i, "e": esp, "n": n, "f": [], "g": [], "x": {}, "p": {}, "r": []}
            nodo = rama_ruta = None
        elif marca == "@f":
            alg["f"] = [x.strip() for x in resto.split(",")]
        elif marca == "@g":
            p, k = resto.split("|", 1)
            k = k.strip()
            alg["g"].append([p.strip(), " " + k if k.startswith("›") else k])
        elif marca == "@x":
            e, t = partes(resto, 2, donde)
            if e not in EXAMENES:
                raise SystemExit(f"{donde}: examen desconocido {e}")
            alg["x"][e] = t
        elif marca in ("D", "A"):
            i, l, q = partes(resto, 3, donde) if resto.count("|") == 2 else [*partes(resto, 2, donde), ""]
            if i in alg["p"]:
                raise SystemExit(f"{donde}: paso repetido {i}")
            nodo = alg["p"][i] = {"t": marca, "l": l, "q": q}
            nodo["b" if marca == "D" else "o"] = []
        elif marca == ">":
            if nodo["t"] == "D":
                i, t, s = partes(resto, 3, donde)
                nodo["b"].append([i, t, s])
            else:
                nodo["s"] = resto.strip()
        elif marca == "-":
            nodo["o"].append(partes(resto, 2, donde))
        elif marca in ("W", "K"):
            nodo[marca.lower()] = resto
        elif marca == "R":
            i, n, v = partes(resto, 3, donde)
            rama_ruta = {"id": i, "n": n, "v": v, "p": []}
            alg["r"].append(rama_ruta)
        elif marca == ".":
            quien, dato = partes(resto, 2, donde)
            n, b = quien.split()
            rama_ruta["p"].append([n, b, dato])
        else:
            raise SystemExit(f"{donde}: no entiendo «{linea}»")


def revisar(alg, claves, fuentes):
    a, err = alg["id"], []
    pasos = alg["p"]
    destinos = [b[2] for n in pasos.values() for b in n.get("b", [])] + [n["s"] for n in pasos.values() if "s" in n]
    for d in destinos:
        if d not in pasos:
            err.append(f"destino que no existe: {d}")
    repetidos = {d for d in destinos if destinos.count(d) > 1}
    if repetidos:
        err.append(f"a estos pasos se llega por dos caminos: {repetidos}")
    raices = [i for i in pasos if i not in destinos]
    if len(raices) != 1:
        err.append(f"debe haber un solo inicio y hay {raices}")
    for i, n in pasos.items():
        if not n.get("w") or not n.get("k") or not n["q"]:
            err.append(f"{i}: falta la pregunta, el porqué o el corte")
        if n["t"] == "D" and len(n["b"]) < 2:
            err.append(f"{i}: una decisión necesita dos ramas o más")
        if n["t"] == "A" and len(n["o"]) != 2:
            err.append(f"{i}: una acción lleva 2 distractores")
        if len(n["l"]) > 75:
            err.append(f"{i}: título muy largo ({len(n['l'])})")
    if err:
        return [f"{a}: {e}" for e in err]
    alg["i"] = raices[0]
    finales = [i for i, n in pasos.items() if n["t"] == "A" and "s" not in n]
    vistos, pisados = [], set()
    for r in alg["r"]:
        dado, i, usados = {n: b for n, b, _ in r["p"]}, raices[0], 0
        while True:
            pisados.add(i)
            n = pasos[i]
            if n["t"] == "D":
                sig = [b[2] for b in n["b"] if b[0] == dado.get(i)]
                if not sig:
                    err.append(f"ruta {r['id']}: falta o no existe la rama en «{i}»")
                    break
                usados += 1
                i = sig[0]
            elif "s" in n:
                i = n["s"]
            else:
                vistos.append(i)
                break
        if usados != len(r["p"]):
            err.append(f"ruta {r['id']}: tiene datos que no se usan")
    if len(pisados) != len(pasos):
        err.append(f"pasos a los que no llega ninguna ruta: {sorted(set(pasos) - pisados)}")
    if sorted(vistos) != sorted(finales):
        err.append(f"cada final necesita una ruta: finales {sorted(finales)}, rutas {sorted(vistos)}")
    if len({r["id"] for r in alg["r"]}) != len(alg["r"]):
        err.append("hay rutas con el mismo id")
    err += [f"fuente que no existe: {f}" for f in alg["f"] if f not in fuentes]
    if not alg["f"] or set(alg["x"]) != set(EXAMENES):
        err.append("faltan fuentes o la nota de algún examen")
    for g in alg["g"]:
        if tuple(g) not in claves:
            err.append(f"guía que no existe: {g}")
        else:
            g.append(claves[tuple(g)])
    return [f"{a}: {e}" for e in err]


def armar():
    esps, algos = [], {}
    for ruta in sorted((AQUI / "algoritmos").glob("*.txt")):
        leer(ruta, esps, algos)
    fuentes = json.loads((REPO / "tools-casos-examen/fuentes.json").read_text("utf-8"))
    fuentes.update(json.loads((AQUI / "fuentes.json").read_text("utf-8")))
    sub = json.loads((REPO / "site/subtemas.json").read_text("utf-8"))
    claves = {(p, s[1]): s[0] or t[0] for p, temas in sub.items() for t in temas for s in t[1]}
    err = [e for a in algos.values() for e in revisar(a, claves, fuentes)]
    if err:
        raise SystemExit("\n".join(err))
    usadas = {f for a in algos.values() for f in a["f"]}
    return {"e": esps, "a": list(algos.values()),
            "f": {k: [fuentes[k]["t"], fuentes[k]["u"]] for k in sorted(usadas)}}


def compacto(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def main():
    datos = armar()
    motor = (AQUI / "motor.src.js").read_text("utf-8")
    css = re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", (AQUI / "estilos.css").read_text("utf-8"), flags=re.S))
    for marca, valor in (("/*DATOS*/null", compacto(datos)), ('/*CSS*/""', compacto(css))):
        if motor.count(marca) != 1:
            raise SystemExit(f"motor.src.js debe tener una vez {marca}")
        motor = motor.replace(marca, valor)
    salida = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO / "site/algoritmos.js"
    salida.write_text(motor, "utf-8")

    tabla = {}
    for a in datos["a"]:
        for p, k, _ in a["g"]:
            tabla.setdefault(f"{p}|{k}", []).append([a["id"], a["n"]])
    boton = AQUI.parent / "tools-amboss/algo.src.js"
    s = boton.read_text("utf-8")
    s, n = re.subn(r"/\*ALGOTAB\*/.*?/\*FIN-ALGOTAB\*/", lambda _: "/*ALGOTAB*/" + compacto(tabla) + "/*FIN-ALGOTAB*/", s, flags=re.S)
    if n != 1:
        raise SystemExit("algo.src.js no tiene la tabla ALGOTAB")
    boton.write_text(s, "utf-8")
    rutas = sum(len(a["r"]) for a in datos["a"])
    print(f"{len(datos['a'])} algoritmos, {rutas} rutas, {len(datos['e'])} especialidades, {salida.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
