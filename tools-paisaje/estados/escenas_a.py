from kit import *
import kit
ESC={}
def esc(f):ESC[f.__name__]=f;return f
VERDE='#2c4f2a'
@esc
def son():
    nueva(H=3.6,fov=42,hz=.66,mob=(.7,.54),bruma=(6500,.62,500))
    def f(x,y):
        s=sm(2600,5200,y)*(1-sm(6500,8200,y));u=x/y
        r=fbm(x/900+3,y/900+1,6,True);sierra=s*(330+520*np.exp(-((u-.17)/.16)**2)+260*np.exp(-((u+.28)/.12)**2))*(r*1.5-.35)
        return .8*fbm(x/14,y/14,4)+2.2*fbm(x/90+4,y/90,3)*sm(20,120,y)+np.maximum(sierra,0)-1
    def c(x,y,z,p):
        n=fbm(x/3,y/3,4);far=sm(1800,2600,y);b=mezcla('#b98a5a',('#8f6b42',sm(.4,.7,n)),('#7b7a48',sm(.55,.75,fbm(x/40,y/40,4))*.6))
        r=mezcla('#8a5a44',('#6a4a3c',sm(.45,.6,fbm(x/300,y/300+z/60,4))),('#5d6340',sm(.35,.1,p)*.5));return b*(1-far[...,None])+r*far[...,None]
    terreno(f,7,9000,c,1100,1500)
    S=[sahuaro(9,b,s) for b,s in ((3,1),(2,2),(4,3),(0,4),(1,5))]
    # los de enfrente, puestos a mano
    P=[(.60,43,1.0,0),(.785,58,1.1,2),(.90,36,.80,1),(.47,95,1.0,0),(.69,120,1.05,2),(.30,140,.95,1),(.985,75,1.0,0),(.12,110,.9,3),(.845,150,1.,4)]
    for u,y,e,k in P:x=X(u,y);esparce([S[k]],[(x,y,f(np.array([x]),np.array([y]))[0])],e,rng.uniform(-.35,.35))
    esparce(S,siembra(700,170,1500,peso=lambda x,y,z,p:.5),rng.uniform(.6,1.05,2000)[:1] if 0 else .85)
    esparce([mata(.8,260,'#66703f',.11,s) for s in (1,2,3)],siembra(5200,14,900,peso=lambda x,y,z,p:sm(.42,.6,fbm(x/12,y/12,3))),1.3)
    esparce([nopal(s) for s in (1,2,3)],siembra(260,16,200),1.5)
    esparce([zacate(50,.5,'#c2a45e',.5,s) for s in (1,2)],siembra(9000,9,160,peso=lambda x,y,z,p:sm(.4,.6,fbm(x/6+9,y/6,3))),1.)
    esparce([agave(.7,30,'#7c8f62',1,.05)],siembra(160,14,120),1.)
