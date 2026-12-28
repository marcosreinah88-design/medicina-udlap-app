/* Pantallas de la guardia en equipo. Mismo estilo que ../motor.src.js: función el(), texto siempre con textContent,
   un solo listener delegado por data-ge-a. Expone globalThis.GuardiaEquipo = {monta, mandar, resumen}.
   Depende de GuardiaDatos (datos.src.js) y, para el código QR, de GuardiaQR (qr.min.js). Sin innerHTML. */
(function(){
"use strict";
if(window.GuardiaEquipo)return;

var CLAVE="guardia-equipo",URL_DEF="https://guardia-equipo.vercel.app",NS="http://www.w3.org/2000/svg";
var TABS=[["pendientes","Pendientes"],["entrega","Entrega"],["equipo","Marcador"]];
var FILTROS=[["todos","Todos"],["mios","Míos"],["libres","Libres"],["falta","Falta resultado"]];
var CUADRO=["Sin hacer","Falta resultado","Listo"];
var ESTADOS=[["estable","Estable"],["vigilar","Vigilar"],["grave","Grave"]];
var MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var PIE="Usa solo el número de cama. No escribas nombres ni expedientes.";

var G=null;                       /* {yo:{id,n}, sec, e, sucio, ult, st} */
var SINC=null,ARR=false,OP={},URL=URL_DEF,CAJA=null,ROOT=null;
var LIS=[],TICK=null,BORR={},DET={},MSG="",ANUNC="",PREV=null,FOCO="",ASEG=false,OCUP=false,PEND=false;
var T_OC=null,T_AV=null,T_AN=null,T_ED={};
var UI={tab:"pendientes",filtro:"todos",nuevoU:false,edita:"",menu:"",conf:"",aviso:"",invita:false,cierraYo:false,uniendo:false,cerrando:"",sube:false,terminando:false,pico:""};
var COLORES=["#00573c","#9a3f0c","#1f4e79","#6b3a7d","#725600","#0b626b","#8c2f4b","#475a52"];

/* ---------- utilidades ---------- */
function el(tag,attrs,kids){
  var e=document.createElement(tag),k;
  for(k in attrs||{}){var v=attrs[k];if(v===undefined||v===null||v===false)continue;
    if(k==="cls")e.className=v;else e.setAttribute(k,v===true?"":String(v))}
  (kids||[]).forEach(function(c){if(c===null||c===undefined||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c)});
  return e;
}
function txt(v){return v==null?"":String(v)}
/* texto escrito por personas (cama, tarea, resultado, nombres): el traductor no lo toca */
function sv(tag,at,kids){
  var n=document.createElementNS(NS,tag),k;
  for(k in at||{})n.setAttribute(k,at[k]);
  (kids||[]).forEach(function(c){n.appendChild(c)});
  return n;
}
/* íconos propios, trazo de 2 px en cuadro de 24 */
var ICO={
  mas:"M12 5v14M5 12h14",
  izq:"M15 5l-7 7 7 7",der:"M9 5l7 7-7 7",equis:"M6 6l12 12M18 6 6 18",
  sube2:"M5 14l7-7 7 7",baja2:"M5 10l7 7 7-7",clip:"M12 16V4M7 9l5-5 5 5M5 16v4h14v-4",carp:"M3 6h7l2 2h9v11H3z",
  mvp:"M8 4h8v5a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4v3h-4z",
  cafe:"M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3",
  codigo:"M5 19h14M7 19v-6a5 5 0 0 1 10 0v6M12 2v3M3.5 6l2 2M20.5 6l-2 2",
  reloj:"M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M10 2h4",
  buho:"M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z",
  rayo:"M13 2 5 14h6l-1 8 8-12h-6z",
  nota:"M6 3h9l4 4v14H6zM9 12h6M9 16h6M14 3v5h5",
  dedo:"M9 21h7a3 3 0 0 0 3-3v-5a2 2 0 0 0-2-2h-5V5a2 2 0 0 0-4 0v9l-2-2a1.800 1.800 0 0 0-2.500 2.500z"
};
function ico(k){return sv("svg",{viewBox:"0 0 24 24","class":"ge-ico","aria-hidden":"true"},[sv("path",{d:ICO[k]})])}
/* un color por persona; si dos coinciden, la segunda toma el siguiente libre */
var COL=Object.create(null);
function reparte(ids){
  var usados={},n=COLORES.length;COL=Object.create(null);
  ids.slice().sort().forEach(function(id){
    var h=0,i;for(i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;
    h=h%n;for(i=0;i<n&&usados[h];i++)h=(h+1)%n;
    usados[h]=true;COL[id]=COLORES[h];
  });
}
function colorDe(id){return COL[id]||COLORES[0]}
function iniciales(n){
  var ps=txt(n).trim().split(/\s+/).filter(Boolean),a=Array.from(ps[0]||"?");
  return (ps.length>1?a[0]+Array.from(ps[1])[0]:a.slice(0,2).join("")).toLocaleUpperCase("es");
}
function avatar(id,n,cls){
  return el("span",{cls:"ge-ava"+(cls?" "+cls:""),style:"background:"+colorDe(id),"aria-hidden":"true","data-no-i18n":true},[iniciales(n)]);
}
function suelto(v){return el("span",{"data-no-i18n":true},[txt(v)])}
function dd2(n){return (n<10?"0":"")+n}
function hasOwn(o,k){return !!o&&Object.prototype.hasOwnProperty.call(o,k)}
function cuenta(n,uno,varios){return n+" "+(n===1?uno:varios)}
function clonar(x){return x?JSON.parse(JSON.stringify(x)):null}
function vale(x,k){return x&&x[k]?x[k][0]:undefined}
function autorDe(x,k){return x&&x[k]?x[k][2]:""}
function est(){return SINC?SINC.estado:(G?G.st:null)}
function tareas(e){return e&&e.t&&window.GuardiaDatos?GuardiaDatos.lista(e):[]}
function buscaT(id){var ts=tareas(est());for(var i=0;i<ts.length;i++)if(ts[i].id===id)return ts[i];return null}
function ficha(e,k){return e&&e.c&&hasOwn(e.c,k)&&e.c[k]?e.c[k]:{}}
function fv(f,c){return f&&f[c]?f[c][0]:""}
function leer(){try{var x=JSON.parse(localStorage.getItem(CLAVE));if(x&&typeof x==="object")return x}catch(e){}return {}}
function persiste(){
  try{localStorage.setItem(CLAVE,JSON.stringify({v:1,yo:G.yo,sec:G.sec||"",e:G.e||"",sucio:!!G.sucio,ult:G.ult||0,st:G.st||null,res:G.res||null}))}catch(e){}
}
function aleat(){
  var a=new Uint8Array(8),s="",i,ab="abcdefghijklmnopqrstuvwxyz0123456789";
  crypto.getRandomValues(a);for(i=0;i<8;i++)s+=ab.charAt(a[i]%36);return s;
}
/* carga el almacén una sola vez; crea el id del aparato si falta */
function carga(){
  if(G)return G;
  var x=leer(),yo=null;
  if(x.yo&&typeof x.yo.id==="string"&&/^[a-z0-9]{4,16}$/.test(x.yo.id))yo={id:x.yo.id,n:typeof x.yo.n==="string"?x.yo.n.slice(0,24):""};
  if(!yo)yo={id:aleat(),n:""};
  G={yo:yo,sec:"",e:typeof x.e==="string"?x.e:"",sucio:!!x.sucio,ult:typeof x.ult==="number"?x.ult:0,st:null,res:null};
  var fin=x.res&&window.GuardiaDatos?GuardiaDatos.marcadorLimpio(x.res.m):null;
  if(fin&&Date.now()-x.res.t<7*86400000)G.res={m:fin,t:x.res.t};
  if(typeof x.sec==="string"&&/^[A-Za-z0-9_-]{22}$/.test(x.sec)&&x.st&&typeof x.st==="object"){G.sec=x.sec;G.st=x.st}
  persiste();
  return G;
}
function nombreDe(id,e){
  e=e||est();
  if(id&&e&&e.p&&e.p[id]&&e.p[id].n&&e.p[id].n[0])return e.p[id].n[0];
  if(id&&G&&id===G.yo.id)return G.yo.n||"Tú";
  return id?"Alguien":"";
}
function personas(e){
  var out=[],ids={};
  if(e&&e.p)Object.keys(e.p).forEach(function(id){
    var n=e.p[id]&&e.p[id].n&&e.p[id].n[0];
    if(n){ids[id]=true;out.push({id:id,n:String(n)})}
  });
  if(G&&!ids[G.yo.id])out.push({id:G.yo.id,n:G.yo.n||"Tú"});
  out.sort(function(a,b){return a.n.localeCompare(b.n,"es")});
  return out;
}
function opcionesPersonas(){return [["","Sin asignar"]].concat(personas(est()).map(function(p){return [p.id,p.n]}))}
function fechaCorta(){var d=new Date();return d.getDate()+" "+MESES[d.getMonth()]}
/* atrasada: ya pasó la hora de la tarea */
function atrasada(t){
  var v=t.x||t.s?0:GuardiaDatos.vence(t);
  return !!v&&Date.now()>v;
}
function duracion(ms){
  var m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);
  return h?h+" h"+(m%60?" "+(m%60)+" min":""):m+" min";
}
function enFiltro(t){
  if(UI.filtro==="mios")return t.a===G.yo.id;
  if(UI.filtro==="libres")return !t.a;
  if(UI.filtro==="falta")return !t.x&&!!t.s;
  return true;
}
function estadoTexto(){
  if(!SINC)return "";
  var i=SINC.info()||{};
  if(i.estatus==="sin-red")return "Sin conexión, se guarda aquí";
  if(i.estatus==="llena")return "Se llenó el límite gratis por ahora: sigue en este aparato, comparte la lista por WhatsApp";
  if(i.estatus==="muy-grande")return "La lista ya es muy larga. Termina esta guardia y empieza otra";
  if(i.estatus==="no-existe")return "No está en el servidor";
  if(i.sucio)return "Guardando…";
  if(!i.ultimo)return UI.uniendo?"Entrando…":"Conectando…";
  var mins=Math.floor((Date.now()-i.ultimo)/60000);
  return "Al día"+(mins>=1?" · hace "+mins+" min":"");
}
function enlace(){return URL+"/#g="+G.sec}

/* ---------- borradores y foco ---------- */
function porClave(k){
  var ns=ROOT?ROOT.querySelectorAll("[data-ge-k]"):[];
  for(var i=0;i<ns.length;i++)if(ns[i].getAttribute("data-ge-k")===k)return ns[i];
  return null;
}
function valor(k){
  var n=porClave(k);
  if(n)return n.value;
  return hasOwn(BORR,k)?BORR[k]:"";
}
function limpiaEd(){
  Object.keys(BORR).forEach(function(k){if(k.indexOf("ed-")===0)delete BORR[k]});
  UI.conf="";
}
function firma(n){
  if(!n||!n.getAttribute)return "";
  var k=n.getAttribute("data-ge-k");if(k)return "k:"+k;
  var a=n.getAttribute("data-ge-a");
  if(a)return "a:"+a+"|"+(n.getAttribute("data-ge-x")||"")+"|"+(n.getAttribute("data-ge-v")||"");
  return "";
}
function campo(etq,clave,def,max,ph,tipo){
  var v=hasOwn(BORR,clave)?BORR[clave]:def;
  var inp=el("input",{type:tipo||"text",maxlength:max,placeholder:ph,"data-ge-k":clave,autocomplete:"off",cls:"gd-busca"});
  inp.value=txt(v);
  return el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},[etq]),inp]);
}
function selectCampo(etq,clave,ops,def){
  var s=el("select",{cls:"gd-busca","data-ge-k":clave,"data-no-i18n":true});
  ops.forEach(function(o){s.appendChild(el("option",{value:o[0]},[o[1]]))});
  s.value=hasOwn(BORR,clave)?BORR[clave]:def;
  return el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},[etq]),s]);
}

/* ---------- acciones sobre el estado (un solo punto de escritura) ---------- */
function cambia(fn){if(SINC)SINC.cambia(fn)}
function showMsg(t){MSG=t;pinta()}
function setA(id,v){UI.menu="";cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"a"],v)});pinta()}
function toma(id){
  var t=buscaT(id);if(!t)return;
  if(!t.a)setA(id,G.yo.id);
  else if(t.a===G.yo.id)setA(id,"");
  else{UI.menu=UI.menu===id?"":id;pinta()}
}
function pone(id,n){cambia(function(e){GuardiaDatos.ponCuadro(e,G.yo.id,id,n)})}
/* cada toque llena más el cuadro: vacío, mitad (ya se mandó), lleno (listo); lleno, se vacía */
function cuadroSig(id,n){
  var t=buscaT(id);if(!t)return;
  if(n==null)n=(GuardiaDatos.cuadro(t)+1)%3;
  if(!n){UI.aviso="";clearTimeout(T_AV);pone(id,0);pinta();return}
  UI.aviso=id;UI.menu="";UI.edita="";limpiaEd();armaAviso();
  pone(id,n);pinta();
}
/* el aviso «Hecho. ¿Resultado?» se quita solo a los 12 s, salvo que se esté escribiendo */
function armaAviso(){
  clearTimeout(T_AV);
  T_AV=setTimeout(function(){
    T_AV=null;if(!UI.aviso)return;
    var a=document.activeElement,k="res-"+UI.aviso;
    if((a&&a.getAttribute&&a.getAttribute("data-ge-k")===k)||BORR[k]){armaAviso();return}
    UI.aviso="";pinta();
  },12000);
}
function resultado(id){
  var k="res-"+id,r=valor(k).trim().slice(0,160);
  delete BORR[k];UI.aviso="";clearTimeout(T_AV);
  if(r)cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"r"],r)});
  pinta();
}
/* regresa un paso: de lleno a como estaba, de mitad a vacío */
function deshace(id){
  var t=buscaT(id);
  delete BORR["res-"+id];UI.aviso="";clearTimeout(T_AV);
  if(t)pone(id,t.x&&t.s?1:0);
  pinta();
}
function abreEdita(id){
  if(UI.edita===id){UI.edita="";limpiaEd();pinta();return}
  var t=buscaT(id);if(!t)return;
  limpiaEd();UI.edita=id;UI.menu="";
  BORR["ed-c-"+id]=t.c||"";BORR["ed-q-"+id]=t.q||"";BORR["ed-h-"+id]=t.h||"";
  BORR["ed-u-"+id]=t.u?"1":"0";BORR["ed-a-"+id]=t.a||"";BORR["ed-r-"+id]=t.r||"";BORR["ed-s-"+id]=String(GuardiaDatos.cuadro(t));
  pinta();
}
function guardaEdita(id){
  var t=buscaT(id);if(!t)return;
  var q=valor("ed-q-"+id).trim().slice(0,160);
  if(!q){showMsg("Escribe qué hay que hacer.");return}
  var nv={c:valor("ed-c-"+id).trim().slice(0,14),q:q,h:valor("ed-h-"+id),a:valor("ed-a-"+id),
    u:BORR["ed-u-"+id]==="1"?1:0,r:valor("ed-r-"+id).trim().slice(0,160)};
  var cs=[];
  if(nv.c!==(t.c||""))cs.push(["c",nv.c]);
  if(nv.q!==(t.q||""))cs.push(["q",nv.q]);
  if(nv.h!==(t.h||""))cs.push(["h",nv.h]);
  if(nv.a!==(t.a||""))cs.push(["a",nv.a]);
  if(nv.u!==(t.u?1:0))cs.push(["u",nv.u]);
  var cu=+BORR["ed-s-"+id];
  if(cu===2&&nv.r!==(t.r||""))cs.push(["r",nv.r]);
  limpiaEd();UI.edita="";
  if(cs.length)cambia(function(e){cs.forEach(function(p){GuardiaDatos.pon(e,G.yo.id,["t",id,p[0]],p[1])})});
  if(cu!==GuardiaDatos.cuadro(t))pone(id,cu);
  pinta();
}
function borraTarea(id){
  limpiaEd();UI.edita="";
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"b"],1)});
  pinta();
}
function agregar(){
  var c=valor("nuevo-c").trim().slice(0,14),q=valor("nuevo-q").trim().slice(0,160),h=valor("nuevo-h"),a=valor("nuevo-a"),u=UI.nuevoU?1:0;
  if(!q){FOCO="k:nuevo-q";showMsg("Escribe qué hay que hacer.");return}
  delete BORR["nuevo-q"];delete BORR["nuevo-h"];BORR["nuevo-a"]="";BORR["nuevo-c"]=c;
  UI.nuevoU=false;MSG="";FOCO="k:nuevo-q";
  try{cambia(function(e){GuardiaDatos.tarea(e,G.yo.id,{c:c,q:q,h:h,u:u,a:a,m:""})})}
  catch(x){BORR["nuevo-q"]=q;MSG="La lista está llena. Borra pendientes que ya no sirvan."}
  pinta();
}
function estadoCama(k,v){
  var f=fv(ficha(est(),k),"g"),nuevo=f===v?"":v;
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["c",k,"g"],nuevo)});
  pinta();
}
/* guarda «Resumen» o «Qué vigilar»: al salir del campo, o 800 ms sin escribir */
function guardaCS(k,fin){
  clearTimeout(T_ED[k]);delete T_ED[k];
  var n=porClave(k),v=n?n.value:(hasOwn(BORR,k)?BORR[k]:null);
  if(v===null)return;
  var tipo=k.charAt(3)==="d"?"d":"v",cama=k.slice(5),val=v.trim().slice(0,200);
  var actual=fv(ficha(est(),cama),tipo);
  if(fin)delete BORR[k];
  if(val!==actual)cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["c",cama,tipo],val)});
  if(fin||val===actual)pinta();
}
function agregaCama(){
  var n=GuardiaDatos.normCama(valor("nueva-cama"));
  if(!n){showMsg("Escribe el número de cama.");return}
  var e=est();
  if(hasOwn(e&&e.c,n)){showMsg("Esa cama ya está en la lista.");return}
  delete BORR["nueva-cama"];
  cambia(function(x){GuardiaDatos.pon(x,G.yo.id,["c",n,"d"],"")});
  pinta();
}
function cambiaNombre(){
  var n=valor("yo-n").trim().slice(0,24);
  if(!n){showMsg("Escribe tu nombre o apodo.");return}
  G.yo.n=n;persiste();
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["p",G.yo.id,"n"],n)});
  showMsg("Nombre guardado.");
}
/* antes de cerrar se trae lo último de los demás, para que el marcador final cuente todo; sin red, cierra a los 8 s */
var T_FIN=null,FIN0=0;
function pideFin(){
  UI.terminando=true;FIN0=Date.now();
  clearTimeout(T_FIN);T_FIN=setTimeout(terminar,8000);
  SINC.ya();pinta();
}
function terminar(){
  clearTimeout(T_FIN);T_FIN=null;
  if(!UI.terminando)return;
  UI.terminando=false;
  if(!SINC||!G.sec)return;
  UI.cierraYo=true;
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["fin"],1)});
  pinta();
}
function copia(t,ok){
  var p=null;
  try{p=navigator.clipboard&&navigator.clipboard.writeText(t)}catch(e){p=null}
  if(p&&p.then)p.then(function(){showMsg(ok)},function(){copiaVieja(t,ok)});
  else copiaVieja(t,ok);
}
function copiaVieja(t,ok){
  var ta=document.createElement("textarea");
  ta.value=t;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.top="0";ta.style.opacity="0";
  document.body.appendChild(ta);ta.select();
  var r=false;try{r=document.execCommand("copy")}catch(e){}
  document.body.removeChild(ta);
  showMsg(r?ok:"No se pudo copiar. Selecciona el texto en «Ver texto».");
}
function comparte(d){if(navigator.share)navigator.share(d).catch(function(){})}

/* ---------- ciclo de la guardia ---------- */
/* creada en este aparato sin red: el servidor todavía no la conoce */
function sinEnviar(){return !G.e&&!!(G.st&&G.st.n&&G.st.n[0])}
function crea(nueva){
  if(SINC){try{SINC.para()}catch(e){}}
  ARR=false;
  /* con cambios sin enviar no se pasan e ni ult: con el mismo etag el servidor diría «igual» y no se mandarían */
  var con=!nueva&&G.sucio!==true&&typeof G.e==="string"&&G.e!=="";
  SINC=GuardiaDatos.sincro({
    url:URL+"/api/g",secreto:G.sec,estado:G.st,autor:G.yo.id,nueva:!!nueva,
    e:con?G.e:undefined,ultimo:con?G.ult:undefined,
    guarda:function(e2,meta){
      if(!G)return;
      G.st=e2;
      if(meta){if(typeof meta.e==="string")G.e=meta.e;if(typeof meta.sucio==="boolean")G.sucio=meta.sucio;if(typeof meta.ultimo==="number")G.ult=meta.ultimo}
      persiste();alGuardar(e2);
    },
    avisa:function(info){alAvisar(info||{})},
    fetch:function(u,o){return window.fetch(u,o)},
    ahora:function(){return Date.now()}
  });
}
function arranca(){
  if(!SINC)return;
  if(!ARR){SINC.arranca();ARR=true}
  SINC.visible(!!ROOT);
}
/* la persona debe estar en la lista de la guardia; se agrega una vez */
function asegura(){
  var e=est();
  if(ASEG||!SINC||!e||!e.n||!e.n[0])return;
  if(e.fin&&e.fin[0]===1)return;
  if(e.p&&e.p[G.yo.id])return;
  ASEG=true;
  try{SINC.cambia(function(x){GuardiaDatos.pon(x,G.yo.id,["p",G.yo.id,"n"],G.yo.n||"Sin nombre")})}finally{ASEG=false}
}
/* describe lo que hicieron otros: «Ana tomó: BH, cama 5» */
function cambios(a,b){
  var out=[],ta=(a&&a.t)||{},tb=(b&&b.t)||{};
  function desc(n){var q=vale(n,"q")||"",c=vale(n,"c");return q+(c?", cama "+c:"")}
  Object.keys(tb).forEach(function(id){
    var n=tb[id],p=ta[id];
    if(!n)return;
    var borN=vale(n,"b")===1,borP=!!p&&vale(p,"b")===1;
    if(borN){
      if(!borP&&autorDe(n,"b")!==G.yo.id)out.push(nombreDe(autorDe(n,"b"),b)+" borró: "+desc(p||n));
      return;
    }
    if(!p){if(autorDe(n,"q")!==G.yo.id)out.push(nombreDe(autorDe(n,"q"),b)+" agregó: "+desc(n));return}
    if(!vale(p,"x")&&vale(n,"x")===1&&autorDe(n,"x")!==G.yo.id)out.push(nombreDe(autorDe(n,"x"),b)+" marcó hecha: "+desc(n));
    else if(!vale(p,"s")&&vale(n,"s")===1&&vale(n,"x")!==1&&autorDe(n,"s")!==G.yo.id)out.push(nombreDe(autorDe(n,"s"),b)+" ya mandó: "+desc(n));
    if(txt(vale(p,"a"))!==txt(vale(n,"a"))&&autorDe(n,"a")!==G.yo.id){
      var v=vale(n,"a");
      out.push(v?nombreDe(autorDe(n,"a"),b)+" tomó: "+desc(n):nombreDe(autorDe(n,"a"),b)+" soltó: "+desc(n));
    }
  });
  return out;
}
/* marcador final: el que dejó quien terminó; si caducó sola, el de la última lista que vio este aparato */
var ULT=null;
function guardaRes(a,b){
  if(b&&b.z){ULT=b.z[0];return}
  if(tareas(a).length&&!tareas(b).length)ULT=GuardiaDatos.marcador(a);
}
function alGuardar(e2){
  if(!ROOT){guardaRes(PREV,e2);PREV=clonar(e2);return}
  guardaRes(PREV,e2);
  var msgs=cambios(PREV,e2);PREV=clonar(e2);
  if(msgs.length){
    ANUNC=msgs.slice(-2).join(". ")+".";
    clearTimeout(T_AN);T_AN=setTimeout(function(){T_AN=null;ANUNC="";pinta()},6000);
  }
  asegura();
  pinta();
}
function alAvisar(info){
  if(!G||!G.sec)return;
  /* al cerrar, el sincro manda antes el estado cerrado: se espera a que termine el envío */
  if(info.estatus==="cerrada"){
    var m=UI.cierraYo?"Terminaste la guardia. La lista se borró en todos los aparatos.":"Esta guardia ya terminó. La lista se borró de este aparato.";
    if(info.sucio){UI.cerrando=m;pinta();return}
    borraLocal(m,true);
    return;
  }
  if(UI.cerrando&&!info.sucio){var c=UI.cerrando;borraLocal(c,true);return}
  if(info.estatus==="no-existe"){
    borraLocal(UI.uniendo?"No encontré esa guardia. Revisa el link.":"Esa guardia ya no está en el servidor. Se borró de este aparato.");
    return;
  }
  if(info.estatus==="al-dia"&&info.ultimo)UI.uniendo=false;
  if(UI.terminando&&info.estatus==="al-dia"&&!info.sucio&&info.ultimo>FIN0){terminar();return}
  pinta();
}
/* quita la guardia de este aparato (no toca a los demás) */
function borraLocal(msg,conRes){
  if(!G)carga();
  var e=est();
  if(SINC){try{SINC.para()}catch(e){}}
  SINC=null;ARR=false;
  var fin=conRes?((e&&e.z&&e.z[0])||(tareas(e).length?GuardiaDatos.marcador(e):ULT)):null;
  fin=fin?GuardiaDatos.marcadorLimpio(fin):null;
  if(fin&&fin.total)G.res={m:fin,t:Date.now()};
  ULT=null;if(conRes)OP.secreto="";
  G.sec="";G.st=null;G.e="";G.sucio=false;G.ult=0;persiste();
  PREV=null;ANUNC="";MSG=msg||"";
  UI.edita="";UI.menu="";UI.aviso="";UI.invita=false;UI.uniendo=false;UI.conf="";UI.tab="pendientes";UI.cerrando="";UI.terminando=false;UI.pico="";clearTimeout(T_FIN);
  clearTimeout(T_AV);limpiaEd();
  pinta();
}
function caducada(){
  var e=est();
  if(e&&window.GuardiaDatos&&GuardiaDatos.caduca(e,Date.now()-86400000)){
    borraLocal("Esta guardia ya terminó. La lista se borró de este aparato.",true);
    return true;
  }
  return false;
}
function crearGuardia(){
  var nombre=valor("nombre-yo").trim().slice(0,24),gn=valor("nueva-nombre").trim().slice(0,40);
  if(!nombre){showMsg("Escribe tu nombre o apodo.");return}
  if(!gn){showMsg("Escribe el nombre de la guardia.");return}
  var sec=GuardiaDatos.nuevoSecreto(),st=GuardiaDatos.vacio(gn,G.yo.id,Date.now());
  GuardiaDatos.pon(st,G.yo.id,["p",G.yo.id,"n"],nombre);
  G.res=null;ULT=null;UI.pico="";G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=true;G.ult=0;
  MSG="";ANUNC="";UI.tab="pendientes";UI.uniendo=false;UI.cierraYo=false;PREV=null;
  persiste();
  crea(true);arranca();SINC.cambia(function(){});SINC.ya();
  pinta();
}
function unirEnlace(sec,nombre){
  /* nombre de la guardia a 0 y fin a 0 con ts viejo: lo que hay en el servidor gana */
  var st=GuardiaDatos.vacio("",G.yo.id,Date.now());
  st.n=["",0,G.yo.id];st.fin=[0,0,G.yo.id];
  G.res=null;ULT=null;UI.pico="";G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=false;G.ult=0;
  MSG="";ANUNC="";UI.uniendo=true;UI.cierraYo=false;UI.tab="pendientes";PREV=null;
  persiste();
  crea(false);arranca();SINC.ya();
  pinta();
}
function unirme(){
  var nombre=valor("nombre-yo").trim().slice(0,24);
  if(!nombre){showMsg("Escribe tu nombre o apodo.");return}
  var sec=GuardiaDatos.secretoDe(valor("pega"));
  if(!sec){showMsg("No encontré el link. Pega el link completo de la guardia.");return}
  unirEnlace(sec,nombre);
}
function salir(){borraLocal("Saliste de la guardia en este aparato. La lista sigue para el equipo.")}

/* ---------- vistas ---------- */
function sinRed(){
  var link=G&&G.sec?URL+"/#g="+G.sec:URL;
  return el("div",{},[
    el("h1",{cls:"gd-h1"},["Pendientes del equipo"]),
    el("p",{cls:"gd-sub"},["Aquí no se puede sincronizar. Ábrela en el navegador."]),
    el("a",{cls:"gd-b p gd-w",href:link,target:"_blank",rel:"noopener noreferrer"},["Abrir en el navegador"])
  ]);
}
function sinGuardia(w){
  var res=OP.secreto?null:G.res;
  if(res){
    if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
    w.appendChild(el("section",{cls:"ge-hero ge-fin"},[
      el("h1",{cls:"gd-h1"},["Resultados"]),
      el("p",{cls:"ge-est"},[suelto(res.m.n)," · ",duracion(res.m.dur)]),
      tira(res.m,true),
      cuentas(res.m)
    ]));
    w.appendChild(tablero(res.m,true));
    w.appendChild(el("h2",{cls:"gd-sec"},["Siguiente guardia"]));
  }else{
    w.appendChild(el("section",{cls:"ge-hero ge-ini"},[
      el("h1",{cls:"gd-h1"},["Pendientes del equipo"]),
      el("p",{cls:"ge-est"},["Una lista para todos los de la guardia. Se abre con un link, sin cuenta."]),
      tira(null)
    ]));
    if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
  }
  w.appendChild(campo("Tu nombre o apodo","nombre-yo",G.yo.n||"",24,"Por ejemplo: Ana"));
  if(OP.secreto){
    w.appendChild(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"entrar","data-ge-x":""},["Entrar a la guardia"]));
  }else{
    w.appendChild(campo("Nombre de la guardia","nueva-nombre","Guardia "+fechaCorta(),40));
    w.appendChild(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"crear"},["Empezar guardia"]));
    w.appendChild(el("details",{cls:"gd-de","data-ge-d":"pega",open:!!DET.pega},[
      el("summary",{},["Ya tengo un link"]),
      campo("Pega el link o el mensaje","pega","",600,"https://…"),
      el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"unirme"},["Unirme"])
    ]));
  }
  if(OP.salir&&OP.app)w.appendChild(el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"volver"},["Volver"]));
}
/* ---------- electrocardiograma de la guardia ----------
   El eje es el tiempo: la línea llega hasta la hora actual y sube un pico cuando se marca hecho un pendiente. */
var PW=336,TOCA=null;
var VENT=[12,24,36,48,72];
function hhmm(ms){var d=new Date(ms);return dd2(d.getHours())+":"+dd2(d.getMinutes())}
/* {ini, min: minutos que abarca el papel, hasta: minuto en que va la línea, horas:[[minuto,etiqueta]]} */
function eje(m,final){
  var hasta=Math.floor(m.dur/60000),h=hasta/60,w=0,paso=0,horas=[],i;
  if(final)w=Math.max(60,hasta);
  else{for(i=0;i<VENT.length&&!w;i++)if(h<VENT[i])w=VENT[i]*60;w=w||72*60}
  [1,2,3,4,6,8,12].forEach(function(p){if(!paso&&w/60/p<=6)paso=p});
  paso=paso||12;
  var d=new Date(m.ini);d.setMinutes(0,0,0);
  for(i=0;i<100;i++){
    d.setHours(d.getHours()+1);
    var x=(d.getTime()-m.ini)/60000;
    if(x>w)break;
    if(d.getHours()%paso===0)horas.push([x,dd2(d.getHours())+":00"]);
  }
  return {ini:m.ini,min:w,hasta:Math.min(hasta,w),horas:horas};
}
/* picos: los pendientes que caen casi juntos se suman en uno más alto. {x: centro, i: primero, n: cuántos} */
function picos(mins,ej,W,an){
  var gs=[],x=0,i=0;
  while(i<mins.length){
    var g=mins[i]/ej.min*W,n=1;
    while(i+n<mins.length&&mins[i+n]/ej.min*W-g<an)n++;
    g=Math.max(g,x+an*.5);gs.push({x:g,i:i,n:n});x=g+an*.5;i+=n;
  }
  return gs;
}
function trazo(mins,ej,W,H,an){
  var b=H*.66,fin=ej.hasta/ej.min*W,d="M0 "+b.toFixed(1),x=0,gs=picos(mins,ej,W,an);
  var max=gs.reduce(function(a,g){return Math.max(a,g.n)},3);
  function p(px,y){d+=" L"+Math.max(0,Math.min(W,px)).toFixed(1)+" "+y.toFixed(1)}
  gs.forEach(function(g){
    var c=g.x,a=(.5+.5*(g.n-1)/(max-1))*(b-2);
    p(c-an*.5,b);p(c-an*.3,b+H*.07);p(c,b-a);p(c+an*.28,b+H*.26);p(c+an*.5,b);
    x=c+an*.5;
  });
  if(fin>x)p(fin,b);
  return d;
}
function minutos(m){return m.lat.map(function(l){return l[0]})}
function pct(v,ej){return (v/ej.min*100).toFixed(2)+"%"}
function papel(m,ej,H,vivo,sel){
  var pk=GuardiaDatos.pico(m.lat),W=PW,k=[],g="";
  ej.horas.forEach(function(h){var x=(h[0]/ej.min*W).toFixed(1);g+="M"+x+" 0V"+H});
  if(pk)k.push(sv("rect",{"class":"ge-pico",x:pk.d/ej.min*W,y:0,width:Math.max(6,Math.min(60,ej.min-pk.d)/ej.min*W),height:H}));
  k.push(sv("path",{"class":"ge-reja",d:g||"M0 0"}));
  if(ej.hasta<ej.min)k.push(sv("path",{"class":"ge-falta",d:"M"+(ej.hasta/ej.min*W).toFixed(1)+" "+(H*.66)+"H"+W}));
  k.push(sv("path",{"class":"ge-onda",d:trazo(minutos(m),ej,W,H,W/48)}));
  return el("span",{cls:"ge-papel",style:"height:"+H+"px"},[
    sv("svg",{viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"},k),
    vivo?el("i",{cls:"ge-ya",style:"left:"+pct(ej.hasta,ej)+";top:66%"}):null,
    sel?el("i",{cls:"ge-sel",style:"left:"+(sel.x/W*100).toFixed(2)+"%"}):null
  ]);
}
function horasEje(ej){
  return el("div",{cls:"ge-horas","aria-hidden":"true"},ej.horas.filter(function(h){var p=h[0]/ej.min;return p>.05&&p<.95}).map(function(h){
    return el("span",{style:"left:"+pct(h[0],ej)},[h[1]]);
  }));
}
function textoPico(m){
  var pk=GuardiaDatos.pico(m.lat);
  return pk?hhmm(m.ini+pk.d*60000)+" a "+hhmm(m.ini+Math.min(pk.d+60,Math.max(pk.d+1,m.dur/60000))*60000):"";
}
/* encabezado: el pulso de todos. Sin guardia, un trazo de muestra */
function tira(m,final){
  if(!m){
    var ej={ini:0,min:600,hasta:600,horas:[]},q=[60,170,195,300,420,440,460];
    return el("div",{cls:"ge-ecg"},[el("div",{cls:"ge-papel",style:"height:48px"},[sv("svg",{viewBox:"0 0 336 48",preserveAspectRatio:"none","aria-hidden":"true"},[sv("path",{"class":"ge-onda",d:trazo(q,ej,336,48,7)})])])]);
  }
  var e=eje(m,final),pk=GuardiaDatos.pico(m.lat),hs=hechos(m,final),gs=picos(minutos(m),e,PW,PW/48),k=cualPico(gs,hs),g=k<0?null:gs[k];
  return el("div",{cls:"ge-ecg","data-ge-ecg":final?"fin":"vivo"},[
    hs.length?el("button",{type:"button",cls:"ge-graf","data-ge-a":"graf","data-ge-x":final?"1":"","aria-label":"Ver los pendientes hechos en la gráfica"},[papel(m,e,64,!final,g)])
      :papel(m,e,64,!final,null),
    horasEje(e),
    g?detalle(hs.slice(g.i,g.i+g.n),k,gs.length,final):hs.length?el("p",{cls:"ge-pes"},["Toca la gráfica para ver cada pendiente."]):null,
    pk?el("p",{cls:"ge-pes"},[el("i",{cls:"ge-mu"}),el("span",{},["Lo más pesado: ",el("b",{},[textoPico(m)])," · ",el("span",{},[cuenta(pk.n,"hecho","hechos")])])]):null
  ]);
}
/* pendientes hechos en el mismo orden que m.lat. Al terminar ya no hay tareas: solo quedan hora y persona */
function hechos(m,final){
  if(final)return m.lat.map(function(l,i){var f=m.filas[l[1]];return {k:String(i),h:hhmm(m.ini+l[0]*60000),id:f?f.id:"",n:f?f.n:""}});
  var e=est();
  return tareas(e).filter(function(t){return t.x}).map(function(t){
    var id=GuardiaDatos.duenoDe(t);
    return {k:t.id,ms:t.xt,h:hhmm(Math.max(m.ini,t.xt)),id:id,n:nombreDe(id,e),t:t};
  }).sort(function(a,b){return a.ms-b.ms});
}
function cualPico(gs,hs){
  for(var i=0;i<gs.length;i++)for(var j=gs[i].i;j<gs[i].i+gs[i].n;j++)if(UI.pico&&hs[j]&&hs[j].k===UI.pico)return i;
  return -1;
}
function detalle(hs,k,total,final){
  function paso(d,et,dis){return el("button",{type:"button",cls:"ge-mv","data-ge-a":"graf-paso","data-ge-x":(final?"1":"")+d,"aria-label":et,disabled:dis},[ico(d==="-"?"izq":"der")])}
  return el("div",{cls:"ge-det",role:"status"},[
    el("ul",{},hs.map(function(h){
      return el("li",{},[
        avatar(h.id,h.n),
        el("span",{cls:"ge-dt"},[
          h.t?el("strong",{},[suelto(h.t.q)]):el("strong",{},[suelto(h.n)]),
          el("span",{cls:"ge-dq"},[h.h].concat(h.t?[" · ",suelto(h.n)]:[],h.t&&h.t.c?[" · ",el("span",{},["Cama ",suelto(h.t.c)])]:[],h.t&&h.t.r?[" · ",suelto(h.t.r)]:[]))
        ])
      ]);
    })),
    el("div",{cls:"ge-mvs"},[paso("-","Pendiente anterior",k<=0),paso("+","Pendiente siguiente",k>=total-1),
      el("button",{type:"button",cls:"ge-mv","data-ge-a":"graf-cierra","aria-label":"Cerrar"},[ico("equis")])])
  ]);
}
/* d vacío: el pico más cercano a donde se tocó; «-» o «+»: el de al lado */
function eligePico(final,d,b){
  var m=final?G.res.m:GuardiaDatos.marcador(est()),hs=hechos(m,final),gs=picos(minutos(m),eje(m,final),PW,PW/48),k=cualPico(gs,hs);
  if(!gs.length)return;
  if(d)k=Math.max(0,Math.min(gs.length-1,k+(d==="+"?1:-1)));
  else{
    var r=b.getBoundingClientRect(),x=TOCA===null?PW:(TOCA-r.left)/r.width*PW;k=0;
    gs.forEach(function(g,i){if(Math.abs(g.x-x)<Math.abs(gs[k].x-x))k=i});
  }
  UI.pico=hs[gs[k].i]?hs[gs[k].i].k:"";
  pinta();
}
/* la línea avanza sola: se redibuja sin tocar el resto de la pantalla */
function pintaPulso(){
  if(!ROOT||!SINC||OCUP)return;
  var n=ROOT.querySelector("[data-ge-ecg=vivo]");
  if(n&&!n.contains(document.activeElement))n.replaceWith(tira(GuardiaDatos.marcador(est()),false));
}
function cuentas(m){
  return el("p",{cls:"ge-cta"},[
    el("span",{},[el("b",{},[String(m.total)])," ",m.total===1?"hecho":"hechos"]),
    el("span",{},[el("b",{},[String(m.pend)])," ",m.pend===1?"pendiente":"pendientes"])
  ]);
}
/* al final de las tres pestañas; pide confirmar porque borra la lista de todos */
function finGuardia(m){
  if(UI.terminando||UI.conf!=="terminar")return el("button",{type:"button",cls:"gd-b gd-w ge-peligro ge-fin","data-ge-a":"terminar",disabled:!!UI.terminando},[UI.terminando?"Terminando…":"Terminar guardia"]);
  return el("section",{cls:"ge-finc",role:"status"},[
    el("h2",{cls:"gd-sec"},["¿Terminar la guardia?"]),
    m.pend?el("p",{},[el("strong",{},[m.pend===1?"Queda 1 pendiente sin terminar.":"Quedan "+m.pend+" pendientes sin terminar."])]):null,
    el("p",{},["La lista se borra en todos los celulares del equipo y no se puede recuperar. Solo queda el marcador final."]),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"no-terminar"},["Seguir en guardia"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"copia-entrega"},["Copiar entrega"]),
      el("button",{type:"button",cls:"gd-b ge-peligro","data-ge-a":"terminar"},["Sí, terminar"])
    ]),
    MSG?el("p",{},[MSG]):null
  ]);
}
function conGuardia(w){
  var e=est(),nom=(e&&e.n&&e.n[0])||"Entrando…";
  var m=GuardiaDatos.marcador(e),gente=personas(e);
  w.appendChild(el("section",{cls:"ge-hero"},[
    el("div",{cls:"ge-cab"},[
      el("div",{cls:"ge-tit"},[el("h1",{cls:"gd-h1","data-no-i18n":true},[nom]),el("p",{cls:"ge-est","data-ge-est":true},[estadoTexto()])]),
      el("button",{type:"button",cls:"gd-b ge-invb","data-ge-a":"invita"},["Invitar"])
    ]),
    UI.uniendo?null:tira(m,false),
    UI.uniendo?null:el("div",{cls:"ge-pieh"},[
      cuentas(m),
      el("p",{cls:"ge-avas"},gente.slice(0,gente.length>4?3:4).map(function(p){return avatar(p.id,p.n)}).concat(
        gente.length>4?[el("span",{cls:"ge-ava ge-avm"},["+"+(gente.length-3)])]:[],
        [el("span",{cls:"ge-oc"},[cuenta(gente.length,"persona","personas")])]))
    ])
  ]));
  if(UI.invita)w.appendChild(panelInvita());
  if(ANUNC&&!UI.aviso)w.appendChild(el("p",{cls:"ge-anc",role:"status","data-no-i18n":true},[ANUNC]));
  if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
  if(UI.uniendo){w.appendChild(el("p",{cls:"gd-no"},["Entrando a la guardia…"]));return}
  w.appendChild(el("div",{cls:"gd-tabs",role:"tablist","aria-label":"Secciones"},TABS.map(function(t){
    var on=UI.tab===t[0];
    return el("button",{type:"button",cls:"gd-tab"+(on?" on":""),role:"tab","aria-selected":on?"true":"false","data-ge-a":"tab","data-ge-x":t[0]},[t[1]]);
  })));
  var pan=el("div",{cls:"gd-pan",role:"tabpanel"});
  if(UI.tab==="entrega")pan.appendChild(vistaEntrega());
  else if(UI.tab==="equipo")pan.appendChild(vistaEquipo());
  else pan.appendChild(vistaPendientes());
  w.appendChild(pan);
  w.appendChild(finGuardia(m));
}
function vista(){
  var w=el("div",{cls:"gd-in ge-in"});
  if(OP.puedeRed===false){w.appendChild(sinRed());return w}
  if(!G||!G.sec||!G.st)sinGuardia(w);else conGuardia(w);
  w.appendChild(el("p",{cls:"ge-pie"},[PIE]));
  return w;
}

function formNuevo(){
  var bt=el("button",{type:"submit",cls:"gd-b p ge-agr","aria-label":"Agregar"},[ico("mas")]);
  return el("form",{cls:"ge-nuevo","data-ge-f":"agregar",autocomplete:"off"},[
    campo("Cama","nuevo-c","",14,"5"),
    campo("Qué hay que hacer","nuevo-q","",160,"Ej. BH de control"),
    bt,
    el("details",{cls:"gd-de","data-ge-d":"hora",open:!!DET.hora},[
      el("summary",{},["Hora y prioridad"]),
      el("div",{cls:"ge-dos"},[
        campo("Hora","nuevo-h","",undefined,undefined,"time"),
        el("div",{cls:"ge-campo"},[
          el("span",{cls:"ge-etq"},["Prioridad"]),
          el("button",{type:"button",cls:"gd-tg ge-tog"+(UI.nuevoU?" on":""),"aria-pressed":UI.nuevoU?"true":"false","data-ge-a":"nuevo-u"},["Urgente"])
        ])
      ]),
      selectCampo("Para","nuevo-a",opcionesPersonas(),"")
    ])
  ]);
}
function juega(id){var e=est(),p=e&&e.p&&hasOwn(e.p,id)?e.p[id]:null;return !(p&&p.j&&p.j[0]===1)}
/* el cuadro dibujado; lo que significa va siempre también en texto o en la etiqueta */
function cua(n){return el("span",{cls:"gd-cua gd-c"+n,"aria-hidden":"true"})}
function avisoRes(t){
  if(!t.x)return el("div",{cls:"ge-aviso",role:"status"},[
    el("p",{cls:"ge-av-t"},["Ya se mandó. Falta el resultado."]),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"cua-listo","data-ge-x":t.id},["Ya quedó listo"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"res-deshace","data-ge-x":t.id},["Deshacer"])
    ])
  ]);
  return el("div",{cls:"ge-aviso",role:"status"},[
    el("p",{cls:"ge-av-t"},["Hecho. ¿Resultado?"]),
    juega(GuardiaDatos.duenoDe(t))?el("p",{cls:"ge-pts"},[el("b",{},["+"+GuardiaDatos.puntos(t)])," puntos para ",suelto(nombreDe(GuardiaDatos.duenoDe(t)))]):null,
    campo("Resultado (opcional)","res-"+t.id,"",160,"Ej. Hb 9.1"),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"res-guarda","data-ge-x":t.id},["Guardar"]),
      hayCarpeta()?el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-sube","data-ge-x":t.id},["Subir foto o PDF"]):null,
      el("button",{type:"button",cls:"gd-b","data-ge-a":"res-deshace","data-ge-x":t.id},["Deshacer"])
    ])
  ]);
}
function editor(t){
  var id=t.id,w=el("div",{cls:"ge-ed"});
  w.appendChild(el("div",{cls:"ge-seg ge-segc",role:"group","aria-label":"Cómo va"},CUADRO.map(function(s,i){
    var on=BORR["ed-s-"+id]===String(i);
    return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"ed-s","data-ge-x":id,"data-ge-v":String(i)},[cua(i),s]);
  })));
  w.appendChild(campo("Cama","ed-c-"+id,"",14,"5"));
  w.appendChild(campo("Qué hay que hacer","ed-q-"+id,"",160));
  w.appendChild(campo("Hora","ed-h-"+id,"",undefined,undefined,"time"));
  w.appendChild(el("div",{cls:"ge-campo"},[
    el("span",{cls:"ge-etq"},["Prioridad"]),
    el("button",{type:"button",cls:"gd-tg ge-tog"+(BORR["ed-u-"+id]==="1"?" on":""),"aria-pressed":BORR["ed-u-"+id]==="1"?"true":"false","data-ge-a":"ed-u","data-ge-x":id},["Urgente"])
  ]));
  w.appendChild(selectCampo("Para","ed-a-"+id,opcionesPersonas(),t.a||""));
  if(BORR["ed-s-"+id]==="2")w.appendChild(campo("Resultado","ed-r-"+id,"",160,"Ej. Hb 9.1"));
  var nm=OP.nombreMotivo&&t.m?OP.nombreMotivo(t.m):null;
  var conf=UI.conf==="b-"+id;
  var botones=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"guarda-ed","data-ge-x":id},["Guardar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"cierra-ed","data-ge-x":id},["Cerrar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"borra","data-ge-x":id},[conf?"Toca otra vez para borrar":"Borrar"])];
  if(hayCarpeta())botones.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-sube","data-ge-x":id},["Subir foto o PDF"]));
  if(nm&&OP.abreMotivo)botones.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"hoja","data-ge-x":t.m},["Ver hoja: "+nm]));
  w.appendChild(el("div",{cls:"ge-botones"},botones));
  return w;
}
function tarjeta(t){
  var e=est(),yo=G.yo.id,mia=t.a===yo,libre=!t.a,urg=!!t.u&&!t.x,at=atrasada(t),cu=GuardiaDatos.cuadro(t);
  var meta=[];
  if(t.h&&(!t.s||t.x))meta.push(t.h);
  if(at)meta.push(el("strong",{},["Atrasado"]));
  if(urg)meta.push(el("strong",{},["URGENTE"]));
  if(t.s&&!t.x)meta.push(el("span",{cls:"ge-fr"},["Falta resultado"]),el("span",{},["Mandado "+hhmm(t.st)+" por ",suelto(nombreDe(t.sa,e))]));
  if(t.x)meta.push(el("span",{},["Hecha por ",suelto(nombreDe(t.xa,e))]));
  var metaNodos=[];
  meta.forEach(function(m,i){if(i)metaNodos.push(" · ");metaNodos.push(m)});
  var chk=el("button",{type:"button",cls:"ge-chk"+(UI.aviso===t.id?" ge-pop":""),"aria-label":CUADRO[cu]+": "+t.q,
    title:["Marcar que ya se mandó","Marcar listo","Vaciar el cuadro"][cu],"data-ge-a":"cuadro","data-ge-x":t.id},[cua(cu)]);
  var largo=t.c.length>7?" ge-l":t.c.length>3?" ge-m":"";
  var placa=el("span",{cls:"ge-placa"+(t.c?largo:" ge-nada")},t.c?[el("small",{},["Cama"]),el("b",{"data-no-i18n":true},[t.c])]:[el("small",{},["Sin cama"])]);
  var cuerpo=el("button",{type:"button",cls:"ge-txt","data-ge-a":"edita","data-ge-x":t.id,"aria-expanded":UI.edita===t.id?"true":"false"},[
    placa,
    el("span",{cls:"ge-cu"},[el("span",{cls:"ge-q"},[suelto(t.q)]),metaNodos.length?el("span",{cls:"ge-meta"},metaNodos):null,
      t.x&&t.r?el("span",{cls:"ge-res"},["Resultado: ",suelto(t.r)]):null])
  ]);
  var acc=null,menu=null;
  if(!t.x){
    if(libre)acc=el("button",{type:"button",cls:"ge-due ge-lib","data-ge-a":"toma","data-ge-x":t.id},["La tomo"]);
    else if(mia)acc=el("button",{type:"button",cls:"ge-due ge-mia","aria-pressed":"true","data-ge-a":"toma","data-ge-x":t.id},[avatar(yo,nombreDe(yo,e)),"Mía"]);
    else acc=el("button",{type:"button",cls:"ge-due","aria-expanded":UI.menu===t.id?"true":"false","data-ge-a":"menu","data-ge-x":t.id},[avatar(t.a,nombreDe(t.a,e)),suelto(nombreDe(t.a,e))]);
    if(!libre&&!mia&&UI.menu===t.id)menu=el("div",{cls:"ge-menu"},[
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"toma-yo","data-ge-x":t.id},["Tomarla yo"]),
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"suelta","data-ge-x":t.id},["Dejarla libre"])
    ]);
  }
  var ed=UI.edita===t.id?editor(t):null;
  return el("li",{cls:"ge-t"+(urg?" ge-urg":"")+(t.x?" ge-ok":"")},[
    el("div",{cls:"ge-fila"},[cuerpo,chk]),acc?el("div",{cls:"ge-quien"},[acc,menu]):null,ed
  ]);
}
function vistaPendientes(){
  var e=est(),ts=tareas(e),pend=ts.filter(function(t){return !t.x}),hech=ts.filter(function(t){return t.x}),yo=G.yo.id;
  var conteo={todos:pend.length,mios:pend.filter(function(t){return t.a===yo}).length,libres:pend.filter(function(t){return !t.a}).length,falta:pend.filter(function(t){return t.s}).length};
  var w=el("div",{});
  w.appendChild(el("div",{cls:"ge-filtros",role:"group","aria-label":"Ver"},FILTROS.filter(function(f){return f[0]!=="falta"||conteo.falta||UI.filtro==="falta"}).map(function(f){
    var on=UI.filtro===f[0];
    return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"filtro","data-ge-x":f[0]},[f[1]+" ("+conteo[f[0]]+")"]);
  })));
  w.appendChild(formNuevo());
  if(ts.length)w.appendChild(el("p",{cls:"ge-ley"},CUADRO.map(function(s,i){return el("span",{},[cua(i),s])})));
  var vis=pend.filter(enFiltro),hv=hech.filter(enFiltro);
  if(!ts.length)w.appendChild(el("p",{cls:"ge-vacio"},["Todavía no hay pendientes. Agrega el primero arriba."]));
  else if(!vis.length&&!hv.length)w.appendChild(el("p",{cls:"ge-vacio"},[
    UI.filtro==="mios"?"No tienes pendientes.":UI.filtro==="libres"?"No hay pendientes libres.":UI.filtro==="falta"?"No falta ningún resultado.":"No quedan pendientes."]));
  var ya=vis.filter(function(t){return t.u||atrasada(t)}),lue=vis.filter(function(t){return !(t.u||atrasada(t))});
  if(ya.length)w.appendChild(el("h2",{cls:"ge-gr ge-gya"},["Primero"]));
  if(ya.length)w.appendChild(el("ul",{cls:"ge-lista"},ya.map(tarjeta)));
  if(ya.length&&lue.length)w.appendChild(el("h2",{cls:"ge-gr"},["Después"]));
  if(lue.length)w.appendChild(el("ul",{cls:"ge-lista"},lue.map(tarjeta)));
  if(hv.length)w.appendChild(el("details",{cls:"gd-de","data-ge-d":"hechos",open:!!DET.hechos},[
    el("summary",{},["Hechos ("+hv.length+")"]),
    el("ul",{cls:"ge-lista"},hv.map(tarjeta))
  ]));
  if(UI.aviso){
    var at=null;ts.forEach(function(t){if(t.id===UI.aviso)at=t});
    if(at&&(at.x||at.s))w.appendChild(avisoRes(at));
  }
  return w;
}

/* entrega: por cama, en orden natural; «Sin cama» solo lista lo pendiente */
function camasOrden(e,ts){
  var set=Object.create(null);
  ts.forEach(function(t){set[GuardiaDatos.normCama(t.c)]=true});
  if(e&&e.c)Object.keys(e.c).forEach(function(k){set[k]=true});
  var ks=Object.keys(set);
  ks.sort(function(a,b){
    if(a==="")return 1;if(b==="")return -1;
    return a.localeCompare(b,"es",{numeric:true});
  });
  return ks;
}
function bloqueCama(k,e,ts){
  var f=ficha(e,k),pend=ts.filter(function(t){return !t.x&&GuardiaDatos.normCama(t.c)===k}),hech=ts.filter(function(t){return t.x&&GuardiaDatos.normCama(t.c)===k});
  var b=el("section",{cls:"ge-cama-b"+(k!==""&&fv(f,"g")?" ge-g-"+fv(f,"g"):"")},[el("h2",{cls:"ge-ch"},k===""?["Sin cama"]:["Cama ",suelto(k)])]);
  if(k!==""){
    var g=fv(f,"g");
    b.appendChild(el("div",{cls:"ge-seg",role:"group","aria-label":"Estado de la cama "+k},ESTADOS.map(function(s){
      var on=g===s[0];
      return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"estado","data-ge-x":k,"data-ge-v":s[0]},[s[1]]);
    })));
    b.appendChild(campo("Resumen","cs-d-"+k,fv(f,"d"),200,"Ej. estable, sin fiebre"));
    b.appendChild(campo("Qué vigilar","cs-v-"+k,fv(f,"v"),200,"Ej. diuresis, Hb"));
  }
  if(pend.length||hech.length){
    var items=pend.map(function(t){
      return el("li",{},[cua(t.s?1:0),el("strong",{},[t.s?"Falta resultado: ":"Pendiente: "]),suelto(t.q+(t.h?" ("+t.h+")":"")+(t.u?" URGENTE":""))]);
    }).concat(hech.map(function(t){
      return el("li",{},[cua(2),el("strong",{},["Hecho: "]),suelto(t.q+(t.r?" ("+t.r+")":""))]);
    }));
    b.appendChild(el("ul",{cls:"ge-pl"},items));
  }
  if(hayCarpeta()&&GuardiaCarpeta.lee().rt)b.appendChild(el("button",{type:"button",cls:"gd-b gd-w ge-rd","data-ge-a":"carp-lista","data-ge-x":k},[ico("carp"),"Resultados en mi Drive"]));
  return b;
}
function vistaEntrega(){
  var e=est(),ts=tareas(e),w=el("div",{});
  var acc=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"copia-entrega"},["Copiar entrega"])];
  if(navigator.share)acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"comparte-entrega"},["Compartir"]));
  if(hayCarpeta())acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-conf"},[ico("carp"),"Mi carpeta de resultados"]));
  w.appendChild(el("div",{cls:"ge-acc"},acc));
  var texto=GuardiaDatos.textoEntrega(e,new Date());
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"texto",open:!!DET.texto},[
    el("summary",{},["Ver texto"]),
    el("textarea",{cls:"gd-ta gd-ta2",readonly:true,"data-no-i18n":true},[texto])
  ]));
  camasOrden(e,ts).forEach(function(k){w.appendChild(bloqueCama(k,e,ts))});
  w.appendChild(el("section",{cls:"ge-cama-b"},[
    el("h2",{cls:"gd-sec"},["Agregar cama"]),
    campo("Número de cama","nueva-cama","",14,"5"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"agrega-cama"},["Agregar cama"])
  ]));
  return w;
}
/* ---------- marcador ---------- */
function deId(m,id){for(var i=0;i<m.filas.length;i++)if(m.filas[i].id===id)return m.filas[i];return null}
function podio(m){
  var j=m.filas.filter(function(f){return !f.j&&f.h}).slice(0,3);
  if(j.length<2)return null;
  var orden=j.length===3?[j[1],j[0],j[2]]:[j[0],j[1]];
  return el("ol",{cls:"ge-pod"+(UI.sube?" ge-sube":""),"aria-hidden":"true"},orden.map(function(f){
    return el("li",{cls:"ge-p"+Math.min(3,f.l)},[
      f.l===1?ico("mvp"):null,
      avatar(f.id,f.n,"ge-avg"),
      el("span",{cls:"ge-pn","data-no-i18n":true},[f.n]),
      el("span",{cls:"ge-pb"},[el("b",{},[String(f.l)]),el("span",{},[String(f.pts)])])
    ]);
  }));
}
function tablero(m,final){
  var w=el("div",{cls:"ge-tab"}),yo=G.yo.id,juegan=m.filas.filter(function(f){return !f.j}),fuera=m.filas.filter(function(f){return f.j});
  var hay=m.total>0&&juegan.some(function(f){return f.h});
  if(!hay)w.appendChild(el("p",{cls:"ge-vacio"},["Cuando marquen el primer pendiente hecho, aquí aparece quién va ganando."]));
  else{var po=podio(m);if(po)w.appendChild(po)}
  if(juegan.length)w.appendChild(el("ol",{cls:"ge-per"},juegan.map(function(f){
    var det=[el("span",{},[cuenta(f.h,"hecho","hechos")])];
    if(f.u)det.push(" · ",el("span",{},[cuenta(f.u,"urgente","urgentes")]));
    if(f.pend&&!final)det.push(" · ",el("span",{},[cuenta(f.pend,"pendiente","pendientes")]));
    var tag=null;
    if(hay&&juegan.length>1&&f.l===1&&f.h)tag=el("span",{cls:"ge-tag ge-tm"},[ico("mvp"),final?"Lo mejor de la guardia":"Va ganando"]);
    else if(f.cafe)tag=el("span",{cls:"ge-tag ge-tc"},[ico("cafe"),final?"Paga el café":"Va a pagar el café"]);
    return el("li",{},[
      el("span",{cls:"ge-lug"},[hay?String(f.l):"–"]),avatar(f.id,f.n),
      el("span",{cls:"ge-pd"},[el("strong",{},[suelto(f.n),f.id===yo?" (tú)":null]),el("span",{cls:"ge-sub"},det),tag]),
      el("span",{cls:"ge-pp"},[el("b",{},[String(f.pts)]),el("small",{},[f.pts===1?"punto":"puntos"])])
    ]);
  })));
  if(m.premios.length){
    w.appendChild(el("h2",{cls:"gd-sec"},[final?"Premios":"Premios hasta ahora"]));
    w.appendChild(el("ul",{cls:"ge-prs"},m.premios.map(function(x){
      var d=GuardiaDatos.PREMIOS[x.k],f=deId(m,x.id);
      return el("li",{},[ico(x.k),el("span",{cls:"ge-prt"},[d[0]]),el("strong",{"data-no-i18n":true},[f?f.n:""]),el("span",{cls:"ge-sub"},[d[1](x.v)])]);
    })));
  }
  if(fuera.length)w.appendChild(el("p",{cls:"gd-nota"},["No juegan: ",suelto(fuera.map(function(f){return f.n}).join(", "))]));
  if(hay)w.appendChild(el("div",{cls:"ge-acc"},[
    el("button",{type:"button",cls:"gd-b p","data-ge-a":"img-marcador","data-ge-x":final?"1":""},["Compartir imagen"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"txt-marcador","data-ge-x":final?"1":""},["Copiar como texto"])
  ]));
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"puntos",open:!!DET.puntos},[
    el("summary",{},["Cómo se cuentan los puntos"]),
    el("ul",{cls:"ge-reg"},[["Pendiente hecho",GuardiaDatos.PUNTOS.hecho],["Si era urgente",GuardiaDatos.PUNTOS.urgente],["Si tenía hora y se hizo a tiempo",GuardiaDatos.PUNTOS.tiempo],["Con resultado anotado",GuardiaDatos.PUNTOS.resultado]].map(function(x){
      return el("li",{},[el("span",{},[x[0]]),el("b",{},["+"+x[1]])]);
    })),
    el("p",{cls:"gd-nota"},["Los puntos son de quien tomó el pendiente. Si nadie lo tomó, de quien lo marcó hecho."]),
    el("p",{cls:"gd-nota"},["Es un juego: no mide la calidad de la atención. Marca hecho solo lo que ya se hizo."])
  ]));
  return w;
}
/* imagen vertical para el grupo: solo apodos y conteos */
function imagenMarcador(m,final){
  var W=1080,c=document.createElement("canvas"),x,y=0,juegan=m.filas.filter(function(f){return !f.j}).slice(0,8),pr=m.premios.slice(0,4);
  var cafe=m.filas.filter(function(f){return f.cafe}),fam='"Archivo",system-ui,-apple-system,"Segoe UI",sans-serif';
  c.width=W;c.height=548+juegan.length*104+(pr.length?90+Math.ceil(pr.length/2)*170:0)+(cafe.length?170:0)+90;
  x=c.getContext("2d");
  function t(s,px,py,tam,peso,col,al,max){
    x.font=peso+" "+tam+"px "+fam;x.fillStyle=col;x.textAlign=al||"left";x.textBaseline="alphabetic";s=txt(s);
    if(max&&x.measureText(s).width>max){while(s.length>1&&x.measureText(s+"…").width>max)s=s.slice(0,-1);s+="…"}
    x.fillText(s,px,py);
  }
  function caja(px,py,w,h,r,col){x.fillStyle=col;x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();x.fill()}
  function icono(k,px,py,tam,col){x.save();x.translate(px,py);x.scale(tam/24,tam/24);x.strokeStyle=col;x.lineWidth=2;x.lineCap=x.lineJoin="round";x.stroke(new Path2D(ICO[k]));x.restore()}
  x.fillStyle="#003b29";x.fillRect(0,0,W,c.height);
  t(final?"Resultados":"Así va el marcador",72,136,76,800,"#fff");
  t([m.n,duracion(m.dur)].filter(Boolean).join(" · "),72,196,36,600,"#bfe0d1","left",W-144);
var ej=eje(m,final),pk=GuardiaDatos.pico(m.lat),LX=48,LW=W-96;
  x.save();x.translate(LX,226);
  if(pk){x.fillStyle="#1d6148";x.fillRect(pk.d/ej.min*LW,0,Math.max(14,Math.min(60,ej.min-pk.d)/ej.min*LW),150)}
  x.strokeStyle="#1d6148";x.lineWidth=2;ej.horas.forEach(function(h){var hx=h[0]/ej.min*LW;x.beginPath();x.moveTo(hx,0);x.lineTo(hx,150);x.stroke()});
  x.strokeStyle="#f58a4b";x.lineWidth=5;x.lineJoin=x.lineCap="round";x.stroke(new Path2D(trazo(minutos(m),ej,LW,150,LW/48)));x.restore();
  ej.horas.forEach(function(h){var p=h[0]/ej.min;if(p>.04&&p<.96)t(h[1],LX+p*LW,412,26,600,"#bfe0d1","center")});
  t(pk?cuenta(m.total,"hecho","hechos")+". Lo más pesado: "+textoPico(m):m.total+(m.total===1?" pendiente hecho":" pendientes hechos")+" entre todos",72,472,34,700,"#fff","left",W-144);
  y=512;
  juegan.forEach(function(f){
    var uno=f.l===1&&f.h;
    caja(48,y,W-96,92,24,uno?"#fff":"#0c4d37");
    var col=uno?"#06291d":"#fff";
    t(f.l,104,y+62,44,800,col,"center");
    x.fillStyle=colorDe(f.id);x.beginPath();x.arc(188,y+46,32,0,7);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();
    t(iniciales(f.n),188,y+57,28,800,"#fff","center");
    t(f.n,244,y+60,42,700,col,"left",470);
    t(f.pts,W-88,y+61,48,800,col,"right");
    t(cuenta(f.h,"hecho","hechos"),W-232,y+59,30,600,uno?"#3d5a4d":"#bfe0d1","right");
    y+=104;
  });
  if(pr.length){
    y+=64;t("Premios",72,y,44,800,"#fff");y+=26;
    pr.forEach(function(p,i){
      var px=48+(i%2)*(W-96+24)/2,py=y+Math.floor(i/2)*170,an=(W-96-24)/2,d=GuardiaDatos.PREMIOS[p.k],f=deId(m,p.id);
      caja(px,py,an,150,24,"#0c4d37");icono(p.k,px+26,py+26,52,"#f58a4b");
      t(d[0],px+98,py+52,30,700,"#bfe0d1","left",an-120);
      t(f?f.n:"",px+98,py+92,38,800,"#fff","left",an-120);
      t(d[1](p.v),px+98,py+126,26,600,"#bfe0d1","left",an-120);
    });
    y+=Math.ceil(pr.length/2)*170;
  }
  if(cafe.length){
    y+=20;caja(48,y,W-96,120,24,"#f58a4b");icono("cafe",84,y+32,56,"#2a1000");
    var ns=cafe.map(function(f){return f.n}),nt=ns.length<2?ns[0]:ns.slice(0,-1).join(", ")+" y "+ns[ns.length-1];
    t(nt+(final?(ns.length>1?" pagan el café":" paga el café"):(ns.length>1?" van a pagar el café":" va a pagar el café")),168,y+75,42,800,"#2a1000","left",W-96-150);
  }
  t("Es un juego entre compañeros",W/2,c.height-40,28,600,"#bfe0d1","center");
  return c;
}
/* la imagen se hace dentro del mismo toque: toBlob puede tardar más de un segundo y el iPhone ya no deja compartir */
function comparteImagen(m,final){
  var b,a=null;
  try{
    var s=atob(imagenMarcador(m,final).toDataURL("image/png").split(",")[1]),u=new Uint8Array(s.length),i;
    for(i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    b=new Blob([u],{type:"image/png"});
  }catch(x){showMsg("No se pudo hacer la imagen. Usa «Copiar como texto».");return}
  try{a=new File([b],"marcador-guardia.png",{type:"image/png"})}catch(x){}
  if(a&&navigator.canShare&&navigator.canShare({files:[a]}))navigator.share({files:[a]}).catch(function(x){if(x&&x.name!=="AbortError")baja(b)});
  else baja(b);
}
function baja(b){
  var u=window.URL.createObjectURL(b),l=el("a",{href:u,download:"marcador-guardia.png"});
  document.body.appendChild(l);l.click();document.body.removeChild(l);
  setTimeout(function(){window.URL.revokeObjectURL(u)},20000);
  showMsg("Imagen descargada.");
}
function vistaEquipo(){
  var e=est(),m=GuardiaDatos.marcador(e),yo=G.yo.id,w=el("div",{});
  w.appendChild(tablero(m,false));
  var libres=tareas(e).filter(function(t){return !t.x&&!t.a}).length;
  if(libres)w.appendChild(el("p",{cls:"ge-lbr"},[el("span",{},[cuenta(libres,"pendiente libre","pendientes libres")]),el("button",{type:"button",cls:"gd-tg","data-ge-a":"ver-libres"},["Verlos"])]));
  w.appendChild(el("h2",{cls:"gd-sec"},["Esta guardia"]));
  if(e&&typeof e.ini==="number"&&e.ini>0){
    var cad=new Date(e.ini+72*3600000);
    w.appendChild(el("p",{cls:"gd-nota"},["Se borra sola el "+cad.getDate()+" "+MESES[cad.getMonth()]+" a las "+dd2(cad.getHours())+":"+dd2(cad.getMinutes())]));
  }
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"nombre",open:!!DET.nombre},[
    el("summary",{},["Cambiar mi nombre"]),
    campo("Mi nombre","yo-n",G.yo.n||"",24,"Por ejemplo: Ana"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"nombre"},["Guardar nombre"])
  ]));
  var jg=juega(yo);
  w.appendChild(el("div",{cls:"ge-jg"},[
    el("span",{},[jg?"Estás en el marcador":"No estás en el marcador"]),
    el("button",{type:"button",cls:"gd-tg","data-ge-a":"juega"},[jg?"No jugar":"Volver a jugar"])
  ]));
  w.appendChild(el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"copia-lista"},["Copiar lista para WhatsApp"]));
  var quiereSalir=UI.conf==="salir";
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"mas",open:!!(DET.mas||quiereSalir)},[
    el("summary",{},["Más"]),
    el("p",{cls:"gd-nota"},["Salir de esta guardia solo la quita de este aparato. La lista sigue para el equipo."]),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"salir"},[quiereSalir?"Toca otra vez para salir":"Salir de esta guardia"])
  ]));
  return w;
}

/* QR en SVG: un solo path negro sobre blanco, margen de 4 módulos */
function qrNodo(texto){
  try{
    var q=GuardiaQR.qrcode(0,"M");q.addData(texto);q.make();
    var n=q.getModuleCount(),m=4,tam=n+2*m,d="",r,c;
    for(r=0;r<n;r++)for(c=0;c<n;c++)if(q.isDark(r,c))d+="M"+(c+m)+" "+(r+m)+"h1v1h-1z";
    var svg=document.createElementNS(NS,"svg");
    svg.setAttribute("viewBox","0 0 "+tam+" "+tam);
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label","Código QR para entrar a la guardia");
    svg.setAttribute("shape-rendering","crispEdges");
    var fondo=document.createElementNS(NS,"rect");
    fondo.setAttribute("width",tam);fondo.setAttribute("height",tam);fondo.setAttribute("fill","#fff");
    var path=document.createElementNS(NS,"path");
    path.setAttribute("d",d);path.setAttribute("fill","#000");
    svg.appendChild(fondo);svg.appendChild(path);
    return el("div",{cls:"ge-qr"},[svg]);
  }catch(err){
    return el("p",{cls:"gd-nota"},["No se pudo dibujar el código. Usa el link."]);
  }
}
function panelInvita(){
  var link=enlace();
  var wa="https://wa.me/?text="+encodeURIComponent("Pendientes de la guardia. Entra aquí: "+link);
  var acc=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"copia-link"},["Copiar link"])];
  if(navigator.share)acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"comparte-link"},["Compartir"]));
  else acc.push(el("a",{cls:"gd-b",href:wa,target:"_blank",rel:"noopener noreferrer"},["Compartir por WhatsApp"]));
  acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"cierra-invita"},["Cerrar"]));
  return el("section",{cls:"ge-inv"},[
    el("h2",{cls:"gd-sec"},["Invitar al equipo"]),
    qrNodo(link),
    el("p",{cls:"gd-nota"},["Quien tenga el link puede ver y cambiar la lista. Compártelo solo con tu equipo."]),
    el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},["Link"]),el("input",{type:"text",readonly:true,value:link,cls:"gd-busca ge-link"})]),
    el("div",{cls:"ge-acc"},acc)
  ]);
}

/* ---------- resultados en la carpeta de cada quien (carpeta.src.js) ---------- */
/* CARP = {v:"sube"|"conf"|"lista", c: datos para nombrar, t: id de la tarea, fs: archivos, oc: ocupado, msg, mal, fin, ls, id} */
var CARP=null;
function hayCarpeta(){return !!window.GuardiaCarpeta&&OP.puedeRed!==false}
function camposCarp(q,cama){
  var e=est();
  return {guardia:(e&&e.n&&e.n[0])||"Guardia",gid:"",cama:cama||"",ck:GuardiaDatos.normCama(cama||""),estudio:q||"",ms:Date.now(),ini:(e&&e.ini)||Date.now()};
}
function abreCarp(v,c,id){
  var o=CARP={v:v,c:c,t:id||"",fs:[],oc:false,msg:"",mal:false,fin:null,ls:null,id:undefined,ir:true,ej:camposCarp("BH de control","5")};
  UI.aviso="";clearTimeout(T_AV);
  pinta();
  GuardiaCarpeta.resumen("g:"+G.sec).then(function(x){o.c.gid=x;if(v==="lista")traeLista(o)});
  GuardiaCarpeta.disponible(URL).then(function(x){o.id=x;if(CARP===o)pinta()});
}
function cierraCarp(){CARP=null;Object.keys(BORR).forEach(function(k){if(k.indexOf("cr-")===0)delete BORR[k]});pinta()}
function dice(o,m,mal){o.oc=false;o.msg=m;o.mal=!!mal;if(CARP===o)pinta()}
function deError(x){return x&&x.cod?x.message:"No se pudo. Intenta otra vez."}
function traeLista(o){
  o.oc=true;o.msg="Buscando…";o.mal=false;pinta();
  GuardiaCarpeta.dePaciente(URL,o.c).then(function(l){o.ls=l;dice(o,"")},function(x){dice(o,deError(x),true)});
}
function eligeArchivos(files){
  var o=CARP;if(!o||o.oc)return;
  var l=Array.from(files||[]).slice(0,Math.max(0,10-o.fs.length));if(!l.length)return;
  o.oc=true;o.fin=null;o.msg="Preparando…";o.mal=false;pinta();
  (async function(){
    var mal="";
    for(var i=0;i<l.length;i++)try{o.fs.push(await GuardiaCarpeta.prepara(l[i]))}catch(x){mal=deError(x)}
    dice(o,mal,!!mal);
  })();
}
function terminaCarp(o,msg,fin){
  o.fin=fin;o.fs=[];
  var t=o.t&&buscaT(o.t);
  if(t&&!t.x){pone(o.t,2);msg+=" El pendiente quedó listo."}
  dice(o,msg);
}
function guardaCarp(){
  var o=CARP,x=GuardiaCarpeta.lee();if(!o||o.oc||!o.fs.length||!o.c.gid)return;
  if(x.modo==="drive"){
    o.oc=true;o.msg="Subiendo…";o.mal=false;pinta();
    GuardiaCarpeta.sube(URL,x.aco,o.c,o.fs,function(i,n){o.msg="Subiendo "+i+" de "+n+"…";if(CARP===o)pinta()}).then(
      function(r){terminaCarp(o,"Guardado en tu Drive.",r.carpeta)},function(e){dice(o,deError(e),true)});
    return;
  }
  var fs=o.fs.map(function(p,i){return new File([p.blob],GuardiaCarpeta.archivo(x.aco,o.c,p.ext,o.fs.length>1?i+1:1,true),{type:p.tipo})});
  if(navigator.canShare&&navigator.canShare({files:fs})){
    navigator.share({files:fs}).then(function(){terminaCarp(o,"Listo.",null)},function(e){if(!e||e.name!=="AbortError")dice(o,"No se pudo abrir el menú de compartir. Intenta otra vez.",true)});
    return;
  }
  fs.forEach(function(f){var u=window.URL.createObjectURL(f),a=el("a",{href:u,download:f.name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){window.URL.revokeObjectURL(u)},60000)});
  terminaCarp(o,"Se descargó en este aparato.",null);
}
function conectaCarp(){
  var o=CARP;if(!o||!o.id)return;
  o.oc=true;o.msg="Abriendo Google…";pinta();
  GuardiaCarpeta.conecta(o.id,!!OP.app).catch(function(){dice(o,"No se pudo abrir Google. Intenta otra vez.",true)});
}
/* mueve, quita o agrega un nivel de carpeta o una parte del nombre */
function acomodaCarp(x){
  var p=x.split("|"),a=GuardiaCarpeta.lee().aco,l=a[p[0]],i=l.indexOf(p[1]),j=i+(p[2]==="sube"?-1:1);
  if(p[2]==="pon")l.push(p[1]);
  else if(p[2]==="quita"){if(p[0]==="nombre"&&l.length<2)return;l.splice(i,1)}
  else{if(j<0||j>=l.length)return;l[i]=l[j];l[j]=p[1]}
  GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(a)});pinta();
}
function listaAcomodo(k,ops,l,tit){
  var falta=ops.filter(function(p){return l.indexOf(p[0])<0});
  function b(v,ac,ic,et,dis){return el("button",{type:"button",cls:"ge-mv2",disabled:!!dis,"aria-label":et,"data-ge-a":"carp-aco","data-ge-x":k+"|"+v+"|"+ac},[ico(ic)])}
  return el("div",{cls:"ge-aco"},[el("h3",{cls:"ge-etq"},[tit]),
    el("ol",{},l.map(function(v,i){
      var n=ops.filter(function(p){return p[0]===v})[0][1];
      return el("li",{},[el("span",{},[n]),b(v,"sube","sube2","Subir: "+n,!i),b(v,"baja","baja2","Bajar: "+n,i===l.length-1),b(v,"quita","equis","Quitar: "+n,k==="nombre"&&l.length<2)]);
    })),
    falta.length?el("div",{cls:"ge-menu"},falta.map(function(p){return el("button",{type:"button",cls:"gd-tg","data-ge-a":"carp-aco","data-ge-x":k+"|"+p[0]+"|pon"},["+ "+p[1]])})):null]);
}
function arbol(x,c,n){
  var a=x.aco,dr=x.modo==="drive",ps=dr?GuardiaCarpeta.carpetas(a,c):[],ns=n||[GuardiaCarpeta.archivo(a,c,"jpg",1,!dr)];
  return el("ul",{cls:"ge-arb","data-no-i18n":true},ps.map(function(p,i){return el("li",{style:"--n:"+i},[ico("carp"),p])}).concat(
    ns.map(function(p){return el("li",{style:"--n:"+ps.length},[ico("nota"),p])})));
}
function destinos(o,x){
  var out=[];
  if(o.id)out.push(el("button",{type:"button",cls:"gd-ln-b","data-ge-a":"carp-conecta",disabled:o.oc},["Mi Google Drive",el("small",{},["Crea tu carpeta y la ordena por paciente"])]));
  out.push(el("button",{type:"button",cls:"gd-ln-b","data-ge-a":"carp-otro",disabled:o.oc},["Otro lugar",el("small",{},["Eliges cada vez: Archivos, iCloud, OneDrive u otra app"])]));
  if(o.id===undefined)out.push(el("p",{cls:"gd-nota"},["Revisando si Google Drive está disponible…"]));
  else if(!o.id)out.push(el("p",{cls:"gd-nota"},[o.id===null?"Sin conexión no se puede conectar Google Drive.":"Google Drive todavía no está activado."]));
  return el("div",{cls:"ge-dest"},out);
}
/* un solo campo de archivos por hoja: si se pinta otra vez mientras la persona elige la foto, la elección no se pierde */
function entrada(o){
  if(!o.inp){
    o.inp=el("input",{type:"file",accept:"image/*,application/pdf",multiple:true,"data-ge-f":"archivos"});
    o.inp.addEventListener("change",function(){var fs=Array.from(o.inp.files);o.inp.value="";if(CARP===o)eligeArchivos(fs)});
  }
  o.inp.disabled=!!o.oc;
  return o.inp;
}
function hojaCarp(){
  var o=CARP,x=GuardiaCarpeta.lee(),dr=x.modo==="drive",k=[],listo=x.modo==="otro"||(dr&&!!x.rt),c=o.c;
  var tit=o.v==="conf"?"Mi carpeta de resultados":o.v==="lista"?"Resultados en mi Drive":"Subir resultado";
  k.push(el("div",{cls:"ge-hc"},[el("h2",{id:"geHojaT",tabindex:"-1"},[tit]),el("button",{type:"button",cls:"ge-mv2","aria-label":"Cerrar","data-ge-a":"carp-cierra"},[ico("equis")])]));
  if(o.v!=="conf")k.push(el("p",{cls:"ge-hs","data-no-i18n":true},[(c.estudio?c.estudio+" · ":"")+(c.cama?"Cama "+c.cama:"Sin cama")]));
  if(!listo){
    k.push(el("p",{},["La app no guarda tus resultados. Elige dónde se quedan:"]),destinos(o,x));
  }else if(o.v==="conf"){
    k.push(el("p",{},[dr?"Se guardan en tu Google Drive. Solo tú los ves, y la app no puede ver el resto de tu Drive.":"Se guardan donde tú elijas cada vez."]));
    k.push(el("h3",{cls:"ge-etq"},["Así quedan"]),arbol(x,o.ej));
    if(dr)k.push(campo("Nombre de la carpeta principal","cr-raiz",x.aco.raiz,60),listaAcomodo("niveles",GuardiaCarpeta.NIVELES,x.aco.niveles,"Carpetas, de afuera hacia adentro"));
    k.push(listaAcomodo("nombre",GuardiaCarpeta.PARTES,x.aco.nombre,"Nombre de cada archivo"));
    if(dr)k.push(el("p",{cls:"gd-nota"},["Los cambios valen para lo que subas después. En tu Drive puedes renombrar o mover las carpetas y la app las sigue encontrando."]));
    k.push(el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-def"},["Volver al predeterminado"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-fuera"},[dr?"Desconectar mi Drive":"Cambiar de lugar"])]));
  }else if(o.v==="lista"){
    if(o.ls&&!o.ls.length)k.push(el("p",{},["Todavía no subes resultados de esta cama."]));
    if(o.ls&&o.ls.length)k.push(el("ul",{cls:"ge-arch"},o.ls.map(function(f){
      return el("li",{},[/^https:\/\//.test(f.webViewLink||"")?el("a",{href:f.webViewLink,target:"_blank",rel:"noopener noreferrer","data-no-i18n":true},[f.name]):suelto(f.name)]);
    })));
    k.push(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"carp-otra"},["Subir foto o PDF"]));
  }else{
    var ns=o.fs.map(function(p,i){return GuardiaCarpeta.archivo(x.aco,c,p.ext,o.fs.length>1?i+1:1,!dr)});
    k.push(el("p",{cls:"ge-tapa"},["Tapa el nombre y el expediente antes de tomar la foto."]));
    k.push(el("label",{cls:"gd-b gd-w ge-file"+(o.fs.length?"":" p")},[ico("clip"),o.fs.length?"Agregar otro":"Elegir foto o PDF",
      entrada(o)]));
    if(o.fs.length)k.push(el("h3",{cls:"ge-etq"},["Así se guarda"]),arbol(x,c,ns),
      el("div",{cls:"ge-botones"},[el("button",{type:"button",cls:"gd-b p",disabled:o.oc,"data-ge-a":"carp-guarda"},[dr?"Subir a mi Drive":"Elegir dónde guardar"]),
        el("button",{type:"button",cls:"gd-b",disabled:o.oc,"data-ge-a":"carp-vacia"},["Quitar"])]));
    if(!o.oc)k.push(el("button",{type:"button",cls:"ge-lig","data-ge-a":"carp-aconf"},["Cambiar el acomodo"]));
  }
  k.push(el("p",{cls:"ge-hm"+(o.mal?" ge-mal":""),role:"status"},[o.msg]));
  if(o.fin&&/^https:\/\//.test(o.fin.webViewLink||""))k.push(el("a",{cls:"gd-b gd-w",href:o.fin.webViewLink,target:"_blank",rel:"noopener noreferrer"},["Abrir la carpeta en Drive"]));
  return el("div",{cls:"ge-velo","data-ge-velo":true},[el("section",{cls:"ge-hoja",role:"dialog","aria-modal":"true","aria-labelledby":"geHojaT"},k)]);
}
function accionCarp(a,x){
  var o=CARP,t;
  if(a==="carp-sube"){t=buscaT(x);if(t){UI.edita="";limpiaEd();abreCarp("sube",camposCarp(t.q,t.c),x)}return}
  if(a==="carp-lista"){var c=tareas(est()).filter(function(y){return GuardiaDatos.normCama(y.c)===x})[0];abreCarp("lista",camposCarp("",c?c.c:x));return}
  if(a==="carp-conf"){abreCarp("conf",camposCarp("",""));return}
  if(!o)return;
  if(a==="carp-cierra")cierraCarp();
  else if(a==="carp-conecta")conectaCarp();
  else if(a==="carp-otro"){GuardiaCarpeta.pon({modo:"otro"});pinta()}
  else if(a==="carp-guarda")guardaCarp();
  else if(a==="carp-vacia"){o.fs=[];dice(o,"")}
  else if(a==="carp-aco")acomodaCarp(x);
  else if(a==="carp-aconf"){o.v="conf";o.ej=camposCarp(o.c.estudio||"BH de control",o.c.cama||"5");o.msg="";o.fin=null;pinta()}
  else if(a==="carp-otra"){o.v="sube";o.c.ms=Date.now();o.msg="";pinta()}
  else if(a==="carp-def"){delete BORR["cr-raiz"];GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(null)});dice(o,"Quedó el acomodo predeterminado.")}
  else if(a==="carp-fuera"){
    if(GuardiaCarpeta.lee().modo==="drive")GuardiaCarpeta.desconecta(URL).then(function(){dice(o,"Drive desconectado. Tus archivos siguen en tu Drive.")});
    else GuardiaCarpeta.pon({modo:""});
    pinta();
  }
}
/* vuelta de Google: se termina la conexión y se abre el acomodo */
function vueltaDrive(){
  var q=window.__GUARDIA_VUELTA;if(!q||!hayCarpeta())return;
  window.__GUARDIA_VUELTA="";
  accionCarp("carp-conf","");
  var o=CARP;o.oc=true;o.msg="Conectando tu Drive…";pinta();
  GuardiaCarpeta.vuelve(URL,q).then(function(ok){dice(o,ok?"Tu Drive quedó conectado.":"")},function(e){dice(o,deError(e),true)});
}

/* ---------- pintado: conserva foco, selección, borradores y scroll ---------- */
function pinta(){
  if(!ROOT||!CAJA)return;
  if(OCUP){PEND=true;return}
  var act=document.activeElement,f=ROOT.contains(act)?firma(act):"",ss=null,se=null;
  if(f&&act.selectionStart!=null){ss=act.selectionStart;se=act.selectionEnd}
  var dest=FOCO||f;FOCO="";
  var fk=f.indexOf("k:")===0?f.slice(2):"";
  /* los resúmenes de cama no enfocados se leen del servidor, no de un borrador viejo */
  Object.keys(BORR).forEach(function(k){
    if(k.indexOf("cs-")===0&&k!==fk){delete BORR[k];clearTimeout(T_ED[k]);delete T_ED[k]}
  });
  var y=window.scrollY;
  var ge=est();
  reparte(G&&G.sec?Object.keys((ge&&ge.p)||{}).concat(G.yo.id).filter(function(x,i,a){return a.indexOf(x)===i}):G&&G.res?G.res.m.filas.map(function(f){return f.id}):[]);
  var hs=ROOT.querySelector(".ge-hoja"),hy=hs?hs.scrollTop:0,vis=vista();
  ROOT.textContent="";
  ROOT.appendChild(vis);
  if(CARP){
    vis.inert=true;ROOT.appendChild(hojaCarp());
    if(CARP.ir){CARP.ir=false;dest="";ROOT.querySelector("#geHojaT").focus({preventScroll:true})}
    else ROOT.querySelector(".ge-hoja").scrollTop=hy;
  }
  if(dest){
    var ns=ROOT.querySelectorAll("[data-ge-k],[data-ge-a]"),n=null,i;
    for(i=0;i<ns.length;i++)if(firma(ns[i])===dest){n=ns[i];break}
    if(n){
      try{n.focus({preventScroll:true})}catch(err){n.focus()}
      if(dest===f&&ss!=null){try{n.setSelectionRange(ss,se)}catch(err){}}
    }
  }
  if(CARP&&!ROOT.contains(document.activeElement))ROOT.querySelector("#geHojaT").focus({preventScroll:true});
  if(window.scrollY!==y)window.scrollTo(0,y);
}
function pintaEstado(){
  if(!ROOT)return;
  var n=ROOT.querySelector("[data-ge-est]");
  if(n)n.textContent=estadoTexto();
}

/* ---------- acciones y eventos ---------- */
function acciona(a,x,b){
  if(a.indexOf("carp-")===0){accionCarp(a,x);return}
  switch(a){
  case "tab":
    if(TABS.some(function(t){return t[0]===x})){UI.sube=x==="equipo"&&UI.tab!==x;UI.tab=x;UI.conf="";limpiaEd();UI.menu="";if(OP.app&&OP.ir)OP.ir(x)}
    pinta();UI.sube=false;break;
  case "graf":eligePico(!!x,"",b);break;
  case "graf-paso":eligePico(x.length>1,x.slice(-1),b);break;
  case "graf-cierra":UI.pico="";pinta();break;
  case "ver-libres":UI.filtro="libres";acciona("tab","pendientes",b);window.scrollTo(0,0);break;
  case "juega":var j=juega(G.yo.id)?1:0;cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["p",G.yo.id,"j"],j)});pinta();break;
  case "img-marcador":comparteImagen(x?G.res.m:GuardiaDatos.marcador(est()),!!x);break;
  case "txt-marcador":copia(GuardiaDatos.textoMarcador(x?G.res.m:GuardiaDatos.marcador(est()),!!x),"Marcador copiado.");break;
  case "filtro":UI.filtro=x;pinta();break;
  case "nuevo-u":UI.nuevoU=!UI.nuevoU;pinta();break;
  case "cuadro":cuadroSig(x);break;
  case "cua-listo":cuadroSig(x,2);break;
  case "ed-s":BORR["ed-s-"+x]=b.getAttribute("data-ge-v")||"0";pinta();break;
  case "toma":toma(x);break;
  case "menu":UI.menu=UI.menu===x?"":x;pinta();break;
  case "toma-yo":setA(x,G.yo.id);break;
  case "suelta":setA(x,"");break;
  case "edita":abreEdita(x);break;
  case "cierra-ed":UI.edita="";limpiaEd();pinta();break;
  case "ed-u":BORR["ed-u-"+x]=BORR["ed-u-"+x]==="1"?"0":"1";pinta();break;
  case "guarda-ed":guardaEdita(x);break;
  case "borra":
    if(UI.conf==="b-"+x)borraTarea(x);else{UI.conf="b-"+x;pinta()}
    break;
  case "hoja":if(OP.abreMotivo)OP.abreMotivo(x);break;
  case "res-guarda":resultado(x);break;
  case "res-deshace":deshace(x);break;
  case "estado":estadoCama(x,b.getAttribute("data-ge-v")||"");break;
  case "agrega-cama":agregaCama();break;
  case "copia-entrega":copia(GuardiaDatos.textoEntrega(est(),new Date()),"Entrega copiada.");break;
  case "comparte-entrega":comparte({title:"Entrega de guardia",text:GuardiaDatos.textoEntrega(est(),new Date())});break;
  case "invita":UI.invita=true;pinta();window.scrollTo(0,0);break;
  case "cierra-invita":UI.invita=false;pinta();break;
  case "copia-link":copia(enlace(),"Link copiado.");break;
  case "comparte-link":comparte({title:"Guardia",text:"Pendientes de la guardia. Entra aquí:",url:enlace()});break;
  case "copia-lista":copia(GuardiaDatos.textoLista(est()),"Lista copiada.");break;
  case "nombre":cambiaNombre();break;
  case "terminar":
    if(UI.conf==="terminar"){UI.conf="";pideFin()}else{UI.conf="terminar";pinta()}
    break;
  case "no-terminar":UI.conf="";pinta();break;
  case "salir":
    if(UI.conf==="salir"){UI.conf="";salir()}else{UI.conf="salir";pinta()}
    break;
  case "crear":crearGuardia();break;
  case "unirme":unirme();break;
  case "entrar":
    var nombre=valor("nombre-yo").trim().slice(0,24);
    if(!nombre){showMsg("Escribe tu nombre o apodo.");break}
    unirEnlace(OP.secreto,nombre);break;
  case "volver":if(OP.salir)OP.salir();break;
  }
}
function onClick(ev){
  var t=ev.target&&ev.target.closest?ev.target.closest("[data-ge-a]"):null;
  if(!t||!ROOT.contains(t)||t.disabled)return;
  if(SINC)SINC.actividad();
  /* el toque ya llegó a su botón: se puede volver a pintar sin esperar a onUp */
  clearTimeout(T_OC);OCUP=false;
  MSG="";TOCA=ev.detail?ev.clientX:null;
  acciona(t.getAttribute("data-ge-a"),t.getAttribute("data-ge-x")||"",t);
  if(PEND){PEND=false;pinta()}
}
function onInput(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-k"):null;
  if(!k)return;
  BORR[k]=t.value;
  if(k.indexOf("cs-")===0){clearTimeout(T_ED[k]);T_ED[k]=setTimeout(function(){guardaCS(k,false)},800)}
  if(SINC)SINC.actividad();
}
function onChange(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-k"):null;
  if(!k)return;
  BORR[k]=t.value;
  if(k==="cr-raiz"){var ac=GuardiaCarpeta.lee().aco;ac.raiz=t.value;GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(ac)});delete BORR[k];pinta();return}
  if(k.indexOf("cs-")===0)guardaCS(k,true);
}
function onSubmit(ev){
  var f=ev.target;
  if(!f||f.getAttribute("data-ge-f")!=="agregar")return;
  ev.preventDefault();
  agregar();
}
function onToggle(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-d"):null;
  if(k)DET[k]=!!t.open;
}
function onKey(ev){
  if(SINC)SINC.actividad();
  if(ev.key==="Escape"){
    if(UI.invita){UI.invita=false;pinta()}
    else if(UI.edita){UI.edita="";limpiaEd();pinta()}
  }
}
function onDown(){
  if(SINC)SINC.actividad();
  OCUP=true;clearTimeout(T_OC);
  T_OC=setTimeout(function(){OCUP=false;if(PEND){PEND=false;pinta()}},3000);
}
function onUp(){
  clearTimeout(T_OC);
  setTimeout(function(){OCUP=false;if(PEND){PEND=false;pinta()}},250);
}
function onFoco(){if(SINC)SINC.ya()}
function onVis(){if(SINC)SINC.visible(document.visibilityState==="visible"&&!!ROOT)}
function onTick(){
  if(!ROOT)return;
  if(caducada())return;
  pintaEstado();pintaPulso();
}
/* otra pestaña del mismo aparato cambió el almacén: se junta, no se pisa */
function reemplaza(dst,src){
  Object.keys(dst).forEach(function(k){delete dst[k]});
  Object.keys(src).forEach(function(k){dst[k]=src[k]});
}
function onStorage(ev){
  if(ev&&ev.key!==null&&ev.key!==CLAVE)return;
  var x=leer();
  if(!SINC||!x.sec||x.sec!==G.sec){
    if(SINC){try{SINC.para()}catch(err){}}
    SINC=null;ARR=false;G=null;carga();
    if(ROOT){
      if(G.sec&&G.st){crea(sinEnviar());arranca();SINC.ya()}
      pinta();
    }
    return;
  }
  if(!x.st||typeof x.st!=="object")return;
  var j=GuardiaDatos.junta(est(),x.st);
  if(JSON.stringify(j)!==JSON.stringify(est()))SINC.cambia(function(e){reemplaza(e,j)});
}
function on(target,tipo,fn,cap){target.addEventListener(tipo,fn,!!cap);LIS.push([target,tipo,fn,!!cap])}
/* con la hoja abierta, Escape la cierra a ella y no a la app que está detrás */
function onEsc(ev){if(CARP&&ROOT&&ev.key==="Escape"){ev.preventDefault();ev.stopImmediatePropagation();cierraCarp()}}

function quita(){
  LIS.forEach(function(x){x[0].removeEventListener(x[1],x[2],x[3])});LIS=[];
  if(TICK)clearInterval(TICK);TICK=null;
  clearTimeout(T_OC);clearTimeout(T_AV);clearTimeout(T_AN);
  Object.keys(T_ED).forEach(function(k){clearTimeout(T_ED[k])});T_ED={};
  UI.aviso="";UI.menu="";CARP=null;
  if(SINC){try{SINC.visible(false)}catch(err){}}
  if(ROOT&&ROOT.parentNode)ROOT.parentNode.removeChild(ROOT);
  ROOT=null;CAJA=null;OCUP=false;PEND=false;
}
function ruta(t){
  if(TABS.some(function(x){return x[0]===t})&&UI.tab!==t){UI.tab=t;UI.conf="";limpiaEd();UI.menu=""}
  pinta();
}
function monta(caja,op){
  OP=op||{};
  URL=String(OP.url||URL_DEF).replace(/\/+$/,"");
  carga();
  if(ROOT)quita();
  CAJA=caja;
  ROOT=el("div",{cls:"gd ge"});
  caja.textContent="";
  caja.appendChild(ROOT);
  ROOT.addEventListener("click",onClick);
  ROOT.addEventListener("input",onInput);
  ROOT.addEventListener("change",onChange);
  ROOT.addEventListener("submit",onSubmit);
  ROOT.addEventListener("keydown",onKey);
  ROOT.addEventListener("pointerdown",onDown,true);
  ROOT.addEventListener("toggle",onToggle,true);
  on(window,"keydown",onEsc,true);
  on(window,"pointerup",onUp);
  on(window,"pointercancel",onUp);
  on(window,"focus",onFoco);
  on(window,"online",onFoco);
  on(window,"storage",onStorage);
  on(document,"visibilitychange",onVis);
  /* sin red (app de Mac, artefacto) no se sincroniza: la pantalla solo dice dónde abrirla */
  if(OP.puedeRed!==false&&G.sec&&G.st&&!caducada()){
    if(!SINC)crea(sinEnviar());
    arranca();
    SINC.ya();
  }
  PREV=clonar(est());
  TICK=setInterval(onTick,30000);
  pinta();
  vueltaDrive();
  return {ruta:ruta,quita:quita};
}

/* para la hoja de guardia y otras partes de la app: agrega tareas sin abrir la pantalla */
function mandar(op,items,cama){
  carga();
  if(!G.sec||!G.st)return false;
  if(op&&op.url)URL=String(op.url).replace(/\/+$/,"");
  if(caducada())return false;
  if(!SINC)crea(sinEnviar());
  arranca();
  var c=String(cama==null?"":cama).trim().slice(0,14),nc=GuardiaDatos.normCama(c),lista=items||[],van=0,av=0;
  SINC.cambia(function(e){
    lista.forEach(function(it){
      var q=String((it&&it.q)||"").trim().slice(0,160);
      if(!q)return;
      var dup=tareas(e).filter(function(t){return !t.x&&GuardiaDatos.normCama(t.c)===nc&&t.q===q})[0];
      if(dup){if(it.s&&!dup.s){GuardiaDatos.ponCuadro(e,G.yo.id,dup.id,1);av++}return}
      var id=GuardiaDatos.tarea(e,G.yo.id,{c:c,q:q,h:"",u:0,a:"",m:(it&&it.m)||""});
      if(it.s)GuardiaDatos.ponCuadro(e,G.yo.id,id,1);
      van++;
    });
  });
  return {n:van,av:av};
}
function resumen(){
  carga();
  if(!G.sec||!G.st)return null;
  var e=est();
  if(!e||(window.GuardiaDatos&&GuardiaDatos.caduca(e,Date.now()-86400000)))return null;
  var p=tareas(e).filter(function(t){return !t.x}),yo=G.yo.id;
  return {
    n:(e.n&&e.n[0])||"",
    pend:p.length,
    mios:p.filter(function(t){return t.a===yo}).length,
    libres:p.filter(function(t){return !t.a}).length,
    urg:p.filter(function(t){return t.u}).length
  };
}

window.GuardiaEquipo={monta:monta,mandar:mandar,resumen:resumen};
})();
