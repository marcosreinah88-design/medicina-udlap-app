/* Resultados (foto o PDF) en la carpeta de cada quien. Sin DOM. Expone globalThis.GuardiaCarpeta.
   El archivo nunca pasa por el servidor de la guardia ni se guarda en la app: va del aparato al Google Drive de la persona.
   Permiso pedido: drive.file, la app solo ve lo que ella misma creó. */
(function(){
"use strict";
if(globalThis.GuardiaCarpeta)return;
var CLAVE="guardia-carpeta",PERMISO="https://www.googleapis.com/auth/drive.file",API="https://www.googleapis.com/";
var CARP="application/vnd.google-apps.folder",LADO=2600,CHICO=5000000,MAX=30000000;
/* acomodo: niveles de carpetas y partes del nombre del archivo */
var NIVELES=[["guardia","Guardia"],["paciente","Paciente"],["estudio","Estudio"],["fecha","Fecha"]];
var PARTES=[["paciente","Cama"],["estudio","Estudio"],["fecha","Fecha"],["hora","Hora"]];
var DEF={raiz:"Resultados de guardia",niveles:["guardia","paciente"],nombre:["fecha","hora","estudio"]};

function copia(x){return JSON.parse(JSON.stringify(x))}
function limpiaNombre(s,max){
  return String(s==null?"":s).replace(/[\\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+|\.+$/g,"").slice(0,max||80).trim();
}
function lista(v,ops,def){
  if(!Array.isArray(v))return def.slice();
  var ok=ops.map(function(o){return o[0]});
  return v.filter(function(x,i){return ok.indexOf(x)>=0&&v.indexOf(x)===i});
}
function acomodo(x){
  x=x&&typeof x==="object"?x:{};
  var nombre=lista(x.nombre,PARTES,DEF.nombre);
  return {raiz:limpiaNombre(x.raiz,60)||DEF.raiz,niveles:lista(x.niveles,NIVELES,DEF.niveles),nombre:nombre.length?nombre:DEF.nombre.slice()};
}
function lee(){
  var x=null;try{x=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
  x=x&&typeof x==="object"?x:{};
  return {modo:x.modo==="drive"||x.modo==="otro"?x.modo:"",aco:acomodo(x.aco),rt:typeof x.rt==="string"?x.rt:"",at:typeof x.at==="string"?x.at:"",exp:+x.exp||0,pend:x.pend&&typeof x.pend==="object"?x.pend:null};
}
function pon(cambio){
  var x=lee();Object.keys(cambio).forEach(function(k){x[k]=cambio[k]});
  localStorage.setItem(CLAVE,JSON.stringify(x));return x;
}
function dd(n){return (n<10?"0":"")+n}
function dia(ms){var d=new Date(ms);return d.getFullYear()+"-"+dd(d.getMonth()+1)+"-"+dd(d.getDate())}
/* c = {guardia, gid, cama, ck: cama normalizada, estudio, ms, ini} */
function valores(c){
  var d=new Date(c.ms);
  return {guardia:limpiaNombre(c.guardia,60)||"Guardia",paciente:c.cama?"Cama "+limpiaNombre(c.cama,20):"Sin cama",
    estudio:limpiaNombre(c.estudio,60)||"Resultado",fecha:dia(c.ms),hora:dd(d.getHours())+"."+dd(d.getMinutes())};
}
/* carpetas desde la raíz. Sin nivel Guardia, el paciente lleva el día en que empezó: la cama 5 de otra guardia es otra persona */
function carpetas(a,c){
  var v=valores(c),conG=a.niveles.indexOf("guardia")>=0;
  return [a.raiz].concat(a.niveles.map(function(n){
    return n==="paciente"&&!conG?v.paciente+" ("+dia(c.ini||c.ms)+")":v[n];
  }));
}
/* el nombre siempre dice la cama si las carpetas no la dicen */
function archivo(a,c,ext,n,suelto){
  var v=valores(c),ps=a.nombre.slice();
  if((suelto||a.niveles.indexOf("paciente")<0)&&ps.indexOf("paciente")<0)ps.unshift("paciente");
  return limpiaNombre(ps.map(function(p){return v[p]}).join(" "),150)+(n>1?" ("+n+")":"")+"."+ext;
}
async function resumen(s){
  var b=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
  return Array.from(b.slice(0,16)).map(function(x){return (x<16?"0":"")+x.toString(16)}).join("");
}
function b64u(b){return btoa(String.fromCharCode.apply(null,b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function azar(n){return b64u(crypto.getRandomValues(new Uint8Array(n)))}
function falla(cod,msg){var e=new Error(msg);e.cod=cod;return e}

/* ---------- archivos: la foto se vuelve a dibujar para quitarle ubicación y datos del celular ---------- */
async function prepara(f){
  if(f.size>MAX)throw falla("grande","El archivo pesa más de 30 MB.");
  if(f.type==="application/pdf"||/\.pdf$/i.test(f.name))return {blob:f,ext:"pdf",tipo:"application/pdf"};
  if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name))throw falla("tipo","Solo se pueden subir fotos o PDF.");
  var im;
  try{im=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){throw falla("foto","No se pudo abrir la foto. Prueba con una captura de pantalla o un PDF.")}
  var k=Math.min(1,LADO/Math.max(im.width,im.height)),cv=document.createElement("canvas");
  cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
  var x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
  if(im.close)im.close();
  var b=await new Promise(function(r){cv.toBlob(r,"image/jpeg",.9)});
  if(!b)throw falla("foto","No se pudo abrir la foto. Prueba con una captura de pantalla o un PDF.");
  return {blob:b,ext:"jpg",tipo:"image/jpeg"};
}

/* ---------- conexión con Google: código con PKCE; el secreto vive en el servidor, que no guarda nada ---------- */
async function servidor(url,cuerpo){
  var r;
  try{r=await fetch(url+"/api/drive",cuerpo?{method:"POST",headers:{"content-type":"text/plain"},body:JSON.stringify(cuerpo)}:{cache:"no-store"})}
  catch(e){throw falla("red","Sin conexión. Intenta otra vez.")}
  var j=null;try{j=await r.json()}catch(e){}
  if(r.status===401)throw falla("sesion","Google pide que conectes tu Drive otra vez.");
  if(!r.ok||!j)throw falla("srv","No se pudo conectar con Google. Intenta otra vez.");
  return j;
}
async function disponible(url){try{var j=await servidor(url);return typeof j.id==="string"?j.id:""}catch(e){return null}}
function regreso(app){return app?location.origin+location.pathname.replace(/[^\/]*$/,"")+"app.html":location.origin+"/"}
async function conecta(id,app){
  var v=azar(48),st="ge."+azar(16),r=regreso(app);
  var reto=b64u(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))));
  pon({pend:{st:st,v:v,r:r,t:Date.now()}});
  var q=new URLSearchParams({client_id:id,redirect_uri:r,response_type:"code",scope:PERMISO,access_type:"offline",prompt:"consent",state:st,code_challenge:reto,code_challenge_method:"S256"});
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?"+q);
}
/* vuelta de Google. busca = los parámetros con que regresó la página */
async function vuelve(url,busca){
  var q=new URLSearchParams(busca||""),st=q.get("state")||"";
  if(st.indexOf("ge.")!==0)return false;
  var p=lee().pend;pon({pend:null});
  if(q.get("error"))throw falla("no","No se conectó tu Drive. Puedes intentarlo cuando quieras.");
  if(!p||p.st!==st||Date.now()-p.t>1800000)throw falla("estado","No se pudo terminar la conexión. Elige otra vez «Mi Google Drive».");
  var j=await servidor(url,{a:"code",code:q.get("code"),v:p.v,r:p.r});
  if(String(j.scope||"").split(" ").indexOf(PERMISO)<0||!j.rt)throw falla("permiso","Falta dar permiso para guardar en tu Drive. Elige otra vez «Mi Google Drive».");
  pon({modo:"drive",rt:j.rt,at:j.at,exp:Date.now()+(j.dura-120)*1000});
  return true;
}
async function llave(url,nueva){
  var x=lee();
  if(!x.rt)throw falla("sesion","Google pide que conectes tu Drive otra vez.");
  if(!nueva&&x.at&&x.exp>Date.now())return x.at;
  try{
    var j=await servidor(url,{a:"ref",rt:x.rt});
    pon({at:j.at,exp:Date.now()+(j.dura-120)*1000});return j.at;
  }catch(e){if(e.cod==="sesion")pon({rt:"",at:"",exp:0});throw e}
}
async function desconecta(url){
  var rt=lee().rt;pon({rt:"",at:"",exp:0,modo:""});
  if(rt)try{await servidor(url,{a:"rev",rt:rt})}catch(e){}
}
async function g(url,ruta,op){
  op=op||{};
  for(var i=0;i<2;i++){
    var at=await llave(url,i>0),r;
    try{r=await fetch(/^https:/.test(ruta)?ruta:API+ruta,{method:op.m||"GET",body:op.b,headers:Object.assign({authorization:"Bearer "+at},op.h||{})})}
    catch(e){throw falla("red","Sin conexión. Intenta otra vez.")}
    if(r.status===401&&!i)continue;
    if(r.ok)return r;
    var j=null;try{j=await r.json()}catch(e){}
    if(/storageQuota/i.test(JSON.stringify(j||"")))throw falla("lleno","Tu Google Drive está lleno.");
    throw falla("drive","Google Drive no aceptó el archivo. Intenta otra vez.");
  }
}
var CAMPOS="id,name,webViewLink,createdTime,mimeType";
function busca(url,prop,val,extra){
  var q="appProperties has { key='"+prop+"' and value='"+val+"' } and trashed=false"+(extra||"");
  return g(url,"drive/v3/files?"+new URLSearchParams({q:q,fields:"files("+CAMPOS+")",orderBy:"createdTime",pageSize:"100"})).then(function(r){return r.json()}).then(function(j){return j.files||[]});
}
/* cada carpeta lleva una marca invisible: si la persona la renombra o la mueve en Drive, se sigue encontrando */
async function asegura(url,a,c){
  var ns=carpetas(a,c),cadena="v1",padre="",ult=null;
  for(var i=0;i<ns.length;i++){
    var niv=i?a.niveles[i-1]:"raiz";
    cadena+="/"+niv+":"+(i===0?"":niv==="guardia"?c.gid:niv==="paciente"?c.gid+":"+c.ck:ns[i]);
    var k=await resumen(cadena),h=(await busca(url,"gecarp",k," and mimeType='"+CARP+"'"))[0];
    if(!h){
      var m={name:ns[i],mimeType:CARP,appProperties:{gecarp:k}};if(padre)m.parents=[padre];
      h=await (await g(url,"drive/v3/files?fields="+CAMPOS,{m:"POST",h:{"content-type":"application/json"},b:JSON.stringify(m)})).json();
    }
    padre=h.id;ult=h;
  }
  return ult;
}
function paciente(c){return resumen("p:"+c.gid+":"+c.ck)}
async function sube(url,a,c,ps,avance){
  var carp=await asegura(url,a,c),pk=await paciente(c),out=[];
  for(var i=0;i<ps.length;i++){
    var p=ps[i];if(avance)avance(i+1,ps.length);
    if(p.hecho){out.push(p.hecho);continue}
    var meta=JSON.stringify({name:archivo(a,c,p.ext,ps.length>1?i+1:1),parents:[carp.id],appProperties:{geres:pk}}),r;
    if(p.blob.size<=CHICO){
      var lim="ge"+azar(12);
      r=await g(url,"upload/drive/v3/files?uploadType=multipart&fields="+CAMPOS,{m:"POST",h:{"content-type":"multipart/related; boundary="+lim},
        b:new Blob(["--"+lim+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+meta+"\r\n--"+lim+"\r\nContent-Type: "+p.tipo+"\r\n\r\n",p.blob,"\r\n--"+lim+"--"])});
    }else{
      var s=await g(url,"upload/drive/v3/files?uploadType=resumable&fields="+CAMPOS,{m:"POST",h:{"content-type":"application/json; charset=UTF-8","x-upload-content-type":p.tipo},b:meta});
      var a2=s.headers.get("location")||"";
      if(a2.indexOf(API)!==0)throw falla("drive","Google Drive no aceptó el archivo. Intenta otra vez.");
      r=await g(url,a2,{m:"PUT",h:{"content-type":p.tipo},b:p.blob});
    }
    /* si uno falla, al reintentar no se repiten los que ya subieron */
    p.hecho=await r.json();out.push(p.hecho);
  }
  return {carpeta:carp,archivos:out};
}
async function dePaciente(url,c){return busca(url,"geres",await paciente(c))}

globalThis.GuardiaCarpeta={CLAVE:CLAVE,NIVELES:NIVELES,PARTES:PARTES,DEF:copia(DEF),lee:lee,pon:pon,acomodo:acomodo,carpetas:carpetas,archivo:archivo,resumen:resumen,
  prepara:prepara,disponible:disponible,conecta:conecta,vuelve:vuelve,desconecta:desconecta,sube:sube,dePaciente:dePaciente};
})();
