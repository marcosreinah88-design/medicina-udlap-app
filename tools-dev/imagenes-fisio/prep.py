import cv2, numpy as np, sys
M='/tmp/claude-0/os/ap/media/'
def load(n): return cv2.imread(M+n)
def blackmask(im, thr=60, box=None):
    m=(im.max(axis=2)<thr).astype(np.uint8)*255
    if box is not None:
        keep=np.zeros_like(m); x0,y0,x1,y1=box; keep[y0:y1,x0:x1]=255; m&=keep
    return cv2.dilate(m,np.ones((3,3),np.uint8),2)
def white(im,rects):
    for x0,y0,x1,y1 in rects: im[y0:y1,x0:x1]=255
def save(im,name,maxw=900):
    h,w=im.shape[:2]; s=min(1,maxw/max(w,h)) if max(w,h)>maxw else 1
    if s<1: im=cv2.resize(im,(int(w*s),int(h*s)),interpolation=cv2.INTER_AREA)
    cv2.imwrite(name,im,[cv2.IMWRITE_WEBP_QUALITY,72]); print(name,im.shape)
