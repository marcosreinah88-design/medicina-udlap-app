/* Tablas rápidas por tema (botón «Tablas» abajo a la izquierda en cada guía). Fuente: site/tablas.js + tools-tablas/extraer.js
   Todo sale TAL CUAL de la guía (site/tablas/<guía>.json, armado recorriendo la guía): no se agrega nada.
   - Comparar temas: 2 a 4 temas lado a lado por apartado (definición, cuadro clínico, diagnóstico, tratamiento…).
   - Un apartado: el mismo apartado de todos los temas (p. ej. todos los tratamientos o todas las dosis).
   - Tablas de la guía: las tablas que la guía ya trae (diferenciales, clasificaciones, fármacos), con buscador.
   Lo carga amboss.js (data-tb-p = ruta de la página). Recuerda la selección por guía en localStorage carrera-tablas. */
(function(){
if(window.__tb)return;window.__tb=1;
var me=document.currentScript||document.querySelector("script[data-tb-p]");
var PAGE=(me&&me.getAttribute("data-tb-p"))||"";
var BASE=me&&me.src?me.src.replace(/[^\/]*$/,""):"";
var K="carrera-tablas",D=null,ov=null,tab="cmp",shown=30;
var reduce=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function rd(){try{var o=JSON.parse(localStorage.getItem(K)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}}
function wr(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fold(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase()}
function get(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var IC={grid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 9.5h17M10 9.5v10" stroke="currentColor" stroke-width="2"/></svg>',
 x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'};
/* ===== arranque: ¿esta guía tiene tablas? ===== */
if(!PAGE||!BASE)return;
get(BASE+"tablas/index.json").then(function(ix){
  var e=ix&&ix[PAGE];if(!e||(e.n<2&&!e.t))return;
  var b=document.createElement("button");b.type="button";b.className="tb-fab";b.innerHTML=IC.grid+"<span>Tablas</span>";
  b.title="Tablas rápidas: compara temas lado a lado y ve las tablas de esta guía";b.setAttribute("aria-haspopup","dialog");
  b.addEventListener("click",function(ev){ev.stopPropagation();open(e)});
  document.body.appendChild(b);document.documentElement.classList.add("tb-has")
},function(){});
function open(e){
  if(ov)return;css();
  ov=document.createElement("div");ov.className="tb-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Tablas rápidas");
  ov.innerHTML='<div class="tb"><header class="tb-h"><span class="tb-ic">'+IC.grid+'</span><div><h2>Tablas rápidas</h2><small>'+esc((window.__mn&&__mn.mat)||document.title)+'</small></div><button type="button" class="tb-x" aria-label="Cerrar">'+IC.x+'</button></header><nav class="tb-tabs" role="tablist"></nav><div class="tb-body"><p class="tb-load">Cargando…</p></div><footer class="tb-f">Todo sale tal cual de esta guía: no se agregó nada.</footer></div>';
  ["click","keydown","pointerdown","mousedown","touchstart","input","change","wheel"].forEach(function(t){ov.addEventListener(t,function(x){x.stopPropagation()})});
  ov.querySelector(".tb-x").onclick=close;ov.addEventListener("click",function(x){if(x.target===ov)close()});
  document.addEventListener("keydown",key,true);
  document.body.appendChild(ov);document.documentElement.classList.add("tb-open");ov.querySelector(".tb-x").focus();
  (D?Promise.resolve(D):get(BASE+"tablas/"+e.f)).then(function(d){D=d;
    var st=rd()[D.g]||{};tab=st.tab||(D.temas.length>=2?"cmp":"tab");paint()},function(){ov.querySelector(".tb-body").innerHTML='<p class="tb-load">No pude cargar las tablas (¿sin internet la primera vez?).</p>'})}
function close(){if(!ov)return;ov.remove();ov=null;document.documentElement.classList.remove("tb-open");document.removeEventListener("keydown",key,true);var f=document.querySelector(".tb-fab");if(f)f.focus()}
function key(e){if(e.key==="Escape"){e.stopPropagation();e.preventDefault();close()}}
function save(p){var o=rd(),s=o[D.g]||(o[D.g]={});for(var k in p)s[k]=p[k];wr(o)}
var LBL=function(id){for(var i=0;i<D.cats.length;i++)if(D.cats[i][0]===id)return D.cats[i][1];return id};
function paint(){
  var tabs=[];if(D.temas.length>=2){tabs.push(["cmp","Comparar temas"]);tabs.push(["ap","Un apartado"])}if(D.tablas.length)tabs.push(["tab","Tablas de la guía ("+D.tablas.length+")"]);
  if(!tabs.some(function(t){return t[0]===tab}))tab=tabs[0][0];
  var nv=ov.querySelector(".tb-tabs");nv.innerHTML=tabs.map(function(t){return '<button type="button" role="tab" data-t="'+t[0]+'" aria-selected="'+(t[0]===tab)+'">'+esc(t[1])+'</button>'}).join("");
  nv.querySelectorAll("button").forEach(function(b){b.onclick=function(){tab=b.dataset.t;shown=30;save({tab:tab});paint()}});
  var body=ov.querySelector(".tb-body");body.scrollTop=0;
  if(tab==="cmp")cmp(body);else if(tab==="ap")ap(body);else tbl(body,"")}
/* celda: [[subtema, renglones]…] → html */
function cellHtml(list,cat){
  if(!list||!list.length)return '<span class="tb-none">—</span>';
  return list.map(function(x){var s=x[0],L=x[1],sh=s&&fold(s)!==fold(LBL(cat));
    var lis=L.map(function(l){var b=/^•\s*/.test(l),t=l.replace(/^•\s*/,"");return '<li'+(b?'':' class="tb-p"')+'>'+esc(t)+'</li>'}).join("");
    return (sh?'<b class="tb-sub">'+esc(s)+'</b>':'')+'<ul>'+lis+'</ul>'}).join("")}
function clampAll(root){
  root.querySelectorAll(".tb-c").forEach(function(c){if(c.scrollHeight>c.clientHeight+8){var m=document.createElement("button");m.type="button";m.className="tb-more";m.textContent="Ver todo";
    m.onclick=function(){var on=c.classList.toggle("open");m.textContent=on?"Ver menos":"Ver todo"};c.insertAdjacentElement("afterend",m)}})}
function cmp(body){
  var st=rd()[D.g]||{},T=D.temas,names=T.map(function(t){return t.t});
  var sel=(st.sel||[]).filter(function(n){return names.indexOf(n)>=0});
  if(!sel.length){var rich=T.slice().filter(function(t){return Object.keys(t.a).length>=2});sel=(rich.length>=2?rich:T).slice(0,2).map(function(t){return t.t})}
  var q="";
  body.innerHTML='<p class="tb-help">Elige de 2 a 4 temas para verlos lado a lado.</p>'+(T.length>10?'<input type="search" class="tb-q" placeholder="Filtrar temas…" aria-label="Filtrar temas">':'')+'<div class="tb-chips tb-cc" role="group" aria-label="Temas"></div><div class="tb-out"></div>';
  var chips=body.querySelector(".tb-chips"),out=body.querySelector(".tb-out");
  function drawChips(){chips.innerHTML=T.map(function(t,i){if(q&&fold(t.t).indexOf(q)<0&&sel.indexOf(t.t)<0)return "";var on=sel.indexOf(t.t)>=0;
    return '<button type="button" class="tb-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-i="'+i+'">'+esc(t.t)+'</button>'}).join("");
    chips.querySelectorAll("button").forEach(function(b){b.onclick=function(){var n=T[+b.dataset.i].t,k=sel.indexOf(n);
      if(k>=0)sel.splice(k,1);else{if(sel.length>=4)sel.shift();sel.push(n)}save({sel:sel});drawChips();draw()}})}
  function draw(){
    var ts=sel.map(function(n){return T[names.indexOf(n)]});
    if(ts.length<2){out.innerHTML='<p class="tb-load">Elige al menos 2 temas.</p>';return}
    var cats=D.cats.map(function(c){return c[0]}).filter(function(c){return ts.some(function(t){return t.a[c]})});
    if(!cats.length){out.innerHTML='<p class="tb-load">Estos temas no tienen apartados en común.</p>';return}
    out.innerHTML='<div class="tb-scroll"><table class="tb-t tb-cmp" style="--n:'+ts.length+'"><thead><tr><th scope="col">Apartado</th>'+ts.map(function(t){return '<th scope="col">'+esc(t.t)+'</th>'}).join("")+'</tr></thead><tbody>'+
      cats.map(function(c){return '<tr><th scope="row">'+esc(LBL(c))+'</th>'+ts.map(function(t){return '<td><div class="tb-c">'+cellHtml(t.a[c],c)+'</div></td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div>';
    clampAll(out)}
  var qi=body.querySelector(".tb-q");if(qi)qi.oninput=function(){q=fold(qi.value.trim());drawChips()};
  drawChips();draw()}
function ap(body){
  var st=rd()[D.g]||{},T=D.temas;
  var avail=D.cats.filter(function(c){return T.some(function(t){return t.a[c[0]]})});
  var cat=avail.some(function(c){return c[0]===st.cat})?st.cat:(avail.filter(function(c){return c[0]==="tratamiento"})[0]||avail[0])[0];
  body.innerHTML='<p class="tb-help">Un apartado de todos los temas, uno debajo de otro (por ejemplo, todos los tratamientos).</p><div class="tb-chips" role="radiogroup" aria-label="Apartado">'+
    avail.map(function(c){var n=T.filter(function(t){return t.a[c[0]]}).length;return '<button type="button" role="radio" class="tb-chip'+(c[0]===cat?' on':'')+'" aria-checked="'+(c[0]===cat)+'" data-c="'+c[0]+'">'+esc(c[1])+' <small>'+n+'</small></button>'}).join("")+'</div><div class="tb-out"></div>';
  body.querySelectorAll(".tb-chip").forEach(function(b){b.onclick=function(){save({cat:b.dataset.c});ap(body)}});
  var rows=T.filter(function(t){return t.a[cat]});
  body.querySelector(".tb-out").innerHTML='<div class="tb-scroll"><table class="tb-t tb-ap"><thead><tr><th scope="col">Tema</th><th scope="col">'+esc(LBL(cat))+'</th></tr></thead><tbody>'+
    rows.map(function(t){return '<tr><th scope="row">'+esc(t.t)+'</th><td><div class="tb-c">'+cellHtml(t.a[cat],cat)+'</div></td></tr>'}).join("")+'</tbody></table></div>';
  clampAll(body.querySelector(".tb-out"))}
function tbl(body,q0){
  body.innerHTML='<p class="tb-help">Las tablas que ya trae esta guía, con el tema donde están.</p><input type="search" class="tb-q" placeholder="Buscar en las tablas (p. ej. diferencial, dosis, Forrest)…" aria-label="Buscar en las tablas"><div class="tb-out"></div>';
  var qi=body.querySelector(".tb-q"),out=body.querySelector(".tb-out");qi.value=q0||"";
  function draw(){
    var q=fold(qi.value.trim()),list=D.tablas.filter(function(t){return !q||fold(t.w+" "+t.c+" "+t.r.map(function(r){return r.join(" ")}).join(" ")).indexOf(q)>=0});
    var h="",last=null;
    list.slice(0,shown).forEach(function(t){var tm=t.w.split(" › ")[0],sb=t.w.split(" › ").slice(1).join(" › ");
      if(tm!==last){h+='<h3 class="tb-tema">'+esc(tm||"Sin tema")+'</h3>';last=tm}
      var head=t.r[0],rest=t.r.slice(1);
      h+='<figure class="tb-fig"><figcaption>'+esc(t.c||sb||"Tabla")+(t.c&&sb&&fold(t.c)!==fold(sb)?' <small>· '+esc(sb)+'</small>':'')+'</figcaption><div class="tb-scroll"><table class="tb-t tb-g"><thead><tr>'+head.map(function(c){return '<th scope="col">'+esc(c)+'</th>'}).join("")+'</tr></thead><tbody>'+
        rest.map(function(r){return '<tr>'+r.map(function(c,i){return i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>'}).join("")+'</tr>'}).join("")+'</tbody></table></div></figure>'});
    if(!list.length)h='<p class="tb-load">No hay tablas con «'+esc(qi.value)+'».</p>';
    else if(list.length>shown)h+='<button type="button" class="tb-moreall">Mostrar más ('+(list.length-shown)+')</button>';
    out.innerHTML=h;var m=out.querySelector(".tb-moreall");if(m)m.onclick=function(){shown+=30;draw()}}
  var t=0;qi.oninput=function(){clearTimeout(t);t=setTimeout(function(){shown=30;draw()},150)};draw()}
function css(){
  if(document.getElementById("tb-css"))return;var s=document.createElement("style");s.id="tb-css";
  s.textContent=
  '.tb-ov{--tb-bg:#fff;--tb-fg:#0e2219;--tb-mu:#55685f;--tb-ln:rgba(0,87,60,.16);--tb-hd:#eef5f1;--tb-gr:#00573c;--tb-or:#f26b21;--tb-ch:rgba(0,87,60,.07);position:fixed;inset:0;z-index:2147483001;background:rgba(10,20,15,.55);display:flex;justify-content:center;align-items:stretch;padding:16px;box-sizing:border-box;font:400 14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}'+
  '.tb{display:flex;flex-direction:column;width:min(1180px,100%);background:var(--tb-bg);color:var(--tb-fg);border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}'+
  '.tb-h{display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--tb-gr);color:#fff}.tb-h>div{flex:1;min-width:0}.tb-h h2{margin:0;font:800 18px/1.2 system-ui,-apple-system,sans-serif;color:#fff}.tb-h small{opacity:.85;font-size:12.5px}'+
  '.tb-ic{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--tb-or);flex:none}.tb-ic svg{width:20px;height:20px;color:#fff}'+
  '.tb-x{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;cursor:pointer}.tb-x svg{width:18px;height:18px}'+
  '.tb-tabs{display:flex;gap:6px;padding:10px 14px 0;overflow-x:auto;border-bottom:1px solid var(--tb-ln);flex:none}.tb-tabs button{border:0;background:none;color:var(--tb-mu);font:700 13.5px/1.2 system-ui,sans-serif;padding:9px 10px 11px;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}'+
  '.tb-tabs button[aria-selected=true]{color:var(--tb-gr);border-bottom-color:var(--tb-or)}'+
  '.tb-body{flex:1;overflow:auto;padding:14px 16px 20px;-webkit-overflow-scrolling:touch}.tb-help{margin:0 0 10px;color:var(--tb-mu);font-size:13px}.tb-load{color:var(--tb-mu);padding:20px 0}'+
  '.tb-q{width:100%;box-sizing:border-box;margin:0 0 10px;border:1.5px solid var(--tb-ln);border-radius:10px;padding:9px 12px;font:400 15px/1.3 system-ui,sans-serif;background:var(--tb-bg);color:var(--tb-fg)}'+
  '.tb-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}.tb-chip{border:1px solid var(--tb-ln);background:var(--tb-ch);color:var(--tb-fg);border-radius:999px;padding:6px 12px;font:600 12.5px/1.25 system-ui,sans-serif;cursor:pointer;text-align:left}'+
  '.tb-cc{max-height:136px;overflow:auto;padding:2px;border-bottom:1px dashed var(--tb-ln);padding-bottom:10px}.tb-chip.on{background:var(--tb-gr);border-color:var(--tb-gr);color:#fff}.tb-chip small{opacity:.75;font-weight:700}'+
  '.tb-scroll{overflow-x:auto;border:1px solid var(--tb-ln);border-radius:12px;-webkit-overflow-scrolling:touch}'+
  '.tb-t{border-collapse:separate;border-spacing:0;width:100%;font-size:13.5px}.tb-t th,.tb-t td{vertical-align:top;text-align:left;padding:9px 11px;border-bottom:1px solid var(--tb-ln);border-right:1px solid var(--tb-ln)}'+
  '.tb-t tr>*:last-child{border-right:0}.tb-t tbody tr:last-child>*{border-bottom:0}.tb-t thead th{background:var(--tb-hd);color:var(--tb-gr);font-weight:800;position:sticky;top:0;z-index:1}'+
  '.tb-t tbody th{background:var(--tb-hd);font-weight:700;color:var(--tb-fg)}'+
  '.tb-cmp td{min-width:230px;width:calc((100% - 120px)/var(--n))}.tb-cmp th[scope=row],.tb-cmp thead th:first-child{position:sticky;left:0;z-index:2;width:110px;min-width:96px;max-width:130px;font-size:12.5px}.tb-cmp thead th:first-child{z-index:3}'+
  '.tb-ap th[scope=row]{width:200px;min-width:140px}.tb-ap td{min-width:260px}'+
  '.tb-c{max-height:230px;overflow:hidden;position:relative}.tb-c.open{max-height:none}.tb-c:not(.open)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:0}'+
  '.tb-c ul{margin:0 0 6px;padding:0 0 0 16px}.tb-c li{margin:0 0 3px}.tb-c li.tb-p{list-style:none;margin-left:-16px;font-weight:600}.tb-sub{display:block;font-size:12px;color:var(--tb-or);margin:2px 0 3px;text-transform:none}'+
  '.tb-more{border:0;background:none;color:var(--tb-gr);font:700 12px/1 system-ui,sans-serif;padding:6px 0 0;cursor:pointer;text-decoration:underline}.tb-none{color:var(--tb-mu)}'+
  '.tb-tema{margin:18px 0 8px;font:800 15px/1.25 system-ui,sans-serif;color:var(--tb-gr)}.tb-tema:first-child{margin-top:4px}'+
  '.tb-fig{margin:0 0 14px}.tb-fig figcaption{font:700 13px/1.3 system-ui,sans-serif;margin:0 0 6px}.tb-fig figcaption small{font-weight:500;color:var(--tb-mu)}.tb-g td,.tb-g th{min-width:110px}'+
  '.tb-moreall{display:block;margin:6px auto;border:1px solid var(--tb-ln);background:var(--tb-ch);color:var(--tb-gr);border-radius:999px;padding:8px 16px;font:700 13px/1 system-ui,sans-serif;cursor:pointer}'+
  '.tb-f{flex:none;padding:8px 16px;border-top:1px solid var(--tb-ln);color:var(--tb-mu);font-size:12px}'+
  '.tb-ov button:focus-visible,.tb-q:focus-visible{outline:2px solid var(--tb-or);outline-offset:2px}'+
  '.tb-fab{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:7px;padding:10px 15px;border-radius:999px;border:0;background:#fff;color:#00573c;border:1.5px solid rgba(0,87,60,.35);box-shadow:0 6px 18px rgba(0,0,0,.18);font:700 14px/1 system-ui,-apple-system,sans-serif;cursor:pointer}'+
  '.tb-fab svg{width:18px;height:18px}.tb-fab:hover{background:#eef5f1}.tb-fab:focus-visible{outline:2px solid #f26b21;outline-offset:2px}'+
  'html.tb-has .sbx-all{translate:0 -54px}html.vz-on .tb-fab{translate:0 calc(-1 * var(--vz-h,0px))}html.tb-open{overflow:hidden}'+
  '@media (max-width:560px){.tb-ov{padding:0}.tb{border-radius:0}.tb-fab span{display:none}.tb-fab{padding:11px}.tb-body{padding:12px 12px 18px}.tb-cmp td{min-width:200px}.tb-ap th[scope=row]{width:110px;min-width:96px}.tb-ap td{min-width:220px}}'+
  '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .tb-ov{--tb-bg:#0f1d17;--tb-fg:#e6efea;--tb-mu:#94ab9f;--tb-ln:rgba(127,209,168,.18);--tb-hd:#14281f;--tb-gr:#0d5c44;--tb-ch:rgba(127,209,168,.08)}:root:not([data-theme=light]) .tb-tabs button[aria-selected=true],:root:not([data-theme=light]) .tb-t thead th,:root:not([data-theme=light]) .tb-tema,:root:not([data-theme=light]) .tb-more,:root:not([data-theme=light]) .tb-moreall{color:#7fd1a8}:root:not([data-theme=light]) .tb-fab{background:#0f1d17;color:#7fd1a8;border-color:rgba(127,209,168,.4)}}'+
  'html[data-theme=dark] .tb-ov,body.dark .tb-ov,html.dark .tb-ov{--tb-bg:#0f1d17;--tb-fg:#e6efea;--tb-mu:#94ab9f;--tb-ln:rgba(127,209,168,.18);--tb-hd:#14281f;--tb-gr:#0d5c44;--tb-ch:rgba(127,209,168,.08)}'+
  'html[data-theme=dark] .tb-tabs button[aria-selected=true],html[data-theme=dark] .tb-t thead th,html[data-theme=dark] .tb-tema,html[data-theme=dark] .tb-more,body.dark .tb-t thead th,body.dark .tb-tema{color:#7fd1a8}html[data-theme=dark] .tb-fab,body.dark .tb-fab{background:#0f1d17;color:#7fd1a8;border-color:rgba(127,209,168,.4)}'+
  '@media print{.tb-fab{display:none}}';
  document.head.appendChild(s)}
/* el botón también se pinta en cuanto carga el índice */
css();
})();
