#!/usr/bin/env python3
"""Mete el juego (tools-comunidad/web) como sección de la app personal: site/comunidad/ y el atajo «Jugar».

  - Copia la página tal cual, con la dirección y la clave PÚBLICA de la base (la misma que ya lleva la página de Vercel).
  - Le pone su propia política de seguridad: esa carpeta puede hablar con la base; el resto de la app sigue sin poder.
  - En index.html y app.html: botón «Jugar» de arriba y la dirección #jugar. En la app de Mac se abre en el navegador,
    porque su política (main.js) no deja salir a la base.
  - Quien juega desde aquí y desde la página suelta comparte grupo, retos y bancos: es la misma base.
Se puede correr varias veces. Después: python3 tools-subrayar/firmar.py <clave>.

Uso: python3 tools-comunidad/integra.py [ruta del sitio, por defecto site/]
"""
import json
import re
import shutil
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
WEB = AQUI / 'web'
BASE = 'https://anxlfgusyvubstldzyvr.supabase.co'
CLAVE = 'sb_publishable_fF6qxjPp8MI8svMrI2bUNw_nnTNO-Gl'   # pública: es la que lee cualquier navegador
SUELTA = 'https://comunidad-medicina.vercel.app/'            # los links para invitar llevan aquí, no a la app personal
PAGINA = 'https://marcosreinah88-design.github.io/medicina-udlap-app/comunidad/index.html'
FUERA = {'salida', 'armar.mjs', 'vercel.json', 'config.js', '.vercel', 'node_modules', 'manifest.webmanifest'}
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; "
       "connect-src 'self' " + BASE + "; worker-src 'self' blob:; base-uri 'none'; form-action 'none'")

BLOQUE = r"""<!--comunidad--><style>@media (max-width:760px){#jugBtn{display:none}}</style><script>(function(){
  var U=/^https?:$/.test(location.protocol)?"comunidad/index.html":null,F="@PAGINA@";
  function va(){if(U)location.href=U;else window.open(F,"_blank")}
  addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="#jugar"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();e.stopPropagation();va()},true);
  addEventListener("hashchange",function(e){if(location.hash!=="#jugar")return;e.stopImmediatePropagation();history.replaceState(null,"",location.pathname);va()},true);
  function boton(){var c=document.getElementById("guardBtn")||document.getElementById("algoBtn")||document.getElementById("calcBtn");if(!c||document.getElementById("jugBtn"))return;
    c.insertAdjacentHTML("afterend",'<a class="theme" id="jugBtn" href="#jugar" aria-label="Jugar en vivo" title="Jugar en vivo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg><span>Jugar</span></a>')}
  if(document.readyState==="complete")boton();else addEventListener("load",boton);
})()</script><!--/comunidad-->
"""


def copia(sitio):
    destino = sitio / 'comunidad'
    if destino.exists():
        shutil.rmtree(destino)
    destino.mkdir()
    for f in sorted(WEB.iterdir()):
        if f.name in FUERA:
            continue
        (shutil.copytree if f.is_dir() else shutil.copy)(f, destino / f.name)
    cfg = {'url': BASE, 'clave': CLAVE, 'volver': '../app.html', 'publica': SUELTA}
    leyenda = re.match(r'/\*.*?\*/\n', (WEB / 'config.js').read_text('utf-8'), re.S).group(0)
    (destino / 'config.js').write_text(leyenda + 'window.COMUNIDAD = ' + json.dumps(cfg) + ';\n', 'utf-8')
    s = (destino / 'index.html').read_text('utf-8')
    s = s.replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
    s, n = re.subn(r'(<meta charset="utf-8">\n)', lambda m: m.group(1) + f'<meta http-equiv="Content-Security-Policy" content="{CSP}">\n', s, count=1)
    if n != 1:
        sys.exit('ERROR: index.html cambió y no encontré dónde poner la política de seguridad')
    (destino / 'index.html').write_text(s, 'utf-8')
    print('copiado:', destino, sum(1 for x in destino.rglob('*') if x.is_file()), 'archivos')


def conecta(ruta):
    antes = ruta.read_text('utf-8')
    s = re.sub(r'<!--comunidad-->.*?<!--/comunidad-->\n', '', antes, flags=re.S)
    ancla = '<!--/guardia-->\n'
    if s.count(ancla) != 1:
        sys.exit(f'ERROR {ruta}: el punto de inserción aparece {s.count(ancla)} veces')
    s = s.replace(ancla, ancla + BLOQUE.replace('@PAGINA@', PAGINA))
    if s != antes:
        ruta.write_text(s, 'utf-8')
    print('cambió:' if s != antes else 'sin cambios:', ruta)


def main():
    sitio = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI.parent / 'site'
    copia(sitio)
    for n in ('index.html', 'app.html'):
        conecta(sitio / n)


if __name__ == '__main__':
    main()
