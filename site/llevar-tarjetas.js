/* «Descargar tarjetas»: arma un archivo .tarjetas con los grupos y mazos que elijas de Estudio (Mis materias, AnKing, Dr. Leal), para subirlo en APP-MED.
   Fuente: tools-llevar/tarjetas.src.js · tools-llevar/build.py lo copia a site/llevar-tarjetas.js, que se carga solo al tocar el botón.

   Cada grupo viaja aparte, con sus mazos. El archivo es gzip de
     {app:"carrera-medicina", tipo:"tarjetas", v:1, fecha, grupos:[{id, nombre, mazos:[{id, n, p?, pasos?, c:[[tema, frente, reverso]], a?:{huella: avance}}]}]}
     p = dónde va el mazo (su semestre) · pasos = Step de cada tarjeta de AnKing · huella = SRS.hash(frente|reverso)
   Lo lee grupos.js de APP-MED (repo simuladores-medicina): si cambia aquí, cambiar allá.
   AnKing y Dr. Leal son de otras personas y aquí van cifrados: se abren con tu clave en este aparato y el archivo es para tu uso. Nada se manda a ningún lado. */
(function(){
"use strict";
if(window.LlevarTarjetas)return;
var CK="carrera-anking-clave";
function pide(u,j){return fetch(u,{cache:"force-cache"}).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return j?r.json():r.text()})}
function clave(){try{return (localStorage.getItem(CK)||"").trim()}catch(e){return ""}}
function Mala(){this.message="badkey";this.mala=true}
async function abre(t,pass){
  var te=new TextEncoder(),ikm=await crypto.subtle.importKey("raw",te.encode(pass),"HKDF",false,["deriveKey"]),
    k=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:te.encode("medicina-udlap/anking/v1"),info:te.encode("mazo")},ikm,{name:"AES-GCM",length:256},false,["decrypt"]),
    u=Uint8Array.from(atob(t.trim()),function(c){return c.charCodeAt(0)}),pt;
  try{pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},k,u.slice(12))}catch(e){throw new Mala()}
  return JSON.parse(await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).text())}

/* qué hay: [{id, nombre, cifrado, mazos:[{id, n, p, N}]}] */
async function indice(){
  await window.Estudio.ready();
  var r=[{id:"materias",nombre:"Mis materias",mazos:window.Estudio.decks().map(function(d){return {id:d.id.replace(/^m:/,""),n:d.name,p:d.sem<99?d.sem+"º semestre":"Tuyas",N:d.total,d:d}})}];
  for(var x of [["anking","AnKing"],["leal","Dr. Leal"]]){var l=[];try{l=await pide("anki/"+x[0]+"/index.json",1)}catch(e){}
    if(l.length)r.push({id:x[0],nombre:x[1],cifrado:true,mazos:l.map(function(m){return {id:m.id,n:m.n,N:m.c}})})}
  return r.filter(function(g){return g.mazos.length})}
/* elige: Set de "grupo/mazo" */
async function arma(gs,elige,conAvance,avisa){
  var S=window.SRS,out=[],hechos=0,total=elige.size,steps=null,pass=clave();
  function avance(st,k,a,h){if(!conAvance)return;var p=st.get(k);if(!p||p.nw)return;var c=Object.assign({},p);delete c.id;a[h]=c}
  for(var g of gs){
    var ms=g.mazos.filter(function(m){return elige.has(g.id+"/"+m.id)});if(!ms.length)continue;var o={id:g.id,nombre:g.nombre,mazos:[]};
    for(var m of ms){
      avisa(hechos++,total,g.nombre+" · "+m.n);await new Promise(function(s){setTimeout(s,0)});
      var y={id:m.id,n:m.n},a={};if(m.p)y.p=m.p;
      if(m.d)y.c=m.d.cards().map(function(x){avance(x.st,x.k,a,S.hash(x.f+"|"+x.b));return [x.t||"",x.f,x.b]});
      else{
        var d=await abre(await pide("anki/"+g.id+"/"+m.id+".txt"),pass),st=S.deckStore(g.id+"-"+m.id);
        y.c=d.c.map(function(c){var h=S.hash(c[1]+"|"+c[2]);avance(st,h,a,h);return [c[0]||"",c[1],c[2]]});
        if(g.id==="anking"){steps=steps||await pide("anki/anking/steps.json",1).catch(function(){return {}});if(steps[m.id])y.pasos=steps[m.id]}}
      if(Object.keys(a).length)y.a=a;o.mazos.push(y)}
    out.push(o)}
  avisa(total,total,"");
  var t=JSON.stringify({app:"carrera-medicina",tipo:"tarjetas",v:1,fecha:new Date().toISOString(),grupos:out});
  var b=await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"))).blob();
  return {blob:b,nombre:(out.length===1?out[0].mazos.length===1?"Tarjetas de "+out[0].mazos[0].n:"Tarjetas de "+out[0].nombre:"Mis tarjetas").replace(/[\\\/:*?"<>|]/g," ")+".tarjetas",grupos:out}}

/* ---------- la pantalla ---------- */
var CSS="#llt{box-sizing:border-box;width:min(560px,calc(100vw - 20px));max-width:none;max-height:min(860px,calc(100dvh - 20px));margin:auto;padding:0;border:1px solid var(--line);border-radius:22px;background:var(--paper);color:var(--ink);font:1rem/1.45 var(--f-display);overflow:hidden}"+
"#llt[open]{display:flex;flex-direction:column}#llt::backdrop{background:rgba(4,20,14,.62)}#llt *{box-sizing:border-box}#llt p{margin:0}#llt .g{color:var(--muted);font-size:.95rem}"+
"#llt header{display:flex;align-items:flex-start;gap:12px;padding:20px 20px 12px}#llt h2{flex:1;margin:0;padding-top:6px;font-size:1.5rem;line-height:1.1;font-weight:900;outline:0;overflow-wrap:anywhere}#llt .x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:none;color:inherit;font-size:1.1rem;cursor:pointer}"+
"#llt .l{overflow:auto;padding:0 20px 10px;display:grid;grid-auto-rows:max-content;gap:10px;overscroll-behavior:contain}#llt input[type=checkbox]{flex:none;width:24px;height:24px;margin:0;accent-color:var(--green-3);cursor:pointer}"+
"#llt .s{border:1px solid var(--line);border-radius:16px;overflow:hidden}#llt .sh{display:flex;align-items:center;gap:12px;padding:0 14px;min-height:62px}#llt .sh label{display:flex;align-items:center;gap:14px;flex:1;min-width:0;min-height:62px;cursor:pointer}#llt .sh b{display:block;font-size:1.08rem}#llt .sh small{color:var(--muted);font-size:.9rem}"+
"#llt .sh button{border:0;background:none;color:var(--go);font:700 .92rem var(--f-display);min-height:44px;padding:0 4px;cursor:pointer}#llt .m{padding:2px 14px 12px;border-top:1px solid var(--line)}#llt .m[hidden]{display:none}#llt .m h3{margin:12px 0 2px;font-size:.88rem;color:var(--muted)}#llt .m label{display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer}#llt .m label small{margin-left:auto;color:var(--muted)}"+
"#llt footer{display:grid;gap:12px;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}#llt footer label{display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer}#llt footer .k{display:grid;gap:6px;align-items:stretch}#llt .k[hidden]{display:none}#llt .k input{width:100%;min-height:50px;border:1.5px solid var(--line);border-radius:12px;padding:0 14px;background:var(--bg);color:inherit;font:600 1rem var(--f-display)}"+
"#llt .b{width:100%;min-height:54px;border-radius:14px;border:1.5px solid var(--line);background:none;color:inherit;font:800 1.08rem var(--f-display);cursor:pointer}#llt .b.p{background:var(--orange);border-color:var(--orange);color:#fff}#llt .b:disabled{opacity:.5;cursor:default}#llt .bs{display:flex;gap:10px;width:100%}"+
"#llt .c{display:grid;justify-items:center;gap:12px;padding:26px 22px 24px;text-align:center;overflow:auto}#llt .ok{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--green-3);color:#fff;font-size:2.4rem;font-weight:900}#llt .br{width:100%;height:14px;border-radius:99px;background:var(--line);overflow:hidden}#llt .br i{display:block;height:100%;width:0;background:var(--orange);border-radius:99px;transition:width .25s}#llt .oj{width:100%;padding:11px 14px;border-radius:12px;background:color-mix(in srgb,var(--orange) 13%,transparent);text-align:left}";
function el(t,at,h){var e=document.createElement(t);for(var k in at||{}){if(k==="on")for(var n in at.on)e.addEventListener(n,at.on[n]);else if(at[k]===true)e.setAttribute(k,"");else if(at[k]!==false&&at[k]!=null)e.setAttribute(k,at[k])}[].concat(h==null?[]:h).forEach(function(x){if(x!=null)e.appendChild(typeof x==="object"?x:document.createTextNode(x))});return e}
function nf(n){return n.toLocaleString("es-MX")}
function pesa(n){return n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1)+" MB"}
function pantalla(){
  if(document.getElementById("llt"))return;
  if(!document.getElementById("lltCss"))document.head.appendChild(el("style",{id:"lltCss"},CSS));
  var d=el("dialog",{id:"llt","aria-labelledby":"lltT"}),trabaja=false,antes=document.activeElement;
  d.addEventListener("cancel",function(e){if(trabaja)e.preventDefault()});d.addEventListener("click",function(e){if(e.target===d&&!trabaja)d.close()});
  d.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();if(trabaja)e.preventDefault()}});
  d.addEventListener("close",function(){d.remove();if(antes&&antes.isConnected)antes.focus()});document.body.appendChild(d);
  function centro(h){d.replaceChildren(el("div",{"class":"c"},h));var t=d.querySelector("h2");t.id="lltT";t.tabIndex=-1;if(!d.open)d.showModal();t.focus()}
  function falla(t){centro([el("h2",{},"No se pudo preparar"),el("p",{"class":"g"},t),el("button",{type:"button","class":"b",on:{click:function(){d.close();pantalla()}}},"Volver a intentar")])}
  centro([el("h2",{},"Buscando tus tarjetas…")]);
  indice().then(elegir,function(e){console.error(e);falla("Revisa tu conexión y vuelve a intentar.")});
  function elegir(gs,previo,mala){
    var todas=[];gs.forEach(function(g){g.mazos.forEach(function(m){todas.push(g.id+"/"+m.id)})});
    var elige=previo||new Set(todas),cajas=new Map(),jefes=[],si=el("button",{type:"button","class":"b p",on:{click:baja}}),av=el("input",{type:"checkbox",checked:true}),
      kin=el("input",{type:"password",autocomplete:"off",placeholder:"Clave de AnKing","aria-label":"Clave de AnKing",on:{keydown:function(e){if(e.key==="Enter"&&!si.disabled)baja()}}}),
      kb=el("div",{"class":"k"},[el("p",{"class":mala?"oj":"g",role:mala?"alert":null},mala?"Esa clave no abre el mazo. Revísala.":"AnKing y Dr. Leal piden tu clave una vez."),kin]);
    function pideClave(){return (mala||!clave())&&gs.some(function(g){return g.cifrado&&g.mazos.some(function(m){return elige.has(g.id+"/"+m.id)})})}
    function cuenta(){var n=0;cajas.forEach(function(c,id){c[0].checked=elige.has(id);if(elige.has(id))n+=c[1]});
      jefes.forEach(function(j){var k=j[1].filter(function(i){return elige.has(i)}).length;j[0].checked=k===j[1].length;j[0].indeterminate=k>0&&k<j[1].length});
      kb.hidden=!pideClave();si.disabled=!n;si.textContent=n?"Descargar "+nf(n)+(n===1?" tarjeta":" tarjetas"):"Elige un grupo"}
    function caja(ids,h){var c=el("input",{type:"checkbox",on:{change:function(){ids.forEach(function(i){if(c.checked)elige.add(i);else elige.delete(i)});cuenta()}}});return [c,el("label",{},[c].concat(h))]}
    var lista=el("div",{"class":"l"},gs.map(function(g){
      var ids=g.mazos.map(function(m){return g.id+"/"+m.id}),N=g.mazos.reduce(function(a,m){return a+m.N},0),j=caja(ids,[el("span",{},[el("b",{},g.nombre),el("small",{},nf(N)+" tarjetas · "+g.mazos.length+" mazos")])]);jefes.push([j[0],ids]);
      var h=[],p=null;g.mazos.forEach(function(m){if(m.p&&m.p!==p)h.push(el("h3",{},p=m.p));var c=caja([g.id+"/"+m.id],[m.n,el("small",{},nf(m.N))]);cajas.set(g.id+"/"+m.id,[c[0],m.N]);h.push(c[1])});
      var m=el("div",{"class":"m",hidden:true},h),ver=el("button",{type:"button","aria-expanded":"false","aria-label":"Elegir mazos de "+g.nombre,on:{click:function(){m.hidden=!m.hidden;ver.setAttribute("aria-expanded",String(!m.hidden));ver.textContent=m.hidden?"Elegir mazos":"Ocultar"}}},"Elegir mazos");
      return el("div",{"class":"s"},[el("div",{"class":"sh"},[j[1],ver]),m])}));
    d.replaceChildren(el("header",{},[el("h2",{id:"lltT",tabindex:"-1"},"Descargar tarjetas"),el("button",{type:"button","class":"x","aria-label":"Cerrar",on:{click:function(){d.close()}}},"✕")]),lista,
      el("footer",{},[el("label",{},[av,"Con mi avance"]),kb,si]));cuenta();d.querySelector("h2").focus();if(mala)kin.focus();
    async function baja(){
      if(pideClave()){var v=kin.value.trim();if(!v){kin.focus();return}try{localStorage.setItem(CK,v)}catch(e){}}
      var i=el("i",{}),q=el("p",{"class":"g",role:"status"},"Empezando…"),con=av.checked;trabaja=true;
      centro([el("h2",{},"Preparando tu archivo"),el("div",{"class":"br"},i),q,el("p",{"class":"g"},"No cierres esta ventana.")]);
      try{var r=await arma(gs,elige,con,function(n,t,nom){i.style.width=Math.round(n/t*100)+"%";q.textContent=nom||"Guardando…"});trabaja=false;listo(r)}
      catch(e){trabaja=false;if(e&&e.mala){try{localStorage.removeItem(CK)}catch(x){}elegir(gs,elige,true)}else{console.error(e);falla("Revisa tu conexión y vuelve a intentar.")}}}}
  function listo(r){
    var f=new File([r.blob],r.nombre,{type:"application/octet-stream"}),q=el("p",{"class":"g",role:"status"}),puede=false;try{puede=!!navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
    var guarda=function(){var u=URL.createObjectURL(f),a=el("a",{href:u,download:f.name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);q.textContent="Guardado en tus descargas."};
    var manda=function(){navigator.share({files:[f],title:f.name}).catch(function(e){if(e.name!=="AbortError")q.textContent="No se pudo mandar desde aquí. Guárdalo y mándalo como archivo."})};
    centro([el("div",{"class":"ok","aria-hidden":"true"},"✓"),el("h2",{},r.nombre),el("p",{"class":"g"},pesa(f.size)),
      el("div",{"class":"bs"},[el("button",{type:"button","class":"b p",on:{click:guarda}},"Guardar"),puede?el("button",{type:"button","class":"b",on:{click:manda}},"Enviar"):null]),q,
      el("p",{},"En APP-MED: Estudio, Subir tarjetas."),
      r.grupos.some(function(g){return g.id!=="materias"})?el("p",{"class":"oj"},"AnKing y Dr. Leal son de otras personas: guárdalo solo para ti."):null,
      el("button",{type:"button","class":"b",on:{click:function(){d.close()}}},"Cerrar")])}
}
window.LlevarTarjetas={indice:indice,arma:arma,pantalla:pantalla};
})();
