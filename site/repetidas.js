/* Carrera de Medicina · «Tarjetas repetidas» (pestaña de Estudio).
   Grupos confirmados de tarjetas duplicadas exactas o equivalentes entre TODOS los mazos (guías, tu Anki, AnKing, Dr. Leal)
   y, aparte, las coincidencias dudosas que quedan para revisión manual. Ninguna tarjeta se quita de su mazo.
   - anki/repetidas/mapa.json  (sin contenido): almacén|llave de cada tarjeta por grupo. srs.js lo usa para que, al contestar
     una tarjeta, las demás de SU grupo queden contestadas igual (pendientes y «mismo tema» siguen independientes).
   - anki/repetidas/grupos.txt (cifrado con la clave de AnKing): pregunta, respuesta, mazo y tema de cada tarjeta.
   - Revisión de pendientes (rev1): ver lado a lado, «Son repetidas» / «No son repetidas» / «Decidir después», deshacer y cambiar.
     Las decisiones van en carrera-repetidas-dec (SRS.repDecide; se sincronizan y entran al respaldo). «Son repetidas» las suma
     a los grupos activos de srs.js; «No son» las saca de los pendientes. También lista las tarjetas que enlazaste al agregarlas.
   Fuente y cómo se rehace: tools-repetidas/ (ver CONTEXTO.md). */
(function(){
  if(window.Repetidas)return;
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt=n=>Number(n).toLocaleString("es-MX");
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  const FU={guia:"Guía",anki:"Tu Anki",anking:"AnKing",leal:"Dr. Leal"};
  const TIPO={e:["Duplicada exacta","rp-ex"],q:["Equivalente","rp-eq"]};
  let MAPA=null,DET=null,err="",loading=null,vista="grupos",q="",ft="",fu="",lim=40;
  const css=`
#esRep h3{margin:0 0 4px}
#esRep .rp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0 6px}
#esRep .rp-kpis div{border:1.5px solid var(--line);border-radius:14px;padding:12px;background:var(--bg)}
#esRep .rp-kpis b{display:block;font:900 1.7rem/1 var(--f-display)}#esRep .rp-kpis span{font-size:.78rem;color:var(--muted)}
#esRep .rp-kpis .rp-p b{color:var(--orange)}
#esRep .rp-ej{font-size:.8rem;color:var(--muted);margin:2px 0 12px}
#esRep .rp-seg{display:flex;gap:6px;margin:0 0 10px;padding:4px;border-radius:14px;background:color-mix(in srgb,var(--line) 55%,transparent)}
#esRep .rp-seg button{flex:1;border:0;background:transparent;color:var(--ink);font:800 .86rem var(--f-display);padding:9px 8px;border-radius:10px;cursor:pointer}
#esRep .rp-seg button[aria-pressed="true"]{background:var(--paper);box-shadow:0 1px 3px rgba(0,0,0,.15)}
#esRep .rp-fil{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
#esRep .rp-fil input,#esRep .rp-fil select{font:inherit;font-size:.86rem;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
#esRep .rp-fil input{flex:1 1 180px;min-width:0}
#esRep .rp-g{border:1.5px solid var(--line);border-radius:14px;margin:0 0 10px;overflow:hidden}
#esRep .rp-gh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 12px;background:color-mix(in srgb,var(--line) 35%,transparent);font-size:.8rem}
#esRep .rp-b{font:800 .7rem var(--f-mono);letter-spacing:.04em;text-transform:uppercase;border-radius:999px;padding:3px 9px;color:#fff}
#esRep .rp-ex{background:var(--green)}#esRep .rp-eq{background:#3b6f8f}#esRep .rp-no2{background:#5f6b66}#esRep .rp-pd{background:var(--orange)}
#esRep .rp-m{padding:10px 12px;border-top:1px solid var(--line);display:grid;gap:4px}
#esRep .rp-m:first-of-type{border-top:0}
#esRep .rp-src{font:600 .7rem var(--f-mono);color:var(--muted);letter-spacing:.03em;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#esRep .rp-src i{font-style:normal;border:1px solid var(--line);border-radius:6px;padding:0 5px}
#esRep .rp-src .rp-ok{color:var(--green);border-color:var(--green)}
#esRep .rp-q{font-weight:700;line-height:1.35}#esRep .rp-a{line-height:1.35}#esRep .rp-a::before{content:"→ ";color:var(--muted)}
#esRep .rp-why{padding:9px 12px;border-top:1px dashed var(--line);font-size:.84rem}#esRep .rp-why b{color:var(--orange)}
#esRep .rp-mas{display:block;margin:6px auto 0}
#esRep .rp-mut{color:var(--muted);font-size:.88rem}
#esRep .rp-cl{font:700 .68rem var(--f-mono);letter-spacing:.03em;border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:var(--muted);margin-left:4px}
@media (max-width:560px){#esRep .rp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
  function base(){const s=document.querySelector('script[src$="repetidas.js"]');try{return new URL("anki/repetidas/",s?s.src:location.href).href}catch(e){return "anki/repetidas/"}}
  function load(decrypt){
    if(loading)return loading;
    loading=fetch(base()+"mapa.json").then(r=>{if(!r.ok)throw new Error("http");return r.json()}).then(m=>{MAPA=m;
      return fetch(base()+"grupos.txt").then(r=>{if(!r.ok)throw new Error("http");return r.text()})
        .then(t=>decrypt(Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0)))).then(d=>{DET=d;err=""})
        .catch(e=>{err=e&&e.message||"err";loading=null})}).catch(e=>{err="http";loading=null});
    return loading;
  }
  const estado=(sid,key)=>{if(!window.SRS)return null;const st=sid==="repaso"?SRS.repasoStore():SRS.deckStore(sid);return st.get(key)};
  function memHTML(x){
    const [sid,key,mazo,fuente,tema,p,r]=x,s=estado(sid,key),ok=s&&!SRS.isNew(s);
    return `<div class="rp-m"><div class="rp-src"><i>${esc(FU[fuente]||fuente)}</i>${esc(String(mazo).replace(/^(Tu Anki|AnKing|DR\.Leal|Dr\. Leal) · /,"").replace(/ · guía$/,""))}${tema?" · "+esc(tema):""}${ok?' <i class="rp-ok">✓ contestada</i>':s&&s.sp?" <i>suspendida</i>":" <i>nueva</i>"}</div>
      <div class="rp-q">${esc(p)}</div><div class="rp-a">${esc(r)}</div></div>`;
  }
  const hay=(mem)=>{if(fu&&!mem.some(x=>x[3]===fu))return false;if(!q)return true;const n=norm(q);return mem.some(x=>norm(x[2]+" "+x[4]+" "+x[5]+" "+x[6]).includes(n))};
  function porFuente(){const c={};(DET?DET.g:[]).forEach(g=>g.forEach(x=>c[x[3]]=(c[x[3]]||0)+1));return c}
  /*rev1*/
  /* ===== revisión de pendientes (las decisiones viven en carrera-repetidas-dec vía SRS.repDecide; se sincronizan y van al respaldo) ===== */
  let est="rev",cur=0,last=null,PID=null,curBox=null,curO=null,keyOn=false;
  const DL={si:"Son repetidas",no:"No son repetidas",luego:"Decidir después"};
  /* si el aparato todavía trae el srs.js anterior en memoria (la app se actualizó con la página abierta), se guarda igual aquí */
  const REPK="carrera-repetidas-dec";
  const decRaw=()=>{try{const v=JSON.parse(localStorage.getItem(REPK)||"null");return v&&v.d&&typeof v.d==="object"?v:{v:1,d:{}}}catch(e){return {v:1,d:{}}}};
  const decs=()=>window.SRS&&SRS.repDec?SRS.repDec():decRaw().d;
  const viejo=()=>!(window.SRS&&SRS.repAll&&SRS.repDecide);
  let estIni=false;
  function guardar(id,e){if(!viejo())return SRS.repDecide(id,e);
    const v=decRaw();v.d[id]=e?Object.assign({},e,{t:Date.now()}):{s:"x",t:Date.now()};try{localStorage.setItem(REPK,JSON.stringify(v))}catch(_){}return v.d[id]}
  const toastHTML=()=>last?`<div class="rp-toast" role="status">✓ Guardado: ${last.s?DL[last.s]:"vuelve a revisión"}. <button type="button" class="rp-chg" id="rpUndo">Deshacer</button>${viejo()?'<span class="rp-mut">Para que al contestar una se marque la otra, cierra y vuelve a abrir la app.</span>':""}</div>`:"";
  const pid=m=>"p:"+SRS.hash(m.map(x=>x[0]+"|"+x[1]).sort().join(","));
  const decOf=(D,i)=>{const e=D[PID[i]];return e&&e.s&&e.s!=="x"?e.s:""};
  function decidir(i,s){const id=PID[i],prev=decs()[id]||null;
    guardar(id,s?{s,o:"p",m:DET.p[i][0].map(x=>[x[0],x[1]])}:null);last={id,i,prev,s}}
  function deshacer(){if(!last)return;const p=last.prev;guardar(last.id,p&&p.s&&p.s!=="x"?{s:p.s,o:"p",m:p.m||DET.p[last.i][0].map(x=>[x[0],x[1]])}:null);last=null}
  function colHTML(x){const [sid,key,mazo,fuente,tema,p,r]=x,s=estado(sid,key),ok=s&&!SRS.isNew(s);
    return `<div class="rp-col"><div class="rp-src"><i>${esc(FU[fuente]||fuente)}</i>${esc(String(mazo).replace(/^(Tu Anki|AnKing|DR\.Leal|Dr\. Leal) · /,"").replace(/ · guía$/,""))}${tema?" · "+esc(tema):""}${ok?' <i class="rp-ok">✓ contestada</i>':""}</div>
      <span class="rp-lb">Frente</span><div class="rp-q">${esc(p)}</div><span class="rp-lb">Reverso</span><div class="rp-a2">${esc(r)}</div></div>`}
  function revHTML(L,D){
    if(!L.length)return toastHTML()+`<div class="rp-done"><b>${est==="rev"?"¡Listo! No quedan pendientes por revisar.":"No dejaste ninguna para después."}</b><p class="rp-mut">${est==="rev"&&L.length===0?"Puedes cambiar cualquier decisión en «Son repetidas» o «No son repetidas».":""}</p></div>`;
    if(cur>=L.length)cur=L.length-1;if(cur<0)cur=0;
    const i=L[cur],[m,why]=DET.p[i];
    return `<div class="rp-rev" data-i="${i}">
      <div class="rp-revh"><button type="button" class="rp-nav" data-nav="-1" aria-label="Anterior"${cur<=0?" disabled":""}>‹</button>
        <span><b>${cur+1}</b> de ${fmt(L.length)} ${est==="rev"?"por revisar":"para después"}</span>
        <button type="button" class="rp-nav" data-nav="1" aria-label="Siguiente"${cur>=L.length-1?" disabled":""}>›</button></div>
      ${toastHTML()}
      <div class="rp-cols" style="--n:${Math.min(m.length,3)}">${m.map(colHTML).join("")}</div>
      <div class="rp-why"><b>Falta para confirmar:</b> ${esc(why)}</div>
      <p class="rp-rule">Son repetidas solo si una respuesta completa a cualquiera contesta por completo la otra. Si las confirmas, al contestar una las demás quedan contestadas igual.</p>
      <div class="rp-acts"><button type="button" class="rp-si" data-d="si">Son repetidas</button><button type="button" class="rp-no" data-d="no">No son repetidas</button><button type="button" class="rp-lu" data-d="luego">Decidir después</button></div>
      <p class="rp-keys">Atajos con teclado: S = son, N = no son, D = después, ← → para moverte.</p></div>`}
  function enlHTML(D){const L=Object.entries(D).filter(([id,e])=>e&&e.o==="n"&&e.s==="si"&&Array.isArray(e.x));if(!L.length)return "";
    return `<div class="rp-g rp-enl"><div class="rp-gh"><span class="rp-b rp-tu">Enlazadas por ti</span><span>${L.length} ${L.length===1?"tarjeta enlazada":"tarjetas enlazadas"} al agregarlas</span></div>`+
      L.map(([id,e])=>`<div class="rp-m">${e.x.map(y=>`<div class="rp-src"><i>${esc(y[0])}</i></div><div class="rp-q">${esc(y[1])}</div><div class="rp-a">${esc(y[2])}</div>`).join("")}
        <div><button type="button" class="rp-chg" data-unlink="${esc(id)}">Desenlazar</button></div></div>`).join("")+"</div>"}
  function listaHTML(L,D){if(!L.length)return `<p class="rp-mut">${est==="si"?"Todavía no confirmas ningún grupo.":"Todavía no descartas ningún grupo."}</p>`;
    return L.slice(0,lim).map(i=>{const [m,why]=DET.p[i],s=decOf(D,i),dat=!!s&&!!DET.p[i][2]&&!decRaw().d[PID[i]];
      return `<div class="rp-g"><div class="rp-gh"><span class="rp-b ${s==="si"?"rp-ex":"rp-no2"}">${DL[s]}</span>${dat?'<i class="rp-cl">Revisada por Claude</i>':""}<span>${s==="si"?"Se sincronizan: contestar una marca las demás":"Siguen independientes"}</span></div>${m.map(memHTML).join("")}
        <div class="rp-why"><b>${dat?"Motivo:":"Falta para confirmar:"}</b> ${esc(dat?DET.p[i][2][1]:why)}</div>
        <div class="rp-chgs"><button type="button" class="rp-chg" data-set="${s==="si"?"no":"si"}" data-i="${i}">Cambiar a «${s==="si"?DL.no:DL.si}»</button><button type="button" class="rp-chg" data-set="" data-i="${i}">Volver a revisar</button></div></div>`}).join("")+
      (L.length>lim?`<button type="button" class="cbtn rp-mas" id="rpMas">Ver más (${fmt(L.length-lim)})</button>`:"")}
  function render(box,o){
    if(!document.getElementById("repetidasCss")){const st=document.createElement("style");st.id="repetidasCss";st.textContent=css;document.head.appendChild(st)}
    if(!MAPA||(!DET&&!err)){box.innerHTML='<h3>Tarjetas repetidas</h3><p class="rp-mut">Cargando…</p>';load(o.decrypt).then(()=>render(box,o));return}
    curBox=box;curO=o;
    const N=MAPA.n,D=decs(),mias=Object.values(D).filter(e=>e&&e.s==="si"&&Array.isArray(e.m)),
      pSi=Object.values(D).filter(e=>e&&e.o==="p"&&e.s==="si").length,pNo=Object.values(D).filter(e=>e&&e.o==="p"&&e.s==="no").length,
      nT=mias.reduce((a,e)=>a+e.m.length,0),pend=Math.max(0,N.pendientes-pSi-pNo),
      nU=Object.keys(D).filter(k=>D[k]&&D[k].s==="si"&&Array.isArray(D[k].m)&&decRaw().d[k]).length,
      txtG=[nU?fmt(nU)+" "+(nU===1?"grupo que confirmaste tú":"grupos que confirmaste tú"):"",mias.length-nU?fmt(mias.length-nU)+" "+(mias.length-nU===1?"confirmado en la revisión":"confirmados en la revisión"):""].filter(Boolean).join(" y ");
    let h=`<h3>Tarjetas repetidas</h3><p class="rp-mut">Coincidencias entre todos tus mazos de Estudio (guías, tu Anki, AnKing y Dr. Leal), dentro de cada mazo y entre mazos. Ninguna se quitó: cada tarjeta sigue en su mazo. Al contestar una, las demás de su grupo quedan contestadas igual.</p>
      <div class="rp-kpis"><div><b>${fmt(N.grupos+mias.length)}</b><span>grupos confirmados</span></div><div><b>${fmt(N.tarjetas+nT)}</b><span>tarjetas en esos grupos</span></div>
      <div><b>${fmt(N.copias+nT-mias.length)}</b><span>copias adicionales</span></div><div class="rp-p"><b>${fmt(pend)}</b><span>para revisión manual</span></div></div>
      <p class="rp-ej">Si una pregunta aparece tres veces cuenta como 1 grupo, 3 tarjetas y 2 copias adicionales.${txtG?" Incluye "+txtG+".":""}${DET?" Tarjetas por origen: "+Object.entries(porFuente()).map(([k,v])=>esc(FU[k]||k)+" "+fmt(v)).join(" · ")+".":""}</p>`;
    if(!DET){
      h+=err==="nokey"||err==="badkey"?`<p class="rp-mut">Para ver cuáles son y revisarlas, pega tu clave en Estudio → Tarjetas → Modo AnKing (la lista va cifrada porque trae tarjetas de AnKing y Dr. Leal). La sincronización de «contestada» ya funciona sin la clave.</p>`
        :`<p class="rp-mut">No se pudo cargar la lista. Revisa tu conexión y vuelve a abrir esta pestaña.</p>`;
      box.innerHTML=h;return}
    if(!PID)PID=DET.p.map(p=>pid(p[0]));
    const C={rev:0,luego:0,si:0,no:0};DET.p.forEach((p,i)=>C[decOf(D,i)||"rev"]++);
    if(!estIni){estIni=true;if(!C.rev)est="no"}/* sin nada por revisar, se abre «No son» */
    h+=`<div class="rp-seg" role="group"><button type="button" data-v="grupos" aria-pressed="${vista==="grupos"}">Cuáles son y dónde están</button><button type="button" data-v="pend" aria-pressed="${vista==="pend"}">Requieren revisión (${fmt(C.rev+C.luego)})</button></div>`;
    if(vista==="pend")h+=`<div class="rp-est" role="group" aria-label="Estado">${[["rev","Por revisar"],["luego","Para después"],["si","Son repetidas"],["no","No son"]].map(([k,l])=>`<button type="button" data-est="${k}" aria-pressed="${est===k}">${l}<small>${fmt(C[k])}</small></button>`).join("")}</div>`;
    if(last&&vista==="pend"&&(est==="si"||est==="no"))h+=toastHTML();
    h+=`<div class="rp-fil"><input type="search" id="rpQ" placeholder="Buscar en preguntas, respuestas o mazos" value="${esc(q)}" aria-label="Buscar">
      ${vista==="grupos"?`<select id="rpT" aria-label="Tipo"><option value="">Exactas y equivalentes</option><option value="e"${ft==="e"?" selected":""}>Solo duplicadas exactas</option><option value="q"${ft==="q"?" selected":""}>Solo equivalentes</option></select>`:""}
      <select id="rpF" aria-label="Mazo de origen"><option value="">Todos los mazos</option>${Object.keys(FU).map(k=>`<option value="${k}"${fu===k?" selected":""}>Con ${esc(FU[k])}</option>`).join("")}</select></div><div id="rpL">`;
    let L=[];
    if(vista==="grupos"){DET.g.forEach((g,i)=>{if(ft&&MAPA.t[i]!==ft)return;if(hay(g))L.push(i)});
      if(!q&&!fu&&!ft)h+=enlHTML(D);
      if(!L.length)h+=`<p class="rp-mut">Nada coincide con el filtro.</p>`;
      for(const i of L.slice(0,lim)){const g=DET.g[i],[tl,cl]=TIPO[MAPA.t[i]]||TIPO.q;
        h+=`<div class="rp-g"><div class="rp-gh"><span class="rp-b ${cl}">${tl}</span><span>Grupo ${i+1} · ${g.length} tarjetas · ${g.length-1} ${g.length-1===1?"copia adicional":"copias adicionales"}</span></div>${g.map(memHTML).join("")}</div>`}
      if(L.length>lim)h+=`<button type="button" class="cbtn rp-mas" id="rpMas">Ver más (${fmt(L.length-lim)})</button>`}
    else{DET.p.forEach((p,i)=>{if((decOf(D,i)||"rev")===est&&hay(p[0]))L.push(i)});
      h+=est==="rev"||est==="luego"?revHTML(L,D):listaHTML(L,D)}
    h+="</div>";
    box.innerHTML=h;
    const re=()=>render(box,o);
    box.querySelectorAll(".rp-seg button").forEach(b=>b.onclick=()=>{vista=b.dataset.v;lim=40;last=null;re()});
    box.querySelectorAll(".rp-est button").forEach(b=>b.onclick=()=>{est=b.dataset.est;cur=0;lim=40;last=null;re()});
    const qi=box.querySelector("#rpQ");let t;qi.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=qi.value.trim();lim=40;cur=0;re();const n=box.querySelector("#rpQ");n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
    const ts=box.querySelector("#rpT");if(ts)ts.onchange=()=>{ft=ts.value;lim=40;re()};
    const fs=box.querySelector("#rpF");fs.onchange=()=>{fu=fs.value;lim=40;cur=0;re()};
    const mb=box.querySelector("#rpMas");if(mb)mb.onclick=()=>{lim+=40;re()};
    const ub=box.querySelector("#rpUndo");if(ub)ub.onclick=()=>{deshacer();re()};
    box.querySelector("#rpL").onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
      if(b.dataset.nav){cur+=+b.dataset.nav;last=null;re();focusRev(box);return}
      if(b.dataset.d){const r=b.closest(".rp-rev");decidir(+r.dataset.i,b.dataset.d);re();focusRev(box);return}
      if(b.dataset.set!=null&&b.dataset.i){decidir(+b.dataset.i,b.dataset.set||null);re();return}
      if(b.dataset.unlink){guardar(b.dataset.unlink,null);re()}};
    if(!keyOn){keyOn=true;document.addEventListener("keydown",ev=>{
      const bx=curBox;if(!bx||!bx.isConnected||!bx.offsetParent||vista!=="pend"||(est!=="rev"&&est!=="luego"))return;
      if(ev.metaKey||ev.ctrlKey||ev.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target&&ev.target.tagName)||""))return;
      const r=bx.querySelector(".rp-rev");if(!r)return;const k=ev.key.toLowerCase(),d={s:"si",n:"no",d:"luego"}[k];
      if(d){ev.preventDefault();decidir(+r.dataset.i,d);render(bx,curO);focusRev(bx)}
      else if(k==="arrowleft"||k==="arrowright"){ev.preventDefault();cur+=k==="arrowright"?1:-1;last=null;render(bx,curO);focusRev(bx)}})}
  }
  function focusRev(box){const r=box.querySelector(".rp-rev,.rp-done");if(!r)return;r.classList.add("rp-in");
    const top=r.getBoundingClientRect().top;if(top<0||top>innerHeight*.6)r.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  window.Repetidas={render,load:()=>MAPA};
})();
