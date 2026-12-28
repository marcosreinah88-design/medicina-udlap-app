#!/bin/bash
# usage: rv.sh file  -> renders with overrides, prints misses, makes thumb
cd /tmp/claude-0/img
python3 - "$@" <<'P'
import sys,json,os
sys.argv=[sys.argv[0]]+sys.argv[1:]
import render
from PIL import Image
D=render.load_dict()
ov=json.load(open('ov.json')) if os.path.exists('ov.json') else {}
for f in sys.argv[1:]:
    cfg=ov.get(f,{}); o={(int(k) if k.isdigit() else k):v for k,v in cfg.items() if k not in ('crop','scale','center','add','dy','white','cutx')}
    m=render.render(f,D,override=o,crop=cfg.get('crop'),scale=cfg.get('scale',1.0),center=cfg.get('center',()),add=cfg.get('add',()),dy=cfg.get('dy',0),white=cfg.get('white',()),cutx=cfg.get('cutx'),out='out/'+os.path.splitext(f)[0]+'.png')
    for i,t in m: print(f,i,t,sep='\t')
    im=Image.open('out/'+os.path.splitext(f)[0]+'.png');im.thumbnail((1000,1000));im.save('v_'+os.path.splitext(f)[0][:12]+'.png')
P
