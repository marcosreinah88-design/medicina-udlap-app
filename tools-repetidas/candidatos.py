"""Etapa 2 · candidatos de coincidencia sobre el inventario completo.
Uso: python3 -I candidatos.py <inventario.jsonl> <carpeta de salida>
Escribe exactos.jsonl (grupos idénticos tras normalizar), casi.jsonl (pares con cambios mínimos de redacción)
y equiv.jsonl (pares con redacción distinta que parecen pedir el mismo dato). Los agentes los revisan después."""
import json, re, sys, os, unicodedata, difflib
from collections import defaultdict
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.replace("[…]", " hueco ").replace("**", "")
    s = re.sub(r"[^\w%<>≥≤+\-/ ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()

STOP = set("el la los las un una unos unas de del al a en y o u que se su sus por para con es son cual cuales como lo le les mas muy este esta estos estas ese esa".split())
def toks(s): return [t for t in norm(s).split() if t not in STOP]

def main(inv, out):
    R = [json.loads(l) for l in open(inv)]
    for r in R: r["nq"], r["na"] = norm(r["pregunta"]), norm(r["respuesta"])
    os.makedirs(out, exist_ok=True)
    # 1) exactos: misma pregunta y misma respuesta tras normalizar (incluye la misma tarjeta repetida en el mismo mazo)
    by = defaultdict(list)
    for i, r in enumerate(R): by[(r["nq"], r["na"])].append(i)
    ex = [v for v in by.values() if len(v) > 1]
    en_ex = {i: gi for gi, v in enumerate(ex) for i in v}
    with open(os.path.join(out, "exactos.jsonl"), "w") as f:
        for v in ex: f.write(json.dumps([R[i]["id"] for i in v], ensure_ascii=False) + "\n")
    # 2) vecinos por TF-IDF de la pregunta (palabras 1-2) para casi-exactos y equivalentes
    rep = {}  # un representante por grupo exacto
    idx = []
    for i, r in enumerate(R):
        g = en_ex.get(i)
        if g is not None:
            if g in rep: continue
            rep[g] = i
        idx.append(i)
    docs = [" ".join(toks(R[i]["pregunta"])) or R[i]["nq"] for i in idx]
    vec = TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True, token_pattern=r"(?u)\b\w+\b")
    X = vec.fit_transform(docs).tocsr()
    vecA = TfidfVectorizer(ngram_range=(1, 1), sublinear_tf=True, token_pattern=r"(?u)\b\w+\b")
    A = vecA.fit_transform([" ".join(toks(R[i]["respuesta"])) or R[i]["na"] for i in idx]).tocsr()
    casi, equiv, visto = [], [], set()
    def par(a, b, qs):
        i, j = idx[a], idx[b]
        if (i, j) in visto: return
        visto.add((i, j))
        ri, rj = R[i], R[j]
        if ri["llave"] == rj["llave"]: return  # ya comparten avance
        asim = float(A[a].multiply(A[b]).sum())
        qr = difflib.SequenceMatcher(None, ri["nq"], rj["nq"]).ratio()
        ar = difflib.SequenceMatcher(None, ri["na"], rj["na"]).ratio()
        rec = dict(a=ri["id"], b=rj["id"], qs=round(float(qs), 3), qr=round(qr, 3), asim=round(asim, 3), ar=round(ar, 3))
        if qr >= 0.9 and ar >= 0.85: casi.append(rec)
        elif asim >= 0.5 or ar >= 0.8: equiv.append(rec)
    B = 2000
    for s in range(0, X.shape[0], B):
        S = (X[s:s + B] @ X.T).tocsr()
        for row in range(S.shape[0]):
            a = s + row
            st, en = S.indptr[row], S.indptr[row + 1]
            cols, vals = S.indices[st:en], S.data[st:en]
            m = (cols > a) & (vals >= 0.5)
            for b, qs in zip(cols[m], vals[m]): par(a, b, qs)
    # misma respuesta (no trivial) con pregunta parecida aunque redactada distinto (umbral más bajo)
    TRIV = {"si", "no", "verdadero", "falso", "aumenta", "disminuye", "normal", "normales", "alto", "bajo", "ninguno"}
    pos = {i: a for a, i in enumerate(idx)}
    porA = defaultdict(list)
    for i in idx:
        na = R[i]["na"]
        if len(na) >= 6 and na not in TRIV and len(na.split()) <= 12: porA[na].append(pos[i])
    for na, L in porA.items():
        if len(L) < 2 or len(L) > 40: continue
        sub = X[L]; S = (sub @ sub.T).toarray()
        for u in range(len(L)):
            for v in range(u + 1, len(L)):
                if S[u, v] >= 0.3:
                    a, b = sorted((L[u], L[v])); par(a, b, S[u, v])
    for nm, L in (("casi", casi), ("equiv", equiv)):
        with open(os.path.join(out, nm + ".jsonl"), "w") as f:
            for x in L: f.write(json.dumps(x, ensure_ascii=False) + "\n")
    print(f"exactos: {len(ex)} grupos ({sum(map(len, ex))} tarjetas) · casi: {len(casi)} pares · equiv: {len(equiv)} pares")

if __name__ == "__main__":
    main(*sys.argv[1:3])
