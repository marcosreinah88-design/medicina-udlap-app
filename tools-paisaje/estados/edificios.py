from kit import *
import kit
def cuadro(x,z,w,h,y,e=.0):   # rectángulo vertical que mira a la cámara (normal -y)
    return np.array([(x-w/2,y-e,z),(x+w/2,y-e,z),(x+w/2,y-e,z+h),(x-w/2,y-e,z+h)],'f8'),np.array([(0,1,2,3)])
def lado(y,z,w,h,x,s):
    return np.array([(x,y-w/2*s,z),(x,y+w/2*s,z),(x,y+w/2*s,z+h),(x,y-w/2*s,z+h)],'f8')[::1],np.array([(0,1,2,3)])
def multi(grupos,mats,nom,liga=False,suave=False):
    P=[];mi=[]
    for k,g in enumerate(grupos):
        for v,f in g:
            fs=f if isinstance(f,list) else [f]
            for q in fs:P.append((v,q));mi.append((k,len(q),q.shape[1]))
    V,F=junta(P);t=[np.full(n,k) for k,n,c in mi if c==3];q=[np.full(n,k) for k,n,c in mi if c==4];return malla(V,F,mats,None,suave,nom,liga,np.concatenate(t+q))
def vidrio(on=True):
    return mat('vent1','#34393c',.25,0,luz=1.5,esp=.5,lc='#ffb765') if on else mat('vent0','#2a3036',.25,0,esp=.5)
def casa(col='#d9a441',w=8,d=7,pisos=2,semi=1,techo='plano',teja='#a5532f',liga=False,luz=.55):
    """casa de pueblo: puerta, ventanas con marco, pretil o techo de teja"""
    r=np.random.default_rng(semi);h=3.3*pisos;mu=[caja(-w/2,w/2,-d/2,d/2,-6,h)];ma=[];v0=[];v1=[];te=[];n=max(2,int(w/2.4))
    for p in range(pisos):
        for i in range(n):
            x=-w/2+w*(i+.5)/n;pu=p==0 and i==r.integers(0,n);hh=2.2 if pu else 1.5;z=p*3.3+(.05 if pu else .95);g=v1 if r.random()<luz else v0
            g.append(cuadro(x,z,.95,hh,-d/2,.03))
            for a in ((x-.58,x-.47),(x+.47,x+.58)):ma.append(caja(a[0],a[1],-d/2-.1,-d/2,z,z+hh))
            ma.append(caja(x-.62,x+.62,-d/2-.12,-d/2,z+hh,z+hh+.16))
            if p and r.random()<.6:ma.append(caja(x-.75,x+.75,-d/2-.6,-d/2,z-.2,z-.08))
        for i in range(max(1,int(d/3))):
            y=-d/2+d*(i+.5)/max(1,int(d/3))
            for s in (-1,1):(v1 if r.random()<luz else v0).append((np.array([(s*(w/2+.03),y-.45*s,p*3.3+.95),(s*(w/2+.03),y+.45*s,p*3.3+.95),(s*(w/2+.03),y+.45*s,p*3.3+2.4),(s*(w/2+.03),y-.45*s,p*3.3+2.4)]),np.array([(0,1,2,3)])))
    if techo=='plano':ma+= [caja(-w/2-.12,w/2+.12,-d/2-.12,-d/2+.2,h,h+.45),caja(-w/2-.12,w/2+.12,d/2-.2,d/2+.12,h,h+.45),caja(-w/2-.12,-w/2+.2,-d/2,d/2,h,h+.45),caja(w/2-.2,w/2+.12,-d/2,d/2,h,h+.45)];te.append(caja(-w/2+.2,w/2-.2,-d/2+.2,d/2-.2,h,h+.1))
    else:
        a=w/2+.6;b=d/2+.6;c=h+d*.28;te.append((np.array([(-a,-b,h-.1),(a,-b,h-.1),(a,0,c),(-a,0,c),(a,b,h-.1),(-a,b,h-.1)]),np.array([(0,1,2,3),(3,2,4,5)])));mu.append((np.array([(-w/2,-d/2,h),(-w/2,d/2,h),(-w/2,0,c-.2),(w/2,-d/2,h),(w/2,d/2,h),(w/2,0,c-.2)]),np.array([(0,2,1),(3,4,5)])))
    return multi([mu,ma,v0,v1,te],[mat('muro'+col,col,.9,.1,2.5),mat('marco','#cfc4aa',.85,.05),vidrio(0),vidrio(1),mat('teja'+teja,teja,.9,.25,.6) if techo!='plano' else mat('azotea','#8d7f6c',.95,.2,2)],'casa',liga)
def cupula(r,h=None,c=(0,0,0),linterna=True,n=28):
    h=h or r*1.05;a=np.linspace(0,np.pi/2*.97,12);p=[(r*np.cos(t),h*np.sin(t)) for t in a]
    if linterna:q=r*.17;p+=[(q,h),(q,h+r*.42),(q*1.35,h+r*.42),(q*1.1,h+r*.58),(.02,h+r*.8),(.02,h+r*1.15)]
    return torno(p,n,c)
def torre(x,y,w,cuerpos,z0=0,cup=True):
    """torre de iglesia por cuerpos; regresa (muros, vanos, cupula)"""
    m=[];v=[];z=z0;k=w
    for i,h in enumerate(cuerpos):
        m.append(caja(x-k/2,x+k/2,y-k/2,y+k/2,z,z+h));m.append(caja(x-k*.57,x+k*.57,y-k*.57,y+k*.57,z+h-.45,z+h))
        if i:
            q=k*.36;zz=z+h*.16;hh=h*.42;a=np.linspace(0,np.pi,9)
            for ry in range(4):
                g=[(-q/2,0),(q/2,0)]+[(q/2*np.cos(t),hh+q/2*np.sin(t)) for t in a];vv=np.array([(px,-k/2-.04,zz+pz) for px,pz in g]);vv=gira(vv,ry*np.pi/2)+[x,y,0];v.append((vv,np.array([(0,j,j+1) for j in range(1,len(g)-1)])))
        z+=h;k*=.84
    return m,v,[cupula(k*.5,k*.62,(x,y,z))] if cup else []
def iglesia(col='#d8b06a',cup='#b5552f',nave=(13,34,11),torres=2,cuerpos=(12,6,5),wt=5,domo=5.2,liga=False,detalle='#efe2c4',nom='iglesia'):
    w,d,h=nave;mu=[caja(-w/2,w/2,-d/2,d/2,-8,h),caja(-w*.78,w*.78,d*.1,d*.38,-8,h*.96)];de=[caja(-w/2-.3,w/2+.3,-d/2-.3,-d/2+.6,h-.1,h+.6)];va=[];cu=[]
    a=np.linspace(0,np.pi,12);de.append((np.array([(0,-d/2-.15,h+.4)]+[(w*.36*np.cos(t),-d/2-.15,h+.4+w*.2*np.sin(t)) for t in a]),np.array([(0,j,j+1) for j in range(1,12)])))
    for z,q,hh in ((0,2.6,4.2),(h*.62,1.8,1.6)):
        g=[(-q/2,0),(q/2,0)]+[(q/2*np.cos(t),hh+q/2*np.sin(t)) for t in a];va.append((np.array([(px,-d/2-.2,z+pz) for px,pz in g]),np.array([(0,j,j+1) for j in range(1,len(g)-1)])))
    for s in (-1,1):
        de.append(caja(s*2.4-.3,s*2.4+.3,-d/2-.5,-d/2,0,h*.92));de.append(caja(s*w*.42-.35,s*w*.42+.35,-d/2-.5,-d/2,0,h*.92))
        for y in np.linspace(-d*.35,0,3):va.append((np.array([(s*(w/2+.05),y-.7,h*.55),(s*(w/2+.05),y+.7,h*.55),(s*(w/2+.05),y+.7,h*.8),(s*(w/2+.05),y-.7,h*.8)]),np.array([(0,1,2,3)])))
    de.append(caja(-3.2,3.2,-d/2-.55,-d/2,5.8,6.3))
    for s in ((-1,1) if torres==2 else (-1,)):
        m,v,c=torre(s*(w/2+wt*.32),-d/2+wt*.4,wt,cuerpos);mu+=m;va+=v;cu+=c
    if domo:mu.append(torno([(domo*1.04,h*.8),(domo*1.04,h+domo*.7),(domo*1.12,h+domo*.72),(domo*1.12,h+domo*.8)],8,(0,d*.24,0)));cu.append(cupula(domo,domo*1.05,(0,d*.24,h+domo*.8)));
    return multi([mu,de,va,cu],[mat('ig'+col,col,.9,.12,2.2),mat('cantera'+detalle,detalle,.88,.12,1.2),mat('campana','#4a3a2c',.6,0,luz=1.1,lc='#ffb45a') ,mat('cup'+cup,cup,.55,.14,1.)],nom,liga)
def escalonada(base,alto,n,talud=.12,tapa=None,z0=0,y=0,x=0,cornisa=0):
    """cuerpos de una pirámide: base y tapa = lado abajo y arriba"""
    P=[];tapa=tapa or base*.35;h=alto/n
    for i in range(n):
        a=lerp(base,tapa,i/(n-1) if n>1 else 0)/2;t=h*talud
        if cornisa:P+=[caja(x-a,x+a,y-a,y+a,z0+i*h,z0+(i+.68)*h,t),caja(x-a+t*.2,x+a-t*.2,y-a+t*.2,y+a-t*.2,z0+(i+.68)*h,z0+(i+1)*h)]
        else:P.append(caja(x-a,x+a,y-a,y+a,z0+i*h,z0+(i+1)*h,t))
    return P
def escalera(w,h,fondo,y,n,z0=0,x=0,alfarda=1.2):
    """escalinata que sube hacia +y desde y; con alfardas"""
    P=[]
    for i in range(n):P.append(caja(x-w/2,x+w/2,y+fondo*i/n,y+fondo+.5,z0+h*i/n,z0+h*(i+1)/n))
    for s in (-1,1):
        a=x+s*(w/2+alfarda/2);v=np.array([(a-alfarda/2,y-.8,z0),(a+alfarda/2,y-.8,z0),(a+alfarda/2,y+fondo,z0),(a-alfarda/2,y+fondo,z0),(a-alfarda/2,y-.4,z0+.6),(a+alfarda/2,y-.4,z0+.6),(a+alfarda/2,y+fondo,z0+h+.4),(a-alfarda/2,y+fondo,z0+h+.4)]);P.append((v,caja(0,1,0,1,0,1)[1]))
    return P
def gente(n_=1):pass
def pueblo(P,cols,rot=0.,esc=1.,techo='plano',pisos=(1,2,2,3),tejas=('#a5532f','#8f4a30'),luz=.5,var=.12,w=(6,9)):
    ps=[]
    for j,c in enumerate(cols):
        r=np.random.default_rng(j+3);ps.append(casa(c,r.uniform(*w),r.uniform(6,8),int(r.choice(pisos)),j,techo if techo!='mixto' else ('teja' if j%2 else 'plano'),tejas[j%len(tejas)],luz=luz))
    esparce(ps,P,esc,rot+kit.rng.normal(0,var,len(P)))
def persona(alto=1.75,ropa='#d9d0bd',pant='#3a4250',som=False,liga=False):
    s=alto/1.75;P=[tubo([(-.1*s,0,0),(-.09*s,0,.45*s),(-.07*s,0,.9*s)],[.06*s,.07*s,.09*s]),tubo([(.1*s,0,0),(.09*s,0,.45*s),(.07*s,0,.9*s)],[.06*s,.07*s,.09*s])];T=[tubo([(0,0,.85*s),(0,0,1.15*s),(0,0,1.42*s),(0,0,1.5*s)],[.15*s,.15*s,.18*s,.07*s],10),tubo([(.18*s,0,1.4*s),(.26*s,-.05,1.12*s),(.22*s,-.2*s,.95*s)],.045*s),tubo([(-.18*s,0,1.4*s),(-.26*s,-.05,1.12*s),(-.22*s,-.2*s,.95*s)],.045*s)]
    a=np.linspace(-np.pi/2,np.pi/2,8);H=[torno([(.105*s*max(.02,np.cos(t)),1.62*s+.13*s*np.sin(t)) for t in a],12)]
    if som:H.append(torno([(.3*s,1.68*s),(.29*s,1.7*s),(.12*s,1.7*s),(.1*s,1.82*s),(.01,1.83*s)],16))
    return multi([P,T,H],[mat('pant'+pant,pant),mat('ropa'+ropa,ropa),mat('piel' if not som else 'paja','#8a5a3c' if not som else '#d8bd84')],'persona',liga,True)
def monte(pts,Y0,ancho,rug=.35,esc=600,base=0,potencia=1.25,suave=.012,semi=0,atras=1.,sube=1.12):
    """sierra con la silueta que marcan los puntos (u,v) de la pantalla, puesta a la profundidad Y0"""
    p=np.array(pts,'f8');g=np.linspace(-.3,1.3,1601);k=np.exp(-np.linspace(-2.5,2.5,2*int(suave*1000)+1)**2) if suave else np.ones(1);n=len(k)//2;v=np.convolve(np.pad(np.interp(g,p[:,0],p[:,1]),n,'edge'),k/k.sum(),'valid')
    def f(x,y):
        yy=Y0+(ruido(x/(esc*2.2)+semi,semi*3.3)-.5)*ancho*.7;u=x/(2*kit.E.t*Y0)+.5;top=np.maximum(Z(np.interp(u,g,v),Y0)-base,0)*sube;d=(y-yy)/ancho;d=np.where(d>0,d*atras,-d)
        cre=fbm(x/esc+semi*7.7,y/(esc*2.1)+semi,6,True);w=np.clip(d*3.2,0,1);h=top*np.exp(-1.7*d**potencia)
        return h*(1+rug*(cre-.68)*(.12+1.9*w))
    return f
