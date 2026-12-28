# corre.py <estado…|todos> [--borrador] [--horas day,night] [--cual A|M|AM]
import sys,os,time,argparse,importlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit,glob
p=argparse.ArgumentParser();p.add_argument('ids',nargs='+');p.add_argument('--borrador',action='store_true');p.add_argument('--horas',default='dawn,day,dusk,night');p.add_argument('--cual',default='AM');p.add_argument('--sale',default='out');a=p.parse_args()
os.makedirs(a.sale,exist_ok=True);esc={}
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'escenas_*.py'))):esc.update(importlib.import_module(os.path.basename(f)[:-3]).ESC)
for i in (esc if a.ids==['todos'] else a.ids):
    t=time.time();sol=esc[i]();t1=time.time();kit.saca(i,a.sale,a.horas.split(','),a.cual,14 if a.borrador else 30,45 if a.borrador else 100,sol);print('LISTO',i,round(t1-t,1),round(time.time()-t1,1),flush=True)
