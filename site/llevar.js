/* «Descargar mis apuntes»: arma un archivo .copia con las guías, para guardarlo o abrirlo en APP-MED (apuntes/llevar.html de ese repo).
   Fuente: tools-llevar/llevar.src.js · lo arma y lo conecta tools-llevar/build.py (sale en site/llevar.js, que se carga solo al tocar el botón).

   Cada guía viaja dos veces: como texto (temas, subtemas, tablas, imágenes, tarjetas y preguntas, para editar y repasar allá) y como diseño: una foto
   de sus páginas ya dibujadas, en HTML y CSS, sin programas. Lo que se puede tocar se anota en atributos data-ap y data-ir, y lo hace APP-MED
   (la lista está al inicio de apuntes/original.js). Lo que necesita un programa propio, como una calculadora, no viaja y va anotado en «falta».

   La guía se abre en un marco aparte con un almacén de mentira: no ve ni cambia el avance, y nada personal puede quedar en la foto.
   El archivo se arma aquí; no se manda a ningún lado. */
(function(){
"use strict";
if(window.Llevar)return;
var GUIAS=[["histologia","s1/guias/histologia.html","Histología",1,"#8a3b78","Los cuatro tejidos básicos y sus variantes, divididos en subtemas: técnica y tinciones, estructuras que se preguntan en el práctico, diagramas de cada proceso y su correlación con la patología."],["bioquimica","s1/guias/bioquimica.html","Bioquímica Clínica",1,"#b0680a","Metabolismo de principio a fin, dividido en subtemas: cada vía como diagrama, sus enzimas limitantes y reguladores, las enfermedades que salen en examen y la lectura de una gasometría y una química sanguínea."],["anatomofisiologia","s1/guias/anatomofisiologia.html","Anatomofisiología",1,"#0f6f6a","Recorrido por los aparatos y sistemas del cuerpo dividido en subtemas: cómo están hechos y cómo funcionan, con diagramas del recorrido de la sangre, el aire, el alimento y la orina, y los datos que conectan la estructura con la clínica."],["embriologia-genetica","s1/guias/embriologia-genetica.html","Embriología y Genética",1,"#3d63b3","Del gameto al feto semana por semana, dividido en subtemas: diagramas de cada etapa, derivados de cada capa germinal, circulación fetal, teratógenos y genética clínica (patrones de herencia y cromosomopatías)."],["simulacion-i","s1/guias/simulacion-i.html","Laboratorio de Simulación I",1,"#c4142f","Soporte vital básico (BLS) y atención prehospitalaria: seguridad de la escena, evaluación primaria, RCP de alta calidad en adulto, niño y lactante, DEA, atragantamiento, emergencias médicas, control de hemorragias, inmovilización, triage y traslado."],["fisiologia","s2/guias/fisiologia.html","Fisiología",2,"#c2410c","Los mecanismos que más se preguntan, divididos en subtemas y con diagramas paso a paso: potenciales, ciclo cardiaco, Frank-Starling, ventilación-perfusión, filtración glomerular, ácido-base y ejes hormonales, siempre con su traducción clínica."],["biologia-celular","s2/guias/biologia-celular.html","Biología Celular y Molecular",2,"#2e7d4f","De la membrana al genoma, dividido en subtemas y con diagramas paso a paso: organelos, flujo de la información genética, ciclo celular, señales y muerte celular, con las enfermedades y técnicas de laboratorio que salen en examen."],["anatomia-humana-i","s2/guias/anatomia-humana-i.html","Anatomía Humana I",2,"#a8323e","Cabeza, cuello y extremidades: cráneo, nervios craneales, cara, triángulos y vísceras del cuello, vasos y meninges, y los miembros superior e inferior con las lesiones nerviosas y fracturas que más se preguntan en el práctico y en el teórico."],["simulacion-ii","s2/guias/simulacion-ii.html","Laboratorio de Simulación II",2,"#0f6a8b","Técnicas de exploración y procedimientos básicos para la estación práctica: cómo auscultar, qué se escucha, cómo inyectar y canalizar, y RCP de alta calidad."],["fisiologia-clinica","s3/fisiologia-clinica/index.html","Fisiología Clínica",3,"#b3261e","Tus notas de Notion de Fisiología Clínica ordenadas por sistema: del electrocardiograma y las arritmias a la hipertensión, el choque, la EPOC y el asma, las enfermedades neurodegenerativas, el riñón y el tubo digestivo. Corregido y completado donde hacía falta."],["microbiologia","s3/microbiologia/index.html","Microbiología y Parasitología",3,"#6b3fa0","Tus clases y laboratorios de Notion más tus tarjetas de Anki: de Koch y las vías de transmisión a la vigilancia epidemiológica, cultivos y tinción de Gram, bacterias grampositivas y gramnegativas (E. coli y sus patotipos), virus por familia, ébola y parásitos."],["simulacion-iii","s3/simulacion-iii/index.html","Laboratorio de Simulación III",3,"#c4142f","Lo que se practica en Simulación III con tus notas de Notion y tus tarjetas de Anki: heridas y lesiones por presión, choque y las H y T, qué solución usar y cuándo no, cálculo de goteo, gasometría con Winter y anion gap, casos clínicos de urgencias y examen neurológico."],["propedeutica","s3/propedeutica/index.html","Propedéutica en Ciencias de la Salud",3,"#2f5d8a","Tus notas de Notion de Propedéutica: salud y enfermedad, tipos de diagnóstico, historia clínica completa, métodos de exploración, facies, constitución, marchas y lenguaje, el glosario de signos y síntomas por aparato, la exploración de cráneo, cuello, ojo y abdomen, y cómo leer los 20 estudios de la"],["farmacologia","s3/farmacologia/index.html","Farmacología Básica",3,"#1c6b66","Resumen interactivo de las 13 presentaciones del curso, de generalidades a adrenérgicos."],["anatomia","s3/anatomia/index.html","Anatomía 2",3,"#a8323e","Todo el curso con tus notas de Notion: tórax, respiratorio, corazón, digestivo, urinario, reproductor y mama. Completado y corregido."],["hematologia","s4/apps/hematologia.html","Hematología",4,"#b8325a","Hematopoyesis, anemias, neoplasias hematológicas y hemostasia, con tus apuntes corregidos y complementados."],["farmacologia-ii","s4/apps/farmacologia-ii.html","Farmacología II",4,"#0b7a62","Prescripción, antibióticos, antituberculosos, antimicóticos, antivirales, antiparasitarios, Parkinson, diabetes, tiroides y ansiolíticos."],["inmunologia","s4/apps/inmunologia.html","Inmunología",4,"#4a3a91","Generalidades, inmunidad innata, fagocitosis y complemento, MHC, linfocitos T y B, inmunodeficiencias, autoinmunidad e hipersensibilidad I a IV."],["simulacion-iv","s4/apps/simulacion-iv.html","Simulación IV",4,"#c4142f","Protocolos de clase para verbalizar, monitor de ritmos en vivo, RCP y fármacos en paro, bradi y taquicardias, revisión primaria xABCDE y choque hemorrágico."],["nutricion","s4/apps/nutricion.html","Nutrición",4,"#4d7a1f","Historia de la alimentación, lactancia, requerimientos por etapa, macro y micronutrimentos, SMAE, PAN, enfermedades, dietas hospitalarias, enteral y deportiva."],["cirugia-principios","s4/apps/cirugia.html","Principios de cirugía",4,"#2b5f8c","Historia, respuesta metabólica al trauma, asepsia, instrumental, vestido, valoración y preparación preoperatoria, trans y postoperatorio, hemostasia y transfusión, infección del sitio quirúrgico, drenajes y NPT."],["cirugia","s5/cirugia/index.html","Repaso de Cirugía",5,"#b5562a","Siete temas de tus clases con resumen, imágenes, casos clínicos paso a paso, decisiones de tratamiento y ejercicios de estadificación TNM."],["gastro","s5/gastro/index.html","Repaso Gastro Completo",5,"#1e6a4e","Tres repasos de clase combinados , con fichas por tema, algoritmos interactivos, figuras ampliables y cifras clave."],["imagenologia","s5/imagenologia/index.html","Imagenología 5º semestre",5,"#9a5a00","Tus apuntes de Notion con las placas de cada clase, complementos del manual CTO Radiología y tablas rápidas para el examen."],["oftalmo","s5/oftalmo/index.html","Guía de Oftalmología",5,"#2a62b8","Resumen de tus apuntes en seis bloques, con esquemas anatómicos dibujados, datos clave resaltados y un juego para practicar campos visuales."],["otorrino","s5/otorrino/index.html","Otorrino de bolsillo",5,"#b8335a","Tus apuntes de clase organizados por región anatómica, con perlas de examen, alertas clínicas, ilustraciones y repaso mezclado."],["psiquiatria","s5/psiquiatria/index.html","Psiquiatría clínica",5,"#6c3a63","Presentaciones de clase ordenadas por tema: definición, criterios DSM-5, epidemiología, fisiopatología y casos clínicos con respuesta."],["dermatologia","s6/dermatologia/index.html","Dermatología",6,"#b4533c","Tus apuntes de Dermatología separados como en tu Drive. Primer parcial: anatomía y fisiología de la piel, lesiones elementales, cómo describir una dermatosis (plantilla de 17 pasos), síndromes reaccionales (eritema nudoso, púrpura, eritrodermia), micosis, verrugas y ectoparasitosis. Segundo parcial:"],["obstetricia","s6/obstetricia/index.html","Obstetricia",6,"#b0336f","Tus clases de Obstetricia (708 diapositivas) convertidas en una guía para jugar mientras estudias. Embarazo normal: pelvis y genitales, cambios fisiológicos, control prenatal (calendario de consultas y tamizajes) y pruebas de bienestar fetal. Parto y puerperio: amniotomía, manejo activo del tercer p"],["neurologia","s6/neurologia/index.html","Neurología",6,"#3b4a9e","Guía de Neurología armada con los temas de tus exámenes: semiología y localización, migraña y cefalea en racimos, EVC isquémico y hemorrágico, epilepsia y estado epiléptico, coma y herniación, Alzheimer y otras demencias, Parkinson, enfermedades desmielinizantes, neuroinfecciones y neuropatías. Con "],["nefrologia","s6/nefrologia/index.html","Nefrología",6,"#0f7c86","Guía de Nefrología armada con los temas de tu examen: qué hace cada parte de la nefrona, lesión renal aguda e índices urinarios, nefritis intersticial aguda, rabdomiólisis, hiponatremia e hipernatremia, hiper e hipopotasemia con su ECG, ácido-base, edema nefrótico, calcio, vitamina D y litiasis. Con"],["infectologia","s6/artefactos/infectologia.html","Repaso de Infectología",6,"#5a3ea6","Clases del Dr. Mario Jiménez complementadas con el Manual CTO: agentes, LCR, tratamientos con dosis y perlas ENARM/MIR."],["salud-publica","s6/artefactos/salud-publica.html","Repaso de Salud Pública",6,"#1E5A86","Introducción a la salud pública, bioestadística y epidemiología, y salud pública en la práctica, con resumen, tarjetas, quiz por módulo, examen mixto y calculadora 2×2 de RR y OR."],["cardiologia","s7/cardiologia/index.html","Cardiología",7,"#c0392b","Tus apuntes de Cardiología (OneNote, sep–nov 2026) convertidos en guía: insuficiencia cardiaca crónica (4 pilares, DAI y TRC) y aguda (Stevenson, Forrester, CHAMPIT), choque cardiogénico (SUSPECT CS, SCAI A–E, soporte mecánico), estenosis e insuficiencia mitral (ESC/EACTS 2025), endocarditis (Duke E"]]; /* [id, archivo, título, semestre, color, descripción] de la portada */
var V=1;

/* ---------- ayudas ---------- */
var $$=function(s,d){return [].slice.call((d||document).querySelectorAll(s))};
function llano(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
/* id corto que siempre sale igual del mismo texto: así volver a bajar la guía no la repite en APP-MED */
function clave(s){var a=0xdeadbeef,b=0x41c6ce57;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (4294967296*(2097151&b)+(a>>>0)).toString(36)}
var espera=function(ms){return new Promise(function(s){setTimeout(s,ms)})};
function limpioTexto(s){return s.replace(/Repositorio de Marcos David Reinah Guzm[aá]n\s*·\s*M[eé]dico Cirujano\s*·\s*/gi,"").replace(/\s*(·\s*)?(apuntes )?de Marcos( David)?( Reinah)?( Guzm[aá]n)?\b/gi,function(m,p,ap){return ap?(p||" ")+"apuntes":""}).replace(/,?\s*Marcos( David)? Rei?y?nah( Guzm[aá]n)?/gi,"")}

/* ---------- abrir una guía ---------- */
/* corre antes que la guía: almacén vacío, sin animaciones y sin nada que hable con el resto de la app */
var ANTES="(function(){var m={},f={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(){return null},length:0};"+
 "['localStorage','sessionStorage'].forEach(function(k){Object.defineProperty(window,k,{value:f,configurable:true})});"+
 "var mm=window.matchMedia;window.matchMedia=function(q){return /reduced-motion/.test(q)?{matches:/reduce\\)/.test(q),media:q,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){}}:mm.call(window,q)};"+
 "window.BroadcastChannel=undefined;window.alert=window.confirm=window.prompt=function(){};window.open=function(){return null};"+
 "['pushState','replaceState'].forEach(function(k){var o=history[k];history[k]=function(a,b,u){try{return o.call(history,a,b,/^#/.test(u||'')?u:undefined)}catch(e){}}})})();";
var fuente={
  texto:function(u){return fetch(u,{cache:"force-cache"}).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.text()})},
  bytes:function(u){return fetch(u,{cache:"force-cache"}).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.blob()})},
  /* devuelve {w, cierra} con la guía ya dibujada */
  abre:function(html){return new Promise(function(si,no){
    var u=URL.createObjectURL(new Blob([html],{type:"text/html"})),m=document.createElement("iframe");
    m.setAttribute("aria-hidden","true");m.tabIndex=-1;m.style.cssText="position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0;visibility:hidden";
    var t=setTimeout(function(){m.remove();no(new Error("La guía tardó demasiado"))},45000);
    m.onload=function(){clearTimeout(t);si({w:m.contentWindow,cierra:function(){m.remove();URL.revokeObjectURL(u)}})};
    m.src=u;document.body.appendChild(m)})}
};
function prepara(html,dir){
  var letras=[],quita=[];
  html=html.replace(/<link\b[^>]*rel="?stylesheet"?[^>]*>/gi,function(l){var g=/fonts\/(g[0-9a-f]+)\.css/.exec(l);if(g){letras.push(g[1]);return ""}return l})
    .replace(/<script\b[^>]*\bsrc=[^>]*><\/script>/gi,"")
    .replace(/<script data-amb>[\s\S]*?<\/script>/g,"")
    /* las rutas de sus imágenes son de su carpeta; en el marco no hay carpeta */
    .replace(/(["'`(])img\//g,function(x,a){return a+dir+"img/"})
    .replace(/const GUIA=/,"var GUIA=");
  return {letras:letras,html:html.replace(/<head[^>]*>/i,function(h){return h+"<script>"+ANTES+"<\/script>"})}
}

/* ---------- imágenes ---------- */
function Imagenes(){this.m=new Map();this.l=[]}
Imagenes.prototype.de=function(src){ /* data:… o ruta → id, y se guarda una sola vez */
  var y=this;if(!src)return Promise.resolve("");
  if(!y.m.has(src))y.m.set(src,(async function(){
    var g=/^data:(image\/[\w.+-]+)(;base64)?,([\s\S]*)$/.exec(src),tipo,d;
    if(g){tipo=g[1];d=g[2]?g[3].replace(/\s/g,""):btoa(unescape(encodeURIComponent(decodeURIComponent(g[3]))))}
    else{var b=await fuente.bytes(src);tipo=b.type;d=await a64(b)}
    if(/svg/.test(tipo)){var p=await pinta("data:image/svg+xml;base64,"+d);if(!p)return "";tipo="image/png";d=p}
    if(!/^image\/(png|jpeg|webp|gif)$/.test(tipo))return "";
    var id="i"+clave(d)+d.length.toString(36);if(!y.l.some(function(x){return x.id===id}))y.l.push({id:id,tipo:tipo,d:d});return id})().catch(function(e){console.warn("imagen",e);return ""}));
  return y.m.get(src)};
async function a64(b){var u=new Uint8Array(await b.arrayBuffer()),s="";for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function pinta(u){return new Promise(function(si){var i=new Image();i.onload=function(){try{var k=Math.min(3,1600/Math.max(i.width,1)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext("2d").drawImage(i,0,0,c.width,c.height);si(c.toDataURL("image/png").split(",")[1]||"")}catch(e){si("")}};i.onerror=function(){si("")};setTimeout(function(){si("")},8000);i.src=u})}

/* ---------- cómo es cada guía ---------- */
/* Las 18 que arma tools-s12 son iguales por dentro. Las otras 16 son páginas propias y cada una dice:
   pag    [[id, título, qué tocar]…] o función que las lista        q      lo que se quita (buscadores, controles que necesitan programa)
   ir     [[selector, atributo con el destino]…]                    tarj / exam   lo que lleva a Tarjetas y Examen de APP-MED
   cara   [[botones, lo que cambian]…]                              zoom   imágenes que se amplían       pliega   botón de abrir todo
   grupo  [filtros, su dato, lo que filtran por id]                 revela [[botón, su caja, la respuesta]…]    vistas pestañas que cambian todo lo que sigue
   arbol  algoritmo que se recorre a toques: se abre en ramas
   dom    [botón, su caja] «ya lo estudié»                          tema   [caja, título, subtítulos] para el texto     falta  lo que no viaja */
var PROPIAS={
 "farmacologia":{pag:["#index button[data-go]","data-go",["repaso"]],ir:[["[data-go]","data-go"]],q:"label.search,.label-foot,.progress,#index [data-go=repaso],[data-go=repaso],#naranjo .seg,#naranjo .out,#nreset,#hh,#calc,.tool:has(#wO)",zoom:"button.fxz",revela:[["[data-sol]",".ex",".sol,.note"]],pliega:["#openAll","#pane"],tema:["main#main","article.label h2","#pane h3,details.sec>summary"],cab:"article.label",falta:["Calculadoras de pKa, dosis y Naranjo"]},
 "anatomia":{pag:[["guia","Resumen","[data-view=study]"],["arbol","Irrigación","[data-view=irr]"],["tablas","Tablas","[data-view=tab]"],["laminas","Láminas","[data-view=lam]"]],
   ir:[["button.tab[data-view=study]",":guia"],["button.tab[data-view=irr]",":arbol"],["button.tab[data-view=tab]",":tablas"],["button.tab[data-view=lam]",":laminas"],["button.goto",":arbol"]],grupo:["#uchips .chip","data-u","section.unit"],tarj:"[data-view=fc]",exam:"[data-view=ex]",
   q:"#q,.modebar,.qbar,#orgchips,#anachips,.swipe,#info,#minfo,#lb,label.btn,.side .prog,.side .bar",pliega:["#openAll","#v-study"],zoom:"button[data-lb]",tema:["section.unit",".unit-h h2","details.topic>summary"],nom:".tt",sueltas:[["tablas","Tablas","#v-tab"],["laminas","Láminas","#v-lam"]],
   falta:["El árbol arterial y el mapa de irrigación se ven, pero no responden al tocarlos"]},
 "hematologia":{pag:function(D){return [["inicio","Inicio","[data-tab=inicio]"]].concat($$("nav.toc button[data-t]",D).map(function(b){return [b.dataset.t,b.textContent.trim(),'nav.toc button[data-t="'+b.dataset.t+'"]',"[data-tab=apuntes]"]}),[["atlas","Atlas del frotis","[data-tab=atlas]"],["fixes","Lo que se corrigió","[data-tab=fixes]"]])},
   ir:[["nav.tabs [data-tab=inicio]",":inicio"],["nav.tabs [data-tab=apuntes]",":hemato"],["nav.tabs [data-tab=atlas]",":atlas"],["nav.tabs [data-tab=fixes]",":fixes"],["[data-topic]","data-topic"],["[data-t]","data-t"],["[data-go=fixes]",":fixes"]],tarj:"[data-tab=flash],[data-fc],[data-go=flash]",exam:"[data-tab=quiz],[data-go=quiz]",
   q:"#toc-select,[data-tab=casos],[data-tab=tools],[data-go=casos],[data-go=tools],#aq",tema:["article#note","h2","article#note h3"],sueltas:[["atlas","Atlas del frotis","#p-atlas"]],falta:["Calculadoras de hematología","Casos paso a paso"]},
 "farmacologia-ii":{pag:["nav#nav button.tbtn","data-t"],ir:[["button.tbtn","data-t"]],tarj:"[data-mode=cards],[data-mode=fc],[data-mode=flash]",exam:"[data-mode=quiz],[data-mode=exam]",q:"label.search,.progress",zoom:"button.fxz",tema:["main#main",".thead h2","main#main h3,main#main .key>h4,details.drug>summary"],nom:".nm"},
 "inmunologia":{ir:[["[data-go=resumen]",":guia"]],tarj:"[data-go=flash]",exam:"[data-go=quiz]",q:"[data-go=match],[data-view=flash],[data-view=match],[data-view=quiz],.toc-prog,.stat:has(.mini),.widget .nav",cara:[[".widget .chips",".chip",".out"],[".widget .seg","button",".out"],[".widget .dots","button",".stage","now"]],dom:[".done-btn","section.topic"],tema:["section.topic",".topic-head h2","section.topic>h3"],falta:["Juego de relacionar"]},
 "simulacion-iv":{pag:[["resumen","Resumen","[data-tab=resumen]"],["ritmos","Ritmos ECG","[data-tab=ritmos]"]],ir:[["a[data-tab=resumen]",":resumen"],["a[data-tab=ritmos]",":ritmos"]],tarj:"[data-tab=tarjetas]",exam:"[data-tab=quiz]",
   q:"[data-tab=casos],.panel:has(.mon),#ry-stat,[data-mon],#ry-groups,.chips:has([data-ryg])",cara:[["#pr-pick",".chip","#pr-steps"]],tema:["#v-resumen",".sec-head h2","#v-resumen .panel h3"],sueltas:[["ritmos","Ritmos ECG","#v-ritmos"]],falta:["Monitor de ritmos en movimiento","Casos de simulación"]},
 "nutricion":{ir:[["#tab-res",":guia"]],tarj:"#tab-fc",exam:"#tab-qz",q:"#filters,#tab-calc",tema:["article.label","h2","article.label h3"],falta:["Calculadora de calorías y macronutrientes"]},
 "cirugia-principios":{pag:["aside#toc button[data-id]","data-id"],ir:[["[data-id]","data-id"]],tarj:"[data-mode=flashcards]",exam:"[data-mode=quiz]",q:".toc-mobile,.stat:has(#stCards),.stat:has(#stBest)",tema:["article#topic",".thead h2","article#topic h3"]},
 "infectologia":{pag:["nav.toc a[data-id]","data-id"],ir:[["[data-id]","data-id"]],tarj:"#m-cards",exam:"#m-quiz",q:".search",tema:["section.topic:not([hidden])",".topic-head h2","section.topic>h3,details.org>summary"],nom:".org-name"},
 "salud-publica":{pag:["#mods button[data-m]","data-m",["mix"]],ir:[["#mods [data-m]","data-m"]],tarj:"#modes [data-v=tar]",exam:"#modes [data-v=quiz],#modes [data-v=exa],#modes [data-v=pre]",q:"#mod-mix,.hero .stat:has(.meter)",anclas:[".toc a[data-i]",function(e){return "sec-"+e.dataset.i}],tema:["#app",".hero h2","section.sec h3"]},
 "cirugia":{pag:["nav#tabs button[data-topic]","data-topic",["casos","tnm","repaso","extra","extra2","extra3","juego"]],ir:[["nav#tabs [data-topic]","data-topic"],["[data-go]","data-go"]],tarj:null,
   anclas:[".jump [data-j],#toc [data-k]",function(e){return "s"+(e.dataset.j||e.dataset.k)}],q:".search,#pomo,.fab,.score,.tsel,[data-chk],#fch,#fc,#cs,#casosh,#flt,#aq,#ag~h2.sec,#ag~p.lede,.pc",pliega:["#openall",".secs"],zoom:"button.fig,button.tim,.vimg",opcion:[["article.dec",".dopt","right","wrong",".why"],["#qz .q",".opt","right","wrong",".why"]],revela:[[".tnm [data-show]",".tnm",".why"]],tema:["#view",".cover h1,.hero2 h1","#view details.card>summary,#view .pearls>h3"],nom:".ti",falta:["Casos paso a paso y contrarreloj"]},
 "gastro":{hash:"a.row",inicio:1,ir:[["a[href^='#']","href"]],exam:"[data-go=simulacro],[href='#simulacro'],[data-sim]",anclasHash:"a[data-to]",dom:["label.mark-done","article.tp"],q:".statusrow,.blk-p,#b-practica,[data-to=practica]",pliega:["[data-a=open]","section.block"],arbol:[".algo",".algo-o button","[data-r]",".algo-q,.algo-i,.end"],zoom:"button.fig,figure button:has(img)",tema:["article.tp","h1","article.tp>section>h2,details.sec>summary"]},
 "imagenologia":{pag:[["guia","Resumen","#t-study"],["cto","CTO","#t-cto"],["tablas","Tablas","#t-tab"]],ir:[["#t-study",":guia"],["#t-cto",":cto"],["#t-tab",":tablas"]],tarj:"#t-fc",exam:"#t-quiz",q:".tools .sbox,#uchips,#uchips2,.theme,.ring,.ubar,#lb,.side h3 span,.unit-h .c",pliega:["[id^=openAll]",".study"],zoom:"button.fig",dom:["[data-m]","section.unit"],tema:["section.unit",".unit-h h2","details.topic>summary"],nom:".tt",sueltas:[["tablas","Tablas","#v-tab"]]},
 "oftalmo":{ir:[["#t-res",":guia"]],tarj:"#t-fc,[data-go=fc]",exam:"#t-qz,[data-go=qz]",q:"#q,#t-cv,.cz-again,[data-go=cv],.prog-label,.cz-rand,.donebtn,#noRes",pliega:["#openAll","#content"],zoom:".fig-img",opcion:[".cz-item","button.opt","right","wrong",".expl"],abre:".caso>button.btn",tema:["section.block",".block-h h2","details.topic>summary"],nom:".t-title",falta:["Juego de campos visuales"]},
 "otorrino":{pag:function(D){return [["inicio","Inicio","#home"]].concat($$("button.trow[data-id]",D).map(function(b){return [b.dataset.id,(b.querySelector(".tt")||b).textContent.trim(),'button.trow[data-id="'+b.dataset.id+'"],nav.toc button[data-id="'+b.dataset.id+'"]',"#home"]}))},
   ir:[["#home,#back,#back2,#crumb-home,.home-link",":inicio"],["[data-id]","data-id"]],exam:"#mix",vistas:[".seg","[data-tab=resumen],[data-tab=perlas],[data-tab=imagenes]"],segs:[["[data-tab=tarjetas],[data-tab=cards],[data-tab=fc]","@tarjetas"],["[data-tab=quiz],[data-tab=preguntas],[data-tab=examen]","@examen"]],q:"label.search,.toc-mobile,#lb",zoom:"button.fig,button.diag",dom:["#done","#view"],tema:["#view",".thead h1","section.sec h3"]},
 "psiquiatria":{q:".progress,#lb,.card:has(input),h3:has(+.flash),h3:has(+[data-quiz=final]),.flash,[data-quiz=final],div:has(>#qReset)",cara:[["#neuro .tabs","button",".panel"]],zoom:"button.fig",dom:["button.mark","section.tema"],opcion:[".qitem",".opts button","right","wrong",".why"],recall:1,tema:["section.tema",".tema-head h2","section.tema h3"],exam:"a[href='#repaso']",falta:["Contadores de criterios"]}
};

/* ---------- la foto ---------- */
function pon(e,o){for(var k in o)e.setAttribute(k,o[k]===true?"":o[k])}
function prende(e,t1,t2){if(t1!=null)e.setAttribute("data-t1",t1);if(t2!=null)e.setAttribute("data-t2",t2)}
function s12(c,G,ctx){
  $$(".readbar,.totop,.sfind,#nores,#lastEx,#panel-tarjetas,#panel-examen",c).forEach(function(e){e.remove()});
  $$(".hact button[data-go],nav.tabs [role=tab]",c).forEach(function(b){var k=b.dataset.go||b.id.slice(4);b.removeAttribute("aria-controls");pon(b,{"data-ir":k==="tarjetas"?"@tarjetas":k==="examen"?"@examen":"guia#mapa"})});
  $$(".term",c).forEach(function(e){pon(e,{"data-ap":"alterna","data-at":"aria-expanded"})});
  $$("[data-tm]",c).forEach(function(e){pon(e,{"data-ap":"todos","data-caja":"terms","data-hijo":"term","data-at":"aria-expanded"});prende(e,"Mostrar todos","Ocultar todos")});
  $$("[data-tq]",c).forEach(function(e){pon(e,{"data-ap":"modo","data-cl":"quiz","data-caja":"tblw","data-des":"td"});prende(e,"Ponme a prueba con la tabla","Mostrar la tabla")});
  $$("[data-fq]",c).forEach(function(e){pon(e,{"data-ap":"modo","data-cl":"fq","data-caja":"fig"});prende(e,"Ponme a prueba","Mostrar nombres")});
  $$("[data-pn]",c).forEach(function(e){pon(e,{"data-ap":"marca","data-n":e.dataset.pn,"data-caja":"fig"});e.removeAttribute("data-pn")});
  $$(".fz",c).forEach(function(e){pon(e,{"data-ap":"amplia","data-caja":"fig"})});
  $$("[data-fl]",c).forEach(function(e){pon(e,{"data-ap":"pasos","data-caja":"flow"});prende(e,"Paso a paso ▶")});
  $$(".pq",c).forEach(function(q){var a=q.dataset.a;$$(".po button",q).forEach(function(b){pon(b,{"data-ap":"opcion","data-caja":"pq","data-si":"good","data-no":"wrong"});if(b.dataset.n===a)b.setAttribute("data-ok","");b.removeAttribute("data-n")});q.removeAttribute("data-a");var p=q.querySelector(".pe");if(p)p.setAttribute("data-exp","")});
  var kw=c.querySelector("#kwBtn");if(kw)pon(kw,{"data-ap":"modo","data-cl":"hidekw","data-caja":"cuerpo","data-des":"b"});
  var fb=c.querySelector("#foldBtn");if(fb){pon(fb,{"data-ap":"pliega","data-caja":"study"});fb.removeAttribute("aria-pressed");prende(fb,"Expandir subtemas","Contraer subtemas")}
  $$(".pl-all",c).forEach(function(e){pon(e,{"data-ap":"pliega"});prende(e,"Abrir todo","Cerrar todo")});
  $$(".tema .pl-t",c).forEach(function(e){pon(e,{"data-ap":"pliega","data-caja":"tema"});prende(e,e.textContent.trim(),"Cerrar los subtemas")});
  $$(".pver button[data-v]",c).forEach(function(e){pon(e,{"data-ap":"grupo","data-g":e.dataset.v==="all"?"":e.dataset.v})});
  /* cada tema pertenece al parcial que tiene arriba */
  [["#temas",".parc",".tema"],["#mgrid",".mparc",".mc,.dz-grp"],["#toc",".tparc",".tg"]].forEach(function(x){var b=c.querySelector(x[0]),p=null;if(!b)return;[].forEach.call(b.children,function(e){if(e.matches(x[1])){p=e.dataset.p;e.setAttribute("data-gr",p)}else if(p!=null&&e.matches(x[2]))e.setAttribute("data-gr",p)})});
  $$(".parc .pl-t",c).forEach(function(e){var p=e.closest(".parc").dataset.p;pon(e,{"data-ap":"pliega","data-g":p});prende(e,"Abrir todo el parcial","Cerrar el parcial")});
  $$(".cd-leads button",c).forEach(function(b,i){pon(b,{"data-ir":"guia#parcial-"+(i+1)})});
  $$("svg.obr .st",c).forEach(function(b,i){pon(b,{"data-ir":"guia#parcial-"+(i+1),role:"link",tabindex:"0"})});
  $$("summary[aria-expanded]",c).forEach(function(e){e.removeAttribute("aria-expanded")});
  G.temas.forEach(function(t,i){var id=ctx.ids[i],a=c.querySelector("#t"+(i+1));if(!a)return;a.setAttribute("data-dom",id);
    $$('.mc[data-i="'+i+'"],.tg[data-i="'+i+'"]',c).forEach(function(e){e.setAttribute("data-dom",id)});
    $$("[data-c],[data-q],.dom",a).forEach(function(b){if(b.classList.contains("dom")){pon(b,{"data-ap":"dominado","data-tema":id});prende(b,"Marcar como dominado","✓ Dominado");b.removeAttribute("data-d")}else{pon(b,{"data-ir":b.hasAttribute("data-c")?"@tarjetas":"@examen","data-tema":id});b.removeAttribute("data-c");b.removeAttribute("data-q")}})});
  [["#pgBar","ancho"],["#pgTxt","de"],["#ringN","pct"],["#ringT","frase"],["#ringV","aro"]].forEach(function(x){var e=c.querySelector(x[0]);if(e)e.setAttribute("data-cuenta",x[1])});
  /* calculadoras «Pruébalo»: necesitan su programa */
  $$(".cdw,.obw",c).forEach(function(w){var t=(w.querySelector(".cd-t,.ob-t,h4,h3")||w).textContent.replace(/\s+/g," ").trim().slice(0,90),d=c.ownerDocument.createElement("div");d.className="box cl";var h=c.ownerDocument.createElement("h4"),p=c.ownerDocument.createElement("p");h.textContent="Calculadora";p.textContent="«"+t+"» necesita su programa y no viaja en el archivo.";p.style.margin="0";d.appendChild(h);d.appendChild(p);w.replaceWith(d);ctx.falta.add("Calculadora: "+t)});
}
/* las guías propias: lo de su ficha de arriba */
function propia(c,K,ctx,pag){
  var ids=ctx.paginas,D=c.ownerDocument;
  var q=function(s){try{return $$(s,c)}catch(e){return s.split(/,(?![^(]*\))/).reduce(function(l,x){try{return l.concat($$(x,c))}catch(e2){return l}},[])}};
  if(K.q)q(K.q).forEach(function(e){e.remove()});
  if(K.tarj)q(K.tarj).forEach(function(e){pon(e,{"data-ir":"@tarjetas"});e.removeAttribute("href")});
  if(K.exam)q(K.exam).forEach(function(e){pon(e,{"data-ir":"@examen"});e.removeAttribute("href")});
  (K.segs||[]).forEach(function(x){q(x[0]).forEach(function(e){pon(e,{"data-ir":x[1]})})});
  if(K.anclas)q(K.anclas[0]).forEach(function(e){var a=K.anclas[1](e);if(c.querySelector("#"+a)){pon(e,{"data-ir":pag+"#"+a});e.removeAttribute("href")}else e.remove()});
  if(K.anclasHash)q(K.anclasHash).forEach(function(e){pon(e,{"data-ir":pag+"#b-"+e.getAttribute("data-to")});e.removeAttribute("href")});
  (K.ir||[]).forEach(function(x){q(x[0]).forEach(function(e){if(e.hasAttribute("data-ir"))return;var v=x[1][0]===":"?x[1].slice(1):(e.getAttribute(x[1])||"").replace(/^#/,"");
    if(ids.indexOf(v)>=0){pon(e,{"data-ir":v});e.removeAttribute("href")}else if(x[1]==="href"&&v&&c.querySelector("#"+(window.CSS&&CSS.escape?CSS.escape(v):v)))return;else if(/^(button|a)$/.test(e.localName)&&x[1][0]!==":")e.remove()})});
  if(K.zoom)q(K.zoom).forEach(function(e){if(e.hasAttribute("data-ir"))return;if(!e.querySelector("img,svg")){var s=e.getAttribute("data-src")||"",f=e.closest("figure");if(!(f&&f.querySelector("img,svg"))&&!s)return}pon(e,{"data-ap":"amplia"});var f2=e.closest("figure");if(f2&&!e.querySelector("img,svg")){f2.classList.add("ap-fig");e.setAttribute("data-caja","ap-fig")}e.removeAttribute("data-src")});
  if(K.pliega)q(K.pliega[0]).forEach(function(e){var b=e.closest(K.pliega[1])||c.querySelector(K.pliega[1]);if(b&&b.contains(e)){b.classList.add("ap-todo");e.setAttribute("data-caja","ap-todo")}pon(e,{"data-ap":"pliega"});prende(e,"Abrir todo","Cerrar todo");e.removeAttribute("aria-pressed")});
  if(K.grupo){q(K.grupo[0]).forEach(function(e){pon(e,{"data-ap":"grupo","data-g":e.getAttribute(K.grupo[1])||""})});q(K.grupo[2]).forEach(function(e){if(e.id)e.setAttribute("data-gr",e.id)})}
  if(K.recall){var r=c.querySelector("#recallBtn");$$(".crit .t",c).forEach(function(t){var n=D.createElement("mark");n.className=t.className;while(t.firstChild)n.appendChild(t.firstChild);n.style.cssText="background:none;color:inherit";t.replaceWith(n)});if(r){pon(r,{"data-ap":"modo","data-cl":"recall","data-caja":"cuerpo","data-des":"mark"});prende(r,"Modo memoria: ocultar criterios","Modo memoria activo: toca un criterio para verlo")}}
  if(K.dom)q(K.dom[0]).forEach(function(e){var b=e.closest(K.dom[1]),id=ctx.temaDe(b,pag);
    /* solo si es del tema completo: varias marcas por tema no tienen equivalente */
    if(!id||(b&&q(K.dom[0]).filter(function(x){return b.contains(x)}).length>1)){e.remove();return}
    var n=e;if(e.localName!=="button"){n=D.createElement("button");n.className=e.className+" btn";e.replaceWith(n)}n.textContent="Marcar como dominado";pon(n,{"data-ap":"dominado","data-tema":id});prende(n,"Marcar como dominado","✓ Dominado")});
  $$("[data-reveal]",c).forEach(function(b){var p=b.parentElement,o=p&&p.querySelector(".reveal");if(!o){b.remove();return}p.classList.add("ap-rev");o.classList.add("ap-res");pon(b,{"data-ap":"alterna","data-at":"hidden","data-caja":"ap-rev","data-hijo":"ap-res"});prende(b,b.textContent.trim(),"Ocultar")});
}
/* antes de la foto, en la guía viva: botones que cambian un pedazo → una copia de ese pedazo por botón */
async function caras(D,K,n0){
  var g=n0;for(var x of K.cara||[])for(var grupo of $$(x[0],D)){if(grupo.dataset.apCara)continue;
    var bs=$$(x[1],grupo),p=grupo.parentElement,out=null;while(p&&!(out=p.querySelector(x[2])))p=p.parentElement;if(!out||bs.length<2)continue;
    var l=[],k="c"+g++;for(var i=0;i<bs.length;i++){$$(x[1],grupo)[i].click();await espera(0);l.push(p.querySelector(x[2]).cloneNode(true))}
    $$(x[1],grupo)[0].click();await espera(0);out=p.querySelector(x[2]);
    grupo.dataset.apCara=k;var va=out;l.forEach(function(c,i){c.setAttribute("data-cara",k);c.setAttribute("data-v",i);if(i){c.setAttribute("hidden","");c.removeAttribute("id");$$("[id]",c).forEach(function(e){e.removeAttribute("id")})}va.after(c);va=c});out.remove();
    $$(x[1],grupo).forEach(function(b,i){b.setAttribute("data-ap","cara");b.setAttribute("data-g",k);b.setAttribute("data-v",i);if(x[3])b.setAttribute("data-cl",x[3])})}
  return g}
/* pestañas que vuelven a pintar todo lo que sigue: una copia de cada vista */
async function vistas(D,K,n0){
  if(!K.vistas)return n0;var V=K.vistas,n=D.querySelector(V[0])?$$(V[1],D).length:0;if(n<2)return n0;var l=[],k="v"+n0,tras=function(){return D.querySelector(V[0])};
  for(var i=0;i<n;i++){$$(V[1],D)[i].click();await espera(0);var d=D.createElement("div");for(var e=tras().nextSibling;e;e=e.nextSibling)d.appendChild(e.cloneNode(true));l.push(d)}
  $$(V[1],D)[0].click();await espera(0);while(tras().nextSibling)tras().nextSibling.remove();
  l.forEach(function(d,i){d.setAttribute("data-cara",k);d.setAttribute("data-v",i);if(i){d.setAttribute("hidden","");$$("[id]",d).forEach(function(e){e.removeAttribute("id")})}tras().parentNode.appendChild(d)});
  $$(V[1],D).forEach(function(b,i){pon(b,{"data-ap":"cara","data-g":k,"data-v":i})});return n0+1}
/* «Ver solución»: se pide la respuesta y se guarda tapada */
function revela(D,K){(K.revela||[]).forEach(function(x){$$(x[0],D).forEach(function(b){if(b.dataset.apRev)return;var c=b.closest(x[1]);if(!c)return;var t=b.textContent.trim();b.dataset.apRev=1;b.click();var l=$$(x[2],c);if(!l.length)return;
  var d=D.createElement("div");d.className="ap-res";l[0].before(d);l.forEach(function(e){e.removeAttribute("hidden");d.appendChild(e)});d.setAttribute("hidden","");c.classList.add("ap-rev");pon(b,{"data-ap":"alterna","data-at":"hidden","data-caja":"ap-rev","data-hijo":"ap-res"});b.textContent=t;b.disabled=false;prende(b,t,"Ocultar")})})}
/* un algoritmo de preguntas: se recorre entero y queda en ramas que se abren */
async function arbol(D,K){
  if(!K.arbol)return;var R=K.arbol;for(var a of $$(R[0],D)){if(a.dataset.apArbol)continue;a.dataset.apArbol=1;var tope=300;
    var ini=function(){for(var i=0;i<40;i++){var r=a.querySelector(R[2]);if(r){r.click();return}var b=a.querySelector(R[1]);if(!b)return;b.click()}};
    var nodo=function(ruta){ini();ruta.forEach(function(i){$$(R[1],a)[i].click()});var d=D.createElement("div");$$(R[3],a).forEach(function(e){d.appendChild(e.cloneNode(true))});
      var ops=$$(R[1],a).map(function(b){return b.innerHTML});if(--tope<0||ruta.length>14)return d;
      ops.forEach(function(h,i){var s=D.createElement("details"),u=D.createElement("summary");s.className="sec ap-rama";u.innerHTML=h;s.appendChild(u);var p=nodo(ruta.concat(i));p.className="prose";s.appendChild(p);d.appendChild(s)});return d};
    var t=nodo([]);ini();$$(R[3]+","+R[1]+",.algo-o,.algo-path",a).forEach(function(e){e.remove()});while(t.firstChild)a.appendChild(t.firstChild);await espera(0)}}
/* preguntas dentro de la guía: se contestan una vez para saber la respuesta y se dejan como nuevas */
async function opciones(D,K){
  for(var o of !K.opcion?[]:Array.isArray(K.opcion[0])?K.opcion:[K.opcion])for(var q of $$(o[0],D)){
    if(q.dataset.apOp||!q.isConnected)continue;var bs=$$(o[1],q);if(bs.length<2)continue;var nueva=q.cloneNode(true);bs[0].click();await espera(0);
    var bien=$$(o[1],q).findIndex(function(b){return b.classList.contains(o[2])}),e=q.querySelector(o[4]);
    if(bien<0){$$(o[1],q).some(function(b,i){b.click();if(b.classList.contains(o[2])){bien=i;return true}return false})}
    var exp=e?e.cloneNode(true):null;nueva.dataset.apOp="1";
    if(bien>=0){nueva.classList.add("ap-q");$$(o[1],nueva).forEach(function(b,i){pon(b,{"data-ap":"opcion","data-caja":"ap-q","data-si":o[2],"data-no":o[3]});if(i===bien)b.setAttribute("data-ok","")});
      var d=nueva.querySelector(o[4]);if(d&&exp){d.replaceChildren();while(exp.firstChild)d.appendChild(exp.firstChild);var t=d.firstChild;while(t&&t.nodeType===3&&!t.data.trim())t=t.nextSibling;if(t&&/^\s*(¡?Correcto|Incorrecto|Bien|No)[!.:]?\s*$/i.test(t.textContent))t.remove();d.setAttribute("data-exp","");d.setAttribute("hidden","")}}
    q.replaceWith(nueva)}}
async function foto(w,K,ctx,pag,imgs){
  var D=w.document,vivo=D.body,c=vivo.cloneNode(true);
  /* un lienzo se vuelve imagen */
  var lv=$$("canvas",vivo),lc=$$("canvas",c);for(var i=0;i<lc.length;i++){var u="";try{u=lv[i].toDataURL("image/png")}catch(e){}if(u&&u.length>200){var im=D.createElement("img");im.setAttribute("src",u);im.className=(lc[i].className+" ap-lienzo").trim();if(lc[i].id)im.id=lc[i].id;im.setAttribute("alt","");im.style.cssText=lc[i].style.cssText+";object-fit:cover";lc[i].replaceWith(im)}else lc[i].remove()}
  if(K)propia(c,K,ctx,pag);else s12(c,w.GUIA,ctx);
  $$("script,style,noscript,template,select,textarea",c).forEach(function(e){e.remove()});
  $$("input",c).forEach(function(e){var l=e.closest("label");(l&&l.textContent.trim().length<60?l:e).remove()});
  $$("[hidden]",c).forEach(function(e){if(!e.hasAttribute("data-exp")&&!e.hasAttribute("data-cara")&&!e.classList.contains("ap-res")&&!e.querySelector("[data-exp],[data-cara]"))e.remove()});
  /* un botón que ya no hace nada confunde: se queda su texto, sin botón */
  $$("button",c).forEach(function(b){if(b.hasAttribute("data-ap")||b.hasAttribute("data-ir"))return;var tx=plano(b);if((!tx&&!b.querySelector("img,svg"))||/^(cerrar tod|reiniciar|barajar|al azar|empezar de nuevo|intentar otra vez|siguiente →|otro trazo)/i.test(tx)){b.remove();return}
    if(/^(flashcards|tarjetas)\b/i.test(tx)){pon(b,{"data-ir":"@tarjetas"});return}if(/^(preguntas|quiz|ir al quiz|hacer examen)\b/i.test(tx)){pon(b,{"data-ir":"@examen"});return}
    var otra=/^←|→$/.test(tx)&&ctx.titulos&&ctx.titulos.find(function(y){var z=llano(tx.replace(/^←|→$/g,""));return z&&y[1].endsWith(z)});if(otra){pon(b,{"data-ir":otra[0]});return}
    /* la pestaña en la que ya estás se queda como está */
    if(["aria-pressed","aria-selected","aria-current"].some(function(a){return b.getAttribute(a)==="true"})){b.removeAttribute("id");return}
    var d=D.createElement("span");[].forEach.call(b.attributes,function(a){if(/^(class|id|style)$/.test(a.name))d.setAttribute(a.name,a.value)});while(b.firstChild)d.appendChild(b.firstChild);b.replaceWith(d)});
  $$("[data-tx]",c).forEach(function(e){e.removeAttribute("data-tx")});
  for(var x of $$("img",c)){var s=x.getAttribute("src"),k=await imgs.de(s&&!/^data:/.test(s)?s:s||"");x.removeAttribute("srcset");x.removeAttribute("data-src");if(k)x.setAttribute("src","ap:"+k);else x.remove()}
  var tw=D.createTreeWalker(c,4),n;while((n=tw.nextNode()))if(/Marcos/i.test(n.data))n.data=limpioTexto(n.data);
  return c}

/* ---------- el texto, en bloques ---------- */
/* HTML con negritas → tramos de APP-MED */
function tramos(e){var r=[];(function va(x,f){[].forEach.call(x.childNodes,function(y){if(y.nodeType===3){var t=y.data.replace(/\s+/g," ");if(t)r.push(Object.assign({t:t},f))}else if(y.nodeType===1&&!/^(script|style|svg|button|img|sup)$/.test(y.localName)){if(y.localName==="br"){r.push({t:"\n"});return}var g=Object.assign({},f);if(/^(b|strong)$/.test(y.localName))g.b=1;if(/^(i|em)$/.test(y.localName))g.i=1;if(y.localName==="u")g.u=1;if(y.localName==="mark")g.r="amarillo";if(y.localName==="a"&&/^https?:/.test(y.getAttribute("href")||""))g.l=y.getAttribute("href");va(y,g);if(/^(div|p|li|dt|dd|span)$/.test(y.localName)&&r.length&&!/\s$/.test(r[r.length-1].t)&&y.nextSibling)r.push({t:" "})}else if(y.nodeType===1&&y.localName==="sup")r.push(Object.assign({t:y.textContent},f))})})(e,{});
  if(r.length){r[0].t=r[0].t.replace(/^\s+/,"");r[r.length-1].t=r[r.length-1].t.replace(/\s+$/,"")}return r.filter(function(o){return o.t})}
var molde=null;function deHtml(s){molde=molde||document.implementation.createHTMLDocument("");var d=molde.createElement("div");d.innerHTML=String(s==null?"":s);return tramos(d)}
var plano=function(e){return String(e?e.textContent:"").replace(/\s+/g," ").trim()};
async function bloquesS12(l,imgs){var r=[];for(var b of l){var x=b.x;
  if(b.k==="ul")r.push({tipo:"lista",items:x.map(function(y){return {x:deHtml(y)}})});
  else if(b.k==="hy"||b.k==="cl")r.push({tipo:b.k==="hy"?"rendimiento":"clinica",items:x.map(deHtml)});
  else if(b.k==="tb")r.push({tipo:"tabla",filas:x.map(function(f){return f.split("¦").map(deHtml)})});
  else if(b.k==="fl")r.push({tipo:"flujo",titulo:deHtml(x[0]),pasos:x.slice(1).map(deHtml)});
  else if(b.k==="st")r.push({tipo:"cifras",items:x.map(function(o){return {v:deHtml(o.v),l:deHtml(o.l)}})});
  else if(b.k==="tm")r.push({tipo:"conceptos",items:x.map(function(o){return {w:deHtml(o.w),d:deHtml(o.d)}})});
  else if(b.k==="mn")r.push({tipo:"mnemotecnia",items:x.map(function(o){return {m:deHtml(o.m),s:deHtml(o.s)}})});
  else if(b.k==="im"){var it=[];for(var o of x){var id=await imgs.de(o.src);if(id)it.push({src:id,pie:deHtml(o.c),credito:deHtml(o.a),marcas:(o.p||[]).map(function(p){return {x:p.x,y:p.y,t:deHtml(p.l)}})})}if(it.length)r.push({tipo:"imagenes",items:it})}
 }return r}
/* cualquier otra página: se recorre en orden y cada pedazo va al bloque que más se le parece */
var EN_LINEA=/^(#text|a|b|strong|i|em|u|s|small|sub|sup|mark|br|span|code|abbr|time|q|cite|wbr|label)$/;
var soloLinea=function(e){return [].every.call(e.childNodes,function(y){return y.nodeType!==1||(EN_LINEA.test(y.localName)&&soloLinea(y))})};
function bloquesDe(raiz,esSub){
  var subs=[],hoy={t:[],b:[]};subs.push(hoy);
  var mete=function(b){hoy.b.push(b)},parr=function(e){var t=tramos(e);if(t.length&&t.some(function(o){return o.t.trim()}))mete({tipo:"parrafo",x:t})};
  function imagen(e,f){var i=e.localName==="img"?e:e.querySelector("img"),s=i&&/^ap:(.+)$/.exec(i.getAttribute("src")||"");if(!s)return false;var cap=(f||e).querySelector("figcaption,.cap"),cr=(f||e).querySelector(".cred,.cr,small");var pie=cap?cap.cloneNode(true):null;if(pie)$$(".cred,.cr,small",pie).forEach(function(z){z.remove()});var it={src:s[1],pie:pie&&plano(pie)?tramos(pie):deTexto(e.getAttribute("data-cap")||i.getAttribute("alt")||""),credito:cr&&cap&&cap.contains(cr)?tramos(cr):[]},u=hoy.b[hoy.b.length-1];if(u&&u.tipo==="imagenes")u.items.push(it);else mete({tipo:"imagenes",items:[it]});return true}
  function lista(e){var items=[];(function va(l,n){[].forEach.call(l.children,function(li){if(li.localName!=="li")return;var c=li.cloneNode(true);$$("ul,ol,img,figure,table",c).forEach(function(z){z.remove()});var t=tramos(c);if(t.length)items.push(n?{x:t,n:n}:{x:t});$$(":scope>ul,:scope>ol",li).forEach(function(z){va(z,Math.min(n+1,5))})})})(e,0);if(items.length)mete(Object.assign({tipo:"lista",items:items},e.localName==="ol"?{orden:1}:{}))}
  function tabla(e){var f=$$("tr",e).filter(function(r){return r.closest("table")===e}).map(function(r){var l=[];[].forEach.call(r.children,function(c){l.push(tramos(c));for(var k=1;k<Math.min(+c.getAttribute("colspan")||1,12);k++)l.push([])});return l}).filter(function(r){return r.length});if(!f.length)return;var th=e.querySelector("thead,tr:first-child th:nth-child(2)"),cap=e.querySelector("caption");if(cap)parr(cap);mete(Object.assign({tipo:"tabla",filas:f},th?{}:{sincab:1}))}
  function va(e){
    if(e.nodeType===3){if(e.data.trim())mete({tipo:"parrafo",x:[{t:e.data.replace(/\s+/g," ").trim()}]});return}
    if(e.nodeType!==1)return;var n=e.localName;
    if(/^(script|style|nav|footer|hr|br)$/.test(n)||e.matches("[data-exp],.eyebrow,.kicker,.crumbs,.toolbar,.tools,.jump,.pager,.tnav"))return;
    if(e.hasAttribute("data-ir")||(e.hasAttribute("data-ap")&&!e.querySelector("img")))return;
    if(n==="svg")return; /* un dibujo solo existe en el diseño */
    if(esSub(e)){var tt=esSub(e);hoy={t:tt,b:[]};subs.push(hoy);if(n==="details"){[].forEach.call(e.childNodes,function(y){if(y.localName!=="summary")va(y)})}return}
    if(n==="img"){imagen(e);return}
    if(n==="figure"||(n==="button"&&e.querySelector("img"))||e.matches("a:has(>img),span.fig")){if(!imagen(e,e))parr(e);return}
    if(n==="ul"||n==="ol"){lista(e);$$("img",e).forEach(function(i){imagen(i,i.closest("figure")||i)});return}
    if(n==="table"){tabla(e);return}
    if(n==="dl"){var it=[],w=null;[].forEach.call(e.children,function(d){if(d.localName==="div"&&d.querySelector("dt")){it.push({w:tramos(d.querySelector("dt")),d:tramos(d.querySelector("dd")||d)});return}if(d.localName==="dt")w=tramos(d);else if(d.localName==="dd"){it.push({w:w||[],d:tramos(d)});w=[]}});if(it.length)mete({tipo:"conceptos",items:it});return}
    if(/^h[1-6]$/.test(n)||n==="summary"){var t=tramos(e);if(t.length)mete({tipo:"titulo",x:t});return}
    if(n==="blockquote"||e.matches(".def")){mete({tipo:"cita",x:tramos(e)});return}
    if(e.matches(".ojo,.note,.nota,.callout,.perla,.alert:not(.card)")&&soloLinea(e)){mete({tipo:"aviso",x:tramos(e)});return}
    if(e.matches(".flow,.cycle")&&e.children.length>1){var ps=[].filter.call(e.children,function(y){return y.localName!=="i"&&!y.matches(".arrow")&&!/^[→↓]?$/.test(plano(y))}).map(tramos);if(ps.length>1&&!e.querySelector("ul,table")){mete({tipo:"flujo",titulo:[],pasos:ps});return}}
    if(e.matches(".stats,.nums")&&e.children.length){var cs=[].map.call(e.children,function(y){var v=y.querySelector("b,strong");if(!v)return null;var r=y.cloneNode(true);r.querySelector("b,strong").remove();return {v:tramos(v),l:tramos(r)}}).filter(Boolean);if(cs.length){mete({tipo:"cifras",items:cs});return}}
    if(e.matches(".key,.keys,.pearls,.hy")&&e.querySelector("ul,ol")&&$$("ul,ol",e).length===1&&!e.querySelector("table,img")){var hh=e.querySelector("h2,h3,h4,b.t,.eyebrow");var li=$$("li",e).map(tramos).filter(function(z){return z.length});if(hh&&!/clave|faltar|perlas|examen|cr[ií]tic/i.test(plano(hh)))mete({tipo:"titulo",x:tramos(hh)});mete({tipo:"rendimiento",items:li});return}
    if(n==="details"){var s=e.querySelector("summary"),dentro=bloquesDe({childNodes:[].filter.call(e.childNodes,function(y){return y!==s})},function(){return null}),bl=[].concat.apply([],dentro.map(function(z){return z.b}));if(bl.length)mete({tipo:"plegable",x:tramos(s||e),bloques:bl});return}
    if(n==="p"||soloLinea(e)){parr(e);return}
    [].forEach.call(e.childNodes,va)}
  [].forEach.call(raiz.childNodes,va);return subs.filter(function(s){return s.b.length||s.t.length})}
var deTexto=function(s){s=String(s||"").replace(/\s+/g," ").trim();return s?[{t:s}]:[]};
/* pone los ids: siempre los mismos para el mismo lugar */
function conIds(id,subs){return subs.map(function(s,i){var sid=id+"s"+i,n=0;var pone=function(b){b.id=sid+"b"+n++;if(b.bloques)b.bloques.forEach(pone);return b};return {id:sid,titulo:s.t,intro:s.i||[],bloques:s.b.map(pone)}})}
var tarjetasDe=function(l,cual){return l.map(function(c){return {tipo:"tarjeta",frente:deHtml(c.f),reverso:deHtml(c.b)}})},preguntasDe=function(l){return l.map(function(q){return {tipo:"pregunta",pregunta:deHtml(q.q),explica:deHtml(q.e),opciones:q.o.map(function(o,i){return {x:deHtml(o),ok:i===q.a?1:0}})}})};
var esc=function(s){return String(s==null?"":s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})};

/* ---------- una guía completa ---------- */
async function guia(g,imgs,banco,avisa){
  var id=g[0],f=g[1],dir=new URL(f,fuente.base||document.baseURI).href.replace(/[^/]*$/,""),p=prepara(await fuente.texto(f),dir),K=PROPIAS[id]||null,A=await fuente.abre(p.html),w=A.w,D=w.document;
  try{
    await espera(60);
    var mat=id.replace(/[^a-z0-9]/g,""),falta=new Set(K&&K.falta||[]),temas=[],disTemas={},paginas=[],nom=new Map();
    var css=$$("style",D).map(function(s){return s.textContent}).join("\n");if(D.querySelector("canvas"))css=css.replace(/(^|[\s,>+~}(])canvas(?=[\s,.:#{>)])/g,"$1.ap-lienzo");
    var nuevoTema=function(t){var k=mat+"t"+clave(llano(t)).slice(0,8);while(temas.some(function(x){return x.id===k}))k+="b";return k};
    if(!K){
      var G=w.GUIA,ids=[];G.temas.forEach(function(t){var k=mat+"t"+clave(llano(t.t)).slice(0,8);while(ids.indexOf(k)>=0)k+="b";ids.push(k)});
      for(var i=0;i<G.temas.length;i++){var t=G.temas[i],subs=[];for(var s of t.subs)subs.push({t:deHtml(s.t),i:deHtml(s.i),b:await bloquesS12(s.b,imgs)});
        var rep=tarjetasDe(t.cards||[]).concat(preguntasDe(t.quiz||[]));if(rep.length)subs.push({t:deTexto("Tarjetas y preguntas"),b:rep});
        temas.push({id:ids[i],titulo:deHtml(esc(t.t)).map(function(o){return o.t}).join(""),intro:deHtml(t.intro),subtemas:conIds(ids[i],subs)});disTemas[ids[i]]="guia#t"+(i+1)}
      var ctx={ids:ids,falta:falta},c=await foto(w,null,ctx,"guia",imgs);paginas.push({id:"guia",titulo:g[2],html:c.innerHTML});
    }else{
      /* 1. qué páginas tiene */
      var pags=typeof K.pag==="function"?K.pag(D):K.pag&&typeof K.pag[0]==="string"?$$(K.pag[0],D).map(function(b){return [b.getAttribute(K.pag[1]),plano(b.querySelector(".ll")||b),K.pag[0]+"["+K.pag[1]+'="'+b.getAttribute(K.pag[1])+'"]']}).filter(function(x,i,l){return (K.pag[2]||[]).indexOf(x[0])<0&&l.findIndex(function(y){return y[0]===x[0]})===i})
        :K.hash?[["inicio","Inicio","#inicio"]].concat($$(K.hash,D).map(function(a){return [a.getAttribute("href").slice(1),plano(a.querySelector("b")||a),a.getAttribute("href")]})):K.pag||[["guia",g[2],null]];
      var usa=pags.map(function(x){return x[0]}),nc=0,enAncla=new Map(),cx={paginas:usa,titulos:pags.map(function(x){return [x[0],llano(x[1])]}),falta:falta,temaDe:function(b,pg){return b&&enAncla.get(b.id||pg)||enAncla.get(pg)||null}};
      for(var x of pags){
        if(K.hash){w.location.hash=x[2];await espera(40)}else if(x[2]){for(var z of [x[3],x[2]])if(z){var bt=D.querySelector(z);if(bt)bt.click();await espera(15)}}
        if(K.abre)$$(K.abre,D).forEach(function(b){b.click()});
        await arbol(D,K);nc=await vistas(D,K,nc);nc=await caras(D,K,nc);revela(D,K);await opciones(D,K);
        /* 2. sus temas, y un ancla para llegar a cada uno */
        var T=K.tema,cajas=x[0]==="inicio"?[]:$$(T[0],D).filter(function(e){return !e.closest("[hidden]")&&(e.matches(T[0]))}),porCaja=[];
        cajas.forEach(function(e,i){var h=e.querySelector(T[1])||D.querySelector(T[1]),t=plano(quita(h));if(!t)return;var unica=cajas.length===1&&pags.length>1;if(!e.id)e.id="ap-"+x[0]+"-"+i;var k=mat+"t"+clave(x[0]+"|"+llano(t)).slice(0,8);while(temas.some(function(y){return y.id===k})||porCaja.some(function(y){return y[1]===k}))k+="b";porCaja.push([e.id,k,t]);enAncla.set(unica?x[0]:e.id,k);disTemas[k]=unica?x[0]:x[0]+"#"+e.id});
        (K.sueltas||[]).forEach(function(s){if(s[0]===x[0]){var e=D.querySelector(s[2]);if(e){var k=mat+"t"+clave("suelta|"+s[0]).slice(0,8);porCaja.push([e.id,k,s[1],1]);enAncla.set(x[0],k);disTemas[k]=x[0]}}});
        var c2=await foto(w,K,cx,x[0],imgs);paginas.push({id:x[0],titulo:x[1].slice(0,120),html:c2.innerHTML});
        /* 3. el texto sale de la misma foto ya limpia */
        porCaja.forEach(function(y){var e=c2.querySelector("#"+(w.CSS&&w.CSS.escape?w.CSS.escape(y[0]):y[0]));if(!e)return;e=e.cloneNode(true);var h=e.querySelector(T[1]),lead=e.querySelector(".lead,.hook,.p-lead");if(h){var ca=h.closest(".thead,.topic-head,.unit-h,.block-h,.tema-head,.cover,.hero,.label-top,header")||h;if(K.cab)ca=h.closest(K.cab)||ca;if(ca===e)ca=h;if(e.contains(ca)){if(lead&&ca.contains(lead))lead=lead.cloneNode(true);ca.remove()}}
          var hs=y[3]?[]:null,sel=T[2],b=bloquesDe(e,function(q){if(y[3])return null;if(q.localName==="details"){var s=q.querySelector("summary");return s&&coincide(q,sel,1)?tramos(quita(s,K.nom)):null}return coincide(q,sel,0)?tramos(quita(q,K.nom)):null});
          if(lead&&!e.contains(lead)===false)lead=null;
          nom.set(y[1],y[2]);temas.push({id:y[1],titulo:y[2].slice(0,200),intro:lead?tramos(lead):[],subs:b})});
      }
      /* 4. tarjetas y preguntas: las que ya juntó «Estudio» de esta guía */
      var gi=banco.g.findIndex(function(y){return y[0]===id}),sobra={c:[],q:[]},por=new Map();
      var de=function(t){var a=llano(t);if(!a)return null;if(por.has(a))return por.get(a);var m=temas.find(function(y){return llano(y.titulo)===a})||temas.find(function(y){var b=llano(y.titulo);return b.length>4&&a.length>4&&(b.indexOf(a)>=0||a.indexOf(b)>=0)})||temas.find(function(y){return y.subs.some(function(s){return llano(s.t.map(function(o){return o.t}).join(""))===a})})||null;por.set(a,m);return m};
      if(gi>=0){banco.c.forEach(function(y){if(y[1]!==gi||y[5]==="a")return;var m=de(y[2]);(m?(m.rep=m.rep||[]):sobra.c).push({tipo:"tarjeta",frente:deHtml(y[3]),reverso:deHtml(y[4])})});
        banco.q.forEach(function(y){if(y[1]!==gi||y[7]==="a")return;var m=de(y[2]);(m?(m.rep=m.rep||[]):sobra.q).push(preguntasDe([{q:y[3],o:y[4],a:y[5],e:y[6]}])[0])})}
      temas=temas.map(function(t){var s=t.subs.slice();if(t.rep)s.push({t:deTexto("Tarjetas y preguntas"),b:t.rep});return {id:t.id,titulo:t.titulo,intro:t.intro,subtemas:conIds(t.id,s)}});
      var so=sobra.c.concat(sobra.q);if(so.length){var k2=mat+"trepaso";temas.push({id:k2,titulo:"Repaso general",intro:[],subtemas:conIds(k2,[{t:deTexto("Tarjetas y preguntas"),b:so}])})}
    }
    var raiz=function(e){var r={};[].forEach.call(e.attributes,function(a){if(/^(class|data-[a-z-]+|style|dir)$/.test(a.name)&&a.name!=="data-theme")r[a.name]=a.value});return r};
    return {materia:{id:mat,titulo:g[2],color:g[4],desc:g[5]||""},temas:temas,diseno:{id:mat,v:V,fuentes:p.letras,css:css,raiz:{html:raiz(D.documentElement),body:raiz(D.body)},paginas:paginas,temas:disTemas,falta:[...falta]}};
  }finally{A.cierra()}
}
function coincide(e,sel,det){if(e.matches(".ap-rama"))return false;if(det){return $$(":scope>summary",e).some(function(s){return s.matches(sel.split(/,/).filter(function(x){return /summary/.test(x)}).map(function(x){return x.replace(/^.*?([\w.-]+>summary)$/,"$1")}).join(",")||"x")})}return e.matches(sel.split(/,/).filter(function(x){return !/summary/.test(x)}).map(function(x){return x.trim().replace(/^.*[\s>](?=[\w.]+$)/,"")}).join(",")||"x")}
/* el nombre sin su número ni sus etiquetas */
function quita(e,nom){if(!e)return null;var c=(nom&&e.querySelector(nom)||e).cloneNode(true);$$(".n,.no,.num,.sn,.kd,.tag,.cam,.mod,.meta,.hint,.chev,.done-ic,.cnt,small,svg,button",c).forEach(function(x){x.remove()});return c}

/* ---------- el archivo ---------- */
/* elegidas: ids de guías. avisa(hechas, total, nombre). Devuelve {blob, nombre, falta} */
async function arma(elegidas,avisa){
  var l=GUIAS.filter(function(g){return elegidas.indexOf(g[0])>=0}),ahora=Date.now(),cola=[JSON.stringify({archivo:"apuntes-copia",v:1,modelo:1,cuando:ahora,clase:"compartir"})+"\n"],n=0,imgs=new Imagenes(),puestas=0,falta=[],malas=[],banco=null,partes=[];
  var ren=function(a,x){cola.push(JSON.stringify([a,x])+"\n");n++},baja=function(){partes.push(new Blob(cola));cola=[]};
  var ss=[...new Set(l.map(function(g){return g[3]}))].sort();ss.forEach(function(s){ren("semestres",{id:"sem"+s,titulo:s+".º semestre",orden:s,mod:ahora})});
  if(l.some(function(g){return PROPIAS[g[0]]}))banco=JSON.parse(await fuente.texto("estudio-banco.json"));
  for(var i=0;i<l.length;i++){var g=l[i];avisa&&avisa(i,l.length,g[2]);await espera(0);var r;
    try{r=await guia(g,imgs,banco)}catch(e){console.error(g[0],e);malas.push(g[2]);continue}
    ren("materias",Object.assign({semestre:"sem"+g[3],orden:i,mod:ahora},r.materia));
    r.temas.forEach(function(t,k){ren("temas",{id:t.id,materia:r.materia.id,titulo:t.titulo,orden:k,mod:ahora});ren("contenido",{id:t.id,intro:t.intro,subtemas:t.subtemas})});
    r.diseno.mod=ahora;ren("disenos",r.diseno);while(puestas<imgs.l.length)ren("imagenes",imgs.l[puestas]),imgs.l[puestas++].d="";
    if(r.diseno.falta.length)falta.push([g[2],r.diseno.falta]);baja()}
  if(malas.length===l.length)throw new Error("No se pudo abrir ninguna guía");
  avisa&&avisa(l.length,l.length,"");cola.push(JSON.stringify({fin:n})+"\n");baja();
  var b=new Blob(partes),uno=l.length===1,sem=ss.length===1&&GUIAS.filter(function(g){return g[3]===ss[0]}).length===l.length;
  if(typeof CompressionStream!=="undefined")b=await new Response(b.stream().pipeThrough(new CompressionStream("gzip"))).blob();
  return {blob:b,nombre:(uno?l[0][2]:sem?ss[0]+" semestre":"Apuntes de Medicina").replace(/[\\/:*?"<>|#^[\]]/g," ").replace(/\s+/g," ").trim()+".copia",falta:falta,malas:malas}
}
window.Llevar={GUIAS:GUIAS,arma:arma,_:{fuente:fuente,guia:guia,PROPIAS:PROPIAS,Imagenes:Imagenes}};
/* ---------- la pantalla ---------- */
var CSS="#llv{box-sizing:border-box;width:min(620px,calc(100vw - 20px));max-width:none;max-height:min(860px,calc(100dvh - 20px));margin:auto;padding:0;border:1px solid var(--line);border-radius:22px;background:var(--paper);color:var(--ink);font:1rem/1.45 var(--f-display);overflow:hidden}"+
"#llv[open]{display:flex;flex-direction:column}#llv::backdrop{background:rgba(4,20,14,.62)}#llv *{box-sizing:border-box}"+
"#llv header{display:flex;align-items:flex-start;gap:12px;padding:20px 20px 12px}#llv h2{margin:0;font-size:1.55rem;line-height:1.1;font-weight:900}#llv header p{margin:6px 0 0;color:var(--muted);font-size:.95rem}#llv header div{flex:1}"+
"#llv .x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:none;color:inherit;font-size:1.1rem;cursor:pointer}"+
"#llv .l{overflow:auto;padding:0 20px 8px;display:grid;grid-auto-rows:max-content;gap:10px;overscroll-behavior:contain}"+
"#llv input[type=checkbox]{flex:none;width:24px;height:24px;margin:0;accent-color:var(--green-3);cursor:pointer}"+
"#llv .s{border:1px solid var(--line);border-radius:16px;overflow:hidden}#llv .sh{display:flex;align-items:center;gap:12px;padding:0 14px;min-height:54px;background:color-mix(in srgb,var(--go) 7%,transparent)}#llv .sh label{display:flex;align-items:center;gap:12px;flex:1;min-height:54px;font-weight:800;font-size:1.08rem;cursor:pointer}"+
"#llv .sh button{border:0;background:none;color:var(--go);font:700 .92rem var(--f-display);min-height:44px;padding:0 4px;cursor:pointer}"+
"#llv .m{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));padding:6px 14px 10px}#llv .m[hidden]{display:none}#llv .m label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}#llv .m i{flex:none;width:10px;height:10px;border-radius:50%}"+
"#llv footer{padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}"+
"#llv .b{width:100%;min-height:54px;border-radius:14px;border:1.5px solid var(--line);background:none;color:inherit;font:800 1.08rem var(--f-display);cursor:pointer}#llv .b.p{background:var(--orange);border-color:var(--orange);color:#fff}#llv .b:disabled{opacity:.5;cursor:default}#llv .bs{display:flex;gap:10px;width:100%}"+
"#llv .c{display:grid;justify-items:center;gap:12px;padding:26px 22px 24px;text-align:center;overflow:auto}#llv .c p{margin:0}#llv .c .g{color:var(--muted)}#llv .c h2{overflow-wrap:anywhere;outline:0}"+
"#llv .ok{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--green-3);color:#fff;font-size:2.4rem;font-weight:900}"+
"#llv .br{width:100%;height:14px;border-radius:99px;background:var(--line);overflow:hidden}#llv .br i{display:block;height:100%;width:0;background:var(--orange);border-radius:99px;transition:width .25s}"+
"#llv .oj{width:100%;padding:11px 14px;border-radius:12px;background:color-mix(in srgb,var(--orange) 13%,transparent);text-align:left}#llv details{width:100%;text-align:left;color:var(--muted);font-size:.95rem}#llv summary{cursor:pointer;min-height:36px}#llv details ul{margin:4px 0 0;padding-left:20px}";
function el(t,at,hijos){var e=document.createElement(t);for(var k in at||{}){if(k==="on")for(var n in at.on)e.addEventListener(n,at.on[n]);else if(at[k]===true)e.setAttribute(k,"");else if(at[k]!==false&&at[k]!=null)e.setAttribute(k,at[k])}[].concat(hijos==null?[]:hijos).forEach(function(h){if(h!=null)e.appendChild(typeof h==="object"?h:document.createTextNode(h))});return e}
function pesa(n){return n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1)+" MB"}
window.Llevar.pantalla=function(){
  if(document.getElementById("llv"))return;
  if(!document.getElementById("llvCss"))document.head.appendChild(el("style",{id:"llvCss"},CSS));
  var d=el("dialog",{id:"llv","aria-labelledby":"llvT"}),trabaja=false,cierra=el("button",{type:"button","class":"x","aria-label":"Cerrar",on:{click:function(){d.close()}}},"✕");
  d.addEventListener("cancel",function(e){if(trabaja)e.preventDefault()});d.addEventListener("close",function(){d.remove();var b=document.getElementById("llevarBtn");if(b)b.focus()});
  d.addEventListener("click",function(e){if(e.target===d&&!trabaja)d.close()});
  var elige=new Set(GUIAS.map(function(g){return g[0]})),cajas=new Map(),jefes=[],si=el("button",{type:"button","class":"b p",on:{click:baja}});
  function cuenta(){cajas.forEach(function(c,id){c.checked=elige.has(id)});jefes.forEach(function(j){var k=j[1].filter(function(i){return elige.has(i)}).length;j[0].checked=k===j[1].length;j[0].indeterminate=k>0&&k<j[1].length});var n=elige.size,una=n===1&&GUIAS.find(function(g){return elige.has(g[0])});si.disabled=!n;si.textContent=!n?"Elige una materia":una?"Descargar "+una[2]:n===GUIAS.length?"Descargar todo ("+n+" materias)":"Descargar "+n+" materias"}
  function caja(ids,hijos,cl){var c=el("input",{type:"checkbox",on:{change:function(){ids.forEach(function(i){if(c.checked)elige.add(i);else elige.delete(i)});cuenta()}}});return [c,el("label",cl?{"class":cl}:{},[c].concat(hijos))]}
  var todo=caja(GUIAS.map(function(g){return g[0]}),["Todos mis apuntes"]);jefes.push([todo[0],GUIAS.map(function(g){return g[0]})]);
  var lista=el("div",{"class":"l"},[el("div",{"class":"s"},el("div",{"class":"sh"},todo[1]))]);
  [...new Set(GUIAS.map(function(g){return g[3]}))].forEach(function(s){
    var l=GUIAS.filter(function(g){return g[3]===s}),j=caja(l.map(function(g){return g[0]}),[s+".º semestre"]);jefes.push([j[0],l.map(function(g){return g[0]})]);
    var m=el("div",{"class":"m",hidden:true},l.map(function(g){var p=el("i",{});p.style.background=g[4];var c=caja([g[0]],[p,g[2]]);cajas.set(g[0],c[0]);return c[1]}));
    var ver=el("button",{type:"button","aria-expanded":"false",on:{click:function(){m.hidden=!m.hidden;ver.setAttribute("aria-expanded",String(!m.hidden));ver.textContent=m.hidden?"Elegir materias":"Ocultar"}}},"Elegir materias");
    lista.appendChild(el("div",{"class":"s"},[el("div",{"class":"sh"},[j[1],ver]),m]))});
  d.appendChild(el("header",{},[el("div",{},[el("h2",{id:"llvT"},"Descargar mis apuntes"),el("p",{},"Un archivo con tus guías, tal como se ven. Se abre en APP-MED.")]),cierra]));d.appendChild(lista);d.appendChild(el("footer",{},si));cuenta();
  document.body.appendChild(d);d.showModal();
  function centro(h){d.replaceChildren(el("div",{"class":"c"},h));var t=d.querySelector("h2");if(t){t.id="llvT";t.tabIndex=-1;t.focus()}}
  async function baja(){
    var ids=[...elige],i=el("i",{}),q=el("p",{"class":"g",role:"status"},"Empezando…");trabaja=true;
    centro([el("h2",{},"Preparando tu archivo"),el("div",{"class":"br"},i),q,el("p",{"class":"g"},"No cierres esta ventana.")]);
    try{
      var r=await arma(ids,function(n,t,nom){i.style.width=Math.round((n+(nom?.3:0))/t*100)+"%";q.textContent=nom?nom+" · "+(n+1)+" de "+t:"Guardando…"});trabaja=false;listo(r)
    }catch(e){console.error(e);trabaja=false;centro([el("h2",{},"No se pudo preparar"),el("p",{"class":"g"},"Revisa tu conexión y vuelve a intentar con menos materias."),el("button",{type:"button","class":"b",on:{click:function(){d.close();d.remove();window.Llevar.pantalla()}}},"Volver a intentar")])}
  }
  function listo(r){
    var f=new File([r.blob],r.nombre,{type:"application/octet-stream"}),q=el("p",{"class":"g",role:"status"}),puede=false;try{puede=!!navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
    var guarda=function(){var u=URL.createObjectURL(f),a=el("a",{href:u,download:f.name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);q.textContent="Guardado en tus descargas."};
    var manda=function(){navigator.share({files:[f],title:f.name}).catch(function(e){if(e.name!=="AbortError")q.textContent="No se pudo mandar desde aquí. Guárdalo y mándalo como archivo."})};
    centro([el("div",{"class":"ok","aria-hidden":"true"},"✓"),el("h2",{},r.nombre),el("p",{"class":"g"},pesa(f.size)+" · Sin tu avance, tus notas ni tus calificaciones"),
      el("div",{"class":"bs"},[el("button",{type:"button","class":"b p",on:{click:guarda}},"Guardar"),puede?el("button",{type:"button","class":"b",on:{click:manda}},"Enviar"):null]),q,
      el("p",{},"En APP-MED: Mis apuntes, Bajar y subir apuntes, Subir."),
      el("p",{"class":"oj"},[el("b",{},"Si lo vas a compartir: "),"solo material tuyo y sin datos de pacientes."]),
      r.malas.length?el("p",{"class":"oj"},"No se pudo abrir: "+r.malas.join(", ")+"."):null,
      r.falta.length?el("details",{},[el("summary",{},"Qué no viaja"),el("ul",{},r.falta.map(function(x){return el("li",{},[el("b",{},x[0]+": "),x[1].join(", ")])}))]):null,
      el("button",{type:"button","class":"b",on:{click:function(){d.close()}}},"Cerrar")])}
};

})();
