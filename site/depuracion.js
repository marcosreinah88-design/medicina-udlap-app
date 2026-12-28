/* Carrera de Medicina · «Depuración de Estudio normal» (pestaña de Estudio).
   Resumen y registro de la depuración de las tarjetas de Estudio normal: tabla por mazo con tarjetas iniciales, las que quedan
   y la reducción neta; registro de correcciones, fusiones/eliminaciones (con la tarjeta que sustituye a cada una y su mazo),
   matices agregados y tarjetas pendientes de revisión manual. Datos: estudio-depuracion-registro.json (se baja al abrir la pestaña).
   Lo que se retira/corrige lo aplica estudio.js al cargar el banco con estudio-depuracion.json. Fuente: tools-depuracion/.
   «Revisión manual» (dep2): cada pendiente se decide aquí (aplicar el cambio, está bien, corregirla, retirarla, después);
   se guarda en carrera-depuracion-dec y estudio.js lo aplica al banco. */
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
#esDep .dp-cl{font:700 .68rem var(--f-mono);letter-spacing:.03em;border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:var(--muted);margin-left:4px}
@media (max-width:560px){#esDep .dp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#esDep .dp-t th,#esDep .dp-t td{padding:7px 8px;font-size:.8rem}}`;
  function load(){
    if(P)return P;
    const get=c=>fetch("estudio-depuracion-registro.json",{cache:c}).then(r=>{if(!r.ok)throw 0;return r.json()});
    /* el registro viejo (sin id por tarjeta) no deja decidir: se vuelve a pedir sin caché */
    P=get("no-cache").then(d=>d&&d.man&&d.man.length&&d.man[0].length<10?get("reload"):d).then(d=>{D=d;err=false}).catch(()=>{err=true;P=null});
    return P;
  }
  const LISTAS={
    fus:{t:"Fusiones y eliminaciones",get:()=>D.fus,mz:r=>r[0],txt:r=>r.join(" ")},
    corr:{t:"Correcciones",get:()=>D.corr,mz:r=>r[0],txt:r=>r.join(" ")},
    adic:{t:"Matices agregados",get:()=>D.adic,mz:r=>r[0],txt:r=>r.join(" ")},
    man:{t:"Revisión manual",get:()=>D.man,mz:r=>r[0],txt:r=>r.slice(0,10).join(" ")+" "+(r[10]?r[10][2]:"")}};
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
  /*dep2*/ /* ===== «Revisión manual» dentro de la página: decides cada pendiente; se guarda en carrera-depuracion-dec
     (se sincroniza y va al respaldo) y estudio.js la aplica al banco (retirar / cambio propuesto / tu corrección). ===== */
  const DKEY="carrera-depuracion-dec";let est="rev",cur=0,last=null,edit=false,keyOn=false,curBox=null;
  const DL={aplicar:"Cambio aplicado",editar:"Corregida por ti",bien:"Está bien así",retirar:"Retirada",luego:"Para después"};
  const decRaw=()=>{try{const v=JSON.parse(localStorage.getItem(DKEY)||"null");return v&&v.d&&typeof v.d==="object"?v:{v:1,d:{}}}catch(e){return {v:1,d:{}}}};
  /* valores por defecto: los del registro (índice 10 = [estado, corrección|null, motivo]); tu decisión en localStorage gana (s:"x" = deshecha) */
  const decs=()=>{const d={};if(D&&D.man)D.man.forEach(r=>{if(r[10]&&r[10][0])d[r[5]]={s:r[10][0],e:r[10][1]||null,m:r[10][2]||"",c:1}});return Object.assign(d,decRaw().d)};
  let estIni=false;
  const decOf=(Dd,r)=>{const e=Dd[r[5]];return e&&e.s&&e.s!=="x"?e.s:""};
  const grupo=s=>!s?"rev":s==="luego"?"luego":"hechas";
  function guardar(id,e){const v=decRaw();v.d[id]=e?Object.assign({},e,{t:Date.now()}):{s:"x",t:Date.now()};
    try{localStorage.setItem(DKEY,JSON.stringify(v))}catch(_){}try{dispatchEvent(new CustomEvent("depuracion-dec"))}catch(_){}}
  function decidir(r,s,e){const prev=decs()[r[5]]||null;guardar(r[5],s?Object.assign({s},e?{e}:{}):null);last={id:r[5],prev,s};edit=false}
  /* deshacer sobre una que tenía valor por defecto restaura ese valor (como copia {s,e} en tu decisión) */
  function deshacer(){if(!last)return;const p=last.prev;guardar(last.id,p&&p.s&&p.s!=="x"?Object.assign({s:p.s},p.e?{e:p.e}:{}):null);last=null}
  const sinNum=t=>String(t||"").replace(/\s*#\d+/g," la tarjeta citada").replace(/Ver la tarjeta citada:/,"Ver la tarjeta citada:");
  const toastHTML=()=>last?`<div class="dp-toast" role="status">✓ Guardado: ${last.s?DL[last.s]:"vuelve a revisión"}. <button type="button" class="dp-chg" id="dpUndo">Deshacer</button>${window.__depLive?"":'<span class="dp-mut">Se aplica a tus tarjetas al cerrar y volver a abrir la app.</span>'}</div>`:"";
  const colHTML=(tit,mz,p,a,extra)=>`<div class="dp-col"><div class="dp-h"><span class="dp-b ${tit==="Esta tarjeta"?"o":"n"}">${tit}</span>${esc(mz)}${extra||""}</div>
    <span class="dp-lb">Frente</span><div class="dp-q">${esc(p)}</div><span class="dp-lb">Reverso</span><div class="dp-a2">${esc(a)}</div></div>`;
  function revHTML(L){
    if(!L.length)return toastHTML()+`<div class="dp-done"><b>${est==="rev"?"¡Listo! No quedan tarjetas por revisar.":"No dejaste ninguna para después."}</b></div>`;
    if(cur>=L.length)cur=L.length-1;if(cur<0)cur=0;
    const r=L[cur],[m,,,mot,,id,pf,rf,pr,refs]=r,uf=pr&&pr[0]||pf,ub=pr&&pr[1]||rf;
    let h=`<div class="dp-rev" data-id="${esc(id)}"><div class="dp-revh"><button type="button" class="dp-nav" data-nav="-1" aria-label="Anterior"${cur<=0?" disabled":""}>‹</button>
      <span><b>${cur+1}</b> de ${fmt(L.length)} ${est==="rev"?"por revisar":"para después"}</span><button type="button" class="dp-nav" data-nav="1" aria-label="Siguiente"${cur>=L.length-1?" disabled":""}>›</button></div>
      ${toastHTML()}<div class="dp-why2"><b>Qué falta comprobar:</b> ${esc(sinNum(mot))}</div>
      <div class="dp-cols" style="--n:${Math.min(1+(refs||[]).length,3)}">${colHTML("Esta tarjeta",m,pf,rf)}${(refs||[]).map(x=>colHTML("Tarjeta citada",x[0],x[1],x[2],x[3]?' <i class="dp-ret">ya retirada</i>':"")).join("")}</div>`;
    if(pr)h+=`<div class="dp-prop"><span class="dp-lb">Cambio propuesto</span>${pr[0]?`<div class="dp-q"><span class="dp-old">${esc(pf)}</span> → ${esc(pr[0])}</div>`:""}${pr[1]?`<div class="dp-a2"><span class="dp-old">${esc(rf)}</span> → ${esc(pr[1])}</div>`:""}</div>`;
    if(edit)h+=`<div class="dp-edit"><label><span class="dp-lb">Frente</span><textarea id="dpEF" rows="2">${esc(uf)}</textarea></label><label><span class="dp-lb">Reverso</span><textarea id="dpEB" rows="3">${esc(ub)}</textarea></label>
      <div class="dp-acts"><button type="button" class="dp-si" data-d="guardar">Guardar mi corrección</button><button type="button" class="dp-lu" data-d="cancelar">Cancelar</button></div></div>`;
    else h+=`<div class="dp-acts">${pr?'<button type="button" class="dp-si" data-d="aplicar">Aplicar el cambio</button>':""}<button type="button" class="${pr?"dp-ok":"dp-si"}" data-d="bien">Está bien así</button>
      <button type="button" class="dp-ok" data-d="editar">Corregirla yo</button><button type="button" class="dp-no" data-d="retirar">Retirarla</button><button type="button" class="dp-lu" data-d="luego">Decidir después</button></div>`;
    return h+`<p class="dp-mut dp-nota">«Retirarla» la quita de tus tarjetas de estudio (puedes deshacerlo). Si la corriges, tu avance se conserva.</p></div>`}
  function hechasHTML(L,Dd){if(!L.length)return `<p class="dp-mut">Todavía no decides ninguna.</p>`;
    return L.slice(0,lim).map(r=>{const e=Dd[r[5]],s=e.s,ed=(s==="aplicar"||s==="editar")&&e.e,def=!!e.c;
      return `<div class="dp-c"><div class="dp-h"><span class="dp-b ${s==="retirar"?"r":s==="bien"?"":"n"}">${def&&s==="editar"?"Corregida":DL[s]}</span>${def?'<i class="dp-cl">Revisada por Claude</i>':""}${esc(r[0])}</div><div class="dp-r">
        ${def&&e.m?`<div class="dp-why"><b>Motivo:</b> ${esc(e.m)}</div>`:""}
        <div class="dp-q${ed&&e.e[0]&&e.e[0]!==r[6]?" dp-old":""}">${esc(r[6])}</div>${ed&&e.e[0]&&e.e[0]!==r[6]?`<div class="dp-q">${esc(e.e[0])}</div>`:""}
        <div class="dp-a${ed&&e.e[1]&&e.e[1]!==r[7]?" dp-old":""}">${esc(r[7])}</div>${ed&&e.e[1]&&e.e[1]!==r[7]?`<div class="dp-a">${esc(e.e[1])}</div>`:""}
        <div class="dp-chgs"><button type="button" class="dp-chg" data-back="${esc(r[5])}">Volver a revisar</button></div></div></div>`}).join("")+
      (L.length>lim?`<button type="button" class="cbtn dp-mas" id="dpMas">Ver más (${fmt(L.length-lim)})</button>`:"")}
  const ab={};/* secciones abiertas */
  function render(box){
    if(!document.getElementById("depuracionCss")){const st=document.createElement("style");st.id="depuracionCss";st.textContent=css;document.head.appendChild(st)}
    if(!D){box.innerHTML=err?'<h3>Depuración de Estudio normal</h3><p class="dp-mut">No se pudo cargar el registro. Revisa tu conexión y vuelve a abrir esta pestaña.</p>':'<h3>Depuración de Estudio normal</h3><p class="dp-mut">Cargando…</p>';
      if(!err||!P)load().then(()=>render(box));return}
    const [ini,qu,red]=D.tot,pc=(100*red/ini).toFixed(1).replace(".",",");
    let h=`<h3>Tarjetas depuradas</h3>
      <div class="dp-kpis"><div class="dp-g"><b>${fmt(qu)}</b><span>tarjetas que quedan</span></div><div><b>−${fmt(red)}</b><span>menos que estudiar (${pc} %)</span></div></div>
      <details class="es-aj" data-ab="info"${ab.info?" open":""}><summary>Qué se hizo y en qué mazos</summary><p class="dp-mut">Cada tarjeta retirada está cubierta por otra que evalúa lo mismo. Tu avance no se borra y las retiradas siguen en «Tus tarjetas de Anki» de cada guía.</p>
      <div class="dp-tw"><table class="dp-t"><thead><tr><th>Mazo</th><th>Iniciales</th><th>Quedan</th><th>Reducción</th></tr></thead><tbody>${D.mazos.map(m=>`<tr><td>${esc(m[0])}</td><td>${fmt(m[1])}</td><td>${fmt(m[2])}</td><td class="${m[3]?"":"dp-0"}">${m[3]?"−"+fmt(m[3]):"0"}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total</td><td>${fmt(ini)}</td><td>${fmt(qu)}</td><td>−${fmt(red)}</td></tr></tfoot></table></div></details>
      <details class="es-aj" data-ab="reg"${ab.reg?" open":""}><summary>Registro de cambios<small>${fmt(Object.values(LISTAS).reduce((a,L)=>a+L.get().length,0))}</small></summary>
      <div class="dp-seg" role="group">${Object.entries(LISTAS).map(([k,L])=>`<button type="button" data-v="${k}" aria-pressed="${vista===k}">${L.t} (${fmt(L.get().length)})</button>`).join("")}</div>`;
    const L=LISTAS[vista],all=L.get(),mzs=[...new Set(all.map(L.mz))].sort((a,b)=>a.localeCompare(b,"es"));
    h+=`<div class="dp-fil"><input type="search" id="dpQ" placeholder="Buscar en el registro" value="${esc(q)}" aria-label="Buscar"><select id="dpM" aria-label="Mazo"><option value="">Todos los mazos</option>${mzs.map(m=>`<option${m===mz?" selected":""}>${esc(m)}</option>`).join("")}</select></div>`;
    const nq=norm(q),rows=all.filter(r=>(!mz||L.mz(r)===mz)&&(!nq||norm(L.txt(r)).includes(nq)));
    if(vista==="man"&&D.man.length&&D.man[0].length>=10){const Dd=decs(),C={rev:0,luego:0,hechas:0};
      if(!estIni){estIni=true;if(!D.man.some(r=>grupo(decOf(Dd,r))==="rev"))est="hechas"}/* sin nada por revisar, se abre «Ya decididas» */
      rows.forEach(r=>C[grupo(decOf(Dd,r))]++);
      h+=`<div class="dp-est" role="group" aria-label="Estado">${[["rev","Por revisar"],["luego","Para después"],["hechas","Ya decididas"]].map(([k,l])=>`<button type="button" data-est="${k}" aria-pressed="${est===k}">${l}<small>${fmt(C[k])}</small></button>`).join("")}</div><div id="dpL">`;
      const L=rows.filter(r=>grupo(decOf(Dd,r))===est);
      h+=(est==="hechas"?toastHTML()+hechasHTML(L,Dd):revHTML(L))+"</div>"}
    else{
    h+=rows.length?rows.slice(0,lim).map(r=>fila(vista,r)).join(""):`<p class="dp-mut">Nada coincide con el filtro.</p>`;
    if(rows.length>lim)h+=`<button type="button" class="cbtn dp-mas" id="dpMas">Ver más (${fmt(rows.length-lim)})</button>`;}
    h+="</details>";
    box.innerHTML=h;
    box.querySelectorAll("[data-ab]").forEach(d=>d.addEventListener("toggle",()=>{ab[d.dataset.ab]=d.open}));
    box.querySelectorAll(".dp-seg button").forEach(b=>b.onclick=()=>{vista=b.dataset.v;mz="";lim=40;render(box)});
    const qi=box.querySelector("#dpQ");let t;qi.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=qi.value.trim();lim=40;render(box);const n=box.querySelector("#dpQ");n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
    box.querySelector("#dpM").onchange=e=>{mz=e.target.value;lim=40;render(box)};
    const mb=box.querySelector("#dpMas");if(mb)mb.onclick=()=>{lim+=40;render(box)};
    curBox=box;const re=()=>render(box);
    box.querySelectorAll(".dp-est button").forEach(b=>b.onclick=()=>{est=b.dataset.est;cur=0;lim=40;last=null;edit=false;re()});
    const ub=box.querySelector("#dpUndo");if(ub)ub.onclick=()=>{deshacer();re()};
    const dl=box.querySelector("#dpL");if(dl)dl.onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
      const rv=b.closest(".dp-rev"),r=rv&&D.man.find(x=>x[5]===rv.dataset.id);
      if(b.dataset.nav){cur+=+b.dataset.nav;last=null;edit=false;re();foco(box);return}
      if(b.dataset.back){const prev=decs()[b.dataset.back]||null;guardar(b.dataset.back,null);last={id:b.dataset.back,prev,s:""};re();return}
      const d=b.dataset.d;if(!d||!r)return;
      if(d==="editar"){edit=true;re();const t=box.querySelector("#dpEF");if(t)t.focus();return}
      if(d==="cancelar"){edit=false;re();return}
      if(d==="guardar"){const f=box.querySelector("#dpEF").value.trim(),k=box.querySelector("#dpEB").value.trim();if(!f||!k)return;
        decidir(r,"editar",[f!==r[6]?f:null,k!==r[7]?k:null])}
      else if(d==="aplicar")decidir(r,"aplicar",r[8]);
      else decidir(r,d);
      re();foco(box)};
  }
  function foco(box){const r=box.querySelector(".dp-rev,.dp-done");if(!r)return;r.classList.add("dp-in");
    const top=r.getBoundingClientRect().top;if(top<0||top>innerHeight*.6)r.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  window.Depuracion={render};
})();
