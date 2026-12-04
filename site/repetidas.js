/* Medicina UDLAP · «Tarjetas repetidas» (pestaña de Estudio).
   Grupos confirmados de tarjetas duplicadas exactas o equivalentes entre TODOS los mazos (guías, tu Anki, AnKing, Dr. Leal)
   y, aparte, las coincidencias dudosas que quedan para revisión manual. Ninguna tarjeta se quita de su mazo.
   - anki/repetidas/mapa.json  (sin contenido): almacén|llave de cada tarjeta por grupo. srs.js lo usa para que, al contestar
     una tarjeta, las demás de SU grupo queden contestadas igual (pendientes y «mismo tema» siguen independientes).
   - anki/repetidas/grupos.txt (cifrado con la clave de AnKing): pregunta, respuesta, mazo y tema de cada tarjeta.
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
#esRep .rp-ex{background:var(--green)}#esRep .rp-eq{background:#3b6f8f}#esRep .rp-pd{background:var(--orange)}
#esRep .rp-m{padding:10px 12px;border-top:1px solid var(--line);display:grid;gap:4px}
#esRep .rp-m:first-of-type{border-top:0}
#esRep .rp-src{font:600 .7rem var(--f-mono);color:var(--muted);letter-spacing:.03em;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#esRep .rp-src i{font-style:normal;border:1px solid var(--line);border-radius:6px;padding:0 5px}
#esRep .rp-src .rp-ok{color:var(--green);border-color:var(--green)}
#esRep .rp-q{font-weight:700;line-height:1.35}#esRep .rp-a{line-height:1.35}#esRep .rp-a::before{content:"→ ";color:var(--muted)}
#esRep .rp-why{padding:9px 12px;border-top:1px dashed var(--line);font-size:.84rem}#esRep .rp-why b{color:var(--orange)}
#esRep .rp-mas{display:block;margin:6px auto 0}
#esRep .rp-mut{color:var(--muted);font-size:.88rem}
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
  function render(box,o){
    if(!document.getElementById("repetidasCss")){const st=document.createElement("style");st.id="repetidasCss";st.textContent=css;document.head.appendChild(st)}
    if(!MAPA||(!DET&&!err)){box.innerHTML='<h3>Tarjetas repetidas</h3><p class="rp-mut">Cargando…</p>';load(o.decrypt).then(()=>render(box,o));return}
    const N=MAPA.n;
    let h=`<h3>Tarjetas repetidas</h3><p class="rp-mut">Coincidencias entre todos tus mazos de Estudio (guías, tu Anki, AnKing y Dr. Leal), dentro de cada mazo y entre mazos. Ninguna se quitó: cada tarjeta sigue en su mazo. Al contestar una, las demás de su grupo quedan contestadas igual.</p>
      <div class="rp-kpis"><div><b>${fmt(N.grupos)}</b><span>grupos confirmados</span></div><div><b>${fmt(N.tarjetas)}</b><span>tarjetas en esos grupos</span></div>
      <div><b>${fmt(N.copias)}</b><span>copias adicionales</span></div><div class="rp-p"><b>${fmt(N.pendientes)}</b><span>para revisión manual</span></div></div>
      <p class="rp-ej">Si una pregunta aparece tres veces cuenta como 1 grupo, 3 tarjetas y 2 copias adicionales.${DET?" Tarjetas por origen: "+Object.entries(porFuente()).map(([k,v])=>esc(FU[k]||k)+" "+fmt(v)).join(" · ")+".":""}</p>`;
    if(!DET){
      h+=err==="nokey"||err==="badkey"?`<p class="rp-mut">Para ver cuáles son, pega tu clave en Estudio → Tarjetas → Modo AnKing (la lista va cifrada porque trae tarjetas de AnKing y Dr. Leal). La sincronización de «contestada» ya funciona sin la clave.</p>`
        :`<p class="rp-mut">No se pudo cargar la lista. Revisa tu conexión y vuelve a abrir esta pestaña.</p>`;
      box.innerHTML=h;return}
    h+=`<div class="rp-seg" role="group"><button type="button" data-v="grupos" aria-pressed="${vista==="grupos"}">Cuáles son y dónde están</button><button type="button" data-v="pend" aria-pressed="${vista==="pend"}">Requieren revisión (${fmt(N.pendientes)})</button></div>
      <div class="rp-fil"><input type="search" id="rpQ" placeholder="Buscar en preguntas, respuestas o mazos" value="${esc(q)}" aria-label="Buscar">
      ${vista==="grupos"?`<select id="rpT" aria-label="Tipo"><option value="">Exactas y equivalentes</option><option value="e"${ft==="e"?" selected":""}>Solo duplicadas exactas</option><option value="q"${ft==="q"?" selected":""}>Solo equivalentes</option></select>`:""}
      <select id="rpF" aria-label="Mazo de origen"><option value="">Todos los mazos</option>${Object.keys(FU).map(k=>`<option value="${k}"${fu===k?" selected":""}>Con ${esc(FU[k])}</option>`).join("")}</select></div><div id="rpL">`;
    let L=[];
    if(vista==="grupos")DET.g.forEach((g,i)=>{if(ft&&MAPA.t[i]!==ft)return;if(hay(g))L.push(i)});
    else DET.p.forEach((p,i)=>{if(hay(p[0]))L.push(i)});
    if(!L.length)h+=`<p class="rp-mut">Nada coincide con el filtro.</p>`;
    for(const i of L.slice(0,lim)){
      if(vista==="grupos"){const g=DET.g[i],[tl,cl]=TIPO[MAPA.t[i]]||TIPO.q;
        h+=`<div class="rp-g"><div class="rp-gh"><span class="rp-b ${cl}">${tl}</span><span>Grupo ${i+1} · ${g.length} tarjetas · ${g.length-1} ${g.length-1===1?"copia adicional":"copias adicionales"}</span></div>${g.map(memHTML).join("")}</div>`}
      else{const [m,why]=DET.p[i];
        h+=`<div class="rp-g"><div class="rp-gh"><span class="rp-b rp-pd">Pendiente</span><span>No se sincronizan hasta confirmarlas</span></div>${m.map(memHTML).join("")}<div class="rp-why"><b>Falta para confirmar:</b> ${esc(why)}</div></div>`}
    }
    if(L.length>lim)h+=`<button type="button" class="cbtn rp-mas" id="rpMas">Ver más (${fmt(L.length-lim)})</button>`;
    h+="</div>";
    box.innerHTML=h;
    box.querySelectorAll(".rp-seg button").forEach(b=>b.onclick=()=>{vista=b.dataset.v;lim=40;render(box,o)});
    const qi=box.querySelector("#rpQ");let t;qi.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=qi.value.trim();lim=40;render(box,o);const n=box.querySelector("#rpQ");n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
    const ts=box.querySelector("#rpT");if(ts)ts.onchange=()=>{ft=ts.value;lim=40;render(box,o)};
    const fs=box.querySelector("#rpF");fs.onchange=()=>{fu=fs.value;lim=40;render(box,o)};
    const mb=box.querySelector("#rpMas");if(mb)mb.onclick=()=>{lim+=40;render(box,o)};
  }
  window.Repetidas={render,load:()=>MAPA};
})();
