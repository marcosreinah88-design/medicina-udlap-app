import sys,pytesseract
from PIL import Image,ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES=True
f=sys.argv[1];im=Image.open('/tmp/claude-0/osx/ap/media/'+f).convert('L')
sc=2;j=im.resize((im.width*sc,im.height*sc)).point(lambda v:255 if v>150 else 0)
d=pytesseract.image_to_data(j,config='--psm 11',output_type=pytesseract.Output.DICT)
for i,t in enumerate(d['text']):
    if any(w.lower() in t.lower() for w in sys.argv[2:]): print(t,d['left'][i]//sc,d['top'][i]//sc,(d['left'][i]+d['width'][i])//sc,(d['top'][i]+d['height'][i])//sc)
