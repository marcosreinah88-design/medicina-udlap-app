#!/usr/bin/env python3
"""Correcciones de la auditoría de bugs (dic 2026) en el código del hub.

Uso: python3 tools-auditoria/patch_hub.py [html…]   (por defecto site/index.html y site/app.html;
     sirve igual para la copia del artefacto). Idempotente: cada cambio tiene una marca y no se repite.

1. Calendario: vuelve a leer carrera-calendario cuando llega por la sincronización (antes guardaba
   su copia vieja en memoria y borraba en los dos aparatos el examen que acababa de llegar).
2. Calificaciones: ya no truena si todas las materias son «extra».
3. «¿Qué necesito?» usa el mismo promedio (ponderado por créditos) que el encabezado.
4. Plan de estudios: la «Optativa extra» ya no cuenta para el avance ni para «Completo».
5. Volver a Inicio avisa a los demás (portadas, Repaso, botón de sync) con popstate.
6. El atajo «/» no manda el foco al buscador escondido si hay una sección abierta.
7. #ajustes se abre al cargar (p. ej. después de «Importar respaldo»).
"""
import sys

EDITS = [
    ("cal-storage",
     'return {open,close,refresh:()=>render(),addFromAI',
     '/*aud:cal-storage*/addEventListener("storage",ev=>{if(ev.key===LS&&mode!=="cloud"){loadLocal();render()}});\n  return {open,close,refresh:()=>render(),addFromAI'),
    ("gr-extra-a",
     '    const pass=items.filter(x=>x.cal>=st.min)',
     '    if(items.length){/*aud:gr-extra*/\n    const pass=items.filter(x=>x.cal>=st.min)'),
    ("gr-extra-b",
     '<span>${esc(worst.mat)}</span></div></div></div>\n      </div>`;\n    $g("#grSems")',
     '<span>${esc(worst.mat)}</span></div></div></div>\n      </div>`;\n    }else $g("#grSum").innerHTML=`<div class="gh-empty"><p class="gh-kick">Médico Cirujano · UDLAP</p><h2>Tu promedio</h2><p class="gh-sub">Solo hay materias extra.</p><p class="empty-msg">Las materias extra no cuentan en el promedio. Pulsa «Contar» en una para incluirla.</p></div>`;\n    $g("#grSems")'),
    ("need-avg",
     'const n=items.length,sum=items.reduce((a,x)=>a+x.cal,0),req=(goal*(n+k)-sum)/k,cur=sum/n;',
     'const n=items.length,cur=avg(items),sum=cur*n,req=(goal*(n+k)-sum)/k;/*aud:need-avg*/'),
    ("plan-extra-a",
     '[...done.keys()].reduce((a,p)=>a+p.u,0)',
     '[...done.keys()].filter(p=>!isX(p)).reduce((a,p)=>a+p.u,0)'),
    ("plan-extra-b",
     'k=l.filter(p=>done.has(p)).length,real=',
     'k=l.filter(p=>done.has(p)&&!isX(p)).length,real='),
    ("go-home",
     'if(!h){try{history.pushState(null,"",location.pathname+location.search)}catch(e){location.hash=""}route();return}',
     'if(!h){try{history.pushState(null,"",location.pathname+location.search);dispatchEvent(new PopStateEvent("popstate"))}catch(e){location.hash=""}return}'),
    ("slash",
     'if(e.key==="/"&&current===null&&',
     'if(e.key==="/"&&current===null&&!location.hash.slice(1)&&'),
    ("ajustes-open",
     'window.Ajustes=Ajustes;',
     'window.Ajustes=Ajustes;\nif(location.hash==="#ajustes")Ajustes.open();/*aud:ajustes-open*/'),
]

def patch(path):
    s = open(path, encoding="utf-8").read()
    n = 0
    for name, old, new in EDITS:
        if new in s:
            continue
        c = s.count(old)
        if c != 1:
            sys.exit(f"{path}: «{name}» aparece {c} veces; revisa a mano")
        s = s.replace(old, new); n += 1
    open(path, "w", encoding="utf-8").write(s)
    print(f"{path}: {n} cambios")

for p in (sys.argv[1:] or ["site/index.html", "site/app.html"]):
    patch(p)
