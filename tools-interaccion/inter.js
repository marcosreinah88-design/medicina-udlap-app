/* Efectos interactivos de la portada (tools-interaccion):
   - Barra de navegación fija: aparece al pasar la portada, con atajos a Tu día, Buscar, Semestres y Material extra
     (el actual subrayado en naranja) y los mismos botones de arriba (Calendario, Calificaciones, Modo oscuro…).
   - Botón «Volver arriba» con anillo de avance (también dentro de Calendario, Calificaciones, Configuración, CTO…).
   - Con mouse: botones magnéticos, luz que sigue al cursor (portada y tarjetas) y tarjetas de semestre con inclinación 3D.
   Dentro de semestres, guías y páginas de estudio: barra fija con sus apartados (si la página no trae una), «Volver arriba»
   y los mismos efectos de mouse.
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

/* ---------- 6. Dentro de semestres, guías y páginas de estudio (iframes de la misma página) ----------
   Barra fija con los apartados de la página (solo si la página no trae ya su propia barra fija arriba),
   «Volver arriba», y con mouse: botones magnéticos, luz del cursor y tarjetas con inclinación.
   Las tarjetas y botones se detectan solos (sombra, esquinas, fondo) para no tocar el código de cada guía. */
const ICSS=`
#inINav{position:fixed;z-index:9980;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:7px 12px;
  background:rgba(0,59,42,.9);color:#f3f8f5;-webkit-backdrop-filter:saturate(1.4) blur(12px);backdrop-filter:saturate(1.4) blur(12px);
  box-shadow:0 10px 26px -16px rgba(0,0,0,.6);font:600 13px/1.1 "Archivo",system-ui,-apple-system,"Segoe UI",sans-serif;
  transform:translateY(-110%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.7,.2,1),visibility 0s linear .3s}
#inINav.on{transform:none;visibility:visible;transition:transform .3s cubic-bezier(.2,.7,.2,1),visibility 0s}
#inINav .t{flex:none;max-width:32%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:0;background:none;color:#fff;font:800 12px/1 inherit;font-family:inherit;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;display:flex;align-items:center;gap:7px;padding:5px 2px}
#inINav .t i{flex:none;width:8px;height:8px;border-radius:50%;background:#f26b21;box-shadow:0 0 0 3px rgba(242,107,33,.25)}
#inINav .l{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0;flex:1}
#inINav .l::-webkit-scrollbar{display:none}
#inINav .l button{position:relative;flex:none;border:0;background:none;color:rgba(243,248,245,.75);font:inherit;padding:8px 10px;border-radius:999px;cursor:pointer;white-space:nowrap;max-width:240px;overflow:hidden;text-overflow:ellipsis}
#inINav .l button:hover{color:#fff;background:rgba(255,255,255,.08)}
#inINav .l button.act{color:#fff}
#inINav .l button::after{content:"";position:absolute;left:10px;right:10px;bottom:2px;height:2px;border-radius:2px;background:#f26b21;transform:scaleX(0);transition:transform .25s}
#inINav .l button.act::after{transform:scaleX(1)}
@media (max-width:560px){#inINav .t span{display:none}}
#inITop{position:fixed;z-index:9981;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:42px;height:42px;border-radius:50%;border:0;padding:0;
  background:#00543c;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 22px -6px rgba(0,0,0,.45);
  opacity:0;transform:translateY(12px) scale(.9);pointer-events:none;transition:opacity .25s,transform .3s cubic-bezier(.2,.7,.2,1)}
#inITop.on{opacity:1;transform:none;pointer-events:auto}
#inITop svg.a{position:absolute;inset:0;width:100%;height:100%}
#inITop .r{fill:none;stroke:rgba(255,255,255,.16);stroke-width:2.5}
#inITop .p{fill:none;stroke:#f26b21;stroke-width:2.5;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%}
#inITop:focus-visible,#inINav button:focus-visible{outline:2px solid #f26b21;outline-offset:2px}
#inIGlow{position:fixed;z-index:9970;pointer-events:none;opacity:0;transition:opacity .3s;left:0;top:0;width:0;height:0;
  background:radial-gradient(240px circle at var(--sx,50%) var(--sy,50%),rgba(242,107,33,.13),rgba(242,107,33,.04) 45%,transparent 70%)}
#inIGlow.on{opacity:1}
.in-itilt{transition:transform .12s ease-out,box-shadow .25s!important;will-change:transform}
.in-mag{transition:translate .18s ease-out}
.in-mag-out{transition:translate .45s cubic-bezier(.2,.9,.25,1.35)}
@media (prefers-reduced-motion:reduce){#inINav,#inINav.on,#inITop{transition:none!important}}`;
const TOPSVG='<svg class="a" viewBox="0 0 42 42" aria-hidden="true"><circle class="r" cx="21" cy="21" r="19"/><circle class="p" cx="21" cy="21" r="19" stroke-dasharray="119.4" stroke-dashoffset="119.4"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position:relative"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
function interior(f){
  let w,d;try{w=f.contentWindow;d=f.contentDocument}catch(e){return}
  if(!w||!d||!d.body||w.__carreraInter)return;w.__carreraInter=true;
  const st=d.createElement("style");st.id="inter-i";st.textContent=ICSS;(d.head||d.body).appendChild(st);
  const cs=e=>w.getComputedStyle(e);
  const visI=e=>!!(e&&e.isConnected&&e.getClientRects().length&&cs(e).visibility!=="hidden");
  const beh=()=>reduced()?"auto":"smooth";
  const subViewer=()=>{const v=d.getElementById("viewer");return v&&!v.hidden&&cs(v).display!=="none"};
  /* quién hace scroll: la página o su contenedor principal */
  let sc=null;
  function scroller(){
    const se=d.scrollingElement||d.documentElement;
    if(se.scrollHeight>w.innerHeight+40&&cs(d.body).overflowY!=="hidden")return null;
    if(sc&&sc.isConnected&&sc.scrollHeight>sc.clientHeight+40)return sc;
    let best=null,a=0;
    for(const e of d.body.querySelectorAll("*")){const c=cs(e);if(!/(auto|scroll)/.test(c.overflowY)||e.scrollHeight<=e.clientHeight+40)continue;const r=e.getBoundingClientRect(),ar=r.width*r.height;if(ar>a&&r.width>w.innerWidth*.5){a=ar;best=e}}
    return sc=best;
  }
  const pos=()=>{const s=scroller();return s?{y:s.scrollTop,max:s.scrollHeight-s.clientHeight,el:s}:{y:w.scrollY,max:(d.scrollingElement||d.documentElement).scrollHeight-w.innerHeight,el:null}};
  const arriba=()=>{const s=scroller();(s||w).scrollTo({top:0,behavior:beh()})};
  /* botón volver arriba */
  const tb=d.createElement("button");tb.id="inITop";tb.type="button";tb.title="Volver arriba";tb.setAttribute("aria-label","Volver arriba");tb.innerHTML=TOPSVG;
  tb.addEventListener("click",arriba);d.body.appendChild(tb);
  /* barra fija con los apartados (h2) */
  const propia=()=>{for(const e of d.body.querySelectorAll("header,nav,div,section")){if(e.id==="inINav")continue;const c=cs(e);if(c.position!=="sticky"&&c.position!=="fixed")continue;const r=e.getBoundingClientRect();if(r.width>w.innerWidth*.5&&r.top<=4&&r.bottom>0&&r.height<160&&visI(e))return true}return false};
  const nav=d.createElement("nav");nav.id="inINav";nav.setAttribute("aria-label","Apartados de esta página");
  const tt=d.createElement("button");tt.type="button";tt.className="t";tt.title="Volver arriba";
  const tit=(d.querySelector("h1")&&d.querySelector("h1").textContent.trim())||d.title||"Inicio";
  tt.innerHTML="<i></i><span></span>";tt.querySelector("span").textContent=tit.replace(/\s+/g," ").slice(0,60);tt.addEventListener("click",arriba);
  const ls=d.createElement("div");ls.className="l";nav.append(tt,ls);d.body.appendChild(nav);
  let heads=[],firma="";
  function apartados(){
    const hs=[...d.querySelectorAll("h2")].filter(h=>!h.closest("#inINav,dialog,[role=dialog],#viewer")&&visI(h)&&h.textContent.trim().length>1&&h.textContent.trim().length<=70);
    const f=hs.map(h=>h.textContent.trim()).join("|");if(f===firma)return;firma=f;heads=hs;ls.textContent="";
    for(const h of hs){const b=d.createElement("button");b.type="button";b.textContent=h.textContent.trim().replace(/\s+/g," ");b.__h=h;
      b.addEventListener("click",()=>{const s=scroller(),off=nav.offsetHeight+12;if(s){s.scrollTo({top:s.scrollTop+h.getBoundingClientRect().top-s.getBoundingClientRect().top-off,behavior:beh()})}else w.scrollTo({top:Math.max(0,h.getBoundingClientRect().top+w.scrollY-off),behavior:beh()})});
      ls.appendChild(b)}
  }
  /* que no tape los botones flotantes de la guía (Anki, Casos clínicos, Tablas…) */
  let altoT=0,suyo=false;
  const TOPRE=/totop|to-top|backtotop|back-to-top|scrolltop|scroll-top|arriba|subir/i;
  function esquivar(){
    let b=14;const H=w.innerHeight,W=w.innerWidth;suyo=false;
    for(const e of d.querySelectorAll("[id],[class],[aria-label],[title]")){if(e===tb||tb.contains(e))continue;
      if(TOPRE.test((e.id||"")+" "+(typeof e.className==="string"?e.className:"")+" "+(e.getAttribute("aria-label")||"")+" "+(e.getAttribute("title")||""))&&cs(e).position==="fixed"){suyo=true;break}}
    for(const e of d.body.querySelectorAll("*")){
      if(e===tb||e===nav||e.id==="inIGlow"||tb.contains(e))continue;
      const c=cs(e);if(c.position!=="fixed"||c.display==="none"||c.visibility==="hidden"||+c.opacity===0)continue;
      const r=e.getBoundingClientRect();if(!r.width||r.height>H*.5)continue;
      if(r.right>W-70&&r.bottom>H-90-b&&r.left<W-14)b=Math.max(b,H-r.top+10);
    }
    tb.style.bottom="calc("+Math.round(b)+"px + env(safe-area-inset-bottom,0px))";
  }
  let on=false,lastAct=-1;
  function upd(){
    if(subViewer()){nav.classList.remove("on");tb.classList.remove("on");on=false;return}
    const p=pos();
    const vt=p.y>w.innerHeight*.8;
    if(vt&&(!tb.classList.contains("on")||Date.now()-altoT>1500)){altoT=Date.now();esquivar()}
    tb.classList.toggle("on",vt&&!suyo);
    tb.querySelector(".p").style.strokeDashoffset=(119.4*(1-(p.max>0?Math.min(1,p.y/p.max):0))).toFixed(1);
    nav.classList.remove("on");
    const want=p.y>Math.min(320,w.innerHeight*.5)&&!propia();
    if(want){apartados();}
    const show=want&&heads.length>=2;
    nav.classList.toggle("on",show);
    if(show){
      let act=-1;const ref=nav.offsetHeight+w.innerHeight*.25;
      heads.forEach((h,i)=>{if(h.isConnected&&h.getBoundingClientRect().top<=ref)act=i});
      [...ls.children].forEach((b,i)=>b.classList.toggle("act",i===act));
      if(act!==lastAct&&act>=0){lastAct=act;const b=ls.children[act];if(b)ls.scrollTo({left:b.offsetLeft-ls.clientWidth/2+b.offsetWidth/2,behavior:beh()})}
    }
    on=show;
  }
  let raf=0;const t=()=>{if(raf)return;raf=w.requestAnimationFrame(()=>{raf=0;upd()})};
  w.addEventListener("scroll",t,{passive:true});d.addEventListener("scroll",t,{passive:true,capture:true});w.addEventListener("resize",t);
  d.addEventListener("click",()=>w.setTimeout(()=>{firma="";t()},150),true);
  /* tarjetas y botones (detección automática) */
  const SKIP="input,textarea,select,option,label,iframe,video,canvas,dialog,[role=dialog],#inINav,#inITop,[contenteditable]";
  const transp=c=>c.backgroundColor==="rgba(0, 0, 0, 0)"||c.backgroundColor==="transparent";
  function tarjeta(t){ /* la tarjeta más grande que contiene al cursor (sin pasar de 900×900) */
    let k=null;
    for(let e=t,n=0;e&&e!==d.body&&n<10;e=e.parentElement,n++){
      if(e.matches(SKIP))return null;
      const c=cs(e);if(c.display==="inline"||c.display==="contents")continue;
      const r=e.getBoundingClientRect();if(r.width<120||r.height<44)continue;
      if(r.width>Math.min(900,w.innerWidth*.96)||r.height>900)break;
      if(c.boxShadow!=="none"||(parseFloat(c.borderTopLeftRadius)>=8&&(!transp(c)||parseFloat(c.borderTopWidth)>0)))k=e;
    }return k;
  }
  function boton(t){
    const e=t.closest&&t.closest("button,a,[role=button],summary");if(!e||e.closest(SKIP))return null;
    const r=e.getBoundingClientRect();if(r.width>280||r.height>72||r.width<16)return null;
    const c=cs(e);if(e.tagName!=="BUTTON"&&transp(c)&&parseFloat(c.borderTopWidth)===0)return null;
    return e;
  }
  let mE=null,sE=null,tE=null;
  const mOff=()=>{if(!mE)return;const e=mE;mE=null;e.classList.remove("in-mag");e.classList.add("in-mag-out");e.style.translate="";w.setTimeout(()=>e.classList.remove("in-mag-out"),460)};
  const gl=d.createElement("div");gl.id="inIGlow";gl.setAttribute("aria-hidden","true");d.body.appendChild(gl);
  const sOff=()=>{if(sE){gl.classList.remove("on");sE=null}};
  const tOff=()=>{if(!tE)return;const e=tE;tE=null;e.style.transform=e.__inT||"";w.setTimeout(()=>{if(e!==tE)e.classList.remove("in-itilt")},260)};
  d.addEventListener("pointermove",ev=>{
    if(ev.pointerType&&ev.pointerType!=="mouse"&&ev.pointerType!=="pen")return;
    if(!fx()){mOff();sOff();tOff();return}
    const t=ev.target;if(!t||t.nodeType!==1)return;
    /* magnético */
    const b=boton(t);if(b!==mE)mOff();
    if(b){mE=b;b.classList.add("in-mag");const r=b.getBoundingClientRect();b.style.translate=((ev.clientX-(r.left+r.width/2))/(r.width/2)*5).toFixed(1)+"px "+((ev.clientY-(r.top+r.height/2))/(r.height/2)*3).toFixed(1)+"px"}
    /* luz + inclinación */
    const k=tarjeta(t);if(k!==sE)sOff();if(k!==tE)tOff();
    if(!k)return;
    const r=k.getBoundingClientRect();
    gl.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;border-radius:"+cs(k).borderRadius;
    gl.style.setProperty("--sx",(ev.clientX-r.left)+"px");gl.style.setProperty("--sy",(ev.clientY-r.top)+"px");gl.classList.add("on");sE=k;
    const clic=k.tagName==="A"||k.tagName==="BUTTON"||cs(k).cursor==="pointer"||[...k.querySelectorAll("a,button")].some(x=>/abrir|entrar|ver gu|open/i.test(x.textContent));
    if(clic&&r.width<=560&&r.height<=900&&!/\ban-i[rk]\b/.test(k.className)&&cs(k).animationName==="none"){
      if(tE!==k){k.__inT=k.style.transform;tE=k;k.classList.add("in-itilt")}
      const px=(ev.clientX-r.left)/r.width-.5,py=(ev.clientY-r.top)/r.height-.5,fz=r.height>440?.55:1;
      k.style.transform="perspective(1000px) translateY(-3px) rotateX("+(-py*6*fz).toFixed(2)+"deg) rotateY("+(px*7*fz).toFixed(2)+"deg)";
    }
  },{passive:true});
  d.addEventListener("scroll",sOff,{passive:true,capture:true});w.addEventListener("scroll",sOff,{passive:true});
  const fuera=()=>{mOff();sOff();tOff()};
  d.documentElement.addEventListener("mouseleave",fuera);w.addEventListener("blur",fuera);
  /* guías que el semestre abre en su propio marco */
  d.addEventListener("load",e=>{const x=e.target;if(x&&x.tagName==="IFRAME"){interior(x);t()}},true);
  const vv=d.getElementById("viewer");if(vv&&w.MutationObserver)new w.MutationObserver(t).observe(vv,{attributes:true,attributeFilter:["hidden"]});
  d.querySelectorAll("iframe").forEach(x=>{try{if(x.contentDocument&&x.contentDocument.readyState==="complete"&&x.contentDocument.body&&x.contentDocument.body.childElementCount)interior(x)}catch(e){}});
  t();
}
document.addEventListener("load",e=>{const f=e.target;if(f&&f.tagName==="IFRAME"&&f.closest(".viewer,.cal"))interior(f)},true);
function interiores(){document.querySelectorAll(".viewer iframe,.cal iframe").forEach(f=>{try{if(f.contentDocument&&f.contentDocument.readyState==="complete"&&f.contentDocument.body&&f.contentDocument.body.childElementCount)interior(f)}catch(e){}})}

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
  tick();interiores();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
