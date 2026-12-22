// Motor de idioma ES/EN de «Carrera de Medicina». Fuente de site/i18n.js (ver build.py).
// JS plano en IIFE, sin dependencias. El diccionario inglés vive en site/i18n-en.js (window.__I18N_EN={...}).
(function(){
'use strict';
var G=typeof window!=='undefined'?window:null;
if(G&&G.I18n)return;

/*comun*/
function util(s){if(s==null)return '';s=String(s).replace(/\s+/g,' ').trim();
  if(s.length<2||s.length>600)return '';if(!/[A-Za-zÁÉÍÓÚÑáéíóúñü]{2}/.test(s))return '';
  if(/^(https?:|www\.|data:|#|\.|\/)/.test(s))return '';
  if(/^[a-z0-9_$.\-\/:#=]+$/.test(s)&&!/[áéíóúñ]/.test(s))return ''; // identificadores, llaves, css
  if(/Ã|Â|=\"|\$\{|^["'`;:,)\]}]|;--|<\/?[a-z]+[ >]/i.test(s))return ''; // restos de html, mojibake
  if(/^[a-z]+[A-Z][\w]*$/.test(s)||/^[A-Z]{2,7}$/.test(s)&&/^(OBJECT|NFD|NFC|GET|POST|PUT|JSON|HTML|UTF|SHA|AES|GCM|HKDF|PBKDF)/.test(s))return '';
  if(/^\[|\]$|\)\?\||^es-[A-Z]{2}$|"JetBrains|^px /.test(s))return '';
  if(/^[\w-]+\([^)]*\)$/.test(s)||/=>|function\s*\(|\bvar\b|===|&&|\|\|/.test(s))return ''; // código
  return s}
function plantilla(s){let i=0;return s.replace(/\d+(?:[.,]\d+)*/g,()=>'{'+(i++)+'}')}
/*fin-comun*/

// ---------- Fechas («sábado 13 de diciembre» → «Saturday December 13») ----------
var MESES={"enero":"January","febrero":"February","marzo":"March","abril":"April","mayo":"May","junio":"June","julio":"July","agosto":"August","septiembre":"September","octubre":"October","noviembre":"November","diciembre":"December"};
var MESES_ABR={"ene":"Jan","feb":"Feb","mar":"Mar","abr":"Apr","may":"May","jun":"Jun","jul":"Jul","ago":"Aug","sep":"Sep","oct":"Oct","nov":"Nov","dic":"Dec"};
var DIAS={"lunes":"Monday","martes":"Tuesday","miércoles":"Wednesday","miercoles":"Wednesday","jueves":"Thursday","viernes":"Friday","sábado":"Saturday","sabado":"Saturday","domingo":"Sunday"};
var DIAS_ABR={"lun":"Mon","mar":"Tue","mié":"Wed","jue":"Thu","vie":"Fri","sáb":"Sat","dom":"Sun"};
function claves(o){return Object.keys(o).join('|')}
// «13 de diciembre (de 2026)» → «December 13, 2026»
var RE_DM=new RegExp('(^|[^\\dA-Za-zÀ-ÿ])(\\d{1,2}) de ('+claves(MESES)+')(?![A-Za-zÀ-ÿ])(?:\\s*\\(?de (\\d{4})\\)?)?','gi');
var RE_MES=new RegExp('(^|[^A-Za-zÀ-ÿ])('+claves(MESES)+')(?![A-Za-zÀ-ÿ])','gi');
var RE_DIA=new RegExp('(^|[^A-Za-zÀ-ÿ])('+claves(DIAS)+')(?![A-Za-zÀ-ÿ])','gi');
// abreviatura de día solo si va seguida de espacio y número
var RE_DIA_ABR=new RegExp('(^|[^\\dA-Za-zÀ-ÿ])('+claves(DIAS_ABR)+') (?=\\d)','gi');
// abreviatura de mes solo si va precedida de número y espacio: «15 dic» → «Dec 15»
var RE_MES_ABR=new RegExp('(^|[^\\dA-Za-zÀ-ÿ])(\\d{1,2}) ('+claves(MESES_ABR)+')(?![A-Za-zÀ-ÿ])(?: (\\d{4}))?','gi');
var PISTA_FECHA=/\d|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre/i;

function fechas(c){
  c=c.replace(RE_DM,function(m,pre,d,mes,y){return pre+MESES[mes.toLowerCase()]+' '+d+(y?', '+y:'')});
  c=c.replace(RE_MES,function(m,pre,mes){return pre+MESES[mes.toLowerCase()]});
  c=c.replace(RE_DIA,function(m,pre,dia){return pre+DIAS[dia.toLowerCase()]});
  // «15 mar 2026» es mes, no martes: si va precedida de número, se deja para RE_MES_ABR
  c=c.replace(RE_DIA_ABR,function(m,pre,ab,off,str){
    if(/\d\s*$/.test(str.slice(0,off+pre.length)))return m;
    return pre+DIAS_ABR[ab.toLowerCase()]+' ';
  });
  c=c.replace(RE_MES_ABR,function(m,pre,d,ab,y){return pre+MESES_ABR[ab.toLowerCase()]+' '+d+(y?', '+y:'')});
  return c;
}

// ---------- Ordinales en inglés (1st 2nd 3rd 4th 11th 12th 13th 21st…) ----------
var RE_ORD=/(\d+)(?:º|\.?ª|st|nd|rd|th)(?![A-Za-zÀ-ÿ\d])/g;
var SUF={1:'st',2:'nd',3:'rd'};
function ordinales(s){
  return s.replace(RE_ORD,function(m,n){
    var k=+n%100;
    var suf=(k>10&&k<14)?'th':(SUF[+n%10]||'th');
    return n+suf;
  });
}

// ---------- Motor puro: crearT(diccionario) → t(texto) ----------
var SEP=/( · |: | – | — )/;
function crearT(dict){
  dict=dict||{};
  function tiene(k){return Object.prototype.hasOwnProperty.call(dict,k)}
  // (a) exacto, (b) plantilla con números, (fechas). Devuelve null si no cambia nada.
  function trozo(c){
    if(tiene(c))return String(dict[c]);
    if(/\d/.test(c)){
      var p=plantilla(c);
      if(p!==c&&tiene(p)){
        var nums=c.match(/\d+(?:[.,]\d+)*/g)||[];
        return String(dict[p]).replace(/\{(\d+)\}/g,function(m,i){return i<nums.length?nums[i]:m});
      }
    }
    if(PISTA_FECHA.test(c)){var f=fechas(c);if(f!==c)return f}
    return null;
  }
  // núcleo ya normalizado (espacios colapsados, sin bordes)
  function nucleo(c){
    var r=trozo(c);
    if(r!==null)return ordinales(r);
    if(SEP.test(c)){
      var partes=c.split(SEP),cambio=false,out='';
      for(var i=0;i<partes.length;i++){
        if(i%2){out+=partes[i];continue}
        var tr=trozo(partes[i]);
        if(tr!==null){cambio=true;out+=ordinales(tr)}else out+=partes[i];
      }
      if(cambio)return out;
    }
    return null;
  }
  return function(s){
    if(s==null)return s;
    s=String(s);
    var pre=/^\s*/.exec(s)[0];
    var resto=s.slice(pre.length);
    var nucl=resto.replace(/\s+$/,'');
    if(!nucl)return s;
    var post=resto.slice(nucl.length);
    var r=nucleo(nucl.replace(/\s+/g,' '));
    return r===null?s:pre+r+post;
  };
}

if(typeof module!=='undefined'&&module.exports){
  module.exports={
    t:function(s,d){return crearT(d)(s)},
    crearT:crearT,fechas:fechas,ordinales:ordinales,util:util,plantilla:plantilla
  };
  return;
}

// ---------- Navegador ----------
var D=G.document;
var LS='carrera-idioma';
var IFRAME_SEL='.mc-ov,.amb-btn,.amb-w,.vz-bar,.vz-btn,.mn-btn,.mn-p,.mc-gbtn,.tb-ov,.tb-btn,#tbBtn';
var SKIP='script,style,noscript,textarea,code,pre,[contenteditable],[data-no-i18n],[translate=no]';
var ATRIBUTOS=['placeholder','title','aria-label','alt'];
var ATRIBUTOS_OBS=ATRIBUTOS.concat(['value','type']);
var MOSTRAR=NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT;
var BASE=(D&&D.currentScript&&D.currentScript.src)?D.currentScript.src.replace(/[^\/]*$/,''):'';

var BTN_HTML='<button class="theme" id="langBtn" type="button" data-no-i18n aria-label="Idioma / Language" title="Idioma / Language">'
  +'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.5 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.5-3.6-8.5s1.2-5.9 3.6-8.5zM5.5 7.5h13M5.5 16.5h13"/></svg>'
  +'<span class="lng"><b data-l="es">ES</b>/<b data-l="en">EN</b></span></button>';
var AJ_HTML='<section class="ccard aj" data-no-i18n><h3>Idioma · Language</h3>'
  +'<div class="aj-seg" role="radiogroup" aria-label="Idioma">'
  +'<button type="button" role="radio" data-lang-set="es">Español</button>'
  +'<button type="button" role="radio" data-lang-set="en">English</button></div>'
  +'<p class="aj-help">Cambia menús, botones y calculadoras. Las guías y tarjetas siguen en español. · Menus, buttons and calculators. Guides and cards stay in Spanish.</p></section>';
var CSS='#langBtn .lng{display:inline-flex;align-items:baseline;gap:2px;font:inherit;letter-spacing:inherit}'
  +'#langBtn .lng b{font-weight:800;opacity:.55;padding:0 1px;border-radius:4px}'
  +'#langBtn .lng b.on{opacity:1;color:inherit;text-decoration:underline;text-decoration-color:#f26b21;text-decoration-thickness:2px;text-underline-offset:4px}'
  +'@media (prefers-reduced-motion:no-preference){html:not(.reduce-motion) #langBtn svg{transition:transform .25s ease}html:not(.reduce-motion) #langBtn:hover svg{transform:rotate(-12deg)}}';

function leerIdioma(){try{return localStorage.getItem(LS)==='en'?'en':'es'}catch(e){return 'es'}}
var lang=leerIdioma();
function identidad(s){return s}
var dict={},T=identidad,dictListo=false;
var ORIG_T=new WeakMap(),ORIG_A=new WeakMap(),titRec=null;
// Shadow roots que también se traducen (portadas alternativas): I18n.sombra(raíz)
var SOMBRAS=[],OBS={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATRIBUTOS_OBS};
var ENGANCHADOS=new WeakSet(),CTX=[],MAIN=null;

function fijarDict(d){dict=d||{};T=Object.keys(dict).length?crearT(dict):identidad;dictListo=true}
function cargarDict(cb){
  if(G.__I18N_EN){fijarDict(G.__I18N_EN);cb();return}
  var s=D.createElement('script');
  s.src=BASE+'i18n-en.js';
  s.onload=function(){fijarDict(G.__I18N_EN||{});cb()};
  s.onerror=function(){if(G.console)console.warn('i18n: no se pudo cargar i18n-en.js');fijarDict({});cb()};
  (D.head||D.documentElement).appendChild(s);
}

// Nodo fuera de alcance: dentro de SKIP (o su padre lo está)
function enAlcance(n){
  var el=n.nodeType===3?n.parentNode:n;
  return !(el&&el.nodeType===1&&el.closest&&el.closest(SKIP));
}
function aceptar(n){return n.nodeType===1&&n.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}

// Letras de los días del calendario (L M M J V S D → M T W T F S S): solo si los 7 hermanos forman la semana
var DIAS_ES='LMMJVSD',DIAS_EN='MTWTFSS';
function diaLetra(n,o){
  var t=o.trim();if(t.length!==1||DIAS_ES.indexOf(t)<0)return '';
  var el=n.parentNode,pa=el&&el.parentNode;if(!pa||!pa.children||pa.children.length!==7)return '';
  var sec='',i,k=-1;
  for(i=0;i<7;i++){var c=pa.children[i],v=ORIG_T.get(c.firstChild);sec+=((v&&v.o)||c.textContent).trim();if(c===el)k=i}
  if(sec!==DIAS_ES||k<0)return '';
  return o.replace(t,DIAS_EN[k]);
}
function tratarTexto(n){
  var cur=n.nodeValue;if(!cur)return;
  var st=ORIG_T.get(n),o=(!st||cur!==st.w)?cur:st.o;
  var tr=lang==='en'?(diaLetra(n,o)||T(o)):o;
  if(!st&&tr===o)return;
  ORIG_T.set(n,{o:o,w:tr});
  if(cur!==tr)n.nodeValue=tr;
}
function tratarAttr(el,name){
  var cur=el.getAttribute(name);if(cur==null)return;
  var rec=ORIG_A.get(el),st=rec&&rec[name];
  var o=(!st||cur!==st.w)?cur:st.o;
  var tr=lang==='en'?T(o):o;
  if(!st&&tr===o)return;
  if(!rec){rec={};ORIG_A.set(el,rec)}
  rec[name]={o:o,w:tr};
  if(cur!==tr)el.setAttribute(name,tr);
}
function tratarEl(el){
  var nombres=ATRIBUTOS;
  if(el.tagName==='INPUT'){
    var ty=(el.getAttribute('type')||'').toLowerCase();
    if(ty==='button'||ty==='submit')nombres=ATRIBUTOS.concat(['value']);
  }
  for(var i=0;i<nombres.length;i++)if(el.hasAttribute(nombres[i]))tratarAttr(el,nombres[i]);
}
function tratarTitulo(){
  var cur=D.title,o=(!titRec||cur!==titRec.w)?cur:titRec.o;
  var tr=lang==='en'?T(o):o;
  if(!titRec&&tr===o)return;
  titRec={o:o,w:tr};
  if(cur!==tr)D.title=tr;
}
function restaurarTitulo(){
  if(titRec){if(D.title===titRec.w)D.title=titRec.o;titRec=null}
}

// Recorre raíz (elemento o texto) y traduce; respeta SKIP
function procesar(raiz){
  if(!raiz||!enAlcance(raiz))return;
  if(raiz.nodeType===3){tratarTexto(raiz);return}
  if(raiz.nodeType===1)tratarEl(raiz);
  else if(raiz.nodeType!==9&&raiz.nodeType!==11)return;
  var w=(raiz.ownerDocument||raiz).createTreeWalker(raiz,MOSTRAR,{acceptNode:aceptar});
  for(var n=w.nextNode();n;n=w.nextNode()){
    if(n.nodeType===3)tratarTexto(n);else tratarEl(n);
  }
}
function restaurarNodo(n){
  if(n.nodeType===3){
    var st=ORIG_T.get(n);
    if(st){if(n.nodeValue===st.w)n.nodeValue=st.o;ORIG_T.delete(n)}
    return;
  }
  var rec=ORIG_A.get(n);if(!rec)return;
  for(var k in rec){if(n.getAttribute(k)===rec[k].w)n.setAttribute(k,rec[k].o)}
  ORIG_A.delete(n);
}
function restaurarArbol(raiz){
  restaurarNodo(raiz);
  var w=raiz.ownerDocument.createTreeWalker(raiz,MOSTRAR,null);
  for(var n=w.nextNode();n;n=w.nextNode())restaurarNodo(n);
}

// Iframes del mismo origen: solo se traduce dentro de IFRAME_SEL
function adjuntarFrame(f){
  var d=null;
  try{d=f.contentDocument}catch(e){return}
  if(!d||!d.documentElement)return;
  for(var i=0;i<CTX.length;i++)if(CTX[i].doc===d)return;
  var c=new Ctx(d,true);CTX.push(c);
  if(lang==='en'&&dictListo)c.activar();
}
function engancharUno(f){
  f.addEventListener('load',function(){adjuntarFrame(f)});
  adjuntarFrame(f);
}
function engancharFrames(nodo){
  if(!nodo||!nodo.nodeType||!nodo.querySelectorAll)return;
  var lista=[];
  if(nodo.nodeType===1&&nodo.tagName==='IFRAME')lista.push(nodo);
  var q=nodo.querySelectorAll('iframe');
  for(var i=0;i<q.length;i++)lista.push(q[i]);
  for(var j=0;j<lista.length;j++){
    if(ENGANCHADOS.has(lista[j]))continue;
    ENGANCHADOS.add(lista[j]);
    engancharUno(lista[j]);
  }
}

// Un documento observado (principal o iframe) con su lote por requestAnimationFrame
function Ctx(doc,frame){
  var self=this;
  this.doc=doc;this.frame=frame;this.activo=false;this.cola=[];this.raf=0;this.win=null;
  this.mo=new MutationObserver(function(recs){
    for(var i=0;i<recs.length;i++)self.cola.push(recs[i]);
    self.programar();
  });
}
Ctx.prototype.programar=function(){
  if(this.raf||!this.activo)return;
  var self=this;
  this.win=this.doc.defaultView||G;
  this.raf=this.win.requestAnimationFrame(function(){self.raf=0;self.vaciar()});
};
Ctx.prototype.vaciar=function(){
  var recs=this.cola;this.cola=[];
  if(!this.activo||!this.doc.documentElement)return;
  if(this.frame){this.procesarTodo();return}
  var body=this.doc.body;
  for(var i=0;i<recs.length;i++){
    var r=recs[i];
    if(r.type==='childList'){
      for(var j=0;j<r.addedNodes.length;j++){
        var nd=r.addedNodes[j];
        if(body&&(body.contains(nd)||nd.isConnected&&nd.getRootNode()!==D)&&enAlcance(nd))procesar(nd);
        engancharFrames(nd);
      }
    }else if(r.type==='characterData'){
      if(enAlcance(r.target))tratarTexto(r.target);
    }else if(r.type==='attributes'){
      if(r.target.nodeType===1&&enAlcance(r.target))tratarEl(r.target);
    }
  }
  tratarTitulo();
};
Ctx.prototype.procesarTodo=function(){
  var d=this.doc;
  if(this.frame){
    var rs=d.querySelectorAll(IFRAME_SEL);
    for(var i=0;i<rs.length;i++)procesar(rs[i]);
    engancharFrames(d);
    return;
  }
  if(d.body)procesar(d.body);
  SOMBRAS.forEach(procesar);
  tratarTitulo();
};
Ctx.prototype.activar=function(){
  if(!this.doc.documentElement)return;
  if(!this.activo){
    this.activo=true;
    this.mo.observe(this.doc.documentElement,OBS);
    if(!this.frame)for(var i=0;i<SOMBRAS.length;i++)this.mo.observe(SOMBRAS[i],OBS);
  }
  this.procesarTodo();
};
Ctx.prototype.desactivar=function(){
  if(!this.activo)return;
  this.activo=false;
  this.mo.disconnect();
  if(this.raf&&this.win)this.win.cancelAnimationFrame(this.raf);
  this.raf=0;this.cola=[];
  if(this.doc.documentElement)restaurarArbol(this.doc.documentElement);
  if(!this.frame){SOMBRAS.forEach(restaurarArbol);restaurarTitulo()}
};

function pintar(){
  var bs=D.querySelectorAll('.lng b[data-l]');
  for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].getAttribute('data-l')===lang);
  var ss=D.querySelectorAll('[data-lang-set]');
  for(var j=0;j<ss.length;j++){
    var on=ss[j].getAttribute('data-lang-set')===lang;
    ss[j].classList.toggle('on',on);
    ss[j].setAttribute('aria-checked',on?'true':'false');
  }
}
function emitir(){
  try{G.dispatchEvent(new CustomEvent('idioma',{detail:lang}))}catch(e){}
}

// Selector en la barra y sección en Configuración (se vigilan porque la app las dibuja tarde)
function asegurarUI(){
  var tb=D.getElementById('themeBtn');
  if(tb&&!D.getElementById('langBtn')){
    tb.insertAdjacentHTML('afterend',BTN_HTML);
    D.getElementById('langBtn').addEventListener('click',function(){set(lang==='en'?'es':'en')});
    pintar();
  }
  var aj=D.getElementById('ajustes');
  if(aj&&!aj.querySelector('[data-lang-set]')){
    var th=aj.querySelector('[data-theme-set]');
    var sec=th&&th.closest('section.ccard.aj');
    if(sec){sec.insertAdjacentHTML('afterend',AJ_HTML);pintar()}
  }
}
function insertarCss(){
  if(D.getElementById('i18nCss'))return;
  var s=D.createElement('style');
  s.id='i18nCss';s.textContent=CSS;
  (D.head||D.documentElement).appendChild(s);
}

function set(l){
  l=l==='en'?'en':'es';
  if(l===lang){pintar();return}
  lang=l;
  try{localStorage.setItem(LS,l)}catch(e){}
  D.documentElement.lang=l;
  pintar();
  if(l==='en'){
    cargarDict(function(){
      if(lang!=='en')return;
      for(var i=0;i<CTX.length;i++)CTX[i].activar();
      emitir();
    });
  }else{
    for(var j=0;j<CTX.length;j++)CTX[j].desactivar();
    emitir();
  }
}

// Alertas nativas: traducir el mensaje cuando el idioma es inglés
(function(){
  var a0=G.alert,c0=G.confirm,p0=G.prompt;
  if(typeof a0==='function')G.alert=function(m){return a0.call(G,lang==='en'?T(String(m)):m)};
  if(typeof c0==='function')G.confirm=function(m){return c0.call(G,lang==='en'?T(String(m)):m)};
  if(typeof p0==='function')G.prompt=function(m,v){return p0.call(G,lang==='en'?T(String(m)):m,v)};
})();

G.I18n={
  get:function(){return lang},
  set:set,
  sombra:function(r){if(SOMBRAS.indexOf(r)>=0)return;SOMBRAS.push(r);if(MAIN&&MAIN.activo){MAIN.mo.observe(r,OBS);procesar(r)}},
  t:function(s){return lang==='en'?T(String(s)):String(s)}
};

function iniciar(){
  insertarCss();
  MAIN=new Ctx(D,false);CTX.push(MAIN);
  D.addEventListener('click',function(ev){
    var t=ev.target;if(!t||!t.closest)return;
    var b=t.closest('[data-lang-set]');
    if(b)set(b.getAttribute('data-lang-set'));
  });
  new MutationObserver(function(){asegurarUI()}).observe(D.documentElement,{childList:true,subtree:true});
  engancharFrames(D);
  asegurarUI();
  if(lang==='en'){
    D.documentElement.lang='en';
    cargarDict(function(){
      for(var i=0;i<CTX.length;i++)CTX[i].activar();
      pintar();
    });
  }else pintar();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',iniciar);
else iniciar();

})();
