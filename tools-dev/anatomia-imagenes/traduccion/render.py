import json,sys,os,re,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES=True
SRC='/tmp/claude-0/osx/ap/media'
SCALE=1.0
FONT='/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
B=json.load(open('blocks.json'))
def load_dict():
    d={}
    for fn in ['dict.tsv']:
        for line in open(fn,encoding='utf-8'):
            line=line.rstrip('\n')
            if not line or line.startswith('#') or '\t' not in line: continue
            a,b=line.split('\t',1); d[norm(a)]=b
    return d
def norm(s): return re.sub(r'[^a-z0-9]+',' ',s.lower()).strip()
def fit_lines(text,font,nlines,maxw):
    words=text.split()
    if nlines<=1: return [text]
    # balanced greedy split into nlines
    best=None
    import itertools
    n=len(words)
    if n<=nlines: return words
    for cuts in itertools.combinations(range(1,n),nlines-1):
        parts=[' '.join(words[i:j]) for i,j in zip((0,)+cuts,cuts+(n,))]
        w=max(font.getlength(p) for p in parts)
        if best is None or w<best[0]: best=(w,parts)
    return best[1]
def render(f,D,override=None,out=None,skip=(),crop=None,scale=1.0,center=(),add=(),dy=0,white=(),cutx=None):
    global SCALE,DY
    SCALE=scale;DY=dy
    im=Image.open(os.path.join(SRC,f)).convert('RGB')
    arr=np.array(im)
    for (wx,wy,wx2,wy2) in white: arr[wy:wy2,wx:wx2]=255
    im=Image.fromarray(arr)
    W,H=im.size
    todo=[];miss=[]
    for i,b in enumerate(B[f]):
        if i in skip: continue
        k=norm(b['t'])
        es=(override or {}).get(i)
        if es is None and override:
            for kk,vv in override.items():
                if isinstance(kk,str) and norm(kk)==k: es=vv;break
        if es is None: es=D.get(k)
        if isinstance(es,dict):
            e=es.get('ext',[0,0,0,0]); b=dict(b); b['lines']=[[x+e[0],y+e[1],x2+e[2],y2+e[3]] for (x,y,x2,y2) in b['lines']]
            if 'ext' in es and not es.get('eraseonly'): b['x']+=e[0];b['y']+=e[1];b['x2']+=e[2];b['y2']+=e[3]
            if es.get('keepbox'): pass
            es=es['t']
        if es is None: miss.append((i,b['t']));continue
        if es=='-': continue
        todo.append((b,es))
    erase_only=[t for t in todo if t[1]=='~']
    for a in add:
        x,y,x2,y2,t=a[:5]
        todo.append((dict(t=t,n=t.count('|')+1,x=x,y=y,x2=x2,y2=y2,lines=[[x,y,x2,y2]],ctr=len(a)>5 and a[5]=='c',al={'l':'left','r':'right'}.get(a[5] if len(a)>5 else '')),t))
    # erase: mask dark/colored text pixels within boxes
    mask=np.zeros((H,W),np.uint8)
    for b,es in todo:
        for (x,y,x2,y2) in b['lines']:
            p=max(2,int((y2-y)*0.18))
            x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(W,x2+p),min(H,y2+p)
            reg=arr[y0:y1,x0:x1].astype(int)
            border=np.concatenate([reg[0],reg[-1],reg[:,0],reg[:,-1]])
            bg=np.median(border,axis=0)
            diff=np.abs(reg-bg).sum(axis=2)
            m=(diff>60).astype(np.uint8)*255
            m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=2)
            mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],m)
    arr2=cv2.inpaint(arr,mask,3,cv2.INPAINT_TELEA)
    im2=Image.fromarray(arr2);dr=ImageDraw.Draw(im2)
    allh=[y2-y for b,es in todo if es!='~' for (x,y,x2,y2) in b['lines']]
    g=float(np.percentile(allh,60)) if allh else 12
    for b,es in todo:
        if es=='~': continue
        hs=[y2-y for (x,y,x2,y2) in b['lines']]
        lh=int(np.median(hs))
        # text color: darkest of original region
        x,y,x2,y2=b['x'],b['y'],b['x2'],b['y2']
        reg=arr[y:y2,x:x2].reshape(-1,3).astype(int)
        col=tuple(int(c) for c in reg[np.argmin(reg.sum(axis=1))])
        lh=g*SCALE
        size=max(9,int(lh*1.1))
        nl=b['n']
        ow=x2-x
        for attempt in range(40):
            font=ImageFont.truetype(FONT,size)
            parts=es.split('|') if '|' in es else fit_lines(es,font,nl,ow)
            tw=max(font.getlength(p) for p in parts)
            if tw<=max(ow*1.35,ow+lh*3) or size<=lh*0.8:
                if tw>max(ow*1.35,ow+lh*3) and len(parts)<4 and '|' not in es:
                    nl+=1;size=int(lh*1.1);continue
                break
            size-=1
        asc,desc=font.getmetrics()
        lsp=int((y2-y)/max(1,len(parts)) if len(parts)==b['n'] else (asc+desc)*1.0)
        lsp=max(lsp,int((asc+desc)*0.95))
        totalh=lsp*len(parts)
        cy=(y+y2)/2; ty=int(cy-totalh/2)+DY
        cx=(x+x2)/2
        align='right' if cx<W*0.42 else ('left' if cx>W*0.58 else 'center')
        if b.get('ctr') or norm(b['t']) in [norm(c) for c in center]: align='center'
        if b.get('al'): align=b['al']
        for j,p in enumerate(parts):
            pw=font.getlength(p)
            if align=='right': px=x2-pw
            elif align=='left': px=x
            else: px=cx-pw/2
            px=min(max(2,px),W-pw-2)
            dr.text((px,ty+int(lsp*(j+0.5))),p,font=font,fill=col,anchor='lm')
    if cutx:
        a,b=cutx; L=im2.crop((0,0,a,im2.height)); R=im2.crop((b,0,im2.width,im2.height))
        im2=Image.new('RGB',(L.width+R.width,im2.height),'white'); im2.paste(L,(0,0)); im2.paste(R,(L.width,0))
    if crop: im2=im2.crop(tuple(crop))
    if out: im2.save(out)
    return miss
if __name__=='__main__':
    D=load_dict()
    for f in sys.argv[1:]:
        m=render(f,D,out='out/'+os.path.splitext(f)[0]+'.png')
        for i,t in m: print(f,i,t,sep='\t')
