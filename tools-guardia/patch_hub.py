#!/usr/bin/env python3
"""Conecta la sección Modo guardia (site/guardia.js) a la app. Se puede correr varias veces.

  index.html y app.html: botón «Guardia» de arriba y cargador; guardia.js solo se baja al abrir la sección.
  Va justo después del bloque de Algoritmos. No toca progreso.js ni sync.js.

Uso: python3 tools-guardia/patch_hub.py [--artefacto] [ruta del sitio, por defecto site/]
     --artefacto: solo index.html
"""
import re
import sys
from pathlib import Path

CARGADOR = r"""<!--guardia--><style>@media (max-width:760px){#guardBtn{display:none}}</style><script>(function(){
  var s=null;
  /* vuelta de Google al conectar la carpeta de resultados */
  if(/[?&]state=ge\./.test(location.search)){window.__GUARDIA_VUELTA=location.search;history.replaceState(null,"",location.pathname+"#guardia~equipo~entrega")}
  function abre(){if(window.Guardia||s||!/^#guardia(~|$)/.test(location.hash))return;
    s=document.createElement("script");s.src="guardia.js";
    s.onerror=function(){s.remove();s=null;if(/^#guardia/.test(location.hash))location.hash=""};document.body.appendChild(s)}
  function boton(){var c=document.getElementById("algoBtn")||document.getElementById("calcBtn")||document.getElementById("esBtn")||document.getElementById("grBtn");if(!c||document.getElementById("guardBtn"))return;
    c.insertAdjacentHTML("afterend",'<a class="theme" id="guardBtn" href="#guardia" aria-label="Modo guardia" title="Modo guardia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg><span>Guardia</span></a>')}
  addEventListener("hashchange",abre);abre();
  if(document.readyState==="complete")boton();else addEventListener("load",boton);
})()</script><!--/guardia-->
"""


def insertar(ruta, ancla, bloque, viejo):
    antes = ruta.read_text("utf-8")
    s = re.sub(viejo, "", antes, flags=re.S)
    hallados = list(re.finditer(ancla, s, re.M))
    if len(hallados) != 1:
        sys.exit(f"ERROR {ruta}: el punto de inserción aparece {len(hallados)} veces (debe ser 1): {ancla!r}")
    i = hallados[0].end()
    s = s[:i] + bloque + s[i:]
    if s != antes:
        ruta.write_text(s, "utf-8")
        print("cambió:", ruta)
    else:
        print("sin cambios:", ruta)


def main():
    args = [a for a in sys.argv[1:] if a != "--artefacto"]
    artefacto = "--artefacto" in sys.argv
    sitio = Path(args[0]) if args else Path(__file__).resolve().parent.parent / "site"
    for nombre in ["index.html"] if artefacto else ["index.html", "app.html"]:
        insertar(sitio / nombre, re.escape("<!--/algoritmos-->\n"), CARGADOR, r"<!--guardia-->.*?<!--/guardia-->\n")


if __name__ == "__main__":
    main()
