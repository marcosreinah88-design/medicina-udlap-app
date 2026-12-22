/* Notas propias por subtema + «subtemas vistos» (para Mi progreso). Va antes del código de AMBOSS en site/amboss.js
   (build.py junta los dos), porque usa los mismos subtemas que ya encuentra ese script en las 31 guías.
   - Botón «Mi nota» junto a «Seguir leyendo en AMBOSS»: abre un cuadro para escribir; se guarda solo mientras escribes.
     localStorage carrera-notas-sub = {"<página>|<tema › subtema>":{x:texto,u:ms,s:subtema,c:tema,p:página}}
   - «Mandar a Obsidian»: bóveda CASA → Medicina/Notas de subtemas/<materia>/<tema> - <subtema>.md (reemplaza esa nota).
     En la app de Mac (que no abre obsidian://) solo «Copiar para Obsidian».
   - Visto: un subtema cuenta como visto cuando lo tienes en pantalla (abierto) 4 segundos.
     localStorage carrera-vistos = {"<página>":{"<tema › subtema>":"AAAA-MM-DD"}} (fecha de la primera vez).
   Las dos llaves se sincronizan Mac ↔ cel con sync.js (se juntan por partes). */
(function(){
if(window.__mn)return;
var me=document.currentScript||document.querySelector("script[data-amb-g]");
var PAGE=(me&&me.getAttribute("data-amb-p"))||({"s6-infectologia":"s6/artefactos/infectologia.html","s6-salud-publica":"s6/artefactos/salud-publica.html"})[(me&&me.getAttribute("data-amb-g"))||""]||(function(){var m=/(?:^|\/)((?:s\d|x)\/.+)$/.exec(location.pathname);return m?decodeURIComponent(m[1]):location.pathname})();
/* materia de cada página (para la carpeta de Obsidian) */
var MAT={"s1/guias/anatomofisiologia.html":"Anatomofisiología","s1/guias/bioquimica.html":"Bioquímica Clínica","s1/guias/embriologia-genetica.html":"Embriología y Genética",
 "s1/guias/histologia.html":"Histología","s1/guias/simulacion-i.html":"Simulación I","s2/guias/anatomia-humana-i.html":"Anatomía Humana I",
 "s2/guias/biologia-celular.html":"Biología Celular y Molecular","s2/guias/fisiologia.html":"Fisiología","s2/guias/simulacion-ii.html":"Simulación II",
 "s3/farmacologia/index.html":"Farmacología Básica","s3/anatomia/index.html":"Anatomía 2","s3/fisiologia-clinica/index.html":"Fisiología Clínica",
 "s3/microbiologia/index.html":"Microbiología y Parasitología","s3/simulacion-iii/index.html":"Simulación III","s3/propedeutica/index.html":"Propedéutica",
 "s4/apps/cirugia.html":"Principios de Cirugía","s4/apps/farmacologia-ii.html":"Farmacología II","s4/apps/hematologia.html":"Hematología",
 "s4/apps/inmunologia.html":"Inmunología","s4/apps/nutricion.html":"Nutrición","s4/apps/simulacion-iv.html":"Simulación IV",
 "s5/cirugia/index.html":"Cirugía","s5/esofago/index.html":"Esófago","s5/gastro/index.html":"Gastroenterología","s5/hepatobiliar/index.html":"Hepatobiliar",
 "s5/imagenologia/index.html":"Imagenología","s5/oftalmo/index.html":"Oftalmología","s5/otorrino/index.html":"Otorrinolaringología","s5/psiquiatria/index.html":"Psiquiatría",
 "s6/dermatologia/index.html":"Dermatología","s6/obstetricia/index.html":"Obstetricia","s6/neurologia/index.html":"Neurología","s6/nefrologia/index.html":"Nefrología","s6/artefactos/infectologia.html":"Infectología","s6/artefactos/salud-publica.html":"Salud Pública",
 "s7/cardiologia/index.html":"Cardiología",
 "x/signos/index.html":"Signos vitales","x/triage/index.html":"Triage"};
var MATN=MAT[PAGE]||document.title.replace(/\s*[·|—-].*$/,"").trim()||"Medicina";
var NK="carrera-notas-sub",VK="carrera-vistos";
function rd(k){try{var v=JSON.parse(localStorage.getItem(k)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch(e){return {}}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function pad(n){return (n<10?"0":"")+n}
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
var mac=location.protocol==="app:";
function safe(s){return String(s||"").replace(/[\\\/:*?"<>|#^\[\]]/g," ").replace(/\s+/g," ").trim().slice(0,80)}
function md(n){
  var q=function(s){return '"'+String(s||"").replace(/"/g,"'")+'"'};
  return "---\nmateria: "+q(MATN)+"\ntema: "+q(n.c)+"\nsubtema: "+q(n.s)+"\nfecha: "+ymd(new Date(n.u||Date.now()))+"\ntags: [medicina, subtema]\n---\n# "+(n.s||n.c)+"\n\n> "+(n.c&&n.s?n.c+" · ":"")+MATN+"\n\n"+n.x+"\n"}
function obs(n){return "obsidian://new?vault=CASA&file="+encodeURIComponent("Medicina/Notas de subtemas/"+safe(MATN)+"/"+safe(n.c&&n.s?n.c+" - "+n.s:(n.s||n.c||"Nota")))+"&content="+encodeURIComponent(md(n))+"&overwrite=true"}
function copy(t){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){return true},function(){return old(t)});
  return Promise.resolve(old(t));
  function old(t){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0;top:0;left:0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}}
var IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';

/* ===== notas ===== */
var W=[];
function lbl(b,has){b.classList.toggle("on",!!has);b.querySelector("span").textContent=has?"Mi nota":"Agregar nota";b.setAttribute("aria-label",(has?"Ver mi nota de ":"Agregar una nota a ")+(b.__s||b.__c))}
var TIT={};
function limpia(x){return String(x||"").replace(/\s+/g," ").replace(/^\s*(clase|tema)?\s*\d+(\.\d+)*\s*[·.\-:)]?\s*/i,"").replace(/[✓★†*]/g,"").trim()}
function hook(w,h,key,s,c){
  var id=PAGE+"|"+key,b=document.createElement("button");b.type="button";b.className="mn-btn";b.innerHTML=IC+"<span></span>";
  b.__id=id;b.__s=s;b.__c=c;b.setAttribute("aria-expanded","false");
  w.insertBefore(b,w.firstChild);lbl(b,rd(NK)[id]);
  ["click","keydown","keyup","keypress","input","pointerdown","mousedown","touchstart"].forEach(function(t){w.addEventListener(t,function(e){e.stopPropagation()})});
  b.addEventListener("click",function(){toggle(w,b)});
  W.push(b);TIT[key]=[limpia(s),limpia(c),h];seenEl(h,key)}
function toggle(w,b){
  var p=w.querySelector(".mn-p");
  if(p){p.remove();b.setAttribute("aria-expanded","false");return}
  var n=rd(NK)[b.__id]||{};
  p=document.createElement("div");p.className="mn-p";
  p.innerHTML='<label class="mn-l">Tu nota · '+esc(b.__s||b.__c)+'</label><textarea rows="4" placeholder="Escribe lo que quieras recordar de este subtema: mnemotecnias, lo que dijo el profe, dudas…"></textarea>'+
    '<div class="mn-r"><small class="mn-st" aria-live="polite"></small><span>'+
    (mac?"":'<a class="mn-b" target="_top" rel="noopener">Mandar a Obsidian</a>')+
    '<button type="button" class="mn-b" data-c>'+(mac?"Copiar para Obsidian":"Copiar")+'</button><button type="button" class="mn-b mn-x" data-d>Borrar</button></span></div>';
  w.appendChild(p);b.setAttribute("aria-expanded","true");
  var ta=p.querySelector("textarea"),st=p.querySelector(".mn-st"),ob=p.querySelector("a.mn-b"),del=p.querySelector("[data-d]");
  ta.value=n.x||"";fit();
  function fit(){ta.style.height="auto";ta.style.height=Math.min(420,Math.max(92,ta.scrollHeight+4))+"px"}
  function cur(){return {x:ta.value.trim(),u:Date.now(),s:b.__s,c:b.__c,p:PAGE}}
  function upd(){var has=!!ta.value.trim();if(ob){ob.hidden=!has;if(has)ob.href=obs(cur())}p.querySelector("[data-c]").disabled=!has;del.hidden=!has}
  var t=0;
  function save(){var a=rd(NK),v=ta.value.trim();if(v){a[b.__id]=cur()}else delete a[b.__id];
    st.textContent=wr(NK,a)?(v?"Guardada · se sincroniza con tus aparatos":"Nota vacía (no se guarda)"):"No se pudo guardar (sin espacio)";lbl(b,!!v);upd()}
  ta.addEventListener("input",function(){fit();upd();st.textContent="Escribiendo…";clearTimeout(t);t=setTimeout(save,500)});
  ta.addEventListener("blur",function(){if(t){clearTimeout(t);t=0;save()}});
  p.querySelector("[data-c]").addEventListener("click",function(){var c=this;copy(mac?md(cur()):ta.value.trim()).then(function(ok){st.textContent=ok?(mac?"Copiada: pégala en tu bóveda CASA (Medicina › Notas de subtemas)":"Copiada"):"No se pudo copiar"})});
  if(ob)ob.addEventListener("click",function(){clearTimeout(t);save();ob.href=obs(cur());st.textContent="Abriendo Obsidian (bóveda CASA)…"});
  del.addEventListener("click",function(){
    if(!del.classList.contains("sure")){del.classList.add("sure");del.textContent="¿Borrar la nota?";setTimeout(function(){del.classList.remove("sure");del.textContent="Borrar"},4000);return}
    ta.value="";clearTimeout(t);save();p.remove();b.setAttribute("aria-expanded","false");b.focus()});
  upd();if(n.x)st.textContent=n.u?"Última edición: "+new Date(n.u).toLocaleDateString("es-MX",{day:"numeric",month:"short"}):"";
  ta.focus()}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* lo que llega de otro aparato o de otra ventana */
addEventListener("storage",function(e){if(e.key&&e.key!==NK)return;var a=rd(NK);W.forEach(function(b){if(b.isConnected)lbl(b,a[b.__id])})});

/* ===== visto ===== */
var io=null,vis=new Map(),done=null;
function mark(key){
  var a=rd(VK),pg=a[PAGE]||(a[PAGE]={});if(pg[key])return;pg[key]=ymd(new Date());wr(VK,a)}
/* último subtema leído: la portada lo usa en «Seguir donde me quedé» */
function ultimo(key){var u=rd("carrera-ultimo");if(u.p===PAGE&&u.k===key)return;var x=TIT[key]||[];wr("carrera-ultimo",{p:PAGE,k:key,s:x[0]||"",c:x[1]||"",t:Date.now()})}
/* la portada pide ir directo a un subtema: abre lo que lo esconde y baja hasta él. En las guías que arman un tema hasta que
   lo tocas (NAV: sus botones de tema), toca el suyo; quien llama vuelve a intentar hasta que regresa true. */
var NAV={"s3/farmacologia/index.html":"#index button[data-go]","s4/apps/cirugia.html":"aside#toc button","s4/apps/farmacologia-ii.html":"nav#nav button.tbtn","s4/apps/hematologia.html":"button.topic-card",
 "s5/cirugia/index.html":"button.ov","s5/esofago/index.html":"a.tcard","s5/hepatobiliar/index.html":"a.tcard","s5/gastro/index.html":"a.row","s5/otorrino/index.html":"button.trow"},navN=0,navK="";
/* tema → número de botón que lo abre (tools-progreso/indice.py) */
var NAVI=/*NAVI*/{"s3/farmacologia/index.html":{"generalidades de la farmacologia":[1],"farmacocinetica":[2],"farmacodinamia":[3],"posologia":[4],"reacciones adversas a medicamentos (ram)":[5],"farmacovigilancia":[6],"interacciones farmacologicas":[7],"antiinflamatorios y analgesicos":[8],"aislamiento y sintesis de nuevos principios activos":[9],"colinergicos y anticolinergicos":[10],"desarrollo galenico de medicamentos":[11],"desarrollo preclinico y clinico":[12],"adrenergicos y antiadrenergicos":[13],"repaso general":[14]},"s4/apps/cirugia.html":{"hemostasia, hemorragia y transfusion":[9],"historia de la cirugia":[0],"respuesta metabolica al trauma":[1],"asepsia y antisepsia":[2],"instrumental quirurgico":[3],"vestido quirurgico":[4],"intervencion quirurgica y valoracion preoperatoria":[5],"preparacion preoperatoria":[6],"transoperatorio":[7],"postoperatorio":[8],"infeccion del sitio quirurgico":[10],"drenajes quirurgicos":[11],"nutricion parenteral total":[12]},"s4/apps/farmacologia-ii.html":{"antibioticos":[1],"antagonistas del folato":[1],"pared celular · penicilinas":[1],"pared celular · cefalosporinas":[1],"pared celular · otros β-lactamicos":[1],"pared celular · glucopeptidos y otros":[1],"inhibidores de la sintesis de proteinas":[1],"inhibidores de acidos nucleicos":[1],"otros":[1],"esquemas":[1],"buenas practicas de prescripcion":[0],"antimicobacterianos":[2],"primera linea":[2],"segunda linea":[2],"antimicoticos":[3],"micosis sistemicas":[3],"mucocutaneas":[3],"topicos":[3],"antivirales":[4],"influenza":[4],"herpes y cmv":[4],"vih":[4],"hepatitis":[4],"covid-19":[4],"antiparasitarios":[5],"amebicidas":[5],"antipaludicos":[5],"nematodos":[5],"trematodos":[5],"cestodos":[5],"farmacos antiparkinsonianos":[6],"aumentan la dopamina":[6],"disminuyen la acetilcolina":[6],"insulina e hipoglucemiantes orales":[7],"insulinas":[7],"secretagogos":[7],"sensibilizadores":[7],"otros hipoglucemiantes":[7],"farmacos tiroideos y antitiroideos":[8],"hipertiroidismo":[8],"hipotiroidismo":[8],"ansioliticos e hipnoticos":[9],"benzodiacepinas":[9],"hipnoticos no benzodiacepinicos":[9],"barbituricos":[9],"otros ansioliticos":[9]},"s4/apps/hematologia.html":{"hematopoyesis y celula madre":[0],"linaje mieloide: granulocitos, eritroide, monocitos y megacariocitos":[1],"linaje linfoide e inmunoglobulinas":[2],"citometria hematica (biometria)":[3],"metabolismo del hierro y anemia ferropenica":[4],"cobalamina (b12), acido folico y anemia megaloblastica":[5],"anemia de enfermedad cronica (inflamatoria)":[6],"anemias hemoliticas: generalidades":[7],"hemolisis intracorpuscular":[8],"anemias hemoliticas microangiopaticas":[9],"anemia hemolitica autoinmune":[10],"anemia aplasica y hpn":[11],"leucemias agudas y lla":[12],"leucemia mieloide aguda":[13],"leucemia linfocitica cronica y tricoleucemia":[14],"leucemia mieloide cronica":[15],"linfoma de hodgkin":[16],"linfomas no hodgkin":[17],"mieloma multiple":[18],"neoplasias mieloproliferativas (ph negativas)":[19],"sindromes mielodisplasicos":[20],"trasplante de celulas progenitoras hematopoyeticas":[21],"hemostasia y coagulacion":[22]},"s5/cirugia/index.html":{"enfermedad hemorroidal":[0],"fisura anal":[1],"fistula anal":[2],"quiste pilonidal":[3],"sangrado de tubo digestivo alto y bajo":[4],"cancer de testiculo":[5],"cancer de pene":[6]},"s5/esofago/index.html":{"erge y trastornos motores del esofago":[0],"acalasia":[1],"esofago de barrett":[2],"enfermedad acido-peptica (ulcera peptica)":[3],"dispepsia funcional":[4],"gastroparesia":[5],"infeccion por helicobacter pylori":[6],"sangrado de tubo digestivo alto":[7]},"s5/gastro/index.html":{"erge y trastornos motores del esofago":[0],"acalasia":[1],"esofago de barrett":[2],"enfermedad acido-peptica (ulcera peptica)":[3],"dispepsia funcional":[4],"gastroparesia":[5],"infeccion por helicobacter pylori":[6],"sangrado de tubo digestivo alto":[7],"diarrea aguda":[8],"diarrea cronica":[9],"ciclosporiasis":[10],"enfermedad celiaca":[11],"enfermedad de crohn":[12],"colitis ulcerosa (cuci)":[13],"sii y trastornos intestinales":[14],"estrenimiento cronico":[15],"hemorragia digestiva baja":[16],"pruebas de funcion hepatica alteradas":[17],"hepatitis virales de la a a la e":[18],"hepatitis autoinmune":[19],"colangitis biliar primaria":[20],"enfermedad hepatica esteatosica asociada a disfuncion metabolica (masld)":[21],"cirrosis: prevenir la descompensacion y la muerte":[22],"hipertension portal y cirrosis descompensada: baveno viii":[23],"litiasis biliar":[24],"colangitis aguda: guias de tokio 2018":[25],"pancreatitis aguda":[26],"deteccion y referencia oportuna del cancer gastrointestinal (amg)":[27]},"s5/hepatobiliar/index.html":{"pruebas de funcion hepatica alteradas":[0],"hepatitis virales de la a a la e":[1],"hepatitis autoinmune":[2],"colangitis biliar primaria":[3],"enfermedad hepatica esteatosica asociada a disfuncion metabolica (masld)":[4],"cirrosis: prevenir la descompensacion y la muerte":[5],"hipertension portal y cirrosis descompensada: baveno viii":[6],"litiasis biliar":[7],"colangitis aguda: guias de tokio 2018":[8],"pancreatitis aguda":[9],"deteccion y referencia oportuna del cancer gastrointestinal (amg)":[10]},"s5/otorrino/index.html":{"anatomia de cavidad oral, glandulas y faringe":[0],"infecciones de faringe":[1],"saos":[2],"laringe y patologia benigna":[3],"croup y diferenciales":[4],"laringomalacia y estridor congenito":[5],"papilomatosis, laringitis y cancer de laringe":[6],"sx disfonico":[7],"cuerpos extranos nasales y rinosinusitis":[8],"rinosinusitis fungica, sistemicas y complicaciones":[9],"trauma nasal y epistaxis":[10],"desviacion septal y tumores nasales":[11],"repaso":[12]}}/*/NAVI*/;
function abreTema(key,h){
  if(navK!==key){navK=key;navN=0}
  /* el tema existe pero su pestaña o sección está escondida */
  if(h&&h.isConnected){for(var d=h.parentElement;d;d=d.parentElement)if(d.hidden&&d.id){
    var id=d.id,b=document.querySelector('a[href="#'+id+'"],[data-id="'+id+'"],[aria-controls="'+id+'"],[data-tab="'+id.replace(/^v-/,"")+'"],[role=tab][data-view="'+id.replace(/^v-/,"")+'"]');if(b){b.click();return}}}
  var N=(NAVI[PAGE]||{})[key.split(" › ")[0]];if(!N||!NAV[PAGE])return;
  var L=document.querySelectorAll(NAV[PAGE]);if(!L.length)return;var x=L[N[navN++%N.length]];if(x)x.click()}
var irT=0;
function ir(key){
  var x=TIT[key],h=x&&x[2];
  if(!h||!h.isConnected||!h.getClientRects().length){
    if(h&&h.isConnected){for(var d=h.parentElement;d;d=d.parentElement)if(d.tagName==="DETAILS")d.open=true}
    if(!h||!h.isConnected||!h.getClientRects().length){if(Date.now()-irT>900){irT=Date.now();abreTema(key,h)}return false}}
  if(h.tagName==="SUMMARY"&&h.parentElement)h.parentElement.open=true;
  h.style.scrollMarginTop="110px";h.scrollIntoView({block:"start",behavior:"instant"});return true}
function seenEl(h,key){
  if(!("IntersectionObserver" in window))return;
  if(!done)done=rd(VK)[PAGE]||{};
  if(!io){io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)vis.set(e.target,vis.get(e.target)||Date.now());else vis.delete(e.target)})},{threshold:0});
    setInterval(tick,1500);
    document.addEventListener("toggle",function(e){var d=e.target;if(d&&d.open)vis.forEach(function(v,el){if(d.contains(el))vis.set(el,Date.now())})},true)}
  h.__mk=key;io.observe(h)}
function tick(){
  if(document.hidden)return;var now=Date.now();
  vis.forEach(function(t0,el){
    if(!el.isConnected){vis.delete(el);return}
    var open=el.tagName!=="SUMMARY"||(el.parentElement&&el.parentElement.open);
    if(!open){vis.set(el,now);return}
    var r=el.getBoundingClientRect();if(!r.width&&!r.height){vis.set(el,now);return}
    if(now-t0>=4000){if(!done[el.__mk]){mark(el.__mk);done[el.__mk]=1}ultimo(el.__mk);vis.set(el,Infinity)}})}

var css=document.createElement("style");
css.textContent='.amb-w{flex-wrap:wrap;gap:8px}'+
 '.mn-btn{display:inline-flex;align-items:center;gap:7px;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#9a4a12;background:rgba(242,107,33,.07);border:1px dashed rgba(242,107,33,.5);border-radius:999px;padding:7px 13px 7px 10px;cursor:pointer;transition:background .15s,border-color .15s}'+
 '.mn-btn:hover{background:rgba(242,107,33,.14);border-color:rgba(242,107,33,.8)}.mn-btn.on{border-style:solid;background:rgba(242,107,33,.13)}'+
 '.mn-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
 '.mn-btn:focus-visible,.mn-b:focus-visible,.mn-p textarea:focus-visible{outline:2px solid #f26b21;outline-offset:2px}'+
 '.mn-p{flex:1 0 100%;box-sizing:border-box;text-align:left;margin-top:2px;padding:12px;border-radius:14px;background:rgba(242,107,33,.06);border:1px solid rgba(242,107,33,.35);font:400 14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:inherit}'+
 '.mn-l{display:block;font:700 11px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#b4521a;margin:0 0 6px}'+
 '.mn-p textarea{display:block;width:100%;box-sizing:border-box;resize:vertical;min-height:92px;border:1.5px solid rgba(0,87,60,.28);border-radius:10px;padding:10px 12px;background:#fff;color:#0e2219;font:400 15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}'+
 '.mn-r{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}.mn-r>span{display:flex;flex-wrap:wrap;gap:6px}'+
 '.mn-st{color:#55685f;font-size:12px;min-height:1em}'+
 '.mn-b{display:inline-flex;align-items:center;border:1px solid rgba(0,87,60,.35);background:transparent;color:#00573c;border-radius:999px;padding:5px 12px;font:600 12.5px/1.2 system-ui,-apple-system,sans-serif;cursor:pointer;text-decoration:none!important}'+
 '.mn-b:hover{border-color:#00573c;background:rgba(0,87,60,.07)}.mn-b[disabled]{opacity:.45;cursor:default}.mn-b[hidden]{display:none}'+
 'a.mn-b{background:#00573c;border-color:#00573c;color:#fff}a.mn-b:hover{background:#00432f}'+
 '.mn-x{color:#b42318;border-color:rgba(180,35,24,.35)}.mn-x.sure{background:#b42318;color:#fff;border-color:#b42318}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .mn-btn{color:#ffb38a;background:rgba(255,130,64,.1);border-color:rgba(255,130,64,.45)}:root:not([data-theme=light]) .mn-p{background:rgba(255,130,64,.07);border-color:rgba(255,130,64,.3)}:root:not([data-theme=light]) .mn-l{color:#ffb38a}:root:not([data-theme=light]) .mn-p textarea{background:#102019;color:#e6efea;border-color:rgba(127,209,168,.3)}:root:not([data-theme=light]) .mn-st{color:#94ab9f}:root:not([data-theme=light]) .mn-b{color:#7fd1a8;border-color:rgba(127,209,168,.4)}:root:not([data-theme=light]) a.mn-b{background:#0d5c44;border-color:#0d5c44;color:#fff}:root:not([data-theme=light]) .mn-x{color:#f2988f;border-color:rgba(242,152,143,.4)}}'+
 'html[data-theme=dark] .mn-btn,body.dark .mn-btn,html.dark .mn-btn{color:#ffb38a;background:rgba(255,130,64,.1);border-color:rgba(255,130,64,.45)}'+
 'html[data-theme=dark] .mn-p,body.dark .mn-p,html.dark .mn-p{background:rgba(255,130,64,.07);border-color:rgba(255,130,64,.3)}'+
 'html[data-theme=dark] .mn-l,body.dark .mn-l,html.dark .mn-l{color:#ffb38a}'+
 'html[data-theme=dark] .mn-p textarea,body.dark .mn-p textarea,html.dark .mn-p textarea{background:#102019;color:#e6efea;border-color:rgba(127,209,168,.3)}'+
 'html[data-theme=dark] .mn-st,body.dark .mn-st,html.dark .mn-st{color:#94ab9f}'+
 'html[data-theme=dark] .mn-b,body.dark .mn-b,html.dark .mn-b{color:#7fd1a8;border-color:rgba(127,209,168,.4)}'+
 'html[data-theme=dark] a.mn-b,body.dark a.mn-b,html.dark a.mn-b{background:#0d5c44;border-color:#0d5c44;color:#fff}'+
 '@media (prefers-reduced-motion:reduce){.mn-btn,.mn-b{transition:none}}'+
 '@media print{.mn-btn{display:none}.mn-p{border:0;background:none;padding:0}.mn-p textarea{border:0;resize:none}.mn-r{display:none}}';
(document.head||document.documentElement).appendChild(css);
window.__mn={hook:hook,ir:ir,page:PAGE,mat:MATN};
})();
