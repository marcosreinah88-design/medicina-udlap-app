"""Pasa la depuración, las repetidas y las ligas a las tarjetas y preguntas cuyo texto cambió por la verificación médica.

El id de una tarjeta sale de su texto: al corregirla cambia, y `estudio-depuracion.json`,
`anki/repetidas/mapa.json` y `tools-ligas/*.tsv` seguirían apuntando a la vieja. Uso: python3 tools-verificacion/ids.py [sitio]
Correrlo después de banco.js (y luego `python3 tools-ligas/build.py`) y cada vez que se rearme la depuración o las repetidas. Idempotente.
"""
import glob, json, os, sys

SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
# id anterior → id nuevo
IDS = {
    "cRFs27QKAi": "cbojQcfUHQ",
    "cat6pnLXIY": "clxviqExl7",
    "cag8QgWDxw": "cz2UvIrzMN",
    "cRZIWS3EXq": "c018YZ173P",
    "cfggY1wmjz": "c9ekr9CgGO",
    "ckGTIC58wV": "cBrmxe3bFi",
    "c1rdZeQ49m": "cuYXuR_Qo2",
    "cw7n_CunOd": "cr8hlZh-w8",
    "cG9eil5vP-": "cy9dObWoxN",
    "cLdX1L_sbz": "clCp3rHdJT",
    "c313Q5aU75": "cCQWZFU4xK",
    "cJXUxo1850": "cmK1DnCKSo",
    "ck0dpcjUB9": "c5mPbuKJtA",
    "cL__ldBWkf": "cDvXrIK3a-",
    "q30o92D8yp": "qVIXUNkHaE",
    "qgqt0Xfysz": "q96w6Pf7BH",
    "qvyLYv5ahZ": "qGjFFWpPTS",
    "qWzlnN7OKm": "qWyjGDXK00",
    "qMJ9grJLr6": "qYV5mKOpAa",
    "q4hocf8QKr": "qUQTlBo9Pc",
    "cgrqYrz-68": "cb4IXkv-MK",
    "caRVatShkA": "c_DbH4Zn4l",
    "cc_-4pUSdT": "cvbR5keYLu",
    "csSSHJhVhN": "cMYlTQqfmJ",
    "cllPdDdW9V": "cJMOqYUSdV",
    "c6k8aWDjBT": "cOvWYTsVBi",
    "cyMJmy5UUu": "c_IjC-8-GP",
    "cxBEKUWvuM": "cw88et9jib",
    "qGk_58yZsk": "qPDBsfJ8Fz",
    "ctv2DPUAzY": "cZASSV_eAB",
}
B = json.load(open(os.path.join(SITE, "estudio-banco.json"), encoding="utf-8"))
banco = {x[0] for x in B["c"] + B["q"]}
falta = [n for n in IDS.values() if n not in banco]
if falta:
    raise SystemExit("no están en el banco (¿cambió otra vez el texto?): " + ", ".join(falta))
ruta = os.path.join(SITE, "estudio-depuracion.json")
dep = json.load(open(ruta, encoding="utf-8"))
n = 0
for viejo, nuevo in IDS.items():
    v, k = "repaso|" + viejo, "repaso|" + nuevo
    if v in dep["r"]:
        dep["r"][dep["r"].index(v)] = k; n += 1
    for campo in ("e", "a", "m"):
        if v in dep.get(campo, {}):
            dep[campo][k] = dep[campo].pop(v); n += 1
json.dump(dep, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
ruta = os.path.join(SITE, "anki", "repetidas", "mapa.json")
s = open(ruta, encoding="utf-8").read()
for viejo, nuevo in IDS.items():
    n += s.count(viejo); s = s.replace(viejo, nuevo)
open(ruta, "w", encoding="utf-8").write(s)
for ruta in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools-ligas", "s*.tsv")):
    s = open(ruta, encoding="utf-8").read()
    for viejo, nuevo in IDS.items():
        n += s.count(viejo + "\t"); s = s.replace(viejo + "\t", nuevo + "\t")
    open(ruta, "w", encoding="utf-8").write(s)
print("referencias pasadas:", n)
