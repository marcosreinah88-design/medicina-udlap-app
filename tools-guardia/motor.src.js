/* Modo guardia: motivo de consulta por grupo (adultos, gineco-obstetricia, pediatría), alarmas, preguntas, pedidos, dosis y nota de ingreso.
   Archivo armado por tools-guardia/build.py. No editar site/guardia.js a mano.
   En el hub se abre con #guardia, #guardia~<motivo> y #guardia~<motivo>~<alarma|preguntar|pedir|dosis|nota>.
   Lo que se marca del paciente vive solo en sessionStorage («guardia-sesion»), nunca en el almacenamiento local del aparato.
   Única llave de localStorage: «carrera-guardia-mias» (lo del hospital: dosis, claves, formato; no datos de pacientes). */
(function(){
"use strict";
if(window.Guardia)return;
var DATOS=/*DATOS*/null,CSS=/*CSS*/"";
var CLAVE="guardia-sesion",CLAVE_GRUPO="guardia-grupo",CLAVE_MIAS="carrera-guardia-mias";
var TITULO=document.title;
var PESTANAS=[["alarma","Alarma"],["preguntar","Preguntar"],["pedir","Pedir"],["dosis","Dosis"],["nota","Nota"]];
var GRUPOS=[["adulto","Adultos"],["gineco","Gineco-obstetricia"],["pediatria","Pediatría"]];
var AVISO="Apoyo para la guardia. No sustituye el juicio clínico: confirma cada dosis con tu residente o médico adscrito. † Complemento de fuentes públicas (diciembre 2026), no de tus apuntes.";
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>';
var ICO_AVISO='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5L22 20.5H2z"/><path d="M12 10v4.5M12 17.2v.4"/></svg>';
/* signos vitales: clave, etiqueta, modo de teclado, ejemplo */
var VITALES=[["ta","TA","text","120/80"],["fc","FC","numeric","88"],["fr","FR","numeric","16"],["temp","Temp","decimal","36.5"],["sat","SatO2","numeric","96"],["glu","Glucosa","decimal","110"]];
/* campos de la nota; el formato original es exactamente la nota de siempre */
var CAMPOS=["fecha","motivo","paciente","vitales","antecedentes","padecimiento","exploracion","resultados","diagnostico","plan"];
var ORIG=["NOTA DE INGRESO","Fecha y hora: {fecha}","Motivo de consulta: {motivo}.","Paciente: {paciente}.","Signos vitales: {vitales}.",
  "Antecedentes: {antecedentes}","Padecimiento actual: {padecimiento}","Exploración física: {exploracion}","Resultados relevantes: {resultados}",
  "Diagnóstico: {diagnostico}","Plan: {plan}","Pronóstico: ___","Elaboró: ___"].join("\n");
var CAMPOS_SESION=["q","e","r","p","s","d","v","k"];
var M={};DATOS.m.forEach(function(m){M[m.id]=m});
var HUB=null,S=null,CONF=null,EDITA="",BORRADOR={},FMT_AB=false,CARGAS={};
var CAMA_M="",MANDA_ST="";

/* ---------- utilidades ---------- */
function norm(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function dd(n){return (n<10?"0":"")+n}
/* crea elementos; el texto siempre entra como textContent. attrs: false/null/undefined no se pone; true = atributo vacío */
function el(tag,attrs,kids){
  var e=document.createElement(tag),k;
  for(k in attrs||{}){var v=attrs[k];if(v===undefined||v===null||v===false)continue;
    if(k==="cls")e.className=v;else e.setAttribute(k,v===true?"":String(v))}
  (kids||[]).forEach(function(c){if(c===null||c===undefined||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c)});
  return e;
}
function cuenta(n,uno,varios){return n+" "+(n===1?uno:varios)}
function grupoNom(g){for(var i=0;i<GRUPOS.length;i++)if(GRUPOS[i][0]===g)return GRUPOS[i][1];return ""}
function grupoDe(m){return m.g?m.g[0]:"adulto"}
function esPed(m){return grupoDe(m)==="pediatria"}
function secciones(g){var out=[];DATOS.m.forEach(function(m){if(grupoDe(m)===g&&out.indexOf(m.g[1])<0)out.push(m.g[1])});return out}
function sinPunto(s){return String(s).replace(/\.\s*$/,"")}
function etiquetaGrupo(m){return grupoDe(m)==="adulto"?null:el("span",{cls:"gd-etq"},[grupoNom(grupoDe(m))])}

/* ---------- sesión: solo sessionStorage, nunca el almacenamiento local ---------- */
function vacia(id){return {m:id,q:{},e:{},peso:"",r:{},p:{},s:{},d:{},v:{},k:{}}}
function sesion(){
  if(S)return S;
  var x=null;try{x=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
  if(!x||typeof x!=="object")x={};
  S=vacia(x.m);
  CAMPOS_SESION.forEach(function(k){if(x[k]&&typeof x[k]==="object"&&!Array.isArray(x[k]))S[k]=x[k]});
  if(typeof x.peso==="string")S.peso=x.peso;
  if(typeof x.txt==="string"){S.txt=x.txt;S.tg=typeof x.tg==="string"?x.tg:"";S.tf=typeof x.tf==="number"?x.tf:Date.now()}
  ["v","k"].forEach(function(k){Object.keys(S[k]).forEach(function(c){if(typeof S[k][c]!=="string")delete S[k][c]})});
  return S;
}
function guarda(){try{sessionStorage.setItem(CLAVE,JSON.stringify(S));return true}catch(e){return false}}
function marcas(x){
  return ["q","e","r","p","s","d","v","k"].some(function(k){return Object.keys(x[k]||{}).length>0})||x.peso.trim()!==""||x.txt!==undefined;
}
function nuevaHoja(id){S=vacia(id);guarda()}
/* grupo elegido en la pantalla de inicio; aparte de la sesión */
function grupoGuardado(){var g=null;try{g=sessionStorage.getItem(CLAVE_GRUPO)}catch(e){}return grupoNom(g)?g:"adulto"}
function fijaGrupo(g){try{sessionStorage.setItem(CLAVE_GRUPO,g)}catch(e){}}

/* ---------- Mis notas del hospital: la única llave de localStorage ---------- */
function leeMias(){
  var x=null;try{x=JSON.parse(localStorage.getItem(CLAVE_MIAS))}catch(e){}
  if(!x||typeof x!=="object")x={};
  return {m:x.m&&typeof x.m==="object"?x.m:{},f:x.f&&typeof x.f==="object"?x.f:{}};
}
function miTexto(e){return e&&typeof e.t==="string"?e.t:""}
function guardaMias(mias){try{localStorage.setItem(CLAVE_MIAS,JSON.stringify({v:1,m:mias.m,f:mias.f}));return true}catch(e){return false}}

/* ---------- cálculos (funciones puras) ---------- */
/* peso válido: adulto y gineco 30 a 250 kg; pediatría 0.5 a 80 kg. Acepta coma o punto. Fuera de rango o mal escrito, null. */
function peso(v,ped){
  var n=v,lo=ped?0.5:30,hi=ped?80:250;
  if(typeof v==="string"){v=v.trim().replace(",",".");if(!/^\d+(\.\d+)?$/.test(v))return null;n=+v}
  return typeof n==="number"&&isFinite(n)&&n>=lo&&n<=hi?n:null;
}
/* c = [min, max, tope, unidad, etiqueta opcional, dosis mínima opcional] por kg. Devuelve {min,max,tope} o null. Tope 0 = sin tope. */
function dosis(c,p,ped){
  var w=peso(p,ped);
  if(w===null||!c||c.length<4)return null;
  var a=c[0]*w,b=c[1]*w,t=c[2],tope=t>0&&(a>t||b>t);
  if(t>0){a=Math.min(a,t);b=Math.min(b,t)}
  if(c[5]>0){a=Math.max(a,c[5]);b=Math.max(b,c[5])}
  return {min:a,max:b,tope:tope};
}
/* ≥100 a entero; 10 a 100, 1 decimal; 1 a 10, 2 decimales; menos de 1, 3 decimales (0.045 no se vuelve 0.05) */
function redondea(x){var d=x>=100?0:x>=10?1:x>=1?2:3;return String(+x.toFixed(d))}
function linea(c,p,ped){
  var r=dosis(c,p,ped),w=peso(p,ped);
  if(!r)return "";
  var v=r.min===r.max?redondea(r.min)+" "+c[3]:redondea(r.min)+" a "+redondea(r.max)+" "+c[3];
  return (c[4]?c[4]+" para ":"Para ")+w+" kg: "+v+(r.tope?" (tope)":"");
}
/* lista en español: «a, b y c»; «y» cambia a «e» antes de i o hi (no hie) */
function lista(v){
  if(v.length<2)return v[0];
  var ult=v[v.length-1],y=/^(i|hi(?!e))/.test(norm(ult))?"e":"y";
  return v.slice(0,-1).join(", ")+" "+y+" "+ult;
}

/* ---------- nota ---------- */
function marcados(items,marca,valor){return items.filter(function(x,i){return marca[i]===valor})}
/* los campos de la nota: texto que entra en cada campo de la plantilla */
function campos(m,r,p,f){
  var q=r.q||{},e=r.e||{},al=r.r||{},es=r.p||{},sos=r.s||{},dr=r.d||{},v=r.v||{},k=r.k||{};
  var pd=esPed(m),w=peso(p,pd),mq=m.q||[],me=m.e||[],mr=m.r||[],mp=m.p||[],ms=m.s||[],md=m.d||[],mc=m.c||[];
  var si=marcados(mq,q,1).map(function(x){return x[1]}),no=marcados(mq,q,0).map(function(x){return x[1]});
  var ci=marcados(me,e,1).map(function(x){return x[1]}),sn=marcados(me,e,0).map(function(x){return x[1]});
  var alarmas=marcados(mr,al,1).map(function(x){return sinPunto(x[0])});
  var pedidos=mp.filter(function(x,i){return es[i]===1||es[i]===2}).map(function(x){return sinPunto(x[0])});
  var sosp=ms.filter(function(x,i){return sos[i]>0}),sospP=ms.filter(function(x,i){return sos[i]===1||sos[i]===2});
  /* cuadro lleno: ya hay resultado, se deja el espacio para escribirlo */
  var conRes=marcados(mp,es,3).map(function(x){return sinPunto(x[0])}).concat(marcados(ms,sos,3).map(function(x){return sinPunto(x[1])}));
  var indic=marcados(md,dr,1);
  var escalas=mc.filter(function(c){return k[c[0]]}).map(function(c){return sinPunto(k[c[0]])});
  /* paciente: «mujer de 54 años»; solo si se llenó algo */
  var edad=String(v.edad||"").trim(),sexo=String(v.sexo||"").trim();
  var eT=/^\d+(\.\d+)?$/.test(edad)?edad+" años":edad;
  var pac=sexo&&eT?sexo+" de "+eT:(sexo||eT);
  /* signos vitales: lo llenado sustituye al ___ */
  var vit=["TA "+(v.ta?v.ta+" mmHg":"___/___ mmHg"),"FC "+(v.fc||"___")+" lpm","FR "+(v.fr||"___")+" rpm",
    "Temp "+(v.temp||"___")+" °C","SatO2 "+(v.sat||"___")+" %","glucosa capilar "+(v.glu||"___")+" mg/dL"];
  if(w)vit.push("peso "+w+" kg");
  var pa=[m.t[0]];
  if(si.length)pa.push("Refiere "+lista(si)+".");
  if(no.length)pa.push("Niega "+lista(no)+".");
  var padecimiento=pa.join(" ");
  if(alarmas.length)padecimiento+="\nDatos de alarma: "+alarmas.join("; ")+".";
  var ex="Estado general y mental ___.";
  if(ci.length)ex+=" Con "+lista(ci)+".";
  if(sn.length)ex+=" Sin "+lista(sn)+".";
  var resultados=(conRes.length?conRes.map(function(x){return x+": ___"}).join("\n"):"___")+(escalas.length?"\nEscalas: "+escalas.join("; ")+".":"");
  var diagnostico=m.t[1]+(sosp.length?" A descartar: "+sosp.map(function(x){return sinPunto(x[0])}).join("; ")+".":"");
  var se=pedidos.concat(sospP.map(function(x){return sinPunto(x[1])}));
  var plan=m.t[2];
  if(se.length)plan+="\nSe solicita: "+se.join("; ")+".";
  if(indic.length)plan+="\nIndicaciones:\n"+indic.map(function(d){
    var c=d.c?linea(d.c,w,pd):"";
    return "- "+d.n+": "+sinPunto(d.x)+"."+(c?" ("+c.replace(/ \(tope\)$/,", con tope")+")":"");
  }).join("\n");
  return {
    fecha:dd(f.getDate())+"/"+dd(f.getMonth()+1)+"/"+f.getFullYear()+" "+dd(f.getHours())+":"+dd(f.getMinutes()),
    motivo:m.n,paciente:pac,vitales:vit.join(", "),
    antecedentes:"alergias ___; enfermedades ___; medicamentos ___; cirugías ___.",
    padecimiento:padecimiento,exploracion:ex,resultados:resultados,diagnostico:diagnostico,plan:plan
  };
}
/* sustituye los campos con función (nunca con cadena, para que $& no se interprete). Un renglón cuyos campos están todos vacíos se omite */
function aplica(plant,c){
  return plant.split("\n").filter(function(linea){
    var hay=false,algo=false;
    linea.replace(/\{(\w+)\}/g,function(t,k){if(CAMPOS.indexOf(k)>=0){hay=true;if(c[k])algo=true}return t});
    return !hay||algo;
  }).map(function(linea){
    return linea.replace(/\{(\w+)\}/g,function(t,k){return CAMPOS.indexOf(k)>=0?c[k]:t});
  }).join("\n");
}
/* nota de ingreso en texto plano (NOM-004). Lo no contestado no aparece. formato opcional: plantilla propia */
function nota(m,resp,p,fecha,formato){
  var f=fecha||new Date(),plant=typeof formato==="string"&&formato.trim()?formato:ORIG;
  return aplica(plant,campos(m,resp||{},p,f));
}
/* la fecha de la nota se fija al primer cambio (x.tf) para que la comparación sea directa */
function fechaNota(x){return x.tf?new Date(x.tf):new Date()}

/* ---------- pantallas ---------- */
function pinta(C,nodos){
  C.el.textContent="";nodos.forEach(function(n){if(n)C.el.appendChild(n)});
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var h=C.el.querySelector("h1");if(h)h.focus({preventScroll:true});
}
/* ---------- pendientes del equipo (tools-guardia/equipo) ---------- */
/* solo con red: el servidor no se alcanza desde la app de Mac ni desde el artefacto */
function puedeRed(){
  var h=String(location.hostname||"");
  return location.protocol!=="app:"&&(/(^|\.)github\.io$/.test(h)||h==="localhost"||h==="127.0.0.1");
}
function urlEq(){
  return typeof window.__GUARDIA_EQUIPO_URL==="string"&&window.__GUARDIA_EQUIPO_URL?window.__GUARDIA_EQUIPO_URL:"https://guardia-equipo.vercel.app";
}
function resumenEq(){return window.GuardiaEquipo&&GuardiaEquipo.resumen?GuardiaEquipo.resumen():null}
/* monta la pantalla de pendientes dentro del hub; quita() al salir (ver quitaEq) */
function equipo(C,tab){
  quitaEq(C);
  C.v="equipo";C.m=null;C.pend=null;C.tab=null;C.pos="equipo"+(tab?"~"+tab:"");
  EDITA="";BORRADOR={};
  C.el.textContent="";
  var caja=el("div",{cls:"gd-eqv"});
  C.el.appendChild(caja);
  var sc=C.el.parentNode;if(sc)sc.scrollTop=0;
  if(!window.GuardiaEquipo){caja.appendChild(el("p",{cls:"gd-no",role:"status"},["No se pudo abrir la lista del equipo."]));return}
  C.eq=GuardiaEquipo.monta(caja,{
    url:urlEq(),app:true,puedeRed:puedeRed(),
    ir:function(t){C.pos="equipo~"+t;try{history.replaceState(null,"","#guardia~"+C.pos)}catch(e){}},
    salir:function(){C.ir("")},
    abreMotivo:function(id){C.ir(id+"~alarma")},
    nombreMotivo:function(id){return M[id]?M[id].n:null}
  });
  C.eq.ruta(tab||"pendientes");
}
function quitaEq(C){
  if(C&&C.eq){var q=C.eq;C.eq=null;try{q.quita()}catch(e){}}
}
/* recorta a un máximo de caracteres sin partir una palabra */
function recorta(s,max){
  s=String(s==null?"":s).trim();
  if(s.length<=max)return s;
  var c=s.slice(0,max),i=c.lastIndexOf(" ");
  return (i>0?c.slice(0,i):c).replace(/[\s,;:.]+$/,"");
}
function inicio(C){
  var x=sesion(),g=grupoGuardado(),r=resumenEq();
  C.v="inicio";C.m=null;C.pend=null;C.pos="";EDITA="";BORRADOR={};
  var nodos=[el("h1",{cls:"gd-h1",tabindex:"-1"},["Modo guardia"]),el("p",{cls:"gd-sub"},["Elige el motivo de consulta."])];
  if(x.m&&M[x.m]&&marcas(x))nodos.push(el("button",{type:"button",cls:"gd-b p gd-w","data-gd-a":"ir","data-gd-x":x.m},["Seguir con: "+M[x.m].n]));
  nodos.push(el("button",{type:"button",cls:"gd-eqc","data-gd-a":"ir","data-gd-x":"equipo"},[
    el("span",{cls:"gd-eqc-t"},["Pendientes del equipo"]),
    el("span",{cls:"gd-eqc-s"},[r?cuenta(r.pend,"pendiente","pendientes")+" · "+cuenta(r.mios,"mío","míos")+" · "+cuenta(r.urg,"urgente","urgentes"):"Una lista para toda tu guardia"])]));
  nodos.push(el("div",{cls:"gd-gr",role:"group","aria-label":"Grupo de pacientes"},GRUPOS.map(function(p){
    var on=p[0]===g;
    return el("button",{type:"button",cls:"gd-gb"+(on?" on":""),"aria-pressed":on?"true":"false","data-gd-a":"grupo","data-gd-x":p[0]},[p[1]]);
  })));
  nodos.push(el("label",{cls:"gd-lbl","for":"gdBusca"},["Buscar motivo"]),
    el("input",{id:"gdBusca",cls:"gd-busca",type:"search",autocomplete:"off",autocapitalize:"none",spellcheck:"false",enterkeyhint:"search"}),
    el("p",{id:"gdNo",cls:"gd-no",role:"status"}),
    el("div",{id:"gdRej",cls:"gd-rej-w"}),
    el("p",{cls:"gd-av"},[AVISO]));
  pinta(C,nodos);
  rejilla("");
}
function botonMotivo(m,etiqueta){
  return el("button",{type:"button",cls:"gd-m","data-gd-a":"ir","data-gd-x":m.id},[
    el("span",{cls:"gd-mn"},[m.n]),etiqueta&&grupoDe(m)!=="adulto"?el("span",{cls:"gd-etq"},[grupoNom(grupoDe(m))]):null]);
}
/* sin búsqueda: los motivos del grupo, bajo el encabezado de su sección. Con búsqueda: una sola lista de todos los grupos */
function rejilla(q){
  var caja=document.getElementById("gdRej"),msg=document.getElementById("gdNo");
  if(!caja||!msg)return;
  var t=norm(q).split(/\s+/).filter(Boolean),nodos=[],v=[];
  caja.textContent="";
  if(t.length){
    v=DATOS.m.filter(function(m){var s=norm(m.n+" "+m.b);return t.every(function(w){return s.indexOf(w)>=0})});
    nodos=[el("div",{cls:"gd-rej"},v.map(function(m){return botonMotivo(m,true)}))];
    msg.textContent=v.length?"":"No hay motivos con «"+String(q).trim()+"». Prueba con otra palabra, por ejemplo «dolor» o «abdomen».";
  }else{
    var g=grupoGuardado();
    secciones(g).forEach(function(s){
      nodos.push(el("h2",{cls:"gd-sec"},[s]));
      nodos.push(el("div",{cls:"gd-rej"},DATOS.m.filter(function(m){return grupoDe(m)===g&&m.g[1]===s}).map(function(m){return botonMotivo(m,false)})));
    });
    msg.textContent=nodos.length?"":"Todavía no hay motivos en este grupo.";
  }
  nodos.forEach(function(n){caja.appendChild(n)});
}
function motivo(C,m,tab){
  var x=sesion(),pend=null;
  if(x.m!==m.id){if(x.m&&M[x.m]&&marcas(x))pend=M[x.m];else nuevaHoja(m.id)}
  if(!C.m||C.m.id!==m.id){EDITA="";BORRADOR={};MANDA_ST=""}
  C.v="motivo";C.m=m;C.tab=tab;C.pend=pend;C.pos=m.id+"~"+tab;
  var tabs=el("div",{cls:"gd-tabs",role:"tablist","aria-label":"Secciones del motivo"},PESTANAS.map(function(p){
    var on=p[0]===tab;
    return el("button",{type:"button",role:"tab",id:"gdT-"+p[0],cls:"gd-tab"+(on?" on":""),"aria-selected":on?"true":"false",
      tabindex:on?"0":"-1","aria-controls":"gdP","data-gd-a":"tab","data-gd-x":p[0]},[p[1]]);
  }));
  C.pan=el("div",{id:"gdP",cls:"gd-pan",role:"tabpanel","aria-labelledby":"gdT-"+tab});
  var ban=null;
  if(pend)ban=el("div",{cls:"gd-ban",role:"status"},[el("p",{},["Tienes una nota de "+pend.n+" sin terminar."]),
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"ir","data-gd-x":pend.id},["Seguir"]),
      el("button",{type:"button",cls:"gd-b","data-gd-a":"cero","data-gd-x":m.id},["Empezar de cero"])])]);
  pinta(C,[el("h1",{cls:"gd-h1",tabindex:"-1"},[m.n,etiquetaGrupo(m)]),ban,el("p",{id:"gdCarga",cls:"gd-no",role:"status"}),tabs,C.pan,fuentes(m)]);
  pintaPanel(C);
}
function pintaPanel(C){
  var x=sesion(),P={alarma:alarmas,preguntar:preguntas,pedir:pedir,dosis:dosisPanel,nota:notaPanel};
  C.pan.textContent="";
  P[C.tab](C.m,x,C.pend).forEach(function(n){if(n)C.pan.appendChild(n)});
}
/* botón de marca: verde lleno cuando está puesta; tocarlo otra vez la quita */
function tg(blk,i,v,on,txtOn,txtOff,dis){
  return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false",disabled:!!dis,
    "data-gd-a":"mk","data-gd-x":blk,"data-gd-i":i,"data-gd-v":v},[on?txtOn:txtOff]);
}
/* estudios: el cuadro de pendientes. Pedido, vacío; ya se mandó, mitad en diagonal; con resultado, lleno. Cada toque avanza */
var CUADRO=["Pedido","Falta resultado","Con resultado"];
function trio(blk,i,v,q,dis){
  if(!v)return tg(blk,i,1,false,"Pedido","Pedir",dis);
  return el("div",{cls:"gd-tri"},[
    el("button",{type:"button",cls:"gd-tg gd-trb",disabled:!!dis,"aria-label":CUADRO[v-1]+": "+q,"data-gd-a":"cua","data-gd-x":blk,"data-gd-i":i,"data-gd-v":1},[
      el("span",{cls:"gd-cua gd-c"+(v-1),"aria-hidden":"true"}),CUADRO[v-1]]),
    el("button",{type:"button",cls:"gd-b gd-trq",disabled:!!dis,"aria-label":"Quitar: "+q,"data-gd-a":"mk","data-gd-x":blk,"data-gd-i":i,"data-gd-v":v},["Quitar"])]);
}
function alarmas(m,x,pend){
  var k=[el("h2",{cls:"gd-sec"},["Señales de alarma"]),
    el("ul",{cls:"gd-al"},m.r.map(function(r,i){
      return el("li",{},[el("strong",{},[r[0]]),el("p",{},[r[1]]),tg("r",i,1,x.r[i]===1,"Presente","Presente",pend)]);
    }))];
  if(m.a.length)k.push(el("h2",{cls:"gd-sec"},["Algoritmos"]),
    el("ul",{cls:"gd-ln"},m.a.map(function(a){
      return el("li",{},[el("button",{type:"button",cls:"gd-ln-b","data-gd-a":"algo","data-gd-x":a[0]},[a[1],el("small",{},["Mapa completo"])])]);
    })));
  return k;
}
function campoVital(k,txt,modo,ej,v,dis){
  var id="gdV-"+k,inp=el("input",{id:id,cls:"gd-vi",type:"text",inputmode:modo,autocomplete:"off",enterkeyhint:"next",
    maxlength:k==="edad"?"30":"12",placeholder:ej,disabled:!!dis,"data-gd-vit":k});
  inp.value=v[k]||"";
  return el("div",{cls:"gd-vc"},[el("label",{cls:"gd-vl","for":id},[txt]),inp]);
}
function sexoBoton(val,txt,v,dis){
  var on=v.sexo===val;
  return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false",disabled:!!dis,
    "data-gd-a":"sexo","data-gd-x":val},[txt]);
}
function vitales(x,pend){
  var v=x.v;
  return [el("h2",{cls:"gd-sec"},["Signos vitales"]),
    el("div",{cls:"gd-vit"},[
      campoVital("edad","Edad","text",false,v,pend),
      el("div",{cls:"gd-vc"},[el("span",{cls:"gd-vl",id:"gdSexoTt"},["Sexo"]),
        el("div",{cls:"gd-sx",role:"group","aria-labelledby":"gdSexoTt"},[sexoBoton("mujer","Mujer",v,pend),sexoBoton("hombre","Hombre",v,pend)])]),
      campoVital("ta","TA","text","120/80",v,pend),
      campoVital("fc","FC","numeric","88",v,pend),
      campoVital("fr","FR","numeric","16",v,pend),
      campoVital("temp","Temp","decimal","36.5",v,pend),
      campoVital("sat","SatO2","numeric","96",v,pend),
      campoVital("glu","Glucosa","decimal","110",v,pend)])];
}
function preguntas(m,x,pend){
  var out=vitales(x,pend),bl=[["q","Interrogatorio",m.q,x.q],["e","Exploración",m.e,x.e]];
  bl.forEach(function(b){
    out.push(el("div",{cls:"gd-cab"},[el("h2",{cls:"gd-sec"},[b[1]]),el("span",{cls:"gd-cnt"},[Object.keys(b[3]).length+" de "+b[2].length])]));
    b[2].forEach(function(it,i){
      var v=b[3][i];
      out.push(el("div",{cls:"gd-row"},[el("p",{cls:"gd-rt"},[it[0]]),
        el("div",{cls:"gd-yn",role:"group","aria-label":it[0]},[
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===1?"true":"false",disabled:!!pend,"data-gd-a":"mk","data-gd-x":b[0],"data-gd-i":i,"data-gd-v":1},["Sí"]),
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===0?"true":"false",disabled:!!pend,"data-gd-a":"mk","data-gd-x":b[0],"data-gd-i":i,"data-gd-v":0},["No"])])]));
    });
  });
  return out;
}
function calcFila(c,x,pend){
  var t=x.k[c[0]],k=[el("button",{type:"button",cls:"gd-b gd-calc-b","data-gd-a":"calc","data-gd-x":c[0],disabled:!!pend},[c[1]])];
  if(t)k.push(el("p",{cls:"gd-calc-t"},[t]),el("button",{type:"button",cls:"gd-b","data-gd-a":"quita","data-gd-x":c[0],disabled:!!pend},["Quitar"]));
  return el("li",{cls:"gd-calc"+(t?" on":"")},k);
}
/* lo marcado en Pedir y Dosis que se puede mandar a pendientes. Estudios: su nombre; «según sospecha»: el texto de los estudios; fármacos: sin la dosis */
function marcadosPara(m,x){
  var out=[];
  (m.p||[]).forEach(function(p,i){if(x.p[i]===1||x.p[i]===2)out.push({q:sinPunto(p[0]),m:m.id,s:x.p[i]-1})});
  (m.s||[]).forEach(function(s,i){if(x.s[i]===1||x.s[i]===2)out.push({q:sinPunto(s[1]),m:m.id,s:x.s[i]-1})});
  (m.d||[]).forEach(function(d,i){if(x.d[i]===1)out.push({q:"Aplicar: "+sinPunto(d.n),m:m.id})});
  return out;
}
/* la cama y el último mensaje viven solo en memoria (no en sessionStorage) */
function mandarSeccion(m,x,pend){
  if(pend)return null;
  var lista=marcadosPara(m,x);
  if(!lista.length)return null;
  var k=[el("h2",{cls:"gd-sec"},["Mandar a pendientes"])];
  if(!puedeRed()||!resumenEq()){
    k.push(el("p",{cls:"gd-nota"},["Para mandarlos, primero comparte la lista con tu equipo."]),
      el("button",{type:"button",cls:"gd-b p","data-gd-a":"ir","data-gd-x":"equipo"},["Compartir pendientes con mi equipo"]));
    return el("section",{cls:"gd-mand"},k);
  }
  var inp=el("input",{id:"gdMandaCama",cls:"gd-busca",type:"text",maxlength:"14",autocomplete:"off",spellcheck:"false"});
  inp.value=CAMA_M;
  k.push(el("label",{cls:"gd-lbl","for":"gdMandaCama"},["Cama"]),inp,
    el("button",{type:"button",cls:"gd-b p gd-w","data-gd-a":"mandar"},["Mandar "+lista.length+" a pendientes"]),
    el("p",{id:"gdMandaSt",cls:"gd-no",role:"status"},[MANDA_ST]));
  return el("section",{cls:"gd-mand"},k);
}
function mandarAccion(C){
  if(C.pend||!C.m)return;
  var inp=C.el.querySelector("#gdMandaCama");
  CAMA_M=String(inp?inp.value:CAMA_M).trim().slice(0,14);
  var lista=marcadosPara(C.m,sesion()).map(function(it){return {q:recorta(it.q,160),m:it.m,s:it.s||0}});
  var ok=null;
  try{ok=lista.length?GuardiaEquipo.mandar({url:urlEq()},lista,CAMA_M):null}catch(e){ok=null}
  var donde=CAMA_M?" a la cama "+CAMA_M:"";
  MANDA_ST=ok?(ok.n===0?(ok.av?"Ya estaban en la lista. Se marcó lo que ya se mandó.":"Ya estaban en la lista."):(ok.n===1?"1 pendiente enviado":ok.n+" pendientes enviados")+donde+"."):
    "No se pudo mandar. Comparte primero la lista con tu equipo.";
  repinta(C,'[data-gd-a="mandar"]');
}
function pedir(m,x,pend){
  var out=[];
  if(m.c.length)out.push(el("h2",{cls:"gd-sec"},["Escalas y cálculos"]),el("ul",{cls:"gd-calcs"},m.c.map(function(c){return calcFila(c,x,pend)})));
  out.push(el("h2",{cls:"gd-sec"},["A todos"]),
    el("ul",{cls:"gd-pl"},m.p.map(function(p,i){return el("li",{},[el("strong",{},[p[0]]),el("p",{},[p[1]]),trio("p",i,x.p[i],p[0],pend)])})),
    el("h2",{cls:"gd-sec"},["Según sospecha"]),
    el("ul",{cls:"gd-pl"},m.s.map(function(s,i){return el("li",{},[el("strong",{},[s[0]]),el("p",{},[s[1]]),trio("s",i,x.s[i],s[0],pend)])})));
  var ms=mandarSeccion(m,x,pend);if(ms)out.push(ms);
  return out;
}
function tarjeta(d,i,v,pd,x,pend){
  var k=[el("h3",{cls:"gd-dn"},[d.n]),el("p",{cls:"gd-dp"},["Para: "+d.p]),el("p",{cls:"gd-dx"},[d.x])];
  if(v&&d.c)k.push(el("p",{cls:"gd-cl"},[linea(d.c,v,pd)]));
  if(d.w){var ic=el("span",{cls:"gd-ic"});ic.setAttribute("aria-hidden","true");ic.innerHTML=ICO_AVISO;
    k.push(el("p",{cls:"gd-cu"},[ic,el("span",{},[d.w])]))}
  k.push(tg("d",i,1,x.d[i]===1,"Indicado","Indicar",pend));
  return el("article",{cls:"gd-dr"},k);
}
/* raw es el texto del campo de peso; con raw vacío no hay cálculo ni aviso */
function dosisSal(m,raw,msg,out,x,pend){
  var pd=esPed(m),v=peso(raw,pd),txt=String(raw||"").trim();
  msg.textContent=txt&&!v?"El peso debe estar entre "+(pd?"0.5 y 80":"30 y 250")+" kg. No se calcula la dosis.":"";
  out.textContent="";
  m.d.forEach(function(d,i){out.appendChild(tarjeta(d,i,v,pd,x,pend))});
}
/* «Lo de tu hospital»: dosis, claves o contactos del hospital; se guarda aparte del paciente */
function hospital(m){
  var mias=leeMias(),t=miTexto(mias.m[m.id]);
  if(EDITA==="hosp"){
    var ta=el("textarea",{id:"gdHosp",cls:"gd-ta gd-ta2",rows:"8",maxlength:"2000",spellcheck:"false","aria-labelledby":"gdHospTt"});
    ta.value=BORRADOR.hosp!==undefined?BORRADOR.hosp:t;
    return el("section",{cls:"gd-hosp"},[el("h2",{id:"gdHospTt",cls:"gd-sec"},["Lo de tu hospital"]),
      el("p",{cls:"gd-nota"},["Dosis, claves o contactos de tu hospital. No escribas datos de pacientes."]),ta,
      el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"hosp","data-gd-x":"guardar"},["Guardar"]),
        el("button",{type:"button",cls:"gd-b","data-gd-a":"hosp","data-gd-x":"cancelar"},["Cancelar"])]),
      el("p",{id:"gdHospSt",cls:"gd-no",role:"status"})]);
  }
  if(!t)return el("button",{type:"button",cls:"gd-b gd-hosp-add","data-gd-a":"hosp","data-gd-x":"editar"},["Agregar lo de mi hospital"]);
  return el("section",{cls:"gd-hosp"},[el("h2",{id:"gdHospTt",cls:"gd-sec"},["Lo de tu hospital"]),
    el("p",{cls:"gd-hosp-t"},[t]),
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b","data-gd-a":"hosp","data-gd-x":"editar"},["Editar"])])]);
}
function dosisPanel(m,x,pend){
  var pd=esPed(m);
  var inp=el("input",{id:"gdPeso",cls:"gd-peso",type:"text",inputmode:"decimal",autocomplete:"off",placeholder:pd?"Ej. 12":"Ej. 62",disabled:!!pend});
  inp.value=pend?"":x.peso;
  var msg=el("p",{id:"gdPesoMsg",cls:"gd-no",role:"status"}),out=el("div",{id:"gdDos"});
  dosisSal(m,pend?"":x.peso,msg,out,x,pend);
  return [hospital(m),
    el("p",{cls:"gd-nota"},["Dosis de la fuente citada. Confirma cada una con tu residente o médico adscrito."]),
    el("label",{cls:"gd-lbl","for":"gdPeso"},[pd?"Peso en kg":"Peso en kg (opcional)"]),
    pd?el("p",{cls:"gd-nota"},["Pésalo: en niños casi toda dosis va por kilo"]):null,
    inp,msg,out,mandarSeccion(m,x,pend)];
}
/* formato propio de la nota: solo se muestra una vez con la plantilla original si no hay una guardada */
function fmtBox(){
  var mias=leeMias(),t=BORRADOR.fmt!==undefined?BORRADOR.fmt:(miTexto(mias.f)||ORIG);
  var ta=el("textarea",{id:"gdFmt",cls:"gd-ta",rows:"12",maxlength:"3000",spellcheck:"false","aria-labelledby":"gdFmtTt"});
  ta.value=t;
  return el("details",{id:"gdFmtBox",cls:"gd-de",open:FMT_AB},[
    el("summary",{id:"gdFmtTt"},["Mi formato de nota"]),
    el("p",{cls:"gd-nota"},["Campos: {fecha} {motivo} {paciente} {vitales} {antecedentes} {padecimiento} {exploracion} {resultados} {diagnostico} {plan}. Un renglón cuyos campos están vacíos se omite."]),
    ta,
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"fmt","data-gd-x":"guardar"},["Guardar formato"]),
      el("button",{type:"button",cls:"gd-b","data-gd-a":"fmt","data-gd-x":"original"},["Volver al original"])]),
    el("p",{id:"gdFmtSt",cls:"gd-no",role:"status"})]);
}
function notaPanel(m,x,pend){
  if(pend)return [el("p",{cls:"gd-nota"},["Esta hoja es de "+pend.n+". Termínala o empieza de cero para escribir la de este motivo."])];
  var gen=nota(m,x,x.peso,fechaNota(x),miTexto(leeMias().f)),ed=x.txt!==undefined;
  var ta=el("textarea",{id:"gdNota",cls:"gd-ta",rows:"18",spellcheck:"false"});
  ta.value=ed?x.txt:gen;
  var k=[el("p",{cls:"gd-nota"},["No escribas nombre ni expediente aquí: agrégalos en el sistema del hospital."]),
    el("label",{cls:"gd-lbl","for":"gdNota"},["Nota de ingreso"]),ta];
  if(Object.keys(x.d).length)k.push(el("p",{cls:"gd-av"},["Revisa dosis, vía y alergias antes de firmar."]));
  if(ed&&x.tg!==gen)k.push(el("p",{cls:"gd-no"},["Cambiaste tus respuestas y tu texto no se modificó."]),
    el("button",{type:"button",cls:"gd-b w","data-gd-a":"rehacer"},["Rehacer con mis respuestas"]));
  k.push(el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"copia"},["Copiar nota"]),
    el("button",{type:"button",cls:"gd-b","data-gd-a":"nuevo"},["Paciente nuevo"])]));
  k.push(el("p",{id:"gdSt",cls:"gd-no",role:"status"}));
  k.push(fmtBox());
  return k;
}
function fuentes(m){
  return el("details",{cls:"gd-de"},[el("summary",{},["Fuentes"]),
    el("ul",{cls:"gd-fu"},m.f.map(function(k){var q=DATOS.f[k];
      return el("li",{},[el("a",{href:q[1],target:"_blank",rel:"noopener noreferrer"},[q[0]])])}))]);
}

/* ---------- acciones ---------- */
function cambiaTab(C,t){
  if(C.tab===t)return;
  C.tab=t;C.pos=C.m.id+"~"+t;
  try{history.replaceState(null,"","#guardia~"+C.pos)}catch(e){}
  C.el.querySelectorAll("[role=tab]").forEach(function(b){var on=b.getAttribute("data-gd-x")===t;
    b.className="gd-tab"+(on?" on":"");b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1});
  C.pan.setAttribute("aria-labelledby","gdT-"+t);
  pintaPanel(C);
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var b=C.el.querySelector('[data-gd-a="tab"][data-gd-x="'+t+'"]');if(b)b.focus({preventScroll:true});
}
/* tocar el mismo botón otra vez quita la marca; se conservan foco y posición */
function marca(C,blk,i,v){
  var x=sesion(),o=x[blk];
  if(!o)return;
  if(o[i]===v)delete o[i];else o[i]=v;
  guarda();
  var fila='[data-gd-x="'+blk+'"][data-gd-i="'+i+'"]';
  repinta(C,(blk==="p"||blk==="s")?'[data-gd-a]'+fila:'[data-gd-a="mk"]'+fila+'[data-gd-v="'+v+'"]');
}
function avanza(C,blk,i){
  var o=sesion()[blk];
  if(!o||!o[i])return;
  o[i]=o[i]%3+1;guarda();
  repinta(C,'[data-gd-a="cua"][data-gd-x="'+blk+'"][data-gd-i="'+i+'"]');
}
function repinta(C,selFoco){
  var sc=C.el.parentNode,y=sc?sc.scrollTop:0;
  pintaPanel(C);
  if(sc)sc.scrollTop=y;
  var b=selFoco?C.pan.querySelector(selFoco):null;
  if(b)b.focus({preventScroll:true});
}
function sexo(C,val){
  var x=sesion();
  if(x.v.sexo===val)delete x.v.sexo;else x.v.sexo=val;
  guarda();
  repinta(C,'[data-gd-a="sexo"][data-gd-x="'+val+'"]');
}
function cambiaGrupo(C,g){
  fijaGrupo(g);
  C.el.querySelectorAll("[data-gd-a=grupo]").forEach(function(b){var on=b.getAttribute("data-gd-x")===g;
    b.className="gd-gb"+(on?" on":"");b.setAttribute("aria-pressed",on?"true":"false")});
  var c=document.getElementById("gdBusca");rejilla(c?c.value:"");
}
/* carga de calculadoras y algoritmos: un solo <script> por archivo; si falla, aviso y botón para reintentar */
function cargaY(src,global,C,llamar){
  if(window[global]){llamar();return}
  if(CARGAS[src]){CARGAS[src].push(llamar);return}
  var cola=CARGAS[src]=[llamar],s=document.createElement("script");
  function falla(){
    var st=C.el.querySelector("#gdCarga");
    C.reint=function(){cola.forEach(function(f){cargaY(src,global,C,f)})};
    if(st){st.textContent="No se pudo abrir. Revisa tu conexión.";st.appendChild(el("button",{type:"button",cls:"gd-b","data-gd-a":"reint"},["Reintentar"]))}
  }
  s.src=src;
  s.onload=function(){delete CARGAS[src];if(window[global])cola.forEach(function(f){f()});else falla()};
  s.onerror=function(){delete CARGAS[src];if(s.parentNode)s.parentNode.removeChild(s);falla()};
  document.body.appendChild(s);
}
function abreCalc(C,id){
  var mid=C.m.id;
  cargaY("calculadoras.js","Calc",C,function(){
    window.Calc.modal(id,{usar:function(texto){
      var x=sesion();
      if(x.m!==mid)return;
      x.k[id]=String(texto).slice(0,300);
      guarda();
      if(C.m&&C.m.id===mid&&C.tab==="pedir")pintaPanel(C);
    }});
  });
}
function abreAlgo(C,id){
  cargaY("algoritmos.js","Algo",C,function(){window.Algo.modal(id,"mapa")});
}
function quitaCalc(C,id){
  var x=sesion();delete x.k[id];guarda();pintaPanel(C);
}
function reintenta(C){
  var st=C.el.querySelector("#gdCarga");if(st)st.textContent="";
  var f=C.reint;C.reint=null;if(f)f();
}
function hospAccion(C,x){
  var mias=leeMias(),id=C.m.id;
  if(x==="editar"){EDITA="hosp";pintaPanel(C);var ta=C.pan.querySelector("#gdHosp");if(ta)ta.focus();return}
  if(x==="cancelar"){EDITA="";delete BORRADOR.hosp;pintaPanel(C);return}
  var ta2=C.pan.querySelector("#gdHosp"),st=C.pan.querySelector("#gdHospSt");
  var t=ta2?ta2.value.trim().slice(0,2000):"";
  mias.m[id]={t:t,u:Date.now()};
  if(guardaMias(mias)){EDITA="";delete BORRADOR.hosp;pintaPanel(C)}
  else if(st)st.textContent="No se pudo guardar en este aparato.";
}
function fmtAccion(C,x){
  var mias=leeMias(),orig=x!=="guardar",ta=C.pan.querySelector("#gdFmt"),st=C.pan.querySelector("#gdFmtSt");
  var t=orig||!ta?"":ta.value.trim().slice(0,3000);
  mias.f={t:t===ORIG.trim()?"":t,u:Date.now()};
  if(!guardaMias(mias)){if(st)st.textContent="No se pudo guardar en este aparato.";return}
  EDITA="";delete BORRADOR.fmt;FMT_AB=true;pintaPanel(C);
  var s2=C.pan.querySelector("#gdFmtSt");
  if(s2)s2.textContent=orig?"Formato original restaurado.":"Formato guardado.";
}
function copia(C){
  var ta=C.el.querySelector("#gdNota"),st=C.el.querySelector("#gdSt");
  if(!ta||!st)return;
  function manual(){ta.focus();ta.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}
    st.textContent=ok?"Nota copiada.":"No se pudo copiar. Selecciona el texto y cópialo a mano."}
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ta.value).then(function(){st.textContent="Nota copiada."},manual);
  else manual();
}
/* «Paciente nuevo» pide una segunda pulsación en el mismo botón */
function nueva(C,b){
  if(CONF!==b){CONF=b;b.textContent="Toca otra vez para borrar";
    setTimeout(function(){if(CONF===b){CONF=null;b.textContent="Paciente nuevo"}},5000);return}
  CONF=null;nuevaHoja(C.m.id);pintaPanel(C);
  var st=C.el.querySelector("#gdSt");if(st)st.textContent="Hoja nueva. Lo anterior se borró.";
}
function rehacer(C){var x=sesion();delete x.txt;delete x.tg;delete x.tf;guarda();pintaPanel(C)}
function atras(C){if(C.v==="motivo"||C.v==="equipo")C.ir("");else C.salir()}

/* ---------- navegación ---------- */
function muestra(C,r){
  var p=r.split("~"),m=M[p[0]];
  C.pos=r;
  if(p[0]==="equipo"){
    document.title="Pendientes del equipo · Modo guardia";
    if(C.eq)C.eq.ruta(p[1]||"pendientes");else equipo(C,p[1]);
    return;
  }
  quitaEq(C);
  if(!m){inicio(C);return}
  motivo(C,m,PESTANAS.some(function(t){return t[0]===p[1]})?p[1]:"alarma");
}
function escucha(C,caja){
  caja.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("button"):null;
    if(!b||!caja.contains(b))return;
    var d=b.dataset,a=d.gdA,x=d.gdX;
    if(a==="ir"){if(x===C.pos)muestra(C,x);else C.ir(x)}
    else if(a==="tab")cambiaTab(C,x);
    else if(a==="cua")avanza(C,x,+d.gdI);
    else if(a==="mk")marca(C,x,+d.gdI,+d.gdV);
    else if(a==="grupo")cambiaGrupo(C,x);
    else if(a==="cero"){nuevaHoja(x);motivo(C,M[x],C.tab)}
    else if(a==="copia")copia(C);
    else if(a==="nuevo")nueva(C,b);
    else if(a==="rehacer")rehacer(C);
    else if(a==="sexo")sexo(C,x);
    else if(a==="calc")abreCalc(C,x);
    else if(a==="quita")quitaCalc(C,x);
    else if(a==="algo")abreAlgo(C,x);
    else if(a==="hosp")hospAccion(C,x);
    else if(a==="fmt")fmtAccion(C,x);
    else if(a==="reint")reintenta(C);
    else if(a==="mandar")mandarAccion(C);
  });
  caja.addEventListener("toggle",function(e){if(e.target&&e.target.id==="gdFmtBox")FMT_AB=e.target.open},true);
  caja.addEventListener("keydown",function(e){
    var t=e.target;if(!t||t.getAttribute("role")!=="tab")return;
    var n=PESTANAS.map(function(p){return p[0]}).indexOf(t.getAttribute("data-gd-x")),k=e.key;
    if(k==="ArrowRight")n=(n+1)%PESTANAS.length;
    else if(k==="ArrowLeft")n=(n+PESTANAS.length-1)%PESTANAS.length;
    else if(k==="Home")n=0;
    else if(k==="End")n=PESTANAS.length-1;
    else return;
    e.preventDefault();cambiaTab(C,PESTANAS[n][0]);
  });
  caja.addEventListener("input",function(e){
    var t=e.target;
    if(t.id==="gdBusca")rejilla(t.value);
    else if(t.id==="gdPeso"&&C.m){var x=sesion();x.peso=t.value;guarda();
      dosisSal(C.m,t.value,C.el.querySelector("#gdPesoMsg"),C.el.querySelector("#gdDos"),x,C.pend)}
    else if(t.id==="gdNota"&&C.m){var y=sesion();
      if(y.txt===undefined){y.tf=Date.now();y.tg=nota(C.m,y,y.peso,new Date(y.tf),miTexto(leeMias().f))}
      y.txt=t.value;guarda()}
    else if(t.id==="gdHosp"){BORRADOR.hosp=t.value;EDITA="hosp"}
    else if(t.id==="gdFmt"){BORRADOR.fmt=t.value;EDITA="fmt"}
    else if(t.id==="gdMandaCama")CAMA_M=t.value.slice(0,14)
    else if(t.hasAttribute&&t.hasAttribute("data-gd-vit")&&C.m){var z=sesion(),val=t.value.trim(),k=t.getAttribute("data-gd-vit");
      if(val)z.v[k]=val;else delete z.v[k];guarda()}
  });
}

/* ---------- en el hub ---------- */
function montaHub(){
  if(!document.getElementById("grBtn"))return null;
  document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="guardia" hidden role="dialog" aria-modal="true" aria-labelledby="gdTtl"><div class="vbar gut"><a class="vbtn" href="#" id="gdBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Volver</span></a><div class="ttl" id="gdTtl">'+ICO+'Modo guardia</div></div><div class="cal-body gut gd"><div class="gd-in" id="gdIn"></div></div></div>');
  var caja=document.getElementById("guardia");
  var C={el:document.getElementById("gdIn"),caja:caja,hub:true,
    ir:function(r){location.hash="guardia"+(r?"~"+r:"")},
    salir:function(){location.hash=""}};
  escucha(C,caja);
  document.getElementById("gdBack").addEventListener("click",function(e){e.preventDefault();atras(C)});
  return C;
}
function ruta(){
  if(!HUB)return;
  var h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
  if(!/^guardia(~|$)/.test(h)){
    if(!HUB.caja.hidden){quitaEq(HUB);HUB.caja.hidden=true;document.documentElement.style.overflow="";document.title=TITULO;
      if(HUB.prev&&HUB.prev.focus)HUB.prev.focus({preventScroll:true})}
    return}
  if(HUB.caja.hidden){HUB.prev=document.activeElement;HUB.caja.hidden=false;document.documentElement.style.overflow="hidden"}
  var r=h.slice(8),m=M[r.split("~")[0]];
  document.title=(m?m.n+" · ":"")+"Modo guardia · "+TITULO;
  muestra(HUB,r);
}
/* Escape: si hay una calculadora o un algoritmo encima, se cierra solo esa ventana */
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape"||e.defaultPrevented)return;
  if(document.querySelector(".mc-ov:not([hidden]),.al-ov:not([hidden])"))return;
  if(HUB&&!HUB.caja.hidden){e.preventDefault();atras(HUB)}
});
addEventListener("hashchange",ruta);
/* Mis notas del hospital: si cambian en otra pestaña, se repinta solo si no se está editando */
addEventListener("storage",function(e){
  if(e.key!==CLAVE_MIAS||!HUB||HUB.caja.hidden||EDITA!=="")return;
  if(HUB.v==="motivo"&&HUB.m)pintaPanel(HUB);
});
window.Guardia={datos:DATOS,dosis:dosis,nota:nota,peso:peso,linea:linea,redondea:redondea,original:ORIG};
function arranca(){
  var s=document.createElement("style");s.id="gdCss";s.textContent=CSS;document.head.appendChild(s);
  HUB=montaHub();ruta();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arranca);else arranca();
})();
