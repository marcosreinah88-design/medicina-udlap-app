/* Carrera de Medicina · Estudio: tarjetas con repetición espaciada, modo examen, contador de estudio (Pomodoro)
   y notas rápidas por clase. También agrega a Calificaciones la calculadora "¿Cuánto necesito sacar?".
   Todo se guarda en este aparato (localStorage) y sync.js lo copia cifrado a tus otros aparatos.
   Las tarjetas y preguntas "de tus guías" salen de estudio-banco.json (lo arma tools-estudio/banco.js). */
(()=>{
  if(window.Estudio)return;
  /* ===== utilidades ===== */
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const J=(k,d)=>{try{const v=JSON.parse(get(k)||"null");return v==null?d:v}catch(e){return d}};
  const list=k=>{const v=J(k,null);return v&&Array.isArray(v.items)?v.items.filter(x=>x&&x.id!=null):[]};
  const saveList=(k,items,extra)=>set(k,JSON.stringify(Object.assign({},extra||{},{items})));
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const pad=n=>String(n).padStart(2,"0");
  const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const today=()=>ymd(new Date());
  const parseD=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
  const addD=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
  const diffD=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
  const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const nice=s=>{const d=parseD(s);return d.getDate()+" "+MES[d.getMonth()]};
  const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+pad(s%60)};
  const hm=m=>{m=Math.round(m);return m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+(m%60)+" min":"")};
  const pct=(a,b)=>b?Math.round(a/b*100):0;

  const K={cards:"carrera-tarjetas",prog:"carrera-repaso",qs:"carrera-preguntas",qprog:"carrera-preguntas-prog",sims:"carrera-simulacros",time:"carrera-estudio-tiempo",notes:"carrera-notas",parc:"carrera-parciales",cfg:"carrera-estudio-ajustes",tab:"carrera-fold-estudio-tab"};
  const POMO="__medsync_pomo"; /* contador en marcha: solo en este aparato */
  const cfg=()=>{const c=Object.assign({nuevas:20,repasos:200,foco:25,descanso:5},J(K.cfg,{}));c.foco=+c.foco||25;c.descanso=+c.descanso||5;return c};

  /* ===== materias ===== */
  const CUR=()=>typeof CURSO!=="undefined"?CURSO.materias.map(m=>m.n):[];
  const GUIDES=()=>typeof G!=="undefined"?G:[];
  let BANK=null,bankP=null;
  /*dep1*/ /* depuración de Estudio normal: estudio-depuracion.json retira, corrige y enriquece tarjetas del banco (ids = almacén|llave como en srs.js) */
  function depurar(D){
    const R=new Set(D.r||[]),E=D.e||{},A=D.a||{},h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x.toString(36)};
    const seen=new Map(),keep=[],U=Object.assign({},D.m||{},depDec());/*dep2*//*dep3*/
    for(const c of BANK.c){
      const an=c.src==="anki"&&String(c.gid).startsWith("anki-");
      let id=an?c.gid.slice(5)+"|"+h(c.f+"|"+c.b):"repaso|"+c.id;
      const n=(seen.get(id)||0)+1;seen.set(id,n);if(n>1)id+="#"+n;
      if(R.has(id))continue;
      const u=U[id];if(u&&u.s==="retirar")continue;
      const e=E[id],a=A[id];
      if(e||a){if(an)c.k0=h(c.f+"|"+c.b);/* el avance sigue ligado al texto original */
        if(e&&e[0])c.f=e[0];if(e&&e[1])c.b=e[1];if(a&&a.length)c.b+=" · "+a.join(" · ");c.dep=1}
      if(u&&(u.s==="aplicar"||u.s==="editar")&&Array.isArray(u.e)){if(an&&!c.k0)c.k0=h(c.f+"|"+c.b);if(u.e[0])c.f=String(u.e[0]);if(u.e[1])c.b=String(u.e[1]);c.dep=1}
      keep.push(c)}
    BANK.depN=BANK.c.length-keep.length;BANK.c=keep;
  }
  /* tus decisiones de la «Revisión manual» (depuracion.js); al cambiar una, el banco se vuelve a armar */
  const depDec=()=>{const v=J("carrera-depuracion-dec",null);return v&&v.d&&typeof v.d==="object"?v.d:{}};
  window.__depLive=1;addEventListener("depuracion-dec",()=>{if(!BANK)return;BANK=null;bankP=null;DK=null;try{SIX=null}catch(_){}
    loadBank().then(()=>{if(!$("#estudio").hidden&&tab!=="depuracion")render()})});
  function loadBank(){
    if(BANK)return Promise.resolve(BANK);
    if(!bankP)bankP=fetch("estudio-banco.json",{cache:"force-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(b=>{
      const g=b&&Array.isArray(b.g)?b.g:[];
      BANK={g,c:(b&&b.c||[]).map(x=>({id:x[0],mat:(g[x[1]]||[])[1]||"",gid:(g[x[1]]||[])[0]||"",t:x[2],f:x[3],b:x[4],src:x[5]==="a"?"anki":"guia"})),
        q:(b&&b.q||[]).map(x=>({id:x[0],mat:(g[x[1]]||[])[1]||"",gid:(g[x[1]]||[])[0]||"",t:x[2],q:x[3],o:x[4],a:x[5],e:x[6],src:x[7]==="a"?"anki":"guia"}))};
      /* guías que no traen tarjetas (solo preguntas): sus preguntas también sirven como tarjetas */
      const withCards=new Set(BANK.c.map(c=>c.gid));
      BANK.q.filter(q=>!withCards.has(q.gid)).forEach(q=>BANK.c.push({id:"x"+q.id,mat:q.mat,gid:q.gid,t:q.t,f:q.q,b:q.o[q.a]+(q.e?" · "+q.e:""),src:"guia"}));
      return fetch("estudio-depuracion.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(D=>{if(D)depurar(D);return BANK})});
    return bankP;
  }
  const myCards=()=>list(K.cards).filter(x=>x.f&&x.b);
  const myQs=()=>list(K.qs).filter(x=>x.q&&Array.isArray(x.o)&&x.o.length>1);
  const allCards=()=>(BANK?BANK.c:[]).concat(myCards());
  const allQs=()=>(BANK?BANK.q:[]).concat(myQs());
  function materias(){
    const s=new Map();const add=m=>{m=String(m||"").trim();if(m&&!s.has(norm(m)))s.set(norm(m),m)};
    CUR().forEach(add);(BANK?BANK.g.map(g=>g[1]):[]).forEach(add);myCards().forEach(x=>add(x.mat));myQs().forEach(x=>add(x.mat));
    list("carrera-horario").forEach(x=>add(x.mat));
    return [...s.values()];
  }
  const sameMat=(a,b)=>!b||norm(a)===norm(b);
  /* examen del calendario → materia (por la guía que le pusiste o por el nombre) */
  function examMat(e){
    if(e.guide){const g=GUIDES().find(x=>x.id===e.guide);if(g){const b=BANK&&BANK.g.find(x=>x[0]===g.id);return b?b[1]:g.area}}
    const n=norm(e.name);return materias().filter(m=>n.includes(norm(m))).sort((a,b)=>b.length-a.length)[0]||"";
  }
  const upcoming=()=>{const t=today();const c=J("carrera-calendario",{});return (Array.isArray(c.exams)?c.exams:[]).filter(e=>e&&e.date>=t&&e.name).sort((a,b)=>a.date.localeCompare(b.date))};

  /* ===== tarjetas: el mismo programador estilo Anki que las guías (anki/srs.js) =====
     Las tarjetas "de tu Anki" comparten avance con el botón "Tus tarjetas de Anki" de cada guía (carrera-anki-<mazo>);
     las de tus guías y las tuyas siguen en carrera-repaso. Historial y estadísticas: carrera-srs-log / carrera-srs-dias. */
  let srsP=null;
  const loadSRS=()=>window.SRS?Promise.resolve(window.SRS):srsP||(srsP=new Promise(ok=>{const s=document.createElement("script");s.src="anki/srs.js";s.onload=()=>ok(window.SRS||null);s.onerror=()=>ok(null);document.head.appendChild(s)}));
  let DK=null,DKsig="";
  function decks(){/* un mazo por materia, como en la pantalla principal de Anki */
    if(!window.SRS||!BANK)return [];
    const sig=BANK.c.length+":"+myCards().length+":"+myCards().map(c=>c.id).join(",").length;if(DK&&DKsig===sig)return DK;
    const R=SRS.repasoStore(),by=new Map(),semOf=new Map(),gname=new Map();
    BANK.g.forEach(g=>{gname.set(g[0],g[1]);const k=norm(g[1]);semOf.set(k,Math.min(semOf.has(k)?semOf.get(k):99,g[2]||99))});
    const mine=myCards().map(c=>Object.assign({src:"mia"},c));
    for(const c of mine.concat(BANK.c)){const key=norm(c.mat)||"sin materia";let d=by.get(key);
      if(!d){d={id:"m:"+key,name:c.mat||"Sin materia",list:[],ids:new Set()};by.set(key,d)}
      let x;
      if(c.src==="anki"&&String(c.gid).startsWith("anki-")){const M=c.gid.slice(5);x={k:c.k0||SRS.hash(c.f+"|"+c.b),st:SRS.deckStore(M),f:c.f,b:c.b,t:c.t,deck:M,dn:gname.get(c.gid)||c.mat}}
      else{const id=c.gid?"g-"+c.gid:"mia-"+key.replace(/ /g,"-");x={k:c.id,st:R,f:c.f,b:c.b,t:c.t,deck:id,dn:c.gid?(c.mat+" · guía"):(c.mat+" · tuyas")}}
      d.ids.add(x.deck);d.list.push(x)}
    DK=[...by.values()].map(d=>{const sem=semOf.has(norm(d.name))?semOf.get(norm(d.name)):99,ids=[...d.ids];
      return {id:d.id,name:d.name,sem,group:sem<99?sem+"º semestre":"Tus tarjetas",ids,cards:()=>d.list,total:d.list.length,states:()=>d.list.map(x=>x.st.get(x.k)),
        optId:d.id,newLim:()=>SRS.lim(d.id,"n"),revLim:()=>SRS.lim(d.id,"r")}})
      .sort((a,b)=>a.sem-b.sem||a.name.localeCompare(b.name,"es"));
    DKsig=sig;return DK;
  }
  const deckOf=m=>m?decks().find(d=>norm(d.name)===norm(m)):null;
  function setLim(o){const c=cfg();if(o.lim!=null)c.nuevas=o.lim;if(o.rlim!=null)c.repasos=o.rlim;set(K.cfg,JSON.stringify(c));const s=$("#esNew");if(s)s.value=String(c.nuevas)}
  function dueInfo(m){
    let due=0,nw=0,total=0,learned=0;
    for(const d of decks()){if(m&&norm(d.name)!==norm(m))continue;const k=SRS.deckCounts(d);due+=k.r+k.l;nw+=k.n;total+=k.total;
      for(const p of d.states())if(p&&!p.nw&&p.q===1&&p.i>=21)learned++}
    return {total,due,nw,learned,newLeft:nw};
  }

/*arte1*/
/* Dibujos propios por materia (48×48, línea + acento naranja). Fuente: tools-estudio/arte-materias.js;
   tools-estudio/arte.py los copia a site/estudio.js y tools-casos-examen/casos.js. Cada uno: [línea, acento]. */
const ARTE=(()=>{
  const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
  const A={
    corazon:["M24 41C11 32 6 25 6 17.5a8.5 8.5 0 0 1 18-3 8.5 8.5 0 0 1 18 3C42 25 37 32 24 41z","M9 25h8l3-6 5 11 3-5h11"],
    estomago:["M19 5v9c0 4-3 6-5 9-5 8-1 19 10 19 11 0 17-9 17-18 0-6-4-10-9-10-3 0-5 2-6 1V5","M17 32c5 3 11 2 15-3M20 25c3 2 7 1 9-2M13 36c-4 0-6 3-6 7"],
    cerebro:["M23 10c-2-4-9-4-10 1-5 0-7 5-5 9-3 4-1 9 3 10 0 5 5 8 9 6 1 2 2 2 3 2zM25 10c2-4 9-4 10 1 5 0 7 5 5 9 3 4 1 9-3 10 0 5-5 8-9 6-1 2-2 2-3 2z","M14 19c3-1 5 1 5 4M34 19c-3-1-5 1-5 4M15 30c2 1 4 0 5-3M33 30c-2 1-4 0-5-3"],
    neurona:[c(17,17,6)+"M13 13L7 8M11 18H4M14 22l-4 7M19 11l1-7M23 15l6-4","M21 21c7 4 6 13 14 15M35 36l7-2M35 36l6 6M35 36l-2 7"],
    mente:["M31 43v-6c6 0 8-2 8-7l4-2-5-8C37 11 31 5 22 5 13 5 6 12 6 21c0 7 5 10 5 15v7","M23 30v-5M23 25c-5-1-7-5-5-8 2-4 9-4 10 1 1 4-3 5-5 7zM15 12"],
    pulmones:["M20 15C14 14 7 26 7 37c0 5 4 5 7 4 4-1 6-3 6-7zM28 15c6-1 13 11 13 22 0 5-4 5-7 4-4-1-6-3-6-7zM24 5v15","M24 20l-7 8M24 20l7 8M17 28v6M31 28v6"],
    rinon:["M20 7C10 7 6 15 6 24s4 17 13 17c6 0 7-5 5-9-2-3-2-6 0-9 3-5 4-16-4-16z","M22 27h8c5 0 7 4 7 8v8M13 16c3 1 4 4 3 7M13 32c1-2 3-3 5-3"],
    ojo:["M4 24c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13S10 33 4 24z"+c(24,24,8),c(24,24,3)],
    oido:["M13 20c0-8 5-14 12-14s13 5 13 13c0 8-7 9-9 15-1 5-4 8-9 8s-7-4-7-8","M19 21c0-5 2-8 6-8s7 3 7 7c0 5-6 5-6 9M19 21c3 0 4 2 3 5"],
    piel:["M5 17c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0v24H5zM5 28c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0","M29 5c-5 9 1 16-3 28"+c(25,35,2)+c(13,35,1.5)+c(36,36,1.5)],
    sangre:["M24 5c8 10 13 16 13 24a13 13 0 0 1-26 0c0-8 5-14 13-24z","M17 29a7 7 0 0 0 7 7"],
    anticuerpo:["M20 43V27L9 14M28 43V27l11-13M24 24v0","M14 10l11 13M34 10L23 23M5 12l8-6M43 12l-8-6M20 34h8"],
    virus:[c(24,24,11)+"M24 13V6M24 42v-7M13 24H6M42 24h-7M16 16l-5-5M37 37l-5-5M32 16l5-5M11 37l5-5",c(20,21,2.5)+c(28,26,3)+c(21,29,1.2)],
    bacteria:["M11 29L29 11a8 8 0 0 1 11 11L22 40A8 8 0 0 1 11 29z","M9 38c-4 0-3 4-6 4M39 10c0-4 4-3 4-6M18 27l4 4M24 21l4 4M30 15l4 4"],
    microscopio:["M17 8l8-3 8 19-8 3zM10 43h28M18 36h12M31 20c9 3 10 17 2 23","M10 32h15M19 13l8-3"],
    adn:["M14 4c0 15 20 15 20 28v12M34 4c0 15-20 15-20 28v12","M16 9h16M20 16h8M20 28h8M15 35h18M14 41h20"],
    utero:["M13 11c2 5 5 6 7 8v9c0 5 2 9 4 15 2-6 4-10 4-15v-9c2-2 5-3 7-8-5 3-17 3-22 0zM13 11c-5-3-9 1-9 7M35 11c5-3 9 1 9 7",c(6,23,3)+c(42,23,3)+"M24 20v9"],
    matraz:["M18 5h12M20 5v13L8 37c-2 3 0 6 4 6h24c4 0 6-3 4-6L28 18V5","M14 30h20"+c(20,36,1.5)+c(28,37,2)+c(24,25,1.2)],
    craneo:["M24 5C13 5 7 12 7 21c0 6 3 8 5 10l1 6h22l1-6c2-2 5-4 5-10 0-9-6-16-17-16zM16 37v6h16v-6M21.5 37v6M26.5 37v6",c(17,22,4)+c(31,22,4)+"M24 27l-2 4h4z"],
    hueso:["M15 28l13-13c-2-5 1-10 6-10 3 0 4 3 4 5 3 0 6 1 6 4 0 5-5 8-10 6L21 33c2 5-1 10-6 10-3 0-4-3-4-5-3 0-6-1-6-4 0-5 5-8 10-6z","M22 22l4 4"],
    celula:[c(24,24,19)+"M31 33c4-3 7-1 6 1s-5 3-7 2M30 11l5 4M11 33l4 3",c(20,22,7)+c(21,21,2)],
    monitor:["M5 8h38v26H5zM16 42h16M24 34v8","M9 23h8l3-8 5 14 3-6h11"],
    cuerpo:[c(24,10,6)+"M9 43V31c0-7 5-11 15-11s15 4 15 11v12","M24 39c-6-4-7-6-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 2-1 4-7 8z"],
    hoja:["M10 38C6 20 18 7 41 7c1 22-11 34-31 31z","M6 43C12 31 20 23 31 17M18 30v-9M18 30h10"],
    capsula:["M9 27L27 9a8.5 8.5 0 0 1 12 12L21 39A8.5 8.5 0 0 1 9 27z","M18 18l12 12M31 13c2 0 4 2 4 4"],
    estetoscopio:["M12 6H8v12c0 6 4 10 10 10s10-4 10-10V6h-4M18 28v6c0 5 4 9 9 9s9-4 9-9v-6",c(36,23,5)+c(36,23,1.2)],
    birrete:["M3 18l21-10 21 10-21 10zM12 23v11c7 6 17 6 24 0V23","M45 18v13M45 31l-2 5h4z"],
    manzana:["M24 15c-4-5-17-4-17 9 0 11 7 19 12 19 2 0 3-1 5-1s3 1 5 1c5 0 12-8 12-19 0-13-13-14-17-9z","M24 14c0-5 3-9 9-10 0 5-3 9-9 10zM13 25c0-3 2-6 5-6"],
    bisturi:["M5 43c4-9 10-16 18-22l5 5C22 34 15 40 5 43zM23 21L38 6c3-2 6 1 4 4L28 26","M26 18l5 5M31 13l4 4"],
    balanza:["M24 6v35M14 42h20M8 13h32","M9 13L3 27h12zM39 13l-6 14h12zM3 27c1 6 11 6 12 0M33 27c1 6 11 6 12 0"],
    expediente:["M10 10h28v33H10zM18 5h12v8H18z","M15 27h5l3-6 4 11 2-5h4M16 37h16"],
    radiografia:["M6 5h36v38H6zM24 11v26","M24 16c-5-3-12-1-12 3M24 16c5-3 12-1 12 3M24 23c-6-3-13-1-13 3M24 23c6-3 13-1 13 3M24 30c-6-3-12-1-12 3M24 30c6-3 12-1 12 3"],
    comunidad:[c(24,12,5)+c(9,19,4)+c(39,19,4)+"M14 42V30c0-5 4-8 10-8s10 3 10 8v12M4 40v-8c0-4 3-5 6-5M44 40v-8c0-4-3-5-6-5","M24 28v8M20 32h8"],
    escudo:["M24 4l17 6v13c0 10-7 16-17 21C14 39 7 33 7 23V10z","M24 15v16M16 23h16"],
    tiroides:["M24 27c-3-1-4-5-5-12-1-6-9-6-11 2-2 10 1 21 8 21 5 0 4-6 8-6s3 6 8 6c7 0 10-11 8-21-2-8-10-8-11-2-1 7-2 11-5 12z","M19 5v5M29 5v5M24 5v14"],
    bebe:[c(24,26,17)+"M24 9c-3-5 5-7 5-3",c(18,24,1.5)+c(30,24,1.5)+"M17 32c4 4 10 4 14 0"],
    grafica:["M6 6v36h37","M12 33l8-10 7 5 13-17M33 11h7v7"],
    jeringa:["M30 10l8 8L19 37l-9 1 1-9zM34 14l6-6M35 3l10 10M10 38l-6 6","M17 23l4 4M22 18l4 4M27 13l4 4"],
    diana:[c(22,26,18)+c(22,26,10),c(22,26,2.5)+"M23 25L42 6M35 6v7h7"],
    imagen:["M5 9h38v30H5zM5 32l11-10 9 8 6-5 12 9",c(32,17,3.5)],
    libro:["M24 12C18 7 11 7 5 9v30c6-2 13-2 19 3 6-5 13-5 19-3V9c-6-2-13-2-19 3zM24 12v30","M10 17c3-1 6 0 9 1M10 24c3-1 6 0 9 1M29 18c3-1 6-2 9-1M29 25c3-1 6-2 9-1"]
  };
  const R=[["enarm|residencia|mir|usmle","diana"],["conocimientos basicos","birrete"],["casos","expediente"],["campos|propede|medicina interna","estetoscopio"],["bioetica|etica","balanza"],
    ["urgenc","escudo"],["simulacion","jeringa"],["imagen|radio","radiografia"],["cardio","corazon"],["gastro|digest","estomago"],["neurolog","neurona"],["psiq|mental","mente"],["neumo|respira","pulmones"],["nefro|urolog|renal","rinon"],
    ["oftalmo","ojo"],["otorrino","oido"],["derma","piel"],["hemato|onco","sangre"],["inmuno","anticuerpo"],["microbio|parasito","virus"],["infecto","bacteria"],["histo","microscopio"],["embrio|genet","adn"],
    ["gineco|obste","utero"],["bioquim","matraz"],["anatomofis","cuerpo"],["fisiolog","monitor"],["anatom","craneo"],["reuma|trauma|orto|musculo","hueso"],["celular","celula"],["ecosof","hoja"],["farma|toxico","capsula"],
    ["nutri","manzana"],["cirug|quirur","bisturi"],["bioestad","grafica"],["salud publ|epidem","comunidad"],["endocri","tiroides"],["pediat","bebe"],["neuro","cerebro"]].map(([r,k])=>[new RegExp(r),k]);
  const N=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const clave=s=>{if(A[s])return s;const n=N(s),x=R.find(r=>r[0].test(n));return x?x[1]:"libro"};
  const T=Object.keys(A);
  return {claves:T,tono:s=>T.indexOf(clave(s))%4,/* cuatro tonos sobrios: verde, petróleo, olivo y terracota */
    svg:s=>{const [l,a]=A[clave(s)];return `<svg class="am" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="am-l" d="${l}"/><path class="am-a" d="${a}"/></svg>`}};
})();
/*/arte1*/
  /* placa con el dibujo de la materia */
  const placa=(m,x)=>`<span class="es-pl t${ARTE.tono(m)}${x?" "+x:""}">${ARTE.svg(m)}</span>`;

  /* ===== estilos ===== */
  const css=`
#estudio .es-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px}
#estudio .es-tab{border:1.5px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:9px 16px;font:800 .9rem var(--f-display);cursor:pointer;display:inline-flex;gap:7px;align-items:center}
#estudio .es-tab svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#estudio .es-tab[aria-selected="true"]{background:var(--green);border-color:var(--green);color:#fff}
#estudio .es-chip{flex:none;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font:600 .82rem var(--f-display);cursor:pointer;white-space:nowrap}
#estudio .es-chip[aria-pressed="true"]{background:var(--orange);border-color:var(--orange);color:#fff}
#estudio .es-pane[hidden]{display:none}
#estudio .es-modo{display:flex;gap:6px;margin:0 0 12px;padding:4px;border-radius:14px;background:color-mix(in srgb,var(--line) 55%,transparent)}
#estudio .es-modo button{flex:1;border:0;background:transparent;color:var(--ink);font:800 .88rem var(--f-display);padding:10px 8px;border-radius:10px;cursor:pointer}
#estudio .es-modo button[aria-pressed="true"]{background:var(--paper);color:var(--go);box-shadow:0 1px 3px rgba(0,0,0,.15)}
#estudio .es-modo{order:-3!important}
#estudio .es-steps{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px 2px}
#estudio .es-steps button{flex:1 1 70px;border:1.5px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:7px 10px;font:800 .82rem var(--f-display);cursor:pointer}
#estudio .es-steps button[aria-pressed="true"]{background:var(--orange);border-color:var(--orange);color:#fff}
#estudio .es-akkey{padding:18px;display:grid;gap:10px}#estudio .es-akkey input{font:inherit;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
#estudio .es-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#estudio .es-srsbox{padding:0;overflow:hidden}#estudio .es-srsbox>.srs{min-height:460px}#estudio .es-srsbox>h3,#estudio .es-srsbox>p{padding:0 18px}#estudio .es-srsbox>h3{padding-top:16px}
#estudio .es-stat{display:flex;gap:18px;flex-wrap:wrap;margin:2px 0 14px}#estudio .es-stat div b{display:block;font:900 1.6rem/1 var(--f-display)}#estudio .es-stat div span{font-size:.78rem;color:var(--muted)}
#estudio .es-card{border:1.5px solid var(--line);border-radius:16px;padding:22px 20px;min-height:190px;display:flex;flex-direction:column;gap:12px;background:var(--bg)}
#estudio .es-card .es-meta{font:600 .72rem var(--f-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
#estudio .es-card .es-f{font:700 1.18rem/1.4 var(--f-display)}
#estudio .es-card .es-b{font-size:1rem;line-height:1.5;border-top:1.5px dashed var(--line);padding-top:12px}
#estudio .es-grades{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
#estudio .es-grades button{border:0;border-radius:12px;padding:10px 6px;font:800 .88rem var(--f-display);cursor:pointer;color:#fff}
#estudio .es-grades small{display:block;font:600 .7rem var(--f-mono);opacity:.85;margin-top:2px}
#estudio .es-grades .g0{background:#c0392b}#estudio .es-grades .g1{background:#c9a24a}#estudio .es-grades .g2{background:var(--green-3)}#estudio .es-grades .g3{background:#2f6fc1}
#estudio .cbtn.sec{background:transparent;color:var(--ink);border:1.5px solid var(--line)}
#estudio .cbtn:disabled{opacity:.5;cursor:default}
#estudio .es-q{font:700 1.08rem/1.45 var(--f-display);margin:6px 0 14px}
#estudio .es-opts{display:grid;gap:8px}
#estudio .es-opt{text-align:left;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;padding:11px 14px;font:500 .95rem/1.4 var(--f-display);cursor:pointer;display:flex;gap:10px}
#estudio .es-opt i{font-style:normal;font-weight:800;color:var(--muted)}
#estudio .es-opt.sel{border-color:var(--orange);box-shadow:0 0 0 2px color-mix(in srgb,var(--orange) 30%,transparent)}
#estudio .es-opt.ok{border-color:#1f9d6b;background:color-mix(in srgb,#1f9d6b 14%,var(--bg))}
#estudio .es-opt.ko{border-color:#c0392b;background:color-mix(in srgb,#c0392b 12%,var(--bg))}
#estudio .es-exp{font-size:.9rem;line-height:1.5;color:var(--muted);margin:10px 0 0}
#estudio .es-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;font:700 .85rem var(--f-mono)}
#estudio .es-clock{background:var(--green);color:#fff;border-radius:999px;padding:4px 12px}#estudio .es-clock.low{background:#c0392b}
#estudio .es-bar{height:6px;background:var(--line);border-radius:9px;overflow:hidden;margin:4px 0 14px}#estudio .es-bar i{display:block;height:100%;background:var(--orange)}
#estudio .es-bars{display:grid;gap:9px}#estudio .es-bars div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;font-size:.86rem}
#estudio .es-bars em{grid-column:1/-1;height:8px;border-radius:9px;background:var(--line);overflow:hidden;font-style:normal}#estudio .es-bars em i{display:block;height:100%;border-radius:9px}
#estudio .es-big{font:900 clamp(2.4rem,6vw,3.6rem)/1 var(--f-display);text-align:center;margin:8px 0}
#estudio .es-res li{margin:10px 0;line-height:1.45}#estudio .es-res small{display:block;color:var(--muted)}
#estudio .es-ring{position:relative;width:min(260px,70vw);aspect-ratio:1;margin:6px auto 12px}
#estudio .es-ring svg{width:100%;height:100%;transform:rotate(-90deg)}#estudio .es-ring circle{fill:none;stroke-width:9}
#estudio .es-ring .bg{stroke:var(--line)}#estudio .es-ring .fg{stroke:var(--orange);stroke-linecap:round;transition:stroke-dashoffset .9s linear}
#estudio .es-ring.brk .fg{stroke:var(--green-3)}
#estudio .es-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
#estudio .es-ring b{font:900 clamp(2.6rem,9vw,3.6rem)/1 var(--f-display);font-variant-numeric:tabular-nums}#estudio .es-ring span{font-size:.85rem;color:var(--muted);margin-top:6px}
#estudio .es-presets{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}
#estudio .es-note{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--bg)}
#estudio .es-note summary{cursor:pointer;display:flex;gap:8px;align-items:baseline;list-style:none}#estudio .es-note summary b{flex:1;min-width:0}
#estudio .es-note summary small{color:var(--muted);font:600 .72rem var(--f-mono);white-space:nowrap}
#estudio .es-note .es-x{white-space:pre-wrap;line-height:1.5;margin:10px 0;font-size:.94rem}
#estudio .es-ok{color:#1f9d6b;font-weight:700}#estudio .es-mut{color:var(--muted)}
#estudio .es-mine{max-height:280px;overflow:auto;margin-top:8px}#estudio .es-mine div{display:flex;gap:8px;align-items:flex-start;border-top:1px solid var(--line);padding:7px 0;font-size:.86rem}#estudio .es-mine div span{flex:1;min-width:0}
#estudio textarea.es-ta{min-height:180px;resize:vertical;font:500 .95rem/1.5 var(--f-display)}
#estudio .es-h4{font:800 .95rem var(--f-display);margin:16px 0 8px}
#estudio .es-help{font-size:.82rem;color:var(--muted);line-height:1.45;margin:4px 0 10px}
#esPill{position:fixed;z-index:9989;left:calc(14px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;align-items:center;border:0;border-radius:999px;padding:9px 14px;background:var(--orange);color:#fff;font:800 .85rem var(--f-display);box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer;font-variant-numeric:tabular-nums}
#esPill.brk{background:var(--green-3)}#esPill[hidden]{display:none}
#gpCalc table{width:100%;border-collapse:collapse;font-size:.88rem}#gpCalc th{text-align:left;font:600 .7rem var(--f-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:4px 4px}
#gpCalc td{padding:3px 4px}#gpCalc td input{width:100%;min-width:0;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;padding:7px 8px;font:500 .9rem var(--f-display)}
#gpCalc td:nth-child(2),#gpCalc td:nth-child(3){width:78px}#gpCalc td:last-child{width:28px}
#gpCalc .gp-x{border:0;background:transparent;color:var(--muted);font-size:1.1rem;cursor:pointer}
#gpCalc .gp-out{margin-top:10px;font-size:.95rem;line-height:1.5}#gpCalc .gp-out b{color:var(--orange)}
#estudio .cal-main .ccard{order:-1!important}#estudio .cal-side .ccard{order:1!important}
@media (max-width:560px){#estudio .es-grades{grid-template-columns:repeat(2,1fr)}#esBtn span{display:none}}
`;
  const ICO={
    book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7"/></svg>',
    cards:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>',
    exam:'<svg viewBox="0 0 24 24"><path d="M9 4h6v3H9z"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M8 13l2.5 2.5L16 10"/></svg>',
    timer:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
    stats:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    note:'<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'};

  /* ===== vista ===== */
  const TABS=[["tarjetas","Tarjetas",ICO.cards],["examen","Modo examen",ICO.exam],["contador","Contador",ICO.timer],["notas","Notas",ICO.note],["stats","Estadísticas",ICO.stats],["depuracion","Depuración",'<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>'],["repetidas","Repetidas",'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/></svg>']];/*rep1*/
  /* a la vista van las cuatro de diario; las de consulta y mantenimiento viven en «Más» */
  const EN_MAS=["stats","depuracion","repetidas"],NOM={examen:"Examen",depuracion:"Tarjetas depuradas",repetidas:"Tarjetas repetidas"};
  const DESC={stats:"Tu avance en gráficas",depuracion:"Qué se quitó o corrigió",repetidas:"Las que están en dos mazos"};
  const ICO_MAS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
  const pest=([k,l,i],mas)=>`<button class="es-tab" type="button" role="tab" data-tab="${k}" aria-selected="false">${i}<span>${NOM[k]||l}${mas?`<small>${DESC[k]}</small>`:""}</span></button>`;
  const html=`<div class="cal" id="estudio" hidden role="dialog" aria-modal="true" aria-labelledby="esTtl">
  <div class="vbar gut"><a class="vbtn" href="#" id="esBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a>
    <div class="ttl" id="esTtl">${ICO.book}Estudio</div></div>
  <div class="cal-body gut"><div class="in">
    <div class="es-tabs"><div class="es-tabl" role="tablist" aria-label="Secciones de Estudio">${TABS.filter(t=>!EN_MAS.includes(t[0])).map(t=>pest(t)).join("")}</div>
      <button class="es-tab es-masb" type="button" id="esMas" aria-haspopup="true" aria-expanded="false" aria-controls="esMasM">${ICO_MAS}<span>Más</span></button>
      <div class="es-masm" id="esMasM" hidden>${TABS.filter(t=>EN_MAS.includes(t[0])).map(t=>pest(t,1)).join("")}</div></div>
    <div class="es-pane" data-pane="tarjetas">
      <section class="es-hoy" id="esHero"></section>
      <div class="es-modo" id="esModo" role="group" aria-label="Qué mazo estudiar"></div><section class="es-srsbox" id="esCards"></section>
      <div class="es-util">
      <details class="ccard udet fold" data-fold="es-addc"><summary><h3>Nueva tarjeta</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
        <form class="cform" id="esCForm" autocomplete="off">
          <div class="row2"><label>Materia<input class="es-matin" list="esMatList" maxlength="80" required></label><label>Tema <span class="h">opcional</span><input id="esCTema" maxlength="80"></label></div>
          <label>Frente (pregunta)<textarea id="esCF" rows="2" maxlength="600" required></textarea></label>
          <label>Reverso (respuesta)<textarea id="esCB" rows="3" maxlength="1200" required></textarea></label>
          <div class="btns"><button class="cbtn" type="submit">Guardar tarjeta</button></div></form>
        <div class="es-dupbox" id="esDup" aria-live="polite" hidden></div>
        <div class="es-mine" id="esMineC"></div></details>
      <details class="ccard udet fold" data-fold="es-ia"><summary><h3>Crear con IA</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
        <p class="es-help">Gemini (gratis, con la clave del Asistente del Calendario) te hace tarjetas y preguntas tipo ENARM de un tema. Si pegas tus apuntes o un fragmento del CTO, las saca de ahí.</p>
        <form class="cform" id="esIA" autocomplete="off">
          <div class="row2"><label>Materia<input class="es-matin" list="esMatList" maxlength="80" required></label><label>Tema<input id="esIATema" maxlength="120" placeholder="Ej. Esquizofrenia" required></label></div>
          <label>Texto base <span class="h">opcional: apuntes o CTO</span><textarea id="esIATxt" rows="3" maxlength="20000"></textarea></label>
          <div class="row2"><label>Tarjetas<select id="esIANc"><option>0</option><option>10</option><option selected>15</option><option>25</option></select></label><label>Preguntas<select id="esIANq"><option>0</option><option selected>10</option><option>20</option></select></label></div>
          <p class="cerr" id="esIAErr" hidden></p><div class="btns"><button class="cbtn" type="submit">Crear</button></div></form>
          <div class="es-dupbox" id="esIADup" aria-live="polite" hidden></div></details>
      <button class="ccard es-ub" type="button" data-es-opt>Opciones</button>
    </div></div>
    <div class="es-pane" data-pane="examen" hidden><section id="esExam"></section>
      <div class="es-util es-util1"><section class="ccard" id="esExStats" hidden></section>
      <details class="ccard udet fold" data-fold="es-addq"><summary><h3>Agregar pregunta</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
        <form class="cform" id="esQForm" autocomplete="off">
          <div class="row2"><label>Materia<input class="es-matin" list="esMatList" maxlength="80" required></label><label>Tema <span class="h">opcional</span><input id="esQTema" maxlength="80"></label></div>
          <label>Pregunta<textarea id="esQQ" rows="3" maxlength="1200" required></textarea></label>
          <label>Opciones <span class="h">una por renglón; pon * al inicio de la correcta</span><textarea id="esQO" rows="4" maxlength="1600" placeholder="Haloperidol&#10;*Clozapina&#10;Risperidona&#10;Litio" required></textarea></label>
          <label>Explicación <span class="h">opcional</span><textarea id="esQE" rows="2" maxlength="1200"></textarea></label>
          <p class="cerr" id="esQErr" hidden></p><div class="btns"><button class="cbtn" type="submit">Guardar pregunta</button></div></form>
        <div class="es-mine" id="esMineQ"></div></details></div></div>
    <div class="es-pane" data-pane="depuracion" hidden><section class="ccard" id="esDep"></section></div>
    <div class="es-pane" data-pane="repetidas" hidden><section class="ccard" id="esRep"></section></div>
    <div class="es-pane" data-pane="stats" hidden><section class="ccard es-srsbox" id="esStats"></section><p class="es-ver"><button class="cbtn sec" type="button" id="esStMas">Ver todas las gráficas</button></p></div>
    <div class="es-pane" data-pane="contador" hidden><div class="es-dos"><section class="ccard" id="esPomo"></section><section class="ccard" id="esTime" hidden></section></div></div>
    <div class="es-pane" data-pane="notas" hidden><section class="ccard" id="esNForm" hidden></section><section id="esNotes"></section></div>
    <datalist id="esMatList"></datalist>
  </div></div></div>`;

  let tab="tarjetas",mat="",ready=false,lastY=0;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  function mount(){
    if(ready)return;ready=true;
    const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
    document.body.insertAdjacentHTML("beforeend",html+`<button id="esPill" type="button" hidden></button>`);
    const t=get(K.tab);if(TABS.some(x=>x[0]===t))tab=t;
    $("#esBack").addEventListener("click",ev=>{ev.preventDefault();goHome()});
    $$("#estudio .es-tab[data-tab]").forEach(b=>b.addEventListener("click",()=>{mas(false);tab=b.dataset.tab;set(K.tab,tab);render()}));
    $("#esMas").addEventListener("click",()=>mas($("#esMasM").hidden));
    document.addEventListener("click",ev=>{if(!$("#esMasM").hidden&&!ev.target.closest("#esMas,#esMasM"))mas(false)});
    $("#estudio").addEventListener("change",ev=>{if(ev.target.matches("[data-matsel]")){mat=ev.target.value;render()}});
    $("#esHero").addEventListener("click",ev=>{const b=ev.target.closest("[data-ir]");if(!b)return;const d=decks().find(x=>x.id===b.dataset.ir);if(d){mat=d.name;render();if(rv)rv.study();$("#estudio .cal-body").scrollTop=0}});
    $("#esStMas").addEventListener("click",()=>{const v=$("#esStats").classList.toggle("todo");$("#esStMas").textContent=v?"Ver menos":"Ver todas las gráficas"});
    $$("#estudio details.fold").forEach(d=>{const k="carrera-fold-"+d.dataset.fold,v=get(k);if(v!=null)d.open=v==="1";d.addEventListener("toggle",()=>set(k,d.open?"1":"0"))});
    $("#esPill").addEventListener("click",()=>{tab="contador";set(K.tab,tab);location.hash="estudio";render()});
    bindCards();bindExam();bindPomo();bindNotes();
    document.addEventListener("keydown",onKey);
    addEventListener("storage",ev=>{if(ev.key&&ev.key.startsWith("carrera-")&&!$("#estudio").hidden&&!exam){if(window.SRS)SRS.reloadAll();render()}});
    tickPomo();setInterval(tickPomo,1000);
  }
  /* el botón «AnKing» de la portada abre Estudio en Modo AnKing (así se regresa a la portada) */
  document.addEventListener("click",ev=>{
    const a=ev.target.closest&&ev.target.closest("#akBtn");if(!a||ev.button||ev.metaKey||ev.ctrlKey)return;
    ev.preventDefault();ev.stopImmediatePropagation();window.__fromHome=null;
    anking();
  },true);
  /* cualquier entrada a AnKing (portada, Otros materiales, semestres) abre Estudio en Modo AnKing: ya no hay página aparte */
  function anking(){
    modo="anking";set(KM,"anking");akSel=null;tab="tarjetas";set(K.tab,tab);window.__fromHome=null;
    if(ready){if(rv){rv.destroy();rv=null}rvKey=null;$("#esCards").innerHTML=""}
    if(location.hash==="#estudio")render();else location.hash="estudio";
  }
  function mas(v){const m=$("#esMasM"),b=$("#esMas");m.hidden=!v;b.setAttribute("aria-expanded",String(v))}
  /* repasando o en examen: solo se ve eso */
  function foco(){$("#esModo").hidden=!!rv;$("#estudio").classList.toggle("es-foco",tab==="tarjetas"?!!rv:tab==="examen"&&!!exam)}
  const goHome=()=>{if(typeof go==="function")go("");else location.hash=""};
  function open(){
    mount();if(!$("#estudio").hidden)return;
    lastY=window.scrollY;
    mat="";/* siempre abre en Todas las materias */
    $("#estudio").hidden=false;document.documentElement.style.overflow="hidden";document.title="Estudio · Carrera de Medicina";
    render();Promise.all([loadBank(),loadSRS()]).then(()=>render());
  }
  function close(){
    if(!ready||$("#estudio").hidden)return;$("#estudio").hidden=true;document.documentElement.style.overflow="";document.title="Carrera de Medicina";
    requestAnimationFrame(()=>window.scrollTo(0,lastY));tickPomo();
  }
  function onKey(ev){
    if($("#estudio").hidden)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName);
    if(ev.key==="Escape"&&!$("#esMasM").hidden){mas(false);$("#esMas").focus();return}
    if(ev.key==="Escape"&&!typing&&!document.querySelector("#estudio .srs-menu")){goHome();return}
    if(typing||ev.metaKey||ev.ctrlKey||ev.altKey)return;/* Cmd+C, Cmd+A… no marcan opciones */
    if(tab==="examen"&&exam&&!exam.done&&/^[1-5a-e]$/i.test(ev.key)){const i=/\d/.test(ev.key)?+ev.key-1:ev.key.toLowerCase().charCodeAt(0)-97;pick(i)}
  }

  function render(){
    if(!ready||$("#estudio").hidden)return;
    CT=null;
    $$("#estudio .es-tab[data-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===tab)));
    $("#esMas").classList.toggle("on",EN_MAS.includes(tab));
    $$("#estudio .es-pane").forEach(p=>p.hidden=p.dataset.pane!==tab);
    const ms=materias();
    $("#esMatList").innerHTML=ms.map(m=>`<option value="${esc(m)}">`).join("");
    $$("#estudio .es-matin").forEach(i=>{if(!i.value&&mat)i.value=mat});
    if(modo==="leal"&&!lealOn()){modo="normal";llSel=null;if(rv){rv.destroy();rv=null}rvKey=null}
    renderModo();
    if(tab==="depuracion")renderDep();else if(tab==="repetidas")renderRep();else if(tab==="tarjetas")renderCards();else if(tab==="stats")renderStats();else if(tab==="examen")renderExam();else if(tab==="contador")renderPomo();else renderNotes();
    renderHero();foco();
  }
  let depP=null;
  function renderDep(){const box=$("#esDep");
    if(window.Depuracion){Depuracion.render(box);return}
    box.innerHTML='<h3>Depuración de Estudio normal</h3><p class="es-mut">Cargando…</p>';
    depP=depP||new Promise(ok=>{const s=document.createElement("script");s.src="depuracion.js";s.onload=ok;s.onerror=ok;document.head.appendChild(s)});
    depP.then(()=>{if(tab==="depuracion"&&window.Depuracion)Depuracion.render(box)})}
  let repP=null;/* «Tarjetas repetidas»: repetidas.js se carga la primera vez que se abre la pestaña */
  function renderRep(){const box=$("#esRep");
    if(window.Repetidas){Repetidas.render(box,{decrypt:akDecrypt});return}
    box.innerHTML='<h3>Tarjetas repetidas</h3><p class="es-mut">Cargando…</p>';
    repP=repP||new Promise(ok=>{const s=document.createElement("script");s.src="repetidas.js";s.onload=ok;s.onerror=ok;document.head.appendChild(s)});
    Promise.all([repP,loadSRS()]).then(()=>{if(tab==="repetidas"&&window.Repetidas)Repetidas.render(box,{decrypt:akDecrypt})})}
  /* cuentas de hoy por mazo; se calculan una vez por dibujo */
  let CT=null;
  const ctas=d=>{CT=CT||new Map();let k=CT.get(d.id);if(!k){k=SRS.deckCounts(d);k.hoy=k.n+k.l+k.r;CT.set(d.id,k)}return k};
  const KU="carrera-es-ultimo",SEMA=typeof SEM_ACTUAL==="number"?SEM_ACTUAL:0;
  /* qué toca primero: la del examen cercano, la última que estudiaste, la que tiene más repasos o una de tu semestre */
  function sugerido(){
    const t=today(),con=decks().filter(d=>ctas(d).hoy);if(!con.length)return null;
    const e=upcoming().find(e=>diffD(t,e.date)<=14&&con.some(d=>sameMat(d.name,examMat(e)||"-")));
    if(e){const n=diffD(t,e.date);return {d:con.find(d=>sameMat(d.name,examMat(e))),por:n===0?"Tu examen es hoy":n===1?"Tu examen es mañana":`Tu examen es en ${n} días`}}
    const u=con.find(d=>d.id===get(KU));if(u)return {d:u,por:"Sigue donde te quedaste"};
    const m=con.slice().sort((a,b)=>(ctas(b).r+ctas(b).l)-(ctas(a).r+ctas(a).l))[0],k=ctas(m);
    if(k.r+k.l)return {d:m,por:"Lo que más te toca repasar"};
    return {d:con.filter(d=>d.sem===SEMA).sort((a,b)=>b.total-a.total)[0]||con[0],por:"Para empezar hoy"};
  }
  function renderHero(){
    const h=$("#esHero");if(!h)return;h.hidden=tab!=="tarjetas"||modo!=="normal"||!!rv;if(h.hidden)return;
    if(!BANK||!window.SRS){h.innerHTML=`<div><p class="es-hoy-k">Hoy</p><h2>Cargando tus tarjetas…</h2></div>`;return}
    const s=sugerido(),t=today(),min=list(K.time).filter(x=>x.d===t).reduce((a,x)=>a+x.m,0),hechas=SRS.today(null).n;
    const pie=[hechas?`${hechas} tarjeta${hechas===1?"":"s"} hechas hoy`.replace("tarjeta hechas","tarjeta hecha"):"",min?`${hm(min)} de estudio`:""].filter(Boolean).join(" · ");
    if(!s){h.innerHTML=`<div><p class="es-hoy-k">Hoy</p><h2>Vas al día</h2><p class="es-hoy-s">${esc(pie)||"No tienes tarjetas pendientes."}</p></div>${ARTE.svg("birrete")}`;return}
    const n=ctas(s.d).hoy;
    h.innerHTML=`<div><p class="es-hoy-k">${s.por}</p><h2>${esc(s.d.name)}</h2><p class="es-hoy-s">${n} tarjeta${n===1?"":"s"} para hoy</p>
      <button class="cbtn" type="button" data-ir="${esc(s.d.id)}">Estudiar</button>${pie?`<p class="es-hoy-p">${esc(pie)}</p>`:""}</div>${ARTE.svg(s.d.name)}`;
  }
  /* mosaico de materias: dibujo, nombre y cuántas tocan hoy */
  function mosaico(ds){
    return `<div class="es-tiles">${ds.map(d=>{const n=ctas(d).hoy;
      return `<button class="es-tile" type="button" data-deck="${esc(d.id)}">${placa(d.name)}<span class="es-tn">${esc(d.name)}</span><span class="es-th${n?"":" ok"}">${n?n+" para hoy":"Al día"}</span></button>`}).join("")}</div>`;
  }
  /* selector de materia (Examen y Notas), por semestre */
  function selMat(){
    const g=new Map();for(const d of decks()){const k=d.sem<99?d.sem+"º semestre":"Tuyas";(g.get(k)||g.set(k,[]).get(k)).push(d.name)}
    const ya=new Set([...g.values()].flat().map(norm)),mas=materias().filter(m=>!ya.has(norm(m)));if(mas.length)g.set("Otras",mas);
    return `<select data-matsel aria-label="Materia"><option value="">Todas las materias</option>${[...g].map(([l,ms])=>`<optgroup label="${l}">${ms.map(m=>`<option value="${esc(m)}"${norm(m)===norm(mat)?" selected":""}>${esc(m)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  }

  /* ===== Tarjetas (pantallas de Anki: Mazos → resumen del mazo → repaso) ===== */
  /* ===== Modo AnKing: mazo AnKing en español (cifrado), un mazo por sistema; avance propio (carrera-anki-anking-<sistema>) ===== */
  const KM="carrera-es-modo",CK="carrera-anking-clave";
  let modo=["anking","leal"].includes(get(KM))?get(KM):"normal",AK=null,akP=null,akErr="",akSel=null,akStep=["1","2","3"].includes(get("carrera-es-akstep"))?get("carrera-es-akstep"):"";
  async function akDecrypt(buf){
    const pass=(get(CK)||"").trim();if(!pass)throw new Error("nokey");
    const te=new TextEncoder(),ikm=await crypto.subtle.importKey("raw",te.encode(pass),"HKDF",false,["deriveKey"]);
    const key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:te.encode("medicina-udlap/anking/v1"),info:te.encode("mazo")},ikm,{name:"AES-GCM",length:256},false,["decrypt"]);
    const u=new Uint8Array(buf);let pt;try{pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},key,u.slice(12))}catch(e){throw new Error("badkey")}
    return JSON.parse(await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  }
  function loadAK(){
    if(AK)return Promise.resolve(AK);
    if(akP)return akP;
    akErr="";
    akP=fetch("anki/anking/index.json").then(r=>{if(!r.ok)throw new Error("http");return r.json()}).then(async idx=>{
      const out=[],STP=await fetch("anki/anking/steps.json").then(r=>r.ok?r.json():{}).catch(()=>({}));
      for(const m of idx){
        const t=await fetch("anki/anking/"+m.id+".txt").then(r=>{if(!r.ok)throw new Error("http");return r.text()});
        const d=await akDecrypt(Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0)));
        const id="anking-"+m.id,st=SRS.deckStore(id),P=st.meta();
        if(P.N!==d.c.length||P.name!==m.n)st.set({N:d.c.length,name:m.n});
        const sm=STP[m.id]||"",cards=d.c.map((c,i)=>({k:SRS.hash(c[1]+"|"+c[2]),st,f:c[1],b:c[2],t:c[0],deck:id,dn:m.n,m:+(sm[i]||0)}));
        const by={"":cards};["1","2","3"].forEach(n=>by[n]=cards.filter(c=>c.m&(1<<(n-1))));
        out.push({id,slug:m.id,name:m.n,group:"AnKing en español",ids:[id],all:cards,by,cards:()=>by[akStep],total:cards.length,
          newLim:()=>SRS.lim(id,"n"),revLim:()=>SRS.lim(id,"r"),store:st});
      }
      return AK=out;
    }).catch(e=>{akErr=e&&e.message||"err";akP=null;return null});
    return akP;
  }
  function renderAK(){
    const box=$("#esCards");
    if(rv&&AK&&akSel&&rvKey==="ak:"+akSel+":"+akStep&&box.contains(rv.el)){rv.refresh();return}
    if(rv){rv.destroy();rv=null}
    if(!window.SRS){rvKey=null;box.innerHTML=`<h3>AnKing</h3><p class="es-mut">Cargando…</p>`;return}
    if(!AK){rvKey=null;
      if(akErr==="nokey"||akErr==="badkey"){
        box.innerHTML=`<div class="es-akkey"><h3>Mazo AnKing</h3><p class="es-help">${akErr==="badkey"?"Esa clave no abre el mazo. Revísala.":"Escribe la clave del mazo AnKing. Solo se pide una vez y se sincroniza con tus otros aparatos."}</p><input type="password" id="esAkKey" autocomplete="off" placeholder="Clave"><div class="btns"><button class="cbtn" type="button" id="esAkGo">Abrir mazo</button></div></div>`;
        const go=()=>{const v=$("#esAkKey").value.trim();if(!v)return;set(CK,v);akErr="";akP=null;renderAK()};
        $("#esAkGo").onclick=go;$("#esAkKey").onkeydown=e=>{if(e.key==="Enter")go()};return}
      if(akErr){box.innerHTML=`<h3>AnKing</h3><p class="es-mut">No pude cargar el mazo AnKing. Revisa tu conexión e inténtalo de nuevo.</p><div class="es-row"><button class="cbtn" type="button" id="esAkRe">Reintentar</button></div>`;$("#esAkRe").onclick=()=>{akErr="";renderAK()};return}
      box.innerHTML=`<h3>AnKing en español</h3><p class="es-mut">Abriendo el mazo (35,034 tarjetas)…</p>`;
      loadAK().then(()=>{if(modo==="anking"&&!$("#estudio").hidden)render()});return}
    const d=akSel&&AK.find(x=>x.id===akSel);
    if(d){rvKey="ak:"+d.id+":"+akStep;box.innerHTML="";
      rv=SRS.reviewer(box,{title:()=>"AnKing · "+d.name+(akStep?" · Step "+akStep:""),cards:d.cards,ids:d.ids,newLim:d.newLim,revLim:d.revLim,setLim:o=>d.store.set(o),shuffleNew:true,
        onStats:()=>{tab="stats";set(K.tab,tab);render()},onBack:()=>{akSel=null;render()},back:"Mazos AnKing"});return}
    rvKey="ak:list:"+akStep;SRS.css();
    const shown=AK.filter(x=>x.by[akStep].length);
    box.innerHTML=`<div class="es-filt" role="group" aria-label="Step">${[["","Todas"],["1","Step 1"],["2","Step 2"],["3","Step 3"]].map(([v,l])=>`<button type="button" data-step="${v}" aria-pressed="${v===akStep}">${l}</button>`).join("")}</div>${mosaico(shown)}`;
  }
  /* ===== Ankis Dr. Leal: mazo ENARM del Dr. Leal (11,140 tarjetas), un mazo por especialidad; cada tarjeta trae su tema original.
     Cifrado con la misma clave que AnKing (anki/leal/<especialidad>.txt + index.json; lo arma tools-anki/leal_build.py).
     Avance en carrera-anki-leal-<especialidad>. Se apaga en Configuración → Estudio (carrera-leal = "0"): sin pestaña ni mazos. ===== */
  const KL="carrera-leal",lealOn=()=>get(KL)!=="0";
  let LL=null,llP=null,llErr="",llSel=null,llTema=get("carrera-leal-tema")||"";
  function loadLeal(){
    if(LL)return Promise.resolve(LL);
    if(llP)return llP;
    llErr="";
    llP=fetch("anki/leal/index.json").then(r=>{if(!r.ok)throw new Error("http");return r.json()}).then(async idx=>{
      const out=[];
      for(const m of idx){
        const t=await fetch("anki/leal/"+m.id+".txt").then(r=>{if(!r.ok)throw new Error("http");return r.text()});
        const d=await akDecrypt(Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0)));
        const id="leal-"+m.id,st=SRS.deckStore(id),P=st.meta(),nm="Dr. Leal · "+m.n;
        if(P.N!==d.c.length||P.name!==nm)st.set({N:d.c.length,name:nm});
        const all=d.c.map(c=>({k:SRS.hash(c[1]+"|"+c[2]),st,f:c[1],b:c[2],t:c[0],deck:id,dn:nm}));
        const temas=[...new Set(all.map(c=>c.t))].sort((a,b)=>a.localeCompare(b,"es"));
        out.push({id,slug:m.id,name:m.n,group:"Ankis Dr. Leal",ids:[id],all,temas,cards:()=>llTema?all.filter(c=>c.t===llTema):all,total:all.length,
          newLim:()=>SRS.lim(id,"n"),revLim:()=>SRS.lim(id,"r"),store:st});
      }
      return LL=out;
    }).catch(e=>{llErr=e&&e.message||"err";llP=null;return null});
    return llP;
  }
  function renderLeal(){
    const box=$("#esCards");
    if(rv&&LL&&llSel&&rvKey==="ll:"+llSel+":"+llTema&&box.contains(rv.el)){rv.refresh();return}
    if(rv){rv.destroy();rv=null}
    if(!window.SRS){rvKey=null;box.innerHTML=`<h3>Ankis Dr. Leal</h3><p class="es-mut">Cargando…</p>`;return}
    if(!LL){rvKey=null;
      if(llErr==="nokey"||llErr==="badkey"){
        box.innerHTML=`<div class="es-akkey"><h3>Ankis Dr. Leal</h3><p class="es-help">${llErr==="badkey"?"Esa clave no abre el mazo. Revísala.":"Este mazo usa la misma clave que AnKing. Escríbela una vez y se sincroniza con tus otros aparatos."}</p><input type="password" id="esLlKey" autocomplete="off" placeholder="Clave"><div class="btns"><button class="cbtn" type="button" id="esLlGo">Abrir mazo</button></div></div>`;
        const go=()=>{const v=$("#esLlKey").value.trim();if(!v)return;set(CK,v);llErr="";llP=null;akErr="";akP=null;renderLeal()};
        $("#esLlGo").onclick=go;$("#esLlKey").onkeydown=e=>{if(e.key==="Enter")go()};return}
      if(llErr){box.innerHTML=`<h3>Ankis Dr. Leal</h3><p class="es-mut">No pude cargar las Ankis Dr. Leal. Revisa tu conexión e inténtalo de nuevo.</p><div class="es-row"><button class="cbtn" type="button" id="esLlRe">Reintentar</button></div>`;$("#esLlRe").onclick=()=>{llErr="";renderLeal()};return}
      box.innerHTML=`<h3>Ankis Dr. Leal</h3><p class="es-mut">Abriendo el mazo (11,140 tarjetas)…</p>`;
      loadLeal().then(()=>{if(modo==="leal"&&!$("#estudio").hidden)render()});return}
    if(llTema&&!LL.some(x=>x.temas.includes(llTema)))llTema="";
    const d=llSel&&LL.find(x=>x.id===llSel);
    if(d){rvKey="ll:"+d.id+":"+llTema;box.innerHTML="";
      rv=SRS.reviewer(box,{title:()=>"Dr. Leal · "+(llTema||d.name),cards:d.cards,ids:d.ids,newLim:d.newLim,revLim:d.revLim,setLim:o=>d.store.set(o),
        onStats:()=>{tab="stats";set(K.tab,tab);render()},onBack:()=>{llSel=null;render()},back:"Mazos Dr. Leal"});return}
    rvKey="ll:list:"+llTema;SRS.css();
    const shown=LL.filter(x=>x.cards().length);
    box.innerHTML=`<div class="es-filt"><select id="esLlTema" aria-label="Tema"><option value="">Todos los temas</option>${LL.map(x=>`<optgroup label="${esc(x.name)}">${x.temas.map(t=>`<option value="${esc(t)}"${t===llTema?" selected":""}>${esc(t)}</option>`).join("")}</optgroup>`).join("")}</select></div>${mosaico(shown)}`;
    $("#esLlTema").onchange=ev=>{llTema=ev.target.value;set("carrera-leal-tema",llTema);render()};
  }
  /*opc1*/ /* Opciones de estudio como Anki (anki/srs.js): botón en Ajustes de Tarjetas y en Configuración; al cambiar, se redibuja */
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-es-opt]");if(!b)return;ev.preventDefault();loadSRS().then(S=>S&&S.openOptions("*","Todos los mazos"))});
  addEventListener("srs-opciones",()=>{const E=$("#estudio");if(E&&!E.hidden){DK=null;render();renderHero()}});
  /* interruptor en Configuración */
  function ajLeal(){
    const grid=document.querySelector("#ajustes .aj-grid");if(!grid||document.getElementById("ajLealSec"))return;
    const sec=document.createElement("section");sec.className="ccard aj";sec.id="ajLealSec";
    sec.innerHTML=`<h3><span class="aj-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="13" height="14" rx="2"/><path d="M7.5 6V4.5A1.5 1.5 0 0 1 9 3h10a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 1-1.5 1.5h-2.5"/></svg></span>Estudio</h3>
      <label class="aj-sw"><span><b>Ankis Dr. Leal</b><small>11,140 tarjetas del ENARM en Estudio. Apagadas no aparecen y quedan solo Estudio normal y Modo AnKing. Tu avance no se borra.</small></span><input type="checkbox" id="ajLeal"><i></i></label>
      <div class="aj-sw" style="cursor:default"><span><b>Opciones de tarjetas (como Anki)</b><small>Nuevas por día, repasos máximos, pasos, orden de nuevas y repasos, sanguijuelas y avanzado, con la recomendación de cada ajuste. Para todos los mazos o uno por uno.</small></span><button class="cbtn" type="button" data-es-opt>Abrir</button></div>`;
    const after=grid.querySelector("#ptAj")||grid.querySelector("section");if(after)after.after(sec);else grid.prepend(sec);
    const cb=sec.querySelector("#ajLeal");cb.checked=lealOn();
    cb.addEventListener("change",()=>{set(KL,cb.checked?"1":"0");if(!cb.checked&&modo==="leal"){modo="normal";set(KM,modo);llSel=null;if(rv){rv.destroy();rv=null}rvKey=null}});
  }
  addEventListener("hashchange",()=>{if(location.hash==="#ajustes"){ajLeal();const c=document.getElementById("ajLeal");if(c)c.checked=lealOn()}});
  addEventListener("storage",ev=>{if(ev.key===KL){const c=document.getElementById("ajLeal");if(c)c.checked=lealOn()}});
  function renderModo(){
    const m=$("#esModo");if(!m)return;
    m.innerHTML=[["normal","Mis materias"],["anking","AnKing"]].concat(lealOn()?[["leal","Dr. Leal"]]:[]).map(([k,l])=>`<button type="button" data-modo="${k}" aria-pressed="${modo===k}">${l}</button>`).join("");
  }
  let rv=null,rvKey=null,stv=null;
  function renderCards(){
    const box=$("#esCards");
    if(modo==="anking"){renderAK();return}
    if(modo==="leal"){renderLeal();return}
    if(!BANK||!window.SRS){if(rv){rv.destroy();rv=null}rvKey=null;box.innerHTML=`<h3>Tarjetas</h3><p class="es-mut">Cargando tus tarjetas…</p>`;return}
    const d=deckOf(mat),key=(d?d.id:mat?"none:"+mat:"")+"|"+DKsig;
    if(rvKey===key&&(rv?box.contains(rv.el):box.querySelector(".es-tiles"))){if(rv)rv.refresh();else drawDecks(box);return}
    if(rv){rv.destroy();rv=null}rvKey=key;box.innerHTML="";
    if(mat&&!d){box.innerHTML=`<h3>Tarjetas <small>${esc(mat)}</small></h3><p class="es-mut">Todavía no hay tarjetas de esta materia. Agrega las tuyas o créalas con IA.</p>`;return}
    if(!d){drawDecks(box);return}
    set(KU,d.id);
    rv=SRS.reviewer(box,{title:()=>d.name,cards:d.cards,ids:d.ids,optId:d.id,newLim:d.newLim,revLim:d.revLim,setLim:o=>{setLim(o);renderHero()},
      onStats:()=>{tab="stats";set(K.tab,tab);render()},onBack:()=>{mat="";render()},back:"Mazos"});
  }
  let sem=null;/* semestre a la vista; abre en el que cursas */
  function drawDecks(box){
    SRS.css();const ds=decks(),sems=[...new Set(ds.map(d=>d.sem))];
    if(!ds.length){box.innerHTML=`<div class="es-tiles"></div><p class="es-mut">Todavía no hay tarjetas.</p>`;return}
    if(sem===null||sem!=="todas"&&!sems.includes(sem))sem=sems.includes(SEMA)?SEMA:sems[0];
    const ops=sems.map(n=>[n,n<99?n+"º":"Tuyas",n<99?n+"º semestre":"Tus tarjetas"]).concat([["todas","Todas","Todas las materias"]]);
    box.innerHTML=`<div class="es-filt" role="group" aria-label="Semestre">${ops.map(([v,l,a])=>`<button type="button" data-essem="${v}" aria-pressed="${v===sem}" aria-label="${a}">${l}</button>`).join("")}</div>
      ${mosaico(sem==="todas"?ds:ds.filter(d=>d.sem===sem))}`;
    const f=box.querySelector(".es-filt"),p=f.querySelector('[aria-pressed="true"]');f.scrollLeft=p.offsetLeft-f.offsetLeft-f.clientWidth/2+p.offsetWidth/2;/* el elegido queda a la vista */
  }
  function renderStats(){
    const box=$("#esStats");
    if(!BANK||!window.SRS){box.innerHTML=`<h3>Estadísticas</h3><p class="es-mut">Cargando…</p>`;return}
    const d=deckOf(mat),sc=d?d.id:"";
    if(stv&&box.contains(stv.el)){stv.setScope(sc);return}
    box.innerHTML="";
    stv=SRS.stats(box,{decks:()=>decks(),scopes:()=>[["","Todas las materias"]].concat(decks().map(x=>[x.id,x.name])),scope:sc});
  }
  function bindCards(){
    $("#esModo").addEventListener("click",ev=>{const b=ev.target.closest("[data-modo]");if(!b||b.dataset.modo===modo)return;modo=b.dataset.modo;set(KM,modo);akSel=null;llSel=null;if(rv){rv.destroy();rv=null}rvKey=null;$("#esCards").innerHTML="";render()});
    $("#esCards").addEventListener("click",ev=>{
      if(modo==="anking"){const sb=ev.target.closest("[data-step]");if(sb){akStep=sb.dataset.step;set("carrera-es-akstep",akStep);render();return}
        const r=ev.target.closest("[data-deck]");if(r&&AK&&AK.find(x=>x.id===r.dataset.deck)){akSel=r.dataset.deck;render();return}}
      if(modo==="leal"){const r=ev.target.closest("[data-deck]");if(r&&LL&&LL.find(x=>x.id===r.dataset.deck)){llSel=r.dataset.deck;render();return}}
      const r=ev.target.closest("[data-deck]");if(r){const d=decks().find(x=>x.id===r.dataset.deck);if(d){mat=d.name;render()}return}
      const b=ev.target.closest("[data-essem]");if(b){sem=b.dataset.essem==="todas"?"todas":+b.dataset.essem;drawDecks($("#esCards"));const f=$(`#esCards [data-essem="${b.dataset.essem}"]`);if(f)f.focus()}
    });
    $("#esCForm").addEventListener("submit",ev=>{ev.preventDefault();const f=ev.target;
      const c={id:uid("t"),mat:f.querySelector(".es-matin").value.trim(),t:$("#esCTema").value.trim(),f:$("#esCF").value.trim(),b:$("#esCB").value.trim(),src:"mia"};
      if(c.f&&c.b)simAgregar(c)});
    $("#esMineC").addEventListener("click",ev=>{const d=ev.target.closest("[data-del]");if(!d)return;
      if(!d.classList.contains("warn")){d.classList.add("warn");d.textContent="¿Seguro?";return}
      saveList(K.cards,list(K.cards).filter(x=>x.id!==d.dataset.del));mineCards();render()});
    if($("#esNew"))$("#esNew").value=String(cfg().nuevas);
    if($("#esNew"))$("#esNew").addEventListener("change",ev=>{setLim({lim:+ev.target.value});if(rv){rv.destroy();rv=null;rvKey=null}render()});
    $("#esIA").addEventListener("submit",ev=>{ev.preventDefault();genIA(ev.target)});
    /* el índice de comparación se arma en cuanto abres «Agregar tarjeta» o «Crear con IA», para que el aviso salga al instante */
    document.querySelectorAll('#estudio [data-fold="es-addc"],#estudio [data-fold="es-ia"]').forEach(d=>d.addEventListener("toggle",()=>{/* también avisa al armar la pantalla escondida: ahí no hay que preparar nada */if(d.open&&!$("#estudio").hidden)setTimeout(simIndex,400)}));
    mineCards();
  }
  /*sim1*/ /* ===== ¿ya existe? Al agregar tarjetas (a mano o con IA) se comparan con TODAS (similares.js, en el aparato).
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
  function mineCards(){const l=myCards().slice(-60).reverse();
    $("#esMineC").innerHTML=l.length?`<p class="es-help">Tus tarjetas (${myCards().length}):</p>`+l.map(c=>`<div><span><b>${esc(c.f)}</b><br><small class="es-mut">${esc(c.mat)} · ${esc(c.b.slice(0,90))}</small></span><button class="mini" type="button" data-del="${esc(c.id)}">Borrar</button></div>`).join(""):""}

  /* ===== IA (Gemini gratis, misma clave que el Asistente) ===== */
  async function genIA(f){
    const err=$("#esIAErr"),btn=f.querySelector("button[type=submit]");err.hidden=true;
    const key=get("__medsync_gemkey");
    if(!key){err.textContent="Primero pega tu clave gratis de Gemini en el Asistente (Calendario → Asistente). Solo se hace una vez.";err.hidden=false;return}
    const m=f.querySelector(".es-matin").value.trim(),tema=$("#esIATema").value.trim(),txt=$("#esIATxt").value.trim(),nc=+$("#esIANc").value,nq=+$("#esIANq").value;
    if(!nc&&!nq){err.textContent="Elige cuántas tarjetas o preguntas quieres.";err.hidden=false;return}
    btn.disabled=true;btn.textContent="Creando…";
    const S=(type,extra)=>Object.assign({type},extra||{});
    const schema=S("OBJECT",{properties:{tarjetas:S("ARRAY",{items:S("OBJECT",{properties:{frente:S("STRING"),reverso:S("STRING")},required:["frente","reverso"]})}),
      preguntas:S("ARRAY",{items:S("OBJECT",{properties:{pregunta:S("STRING"),opciones:S("ARRAY",{items:S("STRING")}),correcta:S("INTEGER"),explicacion:S("STRING")},required:["pregunta","opciones","correcta","explicacion"]})})},required:["tarjetas","preguntas"]});
    const sys=`Eres profesor de medicina en México y preparas a un estudiante de 5º semestre de Médico Cirujano para sus parciales y el ENARM.
Materia: ${m}. Tema: ${tema}.
Haz exactamente ${nc} tarjetas de memoria (frente = pregunta corta y concreta; reverso = respuesta breve, con el dato clave) y ${nq} preguntas de opción múltiple estilo ENARM (caso clínico corto cuando aplique, 4 opciones, una sola correcta, "correcta" es el índice empezando en 0, explicación de 1 a 3 frases de por qué).
Todo en español de México, con guías mexicanas (GPC, NOM) cuando aplique. ${txt?"Básate SOLO en el texto que te da el estudiante; no inventes datos que no estén ahí.":"Usa información médica actual y confiable."} Responde solo con el JSON pedido.`;
    const body=JSON.stringify({system_instruction:{parts:[{text:sys}]},contents:[{role:"user",parts:[{text:txt||("Tema: "+tema)}]}],generationConfig:{responseMimeType:"application/json",responseSchema:schema,temperature:0.4}});
    try{
      let r;for(const md of ["gemini-flash-latest","gemini-3.8-flash","gemini-2.5-flash"]){
        try{r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+md+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body})}catch(e){throw new Error("Sin conexión: crear con IA necesita internet.")}
        if(r.status!==404)break}
      const j=await r.json().catch(()=>({}));
      if(r.status===429)throw new Error("Llegaste al límite gratis de Gemini por ahora; intenta en un rato.");
      if(r.status===403||r.status===400&&/API key/i.test(j.error&&j.error.message||""))throw new Error("La clave de Gemini no sirve; revísala en el Asistente.");
      if(!r.ok)throw new Error("Gemini respondió con error "+r.status+".");
      const c=j.candidates&&j.candidates[0],t=c&&c.content&&c.content.parts?c.content.parts.map(x=>x.text||"").join(""):"";
      let x;try{x=JSON.parse(t.replace(/^```(json)?|```$/g,"").trim())}catch(e){throw new Error("No entendí la respuesta; intenta otra vez.")}
      const cards=(x.tarjetas||[]).filter(y=>y&&y.frente&&y.reverso).slice(0,40).map(y=>({id:uid("t"),mat:m,t:tema,f:String(y.frente).slice(0,600),b:String(y.reverso).slice(0,1200),src:"ia"}));
      const qs=(x.preguntas||[]).filter(y=>y&&y.pregunta&&Array.isArray(y.opciones)&&y.opciones.length>1&&y.correcta>=0&&y.correcta<y.opciones.length).slice(0,40)
        .map(y=>({id:uid("p"),mat:m,t:tema,q:String(y.pregunta).slice(0,1200),o:y.opciones.slice(0,6).map(o=>String(o).slice(0,300)),a:+y.correcta,e:String(y.explicacion||"").slice(0,1200),src:"ia"}));
      if(cards.length){saveList(K.cards,list(K.cards).concat(cards));simIA(cards)}
      if(qs.length)saveList(K.qs,list(K.qs).concat(qs));
      err.textContent=`Listo: ${cards.length} tarjetas y ${qs.length} preguntas de ${tema}. Revísalas: la IA se puede equivocar.`;err.hidden=false;err.style.color="#1f9d6b";
      $("#esIATxt").value="";mat=m;mineCards();mineQs();render();
    }catch(e){err.style.color="";err.textContent=e.message;err.hidden=false}
    btn.disabled=false;btn.textContent="Crear";
  }

  /* ===== Modo examen ===== */
  let exam=null,exTimer=null;
  const qprog=()=>{const m=new Map();list(K.qprog).forEach(p=>m.set(p.id,p));return m};
  let exOp={n:20,per:78,who:"new",now:false},exAb=false;/* lo último que elegiste y si los ajustes están abiertos */
/*casosex*/
const CASOS_CARD=`<button class="es-lan" type="button" data-casos-go>${ARTE.svg("diana")}<b>Entrenador ENARM, MIR y USMLE</b><span>Simulacros y plan diario</span></button>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-casos-go]");if(b)location.hash="mat-casos-examen"});
/*/casosex*/
/*imagenes*/
const IMAGENES_CARD=`<button class="es-lan im" type="button" data-imagenes-go>${ARTE.svg("radiografia")}<b>Banco de imágenes</b><span>Electros, rayos X, piel e histología</span></button>`;
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-imagenes-go]"))location.hash="mat-imagenes"});
/*/imagenes*/
  function renderExam(){
    foco();
    const box=$("#esExam");
    if(!BANK){box.innerHTML=`<section class="ccard"><h3>Modo examen</h3><p class="es-mut">Cargando preguntas de tus guías…</p></section>`;return}
    if(exam&&!exam.done)return drawQ();
    if(exam&&exam.done)return drawRes();
    const pool=allQs().filter(q=>sameMat(q.mat,mat)),pm=qprog(),wrong=pool.filter(q=>{const p=pm.get(q.id);return p&&p.ko>0&&p.last===0});
    const temas=[...new Set(pool.map(q=>q.t).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"));
    const v=exOp,o=(n,l,k)=>`<option value="${n}"${String(v[k])===String(n)?" selected":""}>${l}</option>`,N=Math.min(v.n,pool.length);
    box.innerHTML=`<div class="es-lans">${CASOS_CARD}${IMAGENES_CARD}</div>
      <section class="ccard es-ex"><h3>Preguntas de tus guías</h3>
      <form class="cform" id="esExForm"><label>Materia${selMat()}</label>
      ${pool.length?`<details class="es-aj"${exAb?" open":""}><summary>Ajustes<small>${v.per?"Con reloj":"Sin límite"}</small></summary>
        ${temas.length?`<label>Tema<select id="esExTema"><option value="">Todos los temas</option>${temas.map(t=>`<option>${esc(t)}</option>`).join("")}</select></label>`:""}
        <div class="row2"><label>Preguntas<select id="esExN">${[10,20,40,60,100].map(n=>o(n,n,"n")).join("")}</select></label>
        <label>Tiempo<select id="esExT">${o(60,"1 min por pregunta","per")}${o(78,"1.3 min (tipo ENARM)","per")}${o(0,"Sin límite","per")}</select></label></div>
        <label>Cuáles<select id="esExWho">${o("new","Primero las que no has visto","who")}${o("all","Al azar de todas","who")}<option value="ko" ${wrong.length?"":"disabled"}>Solo las que fallé (${wrong.length})</option></select></label>
        <label class="es-chk"><input type="checkbox" id="esExNow"${v.now?" checked":""}> Ver la respuesta al momento (modo estudio)</label></details>
        <div class="btns"><button class="cbtn" type="submit">Empezar ${N} pregunta${N===1?"":"s"}</button></div>`
      :`<p class="es-mut">Todavía no hay preguntas de esta materia. Agrega las tuyas o créalas con IA.</p>`}</form></section>`;
    drawStats();
  }
  /* el botón dice cuántas preguntas van a salir de verdad */
  function exPool(){
    const tema=$("#esExTema")?$("#esExTema").value:"",who=$("#esExWho").value,pm=qprog();
    let pool=allQs().filter(q=>sameMat(q.mat,mat)&&(!tema||q.t===tema));
    if(who==="ko")pool=pool.filter(q=>{const p=pm.get(q.id);return p&&p.ko>0&&p.last===0});
    return pool}
  function exBoton(){
    const n=Math.min(+$("#esExN").value,exPool().length),b=$("#esExForm button[type=submit]");
    b.disabled=!n;b.textContent=n?`Empezar ${n} pregunta${n===1?"":"s"}`:"No hay preguntas así";
    $("#esExForm .es-aj summary small").textContent=+$("#esExT").value?"Con reloj":"Sin límite"}
  function startExam(){
    const tema=$("#esExTema")?$("#esExTema").value:"",n=+$("#esExN").value,per=+$("#esExT").value,who=$("#esExWho").value,now=$("#esExNow").checked;
    let pool=exPool();const pm=qprog();
    pool=shuffle(pool.slice());if(who==="new")pool.sort((a,b)=>(pm.has(a.id)?1:0)-(pm.has(b.id)?1:0));
    begin(pool.slice(0,n),per,now,tema);
  }
  function begin(list,per,now,tema){
    const qs=list.map(q=>{const order=shuffle(q.o.map((_,i)=>i));return Object.assign({},q,{order,ans:null})});
    if(!qs.length)return;
    exam={qs,i:0,now,start:Date.now(),limit:per?per*qs.length:0,done:false,mat,tema};
    clearInterval(exTimer);exTimer=setInterval(()=>{if(!exam||exam.done){clearInterval(exTimer);return}
      const c=$("#esClock");if(exam.limit){const left=exam.limit-(Date.now()-exam.start)/1000;if(c){c.textContent=mmss(left);c.classList.toggle("low",left<60)}if(left<=0)finishExam()}else if(c)c.textContent=mmss((Date.now()-exam.start)/1000)},1000);
    renderExam();
  }
  function drawQ(){
    const q=exam.qs[exam.i],answered=q.ans!=null,show=exam.now&&answered,el=(Date.now()-exam.start)/1000;
    $("#esExam").innerHTML=`<section class="ccard"><div class="es-top"><span>Pregunta ${exam.i+1} de ${exam.qs.length}</span><span class="es-clock" id="esClock">${exam.limit?mmss(exam.limit-el):mmss(el)}</span></div>
      <div class="es-bar"><i style="width:${pct(exam.qs.filter(x=>x.ans!=null).length,exam.qs.length)}%"></i></div>
      <p class="es-help">${esc(q.mat)}${q.t?" · "+esc(q.t):""}</p><p class="es-q">${esc(q.q)}</p>
      <div class="es-opts">${q.order.map((oi,k)=>`<button type="button" class="es-opt${q.ans===k?" sel":""}${show&&oi===q.a?" ok":""}${show&&q.ans===k&&oi!==q.a?" ko":""}" data-k="${k}"><i>${"ABCDEF"[k]}</i><span>${esc(q.o[oi])}</span></button>`).join("")}</div>
      ${show&&q.e?`<p class="es-exp">${esc(q.e)}</p>`:""}
      <div class="es-row es-nav"><button class="cbtn sec" type="button" data-nav="-1" ${exam.i?"":"disabled"}>Anterior</button>
      <button class="cbtn sec" type="button" data-nav="end">Terminar</button>
      <button class="cbtn" type="button" data-nav="1">${exam.i===exam.qs.length-1?"Calificar":"Siguiente"}</button></div></section>`;
  }
  function pick(k){const q=exam.qs[exam.i];if(!q||k>=q.order.length)return;if(exam.now&&q.ans!=null)return;q.ans=k;drawQ()}
  function finishExam(){
    if(!exam||exam.done)return;exam.done=true;clearInterval(exTimer);exam.secs=Math.round((Date.now()-exam.start)/1000);
    const qs=exam.qs,ok=qs.filter(q=>q.ans!=null&&q.order[q.ans]===q.a).length,t=today();
    const pm=list(K.qprog),idx=new Map(pm.map((p,i)=>[p.id,i]));
    for(const q of qs){if(q.ans==null)continue;const good=q.order[q.ans]===q.a;let p=idx.has(q.id)?pm[idx.get(q.id)]:null;
      if(!p){p={id:q.id,ok:0,ko:0};pm.push(p);idx.set(q.id,pm.length-1)}if(window.Practica)Practica.califica(p,good,t);/* repaso espaciado: racha y cuándo vuelve */else{if(good)p.ok++;else p.ko++;p.last=good?1:0;p.u=t}}
    saveList(K.qprog,pm);
    const mats=[...new Set(qs.map(q=>q.mat))],sims=list(K.sims);
    for(const m of mats){const l=qs.filter(q=>q.mat===m);sims.push({id:uid("s"),d:t,mat:m,tema:exam.tema||"",n:l.length,ok:l.filter(q=>q.ans!=null&&q.order[q.ans]===q.a).length,s:Math.round(exam.secs*l.length/qs.length)})}
    saveList(K.sims,sims.slice(-300));
    exam.ok=ok;renderExam();renderHero();
  }
  function drawRes(){
    const qs=exam.qs,n=qs.length,ok=exam.ok,p=pct(ok,n),bad=qs.filter(q=>q.ans==null||q.order[q.ans]!==q.a);
    $("#esExam").innerHTML=`<section class="ccard"><h3>Resultado</h3><p class="es-big" style="color:${p>=80?"#1f9d6b":p>=60?"#c9a24a":"#c0392b"}">${p}%</p>
      <p style="text-align:center" class="es-mut">${ok} de ${n} correctas · ${mmss(exam.secs)} (${Math.round(exam.secs/n)} s por pregunta)</p>
      <div class="btns" style="text-align:center;margin:12px 0"><button class="cbtn" type="button" id="esExNew">Otro examen</button></div>
      ${bad.length?`<h4 class="es-h4">Para repasar (${bad.length})</h4><ol class="es-res">${bad.map(q=>`<li>${esc(q.q)}<small>${q.ans==null?"Sin contestar":"Pusiste: "+esc(q.o[q.order[q.ans]])} · <span class="es-ok">Correcta: ${esc(q.o[q.a])}</span></small>${q.e?`<small>${esc(q.e)}</small>`:""}</li>`).join("")}</ol>`:`<p style="text-align:center">¡Perfecto!</p>`}</section>`;
    drawStats();
  }
  function drawStats(){
    const sims=list(K.sims),by=new Map();
    for(const s of sims){const k=norm(s.mat);const o=by.get(k)||{mat:s.mat,n:0,ok:0,last:""};o.n+=+s.n||0;o.ok+=+s.ok||0;if(s.d>o.last)o.last=s.d;by.set(k,o)}
    const rows=[...by.values()].sort((a,b)=>b.n-a.n),col=p=>p>=80?"#1f9d6b":p>=60?"#c9a24a":"#c0392b";
    const last=sims.slice(-6).reverse();
    $("#esExStats").hidden=!rows.length;
    $("#esExStats").innerHTML=`<h3>Tus aciertos <small>por materia</small></h3>${rows.length?`<div class="es-bars">${rows.slice(0,5).map(r=>{const p=pct(r.ok,r.n);return `<div><span>${esc(r.mat)}</span><b style="color:${col(p)}">${p}%</b><em><i style="width:${p}%;background:${col(p)}"></i></em></div>`}).join("")}</div>
      <details class="es-aj"><summary>Últimos exámenes</summary>${last.map(s=>`<p class="es-help" style="margin:4px 0">${nice(s.d)} · ${esc(s.mat)}${s.tema?" · "+esc(s.tema):""} · <b>${pct(+s.ok,+s.n)}%</b> (${+s.ok||0}/${+s.n||0})</p>`).join("")}</details>`:""}`;
  }
  function bindExam(){
    $("#esExam").addEventListener("toggle",ev=>{if(ev.target.matches&&ev.target.matches(".es-aj"))exAb=ev.target.open},true);
    $("#esExam").addEventListener("change",ev=>{if(!ev.target.closest("#esExForm .es-aj"))return;
      exOp={n:+$("#esExN").value,per:+$("#esExT").value,who:$("#esExWho").value==="ko"?"new":$("#esExWho").value,now:$("#esExNow").checked};exBoton()});
    $("#esExam").addEventListener("submit",ev=>{if(ev.target.id==="esExForm"){ev.preventDefault();startExam()}});
    $("#esExam").addEventListener("click",ev=>{
      const o=ev.target.closest("[data-k]");if(o){pick(+o.dataset.k);return}
      const nv=ev.target.closest("[data-nav]");if(nv&&exam&&!exam.done){const v=nv.dataset.nav;
        if(v==="end"){if(!nv.classList.contains("warn")&&exam.qs.some(q=>q.ans==null)){nv.classList.add("warn");nv.textContent="¿Calificar ya?";return}finishExam();return}
        if(v==="1"&&exam.i===exam.qs.length-1){finishExam();return}
        exam.i=Math.max(0,Math.min(exam.qs.length-1,exam.i+ +v));drawQ();const top=$("#esExam").getBoundingClientRect().top;if(top<0)$("#esExam").scrollIntoView({block:"start"});return}
      if(ev.target.closest("#esExNew")){exam=null;renderExam()}
    });
    $("#esQForm").addEventListener("submit",ev=>{ev.preventDefault();const f=ev.target,e=$("#esQErr");
      const lines=$("#esQO").value.split("\n").map(s=>s.trim()).filter(Boolean),a=lines.findIndex(s=>s.startsWith("*"));
      if(lines.length<2||a<0){e.textContent="Pon al menos 2 opciones y marca la correcta con * al inicio.";e.hidden=false;return}e.hidden=true;
      const items=list(K.qs);items.push({id:uid("p"),mat:f.querySelector(".es-matin").value.trim(),t:$("#esQTema").value.trim(),q:$("#esQQ").value.trim(),o:lines.map(s=>s.replace(/^\*\s*/,"")),a,e:$("#esQE").value.trim(),src:"mia"});
      saveList(K.qs,items);["#esQQ","#esQO","#esQE"].forEach(s=>$(s).value="");mineQs();render()});
    $("#esMineQ").addEventListener("click",ev=>{const d=ev.target.closest("[data-del]");if(!d)return;
      if(!d.classList.contains("warn")){d.classList.add("warn");d.textContent="¿Seguro?";return}
      saveList(K.qs,list(K.qs).filter(x=>x.id!==d.dataset.del));mineQs();render()});
    mineQs();
  }
  function mineQs(){const l=myQs().slice(-60).reverse();
    $("#esMineQ").innerHTML=l.length?`<p class="es-help">Tus preguntas (${myQs().length}):</p>`+l.map(q=>`<div><span><b>${esc(q.q.slice(0,120))}</b><br><small class="es-mut">${esc(q.mat)} · ${esc(q.o[q.a])}</small></span><button class="mini" type="button" data-del="${esc(q.id)}">Borrar</button></div>`).join(""):""}

  /* ===== Contador de estudio (Pomodoro) ===== */
  const pomo=()=>J(POMO,null);
  const setPomo=p=>{if(p)set(POMO,JSON.stringify(p));else{try{localStorage.removeItem(POMO)}catch(e){}}};
  const left=p=>p?(p.paused!=null?p.paused:(p.end-Date.now())/1000):0;
  function logTime(m,minutes,day){if(minutes<1)return;const items=list(K.time);items.push({id:uid("m"),mat:m||"Sin materia",d:day||today(),m:Math.round(minutes)});saveList(K.time,items.slice(-2000))}
  function notify(title,body){
    try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+1.2);o.start();o.stop(a.currentTime+1.2)}catch(e){}
    try{if(window.Notification&&Notification.permission==="granted"){
      if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"icon-192.png",tag:"pomo",data:{route:"estudio"}})).catch(()=>{});
      else new Notification(title,{body})}}catch(e){}
    if(window.__medToast)window.__medToast(title,"OK",()=>{});
  }
  function startPomo(phase,mins,m){
    try{if(window.Notification&&Notification.permission==="default")Notification.requestPermission().catch(()=>{})}catch(e){}
    setPomo({mat:m,phase,len:mins*60,end:Date.now()+mins*60e3,paused:null,started:Date.now()});tickPomo();renderPomo();
  }
  function tickPomo(){
    const p=pomo(),pill=$("#esPill");
    if(p&&p.paused==null&&left(p)<=0){
      /* si terminó con la app cerrada: cuenta para el día en que terminó y, si ya pasó también el descanso, no se arranca uno tarde */
      if(p.phase==="foco"){logTime(p.mat,p.len/60,ymd(new Date(p.end)));if(Date.now()>p.end+cfg().descanso*60e3){setPomo(null);if(tab==="contador")render();return}notify("¡Terminaste "+Math.round(p.len/60)+" min de "+(p.mat||"estudio")+"!","Tómate "+cfg().descanso+" minutos de descanso.");startPomo("descanso",cfg().descanso,p.mat);return}
      setPomo(null);notify("Se acabó el descanso","Cuando quieras, empieza otro bloque.");if(tab==="contador")render();
    }
    if(pill){const q=pomo();const vis=q&&$("#estudio")&&$("#estudio").hidden;pill.hidden=!vis;
      if(vis){pill.className=q.phase==="descanso"?"brk":"";pill.textContent=(q.paused!=null?"⏸ ":"⏱ ")+mmss(left(q))+" · "+(q.phase==="descanso"?"Descanso":(q.mat||"Estudio"))}}
    if(ready&&!$("#estudio").hidden&&tab==="contador")drawRing();
    const q=pomo();if(q&&ready&&!$("#estudio").hidden&&tab==="contador")document.title=mmss(left(q))+" · Estudio";
  }
  function drawRing(){
    const p=pomo(),r=$("#esRing");if(!r)return;const L=p?left(p):cfg().foco*60,len=p?p.len:cfg().foco*60,C=2*Math.PI*54;
    r.classList.toggle("brk",!!p&&p.phase==="descanso");
    r.querySelector(".fg").style.strokeDashoffset=String(C*(1-Math.max(0,L)/len));
    r.querySelector("b").textContent=mmss(L);
    r.querySelector("span").textContent=!p?"Listo para empezar":p.phase==="descanso"?"Descanso":p.paused!=null?"En pausa · "+(p.mat||"Sin materia"):(p.mat||"Sin materia");
  }
  function renderPomo(){
    const p=pomo(),c=cfg(),C=2*Math.PI*54,ms=materias(),cur=p?p.mat:(mat||nowClass()||"");
    $("#esPomo").innerHTML=`<div class="es-ring" id="esRing"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div><b></b><span></span></div></div>
      ${p?`<div class="es-row" style="justify-content:center">${p.paused!=null?`<button class="cbtn" type="button" data-p="resume">Seguir</button>`:`<button class="cbtn" type="button" data-p="pause">Pausa</button>`}
        <button class="cbtn sec" type="button" data-p="stop">${p.phase==="descanso"?"Saltar descanso":"Terminar"}</button></div>
        ${p.phase==="foco"?`<p class="es-help" style="text-align:center">Si terminas antes, se guarda lo que llevas (desde 5 min).</p>`:""}`
      :`<form class="cform" id="esPForm"><label><span class="es-sr">Materia</span><select id="esPMat" aria-label="Materia"><option value="">Sin materia</option>${ms.map(m=>`<option ${norm(m)===norm(cur)?"selected":""}>${esc(m)}</option>`).join("")}</select></label>
        <div class="es-presets">${[[25,5],[50,10],[90,15]].map(([f,d])=>`<button type="button" class="es-chip" data-pre="${f},${d}" aria-pressed="${c.foco===f&&c.descanso===d}">${f} min<small>${d} de descanso</small></button>`).join("")}</div>
        <div class="btns" style="text-align:center"><button class="cbtn" type="submit">Empezar ${c.foco} min</button></div></form>`}`;
    drawRing();renderTime();
  }
  function renderTime(){
    const t=today(),tm=list(K.time),sum=l=>l.reduce((a,s)=>a+(+s.m||0),0);
    const by=new Map();for(const s of tm.filter(s=>diffD(s.d,t)<30)){const k=norm(s.mat);const o=by.get(k)||{mat:s.mat,m:0,w:0};o.m+=+s.m||0;if(diffD(s.d,t)<7)o.w+=+s.m||0;by.set(k,o)}
    const rows=[...by.values()].sort((a,b)=>b.m-a.m),mx=Math.max(1,...rows.map(r=>r.m));
    const exs=upcoming().filter(e=>diffD(t,e.date)<=21).slice(0,4).map(e=>{const m=examMat(e),from=addD(e.date,-Math.max(7,+e.lead||7));return {e,m,min:sum(tm.filter(s=>s.d>=from&&sameMat(s.mat,m)))}});
    const days=[...Array(7)].map((_,i)=>addD(t,i-6)),dm=days.map(d=>sum(tm.filter(s=>s.d===d))),dx=Math.max(1,...dm);
    $("#esTime").hidden=!rows.length&&!exs.length;
    $("#esTime").innerHTML=`<h3>Tus horas</h3>
      <div class="es-stat"><div><b>${hm(sum(tm.filter(s=>s.d===t)))}</b><span>hoy</span></div><div><b>${hm(sum(tm.filter(s=>diffD(s.d,t)<7)))}</b><span>7 días</span></div><div><b>${hm(sum(tm.filter(s=>diffD(s.d,t)<30)))}</b><span>30 días</span></div></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:90px;margin:4px 0 4px">${dm.map((m,i)=>`<div title="${nice(days[i])}: ${hm(m)}" style="height:${Math.max(3,m/dx*100)}%;background:${days[i]===t?"var(--orange)":"var(--green-3)"};border-radius:6px 6px 2px 2px;opacity:${m?1:.25}"></div>`).join("")}</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;font:600 .66rem var(--f-mono);color:var(--muted);text-align:center">${days.map(d=>"DLMMJVS"[parseD(d).getDay()]).join("</span><span>").replace(/^/,"<span>")+"</span>"}</div>
      ${exs.length?`<h4 class="es-h4">Antes de tus exámenes</h4>${exs.map(x=>`<p class="es-help" style="margin:5px 0"><b>${esc(x.e.name)}</b> (${diffD(t,x.e.date)===0?"hoy":"en "+diffD(t,x.e.date)+" d"}) · llevas <b>${hm(x.min)}</b>${x.m?" de "+esc(x.m):""}</p>`).join("")}`:""}
      ${rows.length?`<details class="es-aj"><summary>Por materia<small>30 días</small></summary><div class="es-bars">${rows.map(r=>`<div><span>${esc(r.mat)}</span><b>${hm(r.m)}</b><em><i style="width:${r.m/mx*100}%;background:var(--orange)"></i></em></div>`).join("")}</div></details>`:""}`;
  }
  function bindPomo(){
    $("#esPomo").addEventListener("click",ev=>{
      const pr=ev.target.closest("[data-pre]");if(pr){const [f,d]=pr.dataset.pre.split(",").map(Number);set(K.cfg,JSON.stringify(Object.assign(cfg(),{foco:f,descanso:d})));renderPomo();return}
      const b=ev.target.closest("[data-p]");if(!b)return;const p=pomo();if(!p)return;
      if(b.dataset.p==="pause"){p.paused=left(p);setPomo(p)}
      else if(b.dataset.p==="resume"){p.end=Date.now()+p.paused*1000;p.paused=null;setPomo(p)}
      else if(b.dataset.p==="stop"){if(p.phase==="foco"){const done=(p.len-left(p))/60;if(done>=5)logTime(p.mat,done)}setPomo(null);document.title="Estudio · Carrera de Medicina"}
      renderPomo();renderHero();
    });
    $("#esPomo").addEventListener("submit",ev=>{ev.preventDefault();startPomo("foco",cfg().foco,$("#esPMat").value)});
  }

  /* ===== Notas rápidas por clase ===== */
  function nowClass(){
    const h=list("carrera-horario"),d=new Date(),dow=(d.getDay()+6)%7,min=d.getHours()*60+d.getMinutes(),m=t=>{const x=/^(\d{1,2}):(\d{2})$/.exec(t||"");return x?+x[1]*60+ +x[2]:null};
    const c=h.find(x=>Array.isArray(x.days)&&x.days.includes(dow)&&m(x.start)!=null&&min>=m(x.start)-15&&min<=m(x.end)+45);return c?c.mat:"";
  }
  let editing=null,nq="",nAb=null;/* nAb: formulario abierto; se abre solo en clase o con un borrador a medias */
  const safeName=s=>String(s).replace(/[\\/:*?"<>|#^\[\]]/g," ").replace(/\s+/g," ").trim().slice(0,90);
  const noteMd=n=>`---\nmateria: "${String(n.mat).replace(/"/g,"'")}"\nfecha: ${n.f}\ntags: [medicina, clase]\n---\n# ${n.t}\n\n${n.x}\n`;
  const obsUrl=n=>"obsidian://new?vault=CASA&file="+encodeURIComponent("Medicina/Notas de clase/"+safeName(n.mat||"Sin materia")+"/"+n.f+" "+safeName(n.t))+"&content="+encodeURIComponent(noteMd(n))+"&overwrite=true";
  function renderNotes(){
    if(nAb===null)nAb=!!(nowClass()||(get("__medsync_notadraft")||"").trim());
    const ns=list(K.notes).filter(n=>sameMat(n.mat,mat)&&(!nq||norm(n.t+" "+n.x+" "+n.mat).includes(norm(nq)))).sort((a,b)=>b.f.localeCompare(a.f)||b.u-a.u);
    const by=new Map();ns.forEach(n=>{const k=n.mat||"Sin materia";(by.get(k)||by.set(k,[]).get(k)).push(n)});
    const mac=location.protocol==="app:";
    const box=$("#esNotes"),focus=document.activeElement&&document.activeElement.id==="esNQ";
    const hay=list(K.notes).length;
    box.innerHTML=`<div class="es-nh"><h3>Notas</h3>${nAb?"":`<button class="cbtn" type="button" data-nueva>Nueva nota</button>`}</div>
      ${hay?`<div class="es-nf"><input id="esNQ" type="search" placeholder="Buscar en tus notas…" value="${esc(nq)}">${selMat()}</div>`:""}
      ${ns.length?[...by].map(([m,l])=>`<h4 class="es-h4">${esc(m)} <small class="es-mut">(${l.length})</small></h4>${l.map(n=>`<details class="es-note"><summary><b>${esc(n.t)}</b><small>${nice(n.f)}${n.o?" · en Obsidian":""}</small></summary>
        <div class="es-x">${esc(n.x)}</div><div class="es-row">${mac?"":`<a class="mini" href="${esc(obsUrl(n))}" data-obs="${esc(n.id)}">Mandar a Obsidian</a>`}<button class="mini" type="button" data-copy="${esc(n.id)}">${mac?"Copiar para Obsidian":"Copiar"}</button><button class="mini" type="button" data-edit="${esc(n.id)}">Editar</button><button class="mini" type="button" data-ndel="${esc(n.id)}">Borrar</button></div></details>`).join("")}`).join("")
      :hay?`<p class="es-mut">No encontré notas con eso.</p>`:nAb?"":`<div class="es-vac">${placa("expediente","g")}<b>Aún no tienes notas</b><p>Escribe la primera en clase. Se guarda en tu Mac y tu cel.</p></div>`}
      ${ns.length?`<details class="es-aj"><summary>Cómo llevarlas a Obsidian</summary><p class="es-help">${mac?"En la app de Mac usa “Copiar para Obsidian” y pégala en tu bóveda CASA (Medicina › Notas de clase). Desde el cel o el navegador, “Mandar a Obsidian” la crea sola.":"“Mandar a Obsidian” la crea en tu bóveda CASA, en Medicina › Notas de clase › materia (necesitas Obsidian instalado en este aparato)."}</p></details>`:""}`;
    if(focus){const i=$("#esNQ");i.focus();i.setSelectionRange(i.value.length,i.value.length)}
    renderNForm();
  }
  function renderNForm(){
    $("#esNForm").hidden=!nAb&&!editing;
    const n=editing?list(K.notes).find(x=>x.id===editing):null,cls=nowClass(),d=new Date();
    const keep=$("#esNForm").querySelector("#esNX");if(keep&&!n&&keep.value&&document.activeElement===keep)return;
    $("#esNForm").innerHTML=`<h3>${n?"Editar nota":"Nueva nota"}${cls&&!n?` <small>en clase de ${esc(cls)}</small>`:""}</h3>
      <form class="cform" id="esNF" autocomplete="off">
        <div class="row2"><label>Materia<input id="esNM" list="esMatList" maxlength="80" value="${esc(n?n.mat:(cls||mat))}" required></label><label>Fecha<input id="esND" type="date" value="${esc(n?n.f:today())}" required></label></div>
        <label>Título<input id="esNT" maxlength="120" value="${esc(n?n.t:"Clase del "+d.getDate()+" de "+["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][d.getMonth()])}" required></label>
        <label>Nota<textarea class="es-ta" id="esNX" maxlength="40000" placeholder="Lo que dijo el profe, lo que viene en el examen, dudas…" required>${esc(n?n.x:(get("__medsync_notadraft")||""))}</textarea></label>
        <div class="btns"><button class="cbtn" type="submit">${n?"Guardar cambios":"Guardar nota"}</button> <button class="cbtn sec" type="button" id="esNCancel">${n?"Cancelar":"Cerrar"}</button></div></form>`;
  }
  function bindNotes(){
    $("#esNotes").addEventListener("input",ev=>{if(ev.target.id==="esNQ"){nq=ev.target.value;renderNotes()}});
    $("#esNotes").addEventListener("click",ev=>{
      if(ev.target.closest("[data-nueva]")){nAb=true;renderNotes();$("#esNX").focus();return}
      const t=ev.target.closest("[data-copy],[data-edit],[data-ndel],[data-obs]");if(!t)return;
      const id=t.dataset.copy||t.dataset.edit||t.dataset.ndel||t.dataset.obs,items=list(K.notes),n=items.find(x=>x.id===id);if(!n)return;
      if(t.dataset.copy){const txt=noteMd(n);(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{t.textContent="¡Copiada!"},()=>{t.textContent="No se pudo copiar"});return}
      if(t.dataset.obs){n.o=Date.now();saveList(K.notes,items);setTimeout(renderNotes,800);return}
      if(t.dataset.edit){editing=id;nAb=true;renderNotes();$("#esNX").focus();return}
      if(!t.classList.contains("warn")){t.classList.add("warn");t.textContent="¿Seguro?";return}
      saveList(K.notes,items.filter(x=>x.id!==id));if(editing===id)editing=null;renderNotes();
    });
    $("#esNForm").addEventListener("input",ev=>{if(ev.target.id==="esNX"&&!editing)set("__medsync_notadraft",ev.target.value)});
    $("#esNForm").addEventListener("click",ev=>{if(ev.target.id==="esNCancel"){editing=null;nAb=false;$("#esNX").value="";/* un borrador a medias no se pierde: sigue en «Nueva nota» */renderNotes();$("#esNotes [data-nueva]").focus()}});
    $("#esNForm").addEventListener("submit",ev=>{ev.preventDefault();
      const items=list(K.notes),v={mat:$("#esNM").value.trim(),f:$("#esND").value||today(),t:$("#esNT").value.trim(),x:$("#esNX").value,u:Date.now()};
      if(editing){const n=items.find(x=>x.id===editing);if(n)Object.assign(n,v,{o:0})}else items.push(Object.assign({id:uid("n")},v));
      saveList(K.notes,items);editing=null;nAb=false;set("__medsync_notadraft","");$("#esNX").value="";renderNotes()});
  }

  /* ===== Calificaciones: ¿cuánto necesito sacar? (por materia, con el peso de cada parcial) ===== */
  const DEF=[["Parcial 1",25],["Parcial 2",25],["Parcial 3",25],["Final",25]];
  function calcMount(){
    const anchor=document.querySelector('#grades details[data-fold="gr-set"]');if(!anchor||document.getElementById("gpCalc"))return;
    anchor.insertAdjacentHTML("beforebegin",`<details class="ccard udet fold" data-fold="gr-parc" id="gpCalc"><summary><h3>¿Cuánto necesito sacar? <small>por materia</small></h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
      <form class="cform" autocomplete="off"><div class="row2"><label>Materia<input id="gpMat" list="gpMats" maxlength="80" placeholder="Ej. Psiquiatría"><datalist id="gpMats"></datalist></label>
      <label>Tu meta<input id="gpMeta" type="number" min="0" max="10" step="0.1" inputmode="decimal" value="9"></label></div></form>
      <p class="gr-help">Pon el peso de cada evaluación (como viene en tu programa) y lo que sacaste. Deja vacía la calificación de lo que aún no presentas.</p>
      <table><thead><tr><th>Evaluación</th><th>Peso %</th><th>Calif.</th><th></th></tr></thead><tbody id="gpRows"></tbody></table>
      <div class="es-row" style="margin-top:8px;display:flex;gap:8px"><button class="mini" type="button" id="gpAdd">+ Evaluación</button></div>
      <div class="gp-out" id="gpOut"></div></details>`);
    const d=document.getElementById("gpCalc"),k="carrera-fold-gr-parc",v=get(k);if(v!=null)d.open=v==="1";d.addEventListener("toggle",()=>set(k,d.open?"1":"0"));
    const mi=$("#gpMat");$("#gpMats").innerHTML=[...new Set(CUR().concat(list(K.parc).map(x=>x.mat)))].map(m=>`<option value="${esc(m)}">`).join("");
    const first=list(K.parc).sort((a,b)=>(b.u||0)-(a.u||0))[0];mi.value=first?first.mat:(CUR()[1]||CUR()[0]||"");
    const rec=()=>{const m=mi.value.trim();return list(K.parc).find(x=>norm(x.mat)===norm(m))};
    function draw(){const r=rec(),evs=r?r.evs:DEF.map(([n,p])=>({n,p,c:""}));$("#gpMeta").value=r&&r.meta?r.meta:9;
      $("#gpRows").innerHTML=evs.map((e,i)=>`<tr data-i="${i}"><td><input data-f="n" value="${esc(e.n)}" maxlength="40"></td><td><input data-f="p" type="number" min="0" max="100" step="1" inputmode="numeric" value="${e.p===""?"":esc(e.p)}"></td><td><input data-f="c" type="number" min="0" max="10" step="0.1" inputmode="decimal" value="${e.c===""||e.c==null?"":esc(e.c)}"></td><td><button class="gp-x" type="button" data-rm="${i}" aria-label="Quitar">×</button></td></tr>`).join("");out()}
    function read(){return [...$("#gpRows").querySelectorAll("tr")].map(tr=>{const g=f=>tr.querySelector(`[data-f="${f}"]`).value;return {n:g("n"),p:g("p")===""?"":+g("p"),c:g("c")===""?"":Math.max(0,Math.min(10,+String(g("c")).replace(",",".")))}})}
    function save(){const m=mi.value.trim();if(!m)return;const items=list(K.parc).filter(x=>norm(x.mat)!==norm(m));items.push({id:norm(m).replace(/ /g,"-"),mat:m,meta:+$("#gpMeta").value||9,evs:read(),u:Date.now()});saveList(K.parc,items);out()}
    function out(){
      const evs=read(),min=(J("carrera-calificaciones",{}).min)||7.5,meta=+$("#gpMeta").value||9,f=n=>String(Number((+n).toFixed(2)));
      const P=evs.reduce((a,e)=>a+(+e.p||0),0),done=evs.filter(e=>e.c!==""&&+e.p>0),R=evs.filter(e=>e.c===""&&+e.p>0).reduce((a,e)=>a+ +e.p,0);
      const pts=done.reduce((a,e)=>a+e.c*e.p/100,0),wd=done.reduce((a,e)=>a+ +e.p,0);
      const need=g=>R>0?(g-pts)/(R/100):null;
      const line=(g,lbl)=>{const x=need(g);if(R===0)return pts>=g-1e-9?`✓ ${lbl} (${f(g)}): ya lo tienes.`:`✗ ${lbl} (${f(g)}): no se alcanzó.`;
        return x<=0?`✓ ${lbl} (${f(g)}): ya lo tienes asegurado aunque saques 0 en lo que falta.`:x>10?`✗ ${lbl} (${f(g)}): ya no alcanza ni con 10 (máximo posible: ${f(pts+R/10)}).`:`Para ${lbl.toLowerCase()} (${f(g)}) necesitas <b>${f(x)}</b> en promedio en lo que falta (${R}% de la calificación).`};
      $("#gpOut").innerHTML=(P!==100?`<p class="cerr">Los pesos suman ${P}%; deberían sumar 100%.</p>`:"")
        +(done.length?`<p>Llevas <b>${f(pts/(wd/100))}</b> en lo que ya presentaste (${wd}% de la materia, ${f(pts)} puntos de 10).</p>`:`<p class="gr-help">Pon al menos una calificación para calcular.</p>`)
        +(done.length?`<p>${line(min,"Pasar")}</p><p>${line(meta,"Tu meta")}</p>`:"");
    }
    mi.addEventListener("change",draw);
    $("#gpRows").addEventListener("input",save);$("#gpMeta").addEventListener("input",save);
    $("#gpRows").addEventListener("click",ev=>{const b=ev.target.closest("[data-rm]");if(!b)return;b.closest("tr").remove();save()});
    $("#gpAdd").addEventListener("click",()=>{$("#gpRows").insertAdjacentHTML("beforeend",`<tr><td><input data-f="n" value="Evaluación" maxlength="40"></td><td><input data-f="p" type="number" min="0" max="100" step="1" value=""></td><td><input data-f="c" type="number" min="0" max="10" step="0.1" value=""></td><td><button class="gp-x" type="button" data-rm="x">×</button></td></tr>`);save()});
    draw();
  }

  /* botón en la portada (junto a Calificaciones) */
  function button(){
    if(document.getElementById("esBtn"))return;const gr=document.getElementById("grBtn");if(!gr)return;
    gr.insertAdjacentHTML("afterend",`<a class="theme" id="esBtn" href="#estudio">${ICO.book}<span>Estudio</span></a>`);
  }
  function boot(){
    ajLeal();
    button();calcMount();
    if(!document.getElementById("esStyle0")){const s=document.createElement("style");s.id="esStyle0";s.textContent="@media (max-width:560px){#esBtn span{display:none}}";document.head.appendChild(s)}
    mount();
    if(location.hash==="#estudio")open();
    /* si el contador está corriendo, que se vea la píldora aunque no abras Estudio */
    tickPomo();
  }
  window.Estudio={open,close,anking,examMat:e=>examMat(e),
    /* hay algo a medias que se perdería al recargar (examen en curso o texto escrito) */
    busy:()=>!!(exam&&!exam.done)||[...document.querySelectorAll("#estudio textarea")].some(t=>t.value.trim()),
    /* para «Qué repasar hoy» (repaso.js): los mismos mazos por materia que la pestaña Tarjetas */
    /* para «Practicar» de cada subtema (practica.js): tarjetas por «almacén|llave» y preguntas por id */
    banco:()=>Promise.all([loadBank(),loadSRS()]).then(()=>{const cards=new Map();for(const d of decks())for(const x of d.cards())cards.set(x.st.id+"|"+x.k,x);return {cards,qs:new Map(BANK.q.map(q=>[q.id,q]))}}),
    decks:()=>decks(),ready:()=>Promise.all([loadBank(),loadSRS()]),
    /* para «Repaso de hoy» y «Mi progreso»: tus preguntas contestadas (con tema) y las que fallaste la última vez */
    preguntas:()=>loadBank().then(()=>{const pm=qprog();return allQs().filter(q=>pm.has(q.id)).map(q=>{const p=pm.get(q.id);return {id:q.id,mat:q.mat,gid:q.gid||"",t:q.t||"",ok:p.ok||0,ko:p.ko||0,last:p.last,u:p.u||""}})}),
    /* abre Estudio con un examen corto (modo estudio, sin reloj) de las preguntas que fallaste; mat vacío = todas */
    repasarFalladas:(m,n)=>{window.__fromHome=null;tab="examen";set(K.tab,tab);exam=null;clearInterval(exTimer);
      const run=()=>loadBank().then(()=>{mat=m||"";const pm=qprog(),f=allQs().filter(q=>sameMat(q.mat,mat)&&(p=>p&&p.ko>0&&p.last===0)(pm.get(q.id)));begin(shuffle(f).slice(0,n||10),0,true,"");render()});
      if(location.hash==="#estudio"&&ready&&!$("#estudio").hidden)run();else{location.hash="estudio";setTimeout(run,30)}}};
  if(location.hash==="#mat-anking")anking();
  /* AnKing vive dentro de Estudio: en la app no hace falta su propio botón en la portada (el artefacto, sin Estudio, lo conserva) */
  {const ak=document.getElementById("akBtn");if(ak)ak.remove()}
  if(document.readyState==="loading")addEventListener("DOMContentLoaded",boot);else boot();
})();
