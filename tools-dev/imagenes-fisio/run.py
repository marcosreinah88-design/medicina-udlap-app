import sys; sys.path.insert(0,'/tmp/claude-0/os/work'); from prep import *
O='/home/user/medicina-udlap-app/tools-s12/img/anatomofisiologia/'
def despeck(im,area=400):
    m=(im.min(axis=2)<238).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
    for i in range(1,n):
        if st[i,4]<area: im[lab==i]=255
    return im
_save=save
def save(im,name,maxw=900): return _save(despeck(im),name,maxw)
def clean(im,thr=70,box=None):
    m=blackmask(im,thr,box); return cv2.inpaint(im,m,5,cv2.INPAINT_TELEA)
# hueso largo
im=load('603_Anatomy_of_a_Long_Bone.jpg'); s=2312/1000
c=im[:, int(125*s):int(372*s)].copy(); c=clean(c)
c=cv2.rotate(c,cv2.ROTATE_90_COUNTERCLOCKWISE)
save(c,O+'hueso-largo.webp',900)
# planos
im=load('109_Planes_of_Body.jpg'); s=1269/1000
white(im,[(0,0,int(132*s),int(95*s)),(int(662*s),int(55*s),im.shape[1],int(190*s)),(int(800*s),int(280*s),im.shape[1],int(370*s)),(int(680*s),int(712*s),int(910*s),int(760*s))])
m=np.zeros(im.shape[:2],np.uint8)
for (x0,y0,x1,y1) in [(704,396,812,298),(536,800,692,734),(130,33,268,33),(636,82,800,82)]:
    cv2.line(m,(int(x0*s),int(y0*s)),(int(x1*s),int(y1*s)),255,17)
im=cv2.inpaint(im,cv2.dilate(m,np.ones((3,3),np.uint8),1),5,cv2.INPAINT_TELEA)
im=im[:, :int(860*s)]
save(im,O+'planos.webp',900)
# capas del tubo digestivo
im=load('2402_Layers_of_the_Gastrointestinal_Tract.jpg')
im=clean(im,60)
s=1059/1000
white(im,[(int(a*s),int(b*s),int(c_*s),int(d*s)) for a,b,c_,d in [(0,0,200,604),(360,0,575,175),(570,5,615,40),(765,360,1059,604)]])
save(im,O+'capas-tubo.webp',900)
# sinoviales
im=load('909_Types_of_Synovial_Joints.jpg'); s=2806/1000
rects=[(93,202,256,266),(0,525,130,580),(110,840,320,940),(610,790,830,840),(665,570,835,627),(480,48,660,90)]
white(im,[(int(a*s),int(b*s),int(c_*s),int(d*s)) for a,b,c_,d in rects])
save(im,O+'sinoviales.webp',900)
# alvéolo
im=load('2310_Structures_of_the_Respiratory_Zone.jpg'); s=1958/1000
c=im[0:int(520*s), 0:int(222*s)].copy(); c=clean(c,70)
save(c,O+'alveolo.webp',900)
