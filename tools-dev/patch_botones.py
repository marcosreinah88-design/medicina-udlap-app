# Orden de los botones de arriba: Calendario, Calificaciones, portal escolar, Modo oscuro, Configuración.
import sys,re
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf-8').read()
    a=s.index('<div class="topbtns">\n');b=s.index('  </div>\n',a)
    lines=s[a+len('<div class="topbtns">\n'):b].split('\n')
    lines=[l for l in lines if l.strip()]
    ids=[re.search(r'id="(\w+)"',l).group(1) for l in lines]
    assert sorted(ids)==sorted(['calBtn','bbBtn','cfgBtn','grBtn','themeBtn']),ids
    order=['calBtn','grBtn','bbBtn','themeBtn','cfgBtn']
    if ids==order: print(fn,'ya estaba');continue
    new='\n'.join(lines[ids.index(i)] for i in order)+'\n'
    s=s[:a+len('<div class="topbtns">\n')]+new+s[b:]
    open(fn,'w',encoding='utf-8').write(s);print(fn,'ok')
