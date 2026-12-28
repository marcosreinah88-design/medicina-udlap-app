/* ===== arranque: host, selector en Ajustes, nombre y corona ===== */
const META=[
 {id:"original",name:"Original",d:"Un paisaje de México con el cielo según la hora. Empieza con Puebla y puedes cambiar de estado."},
 {id:"clasica",name:"Clásica",d:"La portada anterior: el trazo de ECG que dibuja los volcanes y el sello grande."},
 {id:"ascenso",name:"Ascenso al volcán",d:"Escalas el Popocatépetl: cada semestre es un campamento y tu meta del día te hace subir."},
 {id:"monitor",name:"Monitor de UCI",d:"Signos vitales en vivo: tu racha es el pulso y los pendientes suenan como alarma."},
 {id:"cielo",name:"Constelaciones",d:"Cada semestre es una constelación con forma de órgano; el tuyo se dibuja solo."},
 {id:"hospital",name:"Hospital por pisos",d:"Una torre de hospital: un piso por semestre, elevador, ambulancia y helicóptero."},
 {id:"juego",name:"Ruta tipo juego",d:"Niveles, XP, misiones con cofres y un doctorcito que te echa porras."},
 {id:"metro",name:"Línea del metro",d:"Tablero de salidas con letras que giran, un tren por tus estaciones y boleto de racha."}];
const THUMB={
 original:'<rect width="120" height="70" fill="#1c6b50"/><path d="M28 60 L64 24 h7 L104 60z" fill="#5d7a6c"/><path d="M50 38 L64 24 h7 L84 38 l-6-3-5 5-5-5-6 6-5-5z" fill="#fff"/><path d="M84 60 L96 41 l7 3 6-8 6 6 5-2 V60z" fill="#4c6b5d"/><path d="M96 41 l7 3 6-8 6 6 5-2 v5 l-12 0 -8 4z" fill="#fff"/><path d="M67 23 q2-8 10-9 q4-7 12-5" stroke="#e8efe9" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M0 56 Q30 50 60 57 T120 55 V70 H0z" fill="#06281d"/><rect x="8" y="22" width="34" height="6" rx="2" fill="#fff"/><rect x="8" y="31" width="40" height="6" rx="2" fill="#f26b21"/><circle cx="13" cy="13" r="5" fill="#fff" stroke="#f26b21" stroke-width="1.5"/>',
 clasica:'<rect width="120" height="70" fill="#00573c"/><path d="M0 52 L34 30 L50 40 L70 22 L96 44 L120 34 V70 H0z" fill="#0d7a58"/><path d="M64 27 l6-5 6 5z" fill="#fff"/><rect y="56" width="120" height="14" fill="#f26b21"/><rect x="10" y="10" width="44" height="6" rx="2" fill="#fff"/><rect x="10" y="19" width="30" height="6" rx="2" fill="#f26b21"/>',
 ascenso:'<defs><linearGradient id="ta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d4f"/><stop offset="1" stop-color="#f08a4b"/></linearGradient></defs><rect width="120" height="70" fill="url(#ta)"/><path d="M20 70 L58 18 L96 70z" fill="#4a3b6e"/><path d="M50 29 L58 18 L66 29 L61 27 L58 30 L55 27z" fill="#fff"/><path d="M30 64 L80 52 L44 42 L72 32" stroke="#f26b21" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/><circle cx="72" cy="32" r="3.5" fill="#f26b21"/>',
 monitor:'<rect width="120" height="70" fill="#05100c"/><path d="M4 30 H34 l4-12 l5 24 l4-12 H70 l4-12 l5 24 l4-12 H116" stroke="#3dff8a" stroke-width="2" fill="none"/><path d="M4 50 q10-10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#4fc3ff" stroke-width="2" fill="none"/><rect x="84" y="56" width="30" height="10" rx="2" fill="#e0483a"/>',
 cielo:'<rect width="120" height="70" fill="#0b1030"/><g fill="#fff"><circle cx="14" cy="12" r="1"/><circle cx="100" cy="10" r="1"/><circle cx="80" cy="58" r="1"/><circle cx="24" cy="54" r="1"/></g><path d="M40 22 L52 16 L64 26 L56 40 L42 38z" stroke="#ffd166" stroke-width="1.4" fill="none"/><g fill="#ffd166"><circle cx="40" cy="22" r="2.2"/><circle cx="52" cy="16" r="2.2"/><circle cx="64" cy="26" r="2.2"/><circle cx="56" cy="40" r="2.2"/><circle cx="42" cy="38" r="2.2"/></g><path d="M78 30 L92 24 L100 38" stroke="#f26b21" stroke-width="1.4" fill="none" stroke-dasharray="3 2"/>',
 hospital:'<rect width="120" height="70" fill="#16244a"/><path d="M42 66 V14 L62 6 L82 14 V66z" fill="#c9d3e6"/><path d="M62 6 V66" stroke="#9fb0cf"/><g fill="#ffd27a"><rect x="47" y="20" width="5" height="4"/><rect x="70" y="20" width="5" height="4"/><rect x="47" y="30" width="5" height="4"/><rect x="70" y="40" width="5" height="4"/></g><rect x="42" y="44" width="40" height="7" fill="#f26b21"/><rect x="0" y="64" width="120" height="6" fill="#2a3a5f"/><rect x="88" y="56" width="18" height="8" rx="2" fill="#fff"/>',
 juego:'<rect width="120" height="70" fill="#f4f7f2"/><path d="M60 8 q20 14 0 26 q-20 12 0 28" stroke="#d6e2d9" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="60" cy="10" r="7" fill="#ffc800"/><circle cx="72" cy="24" r="7" fill="#ffc800"/><circle cx="56" cy="40" r="8" fill="#58cc02"/><circle cx="62" cy="58" r="7" fill="#cfd8d3"/><rect x="8" y="8" width="26" height="10" rx="5" fill="#ff8a00"/>',
 metro:'<rect width="120" height="70" fill="#f5f5f2"/><rect width="120" height="16" fill="#00573c"/><rect x="6" y="3" width="10" height="10" rx="2" fill="#fff"/><rect x="8" y="24" width="104" height="18" rx="3" fill="#1a1a1a"/><g fill="#ffd166"><rect x="12" y="29" width="6" height="8"/><rect x="20" y="29" width="6" height="8"/><rect x="28" y="29" width="6" height="8"/><rect x="36" y="29" width="6" height="8"/></g><path d="M10 56 H110" stroke="#f26b21" stroke-width="5"/><g fill="#fff" stroke="#00573c" stroke-width="2"><circle cx="20" cy="56" r="4"/><circle cx="50" cy="56" r="4"/><circle cx="80" cy="56" r="4"/></g>'};
const IDS=META.slice(2).map(m=>m.id);
const curDesign=()=>{const v=rd(LSD);return IDS.includes(v)||v==="clasica"?v:"original"};
let HOST=null,stage=null,SEARCH=null,SEARCH_HOME=null,builtSig={};
const sig=()=>[rd("carrera-calendario")||"",srsDays()[TD]||0,dayFromHub().map(x=>x[1]).join("|"),rd("carrera-vistos")||"",rd("carrera-ultimo")||"",nameGet(),crownOn(),HSA].join("¶");
function tpl(h){const st=streakCalc(),pct=semP(S[NOWI]);
 const R={STREAK:st.n,BEST:st.best,TEMAS:TOT.t,GUIAS:TOT.g,XP:M.xp.toLocaleString("es-MX"),SEM:S[NOWI].o,SEMN:typeof S[NOWI].n==="number"?S[NOWI].n:NOWI+1,PCT:pct,STAGE:NOWI+1,SEMG:TOT.s,ETAPAS:S.length};
 return h.replace(/\{\{(\w+)\}\}/g,(m,k)=>k in R?R[k]:m)}
let io=null;
function build(id){const D=DEF[id];if(!D)return;clearCache();DAY=dayFromHub();PEND=pendList();LOGROS=mkLogros();
 GEN[id]=(GEN[id]||0)+1;const g=GEN[id];
 const old=$("#op-"+id);if(old)old.remove();
 if(!$("#css-"+id)){const st=document.createElement("style");st.id="css-"+id;st.textContent=D.css;SR.insertBefore(st,SR.firstChild.nextSibling)}
 stage.insertAdjacentHTML("beforeend",tpl(D.html));
 const sec=$("#op-"+id);fillCommon(sec);
 const si=(f,t)=>window.setInterval(()=>{if(GEN[id]===g)f()},t);
 const ael=(ev,f,o)=>window.addEventListener(ev,e=>{if(GEN[id]===g)f(e)},o);
 BUILD={id,g};try{D.run(si,ael)}catch(e){console.error("portada",id,e)}BUILD=null;
 fillName(sec);hoyFill(sec);builtSig[id]=sig()}
function show(id){const o=OPS.find(x=>x.id===id);CUR=id;
 $$(".op").forEach(s=>s.hidden=s.id!=="op-"+id);
 const sec=$("#op-"+id);if(!sec)return;
 if(!io&&"IntersectionObserver" in window)io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
 $$(".rv",sec).forEach(e=>{if(RM||!io)e.classList.add("in");else io.observe(e)});
 setVac(VAC,true);
 if(o&&o.show)try{o.show()}catch(e){console.error(e)}
 if(RM&&o&&o.tick)requestAnimationFrame(()=>o.tick(0));
 requestAnimationFrame(()=>$$(".pt-name[data-fit]",sec).forEach(e=>fit(e,1)));
 /* al llegar las letras cambian los anchos: vuelve a acomodar el nombre y, sin animación, redibuja */
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(CUR!==id)return;$$(".pt-name[data-fit]",sec).forEach(e=>fit(e,1));if(RM&&o&&o.tick)requestAnimationFrame(()=>o.tick(0))})}
function placeSearch(id){if(!SEARCH)return;if(id==="original"){if(SEARCH.parentNode===HOST){SEARCH.removeAttribute("slot");SEARCH_HOME[0].insertBefore(SEARCH,SEARCH_HOME[1])}return}
 SEARCH.classList.remove("an-r","an-v");SEARCH.setAttribute("slot","q-"+id);if(SEARCH.parentNode!==HOST)HOST.appendChild(SEARCH)}
/* portadas con cielo: la barra va encima y el cielo llega hasta la hora del iPhone (como en la Original) */
const SOBRE=["ascenso","cielo","hospital"];
function franja(){const r=document.documentElement,h=CUR&&SOBRE.includes(CUR)&&$("#op-"+CUR+" .pt-cielo");r.classList.toggle("pt-alto",!!h&&r.classList.contains("pt-on")&&scrollY<h.offsetHeight-90&&HOST.getBoundingClientRect().top+scrollY<2&&location.hash.length<2)}
function apply(id,first){const root=document.documentElement;
 if(window.Paisaje)Paisaje.modo(id==="clasica");
 if(id==="original"||id==="clasica"){root.classList.remove("pt-on");id="original";HOST.hidden=true;CUR=null;placeSearch(id);franja();return}
 if(!$("#op-"+id)||builtSig[id]!==sig())build(id);
 root.classList.add("pt-on");root.dataset.pt=id;HOST.hidden=false;placeSearch(id);
 $(".pt-root").classList.toggle("sobre",SOBRE.includes(id));$(".pt-bar").dataset.tono=id;show(id);franja();
 if(!first)window.scrollTo(0,0)}
function themeLbl(){const r=document.documentElement,dk=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;const b=$("#ptTheme");if(b){b.innerHTML=ic(dk?"sun":"moon")+`<span>${dk?"Modo claro":"Modo oscuro"}</span>`}
 if(r.dataset.theme)HOST.setAttribute("data-theme",r.dataset.theme);else HOST.removeAttribute("data-theme")}

/* ---- portada original: nombre y corona ---- */
let lastName=NAME_DEF;
const H1_ORIG=(()=>{const h=document.querySelector("header.hero h1");return h?h.innerHTML:""})();
function heroName(){const h=document.querySelector("header.hero h1");if(!h)return;const n=nameGet(),c=crownOn();
 if(n===NAME_DEF&&c){if(h.innerHTML!==H1_ORIG)h.innerHTML=H1_ORIG}
 else{const {w,ci,split}=nameParts(n);const word=(x,i)=>i===ci&&c?`<b class="crownR">${esc(x[0])}<a class="crownA" href="${CROWN_URL}" target="_blank" rel="noopener" aria-label="Abrir plan"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M5 19 L3 6 L13 13 L20 3 L27 13 L37 6 L35 19 Z"/></svg></a></b>${esc(x.slice(1))}`:esc(x);
  const ws=w.map(word);h.innerHTML=w.length<2?`<span>${ws[0]}</span>`:`<span>${ws.slice(0,split).join(" ")}</span><span>${ws.slice(split).join(" ")}</span>`}
 h.style.fontSize="";h.style.overflowWrap="";if(n!==NAME_DEF||!c)requestAnimationFrame(()=>{h.style.overflowWrap="normal";fit(h,1)})}
function swapNameText(){const n=nameGet();if(n===lastName)return;
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const hits=[];let t;while(t=tw.nextNode())if(t.nodeValue.includes(lastName))hits.push(t);
 hits.forEach(x=>{if(!x.parentElement||x.parentElement.closest("script,style,header.hero h1"))return;x.nodeValue=x.nodeValue.split(lastName).join(n)});lastName=n}
function applyName(){heroName();swapNameText();if(SR){fillName(SR);$$(".pt-name[data-fit]").forEach(e=>fit(e,1))}}

/* ---- Ajustes: sección «Portada» ---- */
/* paisajes por estado (estados.js; el artefacto no los lleva). Las miniaturas van en una sola hoja de 8 por 4 */
const LSE="carrera-portada-estado",EDOS=window.ESTADOS?Object.entries(ESTADOS):null,edoPos=i=>`background-position:${(i%8*100/7).toFixed(3)}% ${((i/8|0)*100/3).toFixed(3)}%`;
const curEdo=()=>{const v=rd(LSE);return EDOS&&EDOS.some(e=>e[0]===v)?v:"pue"};
function pintaEdo(sec){const d=sec.querySelector("#ptEdo");if(!d)return;const k=curEdo(),i=EDOS.findIndex(e=>e[0]===k),o=EDOS[i][1];d.hidden=curDesign()!=="original";
 d.querySelector("summary>i").style.cssText=edoPos(i);d.querySelector("summary b").textContent=o.n;d.querySelector("summary em").textContent=o.l;
 d.querySelectorAll("[data-edo]").forEach(b=>{const on=b.dataset.edo===k;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)})}
function ajustes(){const grid=document.querySelector("#ajustes .aj-grid");if(!grid||document.getElementById("ptAj"))return;
 const first=grid.querySelector("section");
 const html=`<section class="ccard aj pt-aj" id="ptAj"><h3><span class="aj-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="16" cy="8.5" r="1.5"/></svg></span>Portada</h3>
  <p class="aj-help">Elige cómo se ve tu página de inicio. La Original es un paisaje de México y puedes elegir el estado; las demás usan tus mismos semestres, buscador, calendario y pendientes.</p>
  <div class="pt-choices" role="radiogroup" aria-label="Diseño de la portada">${META.map(m=>`<button type="button" role="radio" class="pt-ch" data-pt="${m.id}" aria-checked="false"><svg viewBox="0 0 120 70" aria-hidden="true">${THUMB[m.id]}</svg><b>${esc(m.name)}</b><small>${esc(m.d)}</small></button>`).join("")}</div>
  ${EDOS?`<details class="pt-edo" id="ptEdo"><summary><i aria-hidden="true"></i><span><small>Estado del paisaje</small><b></b><em></em></span><span class="v">Cambiar</span></summary>
   <div class="pt-edos" role="radiogroup" aria-label="Estado del paisaje">${EDOS.map(([k,o],i)=>`<button type="button" role="radio" data-edo="${k}" aria-checked="false"><i style="${edoPos(i)}" aria-hidden="true"></i><b>${esc(o.n)}</b><small>${esc(o.l)}</small></button>`).join("")}</div></details>`:""}
  <p class="aj-msg ok" id="ptMsg" hidden></p>
  <div class="pt-who">
   <label class="pt-nm"><span><b>Nombre en la portada</b><small>Hasta 40 letras. Se acomoda solo para que siempre quepa.</small></span><input type="text" id="ptName" maxlength="40" autocomplete="name" spellcheck="false" placeholder="${esc(NAME_DEF)}"></label>
   <label class="aj-sw"><span><b>Corona</b><small>Sobre la inicial del apellido. Al tocarla abre tu Plan de Volumen.</small></span><input type="checkbox" id="ptCrown"><i></i></label>
   <label class="aj-sw"><span><b>Modo vacaciones</b><small>En las portadas nuevas: meta ligera de 15 minutos y tu racha a salvo.</small></span><input type="checkbox" id="ptVac"><i></i></label>
  </div></section>`;
 if(first)first.insertAdjacentHTML("afterend",html);else grid.insertAdjacentHTML("afterbegin",html);
 const sec=document.getElementById("ptAj"),inp=document.getElementById("ptName"),cr=document.getElementById("ptCrown"),vc=document.getElementById("ptVac"),msg=document.getElementById("ptMsg");
 const paint=()=>{const d=curDesign();sec.querySelectorAll("[data-pt]").forEach(b=>{const on=b.dataset.pt===d;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});pintaEdo(sec);
  if(document.activeElement!==inp)inp.value=nameGet()===NAME_DEF&&!rd("carrera-nombre")?"":nameGet();cr.checked=crownOn();vc.checked=VAC};
 sec.addEventListener("click",e=>{const z=e.target.closest("[data-edo]");
  if(z){const k=z.dataset.edo;wr(LSE,k==="pue"?"":k);paint();if(window.Paisaje&&Paisaje.estado)Paisaje.estado();msg.textContent="Listo: ya cambió el paisaje de tu portada.";msg.hidden=false;return}
  const b=e.target.closest("[data-pt]");if(!b)return;const id=b.dataset.pt;wr(LSD,id==="original"?"":id);paint();apply(id);
  msg.textContent=id==="original"?"Listo: volviste a la portada Original.":`Listo: al volver a Inicio verás «${META.find(m=>m.id===id).name}».`;msg.hidden=false});
 let tm=0;inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>{const v=inp.value.replace(/\s+/g," ").trim().slice(0,40);if(v&&v!==NAME_DEF)wr("carrera-nombre",v);else{try{localStorage.removeItem("carrera-nombre")}catch(e){}}applyName()},250)});
 cr.addEventListener("change",()=>{wr("carrera-corona",cr.checked?"1":"0");applyName()});
 vc.addEventListener("change",()=>{if(HOST&&!HOST.hidden)setVac(vc.checked,true);else{VAC=vc.checked;datSet(d=>{d.vac=VAC})}});
 window.addEventListener("hashchange",()=>{if(location.hash==="#ajustes"){paint();msg.hidden=true}});paint()}

/* ---- arranque ---- */
function init(){
 const hero=document.querySelector("body>header.hero");if(!hero)return;
 const seal=document.querySelector("#seal img");ESCSRC=seal?seal.currentSrc||seal.src:"";
 SEARCH=document.querySelector("main .search");if(SEARCH)SEARCH_HOME=[SEARCH.parentNode,SEARCH.nextSibling];
 HOST=document.createElement("div");HOST.id="ptAlt";HOST.hidden=true;hero.parentNode.insertBefore(HOST,hero);
 SR=HOST.attachShadow({mode:"open"});
 SR.innerHTML=`<style>${CORECSS}</style><div class="pt-root"><div class="pt-bar gut"><span class="pt-bt"><img class="esc" alt="">Carrera de Medicina</span><button type="button" data-vac aria-pressed="false" title="Modo vacaciones">${ic("palm")}<span>Vacaciones</span></button><button type="button" id="ptTheme"></button><button type="button" data-open="aj" title="Configuración">${ic("gear")}<span>Configuración</span></button></div><div class="pt-stage"></div></div><canvas id="confetti" aria-hidden="true"></canvas>`;
 stage=$(".pt-stage");if(window.I18n&&I18n.sombra){I18n.sombra(SR);window.addEventListener("idioma",()=>{const o=OPS.find(x=>x.id===CUR);if(RM&&o&&o.tick)o.tick(0)})}fillCommon($(".pt-bar"));
 SR.addEventListener("click",e=>{
  const hy=e.target.closest("[data-ir]");if(hy){hoyIr(hy);return}
  const gg=e.target.closest("[data-guia]");if(gg){openGuia(gg.dataset.guia);return}
  const s=e.target.closest("[data-sem]");if(s){openSem(s.dataset.sem);return}
  const o=e.target.closest("[data-open]");if(o){openMsg(o.dataset.open);return}
  const c=e.target.closest("[data-done]");if(c){go("calendario");return}
  const v=e.target.closest("[data-vac]");if(v){setVac(!VAC);return}
  if(e.target.closest("#ptTheme")){const tb=document.getElementById("themeBtn");if(tb)tb.click();setTimeout(themeLbl,30)}});
 new MutationObserver(themeLbl).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 matchMedia("(prefers-color-scheme: dark)").addEventListener("change",themeLbl);themeLbl();
 {const back=()=>{if(location.hash.length<2&&CUR&&builtSig[CUR]!==sig())apply(CUR,true)};window.addEventListener("hashchange",back);window.addEventListener("popstate",back)}
 window.addEventListener("resize",()=>{const o=OPS.find(x=>x.id===CUR);if(RM&&o&&o.tick)o.tick(0);if(CUR)$$(".pt-name[data-fit]").forEach(e=>fit(e,1));const h=document.querySelector("header.hero h1");if(h&&h.style.overflowWrap)fit(h,1)});
 window.addEventListener("scroll",franja,{passive:true});["hashchange","popstate","resize"].forEach(v=>window.addEventListener(v,()=>setTimeout(franja,60)));
 {const h=()=>{if(CUR)hoyFill($("#op-"+CUR))};window.addEventListener("carrera-repaso-listo",h);if(document.readyState!=="complete")window.addEventListener("load",h)}
 ajustes();applyName();
 apply(curDesign(),true);
 window.addEventListener("storage",e=>{if(e.key===LSD)apply(curDesign(),true);if(e.key===LSE||e.key===LSD){const q=document.getElementById("ptAj");if(q)pintaEdo(q)}if(e.key==="carrera-nombre"||e.key==="carrera-corona")applyName()});
 if(!RM)requestAnimationFrame(frame);
 window.__portadas={apply,list:META.map(m=>m.id)}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
