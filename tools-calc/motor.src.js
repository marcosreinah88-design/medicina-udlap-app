/* Calculadoras clínicas · motor. build.py lo envuelve con evaluar.js, defs/*.js y TEMAS.
   - Modo hub (existe #grBtn): botón «Calculadoras» en la fila de arriba y pantalla #calculadoras
     (portada con buscador, recientes, favoritas, especialidades y mosaico). Rutas: #calculadoras y #calculadoras~<id>.
   - Modo guía: Calc.modal(id) abre una ventana flotante autocontenida (clases mc-*).
   Expone window.Calc = {open, modal, close, defs}. Sin eval, sin librerías; todo texto de las
   definiciones pasa por esc() antes de innerHTML. */
(function(){
  var CATS=["Cardiología","Neumología","Gastroenterología y hepatología","Nefrología y electrolitos","Neurología","Urgencias y terapia intensiva","Obstetricia y ginecología","Pediatría y neonatología","Endocrinología","Hematología","Infectología","Psiquiatría","Cirugía y trauma","General"];
  var FAVK="carrera-calc-fav",RECK="carrera-calc-rec",NREC=6,NIV=["#0a7a55","#c99a06","#f26b21","#c62828"],NIVT=["#0a7a55","#8a6200","#b8480c","#b71c1c"],MATX={signos:"Signos vitales",triage:"Triage"},TITULO="Carrera de Medicina";
  var HUB=null,HC=null,MOD=null,PILL=null,Q="",CAT="Todas";
  var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>';
  /* íconos de línea (viewBox 24) por nombre */
  var P={
    heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l1.5-2 2 4 1.5-2H19"/>',
    lungs:'<path d="M12 3v7"/><path d="M9 6.5C7 6.5 5 8.5 5 12v4.5A2.5 2.5 0 0 0 7.5 19H9a1 1 0 0 0 1-1v-6.5"/><path d="M15 6.5c2 0 4 2 4 5.5v4.5a2.5 2.5 0 0 1-2.5 2.5H15a1 1 0 0 1-1-1v-6.5"/>',
    stomach:'<path d="M10 3v4.5c0 1.2-.6 2-1.5 3C7.3 11.8 6 13.4 6 15.5 6 18.5 8.5 21 12 21c4 0 7-3 7-7 0-2.8-1.8-4.5-4-4.5-1.8 0-3 1.2-3 2.8"/>',
    kidney:'<path d="M14 4c3 0 5 2.5 5 6.5 0 4-2 7.5-4.5 8.5-2 .7-3.5-.5-4.5-2-.8-1.2-1-2.5-1-4 0-2-.3-4.5-1-6.5C9.5 5.5 11.5 4 14 4z"/>',
    brain:'<path d="M9 5a3 3 0 0 0-3 3 3 3 0 0 0-2 3 3 3 0 0 0 2 3 3 3 0 0 0 3 3.5V5z"/><path d="M15 5a3 3 0 0 1 3 3 3 3 0 0 1 2 3 3 3 0 0 1-2 3 3 3 0 0 1-3 3.5V5z"/>',
    cross:'<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
    uterus:'<path d="M6 4c0 4 2 6 6 6s6-2 6-6"/><path d="M12 10v5"/><path d="M12 15c-2 0-3 1.5-4 4M12 15c2 0 3 1.5 4 4"/>',
    baby:'<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-6.5 7-6.5S19 17 19 21"/>',
    thyroid:'<path d="M8 6c-1.5 1-2 3-1.5 5 .5 2.5 2 4 3 6 .5 1.2 1 2 1.5 2s1-.8 1.5-2c1-2 2.5-3.5 3-6 .5-2 0-4-1.5-5"/><path d="M9.5 6.5c.8-1 1.6-1.3 2.5-1.3s1.7.3 2.5 1.3"/>',
    drop:'<path d="M12 3.5s5.5 6 5.5 10a5.5 5.5 0 0 1-11 0c0-4 5.5-10 5.5-10z"/><path d="M12 11v5M9.5 13.5h5"/>',
    microbe:'<circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    head:'<path d="M12 4a6 6 0 0 0-6 6c0 2.5 1 3.5 2 4.5V18a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-3.5c1-1 2-2 2-4.5a6 6 0 0 0-6-6z"/><path d="M9.5 10h.01M14.5 10h.01M10 14c.7.6 1.3.8 2 .8s1.3-.2 2-.8"/>',
    scalpel:'<path d="M4 20l5-5"/><path d="M9 15l7-7 2 2-7 7z"/><path d="M14 4l2-1 4 4-1 2"/>',
    steth:'<path d="M5 4v6a5 5 0 0 0 10 0V4"/><path d="M10 15v1a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="12" r="2"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    star:'<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>'
  };
  /* especialidad → [ícono, color de acento] (verdes, verde azulado, naranjas, ámbar, terracota) */
  var ESP={"Cardiología":["heart","#0a7a55"],"Neumología":["lungs","#17707a"],"Gastroenterología y hepatología":["stomach","#4d7a1c"],"Nefrología y electrolitos":["kidney","#0b6b5c"],"Neurología":["brain","#2f6a4a"],"Urgencias y terapia intensiva":["cross","#b8431a"],"Obstetricia y ginecología":["uterus","#a4512c"],"Pediatría y neonatología":["baby","#b35a14"],"Endocrinología":["thyroid","#8f5f00"],"Hematología":["drop","#9c2f2a"],"Infectología":["microbe","#4f7a2a"],"Psiquiatría":["head","#1f6f6a"],"Cirugía y trauma":["scalpel","#7d4e12"],"General":["steth","#00573c"]};
  var $=function(s){return document.querySelector(s)};
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var norm=function(s){return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase()};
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
  var ctx=function(view,hub){return {view:view,hub:hub,d:null,V:{},last:null,prevN:null,prevPct:null,raf:0}};
  var reduced=function(){try{return document.documentElement.classList.contains("reduce-motion")||matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
  var catOf=function(c){return ESP[c]||ESP.General};
  var art=function(c){return (typeof ARTE!=="undefined"&&ARTE[c])||(typeof ARTE!=="undefined"&&ARTE.General)||null};
  var colStyle=function(c){var a=art(c);return "--mc-c:"+(a?a.color:catOf(c)[1])};
  var kOf=function(c){var i=catList().indexOf(c);return "mc-th mc-k"+(i<0?catList().length-1:i)};
  var banner=function(c){var a=art(c);return a?a.banner:""};
  var nCat=function(c){return DEFS.filter(function(d){return d.cat===c}).length};
  var salaH=function(c){return "#calculadoras~@"+encodeURIComponent(c)};
  var svgI=function(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+P[k]+'</svg>'};
  var ico=function(c,s){return '<span class="mc-ico mc-ico-'+s+'" aria-hidden="true">'+svgI(catOf(c)[0])+'</span>'};

  /* ===== favoritas y recientes ===== */
  function favs(){try{var a=JSON.parse(localStorage.getItem(FAVK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"}):[]}catch(e){return []}}
  function isFav(id){return favs().indexOf(id)>=0}
  function toggleFav(id){var a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);try{localStorage.setItem(FAVK,JSON.stringify(a))}catch(e){}return i<0}
  function recs(){try{var a=JSON.parse(localStorage.getItem(RECK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"&&!!find(x)}).slice(0,NREC):[]}catch(e){return []}}
  function pushRec(id){var a=recs().filter(function(x){return x!==id});a.unshift(id);try{localStorage.setItem(RECK,JSON.stringify(a.slice(0,NREC)))}catch(e){}}

  /* ===== guías (TEMAS) ===== */
  function materia(p){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return g.title;var m=/^x\/([^/]+)\//.exec(p);return m?(MATX[m[1]]||m[1]):p}
  function guiaHash(p,sub){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return "guia-"+g.id+(sub?"~"+encodeURIComponent(sub):"");var m=/^x\/([^/]+)\//.exec(p);return m?"mat-"+m[1]:""}
  function temas(d){
    var T=(typeof TEMAS!=="undefined"&&TEMAS&&Object.prototype.hasOwnProperty.call(TEMAS,d.id)&&TEMAS[d.id])||[];
    return T.map(function(t){return {p:t[0],tema:t[1]||"",sub:t[2]||"",h:guiaHash(t[0],t[2]||"")}}).filter(function(x){return x.h});
  }
  function etiqueta(t){var s=materia(t.p);if(t.tema)s+=" · "+t.tema;if(t.sub)s+=" › "+t.sub;return s}

  /* ===== estilos ===== */
  var LTV="--mc-bg:#fff;--mc-ink:#0e2219;--mc-line:#d6dfd9;--mc-trk:#a3b3aa;--mc-mut:#55685f;--mc-acc:#00573c;--mc-sel:#00573c;--mc-pt:#b8480c;--mc-st:#c94f12;--mc-lift:0%;--mc-sh:0 1px 2px rgba(14,34,25,.05),0 18px 34px -28px rgba(14,34,25,.5)";
  var DKV="--mc-bg:#16211c;--mc-page:#0f1714;--mc-ink:#eef2ef;--mc-line:#2b3a33;--mc-trk:#4d5f57;--mc-mut:#a9b5ae;--mc-acc:#7fd6b0;--mc-sel:#1d7a58;--mc-pt:#ffa070;--mc-st:#ff8a4c;--mc-lift:40%;--mc-sh:0 1px 2px rgba(0,0,0,.35),0 18px 34px -26px rgba(0,0,0,.8)";
  var CSS=`
#calcBtn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:560px){#calcBtn span{display:none}}
#calculadoras{--mc-page:var(--bg,#f3f5f2);--mc-bg:var(--paper,#fff);--mc-ink:var(--ink,#0e2219);--mc-line:var(--line,#d6dfd9);--mc-trk:#a3b3aa;--mc-mut:var(--muted,#55685f);--mc-acc:#00573c;--mc-sel:#00573c;--mc-pt:#b8480c;--mc-st:#c94f12;--mc-lift:0%;--mc-sh:0 1px 2px rgba(14,34,25,.05),0 18px 34px -28px rgba(14,34,25,.5);background:var(--mc-page)}
.mc-ov{${LTV};--mc-page:#f4f7f5}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov,html.dark #calculadoras,html[data-theme=dark] #calculadoras,body.dark #calculadoras{${DKV}}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .mc-ov,html:not([data-theme=light]) #calculadoras{${DKV}}}
#mcIn{max-width:1040px;margin:0 auto;width:100%}

/* fondo de la pantalla: papel con cuadrícula fina y luces suaves verde/naranja */
#calculadoras{background:radial-gradient(900px 520px at -10% -10%,rgba(0,87,60,.13),transparent 65%),radial-gradient(760px 520px at 110% 8%,rgba(242,107,33,.12),transparent 62%),radial-gradient(700px 600px at 50% 120%,rgba(0,87,60,.08),transparent 70%),linear-gradient(rgba(0,87,60,.05) 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,rgba(0,87,60,.05) 1px,transparent 1px) 0 0/26px 26px,var(--mc-page)}

/* temas por especialidad (variables puestas por mc-kN) */
.mc-th{--s:var(--sl);--a2:var(--a2l)}
html.dark #calculadoras .mc-th,html[data-theme=dark] #calculadoras .mc-th,body.dark #calculadoras .mc-th,html.dark .mc-ov .mc-th,html[data-theme=dark] .mc-ov .mc-th,body.dark .mc-ov .mc-th{--s:color-mix(in srgb,var(--a) 20%,#121b17);--a2:color-mix(in srgb,var(--a) 55%,#fff)}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-th,html:not([data-theme=light]) .mc-ov .mc-th{--s:color-mix(in srgb,var(--a) 20%,#121b17);--a2:color-mix(in srgb,var(--a) 55%,#fff)}}

.mc-th>.mc-sart svg{display:block;width:100%;height:100%}

/* portada: texto a la izquierda, mapa del cuerpo a la derecha */
.mc-hero{position:relative;overflow:hidden;isolation:isolate;display:grid;gap:10px;align-items:center;border-radius:28px;padding:clamp(20px,4vw,36px);margin-top:4px;color:var(--mc-ink);border:1px solid color-mix(in srgb,#00573c 18%,transparent);
  background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.20),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(0,87,60,.18),transparent 70%),linear-gradient(rgba(0,87,60,.06) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(0,87,60,.06) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#f6fbf8,#fff6ee);box-shadow:0 26px 50px -34px rgba(0,60,40,.6)}
html.dark #calculadoras .mc-hero,html[data-theme=dark] #calculadoras .mc-hero,body.dark #calculadoras .mc-hero,html.dark .mc-ov .mc-hero,html[data-theme=dark] .mc-ov .mc-hero,body.dark .mc-ov .mc-hero{background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.16),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(127,214,176,.14),transparent 70%),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#13241c,#1b1a14);border-color:#2b3a33}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-hero,html:not([data-theme=light]) .mc-ov .mc-hero{background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.16),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(127,214,176,.14),transparent 70%),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#13241c,#1b1a14);border-color:#2b3a33}}

@media (min-width:820px){.mc-hero{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr)}}
.mc-hl{min-width:0}
.mc-kick{margin:0 0 8px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#b8480c}
.mc-h1{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-weight:900;font-size:clamp(2rem,5vw,3rem);line-height:1.02;letter-spacing:-.015em;color:#00573c}
.mc-sub{margin:12px 0 18px;max-width:48ch;font-size:1rem;line-height:1.5;color:var(--mc-mut)}
html.dark #calculadoras .mc-h1,html[data-theme=dark] #calculadoras .mc-h1,body.dark #calculadoras .mc-h1,html.dark .mc-ov .mc-h1,html[data-theme=dark] .mc-ov .mc-h1,body.dark .mc-ov .mc-h1{color:#9fe3c3}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-h1,html:not([data-theme=light]) .mc-ov .mc-h1{color:#9fe3c3}}
html.dark #calculadoras .mc-kick,html[data-theme=dark] #calculadoras .mc-kick,body.dark #calculadoras .mc-kick,html.dark .mc-ov .mc-kick,html[data-theme=dark] .mc-ov .mc-kick,body.dark .mc-ov .mc-kick{color:#ffa070}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-kick,html:not([data-theme=light]) .mc-ov .mc-kick{color:#ffa070}}

.mc-stats{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0;padding:0}
.mc-stat{flex:1 1 90px;display:flex;flex-direction:column;gap:3px;padding:10px 14px;border-radius:16px;background:color-mix(in srgb,var(--mc-bg) 80%,transparent);border:1px solid var(--mc-line);backdrop-filter:blur(4px)}
.mc-stat b{font-family:var(--f-display,system-ui,sans-serif);font-size:1.5rem;font-weight:900;color:var(--mc-acc);line-height:1}
.mc-stat span{font-size:.76rem;color:var(--mc-mut)}
.mc-sbox{position:relative;display:flex;align-items:center;gap:10px;height:56px;padding:0 12px 0 16px;border-radius:18px;background:#fff;color:#0e2219;border:1px solid #cfe0d6;box-shadow:0 16px 32px -22px rgba(0,40,28,.6);cursor:text}
.mc-sbox>svg{width:22px;height:22px;flex:none;fill:none;stroke:#00573c;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mc-sbox input{flex:1;min-width:0;height:100%;border:0;background:transparent;font:inherit;font-size:1.02rem;color:#0e2219;outline:none}
.mc-sbox input::placeholder{color:#5c6d65;opacity:1}
.mc-sbox:focus-within{outline:3px solid #f26b21;outline-offset:2px}
.mc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.mc-kbd{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.8rem;font-weight:700;color:#00573c;border:1px solid #cfe0d6;border-bottom-width:2px;border-radius:8px;padding:2px 9px;background:#f4f8f6}
@media (max-width:560px){.mc-kbd{display:none}}

/* mapa del cuerpo */
.mc-mapa{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}
.mc-mapw{position:relative;width:100%;display:flex;justify-content:center}
.mc-mapw::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:min(92%,420px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0))}
html.dark #calculadoras .mc-mapw::before,html[data-theme=dark] #calculadoras .mc-mapw::before,body.dark #calculadoras .mc-mapw::before,html.dark .mc-ov .mc-mapw::before,html[data-theme=dark] .mc-ov .mc-mapw::before,body.dark .mc-ov .mc-mapw::before{background:radial-gradient(closest-side,rgba(127,214,176,.10),rgba(127,214,176,0))}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-mapw::before,html:not([data-theme=light]) .mc-ov .mc-mapw::before{background:radial-gradient(closest-side,rgba(127,214,176,.10),rgba(127,214,176,0))}}

.mc-mapw svg{width:auto;height:clamp(340px,52vh,470px);max-width:100%;overflow:visible}
.mc-sil{fill:#fffdf8;stroke:#a9c2b5;stroke-width:2}
html.dark #calculadoras .mc-sil,html[data-theme=dark] #calculadoras .mc-sil,body.dark #calculadoras .mc-sil,html.dark .mc-ov .mc-sil,html[data-theme=dark] .mc-ov .mc-sil,body.dark .mc-ov .mc-sil{fill:#1c2a24;stroke:#4d6a5d}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-sil,html:not([data-theme=light]) .mc-ov .mc-sil{fill:#1c2a24;stroke:#4d6a5d}}

.mc-zona{cursor:pointer;outline:none}
.mc-zona .o{fill:var(--s);stroke:var(--a);stroke-width:2;stroke-linejoin:round}
.mc-zona .od{fill:none;stroke:var(--a);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.mc-zona .mc-zpunto{fill:var(--a);stroke:#fff;stroke-width:2.5}
.mc-zn{fill:#fff;font:800 11px/1 var(--f-mono,ui-monospace,monospace);text-anchor:middle;pointer-events:none}
.mc-zona:hover .o,.mc-zona:focus-visible .o{fill:color-mix(in srgb,var(--a) 45%,var(--s));stroke-width:3}
.mc-zona:focus-visible .mc-zpunto{stroke:#f26b21;stroke-width:4}
.mc-z0{opacity:.35;cursor:default}
.mc-mcap{min-height:40px;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:color-mix(in srgb,var(--mc-bg) 85%,transparent);border:1px solid var(--mc-line);font-size:.88rem;color:var(--mc-mut)}
.mc-mcap.on{color:var(--mc-ink)}
.mc-mcap b{color:var(--mc-acc)}

/* recientes y favoritas */
.mc-rail{margin-top:22px}
.mc-rl{margin:0 0 8px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mc-mut)}
.mc-rrow{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin}
.mc-rc{position:relative;overflow:hidden;flex:0 0 auto;max-width:280px;display:flex;align-items:center;gap:9px;padding:7px 14px 7px 7px;border-radius:14px;background:var(--s);border:1px solid color-mix(in srgb,var(--a) 30%,transparent);color:var(--mc-ink);text-decoration:none;font-size:.86rem;font-weight:700}
.mc-rc span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-rc:hover{border-color:var(--a)}

/* salas por especialidad */
.mc-sh{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:30px 0 14px}
.mc-sh h2{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:1.35rem;font-weight:900;color:var(--mc-ink)}
.mc-sh p{margin:0;font-size:.88rem;color:var(--mc-mut)}
.mc-salas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.mc-sala,.mc-shead,.mc-hd{position:relative;overflow:hidden;isolation:isolate;background:var(--s);border:1px solid color-mix(in srgb,var(--a) 28%,transparent)}
.mc-sala::before,.mc-shead::before,.mc-hd::before,.mc-tile::before{content:"";position:absolute;inset:0;z-index:-2;background:var(--a);-webkit-mask:var(--pat) 0 0/140px 140px repeat;mask:var(--pat) 0 0/140px 140px repeat;opacity:.16;pointer-events:none}
.mc-sala::after,.mc-shead::after,.mc-hd::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--s) 30%,color-mix(in srgb,var(--s) 70%,transparent) 52%,transparent 78%);pointer-events:none}
.mc-sala{display:flex;min-height:158px;border-radius:24px;color:var(--mc-ink);text-decoration:none;box-shadow:var(--mc-sh)}
.mc-sart{position:absolute;z-index:-1;top:0;right:0;bottom:0;height:100%;aspect-ratio:16/5;pointer-events:none}
.mc-sala .mc-sart{z-index:-1}
.mc-sala .mc-stx,.mc-shead .mc-stx{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:16px 18px;max-width:62%}
.mc-sala b{margin-top:6px;font-family:var(--f-display,system-ui,sans-serif);font-size:1.08rem;font-weight:900;line-height:1.2;color:var(--a2)}
.mc-sala small{font-size:.8rem;line-height:1.35;color:var(--mc-mut)}
.mc-sala em{margin-top:auto;padding-top:8px;font-style:normal;font-family:var(--f-mono,ui-monospace,monospace);font-size:.74rem;font-weight:700;color:var(--a2)}
.mc-sala:hover{border-color:var(--a)}
.mc-th .mc-ico{background:color-mix(in srgb,var(--a) 18%,var(--mc-bg));color:var(--a2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--a) 30%,transparent)}

/* encabezado de una sala */
.mc-shead{display:flex;min-height:220px;margin-top:4px;border-radius:28px;box-shadow:var(--mc-sh)}
.mc-shead .mc-stx{max-width:min(60%,520px);padding:18px 22px 22px}
.mc-kick2{margin:14px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mc-mut)}
.mc-h1s{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(1.6rem,4.4vw,2.5rem);font-weight:900;line-height:1.05;color:var(--a2)}
.mc-lema{margin:4px 0 0;font-size:.95rem;color:var(--mc-mut)}
.mc-cnt{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.78rem;font-weight:700;color:var(--a2)}
@media (max-width:620px){.mc-sala .mc-stx,.mc-shead .mc-stx{max-width:74%}.mc-sart{opacity:.55}}

/* grupos de resultados y mosaico */
.mc-count{margin:20px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.76rem;color:var(--mc-mut)}
.mc-sec{margin-top:22px}
.mc-cath{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-family:var(--f-display,system-ui,sans-serif);font-size:1rem;font-weight:800;color:var(--a2)}
.mc-cath a{color:inherit;text-decoration:none;white-space:nowrap}
.mc-cath a:hover{text-decoration:underline}
.mc-cath small{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.7rem;font-weight:700;color:var(--mc-mut);border:1px solid var(--mc-line);border-radius:999px;padding:1px 8px}
.mc-cath::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--a),transparent);opacity:.5;margin-left:4px}
.mc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px;margin-top:16px}
.mc-sec .mc-grid{margin-top:0}
.mc-tile{position:relative;isolation:isolate;overflow:hidden;min-width:0;display:flex;background:var(--mc-bg);border:1px solid var(--mc-line);border-top:4px solid var(--a);border-radius:18px;box-shadow:var(--mc-sh)}
.mc-tile::before{opacity:.07;-webkit-mask-position:right top;mask-position:right top}
.mc-tile:hover{border-color:var(--a);box-shadow:0 14px 28px -20px rgba(14,34,25,.55)}
.mc-tlink{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;padding:14px 14px 12px;border-radius:18px;color:var(--mc-ink);text-decoration:none}
.mc-tt{display:flex;align-items:center;gap:10px;min-width:0;padding-right:34px}
.mc-tn{font-family:var(--f-display,system-ui,sans-serif);font-weight:800;font-size:.98rem;line-height:1.25}
.mc-cd{font-size:.84rem;line-height:1.4;color:var(--mc-mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mc-tm{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.mc-tag{display:inline-flex;align-items:center;gap:4px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.68rem;font-weight:600;padding:3px 8px;border-radius:999px;border:1px solid var(--mc-line);color:var(--mc-mut)}
.mc-tag svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mc-tag-g{color:var(--mc-acc);border-color:color-mix(in srgb,var(--mc-acc) 45%,var(--mc-line))}
.mc-tstar{position:absolute;top:10px;right:10px;z-index:1;width:34px;height:34px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-mut);cursor:pointer}
.mc-tstar svg,.mc-star svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round}
.mc-tstar.on,.mc-star.on{color:var(--mc-st);border-color:var(--mc-st)}
.mc-tstar.on svg,.mc-star.on svg{fill:currentColor}
.mc-empty{margin:18px 0;color:var(--mc-mut);font-size:.92rem}

/* íconos */
.mc-ico{--s:40px;display:inline-grid;place-items:center;flex:none;width:var(--s);height:var(--s);border-radius:calc(var(--s) * .3);background:color-mix(in srgb,var(--mc-c,#00573c) 16%,transparent);color:color-mix(in srgb,var(--mc-c,#00573c),#fff var(--mc-lift,0%))}
.mc-ico svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mc-ico-xs{--s:22px}.mc-ico-sm{--s:28px}.mc-ico-md{--s:40px}.mc-ico-lg{--s:56px}

/* vista de calculadora */
.mc-top{margin:6px 0 12px}
.mc-back{display:inline-flex;align-items:center;gap:6px;padding:6px 14px 6px 10px;border-radius:999px;border:1px solid var(--mc-line);background:var(--mc-bg);font-weight:800;font-size:.9rem;color:var(--mc-acc);text-decoration:none}
.mc-back:hover{border-color:var(--mc-acc)}
.mc-view{color:var(--mc-ink)}
.mc-hd{display:flex;gap:14px;align-items:flex-start;margin:0 0 16px;padding:20px;min-height:150px;border-radius:24px;box-shadow:var(--mc-sh)}
.mc-hd .mc-sart{right:56px}
.mc-pan .mc-hd .mc-sart{opacity:.3;right:0}
.mc-hdt{max-width:68%}
.mc-cat a{color:inherit;text-decoration:none}.mc-cat a:hover{text-decoration:underline}
.mc-back2{margin-left:8px;color:var(--a2)!important;background:var(--s)!important;border-color:color-mix(in srgb,var(--a) 35%,transparent)!important}
@media (max-width:620px){.mc-hd .mc-sart{opacity:.3;right:0}.mc-hdt{max-width:none}}
.mc-pan .mc-hdt{max-width:none}
.mc-hdt{min-width:0;flex:1}
.mc-cat{margin:0 0 4px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--a2)}
.mc-nom{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(1.3rem,3vw,1.8rem);font-weight:900;line-height:1.15;color:var(--mc-ink)}
.mc-desc{margin:6px 0 0;font-size:.95rem;line-height:1.45;color:var(--mc-mut)}
.mc-star{flex:none;width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:14px;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-mut);cursor:pointer}
.mc-cols{display:grid;gap:14px;align-items:start}
.mc-panel,.mc-rcard{background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:20px;padding:18px;box-shadow:var(--mc-sh);min-width:0}
.mc-rh{margin:0 0 6px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mc-mut)}
.mc-f{padding:14px 0;border-top:1px solid var(--mc-line)}
.mc-f:first-child{border-top:0;padding-top:0}
.mc-q,.mc-lab{display:block;font-size:.92rem;font-weight:700;margin-bottom:8px;color:var(--mc-ink)}
.mc-lab small{font-weight:600;color:var(--mc-mut)}
.mc-si{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mc-tg{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer;font-size:.93rem;font-weight:600;color:var(--mc-ink)}
.mc-tg input{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;margin:0;pointer-events:none}
.mc-trk{flex:none;position:relative;width:46px;height:26px;border-radius:999px;background:var(--mc-trk)}
.mc-trk::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.mc-tg input:checked+.mc-trk{background:var(--mc-sel)}
.mc-tg input:checked+.mc-trk::after{transform:translateX(20px)}
.mc-tl{min-width:0}
.mc-pts{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.76rem;font-weight:700;color:var(--mc-pt);background:color-mix(in srgb,var(--mc-pt) 12%,transparent);border-radius:999px;padding:2px 9px;white-space:nowrap}
.mc-opts{display:flex;flex-wrap:wrap;gap:8px}
.mc-opt{display:inline-flex;align-items:center;gap:7px;max-width:100%;font:inherit;font-size:.88rem;font-weight:600;text-align:left;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-trk);border-radius:999px;padding:8px 14px;cursor:pointer}
.mc-opt small{font-family:var(--f-mono,ui-monospace,monospace);font-size:.74rem;font-weight:700;color:var(--mc-pt)}
.mc-opt.on{background:var(--mc-sel);border-color:var(--mc-sel);color:#fff}
.mc-opt.on small{color:#fff}
.mc-nb{display:flex;align-items:stretch;border:1px solid var(--mc-trk);border-radius:14px;background:var(--mc-bg);overflow:hidden}
.mc-nb:focus-within{outline:2px solid #f26b21;outline-offset:2px}
.mc-nb input{flex:1;min-width:0;border:0;background:transparent;padding:12px 14px;font:inherit;font-size:1.05rem;font-weight:700;color:var(--mc-ink);outline:none;font-variant-numeric:tabular-nums}
.mc-u{flex:none;display:flex;align-items:center;padding:0 14px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.82rem;font-weight:700;color:var(--mc-mut);border-left:1px solid var(--mc-line);background:color-mix(in srgb,var(--mc-line) 35%,transparent)}
.mc-sel{flex:none;border:0;border-left:1px solid var(--mc-line);padding:0 10px;font:inherit;font-size:.85rem;font-weight:700;background:var(--mc-bg);color:var(--mc-ink);outline:none}

/* resultado */
.mc-resw{min-width:0}
.mc-res{--nv:#00573c;--nvt:#00573c;position:relative;margin:4px 0 0;padding:16px 16px 14px;border-radius:18px;border:1px solid color-mix(in srgb,var(--nv) 40%,var(--mc-line));border-left:6px solid var(--nv);background:color-mix(in srgb,var(--nv) 10%,var(--mc-bg))}
.mc-res.mc-off{--nv:var(--mc-line);border-style:dashed;border-left-width:1px;background:transparent}
.mc-big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.mc-big b{font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(3rem,9vw,4.3rem);font-weight:900;line-height:.95;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--nvt),#fff var(--mc-lift,0%))}
.mc-big span{font-size:1rem;font-weight:700;color:var(--mc-mut)}
.mc-txt{margin:10px 0 0;font-size:1rem;font-weight:700;line-height:1.4;color:var(--mc-ink)}
.mc-falta{margin:0;font-size:.95rem;font-weight:600;color:var(--mc-mut)}
.mc-scale{position:relative;margin:16px 2px 0;padding:12px 0 26px}
.mc-band{position:relative;height:12px;border-radius:999px;overflow:hidden;background:var(--mc-line)}
.mc-sg{position:absolute;top:0;bottom:0;background:var(--sg)}
.mc-mk{position:absolute;top:0;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid var(--mc-ink);transform:translateX(-50%)}
.mc-tk{position:absolute;top:28px;transform:translateX(-50%);font-family:var(--f-mono,ui-monospace,monospace);font-size:.7rem;font-weight:700;color:var(--mc-mut);white-space:nowrap}
.mc-ex{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:16px 0 0}
.mc-ex>div{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:14px;border:1px solid var(--mc-line);background:var(--mc-bg)}
.mc-ex dt{font-size:.78rem;color:var(--mc-mut)}
.mc-ex dd{margin:0;font-size:1rem;font-weight:800;color:var(--mc-ink)}
.mc-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}
.mc-btn{font:inherit;font-size:.88rem;font-weight:700;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-trk);border-radius:999px;padding:9px 16px;cursor:pointer}
.mc-pri{background:var(--mc-sel);border-color:var(--mc-sel);color:#fff}
.mc-msg{font-size:.82rem;font-weight:700;color:var(--mc-acc)}
.mc-more{margin-top:14px}
.mc-det{border-top:1px solid var(--mc-line);padding:9px 0}
.mc-det summary{cursor:pointer;font-weight:700;font-size:.9rem;color:var(--mc-ink)}
.mc-det p{margin:6px 0 0;font-size:.88rem;line-height:1.45;color:var(--mc-mut);overflow-wrap:anywhere;white-space:pre-wrap}
.mc-dag{margin:14px 0 0;font-size:.76rem;line-height:1.4;color:var(--mc-mut)}
.mc-gs{margin-top:14px;padding:16px;border-radius:20px;border:1px solid var(--mc-line);background:var(--mc-bg);box-shadow:var(--mc-sh)}
.mc-gs h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-family:var(--f-display,system-ui,sans-serif);font-size:1.05rem;font-weight:800;color:var(--mc-ink)}
.mc-gs h3 svg{width:20px;height:20px;fill:none;stroke:var(--mc-acc);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mc-note{margin:0;font-size:.8rem;line-height:1.4;color:var(--mc-mut)}
.mc-glist{display:grid;gap:8px;margin-top:10px}
.mc-glist button{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;font-size:.9rem;font-weight:600;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:14px;padding:10px 14px;cursor:pointer}
.mc-glist button:hover{border-color:#f26b21}
.mc-go{flex:none;font-size:1.1rem;font-weight:800;color:var(--mc-acc)}

/* barra inferior (solo cel, hub) */
.mc-pill{position:fixed;z-index:60;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));display:none;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:0;border-radius:18px;background:#00573c;color:#fff;font:inherit;font-weight:800;text-align:left;box-shadow:0 16px 30px -10px rgba(0,0,0,.55);cursor:pointer}
.mc-pill[hidden]{display:none!important}
.mc-pv b{font-family:var(--f-display,system-ui,sans-serif);font-size:1.3rem;font-weight:900}
.mc-pv small{font-weight:700;font-size:.9rem;color:#e6f3ec}
.mc-pgo{font-size:.82rem;font-weight:700;color:#ffd1b3;white-space:nowrap}
@media (max-width:899px){.mc-pill:not([hidden]){display:flex}#calculadoras .cal-body{padding-bottom:96px!important}}

/* escritorio: formulario a la izquierda, resultado pegajoso a la derecha (solo hub) */
@media (min-width:900px){
  #calculadoras .mc-cols{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:18px}
  #calculadoras .mc-resw{position:sticky;top:16px}
}

/* foco visible */
.mc-sala:focus-visible,.mc-cath a:focus-visible,.mc-cat a:focus-visible,.mc-tlink:focus-visible,.mc-tstar:focus-visible,.mc-star:focus-visible,.mc-opt:focus-visible,.mc-btn:focus-visible,.mc-back:focus-visible,.mc-x:focus-visible,.mc-glist button:focus-visible,.mc-rc:focus-visible,.mc-tg input:focus-visible+.mc-trk,.mc-sel:focus-visible,.mc-det summary:focus-visible,.mc-sbox input:focus-visible,.mc-pill:focus-visible,#mcBack:focus-visible{outline:2px solid #f26b21;outline-offset:2px}

/* ventana en las guías */
.mc-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:rgba(10,20,15,.6);font:inherit;text-align:left;color:var(--mc-ink)}
.mc-ov[hidden]{display:none}
.mc-pan{position:relative;width:min(580px,100%);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:14px;border-radius:20px;background:var(--mc-page,var(--mc-bg));color:var(--mc-ink);box-shadow:0 24px 64px rgba(0,0,0,.35)}
.mc-pan .mc-hd{padding-right:58px}
.mc-x{position:absolute;top:12px;right:12px;z-index:2;width:36px;height:36px;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);font:inherit;font-size:1rem;line-height:1;cursor:pointer}
@media (max-width:560px){.mc-ov{padding:6px}.mc-pan{width:100%;max-height:96vh;border-radius:16px}}

/* movimiento: solo si el sistema lo permite y la app no lo bloquea */
@media (prefers-reduced-motion:no-preference){
  html:not(.reduce-motion) #calculadoras:not([hidden]) .cal-body>.in{animation:mcIn .25s ease-out both}
  html:not(.reduce-motion) .mc-anim .mc-tile{animation:mcUp .42s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:min(calc(var(--i,0) * 28ms),420ms)}
  html:not(.reduce-motion) .mc-view{animation:mcUp .3s ease-out backwards}
  html:not(.reduce-motion) .mc-tile{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
  html:not(.reduce-motion) .mc-tile:hover{transform:translateY(-2px)}
  html:not(.reduce-motion) .mc-anim .mc-sala{animation:mcUp .45s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:min(calc(var(--i,0) * 40ms),520ms)}
  html:not(.reduce-motion) .mc-sala{transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
  html:not(.reduce-motion) .mc-sala:hover{transform:translateY(-3px);box-shadow:0 22px 34px -24px rgba(14,34,25,.6)}
  html:not(.reduce-motion) .mc-sala .mc-sart{transition:transform .5s cubic-bezier(.2,.7,.2,1)}
  html:not(.reduce-motion) .mc-sala:hover .mc-sart{transform:scale(1.04) translateX(-4px)}
  html:not(.reduce-motion) .mc-sala:hover .mc-flujo,html:not(.reduce-motion) .mc-shead .mc-flujo,html:not(.reduce-motion) .mc-hd .mc-flujo{stroke-dasharray:14 10;animation:mcFlujo 2.4s linear infinite}
  html:not(.reduce-motion) .mc-shead .mc-pulso,html:not(.reduce-motion) .mc-hd .mc-pulso{transform-box:fill-box;transform-origin:center;animation:mcPulso 2.6s ease-in-out infinite}
  html:not(.reduce-motion) .mc-zona .o{transition:fill .2s ease,stroke-width .2s ease}
  html:not(.reduce-motion) .mc-zona .mc-zpunto{transition:transform .2s ease;transform-box:fill-box;transform-origin:center}
  html:not(.reduce-motion) .mc-zona:hover .mc-zpunto,html:not(.reduce-motion) .mc-zona:focus-visible .mc-zpunto{transform:scale(1.25)}
  html:not(.reduce-motion) .mc-res{transition:background-color .35s ease,border-color .35s ease}
  html:not(.reduce-motion) .mc-mk{transition:left .45s cubic-bezier(.2,.7,.2,1)}
  html:not(.reduce-motion) .mc-trk,html:not(.reduce-motion) .mc-trk::after{transition:background-color .2s ease,transform .2s ease}
  html:not(.reduce-motion) .mc-opt,html:not(.reduce-motion) .mc-btn,html:not(.reduce-motion) .mc-glist button{transition:border-color .15s ease,background-color .15s ease,color .15s ease}
}
@keyframes mcFlujo{to{stroke-dashoffset:-48}}
@keyframes mcPulso{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes mcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mcUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;
  function temaCSS(){
    return catList().map(function(c,i){var a=art(c);if(!a)return "";
      var pat="url('data:image/svg+xml,"+encodeURIComponent(a.patron).replace(/'/g,"%27").replace(/\(/g,"%28").replace(/\)/g,"%29")+"')";
      return ".mc-k"+i+"{--mc-c:"+a.color+";--a:"+a.color+";--a2l:"+a.tinta+";--sl:"+a.suave+";--pat:"+pat+"}"}).join("\n");
  }
  function css(){if(document.getElementById("mcCss"))return;var s=document.createElement("style");s.id="mcCss";s.textContent=CSS+"\n"+temaCSS();document.head.appendChild(s)}

  /* ===== vista de calculadora (compartida) ===== */
  function det(t,x){return '<details class="mc-det"><summary>'+t+'</summary><p>'+esc(x)+'</p></details>'}
  function fieldHTML(c,V,did,pts){
    var id=c.id,fid="mc-"+did+"-"+id,x=V[id];
    if(c.tipo==="si"){var p=c.pts==null?1:c.pts;
      return '<div class="mc-f mc-si"><label class="mc-tg"><input type="checkbox" role="switch" data-f="'+esc(id)+'"'+(x?" checked":"")+'><span class="mc-trk" aria-hidden="true"></span><span class="mc-tl">'+esc(c.t)+'</span></label>'+(pts?'<b class="mc-pts" aria-label="'+esc(p)+' puntos">+'+esc(p)+'</b>':"")+'</div>';}
    if(c.tipo==="opc"){var ops=c.op||[];
      return '<div class="mc-f"><div class="mc-q" id="'+fid+'-l">'+esc(c.t)+'</div><div class="mc-opts" role="radiogroup" aria-labelledby="'+fid+'-l">'+
        ops.map(function(o,i){var on=x===i;return '<button type="button" role="radio" aria-checked="'+on+'" class="mc-opt'+(on?" on":"")+'" data-opt="'+esc(id)+'" data-i="'+i+'"><span>'+esc(o[0])+'</span>'+(pts?'<small>+'+esc(o[1])+'</small>':"")+'</button>'}).join("")+'</div></div>';}
    var u=c.unidades,sel=(x&&x.u)||0,val=x&&x.s!=null?x.s:"",attr=function(k,v){return fin(v)?' '+k+'="'+v+'"':""};
    var inp='<input id="'+fid+'" type="number" inputmode="decimal" step="'+(c.paso!=null?c.paso:"any")+'"'+attr("min",c.min)+attr("max",c.max)+' data-f="'+esc(id)+'" value="'+esc(val)+'">';
    var un=u?'<select class="mc-sel" data-u="'+esc(id)+'" aria-label="Unidad de '+esc(c.t)+'">'+u.map(function(k,i){return '<option value="'+i+'"'+(i===sel?" selected":"")+'>'+esc(k[0])+'</option>'}).join("")+'</select>':(c.u?'<span class="mc-u">'+esc(c.u)+'</span>':"");
    return '<div class="mc-f"><label class="mc-lab" for="'+fid+'">'+esc(c.t)+(c.opcional?' <small>(opcional)</small>':"")+'</label><div class="mc-nb">'+inp+un+'</div></div>';
  }
  function viewHTML(d,C){
    var fav=isFav(d.id),pts=d.tipo==="puntos",nid=C.hub?"mcNom":"mcNomM",L=fav?"Quitar de favoritas":"Marcar como favorita";
    return '<article class="mc-view" data-id="'+esc(d.id)+'" style="'+colStyle(d.cat)+'">'+
      '<header class="mc-hd '+kOf(d.cat)+'"><span class="mc-sart" aria-hidden="true">'+banner(d.cat)+'</span>'+ico(d.cat,"lg")+'<div class="mc-hdt"><p class="mc-cat">'+(C.hub?'<a href="'+salaH(d.cat)+'">'+esc(d.cat)+'</a>':esc(d.cat))+'</p><h2 class="mc-nom" id="'+nid+'">'+esc(d.nombre)+'</h2><p class="mc-desc">'+esc(d.desc)+'</p></div>'+
      '<button type="button" class="mc-star'+(fav?" on":"")+'" data-star aria-pressed="'+fav+'" aria-label="'+L+'" title="'+L+'">'+svgI("star")+'</button></header>'+
      '<div class="mc-cols"><section class="mc-panel" aria-label="Datos">'+d.campos.map(function(c){return fieldHTML(c,C.V,d.id,pts)}).join("")+'</section>'+
      '<div class="mc-resw"><section class="mc-rcard" aria-label="Resultado"><h3 class="mc-rh">Resultado</h3><div class="mc-res-box" aria-live="polite"></div>'+
      '<div class="mc-acts"><button type="button" class="mc-btn" data-clear>Limpiar</button><button type="button" class="mc-btn mc-pri" data-copy>Copiar resultado</button>'+(C.usar?'<button type="button" class="mc-btn mc-pri" data-usar>Agregar a la nota</button>':"")+'<span class="mc-msg" role="status"></span></div></section></div></div>'+
      ((d.formula||d.notas||d.ref)?'<div class="mc-more">'+(d.formula?det("Fórmula",d.formula):"")+(d.notas?det("Notas",d.notas):"")+(d.ref?det("Referencia",d.ref):"")+'</div>':"")+
      '<p class="mc-dag">† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.</p></article>';
  }
  function guidesHTML(d){
    var T=temas(d);if(!T.length)return"";
    return '<section class="mc-gs" aria-label="En tus guías"><h3>'+svgI("book")+'En tus guías</h3><p class="mc-note">Tócalo para abrir ese subtema en la guía.</p><div class="mc-glist">'+
      T.map(function(t){return '<button type="button" data-h="'+esc(t.h)+'"><span>'+esc(etiqueta(t))+'</span><span class="mc-go" aria-hidden="true">›</span></button>'}).join("")+'</div></section>';
  }
  function renderView(C,d){
    C.d=d;C.V={};C.last=null;C.prevN=null;C.prevPct=null;pushRec(d.id);
    C.view.innerHTML=(C.hub?'<nav class="mc-top"><a class="mc-back" href="#calculadoras">‹ Calculadoras</a><a class="mc-back mc-back2 '+kOf(d.cat)+'" href="'+salaH(d.cat)+'">Sala de '+esc(d.cat)+'</a></nav>':"")+viewHTML(d,C)+(C.hub?guidesHTML(d):"");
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

  /* escala: tramos entre topes finitos; el mínimo es 0 (o el primer tope menos su ancho si ese tope es ≤ 0) */
  function scaleOf(d){
    var I=d.interp;if(!I||!I.length)return null;
    var T=I.map(function(r){return r[0]}),F=T.filter(fin);if(!F.length)return null;
    var T0=F[0],w=F.length>1?F[1]-F[0]:(T0>0?T0:1),lo=T0>0?0:T0-w;
    var L=F[F.length-1],last=T[T.length-1],hi=fin(last)?last:L+Math.max(.2*(L-lo),1);
    if(!(hi>lo))return null;
    var segs=[];
    for(var i=0;i<I.length;i++){var a=i===0?lo:(fin(T[i-1])?T[i-1]:L),b=fin(T[i])?T[i]:hi;if(b>a)segs.push({a:a,b:b,l:I[i][2]||0})}
    return {lo:lo,hi:hi,segs:segs,F:F};
  }
  function scaleHTML(d,v){
    var s=scaleOf(d);if(!s)return "";
    var pos=function(x){return Math.max(0,Math.min(100,(x-s.lo)/(s.hi-s.lo)*100))};
    var segs=s.segs.map(function(g){var a=pos(g.a),b=pos(g.b);return '<i class="mc-sg" style="left:'+a+'%;width:'+Math.max(0,b-a)+'%;--sg:'+(NIV[g.l]||NIV[0])+'"></i>'}).join("");
    var ticks="",last=-100;
    s.F.forEach(function(t){var p=pos(t);if(p-last<9)return;last=p;ticks+='<span class="mc-tk" style="left:'+p+'%">'+esc(t.toLocaleString("es-MX"))+'</span>'});
    var mk=fin(v)?'<span class="mc-mk" data-p="'+pos(v)+'" style="left:'+pos(v)+'%"></span>':"";
    return '<div class="mc-scale" aria-hidden="true"><div class="mc-band">'+segs+'</div>'+mk+ticks+'</div>';
  }
  function resInner(d,r){
    var big='<div class="mc-big"><b>'+fmt(r.valor,d.dec)+'</b>'+(d.unidad?'<span>'+esc(d.unidad)+'</span>':"")+'</div>';
    var ex=(r.extra||[]).map(function(e){return '<div><dt>'+esc(e[0])+'</dt><dd>'+esc(e[1])+'</dd></div>'}).join("");
    return big+(r.txt?'<p class="mc-txt">'+esc(r.txt)+'</p>':"")+scaleHTML(d,r.valor)+(ex?'<dl class="mc-ex">'+ex+'</dl>':"");
  }
  function countUp(C,el,to,dec){
    if(!el)return;
    var from=fin(C.prevN)?C.prevN:0;C.prevN=to;cancelAnimationFrame(C.raf);
    if(reduced()||from===to){el.textContent=fmt(to,dec);return}
    var t0=null,D=400;el.textContent=fmt(from,dec);
    var step=function(ts){if(t0==null)t0=ts;var p=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e,dec);if(p<1)C.raf=requestAnimationFrame(step)};
    C.raf=requestAnimationFrame(step);
  }
  function slide(C,mk){
    if(!mk)return;var p=+mk.getAttribute("data-p");
    if(C.prevPct!=null&&!reduced()){mk.style.left=C.prevPct+"%";void mk.offsetWidth;mk.style.left=p+"%"}
    C.prevPct=p;
  }
  function updateResult(C){
    var box=C.view.querySelector(".mc-res-box");if(!box||!C.d)return;
    var d=C.d,r;try{r=calcEvaluar(d,vals(d,C.V))}catch(e){r={error:["Revisa los datos"]}}
    C.last=r;
    var ok=!r.falta&&!r.error,lv=ok&&NIV[r.nivel]?r.nivel:0;
    var res=box.querySelector(".mc-res");
    if(!res){box.innerHTML='<div class="mc-res"></div>';res=box.firstChild}
    res.className="mc-res"+(ok?"":" mc-off");
    res.style.setProperty("--nv",ok?NIV[lv]:"var(--mc-line)");
    res.style.setProperty("--nvt",ok?NIVT[lv]:"var(--mc-mut)");
    res.innerHTML=ok?resInner(d,r):'<p class="mc-falta">'+(r.falta?'Falta: '+esc(r.falta.join(", ")):'Revisa: '+esc(r.error.join(", ")))+'</p>';
    if(ok){countUp(C,res.querySelector(".mc-big b"),r.valor,d.dec);slide(C,res.querySelector(".mc-mk"))}
    pillUpd(C);
  }
  function pillUpd(C){
    if(!PILL||!C.hub)return;
    if(!C.d){PILL.hidden=true;return}
    PILL.hidden=false;var r=C.last,ok=!!r&&!r.falta&&!r.error;
    PILL.querySelector(".mc-pv").innerHTML=ok?'<b>'+esc(fmt(r.valor,C.d.dec))+'</b>'+(C.d.unidad?' <small>'+esc(C.d.unidad)+'</small>':""):'<small>'+(r&&r.error?"Revisa los datos":"Completa los datos")+'</small>';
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
  /* «Agregar a la nota»: una sola línea (nombre: valor unidad, interpretación) y cierra la ventana */
  function usarNota(C){
    var r=C.last;if(!C.d||!r||r.falta||r.error){setMsg(C,"Primero completa los datos");return}
    var linea=C.d.nombre+": "+fmt(r.valor,C.d.dec)+(C.d.unidad?" "+C.d.unidad:"");
    var txt=String(r.txt||"").replace(/\s+/g," ").trim();if(txt)linea+=", "+txt;
    var f=C.usar;modalClose();if(f)f(linea.replace(/\s+/g," ").trim());
  }

  /* ===== portada y lista (hub) ===== */
  function cuerpoHTML(){
    if(typeof CUERPO==="undefined"||!CUERPO)return "";
    return CUERPO.replace(/<g class="mc-zona" data-cat="([^"]+)">([\s\S]*?)<circle class="mc-zpunto" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/><\/g>/g,function(m,c,body,x,y,r){
      var n=nCat(c);
      if(!n)return '<g class="mc-zona mc-z0 '+kOf(c)+'" aria-hidden="true">'+body+'</g>';
      return '<g class="mc-zona '+kOf(c)+'" data-zona="'+esc(c)+'" tabindex="0" role="link" aria-label="'+esc(c)+': '+n+' '+pl(n,"calculadora","calculadoras")+'">'+body+
        '<circle class="mc-zpunto" cx="'+x+'" cy="'+y+'" r="'+r+'"/><text class="mc-zn" x="'+x+'" y="'+(+y+4)+'">'+n+'</text></g>';
    });
  }
  function heroHTML(){
    var nE=catList().filter(function(c){return nCat(c)>0}).length;
    var nG=DEFS.filter(function(d){return temas(d).length>0}).length;
    return '<section class="mc-hero" aria-labelledby="mcH1">'+
      '<div class="mc-hl">'+
      '<p class="mc-kick">Puntajes y fórmulas · con su interpretación</p>'+
      '<h2 class="mc-h1" id="mcH1">Calculadoras clínicas</h2>'+
      '<p class="mc-sub">Toca una zona del cuerpo o entra a la sala de una especialidad. Cada calculadora te lleva directo al tema de tus guías.</p>'+
      '<label class="mc-sbox">'+svgI("search")+'<span class="mc-sr">Buscar calculadora</span>'+
        '<input type="search" id="mcQ" placeholder="Buscar por nombre o tema" autocomplete="off" aria-keyshortcuts="/" value="'+esc(Q)+'">'+
        '<kbd class="mc-kbd" aria-hidden="true">/</kbd></label>'+
      '<div class="mc-stats">'+
        '<div class="mc-stat"><b>'+DEFS.length+'</b><span>calculadoras</span></div>'+
        '<div class="mc-stat"><b>'+nE+'</b><span>especialidades</span></div>'+
        '<div class="mc-stat"><b>'+nG+'</b><span>en tus guías</span></div></div></div>'+
      '<figure class="mc-mapa"><div class="mc-mapw">'+cuerpoHTML()+'</div><figcaption class="mc-mcap" aria-live="polite">Toca una zona del cuerpo</figcaption></figure>'+
      '</section>';
  }
  function railHTML(t,ids){
    return '<section class="mc-rail" aria-label="'+esc(t)+'"><h2 class="mc-rl">'+esc(t)+'</h2><div class="mc-rrow">'+ids.map(function(id){var d=find(id);
      return '<a class="mc-rc '+kOf(d.cat)+'" href="#calculadoras~'+encodeURIComponent(id)+'">'+ico(d.cat,"sm")+'<span>'+esc(d.nombre)+'</span></a>'}).join("")+'</div></section>';
  }
  function drawRecs(){
    var el=$("#mcRecs");if(!el)return;
    if(norm(Q).trim()||CAT!=="Todas"){el.innerHTML="";return}
    var F=favs().filter(function(id){return !!find(id)}),R=recs();
    el.innerHTML=(F.length?railHTML("Favoritas",F):"")+(R.length?railHTML("Recientes",R):"");
  }
  function salaHTML(c,i){
    var a=art(c),n=nCat(c);
    return '<a class="mc-sala '+kOf(c)+'" href="'+salaH(c)+'" style="--i:'+i+'"><span class="mc-sart" aria-hidden="true">'+banner(c)+'</span>'+
      '<span class="mc-stx">'+ico(c,"md")+'<b>'+esc(c)+'</b><small>'+esc(a?a.lema:"")+'</small><em>'+n+" "+pl(n,"calculadora","calculadoras")+' ›</em></span></a>';
  }
  function drawSalas(){
    var el=$("#mcSalas");if(!el)return;
    if(norm(Q).trim()){el.innerHTML="";return}
    var L=catList().filter(function(c){return nCat(c)>0});
    el.innerHTML='<section aria-labelledby="mcSalT"><div class="mc-sh"><h2 id="mcSalT">Salas por especialidad</h2><p>Cada sala reúne sus calculadoras.</p></div><div class="mc-salas mc-anim">'+L.map(salaHTML).join("")+'</div></section>';
  }
  function salaHead(c){
    var a=art(c),n=nCat(c);
    return '<header class="mc-shead '+kOf(c)+'"><span class="mc-sart" aria-hidden="true">'+banner(c)+'</span>'+
      '<div class="mc-stx"><a class="mc-back" href="#calculadoras">‹ Todas las salas</a>'+
      '<p class="mc-kick2">Sala de</p><h2 class="mc-h1s" id="mcSalaH">'+esc(c)+'</h2><p class="mc-lema">'+esc(a?a.lema:"")+'</p>'+
      '<p class="mc-cnt">'+ico(c,"sm")+n+" "+pl(n,"calculadora","calculadoras")+'</p></div></header>';
  }
  function tileHTML(d,i){
    var f=isFav(d.id),T=temas(d).length,L=(f?"Quitar ":"Marcar ")+d.nombre+(f?" de favoritas":" como favorita");
    return '<article class="mc-tile '+kOf(d.cat)+'" style="--i:'+i+'">'+
      '<a class="mc-tlink" href="#calculadoras~'+encodeURIComponent(d.id)+'">'+
        '<span class="mc-tt">'+ico(d.cat,"md")+'<span class="mc-tn">'+esc(d.nombre)+'</span></span>'+
        '<span class="mc-cd">'+esc(d.desc)+'</span>'+
        '<span class="mc-tm"><span class="mc-tag">'+(d.tipo==="puntos"?"Puntaje":"Fórmula")+'</span>'+(T?'<span class="mc-tag mc-tag-g">'+svgI("book")+'En tus guías</span>':"")+'</span>'+
      '</a>'+
      '<button type="button" class="mc-tstar'+(f?" on":"")+'" data-tstar="'+esc(d.id)+'" aria-pressed="'+f+'" aria-label="'+esc(L)+'" title="'+esc(L)+'">'+svgI("star")+'</button></article>';
  }
  function drawGrid(anim){
    var el=$("#mcGrid");if(!el)return;
    var sala=CAT!=="Todas",W=norm(Q).split(/\s+/).filter(Boolean),i=0;
    if(!sala&&!W.length){el.innerHTML="";el.className="";return}
    var L=DEFS.filter(function(d){return sala?d.cat===CAT:W.every(function(w){return hay(d).indexOf(w)>=0})});
    var n=L.length;
    var secs=sala?(n?'<div class="mc-grid">'+L.map(function(d){return tileHTML(d,i++)}).join("")+'</div>':""):
      catList().map(function(c){var it=L.filter(function(d){return d.cat===c});
      return it.length?'<section class="mc-sec"><h2 class="mc-cath '+kOf(c)+'">'+ico(c,"sm")+'<a href="'+salaH(c)+'">'+esc(c)+'</a><small>'+it.length+'</small></h2><div class="mc-grid">'+it.map(function(d){return tileHTML(d,i++)}).join("")+'</div></section>':""}).join("");
    el.className=anim?"mc-anim":"";
    el.innerHTML=(sala?"":'<p class="mc-count">'+n+" "+pl(n,"resultado","resultados")+'</p>')+
      (secs||'<p class="mc-empty">Ninguna calculadora coincide con tu búsqueda.</p>');
  }
  function drawHome(anim){drawRecs();drawSalas();drawGrid(anim)}
  function drawList(C){
    C.d=null;C.last=null;C.V={};C.prevN=null;C.prevPct=null;
    if(CAT!=="Todas"){C.view.innerHTML=salaHead(CAT)+'<div id="mcGrid"></div>';drawGrid(true)}
    else{C.view.innerHTML=heroHTML()+'<div id="mcRecs"></div><div id="mcSalas"></div><div id="mcGrid"></div>';drawHome(true)}
    pillUpd(C);
  }

  /* ===== eventos (uno por raíz; C es el contexto de esa raíz) ===== */
  function bind(el,C){
    el.addEventListener("click",function(ev){
      var t=ev.target,x;
      if(!t.closest)return;
      if(x=t.closest("[data-opt]")){var f=x.dataset.opt,i=+x.dataset.i;C.V[f]=i;
        x.parentNode.querySelectorAll("[data-opt]").forEach(function(b){var on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
        updateResult(C);return}
      if(x=t.closest("[data-zona]")){goH(salaH(x.dataset.zona).slice(1));return}
      if(x=t.closest("[data-tstar]")){ev.preventDefault();var id=x.dataset.tstar;toggleFav(id);drawRecs();drawGrid(false);
        var nb=C.view.querySelector('[data-tstar="'+id+'"]');if(nb)nb.focus({preventScroll:true});return}
      if(x=t.closest("[data-star]")){if(!C.d)return;var on=toggleFav(C.d.id),L=on?"Quitar de favoritas":"Marcar como favorita";
        x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);x.setAttribute("aria-label",L);x.title=L;drawRecs();return}
      if(x=t.closest("[data-clear]")){if(C.d)renderView(C,C.d);return}
      if(x=t.closest("[data-copy]")){copy(C);return}
      if(x=t.closest("[data-usar]")){usarNota(C);return}
      if(x=t.closest("[data-goto]")){var b=C.view.querySelector(".mc-res-box");if(b)b.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"});return}
      if(x=t.closest("[data-h]")){goH(x.dataset.h);return}
      if(x=t.closest("[data-mclose]")){modalClose();return}
    });
    el.addEventListener("input",function(ev){var t=ev.target;
      if(t.id==="mcQ"){Q=t.value;drawHome(false);return}
      if(t.dataset&&t.dataset.f&&t.type==="number"){var f=t.dataset.f;C.V[f]={s:t.value,u:(C.V[f]&&C.V[f].u)||0};updateResult(C)}
    });
    el.addEventListener("keydown",function(ev){var t=ev.target;
      if((ev.key==="Enter"||ev.key===" ")&&t.dataset&&t.dataset.zona){ev.preventDefault();goH(salaH(t.dataset.zona).slice(1))}
    });
    var cap=function(z){var c=el.querySelector(".mc-mcap");if(!c)return;
      if(z){var n=nCat(z.dataset.zona);c.innerHTML='<b>'+esc(z.dataset.zona)+'</b> · '+n+" "+pl(n,"calculadora","calculadoras")+' ›';c.classList.add("on")}
      else{c.textContent="Toca una zona del cuerpo";c.classList.remove("on")}};
    el.addEventListener("mouseover",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(z)});
    el.addEventListener("mouseout",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z&&!(ev.relatedTarget&&z.contains(ev.relatedTarget)))cap(null)});
    el.addEventListener("focusin",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(z)});
    el.addEventListener("focusout",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(null)});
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
    document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="calculadoras" hidden role="dialog" aria-modal="true" aria-labelledby="mcTtl"><div class="vbar gut"><a class="vbtn" href="#" id="mcBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a><div class="ttl" id="mcTtl">'+ICO+'Calculadoras</div></div><div class="cal-body gut"><div class="in" id="mcIn"></div></div>'+
      '<button type="button" class="mc-pill" id="mcPill" data-goto hidden><span class="mc-pv"></span><span class="mc-pgo">Ver resultado ↓</span></button></div>');
    var el=document.getElementById("calculadoras");
    HC=ctx(document.getElementById("mcIn"),true);
    PILL=document.getElementById("mcPill");
    bind(el,HC);
    document.getElementById("mcBack").addEventListener("click",function(ev){ev.preventDefault();goInicio()});
    return el;
  }
  function route(){
    if(!HUB)return;
    var p=location.hash.slice(1).split("~");
    if(p[0]!=="calculadoras"){if(!HUB.hidden){HUB.hidden=true;document.documentElement.style.overflow="";document.title=TITULO}return}
    if(HUB.hidden){HUB.hidden=false;document.documentElement.style.overflow="hidden"}
    var k=p[1]?unq(p[1]):"",sala=k.charAt(0)==="@"&&nCat(k.slice(1))>0?k.slice(1):"",d=k&&!sala?find(k):null;
    CAT=sala||"Todas";
    if(d){document.title=d.nombre+" · Calculadoras · "+TITULO;renderView(HC,d)}
    else{document.title=(sala?sala+" · ":"")+"Calculadoras · "+TITULO;drawList(HC)}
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
  function modal(id,opc){
    var d=find(id);if(!d)return false;
    css();var M=modalMount();
    if(M.ov.hidden)M.prev=document.activeElement;
    /* usar es de esta apertura: se reemplaza siempre (sin opc.usar queda en null) */
    M.C.usar=opc&&typeof opc.usar==="function"?opc.usar:null;
    renderView(M.C,d);M.ov.hidden=false;
    var b=M.ov.querySelector(".mc-x");if(b&&b.focus)b.focus({preventScroll:true});
    return true;
  }
  function modalClose(){
    if(!MOD||MOD.ov.hidden)return;
    MOD.ov.hidden=true;MOD.C.usar=null;
    if(MOD.prev&&MOD.prev.focus)MOD.prev.focus({preventScroll:true});
  }

  /* ===== arranque ===== */
  function boot(){css();HUB=mountHub();route()}
  addEventListener("hashchange",route);
  addEventListener("popstate",route);
  addEventListener("storage",function(ev){if(ev.key===FAVK&&HUB&&!HUB.hidden&&HC&&!HC.d){drawRecs();drawGrid(false)}});
  document.addEventListener("keydown",function(ev){
    var tag=(document.activeElement||{}).tagName||"",typing=/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||!!(document.activeElement&&document.activeElement.isContentEditable);
    if(ev.key==="/"&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!typing&&HUB&&!HUB.hidden&&HC&&!HC.d&&!(MOD&&!MOD.ov.hidden)){
      var s=document.getElementById("mcQ");if(s){ev.preventDefault();s.focus();s.select()}return}
    if(ev.key!=="Escape")return;
    if(MOD&&!MOD.ov.hidden){ev.preventDefault();modalClose();return}
    if(HUB&&!HUB.hidden&&!typing){ev.preventDefault();goInicio()}
  });
  window.Calc={
    open:function(id){if(HUB){goH(id?"calculadoras~"+encodeURIComponent(id):"calculadoras");return true}return modal(id)},
    modal:modal,
    close:function(){modalClose();if(HUB&&!HUB.hidden)goInicio()},
    defs:DEFS
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
