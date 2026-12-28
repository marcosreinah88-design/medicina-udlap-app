"""Arma la depuración de «Estudio normal» a partir del plan validado (etapa 3).
Uso: python3 -I tools-depuracion/build.py <carpeta con inv.json, e1.json, plan.json> <sitio>
Escribe site/estudio-depuracion.json (qué tarjetas se retiran/corrigen/enriquecen; lo aplica estudio.js al cargar
el banco, así que sobrevive a `node tools-estudio/banco.js`) y site/estudio-depuracion-registro.json (la sección
«Depuración de Estudio normal»: tablas por mazo, registro con motivo y pendientes de revisión manual).
La «Revisión manual» trae id, texto completo, cambio propuesto y tarjetas citadas para decidir en la página (depuracion.js).
decisiones.json (junto a este archivo) trae la revisión de esas pendientes: {id: {s: bien|editar|retirar, e: [frente|null,
reverso|null], m: motivo}}. Se aplica por defecto; lo que Marcos decida en la página gana. Quitar una entrada la regresa a pendiente.
No toca estudio-banco.json, ni anki/<materia>.json, ni AnKing ni Dr. Leal. Idempotente."""
import json, sys, os, collections
d, site = sys.argv[1:3]
inv = json.load(open(os.path.join(d, "inv.json"))); by = {r["n"]: r for r in inv}
e1 = {int(k): v for k, v in json.load(open(os.path.join(d, "e1.json"))).items()}
pl = json.load(open(os.path.join(d, "plan.json")))
res = {int(k): v for k, v in pl["res"].items()}
motivo = {int(k): v for k, v in pl["motivo"].items()}
adds = {int(k): v for k, v in pl["adds"].items()}
corr = {int(k): v for k, v in pl["corr"].items()}
cman = {int(k): v for k, v in pl["corr_manual"].items()}
rev = {int(k): v for k, v in pl["rev"].items()}
t = lambda s, n=240: s if len(s) <= n else s[:n].rstrip() + "…"
ov = {"v": 1, "r": [by[n]["id"] for n in sorted(res)],
      "e": {by[n]["id"]: [c["p"], c["r"]] for n, c in sorted(corr.items())},
      "a": {by[n]["id"]: v for n, v in sorted(adds.items())}}
DEC = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "decisiones.json")))
bid = {r["id"]: r for r in inv}
falta = [k for k in DEC if k not in bid or bid[k]["n"] in res]
if falta: raise SystemExit("decisiones.json trae tarjetas que no existen o ya estaban retiradas: " + ", ".join(falta))
ov["m"] = {k: ({"s": v["s"], "e": v["e"]} if v.get("e") else {"s": v["s"]}) for k, v in DEC.items()}
json.dump(ov, open(os.path.join(site, "estudio-depuracion.json"), "w"), ensure_ascii=False, separators=(",", ":"))
ini = collections.Counter(r["mazo"] for r in inv); ret = collections.Counter(by[n]["mazo"] for n in res)
ret.update(bid[k]["mazo"] for k, v in DEC.items() if v["s"] == "retirar"); nret = sum(ret.values())
tabla = sorted(([m, ini[m], ini[m] - ret[m], ret[m]] for m in ini), key=lambda x: (-x[3], x[0]))
def mot_corr(c):
    if c["p"] and c["r"]: return "Pregunta ambigua y respuesta imprecisa: se reescribieron para que quede claro qué se pregunta y qué debe incluir la respuesta."
    if c["p"]: return "Pregunta ambigua o sin contexto: se reescribió para que quede claro qué se pregunta."
    return "Errata en la respuesta."
reg = {"v": 1, "tot": [len(inv), len(inv) - nret, nret], "mazos": tabla,
       "corr": [[by[n]["mazo"], t(by[n]["p"]), t(c["p"] or by[n]["p"]), t(by[n]["r"]), t(c["r"] or by[n]["r"]), mot_corr(c)] for n, c in sorted(corr.items(), key=lambda x: (by[x[0]]["mazo"], x[0]))],
       "adic": [[by[n]["mazo"], t(by[n]["p"]), t(" · ".join(v))] for n, v in sorted(adds.items(), key=lambda x: (by[x[0]]["mazo"], x[0]))],
       "fus": [], "man": []}
for n in sorted(res, key=lambda n: (by[n]["mazo"], n)):
    s = res[n]; o = by[n]
    reg["fus"].append([o["mazo"], t(o["p"]), t(o["r"]), motivo[n], "Fusionada" if s and e1[n]["a"] == "fusionar" or (s and e1[n]["a"] != "eliminar") else ("Eliminada" if not s else "Cubierta"),
                       by[s]["mazo"] if s else "", t(by[s]["p"]) if s else "", t(by[s]["r"]) if s else ""])
# a las pendientes se suman las que se corrigieron por coherencia con ellas
for n in sorted(set(rev) | {bid[k]["n"] for k in DEC}, key=lambda n: (by[n]["mazo"], n)):
    if n in res: continue
    o = by[n]; pr = cman.get(n); rev.setdefault(n, "Repetía el dato de una tarjeta pendiente ya corregida."); v = DEC.get(o["id"])
    # 5..9 (revisión dentro de la página): id de la tarjeta (almacén|llave, el mismo de estudio-depuracion.json), texto completo,
    # cambio propuesto completo [pregunta|null, respuesta|null] y las tarjetas que menciona el motivo (#n) para verlas lado a lado
    import re
    refs = [[by[int(k)]["mazo"], by[int(k)]["p"], by[int(k)]["r"], int(k) in res] for k in dict.fromkeys(re.findall(r"#(\d+)", rev[n])) if int(k) in by and int(k) != n]
    reg["man"].append([o["mazo"], t(o["p"]), t(o["r"]), t(rev[n], 300), (t((pr["p"] or "") + (" ‖ " if pr["p"] and pr["r"] else "") + (pr["r"] or ""), 300) if pr else ""),
                       o["id"], o["p"], o["r"], [pr["p"], pr["r"]] if pr else None, refs] + ([[v["s"], v.get("e"), v["m"]]] if v else []))
json.dump(reg, open(os.path.join(site, "estudio-depuracion-registro.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("retiradas", len(res), "| correcciones", len(corr), "| enriquecidas", len(adds), "| manual", len(reg["man"]), "| decididas", len(DEC), "| inicial", len(inv), "→", len(inv) - nret)
