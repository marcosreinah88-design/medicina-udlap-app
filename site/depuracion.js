/* Medicina UDLAP · «Depuración de Estudio normal» (pestaña de Estudio).
   Resumen y registro de la depuración de las tarjetas de Estudio normal: tabla por mazo con tarjetas iniciales, las que quedan
   y la reducción neta; registro de correcciones, fusiones/eliminaciones (con la tarjeta que sustituye a cada una y su mazo),
   matices agregados y tarjetas pendientes de revisión manual. Datos: estudio-depuracion-registro.json (se baja al abrir la pestaña).
   Lo que se retira/corrige lo aplica estudio.js al cargar el banco con estudio-depuracion.json. Fuente: tools-depuracion/. */
(function(){
  if(window.Depuracion)return;
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt=n=>Number(n).toLocaleString("es-MX");
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  let D=null,P=null,err=false,vista="fus",q="",mz="",lim=40;
  const css=`
#esDep h3{margin:0 0 4px}
#esDep .dp-mut{color:var(--muted);font-size:.88rem}
#esDep .dp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0 10px}
#esDep .dp-kpis div{border:1.5px solid var(--line);border-radius:14px;padding:12px;background:var(--bg)}
#esDep .dp-kpis b{display:block;font:900 1.6rem/1 var(--f-display)}#esDep .dp-kpis span{font-size:.78rem;color:var(--muted)}
#esDep .dp-kpis .dp-g b{color:var(--green)}#esDep .dp-kpis .dp-p b{color:var(--orange)}
#esDep .dp-tw{overflow-x:auto;margin:6px 0 14px;border:1.5px solid var(--line);border-radius:14px}
#esDep table.dp-t{width:100%;border-collapse:collapse;font-size:.88rem}
#esDep .dp-t th,#esDep .dp-t td{padding:8px 12px;text-align:right;border-top:1px solid var(--line);white-space:nowrap}
#esDep .dp-t th:first-child,#esDep .dp-t td:first-child{text-align:left;white-space:normal}
#esDep .dp-t thead th{border-top:0;font:700 .72rem var(--f-mono);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);background:color-mix(in srgb,var(--line) 35%,transparent)}
#esDep .dp-t tfoot td{font-weight:900;background:color-mix(in srgb,var(--line) 35%,transparent)}
#esDep .dp-t .dp-0{color:var(--muted)}
#esDep .dp-seg{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px;padding:4px;border-radius:14px;background:color-mix(in srgb,var(--line) 55%,transparent)}
#esDep .dp-seg button{flex:1 1 130px;border:0;background:transparent;color:var(--ink);font:800 .82rem var(--f-display);padding:9px 8px;border-radius:10px;cursor:pointer}
#esDep .dp-seg button[aria-pressed="true"]{background:var(--paper);box-shadow:0 1px 3px rgba(0,0,0,.15)}
#esDep .dp-fil{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
#esDep .dp-fil input,#esDep .dp-fil select{font:inherit;font-size:.86rem;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);min-width:0}
#esDep .dp-fil input{flex:1 1 180px}#esDep .dp-fil select{flex:0 1 220px}
#esDep .dp-c{border:1.5px solid var(--line);border-radius:14px;margin:0 0 10px;overflow:hidden}
#esDep .dp-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:color-mix(in srgb,var(--line) 35%,transparent);font:600 .72rem var(--f-mono);letter-spacing:.03em;color:var(--muted)}
#esDep .dp-b{font:800 .68rem var(--f-mono);letter-spacing:.04em;text-transform:uppercase;border-radius:999px;padding:3px 9px;color:#fff;background:var(--green)}
#esDep .dp-b.o{background:var(--orange)}#esDep .dp-b.n{background:#3b6f8f}#esDep .dp-b.r{background:#8a8a8a}
#esDep .dp-r{padding:10px 12px;border-top:1px solid var(--line);display:grid;gap:4px;line-height:1.35}
#esDep .dp-h+.dp-r{border-top:0}
#esDep .dp-q{font-weight:700}#esDep .dp-a::before{content:"→ ";color:var(--muted)}
#esDep .dp-why{font-size:.84rem;color:var(--muted)}#esDep .dp-why b{color:var(--ink)}
#esDep .dp-sub{background:color-mix(in srgb,var(--green) 7%,transparent)}
#esDep .dp-old{text-decoration:line-through;color:var(--muted)}
#esDep .dp-mas{display:block;margin:6px auto 0}
@media (max-width:560px){#esDep .dp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#esDep .dp-t th,#esDep .dp-t td{padding:7px 8px;font-size:.8rem}}`;
  function load(){
    if(P)return P;
    P=fetch("estudio-depuracion-registro.json",{cache:"force-cache"}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;err=false}).catch(()=>{err=true;P=null});
    return P;
  }
  const LISTAS={
    fus:{t:"Fusiones y eliminaciones",get:()=>D.fus,mz:r=>r[0],txt:r=>r.join(" ")},
    corr:{t:"Correcciones",get:()=>D.corr,mz:r=>r[0],txt:r=>r.join(" ")},
    adic:{t:"Matices agregados",get:()=>D.adic,mz:r=>r[0],txt:r=>r.join(" ")},
    man:{t:"Revisión manual",get:()=>D.man,mz:r=>r[0],txt:r=>r.join(" ")}};
  function fila(v,r){
    if(v==="fus"){const [m,p,a,mot,tipo,sm,sp,sa]=r,cl=tipo==="Fusionada"?"":tipo==="Eliminada"?" r":" n";
      return `<div class="dp-c"><div class="dp-h"><span class="dp-b${cl}">${esc(tipo)}</span>${esc(m)}</div>
        <div class="dp-r"><div class="dp-q">${esc(p)}</div><div class="dp-a">${esc(a)}</div><div class="dp-why"><b>Motivo:</b> ${esc(mot)}</div></div>
        ${sm?`<div class="dp-r dp-sub"><div class="dp-why"><b>La sustituye</b> · queda en ${esc(sm)}</div><div class="dp-q">${esc(sp)}</div><div class="dp-a">${esc(sa)}</div></div>`:`<div class="dp-r dp-sub"><div class="dp-why">Sin tarjeta sustituta: no tenía contenido evaluable.</div></div>`}</div>`}
    if(v==="corr"){const [m,po,pn,ro,rn,mot]=r;
      return `<div class="dp-c"><div class="dp-h"><span class="dp-b n">Corregida</span>${esc(m)}</div><div class="dp-r">
        ${po!==pn?`<div class="dp-q dp-old">${esc(po)}</div><div class="dp-q">${esc(pn)}</div>`:`<div class="dp-q">${esc(pn)}</div>`}
        ${ro!==rn?`<div class="dp-a dp-old">${esc(ro)}</div><div class="dp-a">${esc(rn)}</div>`:`<div class="dp-a">${esc(rn)}</div>`}
        <div class="dp-why"><b>Motivo:</b> ${esc(mot)}</div></div></div>`}
    if(v==="adic"){const [m,p,x]=r;
      return `<div class="dp-c"><div class="dp-h"><span class="dp-b n">Con matiz agregado</span>${esc(m)}</div><div class="dp-r"><div class="dp-q">${esc(p)}</div><div class="dp-a">Se agregó al reverso: ${esc(x)}</div><div class="dp-why"><b>Motivo:</b> incorpora un dato de una tarjeta fusionada para no perderlo.</div></div></div>`}
    const [m,p,a,mot,prop]=r;
    return `<div class="dp-c"><div class="dp-h"><span class="dp-b o">Pendiente</span>${esc(m)} · se conserva tal cual</div><div class="dp-r"><div class="dp-q">${esc(p)}</div><div class="dp-a">${esc(a)}</div><div class="dp-why"><b>Qué falta comprobar:</b> ${esc(mot)}</div>${prop?`<div class="dp-why"><b>Cambio propuesto (sin aplicar):</b> ${esc(prop)}</div>`:""}</div></div>`}
  function render(box){
    if(!document.getElementById("depuracionCss")){const st=document.createElement("style");st.id="depuracionCss";st.textContent=css;document.head.appendChild(st)}
    if(!D){box.innerHTML=err?'<h3>Depuración de Estudio normal</h3><p class="dp-mut">No se pudo cargar el registro. Revisa tu conexión y vuelve a abrir esta pestaña.</p>':'<h3>Depuración de Estudio normal</h3><p class="dp-mut">Cargando…</p>';
      if(!err||!P)load().then(()=>render(box));return}
    const [ini,qu,red]=D.tot,pc=(100*red/ini).toFixed(1).replace(".",",");
    let h=`<h3>Depuración de Estudio normal</h3><p class="dp-mut">Se revisó cada tarjeta de Estudio normal (tus guías y tus tarjetas de Anki) para estudiar menos sin perder conceptos, datos ni distinciones. Cada tarjeta que se retiró está cubierta por otra que evalúa lo mismo; las dudosas se quedaron y están en «Revisión manual». Tu avance no se borra, y las tarjetas retiradas siguen en «Tus tarjetas de Anki» de cada guía.</p>
      <div class="dp-kpis"><div><b>${fmt(ini)}</b><span>tarjetas iniciales</span></div><div class="dp-g"><b>${fmt(qu)}</b><span>tarjetas que quedan</span></div><div class="dp-g"><b>−${fmt(red)}</b><span>reducción neta (${pc} %)</span></div><div class="dp-p"><b>${fmt(D.man.length)}</b><span>para revisión manual</span></div></div>
      <div class="dp-tw"><table class="dp-t"><thead><tr><th>Mazo</th><th>Iniciales</th><th>Quedan</th><th>Reducción</th></tr></thead><tbody>${D.mazos.map(m=>`<tr><td>${esc(m[0])}</td><td>${fmt(m[1])}</td><td>${fmt(m[2])}</td><td class="${m[3]?"":"dp-0"}">${m[3]?"−"+fmt(m[3]):"0"}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total</td><td>${fmt(ini)}</td><td>${fmt(qu)}</td><td>−${fmt(red)}</td></tr></tfoot></table></div>
      <h3>Registro de cambios</h3>
      <div class="dp-seg" role="group">${Object.entries(LISTAS).map(([k,L])=>`<button type="button" data-v="${k}" aria-pressed="${vista===k}">${L.t} (${fmt(L.get().length)})</button>`).join("")}</div>`;
    const L=LISTAS[vista],all=L.get(),mzs=[...new Set(all.map(L.mz))].sort((a,b)=>a.localeCompare(b,"es"));
    h+=`<div class="dp-fil"><input type="search" id="dpQ" placeholder="Buscar en el registro" value="${esc(q)}" aria-label="Buscar"><select id="dpM" aria-label="Mazo"><option value="">Todos los mazos</option>${mzs.map(m=>`<option${m===mz?" selected":""}>${esc(m)}</option>`).join("")}</select></div>`;
    const nq=norm(q),rows=all.filter(r=>(!mz||L.mz(r)===mz)&&(!nq||norm(L.txt(r)).includes(nq)));
    h+=rows.length?rows.slice(0,lim).map(r=>fila(vista,r)).join(""):`<p class="dp-mut">Nada coincide con el filtro.</p>`;
    if(rows.length>lim)h+=`<button type="button" class="cbtn dp-mas" id="dpMas">Ver más (${fmt(rows.length-lim)})</button>`;
    box.innerHTML=h;
    box.querySelectorAll(".dp-seg button").forEach(b=>b.onclick=()=>{vista=b.dataset.v;mz="";lim=40;render(box)});
    const qi=box.querySelector("#dpQ");let t;qi.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=qi.value.trim();lim=40;render(box);const n=box.querySelector("#dpQ");n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
    box.querySelector("#dpM").onchange=e=>{mz=e.target.value;lim=40;render(box)};
    const mb=box.querySelector("#dpMas");if(mb)mb.onclick=()=>{lim+=40;render(box)};
  }
  window.Depuracion={render};
})();
