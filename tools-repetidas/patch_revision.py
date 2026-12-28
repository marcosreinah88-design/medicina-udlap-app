"""Revisión de tarjetas repetidas pendientes + aviso «esta tarjeta ya existe» (idempotente).
Uso: python3 tools-repetidas/patch_revision.py [sitio]
- anki/srs.js (/*rep3*/): repDec junta las decisiones por defecto de mapa.json («d») con las tuyas (tu localStorage gana).
- anki/srs.js (/*rep2*/): además de los grupos de anki/repetidas/mapa.json, junta los que TÚ confirmas
  (llave carrera-repetidas-dec: pendientes que marcas «Son repetidas» y tarjetas nuevas que enlazas al agregarlas).
  Contestar una marca igual a las demás de su grupo. SRS.repDecide(id, decisión) guarda (y alinea el avance al confirmar).
- sync.js / respaldo.js: carrera-repetidas-dec se junta por decisión (gana la más reciente; «deshacer» deja s:"x").
- estudio.js (/*sim1*/): al agregar tarjetas (a mano o con IA) las compara con todas (similares.js) y avisa si ya existen.
La pestaña de revisión vive en repetidas.js (no lo toca este parche)."""
import sys, os
site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")

def sub(s, a, b, nombre):
    if a not in s: raise SystemExit("No encontré el punto de enganche en " + nombre + ": " + a[:70])
    return s.replace(a, b, 1)

def leer(*r): return open(os.path.join(site, *r), encoding="utf-8").read()
def escribir(t, *r): open(os.path.join(site, *r), "w", encoding="utf-8").write(t)

# ---------- srs.js ----------
SRS_REP2 = r'''  /*rep2*/ /* grupos que confirmas tú (llave carrera-repetidas-dec): pendientes revisadas y tarjetas nuevas enlazadas */
  const REPK="carrera-repetidas-dec";let repRaw=null,repBase=null,repX=null;
  /*rep3*/ /* por defecto, las decisiones que vienen en mapa.json ("d", revisión ya hecha); tu decisión en localStorage siempre gana */
  function repDec(){let d={};try{const v=JSON.parse(localStorage.getItem(REPK)||"null");d=v&&v.d&&typeof v.d==="object"?v.d:{}}catch(e){}return Object.assign({},(REP.d&&REP.d.d)||{},d)}
  function repAll(){let raw=null;try{raw=localStorage.getItem(REPK)}catch(e){}
    if(repX&&raw===repRaw&&repBase===REP.m)return repX;repRaw=raw;repBase=REP.m;
    const g=REP.g.map(x=>x.slice()),m=new Map(REP.m||[]),d=repDec();
    for(const id in d){const e=d[id];if(!e||e.s!=="si"||!Array.isArray(e.m))continue;
      const ks=e.m.filter(x=>Array.isArray(x)&&x.length>=2&&x[0]&&x[1]!=null);if(ks.length<2)continue;
      let gi=null;for(const x of ks){const i=m.get(x[0]+"|"+x[1]);if(i!=null){gi=i;break}}
      if(gi==null){gi=g.length;g.push([])}
      for(const x of ks){const kk=x[0]+"|"+x[1],i=m.get(kk);
        if(i==null){g[gi].push([x[0],x[1]]);m.set(kk,gi)}
        else if(i!==gi){for(const y of g[i]){g[gi].push(y);m.set(y[0]+"|"+y[1],gi)}g[i]=[]}}}
    return repX={g,m}}
  /* guarda una decisión (null = deshacer: deja s:"x" para que la sincronización no la reviva).
     Al confirmar «son la misma», las que siguen nuevas toman el avance de la que contestaste al último. */
  function repDecide(id,e){let v=null;try{v=JSON.parse(localStorage.getItem(REPK)||"null")}catch(_){}
    if(!v||typeof v!=="object"||!v.d||typeof v.d!=="object")v={v:1,d:{}};
    v.d[id]=e?Object.assign({},e,{t:Date.now()}):{s:"x",t:Date.now()};
    try{localStorage.setItem(REPK,JSON.stringify(v))}catch(_){}
    if(e&&e.s==="si"&&Array.isArray(e.m)){let best=null;
      for(const x of e.m){const p=stOf(x[0]).get(x[1]);if(p&&!isNew(p)&&(!best||(p.u||0)>(best.u||0)))best=p}
      if(best)for(const x of e.m){const s2=stOf(x[0]),p=s2.get(x[1]);if(!p||isNew(p))s2.put(x[1],Object.assign({},best))}}
    try{dispatchEvent(new CustomEvent("repetidas-dec"))}catch(_){}
    return v.d[id]}
'''

s = leer("anki", "srs.js")
if "/*rep1*/" not in s: raise SystemExit("Falta /*rep1*/ en srs.js: corre antes tools-repetidas/patch_repetidas.py")
if "/*rep2*/" not in s:
    s = sub(s, "  repLoad();\n  function repasoStore(){", SRS_REP2 + "  repLoad();\n  function repasoStore(){", "srs.js rep2")
    s = sub(s, "function repGroup(st,k){if(!REP.m||!st)return null;const i=REP.m.get(st.id+\"|\"+k);return i==null?null:i}",
            "function repGroup(st,k){if(!st)return null;const i=repAll().m.get(st.id+\"|\"+k);return i==null?null:i}", "srs.js repGroup")
    s = sub(s, "for(const [sid,key] of REP.g[i]){", "for(const [sid,key] of repAll().g[i]){", "srs.js repSync")
    s = sub(s, "window.SRS={", "window.SRS={repAll,repDec,repDecide,", "srs.js export")
    escribir(s, "anki", "srs.js"); print("srs.js: grupos confirmados por ti")
else: print("srs.js ya estaba")
# rep3: repDec junta los valores por defecto de mapa.json («d») con tus decisiones (tu localStorage gana)
s = leer("anki", "srs.js")
if "/*rep3*/" not in s:
    s = sub(s, "  function repDec(){try{const v=JSON.parse(localStorage.getItem(REPK)||\"null\");return v&&v.d&&typeof v.d===\"object\"?v.d:{}}catch(e){return {}}}",
            "  /*rep3*/ /* por defecto, las decisiones que vienen en mapa.json (\"d\", revisión ya hecha); tu decisión en localStorage siempre gana */\n"
            "  function repDec(){let d={};try{const v=JSON.parse(localStorage.getItem(REPK)||\"null\");d=v&&v.d&&typeof v.d===\"object\"?v.d:{}}catch(e){}return Object.assign({},(REP.d&&REP.d.d)||{},d)}", "srs.js rep3")
    escribir(s, "anki", "srs.js"); print("srs.js: valores por defecto de la revisión (rep3)")
else: print("srs.js rep3 ya estaba")

# ---------- sync.js: por decisión gana la más reciente ----------
s = leer("sync.js")
if "carrera-repetidas-dec" not in s:
    s = sub(s, "      /* con base: lo que estaba en la base y uno de los dos aparatos borró, se queda borrado */",
            "      /* tarjetas repetidas que revisas: por decisión gana la más reciente (deshacer = s:\"x\", no se revive) */\n"
            "      if(k===\"carrera-repetidas-dec\"&&a&&b&&a.d&&b.d){const d=Object.assign({},b.d);for(const id in a.d){const x=a.d[id],y=d[id];if(!y||(x&&(x.t||0)>=(y.t||0)))d[id]=x}return JSON.stringify(Object.assign({},b,a,{d}))}\n"
            "      /* con base: lo que estaba en la base y uno de los dos aparatos borró, se queda borrado */", "sync.js")
    escribir(s, "sync.js"); print("sync.js: carrera-repetidas-dec")
else: print("sync.js ya estaba")

# ---------- respaldo.js: nombre legible ----------
s = leer("respaldo.js")
if "carrera-repetidas-dec" not in s:
    s = sub(s, '[/^carrera-tarjetas$/,"Tus tarjetas"],', '[/^carrera-tarjetas$/,"Tus tarjetas"],[/^carrera-repetidas-dec$/,"Tarjetas repetidas revisadas"],', "respaldo.js")
    escribir(s, "respaldo.js"); print("respaldo.js: nombre")
else: print("respaldo.js ya estaba")

# ---------- estudio.js: «esta tarjeta ya existe» ----------
EST_SIM = r'''  /*sim1*/ /* ===== ¿ya existe? Al agregar tarjetas (a mano o con IA) se comparan con TODAS (similares.js, en el aparato).
     Si es la misma, se enlaza como las repetidas: contestar una marca igual la otra (SRS.repDecide, llave carrera-repetidas-dec). ===== */
  let simP=null,SIX=null,SIXsig="",sixP=null;
  const loadSim=()=>window.Similares?Promise.resolve():simP||(simP=new Promise(ok=>{const s=document.createElement("script");s.src="similares.js";s.onload=ok;s.onerror=ok;document.head.appendChild(s)}));
  function simPool(){const out=[],seen=new Set(),push=(x,dn)=>{const k=x.st.id+"|"+x.k;if(seen.has(k))return;seen.add(k);out.push({f:x.f,b:x.b,sid:x.st.id,key:x.k,dn})};
    for(const d of decks())for(const x of d.cards())push(x,x.dn||d.name);
    (AK||[]).forEach(d=>d.all.forEach(x=>push(x,"AnKing · "+x.dn)));
    (LL||[]).forEach(d=>d.all.forEach(x=>push(x,x.dn)));
    return out}
  const simSig=()=>(BANK?BANK.c.length:0)+":"+(AK?1:0)+":"+(LL?1:0);
  function simIndex(){
    if(SIX&&SIXsig===simSig())return Promise.resolve(SIX);
    if(sixP)return sixP;
    sixP=Promise.all([loadSim(),loadBank(),loadSRS()])
      .then(()=>(get(CK)||"").trim()?Promise.all([loadAK(),lealOn()?loadLeal():null]).catch(()=>null):null)
      .then(()=>window.Similares&&window.SRS?Similares.indexAsync(simPool()).then(I=>{SIX=I;SIXsig=simSig();return I}):null)
      .catch(()=>null).then(I=>{sixP=null;return I});
    return sixP}
  /* compara tarjetas nuevas (y entre sí: cada una entra al índice después de compararse) */
  function simCheck(cards,yaGuardadas){return simIndex().then(I=>cards.map(c=>{if(!I)return [];
    const r=Similares.match(I,c.f,c.b,{skip:x=>x.sid==="repaso"&&x.key===c.id});
    if(yaGuardadas)Similares.add(I,{f:c.f,b:c.b,sid:"repaso",key:c.id,dn:(c.mat||"Sin materia")+" · tuyas"});
    return r}))}
  const SIMT={igual:"Igual",muy:"Muy parecida",par:"Parecida",preg:"Misma pregunta, otra respuesta"};
  function simLink(c,m){const id="n:"+c.id+"~"+m.c.sid+"|"+m.c.key;
    const guardar=window.SRS&&SRS.repDecide?SRS.repDecide:(k,e)=>{/* srs.js anterior en memoria: se guarda igual */let v=null;try{v=JSON.parse(localStorage.getItem("carrera-repetidas-dec")||"null")}catch(_){}
      if(!v||!v.d||typeof v.d!=="object")v={v:1,d:{}};v.d[k]=Object.assign({},e,{t:Date.now()});try{localStorage.setItem("carrera-repetidas-dec",JSON.stringify(v))}catch(_){}};
    guardar(id,{s:"si",o:"n",m:[["repaso",c.id],[m.c.sid,m.c.key]],
      x:[[(c.mat||"Sin materia")+" · tuyas",String(c.f).slice(0,300),String(c.b).slice(0,300)],[m.c.dn||"",String(m.c.f).slice(0,300),String(m.c.b).slice(0,300)]]})}
  const simM=(m,i,btn)=>`<div class="es-dupm"><div class="es-dupt"><i class="es-dup-${m.tipo}">${SIMT[m.tipo]}</i><span>${Math.round(m.s*100)}% · ${esc(m.c.dn||"")}</span></div>
    <div class="es-dupf">${esc(m.c.f)}</div><div class="es-dupb">${esc(m.c.b)}</div>${btn?`<button class="cbtn es-dupl" type="button" data-dl="${i}">${btn}</button>`:""}</div>`;
  const simHead=r=>r[0].tipo==="igual"?"Esta tarjeta ya existe":r[0].tipo==="preg"?"Ya tienes esta pregunta con otra respuesta":"Hay una tarjeta muy parecida";
  function simGuardar(c){const items=list(K.cards);items.push(c);saveList(K.cards,items);
    if(SIX)Similares.add(SIX,{f:c.f,b:c.b,sid:"repaso",key:c.id,dn:(c.mat||"Sin materia")+" · tuyas"});
    $("#esCF").value="";$("#esCB").value="";$("#esCF").focus();mineCards();render()}
  function simAgregar(c){const box=$("#esDup"),btn=$("#esCForm button[type=submit]");
    box.hidden=false;box.onclick=null;box.innerHTML='<p class="es-help es-dupw">Comparando con todas tus tarjetas…</p>';btn.disabled=true;
    simCheck([c]).then(R=>{btn.disabled=false;const r=R[0]||[];
      if(!r.length){simGuardar(c);box.innerHTML=`<p class="es-dupok">Guardada. ${SIX?"No hay otra igual ni parecida.":"No pude compararla con las demás."}</p>`;return}
      box.innerHTML=`<div class="es-dup" role="alert"><b class="es-duph">${simHead(r)}</b><p class="es-help">Tu tarjeta todavía no se guarda. Coincide con:</p>${r.map((m,i)=>simM(m,i,"Es la misma: guardar y enlazar")).join("")}
        <p class="es-help">Si la enlazas, al contestar una la otra queda contestada igual, como en Tarjetas repetidas.</p>
        <div class="btns"><button class="cbtn es-dupn" type="button" data-dn>Es distinta: guardarla</button><button class="cbtn es-dupx" type="button" data-dx>No guardarla</button></div></div>`;
      box.onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
        if(b.dataset.dl!=null){const m=r[+b.dataset.dl];simGuardar(c);simLink(c,m);box.innerHTML=`<p class="es-dupok">Guardada y enlazada con la de ${esc(m.c.dn||"otro mazo")}: al contestar una, la otra queda igual.</p>`}
        else if(b.dataset.dn!=null){simGuardar(c);box.innerHTML='<p class="es-dupok">Guardada como tarjeta distinta.</p>'}
        else if(b.dataset.dx!=null){box.innerHTML='<p class="es-dupok">No se guardó.</p>';$("#esCF").value="";$("#esCB").value=""}
        else return;box.onclick=null}})}
  function simIA(cards){const box=$("#esIADup");if(!box||!cards.length)return;box.hidden=false;box.onclick=null;
    box.innerHTML='<p class="es-help es-dupw">Comparando las tarjetas nuevas con las que ya tienes…</p>';
    simCheck(cards,true).then(R=>{const L=cards.map((c,i)=>({c,r:R[i]||[]})).filter(x=>x.r.length);
      if(!L.length){box.innerHTML=`<p class="es-dupok">${SIX?"Ninguna de las "+cards.length+" tarjetas nuevas se repite con las que ya tenías.":"No pude comparar las tarjetas nuevas."}</p>`;return}
      const draw=()=>{box.innerHTML=`<div class="es-dup" role="alert"><b class="es-duph">${L.length===1?"1 tarjeta nueva ya existe o se parece mucho":L.length+" tarjetas nuevas ya existen o se parecen mucho"}</b><p class="es-help">Ya se guardaron. Decide en cada una; si la enlazas, al contestar una la otra queda igual.</p>`+
        L.map((x,j)=>x.d?`<p class="es-dupok">${esc(x.c.f.slice(0,90))}: ${x.d}.</p>`:`<div class="es-dupi"><div class="es-dupt"><i class="es-dup-tuya">Tu tarjeta nueva</i></div><div class="es-dupf">${esc(x.c.f)}</div><div class="es-dupb">${esc(x.c.b)}</div>${simM(x.r[0],j,"")}
          <div class="btns"><button class="cbtn es-dupl" type="button" data-a="l" data-j="${j}">Es la misma: enlazar</button><button class="cbtn es-dupn" type="button" data-a="n" data-j="${j}">Es distinta</button><button class="cbtn es-dupx" type="button" data-a="x" data-j="${j}">Borrar la nueva</button></div></div>`).join("")+"</div>"};
      draw();box.onclick=ev=>{const b=ev.target.closest("button[data-a]");if(!b)return;const x=L[+b.dataset.j];if(!x||x.d)return;
        if(b.dataset.a==="l"){simLink(x.c,x.r[0]);x.d="enlazada"}else if(b.dataset.a==="n")x.d="se queda como distinta";
        else{saveList(K.cards,list(K.cards).filter(y=>y.id!==x.c.id));x.d="borrada";mineCards();render()}
        draw()}})}
'''

s = leer("estudio.js")
if "/*sim1*/" not in s:
    s = sub(s, "  function mineCards(){", EST_SIM + "  function mineCards(){", "estudio.js sim")
    s = sub(s, '<div class="btns"><button class="cbtn" type="submit">Guardar tarjeta</button></div></form>',
            '<div class="btns"><button class="cbtn" type="submit">Guardar tarjeta</button></div></form>\n        <div class="es-dupbox" id="esDup" aria-live="polite" hidden></div>', "estudio.js esDup")
    s = sub(s, '<p class="cerr" id="esIAErr" hidden></p><div class="btns"><button class="cbtn" type="submit">Crear</button></div></form>',
            '<p class="cerr" id="esIAErr" hidden></p><div class="btns"><button class="cbtn" type="submit">Crear</button></div></form>\n          <div class="es-dupbox" id="esIADup" aria-live="polite" hidden></div>', "estudio.js esIADup")
    s = sub(s, '''      const items=list(K.cards);items.push({id:uid("t"),mat:f.querySelector(".es-matin").value.trim(),t:$("#esCTema").value.trim(),f:$("#esCF").value.trim(),b:$("#esCB").value.trim(),src:"mia"});
      saveList(K.cards,items);$("#esCF").value="";$("#esCB").value="";$("#esCF").focus();mineCards();render()});''',
            '''      const c={id:uid("t"),mat:f.querySelector(".es-matin").value.trim(),t:$("#esCTema").value.trim(),f:$("#esCF").value.trim(),b:$("#esCB").value.trim(),src:"mia"};
      if(c.f&&c.b)simAgregar(c)});''', "estudio.js submit")
    s = sub(s, '$("#esIA").addEventListener("submit",ev=>{ev.preventDefault();genIA(ev.target)});',
            '$("#esIA").addEventListener("submit",ev=>{ev.preventDefault();genIA(ev.target)});\n'
            '    /* el índice de comparación se arma en cuanto abres «Agregar tarjeta» o «Crear con IA», para que el aviso salga al instante */\n'
            '    document.querySelectorAll(\'#estudio [data-fold="es-addc"],#estudio [data-fold="es-ia"]\').forEach(d=>d.addEventListener("toggle",()=>{if(d.open)setTimeout(simIndex,400)}));', "estudio.js toggle")
    s = sub(s, "      if(cards.length)saveList(K.cards,list(K.cards).concat(cards));",
            "      if(cards.length){saveList(K.cards,list(K.cards).concat(cards));simIA(cards)}", "estudio.js IA")
    escribir(s, "estudio.js"); print("estudio.js: aviso «esta tarjeta ya existe»")
else: print("estudio.js ya estaba")
