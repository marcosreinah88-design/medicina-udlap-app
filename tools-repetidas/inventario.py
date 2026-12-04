"""Etapa 1 · inventario de TODAS las tarjetas de Estudio (las de las guías, tus Anki, AnKing y DR.Leal).
Uso: python3 -I inventario.py <sitio> <archivo con la clave> <salida.jsonl> [parte 1|2|3 de 3]
Cada renglón: id (= "<almacén>|<llave>", la misma llave con que srs.js guarda el avance), mazo, fuente, tema,
pregunta, respuesta (la respuesta esperada; en clozes, lo que va en el hueco), evalua (qué conocimiento pide).
El contenido de AnKing/DR.Leal sale descifrado: la salida NUNCA va al repo."""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cifra

def djb2(s):  # = SRS.hash de srs.js (UTF-16, h*33 ^ c, sin signo 32 bits, base 36)
    h = 5381
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h * 33) ^ (b[i] | b[i + 1] << 8)) & 0xFFFFFFFF
    n, d = h, "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while True:
        out = d[n % 36] + out; n //= 36
        if not n: break
    return out

STRIP = re.compile(r"<[^>]+>")
def plano(s): return re.sub(r"\s+", " ", STRIP.sub(" ", s or "")).strip()

def evalua(tema, preg, resp):
    p = re.sub(r"\[…\]", "___", preg)
    return f"{tema}: {p[:140]} → {resp[:100]}"

def cloze_resp(b):
    m = re.findall(r"\*\*(.+?)\*\*", b)
    return " / ".join(m) if m else b

def todas(site, clave):
    bank = json.load(open(os.path.join(site, "estudio-banco.json")))
    g = bank["g"]
    vistos, por_mazo = set(), {}
    def add(r, lista=None):
        # misma tarjeta vista por dos caminos (banco y anki/<M>.json) → una sola;
        # la misma llave repetida DENTRO de un mismo listado de mazo → se conserva con #n (ya comparten avance)
        k = r["id"]; r["llave"] = k
        if lista is not None:
            n = por_mazo.setdefault((lista, k), 0) + 1; por_mazo[(lista, k)] = n
            if n > 1: r["id"] = f"{k}#{n}"; vistos.add(r["id"]); return r
        if k in vistos: return None
        vistos.add(k); return r
    # tarjetas de las guías y de tu Anki (como decks() de estudio.js)
    con_tarjetas = set()
    for x in bank["c"]:
        gid, mat = g[x[1]][0], g[x[1]][1]
        con_tarjetas.add(gid)
        if len(x) > 5 and x[5] == "a" and gid.startswith("anki-"):
            M = gid[5:]
            r = dict(id=f"{M}|{djb2(x[3] + '|' + x[4])}", mazo=f"Tu Anki · {mat}", fuente="anki", deck=M, tema=x[2], f=x[3], b=x[4])
            r = add(r, "banco"); 
            if r: yield r
            continue
        else:
            r = dict(id=f"repaso|{x[0]}", mazo=f"{mat} · guía", fuente="guia", deck="g-" + gid, tema=x[2], f=x[3], b=x[4])
        r = add(r)
        if r: yield r
    for q in bank["q"]:  # preguntas de guías sin tarjetas: Estudio las vuelve tarjetas
        gid, mat = g[q[1]][0], g[q[1]][1]
        if gid in con_tarjetas: continue
        b = q[4][q[5]] + (" · " + q[6] if len(q) > 6 and q[6] else "")
        r = add(dict(id=f"repaso|x{q[0]}", mazo=f"{mat} · guía", fuente="guia", deck="g-" + gid, tema=q[2], f=q[3], b=b))
        if r: yield r
    # tus Anki por materia (anki/<M>.json): mismas llaves que en el banco; agrega las que falten
    for fn in sorted(os.listdir(os.path.join(site, "anki"))):
        if not fn.endswith(".json"): continue
        M = fn[:-5]; d = json.load(open(os.path.join(site, "anki", fn)))
        for c in d.get("c", []):
            r = dict(id=f"{M}|{djb2(c[1] + '|' + c[2])}", mazo=f"Tu Anki · {M}", fuente="anki", deck=M, tema=c[0], f=c[1], b=c[2])
            if r["id"] in vistos: continue
            r = add(r)
            if r: yield r
    for carpeta, pref, nom in (("anking", "anking-", "AnKing · "), ("leal", "leal-", "Dr. Leal · ")):
        idx = json.load(open(os.path.join(site, "anki", carpeta, "index.json")))
        for m in idx:
            d = cifra.descifra(open(os.path.join(site, "anki", carpeta, m["id"] + ".txt")).read(), clave)
            st = pref + m["id"]
            for c in d["c"]:
                r = add(dict(id=f"{st}|{djb2(c[1] + '|' + c[2])}", mazo=nom + m["n"], fuente=carpeta, deck=st, tema=c[0], f=c[1], b=c[2]), st)
                if r: yield r

if __name__ == "__main__":
    site, kf, out = sys.argv[1:4]
    parte = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    clave = open(kf).read()
    n = 0
    with open(out, "w") as fo:
        for i, r in enumerate(todas(site, clave)):
            if parte and i % 3 != parte - 1: continue
            f, b = plano(r["f"]), plano(r["b"])
            preg = f
            # AnKing es cloze: la respuesta esperada es lo que va en el hueco (en **negritas** en el reverso)
            resp = cloze_resp(b) if (r["fuente"] == "anking" or "[…]" in f) and "**" in b else b
            limpia = lambda t: re.sub(r"\s+", " ", t.replace("**", "")).strip()
            preg, resp = limpia(preg), limpia(resp)
            r.update(pregunta=preg, respuesta=resp, evalua=evalua(r["tema"] or r["mazo"], preg, resp))
            fo.write(json.dumps(r, ensure_ascii=False) + "\n"); n += 1
    print(n, "tarjetas →", out)
