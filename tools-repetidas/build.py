"""Arma los grupos confirmados y las coincidencias pendientes a partir de la validación (etapa 3).
Uso: python3 -I build.py <inventario.jsonl> <carpeta cand> <final.tsv> <archivo con la clave> <sitio>
Escribe <sitio>/anki/repetidas/mapa.json (SIN contenido: solo almacén|llave de cada tarjeta; lo usa srs.js para
sincronizar «contestada») y <sitio>/anki/repetidas/grupos.txt (pregunta/respuesta/mazo de cada tarjeta, CIFRADO con
la clave de AnKing, porque trae contenido de AnKing y DR.Leal). No toca ningún mazo."""
import json, sys, os
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cifra

def main(inv, cand, final, kf, site):
    R = {}
    orden = []
    for l in open(inv):
        r = json.loads(l); R[r["id"]] = r; orden.append(r["id"])
    pos = {k: i for i, k in enumerate(orden)}
    C = {nm: [json.loads(l) for l in open(os.path.join(cand, nm + ".jsonl"))] for nm in ("casi", "equiv")}
    EX = [json.loads(l) for l in open(os.path.join(cand, "exactos.jsonl"))]
    P = {}
    def f(x):
        P.setdefault(x, x)
        while P[x] != x: P[x] = P[P[x]]; x = P[x]
        return x
    def u(a, b): P[f(a)] = f(b)
    tipo_par, pend = {}, []
    for l in open(final):
        k, c, *m = l.rstrip("\n").split("\t")
        why = m[0] if m else ""
        ids = EX[int(k[1:]) - 1] if k[0] == "G" else [C["casi" if k[0] == "C" else "equiv"][int(k[1:]) - 1][x] for x in ("a", "b")]
        if c in ("exacta", "equivalente"):
            for i in ids[1:]: u(ids[0], i)
            for i in ids: tipo_par.setdefault(i, set()).add(c)
        elif c == "pendiente":
            pend.append((ids, why))
    # la misma llave (misma tarjeta repetida dentro de un mazo) ya comparte avance: va al mismo grupo
    por_llave = defaultdict(list)
    for i in list(P): por_llave[R[i]["llave"]].append(i)
    for L in por_llave.values():
        for i in L[1:]: u(L[0], i)
    G = defaultdict(list)
    for i in list(P): G[f(i)].append(i)
    grupos = sorted((sorted(v, key=pos.get) for v in G.values()), key=lambda v: pos[v[0]])
    gid = {i: n for n, v in enumerate(grupos) for i in v}
    def tipo(v):
        return "exacta" if all(tipo_par.get(i, {"exacta"}) == {"exacta"} for i in v) else "equivalente"
    pend = [(ids, why) for ids, why in pend if not (ids[0] in gid and all(gid.get(i) == gid[ids[0]] for i in ids))]
    sk = lambda i: R[i]["llave"].split("|", 1)
    mapa = {"v": 1,
            "n": {"grupos": len(grupos), "tarjetas": sum(map(len, grupos)), "copias": sum(map(len, grupos)) - len(grupos), "pendientes": len(pend)},
            "t": ["e" if tipo(v) == "exacta" else "q" for v in grupos],
            "g": [[sk(i) for i in v] for v in grupos]}
    mem = lambda i: [*sk(i), R[i]["mazo"], R[i]["fuente"], R[i]["tema"], R[i]["pregunta"], R[i]["respuesta"]]
    det = {"g": [[mem(i) for i in v] for v in grupos], "p": [[[mem(i) for i in ids], why] for ids, why in pend]}
    out = os.path.join(site, "anki", "repetidas")
    os.makedirs(out, exist_ok=True)
    json.dump(mapa, open(os.path.join(out, "mapa.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    clave = open(kf).read()
    viejo = os.path.join(out, "grupos.txt")
    # idempotente: si el contenido no cambió, no se vuelve a cifrar (el iv nuevo cambiaría el archivo)
    if os.path.exists(viejo):
        try:
            if cifra.descifra(open(viejo).read(), clave) == json.loads(json.dumps(det, ensure_ascii=False)):
                print("grupos.txt sin cambios"); print(mapa["n"]); return
        except Exception: pass
    open(viejo, "w").write(cifra.cifra(det, clave))
    print(mapa["n"])

if __name__ == "__main__":
    main(*sys.argv[1:6])
