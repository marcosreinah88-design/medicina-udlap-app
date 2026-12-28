from edificios import *
ESC={}
def esc(f):ESC[f.__name__]=f;return f
def bosquecolor(x,y,z,p,verde='#2f5230',verde2='#4b6b39',roca='#7d7466',e=300,lim=.33,w=.1):
    n=fbm(x/e,y/e+z/e,5);g=mezcla(verde,(verde2,sm(.4,.65,n)));r=mezcla(roca,('#5d564c',sm(.45,.7,fbm(x/e*2.2,z/e*4,4))));t=sm(lim-w,lim+w,p+(n-.5)*.3)[...,None];return g*(1-t)+r*t
def PINOS(n=3):return [pino(16,3.,semi=s) for s in range(1,n+1)]
def ARB(cols=('#35602c','#47702f','#2a5030'),**k):return [arbol(col=c,semi=j+1,**k) for j,c in enumerate(cols)]
@esc
def ags():  # Cerro del Muerto: un hombre acostado (cabeza, pecho, vientre y pies)
    nueva(H=9,fov=40,hz=.72,mob=(.66,.62),bruma=(9500,.6,900))
    m=monte([(-.2,.70),(.12,.69),(.25,.655),(.33,.58),(.36,.46),(.38,.375),(.395,.395),(.41,.365),(.43,.345),(.45,.385),(.475,.47),(.50,.46),(.54,.30),(.585,.20),(.63,.175),(.67,.22),(.71,.29),(.75,.335),(.80,.40),(.85,.455),(.89,.47),(.915,.38),(.93,.335),(.945,.36),(.965,.50),(1.02,.63),(1.2,.69)],6500,1500,.42,420,suave=.006)
    q=monte([(-.3,.66),(.05,.63),(.2,.655),(.35,.69),(.7,.71),(1.3,.70)],10500,1500,.3,700,semi=4)
    def f(x,y):return np.maximum(m(x,y),q(x,y))+1.2*fbm(x/30,y/30,4)+9*(fbm(x/420+2,y/420,3)-.45)*sm(60,600,y)
    def c(x,y,z,p):
        far=sm(2600,4300,y)[...,None];n=fbm(x/5,y/5,4);b=mezcla('#a58a52',('#7c6a3c',sm(.4,.7,n)),('#5f6b36',sm(.5,.68,fbm(x/70,y/70,4))));return b*(1-far)+bosquecolor(x,y,z,p,'#5b6a3c','#7d7a48','#8d7a62',260,.2)*far
    terreno(f,11,12500,c)
    A_=[arbol(6,3.3,1500,c_,.24,8,'#4a3a2c',j,aplana=.5) for j,c_ in enumerate(('#4a6231','#5c6c38'))]
    esparce(A_,siembra(900,55,900,peso=lambda x,y,z,p:sm(.42,.62,fbm(x/80+4,y/80,3))),.95);esparce(A_,siembra(3600,900,3600,peso=lambda x,y,z,p:sm(.42,.6,fbm(x/300+4,y/300,3))),1.15)
    for u,y,e in ((.56,46,1.),(.90,62,1.15),(.08,60,1.1),(.33,85,1.)):x=X(u,y);esparce(A_[:1],[(x,y,f(np.array([x]),np.array([y]))[0])],e)
    esparce([nopal(s,'#5f7d45',22) for s in (1,2,3,4)],siembra(330,17,230,peso=lambda x,y,z,p:sm(.38,.6,fbm(x/20,y/20,3))),2.3)
    esparce([zacate(60,.6,'#c4a55c',.5,s) for s in (1,2)],siembra(12000,12,230),1.1);esparce([agave(1.,34,'#7d9484',1,.07)],siembra(110,15,120),1.1)
@esc
def nl():  # Cerro de la Silla sobre las luces de Monterrey
    nueva(H=120,fov=44,hz=.74,mob=(.70,.58),bruma=(11500,.6,700))
    m=monte([(-.2,.71),(.2,.69),(.33,.64),(.43,.53),(.50,.41),(.545,.28),(.572,.17),(.59,.095),(.603,.115),(.618,.075),(.635,.13),(.655,.265),(.685,.315),(.715,.33),(.745,.30),(.77,.21),(.79,.13),(.805,.10),(.825,.17),(.85,.29),(.875,.285),(.90,.33),(.95,.43),(1.02,.53),(1.1,.62),(1.25,.7)],7200,1700,.5,430,suave=.004,potencia=1.05)
    q=monte([(-.3,.60),(-.05,.555),(.06,.60),(.15,.57),(.25,.62),(.38,.69),(.6,.73),(1.3,.73)],13000,1800,.45,600,semi=3)
    f=lambda x,y:np.maximum(m(x,y),q(x,y))+14*(fbm(x/500,y/500,4)-.45)
    terreno(f,140,16000,lambda x,y,z,p:bosquecolor(x,y,z,p,'#2f4f2c','#4d6636','#a39783',330,.40,.13),rel=.6)
    P=siembra(8200,330,4600,peso=lambda x,y,z,p:sm(.30,.5,fbm(x/700+3,y/700,3))*(z<70));P=P[P[:,1]>330]
    pueblo(P,['#b9ab95','#a8977d','#c4bcae','#96856f','#b08f70','#aeb0ac'],0,1.7,pisos=(1,2,2,3),luz=.4,var=.4)
    def edif(w,d,h,c,s):
        r=np.random.default_rng(s);n=int(h/3.6);k=int(w/3.2);a=[];b=[];l=[]
        for i in range(n):
            for j in range(k):
                x=-w/2+w*(j+.5)/k;(a if r.random()<.22 else b).append(cuadro(x,i*3.6+.9,2.1,1.7,-d/2,.05))
            for j in range(int(d/3.2)):
                y=-d/2+d*(j+.5)/int(d/3.2)
                for sx in (-1,1):l.append((np.array([(sx*(w/2+.05),y-1.2*sx,i*3.6+.9),(sx*(w/2+.05),y+1.2*sx,i*3.6+.9),(sx*(w/2+.05),y+1.2*sx,i*3.6+3),(sx*(w/2+.05),y-1.2*sx,i*3.6+3)]),np.array([(0,1,2,3)])))
        return multi([[caja(-w/2,w/2,-d/2,d/2,-10,h),caja(-w*.3,w*.3,-d*.3,d*.3,h,h+5)],a,b+l],[mat('ed'+c,c,.8,.05,8),vidrio(1),vidrio(0)],'ed')
    T=[edif(22,20,48,'#cfd2cf',1),edif(26,22,75,'#b9b2a4',2),edif(20,20,105,'#9fb0b5',3),edif(30,18,36,'#d9c9ac',4)]
    esparce(T,siembra(95,1500,3300,peso=lambda x,y,z,p:np.exp(-((x/y-.02)/.12)**2)+.15*(np.abs(x/y)<.4)),1.,0.)
    esparce(ARB(alto=9,copa=4,hojas=700,tam=.6),siembra(5200,260,4600,peso=lambda x,y,z,p:.8),1.3)
@esc
def qro():  # Peña de Bernal y su pueblo
    nueva(H=26,fov=42,hz=.73,mob=(.70,.55),bruma=(5600,.55,500))
    m=monte([(-.2,.73),(.36,.715),(.45,.66),(.52,.60),(.565,.52),(.60,.39),(.632,.27),(.655,.15),(.68,.085),(.705,.06),(.728,.09),(.752,.18),(.785,.32),(.82,.45),(.865,.56),(.93,.63),(1.02,.68),(1.2,.72)],2300,560,.10,240,suave=.008,potencia=1.5)
    q=monte([(-.3,.67),(-.02,.63),(.12,.665),(.22,.64),(.36,.69),(.6,.70),(.9,.69),(1.05,.66),(1.3,.67)],7000,1500,.35,500,semi=2)
    def f(x,y):
        h=m(x,y);g=fbm(x/38+2,y/160,5,True);k=sm(110,240,h);return np.maximum(h+k*(26*(g-.6)+7*(fbm(x/14,y/40+h/40,4,True)-.6)),q(x,y))+6*(fbm(x/160,y/160,4)-.45)
    def c(x,y,z,p):
        n=fbm(x/20,z/60,5);b=bosquecolor(x,y,z,p,'#5a6b38','#847f4a','#a58d6e',90,.42);r=mezcla('#c79f7c',('#8f6d56',sm(.45,.62,n)),('#dcc0a0',sm(.55,.72,fbm(x/9+5,z/90,4))*.7),('#5f6b3a',sm(.62,.7,fbm(x/30,y/30+z/22,4))*sm(.6,.4,p)));t=(sm(115,190,z+30*(fbm(x/60,y/60,4)-.5))*(y<3200))[...,None];return b*(1-t)+r*t
    terreno(f,30,9000,c,rel=.7)
    P=siembra(1500,95,900,peso=lambda x,y,z,p:sm(1.0,.4,np.abs((x/y-.02)/.42))*(z<40));keep=[];
    for a in P[np.argsort(P[:,1])]:
        if all((abs(a[0]-b[0])>8.5) or (abs(a[1]-b[1])>9) for b in keep[-260:]):keep.append(a)
    keep=np.array(keep);x0,y0=X(.60,330),330;keep=keep[~((abs(keep[:,0]-x0)<15)&(abs(keep[:,1]-y0)<34))]
    pueblo(keep,['#d98c3f','#c65b3a','#e7c987','#b8452f','#e9dcc0','#d9a24a','#cf7a52','#efe6d2'],0,1.,'mixto',luz=.45)
    o=iglesia('#d9a35a','#b5502e',(12,30,10),1,(13,6,5),5,4.6,True);o.location=(x0,y0,f(np.array([x0]),np.array([y0]))[0]);o.rotation_euler=(0,0,-.25)
    esparce(ARB(alto=9,copa=3.4),siembra(620,45,900,peso=lambda x,y,z,p:.7*(z<60)),1.);esparce(ARB(alto=7,copa=3.4,hojas=500,tam=.5),siembra(5200,850,2300,peso=lambda x,y,z,p:sm(.45,.6,fbm(x/150,y/150,3))*(z<170)),1.)
    esparce([nopal(s,n=20) for s in (1,2,3)],siembra(260,32,95),2.2);esparce([mata(1.1,260,'#6d7a42',.15,s) for s in (1,2)],siembra(1500,31,160),1.3)
@esc
def tlax():  # La Malinche sobre los campos de maíz
    nueva(H=5.2,fov=46,hz=.70,mob=(.68,.60),bruma=(12500,.6,900))
    m=monte([(-.25,.69),(.02,.675),(.18,.63),(.33,.545),(.44,.435),(.52,.33),(.575,.235),(.605,.17),(.625,.125),(.642,.075),(.655,.065),(.668,.105),(.683,.135),(.70,.12),(.715,.16),(.74,.22),(.79,.335),(.86,.45),(.94,.54),(1.05,.62),(1.25,.68)],9500,3300,.50,560,suave=.0035,potencia=1.02)
    f=lambda x,y:m(x,y)+20*(fbm(x/900,y/900,4)-.45)*sm(150,1500,y)-1
    def c(x,y,z,p):
        n=fbm(x/500,y/500+z/300,5);top=Z(.12,9500);b=mezcla('#8a7a48',('#6d7a3c',sm(.45,.6,fbm(x/160,y/260,3))),('#a08a55',sm(.55,.66,fbm(x/110+8,y/180,3))));v=mezcla('#26452d',('#3a5a34',sm(.4,.65,n)));r=mezcla('#8b8071',('#665d55',sm(.45,.65,fbm(x/160,z/260,5))),('#a2946f',sm(.35,.2,p)*.6))
        a=sm(.13,.24,z/top+(n-.5)*.10)[...,None];d=sm(.64,.76,z/top+(n-.5)*.30)[...,None];o=(b*(1-a)+v*a)*(1-d)+r*d;s=(sm(.93,.99,z/top+(fbm(x/120,y/120,4)-.5)*.16)*sm(.6,.35,p)*.8)[...,None];return o*(1-s)+np.array(C('#eef2f4'))*s
    terreno(f,5,14500,c)
    # milpa en surcos
    def maiz(s):
        r=np.random.default_rng(s);h=2.3;V=[];n=0;pa=[tubo([(0,0,-.1),(0,0,h)],[.022,.012],5)]
        for j in range(11):
            a=j*np.pi+r.uniform(-.5,.5);z=.25+j*.18;L_=.75*r.uniform(.8,1.1);q=np.linspace(0,1,6);w=.05*np.sin(np.pi*np.clip(q*.9+.1,0,1));P=np.c_[np.cos(a)*q*L_*.8,np.sin(a)*q*L_*.8,z+L_*(q*.75-1.05*q**2.3)];l=np.array([-np.sin(a),np.cos(a),0]);v=np.stack([P-l*w[:,None],P+l*w[:,None]],1).reshape(-1,3);pa.append((v,np.array([(2*i,2*i+1,2*i+3,2*i+2) for i in range(5)])))
        for j in range(6):a=j*1.05;pa.append(tubo([(0,0,h),(np.cos(a)*.05,np.sin(a)*.05,h+.16),(np.cos(a)*.13,np.sin(a)*.13,h+.26)],[.008,.008,.006],4))
        return pon(pa,mat('maiz','#7f9440',.6,0,1,0,trans=.35,azar=.28),False,nom='maiz',liga=False)
    M_=[maiz(s) for s in (1,2,3)];P=[]
    for k in range(-90,140):
        y=np.arange(8.5,150,.42 if True else 1);x=k*.95+rng.normal(0,.05,len(y));P.append(np.c_[x,y+rng.uniform(0,.3,len(y)),0*y])
    P=np.concatenate(P);u=P[:,0]/(P[:,1]*2*kit.E.t)+.5;P=P[(u>-.08)&(u<1.08)&(rng.random(len(P))<np.clip(26/P[:,1]**.55,.25,1)*.8)];P[:,2]=f(P[:,0],P[:,1]);esparce(M_,P,kit.rng.uniform(.85,1.12,len(P)))
    x,y=X(.415,300),300;o=iglesia('#ead9b4','#c8643a',(12,30,11),2,(12,6,5),4.6,4.8,True);o.location=(x,y,f(np.array([x]),np.array([y]))[0]);o.rotation_euler=(0,0,.35)
    pueblo(siembra(130,340,800,peso=lambda x,y,z,p:np.exp(-((x/y+.085)/.07)**2)),['#e6d3ad','#c9764a','#efe6d2','#d9a45c'],0,1.,'mixto',(1,1,2),var=.4)
    esparce(ARB(alto=11,copa=4,hojas=900,tam=.5),siembra(900,190,2600,peso=lambda x,y,z,p:sm(.45,.62,fbm(x/200,y/200,3))),1.1)
    esparce([pino(18,4,hojas) if 0 else pino(18,3.6,'#27482f',1200,s) for s in (1,2)],siembra(9000,2600,5200,peso=lambda x,y,z,p:sm(.4,.55,fbm(x/500,y/500,3))),1.2)
@esc
def col():  # Volcán de Colima con palmeras; el Nevado atrás
    nueva(H=6,fov=46,hz=.72,mob=(.66,.56),bruma=(12500,.6,900))
    m=monte([(-.2,.70),(.18,.68),(.33,.62),(.43,.52),(.505,.40),(.56,.285),(.60,.165),(.622,.10),(.637,.075),(.665,.078),(.68,.105),(.70,.16),(.735,.27),(.79,.39),(.86,.51),(.95,.60),(1.08,.67),(1.3,.71)],8200,2700,.36,420,suave=.005,potencia=1.05)
    q=monte([(-.2,.66),(.0,.60),(.13,.52),(.22,.43),(.285,.345),(.325,.30),(.35,.315),(.375,.285),(.40,.33),(.45,.40),(.53,.47),(.62,.55),(.8,.65),(1.2,.7)],13000,3200,.5,600,semi=5,suave=.004)
    f=lambda x,y:np.maximum(m(x,y),q(x,y))+16*(fbm(x/900,y/900,4)-.45)*sm(150,1500,y)-1
    def c(x,y,z,p):
        n=fbm(x/420,y/420+z/260,5);top=Z(.115,8200);b=mezcla('#6f8a3a',('#4c7434',sm(.45,.6,fbm(x/90,y/120,3))));v=mezcla('#2d5a30',('#477038',sm(.4,.65,n)));r=mezcla('#7a6d66',('#56494a',sm(.42,.62,fbm(x/110,z/600,5))),('#97826f',sm(.6,.75,fbm(x/70+3,z/500,4))));e=z/np.where(y>10300,Z(.30,13000),top);a=sm(.02,.09,e)[...,None];d=sm(.42,.60,e+(n-.5)*.34)[...,None];return (b*(1-a)+v*a)*(1-d)+r*d
    terreno(f,6,18500,c)
    P=[palma(12,24,3.9,semi=s,curva=c_) for s,c_ in ((1,1.4),(2,.7),(3,2.))]
    for u,y,e,k in ((.44,52,1.0,0),(.485,66,.95,1),(.885,50,1.0,2),(.935,60,1.08,1),(.985,54,.95,0),(.05,60,.8,1),(.12,85,.95,0),(.82,95,.85,1)):x=X(u,y);esparce([P[k]],[(x,y,f(np.array([x]),np.array([y]))[0]-.2)],e)
    esparce(P,siembra(420,110,900,peso=lambda x,y,z,p:sm(.42,.6,fbm(x/120,y/120,3))),kit.rng.uniform(.75,1.05))
    esparce(ARB(alto=11,copa=5,hojas=1100,tam=.55),siembra(3800,150,2600,peso=lambda x,y,z,p:sm(.38,.58,fbm(x/160+5,y/160,3))),1.)
    esparce([mata(1.,320,'#4f7a33',.16,s) for s in (1,2,3)],siembra(3200,9,170,peso=lambda x,y,z,p:sm(.35,.6,fbm(x/14,y/14,3))),1.2);esparce([zacate(60,.8,'#8d9a48',.5,s) for s in (1,2)],siembra(9000,8,120),1.1)
@esc
def jal():  # campos de agave y volcán de Tequila
    nueva(H=4.6,fov=48,hz=.68,mob=(.68,.58),bruma=(11000,.6,800))
    m=monte([(-.2,.67),(.12,.655),(.28,.60),(.40,.505),(.49,.395),(.55,.31),(.59,.235),(.615,.215),(.632,.19),(.64,.10),(.648,.075),(.656,.11),(.665,.20),(.685,.245),(.72,.285),(.78,.37),(.86,.48),(.96,.575),(1.1,.64),(1.3,.67)],8200,2600,.42,480,suave=.0025,potencia=1.05)
    q=monte([(-.3,.60),(-.05,.585),(.08,.61),(.2,.60),(.35,.65),(.7,.66),(1.,.62),(1.3,.6)],14000,2500,.35,800,semi=2)
    f=lambda x,y:np.maximum(m(x,y),q(x,y))+26*(fbm(x/900+2,y/900,4)-.45)*sm(120,1500,y)-1
    def c(x,y,z,p):
        far=sm(900,2600,y)[...,None];s=mezcla('#a5583a',('#7e4230',sm(.4,.65,fbm(x/2.5,y/2.5,4))),('#8d8a52',sm(.6,.72,fbm(x/9,y/9,3))*.6));k=mezcla('#7d8a5c',('#5f8a80',sm(.45,.55,fbm(x/260,y/420,3))),('#a06a48',sm(.56,.64,fbm(x/200+7,y/330,3))));k=k*(1-sm(3300,4600,y)[...,None])+bosquecolor(x,y,z,p,'#31552f','#4e6e39','#83776a',420,.5)*sm(3300,4600,y)[...,None];return s*(1-far)+k*far
    terreno(f,4.6,18000,c)
    A_=[agave(1.18,64,'#5f97a3',s,.062) for s in (1,2,3)];P=[]
    for k in range(-70,110):
        y=np.arange(6.5,430,1.55);x=k*2.9+(y-6)*-.16;P.append(np.c_[x+rng.normal(0,.06,len(y)),y+rng.normal(0,.08,len(y)),0*y])
    P=np.concatenate(P);u=P[:,0]/(P[:,1]*2*kit.E.t)+.5;P=P[(u>-.1)&(u<1.1)];P[:,2]=f(P[:,0],P[:,1]);esparce(A_,P,kit.rng.uniform(.82,1.12,len(P)))
    esparce(ARB(alto=9,copa=4.2,hojas=1100,tam=.45),siembra(1500,430,3000,peso=lambda x,y,z,p:sm(.48,.62,fbm(x/240,y/240,3))),1.2)
    # jimador
    x,y=X(.555,17),17;o=persona(1.75,'#efe8da','#7a6a50',True,True);o.location=(x,y,f(np.array([x]),np.array([y]))[0]);o.rotation_euler=(0,0,.6);z=o.location.z;pon(tubo([(x-.35,y-.45,z+.45),(x+.25,y-.1,z+1.45)],.022),mat('palo','#6a4a30'));
@esc
def coah():  # dunas de yeso y poza de Cuatro Ciénegas
    nueva(H=11,fov=46,hz=.50,mob=(.70,.56),bruma=(9000,.55,600))
    m=monte([(-.2,.42),(.0,.36),(.1,.39),(.2,.34),(.32,.38),(.42,.32),(.5,.25),(.57,.16),(.62,.115),(.66,.145),(.70,.09),(.745,.05),(.79,.10),(.83,.08),(.88,.17),(.95,.22),(1.02,.19),(1.2,.28)],6800,1500,.6,430,suave=.004,potencia=1.15)
    cx,cy=X(.64,122),122
    def poza(x,y):return np.hypot((x-cx)/40,(y-cy)/30)+.30*(fbm(x/9,y/9,3)-.5)
    def duna(x,y,L,s):   # cresta asimétrica: sube suave y cae de golpe
        q=(x*.55+y*.83)/L+.9*fbm(x/L/1.6+s,y/L/1.6,3);w=q-np.floor(q);k=ruido(np.floor(q)*3.7+s,(x*.83-y*.55)/L*.7);return np.where(w<.74,(w/.74)**1.6,(1-(w-.74)/.26)**1.2)*(.35+k)
    def f(x,y):
        d=11*duna(x,y,95,2)*sm(120,260,y)+4*duna(x,y,44,7)*sm(1500,300,y);d=d*sm(2600,900,y);p=poza(x,y);d=d*sm(1.0,1.9,p)-1.6*sm(1.12,.6,p)
        return m(x,y)+d+.045*np.sin((x*.8+y*2.1+8*fbm(x/6,y/6,2))*2.2)*sm(140,30,y)*sm(1.1,1.4,p)
    def c(x,y,z,p):
        far=sm(1500,2600,y)[...,None];b=mezcla('#b9b3a6',('#93887a',sm(.45,.7,fbm(x/30,y/30,4))*.6));pp=poza(x,y);w=sm(1.25,1.0,pp)[...,None];b=b*(1-w)+np.array(C('#8f8460'))*w;s=mezcla('#8d7a69',('#6a5a52',sm(.45,.62,fbm(x/260,z/90,5))),('#6e7350',sm(.4,.15,p)*.6));return b*(1-far)+s*far
    terreno(f,15,10500,c,rel=.25,var=.06)
    rejilla(*np.meshgrid(np.linspace(cx-60,cx+60,3),np.linspace(cy-46,cy+46,3)),np.full((3,3),-.3),agua(col='#0a8d98',ola=.9,fuerza=.1,rug=.03))
    esparce([zacate(90,1.2,'#8f8a4c',.32,s) for s in (1,2,3)],siembra(9000,70,175,peso=lambda x,y,z,p:sm(1.02,1.06,poza(x,y))*sm(1.25,1.10,poza(x,y))*.5),kit.rng.uniform(1.2,1.9))
    def yuca(s):
        r=np.random.default_rng(s);h=r.uniform(1.6,2.8);pa=[tubo([(0,0,-.3),(.1,0,h*.5),(0,0,h)],[.17,.15,.13],8)];V=[]
        for j in range(170):a=j*2.4;e=r.uniform(-.5,1.45);d=np.array([np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e)]);l=np.array([-np.sin(a),np.cos(a),0])*.026;b=np.array([0,0,h]);V+=[b-l,b+l,b+d*.85]
        V=np.array(V);v,f=junta([(V,np.arange(510).reshape(-1,3))]+pa);return malla(v,f,[mat('yuca','#6f8050',.6,0,trans=.2,azar=.2),mat('troncop','#7a6a55',.9,.25,.25,.4)],None,False,'yuca',False,np.r_[np.zeros(170),np.ones(len(f[1]))])
    Y=[yuca(s) for s in (1,2,3)]
    for u,y,e,k in ((.93,86,2.6,0),(.965,110,2.4,1),(.36,105,2.5,2),(.08,90,2.7,1),(.86,170,2.6,0),(.16,130,2.4,0)):x=X(u,y);esparce([Y[k]],[(x,y,f(np.array([x]),np.array([y]))[0])],e)
    esparce(Y,siembra(260,150,1400,peso=lambda x,y,z,p:(poza(x,y)>1.5)*.6),2.4);esparce([mata(.9,260,'#7c8450',.13,s) for s in (1,2)],siembra(2600,60,1300,peso=lambda x,y,z,p:sm(.5,.62,fbm(x/50,y/50,3))*(poza(x,y)>1.4)),1.7)
