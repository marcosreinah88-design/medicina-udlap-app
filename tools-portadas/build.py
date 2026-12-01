# Arma site/portadas.js con las 6 portadas alternativas (fuente en tools-portadas/src).
# Uso: python3 tools-portadas/build.py [carpeta del sitio]      (por defecto site/)
#  - Descarga una vez las tipografías que faltan (Baloo 2, Overpass) a <sitio>/fonts/ como lo hace fonts.py.
#  - Para la copia del artefacto usar patch_portadas.py --artefacto (cambia la ruta de las fuentes por Google Fonts).
import json,os,sys,hashlib,re,urllib.request
here=os.path.dirname(os.path.abspath(__file__));src=os.path.join(here,'src')
site=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'..','site')
FONT_URL='https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Overpass:wght@400;600;700;800;900&family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap'
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60).read()
fdir=os.path.join(site,'fonts');cn='g'+hashlib.md5(FONT_URL.encode()).hexdigest()[:10]+'.css'
if not os.path.exists(os.path.join(fdir,cn)):
    css=get(FONT_URL).decode()
    def rep(m):
        fu=m.group(1);name=hashlib.md5(fu.encode()).hexdigest()[:16]+'.woff2';p=os.path.join(fdir,name)
        if not os.path.exists(p):open(p,'wb').write(get(fu))
        return 'url(%s)'%name
    css=re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)',rep,css)
    open(os.path.join(fdir,cn),'w').write(css)
r=lambda f:open(os.path.join(src,f),encoding='utf-8').read()
ops=[('o1','ascenso'),('o2','monitor'),('o3','cielo'),('o4','hospital'),('o5','juego'),('o6','metro')]
out=['/* Portadas alternativas (Ajustes → Portada). Generado por tools-portadas/build.py: no editar aquí, editar tools-portadas/src. */',
 '(function(HG,HSEMS,HSA,HSW){',
 'const CORECSS='+json.dumps(r('core.css'))+';',
 'const DOCCSS='+json.dumps(r('doc.css'))+';',
 'const FONTCSS='+json.dumps('fonts/'+cn)+';/*fontcss*/',
 r('core.js'),'const DEF={};']
for o,i in ops:
    out.append('DEF[%s]={css:%s,html:%s,run:function(setInterval,addEventListener){\n%s\n}};'%(json.dumps(i),json.dumps(r(o+'.css')),json.dumps(r(o+'.html')),r(o+'.js')))
init=r('init.js').replace('function init(){','function init(){\n {const ds=document.createElement("style");ds.id="ptDocCss";ds.textContent=DOCCSS;document.head.appendChild(ds);const fl=document.createElement("link");fl.rel="stylesheet";fl.href=FONTCSS;document.head.appendChild(fl)}',1)
out.append(init)
out.append('})(typeof G!=="undefined"?G:[],typeof SEMS!=="undefined"?SEMS:[],typeof SEM_ACTUAL!=="undefined"?SEM_ACTUAL:5,typeof semsWith!=="undefined"?semsWith:[]);')
js='\n'.join(out)
open(os.path.join(site,'portadas.js'),'w',encoding='utf-8').write(js)
print('portadas.js',len(js),'bytes; fuentes',cn)
