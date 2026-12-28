from edificios import *
from escenas_b import bosquecolor,ARB
ESC={}
def esc(f):ESC[f.__name__]=f;return f
def en(f,x,y):return float(f(np.array([float(x)]),np.array([float(y)]))[0])
def mar(z=0,y0=2,y1=60000,col='#0c5560',ola=3.,fuerza=.35,rug=.09,orilla=None,claro='#2fb3ac',n=500):
    """mar con espuma y agua clara cerca de la costa: orilla(x,y)→0..1 agua clara, >1 espuma"""
    ys=np.geomspace(y0,y1,n);u=np.linspace(-.15,1.15,900);Y_=np.repeat(ys[:,None],900,1);X_=X(u[None],Y_);b=np.zeros(X_.shape+(3,))+np.array(C(col))
    if orilla:
        o=orilla(X_,Y_);t=np.clip(o,0,1)[...,None];b=b*(1-t)+np.array(C(claro))*t;e=np.clip(o-1,0,1)[...,None];b=b*(1-e)+np.array(C('#eef5f2'))*e
    return rejilla(X_,Y_,np.full(X_.shape,float(z)),agua('mar',ola=ola,fuerza=fuerza,rug=rug,attr=True),b)
def rocacol(b,o,cl,e=8,musgo=None,zm=0):
    def c(x,y,z):
        n=fbm3(x/e,y/e,z/e*1.6,5);g=fbm3(x/e*2.2,y/e*2.2,z/e*1.1,4,True);k=[(o,sm(.42,.68,n)*.75),(cl,sm(.5,.8,fbm3(x/e*2.3+5,y/e*2.3,z/e*4,4))*.45),('#3a2d26',sm(.70,.84,g)*.7)]
        if musgo:k.append((musgo,sm(.5,.66,fbm3(x/e*.7+9,y/e*.7,z/e*.7,3))*.9))
        k.append(('#2b2622',sm(zm+1.6,zm+.2,z)*.75));return mezcla(b,*k)
    return c
@esc
def bcs():  # Arco de Cabo San Lucas
    nueva(H=7,fov=40,hz=.70,mob=(.665,.56),bruma=(2600,.45,200))
    Y0=150;T=lambda u:X(u,Y0);G=lambda v:Z(v,Y0)
    pr=np.array([(.40,.72),(.43,.66),(.452,.56),(.475,.47),(.505,.40),(.535,.35),(.56,.33),(.585,.36),(.605,.37),(.63,.30),(.66,.22),(.70,.16),(.745,.12),(.79,.10),(.84,.13),(.89,.09),(.94,.07),(1.0,.04),(1.2,.0)])
    def f(x,y,z):
        w=9*(fbm3(x/22,y/22,z/22,3)-.5);n=8.5*(fbm3(x/12,y/12,z/19,6,True)-.64)+2.2*(fbm3(x/3.4,y/3.4,z/4.4,4,True)-.6);u=(x+w*.4)/(2*kit.E.t*Y0)+.5;top=Z(np.interp(u,pr[:,0],pr[:,1]),Y0)+n*1.1
        an=7+np.clip((x-T(.60))*.35,0,18);d=np.maximum(np.abs(y-Y0+w*.7)-an*np.sqrt(np.clip(1.15-z/np.maximum(top,1)*.55,.05,2)),z-top)+n*.8
        a=np.hypot((x-T(.522)+w*.15)/(T(.549)-T(.522)),(z-1.5)/(G(.475)-1.5));k=(1-a)*6.2      # el hueco del arco
        return np.maximum(d,k+n*.18)
    c=rocacol('#c49f76','#8d6b4e','#e3cba4',9,None,0);m=mat('roca',rug=.92,var=.2,esc=3,rel=1.,attr=True,esp=.15)
    implicita(f,((T(.39),T(1.12)),(Y0-34,Y0+34),(-4,G(.0))),.42,m,c)
    def g(cx,cy,r,h,s):
        def q(x,y,z):n=4.6*(fbm3(x/7+s,y/7,z/11,6,True)-.62);t=np.clip(z/h,0,1.2);return np.maximum(np.hypot(x-cx-n*.4,(y-cy)*.8)-r*(1.05-.80*t**1.25),z-h)+n
        return implicita(q,((cx-r*1.7,cx+r*1.7),(cy-r*1.9,cy+r*1.9),(-3,h+3)),.4,m,c)
    g(T(.395),Y0-6,6.5,G(.42),3);g(T(.345),Y0+10,4.6,G(.55),8);g(T(.305),Y0+4,3,G(.63),12)
    def o(x,y):
        u=x/(2*kit.E.t*Y0)+.5;d=np.abs(y-Y0)-12-np.clip((x-T(.6))*.35,0,18);dx=np.maximum(T(.40)-x,0);D=np.maximum(np.hypot(np.maximum(d,0),dx),0);b=np.exp(-D/26)*.95+sm(3.2,.3,D+3*(fbm(x/3,y/3,4)-.45)*2)*.9
        for cx,cy,r in ((T(.395),Y0-6,8),(T(.345),Y0+10,6),(T(.305),Y0+4,4)):q=np.hypot(x-cx,y-cy)-r;b=np.maximum(b,np.exp(-np.maximum(q,0)/12)*.8+sm(2.4,.2,q+4*(fbm(x/3,y/3,4)-.45))*.9)
        return b+sm(.60,.68,fbm(x/26,y/5,4))*.7*sm(20,60,y)*sm(900,200,y)
    mar(0,6,60000,'#0a4f63',3.2,.45,.08,o,'#28b0ac')
    # panga
    x,y=X(.60,64),64;barca(x,y,0,.5)
def barca(x,y,z,a,l=7,col='#efe9dc',franja='#c4552d',gente_=2):
    q=np.linspace(-1,1,15);V=[];an=1.05*(l/7);
    for t in q:
        w=an*np.sqrt(np.clip(1-((t+.15)/1.15)**4 if t>-.15 else 1-((t+.15)/.86)**6*.35,0,1));zz=.62+.35*max(t,0)**2
        V+=[(t*l/2,-w,zz),(t*l/2,-w*.72,-.15),(t*l/2,0,-.3),(t*l/2,w*.72,-.15),(t*l/2,w,zz),(t*l/2,w*.86,zz),(t*l/2,0,.12),(t*l/2,-w*.86,zz)]
    V=np.array(V);i=np.arange(120).reshape(15,8);j=np.roll(i,-1,1);F=np.stack([i[:-1],i[1:],j[1:],j[:-1]],-1).reshape(-1,4);F=np.r_[F,[(0,1,2,3)],[(0,3,4,5)],[(0,5,6,7)]];mi=np.r_[np.tile([0,0,0,0,1,2,2,1],14),0,0,2]
    o=malla(V,F,[mat('casco'+col,col,.5,.08,1),mat('franja'+franja,franja,.5),mat('interior','#8a7358',.8)],None,False,'barca',True,mi);o.location=(x,y,z);o.rotation_euler=(0,0,a)
    for k in range(gente_):p=persona(1.2,('#d86a3a','#e8dcc0','#4a7a8c')[k%3],som=k==0,liga=True);d=(-.28+.42*k)*l/2;p.location=(x+np.cos(a)*d,y+np.sin(a)*d,z+.05);p.rotation_euler=(0,0,a+1.5)
    return o
@esc
def gro():  # clavadista en La Quebrada
    nueva(H=17,fov=44,hz=.44,mob=(.67,.56),bruma=(1500,.5,300))
    Y0=95;T=lambda u:X(u,Y0);G=lambda v:Z(v,Y0);ma=-6.
    dr=np.array([(.50,2.2),(.625,1.9),(.650,1.05),(.668,.80),(.685,.52),(.70,.30),(.72,.17),(.76,.12),(.82,.09),(.90,.075),(1.0,.05),(1.2,.05)]);iz=np.array([(-.3,.30),(-.05,.34),(.12,.42),(.22,.50),(.30,.62),(.36,.76),(.41,.92),(.44,1.05),(.6,1.3)])
    m=mat('roca',rug=.9,var=.22,esc=2.6,rel=1.,attr=True,esp=.2);c=rocacol('#96745a','#66493a','#b99a78',6,'#5a6b38',ma);c0=c
    def f(pf,yc,an,s,sg):
        def q(x,y,z):
            n=(8 if sg>0 else 4.5)*(fbm3(x/10+s,y/10,z/16,6,True)-.64)+(2 if sg>0 else 3)*(fbm3(x/3+s,y/3,z/3.6,4,True)-.6);dy=y-yc;u=(x+sg*(np.minimum(dy,0)*.35-np.maximum(dy,0)*.30))/(2*kit.E.t*Y0)+.5;top=Z(np.interp(u,pf[:,0],pf[:,1]),Y0)
            est=1.3*(np.abs(((z+.22*x)/5.2)%1-.5)-.25);return (z-top)*.55+n+est+np.maximum(np.abs(dy)-an,0)*.6
        return q
    implicita(f(dr,Y0+6,30,1,1),((T(.48),T(1.14)),(Y0-34,Y0+52),(-9,G(-.02))),.5,m,c);implicita(f(iz,Y0+4,26,5,-1),((T(-.16),T(.52)),(Y0-26,Y0+46),(-9,G(.28))),.5,m,c)
    def o(x,y):
        a=T(.41)-(y-Y0)*.15;b=T(.665)+(y-Y0)*.2;d=np.minimum(x-a,b-x);d=np.where((y>Y0-24)&(y<Y0+46),np.maximum(d,0),40);return np.exp(-d/10)+sm(3.6,.6,d+6*(fbm(x/3,y/3,4)-.42))*.95+sm(.60,.67,fbm(x/22,y/6,4))*.8*sm(700,150,y)+sm(.5,.62,fbm(x/2.4+3,y/2.4,4))*np.exp(-((x-T(.53))/9)**2-((y-Y0)/26)**2)*1.3
    o_=mar(ma,14,60000,'#0b5268',2.6,.5,.08,o,'#25a3a6')
    # clavadista en salto de ángel: brazos abiertos, espalda arqueada y piernas juntas; un solo cuerpo liso
    P=np.array([X(.60,Y0-15),Y0-15,Z(.30,Y0-15)]);s=2.75;D=np.array([-.80,0,-.60]);N=np.array([-.60,0,.80]);La=np.array([.25,.72,.0])+N*.62;La/=np.linalg.norm(La)
    pt=lambda d,n=0,l=0:D*d+N*n+La*l      # d a lo largo (cabeza +), n hacia arriba, l a los lados
    def cap(p,a,b,ra,rb):
        ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.sqrt((((p-a)-t[...,None]*ab)**2).sum(-1))-(ra+(rb-ra)*t)
    def sm_(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
    def cuerpo(x,y,z):
        p=np.stack([x,y,z],-1).astype('f8');h=lambda *q:cap(p,*q)
        d=h(pt(.42,.05),pt(.08,-.02),.150,.115);d=sm_(d,h(pt(.44,.06,-.15),pt(.44,.06,.15),.085,.085),.09);d=sm_(d,h(pt(.08,-.02),pt(-.10,.0),.115,.135),.08)      # pecho, hombros, cintura y cadera
        d=sm_(d,h(pt(.50,.07),pt(.66,.13),.058,.055),.05);d=sm_(d,h(pt(.72,.16),pt(.78,.19),.098,.090),.03)                                                       # cuello y cabeza
        for g in (-1,1):
            d=sm_(d,h(pt(.45,.07,g*.18),pt(.52,.12,g*.48),.060,.044),.05);d=sm_(d,h(pt(.52,.12,g*.48),pt(.62,.15,g*.76),.044,.030),.02);d=sm_(d,h(pt(.62,.15,g*.76),pt(.67,.16,g*.86),.034,.022),.02)   # brazos y manos
            d=sm_(d,h(pt(-.10,.0,g*.065),pt(-.55,.07,g*.055),.088,.060),.05);d=sm_(d,h(pt(-.55,.07,g*.055),pt(-.98,.20,g*.045),.058,.036),.025);d=sm_(d,h(pt(-.98,.20,g*.045),pt(-1.16,.26,g*.045),.036,.020),.02)   # piernas y pies en punta
        return d
    def tinte(x,y,z):
        p=np.stack([x,y,z],-1)@D;k=((p<.03)&(p>-.27))[...,None];ca=((np.stack([x,y,z],-1)@D>.70)&(np.stack([x,y,z],-1)@N>.155))[...,None];return np.where(k,np.array(C('#d9481f')),np.where(ca,np.array(C('#241a14')),np.array(C('#a5693f'))))
    o=implicita(cuerpo,((-1.15,1.25),(-1.,1.),(-1.05,1.15)),.014,mat('piel3',rug=.5,var=.03,attr=True,esp=.35),tinte);o.scale=(s,s,s);o.location=P
    # vegetación arriba, capilla y luces
    for pf,yc in ((dr,Y0+6),(iz,Y0+4)):
        u=kit.rng.uniform(-.1,1.1,700);y=yc+kit.rng.uniform(-18,26,700);z=Z(np.interp(u,pf[:,0],pf[:,1]),Y0);k=(z>G(.55))&(z>G(.52) if pf is iz else z>G(.2));k&=kit.rng.random(700)<.30;esparce([mata(1.3,360,'#4d6b30',.2,s) for s in (1,2)],(q:=(q:=caer(np.c_[X(u,Y0),y,z][k]))[q[:,2]>G(.60)]),kit.rng.uniform(.7,1.2,len(q)))
@esc
def slp():  # cascada de Tamul
    nueva(H=9,fov=46,hz=.70,mob=(.67,.55),bruma=(420,.45,160))
    Y0=170;T=lambda u:X(u,Y0);G=lambda v:Z(v,Y0)
    m=mat('roca',rug=.92,var=.22,esc=4,rel=1.,attr=True,esp=.2);c=rocacol('#9a8b74','#5f574a','#c9bda0',12,'#4f6e33',0)
    a0,a1=T(.575),T(.775);top=np.array([(-.3,.34),(.0,.30),(.2,.27),(.35,.22),(.5,.15),(.575,.125),(.60,.135),(.775,.135),(.80,.11),(.88,.08),(1.0,.06),(1.3,.04)])
    def par(x,z,y=0):return Y0+10-34*sm(.52,.08,x/(2*kit.E.t*Y0)+.5)-62*sm(.84,1.12,x/(2*kit.E.t*Y0)+.5)
    def f(x,y,z):
        u=x/(2*kit.E.t*Y0)+.5;w=(x>a0-6)&(x<a1+6);n=9*(fbm3(x/17,y/17,z/26,5,True)-.62)+1.6*(fbm3(x/4,y/4,z/5,3)-.5);tz=Z(np.interp(u,top[:,0],top[:,1]),Y0);est=2.2*(np.abs((z/15+.3*fbm3(x/40,y/40,z/40,2))%1-.5)-.25)
        return np.maximum(par(x,z)-y+n+est-3.5*sm(0,1,1-z/np.maximum(tz,1)),(z-tz)+n*.35)
    implicita(f,((T(-.14),T(1.14)),(60,Y0+44),(-3,G(.02))),1.15,m,c)
    # agua que cae: tres hojas con hilos, partidas donde asoma la roca, y bruma al pie
    r=kit.rng;zt=G(.128);bor=lambda u:sm(0,.035,u)*sm(1,.965,u)
    for j in range(3):
        c=aguablanca('cae%d'%j,(1.5,.8,2.6)[j],(.05,.035,.09)[j],.36,(.58,.62,.70)[j])
        def hoja(x,t,j=j):
            q=fbm(x/5+j*9,x*0+j,3);s_=t**1.02;return Y0+2.5-(5.5+5*q)*np.sqrt(t)-j*1.3,zt*(1-s_)+.4*(fbm(x/2+j,x*0,3)-.5)*(1-t),(x-(a0+a1)/2)*.03*t
        def den(u,t,x,j=j):
            v=sm(.30,.50,fbm(x/4.6+3+t*.25,t*.5+7,3));return bor(u)*(.25+.95*v)*(1-.25*j),bor(u)*v*(.42-.2*j)*(1-.35*t)
        cortina(a0,a1,zt,hoja,den,c)
    for j in range(5):
        h=G(.52-.05*j)*.8;c=aguablanca('bruma%d'%j,.10+.04*j,.13,.30,.72)
        cortina(a0-9,a1+9,h,lambda x,t,j=j:(par(x*0+(a0+a1)/2,0)-9-5*j+0*x,h*(1-t)-.5,0*x),lambda u,t,x:(.50*np.exp(-((u-.5)/.27)**2)*sm(0,.75,t)*1.,0*u),c,90,40)
    def o(x,y):
        d=par(x,0)-6-y;e=((x>a0-4)&(x<a1+4));return .55+np.exp(-np.maximum(d,0)/9)*.4+e*(sm(26,3,d)*(.5+.9*fbm(x/3,y/3,4)))+sm(3.,.5,d+4*(fbm(x/2.5,y/2.5,4)-.45))*.8+sm(.6,.68,fbm(x/9,y/3,4))*.35
    mar(0,8,Y0+20,'#0a6470',1.5,.5,.07,o,'#1fa9a4')
    u=r.uniform(-.13,1.13,2600);y=par(X(u,Y0),0)+r.uniform(2,40,2600);k=~((u>.575)&(u<.775)&(y<Y0+26));esparce(ARB(alto=11,copa=4.6,hojas=900,tam=.5),np.c_[X(u,Y0),y,Z(np.interp(u,top[:,0],top[:,1]),Y0)-1.5][k],r.uniform(.6,1.1,k.sum()))
    # matas colgadas en la pared
    N=1700;u=r.uniform(-.13,1.13,N);z=r.uniform(1,3,N)+r.random(N)*G(.16);x=X(u,Y0);y=par(x,0)-r.uniform(-2,3.5,N);k=((x<a0-3)|(x>a1+3))&(fbm(x/16,z/11,3)>.5);esparce([mata(1.9,420,'#4f7431',.26,s) for s in (1,2,3)],np.c_[x,y,z][k],r.uniform(.6,1.5,k.sum()))
    barca(X(.48,62),62,0,.25,8,'#c9a06a','#8a5a34',3)
def aguablanca(nom='cascada',fx=2.2,fz=.10,lo=.36,hi=.62):
    """agua que cae o bruma: blanco con hilos verticales; la densidad va en el color por vértice"""
    if nom in MAT:return MAT[nom]
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links.new;n.clear();o=n.new('ShaderNodeOutputMaterial');g=n.new('ShaderNodeNewGeometry')
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(fx,.35,fz);L(g.outputs['Position'],mp.inputs[0]);t=n.new('ShaderNodeTexNoise');t.inputs['Detail'].default_value=6;t.inputs['Roughness'].default_value=.62;t.inputs['Scale'].default_value=1;L(mp.outputs[0],t.inputs['Vector'])
    r=n.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=lo;r.inputs[2].default_value=hi;L(t.outputs[0],r.inputs[0]);a=n.new('ShaderNodeVertexColor');a.layer_name='col';sp=n.new('ShaderNodeSeparateColor');L(a.outputs[0],sp.inputs[0])
    k=n.new('ShaderNodeMath');k.operation='MULTIPLY';L(r.outputs[0],k.inputs[0]);L(sp.outputs[0],k.inputs[1]);k2=n.new('ShaderNodeMath');k2.operation='ADD';k2.use_clamp=True;k3=n.new('ShaderNodeMath');k3.operation='MULTIPLY';L(sp.outputs[1],k3.inputs[0]);k3.inputs[1].default_value=1;L(k.outputs[0],k2.inputs[0]);L(k3.outputs[0],k2.inputs[1])
    d=n.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(.86,.93,.94,1);l=n.new('ShaderNodeBsdfTranslucent');l.inputs[0].default_value=(.86,.94,.95,1);x=n.new('ShaderNodeMixShader');x.inputs[0].default_value=.4;L(d.outputs[0],x.inputs[1]);L(l.outputs[0],x.inputs[2])
    tr=n.new('ShaderNodeBsdfTransparent');y=n.new('ShaderNodeMixShader');L(k2.outputs[0],y.inputs[0]);L(tr.outputs[0],y.inputs[1]);L(x.outputs[0],y.inputs[2]);L(y.outputs[0],o.inputs[0]);MAT[nom]=m;return m
def cortina(x0,x1,zt,f,dens,m,nx=220,nz=80):
    """hoja de agua entre x0 y x1: f(x,t) da y,z,dx; dens(u,t,x) da (hilos, fondo) de 0 a 1"""
    u,t=np.meshgrid(np.linspace(0,1,nx),np.linspace(0,1,nz));x=x0+(x1-x0)*u;y,z,dx=f(x,t);P=np.stack([x+dx,y,z],-1).reshape(-1,3);i=np.arange(nx*nz).reshape(nz,nx);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    a,b=dens(u,t,x);malla(P,F,m,np.clip(np.stack([a+0*u,b+0*u,0*u],-1),0,1).reshape(-1,3),True)
def nieblam():
    if 'niebla' in MAT:return MAT['niebla']
    m=bpy.data.materials.new('niebla');m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links.new;n.clear();o=n.new('ShaderNodeOutputMaterial');lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5
    d=n.new('ShaderNodeBsdfTranslucent');d.inputs[0].default_value=(.9,.95,.95,1);t=n.new('ShaderNodeBsdfTransparent');x=n.new('ShaderNodeMixShader');q=n.new('ShaderNodeMath');q.operation='POWER';iv=n.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;L(lw.outputs['Facing'],iv.inputs[1]);L(iv.outputs[0],q.inputs[0]);q.inputs[1].default_value=2.6
    k=n.new('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=.10;L(q.outputs[0],k.inputs[0]);L(k.outputs[0],x.inputs[0]);L(t.outputs[0],x.inputs[1]);L(d.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0]);MAT['niebla']=m;return m
@esc
def hgo():  # Prismas Basálticos
    nueva(H=6.5,fov=48,hz=.55,mob=(.66,.56),bruma=(260,.35,60))
    r=kit.rng;V=[];F=[];n=0;col=[];R=.74;Y0=62;pa=[]
    prof=np.array([(-.3,.18),(-.05,.24),(.15,.33),(.3,.36),(.42,.27),(.5,.13),(.56,.10),(.615,.15),(.64,.30),(.69,.31),(.715,.15),(.77,.07),(.85,.05),(.95,.02),(1.05,.0),(1.3,.0)])
    cau=lambda x:np.exp(-((x-X(.665,Y0))/2.4)**2)
    for i in range(-84,85):
        for j in range(0,22):
            x=i*R*1.5*1.02;y=Y0-7+j*R*1.732+(i%2)*R*.866;u=x/(2*kit.E.t*Y0)+.5
            if u<-.16 or u>1.16:continue
            y+=9*np.sin((u-.66)*3.2)**2*-1;top=Z(np.interp(u,prof[:,0],prof[:,1]),Y0)
            h=top*np.clip(.10+.13*j+.10*(ruido(i*.35,j*.5)-.5)*2,0,1.02)+r.normal(0,.35)-2*cau(x)
            if j<5:h=min(h,top*(.06+.13*j)+r.uniform(-1.2,2.2)*(j>0))
            a=np.linspace(0,2*np.pi,6,endpoint=False)+r.normal(0,.05);k=8;zs=np.linspace(-2,max(h,-1),k);ju=r.uniform(.93,1.0,k);dx=np.cumsum(r.normal(0,.02,k));P=np.stack([np.c_[x+dx[q]+R*ju[q]*np.cos(a),y+R*ju[q]*np.sin(a),np.full(6,zs[q])] for q in range(k)]).reshape(-1,3)
            P=np.r_[P,[(x+dx[-1],y,zs[-1]+.12)]];ii=np.arange(6*k).reshape(k,6);jj=np.roll(ii,-1,1);Q=np.stack([ii[:-1],jj[:-1],jj[1:],ii[1:]],-1).reshape(-1,4);t=[(ii[-1,q],jj[-1,q],6*k) for q in range(6)]
            pa.append((P,[Q,np.array(t)]));tono=r.uniform(.75,1.2);mu=sm(.45,.7,ruido(x*.2+4,j*.6))
            b=np.array(C('#8a7462'))*tono;g=np.array(C('#5e7038'));cc=np.repeat(b[None],len(P),0);cc[-7:]=cc[-7:]*(1-mu)+g*mu;w=sm(2.4,.2,P[:,2])[:,None]*.6;cc=cc*(1-w)+np.array(C('#3a3a30'))*w;col.append(cc)
    v,f=junta(pa);malla(v,f,mat('basalto',rug=.8,var=.24,esc=.9,rel=.45,attr=True,esp=.3,escz=2.5),np.concatenate(col),False)
    # cascada
    x0=X(.665,Y0);zt=Z(.295,Y0);ct=lambda x,t:x0+(x-x0)
    for j in range(3):
        c=aguablanca('cae%d'%j,(7,4,11)[j],(.20,.13,.30)[j],.36,(.58,.64,.70)[j])
        def hoja(x,t,j=j):e=t*5+.35*fbm(x*1.2+j,x*0,2);k=np.floor(e)+sm(0,.45,e-np.floor(e));return Y0-3.2-1.0*k-.35*j-1.4*np.sqrt(t),zt*(1-t),(x-x0)*(.55*t+.10*np.sin(e*6.283)*t)
        def den(u,t,x,j=j):v=sm(.28,.48,fbm(x*1.1+3+t*.8,t*2+7,3));w=sm(0,.14,u)*sm(1,.86,u);return w*(.35+.9*v)*(1-.25*j),w*v*(.40-.18*j)
        cortina(x0-1.25,x0+1.25,zt,hoja,den,c,110,120)
    for j in range(4):
        c=aguablanca('bruma%d'%j,.35,.45,.30,.72);h=5.5-j*.6
        cortina(x0-6.5,x0+6.5,h,lambda x,t,j=j:(Y0-10.5-1.6*j+0*x,h*(1-t)-.2,0*x),lambda u,t,x:(.45*np.exp(-((u-.5)/.23)**2)*sm(0,.8,t),0*u),c,70,30)
    def o(x,y):d=np.hypot((x-x0)/1.4,y-(Y0-11));return .25+sm(13,2,d+7*(fbm(x/2,y/2,4)-.45))*1.5
    mar(0,7,Y0+30,'#1c4a40',.9,.35,.06,o,'#4f9a86')
    # rocas de la orilla
    def pie(s):
        def q(x,y,z):return np.sqrt(x*x+y*y*1.3+z*z*2)-1+.7*(fbm3(x*1.1+s,y*1.1,z*1.1,4)-.5)
        o=implicita(q,((-1.7,1.7),)*3,.11,mat('piedra','#6a6052',.9,.25,.5,.4),None,True,'p');bpy.context.scene.collection.objects.unlink(o);return o
    Pz=[pie(s) for s in (1,5,9)];u=r.uniform(-.05,1.05,260);y=r.uniform(12,46,260);k=np.abs(u-.6)>.22+.1*r.random(260);esparce(Pz,np.c_[X(u,y),y,-.2+0*y][k],r.uniform(.35,1.5,k.sum()))
    u=r.uniform(-.13,1.13,900);y=Y0+r.uniform(18,42,900);esparce(ARB(alto=9,copa=3.8,hojas=1500,tam=.36),np.c_[X(u,Y0),y,Z(np.interp(u,prof[:,0],prof[:,1]),Y0)-3.2][(u<.42)|(u>2)],r.uniform(.6,1.,((u<.42)).sum()));k=(u>.80);esparce([mata(1.2,380,'#55702f',.18,s) for s in (1,2)],np.c_[X(u,Y0),Y0+r.uniform(6,16,900),Z(np.interp(u,prof[:,0],prof[:,1]),Y0)+.2][k],.9)
    terreno(lambda x,y:np.full(np.shape(x),Z(.40,Y0))*sm(Y0+12,Y0+20,y)-3,Y0+8,400,lambda x,y,z,p:mezcla('#48602f',('#3a4d28',fbm(x/9,y/9,3))),120,300)
@esc
def sin():  # Faro de Mazatlán
    nueva(H=14,fov=42,hz=.66,mob=(.69,.56),bruma=(5200,.55,250))
    Y0=620;p1=np.array([(.36,.70),(.40,.655),(.44,.60),(.49,.52),(.54,.42),(.59,.32),(.635,.235),(.665,.185),(.69,.165),(.72,.165),(.75,.19),(.785,.255),(.82,.34),(.86,.43),(.90,.51),(.94,.60),(.97,.665),(1.0,.72)])
    m=monte([(-.3,.80),(.35,.80)]+[tuple(p) for p in p1]+[(1.3,.85)],Y0,130,.36,60,-6,1.5,.01,1,sube=1.0);q=monte([(-.3,.60),(-.05,.585),(.08,.62),(.2,.635),(.34,.655),(.5,.70),(1.3,.72)],5200,700,.4,260,-6,semi=4);w=monte([(-.3,.76),(.94,.74),(.99,.62),(1.03,.55),(1.1,.5),(1.3,.5)],820,130,.3,60,-6,semi=2)
    def f(x,y):h=np.maximum(np.maximum(m(x,y),q(x,y)),w(x,y))-6;return h+sm(0,14,h)*5*(fbm(x/16,y/16,5,True)-.6)
    def c(x,y,z,p):b=bosquecolor(x,y,z,p,'#4d6a32','#76803f','#a5835f',40,.44,.12);t=sm(16,5,z+9*(fbm(x/18,y/18,4)-.5))[...,None];r=mezcla('#9c7a5c',('#6d5444',sm(.42,.62,fbm(x/12,z/7,4))));o=b*(1-t)+r*t;k=sm(3,.4,z)[...,None];return o*(1-k)+np.array(C('#3b332c'))*k
    o_=terreno(f,240,7000,c,1100,1500,rel=.7,esc=5)
    def o(x,y):
        h=f(x,y);return sm(-6,-.5,h)*.85+sm(-2.4,-.4,h+3*(fbm(x/7,y/7,4)-.45))*1.+sm(.60,.67,fbm(x/40,y/9,4))*.75*sm(1500,200,y)
    mar(0,16,60000,'#0b4f63',4,.45,.09,o,'#2a9fa0',700)
    # faro
    x,y=X(.704,Y0),Y0;z=en(f,x,y)-2.5;k=2.1;b=lambda *a:(caja(*[v*k for v in a])[0]+[x,y,z],caja(0,1,0,1,0,1)[1]);t=lambda p,n=20:torno([(r*k,h*k) for r,h in p],n,(x,y,z))
    pon([b(-6,6,-4,4,-3,4.2),b(-3,3,-3,3,4.2,9.5)],mat('faro','#f1ece0',.8,.05,3));pon([b(-6.3,6.3,-4.3,4.3,4.2,4.7),b(-3.3,3.3,-3.3,3.3,9.3,9.8)],mat('faror','#b8452f',.7));pon(t([(1.9,9.8),(1.8,12.2),(2.5,12.2),(2.5,12.5),(1.5,12.5)]),mat('faro'),True);pon(t([(1.45,12.5),(1.45,14.6)]),mat('lente','#ffe2a0',.2,0,luz=9),True);pon(t([(1.8,14.6),(1.7,14.8),(1.1,15.7),(.2,16.2),(.12,17.4)]),mat('faror'),True)
    pon([cuadro(*(np.array([xx,zz,1.1,1.7])*k),4.02*k) for xx in (-4.6,-2.4,0,2.4,4.6) for zz in (1.2,)],vidrio(1)) .location=(x,y,z)
    E.faro=(.704,z+13.5*k)
    esparce(ARB(alto=5,copa=2.8,hojas=600,tam=.42),siembra(16000,420,900,peso=lambda x,y,z,p:sm(12,22,z)*sm(1.1,.5,p)*sm(.36,.55,fbm(x/26,y/26,3))),1.);
    barca(X(.30,105),105,0,.3,11,'#efe9dc','#2f7f8c',2);barca(X(.19,190),190,0,-.4,14,'#e6dcc6','#c4552d',2)
@esc
def qroo():  # Tulum
    nueva(H=9,fov=46,hz=.60,mob=(.70,.56),bruma=(2600,.4,200))
    Y0=120;T=lambda u:X(u,Y0);G=lambda v:Z(v,Y0);co=np.array([(.30,.76),(.40,.74),(.455,.70),(.49,.56),(.52,.47),(.58,.44),(.66,.43),(.75,.42),(.85,.43),(.95,.41),(1.2,.38)])
    m=mat('roca',rug=.92,var=.2,esc=2.4,rel=1.,attr=True,esp=.15);c=rocacol('#b9ab90','#7a705f','#ddd2b8',6,'#6b7a48',0)
    fr=lambda x:Y0-6+7*(fbm(x/22,x*0+3,3)-.5)-26*sm(.80,1.15,x/(2*kit.E.t*Y0)+.5)+60*sm(.48,.36,x/(2*kit.E.t*Y0)+.5)
    def q(x,y,z):
        n=3.4*(fbm3(x/6,y/6,z/6,5,True)-.62)+.9*(fbm3(x/1.8,y/1.8,z/1.8,3)-.5);u=x/(2*kit.E.t*Y0)+.5;t=Z(np.interp(u,co[:,0],co[:,1]),Y0);return np.maximum(fr(x)-y+n-1.8*sm(0,1,1-z/np.maximum(t,1))+2.2*np.exp(-((z-2.5)/2.)**2),z-t+n*.12)
    implicita(q,((T(.30),T(1.16)),(70,Y0+40),(-3,G(.36))),.5,m,c)
    f=lambda x,y:np.where(y>fr(x)+2,Z(np.interp(x/(2*kit.E.t*Y0)+.5,co[:,0],co[:,1]),Y0)-.15,-6)+.5*fbm(x/9,y/9,3)-.3
    kit.E.f=f;g=mezcla
    ys,xs=np.mgrid[Y0-4:Y0+90:150j,T(.34):T(1.4):420j];ys=ys+(fr(xs)-Y0+8);rejilla(xs,ys,Z(np.interp(xs/(2*kit.E.t*Y0)+.5,co[:,0],co[:,1]),Y0)-.1+.6*fbm(xs/9,ys/9,3)-.25,mat('pasto',rug=.95,var=.2,esc=2,rel=.4,attr=True),mezcla('#7f9440',('#5f7a34',sm(.4,.65,fbm(xs/8,ys/8,4))),('#cbbd97',sm(.6,.7,fbm(xs/14+5,ys/14,3)))))
    # El Castillo
    x,y=T(.70),Y0+12;z=en(f,x,y)-.6;pi=mat('piedra','#c2b597',.93,.22,1.1,.45);P=[caja(-15,15,-7,8,-1,3.4,.5),caja(-8,8,-5.4,7,3.4,8.2,.7),caja(-6.1,6.1,-3.5,5,8.2,11.8,.15),caja(-6.5,6.5,-3.9,5.4,11.1,11.5),caja(-6.4,6.4,-3.8,5.3,11.8,12.3),caja(-14.4,-9,-5,4,3.4,6.6,.15),caja(9,14.4,-5,4,3.4,6.6,.15),caja(-14.7,-8.7,-5.3,4.3,6.4,6.9),caja(8.7,14.7,-5.3,4.3,6.4,6.9)]+escalera(5.4,8.2,6.2,-11.4,18)
    o=pon(P,pi);o.location=(x,y,z);o.rotation_euler=(0,0,-.32);d=pon([cuadro(a,8.3,1.35,2.2,-3.55) for a in (-2.6,0,2.6)]+[cuadro(a,3.5,1.1,2,-5.05) for a in (-12.8,-10.6,10.6,12.8)],mat('hueco','#1d1a16'));d.location=o.location;d.rotation_euler=o.rotation_euler
    for u,yy,w in ((.565,Y0+16,3.2),(.885,Y0+14,3.8)):
        x,yq=T(u),yy;z=en(f,x,yq)-.5;o=pon([caja(-w,w,-w,w,-1,1.4,.2),caja(-w*.8,w*.8,-w*.8,w*.8,1.4,4.6,.15),caja(-w*.88,w*.88,-w*.88,w*.88,4.2,4.8)],pi);o.location=(x,yq,z);o.rotation_euler=(0,0,.2);d=pon([cuadro(0,1.5,1.1,2.1,-w*.8,.05)],mat('hueco'));d.location=o.location;d.rotation_euler=o.rotation_euler
    PA=[palma(9,24,3.4,semi=s,curva=k) for s,k in ((1,1.4),(2,.6),(3,2.2))]
    for u,dy,e,k in ((.525,8,.8,2),(.60,24,1.0,0),(.80,22,1.05,1),(.835,6,.75,0),(.945,8,.95,2),(.98,20,1.05,1),(.64,30,.9,1)):x=T(u);yy=max(fr(x),Y0-20)+dy;esparce([PA[k]],[(x,yy,en(f,x,yy)-.3)],e)
    esparce([mata(1.1,320,'#5b7a33',.18,s) for s in (1,2,3)],siembra(5200,85,190,peso=lambda x,y,z,p:(y>fr(x)+4)*(z>3)*(np.hypot(x-T(.70),(y-Y0-10)*.9)>17)*sm(.36,.56,fbm(x/8,y/8,3))),kit.rng.uniform(.5,1.1))
    esparce(ARB(alto=6,copa=3,hojas=1100,tam=.32),siembra(900,Y0+20,230,peso=lambda x,y,z,p:(z>3)*(np.hypot(x-T(.70),y-Y0-12)>20)*.8),.9)
    # playa
    ar=lambda x,y:-1.4+3.4*sm(0,1,(y-(Y0+4)-40*sm(.40,.16,x/(2*kit.E.t*Y0)+.5))/38)*sm(.60,.46,x/(2*kit.E.t*Y0)+.5)
    ys,xs=np.mgrid[60:330:200j,T(-.6):T(.62):400j];rejilla(xs,ys,ar(xs,ys)+.2*fbm(xs/8,ys/8,3),mat('arena','#efe2c4',.95,.06,3,.1));esparce(PA+ARB(alto=6,copa=3.2,hojas=800,tam=.4),siembra(1500,Y0+44,320,lambda x,y:ar(x,y),lambda x,y,z,p:(x<T(.47))*(z>1.7)*.6),kit.rng.uniform(.6,1.))
    def o(x,y):
        h=ar(x,y);d=np.maximum(fr(x)-y,0);d=np.where(x>T(.45),d,99);return .30+.65*np.maximum(np.exp(-d/34),sm(-1.4,-.2,h)*(y>Y0-20)*(x<T(.5)))+sm(2.6,.3,d+4*(fbm(x/3,y/3,4)-.45))+sm(-.5,-.05,h+.7*(fbm(x/6,y/6,4)-.5))*(x<T(.52))*1.1+sm(.61,.67,fbm(x/30,y/5,4))*.7*sm(500,120,y)-.35*sm(200,900,y)
    mar(0,7,60000,'#0b6b86',2.4,.3,.07,o,'#35c4b8')
@esc
def chis():  # Cañón del Sumidero
    nueva(H=26,fov=48,hz=.80,mob=(.665,.56),bruma=(3600,.62,900))
    cx=lambda y:X(.62,1000)+190*np.sin(y/900-.7)*sm(200,1200,y)+(y-300)*.10
    def f(x,y):
        d=x-cx(y);s=np.where(d>0,1,-1);w=62+.03*y+26*(fbm(y/260+s*3,y*0+2,3)-.5)*2;a=np.abs(d)-w-60*(fbm(x/150+s,y/150,5,True)-.62);H1=np.minimum(np.where(d>0,50+.20*y*(.75+.5*fbm(y/500+2,x*0+1,3)),30+.115*y*(.7+.6*fbm(y/420+7,x*0+4,3))),760)
        t=np.clip(a/(60+.05*y),0,1.6);e=t**.75;k=e*5.5;te=.55*sm(260,700,y);e=(np.floor(k)+sm(.25,.95,k-np.floor(k)))/5.5*te+e*(1-te);h=H1*np.minimum(e,1.12)+np.maximum(a-190,0)*.16;return np.where(a>0,h,-4)+sm(0,60,a)*26*(fbm(x/46,y/46,5,True)-.6)
    def c(x,y,z,p):
        n=fbm(x/60,z/18+y/90,5);r=mezcla('#b39c7f',('#7c6a58',sm(.42,.62,n)),('#d6c3a2',sm(.55,.72,fbm(x/30+4,z/160+y/60,4))*.7),('#9d6f4e',sm(.58,.7,fbm(x/90,z/60+y/120,3))*.5));v=mezcla('#35592c',('#557338',sm(.4,.62,fbm(x/50,y/50,4))));t=sm(.60,.42,p+.35*(fbm(x/70+2,y/70+z/90,4)-.5))[...,None];o=r*(1-t)+v*t;k=sm(14,3,z)[...,None];return o*(1-k*.6)+np.array(C('#5a5040'))*k*.6
    terreno(f,45,9000,c,1500,1500,rel=.75,esc=16)
    mar(0,24,9000,'#1f5a48',4,.3,.05,lambda x,y:sm(.6,.7,fbm(x/40,y/12,3))*.3,'#3c8a70')
    esparce(ARB(alto=11,copa=5.5,hojas=700,tam=.8),siembra(60000,60,2600,peso=lambda x,y,z,p:(z>7)*sm(1.5,.8,p)*np.maximum(sm(.34,.52,fbm(x/70,y/70,3)),(y<420)*1.)),kit.rng.uniform(.6,1.1))
    barca(X(.60,120),120,0,1.2,11,'#efe9dc','#c4552d',2);barca(X(.655,330),330,0,1.5,14,'#e6dcc6','#2f7f8c',2)
@esc
def chih():  # Barrancas del Cobre
    nueva(H=1500,fov=52,hz=.40,mob=(.68,.56),bruma=(21000,.68,2600))
    def f(x,y):
        a=fbm(x/4200+3.3,y/5200+1,6,True);b=fbm(x/1500+7,y/1700,5,True);k=np.clip((a-.52)*3.1+.20*(b-.6),-.35,1);rio=np.abs(x-1400*np.sin(y/3200)-1100)/2600;k=np.minimum(k,rio*1.1-.32);e=np.clip((k+.35)/1.1,0,1);t=e*7;e=(np.floor(t)+sm(.35,.95,t-np.floor(t)))/7*.72+e*.28+.10*(fbm(x/800,y/800,5,True)-.6)
        h=1500*e;return h+150*(fbm(x/520,y/520,6,True)-.6)+90*(fbm(x/2600,y/2600,2)-.5)+260*sm(16000,30000,y)*fbm(x/5000,y/5000+2,4)-120-900*sm(3200,1300,y)*0
    def c(x,y,z,p):
        s=fbm(x/1800,y/1800,3)*120;n=np.sin((z+s)/38)*.5+.5;r=mezcla('#b06c48',('#8a4a34',sm(.45,.8,n)),('#d79a6c',sm(.6,.9,np.sin((z+s)/71+1)*.5+.5)*.8),('#77503f',sm(.5,.7,fbm(x/160,z/40,4))*.7));v=mezcla('#4c5f35',('#6d6f40',sm(.4,.62,fbm(x/400,y/400,4))));t=sm(.26,.08,p+.2*(fbm(x/300,y/300,4)-.5))[...,None];return r*(1-t)+v*t*.95
    terreno(f,1500,52000,c,1300,1500,rel=.8,esc=45)
    # mirador con pinos
    pr=np.array([(-.3,.80),(.0,.84),(.2,.90),(.36,.985),(.45,1.08),(.75,1.12),(.84,1.0),(.90,.90),(.96,.82),(1.05,.74),(1.3,.70)])
    def g(x,y):return Z(np.interp(x/(2*kit.E.t*70)+.5,pr[:,0],pr[:,1]),70)+3.4*(fbm(x/8,y/8,5,True)-.6)-.09*np.maximum(y-70,0)**1.5+(y-70)*.12*(y<70)
    terreno(g,28,125,lambda x,y,z,p:mezcla('#a9714f',('#77493a',sm(.45,.62,fbm(x/4,y/4,4))),('#6b6b3a',sm(.35,.15,p)*.7)),260,900,rel=.6,esc=1.6)
    PI=[pino(17,3.3,'#2b5136',3000,s) for s in (1,2,3)]
    for u,y,e in ((.93,64,.92),(.975,72,1.05),(.885,74,.62),(1.02,60,.9),(.03,66,.75),(.085,74,.6),(-.02,70,.9),(.16,72,.42)):x=X(u,y);esparce(PI,[(x,y,en(g,x,y)-.4)],e)
    esparce([mata(.9,300,'#5b6b34',.14,s) for s in (1,2)],siembra(700,34,86,g,lambda x,y,z,p:sm(.42,.6,fbm(x/7,y/7,3))),1.)
    esparce([pino(30,7,'#2f5236',260,s) for s in (1,2)],siembra(30000,2200,11000,f,lambda x,y,z,p:sm(.5,.2,p)*sm(.4,.55,fbm(x/700,y/700,3))),1.1)
@esc
def dgo():  # Puente Baluarte
    nueva(H=430,fov=50,hz=.40,mob=(.665,.60),bruma=(5200,.62,900))
    Y0=1150;zt=Z(.44,Y0);x1,x2=X(.505,Y0),X(.835,Y0);xm=(x1+x2)/2
    q=monte([(-.3,.20),(-.05,.16),(.1,.22),(.25,.29),(.4,.33),(.52,.35),(.65,.33),(.78,.27),(.9,.19),(1.03,.13),(1.3,.18)],5200,1500,.5,520,-300,semi=2);q2=monte([(-.3,.33),(.0,.30),(.2,.24),(.38,.25),(.5,.29),(.65,.26),(.8,.24),(1.,.28),(1.3,.3)],9000,1800,.4,700,-300,semi=6)
    def f(x,y):
        d=x-xm-120*np.sin(y/700);a=np.abs(d)/520;v=-60+(zt+70)*sm(.10,1.12,a+.22*(fbm(x/260,y/260,5,True)-.62));v=np.minimum(v,zt-14+np.maximum(np.abs(x-xm)-420,0)*.22*sm(0,300,np.abs(y-Y0)+60));v=v+50*(fbm(x/120,y/120,5,True)-.6)*sm(.1,.4,a)
        return np.maximum(np.maximum(v*sm(4200,2200,y),q(x,y)-300),q2(x,y)-300)-0
    terreno(f,420,14000,lambda x,y,z,p:bosquecolor(x,y,z,p,'#31532f','#4b6a38','#94806a',160,.50,.12),1200,1500,rel=.75,esc=18)
    co=mat('concreto','#d5d2c8',.75,.06,14);ac=mat('acero','#e9e6dc',.5);P=[caja(X(.12,Y0),X(1.12,Y0),Y0-10,Y0+10,zt,zt+4),caja(X(.12,Y0),X(1.12,Y0),Y0-10.4,Y0-9.6,zt+4,zt+5.4)];cab=[]
    for x in (x1,x2):
        z0=en(f,x,Y0)-20
        for s in (-1,1):
            P+= [(np.concatenate([gira(caja(x-5,x+5,Y0+s*16-4,Y0+s*16+4,0,1)[0],0)])*[1,1,0]+0,caja(0,1,0,1,0,1)[1])] if 0 else []
            for a,b,ya,yb,w in ((z0,zt-6,9,17,5.5),(zt-6,zt+70,17,7,4.6),(zt+70,zt+118,4.2,4.2,4.4)):
                v=np.array([(x-w,Y0+s*ya-3.4,a),(x+w,Y0+s*ya-3.4,a),(x+w,Y0+s*ya+3.4,a),(x-w,Y0+s*ya+3.4,a),(x-w*.9,Y0+s*yb-3,b),(x+w*.9,Y0+s*yb-3,b),(x+w*.9,Y0+s*yb+3,b),(x-w*.9,Y0+s*yb+3,b)]);P.append((v,caja(0,1,0,1,0,1)[1]))
        P.append(caja(x-4.6,x+4.6,Y0-18,Y0+18,zt-9,zt-3))
        for k in range(1,15):
            for s in (-1,1):
                L_=(x2-x1)/2*k/14.4;xb=x+s*L_
                for w in (-9,9):cab.append(tubo([(x,Y0+w*.35,zt+62+k*3.7),(xb,Y0+w,zt+4)],.55,5))
    for u in (.16,.24,.32,.405,.93,1.01):
        x=X(u,Y0);z0=en(f,x,Y0)-15
        if z0<zt-8:P.append(caja(x-4,x+4,Y0-7,Y0+7,z0,zt,.6))
    pon(P,co);pon(cab,ac,True);pon([caja(X(u,Y0)-.5,X(u,Y0)+.5,Y0-9.6,Y0-9,zt+5.4,zt+8) for u in np.linspace(.13,1.1,46)],mat('farol','#ffd48a',.4,0,luz=8))
    esparce([pino(26,6.5,'#2b5033',500,s) for s in (1,2,3)]+ARB(alto=18,copa=8,hojas=350,tam=1.5)[:1],siembra(42000,430,3600,peso=lambda x,y,z,p:sm(.75,.45,p)*sm(.3,.5,fbm(x/160,y/160,3))*((np.abs(y-Y0)>26)|(z<zt-60))),kit.rng.uniform(.6,1.1))
@esc
def mex():  # Nevado de Toluca y sus lagunas
    nueva(H=165,fov=50,hz=.42,mob=(.68,.58),bruma=(7000,.42,900))
    q=monte([(-.3,.37),(-.1,.33),(.02,.35),(.14,.30),(.24,.33),(.34,.27),(.42,.29),(.50,.22),(.555,.15),(.585,.10),(.605,.08),(.625,.125),(.66,.19),(.70,.20),(.74,.175),(.785,.115),(.81,.09),(.835,.125),(.88,.18),(.94,.23),(1.02,.27),(1.12,.24),(1.3,.3)],2900,900,.62,230,0,1.05,.003,3)
    L1=(X(.52,1300),1300,380,330);L2=(X(.86,1150),1150,150,150)
    def lag(L_,x,y):return np.hypot((x-L_[0])/L_[2],(y-L_[1])/L_[3])+.5*(fbm(x/150,y/150,3)-.5)
    def f(x,y):
        h=q(x,y)+36*fbm(x/260,y/260,5)+14*(fbm(x/45,y/45,4,True)-.6);dm=130*np.exp(-((x-X(.665,1180))/120)**2-((y-1230)/150)**2);h=h+dm*(1+.4*(fbm(x/40,y/40,4)-.5));b=np.minimum(lag(L1,x,y),lag(L2,x,y));return np.maximum(h-10,2)*sm(.95,1.5,b)-8*sm(1.05,.7,b)+3
    def c(x,y,z,p):
        n=fbm(x/90,y/90+z/60,5);r=mezcla('#857468',('#5e524c',sm(.42,.62,n)),('#a8907a',sm(.55,.7,fbm(x/50+5,z/140,4))*.7),('#7d7355',sm(.25,.1,p)*sm(120,30,z)*.6));s=sm(-.06,.14,(z-260)/620+(fbm(x/120,y/120,5)-.48)*.95-p*.32)*sm(110,230,z);s=np.maximum(s,sm(.60,.66,fbm(x/60+3,y/60,4))*sm(8,60,z)*.9);return r*(1-s[...,None])+np.array(C('#eef2f5'))*s[...,None]
    terreno(f,330,6500,c,1300,1500,rel=.8,esc=14)
    for L_,k in ((L1,'#0f5560'),(L2,'#11685f')):
        ys,xs=np.mgrid[L_[1]-L_[3]*1.45:L_[1]+L_[3]*1.45:3j,L_[0]-L_[2]*(1.45 if L_ is L2 else 1.9):L_[0]+L_[2]*(1.45 if L_ is L2 else 1.5):3j];rejilla(xs,ys,0*xs-.5+.01*(L_ is L2),agua('lag'+k,k,5,.10,.03))
