# Arma tools-s12/temas/neurologia.html y nefrologia.html: el estilo y los ayudantes («Pruébalo») son los de cardiologia.html
# (para no repetirlos); lo propio de cada materia (calculadoras, portada, paleta) vive en temas/fuentes/<id>.js.
# Uso: python3 tools-s12/temas/armar_neuro_nefro.py   → después python3 tools-s12/build.py
# Las calculadoras se enganchan por el título EXACTO del subtema (tabla W de cada fuente).
import os, re
H = os.path.dirname(os.path.abspath(__file__))
base = open(os.path.join(H, 'cardiologia.html'), encoding='utf-8').read()

def entre(a, b):
    i = base.index(a); return base[i:base.index(b, i)]

CSS = entre('<style>', '/* figura de ECG de los bloqueos */') + entre('/* figura de ECG de los bloqueos */', '/* cuadrante de Forrester') + '@media print{.cdw,.cd-mon{display:none}}\n'
JS = entre('<script>', '/* ============ 1. Forrester')
JS = JS.replace('dato agregado para completar la guía (no venía en tus apuntes). Es', 'dato agregado. Es')

# colores: claro y oscuro
COL = {
 'neurologia': dict(c='#3b4a9e', cd='#a3b0f2', lila='#6c5aa8', lilad='#c3b5ee', bg='#f4f4f9', sunk='#e9eaf4', ink='#1b1e33', muted='#5b6079', line='#dadcea', ink2='#cbd3fa',
   dbg='#101220', dpaper='#191c2e', dsunk='#22263c', dline='#31364f', on='#12152c', p=['#3b4a9e', '#c2541a', '#6a4c9c', '#1f7a5c'], pd=['#a3b0f2', '#f5a571', '#c0abec', '#6bcba4']),
 'nefrologia': dict(c='#0f7c86', cd='#5fd0da', lila='#4f7f86', lilad='#a5d3d8', bg='#f1f6f6', sunk='#e3eeee', ink='#14262a', muted='#516b70', line='#d2e1e2', ink2='#b4ecf0',
   dbg='#0d1617', dpaper='#142123', dsunk='#1c2d30', dline='#2a4043', on='#06201f', p=['#0f7c86', '#b3392f', '#2f6db0', '#9a6200'], pd=['#5fd0da', '#f29a90', '#8ab8ef', '#ebc066'])}

HERO = {
 'neurologia': '''.cd-mon.eeg .tr{stroke-width:1.5}.cd-mon.eeg .grid.m{stroke:color-mix(in srgb,var(--c) 26%,var(--paper))}.cd-mon.eeg .ln{stroke:var(--c);stroke-width:1.4;fill:none}
.cvt{fill:#22264a;font-family:var(--f-b)}:root[data-theme="dark"] .cvt{fill:#e8eaf8}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .cvt{fill:#e8eaf8}}
''',
 'nefrologia': '''.cd-mon.nef text{font:600 8.5px var(--f-m);letter-spacing:.08em;fill:var(--muted)}.cd-mon.nef .med{fill:color-mix(in srgb,#c2611f 9%,var(--paper))}
.cd-mon.nef .tb0{fill:none;stroke:var(--c);stroke-width:12;stroke-linecap:round;stroke-linejoin:round}.cd-mon.nef .tb{fill:none;stroke:color-mix(in srgb,var(--c) 22%,var(--paper));stroke-width:8;stroke-linecap:round;stroke-linejoin:round}
.cd-mon.nef .gl{fill:var(--paper);stroke:var(--c);stroke-width:4}.cd-mon.nef .cap{fill:none;stroke:var(--cd-p1);stroke-width:3;stroke-linecap:round}.cd-mon.nef .gota{fill:#f2b32c;stroke:var(--paper);stroke-width:1.5}
'''}

COMUN = r'''
/* ============ lo común: canales de la portada, animación y pegado en el DOM ============ */
function canales(){var ul=el("ul",{class:"cd-leads"});
 PARC.forEach(function(P,i){var b=el("button",{type:"button",style:"--lc:var("+P.c+")",html:'<span class="ld">'+P.ld+'</span><span><span class="nm">'+P.n+'</span><span class="bar"><i></i></span></span><span class="ct"></span>'});
  b.addEventListener("click",function(){var d=document.getElementById("parcial-"+(i+1));if(d)d.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})});
  ul.appendChild(el("li",{},[b]))});return ul}
function anima(f,paso,quieto){var vis=true,raf=0,t0=0;
 function step(t){if(!t0)t0=t;paso(t-t0);raf=requestAnimationFrame(step)}
 function go(){cancelAnimationFrame(raf);raf=0;if(!RM.matches&&vis&&!document.hidden)raf=requestAnimationFrame(step);else if(RM.matches)quieto()}
 if("IntersectionObserver"in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;go()}).observe(f);
 document.addEventListener("visibilitychange",go);if(RM.addEventListener)RM.addEventListener("change",go);go()}
var fallo=typeof WeakSet==="function"?new WeakSet():null;
function scan(){$$(document,"details.sub").forEach(function(d){var h=d.querySelector("summary h3"),def=h&&W[h.textContent.replace(/\s+/g," ").trim()];if(!def)return;
  if(d.querySelector('[data-cdw="'+def[0]+'"]')||(fallo&&fallo.has(d)))return;
  try{d.appendChild(def[1]())}catch(e){if(fallo)fallo.add(d);console.error("["+ID+"] "+def[0],e)}})}
function parcInfo(){var g=document.getElementById("mgrid"),R=PARC.map(function(){return{n:0,d:0}}),p=-1;if(!g)return R;
 [].forEach.call(g.children,function(c){if(c.classList.contains("mparc"))p=+c.dataset.p;else if(c.classList.contains("mc")&&R[p]){R[p].n++;if(c.classList.contains("ok"))R[p].d++}});return R}
function upMon(){var I=parcInfo();$$(document,".cd-leads button").forEach(function(b,i){var x=I[i];if(!x)return;var t=x.n+(x.n===1?" tema · ":" temas · ")+x.d+" ✓",ct=b.querySelector(".ct");if(ct.textContent!==t)ct.textContent=t;
  b.querySelector(".bar i").style.width=(x.n?x.d/x.n*100:0)+"%";b.setAttribute("aria-label",PARC[i].n+": "+x.n+" temas, "+x.d+" dominados")})}
function hero(){var av=document.querySelector(".hgrid>.avance");if(!av||document.querySelector(".cd-side"))return;
 var k=document.getElementById("kick"),h=document.getElementById("ttl"),l=document.getElementById("lede");
 if(k)k.textContent=TXT.k;if(h)h.innerHTML=TXT.h;if(l)l.textContent=TXT.l;
 var w=el("div",{class:"cd-side"});av.before(w);w.append(monitor(),av);upMon()}
function iconos(){$$(document,".parc").forEach(function(p){var pn=p.querySelector(".pn"),P=PARC[+p.dataset.p];if(!pn||!P||pn.querySelector("svg"))return;
  pn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[P.k]+'</svg>'});
 $$(document,".mparc,.toc .tparc").forEach(function(m){var P=PARC[+m.dataset.p];if(P&&!m.style.getPropertyValue("--cd-pc"))m.style.setProperty("--cd-pc","var("+P.c+")")})}
function paleta(){$$(document,".tema,.mc").forEach(function(a){var i=+a.dataset.i;if(isNaN(i)||a.__cd)return;a.__cd=1;var c=PAL[i%PAL.length];a.style.setProperty("--tc",c[0]);a.style.setProperty("--tcd",c[1])})}
var q=0;function sched(){if(q)return;q=requestAnimationFrame(function(){q=0;scan();iconos();upMon()})}
function init(){hero();paleta();iconos();scan();
 new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target,e=t.nodeType===1?t:t.parentElement;if(e&&e.closest&&(e.closest(".cdw")||e.closest(".cd-mon")))continue;sched();break}}).observe(document.body,{childList:true,subtree:true});
 var g=document.getElementById("mgrid");if(g)new MutationObserver(sched).observe(g,{attributes:true,subtree:true,attributeFilter:["class"]})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
addEventListener("load",function(){hero();paleta();iconos();scan();upMon()});
})();
</script>
'''

def css(g):
    k = COL[g]; s = CSS
    osc = (f"--c:{k['cd']};--bg:{k['dbg']};--paper:{k['dpaper']};--sunk:{k['dsunk']};--ink:#eceef6;--muted:#a9b0c0;--line:{k['dline']};"
           f"--cd-lila:{k['lilad']};--cd-info:#8ab8ef;--cd-warn:#ebc066;--hy:#ff9a66;--hy-soft:#3a2117;--cl:#62c79d;--cl-soft:#16302a;--ok:#6bd39a;--bad:#f2988f;"
           + ''.join(f'--cd-p{i}:{c};' for i, c in enumerate(k['pd'])) + f"--cd-sh:0 1px 0 rgba(255,255,255,.03);--c-soft:color-mix(in srgb,var(--c) 16%,var(--paper));--c-ink:{k['ink2']}")
    raiz = f''':root{{--c:{k['c']};--cd-lila:{k['lila']};--cd-info:#2f6db0;--cd-warn:#9a6200;
  --bg:{k['bg']};--paper:#fff;--sunk:{k['sunk']};--ink:{k['ink']};--muted:{k['muted']};--line:{k['line']};
  --hy:#e0621c;--hy-soft:#fdeee4;--cl:#1e6a4e;--cl-soft:#e3f1ea;--ok:#1f7a45;--bad:#b3261e;
  --c-soft:color-mix(in srgb,var(--c) 9%,var(--paper));--c-ink:color-mix(in srgb,var(--c) 80%,#000);
  --f-d:"Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif;--f-b:"Source Sans 3","Segoe UI",system-ui,-apple-system,sans-serif;--f-m:"JetBrains Mono",ui-monospace,"SFMono-Regular",Menlo,monospace;
  {''.join(f'--cd-p{i}:{c};' for i, c in enumerate(k['p']))}
  --cd-sh:0 1px 2px rgba(20,30,50,.06),0 6px 18px -10px rgba(20,30,50,.2)}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{{osc}}}}}
:root[data-theme="dark"]{{{osc}}}
'''
    s = '<style>\n' + raiz + s[s.index('body{background:var(--bg)'):]
    s = s.replace('#1d0a12', k['on'])
    # la tarjeta de la portada va en papel claro, no en monitor oscuro
    s = s.replace('.cd-mon{margin:0;background:#17120f;border:1px solid #2c221d;', '.cd-mon{margin:0;background:var(--paper);border:1px solid var(--line);').replace('box-shadow:var(--cd-sh);color:#f3e6dc}', 'box-shadow:var(--cd-sh);color:var(--ink)}')
    for a, b in (('color:#b9a497', 'color:var(--muted)'), ('color:#8f7c70', 'color:var(--muted)'), ('color:#f3e6dc}\n.cd-leads button:hover', 'color:var(--ink)}\n.cd-leads button:hover'), ('background:#241b16', 'background:var(--sunk)'),
                 ('outline:2px solid #f59a5c', 'outline:2px solid var(--c)'), ('background:#2a201b;overflow', 'background:var(--sunk);overflow'), ('stroke:#2a201b', 'stroke:color-mix(in srgb,var(--c) 11%,var(--paper))'), ('.cd-mon .cur{fill:#17120f}', '.cd-mon .cur{fill:var(--paper)}')):
        assert a in s, a
        s = s.replace(a, b)
    s = re.sub(r'\.cd-mon \.(hr|dot)[^\n]*\n', '', s)
    s = s.replace('grid-template-columns:44px minmax(0,1fr) auto', 'grid-template-columns:46px minmax(0,1fr) auto')
    return s + HERO[g] + '</style>\n'

for g in COL:
    src = open(os.path.join(H, 'fuentes', g + '.js'), encoding='utf-8').read()
    out = (f'<!-- Tema visual de {g}: lo arma tools-s12/temas/armar_neuro_nefro.py (no editar aquí; fuente: temas/fuentes/{g}.js). -->\n'
           '<link rel="stylesheet" href="../../fonts/gd3a0505237.css">\n' + css(g) + JS + f'var ID="{g}";\n' + src + COMUN)
    open(os.path.join(H, g + '.html'), 'w', encoding='utf-8').write(out)
    # todo subtema de W debe existir en la guía
    W = re.search(r'^var W=\{(.*)\};$', src, re.M).group(1)
    guia = open(os.path.join(H, '..', 'guias', f's6-{g}.txt'), encoding='utf-8').read()
    for t in re.findall(r'"([^"]+)":\[', W):
        assert f'\n## {t}\n' in guia, f'{g}: no existe el subtema «{t}»'
    print(g, len(out) // 1024, 'KB')
