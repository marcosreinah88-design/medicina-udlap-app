/* Copia de seguridad manual (Configuración → Respaldo). Fuente: site/respaldo.js · lo conecta tools-respaldo/patch_respaldo.py
   - Descargar: un archivo .json con TODO lo que la página guarda en este aparato (lo mismo que viaja con la sincronización:
     exámenes, pendientes, plan, horario, calificaciones, notas, subrayados, favoritas, avance de tarjetas y guías, casos, progreso…).
     No incluye claves (GitHub, Gemini, AnKing) ni datos propios del aparato (avisos push).
   - Restaurar: valida el archivo, muestra qué trae y lo JUNTA con lo de este aparato con las mismas reglas de sync.js
     (window.__medMerge): nada se borra; listas con id se unen, tarjetas por la más reciente, si los dos cambiaron lo mismo se queda lo de aquí.
   - También «Copiar como texto / Pegar texto» por si el cel no deja descargar o abrir archivos. */
(function(){
if(window.Respaldo)return;
var APP="carrera-medicina",VER=2,LAST="carrera-respaldo-ultimo";
/* fuera del respaldo: claves y lo que solo sirve en este aparato */
var SECRET=/^(__medsync_|medicina-push|carrera-anking-clave$|carrera-respaldo-ultimo$|carrera-banco-casos-sim$|guardia-equipo$|guardia-carpeta$)/;
var MAXB=40*1024*1024;
function ls(){try{return window.localStorage}catch(e){return null}}
function snap(){var o={},s=ls();if(!s)return o;try{for(var i=0;i<s.length;i++){var k=s.key(i);if(k&&!SECRET.test(k))o[k]=s.getItem(k)}}catch(e){}return o}
function pad(n){return (n<10?"0":"")+n}
function hoy(){var d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* nombre legible de cada apartado guardado */
var NOM=[[/^carrera-calendario$/,"Exámenes, pendientes y plan de estudio"],[/^carrera-calificaciones$/,"Calificaciones"],[/^carrera-horario$/,"Mi horario"],
 [/^carrera-notas-sub$/,"Notas por subtema"],[/^carrera-notas$/,"Notas de clase"],[/^carrera-subrayados$/,"Subrayados"],[/^carrera-favoritos$/,"Materias favoritas"],
 [/^carrera-vistos$/,"Subtemas vistos"],[/^carrera-anki-anking-/,"Avance de AnKing"],[/^carrera-anki-/,"Avance de tarjetas"],[/^carrera-srs-/,"Historial de repasos"],
 [/^carrera-tarjetas$/,"Tus tarjetas"],[/^carrera-repetidas-dec$/,"Tarjetas repetidas revisadas"],[/^carrera-depuracion-dec$/,"Depuración revisada"],[/^carrera-repaso/,"Repaso de tarjetas"],[/^carrera-preguntas/,"Preguntas de Estudio"],[/^carrera-simulacros$/,"Simulacros"],
 [/^carrera-casos$/,"Casos clínicos de las guías"],[/^sim-gastro/,"Simulador de casos de Gastro"],[/^examen-gastro/,"Examen de Gastro"],
 [/^carrera-estudio-tiempo$/,"Tiempo de estudio"],[/^carrera-parciales$/,"Calculadora de parciales"],[/^carrera-metas$/,"Metas de repaso"],[/^carrera-plan-hist$/,"Historial del plan"],
 [/^carrera-(portada|nombre|corona)/,"Portada"],[/^carrera-material$/,"Material extra"],[/^medicina-avisos$/,"Avisos"],[/^carrera-/,"Ajustes de la página"]];
function nom(k){for(var i=0;i<NOM.length;i++)if(NOM[i][0].test(k))return NOM[i][1];return "Avance dentro de las guías"}
/* ===== exportar ===== */
function payload(){var d=snap();return {app:APP,v:VER,saved:new Date().toISOString(),n:Object.keys(d).length,data:d}}
function fname(){return "respaldo-medicina-"+hoy()+".json"}
function stamp(){try{ls().setItem(LAST,String(Date.now()))}catch(e){}}
function descargar(msg){
  var p=payload(),txt=JSON.stringify(p),blob=new Blob([txt],{type:"application/json"}),name=fname();
  var done=function(how){stamp();msg&&msg("Listo: "+how+" tu respaldo ("+p.n+" apartados, "+kb(txt.length)+"). Guárdalo fuera de la app (Archivos, iCloud o tu Mac).",true);paintLast()};
  /* en el cel: la hoja de compartir deja guardarlo en Archivos/iCloud */
  try{var f=new File([blob],name,{type:"application/json"});
    if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){
      navigator.share({files:[f],title:"Respaldo Medicina"}).then(function(){done("compartí")},function(e){if(e&&e.name==="AbortError")msg&&msg("No se guardó el respaldo (cancelado).",false);else dl()});return}}catch(e){}
  dl();
  function dl(){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);done("se descargó")}
}
function kb(n){return n>1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"}
/* ===== validar ===== */
function limpio(v){
  if(!/<|\\u003c/i.test(v))return v;
  var t=function(s){return s.replace(/<(?=[a-z\/!?])/gi,"‹")},j;
  try{j=JSON.parse(v)}catch(e){return t(v)}
  return JSON.stringify(j,function(k,x){
    if(typeof x==="string")return t(x);
    if(!isO(x))return x;
    var o={};Object.keys(x).forEach(function(q){if(q!=="__proto__")o[t(q)]=x[q]});return o})
}
function leer(txt){
  if(typeof txt!=="string"||!txt.trim())throw new Error("El archivo está vacío.");
  if(txt.length>MAXB)throw new Error("El archivo es demasiado grande para ser un respaldo.");
  var j;try{j=JSON.parse(txt)}catch(e){throw new Error("No es un respaldo: el texto no se puede leer (¿se cortó al copiarlo?).")}
  if(!j||typeof j!=="object"||j.app!==APP)throw new Error("Ese archivo no es un respaldo de Carrera de Medicina.");
  if(!(j.v===1||j.v===2))throw new Error("Ese respaldo es de una versión que esta página no conoce. Actualiza la app y vuelve a intentar.");
  if(!j.data||typeof j.data!=="object"||Array.isArray(j.data))throw new Error("El respaldo no trae datos.");
  var out={},bad=0;
  for(var k in j.data){if(!Object.prototype.hasOwnProperty.call(j.data,k))continue;var v=j.data[k];
    if(SECRET.test(k)||typeof v!=="string"||k.length>200){bad++;continue}
    /* v1 solo guardaba carrera-/medicina-; aceptar el resto si parece de la página */
    out[k]=limpio(v)}
  if(!Object.keys(out).length)throw new Error("El respaldo no trae nada que se pueda restaurar.");
  return {data:out,saved:j.saved,bad:bad}
}
/* ===== juntar (mismas reglas que la sincronización, sin borrar nada) ===== */
function isO(v){return v&&typeof v==="object"&&!Array.isArray(v)}
function union(a,b){ /* respaldo simple si no está sync.js (copia del artefacto) */
  if(isO(a)&&isO(b)){var o={},k;for(k in b)o[k]=b[k];for(k in a)o[k]=k in b?union(a[k],b[k]):a[k];return o}
  if(Array.isArray(a)&&Array.isArray(b)){var all=a.concat(b);
    if(all.every(function(e){return e&&typeof e==="object"&&"id" in e})){var m=new Map();b.forEach(function(e){m.set(e.id,e)});a.forEach(function(e){m.set(e.id,e)});return Array.from(m.values())}
    if(all.every(function(e){return e===null||typeof e!=="object"})){var seen={},r=[];all.forEach(function(e){var x=JSON.stringify(e);if(!seen[x]){seen[x]=1;r.push(e)}});return r}}
  return a}
function junta(k,local,inc){
  if(local==null)return inc;if(local===inc)return local;
  if(typeof window.__medMerge==="function"){try{var r=window.__medMerge(k,local,inc);if(typeof r==="string")return r}catch(e){}}
  try{return JSON.stringify(union(JSON.parse(local),JSON.parse(inc)))}catch(e){return local}
}
function plan(inc){
  var L=snap(),nuevo=[],dif=[],igual=0;
  for(var k in inc){if(!(k in L))nuevo.push(k);else if(L[k]===inc[k])igual++;else dif.push(k)}
  return {L:L,nuevo:nuevo,dif:dif,igual:igual}
}
function aplicar(inc,pl){
  var s=ls(),cambio=[],fallo=0;
  pl.nuevo.concat(pl.dif).forEach(function(k){
    var v=k in pl.L?junta(k,pl.L[k],inc[k]):inc[k];
    if(v===pl.L[k])return;
    try{s.setItem(k,v);cambio.push(k)}catch(e){fallo++}});
  /* avisar a lo que ya está abierto (el evento real no llega a la misma ventana), igual que sync.js */
  cambio.forEach(function(k){try{window.dispatchEvent(new StorageEvent("storage",{key:k,newValue:s.getItem(k),oldValue:pl.L[k]==null?null:pl.L[k],storageArea:s}))}catch(e){}});
  return {n:cambio.length,fallo:fallo}
}
/* ===== interfaz: cuadro con la vista previa ===== */
var box=null;
function css(){
  if(document.getElementById("rsp-css"))return;var st=document.createElement("style");st.id="rsp-css";
  st.textContent='.rsp-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(5,20,14,.55);display:grid;place-items:center;padding:16px;box-sizing:border-box}'+
  '.rsp{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:#fff;color:#0e2219;border-radius:18px;padding:20px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.35);font:400 14.5px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}'+
  '.rsp h4{margin:0 0 4px;font:800 18px/1.25 system-ui,-apple-system,sans-serif;color:#00573c}.rsp p{margin:6px 0}.rsp small{color:#55685f}'+
  '.rsp ul{margin:8px 0;padding:0;list-style:none;display:grid;gap:4px}.rsp li{display:flex;justify-content:space-between;gap:10px;padding:6px 10px;border-radius:10px;background:rgba(0,87,60,.06)}'+
  '.rsp li b{font-weight:600}.rsp li span{white-space:nowrap;font-size:12.5px;color:#55685f}.rsp .rsp-n{color:#00573c}.rsp .rsp-d{color:#b4521a}'+
  '.rsp textarea{width:100%;box-sizing:border-box;min-height:140px;border:1.5px solid rgba(0,87,60,.3);border-radius:10px;padding:10px;font:12px/1.4 ui-monospace,Menlo,monospace;background:#fff;color:#0e2219}'+
  '.rsp label.rsp-c{display:flex;gap:8px;align-items:flex-start;margin:10px 0 4px;font-size:13.5px}'+
  '.rsp-r{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:14px}'+
  '.rsp-b{border:1px solid rgba(0,87,60,.35);background:transparent;color:#00573c;border-radius:999px;padding:8px 16px;font:600 14px/1.2 system-ui,-apple-system,sans-serif;cursor:pointer}'+
  '.rsp-b.pri{background:#00573c;border-color:#00573c;color:#fff}.rsp-b.pri:hover{background:#00432f}.rsp-b:focus-visible{outline:2px solid #f26b21;outline-offset:2px}'+
  '.rsp-e{color:#b42318;font-weight:600}.rsp-ok{color:#00573c;font-weight:600}'+
  '.rsp-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.rsp-tools .aj-btn{font-size:13px}'+
  '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .rsp{background:#0f1d17;color:#e6efea}:root:not([data-theme=light]) .rsp h4{color:#7fd1a8}:root:not([data-theme=light]) .rsp small,:root:not([data-theme=light]) .rsp li span{color:#94ab9f}:root:not([data-theme=light]) .rsp li{background:rgba(127,209,168,.08)}:root:not([data-theme=light]) .rsp textarea{background:#102019;color:#e6efea;border-color:rgba(127,209,168,.3)}:root:not([data-theme=light]) .rsp-b{color:#7fd1a8;border-color:rgba(127,209,168,.4)}:root:not([data-theme=light]) .rsp-b.pri{background:#0d5c44;border-color:#0d5c44;color:#fff}:root:not([data-theme=light]) .rsp .rsp-n{color:#7fd1a8}:root:not([data-theme=light]) .rsp .rsp-d{color:#ffb38a}}'+
  'html[data-theme=dark] .rsp,body.dark .rsp{background:#0f1d17;color:#e6efea}html[data-theme=dark] .rsp h4,body.dark .rsp h4{color:#7fd1a8}html[data-theme=dark] .rsp small,html[data-theme=dark] .rsp li span{color:#94ab9f}html[data-theme=dark] .rsp li{background:rgba(127,209,168,.08)}html[data-theme=dark] .rsp textarea{background:#102019;color:#e6efea;border-color:rgba(127,209,168,.3)}html[data-theme=dark] .rsp-b{color:#7fd1a8;border-color:rgba(127,209,168,.4)}html[data-theme=dark] .rsp-b.pri{background:#0d5c44;border-color:#0d5c44;color:#fff}html[data-theme=dark] .rsp .rsp-n{color:#7fd1a8}html[data-theme=dark] .rsp .rsp-d{color:#ffb38a}';
  document.head.appendChild(st)}
function cerrar(){if(box){box.remove();box=null;document.removeEventListener("keydown",onKey,true)}}
function onKey(e){if(e.key==="Escape"){e.stopPropagation();cerrar()}}
function abrir(html){
  css();cerrar();box=document.createElement("div");box.className="rsp-bg";
  box.innerHTML='<div class="rsp" role="dialog" aria-modal="true" aria-labelledby="rsp-t">'+html+'</div>';
  box.addEventListener("click",function(e){if(e.target===box)cerrar()});
  document.body.appendChild(box);document.addEventListener("keydown",onKey,true);
  var f=box.querySelector("textarea,.rsp-b.pri,.rsp-b");if(f)f.focus();return box}
function grupos(keys,inc,L){
  var g={};keys.forEach(function(k){var n=nom(k);g[n]=(g[n]||0)+1});
  return Object.keys(g).sort().map(function(n){return '<li><b>'+esc(n)+'</b><span>'+g[n]+(g[n]===1?" apartado":" apartados")+'</span></li>'}).join("")}
function vista(r,msg){
  var pl=plan(r.data),cuando=r.saved?new Date(r.saved):null;
  var fecha=cuando&&!isNaN(cuando)?cuando.toLocaleString("es-MX",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}):"fecha desconocida";
  if(!pl.nuevo.length&&!pl.dif.length){abrir('<h4 id="rsp-t">Nada que restaurar</h4><p>Este respaldo ('+esc(fecha)+') es igual a lo que ya tienes en este aparato.</p><div class="rsp-r"><button type="button" class="rsp-b pri" data-x>Entendido</button></div>').querySelector("[data-x]").onclick=cerrar;return}
  var b=abrir('<h4 id="rsp-t">Restaurar respaldo</h4><p><small>Respaldo del '+esc(fecha)+' · '+Object.keys(r.data).length+' apartados'+(r.bad?' · '+r.bad+' ignorados (claves o datos raros)':'')+'</small></p>'+
    (pl.nuevo.length?'<p class="rsp-n"><b>Se agrega</b> (no lo tienes en este aparato):</p><ul>'+grupos(pl.nuevo)+'</ul>':'')+
    (pl.dif.length?'<p class="rsp-d"><b>Se junta</b> con lo de este aparato:</p><ul>'+grupos(pl.dif)+'</ul>':'')+
    (pl.igual?'<p><small>'+pl.igual+' apartados ya son iguales.</small></p>':'')+
    '<p><small>No se borra nada: las listas (exámenes, pendientes, tarjetas, notas, subrayados…) se unen y, si algo cambió en los dos lados, se queda lo de este aparato. Si tienes la sincronización activa, lo restaurado también llega a tu otro aparato.</small></p>'+
    '<label class="rsp-c"><input type="checkbox" checked data-pre> <span>Antes, descargar una copia de lo que hay ahora en este aparato</span></label>'+
    '<div class="rsp-r"><button type="button" class="rsp-b" data-x>Cancelar</button><button type="button" class="rsp-b pri" data-ok>Restaurar y juntar</button></div>');
  b.querySelector("[data-x]").onclick=cerrar;
  b.querySelector("[data-ok]").onclick=function(){
    if(b.querySelector("[data-pre]").checked){try{var p=payload(),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:"application/json"}));a.download="antes-de-restaurar-"+hoy()+".json";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}catch(e){}}
    var res=aplicar(r.data,plan(r.data));cerrar();
    if(res.fallo)msg&&msg("Restauré "+res.n+" apartados, pero "+res.fallo+" no cupieron en el aparato (sin espacio).",false);
    else msg&&msg("Listo: restauré y junté "+res.n+" apartados. Recargando…",true);
    if(!res.fallo)setTimeout(function(){location.reload()},1400)}}
function importarTexto(txt,msg){try{vista(leer(txt),msg)}catch(e){msg&&msg(e.message||"Ese archivo no es un respaldo de esta app.",false)}}
function importar(ev,msg){
  var f=ev&&ev.target&&ev.target.files&&ev.target.files[0];if(ev&&ev.target)ev.target.value="";if(!f)return;
  if(f.size>MAXB){msg&&msg("Ese archivo es demasiado grande para ser un respaldo.",false);return}
  (f.text?f.text():new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=ko;r.readAsText(f)}))
    .then(function(t){importarTexto(t,msg)},function(){msg&&msg("No pude leer ese archivo.",false)})}
function copiar(msg){
  var t=JSON.stringify(payload());
  var b=abrir('<h4 id="rsp-t">Respaldo como texto</h4><p><small>Por si el cel no deja guardar el archivo: cópialo y pégalo en una nota (Notas, Obsidian) o mándatelo. Para restaurar, usa «Pegar texto».</small></p><textarea readonly></textarea><div class="rsp-r"><button type="button" class="rsp-b" data-x>Cerrar</button><button type="button" class="rsp-b pri" data-c>Copiar</button></div><p class="rsp-st" aria-live="polite"></p>');
  var ta=b.querySelector("textarea");ta.value=t;b.querySelector("[data-x]").onclick=cerrar;
  b.querySelector("[data-c]").onclick=function(){var st=b.querySelector(".rsp-st");
    var ok=function(){stamp();paintLast();st.className="rsp-st rsp-ok";st.textContent="Copiado ("+kb(t.length)+"). Pégalo donde lo quieras guardar."};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old();
    function old(){ta.focus();ta.select();var r=false;try{r=document.execCommand("copy")}catch(e){}if(r)ok();else{st.className="rsp-st rsp-e";st.textContent="No se pudo copiar solo: selecciona el texto y cópialo a mano."}}}}
function pegar(msg){
  var b=abrir('<h4 id="rsp-t">Pegar respaldo</h4><p><small>Pega aquí el texto de un respaldo (empieza con {"app":"carrera-medicina"…).</small></p><textarea placeholder="Pega aquí el respaldo"></textarea><p class="rsp-st rsp-e" aria-live="polite"></p><div class="rsp-r"><button type="button" class="rsp-b" data-x>Cancelar</button><button type="button" class="rsp-b pri" data-ok>Revisar</button></div>');
  b.querySelector("[data-x]").onclick=cerrar;
  b.querySelector("[data-ok]").onclick=function(){var t=b.querySelector("textarea").value;try{var r=leer(t);vista(r,msg)}catch(e){b.querySelector(".rsp-st").textContent=e.message}}}
/* «Último respaldo: hace N días» y botones de texto debajo de los de archivo */
function paintLast(){
  var el=document.getElementById("ajRspLast");if(!el)return;var t=0;try{t=+ls().getItem(LAST)||0}catch(e){}
  if(!t){el.textContent="Todavía no has hecho un respaldo en este aparato.";return}
  var d=Math.floor((Date.now()-t)/864e5);el.textContent="Último respaldo en este aparato: "+(d<1?"hoy":d===1?"ayer":"hace "+d+" días")+(d>=30?" · conviene hacer uno nuevo":"")+"."}
/* espacio usado y copias que la app hace sola en este aparato (guardado.js) */
function paintGuard(){
  var el=document.getElementById("ajGuard");if(!el||!window.Guardado)return;var G=window.Guardado,u=G.usado()*2,t=G.cuando(),n=G.pendientes();
  var m=t?Math.round((Date.now()-t)/6e4):-1;
  el.textContent="Espacio usado: "+kb(u)+" de unos 5 MB. "+(m<0?"Todavía no hay copia de rescate.":"Copia de rescate: "+(m<2?"hace un momento":m<60?"hace "+m+" min":m<1440?"hace "+Math.round(m/60)+" h":"hace "+Math.round(m/1440)+" días")+".")+(n?" Hay avance que no cupo: descarga un respaldo.":"")}
function copias(msg){
  window.Guardado.copias().then(function(L){
    if(!L.length){msg("Todavía no hay copias en este aparato. Se hacen solas mientras usas la app.",false);return}
    var b=abrir('<h4 id="rsp-t">Copias de este aparato</h4><p><small>La app guarda sola una copia por día (las últimas 3). Elige una para ver qué trae; se junta con lo que tienes, sin borrar nada.</small></p><div class="rsp-r" style="justify-content:flex-start">'+
      L.map(function(c,i){return '<button type="button" class="rsp-b" data-i="'+i+'">'+esc(new Date(c.t).toLocaleString("es-MX",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}))+'</button>'}).join("")+'</div><div class="rsp-r"><button type="button" class="rsp-b" data-x>Cerrar</button></div>');
    b.querySelector("[data-x]").onclick=cerrar;
    b.querySelectorAll("[data-i]").forEach(function(x){x.onclick=function(){var c=L[+x.dataset.i];importarTexto(JSON.stringify({app:APP,v:VER,saved:new Date(c.t).toISOString(),data:c.d}),msg)}});
  }).catch(function(){msg("No pude leer las copias de este aparato.",false)})}
function extras(msg){
  var exp=document.getElementById("ajExport");if(!exp||document.getElementById("ajRspTools"))return paintLast();
  var row=exp.parentElement,d=document.createElement("div");d.id="ajRspTools";d.className="rsp-tools";
  d.innerHTML='<button type="button" class="aj-btn ghost" data-cp>Copiar como texto</button><button type="button" class="aj-btn ghost" data-pg>Pegar texto</button>';
  row.insertAdjacentElement("afterend",d);
  var p=document.createElement("p");p.className="aj-help";p.id="ajRspLast";d.insertAdjacentElement("afterend",p);
  var m=msg||function(t,ok){var e=document.getElementById("ajMsg");if(!e)return;e.textContent=t;e.className="aj-msg"+(ok?" ok":" err");e.hidden=false};
  d.querySelector("[data-cp]").onclick=function(){copiar(m)};d.querySelector("[data-pg]").onclick=function(){pegar(m)};
  /* si el botón de archivo está escondido (copia del artefacto), estos también */
  var g=null;if(window.Guardado){g=document.createElement("p");g.className="aj-help";g.id="ajGuard";p.insertAdjacentElement("afterend",g);
    var bt=document.createElement("button");bt.type="button";bt.className="aj-btn ghost";bt.textContent="Copias de este aparato";bt.onclick=function(){copias(m)};d.appendChild(bt)}
  var sync=function(){d.hidden=exp.hidden;p.hidden=exp.hidden;if(g)g.hidden=exp.hidden;paintLast();paintGuard()};sync();
  if(g){window.Guardado.ready.then(paintGuard);addEventListener("hashchange",paintGuard);setInterval(function(){if(!document.hidden&&g.offsetParent)paintGuard()},15e3)}
  new MutationObserver(sync).observe(exp,{attributes:true,attributeFilter:["hidden"]});
  var help=row.previousElementSibling;if(help&&/No incluye tus claves/.test(help.textContent))help.innerHTML="Guarda en un archivo <b>todo</b> lo tuyo: exámenes, pendientes, horario, calificaciones, notas, subrayados, favoritas, avance de tarjetas y guías, casos y progreso. Sirve por si algún día falla la sincronización o cambias de aparato. Al restaurar se <b>junta</b> con lo que ya tienes (no se borra nada). No incluye tus claves."}
window.Respaldo={exportar:descargar,importar:importar,texto:importarTexto,leer:leer,junta:junta,extras:extras,snap:snap};
function boot(){extras()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
