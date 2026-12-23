# Qué grupos de Estudio (site/estudio-banco.json) se ligan a los subtemas de cada guía, por semestre.
# Para otro semestre: agregarlo aquí y seguir LEEME.md.
import re
GUIAS={
 's5':{
  's5/gastro/index.html':['gastro','quiz-hepatico','examen-bloque-iii','examenes-por-articulo','examen-gastro-dx-tx','anki-gastro'],
  's5/cirugia/index.html':['cirugia','anki-cirugia'],
  's5/oftalmo/index.html':['oftalmo','anki-oftalmo'],
  's5/otorrino/index.html':['otorrino','anki-otorrino'],
  's5/psiquiatria/index.html':['psiquiatria'],
  's5/imagenologia/index.html':['imagenologia','anki-imagenologia'],
 },
}
# guías que repiten los temas de otra con las mismas llaves
IGUAL={'s5/esofago/index.html':'s5/gastro/index.html','s5/hepatobiliar/index.html':'s5/gastro/index.html'}
# subtemas que no llevan práctica: casos (regalarían el diagnóstico), autoevaluación, notas
def salta(tema,sub):
    t,s=tema.lower(),sub.lower()
    return bool(re.search(r'^casos cl|autoevaluaci',t) or re.search(r'^casos?\b|\bcasos (cl|para)|perlas de casos|\bquiz\b|tarjetas de memoria|notas sobre|bibliograf',s))
