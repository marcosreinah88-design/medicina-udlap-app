import numpy as np,sys
from PIL import Image
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from relieve import fbm
N=sys.argv[1];sys.argv.pop(1);d=np.load(N+'.npz');m=d['m'];n=d['n'];h=d['h'];x=d['x'];z=d['z']
def sm(a,b,v):
    t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
C=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],'f4')/255
nz=fbm(x*2.2+9,z*2.2+4,4)
slope=1-n[...,1]
popo=x<{'A':4.2,'S':3.3}.get(N,2.9)
line=np.where(popo,1.72,1.55)
snow=sm(-.10,.10,h-line+(nz-.47)*1.1-slope*.55*(popo*.35+.4))
tree=sm(.12,-.12,h-.98+(nz-.47)*.7)
# nieve de avance: capa aparte que baja casi hasta el bosque; la portada la va descubriendo desde la cumbre
nieve=sm(-.10,.22,h-line+1.12+(nz-.47)*1.2-slope*.55*(popo*.35+.4))*(1-sm(-5,-9,z))
texture=fbm(x*9,z*9,3)
S={ # luz dir, color luz, ambiente, roca, bosque, nieve, bruma, fuerza bruma
'day':((-.62,.5,-.6),'#f3ead6','#5f8a80','#4a5c52','#0b3a2a','#eef4f0','#3f8069',.55),
'dawn':((-.85,.28,-.45),'#ffcfa6','#75789a','#5b5a68','#26443f','#ffeae2','#d8a79a',.62),
'dusk':((.55,.22,.25),'#ffb27a','#6a4f6c','#4a3a4c','#25262f','#f6d5cf','#a8586a',.62),
'night':((-.35,.62,-.6),'#9db4dc','#22304a','#2c3950','#0c1b26','#c6d3ea','#16294a',.55)}
W2=m.shape[1]
for k,(L,lc,am,ro,fo,sn,fg,fs) in S.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    L=np.array(L);L=L/np.linalg.norm(L)
    dif=np.clip((n@L.astype('f4')),0,1)
    dif=np.clip(dif*1.45-.05,0,1.25)
    alb=C(ro)*(.75+.5*texture[...,None]);alb=alb+(C(fo)*(.8+.4*texture[...,None])-alb)*tree[...,None];alb=alb+(C(sn)-alb)*snow[...,None]
    col=alb*(C(am)*.85+C(lc)*dif[...,None]*1.05)
    dist=sm(-20,3,z);low=np.exp(-np.clip(h-.15,0,9)/.55)
    f=np.clip(fs*dist*(.22+.95*low),0,.93)[...,None]
    col=col*(1-f)+C(fg)*f
    a=m.astype('f4')
    near=sm(-7,-20,z)[...,None];col=col*(1-.45*near)
    alb=C(sn)*np.ones_like(alb);cn=alb*(C(am)*.85+C(lc)*dif[...,None]*1.05)*np.array([.80,.82,.83]);cn=cn*(.93+.14*texture[...,None])*(1-f*.55)+C(fg)*f*.55
    for suf,c,al in (('',col,a),('-nieve',cn,a*nieve)):
        im=np.dstack([np.clip(c,0,1),al])
        im[...,:3]*=al[...,None]
        im=(im[0::2,0::2]+im[1::2,0::2]+im[0::2,1::2]+im[1::2,1::2])/4
        im[...,:3]/=np.maximum(im[...,3:],1e-3)
        Image.fromarray((np.clip(im,0,1)*255).astype('u1'),'RGBA').save(f'{N}-{k}{suf}.webp',quality=82 if not suf else 74,method=4)
top=np.where(m.any(0),m.argmax(0),m.shape[0])/2
np.save(N+'-top.npy',top)

def pk(a,b):
    i=int(top[int(a*W2):int(b*W2)].argmin()+a*W2);return round(i/W2,4),round(float(top[i])/(m.shape[0]/2),4)
print(N,(m.shape[1]//2,m.shape[0]//2),'popo',pk(.2,.68) if N=='A' else pk(.1,.55),'izta',pk(.78,1) if N=='A' else pk(.65,1))
