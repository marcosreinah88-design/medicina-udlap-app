// Menú «Más» de la portada (tools-menu). Fuente de la pieza: tools-menu/menu.js (lo conecta patch_menu.py).
// Mueve los botones originales (no clones) al panel; otros scripts los siguen usando por id.
(function(){
"use strict";
if(window.__masMenu)return;window.__masMenu=true;
var $=function(id){return document.getElementById(id)};
var HERR=["grBtn","calcBtn","algoBtn","guardBtn","jugBtn","bbBtn","akBtn"];
var AJ=["themeBtn","langBtn","cfgBtn"];
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>';
var row=null,btn=null,panel=null,gHerr=null,gAj=null;

function esBoton(el){return el&&(el.tagName==="A"||el.tagName==="BUTTON")}
function hijos(c){return Array.prototype.slice.call(c.children)}
function igual(a,b){return a.length===b.length&&a.every(function(x,i){return x===b[i]})}
function estudio(){return !!$("esBtn")||!!document.querySelector('script[src^="estudio.js"]')}
function filaIds(){return estudio()?["calBtn","esBtn"]:["calBtn","calcBtn"]}
function visible(e){return !!(e&&e.getClientRects().length&&getComputedStyle(e).display!=="none")}

function grupo(titulo,cls){
  var g=document.createElement("div");g.className="mas-g "+cls;g.setAttribute("role","group");g.setAttribute("aria-label",titulo);
  var h=document.createElement("p");h.className="mas-h";h.textContent=titulo;g.appendChild(h);return g;
}
function crear(){
  row=document.querySelector(".topbtns");if(!row)return false;
  btn=document.createElement("button");btn.id="masBtn";btn.type="button";btn.className="theme mas-btn";
  btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","masMenu");
  btn.innerHTML=ICO+"<span>Más</span>";
  row.appendChild(btn);
  panel=document.createElement("div");panel.id="masMenu";panel.hidden=true;panel.setAttribute("role","group");panel.setAttribute("aria-label","Más opciones");
  gHerr=grupo("Herramientas","mas-herr");gAj=grupo("Ajustes","mas-aj");
  panel.appendChild(gHerr);panel.appendChild(gAj);document.body.appendChild(panel);
  return true;
}

/* Coloca cada botón donde va. Solo escribe el DOM si el orden está mal, así el observador no entra en bucle. */
function dest(el,fila){
  if(fila.indexOf(el.id)>=0)return row;
  return AJ.indexOf(el.id)>=0?gAj:gHerr;
}
function reconciliar(){
  if(!row||!btn||!panel)return;
  var fila=filaIds();
  document.documentElement.classList.toggle("mas-sin-est",!estudio());
  [row,gHerr,gAj].forEach(function(c){
    hijos(c).forEach(function(el){
      if(!esBoton(el)||el===btn)return;
      var d=dest(el,fila);
      if(d!==c)d.appendChild(el);
    });
  });
  var ordFila=fila.map($).filter(Boolean);
  var esperado=ordFila.concat([btn]);
  var actual=hijos(row).filter(esBoton);
  if(!igual(actual,esperado))esperado.forEach(function(el){row.appendChild(el)});
  ordenar(gHerr,HERR);ordenar(gAj,AJ);
}
function ordenar(c,lista){
  var els=hijos(c).filter(esBoton);
  var idx=function(el){var i=lista.indexOf(el.id);return i<0?999:i};
  var orden=els.map(function(el,pos){return {el:el,k:idx(el),p:pos}}).sort(function(a,b){return a.k-b.k||a.p-b.p}).map(function(o){return o.el});
  if(!igual(els,orden))orden.forEach(function(el){c.appendChild(el)});
}

/* Etiquetas que no traduce el motor de idioma (langBtn es data-no-i18n) */
function arreglarCfg(){
  var c=$("cfgBtn");
  if(c&&!c.textContent.trim()){var s=document.createElement("span");s.textContent="Configuración";c.appendChild(s)}
}
function arreglarLang(){
  var l=$("langBtn");if(!l||l.querySelector(".mas-l"))return;
  var s=document.createElement("span");s.className="mas-l";s.textContent=document.documentElement.lang==="en"?"Language":"Idioma";
  var sv=l.querySelector("svg");if(sv)sv.insertAdjacentElement("afterend",s);else l.insertBefore(s,l.firstChild);
}
function pintarIdioma(en){
  var l=$("langBtn");if(!l)return;var s=l.querySelector(".mas-l");if(!s)return;
  var es=typeof en==="boolean"?en:document.documentElement.lang==="en";
  s.textContent=es?"Language":"Idioma";
}

/* Panel */
function setExp(v){
  var bs=document.querySelectorAll("#masBtn,.mas-btn");
  for(var i=0;i<bs.length;i++)bs[i].setAttribute("aria-expanded",v?"true":"false");
}
function ancla(){var c=document.querySelector("#inNav.on .mas-btn");return c&&c.getClientRects().length?c:btn}
function items(){return Array.prototype.slice.call(panel.querySelectorAll(".theme")).filter(function(e){return !e.hidden&&visible(e)})}
function posicionar(a){
  var r=a.getBoundingClientRect(),vw=document.documentElement.clientWidth||innerWidth,vh=innerHeight;
  var w=Math.min(270,vw-20);
  var izq=Math.max(10,Math.min(r.right-w,vw-10-w));
  var top=r.bottom+8;
  panel.style.width=w+"px";panel.style.left=izq+"px";panel.style.right="auto";
  panel.style.top=top+"px";panel.style.maxHeight=Math.max(120,vh-top-10)+"px";
}
var anclaActual=null,rafSeguir=0;
/* Mientras está abierto sigue a su botón (la barra fija entra con una transición) */
function seguir(){
  rafSeguir=0;
  if(panel.hidden)return;
  posicionar(ancla());
  rafSeguir=requestAnimationFrame(seguir);
}
function abrir(a,teclado){
  anclaActual=a;posicionar(a);panel.hidden=false;setExp(true);
  if(!rafSeguir)rafSeguir=requestAnimationFrame(seguir);
  if(teclado){var it=items();if(it[0])it[0].focus({preventScroll:true})}
}
function cerrar(volver){
  if(!panel||panel.hidden)return;
  panel.hidden=true;setExp(false);
  if(rafSeguir){cancelAnimationFrame(rafSeguir);rafSeguir=0}
  if(volver){
    var a=anclaActual&&anclaActual.isConnected&&visible(anclaActual)?anclaActual:btn;
    a.focus({preventScroll:true});
  }
}

function enlazar(){
  btn.addEventListener("click",function(e){
    if(!panel.hidden){cerrar(true);return}
    abrir(ancla(),e.detail===0);
  });
  panel.addEventListener("click",function(e){
    if(e.target.closest&&e.target.closest("a[href]"))cerrar(false);
  });
  document.addEventListener("click",function(e){
    if(panel.hidden)return;
    var t=e.target;if(!t||!t.closest)return;
    if(panel.contains(t)||t.closest(".mas-btn,#masBtn"))return;
    cerrar(false);
  });
  document.addEventListener("keydown",function(e){
    if(panel.hidden)return;
    if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();cerrar(true);return}
    if((e.key==="ArrowDown"||e.key==="ArrowUp")&&panel.contains(document.activeElement)){
      var it=items();if(!it.length)return;
      var i=it.indexOf(document.activeElement);
      var n=e.key==="ArrowDown"?(i+1)%it.length:(i<=0?it.length-1:i-1);
      e.preventDefault();it[n].focus();
    }
  },true);
  window.addEventListener("hashchange",function(){cerrar(false)});
  window.addEventListener("scroll",function(){cerrar(false)},{passive:true});
  window.addEventListener("resize",function(){cerrar(false)});
  window.addEventListener("idioma",function(e){pintarIdioma(e&&e.detail?e.detail==="en":undefined)});
  var vigilar=function(){arreglarCfg();arreglarLang();pintarIdioma();reconciliar()};
  var mo=new MutationObserver(vigilar);
  mo.observe(row,{childList:true});mo.observe(gHerr,{childList:true});mo.observe(gAj,{childList:true});
}

function iniciar(){
  if(!crear())return;
  arreglarCfg();arreglarLang();pintarIdioma();reconciliar();enlazar();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
