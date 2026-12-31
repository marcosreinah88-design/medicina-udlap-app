#!/usr/bin/env python3
"""Pone el botón «Descargar mis apuntes» en la portada, junto a «Semestre por semestre», y «Descargar tarjetas» en Estudio → Tarjetas. Idempotente.
Uso: python3 tools-llevar/patch_llevar.py [site/index.html site/app.html]"""
import re, sys

BOTON = '''    <button type="button" class="llv-b" id="llevarBtn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>Descargar mis apuntes</button>
'''
ESTILO = '.llv-b{display:inline-flex;align-items:center;gap:10px;min-height:50px;padding:0 20px;border-radius:99px;border:1.5px solid var(--go);background:var(--paper);color:var(--go);font:800 1rem var(--f-display);cursor:pointer;justify-self:start}.llv-b:hover{background:var(--go);color:var(--paper)}.llv-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
GUION = '''(function(){var b=document.getElementById("llevarBtn");if(!b)return;b.addEventListener("click",function(){if(window.Llevar)return Llevar.pantalla();b.disabled=true;var s=document.createElement("script");s.src="llevar.js";s.onload=function(){b.disabled=false;Llevar.pantalla()};s.onerror=function(){b.disabled=false;s.remove();b.lastChild.data="Sin conexión, toca otra vez"};document.head.appendChild(s)})})();'''

# Estudio se dibuja solo (estudio.js): el botón se pone bajo las pestañas de mazos cuando ya están, y se esconde al repasar
ESTILO_TJ = '.llt-b{order:-3!important;width:100%;justify-content:center;margin:0 0 12px;min-height:46px;font-size:.95rem}.es-foco .llt-b{display:none}'
GUION_TJ = '''(function(){function pon(){var m=document.getElementById("esModo");if(!m||document.getElementById("llevarTj"))return;var b=document.createElement("button");b.type="button";b.id="llevarTj";b.className="llv-b llt-b";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>Descargar tarjetas';b.addEventListener("click",function(){if(window.LlevarTarjetas)return LlevarTarjetas.pantalla();b.disabled=true;var s=document.createElement("script");s.src="llevar-tarjetas.js";s.onload=function(){b.disabled=false;LlevarTarjetas.pantalla()};s.onerror=function(){b.disabled=false;s.remove();b.lastChild.data="Sin conexión, toca otra vez"};document.head.appendChild(s)});m.after(b)}if(document.readyState==="loading")addEventListener("DOMContentLoaded",pon);else pon()})();'''


def parcha(p):
    s = o = open(p, encoding='utf-8').read()
    s = re.sub(r'<!--llevar-->.*?<!--/llevar-->\n?', '', s, flags=re.S)
    s = re.sub(r'    <button type="button" class="llv-b" id="llevarBtn">.*?</button>\n', '', s, flags=re.S)
    a = '    <p>Toca un semestre en la línea o en su tarjeta para entrar a sus guías.</p>\n'
    if s.count(a) != 1:
        sys.exit(f'{p}: no encontré «Semestre por semestre»')
    s = s.replace(a, a + BOTON)
    i = s.rfind('</body>')
    if i < 0:
        s = s.rstrip('\n') + '\n'
        i = len(s)
    s = s[:i] + f'<!--llevar--><style>{ESTILO}{ESTILO_TJ}</style><script>{GUION}{GUION_TJ}</script><!--/llevar-->\n' + s[i:]
    if s != o:
        open(p, 'w', encoding='utf-8').write(s)
        print('parchado', p)
    else:
        print('ya estaba', p)


for p in sys.argv[1:] or ['site/index.html', 'site/app.html']:
    parcha(p)
