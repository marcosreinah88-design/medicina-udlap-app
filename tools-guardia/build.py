#!/usr/bin/env python3
"""Arma site/guardia.js: motivos/*.txt + fuentes + motor.src.js + estilos.css.

Valida cada motivo antes de escribir: mínimos de contenido, N1/N2/N3, fuentes (con https), algoritmos
(tools-algoritmos/algoritmos), calculadoras (tools-calc/defs) y los números de cada C. Si algo falla,
se detiene y lista cada error como archivo:línea. El formato está en tools-guardia/LEEME.md.

Uso: python3 tools-guardia/build.py [salida site, por defecto site/guardia.js] [salida web, por defecto equipo/web/equipo.js]
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = AQUI.parent
UNIDADES = ("mg", "mcg", "mL", "UI", "UI/h", "g", "mL/h", "mEq", "mg/h", "mcg/min")
# grupos de la pantalla de inicio, en este orden, con sus secciones
GRUPOS = {
    "adulto": ["Emergencias", "Corazón y pulmón", "Neurología", "Digestivo", "Infecciones",
               "Riñón y metabolismo", "Trauma y piel", "Intoxicaciones y salud mental", "Ojos, oído y nariz"],
    "gineco": ["Embarazo y parto", "Ginecología"],
    "pediatria": ["Urgencias del niño", "Recién nacido"],
}
MINIMOS = {"!": 4, "?": 6, "E": 4, "P": 4, "S": 2, "D": 3}
ETIQUETA = {"!": "alarmas (!)", "?": "preguntas (?)", "E": "exploraciones (E)", "P": "estudios a todos (P)",
            "S": "sospechas (S)", "D": "fármacos (D)"}
ERRORES = []


def fuera(donde, msg):
    ERRORES.append(f"{donde}: {msg}")


def partes(linea, n, donde):
    p = [x.strip() for x in linea.split("|")]
    if len(p) != n or not all(p):
        fuera(donde, f"esperaba {n} partes separadas por «|» y ninguna vacía: {linea}")
        return None
    return p


def numero(txt, donde, nombre):
    try:
        v = float(txt)
    except ValueError:
        fuera(donde, f"{nombre} no es un número: {txt}")
        return None
    return int(v) if v.is_integer() and "." not in txt else v


def leer(ruta, motivos, ids):
    """Convierte un .txt en motivos. Los errores de forma se acumulan en ERRORES."""
    m = None
    ultimo_d = None
    for num, cruda in enumerate(ruta.read_text("utf-8").splitlines(), 1):
        linea = cruda.strip()
        donde = f"{ruta.name}:{num}"
        if not linea or linea.startswith("#"):
            continue
        marca, _, resto = linea.partition(" ")
        resto = resto.strip()
        if marca == "@m":
            ultimo_d = None
            p = partes(resto, 3, donde)
            if not p:
                m = None
                continue
            i, n, b = p
            if not re.fullmatch(r"[a-z0-9-]+", i):
                fuera(donde, f"el id debe tener solo minúsculas, números y guiones: {i}")
            if i in ids:
                fuera(donde, f"id repetido {i} (también en {ids[i]})")
            ids.setdefault(i, donde)
            m = {"id": i, "n": n, "b": b, "donde": donde, "g": None, "f": [], "a": [], "c": [],
                 "r": [], "q": [], "e": [], "p": [], "s": [], "d": [], "t": [None, None, None]}
            motivos.append(m)
            continue
        if m is None:
            ultimo_d = None
            fuera(donde, "antes de «@m» no puede haber datos")
            continue
        if marca == "@g":
            ultimo_d = None
            p = partes(resto, 2, donde)
            if m["g"]:
                fuera(donde, f"@g repetido en {m['id']}")
            elif p and p[1] not in GRUPOS.get(p[0], []):
                fuera(donde, f"grupo o sección que no existe: {resto}; opciones: {GRUPOS}")
            elif p:
                m["g"] = p
        elif marca in ("@f", "@a", "@c"):
            ultimo_d = None
            clave = {"@f": "f", "@a": "a", "@c": "c"}[marca]
            if m[clave]:
                fuera(donde, f"{marca} repetido en {m['id']}")
            m[clave] = [(x.strip(), donde) for x in resto.split(",") if x.strip()]
            if not m[clave]:
                fuera(donde, f"{marca} sin ids")
        elif marca in ("!", "?", "E", "P", "S"):
            ultimo_d = None
            p = partes(resto, 2, donde)
            if p:
                clave = {"!": "r", "?": "q", "E": "e", "P": "p", "S": "s"}[marca]
                m[clave].append(p)
        elif marca == "D":
            p = partes(resto, 4, donde)
            ultimo_d = None
            if p:
                ultimo_d = {"n": p[0], "p": p[1], "x": p[2], "w": p[3], "donde": donde}
                m["d"].append(ultimo_d)
        elif marca == "C":
            # sexto campo opcional: dosis mínima (piso), siempre después de la etiqueta
            piso = None
            if resto.count("|") == 5:
                resto, piso = (x.strip() for x in resto.rsplit("|", 1))
                piso = numero(piso, donde, "dosis mínima")
            # quinto campo opcional: a qué parte de la dosis corresponde el cálculo
            etiqueta = None
            if resto.count("|") == 4:
                resto, etiqueta = (x.strip() for x in resto.rsplit("|", 1))
                if not etiqueta:
                    fuera(donde, "la etiqueta del cálculo está vacía")
            p = partes(resto, 4, donde)
            if ultimo_d is None or "c" in ultimo_d:
                fuera(donde, "«C» va justo después de una «D», una sola vez")
            elif p:
                mn = numero(p[0], donde, "mínimo")
                mx = numero(p[1], donde, "máximo")
                tp = numero(p[2], donde, "tope")
                if p[3] not in UNIDADES:
                    fuera(donde, f"unidad desconocida «{p[3]}»; usa {', '.join(UNIDADES)}")
                elif None not in (mn, mx, tp):
                    if mn > mx:
                        fuera(donde, f"el mínimo ({mn}) es mayor que el máximo ({mx})")
                    if piso and tp and piso > tp:
                        fuera(donde, f"la dosis mínima ({piso}) es mayor que el tope ({tp})")
                    if tp < 0:
                        fuera(donde, "el tope no puede ser negativo (0 = sin tope)")
                    else:
                        ultimo_d["c"] = [mn, mx, tp, p[3]] + ([etiqueta] if etiqueta else []) + ([piso] if piso else [])
            ultimo_d = None
        elif marca in ("N1", "N2", "N3"):
            ultimo_d = None
            k = int(marca[1]) - 1
            if m["t"][k] is not None:
                fuera(donde, f"{marca} repetido en {m['id']}")
            if resto:
                m["t"][k] = resto
            else:
                fuera(donde, f"{marca} sin texto")
        else:
            ultimo_d = None
            fuera(donde, f"no entiendo «{linea}»")


def algoritmos_nombres():
    nombres = {}
    for ruta in sorted((REPO / "tools-algoritmos/algoritmos").glob("*.txt")):
        for cruda in ruta.read_text("utf-8").splitlines():
            mm = re.match(r"@a\s+([^\s|]+)\s*\|\s*(.+?)\s*$", cruda.strip())
            if mm:
                nombres.setdefault(mm.group(1), mm.group(2))
    return nombres


def calculadoras_nombres():
    nombres = {}
    for ruta in sorted((REPO / "tools-calc/defs").glob("*.js")):
        # mismo criterio que tools-calc/build.py: el primer id: y nombre: de cada CALC({...})
        for bloque in ruta.read_text("utf-8").split("CALC(")[1:]:
            mi = re.search(r'\bid:"([^"]+)"', bloque)
            mn = re.search(r'\bnombre:"([^"]+)"', bloque)
            if mi:
                nombres[mi.group(1)] = mn.group(1) if mn else mi.group(1)
    return nombres


def revisar(m, fuentes, algos, calcs):
    donde, i = m["donde"], m["id"]
    for clave, minimo in MINIMOS.items():
        k = {"!": "r", "?": "q", "E": "e", "P": "p", "S": "s", "D": "d"}[clave]
        if len(m[k]) < minimo:
            fuera(donde, f"{i}: {ETIQUETA[clave]}: hay {len(m[k])} y se piden al menos {minimo}")
    for k, t in enumerate(m["t"]):
        if not t:
            fuera(donde, f"{i}: falta N{k + 1}")
    if not m["g"]:
        fuera(donde, f"{i}: falta @g con su grupo y sección")
    if not m["f"]:
        fuera(donde, f"{i}: falta @f con sus fuentes")
    for clave, donde_f in m["f"]:
        if clave not in fuentes:
            fuera(donde_f, f"fuente que no existe: {clave}")
        elif not re.fullmatch(r"https://\S+", str(fuentes[clave].get("u", ""))):
            fuera(donde_f, f"la fuente {clave} no tiene enlace https")
    for clave, donde_a in m["a"]:
        if clave not in algos:
            fuera(donde_a, f"algoritmo que no existe: {clave}")
    for clave, donde_c in m["c"]:
        if clave not in calcs:
            fuera(donde_c, f"calculadora que no existe: {clave}")


def salida(m, fuentes, algos, calcs):
    d = []
    for x in m["d"]:
        y = {"n": x["n"], "p": x["p"], "x": x["x"], "w": x["w"]}
        if "c" in x:
            y["c"] = x["c"]
        d.append(y)
    return {"id": m["id"], "n": m["n"], "b": m["b"], "g": m["g"], "f": [k for k, _ in m["f"]],
            "a": [[k, algos[k]] for k, _ in m["a"] if k in algos],
            "c": [[k, calcs[k]] for k, _ in m["c"] if k in calcs],
            "r": m["r"], "q": m["q"], "e": m["e"], "p": m["p"], "s": m["s"], "d": d, "t": m["t"]}


def armar():
    motivos, ids = [], {}
    for ruta in sorted((AQUI / "motivos").glob("*.txt")):
        leer(ruta, motivos, ids)
    if not motivos:
        fuera(f"{AQUI.name}/motivos", "no hay ningún motivo (*.txt con «@m»)")
    fuentes = {}
    for ruta in (REPO / "tools-casos-examen/fuentes.json", REPO / "tools-algoritmos/fuentes.json",
                 *sorted(AQUI.glob("fuentes*.json"))):
        fuentes.update(json.loads(ruta.read_text("utf-8")))
    algos, calcs = algoritmos_nombres(), calculadoras_nombres()
    for m in motivos:
        revisar(m, fuentes, algos, calcs)
    if ERRORES:
        raise SystemExit("\n".join(ERRORES))
    usadas = sorted({k for m in motivos for k, _ in m["f"]})
    orden = [(g, s) for g, ss in GRUPOS.items() for s in ss]
    motivos.sort(key=lambda m: orden.index(tuple(m["g"])))
    return {"m": [salida(m, fuentes, algos, calcs) for m in motivos],
            "f": {k: [fuentes[k]["t"], fuentes[k]["u"]] for k in usadas}}


def compacto(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


EQUIPO = AQUI / "equipo"
WEB = EQUIPO / "web"
FUENTES_EQUIPO = ("qr.min.js", "datos.src.js", "carpeta.src.js", "pantallas.src.js")


def css_compacto(*rutas):
    """CSS del motor y de equipo juntos, sin comentarios ni saltos de línea."""
    texto = "\n".join(r.read_text("utf-8") for r in rutas)
    return re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", texto, flags=re.S))


def junto(eq=EQUIPO, para_web=False):
    """JS de la lista de guardia: qr + datos + pantallas. En web (equipo.js) inserta también el CSS."""
    for nombre in FUENTES_EQUIPO:
        if not (eq / nombre).exists():
            raise SystemExit(f"falta {eq.name}/{nombre} (lo escriben los agentes de equipo)")
    partes = [(eq / n).read_text("utf-8") for n in FUENTES_EQUIPO]
    if para_web:
        css = css_compacto(AQUI / "estilos.css", eq / "estilos.css")
        inserta = ('(function(){var s=document.createElement("style");s.id="geCss";'
                   's.textContent=' + compacto(css) + ';document.head.appendChild(s);})();')
        partes.insert(0, inserta)
    return "\n;\n".join(partes) + "\n"


def main(salida_site=None, salida_web=None, eq=EQUIPO):
    if not (eq / "estilos.css").exists():
        raise SystemExit(f"falta {eq.name}/estilos.css (lo escriben los agentes de equipo)")
    datos = armar()
    motor = (AQUI / "motor.src.js").read_text("utf-8")
    css = css_compacto(AQUI / "estilos.css", eq / "estilos.css")
    for marca, valor in (("/*DATOS*/null", compacto(datos)), ('/*CSS*/""', compacto(css))):
        if motor.count(marca) != 1:
            raise SystemExit(f"motor.src.js debe tener una vez {marca}")
        motor = motor.replace(marca, valor)
    motor = junto(eq) + "\n;\n" + motor
    salida_site = Path(salida_site) if salida_site else REPO / "site/guardia.js"
    salida_site.parent.mkdir(parents=True, exist_ok=True)
    salida_site.write_text(motor, "utf-8")
    salida_web = Path(salida_web) if salida_web else WEB / "equipo.js"
    salida_web.parent.mkdir(parents=True, exist_ok=True)
    salida_web.write_text(junto(eq, para_web=True), "utf-8")
    print(f"{len(datos['m'])} motivos, {len(datos['f'])} fuentes, {salida_site.stat().st_size // 1024} KB; "
          f"web: {salida_web.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main(*sys.argv[1:3])
