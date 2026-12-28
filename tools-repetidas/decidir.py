"""Pone la revisión de los grupos «Requieren revisión» como decisión por defecto (idempotente; lo que Marcos decida en la página gana).
Uso: python3 -I tools-repetidas/decidir.py <decisiones.json> <archivo con la clave> <sitio>
decisiones.json (en project-files/anki/repetidas/dec/revision.json, NUNCA en el repo) = {id del pendiente: ["si"|"no", motivo]}.
Escribe la clave «d» de anki/repetidas/mapa.json (sin contenido) y el motivo en grupos.txt (cifrado). Correr después de build.py."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cifra

def hash_(s):  # SRS.hash de srs.js
    h = 5381
    for c in s: h = (h * 33 ^ ord(c)) & 0xFFFFFFFF
    a, o = "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while h: h, r = divmod(h, 36); o = a[r] + o
    return o or "0"

def pid(ids): return "p:" + hash_(",".join(sorted(x[0] + "|" + x[1] for x in ids)))

def main(dec, kf, site):
    D = json.load(open(dec)); base = os.path.join(site, "anki", "repetidas"); clave = open(kf).read()
    mp, gp = os.path.join(base, "mapa.json"), os.path.join(base, "grupos.txt")
    mapa = json.load(open(mp)); det = cifra.descifra(open(gp).read(), clave); antes = json.dumps(det)
    ids = {pid(p[0]) for p in det["p"]}
    if set(D) - ids: raise SystemExit("Decisiones sin pendiente: " + ", ".join(sorted(set(D) - ids)))
    mapa["d"] = {}
    for p in det["p"]:
        k = pid(p[0]); del p[2:]
        if k in D:
            p.append(D[k]); mapa["d"][k] = {"s": D[k][0], "o": "p", "m": [[x[0], x[1]] for x in p[0]]}
    json.dump(mapa, open(mp, "w"), ensure_ascii=False, separators=(",", ":"))
    if json.dumps(det) != antes: open(gp, "w").write(cifra.cifra(det, clave))
    print("si", sum(v[0] == "si" for v in D.values()), "| no", sum(v[0] == "no" for v in D.values()), "| sin decidir", len(ids) - len(D))

if __name__ == "__main__": main(*sys.argv[1:4])
