import os,json,pytesseract,sys
from PIL import Image,ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES=True
from concurrent.futures import ProcessPoolExecutor
src='/tmp/claude-0/osx/ap/media'
def words_of(im,sc,psm,binz):
    j=im if sc==1 else im.resize((int(im.width*sc),int(im.height*sc)))
    if binz: j=j.convert('L').point(lambda v:255 if v>140 else 0)
    d=pytesseract.image_to_data(j,config=f'--psm {psm}',output_type=pytesseract.Output.DICT)
    out=[]
    for i,t in enumerate(d['text']):
        t=t.strip();c=float(d['conf'][i])
        if not t or c<40 or (len(t)<=2 and c<75): continue
        out.append(dict(t=t,x=d['left'][i]/sc,y=d['top'][i]/sc,w=d['width'][i]/sc,h=d['height'][i]/sc,c=c))
    return out
def iou(a,b):
    x1=max(a['x'],b['x']);y1=max(a['y'],b['y']);x2=min(a['x']+a['w'],b['x']+b['w']);y2=min(a['y']+a['h'],b['y']+b['h'])
    if x2<=x1 or y2<=y1: return 0
    i=(x2-x1)*(y2-y1);return i/min(a['w']*a['h'],b['w']*b['h'])
def proc(f):
    im=Image.open(os.path.join(src,f)).convert('RGB')
    allw=[]
    for sc,psm,bz in [(1,11,False),(1.5,11,True),(1,12,True)]:
        for w in words_of(im,sc,psm,bz):
            dup=[a for a in allw if iou(a,w)>0.4]
            if dup:
                a=dup[0]
                if w['c']>a['c']+5 and w['t'].isalpha(): allw[allw.index(a)]=w
            else: allw.append(w)
    for w in allw:
        for k in 'xywh': w[k]=int(round(w[k]))
    return f,dict(size=im.size,words=allw)
if __name__=='__main__':
    fs=sorted(os.listdir(src))
    with ProcessPoolExecutor(4) as ex: res=dict(ex.map(proc,fs))
    json.dump(res,open('ocr.json','w'))
    print(len(res))
