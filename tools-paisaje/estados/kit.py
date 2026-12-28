# Taller de las portadas por estado: relieve, luz por hora, bruma, agua, plantas y edificios, dibujados con Blender (bpy).
# x = derecha, y = hacia el fondo, z = arriba (metros). La cámara está en (0,0,H) y mira derecho al fondo.
import bpy,numpy as np,math,os,sys
from skimage.measure import marching_cubes
rng=np.random.default_rng(7)
def C(h):
    if not isinstance(h,str):return tuple(h)
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)];return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
def sm(a,b,v):
    t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
# ---------- ruido ----------
_P=np.random.default_rng(5).random((256,256)).astype('f4');_Q=np.random.default_rng(6).random((64,64,64)).astype('f4')
def ruido(x,y):
    x=np.asarray(x,'f8');y=np.asarray(y,'f8');xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi
    fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10)
    a=_P[yi&255,xi&255];b=_P[yi&255,(xi+1)&255];c=_P[(yi+1)&255,xi&255];d=_P[(yi+1)&255,(xi+1)&255]
    return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy
def fbm(x,y,o=5,cresta=False):
    s=0;a=.5
    for i in range(o):
        n=ruido(x+i*17.3,y+i*9.1);s=s+a*((1-np.abs(2*n-1)) if cresta else n);x=x*1.62*1.2-y*.4;y=y*1.94+x*.2;a*=.5
    return s/(1-.5**o)
def ruido3(x,y,z):
    r=[np.floor(v).astype(int) for v in (x,y,z)];f=[v-i for v,i in zip((x,y,z),r)];f=[t*t*(3-2*t) for t in f];o=0
    for i in (0,1):
        for j in (0,1):
            for k in (0,1):o=o+_Q[(r[0]+i)&63,(r[1]+j)&63,(r[2]+k)&63]*(f[0] if i else 1-f[0])*(f[1] if j else 1-f[1])*(f[2] if k else 1-f[2])
    return o
def fbm3(x,y,z,o=4,cresta=False):
    s=0;a=.5
    for i in range(o):
        n=ruido3(x+i*7.3,y+i*3.1,z+i*5.7);s=s+a*((1-np.abs(2*n-1)) if cresta else n);x,y,z=x*2.03,y*2.03,z*2.03;a*=.5
    return s/(1-.5**o)
# ---------- escena y cámara ----------
A=(2400,790);M=1170
class E:pass
E=E()
def nueva(H=20,fov=50,hz=.62,mob=(.7,.42),bruma=(3000,.75,400),semilla=7):
    """H altura de la cámara; hz horizonte (0 arriba, 1 abajo); mob=(centro en x, ancho) de la parte que se ve en el cel; bruma=(distancia, fuerza, alto)"""
    global rng
    rng=np.random.default_rng(semilla)
    bpy.ops.wm.read_factory_settings(use_empty=True);MAT.clear()
    s=bpy.context.scene;s.render.engine='CYCLES';s.render.film_transparent=True;s.render.use_persistent_data=True;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=True
    s.cycles.max_bounces=5;s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=3;s.cycles.transparent_max_bounces=40;s.cycles.transmission_bounces=2
    s.cycles.caustics_reflective=s.cycles.caustics_refractive=False;s.cycles.sample_clamp_indirect=4
    s.view_settings.view_transform='Khronos PBR Neutral';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    E.H,E.fov,E.hz,E.mob,E.bruma=H,fov,hz,mob,bruma;E.t=math.tan(math.radians(fov/2));E.luces=[]
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;o.location=(0,0,H);o.rotation_euler=(math.pi/2,0,0);c.clip_end=2e5;c.clip_start=.05;c.sensor_fit='HORIZONTAL'
    E.cam=c;_haze()
def X(u,y):return (u-.5)*2*E.t*y
def Z(v,y):return E.H+(E.hz-v)*A[1]/A[0]*2*E.t*y
AIRE=dict(slp=.16,tab=.18,chis=.14,hgo=.10,gro=.10,bcs=.07,cdmx=.06,gto=.07,coah=.05,qro=.05,sin=.05,ver=.05,nl=.03,mich=.03,mor=.03)   # alto extra arriba para que nada quede cortado
def encuadre(m,aire=0.):
    s=bpy.context.scene;c=E.cam;asp=A[1]/A[0];f=36/(2*E.t);sy=(E.hz-.5)*asp+asp*aire/2;al=asp*(1+aire)
    if m=='A':s.render.resolution_x,s.render.resolution_y=A[0],round(A[0]*al);c.lens=f;c.shift_x=0;c.shift_y=sy
    else:      # cel: mismo alto que en compu (ninguna cumbre se corta) y solo la franja del motivo
        u,k=E.mob[:2];k=max(k,al/.62);u=min(u,1-k/2);s.render.resolution_x,s.render.resolution_y=M,round(M*al/k);c.lens=f/k;c.shift_x=(u-.5)/k;c.shift_y=sy/k
# ---------- bruma: va dentro de cada material, así los bordes quedan limpios ----------
def _haze():
    g=bpy.data.node_groups.new('bruma','ShaderNodeTree');I=g.interface
    I.new_socket('S',in_out='INPUT',socket_type='NodeSocketShader');I.new_socket('S',in_out='OUTPUT',socket_type='NodeSocketShader')
    n=g.nodes;L=g.links.new;i=n.new('NodeGroupInput');o=n.new('NodeGroupOutput');cd=n.new('ShaderNodeCameraData');ge=n.new('ShaderNodeNewGeometry');sp=n.new('ShaderNodeSeparateXYZ');lp=n.new('ShaderNodeLightPath')
    def m(op,a,b):
        k=n.new('ShaderNodeMath');k.operation=op
        for j,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):k.inputs[j].default_value=v
            else:L(v,k.inputs[j])
        return k.outputs[0]
    D,f,h=E.bruma
    L(ge.outputs['Position'],sp.inputs[0]);d=m('SUBTRACT',1,m('EXPONENT',m('MULTIPLY',m('POWER',m('DIVIDE',cd.outputs['View Distance'],D),1.4),-1),None))
    z=m('EXPONENT',m('MULTIPLY',m('DIVIDE',m('MAXIMUM',sp.outputs[2],0),h),-1),None);a=m('MULTIPLY',m('MULTIPLY',d,f),m('ADD',.35,m('MULTIPLY',z,.65)))
    a=m('MULTIPLY',a,lp.outputs['Is Camera Ray']);e=n.new('ShaderNodeEmission');e.name='col';x=n.new('ShaderNodeMixShader')
    L(a,x.inputs[0]);L(i.outputs[0],x.inputs[1]);L(e.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0]);E.gh=g
# ---------- materiales ----------
MAT={}
def mat(nom,col='#808080',rug=.85,var=.18,esc=1.,rel=.0,attr=False,trans=0,metal=0,esp=.3,luz=0,azar=0,escz=None,lc=None):
    """col color; var manchas; esc tamaño de las manchas en metros; rel relieve fino; attr usa el color por vértice; luz brilla de noche; azar varía por copia"""
    if nom in MAT:return MAT[nom]
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links.new;p=n['Principled BSDF'];o=n['Material Output']
    p.inputs['Roughness'].default_value=rug;p.inputs['Metallic'].default_value=metal;p.inputs['Specular IOR Level'].default_value=esp
    if attr:a=n.new('ShaderNodeVertexColor');a.layer_name='col';c=a.outputs[0]
    else:a=n.new('ShaderNodeRGB');a.outputs[0].default_value=(*C(col),1);c=a.outputs[0]
    ge=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');L(ge.outputs['Position'],mp.inputs[0]);mp.inputs['Scale'].default_value=(1/esc,1/esc,1/(escz or esc))
    if var or rel:
        t=n.new('ShaderNodeTexNoise');t.inputs['Detail'].default_value=6;t.inputs['Scale'].default_value=1;L(mp.outputs[0],t.inputs['Vector'])
    if var or azar:
        h=n.new('ShaderNodeHueSaturation');L(c,h.inputs['Color']);c=h.outputs[0];v=None
        if var:r=n.new('ShaderNodeMapRange');L(t.outputs[0],r.inputs[0]);r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=1-var;r.inputs[4].default_value=1+var;v=r.outputs[0]
        if azar:
            q=n.new('ShaderNodeObjectInfo');r2=n.new('ShaderNodeMapRange');L(q.outputs['Random'],r2.inputs[0]);r2.inputs[3].default_value=1-azar;r2.inputs[4].default_value=1+azar
            r3=n.new('ShaderNodeMapRange');L(q.outputs['Random'],r3.inputs[0]);r3.inputs[3].default_value=.5-azar*.08;r3.inputs[4].default_value=.5+azar*.08;L(r3.outputs[0],h.inputs['Hue'])
            if v:k=n.new('ShaderNodeMath');k.operation='MULTIPLY';L(v,k.inputs[0]);L(r2.outputs[0],k.inputs[1]);v=k.outputs[0]
            else:v=r2.outputs[0]
        L(v,h.inputs['Value'])
    L(c,p.inputs['Base Color'])
    if rel:b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=min(1,rel);b.inputs['Distance'].default_value=esc*.35*max(1,rel);L(t.outputs[0],b.inputs['Height']);L(b.outputs[0],p.inputs['Normal'])
    s=p.outputs[0]
    if trans:q=n.new('ShaderNodeBsdfTranslucent');L(c,q.inputs[0]);x=n.new('ShaderNodeMixShader');x.inputs[0].default_value=trans;L(s,x.inputs[1]);L(q.outputs[0],x.inputs[2]);s=x.outputs[0]
    if luz:
        e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*C(lc or col),1);x=n.new('ShaderNodeAddShader');L(s,x.inputs[0]);L(e.outputs[0],x.inputs[1]);s=x.outputs[0]
        e.inputs[1].default_value=0;E.luces.append((e.inputs[1],luz))
    g=n.new('ShaderNodeGroup');g.node_tree=E.gh;L(s,g.inputs[0]);L(g.outputs[0],o.inputs[0]);MAT[nom]=m;return m
def agua(nom='agua',col='#0d5a5a',ola=1.,fuerza=.25,rug=.06,attr=False,estira=2.5):
    if nom in MAT:return MAT[nom]
    m=mat(nom,col,rug,0,1,0,attr,esp=.6);n=m.node_tree.nodes;L=m.node_tree.links.new;p=n['Principled BSDF']
    ge=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');L(ge.outputs['Position'],mp.inputs[0]);mp.inputs['Scale'].default_value=(1/ola/estira,1/ola,1)
    t=n.new('ShaderNodeTexNoise');t.inputs['Detail'].default_value=5;t.inputs['Scale'].default_value=1;t.inputs['Distortion'].default_value=.4;L(mp.outputs[0],t.inputs['Vector'])
    b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=fuerza;b.inputs['Distance'].default_value=ola*.25;L(t.outputs[0],b.inputs['Height']);L(b.outputs[0],p.inputs['Normal']);return m
# ---------- mallas ----------
def malla(V,F,m,col=None,suave=True,nom='m',liga=True,mi=None):
    """V (n,3); F (k,3|4) o lista de esos arreglos; m material o lista (con mi = índice por cara)"""
    V=np.asarray(V,'f4');Fs=F if isinstance(F,list) else [F];Fs=[np.asarray(f,'i4') for f in Fs if len(f)]
    me=bpy.data.meshes.new(nom);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel())
    li=np.concatenate([f.ravel() for f in Fs]);lt=np.concatenate([np.full(len(f),f.shape[1],'i4') for f in Fs]);ls=np.concatenate([[0],np.cumsum(lt)[:-1]]).astype('i4')
    me.loops.add(len(li));me.loops.foreach_set('vertex_index',li);me.polygons.add(len(lt));me.polygons.foreach_set('loop_start',ls)
    try:me.polygons.foreach_set('loop_total',lt)
    except Exception:pass
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x)
    if mi is not None:me.polygons.foreach_set('material_index',np.asarray(mi,'i4'))
    me.update(calc_edges=True)
    if suave:me.polygons.foreach_set('use_smooth',np.ones(len(lt),bool))
    else:me.polygons.foreach_set('use_smooth',np.zeros(len(lt),bool))
    if col is not None:
        a=me.color_attributes.new('col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.asarray(col,'f4'),np.ones(len(V),'f4')].ravel())
    o=bpy.data.objects.new(nom,me)
    if liga:bpy.context.scene.collection.objects.link(o)
    return o
def rejilla(X_,Y_,Z_,m,col=None,suave=True,**k):
    ny,nx=X_.shape;i=np.arange(ny*nx).reshape(ny,nx);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    return malla(np.stack([X_,Y_,Z_],-1).reshape(-1,3),F,m,None if col is None else col.reshape(-1,3),suave,**k)
def terreno(f,y0,y1,color,ny=900,nx=1500,u0=-.12,u1=1.12,m=None,rel=.5,esc=None,lin=False,var=.16):
    """relieve z=f(x,y) con la malla más fina cerca de la cámara; color(x,y,z,pend)→rgb lineal (…,3)"""
    ys=np.linspace(y0,y1,ny) if lin else np.geomspace(y0,y1,ny);u=np.linspace(u0,u1,nx);Y_=np.repeat(ys[:,None],nx,1);X_=X(u[None],Y_);Z_=f(X_,Y_).astype('f4')
    gy=np.gradient(Z_,axis=0)/np.gradient(Y_,axis=0);gx=np.gradient(Z_,axis=1)/np.gradient(X_,axis=1);pe=1-1/np.sqrt(1+gx**2+gy**2)
    c=color(X_,Y_,Z_,pe);m=m or mat('terreno'+str(len(MAT)),rug=.95,var=var,esc=esc or (y0*y1)**.5*.02,rel=rel,attr=True,esp=.15)
    E.f=f;return rejilla(X_,Y_,Z_,m,c)
def mezcla(*cs):
    """mezcla(base,(col,peso),(col,peso)…)"""
    o=np.array(C(cs[0]))
    for c,w in cs[1:]:
        w=np.asarray(w)[...,None];o=o*(1-w)+np.array(C(c))*w
    return o
def implicita(f,caja,paso,m,col=None,suave=True,nom='roca'):
    """superficie donde f(x,y,z)=0 (f<0 adentro); caja ((x0,x1),(y0,y1),(z0,z1))"""
    ax=[np.arange(a,b+paso,paso,dtype='f4') for a,b in caja];G=np.meshgrid(*ax,indexing='ij');D=f(*G).astype('f4')
    v,t,_,_=marching_cubes(D,0,spacing=(paso,)*3);v=v+np.array([a[0] for a in ax])
    return malla(v,t[:,::-1],m,None if col is None else col(*v.T),suave,nom=nom)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def junta(partes):
    """[(V,F)…] → V,F lista"""
    V=[];T=[];Q=[];n=0
    for v,f in partes:
        for g in (f if isinstance(f,list) else [f]):
            g=np.asarray(g)
            if len(g):(T if g.shape[1]==3 else Q).append(g+n)
        V.append(v);n+=len(v)
    return np.concatenate(V),[np.concatenate(x) for x in (T,Q) if x]
def caja(x0,x1,y0,y1,z0,z1,t=0):
    """caja; t = talud (cuánto se mete la tapa)"""
    v=np.array([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0+t,y0+t,z1),(x1-t,y0+t,z1),(x1-t,y1-t,z1),(x0+t,y1-t,z1)],'f8')
    return v,np.array([(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)])
def gira(v,a,c=(0,0)):
    s,k=math.sin(a),math.cos(a);x=v[:,0]-c[0];y=v[:,1]-c[1];return np.c_[x*k-y*s+c[0],x*s+y*k+c[1],v[:,2]]
def torno(perfil,n=32,c=(0,0,0),arco=None):
    """sólido de revolución: perfil [(r,z)…] de abajo a arriba"""
    p=np.array(perfil,'f8');a=np.linspace(0,2*np.pi,n,endpoint=False);v=np.stack([p[:,0:1]*np.cos(a),p[:,0:1]*np.sin(a),np.repeat(p[:,1:2],n,1)],-1).reshape(-1,3)+np.array(c)
    i=np.arange(len(p)*n).reshape(len(p),n);j=np.roll(i,-1,1);return v,np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4)
def tubo(P,r,n=8):
    """tubo por los puntos P con radio r (número o lista)"""
    P=np.asarray(P,'f8');r=np.broadcast_to(np.asarray(r,'f8'),len(P));T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    up=np.where(np.abs(T[:,2:3])>.95,np.array([[1.,0,0]]),np.array([[0,0,1.]]));B=np.cross(T,up);B/=np.linalg.norm(B,axis=1,keepdims=True)
    for i in range(1,len(B)):
        b=B[i-1]-T[i]*B[i-1].dot(T[i]);k=np.linalg.norm(b)
        if k>1e-6:B[i]=b/k
    N=np.cross(B,T);a=np.linspace(0,2*np.pi,n,endpoint=False);v=(P[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*B[:,None]+np.sin(a)[None,:,None]*N[:,None])).reshape(-1,3)
    i=np.arange(len(P)*n).reshape(len(P),n);j=np.roll(i,-1,1);return v,np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4)
def pon(partes,m,suave=False,col=None,nom='o',liga=True):
    v,f=junta(partes if isinstance(partes,list) else [partes]);return malla(v,f,m,col,suave,nom,liga)
# ---------- copias (bosques, agaves, casas…) ----------
def esparce(protos,P,esc=1.,rot=None,incl=0):
    """pone una copia de protos (objetos sin ligar) en cada punto P (n,3)"""
    P=np.asarray(P,'f4');k=len(P)
    if not k:return
    esc=np.broadcast_to(np.asarray(esc,'f4'),k);rot=rng.uniform(0,6.283,k) if rot is None else np.broadcast_to(rot,k);pr=rng.integers(0,len(protos),k)
    for j,p in enumerate(protos):
        s=pr==j
        if not s.any():continue
        g=bpy.data.node_groups.new('esp','GeometryNodeTree');g.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry');g.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry')
        n=g.nodes;L=g.links.new;i=n.new('NodeGroupInput');o=n.new('NodeGroupOutput');q=n.new('GeometryNodeInstanceOnPoints');oi=n.new('GeometryNodeObjectInfo');oi.inputs[0].default_value=p;oi.inputs['As Instance'].default_value=True
        def at(nm,t):a=n.new('GeometryNodeInputNamedAttribute');a.data_type=t;a.inputs[0].default_value=nm;return a.outputs[0]
        L(i.outputs[0],q.inputs['Points']);L(oi.outputs['Geometry'],q.inputs['Instance']);L(at('rot','FLOAT_VECTOR'),q.inputs['Rotation']);L(at('esc','FLOAT'),q.inputs['Scale']);L(q.outputs[0],o.inputs[0])
        me=bpy.data.meshes.new('pts');v=P[s];me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel())
        a=me.attributes.new('rot','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.c_[rng.normal(0,incl,len(v)),rng.normal(0,incl,len(v)),rot[s]].astype('f4').ravel())
        a=me.attributes.new('esc','FLOAT','POINT');a.data.foreach_set('value',esc[s].astype('f4'))
        ob=bpy.data.objects.new('esp',me);bpy.context.scene.collection.objects.link(ob);md=ob.modifiers.new('g','NODES');md.node_group=g
def siembra(n,y0,y1,f=None,peso=None,u0=-.1,u1=1.1,pot=1.):
    """n puntos al azar a la vista, entre las profundidades y0 y y1, sobre el terreno f; peso(x,y,z)→0..1 decide dónde caen"""
    f=f or E.f;u=rng.uniform(u0,u1,n);t=rng.random(n)**pot;y=(y0**2+(y1**2-y0**2)*t)**.5 if pot==1 else y0+(y1-y0)*t;x=X(u,y);z=f(x,y)
    if peso is not None:
        e=np.maximum(y*2e-3,.05);w=np.broadcast_to(peso(x,y,z,np.hypot(f(x+e,y)-z,f(x,y+e)-z)/e),n);s=rng.random(n)<w;x,y,z=x[s],y[s],z[s]
    return np.c_[x,y,z]
# ---------- plantas ----------
def _hojas(centros,radios,n,tam,aplana=.8,r=None):
    """copa: n hojas repartidas en la superficie de varias bolas"""
    r=r or rng;c=np.asarray(centros,'f8');R=np.asarray(radios,'f8');k=r.choice(len(c),n,p=R**2/np.sum(R**2));d=r.normal(size=(n,3));d/=np.linalg.norm(d,axis=1,keepdims=True)
    p=c[k]+d*(R[k]*r.uniform(.72,1.05,n))[:,None]*np.array([1,1,aplana]);nn=d+r.normal(0,.55,(n,3));nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    a=np.cross(nn,r.normal(size=(n,3)));a/=np.linalg.norm(a,axis=1,keepdims=True);b=np.cross(nn,a);s=(tam*r.uniform(.6,1.3,n))[:,None]
    v=np.stack([p-a*s,p-b*s*.6,p+a*s,p+b*s*.6],1).reshape(-1,3);return v,np.arange(4*n).reshape(-1,4)
def arbol(alto=9,copa=3.2,hojas=1500,col='#2f5a2a',tam=.34,bolas=9,tronco='#4a3a2c',semi=1,liga=False,aplana=.75):
    r=np.random.default_rng(semi);h=alto-copa*aplana;a=r.uniform(0,6.28,bolas);d=copa*np.sqrt(r.random(bolas))*.75
    c=np.c_[np.cos(a)*d,np.sin(a)*d,h+r.uniform(-.35,.45,bolas)*copa*aplana];R=copa*r.uniform(.38,.62,bolas)
    lv,lf=_hojas(c,R,hojas,tam,aplana,r);tv,tf=tubo([(0,0,-1),(0,0,h*.5),(copa*.05,0,h)],[alto*.03,alto*.022,alto*.012],7);P=[(tv,tf)]
    for j in range(min(5,bolas)):P.append(tubo([(0,0,h*.45),c[j]*[.5,.5,.85],c[j]],[alto*.014,alto*.009,.02],5))
    v,f=junta([(lv,lf)]+P);n=sum(len(x) for x in f);mi=np.r_[np.zeros(len(lf)),np.ones(n-len(lf))]
    return malla(v,f,[mat('hoja'+col,col,.6,0,1,0,trans=.35,azar=.32),mat('tronco'+tronco,tronco,.9,.2,.3)],None,False,'arbol',liga,mi)
def pino(alto=16,ancho=3.,col='#1f4331',n=2400,semi=1,desde=.18):
    r=np.random.default_rng(semi);t=r.random(n)**.75;z=alto*(desde+(1-desde)*t);capa=.72+.28*np.cos(t*np.pi*2*9);R=ancho*(1-t)**.8*capa*r.uniform(.35,1.03,n)+.06;a=r.uniform(0,6.283,n)
    p=np.c_[np.cos(a)*R,np.sin(a)*R,z-R*.28];d=np.c_[np.cos(a),np.sin(a),-.35+0*a];l=np.c_[-np.sin(a),np.cos(a),r.uniform(-.4,.4,n)];s=(alto*.032*(1.25-t*.7)*r.uniform(.7,1.3,n))[:,None]
    v=np.stack([p-d*s*1.6,p-l*s*.6,p+d*s*1.5,p+l*s*.6],1).reshape(-1,3);f=np.arange(4*n).reshape(-1,4);tv,tf=tubo([(0,0,-1),(0,0,alto*.97)],[alto*.018,.03],6)
    V,F=junta([(v,f),(tv,tf)]);return malla(V,F,[mat('pino'+col,col,.7,0,1,0,trans=.2,azar=.28),mat('tronco#4a3a2c','#4a3a2c',.9,.2,.3)],None,False,'pino',False,np.r_[np.zeros(n),np.ones(len(tf))])
def palma(alto=11,fr=22,largo=3.6,col='#3c6b2c',semi=1,curva=1.2,ab=.0):
    r=np.random.default_rng(semi);q=np.linspace(0,1,9);an=r.uniform(0,6.28);P=np.c_[np.cos(an)*curva*q**2,np.sin(an)*curva*q**2,-.5+(alto+.5)*q];c=P[-1];pa=[tubo(P,np.linspace(.2,.12,9)*(alto/11)**.5,8)];V=[];n=0
    for j in range(fr):
        a=6.283*j*.382+r.uniform(-.2,.2);el=lerp(1.25,-.55,(j/fr))+r.uniform(-.1,.1);L_=largo*r.uniform(.85,1.1);s=np.linspace(0,1,17);dx=np.cos(el)*s*L_;dz=np.sin(el)*s*L_-1.05*L_*.55*s**2.1
        R=np.c_[c[0]+np.cos(a)*dx,c[1]+np.sin(a)*dx,c[2]+dz];lat=np.array([-np.sin(a),np.cos(a),0]);T=np.gradient(R,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
        for k in range(1,17):
            w=L_*.27*np.sin(np.pi*min(1,(s[k]*.93+.07))**.75)+.05
            for sg in (-1,1):
                b0=R[k]-T[k]*.075*L_/3.6;b1=R[k]+T[k]*.075*L_/3.6;tip=R[k]+sg*lat*w+T[k]*w*.55+np.array([0,0,-w*.42]);V+=[b0,b1,tip];n+=1
    lv=np.array(V);lf=np.arange(3*n).reshape(-1,3);v,f=junta([(lv,lf)]+pa);nt=len(f[1]) if len(f)>1 else 0
    return malla(v,f,[mat('palma'+col,col,.45,0,1,0,trans=.3,azar=.25),mat('troncop','#7a6a55',.9,.25,.25,.4)],None,False,'palma',False,np.r_[np.zeros(n),np.ones(nt)])
def mata(r0=.6,hojas=160,col='#4f6a35',tam=.16,semi=1,alto=.8):
    r=np.random.default_rng(semi);k=5;c=np.c_[r.normal(0,r0*.4,(k,2)),r.uniform(.2,.55,k)*r0*alto*1.6];v,f=_hojas(c,np.full(k,r0*.55),hojas,tam,alto,r);return malla(v,f,mat('mata'+col,col,.7,0,1,0,trans=.3,azar=.35),None,False,'mata',False)
def zacate(n=40,alto=.7,col='#a08d4e',ab=.35,semi=1,ancho=.018):
    r=np.random.default_rng(semi);a=r.uniform(0,6.28,n);b=r.uniform(0,.12,n);i=r.uniform(.1,1,n)*ab;h=alto*r.uniform(.6,1.1,n);p=np.c_[np.cos(a)*b,np.sin(a)*b,0*a];d=np.c_[np.cos(a)*i*h,np.sin(a)*i*h,h];l=np.c_[-np.sin(a),np.cos(a),0*a]*ancho
    v=np.stack([p-l,p+l,p+d*.55+l*.7+[0,0,0],p+d*[1,1,.95]],1).reshape(-1,3);return malla(v,np.arange(4*n).reshape(-1,4),mat('zac'+col,col,.8,0,1,0,trans=.35,azar=.3),None,False,'zac',False)
def agave(r=1.,hojas=46,col='#5f8f8c',semi=1,ancho=.075):
    q=np.random.default_rng(semi);V=[];F=[];n=0
    for j in range(hojas):
        t=j/hojas;a=j*2.39996;el=lerp(.12,1.45,t**.85)+q.uniform(-.06,.06);L_=r*lerp(1.,.72,t)*q.uniform(.9,1.08);s=np.linspace(0,1,7);w=r*ancho*np.array([.7,1.05,1.15,1.,.75,.4,.02])
        d=np.array([np.cos(a)*np.cos(el),np.sin(a)*np.cos(el),np.sin(el)]);l=np.array([-np.sin(a),np.cos(a),0]);nn=np.cross(d,l)*-1;P=np.array([0,0,r*.12])+s[:,None]*d*L_
        iz=P-l*w[:,None]+nn*w[:,None]*.45;de=P+l*w[:,None]+nn*w[:,None]*.45;V.append(np.stack([iz,P,de],1).reshape(-1,3))
        for k in range(6):
            for m_ in (0,1):b=n+k*3+m_;F.append((b,b+1,b+4,b+3))
        n+=21
    return malla(np.concatenate(V),np.array(F),mat('agave'+col,col,.5,.1,.3,0,trans=.08,azar=.2),None,True,'agave',False)
def _costilla(P,r,n=26,cost=13,prof=.13):
    v,f=tubo(P,r,n*2);k=len(P);v=v.reshape(k,n*2,3);c=v.mean(1,keepdims=True);w=1-prof+prof*np.abs(np.cos(np.linspace(0,np.pi*cost,n*2,endpoint=False)))[None,:,None]*2;return (c+(v-c)*w).reshape(-1,3),f
def sahuaro(alto=8,brazos=3,semi=1,col='#4f6b3a'):
    r=np.random.default_rng(semi);R=alto*.038
    def rema(P,r0):
        k=np.linspace(0,1,7)[1:]*np.pi/2;d=P[-1]-P[-2];d=d/np.linalg.norm(d);P=np.vstack([P]+[P[-1]+d*np.sin(a)*r0 for a in k]);return P,np.r_[np.full(len(P)-6,r0),np.maximum(np.cos(k)*r0,.004)]
    q=np.linspace(-.05,1,14);T=np.c_[np.sin(q*2+r.uniform(0,6))*alto*.012,0*q,q*alto];P,rr=rema(T,R);rr[:4]*=[.85,.9,.95,1];pa=[_costilla(P,rr,33)]
    a0=r.uniform(-.5,.5)
    for j in range(brazos):
        a=a0+j*np.pi+r.uniform(-.5,.5);h=alto*r.uniform(.34,.56);l=alto*r.uniform(.11,.16);up=alto*r.uniform(.2,.38);d=np.array([np.cos(a),np.sin(a),0]);t=np.linspace(0,np.pi/2,7)
        B=[np.array([0,0,h])+d*R*.4]+[np.array([0,0,h+l*.55*(1-np.cos(x))])+d*(R*.9+l*np.sin(x)) for x in t];B+=[B[-1]+np.array([0,0,up*x]) for x in (.25,.5,.75,1)];P,rr=rema(np.array(B),R*.72);pa.append(_costilla(P,rr,28,11))
    return pon(pa,mat('sah'+col,col,.65,.12,.6,0,azar=.12),True,nom='sahuaro',liga=False)
def nopal(semi=1,col='#5c7f45',n=16):
    r=np.random.default_rng(semi);pa=[];L_=[(np.array([0,0,0.]),0.,0.,.42)]
    while len(pa)<n and L_:
        b,a,g,s=L_.pop(0);u=np.linspace(0,2*np.pi,14,endpoint=False);d=np.array([np.cos(a)*np.sin(g),np.sin(a)*np.sin(g),np.cos(g)]);l=np.cross(d,[np.cos(a+1.1),np.sin(a+1.1),.1]);l/=np.linalg.norm(l);w=np.cross(d,l);c=b+d*s*.5
        A1=[c+d*np.cos(x)*s*.52*(1)+l*np.sin(x)*s*.36 for x in u];v=np.array([p+w*s*.035 for p in A1]+[p-w*s*.035 for p in A1]+[c+w*s*.07,c-w*s*.07]);f=[(i,(i+1)%14,28) for i in range(14)]+[((i+1)%14+14,i+14,29) for i in range(14)]
        q=[(i,i+14,(i+1)%14+14,(i+1)%14) for i in range(14)];pa.append((v,[np.array(f),np.array(q)]))
        for k in range(r.integers(1,4)):x=r.uniform(-1,1);L_.append((c+d*np.cos(x)*s*.5+l*np.sin(x)*s*.34,r.uniform(0,6.28),min(1.1,abs(g+r.uniform(-.2,.6))),s*r.uniform(.75,.98)))
    return pon(pa,mat('nopal'+col,col,.6,.15,.2,0,azar=.15),True,nom='nopal',liga=False)
# ---------- luz por hora ----------
LUZ={ # dirección hacia el sol (x,y,z), color, fuerza, cielo arriba, cielo abajo, fuerza del cielo, bruma, luces encendidas
'dawn':((-.85,.35,.30),'#ffd3b2',4.2,'#5a6ea2','#f6d0bb',.95,'#d3a196',.35),
'day':((-.62,-.6,.62),'#fff4e2',4.7,'#6fae9c','#e6f1e6',1.15,'#74b096',0),
'dusk':((.62,.12,.27),'#ffc096',4.3,'#6a5080','#eeb08e',.8,'#b0637a',.7),
'night':((-.38,-.55,.70),'#b4caf5',2.6,'#1c3266','#4a6eaa',.8,'#1f3863',1.)}
REF={'day':((0,'#5aa887'),(.35,'#1f7a5c'),(.8,'#00573c')),'dawn':((0,'#eab294'),(.35,'#8a6a86'),(.8,'#33406f')),'dusk':((0,'#e08a50'),(.3,'#94455a'),(.8,'#3d2850')),'night':((0,'#2a466c'),(.4,'#12264a'),(.8,'#081330'))}
def ilumina(k,sol=None):
    s=bpy.context.scene;d,c,f,ar,ab,fc,b,en=LUZ[k]
    if sol and k in sol:d=sol[k]
    o=bpy.data.objects.get('sol')
    if not o:l=bpy.data.lights.new('sol','SUN');o=bpy.data.objects.new('sol',l);s.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();o.data.energy=f;o.data.color=C(c);o.data.angle=math.radians(1.6)
    w=s.world or bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;n.clear();L=w.node_tree.links.new
    t=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');r=n.new('ShaderNodeValToRGB');bg=n.new('ShaderNodeBackground');o=n.new('ShaderNodeOutputWorld')
    L(t.outputs['Generated'],sp.inputs[0]);L(sp.outputs[2],r.inputs[0]);e=r.color_ramp.elements;e[0].position=.0;e[0].color=(*C(ab),1);e[1].position=.55;e[1].color=(*C(ar),1);L(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=fc
    r2=n.new('ShaderNodeValToRGB');L(sp.outputs[2],r2.inputs[0]);e=r2.color_ramp.elements
    for j,(q,h) in enumerate(REF[k]):
        x=e[j] if j<2 else e.new(q);x.position=q;x.color=(*C(h),1)
    b2=n.new('ShaderNodeBackground');L(r2.outputs[0],b2.inputs[0]);lp=n.new('ShaderNodeLightPath');mx=n.new('ShaderNodeMixShader');L(lp.outputs['Is Glossy Ray'],mx.inputs[0]);L(bg.outputs[0],mx.inputs[1]);L(b2.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    E.gh.nodes['col'].inputs[0].default_value=(*C(b),1)
    for x,v in E.luces:x.default_value=v*en
def saca(nom,carpeta,horas=('dawn','day','dusk','night'),cual='AM',muestras=48,escala=100,sol=None):
    s=bpy.context.scene;s.cycles.samples=muestras;s.cycles.adaptive_threshold=.04;s.cycles.adaptive_min_samples=4;s.render.resolution_percentage=escala
    for m in cual:
        encuadre(m,AIRE.get(nom,0.))
        for k in horas:ilumina(k,sol);s.render.filepath=f'{carpeta}/{nom}-{m}-{k}.png';bpy.ops.render.render(write_still=True)

def caer(P,desde=400):
    """deja caer los puntos sobre lo que haya debajo; quita los que no tocan nada"""
    s=bpy.context.scene;bpy.context.view_layer.update();d=bpy.context.evaluated_depsgraph_get();R=[]
    for x,y,z in P:
        ok,l,n,_,_,_=s.ray_cast(d,(float(x),float(y),desde),(0,0,-1))
        if ok and n[2]>.35:R.append(tuple(l))
    return np.array(R) if R else np.zeros((0,3))
