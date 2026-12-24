/* Pantallas de la guardia en equipo. Mismo estilo que ../motor.src.js: función el(), texto siempre con textContent,
   un solo listener delegado por data-ge-a. Expone globalThis.GuardiaEquipo = {monta, mandar, resumen}.
   Depende de GuardiaDatos (datos.src.js) y, para el código QR, de GuardiaQR (qr.min.js). Sin innerHTML. */
(function(){
"use strict";
if(window.GuardiaEquipo)return;

var CLAVE="guardia-equipo",URL_DEF="https://guardia-equipo.vercel.app",NS="http://www.w3.org/2000/svg";
var TABS=[["pendientes","Pendientes"],["entrega","Entrega"],["equipo","Equipo"]];
var FILTROS=[["todos","Todos"],["mios","Míos"],["libres","Libres"]];
var ESTADOS=[["estable","Estable"],["vigilar","Vigilar"],["grave","Grave"]];
var MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var PIE="Usa solo el número de cama. No escribas nombres ni expedientes.";

var G=null;                       /* {yo:{id,n}, sec, e, sucio, st} */
var SINC=null,ARR=false,OP={},URL=URL_DEF,CAJA=null,ROOT=null;
var LIS=[],TICK=null,BORR={},DET={},MSG="",ANUNC="",PREV=null,FOCO="",ASEG=false,OCUP=false,PEND=false;
var T_OC=null,T_AV=null,T_AN=null,T_ED={};
var UI={tab:"pendientes",filtro:"todos",nuevoU:false,edita:"",menu:"",conf:"",aviso:"",invita:false,cierraYo:false,uniendo:false,cerrando:""};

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
  try{localStorage.setItem(CLAVE,JSON.stringify({v:1,yo:G.yo,sec:G.sec||"",e:G.e||"",sucio:!!G.sucio,st:G.st||null}))}catch(e){}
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
  G={yo:yo,sec:"",e:typeof x.e==="string"?x.e:"",sucio:!!x.sucio,st:null};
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
/* atrasada: la hora de la tarea (hora local) ya pasó; si es menor que la hora de inicio, es del día siguiente */
function atrasada(t,e){
  if(!t.h||t.x||!e||typeof e.ini!=="number")return false;
  var m=/^(\d{1,2}):(\d{2})$/.exec(t.h);if(!m)return false;
  var ini=new Date(e.ini),d=new Date(e.ini);
  d.setHours(+m[1],+m[2],0,0);
  if(d.getTime()<ini.getTime())d.setDate(d.getDate()+1);
  return Date.now()>d.getTime();
}
function enFiltro(t){
  if(UI.filtro==="mios")return t.a===G.yo.id;
  if(UI.filtro==="libres")return !t.a;
  return true;
}
function estadoTexto(){
  if(!SINC)return "";
  var i=SINC.info()||{};
  if(i.estatus==="sin-red")return "Sin conexión, se guarda aquí";
  if(i.estatus==="llena")return "Se llenó el límite gratis del mes: sigue en este aparato, comparte la lista por WhatsApp";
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
function hecha(id){
  var t=buscaT(id);if(!t)return;
  if(t.x){UI.aviso="";cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"x"],0)});pinta();return}
  UI.aviso=id;UI.menu="";UI.edita="";limpiaEd();armaAviso();
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"x"],1)});
  pinta();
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
function deshace(id){
  delete BORR["res-"+id];UI.aviso="";clearTimeout(T_AV);
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"x"],0)});
  pinta();
}
function abreEdita(id){
  if(UI.edita===id){UI.edita="";limpiaEd();pinta();return}
  var t=buscaT(id);if(!t)return;
  limpiaEd();UI.edita=id;UI.menu="";
  BORR["ed-c-"+id]=t.c||"";BORR["ed-q-"+id]=t.q||"";BORR["ed-h-"+id]=t.h||"";
  BORR["ed-u-"+id]=t.u?"1":"0";BORR["ed-a-"+id]=t.a||"";BORR["ed-r-"+id]=t.r||"";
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
  if(t.x&&nv.r!==(t.r||""))cs.push(["r",nv.r]);
  limpiaEd();UI.edita="";
  if(cs.length)cambia(function(e){cs.forEach(function(p){GuardiaDatos.pon(e,G.yo.id,["t",id,p[0]],p[1])})});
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
function terminar(){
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
  SINC=GuardiaDatos.sincro({
    url:URL+"/api/g",secreto:G.sec,estado:G.st,autor:G.yo.id,nueva:!!nueva,
    guarda:function(e2,meta){
      if(!G)return;
      G.st=e2;
      if(meta){if(typeof meta.e==="string")G.e=meta.e;if(typeof meta.sucio==="boolean")G.sucio=meta.sucio}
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
    if(txt(vale(p,"a"))!==txt(vale(n,"a"))&&autorDe(n,"a")!==G.yo.id){
      var v=vale(n,"a");
      out.push(v?nombreDe(autorDe(n,"a"),b)+" tomó: "+desc(n):nombreDe(autorDe(n,"a"),b)+" soltó: "+desc(n));
    }
  });
  return out;
}
function alGuardar(e2){
  if(!ROOT){PREV=clonar(e2);return}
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
    var m=UI.cierraYo?"Terminaste la guardia. Se borró en todos los aparatos.":"Esta guardia ya terminó. La lista se borró de este aparato.";
    if(info.sucio){UI.cerrando=m;pinta();return}
    borraLocal(m);
    return;
  }
  if(UI.cerrando&&!info.sucio){var c=UI.cerrando;borraLocal(c);return}
  if(info.estatus==="no-existe"){
    borraLocal(UI.uniendo?"No encontré esa guardia. Revisa el link.":"Esa guardia ya no está en el servidor. Se borró de este aparato.");
    return;
  }
  if(info.estatus==="al-dia"&&info.ultimo)UI.uniendo=false;
  pinta();
}
/* quita la guardia de este aparato (no toca a los demás) */
function borraLocal(msg){
  if(!G)carga();
  if(SINC){try{SINC.para()}catch(e){}}
  SINC=null;ARR=false;
  G.sec="";G.st=null;G.e="";G.sucio=false;persiste();
  PREV=null;ANUNC="";MSG=msg||"";
  UI.edita="";UI.menu="";UI.aviso="";UI.invita=false;UI.uniendo=false;UI.conf="";UI.tab="pendientes";UI.cerrando="";
  clearTimeout(T_AV);limpiaEd();
  pinta();
}
function caducada(){
  var e=est();
  if(e&&window.GuardiaDatos&&GuardiaDatos.caduca(e,Date.now()-86400000)){
    borraLocal("Esta guardia ya terminó. La lista se borró de este aparato.");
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
  G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=true;
  MSG="";ANUNC="";UI.tab="pendientes";UI.uniendo=false;UI.cierraYo=false;PREV=null;
  persiste();
  crea(true);arranca();SINC.cambia(function(){});SINC.ya();
  pinta();
}
function unirEnlace(sec,nombre){
  /* nombre de la guardia a 0 y fin a 0 con ts viejo: lo que hay en el servidor gana */
  var st=GuardiaDatos.vacio("",G.yo.id,Date.now());
  st.n=["",0,G.yo.id];st.fin=[0,0,G.yo.id];
  G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=false;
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
  w.appendChild(el("h1",{cls:"gd-h1"},["Pendientes del equipo"]));
  w.appendChild(el("p",{cls:"gd-sub"},["Una lista para todos los de la guardia. Se abre con un link, sin cuenta."]));
  if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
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
  if(OP.salir)w.appendChild(el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"volver"},["Volver"]));
}
function conGuardia(w){
  var e=est(),nom=(e&&e.n&&e.n[0])||"Entrando…";
  w.appendChild(el("div",{cls:"ge-cab"},[
    el("div",{cls:"ge-tit"},[el("h1",{cls:"gd-h1","data-no-i18n":true},[nom]),el("p",{cls:"ge-est","data-ge-est":true},[estadoTexto()])]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"invita"},["Invitar"])
  ]));
  if(UI.invita)w.appendChild(panelInvita());
  if(ANUNC)w.appendChild(el("p",{cls:"ge-anc",role:"status","data-no-i18n":true},[ANUNC]));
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
}
function vista(){
  var w=el("div",{cls:"gd-in ge-in"});
  if(OP.puedeRed===false){w.appendChild(sinRed());return w}
  if(!G||!G.sec||!G.st)sinGuardia(w);else conGuardia(w);
  w.appendChild(el("p",{cls:"ge-pie"},[PIE]));
  return w;
}

function formNuevo(){
  return el("form",{cls:"ge-nuevo","data-ge-f":"agregar",autocomplete:"off"},[
    campo("Cama","nuevo-c","",14,"5"),
    campo("Qué hay que hacer","nuevo-q","",160,"Ej. BH de control"),
    el("button",{type:"submit",cls:"gd-b p gd-w"},["Agregar"]),
    el("details",{cls:"gd-de","data-ge-d":"hora",open:!!DET.hora},[
      el("summary",{},["Hora y prioridad"]),
      campo("Hora","nuevo-h","",undefined,undefined,"time"),
      el("div",{cls:"ge-campo"},[
        el("span",{cls:"ge-etq"},["Prioridad"]),
        el("button",{type:"button",cls:"gd-tg ge-tog"+(UI.nuevoU?" on":""),"aria-pressed":UI.nuevoU?"true":"false","data-ge-a":"nuevo-u"},["Urgente"])
      ]),
      selectCampo("Para","nuevo-a",opcionesPersonas(),"")
    ])
  ]);
}
function avisoRes(t){
  return el("div",{cls:"ge-aviso",role:"status"},[
    el("p",{cls:"ge-av-t"},["Hecho. ¿Resultado?"]),
    campo("Resultado (opcional)","res-"+t.id,"",160,"Ej. Hb 9.1"),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"res-guarda","data-ge-x":t.id},["Guardar"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"res-deshace","data-ge-x":t.id},["Deshacer"])
    ])
  ]);
}
function editor(t){
  var id=t.id,w=el("div",{cls:"ge-ed"});
  w.appendChild(campo("Cama","ed-c-"+id,"",14,"5"));
  w.appendChild(campo("Qué hay que hacer","ed-q-"+id,"",160));
  w.appendChild(campo("Hora","ed-h-"+id,"",undefined,undefined,"time"));
  w.appendChild(el("div",{cls:"ge-campo"},[
    el("span",{cls:"ge-etq"},["Prioridad"]),
    el("button",{type:"button",cls:"gd-tg ge-tog"+(BORR["ed-u-"+id]==="1"?" on":""),"aria-pressed":BORR["ed-u-"+id]==="1"?"true":"false","data-ge-a":"ed-u","data-ge-x":id},["Urgente"])
  ]));
  w.appendChild(selectCampo("Para","ed-a-"+id,opcionesPersonas(),t.a||""));
  if(t.x)w.appendChild(campo("Resultado","ed-r-"+id,"",160,"Ej. Hb 9.1"));
  var nm=OP.nombreMotivo&&t.m?OP.nombreMotivo(t.m):null;
  var conf=UI.conf==="b-"+id;
  var botones=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"guarda-ed","data-ge-x":id},["Guardar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"cierra-ed","data-ge-x":id},["Cerrar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"borra","data-ge-x":id},[conf?"Toca otra vez para borrar":"Borrar"])];
  if(nm&&OP.abreMotivo)botones.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"hoja","data-ge-x":t.m},["Ver hoja: "+nm]));
  w.appendChild(el("div",{cls:"ge-botones"},botones));
  return w;
}
function tarjeta(t){
  var e=est(),yo=G.yo.id,mia=t.a===yo,libre=!t.a,urg=!!t.u&&!t.x,at=!t.x&&atrasada(t,e);
  var meta=[];
  if(t.h)meta.push(t.h);
  if(at)meta.push(el("strong",{},["Atrasado"]));
  if(urg)meta.push(el("strong",{},["URGENTE"]));
  if(t.x)meta.push(el("span",{},["Hecha por ",suelto(nombreDe(t.xa,e))]));
  else meta.push(libre?"Libre":(mia?"Tú":suelto(nombreDe(t.a,e))));
  var metaNodos=[];
  meta.forEach(function(m,i){if(i)metaNodos.push(" · ");metaNodos.push(m)});
  var chk=el("button",{type:"button",cls:"ge-chk","aria-pressed":t.x?"true":"false",
    "aria-label":(t.x?"Desmarcar: ":"Marcar hecha: ")+t.q,"data-ge-a":"hecha","data-ge-x":t.id});
  var cuerpo=el("button",{type:"button",cls:"ge-txt","data-ge-a":"edita","data-ge-x":t.id,"aria-expanded":UI.edita===t.id?"true":"false"},[
    el("span",{cls:"ge-cama"},t.c?["Cama ",suelto(t.c)]:["Sin cama"]),
    el("span",{cls:"ge-q"},[suelto(t.q)]),
    el("span",{cls:"ge-meta"},metaNodos)
  ]);
  var acc=null,menu=null;
  if(!t.x){
    if(libre)acc=el("button",{type:"button",cls:"gd-tg ge-acc-b","data-ge-a":"toma","data-ge-x":t.id},["La tomo"]);
    else if(mia)acc=el("button",{type:"button",cls:"gd-tg on ge-acc-b","aria-pressed":"true","data-ge-a":"toma","data-ge-x":t.id},["Mía"]);
    else acc=el("button",{type:"button",cls:"gd-tg ge-acc-b","aria-expanded":UI.menu===t.id?"true":"false","data-ge-a":"menu","data-ge-x":t.id},[nombreDe(t.a,e)]);
    if(!libre&&!mia&&UI.menu===t.id)menu=el("div",{cls:"ge-menu"},[
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"toma-yo","data-ge-x":t.id},["Tomarla yo"]),
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"suelta","data-ge-x":t.id},["Dejarla libre"])
    ]);
  }
  var res=t.x&&t.r?el("p",{cls:"ge-res"},["Resultado: ",suelto(t.r)]):null;
  var ed=UI.edita===t.id?editor(t):null;
  return el("li",{cls:"ge-t"+(urg?" ge-urg":"")+(t.x?" ge-ok":"")},[
    el("div",{cls:"ge-fila"},[chk,cuerpo,acc]),menu,res,ed
  ]);
}
function vistaPendientes(){
  var e=est(),ts=tareas(e),pend=ts.filter(function(t){return !t.x}),hech=ts.filter(function(t){return t.x}),yo=G.yo.id;
  var conteo={todos:pend.length,mios:pend.filter(function(t){return t.a===yo}).length,libres:pend.filter(function(t){return !t.a}).length};
  var w=el("div",{});
  w.appendChild(el("div",{cls:"ge-filtros",role:"group","aria-label":"Ver"},FILTROS.map(function(f){
    var on=UI.filtro===f[0];
    return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"filtro","data-ge-x":f[0]},[f[1]+" ("+conteo[f[0]]+")"]);
  })));
  w.appendChild(formNuevo());
  var vis=pend.filter(enFiltro),hv=hech.filter(enFiltro);
  if(!ts.length)w.appendChild(el("p",{cls:"ge-vacio"},["Todavía no hay pendientes. Agrega el primero arriba."]));
  else if(!vis.length&&!hv.length)w.appendChild(el("p",{cls:"ge-vacio"},[
    UI.filtro==="mios"?"No tienes pendientes.":UI.filtro==="libres"?"No hay pendientes libres.":"No quedan pendientes."]));
  if(vis.length)w.appendChild(el("ul",{cls:"ge-lista"},vis.map(function(t){return tarjeta(t)})));
  if(hv.length)w.appendChild(el("details",{cls:"gd-de","data-ge-d":"hechos",open:!!DET.hechos},[
    el("summary",{},["Hechos ("+hv.length+")"]),
    el("ul",{cls:"ge-lista"},hv.map(function(t){return tarjeta(t)}))
  ]));
  if(UI.aviso){
    var at=null;hech.forEach(function(t){if(t.id===UI.aviso)at=t});
    if(at)w.appendChild(avisoRes(at));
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
  var b=el("section",{cls:"ge-cama-b"},[el("h2",{cls:"gd-sec"},k===""?["Sin cama"]:["Cama ",suelto(k)])]);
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
      return el("li",{},[el("strong",{},["Pendiente: "]),suelto(t.q+(t.h?" ("+t.h+")":"")+(t.u?" URGENTE":""))]);
    }).concat(hech.map(function(t){
      return el("li",{},[el("strong",{},["Hecho: "]),suelto(t.q+(t.r?" ("+t.r+")":""))]);
    }));
    b.appendChild(el("ul",{cls:"ge-pl"},items));
  }
  return b;
}
function vistaEntrega(){
  var e=est(),ts=tareas(e),w=el("div",{});
  var acc=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"copia-entrega"},["Copiar entrega"])];
  if(navigator.share)acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"comparte-entrega"},["Compartir"]));
  w.appendChild(el("div",{cls:"ge-acc"},acc));
  var texto=GuardiaDatos.textoEntrega(e,new Date());
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"texto",open:!!DET.texto},[
    el("summary",{},["Ver texto"]),
    el("textarea",{cls:"gd-ta gd-ta2",readonly:true},[texto])
  ]));
  camasOrden(e,ts).forEach(function(k){w.appendChild(bloqueCama(k,e,ts))});
  w.appendChild(el("section",{cls:"ge-cama-b"},[
    el("h2",{cls:"gd-sec"},["Agregar cama"]),
    campo("Número de cama","nueva-cama","",14,"5"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"agrega-cama"},["Agregar cama"])
  ]));
  return w;
}
function vistaEquipo(){
  var e=est(),ts=tareas(e),yo=G.yo.id,w=el("div",{});
  var filas=personas(e).map(function(p){
    var pe=ts.filter(function(t){return t.a===p.id&&!t.x}).length,hh=ts.filter(function(t){return t.a===p.id&&t.x}).length;
    return el("li",{},[el("strong",{"data-no-i18n":true},[p.n+(p.id===yo?" (tú)":"")]),el("span",{cls:"ge-sub"},[cuenta(pe,"pendiente","pendientes")+" · "+cuenta(hh,"hecho","hechos")])]);
  });
  var libres=ts.filter(function(t){return !t.x&&!t.a}).length;
  if(libres)filas.push(el("li",{},[el("strong",{},["Sin asignar"]),el("span",{cls:"ge-sub"},[cuenta(libres,"pendiente","pendientes")])]));
  w.appendChild(el("h2",{cls:"gd-sec"},["Personas"]));
  w.appendChild(el("ul",{cls:"ge-per","data-no-i18n":true},filas));
  if(e&&typeof e.ini==="number"&&e.ini>0){
    var cad=new Date(e.ini+72*3600000);
    w.appendChild(el("p",{cls:"gd-nota"},["Se borra sola el "+cad.getDate()+" "+MESES[cad.getMonth()]+" a las "+dd2(cad.getHours())+":"+dd2(cad.getMinutes())]));
  }
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"nombre",open:!!DET.nombre},[
    el("summary",{},["Cambiar mi nombre"]),
    campo("Mi nombre","yo-n",G.yo.n||"",24,"Por ejemplo: Ana"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"nombre"},["Guardar nombre"])
  ]));
  w.appendChild(el("div",{cls:"ge-acc"},[
    el("button",{type:"button",cls:"gd-b p","data-ge-a":"invita"},["Invitar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"copia-lista"},["Copiar lista para WhatsApp"])
  ]));
  var quiereTerminar=UI.conf==="terminar",quiereSalir=UI.conf==="salir";
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"mas",open:!!(DET.mas||quiereTerminar||quiereSalir)},[
    el("summary",{},["Más"]),
    el("p",{cls:"gd-nota"},["Terminar guardia borra la lista en todos los aparatos."]),
    el("button",{type:"button",cls:"gd-b gd-w ge-peligro","data-ge-a":"terminar"},[quiereTerminar?"Toca otra vez: se borra para todos":"Terminar guardia"]),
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
  ROOT.textContent="";
  ROOT.appendChild(vista());
  if(dest){
    var ns=ROOT.querySelectorAll("[data-ge-k],[data-ge-a]"),n=null,i;
    for(i=0;i<ns.length;i++)if(firma(ns[i])===dest){n=ns[i];break}
    if(n){
      try{n.focus({preventScroll:true})}catch(err){n.focus()}
      if(dest===f&&ss!=null){try{n.setSelectionRange(ss,se)}catch(err){}}
    }
  }
  if(window.scrollY!==y)window.scrollTo(0,y);
}
function pintaEstado(){
  if(!ROOT)return;
  var n=ROOT.querySelector("[data-ge-est]");
  if(n)n.textContent=estadoTexto();
}

/* ---------- acciones y eventos ---------- */
function acciona(a,x,b){
  switch(a){
  case "tab":
    if(TABS.some(function(t){return t[0]===x})){UI.tab=x;UI.conf="";limpiaEd();UI.menu="";if(OP.app&&OP.ir)OP.ir(x)}
    pinta();break;
  case "filtro":UI.filtro=x;pinta();break;
  case "nuevo-u":UI.nuevoU=!UI.nuevoU;pinta();break;
  case "hecha":hecha(x);break;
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
    if(UI.conf==="terminar"){UI.conf="";terminar()}else{UI.conf="terminar";pinta()}
    break;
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
  MSG="";
  acciona(t.getAttribute("data-ge-a"),t.getAttribute("data-ge-x")||"",t);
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
  pintaEstado();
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
function on(target,tipo,fn){target.addEventListener(tipo,fn);LIS.push([target,tipo,fn])}

function quita(){
  LIS.forEach(function(x){x[0].removeEventListener(x[1],x[2])});LIS=[];
  if(TICK)clearInterval(TICK);TICK=null;
  clearTimeout(T_OC);clearTimeout(T_AV);clearTimeout(T_AN);
  Object.keys(T_ED).forEach(function(k){clearTimeout(T_ED[k])});T_ED={};
  UI.aviso="";UI.menu="";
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
  var c=String(cama==null?"":cama).trim().slice(0,14),nc=GuardiaDatos.normCama(c),lista=items||[],van=0;
  SINC.cambia(function(e){
    lista.forEach(function(it){
      var q=String((it&&it.q)||"").trim().slice(0,160);
      if(!q)return;
      var dup=tareas(e).some(function(t){return !t.x&&GuardiaDatos.normCama(t.c)===nc&&t.q===q});
      if(dup)return;
      GuardiaDatos.tarea(e,G.yo.id,{c:c,q:q,h:"",u:0,a:"",m:(it&&it.m)||""});
      van++;
    });
  });
  return {n:van};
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
