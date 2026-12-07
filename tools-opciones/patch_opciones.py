# Opciones de mazo como en Anki (dic 2026): conecta tools-opciones/opciones.src.js a anki/srs.js
# y hace que srs.js, estudio.js, repaso.js y anki/anki.js tomen límites y ajustes de carrera-srs-opciones.
# Uso: python3 tools-opciones/patch_opciones.py [carpeta del sitio]   (idempotente; sirve para site/ o la copia del artefacto)
import os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "site")
SRC = open(os.path.join(here, "opciones.src.js")).read().rstrip("\n") + "\n"

def sub(s, old, new, name, count=1):
    if old not in s:
        raise SystemExit("no encontré: " + name)
    return s.replace(old, new, count if count else -1)

def rd(p):
    p = os.path.join(site, p)
    return (open(p).read(), p) if os.path.exists(p) else (None, p)

# ---------- anki/srs.js ----------
s, p = rd("anki/srs.js")
if s is None:
    raise SystemExit("falta anki/srs.js en " + site)
if "/*opc1*/" in s:
    s = re.sub(r"  /\*opc1\*/.*?/\*opc1-fin\*/\n", lambda m: SRC, s, flags=re.S)
else:
    s = sub(s, "  /* ===== programador (SM-2", SRC + "\n  /* ===== programador (SM-2", "bloque")

if "function sched(p,g,now,O)" not in s:
    a = s.index("  function sched(p,g,now){"); b = s.index("  const ivTxt=")
    s = s[:a] + r'''  function sched(p,g,now,O){/* O = opciones del mazo (opts); sin O usa las globales */
    O=O||opts(null);const LS=O.pasos,RS=O.rpasos,mod=O.modIvl/100;
    const c=p&&!p.nw?Object.assign({},p):{q:0,s:0,e:O.facIni,i:0,n:0,l:0,d:now};let m=0;
    delete c.bu;delete c.lch;
    if(c.q!==1){
      const st=c.q===2?RS:LS;let grad=0;c.s=Math.min(c.s||0,Math.max(0,st.length-1));
      const gi=c.q===2?Math.max(O.minIvl,c.i||1):O.grad;
      if(!st.length)grad=g===3?(c.q===2?gi+1:O.facil):gi;
      else if(g===0){c.s=0;m=st[0]}
      else if(g===1)m=c.s===0?(st.length>1?Math.round((st[0]+st[1])/2):Math.min(Math.round(st[0]*1.5),st[0]+1440)):st[c.s];
      else if(g===2){if(c.s+1<st.length){c.s++;m=st[c.s]}else grad=gi}
      else grad=c.q===2?gi+1:O.facil;
      if(grad){c.q=1;c.s=0;c.i=grad}
    }else{
      const late=Math.max(0,Math.floor((dayStart(now)-c.d)/DAY)),hf=O.difIvl/100,
        h=hf>1?Math.max(c.i+1,Math.round(c.i*hf*mod)):Math.max(1,Math.round(c.i*hf*mod)),
        gd=Math.max(h+1,Math.round((c.i+late/2)*c.e/100*mod)),ez=Math.max(gd+1,Math.round((c.i+late)*c.e/100*O.bonoF/100*mod));
      if(g===0){c.l=(c.l||0)+1;c.e=Math.max(130,c.e-20);c.i=Math.max(O.minIvl,Math.round(c.i*O.nuevoIvl/100));if(RS.length){c.q=2;c.s=0;m=RS[0]}
        const th=O.sangui;if(th>0&&c.l>=th&&(c.l-th)%Math.max(1,Math.ceil(th/2))===0){c.lc=1;c.lch=1;if(O.sanguiAcc==="suspender")c.sp=1}}
      else if(g===1){c.i=h;c.e=Math.max(130,c.e-15)}
      else if(g===2)c.i=gd;
      else{c.i=ez;c.e+=15}
    }
    c.i=Math.min(c.i,O.maxIvl);c.n=(c.n||0)+1;c.d=m?now+m*MIN:dayStart(now)+c.i*DAY;c.u=now;c.m=m;return c;
  }
  function answer(p,g,now,O){/* como sched, más el "fuzz" de Anki para que no se amontonen el mismo día */
    O=O||opts(null);const n=sched(p,g,now,O);
    if(!n.m&&n.i>=3){const f=Math.max(1,Math.round(n.i*.05));n.i=Math.max(1,Math.min(O.maxIvl,n.i+Math.round((Math.random()*2-1)*f)));n.d=dayStart(now)+n.i*DAY}
    return n;
  }
''' + s[b:]

if "const O=o.O||opts(oidOf(o))" not in s:
    a = s.index("  function queues(cards,o,now){"); b = s.index("  /* ===== estilos (pantalla tipo Anki)")
    s = s[:a] + r'''  function queues(cards,o,now){
    const O=o.O||opts(oidOf(o)),AH=O.adelanto*MIN,end=dayStart(now)+DAY,tk=dayKey(now),L=[],La=[],R=[],N=[];let wait=Infinity,sus=0,bur=0;
    for(const c of cards){const p=c.st.get(c.k);
      if(p&&p.sp){sus++;continue}if(p&&p.bu===tk){bur++;continue}
      if(isNew(p))N.push(c);
      else if(p.q!==1){if(p.d<=now)L.push(c);else if(p.d<=now+AH)La.push(c);else if(p.d<end)wait=Math.min(wait,p.d)}
      else if(p.d<end)R.push(c)}
    const g=c=>c.st.get(c.k),rnd=o.rnd||(()=>0);
    L.sort((a,b)=>g(a).d-g(b).d);La.sort((a,b)=>g(a).d-g(b).d);
    const ord=O.ordenR;
    R.sort(ord==="azar"?(a,b)=>rnd(a)-rnd(b):ord==="asc"?(a,b)=>g(a).i-g(b).i||rnd(a)-rnd(b):ord==="desc"?(a,b)=>g(b).i-g(a).i||rnd(a)-rnd(b):
      ord==="fac"?(a,b)=>g(a).e-g(b).e||rnd(a)-rnd(b):(a,b)=>(dayStart(g(a).d)-dayStart(g(b).d))||(rnd(a)-rnd(b)));
    if(O.ordenN==="azar")N.sort((a,b)=>rnd(a)-rnd(b));
    const t=today(o.ids),allN=N.length;
    return {L,La,R:R.slice(0,Math.max(0,o.revLim()-t.rv)),N:N.slice(0,Math.max(0,o.newLim()-t.nw)),allN,allR:R.length,wait,sus,bur,t,O};
  }

''' + s[b:]

s = s.replace('s.id="srs-css";s.textContent=CSS;', 's.id="srs-css";s.textContent=CSS+OPCSS;')
# pantalla de repaso
if "const oid=oidOf(o),OP=" not in s:
    s = sub(s, "    const newLim=()=>o.newLim()+extraNew;\n    const qo={ids:o.ids,newLim,revLim:o.revLim,rnd:o.rnd,shuffleNew:o.shuffleNew};",
        '''    const oid=oidOf(o),OP=()=>opts(oid);
    const newLim=()=>(oid?lim(oid,"n"):o.newLim())+extraNew,revLim=()=>oid?lim(oid,"r"):o.revLim();
    const qo={ids:o.ids,optId:oid,newLim,revLim,rnd:o.rnd,shuffleNew:o.shuffleNew};
    const ovOpts=()=>{const hn=hoyMap(),h0=!!(hn[oid]&&hn[oid].n===0),rl=lim(oid,"r");
      return `<div class="srs-row"><button class="srs-b" data-a="opts">${GEAR} Opciones</button><button class="srs-b" data-a="hoy0" aria-pressed="${h0}">${h0?"Volver a poner nuevas hoy":"Hoy sin nuevas"}</button></div>
        <p class="srs-ovs">Nuevas por día: <b>${ESN(lim(oid,"n"))}</b> · Repasos máx.: <b>${rl>=9999?"sin tope":ESN(rl)}</b> · ${own(oid)?"ajustes propios":"ajustes globales"}${h0?" · hoy sin nuevas para vaciar lo pendiente":""}</p>`};
    const onOp=()=>{if(!root.isConnected){removeEventListener("srs-opciones",onOp);return}if(scr!=="rv"){Q=null;draw()}};
    addEventListener("srs-opciones",onOp);''', "reviewer lim")
    s = sub(s, '''      if(Q.L.length){cur=Q.L[0];curQ="l"}
      else if(Q.R.length&&Q.N.length){''', '''      const mz=Q.O.mezcla;
      if(Q.L.length){cur=Q.L[0];curQ="l"}
      else if(Q.R.length&&Q.N.length&&mz==="mezclar"){''', "pick")
    s = sub(s, '''      else if(Q.R.length){cur=Q.R[0];curQ="r"}else if(Q.N.length){cur=Q.N[0];curQ="n"}''',
        '''      else if(Q.N.length&&(mz==="antes"||!Q.R.length)){cur=Q.N[0];curQ="n"}else if(Q.R.length){cur=Q.R[0];curQ="r"}''', "pick2")
    s = sub(s, "const n=answer(prev,g,now),m=n.m;delete n.m;", "const O=OP(),n=answer(prev,g,now,O),m=n.m,lch=n.lch;delete n.m;delete n.lch;", "grade")
    s = sub(s, "Math.min(6e4,now-shown),now);", "Math.min(O.maxResp*1e3,now-shown),now);", "grade ms")
    s = sub(s, "if(undo.length>30)undo.shift();\n      pick();draw();", 'if(undo.length>30)undo.shift();\n      pick();draw();if(lch)toast(n.sp?"Sanguijuela: la olvidaste muchas veces y se suspendió":"Sanguijuela: ya la olvidaste muchas veces; intenta reescribirla");', "grade toast")
    s = re.sub(r'          <div class="srs-opt"><label>Nuevas por día.*?</select></label></div>\n',
        lambda m: "          ${oid?ovOpts():`" + m.group(0).strip().replace("${", "${") + "`}\n", s, count=1, flags=re.S)
    if "ovOpts():`" not in s:
        raise SystemExit("no encontré los selectores del resumen")
    s = sub(s, "const c=cur,p=c.st.get(c.k),now=Date.now(),k=counts();", "const c=cur,p=c.st.get(c.k),now=Date.now(),k=counts(),O=OP();", "draw O")
    s = sub(s, '''${c.t?`<div class="tema">${esc(c.t)}</div>`:""}''', '''${c.t||p&&p.lc?`<div class="tema">${esc(c.t||"")}${p&&p.lc?`<span class="srs-lc">Sanguijuela</span>`:""}</div>`:""}''', "leech")
    s = sub(s, '<div class="srs-cnt">${num(', '<div class="srs-cnt"${O.verCnt?"":" hidden"}>${num(', "verCnt")
    s = sub(s, "<small>${ivTxt(sched(p,g,now))}</small>", '<small>${O.verIvl?ivTxt(sched(p,g,now,O)):"&nbsp;"}</small>', "verIvl")
    s = sub(s, '      if(a==="menu"){menu=!menu;draw();return}', '''      if(a==="menu"){menu=!menu;draw();return}
      if(a==="opts"){openOptions(oid,o.title());return}
      if(a==="hoy0"){const hn=hoyMap();setHoy(oid,"n",hn[oid]&&hn[oid].n===0?null:0);Q=null;draw();return}''', "click opts")
    s = sub(s, "destroy(){clearTimeout(timer);document.removeEventListener(\"keydown\",key);root.remove()}};\n  }",
        "destroy(){clearTimeout(timer);document.removeEventListener(\"keydown\",key);removeEventListener(\"srs-opciones\",onOp);root.remove()}};\n  }", "destroy")
# lista de mazos con engrane
if "data-srs-opt=\"${esc(d.optId||d.id)}\"" not in s:
    s = sub(s, "const Q=queues(d.cards(),{ids:d.ids,newLim:d.newLim,", "const Q=queues(d.cards(),{ids:d.ids,optId:d.optId||d.id,newLim:d.newLim,", "deckCounts")
    s = sub(s, "<th>Por repasar</th></tr></thead>", "<th>Por repasar</th><th><span hidden>Opciones</span></th></tr></thead>", "th")
    s = sub(s, '<tr class="sem"><td colspan="4">', '<tr class="sem"><td colspan="5">', "colspan")
    s = sub(s, '<td class="r${z(k.r)}">${k.r}</td></tr>`;',
        '<td class="r${z(k.r)}">${k.r}</td><td class="g"><button class="srs-gear" type="button" data-srs-opt="${esc(d.optId||d.id)}" data-srs-name="${esc(d.name)}" aria-label="Opciones de ${esc(d.name)}" title="Opciones">${GEAR}</button></td></tr>`;', "gear")
if "openOptions,closeOptions" not in s:
    s = sub(s, "window.SRS={repLoad,", "window.SRS={opts,lim,setHoy,openOptions,closeOptions,oidOf,RECO,FABRICA,GEAR,parseSteps,stepTxt,repLoad,", "export")
open(p, "w").write(s)
print("srs.js listo")

# ---------- anki/anki.js ----------
s, p = rd("anki/anki.js")
if s is not None:
    s = s.replace('newLim:()=>P().lim!=null?P().lim:20,revLim:()=>P().rlim||200,', 'newLim:()=>S.lim(M,"n"),revLim:()=>S.lim(M,"r"),')
    open(p, "w").write(s); print("anki.js listo")

# ---------- repaso.js ----------
s, p = rd("repaso.js")
if s is not None:
    s = s.replace('newLim:()=>{const l=x.st.meta().lim;return l!=null?l:20},revLim:()=>x.st.meta().rlim||200,', 'optId:x.id,newLim:()=>SRS.lim(x.id,"n"),revLim:()=>SRS.lim(x.id,"r"),')
    s = s.replace('newLim:()=>{const l=st.meta().lim;return l!=null?l:20},revLim:()=>st.meta().rlim||200,setLim', 'newLim:()=>SRS.lim(id,"n"),revLim:()=>SRS.lim(id,"r"),setLim')
    s = s.replace('rv=SRS.reviewer(h,{title:()=>d.name,cards:d.cards,ids:d.ids,newLim', 'rv=SRS.reviewer(h,{title:()=>d.name,cards:d.cards,ids:d.ids,optId:d.optId||d.id,newLim')
    s = s.replace('SRS.queues(d.cards(),{ids:d.ids,newLim:d.newLim', 'SRS.queues(d.cards(),{ids:d.ids,optId:d.optId||d.id,newLim:d.newLim')
    open(p, "w").write(s); print("repaso.js listo")

# ---------- estudio.js (solo en la app) ----------
s, p = rd("estudio.js")
if s is not None:
    s = s.replace('newLim:()=>cfg().nuevas,revLim:()=>cfg().repasos||200}})', 'optId:d.id,newLim:()=>SRS.lim(d.id,"n"),revLim:()=>SRS.lim(d.id,"r")}})')
    s = s.replace('newLim:()=>{const l=st.meta().lim;return l!=null?l:20},revLim:()=>st.meta().rlim||200,store:st});', 'newLim:()=>SRS.lim(id,"n"),revLim:()=>SRS.lim(id,"r"),store:st});')
    s = s.replace('rv=SRS.reviewer(box,{title:()=>d.name,cards:d.cards,ids:d.ids,newLim', 'rv=SRS.reviewer(box,{title:()=>d.name,cards:d.cards,ids:d.ids,optId:d.id,newLim')
    OPB = '<button class="srs-tb" type="button" data-srs-opt="*" data-srs-name="Todos los mazos" title="Opciones de estudio (como Anki)">${SRS.GEAR}<span class="tx"> Opciones</span></button>'
    st = '<button class="srs-tb" type="button" data-es="stats">Estadísticas</button>'
    if OPB not in s:
        s = s.replace(st, OPB + st)
    s = s.replace('<label class="gr-min">Tarjetas nuevas por día (cada materia) <select id="esNew"><option>0</option><option>5</option><option>10</option><option>20</option><option>30</option><option>50</option><option>100</option></select></label>',
        '<p class="es-help">Nuevas por día, repasos, pasos de aprendizaje, orden y lo demás, como en Anki y con la recomendación debajo de cada ajuste.</p><div class="btns"><button class="cbtn" type="button" data-es-opt>Opciones de estudio</button></div>')
    s = s.replace('    $("#esNew").value=String(cfg().nuevas);\n    $("#esNew").addEventListener(', '    if($("#esNew"))$("#esNew").value=String(cfg().nuevas);\n    if($("#esNew"))$("#esNew").addEventListener(')
    if "/*opc1*/" not in s:
        s = sub(s, "  /* interruptor en Configuración */", '''  /*opc1*/ /* Opciones de estudio como Anki (anki/srs.js): botón en Ajustes de Tarjetas y en Configuración; al cambiar, se redibuja */
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-es-opt]");if(!b)return;ev.preventDefault();loadSRS().then(S=>S&&S.openOptions("*","Todos los mazos"))});
  addEventListener("srs-opciones",()=>{const E=$("#estudio");if(E&&!E.hidden){DK=null;render();renderHero()}});
  /* interruptor en Configuración */''', "estudio opc")
        s = sub(s, '<input type="checkbox" id="ajLeal"><i></i></label>`;', '<input type="checkbox" id="ajLeal"><i></i></label>\n      <div class="aj-sw" style="cursor:default"><span><b>Opciones de tarjetas (como Anki)</b><small>Nuevas por día, repasos máximos, pasos, orden de nuevas y repasos, sanguijuelas y avanzado, con la recomendación de cada ajuste. Para todos los mazos o uno por uno.</small></span><button class="cbtn" type="button" data-es-opt>Abrir</button></div>`;', "ajustes")
    open(p, "w").write(s); print("estudio.js listo")
