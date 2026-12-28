# Rediseño de la portada (nov 2026). Requiere patch_calendario_v2 ya aplicado.
# Uso: python3 patch_portada.py archivo.html [...]
import sys
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CSS=r'''
/* ===== portada v2 (nov 2026): "Tu día", semestres vacíos compactos, material extra en el cel ===== */
.hday{position:relative;background:var(--paper);border-radius:20px;box-shadow:var(--shadow);padding:16px 18px 18px;margin-bottom:40px;overflow:hidden}
.hday::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(180deg,var(--orange),var(--green-3))}
.hd-h{display:flex;align-items:baseline;gap:6px 12px;flex-wrap:wrap;margin-bottom:12px}
.hd-h .mono{color:var(--orange-2);font-size:.7rem;letter-spacing:.16em;text-transform:uppercase}
.hd-h b{font:900 1.25rem var(--f-display);font-stretch:85%;text-transform:uppercase}
.hd-go{margin-left:auto;display:inline-flex;align-items:center;gap:6px;color:var(--go);font-weight:800;font-size:.85rem;text-decoration:none;text-transform:uppercase;letter-spacing:.05em;font-stretch:90%}
.hd-go svg{width:18px;height:18px;fill:none;stroke:var(--orange);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.hd-go:hover svg{transform:translateX(4px)}
.hd-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.hday .ch-k{text-decoration:none;color:var(--ink);background:color-mix(in srgb,var(--green-3) 5%,var(--paper));border:1px solid var(--line)}
.hday .ch-k:hover{background:color-mix(in srgb,var(--orange) 7%,var(--paper));border-color:color-mix(in srgb,var(--orange) 45%,var(--line))}
.hday .ch-k>b{background:linear-gradient(150deg,var(--green-3),var(--green-2));color:#fff}
.hday .ch-k.hot>b{background:linear-gradient(150deg,#ff9a57,var(--orange-2))}
.hday .ch-k.ok>b{background:color-mix(in srgb,var(--green-3) 16%,transparent);color:var(--go)}
.hday .ch-k small{color:var(--muted)}
.hday .ch-k:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.stile.empty{background:color-mix(in srgb,var(--paper) 72%,transparent);box-shadow:none;outline:1.5px dashed var(--line);outline-offset:-1.5px}
.stile.empty:hover{box-shadow:none}
.stile.empty{align-self:start}
.stile.empty .top{min-height:104px;padding-block:14px}
.stile.empty .num{font-size:3.6rem}
.stile.empty .body{gap:10px;padding:14px 18px}
.stile.empty .note{font-size:.8rem}
.stile.empty .go.soon{margin-left:0;align-self:flex-start;font:700 .62rem var(--f-mono);letter-spacing:.1em;padding:4px 9px;border-radius:99px;border:1px solid var(--line)}
@media (max-width:900px){.hd-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){
  .hday{padding:14px 12px 14px 16px;margin-bottom:32px;border-radius:18px}
  .hd-h .mono{display:none}.hd-h b{font-size:1.05rem}.hd-go{font-size:.75rem}
  .hd-k{gap:8px}.hday .ch-k{padding:9px;gap:9px;border-radius:14px}.hday .ch-k>b{min-width:38px;height:38px;font-size:1.2rem;border-radius:10px}.hday .ch-k em{font-size:.8rem}.hday .ch-k small{font-size:.56rem;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sems{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .stile:not(.empty){grid-column:1/-1}
  .stile.empty .top{min-height:82px;padding:12px;gap:8px}.stile.empty .num{font-size:2.7rem}.stile.empty .kind{display:none}.stile.empty .scene .ghost{display:none}
  .stile.empty .body{padding:10px 12px 12px}.stile.empty .note{font-size:.74rem;line-height:1.35}
  .xh{flex-wrap:wrap}.xh>div{flex-basis:calc(100% - 70px)}.xadd{margin-left:60px}
  .ctoEntry{gap:12px;padding:14px 12px}.otrEntry{flex-wrap:wrap}.otrEntry .ce-books{flex-basis:100%;padding-left:10px}}
'''
HDAY=('<section class="hday" id="homeToday" aria-label="Tu día"><div class="hd-h"><span class="mono">Tu día</span><b id="hdDate"></b><a class="hd-go" href="#calendario">Calendario '+ARROW+'</a></div>'
 '<div class="hd-k"><a class="ch-k" id="hmK1" href="#calendario"></a><a class="ch-k" id="hmK2" href="#calendario"></a><a class="ch-k" id="hmK3" href="#calendario"></a>'
 '<a class="ch-k" id="hmK4" href="#calendario"><b>–</b><span><small>Clases hoy</small><em>Agrega tu horario</em></span></a></div></section>\n  ')
R=[
 ('.stile.empty .meta b{color:var(--muted)}.stile .go.soon{color:var(--muted)}\n','.stile.empty .meta b{color:var(--muted)}.stile .go.soon{color:var(--muted)}\n'+CSS,1),
 ('<main class="gut"><div class="in">\n  <div class="search" role="search">','<main class="gut"><div class="in">\n  '+HDAY+'<div class="search" role="search">',1),
 ('<span class="body"><p class="note">Aún no hay guías de este semestre. Cuando agreguemos su material, aparecerá aquí.</p>\n    <span class="meta"><span class="m"><b>0</b><span>materias</span></span><span class="m"><b>0</b><span>guías</span></span><span class="m"><b>0</b><span>temas</span></span><span class="go soon">Pronto</span></span></span></div>`}',
  '<span class="body"><p class="note">${st==="done"?"Ya lo cursaste. Sus guías aparecerán aquí cuando las agregues.":"Sus guías aparecerán aquí cuando lo empieces."}</p><span class="go soon">${st==="done"?"Sin guías":"Pronto"}</span></span></div>`}',1),
 # copiar las cifras del calendario a "Tu día"
 ('    $("#chWeek").innerHTML=w;\n',
  '    $("#chWeek").innerHTML=w;\n    {const hd=document.getElementById("hdDate");if(hd)hd.textContent=$("#chDate").textContent;for(const i of [1,2,3]){const h=document.getElementById("hmK"+i);if(h){h.className=$("#chK"+i).className;h.innerHTML=$("#chK"+i).innerHTML}}}\n',1),
 ('{const k4=$h("#chK4");if(k4)k4.innerHTML=','{const k4=$h("#chK4"),h4=$h("#hmK4");if(k4)k4.innerHTML=',1),
 ('"Agrega tu horario"}</em></span>`}\n','"Agrega tu horario"}</em></span>`;if(h4&&k4)h4.innerHTML=k4.innerHTML}\n',1),
 ('  setInterval(()=>{if(cal&&!cal.hidden)render()},60000);','  setInterval(render,60000);',1),
]
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf-8').read()
    if 'id="homeToday"' in s: print(fn,'ya tenía el rediseño');continue
    if 'id="calHero"' not in s: raise SystemExit(fn+': primero aplica patch_calendario_v2.py')
    for a,b,n in R:
        c=s.count(a)
        if c!=n: raise SystemExit(f'{fn}: esperaba {n} y hay {c}: {a[:80]!r}')
        s=s.replace(a,b)
    open(fn,'w',encoding='utf-8').write(s);print(fn,'ok')
