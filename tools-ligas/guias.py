# Qué grupos de Estudio (site/estudio-banco.json) se ligan a los subtemas de cada guía, por semestre.
# Para otro semestre: agregarlo aquí y seguir LEEME.md.
import re
GUIAS={
 's1':{
  's1/guias/histologia.html':['histologia'],
  's1/guias/bioquimica.html':['bioquimica'],
  's1/guias/anatomofisiologia.html':['anatomofisiologia'],
  's1/guias/embriologia-genetica.html':['embriologia-genetica'],
  's1/guias/simulacion-i.html':['simulacion-i','anki-simulacion-i'],
 },
 's2':{
  's2/guias/anatomia-humana-i.html':['anatomia-humana-i','anki-anatomia-humana-i'],
  's2/guias/biologia-celular.html':['biologia-celular'],
  's2/guias/fisiologia.html':['fisiologia'],
  's2/guias/simulacion-ii.html':['simulacion-ii','anki-simulacion-ii'],
 },
 's3':{
  's3/farmacologia/index.html':['farmacologia','anki-farmacologia'],
  's3/anatomia/index.html':['anatomia','anki-anatomia'],
  's3/fisiologia-clinica/index.html':['fisiologia-clinica'],
  's3/microbiologia/index.html':['microbiologia','anki-microbiologia'],
  's3/simulacion-iii/index.html':['simulacion-iii','anki-simulacion-iii'],
  's3/propedeutica/index.html':['propedeutica'],
 },
 's4':{
  's4/apps/hematologia.html':['hematologia','anki-hematologia'],
  's4/apps/farmacologia-ii.html':['farmacologia-ii','anki-farmacologia-ii'],
  's4/apps/inmunologia.html':['inmunologia','anki-inmunologia'],
  's4/apps/simulacion-iv.html':['simulacion-iv','anki-simulacion-iv'],
  's4/apps/nutricion.html':['nutricion','anki-nutricion'],
  's4/apps/cirugia.html':['cirugia-principios','anki-cirugia-principios'],
 },
 's5':{
  's5/gastro/index.html':['gastro','quiz-hepatico','examen-bloque-iii','examenes-por-articulo','examen-gastro-dx-tx','anki-gastro'],
  's5/cirugia/index.html':['cirugia','anki-cirugia'],
  's5/oftalmo/index.html':['oftalmo','anki-oftalmo'],
  's5/otorrino/index.html':['otorrino','anki-otorrino'],
  's5/psiquiatria/index.html':['psiquiatria'],
  's5/imagenologia/index.html':['imagenologia','anki-imagenologia'],
 },
 's6':{
  's6/dermatologia/index.html':['dermatologia'],
  's6/obstetricia/index.html':['obstetricia'],
  's6/neurologia/index.html':['neurologia'],
  's6/nefrologia/index.html':['nefrologia'],
  's6/artefactos/infectologia.html':['infectologia','anki-infectologia'],
  's6/artefactos/salud-publica.html':['salud-publica','anki-salud-publica'],
 },
 's7':{
  's7/cardiologia/index.html':['cardiologia'],
 },
}
# guías que no cubren todo lo de su mazo (fármacos o temas sin subtema): el parecido engaña, así que todo se revisa a mano
ESTRICTAS={'farmacologia-ii','inmunologia','nutricion','farmacologia','anatomia','fisiologia-clinica','microbiologia','simulacion-iii','propedeutica',
 'anatomia-humana-i','biologia-celular','fisiologia','simulacion-ii',
 'histologia','bioquimica','anatomofisiologia','embriologia-genetica','simulacion-i',
 'dermatologia','obstetricia','neurologia','nefrologia','infectologia','salud-publica','cardiologia'}
# guías que repiten los temas de otra con las mismas llaves
IGUAL={'s5/esofago/index.html':'s5/gastro/index.html','s5/hepatobiliar/index.html':'s5/gastro/index.html'}
# subtemas que no llevan práctica: casos (regalarían el diagnóstico), autoevaluación, notas
def salta(tema,sub):
    t,s=tema.lower(),sub.lower()
    return bool(re.search(r'^casos? cl|autoevaluaci',t) or re.search(r'^casos?\b|\bcasos (cl|para)|perlas de casos|\bquiz\b|tarjetas de memoria|notas sobre|bibliograf|siguiente paso\?|qué haces\?',s))
# nombre corto de una guía: s5/gastro/index.html → gastro · s4/apps/hematologia.html → hematologia
corto=lambda p:p.split('/')[1] if p.endswith('/index.html') else p.split('/')[-1][:-5]
# títulos que en subtemas.json quedan cortados
NOMBRES={'pared celular · cefalosporinas › ª generacion':'1ª, 2ª y 3ª generación','pared celular · cefalosporinas › ª generacion (cefepima)':'4ª generación (cefepima)'}
