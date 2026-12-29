/* ---------- la pantalla ---------- */
var CSS="#llv{box-sizing:border-box;width:min(620px,calc(100vw - 20px));max-width:none;max-height:min(860px,calc(100dvh - 20px));margin:auto;padding:0;border:1px solid var(--line);border-radius:22px;background:var(--paper);color:var(--ink);font:1rem/1.45 var(--f-display);overflow:hidden}"+
"#llv[open]{display:flex;flex-direction:column}#llv::backdrop{background:rgba(4,20,14,.62)}#llv *{box-sizing:border-box}"+
"#llv header{display:flex;align-items:flex-start;gap:12px;padding:20px 20px 12px}#llv h2{margin:0;font-size:1.55rem;line-height:1.1;font-weight:900}#llv header p{margin:6px 0 0;color:var(--muted);font-size:.95rem}#llv header div{flex:1}"+
"#llv .x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:none;color:inherit;font-size:1.1rem;cursor:pointer}"+
"#llv .l{overflow:auto;padding:0 20px 8px;display:grid;grid-auto-rows:max-content;gap:10px;overscroll-behavior:contain}"+
"#llv input[type=checkbox]{flex:none;width:24px;height:24px;margin:0;accent-color:var(--green-3);cursor:pointer}"+
"#llv .s{border:1px solid var(--line);border-radius:16px;overflow:hidden}#llv .sh{display:flex;align-items:center;gap:12px;padding:0 14px;min-height:54px;background:color-mix(in srgb,var(--go) 7%,transparent)}#llv .sh label{display:flex;align-items:center;gap:12px;flex:1;min-height:54px;font-weight:800;font-size:1.08rem;cursor:pointer}"+
"#llv .sh button{border:0;background:none;color:var(--go);font:700 .92rem var(--f-display);min-height:44px;padding:0 4px;cursor:pointer}"+
"#llv .m{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));padding:6px 14px 10px}#llv .m[hidden]{display:none}#llv .m label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}#llv .m i{flex:none;width:10px;height:10px;border-radius:50%}"+
"#llv footer{padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}"+
"#llv .b{width:100%;min-height:54px;border-radius:14px;border:1.5px solid var(--line);background:none;color:inherit;font:800 1.08rem var(--f-display);cursor:pointer}#llv .b.p{background:var(--orange);border-color:var(--orange);color:#fff}#llv .b:disabled{opacity:.5;cursor:default}#llv .bs{display:flex;gap:10px;width:100%}"+
"#llv .c{display:grid;justify-items:center;gap:12px;padding:26px 22px 24px;text-align:center;overflow:auto}#llv .c p{margin:0}#llv .c .g{color:var(--muted)}#llv .c h2{overflow-wrap:anywhere;outline:0}"+
"#llv .ok{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--green-3);color:#fff;font-size:2.4rem;font-weight:900}"+
"#llv .br{width:100%;height:14px;border-radius:99px;background:var(--line);overflow:hidden}#llv .br i{display:block;height:100%;width:0;background:var(--orange);border-radius:99px;transition:width .25s}"+
"#llv .oj{width:100%;padding:11px 14px;border-radius:12px;background:color-mix(in srgb,var(--orange) 13%,transparent);text-align:left}#llv details{width:100%;text-align:left;color:var(--muted);font-size:.95rem}#llv summary{cursor:pointer;min-height:36px}#llv details ul{margin:4px 0 0;padding-left:20px}";
function el(t,at,hijos){var e=document.createElement(t);for(var k in at||{}){if(k==="on")for(var n in at.on)e.addEventListener(n,at.on[n]);else if(at[k]===true)e.setAttribute(k,"");else if(at[k]!==false&&at[k]!=null)e.setAttribute(k,at[k])}[].concat(hijos==null?[]:hijos).forEach(function(h){if(h!=null)e.appendChild(typeof h==="object"?h:document.createTextNode(h))});return e}
function pesa(n){return n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1)+" MB"}
window.Llevar.pantalla=function(){
  if(document.getElementById("llv"))return;
  if(!document.getElementById("llvCss"))document.head.appendChild(el("style",{id:"llvCss"},CSS));
  var d=el("dialog",{id:"llv","aria-labelledby":"llvT"}),trabaja=false,cierra=el("button",{type:"button","class":"x","aria-label":"Cerrar",on:{click:function(){d.close()}}},"✕");
  d.addEventListener("cancel",function(e){if(trabaja)e.preventDefault()});d.addEventListener("close",function(){d.remove();var b=document.getElementById("llevarBtn");if(b)b.focus()});
  d.addEventListener("click",function(e){if(e.target===d&&!trabaja)d.close()});
  var elige=new Set(GUIAS.map(function(g){return g[0]})),cajas=new Map(),jefes=[],si=el("button",{type:"button","class":"b p",on:{click:baja}});
  function cuenta(){cajas.forEach(function(c,id){c.checked=elige.has(id)});jefes.forEach(function(j){var k=j[1].filter(function(i){return elige.has(i)}).length;j[0].checked=k===j[1].length;j[0].indeterminate=k>0&&k<j[1].length});var n=elige.size,una=n===1&&GUIAS.find(function(g){return elige.has(g[0])});si.disabled=!n;si.textContent=!n?"Elige una materia":una?"Descargar "+una[2]:n===GUIAS.length?"Descargar todo ("+n+" materias)":"Descargar "+n+" materias"}
  function caja(ids,hijos,cl){var c=el("input",{type:"checkbox",on:{change:function(){ids.forEach(function(i){if(c.checked)elige.add(i);else elige.delete(i)});cuenta()}}});return [c,el("label",cl?{"class":cl}:{},[c].concat(hijos))]}
  var todo=caja(GUIAS.map(function(g){return g[0]}),["Todos mis apuntes"]);jefes.push([todo[0],GUIAS.map(function(g){return g[0]})]);
  var lista=el("div",{"class":"l"},[el("div",{"class":"s"},el("div",{"class":"sh"},todo[1]))]);
  [...new Set(GUIAS.map(function(g){return g[3]}))].forEach(function(s){
    var l=GUIAS.filter(function(g){return g[3]===s}),j=caja(l.map(function(g){return g[0]}),[s+".º semestre"]);jefes.push([j[0],l.map(function(g){return g[0]})]);
    var m=el("div",{"class":"m",hidden:true},l.map(function(g){var p=el("i",{});p.style.background=g[4];var c=caja([g[0]],[p,g[2]]);cajas.set(g[0],c[0]);return c[1]}));
    var ver=el("button",{type:"button","aria-expanded":"false",on:{click:function(){m.hidden=!m.hidden;ver.setAttribute("aria-expanded",String(!m.hidden));ver.textContent=m.hidden?"Elegir materias":"Ocultar"}}},"Elegir materias");
    lista.appendChild(el("div",{"class":"s"},[el("div",{"class":"sh"},[j[1],ver]),m]))});
  d.appendChild(el("header",{},[el("div",{},[el("h2",{id:"llvT"},"Descargar mis apuntes"),el("p",{},"Un archivo con tus guías, tal como se ven. Se abre en APP-MED.")]),cierra]));d.appendChild(lista);d.appendChild(el("footer",{},si));cuenta();
  document.body.appendChild(d);d.showModal();
  function centro(h){d.replaceChildren(el("div",{"class":"c"},h));var t=d.querySelector("h2");if(t){t.id="llvT";t.tabIndex=-1;t.focus()}}
  async function baja(){
    var ids=[...elige],i=el("i",{}),q=el("p",{"class":"g",role:"status"},"Empezando…");trabaja=true;
    centro([el("h2",{},"Preparando tu archivo"),el("div",{"class":"br"},i),q,el("p",{"class":"g"},"No cierres esta ventana.")]);
    try{
      var r=await arma(ids,function(n,t,nom){i.style.width=Math.round((n+(nom?.3:0))/t*100)+"%";q.textContent=nom?nom+" · "+(n+1)+" de "+t:"Guardando…"});trabaja=false;listo(r)
    }catch(e){console.error(e);trabaja=false;centro([el("h2",{},"No se pudo preparar"),el("p",{"class":"g"},"Revisa tu conexión y vuelve a intentar con menos materias."),el("button",{type:"button","class":"b",on:{click:function(){d.close();d.remove();window.Llevar.pantalla()}}},"Volver a intentar")])}
  }
  function listo(r){
    var f=new File([r.blob],r.nombre,{type:"application/octet-stream"}),q=el("p",{"class":"g",role:"status"}),puede=false;try{puede=!!navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
    var guarda=function(){var u=URL.createObjectURL(f),a=el("a",{href:u,download:f.name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);q.textContent="Guardado en tus descargas."};
    var manda=function(){navigator.share({files:[f],title:f.name}).catch(function(e){if(e.name!=="AbortError")q.textContent="No se pudo mandar desde aquí. Guárdalo y mándalo como archivo."})};
    centro([el("div",{"class":"ok","aria-hidden":"true"},"✓"),el("h2",{},r.nombre),el("p",{"class":"g"},pesa(f.size)+" · Sin tu avance, tus notas ni tus calificaciones"),
      el("div",{"class":"bs"},[el("button",{type:"button","class":"b p",on:{click:guarda}},"Guardar"),puede?el("button",{type:"button","class":"b",on:{click:manda}},"Enviar"):null]),q,
      el("p",{},"En APP-MED: Mis apuntes, Bajar y subir apuntes, Subir."),
      el("p",{"class":"oj"},[el("b",{},"Si lo vas a compartir: "),"solo material tuyo y sin datos de pacientes."]),
      r.malas.length?el("p",{"class":"oj"},"No se pudo abrir: "+r.malas.join(", ")+"."):null,
      r.falta.length?el("details",{},[el("summary",{},"Qué no viaja"),el("ul",{},r.falta.map(function(x){return el("li",{},[el("b",{},x[0]+": "),x[1].join(", ")])}))]):null,
      el("button",{type:"button","class":"b",on:{click:function(){d.close()}}},"Cerrar")])}
};
