/* Calculadoras clínicas · motor. build.py lo envuelve con evaluar.js, defs/*.js y TEMAS.
   - Modo hub (existe #grBtn): botón «Calculadoras» en la fila de arriba y pantalla #calculadoras
     (buscador, categorías, favoritas, «En tus guías»). Rutas: #calculadoras y #calculadoras~<id>.
   - Modo guía: Calc.modal(id) abre una ventana flotante autocontenida (clases mc-*).
   Expone window.Calc = {open, modal, close, defs}. Sin eval, sin librerías; todo texto de las
   definiciones pasa por esc() antes de innerHTML. */
(function(){
  var CATS=["Cardiología","Neumología","Gastroenterología y hepatología","Nefrología y electrolitos","Neurología","Urgencias y terapia intensiva","Obstetricia y ginecología","Pediatría y neonatología","Endocrinología","Hematología","Infectología","Psiquiatría","Cirugía y trauma","General"];
  var FAVK="carrera-calc-fav",NIV=["#0a7a55","#b8860b","#f26b21","#c62828"],MATX={signos:"Signos vitales",triage:"Triage"},TITULO="Carrera de Medicina";
  var HUB=null,HC=null,MOD=null,Q="",CAT="Todas";
  var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>';
  var $=function(s){return document.querySelector(s)};
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var norm=function(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()};
  var pl=function(n,a,b){return n===1?a:b};
  var fin=function(x){return typeof x==="number"&&isFinite(x)};
  var unq=function(s){try{return decodeURIComponent(s)}catch(e){return s}};
  var GL=function(){try{return typeof G!=="undefined"?G:[]}catch(e){return []}};
  var gFile=function(g){try{return typeof guideFile==="function"?guideFile(g):""}catch(e){return ""}};
  var goH=function(h){if(typeof go==="function")go(h);else location.hash=h};
  var goInicio=function(){if(typeof go==="function")go("");else location.hash=""};
  var find=function(id){return DEFS.filter(function(d){return d.id===id})[0]||null};
  var catList=function(){var L=CATS.slice();DEFS.forEach(function(d){if(L.indexOf(d.cat)<0)L.push(d.cat)});return L};
  var hay=function(d){return norm([d.nombre,d.desc,d.cat,(d.tags||[]).join(" ")].join(" "))};
  var ctx=function(view,hub){return {view:view,hub:hub,d:null,V:{},last:null}};

  /* ===== favoritas ===== */
  function favs(){try{var a=JSON.parse(localStorage.getItem(FAVK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"}):[]}catch(e){return []}}
  function isFav(id){return favs().indexOf(id)>=0}
  function toggleFav(id){var a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);try{localStorage.setItem(FAVK,JSON.stringify(a))}catch(e){}return i<0}

  /* ===== guías (TEMAS) ===== */
  function materia(p){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return g.title;var m=/^x\/([^/]+)\//.exec(p);return m?(MATX[m[1]]||m[1]):p}
  function guiaHash(p,sub){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return "guia-"+g.id+(sub?"~"+encodeURIComponent(sub):"");var m=/^x\/([^/]+)\//.exec(p);return m?"mat-"+m[1]:""}
  function temas(d){
    var T=(typeof TEMAS!=="undefined"&&TEMAS&&Object.prototype.hasOwnProperty.call(TEMAS,d.id)&&TEMAS[d.id])||[];
    return T.map(function(t){return {p:t[0],tema:t[1]||"",sub:t[2]||"",h:guiaHash(t[0],t[2]||"")}}).filter(function(x){return x.h});
  }
  function etiqueta(t){var s=materia(t.p);if(t.tema)s+=" · "+t.tema;if(t.sub)s+=" › "+t.sub;return s}

  /* ===== estilos ===== */
  var CSS=`
#calcBtn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:560px){#calcBtn span{display:none}}
#calculadoras{--mc-bg:var(--paper,#fff);--mc-ink:var(--ink,#1a1a1a);--mc-line:var(--line,#ddd);--mc-mut:var(--muted,#5f6b66);--mc-acc:#00573c}
.mc-ov{--mc-bg:#fff;--mc-ink:#1a1a1a;--mc-line:#ddd;--mc-mut:#5f6b66;--mc-acc:#00573c}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov,html.dark #calculadoras,html[data-theme=dark] #calculadoras,body.dark #calculadoras{--mc-acc:#7fd6b0}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov{--mc-bg:#1c2420;--mc-ink:#eef2ef;--mc-line:#3a4640;--mc-mut:#a9b5ae}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .mc-ov{--mc-bg:#1c2420;--mc-ink:#eef2ef;--mc-line:#3a4640;--mc-mut:#a9b5ae;--mc-acc:#7fd6b0}html:not([data-theme=light]) #calculadoras{--mc-acc:#7fd6b0}}
.mc-search{margin-top:6px}
.mc-search input{width:100%;box-sizing:border-box;border:1px solid var(--mc-line);border-radius:14px;padding:12px 14px;font:inherit;font-size:1rem;background:var(--mc-bg);color:var(--mc-ink)}
.mc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.mc-chip{font:inherit;font-size:.8rem;font-weight:700;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);border-radius:999px;padding:6px 13px;cursor:pointer}
.mc-chip.on{background:#00573c;border-color:#00573c;color:#fff}
.mc-count{margin:10px 0 0;font-size:.8rem;color:var(--mc-mut)}
.mc-sec{margin-top:18px}
.mc-cath{margin:0 0 8px;font-size:.78rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mc-acc)}
.mc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
.mc-card{display:flex;flex-direction:column;gap:4px;min-width:0;text-decoration:none;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:14px;padding:12px 14px}
.mc-card:hover{border-color:#f26b21}
.mc-cn{font-weight:800;line-height:1.25}
.mc-fav{color:#f26b21}
.mc-cd{font-size:.8rem;line-height:1.35;color:var(--mc-mut)}
.mc-empty{margin:18px 0;color:var(--mc-mut);font-size:.92rem}
.mc-top{margin:4px 0 10px}
.mc-back{font-weight:800;color:var(--mc-acc);text-decoration:none;font-size:.92rem}
.mc-back:hover{text-decoration:underline}
.mc-view{background:var(--mc-bg);color:var(--mc-ink);border:1px solid var(--mc-line);border-radius:16px;padding:16px 16px 18px;box-sizing:border-box}
.mc-head{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
.mc-head>div{min-width:0}
.mc-cat{margin:0 0 2px;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mc-mut)}
.mc-nom{margin:0;font-size:1.25rem;line-height:1.2;font-weight:800}
.mc-desc{margin:6px 0 4px;font-size:.92rem;line-height:1.45;color:var(--mc-mut)}
.mc-star{flex:none;width:40px;height:40px;border-radius:999px;border:1px solid var(--mc-line);background:transparent;color:var(--mc-mut);font-size:1.2rem;line-height:1;cursor:pointer}
.mc-star.on{color:#f26b21;border-color:#f26b21}
.mc-f{padding:12px 0;border-top:1px solid var(--mc-line)}
.mc-f:first-child{border-top:0}
.mc-si{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mc-chk{display:flex;gap:10px;align-items:center;flex:1;min-width:0;cursor:pointer;font-size:.92rem;font-weight:600}
.mc-chk input{width:20px;height:20px;flex:none;accent-color:#00573c}
.mc-pts{flex:none;font-size:.85rem;font-weight:800;color:#f26b21;white-space:nowrap}
.mc-q,.mc-lab{display:block;font-size:.92rem;font-weight:700;margin-bottom:8px}
.mc-lab small{font-weight:600;color:var(--mc-mut)}
.mc-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.mc-opts{display:grid;gap:6px}
.mc-opt{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;box-sizing:border-box;font:inherit;font-size:.88rem;font-weight:600;text-align:left;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:10px;padding:9px 12px;cursor:pointer}
.mc-seg .mc-opt{flex-direction:column;justify-content:center;text-align:center;gap:2px;min-width:0}
.mc-opt small{font-weight:800;color:#f26b21;white-space:nowrap}
.mc-opt.on{border-color:#00573c;box-shadow:inset 0 0 0 1px #00573c;background:color-mix(in srgb,#00573c 14%,var(--mc-bg))}
.mc-in{display:flex;gap:8px;align-items:center}
.mc-in input{flex:1;min-width:0;border:1px solid var(--mc-line);border-radius:10px;padding:10px 12px;font:inherit;font-size:1rem;background:var(--mc-bg);color:var(--mc-ink)}
.mc-sel{flex:none;border:1px solid var(--mc-line);border-radius:10px;padding:9px 8px;font:inherit;background:var(--mc-bg);color:var(--mc-ink)}
.mc-u{flex:none;min-width:40px;font-size:.88rem;font-weight:700;color:var(--mc-mut)}
.mc-res-box{min-height:1px}
.mc-res{--nv:#00573c;margin:14px 0 6px;padding:12px 14px;border-radius:14px;border:1px solid var(--mc-line);border-left:6px solid var(--nv);background:color-mix(in srgb,var(--nv) 9%,var(--mc-bg))}
.mc-off{--nv:var(--mc-line);background:transparent}
.mc-big{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.mc-big b{font-size:2rem;line-height:1;font-weight:900;color:var(--nv)}
.mc-big span{font-weight:700;color:var(--mc-mut)}
.mc-txt{margin:8px 0 0;font-weight:700;line-height:1.35}
.mc-ex{margin:10px 0 0;display:grid;gap:4px;font-size:.86rem}
.mc-ex div{display:flex;justify-content:space-between;gap:10px}
.mc-ex dt{color:var(--mc-mut)}
.mc-ex dd{margin:0;font-weight:700;text-align:right}
.mc-falta{margin:0;font-size:.9rem;font-weight:600;color:var(--mc-mut)}
.mc-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px}
.mc-btn{font:inherit;font-size:.86rem;font-weight:700;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:10px;padding:9px 14px;cursor:pointer}
.mc-pri{background:#00573c;border-color:#00573c;color:#fff}
.mc-msg{font-size:.8rem;font-weight:700;color:var(--mc-acc)}
.mc-det{border-top:1px solid var(--mc-line);padding:8px 0}
.mc-det summary{cursor:pointer;font-weight:700;font-size:.9rem}
.mc-det p{margin:6px 0 0;font-size:.88rem;line-height:1.45;color:var(--mc-mut);overflow-wrap:anywhere;white-space:pre-wrap}
.mc-dag{margin:12px 0 0;font-size:.74rem;line-height:1.4;color:var(--mc-mut)}
.mc-gs{margin-top:16px}
.mc-gs h3{margin:0 0 4px;font-size:1.05rem;font-weight:800}
.mc-note{margin:0;font-size:.8rem;line-height:1.4;color:var(--mc-mut)}
.mc-glist{display:grid;gap:6px;margin-top:8px}
.mc-glist button{text-align:left;font:inherit;font-size:.88rem;font-weight:600;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:12px;padding:9px 12px;cursor:pointer}
.mc-glist button:hover{border-color:#f26b21}
.mc-chip:focus-visible,.mc-card:focus-visible,.mc-back:focus-visible,.mc-opt:focus-visible,.mc-btn:focus-visible,.mc-star:focus-visible,.mc-x:focus-visible,.mc-glist button:focus-visible,.mc-chk input:focus-visible,.mc-in input:focus-visible,.mc-sel:focus-visible,.mc-search input:focus-visible,.mc-det summary:focus-visible,#mcBack:focus-visible{outline:2px solid #f26b21;outline-offset:2px}
.mc-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:rgba(10,20,15,.6);font:inherit;text-align:left;color:var(--mc-ink)}
.mc-ov[hidden]{display:none}
.mc-pan{position:relative;width:min(560px,100%);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:14px 16px 18px;border-radius:16px;background:var(--mc-bg);color:var(--mc-ink);box-shadow:0 24px 64px rgba(0,0,0,.35)}
.mc-pan .mc-view{border:0;padding:0;background:transparent}
.mc-pan .mc-head{padding-right:48px}
.mc-x{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);font:inherit;font-size:1rem;line-height:1;cursor:pointer}
@media (max-width:560px){.mc-ov{padding:6px}.mc-pan{width:100%;max-height:96vh;border-radius:14px}}
@media (prefers-reduced-motion:no-preference){html:not(.reduce-motion) #calculadoras:not([hidden]) .cal-body>.in{animation:mcIn .25s ease-out}@keyframes mcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}html:not(.reduce-motion) .mc-card,html:not(.reduce-motion) .mc-opt,html:not(.reduce-motion) .mc-chip{transition:border-color .15s,background .15s}}
`;
  function css(){if(document.getElementById("mcCss"))return;var s=document.createElement("style");s.id="mcCss";s.textContent=CSS;document.head.appendChild(s)}

  /* ===== vista de calculadora (compartida) ===== */
  function det(t,x){return '<details class="mc-det"><summary>'+t+'</summary><p>'+esc(x)+'</p></details>'}
  function fieldHTML(c,V,did,pts){
    var id=c.id,fid="mc-"+did+"-"+id,x=V[id];
    if(c.tipo==="si"){var p=c.pts==null?1:c.pts;
      return '<div class="mc-f mc-si"><label class="mc-chk"><input type="checkbox" data-f="'+esc(id)+'"'+(x?" checked":"")+'><span>'+esc(c.t)+'</span></label>'+(pts?'<b class="mc-pts" aria-label="'+esc(p)+' puntos">+'+esc(p)+'</b>':"")+'</div>';}
    if(c.tipo==="opc"){var ops=c.op||[],seg=ops.length<=4&&ops.every(function(o){return String(o[0]).length<28});
      return '<div class="mc-f"><div class="mc-q" id="'+fid+'-l">'+esc(c.t)+'</div><div class="'+(seg?"mc-seg":"mc-opts")+'" role="radiogroup" aria-labelledby="'+fid+'-l">'+
        ops.map(function(o,i){var on=x===i;return '<button type="button" role="radio" aria-checked="'+on+'" class="mc-opt'+(on?" on":"")+'" data-opt="'+esc(id)+'" data-i="'+i+'"><span>'+esc(o[0])+'</span>'+(pts?'<small>+'+esc(o[1])+'</small>':"")+'</button>'}).join("")+'</div></div>';}
    var u=c.unidades,sel=(x&&x.u)||0,val=x&&x.s!=null?x.s:"",attr=function(k,v){return fin(v)?' '+k+'="'+v+'"':""};
    var inp='<input id="'+fid+'" type="number" inputmode="decimal" step="'+(c.paso!=null?c.paso:"any")+'"'+attr("min",c.min)+attr("max",c.max)+' data-f="'+esc(id)+'" value="'+esc(val)+'">';
    var un=u?'<select class="mc-sel" data-u="'+esc(id)+'" aria-label="Unidad de '+esc(c.t)+'">'+u.map(function(k,i){return '<option value="'+i+'"'+(i===sel?" selected":"")+'>'+esc(k[0])+'</option>'}).join("")+'</select>':(c.u?'<span class="mc-u">'+esc(c.u)+'</span>':"");
    return '<div class="mc-f"><label class="mc-lab" for="'+fid+'">'+esc(c.t)+(c.opcional?' <small>(opcional)</small>':"")+'</label><div class="mc-in">'+inp+un+'</div></div>';
  }
  function viewHTML(d,C){
    var fav=isFav(d.id),pts=d.tipo==="puntos",nid=C.hub?"mcNom":"mcNomM",L=fav?"Quitar de favoritas":"Marcar como favorita";
    return '<article class="mc-view" data-id="'+esc(d.id)+'">'+
      '<header class="mc-head"><div><p class="mc-cat">'+esc(d.cat)+'</p><h2 class="mc-nom" id="'+nid+'">'+esc(d.nombre)+'</h2></div>'+
      '<button type="button" class="mc-star'+(fav?" on":"")+'" data-star aria-pressed="'+fav+'" aria-label="'+L+'" title="'+L+'">★</button></header>'+
      '<p class="mc-desc">'+esc(d.desc)+'</p>'+
      '<div class="mc-campos">'+d.campos.map(function(c){return fieldHTML(c,C.V,d.id,pts)}).join("")+'</div>'+
      '<div class="mc-res-box" aria-live="polite"></div>'+
      '<div class="mc-acts"><button type="button" class="mc-btn" data-clear>Limpiar</button><button type="button" class="mc-btn mc-pri" data-copy>Copiar resultado</button><span class="mc-msg" role="status"></span></div>'+
      (d.formula?det("Fórmula",d.formula):"")+(d.notas?det("Notas",d.notas):"")+(d.ref?det("Referencia",d.ref):"")+
      '<p class="mc-dag">† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.</p></article>';
  }
  function guidesHTML(d){
    var T=temas(d);if(!T.length)return"";
    return '<section class="ccard mc-gs"><h3>En tus guías</h3><p class="mc-note">Tócalo para abrir ese subtema en la guía.</p><div class="mc-glist">'+
      T.map(function(t){return '<button type="button" data-h="'+esc(t.h)+'">'+esc(etiqueta(t))+'</button>'}).join("")+'</div></section>';
  }
  function renderView(C,d){
    C.d=d;C.V={};C.last=null;
    C.view.innerHTML=(C.hub?'<nav class="mc-top"><a class="mc-back" href="#calculadoras">‹ Todas las calculadoras</a></nav>':"")+viewHTML(d,C)+(C.hub?guidesHTML(d):"");
    updateResult(C);
  }
  function vals(d,V){
    var v={};
    d.campos.forEach(function(c){var x=V[c.id];
      if(c.tipo==="si"){v[c.id]=!!x;return}
      if(c.tipo==="opc"){if(x!=null)v[c.id]=x;return}
      if(x&&x.s!==""&&x.s!=null){var k=c.unidades&&c.unidades[x.u||0],n=parseFloat(String(x.s).replace(",","."));if(isFinite(n))v[c.id]=n*(k?k[1]:1)}
    });
    return v;
  }
  function fmt(x,dec){var d=dec==null?(Number.isInteger(x)?0:2):dec;return x.toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d})}
  function resHTML(d,r){
    if(r.falta)return '<div class="mc-res mc-off"><p class="mc-falta">Falta: '+esc(r.falta.join(", "))+'</p></div>';
    if(r.error)return '<div class="mc-res mc-off"><p class="mc-falta">Revisa: '+esc(r.error.join(", "))+'</p></div>';
    var nv=NIV[r.nivel]||NIV[0],ex=(r.extra||[]).map(function(e){return '<div><dt>'+esc(e[0])+'</dt><dd>'+esc(e[1])+'</dd></div>'}).join("");
    return '<div class="mc-res" style="--nv:'+nv+'"><div class="mc-big"><b>'+fmt(r.valor,d.dec)+'</b>'+(d.unidad?'<span>'+esc(d.unidad)+'</span>':"")+'</div>'+
      (r.txt?'<p class="mc-txt">'+esc(r.txt)+'</p>':"")+(ex?'<dl class="mc-ex">'+ex+'</dl>':"")+'</div>';
  }
  function updateResult(C){
    var box=C.view.querySelector(".mc-res-box");if(!box||!C.d)return;
    var r;try{r=calcEvaluar(C.d,vals(C.d,C.V))}catch(e){r={error:["Revisa los datos"]}}
    C.last=r;box.innerHTML=resHTML(C.d,r);
  }
  function setMsg(C,t){var m=C.view.querySelector(".mc-msg");if(!m)return;m.textContent=t;clearTimeout(m._t);m._t=setTimeout(function(){m.textContent=""},2500)}
  function fb(t){var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
  function copy(C){
    var r=C.last;if(!C.d||!r||r.falta||r.error){setMsg(C,"Primero completa los datos");return}
    var L=[C.d.nombre+": "+fmt(r.valor,C.d.dec)+(C.d.unidad?" "+C.d.unidad:"")];
    if(r.txt)L.push(r.txt);(r.extra||[]).forEach(function(e){L.push(e[0]+": "+e[1])});
    L.push("† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.");
    var t=L.join("\n"),ok=function(){setMsg(C,"Copiado")},bad=function(){setMsg(C,"No se pudo copiar")};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fb(t)?ok():bad()});
    else fb(t)?ok():bad();
  }

  /* ===== lista (hub) ===== */
  function cardHTML(d){var f=isFav(d.id);return '<a class="mc-card" href="#calculadoras~'+encodeURIComponent(d.id)+'"><span class="mc-cn">'+esc(d.nombre)+(f?' <span class="mc-fav" title="Favorita" aria-label="Favorita">★</span>':"")+'</span><span class="mc-cd">'+esc(d.desc)+'</span></a>'}
  function drawChips(){
    var el=$("#mcChips");if(!el)return;
    var nF=DEFS.filter(function(d){return isFav(d.id)}).length;
    var keys=[["Todas","Todas"],["Favoritas","Favoritas"+(nF?" ("+nF+")":"")]].concat(catList().filter(function(c){return DEFS.some(function(d){return d.cat===c})}).map(function(c){return [c,c]}));
    el.innerHTML=keys.map(function(k){return '<button type="button" class="mc-chip'+(CAT===k[0]?" on":"")+'" data-cat="'+esc(k[0])+'" aria-pressed="'+(CAT===k[0])+'">'+esc(k[1])+'</button>'}).join("");
  }
  function drawGrid(){
    var el=$("#mcGrid");if(!el)return;
    var W=norm(Q).split(/\s+/).filter(Boolean),F=favs(),fav=CAT==="Favoritas";
    var L=DEFS.filter(function(d){return (CAT==="Todas"||(fav?F.indexOf(d.id)>=0:d.cat===CAT))&&W.every(function(w){return hay(d).indexOf(w)>=0})});
    var n=L.length,secs=catList().map(function(c){var it=L.filter(function(d){return d.cat===c});
      return it.length?'<section class="mc-sec"><h2 class="mc-cath">'+esc(c)+'</h2><div class="mc-grid">'+it.map(cardHTML).join("")+'</div></section>':""}).join("");
    el.innerHTML='<p class="mc-count">'+n+" "+pl(n,"calculadora","calculadoras")+'</p>'+
      (secs||'<p class="mc-empty">'+(fav&&!F.length?"Aún no tienes favoritas. Toca la estrella ☆ dentro de una calculadora.":"Ninguna calculadora coincide con tu búsqueda.")+'</p>');
  }
  function drawList(C){
    C.d=null;C.last=null;C.V={};
    C.view.innerHTML='<div class="mc-search"><input type="search" id="mcQ" placeholder="Buscar por nombre, tema o palabra clave" aria-label="Buscar calculadora" autocomplete="off" value="'+esc(Q)+'"></div>'+
      '<div class="mc-chips" id="mcChips" role="group" aria-label="Filtrar por categoría"></div><div id="mcGrid"></div>';
    drawChips();drawGrid();
  }

  /* ===== eventos (uno por raíz; C es el contexto de esa raíz) ===== */
  function bind(el,C){
    el.addEventListener("click",function(ev){
      var t=ev.target,x;
      if(!t.closest)return;
      if(x=t.closest("[data-opt]")){var f=x.dataset.opt,i=+x.dataset.i;C.V[f]=i;
        x.parentNode.querySelectorAll("[data-opt]").forEach(function(b){var on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
        updateResult(C);return}
      if(x=t.closest("[data-cat]")){CAT=x.dataset.cat;drawChips();drawGrid();return}
      if(x=t.closest("[data-star]")){if(!C.d)return;var on=toggleFav(C.d.id),L=on?"Quitar de favoritas":"Marcar como favorita";
        x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);x.setAttribute("aria-label",L);x.title=L;return}
      if(x=t.closest("[data-clear]")){if(C.d)renderView(C,C.d);return}
      if(x=t.closest("[data-copy]")){copy(C);return}
      if(x=t.closest("[data-h]")){goH(x.dataset.h);return}
      if(x=t.closest("[data-mclose]")){modalClose();return}
    });
    el.addEventListener("input",function(ev){var t=ev.target;
      if(t.id==="mcQ"){Q=t.value;drawGrid();return}
      if(t.dataset&&t.dataset.f&&t.type==="number"){var f=t.dataset.f;C.V[f]={s:t.value,u:(C.V[f]&&C.V[f].u)||0};updateResult(C)}
    });
    el.addEventListener("change",function(ev){var t=ev.target;
      if(t.dataset&&t.dataset.f&&t.type==="checkbox"){C.V[t.dataset.f]=t.checked;updateResult(C);return}
      if(t.dataset&&t.dataset.u){var f=t.dataset.u,o=C.V[f]||{s:""};C.V[f]={s:o.s,u:+t.value};updateResult(C)}
    });
  }

  /* ===== modo hub ===== */
  function mountHub(){
    var gr=document.getElementById("grBtn");if(!gr)return null;
    var anc=document.getElementById("esBtn")||gr,b=document.createElement("a");
    b.className="theme";b.id="calcBtn";b.href="#calculadoras";b.innerHTML=ICO+"<span>Calculadoras</span>";
    anc.insertAdjacentElement("afterend",b);
    document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="calculadoras" hidden role="dialog" aria-modal="true" aria-labelledby="mcTtl"><div class="vbar gut"><a class="vbtn" href="#" id="mcBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a><div class="ttl" id="mcTtl">'+ICO+'Calculadoras</div></div><div class="cal-body gut"><div class="in" id="mcIn"></div></div></div>');
    var el=document.getElementById("calculadoras");
    HC=ctx(document.getElementById("mcIn"),true);
    bind(el,HC);
    document.getElementById("mcBack").addEventListener("click",function(ev){ev.preventDefault();goInicio()});
    return el;
  }
  function route(){
    if(!HUB)return;
    var p=location.hash.slice(1).split("~");
    if(p[0]!=="calculadoras"){if(!HUB.hidden){HUB.hidden=true;document.documentElement.style.overflow="";document.title=TITULO}return}
    if(HUB.hidden){HUB.hidden=false;document.documentElement.style.overflow="hidden"}
    var d=p[1]?find(unq(p[1])):null;
    if(d){document.title=d.nombre+" · Calculadoras · "+TITULO;renderView(HC,d)}
    else{document.title="Calculadoras · "+TITULO;drawList(HC)}
    var b=HUB.querySelector(".cal-body");if(b)b.scrollTop=0;
  }

  /* ===== modo guía: ventana flotante ===== */
  function modalMount(){
    if(MOD)return MOD;
    var ov=document.createElement("div");ov.className="mc-ov";ov.id="mcOv";ov.hidden=true;
    ov.innerHTML='<div class="mc-pan" role="dialog" aria-modal="true" aria-labelledby="mcNomM"><button type="button" class="mc-x" data-mclose aria-label="Cerrar">✕</button><div class="mc-body" id="mcBody"></div></div>';
    document.body.appendChild(ov);
    var C=ctx(ov.querySelector("#mcBody"),false);
    bind(ov,C);
    ov.addEventListener("click",function(ev){if(ev.target===ov)modalClose()});
    MOD={ov:ov,C:C,prev:null};return MOD;
  }
  function modal(id){
    var d=find(id);if(!d)return false;
    css();var M=modalMount();
    if(M.ov.hidden)M.prev=document.activeElement;
    renderView(M.C,d);M.ov.hidden=false;
    var b=M.ov.querySelector(".mc-x");if(b&&b.focus)b.focus({preventScroll:true});
    return true;
  }
  function modalClose(){
    if(!MOD||MOD.ov.hidden)return;
    MOD.ov.hidden=true;
    if(MOD.prev&&MOD.prev.focus)MOD.prev.focus({preventScroll:true});
  }

  /* ===== arranque ===== */
  function boot(){css();HUB=mountHub();route()}
  addEventListener("hashchange",route);
  addEventListener("popstate",route);
  addEventListener("storage",function(ev){if(ev.key===FAVK&&HUB&&!HUB.hidden&&HC&&!HC.d)drawGrid()});
  document.addEventListener("keydown",function(ev){
    if(ev.key!=="Escape")return;
    if(MOD&&!MOD.ov.hidden){ev.preventDefault();modalClose();return}
    if(HUB&&!HUB.hidden&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){ev.preventDefault();goInicio()}
  });
  window.Calc={
    open:function(id){if(HUB){goH(id?"calculadoras~"+encodeURIComponent(id):"calculadoras");return true}return modal(id)},
    modal:modal,
    close:function(){modalClose();if(HUB&&!HUB.hidden)goInicio()},
    defs:DEFS
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
