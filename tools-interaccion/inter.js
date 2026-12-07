/* Efectos interactivos de la portada (tools-interaccion):
   - Barra de navegación fija: aparece al pasar la portada, con atajos a Tu día, Buscar, Semestres y Material extra
     (el actual subrayado en naranja) y los mismos botones de arriba (Calendario, Calificaciones, Modo oscuro…).
   - Botón «Volver arriba» con anillo de avance (también dentro de Calendario, Calificaciones, Configuración, CTO…).
   - Con mouse: botones magnéticos, luz que sigue al cursor (portada y tarjetas) y tarjetas de semestre con inclinación 3D.
   En pantallas táctiles (iPhone) solo van la barra fija y «Volver arriba». Con «Reducir movimiento» no hay magnético,
   luz ni inclinación, y la barra y el botón aparecen sin animación. */
(function(){
"use strict";
if(window.__carreraInter)return;window.__carreraInter=true;
const mq=q=>window.matchMedia&&matchMedia(q).matches;
const reduced=()=>mq("(prefers-reduced-motion: reduce)");
const fino=()=>mq("(hover: hover) and (pointer: fine)");
const fx=()=>fino()&&!reduced();
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden");
const abierto=()=>$$(".cal:not([hidden]),.viewer:not([hidden])").filter(e=>getComputedStyle(e).display!=="none");
const behavior=()=>reduced()?"auto":"smooth";
const navH=()=>{const n=$("#inNav");return n&&n.classList.contains("on")?n.offsetHeight:0};

/* ---------- 1. Barra fija ---------- */
const SECS=[["Tu día",()=>$("#homeToday")],["Buscar",()=>$("main .search")],["Semestres",()=>{const s=$("#sems");return s&&(s.parentElement.querySelector(".sec-h")||s)}],["Material extra",()=>$("#extra")]];
let nav,links=[],acts;
function irA(el,foco){
  if(!el)return;
  const y=el.getBoundingClientRect().top+scrollY-(nav?nav.offsetHeight:0)-14;
  scrollTo({top:Math.max(0,y),behavior:behavior()});
  if(foco){const i=$("input",el);if(i)setTimeout(()=>i.focus({preventScroll:true}),reduced()?0:450)}
}
function clonar(){
  acts.textContent="";
  for(const b of $$(".topbtns > .theme")){
    if(!vis(b)&&!document.documentElement.classList.contains("pt-on"))continue;
    const c=b.cloneNode(true);c.removeAttribute("id");c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
    c.classList.add("in-c");c.title=c.title||b.textContent.trim();c.setAttribute("aria-label",b.getAttribute("aria-label")||b.textContent.trim());
    c.addEventListener("click",e=>{e.preventDefault();b.click();setTimeout(clonar,60)});
    acts.appendChild(c);
  }
}
function crearNav(){
  nav=document.createElement("nav");nav.id="inNav";nav.setAttribute("aria-label","Navegación de la portada");
  const br=document.createElement("button");br.type="button";br.className="in-brand";br.innerHTML="<i></i><span>Carrera de Medicina</span>";
  br.title="Volver arriba";br.addEventListener("click",()=>scrollTo({top:0,behavior:behavior()}));
  const ls=document.createElement("div");ls.className="in-links";
  links=SECS.map(([t,f])=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.__f=f;b.addEventListener("click",()=>irA(f(),t==="Buscar"));ls.appendChild(b);return b});
  acts=document.createElement("div");acts.className="in-acts";
  nav.append(br,ls,acts);document.body.appendChild(nav);clonar();
  const th=$("#themeBtn");if(th&&window.MutationObserver)new MutationObserver(clonar).observe(th,{childList:true,subtree:true,characterData:true});
}
let navOn=false;
function navUpd(){
  if(!nav)return;
  const h=$("header.hero"),pt=document.documentElement.classList.contains("pt-on");
  let lim=innerHeight*.6;
  if(h&&vis(h))lim=h.offsetTop+h.offsetHeight-70;
  else if(pt){const a=$("#ptAlt");if(a&&vis(a))lim=Math.min(a.offsetHeight*.5,innerHeight)}
  const on=scrollY>lim&&!abierto().length;
  if(on!==navOn){navOn=on;nav.classList.toggle("on",on);if(on)clonar()}
  // sección actual
  let act=-1;const ref=nav.offsetHeight+innerHeight*.25;
  links.forEach((b,i)=>{const e=b.__f();b.hidden=!vis(e);if(!b.hidden&&e.getBoundingClientRect().top<=ref)act=i});
  links.forEach((b,i)=>b.classList.toggle("act",i===act));
}

/* ---------- 2. Volver arriba ---------- */
let top_,scroller=null;
function crearTop(){
  top_=document.createElement("button");top_.id="inTop";top_.type="button";top_.title="Volver arriba";top_.setAttribute("aria-label","Volver arriba");
  top_.innerHTML='<svg viewBox="0 0 42 42" aria-hidden="true"><circle class="r" cx="21" cy="21" r="19"/><circle class="p" cx="21" cy="21" r="19" stroke-dasharray="119.4" stroke-dashoffset="119.4"/></svg><b><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position:static"><path d="M12 19V5M5 12l7-7 7 7"/></svg></b>';
  top_.addEventListener("click",()=>{const s=scroller;if(s)s.scrollTo({top:0,behavior:behavior()});else scrollTo({top:0,behavior:behavior()})});
  document.body.appendChild(top_);
}
function scrollerAbierto(){
  const o=abierto();if(!o.length)return null;
  const ov=o.sort((a,b)=>(+getComputedStyle(b).zIndex||0)-(+getComputedStyle(a).zIndex||0))[0];
  if(ov.classList.contains("viewer"))return false; // semestres y guías tienen su propio scroll dentro del marco
  for(const e of [ov,...ov.querySelectorAll("*")]){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+20)return e}
  return false;
}
function topUpd(){
  if(!top_)return;
  const s=scrollerAbierto();scroller=s||null;
  let y,max;
  if(s===false){top_.classList.remove("on");return}
  if(s){y=s.scrollTop;max=s.scrollHeight-s.clientHeight}else{y=scrollY;max=document.documentElement.scrollHeight-innerHeight}
  top_.classList.toggle("on",y>innerHeight*.9);
  const p=max>0?Math.min(1,y/max):0;top_.querySelector(".p").style.strokeDashoffset=(119.4*(1-p)).toFixed(1);
  const sb=document.getElementById("syncBtn");top_.classList.toggle("solo",!(sb&&vis(sb)));
}
let raf=0;const tick=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;navUpd();topUpd()})};

/* ---------- 3. Botones magnéticos ---------- */
const MAG=".topbtns .theme,#inNav .in-acts .theme,#inNav .in-brand,#inTop,#syncBtn,.cbtn,.vbtn,.resume,.ch-k,.hday a,.xbtns a,.xbtns button,.search .chips button,.search .chips a";
let magEl=null;
function magSuelta(){if(!magEl)return;const e=magEl;magEl=null;e.classList.remove("in-mag");e.classList.add("in-mag-out");e.style.translate="";setTimeout(()=>e.classList.remove("in-mag-out"),460)}
function mag(ev){
  const e=ev.target.closest&&ev.target.closest(MAG);
  if(e!==magEl)magSuelta();
  if(!e||e.offsetWidth>320)return;
  magEl=e;e.classList.add("in-mag");
  const r=e.getBoundingClientRect(),dx=(ev.clientX-(r.left+r.width/2))/(r.width/2),dy=(ev.clientY-(r.top+r.height/2))/(r.height/2);
  e.style.translate=(dx*6).toFixed(1)+"px "+(dy*4).toFixed(1)+"px";
}

/* ---------- 4. Luz que sigue al cursor ---------- */
const SPOT=".stile,.xcard,.hday,.track,.ccard";
let spEl=null;
function spSuelta(){if(spEl){spEl.classList.remove("in-sp");spEl=null}}
function spot(ev){
  const e=ev.target.closest&&ev.target.closest(SPOT);
  if(e!==spEl)spSuelta();
  if(!e)return;
  if(!e.__inG){if(getComputedStyle(e).position==="static")return;const g=document.createElement("span");g.className="in-glow";g.setAttribute("aria-hidden","true");e.appendChild(g);e.__inG=g}
  const r=e.getBoundingClientRect();e.style.setProperty("--sx",(ev.clientX-r.left)+"px");e.style.setProperty("--sy",(ev.clientY-r.top)+"px");
  e.classList.add("in-sp");spEl=e;
}
function heroSpot(ev){
  const h=$("header.hero");if(!h)return;
  let s=$("#inHeroSp");
  if(!s){s=document.createElement("div");s.id="inHeroSp";s.setAttribute("aria-hidden","true");const sky=$(".sky",h);sky?sky.after(s):h.prepend(s)}
  const r=h.getBoundingClientRect(),dentro=ev.clientY>=r.top&&ev.clientY<=r.bottom&&ev.clientX>=r.left&&ev.clientX<=r.right;
  h.classList.toggle("in-sp",dentro);
  if(dentro){s.style.setProperty("--sx",(ev.clientX-r.left)+"px");s.style.setProperty("--sy",(ev.clientY-r.top)+"px")}
}

/* ---------- 5. Tarjetas con inclinación ---------- */
const TILT=".sems .stile:not(.empty),.extra .xcard";
let tEl=null;
function tSuelta(){if(!tEl)return;const e=tEl;tEl=null;e.style.transform="";setTimeout(()=>{if(e!==tEl)e.classList.remove("in-tilt")},260)}
function tilt(ev){
  const e=ev.target.closest&&ev.target.closest(TILT);
  if(e!==tEl)tSuelta();
  if(!e||e.closest(".cal,.viewer")||/\ban-(r|k)\b/.test(e.className))return;
  const r=e.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width-.5,py=(ev.clientY-r.top)/r.height-.5;
  const lift=e.classList.contains("stile")?6:2;
  e.classList.add("in-tilt");tEl=e;
  e.style.transform="perspective(900px) translateY(-"+lift+"px) rotateX("+(-py*7).toFixed(2)+"deg) rotateY("+(px*8).toFixed(2)+"deg)";
}

function onMove(ev){
  if(ev.pointerType&&ev.pointerType!=="mouse"&&ev.pointerType!=="pen")return;
  if(!fx()){magSuelta();spSuelta();tSuelta();return}
  mag(ev);spot(ev);tilt(ev);heroSpot(ev);
}
function onLeave(){magSuelta();spSuelta();tSuelta();const h=$("header.hero");if(h)h.classList.remove("in-sp")}

function init(){
  crearNav();crearTop();
  addEventListener("scroll",tick,{passive:true});
  document.addEventListener("scroll",tick,{passive:true,capture:true}); // scroll dentro de Calendario, Calificaciones…
  addEventListener("resize",tick);addEventListener("hashchange",()=>setTimeout(tick,80));
  document.addEventListener("click",()=>setTimeout(tick,120),true);
  if(window.MutationObserver)new MutationObserver(tick).observe(document.body,{attributes:true,attributeFilter:["hidden"],subtree:true});
  document.addEventListener("pointermove",onMove,{passive:true});
  document.addEventListener("pointerleave",onLeave);document.documentElement.addEventListener("mouseleave",onLeave);
  addEventListener("blur",onLeave);
  tick();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
