from edificios import *
from escenas_b import bosquecolor,ARB
from escenas_c import en,mar,rocacol,barca,nieblam
ESC={}
def esc(f):ESC[f.__name__]=f;return f
def coloca(o,x,y,z,a=0,s=1):o.location=(x,y,z);o.rotation_euler=(0,0,a);o.scale=(s,s,s);return o
def lisa(z=0):return lambda x,y:np.zeros(np.shape(x))+z
def rejado(y0,y1,dx,dy,f,u0=-.12,u1=1.12,jit=.18):
    ys=np.arange(y0,y1,dy);P=[]
    for y in ys:
        xs=np.arange(X(u0,y),X(u1,y),dx)+kit.rng.uniform(0,dx);P.append(np.c_[xs+kit.rng.normal(0,dx*jit*.5,len(xs)),y+kit.rng.normal(0,dy*jit,len(xs))])
    P=np.concatenate(P);return np.c_[P,f(P[:,0],P[:,1])]
PIED=lambda:mat('piedra','#b3a68a',.93,.26,1.3,.5)
@esc
def bc():  # Observatorio de San Pedro Mártir
    nueva(H=60,fov=44,hz=.55,mob=(.69,.56),bruma=(9000,.7,900))
    m=monte([(-.3,.80),(.0,.75),(.15,.70),(.28,.68),(.38,.62),(.47,.54),(.55,.46),(.62,.405),(.68,.375),(.74,.375),(.80,.41),(.86,.44),(.92,.42),(1.0,.46),(1.3,.5)],520,260,.30,120,-90,1.6,.014,1,sube=1.02)
    q=monte([(-.3,.42),(-.1,.39),(.04,.41),(.16,.36),(.27,.39),(.38,.43),(.5,.46),(.7,.48),(1.,.44),(1.3,.42)],7000,1600,.5,560,-400,semi=3)
    def f(x,y):h=m(x,y)-90;h=h+9*(fbm(x/42,y/42,5,True)-.6)*sm(-60,0,h)+3*(fbm(x/9,y/9,4,True)-.6);return np.maximum(h,q(x,y)-400)
    terreno(f,60,11000,lambda x,y,z,p:bosquecolor(x,y,z,p,'#5a5f3c','#7a7050','#b3a08a',60,.30,.12),1200,1500,rel=.8,esc=6)
    w=mat('domo','#eceae4',.45,.04,4);g=mat('domog','#b9bdbd',.5,.04,3);hu=mat('hueco','#20242a',.6)
    def domo(u,y,r,alto,a):
        x=X(u,y);z=en(f,x,y)-2;p=(x,y,z);pon([torno([(r*.93,-4),(r*.93,alto),(r*1.04,alto),(r*1.04,alto+r*.12)],40,p)],g,True);v,q_=torno([(r*np.cos(t)*1.0,alto+r*.12+r*np.sin(t)) for t in np.linspace(0,1.555,18)],40,p);pon([(v,q_)],w,True)
        # rendija abierta
        t=np.linspace(.25,1.75,18);V=[]
        for s in (-.17,.17):V.append(np.c_[r*1.012*np.cos(t),np.full(18,s*r),alto+r*.12+r*1.012*np.sin(t)])
        V=np.concatenate(V);V=gira(V,a)+[x,y,z];F=np.array([(i,i+1,i+19,i+18) for i in range(17)]);malla(V,F,hu,None,False)
        for s in (-.2,.2):pon(tubo(gira(np.c_[r*1.02*np.cos(t),np.full(18,s*r),alto+r*.12+r*1.02*np.sin(t)],a)+[x,y,z],r*.03,6),g,True)
        pon([cuadro(0,1,2,3,-r*.95,.05),cuadro(-r*.5,alto*.5,1.6,1.6,-r*.84)],vidrio(1)).location=p
    domo(.705,512,15,17,-1.9);domo(.60,470,7,6,-1.2);domo(.815,500,8.5,7,-2.0);domo(.50,440,4.5,3,-1.6)
    x=X(.655,480);z=en(f,x,480);pon([caja(x-11,x+9,476,486,z-6,z+5),caja(x-11.5,x+9.5,475.5,486.5,z+5,z+5.6)],mat('muro','#cfc6b4',.9,.08));pon([cuadro(x+k,z+1.4,2,1.8,476,.05) for k in (-8,-4,0,4)],vidrio(1))
    PI=[pino(19,4,'#2c5238',2600,s) for s in (1,2,3)]
    dom=[(X(u,y),y,r) for u,y,r in ((.705,512,24),(.60,470,14),(.815,500,16),(.50,440,10),(.655,480,14))]
    lib=lambda x,y:np.min([np.hypot(x-a,(y-b)*np.where(y<b,.35,1))/r for a,b,r in dom],0)>1
    esparce(PI,siembra(3400,110,760,peso=lambda x,y,z,p:sm(1.2,.6,p)*lib(x,y)*sm(.36,.56,fbm(x/50,y/50,3))),kit.rng.uniform(.55,1.05))
    def pie(s):
        o=implicita(lambda x,y,z:np.sqrt(x*x+y*y*1.2+z*z*1.6)-1+.8*(fbm3(x*1.1+s,y*1.1,z*1.1,4,True)-.6),((-1.7,1.7),)*3,.12,mat('granito','#b9a994',.9,.22,1.2,.5),None,True,'p');bpy.context.scene.collection.objects.unlink(o);return o
    esparce([pie(s) for s in (1,5,9)],siembra(900,80,620,peso=lambda x,y,z,p:lib(x,y)*sm(.45,.62,fbm(x/40+8,y/40,3))),kit.rng.uniform(1.,4.4))
@esc
def cam():  # Calakmul entre la selva
    nueva(H=27,fov=42,hz=.55,mob=(.69,.56),bruma=(1500,.6,160))
    f=lisa(0);kit.E.f=f;terreno(f,20,9000,lambda x,y,z,p:mezcla('#2e4a26',('#3d5a2c',fbm(x/30,y/30,3))),120,200)
    x0,y0=X(.70,235),235;P=[];lad=lambda z:62-z*.93
    niv=[(0,11,60,52),(11,20,50,43),(20,29,40,34),(29,36,30,26),(36,42,21,18)]
    for a,b,w,w2 in niv:
        P+= [caja(-w,w,-w*.8,w*.8,a,(a+b)/2,1.1),caja(-w+1.6,w-1.6,-w*.8+1.6,w*.8-1.6,(a+b)/2,b,1.1),caja(-w-.2,w+.2,-w*.8-.2,w*.8+.2,(a+b)/2-.5,(a+b)/2),caja(-w+1.4,w-1.4,-w*.8+1.4,w*.8-1.4,b-.5,b)]
    P+=[caja(-14,14,-12,12,42,46.5,.8),caja(-10,10,-8,8,46.5,52,.7)]+escalera(17,42.4,44,-60,46,0,0,2.4)+escalera(8,4.5,4,-16,7,42)
    for s in (-1,1):P+=[caja(s*36-7,s*36+7,-44,-30,11,18,.8),caja(s*36-5,s*36+5,-42,-32,18,22,.5)]
    m=mat('piedra','#a89c82',.94,.34,2.6,1.);coloca(pon(P,m),x0,y0,-1,.16);coloca(pon([cuadro(k,47,1.7,3,-7.9,.1) for k in (-5,0,5)],mat('hueco','#1b1915')),x0,y0,-1,.16)
    x1,y1=X(.17,620),620;P=[caja(-w,w,-w,w,a,b,1.2) for a,b,w in ((0,12,40),(12,22,32),(22,31,24),(31,39,17),(39,45,11))]+escalera(12,45,34,-46,40);coloca(pon(P,m),x1,y1,0,-.35)
    # matas que crecen en los cuerpos
    N=1500;k=kit.rng.integers(0,5,N);z=np.array([q[1] for q in niv])[k];w=np.array([q[2] for q in niv])[k];xx=kit.rng.uniform(-1,1,N)*w;yy=-w*.8+kit.rng.uniform(.4,5,N)*1.;ok=np.abs(xx)>12;Q=gira(np.c_[xx,yy,z-1.2],.16)+[x0,y0,0];esparce([mata(1.3,300,'#4d6d30',.2,s) for s in (1,2,3)],Q[ok],kit.rng.uniform(.5,1.7,ok.sum()))
    A_=ARB(('#2f5a29','#3f6c2d','#264d28','#54752f'),alto=19,copa=7,hojas=3000,tam=.62,bolas=12);lib=lambda x,y:~((np.abs((x-x0)+.16*(y-y0))<66)&(y>y0-62)&(y<y0+60))&~((np.abs(x-x1)<44)&(np.abs(y-y1)<48))
    AC=ARB(('#2f5a29','#3f6c2d','#264d28','#54752f'),alto=19,copa=7,hojas=11000,tam=.30,bolas=14);P=siembra(420,46,130,f,lambda x,y,z,p:.95);esparce(AC,P,kit.rng.uniform(.66,.9,len(P)));P=siembra(3600,130,420,f,lambda x,y,z,p:lib(x,y)*.95);esparce(A_,P,np.clip(kit.rng.uniform(.7,1.12,len(P)),0,1.1)*np.where(P[:,1]<90,.78,1))
    esparce(ARB(('#2f5a29','#3f6c2d','#264d28'),alto=19,copa=8,hojas=420,tam=1.7),siembra(26000,420,3200,f,lambda x,y,z,p:lib(x,y)*.9),kit.rng.uniform(.75,1.15))
    esparce([palma(17,18,3.4,semi=s) for s in (1,2)],siembra(160,60,400,f,lambda x,y,z,p:lib(x,y)*.6),kit.rng.uniform(.9,1.15))
@esc
def cdmx():  # Ángel de la Independencia y la ciudad
    nueva(H=5,fov=46,hz=.85,mob=(.655,.56),bruma=(3800,.72,260))
    f=lisa(0);kit.E.f=f;Y0=194;x0=X(.645,Y0);terreno(f,12,16000,lambda x,y,z,p:mezcla('#6f6c66',('#57554f',fbm(x/5,y/5,4))),160,300,rel=.2)
    ca=mat('cantera','#d8cdb6',.85,.10,2.,.2);oro=mat('oro','#e0a63a',.28,.05,1,0,metal=.9);br=mat('bronce','#4a4236',.5,.1,.6,0,metal=.5)
    pon([torno([(17,-1),(17,.25),(16.4,.25),(16.4,.5),(15.8,.5),(15.8,.75),(15.2,.75),(15.2,1.),(14.6,1.),(14.6,1.25),(14,1.25),(14,1.5)],72,(x0,Y0,0))],ca)
    P=[caja(-6,6,-6,6,1.5,3.2,.2),caja(-4.6,4.6,-4.6,4.6,3.2,8.4,.25),caja(-5,5,-5,5,8.2,8.8),caja(-2.6,2.6,-2.6,2.6,8.8,11,.3)]+[caja(a*6.4-1.5,a*6.4+1.5,b*6.4-1.5,b*6.4+1.5,1.5,4.4,.1) for a in (-1,1) for b in (-1,1)];coloca(pon(P,ca),x0,Y0,0,.35)
    a=np.linspace(0,2*np.pi,72,endpoint=False);v,q=torno([(1.75,11),(1.75,11.5),(1.45,11.9),(1.42,20),(1.3,33),(1.55,33.4),(1.95,34.6),(1.95,35.3),(1.2,35.4),(1.15,36.6),(.9,37.)],72,(0,0,0));r=1-.05*(np.arange(72)%4<2);v2=v.reshape(-1,72,3);v2[3:5,:,:2]*=r[None,:,None];pon([(v2.reshape(-1,3),q)],ca,True).location=(x0,Y0,0)
    for z in (15,20,25,30):pon([torno([(1.42,z),(1.6,z+.1),(1.6,z+.5),(1.42,z+.6)],40,(x0,Y0,0))],mat('oro'),True)
    # figuras de bronce sentadas en las esquinas
    for a_ in range(4):
        c,s=np.cos(a_*np.pi/2+.35+np.pi/4)*9.05,np.sin(a_*np.pi/2+.35+np.pi/4)*9.05;o=x0+c,Y0+s
        pon([tubo([(o[0],o[1],4.4),(o[0],o[1],5.4),(o[0],o[1],6.6),(o[0],o[1],7)],[1.,.7,.55,.2],10),torno([(.33*max(.02,np.cos(t)),7.3+.4*np.sin(t)) for t in np.linspace(-1.5,1.5,8)],12,(o[0],o[1],0)),tubo([(o[0],o[1],5.2),(o[0]+c*.08,o[1]+s*.08-.6,5.1),(o[0]+c*.1,o[1]+s*.1-.8,4.4)],.3,8)],br,True)
    # la Victoria alada
    S=1.32;z=37.;F_=[torno([(.95,0),(.8,.6),(.62,1.6),(.5,2.5),(.36,3.1),(.44,3.7),(.5,4.15),(.3,4.5),(.13,4.62)],20),torno([(.25*max(.02,np.cos(t)),4.95+.32*np.sin(t)) for t in np.linspace(-1.5,1.5,9)],14),tubo([(.4,0,4.25),(.75,-.1,4.9),(.95,-.15,5.75)],[.14,.11,.08],8),tubo([(-.4,0,4.2),(-.85,-.15,3.7),(-1.2,-.4,3.55)],[.14,.11,.08],8)]
    t=np.linspace(0,2*np.pi,17);F_.append(tubo(np.c_[1.0+.38*np.cos(t),0*t-.15,6.1+.38*np.sin(t)],.08,6));F_.append(tubo([(-1.2,-.4,3.55),(-1.25,-.42,2.9),(-1.15,-.42,2.3)],.06,6))
    for s in (-1,1):
        for k in range(13):
            q=k/12;b=np.array([s*(.2+.5*q),.38,4.1+.35*np.sin(q*2.)]);an=lerp(1.35,-.35,q);L_=lerp(3.1,1.25,q**.8);d=np.array([s*np.cos(an),.22,np.sin(an)]);p=[b+d*L_*g+np.array([s*.35*np.sin(g*3)*(1-q),0,0]) for g in (0,.3,.6,.85,1)];F_.append(tubo(p,[.07,.17,.19,.13,.03],8))
    o=pon(F_,oro,True);o.scale=(S,S,S);o.location=(x0,Y0,z);o.rotation_euler=(0,0,-.15)
    # rascacielos
    def torre_(u,y,w,d,h,c,rem=0,vid=True,luz=.27,s=1):
        x=X(u,y);r=np.random.default_rng(int(u*1000)+s);A_=[];B=[];n=int(h/3.9);k=max(3,int(w/3.4));kd=max(2,int(d/3.4));bl=r.random((n,k))<luz
        for i in range(n):
            for j in range(k):(A_ if bl[i,j] else B).append(cuadro(-w/2+w*(j+.5)/k,i*3.9+.7,w/k*.84,2.7,-d/2,.12))
            for j in range(kd):
                yy=-d/2+d*(j+.5)/kd
                for sx in (-1,1):(A_ if r.random()<luz else B).append((np.array([(sx*(w/2+.12),yy-d/kd*.42*sx,i*3.9+.7),(sx*(w/2+.12),yy+d/kd*.42*sx,i*3.9+.7),(sx*(w/2+.12),yy+d/kd*.42*sx,i*3.9+3.4),(sx*(w/2+.12),yy-d/kd*.42*sx,i*3.9+3.4)]),np.array([(0,1,2,3)])))
        G=[caja(-w/2,w/2,-d/2,d/2,0,h)]
        if rem==1:G+=[caja(-w*.36,w*.36,-d*.36,d*.36,h,h+9),tubo([(0,0,h),(0,0,h+34)],[.8,.2],6)]
        if rem==2:G+=[(np.array([(-w/2,-d/2,h),(w/2,-d/2,h),(w/2,d/2,h),(-w/2,d/2,h),(-w/2,-d/2,h+w*.55),(-w/2,d/2,h+w*.55)]),[np.array([(0,1,4),(3,5,2)]),np.array([(1,2,5,4),(0,4,5,3)])])]
        if rem==3:G+=[caja(-w*.4,w*.4,-d*.4,d*.4,h,h+14),caja(-w*.28,w*.28,-d*.28,d*.28,h+14,h+26),caja(-w*.15,w*.15,-d*.15,d*.15,h+26,h+36),tubo([(0,0,h+36),(0,0,h+76)],[1.2,.2],6)]
        if rem==0:G+=[caja(-w*.3,w*.3,-d*.3,d*.3,h,h+5)]
        coloca(multi([G,A_,B],[mat('t'+c,c,.45,.05,20),vidrio(1),mat('vt','#3d5a66',.12,0,1,0,esp=.8)],'torre',True),x,y,0,r.uniform(-.25,.25))
    for t_ in ((.735,980,44,40,206,'#8fa3a6',2),(.80,900,40,34,176,'#b7b2a4',0),(.865,820,46,36,186,'#7e9298',1),(.925,900,38,34,150,'#c4bba8',0),(.985,760,44,36,150,'#8c9aa0',2),(.565,1050,38,34,168,'#9aa9aa',1),(.51,980,40,34,120,'#c7bda8',0),(.455,1150,42,36,138,'#8597a0',2),(.395,1000,44,34,86,'#b3a996',0),(.33,1500,34,34,150,'#a9a59a',3),(.27,1100,50,36,74,'#a5a398',0),(.20,1300,46,40,92,'#8b9ca2',1),(.13,1150,50,38,62,'#c0b59f',0),(.06,1200,44,36,80,'#93a3a6',0),(.0,1100,50,40,70,'#b5ab98',1),(.69,1250,40,34,150,'#a6aeb0',0),(.76,700,34,30,96,'#cfc5b0',0),(.90,640,40,30,84,'#a89f8e',0),(.61,760,34,28,70,'#b9ae9a',0)):torre_(*t_)
    def bl(h,c,s):
        r=np.random.default_rng(s);w=r.uniform(16,28);a_=[];b=[]
        for i in range(int(h/3.5)):
            for j in range(int(w/3.3)):(a_ if r.random()<.3 else b).append(cuadro(-w/2+3.3*(j+.5),i*3.5+.8,2.1,1.7,-9,.08))
        return multi([[caja(-w/2,w/2,-9,9,0,h),caja(-3,3,-3,3,h,h+3)],a_,b],[mat('b'+c,c,.85,.1,6),vidrio(1),vidrio(0)],'bl')
    BL=[bl(h,c,s) for h,c,s in ((18,'#b8a78c',1),(28,'#c9bda6',2),(36,'#a89a86',3),(22,'#b98d72',4),(44,'#9ea6a4',5))];esparce(BL,siembra(900,360,3600,f,lambda x,y,z,p:.9),1.,0.)
    esparce(ARB(alto=13,copa=5.5,hojas=2600,tam=.42),np.r_[siembra(130,Y0+22,330,f,lambda x,y,z,p:.9),siembra(60,95,Y0+20,f,lambda x,y,z,p:(np.abs(x-x0)>30)*.8)],kit.rng.uniform(.75,1.05));esparce([palma(12,24,3,semi=s,curva=.4) for s in (1,2)],[(x0+k,Y0-j,0) for k,j in ((-27,4),(28,2),(-36,-6),(37,-8))],.9)
    esparce([mata(1.2,340,'#4e7a35',.16,s) for s in (1,2)],[(x0+18.6*np.cos(t),Y0+18.6*np.sin(t),0) for t in np.linspace(0,6.28,90)],.8);pon([torno([(.09,0),(.07,5.4),(.02,5.5)],8,(x0+k,Y0-12,0)) for k in (-24,-16,24,16)],br,True);pon([torno([(.42*max(.02,np.cos(t)),5.8+.42*np.sin(t)) for t in np.linspace(-1.5,1.5,8)],12,(x0+k,Y0-12,0)) for k in (-24,-16,24,16)],mat('farol','#ffd48a',.4,0,luz=7),True)
    m=monte([(-.3,.74),(-.05,.66),(.03,.585),(.075,.53),(.10,.53),(.14,.60),(.2,.655),(.25,.64),(.29,.60),(.33,.625),(.40,.70),(.6,.76),(1.3,.78)],30000,6000,.3,1500,semi=2);terreno(m,18000,42000,lambda x,y,z,p:mezcla('#5f6f6a',('#e8eef0',sm(.80,.95,z/Z(.53,30000)+.1*fbm(x/900,y/900,3)))),200,900,lin=True)
@esc
def gto():  # callejones y casas de colores
    nueva(H=46,fov=44,hz=.44,mob=(.67,.56),bruma=(2600,.5,300))
    def f(x,y):
        u=x/(2*kit.E.t*620)+.5;t=Z(np.interp(u,[-.3,.0,.15,.3,.45,.6,.72,.85,1.0,1.3],[.30,.25,.20,.24,.22,.13,.085,.10,.06,.1]),620);return t*sm(150,640,y+90*(fbm(x/200,y*0+3,3)-.5))**1.15+7*(fbm(x/60,y/60,4)-.5)-sm(700,1500,y)*60
    def c(x,y,z,p):return bosquecolor(x,y,z,p,'#6d6a40','#8a7a4c','#a4835f',40,.4)
    terreno(f,40,2600,c,700,1200,rel=.6,esc=5)
    xb,yb=X(.625,300),300;xu,yu=X(.86,400),400
    P=rejado(58,600,8.6,8.8,f);u=P[:,0]/(P[:,1]*2*kit.E.t)+.5;k=~((np.abs(P[:,0]-xb)<27)&(P[:,1]>yb-62)&(P[:,1]<yb+40))&~((np.abs(P[:,0]-xu)<32)&(np.abs(P[:,1]-yu)<32))&(P[:,2]<Z(.17,620)+20*kit.rng.normal(0,1,len(P)))&(kit.rng.random(len(P))<np.clip(1.06-P[:,1]/1500,.3,.97));P=P[k]
    pueblo(P,['#c2583a','#d9a84a','#4f8580','#b04a58','#e3d6b8','#c98a94','#6f88a8','#cf8244','#8a4a3c','#84a070','#dcbc72','#a8664a','#cfc6b0','#935f7c','#d9c9a0','#b87850'],0,1.,'mixto',(2,2,3,3),luz=.5,var=.16)
    coloca(iglesia('#e6ab35','#c8643a',(14,34,12),2,(13,6,5),5,5.6,True,'#f3dfae'),xb,yb,en(f,xb,yb)+2,-.22,1.75)
    # atrio de cantera con escalinata: sostiene la fachada en la ladera
    at=lambda G,m:coloca(pon(G,m,False),xb,yb,en(f,xb,yb)+2,-.22,1.75)
    at([caja(-14,14,-27,16,-30,.15),caja(-14,14,-27,-26.4,.15,1.1)]+[caja(k-.5,k+.5,-27.2,-26.2,.15,1.9) for k in np.arange(-14,14.1,4)],mat('atrio','#cbb898',.92,.16,3,.3))
    esparce(ARB(alto=7,copa=3.2,hojas=1300,tam=.3),np.array([(xb+c*1.75*np.cos(.22)+d*1.75*np.sin(.22),yb-c*1.75*np.sin(.22)+d*1.75*np.cos(.22),en(f,xb,yb)+2.2) for c,d in ((-12,-24),(-12,-20),(12,-24),(12,-20),(-8,-24.5),(8,-24.5))]),.85)
    # Universidad: cantera clara con almenas y escalinata
    z=en(f,xu,yu);G=[caja(-22,22,-8,8,-12,17),caja(-7,7,-9,8,17,22),caja(-3.4,3.4,-9.2,-4,22,25)]+[caja(k,k+1.1,-8.3,-7,17,18.8) for k in np.arange(-21.6,21,2.3) if abs(k)>7]+escalera(22,8,12,-21,16,-8);V=[cuadro(k,zz,1.5,2.6,-8,.1) for k in np.arange(-19,20,3.8) if abs(k)>5 for zz in (2,7,12)];o=multi([G,V[::2],V[1::2]],[mat('uni','#d9d6c4',.88,.08,3),vidrio(1),vidrio(0)],'uni',True);coloca(o,xu,yu,z+1,-.3,1.25)
    esparce(ARB(alto=8,copa=3.4,hojas=1300,tam=.32),siembra(4200,52,640,peso=lambda x,y,z,p:.5*(np.hypot(x-xb,y-yb+14)>40)*(np.hypot(x-xu,y-yu)>28)),kit.rng.uniform(.6,1.));esparce(ARB(alto=6,copa=3,hojas=400,tam=.5),siembra(2600,520,900,peso=lambda x,y,z,p:sm(.42,.6,fbm(x/70,y/70,3))),1.)
    xp=X(.735,640);pi=mat('pipila','#c98f78',.9,.12,3,.2);pon([(v*.62+[xp,640,en(f,xp,640)-2],g) for v,g in [caja(-9,9,-9,9,-6,6),torno([(5,6),(5,16),(4.2,24),(3.4,31),(2.6,33)],14),torno([(2.4*max(.02,np.cos(t)),36+2.8*np.sin(t)) for t in np.linspace(-1.5,1.5,10)],14),tubo([(3,0,30),(5.4,0,35),(5.6,0,42)],[1.7,1.4,1.1],9),tubo([(5.6,0,42),(5.7,0,47)],[.7,1.5],9)]],pi,False)
@esc
def mich():  # pescadores de Pátzcuaro y Janitzio
    nueva(H=5,fov=42,hz=.66,mob=(.665,.56),bruma=(4600,.68,300))
    Y0=760;m=monte([(-.3,.80),(.44,.80),(.47,.66),(.51,.60),(.56,.49),(.61,.385),(.65,.325),(.68,.305),(.71,.32),(.75,.38),(.80,.49),(.86,.60),(.90,.66),(.93,.80),(1.3,.80)],Y0,150,.14,90,-6,1.5,.012,1,sube=1.);q=monte([(-.3,.52),(-.1,.47),(.03,.50),(.13,.44),(.22,.38),(.29,.41),(.38,.50),(.5,.54),(.62,.56),(.75,.53),(.87,.46),(.96,.41),(1.06,.46),(1.3,.5)],6500,1500,.36,560,-6,semi=5)
    def f(x,y):return np.maximum(m(x,y),q(x,y))-6
    terreno(f,480,9000,lambda x,y,z,p:bosquecolor(x,y,z,p,'#48652f','#667a3c','#9a8468',90,.5),900,1400,rel=.6,esc=6)
    mar(0,5,9000,'#1b4d52',2.2,.22,.05,lambda x,y:sm(.62,.7,fbm(x/50,y/8,3))*.35,'#4a8f88')
    P=rejado(600,Y0+30,11,11,f);k=(P[:,2]>2)&(P[:,2]<Z(.345,Y0))&(kit.rng.random(len(P))<.86);pueblo(P[k],['#efe6d2','#e6d9bd','#d9b98a','#f2ece0','#c98f6a'],0,1.15,'teja',(1,2,2),luz=.6,var=.35);esparce(ARB(alto=9,copa=3.6,hojas=700,tam=.45),siembra(5200,560,Y0+60,peso=lambda x,y,z,p:(z>1)*.42),1.)
    # Morelos con el puño en alto
    x=X(.68,Y0);z=en(f,x,Y0)-1;S=1.42;pi=mat('estatua','#cfc4ac',.9,.12,3,.2);G=[torno([(9,0),(9,3),(7.4,3.2),(7.2,6)],8),torno([(6.6,6),(6.2,12),(5.3,20),(4.6,27),(5.2,32),(5.6,34.5),(3.2,36.6),(1.7,37.2)],18),torno([(2.6*max(.02,np.cos(t)),40+3*np.sin(t)) for t in np.linspace(-1.5,1.5,10)],16),tubo([(4.2,0,34),(6.4,-.4,38),(6.6,-.6,43),(6.6,-.6,47)],[2.1,1.8,1.6,1.3],10),torno([(1.75*max(.05,np.cos(t)),48.2+1.7*np.sin(t)) for t in np.linspace(-1.4,1.4,8)],10,(6.6,-.6,0)),tubo([(-4.6,0,34),(-6.2,-1.4,29),(-4.4,-4.6,25),(-1.,-6,25)],[2.,1.8,1.5,1.2],10),caja(-2.2,2.2,-6.6,-5.6,20,27)];coloca(pon(G,pi,False),x,Y0,z,.1,1.18)
    # canoas con redes de mariposa
    ma=mat('madera','#6b4a30',.85,.2,.3);
    if 'red' not in MAT:
        r=mat('red','#e9dfc4',.8,0,1,0,trans=.5);n=r.node_tree.nodes;L=r.node_tree.links.new;t=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=.30;g=[q for q in n if q.type=='GROUP'][0];o=n['Material Output'];L(t.outputs[0],mx.inputs[1]);L(g.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    def canoa(u,y,a,s=1.,red=True):
        x=X(u,y);t=np.linspace(-1,1,17);V=[]
        for q in t:w=.42*np.sqrt(max(1-abs(q)**2.6,.0))+.02;zz=.42+.28*abs(q)**3;V+=[(q*3.2,-w,zz),(q*3.2,-w*.6,-.1),(q*3.2,w*.6,-.1),(q*3.2,w,zz),(q*3.2,w*.8,zz),(q*3.2,0,.1),(q*3.2,-w*.8,zz)]
        i=np.arange(17*7).reshape(17,7);j=np.roll(i,-1,1);F=np.stack([i[:-1],i[1:],j[1:],j[:-1]],-1).reshape(-1,4);coloca(malla(np.array(V),F,ma,None,False),x,y,0,a,s);c,sn=np.cos(a),np.sin(a);R=lambda P:np.c_[np.array(P)[:,0]*c-np.array(P)[:,1]*sn,np.array(P)[:,0]*sn+np.array(P)[:,1]*c,np.array(P)[:,2]]*s+[x,y,0]
        p=persona(1.7,'#e8e0cc','#e2dac6',True,True);coloca(p,*R([(-1.3,0,.15)])[0],a+1.57,s*.92)
        if red:
            q=persona(1.7,'#c9563a','#e2dac6',True,True);coloca(q,*R([(.8,0,.15)])[0],a-1.57,s*.92)
            for sg in (-1,1):      # dos alas ovaladas
                th=np.linspace(0,2*np.pi,33);h0=np.array([1.5,0,1.1]);P=np.c_[h0[0]+1.55+1.5*np.cos(th),sg*(.35+1.35*(1+np.cos(th-.9))*.62),h0[2]+1.35+1.55*np.sin(th)];pon(tubo(R(P),.035*s,6),ma,True);ce=P.mean(0)+[.0,-sg*.5,-.5];VV=np.r_[R(P[:-1]),R([ce])];malla(VV,np.array([(k,(k+1)%32,32) for k in range(32)]),MAT['red'],None,True);pon([tubo(np.array([VV[k],VV[32]]),.008*s,4) for k in range(0,32,2)],mat('hilo','#e9dfc4',.8),False)
            pon(tubo(R([(.2,0,1.),(1.5,0,1.15),(4.4,0,1.9)]),.04*s,6),ma,True)
        else:pon(tubo(R([(-1.9,-.6,-.2),(-1.3,-.2,1.2),(-1.,.05,1.9)]),.03*s,6),ma,True)
    canoa(.52,74,.30,1.45);canoa(.80,90,2.85,1.45);canoa(.36,112,.2,1.45);canoa(.17,96,2.9,1.4,False);canoa(.925,130,.4,1.4,False)
@esc
def mor():  # Tepozteco
    nueva(H=40,fov=44,hz=.63,mob=(.69,.56),bruma=(4200,.55,500))
    m=monte([(-.3,.66),(-.1,.60),(-.03,.47),(.02,.44),(.06,.52),(.12,.60),(.2,.575),(.25,.50),(.29,.49),(.33,.56),(.39,.58),(.44,.50),(.475,.36),(.50,.32),(.525,.335),(.545,.43),(.57,.43),(.595,.29),(.62,.185),(.65,.155),(.70,.155),(.745,.16),(.765,.20),(.785,.31),(.805,.32),(.83,.20),(.855,.125),(.89,.10),(.93,.12),(.955,.22),(.985,.25),(1.02,.17),(1.1,.12),(1.3,.2)],1900,330,.10,150,suave=.0035,potencia=2.2,sube=1.02)
    def f(x,y):
        h=m(x,y);g=fbm(x/52+3,y/130,5,True);k=sm(60,170,h);t=np.floor(h/64+.5*fbm(x/110,y/110,3))*64;h=h+k*(58*(g-.63)+14*(fbm(x/17,y/40+h/60,4,True)-.6))+k*(t-h)*.28;return h+8*(fbm(x/130,y/130,4)-.45)
    def c(x,y,z,p):
        n=fbm(x/26,z/34+y/70,5);r=mezcla('#a98a6c',('#6f5a4b',sm(.42,.62,n)),('#cdb08c',sm(.58,.74,fbm(x/12+5,z/70+y/60,4))*.7),('#4d4037',sm(.66,.8,fbm(x/24,y/60+z/90,4,True))*.7));v=mezcla('#33572b',('#53743a',sm(.4,.62,fbm(x/40,y/40,4))));t=sm(.62,.40,p+.42*(fbm(x/46+2,y/46+z/50,4)-.5))[...,None];return r*(1-t)+v*t
    terreno(f,60,5200,c,1300,1500,rel=.8,esc=10)
    x,y=X(.675,1840),1840
    ys=np.linspace(1500,1980,200);zz=f(np.full(200,x),ys);y=float(ys[np.argmax(zz>zz.max()-12)])+16;z=en(f,x,y)-4;P=[caja(-26,26,-20,22,-14,6,1.6),caja(-18,18,-13,18,6,15,1.4),caja(-13,13,-7,15,15,25,.4),caja(-9,9,-4,14,25,27)]+escalera(12,21,14,-28,14,-6)+escalera(8,9,7,-14,8,6);coloca(pon(P,mat('piedra','#b8a88c',.93,.22,4,.5)),x,y,z+6,.12,2.);coloca(pon([cuadro(0,16,5,7,-7,.2)],mat('hueco','#1b1915')),x,y,z+6,.12,2.)
    esparce(ARB(alto=14,copa=7,hojas=600,tam=1.),siembra(60000,260,2150,peso=lambda x_,y_,z_,p:np.where((y_<920)&(np.abs(x_/y_)<.37),.03,1)*sm(1.5,.6,p)*sm(.28,.46,fbm(x_/80,y_/80,3))*(np.hypot(x_-x,(y_-y+30)*.6)>66)),kit.rng.uniform(.6,1.15))
    P=rejado(400,900,12,13,f);P=P[(kit.rng.random(len(P))<.75)&(P[:,2]<34)&(np.abs(P[:,0]/P[:,1])<.36)];xc,yc=X(.53,560),560;P=P[~((np.abs(P[:,0]-xc)<32)&(np.abs(P[:,1]-yc+8)<58))];pueblo(P,['#e9dcc0','#d9a45c','#c9704a','#efe8da','#d8b98a'],0,1.05,'mixto',(1,2,2),luz=.5,var=.3);coloca(iglesia('#c9b08a','#a8654a',(12,40,14),2,(16,6,4),5,0,True),xc,yc,en(f,xc,yc),-.3,1.8)
    esparce(ARB(alto=11,copa=5,hojas=2200,tam=.42),siembra(2600,200,900,peso=lambda x,y,z,p:.6*(np.hypot(x-xc,y-yc+14)>50)),kit.rng.uniform(.6,.95))
@esc
def nay():  # isla de Mexcaltitán
    nueva(H=170,fov=46,hz=.20,mob=(.665,.56),bruma=(5200,.62,300))
    Y0=1200;x0=X(.665,Y0);RX,RY=248,262
    def isla(x,y):return np.hypot((x-x0)/RX,(y-Y0)/RY)+.05*(fbm(x/60,y/60,3)-.5)*2
    man=lambda x,y:sm(.55,.60,fbm(x/520+2.3,y/700+4,5)+.10*sm(1700,3600,y)-.35*np.exp(-(isla(x,y)/2.1)**2)-.10*sm(900,500,y))
    f=lambda x,y:np.maximum(1.6*sm(1.03,.97,isla(x,y)),0)-.7+1.6*man(x,y)
    def c(x,y,z,p):
        i=isla(x,y);b=mezcla('#4a6a33',('#35552b',fbm(x/40,y/40,3)));r=np.abs(i-.60)<.028;r|=(np.abs(x-x0+42)<4.5)|(np.abs(x-x0-42)<4.5)|(np.abs(y-Y0+48)<5)|(np.abs(y-Y0-48)<5)|(i>.955);pl=(np.abs(x-x0)<40)&(np.abs(y-Y0)<44);t=((i<1.03)*1.)[...,None];s=np.where((r|pl)[...,None],np.array(C('#cdbb98')),np.array(C('#8a7a5a')));return b*(1-t)+s*t
    terreno(f,330,9000,c,1100,1500,rel=.3,esc=5)
    mar(0,200,60000,'#22554d',7,.18,.05,lambda x,y:np.maximum(np.exp(-np.maximum(isla(x,y)-1.02,0)*16)*.5,sm(.55,.68,fbm(x/420+9,y/300,4))*.45)+.3*man(x,y),'#5d9a82')
    P=[]
    for r_,n in ((.90,74),(.79,66),(.695,56),(.505,40),(.40,30),(.30,20)):
        for k in range(n):
            a=6.283*k/n;x,y=x0+RX*r_*np.cos(a),Y0+RY*r_*np.sin(a)
            if min(abs(x-x0+42),abs(x-x0-42),abs(y-Y0+48),abs(y-Y0-48))<9 or (abs(x-x0)<46 and abs(y-Y0)<50):continue
            P.append((x,y,.9,a+np.pi/2))
    P=np.array(P);cols=['#d9704a','#efe0b8','#4a8f92','#e3b04a','#d98ca0','#f0ebe0','#7fae7a'];ps=[casa(c_,r_,9,1 if j%3 else 2,j,'teja',('#a5532f','#b8653f','#8f4a30')[j%3],luz=.6) for j,(c_,r_) in enumerate(zip(cols,(11,13,10,12,11,13,12)))];esparce(ps,P[:,:3],kit.rng.uniform(1.3,1.55,len(P)),P[:,3])
    coloca(iglesia('#efe2bf','#c8643a',(13,34,11),2,(12,6,4),5,4.6,True),x0+4,Y0+24,.9,.0,1.25);z=.9;pon([torno([(7,z),(7,z+1.2),(6.4,z+1.2)],8,(x0,Y0-14,0))],mat('cantera','#d8cdb6',.85,.10,2.,.2));pon([torno([(6.6,z+5.5),(.3,z+8.5),(.1,z+9.6)],8,(x0,Y0-14,0))],mat('tejak','#a5532f',.8));pon([torno([(.25,z),(.25,z+5.6)],8,(x0+6*np.cos(t),Y0-14+6*np.sin(t),0)) for t in np.arange(8)*.785],mat('domo','#eceae4',.45))
    esparce(ARB(alto=11,copa=5,hojas=900,tam=.6)+[palma(13,20,4,semi=1),palma(12,20,4,semi=2)],np.r_[siembra(1900,930,1470,f,lambda x,y,z,p:(isla(x,y)<.95)*.10),[(x0+a,Y0+b,.9) for a in (-34,-24,24,34) for b in (-36,-24,-8,8)]],kit.rng.uniform(.6,1.))
    esparce(ARB(('#3b6a30','#2f5a2b','#4c7a36'),alto=9,copa=7,hojas=420,tam=1.3),siembra(60000,420,5200,f,lambda x,y,z,p:(z>.2)*(isla(x,y)>1.25)),kit.rng.uniform(.8,1.5))
    for u,y,a in ((.40,720,.3),(.33,900,2.8),(.92,640,.6),(.47,1180,.2),(.22,600,.9),(.60,560,2.6)):barca(X(u,y),y,0,a,26,'#efe9dc','#c4552d',1)
    # muelles
    pon([caja(x0+RX*np.cos(a)-2,x0+RX*np.cos(a)+2,Y0+RY*np.sin(a)-22,Y0+RY*np.sin(a)+4,.3,.9) for a in (-2.3,-1.9,-1.57,-1.2,-.8)],mat('madera','#6b4a30',.85,.2,.3))
@esc
def oax():  # Monte Albán
    nueva(H=15,fov=46,hz=.50,mob=(.68,.56),bruma=(6000,.65,500))
    m=monte([(-.3,.42),(-.05,.36),(.08,.39),(.2,.31),(.32,.35),(.45,.29),(.55,.24),(.64,.20),(.72,.225),(.82,.17),(.9,.20),(1.02,.26),(1.3,.3)],8000,2200,.45,640,semi=4)
    f=lambda x,y:m(x,y)+.5*(fbm(x/14,y/14,3)-.5)-sm(520,900,y)*60*sm(3000,900,y);kit.E.f=f
    def c(x,y,z,p):far=sm(420,800,y)[...,None];b=mezcla('#8a8f45',('#6d7a38',sm(.4,.65,fbm(x/18,y/18,4))),('#a8945c',sm(.55,.72,fbm(x/7+4,y/7,4))));return b*(1-far)+bosquecolor(x,y,z,p,'#4d6a3a','#74784a','#96836a',420,.5)*far
    terreno(f,16,11500,c)
    pi=mat('piedra','#b9a988',.94,.30,1.5,.8)
    def plat(u,y,w,d,h,n,cu=0,a=0,es=.4,esc_=1):
        x=X(u,y);P=[];k=h/n
        for i in range(n):
            t=i*k*1.15;P+=[caja(-w/2+t,w/2-t,-d/2+t,d/2-t,i*k-(2 if i==0 else 0),i*k+k*.72,k*.35),caja(-w/2+t-.25+k*.3,w/2-t+.25-k*.3,-d/2+t-.25+k*.3,d/2-t+.25-k*.3,i*k+k*.72,(i+1)*k)]
        P+=escalera(w*es,h,h*1.15+3,-d/2-3.4,max(6,int(h/.45)),0,0,w*.05)
        if cu:P+=[caja(-w*.22,w*.22,-d*.08,d*.22,h,h+cu,.4)]+[torno([(.55,h),(.5,h+cu*.8)],10,(q,-d*.14,0)) for q in np.linspace(-w*.18,w*.18,5)]
        coloca(pon(P,pi),x,y,0,a);return x
    L=[(.70,205,74,46,19,4,4.5,.0,.42),(.47,330,60,30,9,3,3,.10,.5),(.955,150,40,36,9,3,0,.35,.45),(.27,250,58,28,7,2,2.6,-.06,.45),(.06,170,46,30,8,3,3,-.25,.45),(.60,118,22,15,4.6,2,0,.55,.45),(.87,330,60,34,14,4,3.5,.12,.4),(.38,132,18,14,3,2,0,-.1,.5)]
    cen=[(plat(*q),q[1],max(q[2],q[3])*.68) for q in L];lib=lambda x,y:np.min([np.hypot(x-a,y-b)/r for a,b,r in cen],0)>1
    # estelas y piedras caídas
    pon([caja(X(u,y)-.55,X(u,y)+.55,y-.2,y+.2,-.3,2.3) for u,y in ((.52,72),(.55,75),(.58,79),(.30,84),(.33,86))],pi)
    esparce([zacate(60,.42,'#b3a158',.5,s) for s in (1,2)],siembra(16000,17,120,peso=lambda x,y,z,p:lib(x,y)*sm(.42,.6,fbm(x/7,y/7,3))),1.)
    esparce(ARB(('#3f6a30','#557a38','#2f5a2b'),alto=8,copa=4,hojas=1700,tam=.32),siembra(420,95,430,peso=lambda x,y,z,p:lib(x,y)*sm(.52,.64,fbm(x/40+2,y/40,3))),kit.rng.uniform(.6,1.05));esparce(ARB(alto=8,copa=4.5,hojas=500,tam=.6),siembra(5200,400,1300,peso=lambda x,y,z,p:.7),1.)
    x,y=X(.115,58),58;esparce([arbol(10,5,4200,'#3f6a30',.24,12,'#4a3a2c',4,aplana=.6)],[(x,y,0)],1.);esparce([agave(1.1,34,'#7d9484',1,.07)],siembra(60,20,70,peso=lambda x,y,z,p:lib(x,y)*.5),1.)
@esc
def tab():  # cabeza olmeca en la selva
    nueva(H=1.5,fov=46,hz=.56,mob=(.68,.56),bruma=(60,.6,30))
    f=lambda x,y:.25*(fbm(x/3,y/3,4)-.5)-.05;kit.E.f=f;terreno(f,2.6,160,lambda x,y,z,p:mezcla('#4a3a28',('#5a6a30',sm(.42,.6,fbm(x/1.6,y/1.6,4))),('#3a2c20',sm(.5,.7,fbm(x/.5,y/.5,4)))),500,700,rel=.6,esc=.3)
    x0,y0=X(.685,11.2),11.2
    el=lambda x,y,z,c,r:(np.sqrt(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2)-1)*min(r)
    def q(x,y,z):
        ax=np.abs(x);d=el(x,y,z,(0,.05,1.32),(1.06,1.0,1.36));d=smin(d,el(x,y,z,(0,-.12,.62),(.88,.80,.68)),.25)                       # cráneo y mandíbula
        d=smin(d,el(ax,y,z,(.52,-.70,1.02),(.36,.24,.34)),.16)                                                                            # mejillas
        d=smin(d,el(ax,y,z,(.42,-.86,1.56),(.38,.14,.10)),.07)                                                                            # cejas
        d=smin(d,el(x,y,z,(0,-.96,1.30),(.15,.17,.30)),.09);d=smin(d,el(x,y,z,(0,-1.05,1.07),(.24,.20,.13)),.07);d=smin(d,el(ax,y,z,(.22,-.97,1.04),(.15,.15,.11)),.05)  # nariz
        o=el(ax,y,z,(.42,-.80,1.37),(.27,.15,.125));d=np.maximum(d,-(el(ax,y,z,(.42,-.98,1.37),(.31,.17,.155))));d=smin(d,o,.02)            # ojos
        d=np.maximum(d,-(np.abs(np.sqrt(((ax-.42)/.20)**2+((z-1.37)/.085)**2)-1)*.085-.012+(y>-.6)*9))                                      # párpados
        d=smin(d,el(x,y,z,(0,-.90,.76),(.46,.20,.12)),.05);d=smin(d,el(x,y,z,(0,-.88,.56),(.42,.20,.125)),.05);d=np.maximum(d,-(el(x,y,z,(0,-1.06,.665),(.42,.20,.026))));d=smin(d,el(x,y,z,(0,-.72,.28),(.36,.22,.17)),.12)   # labios y mentón
        d=smin(d,el(ax,y,z,(1.03,-.02,1.22),(.13,.22,.42)),.05)                                                                           # orejas
        ca=np.maximum(el(x,y,z,(0,.05,1.36),(1.15,1.09,1.42)),1.80-.12*np.clip(-y,0,1)-z);d=np.minimum(d,ca)                              # casco
        ba=np.maximum(np.maximum(el(x,y,z,(0,.05,1.36),(1.21,1.15,1.46)),1.74-z),z-1.98);d=np.minimum(d,ba)
        ta=np.maximum(el(x,y,z,(0,.05,1.36),(1.21,1.15,1.47)),np.maximum(np.abs(np.abs(x)-.38)-.13,1.98-z)+(y>.4)*.0);d=smin(d,ta,.03)
        d=np.maximum(d,-(np.abs(el(x,y,z,(0,-1.02,2.12),(.2,.4,.17)))-.018))
        d=smin(d,np.maximum(el(ax,y,z,(1.0,-.34,1.2),(.17,.24,.62)),z-1.85),.04)
        return d+.022*(fbm3(x*3,y*3,z*3,4)-.5)+.014*(fbm3(x*11,y*11,z*11,3)-.5)+.008*sm(.66,.8,fbm3(x*2.2+4,y*2.2,z*2.2,4,True))
    def col(x,y,z):n=fbm3(x*2,y*2,z*2,5);return mezcla('#80786a',('#58534a',sm(.42,.66,n)),('#a59c88',sm(.55,.78,fbm3(x*6+3,y*6,z*6,3))*.6),('#5b6a38',sm(.52,.66,fbm3(x*1.6+7,y*1.6,z*1.6,4))*sm(.4,2.6,z)*.75),('#4c5a30',sm(.5,.05,z)*.7))
    o=implicita(q,((-1.4,1.4),(-1.4,1.4),(-.12,2.95)),.0235,mat('basalto',rug=.9,var=.22,esc=.16,rel=.5,attr=True,esp=.25),col);coloca(o,x0,y0,.12,-.30,1.03)
    coloca(pon([caja(-1.7,1.7,-1.5,1.5,-.4,.16,.06)],mat('piedra','#8a8270',.93,.3,.4,.6)),x0,y0,0,-.30)
    # selva
    def hoja_(n,L_,w,col_,s,el0=1.1,caida=1.):
        r=np.random.default_rng(s);V=[];F=[];b=0
        for j in range(n):
            a=j*2.4+r.uniform(-.3,.3);e=lerp(el0,.35,j/n);l=L_*r.uniform(.75,1.1);t=np.linspace(0,1,12);P=np.c_[np.cos(a)*np.cos(e)*t*l,np.sin(a)*np.cos(e)*t*l,np.sin(e)*t*l-caida*l*.5*t**2.4+.05];lat=np.array([-np.sin(a),np.cos(a),0]);W=w*np.sin(np.pi*np.clip(t*.86+.12,0,1)**.8)*(t>.12)+.012;up=np.array([0,0,.35])
            for k,(p,q_) in enumerate(zip(P,W)):V+=[p-lat*q_+up*q_,p,p+lat*q_+up*q_]
            for k in range(11):F+=[(b+3*k,b+3*k+1,b+3*k+4,b+3*k+3),(b+3*k+1,b+3*k+2,b+3*k+5,b+3*k+4)]
            b+=36
        return malla(np.array(V),np.array(F),mat('hj'+col_,col_,.35,0,1,0,trans=.3,azar=.3,esp=.5),None,True,'hoja',False)
    def helecho(s):
        r=np.random.default_rng(s);V=[]
        for j in range(16):
            a=j*2.4;e=lerp(1.2,.4,j/16);l=r.uniform(.8,1.15);t=np.linspace(0,1,26);P=np.c_[np.cos(a)*np.cos(e)*t*l,np.sin(a)*np.cos(e)*t*l,np.sin(e)*t*l-.6*l*t**2.2];lat=np.array([-np.sin(a),np.cos(a),0])
            for k in range(2,25):
                w=.20*l*np.sin(np.pi*min(1,t[k]+.08)**.8)+.01;T=P[k+1]-P[k]
                for sg in (-1,1):V+=[P[k]-T*.3,P[k]+T*.45,P[k]+sg*lat*w+T*.8-np.array([0,0,w*.2])]
        V=np.array(V);return malla(V,np.arange(len(V)).reshape(-1,3),mat('helecho','#4a7a2c',.55,0,1,0,trans=.35,azar=.3),None,False,'hel',False)
    H=[hoja_(9,1.5,.20,'#3f7a30',1),hoja_(8,1.9,.27,'#2f6a34',2,1.25,.8),hoja_(10,1.1,.12,'#5a8a35',3)];HE=[helecho(s) for s in (1,2)]
    lib=lambda x,y,z,p:(np.hypot(x-x0,(y-y0)*(.45 if 0 else 1))>2.4)*~((np.abs(x-x0*y/y0)<1.75)&(y<y0))*1.
    esparce(H,siembra(420,4.6,26,peso=lambda x,y,z,p:lib(x,y,z,p)*sm(.40,.56,fbm(x/2.5,y/2.5,3))),kit.rng.uniform(.5,1.25));esparce(HE,siembra(900,4.,24,peso=lambda x,y,z,p:lib(x,y,z,p)*sm(.38,.56,fbm(x/2+7,y/2,3))),kit.rng.uniform(.45,1.05))
    esparce([mata(.5,260,'#4f7a2f',.08,s) for s in (1,2,3)],siembra(1500,3.4,40,peso=lambda x,y,z,p:lib(x,y,z,p)*sm(.4,.6,fbm(x/2+3,y/2,3))),kit.rng.uniform(.4,1.4));esparce([zacate(50,.3,'#6f8a35',.5,1,.008)],siembra(4200,3,16,peso=lambda x,y,z,p:.5),1.)
    G=[mata(2.6,900,'#2f5f2c',.30,s,1.2) for s in (1,2,3)];esparce(G,siembra(260,19,40,peso=lambda x,y,z,p:.85),kit.rng.uniform(.7,1.35));esparce(ARB(('#2c5a2a','#3f7030','#234a26'),alto=9,copa=3.6,hojas=4200,tam=.26,bolas=12),siembra(150,24,90,peso=lambda x,y,z,p:.9),kit.rng.uniform(.6,1.15))
    for u,y,h in ((.05,15,3.9),(.33,21,4.6),(.93,17,4.2),(.45,30,5.6),(1.0,12,3.2)):x=X(u,y);esparce([palma(4.,20,2.1,'#3f7a30',int(u*10)+1,.5)],[(x,y,-.1)],h/4.4)
@esc
def tamps():  # bosque de niebla de El Cielo
    nueva(H=520,fov=46,hz=.46,mob=(.67,.56),bruma=(2900,.95,330))
    a=monte([(-.3,.80),(-.05,.74),(.08,.66),(.18,.69),(.32,.80),(.42,.84),(.52,.74),(.60,.60),(.67,.50),(.73,.47),(.80,.54),(.88,.63),(.96,.58),(1.04,.50),(1.3,.5)],1500,520,.34,230,suave=.012,sube=1.0)
    b=monte([(-.3,.50),(-.05,.45),(.06,.50),(.18,.55),(.3,.50),(.4,.40),(.48,.30),(.545,.215),(.59,.19),(.64,.235),(.70,.33),(.77,.32),(.84,.225),(.895,.17),(.94,.195),(1.02,.29),(1.3,.4)],4200,1300,.42,430,semi=2,suave=.008,sube=1.02)
    d=monte([(-.3,.36),(-.1,.31),(.05,.34),(.17,.27),(.28,.25),(.38,.29),(.5,.24),(.65,.15),(.74,.12),(.83,.16),(.95,.13),(1.1,.2),(1.3,.3)],9000,2300,.42,760,semi=6,suave=.008)
    f=lambda x,y:np.maximum(np.maximum(a(x,y),b(x,y)),d(x,y))+40*(fbm(x/260,y/260,4)-.5);c=lambda x,y,z,p:bosquecolor(x,y,z,p,'#26482c','#3f6236','#5f6a4c',140,.74,.08)
    terreno(f,300,14000,c,1200,1500,rel=.9,esc=26)
    A_=ARB(('#2c5630','#3e6a35','#244a2c','#567a3c'),alto=24,copa=9,hojas=1100,tam=1.0,bolas=11)+[pino(32,6.5,'#254a34',900,s) for s in (1,2)]
    esparce(A_,siembra(60000,380,2600,peso=lambda x,y,z,p:.97*sm(2.6,1.4,p)),kit.rng.uniform(.65,1.15));esparce([pino(40,11,'#2a4f33',160,s) for s in (1,2)]+ARB(('#2c5630','#3e6a35'),alto=30,copa=15,hojas=150,tam=3.4),siembra(60000,2600,7000,peso=lambda x,y,z,p:sm(1.4,.8,p)),kit.rng.uniform(.7,1.2))
    def bola():v,q=torno([(max(.02,np.cos(t)),np.sin(t)) for t in np.linspace(-1.57,1.57,10)],16);return malla(v,q,nieblam(),None,True,'b',False)
    r=kit.rng;N=260;y=r.uniform(1700,3300,N);u=r.uniform(-.05,1.05,N);z=130+170*fbm(u*7,y/900,3)+r.normal(0,26,N);esparce([bola()],np.c_[X(u,y),y,z],r.uniform(110,260,N))
    # ramas y árboles de cerca
    for u,y,e,k in ((.955,105,1.25,0),(1.02,90,1.2,3),(-.01,100,1.15,1),(.055,125,.95,2)):
        o=arbol(30,8.5,9000,('#2f5a2c','#3e6a35','#355f2c','#4c7435')[k],.42,16,'#4a4034',k+3);h=Z({0:.18,3:.05,1:.36,2:.52}[k],y);esparce([o],[(X(u,y),y,h-30*e)],e)
@esc
def ver():  # El Tajín: Pirámide de los Nichos y voladores
    nueva(H=4,fov=46,hz=.80,mob=(.665,.58),bruma=(1500,.55,160))
    f=lambda x,y:.5*(fbm(x/16,y/16,3)-.5)+sm(180,420,y)*(16+26*fbm(x/140,y/140,3))*1.;kit.E.f=f
    terreno(f,8,1500,lambda x,y,z,p:mezcla('#6f8f3a',('#56782f',sm(.4,.65,fbm(x/9,y/9,4))),('#8f8a4c',sm(.6,.75,fbm(x/4+3,y/4,4))*.6)),500,1000,rel=.4,esc=1.2)
    x0,y0=X(.765,118),118;P=[];N_=[];h0=0;L_=[35.5,30.4,25.4,20.6,15.9,11.4];pi=mat('piedra','#b5a88a',.93,.26,1.1,.7)
    for i,b in enumerate(L_):
        h=3.05;t=.95;a=b/2;P+=[caja(-a,a,-a,a,h0-(1 if i==0 else 0),h0+h*.30,.55),caja(-a+1.3,a-1.3,-a+1.3,a-1.3,h0+h*.3,h0+h*.78),caja(-a+.45,a-.45,-a+.45,a-.45,h0+h*.78,h0+h)]
        n=[22,18,16,12,10,8][i];q=(b-1.6)/n
        for r_ in range(4):
            for k in range(n+1):
                xx=-b/2+.8+k*q;v,g=caja(xx-q*.17,xx+q*.17,-a+.55,-a+1.35,h0+h*.3,h0+h*.78);P.append((gira(v,r_*np.pi/2),g))
        for r_ in range(4):v,g=caja(-a+1.2,a-1.2,-a+1.22,-a+1.29,h0+h*.3,h0+h*.78);N_.append((gira(v,r_*np.pi/2),g))
        h0+=h
    P+=[caja(-3.6,3.6,-3.4,3.8,h0,h0+3.1,.1),caja(-4,4,-3.8,4.2,h0+2.7,h0+3.3)];P+=escalera(7.6,h0,15.2,-20.8,40,0,0,1.15)
    for k in range(5):z=1.6+k*3.3;y=-20.8+15.2*(z/h0)-1.;P.append(caja(-1.5,1.5,y,y+2,z,z+1.3))
    a=-.42;coloca(pon(P,pi),x0,y0,0,a);coloca(pon(N_,mat('hueco2','#3a332a',.95)),x0,y0,0,a);coloca(pon([cuadro(0,h0+.1,2,2.3,-3.5,.1)],mat('hueco','#1b1915')),x0,y0,0,a)
    # otras estructuras
    for u,y,w,h,n in ((.44,190,30,9,3),(.24,215,40,12,4),(.965,230,36,13,4)):coloca(pon(escalonada(w,h,n,.3,w*.5)+escalera(w*.25,h,w*.25,-w*.62,14),pi),X(u,y),y,en(f,X(u,y),y)-1,.2+u)
    # palo y voladores
    x,y=X(.555,72),72;H_=Z(.125,72);ma=mat('palo','#7a5a3c',.8,.2,.5);pon([tubo([(x,y,-.5),(x,y,H_*.5),(x,y,H_)],[.24,.19,.13],12),torno([(.45,H_),(.45,H_+.5),(.3,H_+.55)],12,(x,y,0))]+[tubo([(x-.13,y-.25,z),(x+.13,y-.25,z)],.04,5) for z in np.arange(1,H_-1,.75)],ma,True)
    q=[(x+1.25*c,y+1.25*s,H_-.35) for c,s in ((1,.3),(-.3,1),(-1,-.3),(.3,-1))];pon([tubo([q[i],q[(i+1)%4]],.06,6) for i in range(4)]+[tubo([(x,y,H_+.4),q[i]],.02,4) for i in range(4)],ma,True)
    s=1.45;o=persona(1.6,'#efe8da','#c8322a',False,True);coloca(o,x,y,H_+.5,0,s)
    ro=mat('rojo','#c8322a',.7);bl=mat('blanco','#f2ecdf',.8);pl=mat('penacho','#e8a02c',.6);pc=mat('piel','#8a5a3c')
    for i,(an,dz) in enumerate(((.25,11.),(1.85,11.4),(3.4,11.2),(4.95,10.8))):
        R=8.2;px,py,pz=x+R*np.cos(an),y+R*np.sin(an)*.9,H_-dz;d=np.array([np.cos(an),np.sin(an)*.6,0]);c=np.array([px,py,pz]);k=2.1
        pon(tubo([tuple(np.array(q[i])*(1-t)+np.array((px,py,pz+1.*k))*t-np.array((0,0,1.1*t*(1-t)))) for t in np.linspace(0,1,14)],.022,5),bl,True)
        pon([tubo([c+[0,0,1.*k],c+d*.10*k+[0,0,.5*k],c+d*.16*k+[0,0,.12*k]],np.array([.06,.09,.13])*k,8)],ro,True);pon([tubo([c+d*.16*k+[0,0,.12*k],c+d*.24*k+[0,0,-.2*k],c+d*.28*k+[0,0,-.42*k]],np.array([.14,.16,.10])*k,10)],bl,True)
        l=np.array([-np.sin(an),np.cos(an),0]);sh=c+d*.26*k+np.array([0,0,-.34*k]);pon([tubo([sh+l*g*.12*k,sh+l*g*.45*k+[0,0,.05*k],sh+l*g*.8*k+[0,0,-.02*k]],np.array([.055,.045,.035])*k,7) for g in (-1,1)],pc,True);he=c+d*.32*k+np.array([0,0,-.6*k]);pon([torno([(.11*k*max(.03,np.cos(t)),.13*k*np.sin(t)) for t in np.linspace(-1.5,1.5,8)],10,he)],pc,True);pon([tubo([he+[0,0,-.02],he+d*.05*k+l*g*k+[0,0,-.34*k]],[.06*k,.03*k],6) for g in (-.2,-.1,0,.1,.2)],pl,True)
    A_=ARB(('#2f5f2b','#437030','#275028','#5a7c34'),alto=15,copa=6,hojas=2400,tam=.5,bolas=12);lib=lambda x,y,z,p:(np.hypot(x-x0,y-y0)>32)*1.
    esparce(A_,siembra(1500,215,620,peso=lambda x,y,z,p:lib(x,y,z,p)*.9),kit.rng.uniform(.7,1.1));esparce(ARB(('#2f5f2b','#437030'),alto=15,copa=7,hojas=420,tam=1.4),siembra(4200,600,1450,peso=lambda x,y,z,p:.95),1.1);esparce([palma(11,22,3.8,semi=s) for s in (1,2)],siembra(60,150,330,peso=lambda x,y,z,p:lib(x,y,z,p)*.8),1.2)
    esparce(A_,[(X(.06,120),120,0),(X(.13,150),150,0),(X(-.02,95),95,0)],.85);esparce([zacate(60,.35,'#7f9a40',.5,s) for s in (1,2)],siembra(9000,9,60,peso=lambda x,y,z,p:.6),1.)
    pon([persona(1.7,'#d86a3a',som=True,liga=True)],ro) if 0 else None
    for u,y,c_ in ((.60,84,'#e8dcc0'),(.615,88,'#d86a3a'),(.49,80,'#4a7a8c'),(.645,95,'#efe8da')):coloca(persona(1.7,c_,som=True,liga=True),X(u,y),y,0,1.)
@esc
def yuc():  # El Castillo, Chichén Itzá
    nueva(H=5,fov=46,hz=.80,mob=(.68,.58),bruma=(1600,.5,140))
    f=lambda x,y:.4*(fbm(x/18,y/18,3)-.5);kit.E.f=f;terreno(f,9,3000,lambda x,y,z,p:mezcla('#7f9440',('#627e34',sm(.4,.65,fbm(x/12,y/12,4))),('#b0a062',sm(.56,.72,fbm(x/6+3,y/6,4))*.8)),500,1000,rel=.4,esc=1.2)
    x0,y0=X(.70,142),142;pi=mat('piedra','#c4b797',.92,.24,1.3,.7);P=[];n=9;H_=24.;h=H_/n;B=55.3;T_=20.
    for i in range(n):
        a=lerp(B,T_,i/(n-1))/2;z=i*h;t=.42;P+=[caja(-a,a,-a,a,z-(1 if i==0 else 0),z+h*.995,t)]
        # tableros remetidos: marcos salientes
        for r_ in range(4):
            v,g=caja(-a+t*.7,a-t*.7,-a+t*.55-.22,-a+t,z+h*.80,z+h);P.append((gira(v,r_*np.pi/2),g));k=max(2,int((a-6)/2.2))
            for s in (-1,1):
                for xx in np.linspace(6.6,a-.9,k):v,g=caja(s*xx-.55,s*xx+.55,-a+.02,-a+1,z+h*.10,z+h*.80);P.append((gira(v,r_*np.pi/2),g))
    P+=[caja(-6.8,6.8,-6,6,H_,H_+4.6,.15),caja(-7.2,7.2,-6.4,6.4,H_+4.,H_+4.5),caja(-6.6,6.6,-5.8,5.8,H_+4.6,H_+6.2,.1),caja(-7.,7.,-6.2,6.2,H_+6.,H_+6.5)]
    for r_ in range(4):P+=[(gira(v,r_*np.pi/2),g) for v,g in escalera(8.6,H_,20.2,-B/2-3.4,46,0,0,1.1)]
    a=-.52;coloca(pon(P,pi),x0,y0,0,a);D=[cuadro(k,H_+.1,1.6,2.9,-6,.08) for k in (-2.7,0,2.7)]+[(gira(cuadro(0,H_+.1,1.8,2.9,-6.8,.08)[0],np.pi/2),np.array([(0,1,2,3)])),(gira(cuadro(0,H_+.1,1.8,2.9,-6.8,.08)[0],-np.pi/2),np.array([(0,1,2,3)]))];coloca(pon(D,mat('hueco','#1b1915')),x0,y0,0,a)
    # cabezas de serpiente al pie de la escalinata
    S=[]
    for s in (-1,1):xx=s*4.9;yy=-B/2-3.6;S+=[caja(xx-.6,xx+.6,yy-1.9,yy,0,.55,.05),(np.array([(xx-.62,yy-2.2,.75),(xx+.62,yy-2.2,.75),(xx+.62,yy,.6),(xx-.62,yy,.6),(xx-.5,yy-2.,1.35),(xx+.5,yy-2.,1.35),(xx+.6,yy,1.5),(xx-.6,yy,1.5)]),caja(0,1,0,1,0,1)[1])]
    coloca(pon(S,pi),x0,y0,0,a)
    # Grupo de las Mil Columnas y Templo de los Guerreros
    xg,yg=X(.24,225),225;G=escalonada(44,12,4,.25,30)+escalera(11,12,10,-27,18)+[caja(-11,11,-6,9,12,17,.2)];coloca(pon(G,pi),xg,yg,0,.28);pon([torno([(.55,0),(.52,3.4),(.75,3.45),(.75,3.9)],10,(xg-34+i*4.6+(j*1.2),yg-32-j*4.6,0)) for i in range(17) for j in range(4)],pi)
    coloca(pon(escalonada(9,3.2,2,.2,8)+escalera(3,3.2,2,-5.6,7),pi),X(.475,150),150,0,.2)
    A_=ARB(('#35632c','#48722f','#2a5529'),alto=10,copa=4.6,hojas=1700,tam=.42,bolas=11);lib=lambda x,y,z,p:(np.hypot(x-x0,y-y0)>48)*(np.hypot(x-xg,y-yg)>46)*1.
    esparce(A_,siembra(1300,262,460,peso=lib),kit.rng.uniform(.7,1.1));esparce(ARB(alto=10,copa=5.5,hojas=380,tam=1.1),siembra(9000,440,2300,peso=lambda x,y,z,p:.95),1.05);esparce(A_,[(X(.045,100),100,0),(X(-.02,80),80,0),(X(.99,250),250,0)],1.05);esparce([zacate(60,.3,'#a3a152',.5,s) for s in (1,2)],siembra(9000,10,60,peso=lambda x,y,z,p:sm(.4,.6,fbm(x/5,y/5,3))),1.)
    for u,y,c_ in ((.52,96,'#d86a3a'),(.53,98,'#e8dcc0'),(.40,120,'#4a7a8c'),(.885,104,'#efe8da'),(.60,88,'#c9a03a')):coloca(persona(1.7,c_,som=True,liga=True),X(u,y),y,0,1.)
@esc
def zac():  # Cerro de la Bufa sobre la ciudad de cantera rosa
    nueva(H=38,fov=44,hz=.56,mob=(.67,.56),bruma=(4200,.55,400))
    m=monte([(-.3,.56),(-.05,.52),(.1,.49),(.2,.51),(.3,.47),(.40,.40),(.48,.32),(.54,.25),(.585,.175),(.605,.10),(.625,.085),(.65,.115),(.675,.10),(.70,.075),(.73,.085),(.755,.12),(.775,.095),(.80,.10),(.825,.17),(.87,.26),(.93,.33),(1.02,.37),(1.3,.42)],1250,420,.12,190,suave=.0035,potencia=1.45,sube=1.03)
    top=lambda x:Z(.24,1250)
    def f(x,y):
        h=m(x,y);k=sm(top(0)*.78,top(0)*1.05,h);h=h+k*(46*(fbm(x/44,y/90,6,True)-.62)+14*(fbm(x/14,y/20,4,True)-.6));return h+9*(fbm(x/120,y/120,4)-.45)*sm(100,300,y)
    def c(x,y,z,p):
        b=bosquecolor(x,y,z,p,'#7a7a48','#92824f','#a88a6c',90,.42);r=mezcla('#a8805f',('#6f5140',sm(.42,.62,fbm(x/24,z/40+y/40,5))),('#cfa886',sm(.55,.72,fbm(x/12,z/22,4))*.7),('#3f3029',sm(.68,.8,fbm(x/30,y/60+z/70,4,True))*.7));t=sm(top(0)*.78,top(0)*1.,z+24*(fbm(x/50,y/50,4)-.5))[...,None];return b*(1-t)+r*t
    terreno(f,50,5200,c,1200,1500,rel=.8,esc=8)
    xc,yc=X(.50,500),500;P=rejado(170,960,9.6,10,f);P=P[~((np.abs(P[:,0]-xc)<34)&(np.abs(P[:,1]-yc+12)<74))&(kit.rng.random(len(P))<np.clip(1.05-P[:,1]/1500,.3,.95))&(P[:,2]<Z(.42,1250)*.62)]
    pueblo(P,['#c08672','#b0735e','#c9a48e','#d2c2ac','#c29a70','#a8624a','#cdb48e','#a07364','#b98c48'],0,1.05,'mixto',(2,2,3),luz=.55,var=.14)
    coloca(iglesia('#cf8f78','#b9705a',(16,46,16),2,(18,8,7),6.4,5.6,True,'#e3ad98'),xc,yc,en(f,xc,yc),-.28,1.7);x2,y2=X(.21,560),560;coloca(iglesia('#d6a088','#e0b03a',(13,34,13),2,(14,6,5),5,5.4,True,'#e9c0aa'),x2,y2,en(f,x2,y2),.3,1.5)
    esparce(ARB(alto=8,copa=3.4,hojas=1200,tam=.34),siembra(3000,150,960,peso=lambda x,y,z,p:.55*(np.hypot(x-xc,y-yc+20)>58)*(np.hypot(x-x2,y-y2+10)>40)),kit.rng.uniform(.6,1.));esparce([mata(3,160,'#66703c',.8,s) for s in (1,2)],siembra(9000,620,1700,peso=lambda x,y,z,p:sm(.42,.6,fbm(x/70,y/70,3))*sm(1.,.4,p)),1.)
    # teleférico
    A_=np.array([X(1.06,300),300,Z(.40,300)]);B=np.array([X(.755,1180),1180,en(f,X(.755,1180),1180)+8]);t=np.linspace(0,1,40)[:,None];K=A_+(B-A_)*t;K[:,2]-=30*(4*t*(1-t))[:,0];pon([tubo(K+[d,0,0],.16,5) for d in (-1.6,1.6)],mat('cable','#2d2d2d',.5))
    p=K[7];pon([caja(p[0]-3,p[0]+3,p[1]-2,p[1]+2,p[2]-7.4,p[2]-4)],mat('cabina','#d9481f',.4));pon([caja(p[0]-3.05,p[0]+3.05,p[1]-2.05,p[1]+2.05,p[2]-6,p[2]-4.6)],vidrio(1));pon([tubo([(p[0],p[1],p[2]-4),(p[0]-1.6,p[1],p[2])],.12,5)],mat('cable'))
