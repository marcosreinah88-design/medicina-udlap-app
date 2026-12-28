# post.py carpeta_png sitio [id…]: oscurece el pie (ahí va el letrero), funde el horizonte del mar con el cielo, junta las 4 horas de cada
# estado en una sola imagen (día, amanecer, atardecer, noche) y mide la silueta. Deja img/estados/*.webp, img/estados/mini.webp y estados.js.
import sys,json,os,re
import numpy as np
from PIL import Image
from lista import ESTADOS
FUNDE={'nay':(.20,.36),'gro':(.44,.50),'bcs':(.70,.74)}   # en fracción de los 790 px de base
HORAS=('day','dawn','dusk','night');BASE=790/2400
AQUI=os.path.dirname(os.path.abspath(__file__));MOB={}
for f in sorted(os.listdir(AQUI)):
    if f.startswith('escenas_'):
        for d in re.split(r'^def ',open(os.path.join(AQUI,f),encoding='utf-8').read(),flags=re.M)[1:]:
            m=re.search(r'mob=\(([\d.]+),([\d.]+)',d)
            if m:MOB[d.split('(')[0]]=(float(m[1]),float(m[2]))
FARO={'sin':.704}       # el faro gira de noche
VOLCAN={'col':1}        # con humo y erupciones, como el Popo
def una(p):
    a=np.asarray(Image.open(p).convert('RGBA')).astype('f4');v=(np.arange(a.shape[0])+.5)/a.shape[0]
    a[...,:3]*=(1-.42*np.clip((v-.80)/.20,0,1)**1.3)[:,None,None];return a
def marca(a,v0):
    """1 donde arriba no hay nada (mar o laguna contra el cielo); 0 donde hay cerro"""
    h=a.shape[0];y=max(1,int(v0*h)-4);s=(a[max(0,y-4):y,:,3]>40).any(0).astype('f4');k=np.ones(5)/5;s=np.convolve(np.pad(s,2,'edge'),k,'valid');return 1-np.clip(s*2,0,1)[None]
def franja(i,al):
    """la misma cuenta que kit.encuadre: qué parte del ancho se ve en el cel"""
    u,k=MOB[i];k=max(k,al/.62);u=min(u,1-k/2);return u,k
def mini(a,u):
    """miniatura de 240x140 con cielo de día, para Configuración"""
    im=Image.fromarray(a.clip(0,255).astype('u1'),'RGBA');h=118;w=round(im.width*h/im.height);im=im.resize((w,h),Image.LANCZOS);x=int(np.clip(u*w-120,0,w-240))
    c=np.array([[0,61,43],[0,87,60],[47,138,107],[140,192,164]]);y=np.linspace(0,1,140);b=np.stack([np.interp(y,[0,.48,.82,1],c[:,j]) for j in range(3)],-1)
    B=Image.fromarray(np.repeat(b[:,None],240,1).astype('u1')).convert('RGBA');B.alpha_composite(im.crop((x,0,x+240,h)),(0,22));return B.convert('RGB')
def main(src,sitio,ids):
    dst=os.path.join(sitio,'img','estados');os.makedirs(dst,exist_ok=True);f=os.path.join(sitio,'estados.js');T=json.loads(open(f,encoding='utf-8').read().split('=',1)[1].rstrip(';\n')) if os.path.exists(f) else {}
    mf=os.path.join(dst,'mini.webp');hoja=Image.open(mf).convert('RGB') if os.path.exists(mf) else Image.new('RGB',(1920,560));R={}
    for n,(i,est,lugar,ul) in enumerate(ESTADOS):
        if ids and i not in ids:
            if i in T:R[i]=T[i]
            continue
        if i=='pue':a=una(os.path.join(sitio,'img','paisaje','A-day.webp'));hoja.paste(mini(a,ul),(n%8*240,n//8*140));R[i]={'n':est,'l':lugar};continue
        R[i]={'n':est,'l':lugar}
        for m in 'AM':
            L=[una(f'{src}/{i}-{m}-{k}.png') for k in HORAS];h,w=L[0].shape[:2]
            if m=='A':al=h/w;aire=al/BASE-1;ux,kx=franja(i,al);x=lambda u:u
            else:x=lambda u:(u-ux)/kx+.5
            if i in FUNDE:
                v0,v1=[(v+aire)/(1+aire) for v in FUNDE[i]];t=np.clip(((np.arange(h)+.5)/h-v0)/(v1-v0),0,1);t=t*t*(3-2*t);t[:max(0,int(v0*h)-3)]=1;t=t[:,None];mk=marca(L[0],v0)   # arriba del horizonte no se toca nada
                for a in L:a[...,3]*=1-(1-t)*mk
            top=np.where((L[0][...,3]>128).any(0),(L[0][...,3]>128).argmax(0),h);pt=np.linspace(0,w-1,61);per=[int(1000*top[max(0,int(c-w/140)):int(c+w/140)+1].min()/h) for c in pt]
            D=R[i][m]={'a':round(h/w,4),'u':round(min(.9,max(.1,x(ul))),4),'per':per}
            if i in FARO:c=int(x(FARO[i])*w);D['f']=[round(x(FARO[i]),4),round((top[c-3:c+4].min()/h)+.028,4)]
            if i in VOLCAN:c=int(x(ul)*w);q=top[c-w//25:c+w//25];j=int(np.flatnonzero(q==q.min()).mean());D['v']=[round((c-w//25+j)/w,4),round(q.min()/h+.008,4)]
            im=np.concatenate([np.clip(a+.5,0,255).astype('u1') for a in L]);im[im[...,3]==0]=0
            Image.fromarray(im,'RGBA').save(f'{dst}/{i}-{m}.webp',quality=80,alpha_quality=90,method=5)
            if m=='A':hoja.paste(mini(L[0],ul),(n%8*240,n//8*140))
        print(i,[os.path.getsize(f'{dst}/{i}-{m}.webp')//1024 for m in 'AM'],flush=True)
    hoja.save(mf,quality=82,method=6);open(f,'w',encoding='utf-8').write('/* generado por tools-paisaje/estados/post.py: no editar a mano */window.ESTADOS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+';\n')
if __name__=='__main__':main(sys.argv[1],sys.argv[2],sys.argv[3:])
