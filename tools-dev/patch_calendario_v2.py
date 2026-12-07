# Rediseño de la pestaña "Calendario y pendientes" (nov 2026).
# Uso: python3 patch_cal.py archivo.html [...]  -> aplica los cambios en el lugar. Falla si algún texto no aparece.
import sys
SV=lambda d:'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
I_SUN=SV('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>')
I_CLK=SV('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')
I_LST=SV('<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="M3.5 6.5l1.6 1.6L8 5.2M3.5 12l1.6 1.6L8 10.7M3.5 17.5l1.6 1.6L8 16.2"/>')
I_BOOK=SV('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7.5h6"/>')
I_EXM=SV('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15.2l2 2 4-4"/>')
I_UD=SV('<path d="M2.5 9.5L12 4.5l9.5 5-9.5 5z"/><path d="M6.5 11.8v4.4c0 1.4 2.5 3.2 5.5 3.2s5.5-1.8 5.5-3.2v-4.4M21.5 9.5v5"/>')
I_BALL=SV('<ellipse cx="12" cy="12" rx="9.5" ry="5.8" transform="rotate(-35 12 12)"/><path d="M8.6 15.4l6.8-6.8M10.2 11.6l2.2 2.2M11.9 9.9l2.2 2.2"/>')
I_PLUS=SV('<path d="M12 5v14M5 12h14"/>')
I_EDIT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'
I_DEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.6 1.6 0 0 0 8.6 21h6.8a1.6 1.6 0 0 0 1.6-1.5L18 7M9 7V4.5h6V7"/></svg>'
hi=lambda ic,o='':'<span class="hi'+(' o' if o else '')+'">'+ic+'</span>'

CSS=r'''
/* ===== calendario v2 (nov 2026): resumen arriba, tarjetas con ícono y orden pensado para el cel ===== */
.cal-body{padding-block:18px 70px}
.cal .ccard{border-radius:18px;padding:18px 20px 20px;scroll-margin-top:12px}
.cal .ccard h3{align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:6px 10px;font-size:1.15rem;line-height:1.1}
.cal .ccard h3 small{margin-left:auto;padding:4px 9px;border-radius:99px;background:color-mix(in srgb,var(--line) 55%,transparent);font-size:.6rem;white-space:nowrap}
.cal .ccard h3 small:empty{display:none}
.hi{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--green-3) 15%,transparent);color:var(--go)}
.hi.o{background:color-mix(in srgb,var(--orange) 15%,transparent);color:var(--orange)}
.hi svg,.udet>summary .hi svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transform:none!important;transition:none}
.udet>summary>svg{width:30px;height:30px;padding:6px;border-radius:50%;background:color-mix(in srgb,var(--line) 50%,transparent)}
.udet>summary:hover>svg{background:color-mix(in srgb,var(--orange) 18%,transparent)}
.tday{background:linear-gradient(var(--orange),var(--orange)) top/100% 4px no-repeat,var(--paper)}
.cal .task{border-radius:12px;padding:11px 12px;background:color-mix(in srgb,var(--c,var(--orange)) 4%,var(--paper))}
.cal .task.exam{background:color-mix(in srgb,var(--c,var(--orange)) 13%,var(--paper))}
.cal .task.pend.late{background:color-mix(in srgb,#c0392b 9%,var(--paper))}
.mini.ic{display:inline-grid;place-items:center;width:32px;height:32px;padding:0;border-radius:10px;color:var(--muted)}
.mini.ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mini.ic:hover{color:var(--ink)}.mini.ic[data-del]:hover,.mini.ic[data-pdel]:hover{color:#c62828;border-color:#c62828}
.mini.ic.warn{width:auto;padding:0 10px;color:#fff}
.xrow .acts{grid-row:1/span 2;flex-direction:row;gap:6px}
.xrow .cd{width:60px;border-radius:14px;padding:8px 0;box-shadow:0 8px 16px -10px var(--c,var(--green))}
.xrow .prog{height:6px;margin-top:2px}
/* resumen */
.calhero{grid-column:1/-1;position:relative;overflow:hidden;border-radius:22px;padding:22px 24px 18px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#0a7a55 0%,var(--green) 40%,var(--green-2) 100%);box-shadow:var(--shadow)}
.calhero::before{content:"";position:absolute;right:-80px;top:-120px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,rgba(242,107,33,.32),transparent 65%);pointer-events:none}
.calhero::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 44px);pointer-events:none}
.calhero>*{position:relative;z-index:1}
.ch-top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px 20px;flex-wrap:wrap}
.ch-hd{min-width:0;flex:1 1 300px}
.ch-kick{margin:0 0 5px;font:700 .7rem var(--f-mono);letter-spacing:.16em;text-transform:uppercase;color:#ffb37a}
.calhero h2{margin:0;font:900 clamp(1.6rem,3.6vw,2.5rem)/1.02 var(--f-display);font-stretch:85%;text-transform:uppercase;letter-spacing:-.01em}
.ch-sem{margin-top:12px;max-width:460px}.ch-sem[hidden]{display:none}
.ch-sem p{margin:0 0 7px;font-size:.84rem;line-height:1.35;color:var(--on-green-mut)}.ch-sem p b{color:#fff}
.ch-sem span{display:block;height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.ch-sem i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7cf0b6,var(--orange))}
.ch-acts{display:flex;gap:8px;flex-wrap:wrap}
.ch-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:999px;padding:9px 16px 9px 12px;background:var(--orange);color:#fff;font:800 .86rem var(--f-display);cursor:pointer;box-shadow:0 8px 18px -8px rgba(242,107,33,.8)}
.ch-btn:hover{background:var(--orange-2)}
.ch-btn.ghost{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)}.ch-btn.ghost:hover{background:rgba(255,255,255,.2)}
.ch-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round}
.ch-btn:focus-visible,.ch-k:focus-visible,.cw:focus-visible{outline:2px solid #ffb37a;outline-offset:2px}
.ch-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:18px}
.ch-k{display:flex;gap:11px;align-items:center;min-width:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:10px 12px;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:background .15s,transform .15s}
.ch-k:hover{background:rgba(255,255,255,.15);transform:translateY(-1px)}
.ch-k>b{flex:none;min-width:46px;height:46px;padding:0 6px;border-radius:12px;display:grid;place-items:center;font:900 1.45rem/1 var(--f-display);font-stretch:80%;background:rgba(0,0,0,.2);color:#fff}
.ch-k.hot>b{background:var(--orange)}.ch-k.ok>b{background:rgba(124,240,182,.18);color:#7cf0b6}
.ch-k>span{min-width:0}
.ch-k small{display:block;font:700 .6rem var(--f-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--on-green-mut)}
.ch-k em{display:block;margin-top:2px;font-style:normal;font-weight:700;font-size:.88rem;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:12px}
.cw{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px 7px;border-radius:13px;border:0;background:rgba(0,0,0,.16);color:#fff;font:inherit;cursor:pointer;min-width:0;transition:background .15s}
.cw:hover{background:rgba(0,0,0,.26)}
.cw small{font:700 .6rem var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--on-green-mut)}
.cw b{font:900 1.2rem/1 var(--f-display)}
.cw.td{background:#fff;color:#003b2a}.cw.td small{color:#d9561b}
.cw.off{background:repeating-linear-gradient(135deg,rgba(0,0,0,.16) 0 6px,rgba(255,255,255,.06) 6px 9px)}
.cw .cwd{display:flex;gap:3px;height:6px;align-items:center}
.cw .cwd i{width:6px;height:6px;border-radius:50%;background:var(--c)}.cw .cwd i.x{width:14px;border-radius:3px}
.cw .cwt{max-width:100%;padding:0 3px;font-size:.62rem;font-weight:700;line-height:1.15;color:var(--on-green-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cw.td .cwt{color:#55685f}.cw.ex .cwt{color:#ffc39c}.cw.td.ex .cwt{color:#d9561b}
/* calendario del mes */
.mhead{gap:8px;margin-bottom:10px}
.mhead b{font:900 1.15rem var(--f-display);font-stretch:85%}
.mnavs{display:flex;gap:6px;align-items:center}
.mtoday{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:99px;height:32px;padding:0 13px;font:700 .78rem var(--f-display);cursor:pointer}.mtoday:hover{border-color:var(--orange)}
.mgrid{gap:4px}
.md{height:46px;border-radius:12px}
.md.today{color:var(--orange);font-weight:900}
.md.ex{box-shadow:0 7px 14px -9px var(--c)}
.md.ex.today{box-shadow:inset 0 0 0 2px #fff,0 0 0 2px var(--orange)}
.mlegend{gap:5px 12px;font-size:.72rem}
.mtoggles{gap:8px;margin-top:10px}
.mtoggle{margin-top:0;padding:5px 12px 5px 8px;border:1px solid var(--line);border-radius:99px;font-size:.76rem}
.mday{border-radius:14px}
@media (max-width:900px){
  .calhero{order:0}#calToday{order:1}#calPend{order:2}#calExams{order:3}#calHor{order:4}#calPlanCard{order:5}#calFormCard{order:6}#calUdCard{order:7}#calFbCard{order:8}
  .cal-grid details.ccard+section.ccard,.cal-grid details.ccard+details.ccard,.cal-grid section.ccard+details.ccard{margin-top:0}
  .ch-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){
  .cal-body{padding-top:14px}
  .calhero{padding:18px 14px 14px;border-radius:18px}
  .ch-acts{width:100%}.ch-btn{flex:1}
  .ch-kpis{gap:8px;margin-top:14px}.ch-k{padding:9px;gap:9px;border-radius:14px}.ch-k>b{min-width:38px;height:38px;font-size:1.2rem;border-radius:10px}.ch-k em{font-size:.8rem}.ch-k small{font-size:.56rem;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ch-week{gap:4px;margin-top:8px}.cw{padding:7px 0 6px;border-radius:11px}.cw .cwt{display:none}.cw b{font-size:1.05rem}
  .cal .ccard{padding:16px 14px 18px;border-radius:16px}
  .cal .ccard h3{font-size:1.05rem}
  .md{height:42px;border-radius:10px}
  .task.pend{flex-wrap:nowrap}.task.pend .pacts{width:auto;flex-direction:column}
  .xrow .acts{flex-direction:column}}
'''

HERO=('<section class="calhero" id="calHero" aria-label="Resumen de hoy">'
 '<div class="ch-top"><div class="ch-hd"><p class="ch-kick" id="chKick">Hoy</p><h2 id="chDate"></h2><div class="ch-sem" id="chSem" hidden></div></div>'
 '<div class="ch-acts"><button type="button" class="ch-btn" data-ch="exam">'+I_PLUS+'Examen</button><button type="button" class="ch-btn ghost" data-ch="pend">'+I_PLUS+'Pendiente</button></div></div>'
 '<div class="ch-kpis"><button type="button" class="ch-k" id="chK1" data-go="calExams"></button><button type="button" class="ch-k" id="chK2" data-go="calToday"></button>'
 '<button type="button" class="ch-k" id="chK3" data-go="calPend"></button><button type="button" class="ch-k" id="chK4" data-go="calHor"><b>–</b><span><small>Clases hoy</small><em>Agrega tu horario</em></span></button></div>'
 '<div class="ch-week" id="chWeek"></div></section>\n    ')

HERO_JS=r'''
  /* resumen de arriba: saludo, avance del semestre, cifras del día y los próximos 7 días */
  function renderHero(t,days,up){
    const hr=new Date().getHours(),ld=longDate(t);
    $("#chKick").textContent=(hr<12?"Buenos días":hr<19?"Buenas tardes":"Buenas noches")+", Marcos";
    $("#chDate").textContent=ld.charAt(0).toUpperCase()+ld.slice(1);
    const st=UDLAP.filter(ev=>ev.k==="clases"&&/^Primer día de clases/.test(ev.t)&&ev.s<=t).pop(),en=st&&UDLAP.find(ev=>ev.k==="clases"&&/^Último día de clases/.test(ev.t)&&ev.s>=st.s);
    let sem="";
    if(st&&en&&t<=en.s){const tot=diff(st.s,en.s)||1,gone=diff(st.s,t),left=diff(t,en.s);
      sem=`<p>${esc(en.t.split("· ")[1]||"Semestre")} · semana <b>${Math.floor(gone/7)+1}</b> de ${Math.ceil((tot+1)/7)} · ${left?`faltan <b>${left}</b> ${left===1?"día":"días"} de clases`:"<b>último día de clases</b>"}</p><span><i style="width:${Math.min(100,Math.max(2,Math.round(gone/tot*100)))}%"></i></span>`}
    else{const nx=UDLAP.find(ev=>(ev.e||ev.s)>=t&&UDLAP_KIND[ev.k].bar);if(nx)sem=`<p>${nx.s<=t?"Ahora":"Próximo"}: <b>${esc(nx.t)}</b> · ${esc(uRange(nx))}</p>`}
    $("#chSem").innerHTML=sem;$("#chSem").hidden=!sem;
    const nx=up.slice().sort((a,b)=>a.date.localeCompare(b.date))[0],k1=$("#chK1");
    if(nx){const n=diff(t,nx.date);k1.className="ch-k"+(n<=3?" hot":"");k1.innerHTML=`<b>${n===0?"HOY":n}</b><span><small>${n===0?"Examen hoy":n===1?"Examen mañana":"Días al examen"}</small><em>${esc(nx.name)}</em></span>`}
    else{k1.className="ch-k";k1.innerHTML=`<b>–</b><span><small>Próximo examen</small><em>Sin exámenes</em></span>`}
    const sd=(days[t]||[]).filter(x=>x.kind!=="exam"&&x.kind!=="pend"),dn=sd.filter(x=>state.done[x.key]).length,k2=$("#chK2");
    k2.className="ch-k"+(sd.length&&dn===sd.length?" ok":"");
    k2.innerHTML=`<b>${sd.length?(dn===sd.length?"✓":sd.length-dn):"0"}</b><span><small>Por estudiar hoy</small><em>${sd.length?dn+" de "+sd.length+" hechos":"Día libre de estudio"}</em></span>`;
    const op=state.tasks.filter(p=>!p.done),late=op.filter(p=>p.due&&p.due<t).length,urg=op.filter(p=>p.flag==="urgente").length,k3=$("#chK3");
    k3.className="ch-k"+(late?" hot":op.length?"":" ok");
    k3.innerHTML=`<b>${op.length||"✓"}</b><span><small>Pendientes</small><em>${late?late+(late===1?" atrasado":" atrasados"):urg?urg+(urg===1?" urgente":" urgentes"):op.length?"Sin atrasos":"Nada pendiente"}</em></span>`;
    let w="";
    for(let i=0;i<7;i++){const k=ymd(add(parse(t),i)),d=parse(k),its=days[k]||[];
      const ex=state.exams.filter(e=>e.date===k),ent=its.filter(x=>x.kind==="pend"&&x.p.due===k),stu=its.filter(x=>x.kind!=="exam"&&x.kind!=="pend");
      const off=showU&&(UD[k]||[]).some(ev=>ev.k==="asueto"||ev.k==="vacaciones"),fb=showF&&(FB[k]||[]).length;
      const dots=[...ex.map(e=>`<i class="x" style="--c:${e.color}"></i>`),...(ent.length?['<i style="--c:#ff9a57"></i>']:[]),...[...new Set(stu.map(x=>x.e.color))].slice(0,2).map(c=>`<i style="--c:${c}"></i>`)].slice(0,3).join("");
      const lbl=ex.length?"Examen":ent.length?(ent.length===1?"Entrega":ent.length+" entregas"):off?"Sin clases":stu.length?stu.length+(stu.length===1?" tema":" temas"):fb?"Aztecas":"";
      const tip=[...ex.map(e=>"Examen: "+e.name),...ent.map(x=>"Entrega: "+x.text),...(stu.length?[stu.length+" por estudiar"]:[]),...(off?["Sin clases"]:[])].join(", ");
      w+=`<button type="button" class="cw${i===0?" td":""}${ex.length?" ex":""}${off?" off":""}" data-wk="${k}"${tip?` title="${esc(tip)}"`:""} aria-label="${esc(longDate(k)+(tip?": "+tip:""))}"><small>${i===0?"Hoy":DIAS[d.getDay()]}</small><b>${d.getDate()}</b><span class="cwd">${dots}</span><span class="cwt">${lbl?esc(lbl):"&nbsp;"}</span></button>`}
    $("#chWeek").innerHTML=w;
  }
'''

HERO_CLICK=r'''
  /* botones del resumen */
  $("#calHero").addEventListener("click",ev=>{
    const a=ev.target.closest("[data-ch]"),g=ev.target.closest("[data-go]"),w=ev.target.closest("[data-wk]");
    if(a){if(a.dataset.ch==="exam"){const c=$("#calFormCard");c.open=true;c.scrollIntoView({block:"start",behavior:"smooth"});setTimeout(()=>fName.focus({preventScroll:true}),400)}
      else{const pd=$("#calPend");pd.open=true;$("#pnBox").open=true;pd.scrollIntoView({block:"start",behavior:"smooth"})}return}
    if(g){const el=document.getElementById(g.dataset.go);if(el){if(el.tagName==="DETAILS")el.open=true;el.scrollIntoView({block:"start",behavior:"smooth"})}return}
    if(w){const k=w.dataset.wk,d=parse(k);month=[d.getFullYear(),d.getMonth()];selDay=k;render();$("#mcal").scrollIntoView({block:"center",behavior:"smooth"})}
  });
'''

R=[
 # CSS al final de los estilos del calendario
 ('.cal-grid details.ccard+section.ccard,.cal-grid details.ccard+details.ccard,.cal-grid section.ccard+details.ccard{margin-top:18px}\n',
  '.cal-grid details.ccard+section.ccard,.cal-grid details.ccard+details.ccard,.cal-grid section.ccard+details.ccard{margin-top:18px}\n'+CSS,1),
 # HTML
 ('<div class="cal-body gut"><div class="in cal-grid">\n    <div class="cal-main">','<div class="cal-body gut"><div class="in cal-grid">\n    '+HERO+'<div class="cal-main">',1),
 ('<section class="ccard today" id="calToday"></section>','<section class="ccard tday" id="calToday"></section>',1),
 ('<summary><h3>Pendientes del semestre <small id="pnSub">','<summary><h3>'+hi(I_LST)+'Pendientes del semestre <small id="pnSub">',1),
 ('<details class="ccard udet fold" data-fold="plan"><summary><h3>Plan de estudio','<details class="ccard udet fold" id="calPlanCard" data-fold="plan"><summary><h3>'+hi(I_BOOK)+'Plan de estudio',1),
 ('<section class="ccard"><h3>Mis exámenes <small id="calCount">','<section class="ccard" id="calExams"><h3>'+hi(I_EXM,1)+'Mis exámenes <small id="calCount">',1),
 ('<div class="mhead"><button type="button" class="mnav" id="mPrev" aria-label="Mes anterior">‹</button><b id="mTitle"></b><button type="button" class="mnav" id="mNext" aria-label="Mes siguiente">›</button></div>',
  '<div class="mhead"><b id="mTitle"></b><div class="mnavs"><button type="button" class="mtoday" id="mToday">Hoy</button><button type="button" class="mnav" id="mPrev" aria-label="Mes anterior">‹</button><button type="button" class="mnav" id="mNext" aria-label="Mes siguiente">›</button></div></div>',1),
 ('<summary><h3>Fechas UDLAP <small','<summary><h3>'+hi(I_UD)+'Fechas UDLAP <small',1),
 ('<summary><h3>Aztecas UDLAP <small','<summary><h3>'+hi(I_BALL)+'Aztecas UDLAP <small',1),
 ('<summary><h3 id="calFormTtl">Agregar examen</h3>','<summary><h3>'+hi(I_PLUS,1)+'<span id="calFormTtl">Agregar examen</span></h3>',1),
 # JS del calendario
 ('  let pFilter="";\n','  let pFilter="";\n  const IC_EDIT=\''+I_EDIT+'\',IC_DEL=\''+I_DEL+'\',IC_SUN=\''+I_SUN+'\';\n',1),
 ('`<h3>Hoy toca <small>','`<h3><span class="hi o">${IC_SUN}</span>Hoy toca <small>',1),
 ('</small></h3><p class="tdate">${esc(longDate(t))}</p>`','</small></h3>`',1),
 ('<div class="acts"><button class="mini" type="button" data-edit="${esc(e.id)}">Editar</button><button class="mini" type="button" data-del="${esc(e.id)}">Borrar</button></div>',
  '<div class="acts"><button class="mini ic" type="button" data-edit="${esc(e.id)}" title="Editar" aria-label="Editar examen">${IC_EDIT}</button><button class="mini ic" type="button" data-del="${esc(e.id)}" title="Borrar" aria-label="Borrar examen">${IC_DEL}</button></div>',1),
 ('<span class="pacts"><button class="mini" type="button" data-pedit="${esc(p.id)}">Editar</button><button class="mini" type="button" data-pdel="${esc(p.id)}">Borrar</button></span>',
  '<span class="pacts"><button class="mini ic" type="button" data-pedit="${esc(p.id)}" title="Editar" aria-label="Editar pendiente">${IC_EDIT}</button><button class="mini ic" type="button" data-pdel="${esc(p.id)}" title="Borrar" aria-label="Borrar pendiente">${IC_DEL}</button></span>',1),
 ('dl.classList.add("warn");dl.textContent="¿Seguro?";setTimeout(()=>{if(dl.isConnected){dl.classList.remove("warn");dl.textContent="Borrar"}},3500)',
  'dl.classList.add("warn");const h0=dl.innerHTML;dl.textContent="¿Seguro?";setTimeout(()=>{if(dl.isConnected){dl.classList.remove("warn");dl.innerHTML=h0}},3500)',2),
 ('    renderPend(t);\n    renderMonth(days);\n','    renderPend(t);\n    renderHero(t,days,up);\n    renderMonth(days);\n',1),
 ('  function renderPend(t){\n',HERO_JS+'  function renderPend(t){\n',1),
 ('  $("#mNext").addEventListener("click",()=>{month=month[1]<11?[month[0],month[1]+1]:[month[0]+1,0];render()});\n',
  '  $("#mNext").addEventListener("click",()=>{month=month[1]<11?[month[0],month[1]+1]:[month[0]+1,0];render()});\n  $("#mToday").addEventListener("click",()=>{month=null;selDay=null;render()});\n',1),
 ('  /* ---------- abrir / cerrar ---------- */\n',HERO_CLICK+'  /* ---------- abrir / cerrar ---------- */\n',1),
 # Mi horario: ícono y cifra de clases en el resumen
 ('<div class="hr-head"><div><h3>Mi horario</h3>','<div class="hr-head"><div><h3>'+hi(I_CLK)+'Mi horario</h3>',1),
 ('    $h("#hrTabs").innerHTML=',
  '    {const k4=$h("#chK4");if(k4)k4.innerHTML=`<b>${todays.length}</b><span><small>${todays.length===1?"Clase hoy":"Clases hoy"}</small><em>${cur?"Ahora: "+esc(cur.mat):next?"Sigue: "+esc(next.mat)+" · "+next.start:items.length?(todays.length?"Ya terminaste":"Día sin clases"):"Agrega tu horario"}</em></span>`}\n    $h("#hrTabs").innerHTML=',1),
]
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf-8').read()
    if 'id="calHero"' in s: print(fn,'ya tenía el rediseño');continue
    for a,b,n in R:
        c=s.count(a)
        if c!=n: raise SystemExit(f'{fn}: esperaba {n} vez(es) y hay {c}: {a[:80]!r}')
        s=s.replace(a,b)
    open(fn,'w',encoding='utf-8').write(s);print(fn,'ok')
