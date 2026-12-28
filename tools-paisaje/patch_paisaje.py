# Portada «Paisaje de Puebla» (Original desde el 22 dic 2026). Copia paisaje.src.js a paisaje.js junto a cada html y mete
# el CSS y la capa del paisaje. Idempotente. Va antes de portadas.js y al final de los estilos (le gana a tools-movil).
# Uso: python3 tools-paisaje/patch_paisaje.py [html…]   (sin argumentos: site/index.html y site/app.html; sirve con la copia del artefacto)
import os,re,sys
A=os.path.dirname(os.path.abspath(__file__));SITE=os.path.join(A,'..','site')
CSS=open(os.path.join(A,'paisaje.css'),encoding='utf-8').read();JS=open(os.path.join(A,'paisaje.src.js'),encoding='utf-8').read()
TEMA='<script>try{var t=localStorage.getItem("carrera-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>'
MODO='<!--paisaje-modo--><script>try{if(localStorage.getItem("carrera-portada")!=="clasica")document.documentElement.classList.add("pj")}catch(e){document.documentElement.classList.add("pj")}%s</script><!--/paisaje-modo-->'
# el paisaje de otro estado se pone desde el <head>, para que no se alcance a ver Puebla al abrir
EST='try{var e=localStorage.getItem("carrera-portada-estado");if(/^[a-z]{2,5}$/.test(e||"")&&e!=="pue"){var r=document.documentElement;r.dataset.est=e;r.style.setProperty("--est","url(img/estados/"+e+"-"+(innerWidth<=700?"M":"A")+".webp)")}}catch(e){}'
CAPA=('<!--paisaje-capa--><div class="pj-cap" id="pjCap" aria-hidden="true"><div class="pj-cielo"><i class="d"></i><i class="a"></i><i class="t"></i><i class="n"></i></div>'
 '<div class="pj-tierra"><i class="d"></i><i class="a"></i><i class="t"></i><i class="n"></i><i class="pj-nieve" hidden></i></div><canvas id="pjCv"></canvas>'
 '<span class="pj-pico" id="pjPopo">Popocatépetl<small>5,393 m</small></span><span class="pj-pico" id="pjIzta">Iztaccíhuatl<small>5,230 m</small></span></div><!--/paisaje-capa-->')
for f in sys.argv[1:] or [os.path.join(SITE,'index.html'),os.path.join(SITE,'app.html')]:
    s=open(f,encoding='utf-8').read()
    for m in ('paisaje-modo','paisaje-capa','paisaje'): s=re.sub(rf'<!--{m}-->.*?<!--/{m}-->\n?','',s,flags=re.S)
    if s.count(TEMA)!=1 or s.count('<header class="hero gut">')!=1: sys.exit(f'{f}: no encuentro el tema o la portada')
    con=os.path.exists(os.path.join(os.path.dirname(os.path.abspath(f)),'estados.js'))   # el artefacto no lleva los otros estados
    s=s.replace(TEMA,TEMA+MODO%(EST if con else '')).replace('<header class="hero gut">','<header class="hero gut">'+CAPA)
    B='<!--paisaje--><style id="paisajeCss">\n'+CSS+'</style>'+('<script src="estados.js"></script>' if con else '')+'<script src="paisaje.js"></script><!--/paisaje-->\n'
    P=re.search(r'<script (?:src="portadas\.js"|id="portadasJs")>',s)
    if not P: sys.exit(f'{f}: falta portadas.js')
    s=s[:P.start()]+B+s[P.start():]
    open(f,'w',encoding='utf-8').write(s);open(os.path.join(os.path.dirname(os.path.abspath(f)),'paisaje.js'),'w',encoding='utf-8').write(JS)
    print('paisaje:',f)
