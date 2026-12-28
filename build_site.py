# hub/ (lo publicado en el artefacto) -> site/ (fuentes locales + manifest.json) para GitHub Pages y para la app
# Ojo: este manifest no va firmado; después correr tools-subrayar/firmar.py
import os,sys,shutil,hashlib,json,subprocess,time
here=os.path.dirname(os.path.abspath(__file__));hub=os.path.join(here,'..','hub');site=os.path.join(here,'site')
# antes borraba site/ y luego fallaba si no existía ../hub (se perdía lo no guardado en git): primero se revisa y se copia aparte
if not os.path.isfile(os.path.join(hub,'index.html')):sys.exit('No encontré '+os.path.abspath(hub)+'/index.html: no toqué site/.')
tmp=site+'.nuevo'
if os.path.exists(tmp):shutil.rmtree(tmp)
shutil.copytree(hub,tmp,ignore=shutil.ignore_patterns('_test*'))
if os.path.exists(site):shutil.rmtree(site)
os.rename(tmp,site)
# sw.js y pwa.js (uso sin internet en el cel) viven en pwa/ de este repo y reemplazan los del hub
for f in ('sw.js','pwa.js'):shutil.copy(os.path.join(here,'pwa',f),os.path.join(site,f))
fonts_cache=os.path.join(here,'fonts_cache')
if os.path.exists(fonts_cache):shutil.copytree(fonts_cache,os.path.join(site,'fonts'),dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(here,'fonts.py'),site],check=True)
shutil.copytree(os.path.join(site,'fonts'),fonts_cache,dirs_exist_ok=True)
files={}
for r,_,fs in os.walk(site):
    for f in fs:
        p=os.path.join(r,f);rel=os.path.relpath(p,site).replace(os.sep,'/')
        files[rel]=hashlib.sha256(open(p,'rb').read()).hexdigest()
man={'version':int(time.time()),'files':files}
json.dump(man,open(os.path.join(site,'manifest.json'),'w'))
# (ya no se escribe _headers: GitHub Pages lo ignora; sw.js pide manifest.json con ?t= y no-store)
print('site',len(files),'files, version',man['version'])
