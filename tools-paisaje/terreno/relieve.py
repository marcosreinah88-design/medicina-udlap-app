# Relieve del Popocatépetl y el Iztaccíhuatl para la portada «Paisaje de Puebla» (vista desde Puebla: Popo a la
# izquierda, Izta a la derecha con pies, rodillas, vientre, pecho y cabeza). Dibujo propio hecho con ruido y fórmulas.
# Uso (en una carpeta de trabajo; pide numpy y Pillow):
#   python3 relieve.py d && python3 luz.py A      → A-<escena>.webp (computadora)
#   python3 relieve.py m && python3 luz.py M      → M-<escena>.webp (celular)
#   python3 relieve.py s && python3 luz.py S      → S-<escena>.webp (portada «Ascenso al volcán», Popo de cerca; no usa -nieve)
# Copiar los .webp a site/img/paisaje/. luz.py imprime dónde quedaron las cumbres (van en paisaje.src.js).
import numpy as np, json
from PIL import Image
ISH=0.
rng=np.random.default_rng(5)
P=rng.random((256,256)).astype('f4')
def noise(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi
    fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10)
    a=P[yi&255,xi&255];b=P[yi&255,(xi+1)&255];c=P[(yi+1)&255,xi&255];d=P[(yi+1)&255,(xi+1)&255]
    return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy
def fbm(x,y,o=5,ridge=False):
    s=0;a=.5
    for i in range(o):
        n=noise(x+i*17.3,y+i*9.1); s=s+a*((1-np.abs(2*n-1)) if ridge else n); x=x*2.03;y=y*2.03;a*=.5
    return s
# km; x a la derecha (norte), z profundidad (0 = eje de los volcanes), h en km sobre 2.4
def height(x,z,det=True):
    r=np.hypot(x,z*1.0)+1e-6; th=np.arctan2(z,x)
    rr=np.maximum(r,.30)
    cone=2.95*np.exp(-((rr-.3)/3.9)**.93)
    crater=np.where(r<.42,-.35*(1-(r/.42)**4),0)
    rim=.07*np.cos(th-2.6)*np.exp(-((r-.42)/.35)**2)
    vent=.24*np.exp(-(((x-1.2)/.5)**2+((z+.1)/.8)**2))      # Ventorrillo
    # barrancas radiales
    g=fbm(np.cos(th)*7+np.log(rr)*.35+40,np.sin(th)*7+40+np.log(rr)*.35,4,True)
    amp=.42*np.clip((r-.45)/2.2,0,1)*np.exp(-r/9)
    h=cone+crater+rim+vent+amp*(g-.62)
    # Iztaccihuatl: pies, rodillas, pecho, cabeza (de izquierda a derecha)
    # la mujer dormida: pies, espinillas, rodillas, muslos, vientre, pecho, cuello, barbilla-nariz-frente, cabellera
    PX=[4.5,5.0,5.35,5.7,6.5,7.15,7.5,8.1,8.6,9.1,9.5,9.85,10.25,10.55,10.8,11.05,11.35,11.9,12.7,13.8]
    PH=[.6,1.22,1.42,1.40,1.62,1.90,1.92,1.84,1.94,2.20,2.30,2.18,1.95,1.97,2.10,2.10,2.0,1.6,1.05,.3]
    g=np.linspace(4,14,500);k=np.exp(-np.linspace(-2.2,2.2,19)**2);pr=np.convolve(np.pad(np.interp(g,PX,PH,left=0,right=0),9,'edge'),k/k.sum(),'valid')
    x=x+ISH
    ridge=np.interp(x,g,pr,left=0,right=0)
    zz=np.abs(z-.6-.35*np.sin(x*1.3))
    izr=fbm(x*1.5+7,z*.8+3,5,True)
    iz=ridge*np.exp(-(zz/2.1)**1.05)
    h=np.maximum(h,iz+.42*(izr-.62)*np.clip(iz/1.2,0,1)*np.clip(.16+zz,0,1))+.12*np.minimum(h,iz)
    x=x-ISH
    # terreno
    base=.55*fbm(x*.32+3,z*.32+8,5)-.1
    near=.55*np.exp(-((z+15)/5)**2)*fbm(x*.42+50,z*.42,5)*1.2
    h=h+base*np.clip(1.4-h*.5,0.15,1)+near
    if det: h=h+.06*(fbm(x*4+1,z*4+2,4)-.5)*np.clip(h,0.2,1)
    return h
def render(W,Hh,x0,x1,vscale,horizon,name):
    SS=2;w=W*SS;hh=Hh*SS
    ez=-46.; eh=1.0
    zs=np.concatenate([np.linspace(-24,-7,420),np.linspace(-7,5,1100)]).astype('f4')
    u=np.linspace(x0,x1,w,dtype='f4')
    persp=((zs-ez)/(0-ez))[:,None]
    X=u[None,:]*persp; Z=np.broadcast_to(zs[:,None],X.shape)
    Hm=height(X,Z).astype('f4')
    sy=(Hm-eh)/persp*vscale*SS   # px sobre horizonte
    cm=np.maximum.accumulate(sy,0)
    rows=horizon*SS-np.arange(hh)-.5
    idx=np.full((hh,w),-1,int)
    for c in range(w):
        k=np.searchsorted(cm[:,c],rows); k[k>=len(zs)]=-1; idx[:,c]=k
    m=idx>=0;ii=np.where(m,idx,0);cc=np.broadcast_to(np.arange(w),ii.shape)
    xw=X[ii,cc];zw=zs[ii]
    e=.02
    hx=(height(xw+e,zw)-height(xw-e,zw))/(2*e);hz=(height(xw,zw+e)-height(xw,zw-e))/(2*e)
    n=np.stack([-hx,np.ones_like(hx),-hz],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    hv=Hm[ii,cc]
    np.savez(''+name+'.npz',m=m,n=n.astype('f4'),h=hv,x=xw,z=zw,SS=SS)
    return
if __name__=='__main__':
    import sys
    if sys.argv[1]=='m':
        ISH=2.3; render(1170,560,-4.9,10.1,1170/15*1.95,395,'M')
    elif sys.argv[1]=='s':
        ISH=1.6; render(1740,760,-12,9.5,1740/21.5*2.7,560,'S')
    else:
        ISH=2.3; render(2400,790,-13.6,10.7,2400/24.3*2.35,490,'A')
