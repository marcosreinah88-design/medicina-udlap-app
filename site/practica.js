/* «Practicar» por subtema (hub). IIFE; expone window.Practica.
   Fuente del botón dentro de las guías: tools-amboss/practica.src.js (mensajes postMessage con med:"practica").
   Lógica pura (toca, califica, estado) en Practica._ para pruebas: node tools-ligas/test.js.
   Ligas: ligas/<sem>.json, carga perezosa y en memoria una vez. Avance: localStorage
   («carrera-repaso» y «carrera-anki-<almacén>» solo se leen; «carrera-preguntas-prog» se escribe al contestar). */
(function(){
"use strict";
var G=typeof window!=="undefined"?window:{};
var SEMS=["s1","s2","s3","s4","s5","s6","s7"],DAY=864e5,MAX_SESION=15,MAX_MEZCLA=20,PASOS=[3,7,16,35];
var RK="carrera-repaso",PK="carrera-preguntas-prog";
var BASE=null;
try{BASE=document.currentScript?document.currentScript.src:null}catch(e){BASE=null}

/* ===== utilidades ===== */
function pad(n){return (n<10?"0":"")+n}
function ymdLocal(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function sumaDias(s,n){var a=String(s).split("-"),d=new Date(Date.UTC(+a[0],+a[1]-1,+a[2]+n));return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate())}
function difDias(a,b){var x=String(a).split("-"),y=String(b).split("-");return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/DAY)}
/* el día de las tarjetas cambia a las 4 a. m., igual que SRS.dayStart; las preguntas usan la fecha local, como estudio.js */
function inicioDia(t){var d=new Date(t-4*36e5);d.setHours(4,0,0,0);return d.getTime()}
function hoyDe(t){return ymdLocal(new Date(t))}
function finDe(t){return inicioDia(t)+DAY}
function tiene(o,k){return !!o&&Object.prototype.hasOwnProperty.call(o,k)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function shuffle(arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function leer(k){try{var s=G.localStorage.getItem(k);return s?JSON.parse(s):null}catch(e){return null}}
function escribir(k,v){try{G.localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}

/* ===== lógica pura ===== */
/* cuándo toca una pregunta (aaaa-mm-dd) o null si nunca se ha fallado y no hay fecha */
function toca(p,hoy){
  if(!p)return null;
  if(p.n)return p.n;
  var base=p.u||hoy;
  if(!base)return null;
  if(p.last===0)return sumaDias(base,1);
  if(p.last===1&&(p.ko||0)>0)return sumaDias(base,3);
  return null;
}
/* muta p con una respuesta; hoy = aaaa-mm-dd */
function califica(p,bien,hoy){
  var tenia=!!p.n,antes=toca(p,hoy);
  p.ok=(p.ok||0)+(bien?1:0);
  p.ko=(p.ko||0)+(bien?0:1);
  p.last=bien?1:0;
  p.u=hoy;
  if(!bien){p.s=0;p.n=sumaDias(hoy,1);return p}
  if(!(p.ko>0)){p.s=(p.s||0)+1;delete p.n;return p}
  /* ya fallada antes: solo sube la racha si ya tocaba (o si no había fecha) */
  if(!tenia||(antes&&antes<=hoy)){
    p.s=(p.s||0)+1;
    var paso=p.s>=5?90:PASOS[p.s-1];
    p.n=sumaDias(hoy,paso);
  }
  return p;
}
function leerMapa(x){
  if(!x)return function(){return undefined};
  if(typeof x.get==="function")return function(k){return x.get(k)};
  return function(k){return tiene(x,k)?x[k]:undefined};
}
/* resumen de un subtema: cartas = "almacén|llave" → estado {q,d,l,nw,sp,bu}; pregs = id → progreso */
function estado(liga,cartas,pregs,hoy,finDeHoyMs){
  var cg=leerMapa(cartas),pg=leerMapa(pregs),cs=liga.c||[],qs=liga.q||[],
    bu=ymdLocal(new Date(finDeHoyMs-DAY/2)),r={c:cs.length,q:qs.length,h:0,f:0,d:0,v:0,g:0,nivel:""};
  cs.forEach(function(k){
    var st=cg(k);if(!st||st.nw)return;
    r.v++;
    if(st.q===2||(st.l||0)>=3)r.g++;
    if(!st.sp&&st.bu!==bu&&st.d<finDeHoyMs)r.h++;
  });
  qs.forEach(function(id){
    var p=pg(id);if(!p)return;
    r.v++;
    if(p.last===0)r.f++;
    else{var t=toca(p,hoy);if(t&&t<=hoy)r.d++}
  });
  var total=r.c+r.q;
  r.nivel=r.v===0?"nuevo":(r.f>0||r.g>0)?"reforzar":(total>0&&r.v>=0.8*total&&r.h+r.d===0)?"dominado":"vas";
  return r;
}

/* ===== lectura del avance ===== */
function cartasDe(keys){
  var out={},fuentes={};
  keys.forEach(function(k){
    var i=k.indexOf("|");if(i<0)return;
    var alm=k.slice(0,i),ll=k.slice(i+1);
    if(!tiene(fuentes,alm)){
      var m={};
      if(alm==="repaso"){var R=leer(RK);((R&&R.items)||[]).forEach(function(x){if(x&&x.id!=null)m[x.id]=x})}
      else{var A=leer("carrera-anki-"+alm);m=(A&&A.c)||{}}
      fuentes[alm]=m;
    }
    if(tiene(fuentes[alm],ll))out[k]=fuentes[alm][ll];
  });
  return out;
}
function pregsMap(){
  var P=leer(PK),m={};
  ((P&&P.items)||[]).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});
  return m;
}
/* una sola lectura de los almacenes y del avance para un conjunto de subtemas */
function leerTodo(entradas){
  var keys=[];
  entradas.forEach(function(e){(e.c||[]).forEach(function(k){keys.push(k)})});
  var now=Date.now();
  return {cartas:cartasDe(keys),pregs:pregsMap(),hoy:hoyDe(now),fin:finDe(now)};
}

/* ===== ligas ===== */
var ligas=null,cargando=null;
function urlLiga(s){return BASE?BASE.replace(/[^\/]*$/,"")+"ligas/"+s+".json":"ligas/"+s+".json"}
function cargarLigas(){
  if(ligas)return Promise.resolve(ligas);
  if(cargando)return cargando;
  if(typeof fetch!=="function")return Promise.resolve({i:{},p:{}});
  cargando=Promise.all(SEMS.map(function(s){
    return fetch(urlLiga(s)).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  })).then(function(arr){
    var L={i:{},p:{}},n=0;
    arr.forEach(function(j){if(!j||typeof j!=="object")return;n++;Object.assign(L.i,j.i||{});Object.assign(L.p,j.p||{})});
    cargando=null;
    if(n)ligas=L;
    return L;
  });
  return cargando;
}
/* subtema de una página (las páginas que usan las ligas de otra se resuelven con «i») */
function entrada(p,k){
  if(!ligas||typeof p!=="string"||typeof k!=="string")return null;
  var pg=tiene(ligas.i,p)?ligas.i[p]:p;
  return tiene(ligas.p,pg)&&tiene(ligas.p[pg],k)?ligas.p[pg][k]:null;
}
/* subtemas con algo por reforzar, con su estado; ordenados por 3f+2d+g */
function reforzarLista(){
  var all=[];
  Object.keys(ligas.p||{}).forEach(function(pg){
    var P=ligas.p[pg]||{};
    Object.keys(P).forEach(function(k){all.push({p:pg,k:k,e:P[k]||{}})});
  });
  var L=leerTodo(all.map(function(x){return x.e})),out=[];
  all.forEach(function(x){
    var E=estado(x.e,L.cartas,L.pregs,L.hoy,L.fin);
    if(E.f+E.d+E.g>0)out.push({p:x.p,k:x.k,t:String(x.e.t||""),s:String(x.e.s||""),e:E});
  });
  out.sort(function(a,b){return (3*b.e.f+2*b.e.d+b.e.g)-(3*a.e.f+2*a.e.d+a.e.g)});
  return out;
}

/* ===== puente con las guías (iframes) ===== */
var vistos=[];
function esMarco(src){
  function buscar(w,n){
    if(!w||n>8)return false;
    if(w===src)return true;
    var fr,k;
    try{fr=w.frames;k=fr.length}catch(e){return false}
    for(var i=0;i<k;i++){if(buscar(fr[i],n+1))return true}
    return false;
  }
  return buscar(G,0);
}
function recordar(w,p){
  for(var i=0;i<vistos.length;i++)if(vistos[i].w===w){vistos[i].p=p;return}
  vistos.push({w:w,p:p});
  if(vistos.length>8)vistos.shift();
}
function enviarEstado(w,p){
  if(!ligas||!w||typeof p!=="string")return;
  var pg=tiene(ligas.i,p)?ligas.i[p]:p,P=tiene(ligas.p,pg)?ligas.p[pg]:null;
  if(!P)return;
  var keys=Object.keys(P),L=leerTodo(keys.map(function(k){return P[k]})),s={};
  keys.forEach(function(k){s[k]=estado(P[k],L.cartas,L.pregs,L.hoy,L.fin)});
  try{w.postMessage({med:"practica",t:"estado",p:p,s:s},"*")}catch(e){}
}

/* ===== ventana de práctica ===== */
var CSS='.pr-list{display:grid}'+
'.pr-row{display:flex;justify-content:space-between;gap:10px;align-items:center;width:100%;min-height:44px;padding:10px 12px;margin:0 0 8px;text-align:left;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--paper,#fff);color:var(--ink,#1b1b1b);cursor:pointer;font:inherit}'+
'.pr-row b{display:block;font-size:15px}'+
'.pr-row small{display:block;color:var(--muted,#555);font-size:12px}'+
'.pr-row em{font-style:normal;font-size:12px;color:var(--orange,#b4470c);white-space:nowrap}'+
'.pr-mix{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--go,#00573c);background:transparent;color:var(--go,#00573c);font:700 14px system-ui,sans-serif;cursor:pointer}'+
'.pr-row:focus-visible,.pr-mix:focus-visible{outline:2px solid var(--orange,#f26b21);outline-offset:2px}'+
'#practica{position:fixed;inset:0;z-index:9995;display:flex;background:rgba(10,20,16,.55);font-family:var(--f-display,system-ui,sans-serif);color:var(--ink,#1b1b1b)}'+
'#practica[hidden]{display:none!important}'+
'#practica .pr-box{position:relative;display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;overflow:hidden;background:var(--paper,#fff);padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}'+
'@media (min-width:700px){#practica{align-items:center;justify-content:center;padding:24px}#practica .pr-box{width:min(760px,100%);height:auto;max-height:86vh;border:1px solid var(--line,#ddd);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.25)}}'+
'#practica .pr-head{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line,#ddd)}'+
'#practica .pr-hd{flex:1;min-width:0}'+
'#practica .pr-tema{display:block;font:600 12px/1.3 var(--f-mono,ui-monospace,monospace);color:var(--muted,#555);text-transform:uppercase;letter-spacing:.04em}'+
'#practica .pr-sub{margin:2px 0 0;font:700 20px/1.25 var(--f-display,system-ui,sans-serif);color:var(--go,#00573c);outline:none}'+
'#practica .pr-x{min-height:44px;min-width:44px;padding:0 14px;border:1px solid var(--line,#ccc);border-radius:10px;background:transparent;color:var(--ink,#1b1b1b);font:600 14px system-ui,sans-serif;cursor:pointer}'+
'#practica .pr-body{flex:1;overflow:auto;padding:16px;-webkit-overflow-scrolling:touch}'+
'#practica button:focus-visible{outline:2px solid var(--orange,#f26b21);outline-offset:2px}'+
'#practica button:disabled{opacity:.5;cursor:default}#practica .pr-opt:disabled{opacity:.8}#practica .pr-opt.ok:disabled,#practica .pr-opt.ko:disabled{opacity:1}'+
'#practica .pr-btns{display:grid;gap:12px;grid-template-columns:1fr}'+
'@media (min-width:560px){#practica .pr-btns{grid-template-columns:1fr 1fr}}'+
'#practica .pr-big{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:44px;padding:18px;text-align:left;border:2px solid var(--go,#00573c);border-radius:14px;background:var(--paper,#fff);color:var(--ink,#1b1b1b);cursor:pointer;font:inherit}'+
'#practica .pr-big b{font-size:19px;color:var(--go,#00573c)}'+
'#practica .pr-big span{font-size:14px;color:var(--muted,#555)}'+
'#practica .pr-note{font-size:14px;color:var(--muted,#555);line-height:1.5;margin:14px 0 0}'+
'#practica .pr-meta{display:flex;justify-content:space-between;font:600 13px var(--f-mono,monospace);color:var(--muted,#555)}'+
'#practica .pr-bar{height:6px;border-radius:99px;background:var(--line,#e5e5e5);overflow:hidden;margin:8px 0 14px}'+
'#practica .pr-bar i{display:block;height:100%;background:var(--go,#00573c);transition:width .2s}'+
'#practica .pr-q{font-size:17px;line-height:1.5;font-weight:600;margin:0 0 12px}'+
'#practica .pr-opts{list-style:none;padding:0;margin:0;display:grid;gap:8px}'+
'#practica .pr-opt{display:flex;gap:10px;align-items:flex-start;width:100%;min-height:44px;padding:10px 12px;text-align:left;border:1px solid var(--line,#ccc);border-radius:10px;background:var(--paper,#fff);color:var(--ink,#1b1b1b);cursor:pointer;font:inherit}'+
'#practica .pr-opt i{font-style:normal;font-weight:700;min-width:22px;color:var(--go,#00573c)}'+
'#practica .pr-opt.ok{border-color:var(--go,#00573c);background:color-mix(in srgb,var(--go,#00573c) 16%,transparent)}'+
'#practica .pr-opt.ko{border-color:#b42318;background:rgba(180,35,24,.12)}'+
'#practica .pr-res{margin-top:12px;padding:12px;border-radius:10px;font-size:14px;line-height:1.5;border:1px solid var(--line,#ddd)}'+
'#practica .pr-res.si{border-color:var(--go,#00573c)}'+
'#practica .pr-res.no{border-color:#b42318}'+
'#practica .pr-res p{margin:6px 0 0}'+
'#practica .pr-foot{display:flex;justify-content:flex-end;gap:10px;margin-top:16px;flex-wrap:wrap}'+
'#practica .pr-next,#practica .pr-sec{min-height:44px;padding:0 18px;border-radius:10px;cursor:pointer;font:700 15px system-ui,sans-serif}'+
'#practica .pr-next{border:0;background:var(--green,#00573c);color:#fff}'+
'#practica .pr-sec{border:1px solid var(--line,#ccc);background:transparent;color:var(--ink,#1b1b1b)}'+
'#practica .pr-big-n{font:700 32px/1.2 var(--f-display,system-ui,sans-serif);color:var(--go,#00573c);margin:8px 0}'+
'#practica .pr-host{margin-top:4px}'+
'#practica .pr-fin .pr-btns{margin-top:14px}'+
'@media (prefers-reduced-motion:reduce){#practica .pr-bar i{transition:none}}'+
'html.reduce-motion #practica .pr-bar i{transition:none}'+
'@media print{#practica{display:none!important}}';
function css(){
  if(!G.document||document.getElementById("prCss"))return;
  var s=document.createElement("style");s.id="prCss";s.textContent=CSS;document.head.appendChild(s);
}
var hubo=false,S=null,dlg=null,ultimo=null,scrollPrev=null;
function $(sel){return dlg?dlg.querySelector(sel):null}
function destruirRv(){
  if(S&&S.rv){var r=S.rv;S.rv=null;try{r.destroy()}catch(e){}}
}
function montar(){
  if(dlg)return dlg;
  css();
  dlg=document.createElement("div");
  dlg.id="practica";dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.setAttribute("aria-labelledby","prTit");
  dlg.hidden=true;
  dlg.innerHTML='<div class="pr-box"><header class="pr-head"><div class="pr-hd"><small class="pr-tema"></small><h2 class="pr-sub" id="prTit" tabindex="-1"></h2></div><button type="button" class="pr-x" data-pr="cerrar">Cerrar</button></header><div class="pr-body" id="prBody"></div></div>';
  document.body.appendChild(dlg);
  return dlg;
}
function abrirPanel(){
  montar();
  if(!dlg.hidden)return;
  ultimo=document.activeElement;
  scrollPrev=[document.documentElement.style.overflow,document.body.style.overflow];
  document.documentElement.style.overflow="hidden";
  document.body.style.overflow="hidden";
  dlg.hidden=false;
}
function cerrar(){
  if(!dlg||dlg.hidden)return;
  destruirRv();
  dlg.hidden=true;
  if(scrollPrev){document.documentElement.style.overflow=scrollPrev[0];document.body.style.overflow=scrollPrev[1];scrollPrev=null}
  var o=S&&S.origen,p=S&&S.pag;
  S=null;
  if(ultimo&&ultimo.focus&&document.contains(ultimo)){try{ultimo.focus()}catch(e){}}
  ultimo=null;
  if(o&&p)enviarEstado(o,p);
  pintarTarjeta();
  /* en esta misma ventana no hay evento «storage»: se avisa para que Repaso, la portada y Estudio se actualicen */
  if(hubo){hubo=false;try{G.dispatchEvent(new StorageEvent("storage",{key:PK}))}catch(e){}}
}
function cuerpo(html){
  destruirRv();
  var b=$("#prBody");if(b)b.innerHTML=html;
}
function enfocar(sel){
  var b=$(sel)||$("#prBody button:not([disabled])");
  if(b&&b.focus){try{b.focus()}catch(e){}}
}
function cabecera(){
  var tem=$(".pr-tema"),sub=$("#prTit");if(!tem||!sub||!S)return;
  if(S.modo==="mezcla"){
    var it=S.items&&S.items[S.i];
    tem.textContent="";
    sub.textContent=S.resp&&it?it.lab:"Repaso mezclado";
    return;
  }
  tem.textContent=S.t||"";
  sub.textContent=S.s||"";
}
function mensaje(txt){
  S.pant="msg";
  cuerpo('<p class="pr-note">'+esc(txt)+'</p><div class="pr-foot"><button type="button" class="pr-sec" data-pr="'+(S.modo==="mezcla"?"cerrar":"inicio")+'">'+(S.modo==="mezcla"?"Cerrar":"Volver")+'</button></div>');
  cabecera();enfocar(".pr-sec");
}
function cargarBanco(){
  var E=G.Estudio;
  if(!E||typeof E.banco!=="function")return Promise.reject(new Error("sin banco"));
  return Promise.resolve(typeof E.ready==="function"?E.ready():null).then(function(){return E.banco()});
}

/* pantalla inicial del subtema */
function pintarInicio(){
  S.pant="inicio";
  var e=S.e,L=leerTodo([e]),D=estado(e,L.cartas,L.pregs,L.hoy,L.fin);
  var qNuevas=e.q.filter(function(id){return !tiene(L.pregs,id)}).length;
  var cNuevas=e.c.filter(function(k){var s=L.cartas[k];return !s||s.nw}).length;
  var pq=[];if(D.f)pq.push(D.f+" que fallaste");if(D.d)pq.push(D.d+(D.d===1?" toca hoy":" tocan hoy"));if(qNuevas)pq.push(qNuevas+" sin ver");
  var pt=[];if(D.h)pt.push(D.h+(D.h===1?" toca hoy":" tocan hoy"));if(cNuevas)pt.push(cNuevas+(cNuevas===1?" nueva":" nuevas"));
  var linea=(D.f+D.d>0)?"Sigue: repasa primero lo que fallaste o te toca hoy. Máximo 15 preguntas por ronda.":
    D.h>0?"Sigue: las tarjetas que tocan hoy.":
    (qNuevas+cNuevas>0)?"Sigue: empieza con lo que todavía no has visto.":
    "Este subtema está al día. Vuelve cuando te toque repasar.";
  cuerpo('<div class="pr-btns">'+
    '<button type="button" class="pr-big" data-pr="preg"'+(e.q.length?"":" disabled")+'><b>Preguntas · '+e.q.length+'</b><span>'+esc(e.q.length?(pq.join(" · ")||"al día"):"sin preguntas aún")+'</span></button>'+
    '<button type="button" class="pr-big" data-pr="tarj"'+(e.c.length?"":" disabled")+'><b>Tarjetas · '+e.c.length+'</b><span>'+esc(e.c.length?(pt.join(" · ")||"al día"):"sin tarjetas aún")+'</span></button>'+
    '</div><p class="pr-note">'+esc(linea)+'</p>');
  cabecera();enfocar(".pr-big:not([disabled])");
}

/* preguntas: orden falladas → tocan hoy → no vistas → resto */
function armar(ids,meta,b,pregs,hoy,max){
  var pool=[],dup={};
  (ids||[]).forEach(function(id){
    if(dup[id])return;dup[id]=1;
    var q=b.qs&&typeof b.qs.get==="function"?b.qs.get(id):null;
    if(!q||!Array.isArray(q.o)||q.o.length<2||typeof q.a!=="number"||q.a<0||q.a>=q.o.length)return;
    var p=tiene(pregs,id)?pregs[id]:null,t=p&&p.last!==0?toca(p,hoy):null;
    var pr=!p?2:(p.last===0?0:(t&&t<=hoy?1:3));
    var perm=shuffle(q.o.map(function(_,i){return i})),m=meta(id)||{};
    pool.push({id:id,pr:pr,q:String(q.q||""),o:perm.map(function(k){return String(q.o[k])}),ok:perm.indexOf(q.a),e:q.e?String(q.e):"",lab:[m.t,m.s].filter(Boolean).join(" › ")});
  });
  pool=shuffle(pool).map(function(x,i){x.ord=i;return x});
  pool.sort(function(a,y){return (a.pr-y.pr)||(a.ord-y.ord)});
  return pool.slice(0,max);
}
function iniciarPreguntas(){
  var e=S.e;
  S.pant="preg";S.resp=null;S.i=0;S.ok=0;S.items=null;
  cuerpo('<p class="pr-note">Cargando preguntas…</p>');cabecera();
  cargarBanco().then(function(b){
    if(!S||S.pant!=="preg")return;
    S.items=armar(e.q,function(){return {t:e.t,s:e.s}},b,pregsMap(),hoyDe(Date.now()),MAX_SESION);
    if(!S.items.length){mensaje("Todavía no hay preguntas de este subtema en tu banco.");return}
    pintarPregunta();
  }).catch(function(){
    if(S&&S.pant==="preg")mensaje("No pude cargar las preguntas. Revisa tu conexión e inténtalo otra vez.");
  });
}
function pintarPregunta(){
  S.pant="preg";
  var it=S.items[S.i];if(!it)return pintarFin();
  var r=S.resp,pct=Math.round(100*S.i/S.items.length),L="ABCDEF";
  var ops=it.o.map(function(t,i){
    var c="pr-opt";
    if(r){if(i===it.ok)c+=" ok";else if(i===r.i)c+=" ko"}
    return '<li><button type="button" class="'+c+'" data-pr="op" data-i="'+i+'"'+(r?" disabled":"")+'><i>'+L.charAt(i)+'</i><span>'+esc(t)+'</span></button></li>';
  }).join("");
  var res="";
  if(r){
    var msg=[];
    if(!r.bien)msg.push("Te la vuelvo a poner mañana.");
    else if(r.p&&r.p.n){var n=difDias(r.hoy,r.p.n);msg.push("Vuelve en "+(n===1?"1 día":n+" días")+".")}
    if(!r.guardado)msg.push("No pude guardar tu avance en este navegador (almacenamiento lleno o bloqueado). Tu respuesta vale, pero no quedó registrada.");
    res='<div class="pr-res '+(r.bien?"si":"no")+'" role="status"><b>'+(r.bien?"¡Correcta!":"Incorrecta.")+'</b> La respuesta es '+L.charAt(it.ok)+': '+esc(it.o[it.ok])+'.'+
      (it.e?'<p>'+esc(it.e)+'</p>':"")+(msg.length?'<p>'+esc(msg.join(" "))+'</p>':"")+'</div>';
  }
  cuerpo('<div class="pr-meta"><span>Pregunta '+(S.i+1)+' de '+S.items.length+'</span><span>'+S.ok+' bien</span></div>'+
    '<div class="pr-bar"><i style="width:'+pct+'%"></i></div>'+
    '<p class="pr-q">'+esc(it.q)+'</p><ol class="pr-opts">'+ops+'</ol><div id="prRes">'+res+'</div>'+
    '<div class="pr-foot"><button type="button" class="pr-next" data-pr="sig"'+(r?"":" disabled")+'>'+(S.i===S.items.length-1?"Ver resultado":"Siguiente")+'</button></div>');
  cabecera();
  enfocar(r?".pr-next":".pr-opt:not([disabled])");
}
/* guarda la respuesta en este instante: relee, califica y escribe */
function guardarRespuesta(id,bien,hoy){
  var raw=leer(PK),data=(raw&&typeof raw==="object"&&!Array.isArray(raw))?raw:{};
  if(!Array.isArray(data.items))data.items=[];
  var p=null;
  data.items.forEach(function(x){if(!p&&x&&x.id===id)p=x});
  if(!p){p={id:id,ok:0,ko:0};data.items.push(p)}
  califica(p,bien,hoy);hubo=true;
  return {p:p,ok:escribir(PK,data)};
}
function responder(i){
  var it=S&&S.items&&S.items[S.i];
  if(!it||S.resp)return;
  var hoy=hoyDe(Date.now()),bien=i===it.ok,r=guardarRespuesta(it.id,bien,hoy);
  S.resp={i:i,bien:bien,p:r.p,guardado:r.ok,hoy:hoy};
  if(bien)S.ok++;
  pintarPregunta();
}
function siguiente(){
  if(!S||!S.resp)return;
  S.i++;S.resp=null;
  if(S.i>=S.items.length)return pintarFin();
  pintarPregunta();
}
function pintarFin(){
  S.pant="fin";S.resp=null;
  var n=S.items.length,tarj=S.modo==="sub"&&S.e&&S.e.c.length;
  cuerpo('<div class="pr-fin"><h3>Terminaste esta ronda</h3>'+
    '<p class="pr-big-n">'+S.ok+' de '+n+' correctas</p>'+
    '<p class="pr-note">'+(S.ok===n?"¡Todas bien!":"Las que fallaste vuelven pronto; las que acertaste, en los días que marca cada una.")+'</p>'+
    '<div class="pr-btns">'+(tarj?'<button type="button" class="pr-big" data-pr="tarj"><b>Tarjetas de este subtema</b><span>'+S.e.c.length+' en total</span></button>':"")+
    '<button type="button" class="pr-sec" data-pr="'+(S.modo==="sub"?"inicio":"cerrar")+'">'+(S.modo==="sub"?"Volver":"Cerrar")+'</button></div></div>');
  cabecera();enfocar(".pr-big, .pr-sec");
}

/* tarjetas: solo las que tocan hoy o son nuevas; SRS.reviewer hace el resto */
function iniciarTarjetas(){
  var e=S.e;if(!e)return;
  destruirRv();
  S.pant="tarj";S.resp=null;cabecera();
  if(!G.SRS){mensaje("Las tarjetas no están disponibles en esta página.");return}
  cuerpo('<p class="pr-note">Cargando tarjetas…</p>');
  cargarBanco().then(function(b){
    if(!S||S.pant!=="tarj")return;
    var now=Date.now(),fin=finDe(now),lista=[],alms={};
    e.c.forEach(function(k){
      var c=b.cards&&typeof b.cards.get==="function"?b.cards.get(k):null;
      if(!c||!c.st||typeof c.st.get!=="function")return;
      var p=c.st.get(c.k);
      if(p&&(p.sp||p.bu===ymdLocal(new Date(inicioDia(now)))))return;
      if(p&&!p.nw&&!(p.d<fin))return;
      lista.push(c);alms[k.split("|")[0]]=1;
    });
    if(!lista.length){mensaje("Hoy no toca ninguna tarjeta de este subtema.");return}
    cuerpo("");
    var host=document.createElement("div");host.className="pr-host";
    $("#prBody").appendChild(host);
    S.rv=G.SRS.reviewer(host,{title:function(){return e.s||"Tarjetas"},cards:function(){return lista},ids:Object.keys(alms),
      newLim:function(){return 99999},revLim:function(){return 99999},setLim:function(){},
      onBack:function(){destruirRv();pintarInicio()},back:"Subtema"});
    S.rv.study();hubo=true;
  }).catch(function(){
    if(S&&S.pant==="tarj")mensaje("No pude cargar las tarjetas. Revisa tu conexión e inténtalo otra vez.");
  });
}

/* subtema desde la guía o desde la tarjeta del hub */
function abrirSub(pag,llave,origen){
  if(typeof pag!=="string"||typeof llave!=="string")return Promise.resolve(false);
  return cargarLigas().then(function(){
    var e=entrada(pag,llave);if(!e)return false;
    destruirRv();
    S={modo:"sub",pag:pag,e:e,t:String(e.t||""),s:String(e.s||""),origen:origen||null,items:null,i:0,ok:0,resp:null,rv:null,pant:"inicio"};
    abrirPanel();pintarInicio();
    return true;
  });
}
/* repaso mezclado: hasta 20 preguntas de los subtemas por reforzar; sin tema ni subtema hasta contestar */
function mezclar(){
  return cargarLigas().then(function(){
    var lst=reforzarLista(),meta={},ids=[],pregs=pregsMap(),hoy=hoyDe(Date.now());
    lst.forEach(function(x){
      var E=ligas.p[x.p][x.k]||{};
      (E.q||[]).concat(E.x||[]).forEach(function(id){
        var p=tiene(pregs,id)?pregs[id]:null;
        if(!p)return;
        var t=p.last!==0?toca(p,hoy):null;
        if(p.last===0||(t&&t<=hoy)){ids.push(id);if(!tiene(meta,id))meta[id]={t:x.t,s:x.s}}
      });
    });
    destruirRv();
    S={modo:"mezcla",pag:null,e:null,t:"",s:"Repaso mezclado",origen:null,items:null,i:0,ok:0,resp:null,rv:null,pant:"preg"};
    abrirPanel();cuerpo('<p class="pr-note">Cargando preguntas…</p>');cabecera();
    return cargarBanco().then(function(b){
      if(!S||S.modo!=="mezcla")return;
      var items=armar(ids,function(id){return meta[id]},b,pregs,hoy,MAX_MEZCLA);
      if(!items.length){mensaje("No hay preguntas por repasar ahora.");return}
      S.items=shuffle(items);
      pintarPregunta();
    });
  }).catch(function(){
    if(S&&S.modo==="mezcla")mensaje("No pude cargar las preguntas. Revisa tu conexión e inténtalo otra vez.");
  });
}

/* ===== tarjeta en el hub ===== */
function contenidoTarjeta(lst){
  var filas=lst.slice(0,6).map(function(x){
    var E=x.e,pr=[];
    if(E.f)pr.push(E.f+(E.f===1?" fallada":" falladas"));
    if(E.d)pr.push(E.d+" por repasar");
    if(!pr.length&&E.g)pr.push(E.g+(E.g===1?" tarjeta difícil":" tarjetas difíciles"));
    return '<button type="button" class="pr-row" data-pr-ab="1" data-p="'+esc(x.p)+'" data-k="'+esc(x.k)+'"><span><b>'+esc(x.s||x.k)+'</b><small>'+esc(x.t)+'</small></span><em>'+esc(pr.join(" · "))+'</em></button>';
  }).join("");
  return '<h3>Subtemas por reforzar <small>'+lst.length+'</small></h3><div class="pr-list">'+filas+'</div>'+
    '<button type="button" class="pr-mix" data-pr-mix="1">Repasar mezclado</button>';
}
function pintarTarjeta(){
  var el=G.document&&document.getElementById("prCard");
  if(!el||!ligas)return;
  var lst=reforzarLista();
  if(!lst.length){el.hidden=true;el.innerHTML="";return}
  el.hidden=false;el.innerHTML=contenidoTarjeta(lst);
}
function tarjeta(){
  css();
  if(!ligas){
    cargarLigas().then(pintarTarjeta,function(){});
    return '<section class="ccard" id="prCard" hidden></section>';
  }
  var lst=reforzarLista();
  return '<section class="ccard" id="prCard"'+(lst.length?">"+contenidoTarjeta(lst):" hidden>")+"</section>";
}

/* ===== eventos ===== */
function responderTecla(ev){
  if(!dlg||dlg.hidden||!S||S.pant!=="preg")return;
  var k=String(ev.key||"");
  if(ev.key==="Enter"){
    if(!S.resp||(ev.target&&ev.target.tagName==="BUTTON"))return;
    ev.preventDefault();siguiente();return;
  }
  if(S.resp||k.length!==1)return;
  var n="12345".indexOf(k);
  if(n<0)n="abcde".indexOf(k.toLowerCase());
  if(n>=0&&n<S.items[S.i].o.length){ev.preventDefault();responder(n)}
}
function trampa(ev){
  var f=[].slice.call(dlg.querySelectorAll("button:not([disabled])"));
  if(!f.length)return;
  var a=f[0],z=f[f.length-1],el=document.activeElement;
  if(ev.shiftKey&&(el===a||!dlg.contains(el))){ev.preventDefault();z.focus()}
  else if(!ev.shiftKey&&(el===z||!dlg.contains(el))){ev.preventDefault();a.focus()}
}
if(G.document){
  document.addEventListener("keydown",function(ev){
    if(!dlg||dlg.hidden)return;
    /* en captura: lo que está debajo (guía, Repaso, Estudio) no debe recibir estas teclas */
    if(ev.key==="Escape"){if(document.querySelector(".srs-mod"))return;ev.preventDefault();ev.stopImmediatePropagation();cerrar();return}
    if(ev.key==="Tab"){trampa(ev);return}
    responderTecla(ev);
  },true);
  document.addEventListener("click",function(ev){
    var t=ev.target;if(!t||!t.closest)return;
    var a=t.closest("[data-pr-ab]");
    if(a){ev.preventDefault();abrirSub(a.getAttribute("data-p"),a.getAttribute("data-k"),null);return}
    if(t.closest("[data-pr-mix]")){ev.preventDefault();mezclar();return}
    var b=t.closest("[data-pr]");
    if(!b||!dlg||dlg.hidden||!dlg.contains(b))return;
    var v=b.getAttribute("data-pr");
    if(v==="cerrar")cerrar();
    else if(v==="preg")iniciarPreguntas();
    else if(v==="tarj")iniciarTarjetas();
    else if(v==="inicio")pintarInicio();
    else if(v==="op")responder(+b.getAttribute("data-i"));
    else if(v==="sig")siguiente();
  });
  G.addEventListener("message",function(ev){
    var d=ev.data;if(!d||typeof d!=="object"||d.med!=="practica")return;
    var src=ev.source;if(!src||!esMarco(src))return;
    if(d.t==="hola"){
      if(typeof d.p!=="string")return;
      recordar(src,d.p);
      cargarLigas().then(function(){enviarEstado(src,d.p)});
      return;
    }
    if(d.t==="abrir")abrirSub(d.p,d.k,src);
  });
  G.addEventListener("storage",function(ev){
    var k=ev.key;if(!k||!/^carrera-(repaso|anki-|preguntas-prog)/.test(k))return;
    if(!ligas)return;
    pintarTarjeta();
    if(S&&S.pant==="inicio"&&dlg&&!dlg.hidden)pintarInicio();
    vistos.forEach(function(x){enviarEstado(x.w,x.p)});
  });
}

G.Practica={
  abrir:function(p,k){return abrirSub(p,k,null)},
  mezclar:function(){return mezclar()},
  reforzar:function(){return cargarLigas().then(function(){return reforzarLista()})},
  tarjeta:tarjeta,
  califica:califica,
  /* solo pruebas: lógica pura sin DOM */
  _:{toca:toca,califica:califica,estado:estado,sumaDias:sumaDias,hoyDe:hoyDe,finDe:finDe}
};
})();
