"""Pasa la depuración y las repetidas a las tarjetas cuyo texto cambió por la verificación médica.

El id de una tarjeta sale de su texto: al corregirla cambia, y `estudio-depuracion.json` y
`anki/repetidas/mapa.json` seguirían apuntando a la vieja. Uso: python3 tools-verificacion/ids.py [sitio]
Correrlo después de banco.js y cada vez que se rearme la depuración o las repetidas. Idempotente.
"""
import json, os, sys

SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
# id anterior → id nuevo
IDS = {
    "cag8QgWDxw": "cz2UvIrzMN",
    "cRZIWS3EXq": "c018YZ173P",
    "cJXUxo1850": "cmK1DnCKSo",
    "c1rdZeQ49m": "cuYXuR_Qo2",
    "cw7n_CunOd": "cr8hlZh-w8",
}
banco = {x[0] for x in json.load(open(os.path.join(SITE, "estudio-banco.json"), encoding="utf-8"))["c"]}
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
print("referencias pasadas:", n)
