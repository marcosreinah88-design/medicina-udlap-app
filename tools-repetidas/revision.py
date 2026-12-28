"""Arma los lotes de lectura para los agentes de comparación: N | A (mazo · tema): P ‖ R / B (...)."""
import json, sys, os
inv, cand, out = sys.argv[1:4]
R = {}
for l in open(inv):
    r = json.loads(l); R[r["id"]] = r
os.makedirs(out, exist_ok=True)
t = lambda s, n=380: s if len(s) <= n else s[:n] + "…"
def lado(r): return f"[{r['mazo']} · {t(r['tema'],50)}] P: {t(r['pregunta'])} ‖ R: {t(r['respuesta'])}"
for nm, tam in (("casi", 300), ("equiv", 300)):
    L = [json.loads(l) for l in open(os.path.join(cand, nm + ".jsonl"))]
    for s in range(0, len(L), tam):
        with open(os.path.join(out, f"{nm}_{s//tam+1:02d}.txt"), "w") as f:
            for n, x in enumerate(L[s:s + tam], s + 1):
                f.write(f"#{n}\nA {lado(R[x['a']])}\nB {lado(R[x['b']])}\n")
with open(os.path.join(out, "exactos.txt"), "w") as f:
    for n, l in enumerate(open(os.path.join(cand, "exactos.jsonl")), 1):
        f.write(f"G{n}\n" + "".join("  " + lado(R[i]) + "\n" for i in json.loads(l)))
