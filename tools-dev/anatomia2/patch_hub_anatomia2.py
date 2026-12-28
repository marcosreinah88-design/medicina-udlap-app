#!/usr/bin/env python3
"""Actualiza la tarjeta de Anatomía en el hub (index.html, app.html) y en s3/index.html. Idempotente."""
import sys,os,re
repo=sys.argv[1] if len(sys.argv)>1 else '.'
TOC='["Generalidades","Columna y tórax óseo","Músculos del tronco, diafragma y periné","Vía respiratoria superior","Tráquea, bronquios y pulmones","Mediastino","Corazón","Pared del tubo y cavidad oral","Esófago","Cavidad abdominal","Estómago","Intestino delgado","Intestino grueso, recto y ano","Hígado y vía biliar","Páncreas","Irrigación digestiva integrada","Riñón, suprarrenales y vía urinaria","Región inguinal y aparato reproductor masculino","Aparato reproductor femenino","Mama"]'
KW='irrigacion tronco celiaco mesenterica estomago higado pancreas colon recto esofago columna vertebras esternon costillas angulo de louis torax inestable diafragma hiatos pectoral serrato perine nariz cornetes senos paranasales kiesselbach epistaxis faringe adenoides amigdalas laringe cartilagos tiroides cricoides aritenoides cuerdas vocales traquea carina bronquios alveolos surfactante neumocitos pulmones lobulos fisuras lingula hilio segmentos pleura neumotorax mediastino timo acigos conducto toracico corazon pericardio valvulas papilares focos auscultacion coronarias seno coronario nodo sinusal his purkinje riñon rinon gerota nefrona suprarrenal ureter vejiga trigono uretra hernia inguinal hesselbach cordon espermatico testiculo epididimo deferente vesiculas seminales prostata cowper pene ovario trompas utero vagina vulva bartholin mama cooper lactancia mastografia'
DESC='Todo el curso con tus notas de Notion: tórax, respiratorio, corazón, digestivo, urinario, reproductor y mama. Completado y corregido.'
FEAT='["Resumen por tema","Árbol arterial","Mapa de territorios","Flashcards","Tablas rápidas","Examen por bloques","Láminas del Gray","Tus dibujos"]'
for f in ('site/index.html','site/app.html'):
    p=os.path.join(repo,f);s=open(p,encoding='utf8').read()
    pat=re.compile(r'( \{id:"anatomia",sem:3,[^\n]*?)title:"[^"]*",sub:"[^"]*",\n  desc:"[^"]*",\n  stats:\[[^\n]*\],temas:\d+,\n  feat:\[[^\n]*\],\n  toc:\[[^\n]*\],\n  kw:"[^"]*"\}')
    s,n=pat.subn(lambda m:m.group(1)+'title:"Anatomía 2",sub:"Tórax · Respiratorio · Corazón · Digestivo · Urinario · Reproductor · Mama",\n  desc:"'+DESC+'",\n  stats:[["57","temas"],["231","tarjetas"],["136","preguntas"]],temas:57,\n  feat:'+FEAT+',\n  toc:'+TOC+',\n  kw:"'+KW+'"}',s)
    assert n==1,f
    open(p,'w',encoding='utf8').write(s);print('ok',f)
p=os.path.join(repo,'site/s3/index.html');s=open(p,encoding='utf8').read()
s,n=re.subn(r'(\{id:"anatomia",src:"anatomia/index.html",materia:"Anatomía",)title:"[^"]*",\n  desc:"[^"]*",\n  feats:\[[^\n]*\],\n  stats:\{[^}]*\},cover:"anat",keys:"[^"]*"\}',
  lambda m:m.group(1)+'title:"Anatomía 2",\n  desc:"'+DESC+'",\n  feats:'+FEAT+',\n  stats:{"temas":57,"tarjetas":231,"preguntas":136},cover:"anat",keys:"'+KW+'"}',s)
assert n==1
s=s.replace('<span class="big">Anatomía II <i>·</i> Digestivo</span>','<span class="big">Anatomía <i>2</i></span>')
open(p,'w',encoding='utf8').write(s);print('ok s3')
