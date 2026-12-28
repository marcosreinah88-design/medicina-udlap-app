/* Carrera de Medicina · «Mi progreso» (ruta #progreso) + cuenta regresiva de exámenes en la portada.
   - Mi progreso: racha de estudio, calendario de actividad, subtemas vistos por materia (los registra amboss.js
     dentro de cada guía en carrera-vistos), tarjetas repasadas (carrera-srs-dias), aciertos en preguntas y casos,
     puntos débiles (temas con más fallos en Estudio, casos de las guías, Simulador y Examen de Gastro) y tus notas
     por subtema (carrera-notas-sub) con «Copiar todas para Obsidian».
   - Portada («Tu día»): tira «Mi progreso» con la racha y la cuenta regresiva de cada examen próximo, ligada al
     plan de estudio por examen del Calendario (temas hechos y lo que toca hoy, de carrera-calendario y carrera-plan-hist).
   Solo lee lo que ya guardan las otras partes (todo se sincroniza con sync.js); no guarda datos propios.
   TOT = subtemas de cada guía (lo arma tools-progreso/totales.py con la lista de tools-amboss/harvest.js).
   Respeta modo oscuro y Reducir movimiento. */
(()=>{
  if(window.Progreso)return;
  const TOT=/*TOT*/{"s1/guias/anatomofisiologia.html":32,"s1/guias/bioquimica.html":34,"s1/guias/embriologia-genetica.html":25,"s1/guias/histologia.html":29,"s1/guias/simulacion-i.html":31,"s2/guias/anatomia-humana-i.html":38,"s2/guias/biologia-celular.html":34,"s2/guias/fisiologia.html":36,"s2/guias/simulacion-ii.html":22,"s3/anatomia/index.html":57,"s3/farmacologia/index.html":67,"s3/fisiologia-clinica/index.html":55,"s3/microbiologia/index.html":34,"s3/propedeutica/index.html":52,"s3/simulacion-iii/index.html":30,"s4/apps/cirugia.html":118,"s4/apps/farmacologia-ii.html":169,"s4/apps/hematologia.html":105,"s4/apps/inmunologia.html":17,"s4/apps/nutricion.html":44,"s4/apps/simulacion-iv.html":24,"s5/cirugia/index.html":67,"s5/esofago/index.html":46,"s5/gastro/index.html":239,"s5/hepatobiliar/index.html":128,"s5/imagenologia/index.html":120,"s5/oftalmo/index.html":63,"s5/otorrino/index.html":77,"s5/psiquiatria/index.html":98,"s6/artefactos/infectologia.html":73,"s6/artefactos/salud-publica.html":11,"s6/dermatologia/index.html":118,"s6/nefrologia/index.html":32,"s6/neurologia/index.html":54,"s6/obstetricia/index.html":173,"s7/cardiologia/index.html":82,"x/signos/index.html":18,"x/triage/index.html":10}/*/TOT*/;
  const $=s=>document.querySelector(s);
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const J=(k,d)=>{try{const v=JSON.parse(get(k)||"null");return v==null?d:v}catch(e){return d}};
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const nf=n=>Math.round(n).toLocaleString("es-MX");
  const pl=(n,a,b)=>n===1?a:b;
  const pad=n=>String(n).padStart(2,"0");
  const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const parseD=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
  const diffD=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
  const addD=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
  const DIAS=["dom","lun","mar","mié","jue","vie","sáb"],MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const pct=(a,b)=>b?Math.round(100*a/b):0;
  const col=p=>p>=80?"var(--pg-ok)":p>=60?"var(--pg-mid)":"var(--pg-bad)";
  const today=()=>ymd(new Date());
  const GL=()=>{try{return typeof G!=="undefined"?G:[]}catch(e){return []}};
  const gFile=g=>{try{return typeof guideFile==="function"?guideFile(g):""}catch(e){return ""}};
  const goTo=h=>{close();setTimeout(()=>{if(typeof go==="function")go(h);else location.hash=h},30)};

  /* ===== datos ===== */
  /* actividad por día: t tarjetas, p preguntas, c casos, v subtemas vistos, m minutos de estudio */
  function activity(){
    const A={},a=(d,k,n)=>{if(!d||!n)return;const x=A[d]||(A[d]={t:0,p:0,c:0,v:0,m:0});x[k]+=n};
    const D=(J("carrera-srs-dias",{})||{}).d||{};
    for(const d in D)for(const m in D[d]){const r=D[d][m]||[];a(d,"t",(+r[0]||0)+(+r[1]||0)+(+r[2]||0)+(+r[3]||0))}
    const sims=J("carrera-simulacros",{})||{};(Array.isArray(sims.items)?sims.items:[]).forEach(s=>s&&a(s.d,"p",+s.n||0));
    const dy=ms=>ms?ymd(new Date(ms)):"";
    const ex=J("examen-gastro-dxtx-mem-v1",{})||{};for(const id in ex.p||{})a(dy(ex.p[id]&&ex.p[id].u),"p",1);
    const cc=J("carrera-casos",{})||{};for(const g in cc)for(const id in cc[g]||{}){const x=cc[g][id];if(Array.isArray(x))a(dy(x[3]),"c",1)}
    const sm=J("sim-gastro-final-v1",{})||{};for(const id in sm.p||{})a(dy(sm.p[id]&&sm.p[id].u),"c",1);
    /*imagenes*/const bi=J("carrera-banco-imagenes",{})||{};for(const id in bi.r||{})a(dy(bi.r[id]&&bi.r[id].u),"c",1);/*/imagenes*/
    /*algoritmos*/const al=J("carrera-algoritmos",{})||{};for(const id in al.r||{})a(dy(al.r[id]&&al.r[id].u),"c",1);/*/algoritmos*/
    /*casosex*/const bc=J("carrera-banco-casos",{})||{};for(const id in bc.r||{})a(dy(bc.r[id]&&bc.r[id].u),"c",1);/*/casosex*/
    const vi=J("carrera-vistos",{})||{};for(const pg in vi)for(const k in vi[pg]||{})a(vi[pg][k],"v",1);
    const tm=J("carrera-estudio-tiempo",{})||{};(Array.isArray(tm.items)?tm.items:[]).forEach(s=>s&&a(s.d,"m",+s.m||0));
    return A;
  }
  const busy=x=>x&&(x.t||x.p||x.c||x.v||x.m);
  function streak(A){
    const t=today();let d=busy(A[t])?t:addD(t,-1),cur=0;
    while(busy(A[d])){cur++;d=addD(d,-1)}
    const days=Object.keys(A).filter(k=>busy(A[k])).sort();let best=0,run=0,prev="";
    for(const k of days){run=prev&&diffD(prev,k)===1?run+1:1;best=Math.max(best,run);prev=k}
    return {cur,best:Math.max(best,cur),hoy:!!busy(A[t]),dias:days.length};
  }
  function cards(){
    const S=J("carrera-srs-dias",{})||{},D=S.d||{},N=S.n||{},t=today();let hoy=0,w=0,m=0,all=0,ms=0;const by={},last=[];
    for(const d in D){const age=diffD(d,t);for(const k in D[d]){const r=D[d][k]||[],n=(+r[0]||0)+(+r[1]||0)+(+r[2]||0)+(+r[3]||0);all+=n;ms+=+r[4]||0;
      if(age===0)hoy+=n;if(age>=0&&age<7)w+=n;if(age>=0&&age<30){m+=n;const nm=N[k]||k.replace(/^anking-/,"AnKing · ");by[nm]=(by[nm]||0)+n}}}
    for(let i=13;i>=0;i--){const d=addD(t,-i);let n=0;for(const k in D[d]||{}){const r=D[d][k]||[];n+=(+r[0]||0)+(+r[1]||0)+(+r[2]||0)+(+r[3]||0)}last.push([d,n])}
    return {hoy,w,m,all,mins:Math.round(ms/6e4),by:Object.entries(by).sort((a,b)=>b[1]-a[1]),last};
  }
  /* subtemas vistos por guía (páginas de G) */
  function seen(){
    const vi=J("carrera-vistos",{})||{},rows=[];let v=0,n=0;
    for(const g of GL()){const f=gFile(g);if(!f||!TOT[f])continue;const tot=TOT[f],k=Object.keys(vi[f]||{}).length,x=Math.min(k,tot);
      rows.push({g,f,v:x,n:tot});v+=x;n+=tot}
    for(const f in vi){if(!/^x\//.test(f)||!TOT[f])continue;const id=f.split("/")[1],k=Math.min(Object.keys(vi[f]).length,TOT[f]);rows.push({g:{id,sem:99,title:MATX[id]||id},f,v:k,n:TOT[f],x:1});v+=k;n+=TOT[f]}
    return {rows,v,n};
  }
  /* subtemas vistos por semestre, para los anillos de la portada */
  function porSemestre(){const o={};for(const r of seen().rows){if(r.x)continue;const s=o[r.g.sem]||(o[r.g.sem]={v:0,n:0});s.v+=r.v;s.n+=r.n}return o}
  /* subtemas vistos por guía {id:{v,n}} y días con actividad, para las portadas */
  function porGuia(){const o={};for(const r of seen().rows)if(!r.x)o[r.g.id]={v:r.v,n:r.n};return o}
  function dias(){const A=activity();return Object.keys(A).filter(k=>busy(A[k]))}
  const MATX={signos:"Signos vitales",triage:"Triage"};
  function scores(){
    const out={};
    const sims=J("carrera-simulacros",{})||{};let n=0,ok=0;(Array.isArray(sims.items)?sims.items:[]).forEach(s=>{if(s){n+=+s.n||0;ok+=+s.ok||0}});out.es={n,ok};
    const ex=J("examen-gastro-dxtx-mem-v1",{})||{};let en=0,eo=0,ef=0;for(const id in ex.p||{}){const r=ex.p[id];if(!r||(r.u||0)<(ex.z||0))continue;en++;if(r.l===1)eo++;else if(r.l===0)ef++}out.egx={n:en,ok:eo,f:ef};
    const cc=J("carrera-casos",{})||{};let ci=0,ca=0,cr=0,cf=0;for(const g in cc)for(const id in cc[g]||{}){const x=cc[g][id];if(!Array.isArray(x))continue;cr++;ca+=+x[0]||0;ci+=+x[1]||0;if(x[1]&&!x[2])cf++}out.cc={n:ci,ok:ca,res:cr,f:cf};
    const sm=J("sim-gastro-final-v1",{})||{};let sd=0,sf=0,sn=0;for(const id in sm.p||{}){const r=sm.p[id];if(!r||(r.u||0)<(sm.z||0)||r.l==null)continue;sn++;if(r.l>=85)sd++;else sf++}out.sim={n:sn,dom:sd,f:sf};
    return out;
  }
  /* puntos débiles: temas con ≥3 intentos y menos de 75 % de aciertos */
  const CC={};const ccJ=g=>CC[g]?Promise.resolve(CC[g]):fetch("casos/"+g+".json",{cache:"force-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>CC[g]=d);
  let SIM=null;const simJ=()=>SIM?Promise.resolve(SIM):fetch("s5/simulador-casos-gastro/casos.json",{cache:"force-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>SIM=d);
  async function weak(){
    const W=[],add=(o)=>{if(o.n>=3&&pct(o.ok,o.n)<75)W.push(o)};
    if(window.Estudio&&Estudio.preguntas){try{const l=await Estudio.preguntas(),by=new Map();
      for(const q of l){const k=q.mat+"|"+q.t,x=by.get(k)||{src:"Preguntas de Estudio",mat:q.mat,t:q.t,gid:q.gid,ok:0,n:0,f:0};x.ok+=+q.ok||0;x.n+=(+q.ok||0)+(+q.ko||0);if(q.last===0)x.f++;by.set(k,x)}
      by.forEach(x=>add(Object.assign(x,{k:"es"})))}catch(e){}}
    const cc=J("carrera-casos",{})||{};
    for(const g of Object.keys(cc)){const d=await ccJ(g);if(!d||!Array.isArray(d.c))continue;const t=new Map(d.c.map(c=>[c.id,c.t])),by=new Map();
      for(const id in cc[g]){const x=cc[g][id];if(!Array.isArray(x)||!t.has(id))continue;const k=t.get(id),o=by.get(k)||{k:"cc",src:"Casos clínicos",g,mat:d.n||g,t:k,ok:0,n:0,f:0};o.ok+=+x[0]||0;o.n+=+x[1]||0;if(x[1]&&!x[2])o.f++;by.set(k,o)}
      by.forEach(add)}
    const sm=J("sim-gastro-final-v1",{})||{};
    if(Object.keys(sm.p||{}).length){const d=await simJ();if(Array.isArray(d)){const t=new Map(d.map(c=>[c.id,c.tema])),by=new Map();
      for(const id in sm.p){const r=sm.p[id];if(!r||(r.u||0)<(sm.z||0)||!t.has(id)||!r.n)continue;const k=t.get(id),o=by.get(k)||{k:"sim",src:"Simulador de Gastro",mat:"Gastroenterología",t:k,ok:0,n:0,f:0};o.ok+=r.a||0;o.n+=r.n||0;if(r.l!=null&&r.l<85)o.f++;by.set(k,o)}
      by.forEach(add)}}
    const ex=scores().egx;if(ex.n>=5&&pct(ex.ok,ex.n)<75)W.push({k:"egx",src:"Examen de Gastro",mat:"Gastroenterología",t:"Diagnóstico, clasificación y tratamiento",ok:ex.ok,n:ex.n,f:ex.f});
    return W.sort((a,b)=>pct(a.ok,a.n)-pct(b.ok,b.n)||b.n-a.n).slice(0,10);
  }
  /* notas por subtema */
  function notes(){
    const N=J("carrera-notas-sub",{})||{},by=new Map();
    for(const id in N){const n=N[id];if(!n||!n.x)continue;const f=n.p||id.split("|")[0],g=GL().find(x=>gFile(x)===f),x=/^x\/([^/]+)/.exec(f);
      const name=g?g.title:x?(MATX[x[1]]||x[1]):f,o=by.get(name)||{name,g,x:x&&x[1],f,l:[]};o.l.push(Object.assign({id},n));by.set(name,o)}
    by.forEach(o=>o.l.sort((a,b)=>(b.u||0)-(a.u||0)));
    return [...by.values()].sort((a,b)=>((a.g&&a.g.sem)||99)-((b.g&&b.g.sem)||99)||a.name.localeCompare(b.name,"es"));
  }
  const noteMd=(o,n)=>`## ${n.s||n.c}\n_${[n.c&&n.s?n.c:"",o.name].filter(Boolean).join(" · ")}_\n\n${n.x}\n`;

  /* ===== exámenes y cuenta regresiva (Calendario + plan de estudio) ===== */
  function exams(){
    const c=J("carrera-calendario",{})||{},t=today(),H=J("carrera-plan-hist",{})||{},done=c.done||{},plan=H[t]||[];
    return (Array.isArray(c.exams)?c.exams:[]).filter(e=>e&&e.name&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.date>=t&&diffD(t,e.date)<=60)
      .sort((a,b)=>a.date.localeCompare(b.date)).map(e=>{
        const tp=Array.isArray(e.topics)?e.topics:[],hechos=tp.filter((_,i)=>done[e.id+":t:"+i]).length;
        const hoy=plan.filter(k=>k.startsWith(e.id+":t:")),falta=hoy.filter(k=>!done[k]);
        return {e,d:diffD(t,e.date),n:tp.length,hechos,hoy:hoy.length,falta:falta.length,next:falta.map(k=>tp[+k.split(":t:")[1]]).filter(Boolean)}});
  }
  function left(x){/* para exámenes de hoy y mañana: horas que faltan hasta las 7 a. m. del día del examen */
    const z=parseD(x.e.date);z.setHours(7,0,0,0);const h=Math.max(0,Math.round((z-Date.now())/36e5));return h}

  /* ===== estilos ===== */
  const CSS=`
:root{--pg-ok:#1f9d6b;--pg-mid:#c9a24a;--pg-bad:#c0392b}
:root[data-theme="dark"]{--pg-ok:#5fd39a;--pg-mid:#e0bd6b;--pg-bad:#f2988f}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--pg-ok:#5fd39a;--pg-mid:#e0bd6b;--pg-bad:#f2988f}}
.pg-home{display:grid;gap:10px;margin-top:10px}
.pg-strip{display:flex;gap:12px;align-items:center;padding:10px 14px;border-radius:16px;text-decoration:none;color:var(--ink);background:color-mix(in srgb,var(--green-3,#0a7a55) 8%,var(--paper));border:1px solid color-mix(in srgb,var(--green-3,#0a7a55) 32%,var(--line));transition:background .15s,border-color .15s}
.pg-strip:hover{background:color-mix(in srgb,var(--green-3,#0a7a55) 14%,var(--paper));border-color:var(--green-3,#0a7a55)}
.pg-strip:focus-visible,.pg-ex:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.pg-fl{flex:none;min-width:46px;height:46px;padding:0 6px;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:2px;background:linear-gradient(150deg,var(--green-3,#0a7a55),var(--green-2,#003b2a));color:#fff;font:900 1.3rem/1 var(--f-display);font-stretch:80%}
.pg-fl svg{width:17px;height:17px;fill:#ffb37a;stroke:none}
.pg-fl.off{background:color-mix(in srgb,var(--line) 70%,var(--paper));color:var(--muted)}.pg-fl.off svg{fill:var(--muted)}
.pg-strip>span:not(.pg-fl){flex:1;min-width:0}
.pg-strip small{display:block;font:700 .6rem var(--f-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.pg-strip em{display:block;margin-top:2px;font-style:normal;font-weight:700;font-size:.9rem;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-strip>i{flex:none;font-style:normal;font:800 .82rem var(--f-display);color:var(--go,var(--green-3));white-space:nowrap}
.pg-racha{padding:14px 18px;gap:16px}.pg-racha .pg-fl{min-width:62px;height:62px;font-size:1.7rem;border-radius:14px}.pg-racha .pg-fl svg{width:20px;height:20px}
.pg-racha strong{display:block;font:800 1.08rem/1.2 var(--f-display)}.pg-racha em{white-space:normal;font-weight:600;font-size:.88rem}
.pg-racha small{margin-top:4px;font:500 .8rem/1.3 var(--f-display);letter-spacing:0;text-transform:none}
.pg-strip .pg-sem{flex:none!important;display:grid;grid-template-rows:repeat(7,9px);grid-auto-flow:column;grid-auto-columns:9px;gap:3px}
.pg-sem i{border-radius:2.5px;background:color-mix(in srgb,var(--ink) 11%,transparent)}.pg-sem .no{background:none}
.pg-sem .l1{background:color-mix(in srgb,var(--orange) 34%,var(--paper))}.pg-sem .l2{background:color-mix(in srgb,var(--orange) 58%,var(--paper))}.pg-sem .l3{background:color-mix(in srgb,var(--orange) 80%,var(--paper))}.pg-sem .l4{background:var(--orange)}
.pg-sem .td{outline:1.5px solid var(--ink);outline-offset:1px}
.pg-sem .dl{grid-row:1/8;display:grid;grid-template-rows:repeat(7,9px);gap:3px}.pg-sem .dl s{font:600 .56rem/9px var(--f-display);text-decoration:none;color:var(--muted)}
@media (max-width:560px){.pg-racha{flex-wrap:wrap;padding:14px}.pg-racha .pg-fl{min-width:54px;height:54px;font-size:1.45rem}.pg-strip.pg-racha em{font-size:.86rem}.pg-strip .pg-sem{width:100%;grid-template-rows:repeat(7,1fr);grid-auto-columns:1fr;gap:4px;height:112px}.pg-sem .dl{grid-template-rows:repeat(7,1fr);gap:4px}.pg-sem .dl s{line-height:12px;font-size:.62rem}}
.pg-exs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:10px}
.pg-ex{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 12px;align-items:center;padding:10px 12px;border-radius:16px;text-decoration:none;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-left:5px solid var(--c);transition:border-color .15s,transform .15s}
.pg-ex:hover{border-color:var(--c)}
.pg-cd{grid-row:span 3;width:58px;text-align:center;border-radius:12px;padding:7px 0 6px;background:var(--c);color:#fff;line-height:1}
.pg-cd b{display:block;font:900 1.6rem var(--f-display);font-stretch:75%;font-variant-numeric:tabular-nums}
.pg-cd small{display:block;margin-top:3px;font:700 .56rem var(--f-mono);letter-spacing:.06em;text-transform:uppercase;opacity:.92}
.pg-ex .nm{font-weight:800;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-ex .sub{font-size:.76rem;color:var(--muted);line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-ex .sub b{color:var(--orange-2,var(--orange))}.pg-ex .sub b.ok{color:var(--pg-ok)}
.pg-ex .bar{height:5px;border-radius:9px;background:color-mix(in srgb,var(--line) 80%,transparent);overflow:hidden}
.pg-ex .bar i{display:block;height:100%;background:var(--c);border-radius:9px}
.pg-ex.now .pg-cd{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 35%,transparent)}
@media (prefers-reduced-motion:no-preference){.pg-ex.now .pg-cd{animation:pgBeat 2.4s ease-in-out infinite}@keyframes pgBeat{0%,100%{transform:none}50%{transform:scale(1.04)}}}
@media (max-width:560px){.pg-strip{padding:9px;gap:9px;border-radius:14px}.pg-fl{min-width:38px;height:38px;font-size:1.1rem;border-radius:10px}.pg-strip em{font-size:.8rem}.pg-strip>i span{display:none}.pg-cd{width:50px}.pg-cd b{font-size:1.35rem}}
#progreso .pg-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}
#progreso .pg-k div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:11px 13px}
#progreso .pg-k b{display:block;font:800 1.5rem/1.1 var(--f-display)}#progreso .pg-k small{display:block;margin-top:3px;color:var(--on-green-mut,rgba(255,255,255,.75));font-size:.76rem;line-height:1.3}
#progreso .pg-big{display:flex;align-items:center;gap:12px;font:900 3.2rem/1 var(--f-display);font-stretch:80%}
#progreso .pg-big svg{width:40px;height:40px;fill:#ffb37a}
#progreso .pg-sub{margin:6px 0 0;color:var(--on-green-mut,rgba(255,255,255,.75));font-size:.95rem}#progreso .pg-sub b{color:#fff}
#progreso .pg-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px;align-items:start}
#progreso .pg-grid>div>.ccard+.ccard{margin-top:18px}
#progreso h3{margin:0 0 10px;font:800 1.05rem var(--f-display)}#progreso h3 small{font:600 .72rem var(--f-mono);color:var(--muted);letter-spacing:.06em;margin-left:6px}
#progreso .pg-note{font-size:.82rem;color:var(--muted);line-height:1.45;margin:10px 0 0}
#progreso .pg-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,13px);grid-auto-columns:13px;justify-content:start;gap:3px;overflow-x:auto;padding-bottom:2px}
#progreso .pg-heat i{width:13px;height:13px;border-radius:3px;background:color-mix(in srgb,var(--line) 70%,transparent)}
#progreso .pg-heat i.l1{background:color-mix(in srgb,var(--green-3,#0a7a55) 35%,var(--paper))}#progreso .pg-heat i.l2{background:color-mix(in srgb,var(--green-3,#0a7a55) 60%,var(--paper))}
#progreso .pg-heat i.l3{background:var(--green-3,#0a7a55)}#progreso .pg-heat i.l4{background:var(--orange)}#progreso .pg-heat i.td{outline:2px solid var(--orange);outline-offset:-1px}
#progreso .pg-hl{display:flex;gap:6px;align-items:center;justify-content:flex-end;font-size:.72rem;color:var(--muted);margin-top:6px}#progreso .pg-hl i{width:11px;height:11px;border-radius:3px;display:inline-block}
#progreso .pg-g{margin:14px 0 4px;font:700 .66rem var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}#progreso .pg-g:first-of-type{margin-top:4px}
#progreso .pg-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;width:100%;text-align:left;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;padding:7px 8px;cursor:pointer}
#progreso .pg-row:hover{background:color-mix(in srgb,var(--orange) 7%,transparent)}#progreso .pg-row:focus-visible{outline:2px solid var(--orange);outline-offset:1px}
#progreso .pg-row span{font-weight:700;font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#progreso .pg-row em{font-style:normal;font:700 .74rem var(--f-mono);color:var(--muted)}
#progreso .pg-row i{grid-column:1/-1;height:6px;border-radius:9px;background:color-mix(in srgb,var(--line) 80%,transparent);overflow:hidden}#progreso .pg-row i u{display:block;height:100%;border-radius:9px;background:var(--green-3,#0a7a55)}
#progreso .pg-bars{display:grid;grid-template-columns:repeat(14,1fr);gap:4px;align-items:end;height:110px}
#progreso .pg-bars div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px;font:600 .6rem var(--f-mono);color:var(--muted)}
#progreso .pg-bars i{display:block;width:100%;max-width:22px;min-height:2px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,var(--green-3,#0a7a55),var(--green,#00573c))}#progreso .pg-bars div.td i{background:linear-gradient(180deg,#ff9a57,var(--orange))}
#progreso .pg-kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 4px}#progreso .pg-kv div{border:1px solid var(--line);border-radius:12px;padding:8px 10px}
#progreso .pg-kv b{display:block;font:800 1.15rem var(--f-display)}#progreso .pg-kv small{color:var(--muted);font-size:.72rem}
#progreso .pg-top{display:grid;gap:5px;margin-top:8px;font-size:.84rem}#progreso .pg-top div{display:flex;justify-content:space-between;gap:10px}#progreso .pg-top span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#progreso .pg-top b{font:700 .78rem var(--f-mono);color:var(--muted)}
#progreso .pg-w{display:grid;gap:6px}
#progreso .pg-w button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:12px;padding:9px 12px;font:inherit;cursor:pointer}
#progreso .pg-w button:hover{border-color:color-mix(in srgb,var(--orange) 50%,var(--line))}#progreso .pg-w button:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
#progreso .pg-w b{flex:none;min-width:46px;text-align:center;border-radius:8px;padding:4px 6px;font:800 .82rem var(--f-mono);color:#fff}
#progreso .pg-w span{flex:1;min-width:0}#progreso .pg-w strong{display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#progreso .pg-w small{display:block;font-size:.74rem;color:var(--muted)}
#progreso .pg-w i{font-style:normal;font-weight:800;color:var(--orange-2,var(--orange))}
#progreso .pg-sc{display:grid;gap:8px}#progreso .pg-sc div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;font-size:.86rem}#progreso .pg-sc em{font-style:normal;font:700 .78rem var(--f-mono)}
#progreso .pg-sc small{grid-column:1/-1;color:var(--muted);font-size:.74rem}
#progreso .pg-nt details{border-top:1px solid var(--line);padding:6px 0}#progreso .pg-nt details:first-of-type{border-top:0}
#progreso .pg-nt summary{cursor:pointer;font-weight:700;font-size:.9rem;padding:4px 2px;display:flex;justify-content:space-between;gap:10px}#progreso .pg-nt summary small{font:600 .72rem var(--f-mono);color:var(--muted)}
#progreso .pg-n{margin:6px 0 4px 6px;padding:8px 10px;border-left:3px solid color-mix(in srgb,var(--orange) 55%,var(--line));border-radius:4px;background:color-mix(in srgb,var(--orange) 5%,transparent)}
#progreso .pg-n b{display:block;font-size:.84rem}#progreso .pg-n small{display:block;color:var(--muted);font-size:.72rem}#progreso .pg-n p{margin:5px 0 4px;font-size:.86rem;white-space:pre-wrap;overflow-wrap:anywhere}
#progreso .pg-n button{border:1px solid var(--line);background:transparent;color:var(--go,var(--green-3));border-radius:999px;padding:3px 10px;font:700 .74rem var(--f-display);cursor:pointer}
#progreso .pg-btns a{text-decoration:none}#progreso .pg-btns{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
#progreso .pg-msg{font-size:.8rem;color:var(--go,var(--green-3));font-weight:600}
@media (max-width:860px){#progreso .pg-grid{grid-template-columns:minmax(0,1fr)}#progreso .pg-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:420px){#progreso .pg-big{font-size:2.6rem}#progreso .pg-kv{grid-template-columns:repeat(2,minmax(0,1fr))}#progreso .pg-heat i{width:11px;height:11px}}
@media (prefers-reduced-motion:no-preference){#progreso:not([hidden]) .cal-body>.in{animation:pgIn .28s ease-out}@keyframes pgIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}
@media (prefers-reduced-motion:reduce){.pg-strip,.pg-ex{transition:none}}
`;
  const FLAME=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5 5 5.6 5 10.6A5 5 0 0 1 7 12.6c0-2.3 1-3.9 2.3-5.1-.1 1.8.6 3.1 1.9 3.6C11 8 10.6 5 12 2z"/></svg>`;
  const ICO=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>`;

  /* ===== portada: tira + cuenta regresiva ===== */
  let homeT=0;
  function home(){
    const hd=document.getElementById("homeToday");if(!hd)return;
    let w=document.getElementById("pgHome");
    if(!w){w=document.createElement("div");w.id="pgHome";w.className="pg-home";hd.appendChild(w)}
    const A=activity(),S=streak(A),t=today(),x=A[t]||{},X=exams();
    const bits=[];if(x.t)bits.push(`${nf(x.t)} ${pl(x.t,"tarjeta","tarjetas")}`);if(x.p)bits.push(`${x.p} ${pl(x.p,"pregunta","preguntas")}`);if(x.c)bits.push(`${x.c} ${pl(x.c,"caso","casos")}`);if(x.v)bits.push(`${x.v} ${pl(x.v,"subtema visto","subtemas vistos")}`);
    const dl=["L","M","M","J","V","S","D"],cel=[],ini=addD(t,-(7*11+(parseD(t).getDay()+6)%7));let act=0;
    for(let d=ini;d<=addD(ini,83);d=addD(d,1)){const y=A[d]||{},n=(y.t||0)+3*(y.p||0)+5*(y.c||0)+2*(y.v||0)+(y.m||0);if(n)act++;cel.push(`<i class="${d>t?"no":!n?"":n<15?"l1":n<50?"l2":n<120?"l3":"l4"}${d===t?" td":""}"></i>`)}
    const st=`<a class="pg-strip pg-racha" href="#progreso" aria-label="Racha de ${S.cur} ${pl(S.cur,"día","días")}; estudiaste ${act} ${pl(act,"día","días")} en las últimas 12 semanas. Ver mi progreso"><span class="pg-fl${S.cur?"":" off"}">${FLAME}${S.cur}</span><span><strong>${S.cur?pl(S.cur,"día seguido","días seguidos"):"Empieza tu racha hoy"}</strong><em>${bits.length?"Hoy: "+bits.join(" · "):S.cur?"Estudia algo hoy para no perder tu racha":"Repasa unas tarjetas o lee un subtema para empezar"}</em>${S.best?`<small>Mejor racha: ${S.best} · ${act} ${pl(act,"día","días")} en 12 semanas</small>`:""}</span><span class="pg-sem" aria-hidden="true"><span class="dl">${dl.map(x=>`<s>${x}</s>`).join("")}</span>${cel.join("")}</span></a>`;
    const ex=X.slice(0,3).map(o=>{const e=o.e,c=esc(e.color||"#00543c"),h=o.d<=1?left(o):0;
      const big=o.d===0?"HOY":o.d===1&&h<=30?h+"<span style=\"font-size:.55em\"> h</span>":o.d,unit=o.d===0?"es el examen":o.d===1&&h<=30?"faltan":pl(o.d,"día","días");
      const plan=o.n?(o.hoy?(o.falta?`Hoy toca: <b>${o.falta} ${pl(o.falta,"tema","temas")}</b>${o.next[0]?" · "+esc(o.next[0]):""}`:`<b class="ok">Plan de hoy hecho ✓</b>`):`${o.hechos}/${o.n} temas estudiados`):"Agrega sus temas para armar tu plan";
      const d=parseD(e.date);
      return `<a class="pg-ex${o.d<=1?" now":""}" href="#calendario" style="--c:${c}" aria-label="${esc(e.name)}: ${o.d===0?"hoy":o.d===1?"mañana":"en "+o.d+" días"}"><span class="pg-cd"><b>${big}</b><small>${unit}</small></span>
        <span class="nm">${esc(e.name)}</span><span class="sub">${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}${o.n?` · ${o.hechos}/${o.n} temas`:""}</span>
        ${o.n?`<span class="bar"><i style="width:${pct(o.hechos,o.n)}%"></i></span>`:""}<span class="sub" style="grid-column:2">${plan}</span></a>`}).join("");
    w.innerHTML=st+(ex?`<div class="pg-exs" role="list" aria-label="Cuenta regresiva de exámenes">${ex}</div>`:"");
  }
  function homeSoon(){clearTimeout(homeT);homeT=setTimeout(home,80)}

  /* ===== pantalla Mi progreso ===== */
  const html=`<div class="cal" id="progreso" hidden role="dialog" aria-modal="true" aria-labelledby="pgTtl">
  <div class="vbar gut"><a class="vbtn" href="#" id="pgBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a>
    <div class="ttl" id="pgTtl">${ICO}Mi progreso</div></div>
  <div class="cal-body gut"><div class="in" id="pgIn"></div></div></div>`;
  let ready=false,lastY=0,WK=null,wkP=null;
  function mount(){
    if(ready)return;ready=true;
    document.body.insertAdjacentHTML("beforeend",html);
    $("#pgBack").addEventListener("click",ev=>{ev.preventDefault();goHome()});
    $("#pgIn").addEventListener("click",onClick);
    document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!$("#progreso").hidden&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){ev.preventDefault();goHome()}});
  }
  const goHome=()=>{close();if(typeof go==="function")go("");else location.hash=""};
  function open(){
    mount();if(!$("#progreso").hidden)return;
    lastY=window.scrollY;$("#progreso").hidden=false;document.documentElement.style.overflow="hidden";document.title="Mi progreso · Carrera de Medicina";
    WK=null;draw();$("#progreso .cal-body").scrollTop=0;
    if(!wkP)wkP=weak().then(w=>{WK=w;wkP=null;draw()}).catch(()=>{WK=[];wkP=null;draw()});
  }
  function close(){
    if(!ready||$("#progreso").hidden)return;
    $("#progreso").hidden=true;document.documentElement.style.overflow="";document.title="Carrera de Medicina";
    requestAnimationFrame(()=>window.scrollTo(0,lastY));homeSoon();
  }
  function heat(A){
    const t=today(),end=parseD(t),start=new Date(end);start.setDate(start.getDate()-7*15-end.getDay());const cells=[];
    for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){const k=ymd(d),x=A[k]||{},n=(x.t||0)+3*(x.p||0)+5*(x.c||0)+2*(x.v||0)+(x.m||0);
      const l=!n?0:n<15?1:n<50?2:n<120?3:4;cells.push(`<i class="${l?"l"+l:""}${k===t?" td":""}" title="${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}: ${n?[x.t?x.t+" tarjetas":"",x.p?x.p+" preguntas":"",x.c?x.c+" casos":"",x.v?x.v+" subtemas vistos":"",x.m?x.m+" min":""].filter(Boolean).join(", "):"sin estudio"}"></i>`)}
    return cells.join("");
  }
  function draw(){
    if(!ready||$("#progreso").hidden)return;
    const A=activity(),S=streak(A),C=cards(),V=seen(),R=scores(),NT=notes(),now=new Date(),t=today();
    const nNotes=NT.reduce((a,o)=>a+o.l.length,0);
    let grp=null;
    const rows=V.rows.slice().sort((a,b)=>(a.g.sem||99)-(b.g.sem||99)||(b.v/b.n)-(a.v/a.n)).map(r=>{let h="";const gl=r.x?"Otros materiales":r.g.sem+"º semestre";if(gl!==grp){grp=gl;h=`<p class="pg-g">${gl}</p>`}
      return h+`<button class="pg-row" type="button" data-go="${r.x?"mat-"+esc(r.g.id):"guia-"+esc(r.g.id)}"><span>${esc(r.g.title)}</span><em>${r.v}/${r.n}</em><i><u style="width:${pct(r.v,r.n)}%"></u></i></button>`}).join("");
    const mx=Math.max(1,...C.last.map(x=>x[1]));
    const wk=WK==null?`<p class="pg-note" style="margin:0">Revisando tus respuestas…</p>`:WK.length?`<div class="pg-w">${WK.map((w,i)=>{const p=pct(w.ok,w.n);return `<button type="button" data-wk="${i}"><b style="background:${col(p)}">${p}%</b><span><strong>${esc(w.t||w.mat)}</strong><small>${esc(w.src)}${w.mat&&w.t?" · "+esc(w.mat):""} · ${w.ok}/${w.n} bien${w.f?` · ${w.f} ${pl(w.f,"fallada","falladas")} la última vez`:""}</small></span><i>›</i></button>`}).join("")}</div><p class="pg-note">Temas con al menos 3 intentos y menos de 75 % de aciertos, del peor al mejor. Tócalos para practicarlos otra vez.</p>`
      :`<p class="pg-note" style="margin:0">${R.es.n+R.egx.n+R.cc.n+R.sim.n?"Ningún tema por debajo de 75 % con 3 intentos o más. ¡Bien!":"Cuando contestes preguntas o casos, aquí salen los temas donde más fallas."}</p>`;
    const sc=[];
    if(R.es.n)sc.push(["Preguntas de Estudio",pct(R.es.ok,R.es.n),`${nf(R.es.ok)}/${nf(R.es.n)} correctas en tus exámenes de práctica`]);
    if(R.egx.n)sc.push(["Examen de Gastro (dx, clasificación, tx)",pct(R.egx.ok,R.egx.n),`${R.egx.n} contestadas · ${R.egx.f} falladas la última vez`]);
    if(R.cc.n)sc.push(["Casos clínicos de las guías",pct(R.cc.ok,R.cc.n),`${R.cc.res} casos resueltos · ${R.cc.f} por repasar`]);
    if(R.sim.n)sc.push(["Simulador de casos de Gastro",pct(R.sim.dom,R.sim.n),`${R.sim.dom} dominados de ${R.sim.n} contestados · ${R.sim.f} fallados`]);
    $("#pgIn").innerHTML=`<section class="gr-hero"><p class="gh-kick">${now.getDate()} de ${MESL[now.getMonth()]} · toda tu carrera</p>
      <div class="pg-big">${FLAME}${S.cur}<span style="font-size:.36em;font-stretch:100%;letter-spacing:0">${pl(S.cur,"día seguido","días seguidos")}</span></div>
      <p class="pg-sub">${S.cur?(S.hoy?"Ya estudiaste hoy: tu racha sigue.":"Estudia algo hoy para no perder tu racha."):"Repasa unas tarjetas, contesta preguntas o lee un subtema para empezar tu racha."} Mejor racha: <b>${S.best}</b> · ${nf(S.dias)} ${pl(S.dias,"día","días")} con estudio.</p>
      <div class="pg-k"><div><b>${nf(C.hoy)}</b><small>tarjetas hoy · ${nf(C.w)} en 7 días</small></div><div><b>${nf(V.v)}<span style="font-size:.6em;opacity:.75">/${nf(V.n)}</span></b><small>subtemas vistos (${pct(V.v,V.n)} %)</small></div>
        <div><b>${R.es.n+R.egx.n?pct(R.es.ok+R.egx.ok,R.es.n+R.egx.n)+" %":"—"}</b><small>aciertos en preguntas</small></div><div><b>${R.cc.n+R.sim.n?pct(R.cc.ok+R.sim.dom,R.cc.n+R.sim.n)+" %":"—"}</b><small>aciertos en casos</small></div></div></section>
      <div class="pg-grid"><div>
        <section class="ccard"><h3>Tu actividad <small>últimas 16 semanas</small></h3><div class="pg-heat" role="img" aria-label="Días con estudio en las últimas 16 semanas">${heat(A)}</div>
          <div class="pg-hl">menos <i style="background:color-mix(in srgb,var(--line) 70%,transparent)"></i><i style="background:color-mix(in srgb,var(--green-3,#0a7a55) 35%,var(--paper))"></i><i style="background:color-mix(in srgb,var(--green-3,#0a7a55) 60%,var(--paper))"></i><i style="background:var(--green-3,#0a7a55)"></i><i style="background:var(--orange)"></i> más</div>
          <p class="pg-note">Cuenta como día de estudio cualquier tarjeta repasada, pregunta o caso contestado, subtema leído o tiempo en el contador.</p></section>
        <section class="ccard"><h3>Puntos débiles</h3>${wk}</section>
        <section class="ccard"><h3>Subtemas vistos por materia <small>${pct(V.v,V.n)} % de todo</small></h3>${rows||`<p class="pg-note" style="margin:0">Abre una guía y lee sus subtemas: cada uno cuenta cuando lo tienes en pantalla unos segundos.</p>`}
          <p class="pg-note">Un subtema cuenta como visto cuando lo tienes abierto en pantalla unos segundos. Toca una materia para abrir su guía.</p></section>
      </div><div>
        <section class="ccard"><h3>Tarjetas repasadas <small>últimos 14 días</small></h3>
          <div class="pg-bars" role="img" aria-label="Tarjetas repasadas por día">${C.last.map(([d,n])=>{const x=parseD(d);return `<div class="${d===t?"td":""}" title="${DIAS[x.getDay()]} ${x.getDate()} ${MESES[x.getMonth()]}: ${n}">${n?`<b style="color:var(--ink)">${n>999?Math.round(n/100)/10+"k":n}</b>`:""}<i style="height:${Math.round(n/mx*78)}%"></i>${DIAS[x.getDay()][0]}</div>`}).join("")}</div>
          <div class="pg-kv"><div><b>${nf(C.m)}</b><small>en 30 días</small></div><div><b>${nf(C.all)}</b><small>en total</small></div><div><b>${C.mins>=60?Math.floor(C.mins/60)+" h":C.mins+" min"}</b><small>repasando</small></div></div>
          ${C.by.length?`<div class="pg-top">${C.by.slice(0,6).map(([m,n])=>`<div><span>${esc(m)}</span><b>${nf(n)}</b></div>`).join("")}</div>`:""}
          <div class="pg-btns"><a class="cbtn" href="#repaso">Repaso de hoy</a></div></section>
        <section class="ccard"><h3>Exámenes y casos</h3>${sc.length?`<div class="pg-sc">${sc.map(([l,p,s])=>`<div><span>${esc(l)}</span><em style="color:${col(p)}">${p} %</em><small>${esc(s)}</small></div>`).join("")}</div>`:`<p class="pg-note" style="margin:0">Aún no contestas preguntas ni casos.</p>`}</section>
        <section class="ccard pg-nt"><h3>Tus notas por subtema <small>${nNotes}</small></h3>
          ${NT.length?NT.map((o,i)=>`<details${i===0?" open":""}><summary><span>${esc(o.name)}</span><small>${o.l.length}</small></summary>${o.l.slice(0,30).map(n=>`<div class="pg-n"><b>${esc(n.s||n.c)}</b>${n.c&&n.s?`<small>${esc(n.c)}</small>`:""}<p>${esc(n.x.length>280?n.x.slice(0,280)+"…":n.x)}</p>${o.g||o.x?`<button type="button" data-note="${esc(n.id)}">Abrir en la guía</button>`:""}</div>`).join("")}</details>`).join("")
            +`<div class="pg-btns"><button class="cbtn" type="button" data-copyall>Copiar todas para Obsidian</button><span class="pg-msg" id="pgMsg" aria-live="polite"></span></div><p class="pg-note">Cada nota también tiene su botón «Mandar a Obsidian» dentro de la guía (bóveda CASA › Medicina › Notas de subtemas).</p>`
            :`<p class="pg-note" style="margin:0">Dentro de cada guía, al final de cada subtema, toca «Agregar nota» para escribir lo tuyo. Se guarda sola, se sincroniza con tus aparatos y la puedes mandar a Obsidian.</p>`}</section>
      </div></div>`;
  }
  function onClick(ev){
    const g=ev.target.closest("[data-go]");if(g){goTo(g.dataset.go);return}
    const w=ev.target.closest("[data-wk]");if(w&&WK){const x=WK[+w.dataset.wk];if(!x)return;
      if(x.k==="es"){if(x.f&&window.Estudio&&Estudio.repasarFalladas){close();Estudio.repasarFalladas(x.mat,10)}else if(x.gid)goTo("guia-"+x.gid+(x.t?"~"+encodeURIComponent(x.t):""));else{close();location.hash="estudio"}return}
      if(x.k==="cc"&&window.Repaso&&Repaso.openCasos){close();Repaso.openCasos(x.g);return}
      if(x.k==="sim"){goTo("mat-simulador-casos-gastro");return}
      if(x.k==="egx"){goTo("mat-examen-gastro-dx-tx");return}}
    const n=ev.target.closest("[data-note]");if(n){const N=J("carrera-notas-sub",{})||{},x=N[n.dataset.note];if(!x)return;const f=x.p||n.dataset.note.split("|")[0],G1=GL().find(y=>gFile(y)===f),m=/^x\/([^/]+)/.exec(f);
      if(G1)goTo("guia-"+G1.id+"~"+encodeURIComponent(x.s||x.c||""));else if(m)goTo("mat-"+m[1]);return}
    if(ev.target.closest("[data-copyall]")){const NT=notes();const md=`# Mis notas de Medicina\n\n`+NT.map(o=>`# ${o.name}\n\n`+o.l.map(n=>noteMd(o,n)).join("\n")).join("\n");
      const done=ok=>{const m=$("#pgMsg");if(m)m.textContent=ok?"Copiadas: pégalas en una nota de tu bóveda CASA":"No se pudo copiar"};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(md).then(()=>done(true),()=>done(fb(md)));else done(fb(md))}
  }
  function fb(t){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}

  /* ===== ruta y arranque ===== */
  function route(){if(location.hash==="#progreso")open();else close()}
  function boot(){
    const st=document.createElement("style");st.id="pgCss";st.textContent=CSS;document.head.appendChild(st);
    home();route();
    setInterval(()=>{if(!document.hidden)home()},60e3);
  }
  addEventListener("hashchange",route);addEventListener("popstate",route);
  /* lo que llega de tus otros aparatos (sync.js), de otra pestaña o de una guía abierta (los iframes avisan con storage) */
  addEventListener("storage",ev=>{if(ev.key&&!/^(carrera-|examen-gastro|sim-gastro)/.test(ev.key))return;homeSoon();if(ready&&!$("#progreso").hidden){clearTimeout(drawT);drawT=setTimeout(draw,200)}});
  let drawT=0;
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){home();draw()}});
  window.Progreso={open,close,porSemestre,porGuia,dias,vistos:()=>J("carrera-vistos",{})||{},refresh:()=>{home();draw()},exams,streak:()=>streak(activity())};
  if(document.readyState==="loading")addEventListener("DOMContentLoaded",boot);else boot();
})();
