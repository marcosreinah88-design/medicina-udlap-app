#!/usr/bin/env python3
"""Conecta el banco de imágenes (site/x/imagenes/) a la app. Se puede correr varias veces.

  index.html y app.html: entrada en Otros materiales, junto a los casos clínicos.
  estudio.js: tarjeta en Estudio → Modo examen.
  progreso.js: las respuestas cuentan como «casos» en Mi progreso.
  sync.js: si dos aparatos contestaron lo mismo, gana la respuesta más reciente.

Uso: python3 tools-imagenes/patch_hub.py [--artefacto] [ruta del sitio, por defecto site/]
     --artefacto: solo index.html (esa copia no tiene Estudio)
"""
import re
import sys
from pathlib import Path

ENTRADA = ('    /*imagenes*/\n    {id:"imagenes",title:"Banco de imágenes médicas",kind:"artifact",'
           'subject:"Exámenes de residencia"},\n    /*/imagenes*/\n')
TARJETA = ('/*imagenes*/\n'
           'const IMAGENES_CARD=`<div style="margin:0 0 20px;padding-bottom:18px;border-bottom:1px solid var(--line)"><h3>Banco de imágenes médicas</h3>'
           '<p class="es-help">Electrocardiogramas, radiografías, piel e histología. Miras la imagen, respondes y ves qué había que notar.</p>'
           '<div class="btns"><button class="cbtn sec" type="button" data-imagenes-go>Practicar con imágenes</button></div></div>`;\n'
           'document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-imagenes-go]"))location.hash="mat-imagenes"});\n'
           '/*/imagenes*/\n')
PROGRESO = ('    /*imagenes*/const bi=J("carrera-banco-imagenes",{})||{};'
            'for(const id in bi.r||{})a(dy(bi.r[id]&&bi.r[id].u),"c",1);/*/imagenes*/\n')
SYNC = ('      /*imagenes*/if(k==="carrera-banco-imagenes"&&a&&b&&a.r&&b.r){const r2=Object.assign({},b.r);'
        'for(const id in a.r)r2[id]=newer(a.r[id],b.r[id]);return JSON.stringify(Object.assign({},b,a,{r:r2}))}/*/imagenes*/\n')
BLOQUE = re.compile(r"[ \t]*/\*imagenes\*/.*?/\*/imagenes\*/\n", re.S)


def insertar(ruta, ancla, bloque, antes=False, tarjeta=False):
    viejo = ruta.read_text("utf-8")
    s = BLOQUE.sub("", viejo)
    hallados = list(re.finditer(ancla, s, re.M))
    if len(hallados) != 1:
        sys.exit(f"ERROR {ruta}: el punto de inserción aparece {len(hallados)} veces (debe ser 1): {ancla}")
    i = hallados[0].start() if antes else hallados[0].end()
    s = s[:i] + bloque + s[i:]
    if tarjeta and "${IMAGENES_CARD}" not in s:
        if s.count("<h3>Modo examen <small>") != 1:
            sys.exit(f"ERROR {ruta}: no encontré el inicio de «Modo examen»")
        s = s.replace("<h3>Modo examen <small>", "${IMAGENES_CARD}<h3>Modo examen <small>")
    if s != viejo:
        ruta.write_text(s, "utf-8")
        print("cambió:", ruta)


def main():
    args = [a for a in sys.argv[1:] if a != "--artefacto"]
    artefacto = "--artefacto" in sys.argv
    sitio = Path(args[0]) if args else Path(__file__).resolve().parent.parent / "site"
    for nombre in ["index.html"] if artefacto else ["index.html", "app.html"]:
        insertar(sitio / nombre, r'^[ \t]*\{id:"geb",[^\n]*\n', ENTRADA)
    if artefacto:
        return
    insertar(sitio / "estudio.js", r"^[ \t]*function renderExam\(\)\{", TARJETA, antes=True, tarjeta=True)
    insertar(sitio / "progreso.js", r'^[ \t]*const sm=J\("sim-gastro-final-v1",\{\}\)\|\|\{\};for\(const id in sm\.p\|\|\{\}\)a\(dy[^\n]*\n', PROGRESO)
    insertar(sitio / "sync.js", r'^[ \t]*if\(k==="carrera-ultimo"[^\n]*\n', SYNC)


if __name__ == "__main__":
    main()
