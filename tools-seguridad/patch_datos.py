#!/usr/bin/env python3
"""Lo guardado en el aparato se limpia al leerlo: los contadores y puntajes siempre son números y los textos de un respaldo se limpian.

Mismos cambios que en la otra app (simuladores-medicina), más el orden de las opciones. Idempotente. Correrlo después de rearmar una guía o respaldo.js, y antes de firmar.
Uso: python3 tools-seguridad/patch_datos.py [--revisar]   (--revisar no escribe: falla si falta algo; corre en cada PR)
"""
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "tools-extra"))
from simulador_memoria import NUMEROS

CONTADOR = ("endAt: 0, count: 0 };", "endAt: 0, count: 0 }; P.count = +P.count || 0;")
# al continuar un examen: el orden guardado de las opciones
ORDEN = ("if (s) s.onclick = () => { S = prev; render(); };",
         "if (s) s.onclick = () => { S = prev; S.perms = S.perms.map((p) => p.map((x) => +x || 0)); render(); };")
CAMBIOS = {
    **{f"s5/{x}/index.html": [CONTADOR, ORDEN] for x in ("examen-bloque-iii", "examen-gastro-dx-tx", "examenes-por-articulo", "quiz-hepatico")},
    "s5/simulacros-bloque-iii/index.html": [
        CONTADOR, ORDEN,
        ("const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); }",
         "const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.sim != null) s.sim = +s.sim || 0; return s; }"),
    ],
    "s5/simulador-casos-gastro/index.html": NUMEROS,
    # «<b» queda como «‹b»; «<5» no cambia
    "respaldo.js": [
        ("/* ===== validar ===== */\n", r'''/* ===== validar ===== */
function limpio(v){
  if(!/<|\\u003c/i.test(v))return v;
  var t=function(s){return s.replace(/<(?=[a-z\/!?])/gi,"‹")},j;
  try{j=JSON.parse(v)}catch(e){return t(v)}
  return JSON.stringify(j,function(k,x){
    if(typeof x==="string")return t(x);
    if(!isO(x))return x;
    var o={};Object.keys(x).forEach(function(q){if(q!=="__proto__")o[t(q)]=x[q]});return o})
}
'''),
        ("    out[k]=v}\n", "    out[k]=limpio(v)}\n"),
    ],
}


def main():
    revisar, faltan = "--revisar" in sys.argv, []
    for nombre, cambios in CAMBIOS.items():
        f = RAIZ / "site" / nombre
        s = n = f.read_bytes().decode("utf-8")
        for antes, despues in cambios:
            if despues in n:
                continue
            if n.count(antes) != 1:
                sys.exit(f"{nombre}: esperaba una vez {antes!r}. Revisar cómo se lee ahora ese dato guardado.")
            n = n.replace(antes, despues)
        if n != s:
            faltan.append(nombre)
            if not revisar:
                f.write_bytes(n.encode("utf-8"))
    if revisar and faltan:
        sys.exit("Falta limpiar datos guardados (python3 tools-seguridad/patch_datos.py) en:\n  " + "\n  ".join(faltan))
    print(f"{len(CAMBIOS)} archivos, {len(faltan)} cambiados")


if __name__ == "__main__":
    main()
