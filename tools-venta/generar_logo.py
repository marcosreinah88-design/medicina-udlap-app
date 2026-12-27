"""Logo de Marcos Reinah (22 dic 2026): escudo con la M y una serpiente que forma la R sobre la vara
de Esculapio. Dibujo propio; no usa elementos de ningún escudo universitario.
Genera junto a este archivo: logo.svg (sello con «Scientia et ars · MMXXVI»), logo-icono.svg (escudo para íconos)
y logo-chico.svg (escudo con margen, para recortes redondos). Las letras van como trazos.
Uso: pip install fonttools; python3 tools-venta/generar_logo.py Cinzel.ttf   (Cinzel, licencia OFL)"""
import math,os,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
G,O,I='#00573c','#f26b21','#fbf6ea'
F={}
def font(w):
    if w not in F: F[w]=inst(TTFont(sys.argv[1]),{'wght':w})
    return F[w]
def adv(f,c): return f['hmtx'][f.getBestCmap()[ord(c)]][0]
def gl(f,c,m):
    gs=f.getGlyphSet();p=SVGPathPen(gs,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.'));gs[f.getBestCmap()[ord(c)]].draw(TransformPen(p,m));return p.getCommands()
def arc(s,r,size,w=600,ls=0,bottom=False,cx=0,cy=0,center=0):
    f=font(w);k=size/f['head'].unitsPerEm
    W=sum(adv(f,c)*k+ls for c in s)-ls;pos=-W/2;o=''
    for c in s:
        a=adv(f,c)*k;t=(pos+a/2)/r+center;pos+=a+ls
        if bottom: px,py,th=cx+r*math.sin(t),cy+r*math.cos(t),-t
        else: px,py,th=cx+r*math.sin(t),cy-r*math.cos(t),t
        C,S=math.cos(th),math.sin(th)
        o+=gl(f,c,(k*C,k*S,k*S,-k*C,px-a/2*C,py-a/2*S))
    return o
def P(d,fill,x=''): return f'<path d="{d}" fill="{fill}" {x}/>'
# listón de ancho variable sobre una curva suave
def cat(pts,n=24):
    q=[pts[0]]+pts+[pts[-1]];o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]
        for j in range(n):
            t=j/n;o.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in range(len(b))))
    o.append(pts[-1]);return o
def rib(pl,extra=0):
    L=[];R=[]
    for i,(x,y,w) in enumerate(pl):
        a=pl[max(0,i-1)];b=pl[min(len(pl)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1];h=math.hypot(dx,dy) or 1
        w=w/2+extra;L.append((x-dy/h*w,y+dx/h*w));R.append((x+dy/h*w,y-dx/h*w))
    return 'M'+'L'.join(f'{x:.2f},{y:.2f}' for x,y in L+R[::-1])+'Z'
def head(x,y,ang,s,col,bg):
    return f'<g transform="translate({x:.2f},{y:.2f}) rotate({ang:.1f}) scale({s})">'+P('M-7,-4.6C-2,-7.6 5,-7.6 10,-4.4C14,-2 16,-.8 16,.4C16,2 13,3.8 9,5C4,6.6 -2,6.4 -7,4.6Z',col)+f'<circle cx="6" cy="-2" r="1.6" fill="{bg}"/></g>'
SH='M0,-122C-28,-108 -62,-105 -94,-112L-94,6C-94,68 -52,104 0,130C52,104 94,68 94,6L94,-112C62,-105 28,-108 0,-122Z'
def shield(s=1,fill=G,x=''): return P(SH,fill,f'transform="scale({s})" {x}')
# monograma MR: la serpiente dibuja la R
def markB(bg=G,M=I,S=O):
    return '<g transform="translate(1,-8) scale(.93)">'+markB0(bg,M,S)+'</g><g transform="translate(0,84)">'+P('M-2,2C-9,-4 -18,-6 -27,-6V8C-18,8 -9,11 -2,17ZM2,2C9,-4 18,-6 27,-6V8C18,8 9,11 2,17Z',M)+'</g>'
def markB0(bg,M,S):
    o=''
    # vara compartida x=6
    X,w=4,15
    pts=[(X-22,-57,9),(X-12,-63,11.5),(X+4,-66,13),(X+28,-64,14.5),(X+47,-50,15.5),(X+50,-31,15.5),(X+36,-14,15),(X+10,-7,14),(X-9,0,12),(X-12.5,9,11.5),(X-3,18,12.5),(X+14,24,13.5),(X+30,38,13),(X+43,54,10),(X+57,63.5,6.5),(X+68,65,3.5),(X+76,61,1)]
    pl=cat(pts);n=24
    back=pl[6*n:9*n+2];
    o+=P(rib(back),S)
    # M: patín, asta delgada, diagonales
    o+=P(f'M{X-w/2-3.4},-56V62H{X+w/2+3.4}V-56Z',bg)
    o+=P('M-76,-58H-49L-22,16L-6,-30V-8L-24.5,48H-29.5L-61,-37V58H-51V65H-79V58H-68V-51H-76Z',M)
    o+=P(f'M{X-w/2},-72V58H{X-w/2-8}V65H{X+w/2+8}V58H{X+w/2}V-72Z',M)+f'<circle cx="{X}" cy="-80" r="10.5" fill="{M}"/>'
    f1=pl[0:6*n+2];f2=pl[9*n:]
    lp=pl[8*n-6:11*n]
    o+=f'<clipPath id="lp"><rect x="-40" y="-20" width="{40+X-w/2:.1f}" height="60"/></clipPath><g clip-path="url(#lp)">'+P(rib(lp,3.2),bg)+P(rib(lp),S)+'</g>'
    o+=P(rib([p for p in f1 if abs(p[0]-X)<w/2+4],3.2),bg)+P(rib([p for p in f2 if abs(p[0]-X)<w/2+4],3.2),bg)
    o+=P(rib(f1),S)+P(rib(f2),S)
    o+=f'<g transform="translate({X-22},-57) scale(-1,1)">'+head(3,1,24,1.12,S,bg)+'</g>'
    return o
def laurel(side):
    o=''
    for i in range(8):
        a=math.radians(12+i*15)
        r=139;x,y=-r*math.sin(a+.25),r*math.cos(a+.25)
        rot=math.degrees(a+.25)
        for d,sg in ((-34,-1),(34,1)):
            o+=f'<path d="M0,0C5,-7 5,-17 0,-24C-5,-17 -5,-7 0,0Z" fill="{G}" transform="translate({x:.1f},{y:.1f}) rotate({rot-90+d:.1f})"/>'
    return f'<g transform="scale({side},1)"><path d="M-61.6,124.6A139,139 0 0 1 -105,-91" fill="none" stroke="{G}" stroke-width="2.4" stroke-linecap="round"/>{o}</g>'
def seal(mark):
    # aro: 26 dic 2026, Marcos quitó su nombre y «Medicina»; letras chicas y centro más grande
    o=f'<circle r="250" fill="{G}"/><circle r="243" fill="none" stroke="{I}" stroke-width="2"/>'
    o+=P(arc('SCIENTIA ET ARS',214.5,27,700,9),I)+P(arc('MMXXVI',233.5,27,700,11,True),I)
    for s in(-1,1): o+=f'<g transform="rotate({s*104}) translate(0,-224) scale(.8)"><path d="M0,-11L4,-4L11,0L4,4L0,11L-4,4L-11,0L-4,-4Z" fill="{O}"/></g>'
    o+=f'<g transform="scale(1.12)"><circle r="184" fill="{I}"/><circle r="176" fill="none" stroke="{O}" stroke-width="5"/>'
    # escudo: jefe con M | R, vara al centro
    o+='<g transform="translate(0,-14)">'+laurel(1)+laurel(-1)+'<g transform="scale(1.0)">'+shield(1.05,O)+shield(1.0,I)+shield(.955)
    o+=mark
    o+='</g></g>'
    # listón con lema
    r=230;cy=-92
    def band(a0,a1,r1,r2):
        p=lambda a,r:(r*math.sin(math.radians(a)),cy+r*math.cos(math.radians(a)))
        A,B,C,E=p(a0,r2),p(a1,r2),p(a1,r1),p(a0,r1)
        return f'M{A[0]:.1f},{A[1]:.1f}A{r2},{r2} 0 0 0 {B[0]:.1f},{B[1]:.1f}L{C[0]:.1f},{C[1]:.1f}A{r1},{r1} 0 0 1 {E[0]:.1f},{E[1]:.1f}Z'
    o+=P(band(-29,29,205,234),O,f'stroke="{I}" stroke-width="5" paint-order="stroke"')
    o+=P(arc('DISCO UT CUREM',226,19,700,2.2,True,0,cy),I)+'</g>'
    return o
def svg(vb,body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>'
def icon(k):
    return (f'<rect x="-256" y="-256" width="512" height="512" fill="{I}"/><g transform="translate(0,-6) scale({k})">'
            +shield(1.06,O)+shield(1.015,I)+shield(.97)+markB()+'</g>')
if __name__=='__main__':
    aqui=os.path.dirname(os.path.abspath(__file__))
    fondo=f'<rect x="-256" y="-256" width="512" height="512" fill="{G}"/>'
    for n,c in (('logo',fondo+seal(markB())),('logo-icono',icon(1.72)),('logo-chico',icon(1.4))):
        open(os.path.join(aqui,n+'.svg'),'w',encoding='utf-8').write(svg('-256 -256 512 512',c)+'\n')
