/* cel: dentro de las guías, deja espacio al final para que los botones flotantes (Anki, Casos clínicos) no tapen lo último (tools-movil) */
(function(){
  var CSS="#movil-sp{display:none;height:88px}@media (max-width:560px){#movil-sp{display:block}}";
  /* Que se sienta como app: la página no se amplía ni se va de lado. Con dos dedos sobre una imagen se acerca solo esa imagen
     (un electro, una radiografía, un esquema) y al soltar regresa a su lugar. */
  function comoApp(d,raiz){
    if(d.__comoApp)return;d.__comoApp=1;
    var st=d.createElement("style");
    st.textContent="html{touch-action:"+(raiz?"pan-y":"pan-x pan-y")+";overscroll-behavior:none}button,a,summary{touch-action:manipulation}"+
      ".zoom-img{position:fixed!important;margin:0!important;max-width:none!important;max-height:none!important;z-index:2147483647!important;transform-origin:0 0;pointer-events:none;background:#fff;box-shadow:0 0 0 100vmax rgba(0,0,0,.55)}";
    (d.head||d.documentElement).appendChild(st);
    var no=function(e){if(e.cancelable)e.preventDefault()},z=null;
    ["gesturestart","gesturechange","gestureend"].forEach(function(n){d.addEventListener(n,no,{passive:false})});
    var medio=function(t){return[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2,Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)||1]};
    d.addEventListener("touchstart",function(e){
      if(e.touches.length!==2||z)return;
      var t=e.touches[0].target,el=t&&t.closest?t.closest("img,svg,canvas"):null;
      while(el&&el.parentElement&&el.parentElement.closest("svg"))el=el.parentElement.closest("svg");
      if(!el)return;
      var r=el.getBoundingClientRect();if(r.width<110||r.height<70)return;
      no(e);
      var c=el.cloneNode(el.tagName!=="CANVAS");
      if(el.tagName==="CANVAS"){c=d.createElement("img");try{c.src=el.toDataURL()}catch(x){return}}
      c.removeAttribute("id");c.classList.add("zoom-img");c.setAttribute("aria-hidden","true");
      c.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px";
      (el.closest("dialog")||d.body).appendChild(c);
      z={c:c,r:r,m:medio(e.touches)};
    },{passive:false});
    d.addEventListener("touchmove",function(e){
      if(e.touches.length<2)return;no(e);if(!z)return;
      var m=medio(e.touches),k=Math.max(1,Math.min(6,m[2]/z.m[2]));
      z.c.style.transform="translate("+(m[0]-z.r.left-(z.m[0]-z.r.left)*k)+"px,"+(m[1]-z.r.top-(z.m[1]-z.r.top)*k)+"px) scale("+k+")";
    },{passive:false});
    var suelta=function(e){
      if(!z||e.touches.length>1)return;var c=z.c;z=null;
      c.style.transition="transform .2s ease";c.style.transform="none";setTimeout(function(){c.remove()},220)};
    d.addEventListener("touchend",suelta);d.addEventListener("touchcancel",suelta);
  }
  function fix(f){
    var d;try{d=f.contentDocument}catch(e){return}
    if(!d||!d.body||d.__movil)return;d.__movil=1;
    try{if(matchMedia("(pointer:coarse)").matches)comoApp(d,false)}catch(e){}
    try{
      var st=d.createElement("style");st.textContent=CSS;(d.head||d.body).appendChild(st);
      var add=function(){
        if(d.getElementById("movil-sp")||!d.querySelector(".ak-fab,.cc-fab"))return;
        var v=d.defaultView,cs=v&&v.getComputedStyle(d.body);
        if(!cs||cs.display!=="block")return;
        var s=d.createElement("div");s.id="movil-sp";s.setAttribute("aria-hidden","true");d.body.appendChild(s)};
      add();setTimeout(add,1500);setTimeout(add,5000);
      watch(d);
    }catch(e){}
  }
  function hook(f){f.addEventListener("load",function(){fix(f)});try{if(f.contentDocument&&f.contentDocument.readyState==="complete")fix(f)}catch(e){}}
  function watch(root){
    try{
      [].forEach.call(root.querySelectorAll("iframe"),hook);
      new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){
        if(n.tagName==="IFRAME")hook(n);else if(n.querySelectorAll)[].forEach.call(n.querySelectorAll("iframe"),hook)})})})
        .observe(root.documentElement||root,{childList:true,subtree:true});
    }catch(e){}
  }
  try{if(matchMedia("(pointer:coarse)").matches)comoApp(document,true)}catch(e){}
  var fr=document.getElementById("frames");if(fr)watch(document);
})();
