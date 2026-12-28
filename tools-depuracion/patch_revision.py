"""Revisión manual de la depuración DENTRO de la página (idempotente).
Uso: python3 tools-depuracion/patch_revision.py [sitio]
- estudio.js (/*dep2*/): al cargar el banco aplica TUS decisiones (llave carrera-depuracion-dec): «retirar» la quita,
  «aplicar»/«editar» cambian frente/reverso (las de tu Anki conservan su avance con c.k0). Al decidir, el banco se rehace solo.
- estudio.js (/*dep3*/): las decisiones por defecto de estudio-depuracion.json (clave «m») cuentan como decisión; la tuya gana.
- sync.js / respaldo.js: carrera-depuracion-dec se junta por decisión (gana la más reciente; deshacer deja s:"x").
La pantalla de revisión vive en depuracion.js (no la toca este parche)."""
import sys, os
site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
def sub(s, a, b, nombre):
    if a not in s: raise SystemExit("No encontré el punto de enganche en " + nombre + ": " + a[:70])
    return s.replace(a, b, 1)
def leer(*r): return open(os.path.join(site, *r), encoding="utf-8").read()
def escribir(t, *r): open(os.path.join(site, *r), "w", encoding="utf-8").write(t)

s = leer("estudio.js")
if "/*dep1*/" not in s: raise SystemExit("Falta /*dep1*/ en estudio.js: corre antes tools-depuracion/patch_depuracion.py")
if "/*dep2*/" not in s:
    s = sub(s, "    const seen=new Map(),keep=[];\n    for(const c of BANK.c){",
            "    const seen=new Map(),keep=[],U=depDec();/*dep2*/\n    for(const c of BANK.c){", "estudio.js U")
    s = sub(s, "      if(R.has(id))continue;\n", "      if(R.has(id))continue;\n      const u=U[id];if(u&&u.s===\"retirar\")continue;\n", "estudio.js retirar")
    s = sub(s, "      keep.push(c)}\n    BANK.depN=",
            "      if(u&&(u.s===\"aplicar\"||u.s===\"editar\")&&Array.isArray(u.e)){if(an&&!c.k0)c.k0=h(c.f+\"|\"+c.b);if(u.e[0])c.f=String(u.e[0]);if(u.e[1])c.b=String(u.e[1]);c.dep=1}\n"
            "      keep.push(c)}\n    BANK.depN=", "estudio.js editar")
    s = sub(s, "  function loadBank(){",
            "  /* tus decisiones de la «Revisión manual» (depuracion.js); al cambiar una, el banco se vuelve a armar */\n"
            "  const depDec=()=>{const v=J(\"carrera-depuracion-dec\",null);return v&&v.d&&typeof v.d===\"object\"?v.d:{}};\n"
            "  window.__depLive=1;addEventListener(\"depuracion-dec\",()=>{if(!BANK)return;BANK=null;bankP=null;DK=null;try{SIX=null}catch(_){}\n"
            "    loadBank().then(()=>{if(!$(\"#estudio\").hidden&&tab!==\"depuracion\")render()})});\n"
            "  function loadBank(){", "estudio.js listener")
    escribir(s, "estudio.js"); print("estudio.js: decisiones de revisión manual")
else: print("estudio.js ya estaba")
# dep3: las decisiones que vienen en estudio-depuracion.json (clave «m») son el valor por defecto; la tuya en localStorage gana
s = leer("estudio.js")
if "/*dep3*/" not in s:
    s = sub(s, "U=depDec();/*dep2*/", "U=Object.assign({},D.m||{},depDec());/*dep2*//*dep3*/", "estudio.js dep3")
    escribir(s, "estudio.js"); print("estudio.js: valores por defecto de la revisión (dep3)")
else: print("estudio.js dep3 ya estaba")

s = leer("sync.js")
if "carrera-depuracion-dec" not in s:
    s = sub(s, "      if(k===\"carrera-repetidas-dec\"&&", "      if(k===\"carrera-depuracion-dec\"&&a&&b&&a.d&&b.d){const d=Object.assign({},b.d);for(const id in a.d){const x=a.d[id],y=d[id];if(!y||(x&&(x.t||0)>=(y.t||0)))d[id]=x}return JSON.stringify(Object.assign({},b,a,{d}))}\n      if(k===\"carrera-repetidas-dec\"&&", "sync.js")
    escribir(s, "sync.js"); print("sync.js: carrera-depuracion-dec")
else: print("sync.js ya estaba")

s = leer("respaldo.js")
if "carrera-depuracion-dec" not in s:
    s = sub(s, '[/^carrera-repetidas-dec$/,"Tarjetas repetidas revisadas"],', '[/^carrera-repetidas-dec$/,"Tarjetas repetidas revisadas"],[/^carrera-depuracion-dec$/,"Depuración revisada"],', "respaldo.js")
    escribir(s, "respaldo.js"); print("respaldo.js: nombre")
else: print("respaldo.js ya estaba")
