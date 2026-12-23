/* Visor compacto (tools-compacto):
   1) al abrir una guía dentro de un semestre, la barra del semestre y la de la guía se vuelven UNA sola
      (la de la portada; la de adentro se esconde) y en cel/tableta se esconde al bajar y vuelve al subir;
   2) dentro de las guías, los botones flotantes (Casos clínicos, Tus tarjetas de Anki, Tablas, Quitar subrayados)
      se juntan en un solo botón pequeño abajo a la izquierda que se abre al tocarlo y se esconde al bajar.
   Todo se mete desde la portada a los marcos (no toca los archivos de cada semestre o guía). */
(function(){
  var H=document,V=H.getElementById("viewer"),FR=H.getElementById("frames");
  if(!V||!FR||window.__cx)return;window.__cx=1;
  var bar=V.querySelector(".vbar"),vb=H.getElementById("vBack"),vt=H.getElementById("vTitle"),nav=V.querySelector(".vnav"),vtab=H.getElementById("vTab");
  var mm=function(q){try{return matchMedia(q)}catch(e){return {matches:false}}};
  var MOV=mm("(max-width:700px), (pointer:coarse)"),RED=mm("(prefers-reduced-motion: reduce)");
  var SV='<svg viewBox="0 0 24 24" aria-hidden="true">';
  /* piezas propias en la barra de la portada (solo se ven en modo «una sola barra») */
  var lbl=H.createElement("span");lbl.className="cx cx-l";vb.appendChild(lbl);
  var tt=H.createElement("b");tt.className="cx cx-t";vt.parentNode.insertBefore(tt,vt.nextSibling);
  var mk=function(tag,cls,lab,path){var b=H.createElement(tag);b.className="vbtn cx "+cls;if(tag==="button")b.type="button";b.setAttribute("aria-label",lab);b.title=lab;b.innerHTML=SV+'<path d="'+path+'"/></svg>';return b};
  var pv=mk("button","cx-p","Guía anterior","M15 18l-6-6 6-6"),nx=mk("button","cx-n","Guía siguiente","M9 6l6 6-6 6"),
      tb=mk("a","cx-o","Abrir en pestaña nueva","M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5");
  tb.target="_blank";tb.rel="noopener";
  nav.insertBefore(tb,nav.firstChild);nav.insertBefore(nx,tb);nav.insertBefore(pv,nx);

  var I=null; /* semestre con una guía abierta: {f,d,v} */
  var vis=function(e){if(!e||e.hidden)return false;try{var c=e.ownerDocument.defaultView.getComputedStyle(e);return c.display!=="none"&&c.visibility!=="hidden"}catch(x){return false}};
  var activo=function(){var fs=FR.querySelectorAll("iframe");for(var i=0;i<fs.length;i++)if(!fs[i].hidden)return fs[i];return null};
  function sw(d){ /* lista de materias del 4º (v-switch) */
    var bs=[].slice.call(d.querySelectorAll("#v-switch [data-go]"));if(bs.length<2)return null;
    var k=bs.findIndex(function(b){return b.getAttribute("aria-current")==="true"});return k<0?null:{bs:bs,k:k}}
  function titulo(d){var e=d.querySelector("#vTitle,#vtitle,#v-title");if(!e)return "";var c=e.cloneNode(true);[].forEach.call(c.querySelectorAll("small"),function(s){s.remove()});return c.textContent.replace(/\s+/g," ").trim()}
  function abrirSolo(d,v){
    var a=d.querySelector("#solo,#v-open");if(a&&a.getAttribute("href")&&a.getAttribute("href")!=="#"&&!a.hidden)return a.href;
    var fs=v.querySelectorAll("iframe");for(var i=0;i<fs.length;i++){var f=fs[i];if(!f.hidden&&f.getAttribute("src"))try{return new URL(f.getAttribute("src"),d.baseURI).href}catch(e){}}
    return ""}
  function pinta(){
    if(!I)return;var d=I.d,v=I.v,s=sw(d);
    lbl.textContent=I.f.title||"Semestre";
    tt.textContent=titulo(d);
    var p=d.querySelector("#vPrev,#prev"),n=d.querySelector("#vNext,#next");
    pv.hidden=!(p&&!p.hidden||s);nx.hidden=!(n&&!n.hidden||s);
    var h=abrirSolo(d,v);tb.hidden=!h;if(h)tb.href=h;
    V.classList.add("cx-m");d.documentElement.classList.add("cx-m");clearTimeout(I.t);
  }
  function suelta(){
    if(!I)return;var x=I;I=null;V.classList.remove("cx-m");
    /* la de adentro se queda escondida mientras termina el fundido de salida (anim.js) */
    clearTimeout(x.t);x.t=setTimeout(function(){if(!vis(x.v))x.d.documentElement.classList.remove("cx-m")},340);
  }
  function revisa(){
    var f=V.hidden?null:activo(),d=null,v=null;
    if(f&&f.dataset.sem){try{d=f.contentDocument}catch(e){}v=d&&d.getElementById("viewer")}
    if(v&&!v.hidden&&d.documentElement.classList.contains("cx-in")){
      if(I&&I.v!==v)suelta();if(!I){I={f:f,d:d,v:v};muestra(true)}pinta();
    }else if(I){suelta();muestra(true)}
    if(V.hidden||!MOV.matches)muestra(true);
  }
  var clic=function(sel,fb){if(!I)return;var e=I.d.querySelector(sel);if(e){e.click();return}if(fb)fb()};
  H.addEventListener("click",function(e){
    if(!I||!e.target.closest)return;
    if(e.target.closest("#vBack")){e.preventDefault();e.stopImmediatePropagation();clic("#viewer .vbar #vBack,#viewer .vbar #back,#viewer .vbar #v-back");muestra(true)}
  },true);
  var paso=function(k){return function(){if(!I)return;var s=sw(I.d);clic(k?"#vNext,#next":"#vPrev,#prev",function(){if(s)s.bs[(s.k+(k?1:-1)+s.bs.length)%s.bs.length].click()})}};
  pv.addEventListener("click",paso(0));nx.addEventListener("click",paso(1));
  new MutationObserver(revisa).observe(V,{attributes:true,attributeFilter:["hidden"]});
  new MutationObserver(revisa).observe(FR,{attributes:true,subtree:true,attributeFilter:["hidden"],childList:true});

  /* ---- la barra se esconde al bajar (cel/tableta) ---- */
  var arriba=true,acc=0;
  function muestra(on){
    if(on===arriba)return;
    if(!on){if(V.hidden||!MOV.matches)return;V.style.setProperty("--cxh",bar.offsetHeight+"px")}
    arriba=on;V.classList.toggle("cx-up",!on);
  }
  function scroll(d,el,y,dy){
    acc=dy>0?Math.max(0,acc)+dy:Math.min(0,acc)+dy;
    var a=acc>28&&y>70?0:(acc<-20||y<24)?1:-1;
    if(a<0)return;acc=0;
    /* la barra de la portada solo responde a lo que se ve dentro del visor */
    if(!V.hidden&&FR.contains(top(d)))muestra(!!a);
    var dl=d.__cxd;if(dl)dl.oculta(!a);
  }
  function top(d){var w=d.defaultView,f=null;try{while(w&&w.parent!==w&&w.parent!==window){w=w.parent}f=w&&w.frameElement}catch(e){}return f||d.body}

  /* ---- botón de herramientas dentro de las guías ---- */
  var FAB=".cc-fab,.ak-fab,.tb-fab,.sbx-all";
  var ICO=SV+'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
      XI=SV+'<path d="M6 6l12 12M18 6L6 18"/></svg>';
  var DCSS=
  ".cxd{position:fixed;z-index:2147483000;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-start;gap:8px;transition:transform .22s ease,opacity .2s ease;font:600 14px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}"+
  "html.vz-on .cxd{translate:0 calc(-1 * var(--vz-h,0px))}"+
  ".cxd.hid:not(.open){transform:translateY(calc(100% + 24px));opacity:0;pointer-events:none}"+
  ".cxd-b{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;min-width:44px;padding:0 11px;border-radius:999px;background:#00573c;color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.24);-webkit-tap-highlight-color:transparent}"+
  ".cxd-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}"+
  ".cxd-b span{display:none;font-weight:700}"+
  "@media (min-width:900px) and (hover:hover){.cxd-b span{display:inline}.cxd-b{padding:0 14px 0 12px}}"+
  ".cxd.open .cxd-b{background:#f26b21}"+
  ".cxd-b:focus-visible{outline:2px solid #f26b21;outline-offset:3px}"+
  ".cxd-m{display:flex;flex-direction:column;align-items:flex-start;gap:8px;max-height:0;overflow:hidden;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .18s ease,transform .2s ease}"+
  ".cxd.open .cxd-m{max-height:80vh;overflow:visible;opacity:1;transform:none;pointer-events:auto}"+
  ".cxd .cxd-m>*{position:static!important;inset:auto!important;left:auto!important;right:auto!important;bottom:auto!important;top:auto!important;translate:none!important;transform:none!important;margin:0!important;opacity:1!important;animation:none!important;box-shadow:0 6px 18px rgba(0,0,0,.22)!important}"+
  ".cxd .cxd-m>[hidden]{display:none!important}"+
  ".cxd .cc-fab{order:1}.cxd .ak-fab{order:2}.cxd .tb-fab{order:3}.cxd .sbx-all{order:4}"+
  ".cxd .cc-fab span,.cxd .tb-fab span{display:inline!important}.cxd .tb-fab{padding:10px 15px!important}"+
  ".cxd .cc-fab,.cxd .ak-fab,.cxd .tb-fab{min-height:42px}"+
  "#movil-sp{height:64px!important}"+
  "@media (prefers-reduced-motion:reduce){.cxd,.cxd-m{transition:none!important}}"+
  "@media print{.cxd{display:none!important}}"+
  /* una sola barra: la del semestre se esconde y el marco de la guía ocupa todo */
  "html.cx-m #viewer:not([hidden])>.vbar{display:none!important}"+
  "html.cx-m #viewer:not([hidden]){display:flex!important;flex-direction:column!important;padding-top:0!important}"+
  "html.cx-m #viewer>iframe,html.cx-m #viewer>.frames{flex:1 1 auto!important;min-height:0!important;height:auto!important;width:100%}"+
  "html.cx-m #viewer .vload{top:16px!important}";

  function herramientas(d){
    if(d.__cxd||!d.body)return;
    var box=null,btn,menu,t=0;
    var tocadas=function(){return [].slice.call(d.querySelectorAll(FAB)).filter(function(e){return e.parentNode===d.body||(menu&&e.parentNode===menu)})};
    function arma(){
      box=d.createElement("div");box.className="cxd";
      box.innerHTML='<div class="cxd-m" role="group" aria-label="Herramientas de esta página"></div><button type="button" class="cxd-b" aria-expanded="false" aria-label="Herramientas: casos clínicos, tarjetas, tablas y subrayados">'+ICO+'<span>Herramientas</span></button>';
      menu=box.firstChild;btn=box.lastChild;d.body.appendChild(box);
      btn.addEventListener("click",function(e){e.stopPropagation();abre(!box.classList.contains("open"))});
      /* al elegir algo se cierra (menos «Quitar subrayados», que pide un segundo toque) */
      menu.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest(".cc-fab,.ak-fab,.tb-fab");if(t)setTimeout(function(){abre(false)},0)},true);
      d.addEventListener("click",function(e){if(box.classList.contains("open")&&!box.contains(e.target))abre(false)},true);
      d.addEventListener("keydown",function(e){if(e.key==="Escape"&&box.classList.contains("open")){abre(false);btn.focus()}});
    }
    function abre(on){if(!box)return;box.classList.toggle("open",on);btn.setAttribute("aria-expanded",on?"true":"false");btn.querySelector("svg").outerHTML=on?XI:ICO}
    function junta(){
      var es=tocadas();
      if(es.length<2&&!box)return;
      if(!box)arma();
      es.forEach(function(e){if(e.parentNode!==menu)menu.appendChild(e)});
      var v=es.filter(function(e){return !e.hidden}).length;
      box.hidden=!v;
      if(!v)abre(false);
      esquiva();
    }
    /* si la página trae su propia barra fija abajo (p. ej. Estudiar/Tarjetas/Examen), el botón va encima */
    function esquiva(){
      if(!box||!d.defaultView)return;/* la página ya se cerró */var w=d.defaultView,H=w.innerHeight,W=w.innerWidth,b=0;
      [].forEach.call(d.body.children,function(e){
        if(e===box||e.id==="inITop"||e.id==="inINav"||e.id==="movil-sp")return;
        var c=w.getComputedStyle(e);if(c.position!=="fixed"&&c.position!=="sticky")return;if(c.display==="none"||c.visibility==="hidden"||+c.opacity===0)return;
        var r=e.getBoundingClientRect();if(r.width<W*.5||r.height>H*.4||r.bottom<H-6||r.left>60)return;
        b=Math.max(b,H-r.top)});
      box.style.marginBottom=b?Math.round(b)+"px":"";
    }
    d.defaultView.addEventListener("resize",function(){clearTimeout(t);t=setTimeout(junta,120)});
    d.__cxd={oculta:function(on){if(box)box.classList.toggle("hid",on&&!box.classList.contains("open"))}};
    junta();
    new d.defaultView.MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes"||[].some.call(m.addedNodes,function(x){return x.nodeType===1&&x.matches&&x.matches(FAB)})){clearTimeout(t);t=setTimeout(junta,30);return}}
    }).observe(d.body,{childList:true,subtree:false});
    /* «Quitar subrayados» aparece o desaparece según cuántos haya */
    var obs=function(){var s=d.querySelector(".sbx-all");if(s&&!s.__cx){s.__cx=1;new d.defaultView.MutationObserver(function(){clearTimeout(t);t=setTimeout(junta,30)}).observe(s,{attributes:true,attributeFilter:["hidden"]})}};
    obs();setTimeout(function(){obs();junta()},1500);setTimeout(function(){obs();junta()},5000);
  }

  /* ---- se mete en cada marco (semestres, guías, materiales) ---- */
  var ys=typeof WeakMap!=="undefined"?new WeakMap():null;
  function mete(f){
    var d;try{d=f.contentDocument}catch(e){return}
    if(!d||!d.body||d.__cxIn)return;d.__cxIn=1;
    try{
      var st=d.createElement("style");st.id="cx-css";st.textContent=DCSS;(d.head||d.body).appendChild(st);
      d.documentElement.classList.add("cx-in");
      var v=d.getElementById("viewer");
      if(v&&f.dataset&&f.dataset.sem)new d.defaultView.MutationObserver(revisa).observe(v,{attributes:true,attributeFilter:["hidden"],childList:true,subtree:true,characterData:true});
      d.addEventListener("scroll",function(e){
        var t=e.target,el=(t===d||t===d.documentElement||t===d.body)?(d.scrollingElement||d.documentElement):t;
        if(!el||!ys||el.scrollHeight-el.clientHeight<160)return;
        if(el.closest&&el.closest(".cc-ov,.ak-ov,.tb-ov,dialog,[role=dialog],[aria-modal=true]"))return;
        var y=el.scrollTop,a=ys.get(el);ys.set(el,y);if(a==null)return;
        if(y!==a)scroll(d,el,y,y-a);
      },{passive:true,capture:true});
      herramientas(d);
      vigila(d);
      revisa();
    }catch(e){}
  }
  function engancha(f){if(f.__cx)return;f.__cx=1;f.addEventListener("load",function(){mete(f)});try{if(f.contentDocument&&f.contentDocument.readyState==="complete")mete(f)}catch(e){}}
  function vigila(root){
    try{
      [].forEach.call(root.querySelectorAll("iframe"),engancha);
      new (root.defaultView||window).MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){
        if(n.tagName==="IFRAME")engancha(n);else if(n.querySelectorAll)[].forEach.call(n.querySelectorAll("iframe"),engancha)})})})
        .observe(root.documentElement||root,{childList:true,subtree:true});
    }catch(e){}
  }
  vigila(H);
  try{MOV.addEventListener("change",function(){if(!MOV.matches)muestra(true)})}catch(e){}
})();
