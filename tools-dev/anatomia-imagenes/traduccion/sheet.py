import sys
from PIL import Image
fs=sys.argv[2:];out=sys.argv[1]
ims=[Image.open('/tmp/claude-0/img/out/'+f.rsplit('.',1)[0]+'.png') for f in fs]
for im in ims: im.thumbnail((900,900))
W=sum(i.width for i in ims)+10*(len(ims)-1);H=max(i.height for i in ims)
c=Image.new('RGB',(W,H),'white');x=0
for i in ims: c.paste(i,(x,0));x+=i.width+10
c.thumbnail((1800,1800));c.save(out)
