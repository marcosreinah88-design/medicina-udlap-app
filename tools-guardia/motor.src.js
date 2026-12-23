/* Modo guardia: motivo de consulta, alarmas, preguntas, pedidos, dosis y nota de ingreso (solo adultos).
   Archivo armado por tools-guardia/build.py. No editar site/guardia.js a mano.
   En el hub se abre con #guardia, #guardia~<motivo> y #guardia~<motivo>~<alarma|preguntar|pedir|dosis|nota>.
   Lo que se marca vive solo en sessionStorage («guardia-sesion»), nunca en el almacenamiento local del aparato. */
(function(){
"use strict";
if(window.Guardia)return;
var DATOS=/*DATOS*/null,CSS=/*CSS*/"";
var CLAVE="guardia-sesion",TITULO=document.title;
var PESTANAS=[["alarma","Alarma"],["preguntar","Preguntar"],["pedir","Pedir"],["dosis","Dosis"],["nota","Nota"]];
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>';
var ICO_AVISO='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5L22 20.5H2z"/><path d="M12 10v4.5M12 17.2v.4"/></svg>';
var M={};DATOS.m.forEach(function(m){M[m.id]=m});
var HUB=null,S=null,CONF=null;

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
/* sesión: solo sessionStorage, nunca el almacenamiento local */
function vacia(id){return {m:id,q:{},e:{},peso:""}}
function sesion(){
  if(S)return S;
  var x=null;try{x=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
  if(!x||typeof x!=="object")x={};
  S=vacia(x.m);
  if(x.q&&typeof x.q==="object")S.q=x.q;
  if(x.e&&typeof x.e==="object")S.e=x.e;
  if(typeof x.peso==="string")S.peso=x.peso;
  if(typeof x.txt==="string"){S.txt=x.txt;S.tg=typeof x.tg==="string"?x.tg:""}
  return S;
}
function guarda(){try{sessionStorage.setItem(CLAVE,JSON.stringify(S));return true}catch(e){return false}}
function marcas(x){return Object.keys(x.q).length+Object.keys(x.e).length>0||x.peso.trim()!==""||x.txt!==undefined}
function nuevaHoja(id){S=vacia(id);guarda()}

/* ---------- cálculos (funciones puras) ---------- */
/* peso válido: 30 a 250 kg; acepta coma o punto. Fuera de rango o mal escrito, null. */
function peso(v){
  var n=v;
  if(typeof v==="string"){v=v.trim().replace(",",".");if(!/^\d+(\.\d+)?$/.test(v))return null;n=+v}
  return typeof n==="number"&&isFinite(n)&&n>=30&&n<=250?n:null;
}
/* c = [min, max, tope, unidad, etiqueta opcional] por kg. Devuelve {min,max,tope} o null. Tope 0 = sin tope. */
function dosis(c,p){
  var w=peso(p);
  if(w===null||!c||c.length<4)return null;
  var a=c[0]*w,b=c[1]*w,t=c[2],tope=t>0&&(a>t||b>t);
  if(t>0){a=Math.min(a,t);b=Math.min(b,t)}
  return {min:a,max:b,tope:tope};
}
/* ≥100 a entero; 10 a 100, 1 decimal; menos de 10, 2 decimales (sin ceros sobrantes) */
function redondea(x){var d=x>=100?0:x>=10?1:2;return String(+x.toFixed(d))}
function linea(c,p){
  var r=dosis(c,p),w=peso(p);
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
/* nota de ingreso en texto plano (NOM-004). Lo no contestado no aparece. */
function nota(m,resp,p,fecha){
  var r=resp||{},q=r.q||{},e=r.e||{},w=peso(p),f=fecha||new Date(),L=[];
  function sel(items,marca,valor){return items.filter(function(x,i){return marca[i]===valor}).map(function(x){return x[1]})}
  var si=sel(m.q,q,1),no=sel(m.q,q,0),ci=sel(m.e,e,1),sn=sel(m.e,e,0);
  L.push("NOTA DE INGRESO");
  L.push("Fecha y hora: "+dd(f.getDate())+"/"+dd(f.getMonth()+1)+"/"+f.getFullYear()+" "+dd(f.getHours())+":"+dd(f.getMinutes()));
  L.push("Motivo de consulta: "+m.n+".");
  L.push("Signos vitales: TA ___/___ mmHg, FC ___ lpm, FR ___ rpm, Temp ___ °C, SatO2 ___ %, glucosa capilar ___ mg/dL"+(w?", peso "+w+" kg":"")+".");
  L.push("Antecedentes: alergias ___; enfermedades ___; medicamentos ___; cirugías ___.");
  var pa=[m.t[0]];
  if(si.length)pa.push("Refiere "+lista(si)+".");
  if(no.length)pa.push("Niega "+lista(no)+".");
  L.push("Padecimiento actual: "+pa.join(" "));
  var ex="Exploración física: Estado general y mental ___.";
  if(ci.length)ex+=" Con "+lista(ci)+".";
  if(sn.length)ex+=" Sin "+lista(sn)+".";
  L.push(ex);
  L.push("Resultados relevantes: ___");
  L.push("Diagnóstico: "+m.t[1]);
  L.push("Plan: "+m.t[2]);
  L.push("Pronóstico: ___");
  L.push("Elaboró: ___");
  return L.join("\n");
}
/* el texto de la nota sin la línea de fecha, para saber si cambió lo que contestaste */
function cuerpo(t){return String(t||"").split("\n").slice(2).join("\n")}

/* ---------- pantallas ---------- */
function pinta(C,nodos){
  C.el.textContent="";nodos.forEach(function(n){if(n)C.el.appendChild(n)});
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var h=C.el.querySelector("h1");if(h)h.focus({preventScroll:true});
}
function inicio(C){
  var x=sesion(),nodos=[el("h1",{cls:"gd-h1",tabindex:"-1"},["Modo guardia"]),el("p",{cls:"gd-sub"},["Elige el motivo de consulta."])];
  C.v="inicio";C.m=null;C.pend=null;C.pos="";
  if(x.m&&M[x.m]&&marcas(x))nodos.push(el("button",{type:"button",cls:"gd-b p gd-w","data-gd-ir":x.m},["Seguir con: "+M[x.m].n]));
  nodos.push(el("label",{cls:"gd-lbl","for":"gdBusca"},["Buscar motivo"]),
    el("input",{id:"gdBusca",cls:"gd-busca",type:"search",autocomplete:"off",autocapitalize:"none",spellcheck:"false",enterkeyhint:"search"}),
    el("p",{id:"gdNo",cls:"gd-no",role:"status"}),
    el("div",{id:"gdRej",cls:"gd-rej"}),
    el("p",{cls:"gd-av"},["Apoyo para adultos. No sustituye el juicio clínico: confirma cada dosis con tu residente o médico adscrito. † Complemento de fuentes públicas (diciembre 2026), no de tus apuntes."]));
  pinta(C,nodos);
  rejilla("");
}
/* busca en nombre y sinónimos, sin acentos ni mayúsculas; cada palabra debe aparecer */
function rejilla(q){
  var caja=document.getElementById("gdRej"),msg=document.getElementById("gdNo");
  if(!caja||!msg)return;
  var t=norm(q).split(/\s+/).filter(Boolean);
  var v=DATOS.m.filter(function(m){var s=norm(m.n+" "+m.b);return t.every(function(w){return s.indexOf(w)>=0})});
  caja.textContent="";
  v.forEach(function(m){caja.appendChild(el("button",{type:"button",cls:"gd-m","data-gd-ir":m.id},[m.n]))});
  msg.textContent=v.length?"":"No hay motivos con «"+String(q).trim()+"». Prueba con otra palabra, por ejemplo «dolor» o «abdomen».";
}
function motivo(C,m,tab){
  var x=sesion(),pend=null;
  if(x.m!==m.id){if(x.m&&M[x.m]&&marcas(x))pend=M[x.m];else nuevaHoja(m.id)}
  C.v="motivo";C.m=m;C.tab=tab;C.pend=pend;C.pos=m.id+"~"+tab;
  var tabs=el("div",{cls:"gd-tabs",role:"tablist","aria-label":"Secciones del motivo"},PESTANAS.map(function(p){
    var on=p[0]===tab;
    return el("button",{type:"button",role:"tab",id:"gdT-"+p[0],cls:"gd-tab"+(on?" on":""),"aria-selected":on?"true":"false",
      tabindex:on?"0":"-1","aria-controls":"gdP","data-gd-tab":p[0]},[p[1]]);
  }));
  C.pan=el("div",{id:"gdP",cls:"gd-pan",role:"tabpanel","aria-labelledby":"gdT-"+tab});
  var ban=null;
  if(pend)ban=el("div",{cls:"gd-ban",role:"status"},[el("p",{},["Tienes una nota de "+pend.n+" sin terminar."]),
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-ir":pend.id},["Seguir"]),
      el("button",{type:"button",cls:"gd-b","data-gd-cero":m.id},["Empezar de cero"])])]);
  pinta(C,[el("h1",{cls:"gd-h1",tabindex:"-1"},[m.n]),ban,tabs,C.pan,fuentes(m)]);
  pintaPanel(C);
}
function pintaPanel(C){
  var x=sesion(),P={alarma:alarmas,preguntar:preguntas,pedir:pedir,dosis:dosisPanel,nota:notaPanel};
  C.pan.textContent="";
  P[C.tab](C.m,x,C.pend).forEach(function(n){if(n)C.pan.appendChild(n)});
}
function alarmas(m){
  var k=[el("h2",{cls:"gd-sec"},["Señales de alarma"]),
    el("ul",{cls:"gd-al"},m.r.map(function(r){return el("li",{},[el("strong",{},[r[0]]),el("p",{},[r[1]])])}))];
  if(m.a.length)k.push(el("h2",{cls:"gd-sec"},["Algoritmos"]),
    el("ul",{cls:"gd-ln"},m.a.map(function(a){return el("li",{},[el("a",{href:"#algoritmos~"+a[0]},[a[1]])])})));
  if(m.c.length)k.push(el("h2",{cls:"gd-sec"},["Calculadoras"]),
    el("ul",{cls:"gd-ln"},m.c.map(function(c){return el("li",{},[el("a",{href:"#calculadoras~"+c[0]},[c[1]])])})));
  return k;
}
function preguntas(m,x,pend){
  var bl=[["q","Interrogatorio",m.q,x.q],["e","Exploración",m.e,x.e]],out=[];
  bl.forEach(function(b){
    out.push(el("div",{cls:"gd-cab"},[el("h2",{cls:"gd-sec"},[b[1]]),el("span",{cls:"gd-cnt"},[Object.keys(b[3]).length+" de "+b[2].length])]));
    b[2].forEach(function(it,i){
      var v=b[3][i];
      out.push(el("div",{cls:"gd-row"},[el("p",{cls:"gd-rt"},[it[0]]),
        el("div",{cls:"gd-yn",role:"group","aria-label":it[0]},[
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===1?"true":"false",disabled:!!pend,"data-gd-yn":b[0],"data-gd-i":i,"data-gd-v":1},["Sí"]),
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===0?"true":"false",disabled:!!pend,"data-gd-yn":b[0],"data-gd-i":i,"data-gd-v":0},["No"])])]));
    });
  });
  return out;
}
/* tocar el mismo botón otra vez quita la respuesta */
function marca(C,blk,i,v){
  var x=sesion(),o=x[blk];
  if(o[i]===v)delete o[i];else o[i]=v;
  guarda();pintaPanel(C);
  var b=C.pan.querySelector('[data-gd-yn="'+blk+'"][data-gd-i="'+i+'"][data-gd-v="'+v+'"]');
  if(b)b.focus({preventScroll:true});
}
function pedir(m){
  return [el("h2",{cls:"gd-sec"},["A todos"]),
    el("ul",{cls:"gd-pl"},m.p.map(function(p){return el("li",{},[el("strong",{},[p[0]]),el("p",{},[p[1]])])})),
    el("h2",{cls:"gd-sec"},["Según sospecha"]),
    el("ul",{cls:"gd-pl"},m.s.map(function(s){return el("li",{},[el("strong",{},[s[0]]),el("p",{},[s[1]])])}))];
}
function tarjeta(d,v){
  var k=[el("h3",{cls:"gd-dn"},[d.n]),el("p",{cls:"gd-dp"},["Para: "+d.p]),el("p",{cls:"gd-dx"},[d.x])];
  if(v&&d.c)k.push(el("p",{cls:"gd-cl"},[linea(d.c,v)]));
  if(d.w){var ic=el("span",{cls:"gd-ic"});ic.setAttribute("aria-hidden","true");ic.innerHTML=ICO_AVISO;
    k.push(el("p",{cls:"gd-cu"},[ic,el("span",{},[d.w])]))}
  return el("article",{cls:"gd-dr"},k);
}
/* raw es el texto del campo de peso; con raw vacío no hay cálculo ni aviso */
function dosisSal(m,raw,msg,out){
  var v=peso(raw);
  msg.textContent=String(raw||"").trim()&&!v?"El peso debe estar entre 30 y 250 kg. No se calcula la dosis.":"";
  out.textContent="";
  m.d.forEach(function(d){out.appendChild(tarjeta(d,v))});
}
function dosisPanel(m,x,pend){
  var inp=el("input",{id:"gdPeso",cls:"gd-peso",type:"text",inputmode:"decimal",autocomplete:"off",placeholder:"Ej. 62",disabled:!!pend});
  inp.value=pend?"":x.peso;
  var msg=el("p",{id:"gdPesoMsg",cls:"gd-no",role:"status"}),out=el("div",{id:"gdDos"});
  dosisSal(m,pend?"":x.peso,msg,out);
  return [el("p",{cls:"gd-nota"},["Dosis de la fuente citada. Confirma cada una con tu residente o médico adscrito."]),
    el("label",{cls:"gd-lbl","for":"gdPeso"},["Peso en kg (opcional)"]),inp,msg,out];
}
function notaPanel(m,x,pend){
  if(pend)return [el("p",{cls:"gd-nota"},["Esta hoja es de "+pend.n+". Termínala o empieza de cero para escribir la de este motivo."])];
  var gen=nota(m,x,x.peso,new Date()),ed=x.txt!==undefined;
  var ta=el("textarea",{id:"gdNota",cls:"gd-ta",rows:"18",spellcheck:"false"});
  ta.value=ed?x.txt:gen;
  var k=[el("p",{cls:"gd-nota"},["No escribas nombre ni expediente aquí: agrégalos en el sistema del hospital."]),
    el("label",{cls:"gd-lbl","for":"gdNota"},["Nota de ingreso"]),ta];
  if(ed&&cuerpo(x.tg)!==cuerpo(gen))k.push(el("p",{cls:"gd-no"},["Cambiaste tus respuestas y tu texto no se modificó."]),
    el("button",{type:"button",cls:"gd-b w","data-gd-rehacer":"1"},["Rehacer con mis respuestas"]));
  k.push(el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-copia":"1"},["Copiar nota"]),
    el("button",{type:"button",cls:"gd-b","data-gd-nuevo":"1"},["Paciente nuevo"])]));
  k.push(el("p",{id:"gdSt",cls:"gd-no",role:"status"}));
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
  C.el.querySelectorAll("[role=tab]").forEach(function(b){var on=b.getAttribute("data-gd-tab")===t;
    b.className="gd-tab"+(on?" on":"");b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1});
  C.pan.setAttribute("aria-labelledby","gdT-"+t);
  pintaPanel(C);
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var b=C.el.querySelector('[data-gd-tab="'+t+'"]');if(b)b.focus({preventScroll:true});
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
function rehacer(C){var x=sesion();delete x.txt;delete x.tg;guarda();pintaPanel(C)}
function atras(C){if(C.v==="motivo")C.ir("");else C.salir()}

/* ---------- navegación ---------- */
function muestra(C,r){
  var p=r.split("~"),m=M[p[0]];
  C.pos=r;
  if(!m){inicio(C);return}
  motivo(C,m,PESTANAS.some(function(t){return t[0]===p[1]})?p[1]:"alarma");
}
function escucha(C,caja){
  caja.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("button"):null;
    if(!b||!caja.contains(b))return;
    var d=b.dataset;
    if(d.gdIr!==undefined){if(d.gdIr===C.pos)muestra(C,d.gdIr);else C.ir(d.gdIr)}
    else if(d.gdTab!==undefined)cambiaTab(C,d.gdTab);
    else if(d.gdYn!==undefined)marca(C,d.gdYn,+d.gdI,+d.gdV);
    else if(d.gdCero!==undefined){nuevaHoja(d.gdCero);motivo(C,M[d.gdCero],C.tab)}
    else if(d.gdCopia!==undefined)copia(C);
    else if(d.gdNuevo!==undefined)nueva(C,b);
    else if(d.gdRehacer!==undefined)rehacer(C);
  });
  caja.addEventListener("keydown",function(e){
    var t=e.target;if(!t||t.getAttribute("role")!=="tab")return;
    var n=PESTANAS.map(function(p){return p[0]}).indexOf(t.getAttribute("data-gd-tab")),k=e.key;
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
      dosisSal(C.m,t.value,C.el.querySelector("#gdPesoMsg"),C.el.querySelector("#gdDos"))}
    else if(t.id==="gdNota"&&C.m){var y=sesion();
      if(y.txt===undefined)y.tg=nota(C.m,y,y.peso,new Date());
      y.txt=t.value;guarda()}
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
    if(!HUB.caja.hidden){HUB.caja.hidden=true;document.documentElement.style.overflow="";document.title=TITULO;
      if(HUB.prev&&HUB.prev.focus)HUB.prev.focus({preventScroll:true})}
    return}
  if(HUB.caja.hidden){HUB.prev=document.activeElement;HUB.caja.hidden=false;document.documentElement.style.overflow="hidden"}
  var r=h.slice(8),m=M[r.split("~")[0]];
  document.title=(m?m.n+" · ":"")+"Modo guardia · "+TITULO;
  muestra(HUB,r);
}
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape"||e.defaultPrevented)return;
  if(HUB&&!HUB.caja.hidden){e.preventDefault();atras(HUB)}
});
addEventListener("hashchange",ruta);
window.Guardia={datos:DATOS,dosis:dosis,nota:nota};
function arranca(){
  var s=document.createElement("style");s.id="gdCss";s.textContent=CSS;document.head.appendChild(s);
  HUB=montaHub();ruta();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arranca);else arranca();
})();
