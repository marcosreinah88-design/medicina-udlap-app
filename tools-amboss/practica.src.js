/* Botón «Practicar» al final de cada subtema de las guías (ES5, como calc.src.js).
   Fuente: tools-amboss/practica.src.js. Habla con el hub (window.top) por postMessage:
   {med:"practica",t:"hola",p} → el hub responde {med:"practica",t:"estado",p,s:{llave:estado}}
   {med:"practica",t:"abrir",p,k} → el hub abre la práctica de ese subtema.
   Sin respuesta del hub (la guía abierta como artefacto) no aparece nada. */
(function(){
if(window.__prac)return;
var TOP=window.top!==window;
var pend={},est=null,respondio=false,pidio=false,reint=[];
var CSS='.pr-btn{display:inline-flex;align-items:center;gap:8px;margin:0 6px 6px 0;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;background:#00573c;border:1px solid #00573c;border-radius:999px;padding:7px 13px;cursor:pointer}'+
 '.pr-btn:hover{background:#004a33}'+
 '.pr-btn:focus-visible{outline:2px solid #f26b21;outline-offset:2px}'+
 '.pr-dot{width:8px;height:8px;border-radius:50%;flex:none;background:#fff}'+
 '.pr-btn.pr-reforzar .pr-dot{background:#f26b21}'+
 '.pr-btn.pr-vas .pr-dot{background:#9fe0c2}'+
 '.pr-lbl,.pr-niv{white-space:nowrap}.pr-niv{font-weight:500;opacity:.9}'+
 '@media (max-width:480px){.pr-niv{display:none}}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .pr-btn{background:#1f7a55;border-color:#1f7a55}}'+
 'html[data-theme=dark] .pr-btn,body.dark .pr-btn,html.dark .pr-btn{background:#1f7a55;border-color:#1f7a55}'+
 '@media (prefers-reduced-motion:reduce){.pr-btn{transition:none}}'+
 '@media print{.pr-btn{display:none}}';
var st=document.createElement("style");st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
function pagina(){return (window.__mn&&window.__mn.page)||""}
function pedir(){
  if(respondio||!TOP)return;
  try{window.top.postMessage({med:"practica",t:"hola",p:pagina()},"*")}catch(e){}
}
function saludar(){
  if(pidio||!TOP)return;
  pidio=true;
  pedir();
  reint.push(setTimeout(pedir,1000));
  reint.push(setTimeout(pedir,3000));
}
var NIV={reforzar:"Por reforzar",vas:"Vas bien",dominado:"Dominado"};
function pintar(w,key){
  var s=est&&est[key];
  if(!s||!((s.c||0)+(s.q||0)))return;
  var b=w.__prb;
  if(!b){
    b=document.createElement("button");b.type="button";b.className="pr-btn";
    var dot=document.createElement("span");dot.className="pr-dot";dot.setAttribute("aria-hidden","true");
    var lbl=document.createElement("span");lbl.className="pr-lbl";
    b.appendChild(dot);b.appendChild(lbl);
    var niv=document.createElement("span");niv.className="pr-niv";b.appendChild(niv);
    b.addEventListener("click",function(ev){
      ev.preventDefault();ev.stopPropagation();
      try{window.top.postMessage({med:"practica",t:"abrir",p:pagina(),k:b.__key},"*")}catch(e){}
    });
    w.__prb=b;
    w.insertBefore(b,w.firstChild);
  }
  b.__key=key;
  var txt="Practicar";
  if(s.c)txt+=" · "+s.c+(s.c===1?" tarjeta":" tarjetas");
  if(s.q)txt+=" · "+s.q+(s.q===1?" pregunta":" preguntas");
  b.querySelector(".pr-lbl").textContent=txt;
  b.className="pr-btn"+(s.nivel==="reforzar"?" pr-reforzar":s.nivel==="vas"?" pr-vas":s.nivel==="dominado"?" pr-dominado":"");
  var n=b.querySelector(".pr-niv"),dot=b.querySelector(".pr-dot");
  var t=NIV[s.nivel]||"";
  n.textContent=t?" · "+t:"";
  dot.style.display=t?"":"none";
  b.setAttribute("aria-label",txt+(t?" · "+t:""));b.title=t;
}
function pintarTodos(){
  Object.keys(pend).forEach(function(k){
    pend[k].forEach(function(w){pintar(w,k)});
  });
}
window.addEventListener("message",function(e){
  var d=e.data;
  if(!d||typeof d!=="object"||d.med!=="practica"||d.t!=="estado")return;
  if(!TOP||e.source!==window.top)return;
  if(d.p!==pagina()||!d.s||typeof d.s!=="object")return;
  respondio=true;
  reint.forEach(function(id){clearTimeout(id)});reint=[];
  est=d.s;
  pintarTodos();
});
function hook(w,h,key,sub,tema){
  if(!w||!key)return;
  if(!pend[key])pend[key]=[];
  pend[key].push(w);
  saludar();
  if(est&&est[key])pintar(w,key);
}
window.__prac={hook:hook};
})();
