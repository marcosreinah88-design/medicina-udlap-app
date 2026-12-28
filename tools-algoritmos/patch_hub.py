#!/usr/bin/env python3
"""Conecta la sección Algoritmos (site/algoritmos.js) a la app. Se puede correr varias veces.

  index.html y app.html: botón de arriba y cargador; algoritmos.js solo se baja al abrir la sección.
  progreso.js: las rutas recorridas cuentan como «casos» en Mi progreso.
  sync.js: si dos aparatos recorrieron la misma ruta, gana la más reciente.

El atajo de la portada y el renglón de «Plan para hoy» viven en tools-paisaje/, el paso del entrenador en
tools-casos-examen/ y el botón de las guías en tools-amboss/algo.src.js.

Uso: python3 tools-algoritmos/patch_hub.py [--artefacto] [ruta del sitio, por defecto site/]
     --artefacto: solo index.html
"""
import re
import sys
from pathlib import Path

CARGADOR = """<!--algoritmos--><style>@media (max-width:760px){#algoBtn{display:none}}</style><script>(function(){
  var s=null;
  function abre(){if(window.Algo||s||!/^#algoritmos(~|$)/.test(location.hash))return;
    s=document.createElement("script");s.src="algoritmos.js";
    s.onerror=function(){s.remove();s=null;if(/^#algoritmos/.test(location.hash))location.hash=""};document.body.appendChild(s)}
  function boton(){var c=document.getElementById("calcBtn")||document.getElementById("esBtn")||document.getElementById("grBtn");if(!c||document.getElementById("algoBtn"))return;
    c.insertAdjacentHTML("afterend",'<a class="theme" id="algoBtn" href="#algoritmos" aria-label="Algoritmos" title="Algoritmos"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="13" r="2"/><path d="M6 7v10M6 8c0 5 4 5 10 5"/></svg><span>Algoritmos</span></a>')}
  addEventListener("hashchange",abre);abre();
  if(document.readyState==="complete")boton();else addEventListener("load",boton);
})()</script><!--/algoritmos-->
"""
PROGRESO = ('    /*algoritmos*/const al=J("carrera-algoritmos",{})||{};'
            'for(const id in al.r||{})a(dy(al.r[id]&&al.r[id].u),"c",1);/*/algoritmos*/\n')
SYNC = ('      /*algoritmos*/if(k==="carrera-algoritmos"&&a&&b){const j=(x,y)=>{const z=Object.assign({},y);for(const id in x||{})z[id]=newer(x[id],z[id]);return z};'
        'return JSON.stringify(Object.assign({},b,a,{r:j(a.r,b.r),m:j(a.m,b.m)}))}/*/algoritmos*/\n')


def insertar(ruta, ancla, bloque, viejo):
    antes = ruta.read_text("utf-8")
    s = re.sub(viejo, "", antes, flags=re.S)
    hallados = list(re.finditer(ancla, s, re.M))
    if len(hallados) != 1:
        sys.exit(f"ERROR {ruta}: el punto de inserción aparece {len(hallados)} veces (debe ser 1): {ancla}")
    i = hallados[0].end()
    s = s[:i] + bloque + s[i:]
    if s != antes:
        ruta.write_text(s, "utf-8")
        print("cambió:", ruta)


def main():
    args = [a for a in sys.argv[1:] if a != "--artefacto"]
    artefacto = "--artefacto" in sys.argv
    sitio = Path(args[0]) if args else Path(__file__).resolve().parent.parent / "site"
    for nombre in ["index.html"] if artefacto else ["index.html", "app.html"]:
        insertar(sitio / nombre, r'<script src="calculadoras\.js"[^>]*></script>', CARGADOR, r"<!--algoritmos-->.*?<!--/algoritmos-->\n")
    if artefacto:
        return
    js = r"[ \t]*/\*algoritmos\*/.*?/\*/algoritmos\*/\n"
    insertar(sitio / "progreso.js", r"^.*/\*/imagenes\*/\n", PROGRESO, js)
    insertar(sitio / "sync.js", r"^.*/\*/imagenes\*/\n", SYNC, js)


if __name__ == "__main__":
    main()
