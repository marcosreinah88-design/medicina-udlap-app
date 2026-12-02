/* Lectura en voz alta de los subtemas (gratis: usa las voces del propio aparato con speechSynthesis).
   Va dentro de site/amboss.js (build.py la junta entre notas.src.js y amboss.src.js) y usa los mismos subtemas:
   botón «Escuchar» junto a «Agregar nota» al final de cada subtema de las guías.
   - Barra de reproducción abajo: anterior / pausa-continuar / siguiente, velocidad, voz en español y
     «Seguir con el siguiente» (lee la guía de corrido, para repasar caminando).
   - Lee por frases cortas (evita el corte de ~15 s de Chrome); pausar = parar y recordar la frase, así funciona igual en iPhone y Mac.
   - Mientras lee pide que la pantalla no se apague (Wake Lock). Con la pantalla bloqueada el iPhone pausa la voz de las páginas web;
     al volver, «Continuar» sigue en la misma frase.
   - Para sonar menos robótica: elige sola la mejor voz (ver «voces»), lee unidades y abreviaturas completas
     (mg/kg, mmHg, IV, VO, 1-2 → «1 a 2»), y deja pausas cortas entre renglones y más largas tras títulos.
   Ajustes en localStorage carrera-voz = {r:velocidad, v:nombre de voz ("" = automática), a:1|0 seguir, hv:1 ya se abrió el aviso de voces} (se sincroniza; si la voz no existe en el otro aparato, toma una en español). */
(function(){
if(window.__voz)return;
var SS=window.speechSynthesis;
var K="carrera-voz";
function cfg(){try{var o=JSON.parse(localStorage.getItem(K)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}}
function save(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
var C=cfg();if(!(C.r>=.5&&C.r<=2.5))C.r=1;if(C.a==null)C.a=1;
var RATES=[.8,1,1.2,1.4,1.6,1.8,2];
var items=[];       /* {h, w, b(botón), s(subtema), c(tema)} en orden del documento */
var cur=null,chunks=[],ci=0,playing=false,utt=null,lock=null,gen=0,bar=null,voices=[];
var reduce=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ===== voces =====
   Elige sola la mejor voz instalada: Premium > Mejorada (Enhanced) > normal; dentro de cada nivel prefiere es-MX.
   Las voces «de juguete» de Apple (Eddy, Flo, Abuela, Abuelo, Reed, Rocko, Sandy, Shelley: motor Eloquence) suenan
   muy robóticas y quedan al final. Las voces «en línea» (Google, Microsoft) mandan el texto a un servidor: no se eligen
   solas, solo si la persona las escoge en la lista. C.v vacío = automática. */
var NOV=/^(eddy|flo|grandma|grandpa|abuela|abuelo|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|good news|bad news|fred|junior|kathy|ralph)\b/i;
function loadVoices(){if(!SS)return;voices=SS.getVoices().filter(function(v){return /^es([-_]|$)/i.test(v.lang)});paintVoices()}
function q(v){/* 0 premium, 1 mejorada, 2 normal, 3 en línea, 4 robótica */
  var u=(v.voiceURI||"")+" "+v.name;
  if(/eloquence|speech\.synthesis\.voice\./i.test(u)||NOV.test(v.name))return 4;
  if(v.localService===false)return 3;
  if(/premium/i.test(u))return 0;
  if(/enhanced|mejorad|natural|neural/i.test(u))return 1;
  return 2}
function lr(v){var l=v.lang.replace("_","-").toLowerCase();return l==="es-mx"?0:l==="es-us"?1:l.indexOf("es-4")===0?2:l==="es-es"?3:4}
function rank(v){return q(v)*10+lr(v)}
var QN=["Premium","Mejorada","normal","en línea","robótica"];
var PAIS={"es-mx":"México","es-us":"EE. UU.","es-es":"España","es-419":"Latinoamérica","es-ar":"Argentina","es-co":"Colombia","es-cl":"Chile"};
function vname(v){var n=v.name.replace(/^(Microsoft|Google)\s+/,"").replace(/\s*\((Español|Spanish)[^)]*\)+/i,"").replace(/\s*\((Premium|Enhanced|Mejorada|Natural)\)/ig,"").replace(/\s*[-–]\s*Spanish.*$/i,"").replace(/[<&]/g,"");
  return n+" · "+(PAIS[v.lang.replace("_","-").toLowerCase()]||v.lang)+" · "+QN[q(v)]+(q(v)<2?" ★":"")}
function best(){return voices.slice().sort(function(a,b){return rank(a)-rank(b)})[0]}
function voice(){if(!voices.length)return null;var v=C.v&&voices.filter(function(x){return x.name===C.v})[0];return v||best()}
var APPLE=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent),IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function ayuda(){
  if(IOS)return 'En el iPhone: <b>Ajustes › Accesibilidad › Contenido leído › Voces › Español (México)</b>, toca <b>Paulina</b> o <b>Mónica</b> y descarga la versión <b>Premium</b> (o <b>Mejorada</b>). Son gratis (unos 100 a 400 MB). Luego cierra la app por completo y ábrela de nuevo.';
  if(APPLE)return 'En la Mac: <b>Ajustes del Sistema › Accesibilidad › Contenido leído › Voz del sistema › Gestionar voces…</b>, abre <b>Español (México)</b> y marca <b>Paulina (Premium)</b> o <b>(Mejorada)</b>. Son gratis. Luego cierra la app y ábrela de nuevo.';
  if(/Windows/.test(navigator.userAgent))return 'En Windows: <b>Configuración › Hora e idioma › Voz › Agregar voces</b> y agrega Español (México).';
  if(/Android/.test(navigator.userAgent))return 'En Android: <b>Ajustes › Accesibilidad › Salida de texto a voz</b>, en el motor de Google descarga la voz de Español (México) de alta calidad.';
  return 'Instala una voz de Español (México) de alta calidad en los ajustes de voz de tu aparato.'}
if(SS){loadVoices();if(SS.addEventListener)SS.addEventListener("voiceschanged",loadVoices);else SS.onvoiceschanged=loadVoices;
  /* Safari a veces entrega la lista tarde y sin evento */
  [300,1200,3000].forEach(function(t){setTimeout(function(){if(SS.getVoices().filter(function(v){return /^es/i.test(v.lang)}).length!==voices.length)loadVoices()},t)})}
/* ===== texto del subtema ===== */
var SKIP="script,style,svg,img,picture,video,audio,canvas,iframe,button,input,select,textarea,noscript,template,figure img,.amb-w,.mn-p,.vz-bar,[aria-hidden=true],.hl-bar";
var BLOCK="p,li,h1,h2,h3,h4,h5,h6,tr,dt,dd,div,section,article,figcaption,caption,summary,blockquote,pre,table,ul,ol,details";
function textBetween(h,w){
  var r=document.createRange();try{r.setStartAfter(h);r.setEndBefore(w)}catch(e){return ""}
  var d=document.createElement("div");d.appendChild(r.cloneContents());
  d.querySelectorAll(SKIP).forEach(function(n){n.remove()});
  d.querySelectorAll("br").forEach(function(n){n.replaceWith("\n")});
  d.querySelectorAll("td,th").forEach(function(n){n.append(", ")});
  d.querySelectorAll(BLOCK).forEach(function(n){n.prepend("\n");n.append("\n")});
  return d.textContent}
var UN={"mg/kg/día":"miligramos por kilo al día","mg/kg/dia":"miligramos por kilo al día","mg/kg/d":"miligramos por kilo al día","mg/kg":"miligramos por kilo","mg/dl":"miligramos por decilitro","g/dl":"gramos por decilitro","meq/l":"miliequivalentes por litro","mmol/l":"milimoles por litro","ml/kg/h":"mililitros por kilo por hora","ml/kg":"mililitros por kilo","ml/h":"mililitros por hora","ml/min":"mililitros por minuto","ui/l":"unidades por litro","mmhg":"milímetros de mercurio","cmh2o":"centímetros de agua","mcg":"microgramos","µg":"microgramos","mg":"miligramos","kg":"kilos","g":"gramos","ml":"mililitros","dl":"decilitros","l":"litros","meq":"miliequivalentes","ui":"unidades","u":"unidades","cm":"centímetros","mm":"milímetros","h":"horas","hrs":"horas","hr":"horas","min":"minutos","seg":"segundos","lpm":"latidos por minuto","rpm":"respiraciones por minuto","°c":"grados","sem":"semanas","sdg":"semanas de gestación","mm3":"por milímetro cúbico"};
var UNR=new RegExp("(\\d)\\s?("+Object.keys(UN).sort(function(a,b){return b.length-a.length}).map(function(k){return k.replace(/[\/.]/g,"\\$&")}).join("|")+")(?![a-záéíóúñ0-9])","gi");
function limpia(t){
  return String(t||"")
   .replace(/(\d)\s?[-–]\s?(\d)/g,"$1 a $2").replace(UNR,function(m,d,u){return d+" "+UN[u.toLowerCase()]})
   .replace(/\bIV\b/g,"intravenosa").replace(/\bVO\b/g,"vía oral").replace(/\bIM\b/g,"intramuscular").replace(/\bSC\b/g,"subcutánea")
   .replace(/\bPx\b/g,"paciente").replace(/\bp\.\s?ej\./gi,"por ejemplo").replace(/\baprox\./gi,"aproximadamente").replace(/\by\/o\b/g,"y o")
   .replace(/\s*\(\s*/g,", ").replace(/\s*\)\s*(?=[.,;:!?]|$)/gm,"").replace(/\s*\)\s*/g,", ").replace(/\s*[\[\]]\s*/g," ").replace(/,\s*,/g,",")
   .replace(/[†‡*✓★•▪◦●■□▸►▶»«]/g," ")
   .replace(/\s*→\s*/g,", lleva a ").replace(/\s*⇒\s*/g,", entonces ").replace(/\s*←\s*/g," viene de ")
   .replace(/↑+/g," aumento de ").replace(/↓+/g," disminución de ").replace(/≥/g," mayor o igual a ").replace(/≤/g," menor o igual a ")
   .replace(/\s>\s?(?=\d)/g," más de ").replace(/\s<\s?(?=\d)/g," menos de ").replace(/±/g," más menos ").replace(/≈|~(?=\s?\d)/g," aproximadamente ")
   .replace(/(\d)\s*[x×]\s*(\d)/g,"$1 por $2").replace(/\bvs\.?\b/gi,"contra").replace(/\bDDx\b/g,"diagnóstico diferencial")
   .replace(/\bDx\b/g,"diagnóstico").replace(/\bTx\b/g,"tratamiento").replace(/\bc\/\s?(?=\d)/g,"cada ").replace(/\be\.?g\.?(?=\s)/gi,"por ejemplo")
   .replace(/[ \t ]+/g," ")}
function frases(t){
  /* frases ≤ 220 letras; cada renglón (párrafo, viñeta, título) es su propio trozo y lleva una pausa corta al final,
     como cuando una persona lee: más larga tras títulos y párrafos, corta entre viñetas */
  var out=[];
  limpia(t).split(/\n+/).forEach(function(line){
    line=line.replace(/^[\s,;:·\-–—]+|[\s,;·]+$/g,"").trim();if(!line||!/[a-záéíóúñ]/i.test(line))return;
    var titulo=line.length<60&&!/[.!?;]$/.test(line);
    if(!/[.!?:;]$/.test(line))line+=".";
    var parts=line.match(/.+?[.!?;]+(?=\s|$)|.+$/g)||[line],acc="",mine=[];
    parts.forEach(function(p){p=p.trim();if(!p)return;
      while(p.length>220){var cut=p.lastIndexOf(", ",200);if(cut<60)cut=p.lastIndexOf(" ",200);if(cut<40)cut=200;if(acc){mine.push(acc);acc=""}mine.push(p.slice(0,cut+1).trim());p=p.slice(cut+1).trim()}
      if((acc+" "+p).length>220){if(acc)mine.push(acc);acc=p}else acc=acc?acc+" "+p:p});
    if(acc)mine.push(acc);
    mine.forEach(function(x,i){var f=new String(x);f.g=i<mine.length-1?120:titulo?330:x.length<90?220:320;out.push(f)})});
  return out}
/* ===== reproducción ===== */
function wake(on){
  try{if(on&&!lock&&navigator.wakeLock&&!document.hidden)navigator.wakeLock.request("screen").then(function(l){lock=l;l.addEventListener("release",function(){lock=null})},function(){});
    else if(!on&&lock){lock.release();lock=null}}catch(e){}}
function speak(){
  if(!SS)return;var my=++gen;
  if(ci>=chunks.length){fin();return}
  var u=new SpeechSynthesisUtterance(String(chunks[ci])),v=voice();
  if(v){u.voice=v;u.lang=v.lang}else u.lang="es-MX";
  u.rate=C.r;u.pitch=1;
  u.onend=function(){if(my!==gen||!playing)return;var g=(chunks[ci]&&chunks[ci].g||250)/C.r;ci++;paint();setTimeout(function(){if(my===gen&&playing)speak()},g)};
  u.onerror=function(e){if(my!==gen)return;if(e&&(e.error==="interrupted"||e.error==="canceled"))return;
    if(e&&e.error==="not-allowed"){playing=false;paint("Toca ▶ para empezar a leer");return}
    ci++;speak()};
  utt=u;try{SS.cancel()}catch(e){}
  /* Safari a veces se queda «pausado» tras cancel: resume() lo destraba */
  try{SS.resume()}catch(e){}
  SS.speak(u)}
function fin(){
  if(C.a){var i=items.indexOf(cur);while(++i<items.length){if(items[i].h.isConnected){start(items[i],true);return}}}
  stop(true);paint("Terminé de leer"+(C.a?" la guía":" el subtema"))}
function start(it,auto){
  if(!SS){alert("Este navegador no puede leer en voz alta.");return}
  var t=textBetween(it.h,it.w),f=frases(t);
  if(!f.length){if(auto){cur=it;fin();return}showBar();paint("Este subtema no tiene texto para leer");return}
  var prev=cur;cur=it;var h0=new String((it.c&&it.c!==it.s&&!(auto&&prev&&prev.c===it.c)?it.c+". ":"")+it.s+".");h0.g=550;chunks=[h0].concat(f);ci=0;playing=true;
  showBar();mark();wake(true);paint();speak();
  if(auto)show(it)}
function show(it){try{it.h.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"})}catch(e){}}
function pause(){playing=false;gen++;try{SS.cancel()}catch(e){}wake(false);paint()}
function resume(){if(!cur)return;playing=true;wake(true);paint();speak()}
function stop(keep){playing=false;gen++;try{SS&&SS.cancel()}catch(e){}wake(false);if(!keep){cur=null;chunks=[];if(bar){bar.hidden=true;lift()}}mark();paint()}
function jump(d){if(!cur)return;var i=items.indexOf(cur)+d;while(i>=0&&i<items.length&&!items[i].h.isConnected)i+=d;if(i<0||i>=items.length)return;start(items[i],false);show(items[i])}
function back(){if(!cur)return;if(ci>1){ci=Math.max(0,ci-2);if(playing)speak();else paint()}else jump(-1)}
function mark(){items.forEach(function(it){var on=it===cur&&(playing||chunks.length);it.b.classList.toggle("on",!!on);it.b.setAttribute("aria-pressed",on?"true":"false");it.b.querySelector("span").textContent=it===cur&&playing?"Escuchando…":"Escuchar"})}
/* ===== barra ===== */
var I={play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',prev:'<path d="M6 6h2v12H6zM20 6v12L9.5 12z"/>',next:'<path d="M16 6h2v12h-2zM4 6v12l10.5-6z"/>',x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',spk:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}
function lift(){var on=bar&&!bar.hidden;document.documentElement.classList.toggle("vz-on",!!on);if(on)document.documentElement.style.setProperty("--vz-h",(bar.offsetHeight+14)+"px")}
function showBar(){
  if(bar){bar.hidden=false;lift();return}
  bar=document.createElement("div");bar.className="vz-bar";bar.setAttribute("role","region");bar.setAttribute("aria-label","Lectura en voz alta");
  bar.innerHTML='<div class="vz-top"><span class="vz-ic">'+ic("spk")+'</span><div class="vz-tt"><b></b><small aria-live="polite"></small></div><button type="button" class="vz-i" data-x aria-label="Cerrar lectura">'+ic("x")+'</button></div>'+
   '<div class="vz-pr"><i></i></div>'+
   '<div class="vz-ctl"><button type="button" class="vz-i" data-p aria-label="Frase o subtema anterior">'+ic("prev")+'</button><button type="button" class="vz-i vz-main" data-t aria-label="Pausar"></button><button type="button" class="vz-i" data-n aria-label="Siguiente subtema">'+ic("next")+'</button>'+
   '<button type="button" class="vz-ch" data-r aria-label="Velocidad"></button>'+
   '<label class="vz-ch vz-a"><input type="checkbox" data-a> Seguir</label></div>'+
   '<div class="vz-more"><select data-v aria-label="Voz"></select><button type="button" class="vz-ch vz-pb" data-pb>Probar</button></div>'+
   '<details class="vz-help"><summary></summary><p></p></details>';
  ["click","keydown","pointerdown","mousedown","touchstart","input","change"].forEach(function(t){bar.addEventListener(t,function(e){e.stopPropagation()})});
  bar.querySelector("[data-t]").onclick=function(){playing?pause():ci>=chunks.length?start(cur,false):resume()};
  bar.querySelector("[data-p]").onclick=back;
  bar.querySelector("[data-n]").onclick=function(){jump(1)};
  bar.querySelector("[data-x]").onclick=function(){stop(false)};
  bar.querySelector("[data-r]").onclick=function(){var i=RATES.indexOf(C.r);C.r=RATES[(i+1)%RATES.length];save(C);paint();if(playing)speak()};
  var a=bar.querySelector("[data-a]");a.checked=!!C.a;a.onchange=function(){C.a=a.checked?1:0;save(C)};
  bar.querySelector("[data-v]").onchange=function(){C.v=this.value;save(C);paintVoices();if(playing)speak();else probar()};
  bar.querySelector("[data-pb]").onclick=probar;
  bar.querySelector(".vz-help p").innerHTML=ayuda();
  document.body.appendChild(bar);paintVoices();lift();if(window.ResizeObserver)new ResizeObserver(lift).observe(bar)}
function probar(){if(!SS)return;if(playing)pause();var v=voice(),u=new SpeechSynthesisUtterance("Hola. Así sueno leyendo tus guías: la colangitis aguda se trata con antibiótico y drenaje biliar.");
  if(v){u.voice=v;u.lang=v.lang}else u.lang="es-MX";u.rate=C.r;try{SS.cancel();SS.resume()}catch(e){}SS.speak(u)}
function paintVoices(){
  if(!bar)return;var s=bar.querySelector("[data-v]"),v=voice();
  if(!voices.length){s.innerHTML='<option>Voz en español del aparato</option>';s.disabled=true;return}
  var b=best(),auto=!C.v||!voices.some(function(x){return x.name===C.v});
  s.disabled=false;s.innerHTML='<option value=""'+(auto?" selected":"")+'>Automática: '+vname(b)+'</option>'+voices.slice().sort(function(a,b){return rank(a)-rank(b)}).map(function(x){return '<option value="'+x.name.replace(/"/g,"&quot;")+'"'+(!auto&&x.name===v.name?" selected":"")+'>'+vname(x)+'</option>'}).join("");
  /* aviso: si la mejor voz que hay es normal o robótica, explicar cómo bajar una Mejorada/Premium (gratis) */
  var d=bar.querySelector(".vz-help"),mala=q(b)>=2;d.classList.toggle("vz-warn",mala);
  d.querySelector("summary").textContent=mala?"¿Suena robótica? Descarga gratis una voz más natural":"¿Cómo tener una voz todavía más natural?";
  if(mala&&!C.hv){d.open=true;C.hv=1;save(C)}}
function paint(note){
  mark();if(!bar)return;
  bar.querySelector(".vz-tt b").textContent=cur?cur.s:"";
  var sm=bar.querySelector(".vz-tt small");
  sm.textContent=note||(cur?(cur.c&&cur.c!==cur.s?cur.c+" · ":"")+(playing?"Leyendo":"En pausa")+" · "+Math.min(ci+1,chunks.length)+"/"+chunks.length:"");
  bar.querySelector(".vz-pr i").style.width=(chunks.length?Math.round(100*Math.min(ci,chunks.length)/chunks.length):0)+"%";
  var t=bar.querySelector("[data-t]");t.innerHTML=ic(playing?"pause":"play");t.setAttribute("aria-label",playing?"Pausar":"Continuar");
  bar.querySelector("[data-r]").textContent=String(C.r).replace(".",",")+"×"}
/* al volver a la página (iPhone pausa la voz al bloquear): queda en pausa en la misma frase */
document.addEventListener("visibilitychange",function(){
  if(document.hidden){if(playing&&/iPhone|iPad|iPod/.test(navigator.userAgent)){/* iOS la va a cortar: guardar el lugar */setTimeout(function(){if(document.hidden&&playing&&SS&&!SS.speaking){pause();paint("Se pausó al bloquear la pantalla: toca ▶ para seguir")}},800)}}
  else if(playing)wake(true)});
addEventListener("pagehide",function(){try{SS&&SS.cancel()}catch(e){}});
/* ===== botón en cada subtema ===== */
function hook(w,h,s,c){
  if(!SS)return;
  var b=document.createElement("button");b.type="button";b.className="vz-btn";b.innerHTML=ic("spk")+"<span>Escuchar</span>";
  b.title="Leer este subtema en voz alta";b.setAttribute("aria-pressed","false");
  var it={h:h,w:w,b:b,s:String(s||"").trim(),c:String(c||"").trim()};
  var mn=w.querySelector(".mn-btn");if(mn)mn.insertAdjacentElement("afterend",b);else w.insertBefore(b,w.firstChild);
  b.addEventListener("click",function(e){e.stopPropagation();if(cur===it&&playing)pause();else if(cur===it&&chunks.length&&ci<chunks.length)resume();else start(it,false)});
  /* en orden del documento (los temas que se pintan al tocarlos llegan después) */
  var i=items.length;while(i>0&&(items[i-1].h.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_PRECEDING))i--;
  items.splice(i,0,it);
  items=items.filter(function(x){return x.h.isConnected||x===cur})}
var css=document.createElement("style");
css.textContent='.vz-btn{display:inline-flex;align-items:center;gap:7px;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#00573c;background:rgba(0,87,60,.06);border:1px solid rgba(0,87,60,.3);border-radius:999px;padding:7px 13px 7px 10px;cursor:pointer;transition:background .15s,border-color .15s}'+
 '.vz-btn:hover{background:rgba(0,87,60,.12);border-color:rgba(0,87,60,.55)}.vz-btn.on{background:#00573c;color:#fff;border-color:#00573c}'+
 '.vz-btn svg{width:15px;height:15px;fill:currentColor}.vz-btn:focus-visible,.vz-bar button:focus-visible,.vz-bar select:focus-visible{outline:2px solid #f26b21;outline-offset:2px}'+
 '.vz-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147482000;width:min(440px,calc(100vw - 24px));box-sizing:border-box;background:#00573c;color:#fff;border-radius:18px;padding:10px 12px 10px;box-shadow:0 10px 32px rgba(0,0,0,.3);font:400 13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}'+
 '.vz-bar[hidden]{display:none}.vz-top{display:flex;align-items:center;gap:10px}.vz-ic{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#f26b21;flex:none}.vz-ic svg{width:17px;height:17px;fill:#fff}'+
 '.vz-tt{flex:1;min-width:0}.vz-tt b{display:block;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-tt small{display:block;opacity:.85;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.vz-pr{height:3px;border-radius:3px;background:rgba(255,255,255,.22);margin:9px 0 8px;overflow:hidden}.vz-pr i{display:block;height:100%;width:0;background:#f26b21;transition:width .3s}'+
 '.vz-ctl{display:flex;align-items:center;gap:6px}.vz-i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;padding:0;flex:none}.vz-i:hover{background:rgba(255,255,255,.22)}.vz-i svg{width:18px;height:18px;fill:currentColor}'+
 '.vz-top .vz-i{width:30px;height:30px;background:transparent}.vz-main{width:46px;height:46px;background:#fff;color:#00573c}.vz-main:hover{background:#eaf3ee}.vz-main svg{width:22px;height:22px}'+
 '.vz-ch{margin-left:auto;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:999px;padding:7px 11px;font:700 13px/1 system-ui,sans-serif;cursor:pointer;min-width:52px}.vz-a{margin-left:0;display:inline-flex;align-items:center;gap:5px;font-weight:600;padding:6px 10px}.vz-a input{accent-color:#f26b21;margin:0}'+
 '.vz-more{margin-top:8px;display:flex;gap:6px}.vz-more .vz-pb{margin:0;min-width:0;flex:none}.vz-help{margin-top:7px;font-size:12px;line-height:1.4}.vz-help summary{cursor:pointer;opacity:.9;font-weight:600;list-style:none}.vz-help summary::-webkit-details-marker{display:none}.vz-help summary::before{content:"ⓘ ";color:#f9a86a}.vz-help.vz-warn summary{opacity:1}.vz-help p{margin:6px 0 0;background:rgba(0,0,0,.18);border-radius:10px;padding:8px 10px}.vz-help b{font-weight:700}'+
 '.vz-more select{flex:1;min-width:0;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.18);color:#fff;font:500 12.5px/1.2 system-ui,sans-serif;padding:7px 8px}.vz-more option{color:#0e2219;background:#fff}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .vz-btn{color:#7fd1a8;background:rgba(127,209,168,.08);border-color:rgba(127,209,168,.35)}:root:not([data-theme=light]) .vz-btn.on{background:#0d5c44;color:#fff;border-color:#0d5c44}:root:not([data-theme=light]) .vz-bar{background:#0c3b2c}}'+
 'html[data-theme=dark] .vz-btn,body.dark .vz-btn,html.dark .vz-btn{color:#7fd1a8;background:rgba(127,209,168,.08);border-color:rgba(127,209,168,.35)}html[data-theme=dark] .vz-btn.on,body.dark .vz-btn.on{background:#0d5c44;color:#fff}html[data-theme=dark] .vz-bar,body.dark .vz-bar,html.dark .vz-bar{background:#0c3b2c}'+
 '@media (max-width:380px){.vz-a{font-size:12px;padding:6px 8px}.vz-ch{min-width:46px;padding:7px 8px}.vz-i{width:34px;height:34px}.vz-main{width:42px;height:42px}}'+
 'html.vz-on .ak-fab,html.vz-on .cc-fab,html.vz-on .sbx-all{translate:0 calc(-1 * var(--vz-h,0px))}html.vz-on body{padding-bottom:var(--vz-h,0px)}'+
 '@media (prefers-reduced-motion:reduce){.vz-btn,.vz-pr i{transition:none}}@media print{.vz-btn,.vz-bar{display:none}}';
(document.head||document.documentElement).appendChild(css);
window.__voz={hook:hook,items:function(){return items},frases:frases,text:textBetween,state:function(){return {cur:cur&&cur.s,ci:ci,n:chunks.length,playing:playing,voces:voices.length}}};
})();
