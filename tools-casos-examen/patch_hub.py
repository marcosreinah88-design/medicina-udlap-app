#!/usr/bin/env python3
"""Conecta los casos clínicos (site/x/casos-examen/) al hub. Idempotente: se puede correr varias veces.

  a) index.html y app.html (con --artefacto solo index.html): entrada en MAT, después de la línea {id:"geb",...},
     entre marcas /*casosex:mat*/ … /*/casosex:mat*/.
  b) sin --artefacto: site/estudio.js, renderExam() (pestaña Examen): tarjeta breve arriba de «Modo examen» con un
     botón que lleva a #mat-casos-examen. Marcas /*casosex*/ … /*/casosex*/.
  c) sin --artefacto: site/progreso.js, activity(): cuenta las preguntas contestadas de carrera-banco-casos como «casos».

Uso: python3 tools-casos-examen/patch_hub.py [--artefacto] [ruta del sitio, por defecto site/]
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
ARTEFACTO = "--artefacto" in ARGS
ARGS = [a for a in ARGS if a != "--artefacto"]
ROOT = os.path.abspath(ARGS[0] if ARGS else os.path.join(HERE, "..", "site"))

# a) entrada en MAT
MAT_VIEJO = re.compile(r"[ \t]*/\*casosex:mat\*/.*?/\*/casosex:mat\*/\n", re.S)
MAT_GEB = re.compile(r'^[ \t]*\{id:"geb",[^\n]*\n', re.M)
MAT_BLOQUE = (
    '    /*casosex:mat*/\n'
    '    {id:"casos-examen",title:"Casos clínicos ENARM, MIR y USMLE",kind:"artifact",subject:"Exámenes de residencia"},\n'
    '    /*/casosex:mat*/\n'
)

# b) tarjeta en Estudio → Examen
CASOS_JS = (
    '/*casosex*/\n'
    'const CASOS_CARD=`<div style="margin:0 0 20px;padding-bottom:18px;border-bottom:1px solid var(--line)"><h3>Entrenador ENARM · MIR · USMLE</h3>'
    '<p class="es-help">Simulacros de hasta examen completo con reloj, puntaje por especialidad y un plan diario según lo que fallas. Cada opción viene explicada.</p>'
    '<div class="btns"><button class="cbtn sec" type="button" data-casos-go>Abrir el entrenador</button></div></div>`;\n'
    'document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-casos-go]");'
    'if(b)location.hash="mat-casos-examen"});\n'
    '/*/casosex*/\n'
)
CASOS_JS_VIEJO = re.compile(r"/\*casosex\*/.*?/\*/casosex\*/\n", re.S)
RENDER_ANCLA = "function renderExam(){"
EXAM_VIEJO = "box.innerHTML=`<h3>Modo examen <small>"
EXAM_NUEVO = "box.innerHTML=`${CASOS_CARD}<h3>Modo examen <small>"

# c) actividad en Mi progreso
PROG_ANCLA = re.compile(r'^[ \t]*const sm=J\("sim-gastro-final-v1",\{\}\)\|\|\{\};for\(const id in sm\.p\|\|\{\}\)a\(dy[^\n]*\n', re.M)
PROG_VIEJO = re.compile(r"[ \t]*/\*casosex\*/.*?/\*/casosex\*/\n", re.S)
PROG_BLOQUE = (
    '    /*casosex*/const bc=J("carrera-banco-casos",{})||{};'
    'for(const id in bc.r||{})a(dy(bc.r[id]&&bc.r[id].u),"c",1);/*/casosex*/\n'
)


def fail(msg):
    print("ERROR: " + msg, file=sys.stderr)
    sys.exit(1)


def leer(ruta):
    if not os.path.exists(ruta):
        fail("no existe %s" % ruta)
    with open(ruta, encoding="utf-8") as f:
        return f.read()


def escribir_si_cambia(ruta, nuevo, viejo):
    if nuevo != viejo:
        with open(ruta, "w", encoding="utf-8", newline="") as f:
            f.write(nuevo)
        print("  cambió: " + ruta)
    else:
        print("  sin cambios: " + ruta)


def parchar_mat(s, ruta):
    s = MAT_VIEJO.sub("", s)
    geb = list(MAT_GEB.finditer(s))
    if len(geb) != 1:
        fail('%s: la línea {id:"geb",...} aparece %d veces (debe ser 1)' % (ruta, len(geb)))
    i = geb[0].end()
    return s[:i] + MAT_BLOQUE + s[i:]


def parchar_estudio(s, ruta):
    s = CASOS_JS_VIEJO.sub("", s)
    if s.count(RENDER_ANCLA) != 1:
        fail("%s: «%s» aparece %d veces (debe ser 1)" % (ruta, RENDER_ANCLA, s.count(RENDER_ANCLA)))
    k = s.index(RENDER_ANCLA)
    ini = s.rfind("\n", 0, k) + 1
    s = s[:ini] + CASOS_JS + s[ini:]
    if "${CASOS_CARD}" not in s:
        if s.count(EXAM_VIEJO) != 1:
            fail("%s: el arranque del formulario «Modo examen» aparece %d veces (debe ser 1)" % (ruta, s.count(EXAM_VIEJO)))
        s = s.replace(EXAM_VIEJO, EXAM_NUEVO, 1)
    return s


def parchar_progreso(s, ruta):
    s = PROG_VIEJO.sub("", s)
    m = list(PROG_ANCLA.finditer(s))
    if len(m) != 1:
        fail('%s: la línea de sim-gastro-final-v1 en activity() aparece %d veces (debe ser 1)' % (ruta, len(m)))
    i = m[0].end()
    return s[:i] + PROG_BLOQUE + s[i:]


def main():
    paginas = ["index.html"] if ARTEFACTO else ["index.html", "app.html"]
    for nombre in paginas:
        ruta = os.path.join(ROOT, nombre)
        viejo = leer(ruta)
        escribir_si_cambia(ruta, parchar_mat(viejo, ruta), viejo)
    if ARTEFACTO:
        return
    ruta = os.path.join(ROOT, "estudio.js")
    viejo = leer(ruta)
    escribir_si_cambia(ruta, parchar_estudio(viejo, ruta), viejo)
    ruta = os.path.join(ROOT, "progreso.js")
    viejo = leer(ruta)
    escribir_si_cambia(ruta, parchar_progreso(viejo, ruta), viejo)


if __name__ == "__main__":
    main()
