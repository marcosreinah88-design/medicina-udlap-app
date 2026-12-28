/* Algoritmos: mapa de rutas para recorrer algoritmos clínicos paso a paso.
   Archivo armado por tools-algoritmos/build.py. No editar site/algoritmos.js a mano.
   En el hub se abre con #algoritmos, #algoritmos~<id>, #algoritmos~<id>~<ruta|mapa|tapar> y #algoritmos~repaso.
   En una guía lo abre el botón «Ver algoritmo» con Algo.modal(id). */
(function(){
"use strict";
if(window.Algo)return;
var DATOS=/*DATOS*/null,CSS=/*CSS*/"";
var CLAVE="carrera-algoritmos",DIAS=[3,7,16,35],TITULO=document.title;
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="13" r="2"/><path d="M6 7v10M6 8c0 5 4 5 10 5"/></svg>';
var A={};DATOS.a.forEach(function(a){A[a.id]=a});
var HUB=null,MOD=null,cola=null;

/* ---------- utilidades ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})}
/* texto del contenido: escapado y con *cursivas* para nombres de bacterias */
function tx(s){return esc(s).replace(/\*([^*]+)\*/g,"<i>$1</i>")}
function pl(n,a,b){return n+" "+(n===1?a:b)}
function dos(n){return (n<10?"0":"")+n}
function dia(ms){var d=new Date(ms);return d.getFullYear()+"-"+dos(d.getMonth()+1)+"-"+dos(d.getDate())}
function suma(f,n){var p=f.split("-");return dia(new Date(+p[0],p[1]-1,+p[2]+n,12).getTime())}
function mezcla(v){v=v.slice();for(var i=v.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=v[i];v[i]=v[j];v[j]=t}return v}

/* ---------- avance ---------- */
function leer(){
  var x=null;try{x=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
  if(!x||typeof x!=="object")x={};
  return {v:1,r:x.r&&typeof x.r==="object"?x.r:{},m:x.m&&typeof x.m==="object"?x.m:{}};
}
function guardar(x){try{localStorage.setItem(CLAVE,JSON.stringify(x));return true}catch(e){return false}}
/* Registro nuevo de una ruta. ok = la recorrió sin fallar. Fallada vuelve mañana; dominada, a los 3, 7, 16, 35 y 90 días. */
function califica(prev,ok,ms){
  var p=prev||{},h=dia(ms),e={u:ms,n:(p.n||0)+1,ok:ok?1:0,k:p.k||0,s:p.s||0};
  if(!ok){e.k++;e.s=0;e.d=suma(h,1);return e}
  if(p.d&&p.d>h&&p.ok){e.d=p.d;return e}
  e.s++;e.d=suma(h,e.s<=DIAS.length?DIAS[e.s-1]:90);return e;
}
function estado(x,h){return !x||!x.u?"":!x.ok?"mal":x.d&&x.d<=h?"rep":"ok"}
function pendientes(R,h){
  var v=[];
  DATOS.a.forEach(function(a){a.r.forEach(function(r){var x=R[a.id+"/"+r.id];if(x&&x.d&&x.d<=h)v.push([a.id,r.id,x.d])})});
  return v.sort(function(p,q){return p[2]<q[2]?-1:p[2]>q[2]?1:0});
}
function dominadas(a,R){return a.r.filter(function(r){var x=R[a.id+"/"+r.id];return x&&x.ok}).length}
/* La ruta que sigue en un algoritmo: primero las nuevas, luego las falladas y al final la más vieja. */
function rutaSig(a,R,menos){
  var v=a.r.filter(function(r){return r.id!==menos}),k=function(r){return R[a.id+"/"+r.id]};
  return v.filter(function(r){return !k(r)})[0]||v.filter(function(r){return !k(r).ok})[0]||
    v.sort(function(p,q){return k(p).u-k(q).u})[0]||a.r[0];
}
/* El algoritmo que sigue: el que ya empezó y no ha terminado; si no hay, el primero sin recorrer. */
function algoSig(R){
  var ini=null,nue=null;
  DATOS.a.forEach(function(a){
    var n=a.r.filter(function(r){return R[a.id+"/"+r.id]}).length;
    if(n&&n<a.r.length&&!ini)ini=a;if(!n&&!nue)nue=a});
  return ini||nue||DATOS.a[0];
}

/* ---------- forma del árbol ---------- */
function hijos(n){return n.t==="D"?n.b.map(function(b){return b[2]}):n.s?[n.s]:[]}
function camino(a,r){
  var d={},v=[],i=a.i;r.p.forEach(function(p){d[p[0]]=p});
  while(i){var n=a.p[i],p=d[i];v.push({id:i,n:n,rama:p&&p[1],dato:p&&p[2]});
    i=n.t==="D"?n.b.filter(function(b){return b[0]===p[1]})[0][2]:n.s}
  return v;
}
function forma(a){
  if(a._f)return a._f;
  var y=0,mx=0,P={},E=[];
  (function va(i,x){
    var h=hijos(a.p[i]);mx=Math.max(mx,x);
    if(!h.length){P[i]=[x,y++];return}
    h.forEach(function(c){va(c,x+1);E.push([i,c])});
    P[i]=[x,(P[h[0]][1]+P[h[h.length-1]][1])/2];
  })(a.i,1);
  return a._f={P:P,E:E,w:mx,h:Math.max(1,y-1)};
}
/* Miniatura: el árbol real del algoritmo con sus ramas encendidas según el avance. */
function mini(a,R,h){
  var f=forma(a),W=120,H=60,col={},orden={"":0,ok:1,rep:2,mal:3};
  a.r.forEach(function(r){
    var e=estado(R[a.id+"/"+r.id],h),c=camino(a,r);
    c.forEach(function(p,i){
      /* las ramas compartidas se encienden con cualquier ruta dominada; el fallo se marca solo donde se separa */
      var solo=i>0&&a.r.filter(function(o){return camino(a,o).some(function(q){return q.id===p.id})}).length===1;
      var v=solo?e:e==="ok"||e==="rep"?"ok":"";
      if(orden[v]>orden[col[p.id]||""])col[p.id]=v})});
  function X(p){return (p[0]/f.w*W).toFixed(1)}
  function Y(p){return (p[1]/f.h*H).toFixed(1)}
  var o=[["M0 "+Y(f.P[a.i])+"H"+X(f.P[a.i]),col[a.i]||""]];
  f.E.forEach(function(e){var p=f.P[e[0]],c=f.P[e[1]],m=((+X(p)+ +X(c))/2).toFixed(1);
    o.push(["M"+X(p)+" "+Y(p)+"C"+m+" "+Y(p)+" "+m+" "+Y(c)+" "+X(c)+" "+Y(c),col[e[1]]||""])});
  o.sort(function(p,q){return orden[p[1]]-orden[q[1]]});
  return '<svg class="al-min" viewBox="-2 -3 124 66" preserveAspectRatio="none" aria-hidden="true">'+o.map(function(p){return '<path class="'+p[1]+'" d="'+p[0]+'"/>'}).join("")+"</svg>";
}

/* ---------- mapa completo ----------
   o.pasos: camino de la ruta; o.mal: {paso: rama o respuesta equivocada}; o.tapa: {paso: 1} sigue tapado */
function mapa(a,o){
  o=o||{};
  var on={},tam={},mal=o.mal||{},paso=0;
  (o.pasos||[]).forEach(function(p,i){on[p.id]=i+1});
  (function t(i){return tam[i]=hijos(a.p[i]).reduce(function(s,c){return s+t(c)},1)})(a.i);
  function via(c,enc,i){return '<i class="v '+c+(enc?" on":"")+'"'+(enc?' style="--i:'+i+'"':"")+"></i>"}
  function nodo(i,sigue,entra){
    var n=a.p[i],enc=on[i],x=mal[i]!==undefined,tap=o.tapa&&o.tapa[i],ult=!hijos(n).length;
    var baja=enc&&!ult;
    return '<div class="al-no '+n.t+(x?" x":enc?" on":"")+'">'+(entra?via("a",enc,enc):"")+(ult?"":via("b",baja,enc+1))+'<i class="e"></i>'+
      '<button type="button" data-al-nodo="'+i+'"'+(tap?' class="tap"':' aria-expanded="false"')+">"+
      (tap?(n.t==="D"?"¿Qué se pregunta aquí?":"¿Qué se hace aquí?"):tx(n.l)+(x&&o.pasos?"<small>"+(n.t==="D"?"Aquí tomaste otra rama":"Elegiste: "+tx(mal[i]))+"</small>":""))+"</button></div>";
  }
  function rama(b,enc,s,x){return '<div class="al-rm'+(s?" s":"")+(enc?" on":"")+(x?" x":"")+'">'+(s?'<i class="gi'+(enc?" on":"")+'" style="--i:'+(enc||0)+'"></i>':via("",enc,enc))+(x?'<span class="al-sr">Rama equivocada: </span>':"")+tx(b[1])+"</div>"}
  function sub(i,entra){
    var n=a.p[i],h=nodo(i,0,entra);
    if(n.t==="A")return h+(n.s?sub(n.s,true):"");
    var p=n.b[0];n.b.forEach(function(b){if(tam[b[2]]>=tam[p[2]])p=b});
    var lados=n.b.filter(function(b){return b!==p}),va=n.b.filter(function(b){return on[b[2]]})[0],k=lados.indexOf(va),base=on[i]+1;
    lados.forEach(function(b,j){
      var aqui=b===va,sigue=va&&(va===p||k>j);
      h+='<div class="al-ra">'+via("a",sigue,base)+via("b",sigue,base)+'<i class="co'+(aqui?" on":"")+'" style="--i:'+base+'"></i>'+
        '<div class="al-tr">'+rama(b,aqui&&base,true,mal[i]===b[0])+sub(b[2],true)+"</div></div>"});
    return h+rama(p,va===p&&base,false,mal[i]===p[0])+sub(p[2],true);
  }
  return '<div class="al-mp'+(o.pasos?" ruta":"")+'">'+sub(a.i,false)+"</div>";
}
function detalle(n){return '<div class="al-ko"><b>Por qué</b><p>'+tx(n.w)+"</p><b>Corte exacto</b><p>"+tx(n.k)+"</p></div>"}

/* ---------- pantallas ----------
   C = {el: contenedor, ir: función que cambia de pantalla, hub: verdadero en el hub, v: lo que se ve} */
function pinta(C,h,foco){
  C.el.innerHTML=h;
  if(C.callado)return;
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var f=foco!==false&&C.el.querySelector("h1,h2");if(f){f.tabIndex=-1;f.focus({preventScroll:true})}
}
function inicio(C){
  var R=leer().r,h=dia(Date.now()),pen=pendientes(R,h),a=algoSig(R),emp=a.r.some(function(r){return R[a.id+"/"+r.id]});
  var tot=0,dom=0;DATOS.a.forEach(function(x){tot+=x.r.length;dom+=dominadas(x,R)});
  cola=null;C.v="inicio";
  var sig=pen.length?'<div class="al-sig"><small>Te toca hoy</small><h2>Repasar '+pl(pen.length,"ruta","rutas")+'</h2><div class="d">'+mini(A[pen[0][0]],R,h)+'</div><button type="button" class="al-b p" data-al-ir="repaso">Empezar repaso</button></div>':
    '<div class="al-sig"><small>'+(emp?"Sigue donde te quedaste":dom===tot?"Todo el mapa dominado":"Empieza por aquí")+"</small><h2>"+tx(a.n)+'</h2><div class="d">'+mini(a,R,h)+'</div><button type="button" class="al-b p" data-al-ir="'+a.id+"~"+rutaSig(a,R).id+'">Recorrer una ruta</button></div>';
  var es=DATOS.e.map(function(e){
    var L=DATOS.a.filter(function(x){return x.e===e[0]}),n=0,d=0,ab=C.esp===e[0];
    L.forEach(function(x){n+=x.r.length;d+=dominadas(x,R)});
    return '<li class="al-es'+(d?" on":"")+(d===n?" todo":"")+'"><i class="pt" style="--v:'+Math.round(100*d/n)+'%"></i><button type="button" class="al-eb" data-al-esp="'+e[0]+'" aria-expanded="'+ab+'"><strong>'+tx(e[1])+'</strong><span class="n">'+d+" de "+n+'</span><span class="tr">'+
      L.map(function(x){return "<span>"+mini(x,R,h)+"</span>"}).join("")+"</span></button>"+
      '<ul class="al-al"'+(ab?"":" hidden")+">"+L.map(function(x){return '<li><button type="button" data-al-ir="'+x.id+'"><span class="d">'+mini(x,R,h)+"</span><span><strong>"+tx(x.n)+"</strong><small>"+dominadas(x,R)+" de "+pl(x.r.length,"ruta","rutas")+"</small></span></button></li>"}).join("")+"</ul></li>"}).join("");
  pinta(C,'<h1 class="al-h1">Mapa de rutas</h1><p class="al-sub">Cada ruta es un paciente. Se ilumina cuando la recorres sin fallar.</p>'+sig+
    '<ul class="al-ln">'+es+"</ul>"+'<p class="al-ley"><span><i class="ok"></i>Dominada</span><span><i class="rep"></i>Toca repasar</span><span><i class="mal"></i>Fallada</span><span><i></i>Sin recorrer</span></p>');
}
function ficha(C,a){
  var x=leer(),R=x.r,h=dia(Date.now()),d=dominadas(a,R),m=x.m[a.id];C.v="ficha";cola=null;
  var L=a.r.map(function(r,i){var e=R[a.id+"/"+r.id],s=estado(e,h);
    return '<li><button type="button" class="al-ru" data-al-ir="'+a.id+"~"+r.id+'"><i class="'+s+'"></i><span>'+(e?tx(r.n)+'<span class="al-sr">, '+({ok:"dominada",rep:"toca repasar",mal:"fallada"}[s])+"</span>":"Paciente "+(i+1)+", sin recorrer")+"</span></button></li>"}).join("");
  var g=a.g.length?'<details class="al-de"><summary>En tus guías</summary><ul>'+a.g.map(function(g,i){return "<li>"+(C.hub?'<button type="button" class="al-ru" data-al-guia="'+i+'">'+tx(g[2])+"</button>":tx(g[2]))+"</li>"}).join("")+"</ul></details>":"";
  pinta(C,'<h1 class="al-h1">'+tx(a.n)+'</h1><p class="al-sub">'+(d===a.r.length?"Dominas todas sus rutas.":"Dominas "+d+" de "+a.r.length+" rutas.")+(m?" Lo reconstruiste con "+m.p+" % de acierto.":"")+'</p><div class="al-gr">'+mini(a,R,h)+"</div>"+
    '<div class="al-acc"><button type="button" class="al-b p" data-al-ir="'+a.id+"~"+rutaSig(a,R).id+'">Recorrer una ruta</button><button type="button" class="al-b" data-al-ir="'+a.id+'~mapa">Ver mapa completo</button><button type="button" class="al-b" data-al-ir="'+a.id+'~tapar">Taparlo y reconstruirlo</button></div>'+
    '<details class="al-de"><summary>Rutas</summary><ul>'+L+"</ul></details>"+
    '<details class="al-de"><summary>En tu examen</summary><ul>'+["ENARM","MIR","USMLE"].map(function(e){return "<li><b>"+e+"</b>"+tx(a.x[e])+"</li>"}).join("")+"</ul></details>"+g+fuentes(a));
}
function fuentes(a){return '<details class="al-de"><summary>Fuentes</summary><ul>'+a.f.map(function(f){var q=DATOS.f[f];return '<li><a href="'+esc(q[1])+'" target="_blank" rel="noopener noreferrer">'+tx(q[0])+"</a></li>"}).join("")+"</ul></details>"}

/* ---------- recorrer una ruta ---------- */
function recorrer(C,a,r){
  C.v="ruta";C.J={a:a,r:r,P:camino(a,r),i:0,mal:{},hecho:false};pregunta(C);
}
function avance(J,fin){
  var h="";for(var i=0;i<=J.i;i++)h+=(i?"<s></s>":"")+'<i class="'+(i===J.i&&!fin?"a":J.mal[J.P[i].id]!==undefined?"x":"")+'"></i>';
  return '<div class="al-av">'+h+"<span>Paso "+(J.i+1)+"</span></div>";
}
function pregunta(C){
  var J=C.J,p=J.P[J.i],n=p.n;J.hecho=false;
  J.op=n.t==="D"?n.b.map(function(b){return {t:b[1],ok:b[0]===p.rama,v:b[0]}}):mezcla([{t:n.l,ok:true}].concat(n.o.map(function(o){return {t:o[0],w:o[1],v:o[0]}})));
  pinta(C,avance(J)+'<p class="al-vi">'+tx(J.r.v)+'</p><div class="al-pa">'+(p.dato?'<p class="al-da">'+tx(p.dato)+"</p>":"")+"<small>"+(n.t==="D"?tx(n.l):"Tu conducta")+"</small><h2>"+tx(n.q)+"</h2>"+
    '<ul class="al-op">'+J.op.map(function(o,i){return '<li><button type="button" data-al-op="'+i+'"><span>'+tx(o.t)+"</span></button></li>"}).join("")+'</ul></div><div class="al-av2" role="status"></div>');
}
function responde(C,k){
  var J=C.J;if(!J||J.hecho)return;J.hecho=true;
  var p=J.P[J.i],n=p.n,o=J.op[k],ult=J.i===J.P.length-1;
  if(!o.ok)J.mal[p.id]=o.v;
  C.el.querySelectorAll("[data-al-op]").forEach(function(b,i){
    b.disabled=true;var li=b.parentNode;
    if(J.op[i].ok){li.className="ok";b.insertAdjacentHTML("beforeend","<em>"+(o.ok?"Correcto":"Era esta")+"</em>")}
    else if(i===k){li.className="x";b.insertAdjacentHTML("beforeend","<em>Tu respuesta</em>")}});
  C.el.querySelector(".al-av").outerHTML=avance(J,true);
  C.el.querySelector(".al-av2").innerHTML='<div class="al-re'+(o.ok?"":" x")+'"><h3>'+(o.ok?"Correcto":"Por ahí no va")+"</h3>"+(o.w?"<p>"+tx(o.w)+"</p>":"")+"<p>"+tx(n.w)+'</p><div class="al-ko"><b>Corte exacto</b>'+tx(n.k)+"</div></div>"+
    '<div class="al-pie"><button type="button" class="al-b p w" data-al-seg>'+(ult?"Ver mi ruta en el mapa":"Seguir")+"</button></div>";
  if(ult)termina(C);
  var s=C.el.querySelector("[data-al-seg]"),caja=C.el.parentNode,re=C.el.querySelector(".al-re");
  s.focus({preventScroll:true});
  /* deja a la vista la explicación sin perder la respuesta elegida */
  var baja=re.getBoundingClientRect().bottom+90-caja.getBoundingClientRect().bottom;
  if(baja>0)caja.scrollBy({top:baja,behavior:quieto()?"auto":"smooth"});
}
function quieto(){return document.documentElement.classList.contains("reduce-motion")||!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)}
function termina(C){
  var J=C.J,x=leer(),k=J.a.id+"/"+J.r.id;
  x.r[k]=califica(x.r[k],!Object.keys(J.mal).length,Date.now());J.guardado=guardar(x);avisa();
}
function avisa(){try{if(window.Paisaje&&Paisaje.refresh)Paisaje.refresh()}catch(e){}}
function final(C){
  var J=C.J,f=Object.keys(J.mal).length,x=leer(),sig;C.v="final";
  if(cola){cola=cola.filter(function(q){return q[0]!==J.a.id||q[1]!==J.r.id});
    sig=cola.length?'<button type="button" class="al-b p" data-al-cola>Siguiente ('+(cola.length===1?"queda 1":"quedan "+cola.length)+")</button>":'<button type="button" class="al-b p" data-al-ir="">Terminar repaso</button>'}
  else{var r=rutaSig(J.a,x.r,J.r.id),nueva=!x.r[J.a.id+"/"+r.id];
    sig=nueva||f?'<button type="button" class="al-b p" data-al-ir="'+J.a.id+"~"+(nueva?r.id:J.r.id)+'">'+(nueva?"Siguiente paciente":"Repetir esta ruta")+"</button>":'<button type="button" class="al-b p" data-al-ir="">Volver al mapa</button>'}
  pinta(C,'<h1 class="al-h1">'+tx(J.r.n)+'</h1><p class="al-sub">'+(f?pl(f,"fallo","fallos")+" en "+J.P.length+" pasos. Te la vuelvo a poner mañana.":"Sin fallos. Esta ruta ya está iluminada.")+"</p>"+
    (J.guardado===false?'<p class="al-err" role="alert">No se pudo guardar tu avance: este aparato no tiene espacio.</p>':"")+
    mapa(J.a,{pasos:J.P,mal:J.mal})+
    '<div class="al-acc">'+sig+'<button type="button" class="al-b" data-al-ir="'+J.a.id+'~mapa">Ver mapa completo</button><button type="button" class="al-b" data-al-ir="'+J.a.id+'~tapar">Taparlo y reconstruirlo</button></div>'+fuentes(J.a));
}
function repaso(C){
  if(!cola)cola=pendientes(leer().r,dia(Date.now()));
  if(!cola.length){cola=null;C.v="vacio";pinta(C,'<h1 class="al-h1">Nada por repasar hoy</h1><p class="al-sub">Las rutas que falles vuelven aquí al día siguiente.</p><div class="al-acc"><button type="button" class="al-b p" data-al-ir="">Ver el mapa de rutas</button></div>');return}
  var q=cola[0],a=A[q[0]];recorrer(C,a,a.r.filter(function(r){return r.id===q[1]})[0]);
}

/* ---------- ver entero y reconstruir ---------- */
function entero(C,a){
  C.v="mapa";cola=null;C.a=a;C.T=null;
  pinta(C,'<h1 class="al-h1">'+tx(a.n)+'</h1><p class="al-sub">Toca un paso para ver su porqué y su corte.</p>'+mapa(a)+'<div class="al-acc"><button type="button" class="al-b p" data-al-ir="'+a.id+'~tapar">Taparlo y reconstruirlo</button></div>'+fuentes(a));
}
function tapado(C,a){
  C.v="tapar";cola=null;C.a=a;var t={};Object.keys(a.p).forEach(function(i){t[i]=1});
  C.T={tapa:t,mal:{},n:Object.keys(t).length};pintaTapa(C,true);
}
function pintaTapa(C,ini){
  var a=C.a,T=C.T,f=Object.keys(T.tapa).length,s=C.el.parentNode,y=s?s.scrollTop:0,e=Object.keys(T.mal).length,p=Math.round(100*(T.n-e)/T.n);
  if(!f&&!T.fin){T.fin=true;var x=leer();x.m[a.id]={u:Date.now(),p:p};T.guardado=guardar(x)}
  pinta(C,'<h1 class="al-h1">'+(f?"Reconstruye el mapa":"Mapa reconstruido")+'</h1><p class="al-sub" role="status">'+(f?"Toca un paso tapado y elige qué va ahí. "+(f<T.n?"Faltan "+f+".":""):(T.n-e)+" de "+T.n+" pasos a la primera. En rojo, los que fallaste.")+"</p>"+
    (T.guardado===false?'<p class="al-err" role="alert">No se pudo guardar tu avance: este aparato no tiene espacio.</p>':"")+
    mapa(a,{tapa:T.tapa,mal:T.mal})+'<div class="al-acc">'+(f?"":'<button type="button" class="al-b p" data-al-ir="'+a.id+'">Listo</button><button type="button" class="al-b" data-al-otra>Reconstruir otra vez</button>')+"</div>",ini||!f);
  if(!ini&&f&&s)s.scrollTop=y;
}
function hoja(C,i){
  var a=C.a,T=C.T,n=a.p[i],otros=mezcla(Object.keys(a.p).filter(function(j){return j!==i&&a.p[j].t===n.t}));
  /* primero los que siguen tapados, para que no se resuelva por descarte */
  otros.sort(function(p,q){return (T.tapa[q]||0)-(T.tapa[p]||0)});
  var op=[n.l];otros.forEach(function(j){if(op.length<4&&op.indexOf(a.p[j].l)<0)op.push(a.p[j].l)});
  op=mezcla(op);
  var H=document.createElement("div");H.className="alg al-ho";H.setAttribute("role","dialog");H.setAttribute("aria-modal","true");H.setAttribute("aria-label","Elige el paso");
  H.innerHTML='<div><h2 tabindex="-1">'+(n.t==="D"?"¿Qué se pregunta en este punto?":"¿Qué se hace en este punto?")+"</h2>"+op.map(function(o,k){return '<button type="button" class="al-b w" data-k="'+k+'">'+tx(o)+"</button>"}).join("")+'<button type="button" class="al-b w" data-k="x" style="border-color:transparent;background:none">Cancelar</button></div>';
  function cierra(){document.removeEventListener("keydown",tecla,true);H.remove();C.hoja=null;var b=C.el.querySelector('[data-al-nodo="'+i+'"]');if(b)b.focus({preventScroll:true})}
  function tecla(e){
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();cierra();return}
    if(e.key!=="Tab")return;
    var v=H.querySelectorAll("button"),p=v[0],u=v[v.length-1];
    if(e.shiftKey&&(document.activeElement===p||document.activeElement===H.querySelector("h2"))){e.preventDefault();u.focus()}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()}}
  H.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b){if(e.target===H)cierra();return}
    if(b.dataset.k==="x"){cierra();return}
    if(op[b.dataset.k]===n.l){delete T.tapa[i];pintaTapa(C);cierra()}
    else{T.mal[i]=op[b.dataset.k];b.className="al-b w x";b.disabled=true}});
  document.addEventListener("keydown",tecla,true);C.hoja=cierra;
  document.body.appendChild(H);H.querySelector("h2").focus();
}

/* ---------- navegación ---------- */
function muestra(C,ruta){
  if(C.hoja)C.hoja();cola=null;
  var p=ruta.split("~"),a=A[p[0]],r=a&&a.r.filter(function(x){return x.id===p[1]})[0];
  C.pos=ruta;
  if(ruta==="repaso")repaso(C);
  else if(r)recorrer(C,a,r);
  else if(a&&p[1]==="mapa")entero(C,a);
  else if(a&&p[1]==="tapar")tapado(C,a);
  else if(a)ficha(C,a);
  else inicio(C);
}
function atras(C){
  if(C.v==="inicio"||C.pos===C.tope||(C.cierra&&C.pos===C.cierra))return C.salir();
  var p=C.pos.split("~");C.ir(p.length>1?p[0]:"");
}
function escucha(C,caja){
  caja.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b||!caja.contains(b))return;var d=b.dataset;
    if(d.alIr!==undefined){if(d.alIr===C.pos)muestra(C,d.alIr);else C.ir(d.alIr)}
    else if(d.alOp!==undefined)responde(C,+d.alOp);
    else if(d.alSeg!==undefined){if(C.J.i===C.J.P.length-1)final(C);else{C.J.i++;pregunta(C)}}
    else if(d.alCola!==undefined)repaso(C);
    else if(d.alOtra!==undefined)tapado(C,C.a);
    else if(d.alEsp!==undefined){
      var ab=b.getAttribute("aria-expanded")==="true";C.esp=ab?null:d.alEsp;
      caja.querySelectorAll("[data-al-esp]").forEach(function(o){var s=o.dataset.alEsp===C.esp;o.setAttribute("aria-expanded",s);o.nextElementSibling.hidden=!s});
      if(!ab){var s=C.el.parentNode,t=b.getBoundingClientRect().top-s.getBoundingClientRect().top;if(t<0||t>s.clientHeight*.6)s.scrollBy({top:t-20,behavior:quieto()?"auto":"smooth"})}}
    else if(d.alNodo!==undefined){
      var a=C.v==="final"?C.J.a:C.a;
      if(C.v==="tapar"&&C.T.tapa[d.alNodo]){hoja(C,d.alNodo);return}
      var x=b.nextElementSibling;if(x)x.remove();else b.insertAdjacentHTML("afterend",detalle(a.p[d.alNodo]));
      b.setAttribute("aria-expanded",!x)}
    else if(d.alGuia!==undefined)guia(A[C.pos.split("~")[0]].g[+d.alGuia]);
  });
}
/* abre el subtema en la guía; G y guideFile son del hub */
function guia(g){
  var x=null;try{x=G.filter(function(y){return guideFile(y)===g[0]})[0]}catch(e){}
  if(!x)return;
  if(window.Paisaje&&Paisaje.abrir)Paisaje.abrir({h:"guia-"+x.id,k:g[1],c:g[2]});else location.hash="guia-"+x.id;
}

/* ---------- en el hub ---------- */
function montaHub(){
  if(!document.getElementById("grBtn"))return null;
  document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="algoritmos" hidden role="dialog" aria-modal="true" aria-labelledby="alTtl"><div class="vbar gut"><a class="vbtn" href="#" id="alBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Volver</span></a><div class="ttl" id="alTtl">'+ICO+'Algoritmos</div></div><div class="cal-body gut alg" style="background:var(--p)"><div class="al-in" id="alIn"></div></div></div>');
  var el=document.getElementById("algoritmos");
  var C={el:document.getElementById("alIn"),hub:true,caja:el,
    ir:function(r){location.hash="algoritmos"+(r?"~"+r:"")},
    salir:function(){location.hash=""}};
  escucha(C,el);
  document.getElementById("alBack").addEventListener("click",function(e){e.preventDefault();atras(C)});
  return C;
}
function ruta(){
  if(!HUB)return;
  var h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
  if(!/^algoritmos(~|$)/.test(h)){
    if(!HUB.caja.hidden){if(HUB.hoja)HUB.hoja();HUB.caja.hidden=true;document.documentElement.style.overflow="";document.title=TITULO;avisa();if(HUB.prev&&HUB.prev.focus)HUB.prev.focus({preventScroll:true})}
    return}
  if(HUB.caja.hidden){HUB.prev=document.activeElement;HUB.caja.hidden=false;document.documentElement.style.overflow="hidden"}
  var r=h.slice(11),a=A[r.split("~")[0]];
  document.title=(a?a.n+" · ":"")+"Algoritmos · "+TITULO;
  muestra(HUB,r);
}

/* ---------- sobre una guía ---------- */
/* vista==='mapa': abre directo el mapa completo; desde ahí «Volver» y Escape cierran la ventana */
function modal(id,vista){
  var a=A[id];if(!a)return false;
  var mapa=vista==="mapa"?id+"~mapa":"";
  if(!MOD){
    var o=document.createElement("div");o.className="alg al-ov";o.hidden=true;o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Algoritmo");
    o.innerHTML='<div class="al-bar"><button type="button" data-al-atras>Volver</button><b></b><button type="button" data-al-x aria-label="Cerrar">✕</button></div><div class="al-cu"><div class="al-in"></div></div>';
    document.body.appendChild(o);
    MOD={el:o.querySelector(".al-in"),caja:o,hub:false,salir:cierra,ir:function(r){muestra(MOD,r||MOD.tope);barra()}};
    escucha(MOD,o);
    o.querySelector("[data-al-x]").addEventListener("click",cierra);
    o.querySelector("[data-al-atras]").addEventListener("click",function(){atras(MOD)});
  }
  if(MOD.caja.hidden)MOD.prev=document.activeElement;
  MOD.tope=id;MOD.cierra=mapa;MOD.caja.hidden=false;MOD.caja.querySelector(".al-bar b").textContent=a.n;
  MOD.of=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
  MOD.ir(mapa||id);return true;
}
function barra(){MOD.caja.querySelector("[data-al-atras]").hidden=MOD.pos===MOD.tope}
function cierra(){
  if(!MOD||MOD.caja.hidden)return;if(MOD.hoja)MOD.hoja();
  MOD.caja.hidden=true;document.documentElement.style.overflow=MOD.of||"";
  if(MOD.prev&&MOD.prev.focus)MOD.prev.focus({preventScroll:true});
}

document.addEventListener("keydown",function(e){
  if(e.key!=="Escape"||e.defaultPrevented)return;
  if(MOD&&!MOD.caja.hidden){e.preventDefault();atras(MOD)}
  else if(HUB&&!HUB.caja.hidden){e.preventDefault();atras(HUB)}
});
addEventListener("hashchange",ruta);
addEventListener("popstate",ruta);
/* avance que llega del otro aparato o de una guía: se vuelve a pintar solo si no interrumpe */
addEventListener("storage",function(e){if(e.key===CLAVE&&HUB&&!HUB.caja.hidden&&(HUB.v==="inicio"||HUB.v==="ficha")){HUB.callado=true;muestra(HUB,HUB.pos);HUB.callado=false}});
window.Algo={modal:modal,cerrar:cierra,califica:califica,camino:camino,pendientes:pendientes,datos:DATOS};
function arranca(){
  var s=document.createElement("style");s.id="algCss";s.textContent=CSS;document.head.appendChild(s);
  HUB=montaHub();ruta();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arranca);else arranca();
})();
