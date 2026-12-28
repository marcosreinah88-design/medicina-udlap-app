# Conecta las portadas alternativas (site/portadas.js) a la página. Idempotente.
# Uso: python3 tools-portadas/patch_portadas.py site/index.html site/app.html
#      python3 tools-portadas/patch_portadas.py --artefacto <copia del artefacto>.html [site/portadas.js]
#        (en el artefacto el script va en línea antes de </body> y las fuentes salen de Google Fonts)
import sys,os,re
here=os.path.dirname(os.path.abspath(__file__))
HEAD_A='<script>try{var t=localStorage.getItem("carrera-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>'
HEAD='<!--portadas--><script>try{var p=localStorage.getItem("carrera-portada");if(p&&p!=="original"&&p!=="clasica")document.documentElement.classList.add("pt-on")}catch(e){}</script><style>html.pt-on body>header.hero,html.pt-on body>section.band,html.pt-on body>main,html.pt-on body>#extra,html.pt-on body>footer{display:none!important}</style><!--/portadas-->'
def head(s,f):
    s=re.sub(r'<!--portadas-->.*?<!--/portadas-->','',s,flags=re.S)
    if s.count(HEAD_A)!=1:sys.exit(f'{f}: no encuentro el script del tema')
    return s.replace(HEAD_A,HEAD_A+HEAD)
args=sys.argv[1:]
if args and args[0]=='--artefacto':
    f=args[1];js_path=args[2] if len(args)>2 else os.path.join(here,'..','site','portadas.js')
    js=open(js_path,encoding='utf-8').read()
    js=re.sub(r'const FONTCSS=".*?";/\*fontcss\*/','const FONTCSS="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Overpass:wght@400;600;700;800;900&family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap";/*fontcss*/',js)
    js=js.replace('</script','<\\/script').replace('<!--','<\\!--')
    s=open(f,encoding='utf-8').read();s=head(s,f)
    s=re.sub(r'\n?<script id="portadasJs">.*?</script>','',s,flags=re.S)
    i=s.rfind('</body>')
    if i<0:sys.exit(f'{f}: falta </body>')
    s=s[:i]+'<script id="portadasJs">'+js+'</script>\n'+s[i:]
    open(f,'w',encoding='utf-8').write(s);print('ok (artefacto)',f)
else:
    A='<script src="assistant.js"></script>';T='<script src="portadas.js"></script>'
    for f in args:
        s=open(f,encoding='utf-8').read();s=head(s,f)
        # una sola etiqueta: entre assistant.js y portadas.js va el bloque de paisaje, así que se busca en toda la página
        n=s.count(T)
        if n>1:s=s.replace(T+'\n','',n-1)
        elif not n:
            if s.count(A)!=1:sys.exit(f'{f}: falta {A}')
            s=s.replace(A,A+'\n'+T)
        if s.count(T)!=1:sys.exit(f'{f}: portadas.js quedó {s.count(T)} veces')
        open(f,'w',encoding='utf-8').write(s);print('ok',f)
