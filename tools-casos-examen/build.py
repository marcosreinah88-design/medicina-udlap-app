#!/usr/bin/env python3
"""Arma los casos clínicos (ENARM · MIR · USMLE) a partir de los .txt de tools-casos-examen/casos/.

Uso:
  python3 tools-casos-examen/build.py [carpeta_txt] [fuentes.json] [salida]
  --paquete: junta todo en todo.json (para el artefacto); exige carpeta de salida
  (por defecto: casos/, fuentes.json y ../site/x/casos-examen/)

Salida: <especialidad>.json por cada .txt, indice.json, y copia index.html (de pagina.html), casos.js y casos.css.
Idempotente: correrlo dos veces da los mismos archivos. Ante un error se detiene con archivo y línea.

Formato del .txt (una línea por campo; vacías y las que empiezan con // se ignoran):
  @id cardiologia
  @n Cardiología
  #C car-e01 | enarm | Infarto agudo de miocardio [| en]
  V Viñeta del caso
  Q ¿Pregunta?                       (1 a 3 por caso)
  + Opción correcta | Por qué es correcta     (exactamente una por pregunta)
  - Opción incorrecta | Por qué no          (4 opciones en ENARM/MIR, 5 en USMLE)
  E Perla o resumen de la explicación
  F esc-aha-key, otra-key             (claves de fuentes.json)

fuentes.json = {"clave": {"t": "Título, año", "u": "https://..."}}
guias.tsv    = id del caso <TAB> página de site/ <TAB> llave del subtema (de site/subtemas.json). Con eso cada caso
               lleva g = [página, llave, subtema, tarjetas, preguntas, tema] y el plan de hoy manda a la guía y a su práctica.
"""
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "..", "site")
EXAMENES = {"enarm": 4, "mir": 4, "usmle": 5}
RE_ID = re.compile(r"^[a-z0-9][a-z0-9-]*$")
RE_CLAVE = re.compile(r"^[a-z0-9][a-z0-9-]*$")


def fail(ruta, linea, msg):
    where = ruta if linea is None else "%s:%d" % (ruta, linea)
    print("ERROR %s: %s" % (where, msg), file=sys.stderr)
    sys.exit(1)


def leer_fuentes(ruta):
    if not os.path.exists(ruta):
        return {}
    try:
        with open(ruta, encoding="utf-8") as f:
            d = json.load(f)
    except ValueError as e:
        fail(ruta, None, "no es JSON válido (%s)" % e)
    if not isinstance(d, dict):
        fail(ruta, None, "debe ser un objeto {clave: {t, u}}")
    for k, v in d.items():
        if not RE_CLAVE.match(k):
            fail(ruta, None, "clave de fuente con caracteres no válidos: %r" % k)
        if not isinstance(v, dict) or not str(v.get("t", "")).strip():
            fail(ruta, None, "la fuente %r necesita «t» (título)" % k)
        u = str(v.get("u", ""))
        if not re.match(r"^https://\S+$", u):
            fail(ruta, None, "la fuente %r necesita una URL https" % k)
    return d


def leer_guias(ruta):
    """guias.tsv → {id de caso: [página, llave, subtema, tarjetas, preguntas, tema]}, con los conteos de site/ligas/."""
    if not os.path.exists(ruta):
        return {}
    with open(os.path.join(SITE, "subtemas.json"), encoding="utf-8") as f:
        subtemas = json.load(f)
    titulos = {(p, k): (n, t) for p, temas in subtemas.items() for t, subs in temas for n, k in subs}
    ligas, alias = {}, {}
    carpeta = os.path.join(SITE, "ligas")
    for nombre in sorted(os.listdir(carpeta)):
        with open(os.path.join(carpeta, nombre), encoding="utf-8") as f:
            d = json.load(f)
        ligas.update(d["p"])
        alias.update(d.get("i") or {})
    guias = {}
    with open(ruta, encoding="utf-8") as f:
        for n, linea in enumerate(f, 1):
            linea = linea.rstrip("\n")
            if not linea.strip() or linea.startswith("#"):
                continue
            partes = linea.split("\t")
            if len(partes) != 3:
                fail(ruta, n, "se espera: id <TAB> página <TAB> llave")
            cid, pag, llave = partes
            if (pag, llave) not in titulos:
                fail(ruta, n, "el subtema no existe en subtemas.json: %s · %s" % (pag, llave))
            if cid in guias:
                fail(ruta, n, "caso repetido: %s" % cid)
            liga = ligas.get(alias.get(pag, pag), {}).get(llave, {})
            sub, tema = titulos[(pag, llave)]
            guias[cid] = [pag, llave, sub, len(liga.get("c", [])), len(liga.get("q", [])), tema]
    return guias


def parsear(ruta, fuentes):
    """Devuelve {id, n, casos:[...]} de un .txt. Falla con archivo y línea ante cualquier problema."""
    esp = {"id": None, "n": None}
    casos = []
    ids_caso = {}    # id de caso -> línea donde se define
    caso = None      # dict del caso en curso
    preg = None      # dict de la pregunta en curso
    usadas = []

    def cerrar_pregunta(linea):
        nonlocal preg
        if preg is None:
            return
        opc = preg["_o"]
        ok = [o for o in opc if o[0] == "+"]
        req = EXAMENES[caso["x"]]
        if len(ok) != 1:
            fail(ruta, preg["_l"], "la pregunta necesita exactamente 1 opción «+» (tiene %d)" % len(ok))
        if len(opc) != req:
            fail(ruta, preg["_l"], "%s necesita %d opciones (tiene %d)" % (caso["x"].upper(), req, len(opc)))
        if not preg.get("e"):
            fail(ruta, preg["_l"], "la pregunta no tiene E (perla o resumen)")
        if not preg.get("f"):
            fail(ruta, preg["_l"], "la pregunta no tiene F (fuentes)")
        correcta = [o for o in opc if o[0] == "+"] + [o for o in opc if o[0] == "-"]
        caso["qs"].append({
            "id": "%s-%d" % (caso["id"], len(caso["qs"]) + 1),
            "q": preg["q"],
            "o": [[o[1], o[2]] for o in correcta],
            "e": preg["e"],
            "f": preg["f"],
        })
        preg = None

    def cerrar_caso():
        nonlocal caso
        if caso is None:
            return
        if not caso.get("v"):
            fail(ruta, caso["_l"], "el caso %s no tiene viñeta (V)" % caso["id"])
        if not caso["qs"]:
            fail(ruta, caso["_l"], "el caso %s no tiene preguntas (Q)" % caso["id"])
        out = {"id": caso["id"], "x": caso["x"], "t": caso["t"]}
        if caso.get("l"):
            out["l"] = "en"
        out["v"] = caso["v"]
        out["qs"] = caso["qs"]
        casos.append(out)
        caso = None

    with open(ruta, encoding="utf-8") as f:
        lineas = f.read().splitlines()

    for n, bruta in enumerate(lineas, 1):
        s = bruta.strip()
        if not s or s.startswith("//"):
            continue
        if s.startswith("@id "):
            esp["id"] = s[4:].strip()
            if not RE_ID.match(esp["id"]):
                fail(ruta, n, "@id con caracteres no válidos: %r (usa minúsculas, números y guiones)" % esp["id"])
        elif s.startswith("@n "):
            esp["n"] = s[3:].strip()
        elif s.startswith("#C "):
            cerrar_pregunta(n)
            cerrar_caso()
            partes = [p.strip() for p in s[3:].split("|")]
            if len(partes) not in (3, 4):
                fail(ruta, n, "#C necesita: id | examen | tema [| en]")
            cid, x, tema = partes[0], partes[1].lower(), partes[2]
            if not RE_ID.match(cid):
                fail(ruta, n, "id de caso no válido: %r" % cid)
            if x not in EXAMENES:
                fail(ruta, n, "examen %r no válido (enarm, mir o usmle)" % x)
            if not tema:
                fail(ruta, n, "el caso %s no tiene tema" % cid)
            if len(partes) == 4:
                if partes[3].lower() != "en":
                    fail(ruta, n, "el cuarto campo de #C solo puede ser «en»")
                lang = True
            else:
                lang = False
            if cid in ids_caso:
                fail(ruta, n, "id de caso repetido: %r (ya está en la línea %d)" % (cid, ids_caso[cid]))
            ids_caso[cid] = n
            caso = {"id": cid, "x": x, "t": tema, "l": lang, "v": "", "qs": [], "_l": n}
        elif s.startswith("V "):
            if caso is None:
                fail(ruta, n, "V sin caso (falta la línea #C antes)")
            if preg is not None:
                fail(ruta, n, "V debe ir antes de las preguntas del caso")
            caso["v"] = s[2:].strip()
        elif s.startswith("Q "):
            if caso is None:
                fail(ruta, n, "Q sin caso (falta la línea #C antes)")
            cerrar_pregunta(n)
            if len(caso["qs"]) >= 3:
                fail(ruta, n, "un caso admite 1 a 3 preguntas")
            if not caso["v"]:
                fail(ruta, n, "falta la viñeta (V) del caso %s" % caso["id"])
            texto = s[2:].strip()
            if not texto:
                fail(ruta, n, "pregunta vacía")
            preg = {"q": texto, "_o": [], "e": "", "f": [], "_l": n}
        elif s[:2] in ("+ ", "- "):
            if preg is None:
                fail(ruta, n, "opción sin pregunta (falta Q antes)")
            partes = s[2:].split("|", 1)
            if len(partes) != 2 or not partes[0].strip() or not partes[1].strip():
                fail(ruta, n, "la opción necesita «Texto | Por qué» con ambos campos")
            preg["_o"].append((s[0], partes[0].strip(), partes[1].strip()))
        elif s.startswith("E "):
            if preg is None:
                fail(ruta, n, "E sin pregunta (falta Q antes)")
            if preg["e"]:
                fail(ruta, n, "la pregunta ya tiene E")
            preg["e"] = s[2:].strip()
        elif s.startswith("F "):
            if preg is None:
                fail(ruta, n, "F sin pregunta (falta Q antes)")
            claves = [c.strip() for c in s[2:].split(",") if c.strip()]
            if not claves:
                fail(ruta, n, "F sin claves")
            for c in claves:
                if c not in fuentes:
                    fail(ruta, n, "clave de fuente inexistente: %r (no está en fuentes.json)" % c)
                if c not in usadas:
                    usadas.append(c)
            preg["f"] = preg["f"] + [c for c in claves if c not in preg["f"]]
        else:
            fail(ruta, n, "línea no reconocida: %r" % s[:40])

    cerrar_pregunta(len(lineas))
    cerrar_caso()

    if not esp["id"]:
        fail(ruta, None, "falta la línea @id")
    if not esp["n"]:
        fail(ruta, None, "falta la línea @n")
    if not casos:
        fail(ruta, None, "no tiene casos")
    return {"id": esp["id"], "n": esp["n"], "casos": casos, "usadas": usadas}


def construir(carpeta, ruta_fuentes, salida):
    fuentes = leer_fuentes(ruta_fuentes)
    guias = leer_guias(os.path.join(os.path.dirname(ruta_fuentes), "guias.tsv"))
    archivos = sorted(f for f in os.listdir(carpeta) if f.endswith(".txt"))
    vistos_esp, vistos_caso = {}, {}
    esps = []
    for nombre in archivos:
        ruta = os.path.join(carpeta, nombre)
        e = parsear(ruta, fuentes)
        if e["id"] in vistos_esp:
            fail(ruta, None, "@id %r repetido (también en %s)" % (e["id"], vistos_esp[e["id"]]))
        vistos_esp[e["id"]] = nombre
        for c in e["casos"]:
            if c["id"] in vistos_caso:
                fail(ruta, None, "id de caso repetido: %r (también en %s)" % (c["id"], vistos_caso[c["id"]]))
            vistos_caso[c["id"]] = nombre
            if c["id"] in guias:
                c["g"] = guias[c["id"]]
        esps.append((e, ruta))
    huerfanas = sorted(set(guias) - set(vistos_caso))
    if huerfanas and len(vistos_esp) > 1:
        fail("guias.tsv", None, "casos que no existen: %s" % ", ".join(huerfanas))
    esps.sort(key=lambda t: t[0]["id"])

    os.makedirs(salida, exist_ok=True)
    indice = {"v": 1, "esp": []}
    generados = set()
    for e, ruta in esps:
        usadas = set(e.pop("usadas"))
        fs = {k: fuentes[k] for k in fuentes if k in usadas}
        salida_json = {"v": 1, "id": e["id"], "n": e["n"], "fuentes": fs, "casos": e["casos"]}
        nombre = e["id"] + ".json"
        generados.add(nombre)
        with open(os.path.join(salida, nombre), "w", encoding="utf-8") as f:
            json.dump(salida_json, f, ensure_ascii=False, separators=(",", ":"))
        preg = {x: 0 for x in EXAMENES}
        for c in e["casos"]:
            preg[c["x"]] += len(c["qs"])
        # prefijo de los ids («car» en car-e01): así la portada cuenta el avance sin bajar los casos
        prefs = {c["id"].split("-")[0] for c in e["casos"]}
        if len(prefs) != 1 or any(not c["id"].split("-")[-1].startswith(c["x"][0]) for c in e["casos"]):
            fail(ruta, None, "los ids deben ser <prefijo único>-<e|m|u><número>, con la letra de su examen")
        indice["esp"].append({"id": e["id"], "n": e["n"], "p": prefs.pop(), "casos": len(e["casos"]), "preg": preg})

    generados.add("indice.json")
    with open(os.path.join(salida, "indice.json"), "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False, separators=(",", ":"))
    # quitar especialidades que ya no tienen .txt (solo JSON de este build)
    for nombre in os.listdir(salida):
        if nombre.endswith(".json") and nombre not in generados:
            os.remove(os.path.join(salida, nombre))

    shutil.copyfile(os.path.join(HERE, "pagina.html"), os.path.join(salida, "index.html"))
    shutil.copyfile(os.path.join(HERE, "casos.js"), os.path.join(salida, "casos.js"))
    shutil.copyfile(os.path.join(HERE, "casos.css"), os.path.join(salida, "casos.css"))
    return len(esps), sum(len(e["casos"]) for e, _ in esps)


def empaquetar(salida):
    """Artefacto (máximo 512 archivos): junta las especialidades en todo.json y lo anota en indice.json («a»)."""
    ruta = os.path.join(salida, "indice.json")
    with open(ruta, encoding="utf-8") as f:
        indice = json.load(f)
    todo = {}
    for e in indice["esp"]:
        suelto = os.path.join(salida, e["id"] + ".json")
        with open(suelto, encoding="utf-8") as f:
            todo[e["id"]] = json.load(f)
        os.remove(suelto)
    indice["a"] = "todo.json"
    for nombre, datos in (("todo.json", todo), ("indice.json", indice)):
        with open(os.path.join(salida, nombre), "w", encoding="utf-8") as f:
            json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))


def main(argv):
    paquete = "--paquete" in argv
    argv = [a for a in argv if a != "--paquete"]
    if paquete and len(argv) < 4:
        fail("--paquete", None, "indica la carpeta de salida (no se empaqueta site/)")
    carpeta = os.path.abspath(argv[1]) if len(argv) > 1 else os.path.join(HERE, "casos")
    fuentes = os.path.abspath(argv[2]) if len(argv) > 2 else os.path.join(HERE, "fuentes.json")
    salida = os.path.abspath(argv[3]) if len(argv) > 3 else os.path.join(HERE, "..", "site", "x", "casos-examen")
    if not os.path.isdir(carpeta):
        fail(carpeta, None, "no existe la carpeta de casos")
    n_esp, n_casos = construir(carpeta, fuentes, salida)
    if paquete:
        empaquetar(salida)
    print("Listo: %d especialidades, %d casos → %s" % (n_esp, n_casos, salida))


if __name__ == "__main__":
    main(sys.argv)
