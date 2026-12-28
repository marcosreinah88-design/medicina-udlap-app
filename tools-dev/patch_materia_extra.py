# Materias "extra": se muestran pero NO cuentan para promedios, metas ni "¿qué necesito?".
# Regla genérica: una materia es extra si su lugar en el plan es "Optativa extra" o si se marcó a mano (x.extra).
import sys
R=[
 # Anatomía Dental (1º) es la optativa extra; Ecosofía (3º) cubre la Optativa de Ciencias Naturales
 ('["Optativa de Ciencias Naturales",6,"Anatomía Dental"]','["Optativa extra",6,"Anatomía Dental"]'),
 ('["Optativa extra",6,"Ecosofía"]','["Optativa de Ciencias Naturales",6,"Ecosofía"]'),
 # guardar la marca manual
 ('cred:+x.cred>0?+x.cred:0}))}}catch(e){}}','cred:+x.cred>0?+x.cred:0,...(typeof x.extra==="boolean"?{extra:x.extra}:{})}))}}catch(e){}}'),
 # helper
 ('  const f1=n=>String(Number((+n).toFixed(2)));\n','  const f1=n=>String(Number((+n).toFixed(2)));\n  const isExtra=x=>typeof x.extra==="boolean"?x.extra:!!(planOf(x.mat)&&isX(planOf(x.mat)));\n'),
 # render: todo el resumen usa solo las que cuentan
 ('    const items=st.items,all=avg(items),sems=[...new Set(items.map(x=>x.sem))].sort((a,b)=>a-b);',
  '    const allItems=st.items,items=allItems.filter(x=>!isExtra(x)),nX=allItems.length-items.length,all=avg(items),sems=[...new Set(allItems.map(x=>x.sem))].sort((a,b)=>a-b);'),
 ('    if(!items.length){\n      $g("#grSum")','    if(!allItems.length){\n      $g("#grSum")'),
 ('    const bySem=sems.map(n=>({n,a:avg(items.filter(x=>x.sem===n)),k:items.filter(x=>x.sem===n).length}));',
  '    const bySem=sems.map(n=>({n,a:avg(items.filter(x=>x.sem===n)),k:items.filter(x=>x.sem===n).length})).filter(s=>s.k);'),
 ('${cred?" · "+cred+" unidades":""}</p>','${cred?" · "+cred+" unidades":""}${nX?` · ${nX} extra sin contar`:""}</p>'),
 # lista por semestre: todas, con la etiqueta Extra y botón para cambiarla
 ('list=items.filter(x=>x.sem===n).sort((a,b)=>ord2(a)-ord2(b)||a.mat.localeCompare(b.mat,"es")),a=avg(list);',
  'list=allItems.filter(x=>x.sem===n).sort((a,b)=>ord2(a)-ord2(b)||a.mat.localeCompare(b.mat,"es")),cnt=list.filter(x=>!isExtra(x)),a=cnt.length?avg(cnt):null;'),
 ('<span class="gs-a" style="--c:${color(a)}">${f1(a)}</span></summary>',
  '<span class="gs-a" style="--c:${a==null?"#8a8f98":color(a)}">${a==null?"—":f1(a)}</span></summary>'),
 ('${list.map(x=>`<div class="gr-row" style="--c:${color(x.cal)}"><span class="gm">${esc(x.mat)}${x.cred?`<small>${x.cred} unidades</small>`:""}</span>',
  '${list.map(x=>`<div class="gr-row${isExtra(x)?" gx":""}" style="--c:${color(x.cal)}"><span class="gm">${esc(x.mat)}${isExtra(x)?` <em class="gx-tag">Extra · no cuenta</em>`:""}${x.cred?`<small>${x.cred} unidades</small>`:""}</span>'),
 ('<button class="mini" type="button" data-gdel="${esc(x.id)}">Borrar</button></div>`).join("")}</details>`}).join("");',
  '<button class="mini" type="button" data-gx="${esc(x.id)}" title="${isExtra(x)?"Contarla en el promedio":"Marcarla como extra: no cuenta en el promedio"}">${isExtra(x)?"Contar":"Extra"}</button><button class="mini" type="button" data-gdel="${esc(x.id)}">Borrar</button></div>`).join("")}</details>`}).join("");'),
 ('<span class="gs-t">${SEMN(n)}<small>${list.length} materia${list.length>1?"s":""}</small></span>',
  '<span class="gs-t">${SEMN(n)}<small>${cnt.length} materia${cnt.length===1?"":"s"}${list.length>cnt.length?" + "+(list.length-cnt.length)+" extra":""}</small></span>'),
 # plan: la extra se ve cursada, con su calificación marcada como extra; promedio del semestre sin ella
 ('gs=l.filter(p=>done.has(p)).map(p=>done.get(p)),sa=gs.length?avg(gs):null',
  'gs=l.filter(p=>done.has(p)).map(p=>done.get(p)).filter(x=>!isExtra(x)),sa=gs.length?avg(gs):null'),
 ('`<b style="--c:${color(g.cal)}">${f1(g.cal)}</b>`',
  '`<b style="--c:${color(g.cal)}"${isExtra(g)?\' class="gx-b" title="Extra: no cuenta en el promedio"\':""}>${f1(g.cal)}</b>`'),
 # ¿qué necesito?
 ('    const items=st.items,box=$g("#grNeed");if(!items.length)','    const items=st.items.filter(x=>!isExtra(x)),box=$g("#grNeed");if(!items.length)'),
 # click del botón Extra/Contar
 ('  $g("#grSems").addEventListener("click",ev=>{const d=ev.target.closest("[data-gdel]");if(!d)return;',
  '  $g("#grSems").addEventListener("click",ev=>{const t=ev.target.closest("[data-gx]");if(t){load();const x=st.items.find(y=>y.id===t.dataset.gx);if(x){const was=isExtra(x);x.extra=!was;const def=!!(planOf(x.mat)&&isX(planOf(x.mat)));if(x.extra===def)delete x.extra;save()}return}});\n  $g("#grSems").addEventListener("click",ev=>{const d=ev.target.closest("[data-gdel]");if(!d)return;'),
 # estilos
 ('</style>','.gr-row.gx .gm{opacity:.75}.gx-tag{font-style:normal;font-size:.72em;font-weight:600;padding:1px 7px;border-radius:999px;background:rgba(242,107,33,.14);color:#f26b21;margin-left:6px;white-space:nowrap}.gx-b{opacity:.55;text-decoration:line-through dotted}\n</style>',1),
]
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    for r in R:
        a,b=r[0],r[1]
        n=s.count(a)
        if n==0: sys.exit(f"{f}: no encontré: {a[:70]}")
        if len(r)==3: i=s.rfind(a,0,s.find('const Grades=')) ; s=s[:i]+b+s[i+len(a):]
        else:
            if n!=1: sys.exit(f"{f}: {n} veces: {a[:70]}")
            s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s);print("ok",f)
