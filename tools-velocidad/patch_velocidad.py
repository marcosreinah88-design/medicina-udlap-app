# Velocidad en el cel: menos repintado de fondo en la portada y menos páginas abiertas a la vez en memoria.
# Uso: python3 tools-velocidad/patch_velocidad.py [html…]   (sin argumentos: site/index.html y site/app.html; idempotente; sirve con la copia del artefacto)
import os,re,sys
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
CSS='''<!--velocidad--><style id="velocidad">
/* el pulso del semestre actual: antes animaba box-shadow (repinta en cada cuadro); ahora solo transform y opacity (lo mueve la GPU) */
.tnode.now .dot{animation:none;position:relative}
.tnode.now .dot::after{content:"";position:absolute;inset:-2.5px;border-radius:50%;border:6px solid var(--orange);opacity:0;pointer-events:none;animation:velPulso 2.4s ease-in-out infinite}
@keyframes velPulso{0%,100%{transform:scale(1);opacity:0}50%{transform:scale(1.3);opacity:.28}}
/* con un semestre, guía o pantalla abierta encima, la portada no se mueve */
html.vel-tapada .tnode.now .dot::after,html.vel-tapada .sky-stars circle.tw{animation:none}
@media (max-width:700px){
/* en el cel las estrellas parpadean en el lienzo del paisaje (paisaje.js), no en el SVG */
html.pj .sky-stars circle.tw{animation:none}
/* el desenfoque se recalcula en cada cuadro al deslizar: color casi sólido en su lugar */
#inNav,.gh-kpis div,.theme,.skylbl{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#inNav{background:rgba(0,59,42,.97)!important}
}
@media (prefers-reduced-motion:reduce){.tnode.now .dot::after{animation:none}}
</style><script id="velocidad-js">
/* En el cel quedan en memoria las 3 últimas páginas abiertas (antes todas: con varias guías pesadas el iPhone se trababa o recargaba la app) */
(function(){
  var F=document.getElementById("frames"),V=document.getElementById("viewer"),n=0;if(!F||!V||!window.MutationObserver)return;
  var chico=matchMedia("(pointer:coarse)").matches;
  function poda(){
    var a=[].slice.call(F.children).filter(function(f){return f.tagName==="IFRAME"});
    a.forEach(function(f){if(!f.hidden)f.__vel=++n});
    if(!chico||a.length<=3)return;
    a.sort(function(x,y){return (x.__vel||0)-(y.__vel||0)}).slice(0,a.length-3).forEach(function(f){
      if(!f.hidden)return;for(var k in frames)if(frames[k]===f)delete frames[k];f.remove()});
  }
  new MutationObserver(poda).observe(F,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
  function tapa(){document.documentElement.classList.toggle("vel-tapada",!V.hidden||!!document.querySelector(".cal:not([hidden])"))}
  new MutationObserver(tapa).observe(V,{attributes:true,attributeFilter:["hidden"]});
  addEventListener("hashchange",function(){setTimeout(tapa,80)});addEventListener("popstate",function(){setTimeout(tapa,80)});tapa();
})();
</script><!--/velocidad-->
'''
for f in sys.argv[1:] or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<!--velocidad-->.*?<!--/velocidad-->\n?','',s,flags=re.S)
    if 'const frames={}' not in s or 'id="frames"' not in s: sys.exit(f'{f}: no encuentro el visor')
    i=s.rfind('</body>')
    s=s[:i]+CSS+s[i:] if i>=0 else s.rstrip('\n')+'\n'+CSS
    open(f,'w',encoding='utf-8').write(s);print('velocidad:',f)
