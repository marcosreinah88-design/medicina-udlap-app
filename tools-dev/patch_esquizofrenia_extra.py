#!/usr/bin/env python3
"""Agrega a la guía de Psiquiatría (s5/psiquiatria/index.html), tema 11, los
detalles del PDF ESQUIZOFRENIA que faltaban. Idempotente (marca data-esq).
Uso: python3 patch_esquizofrenia_extra.py ruta/a/index.html [...]"""
import sys

DEL = '''
  <div class="grid g2" style="margin-top:14px" data-esq="1">
    <div class="card"><div class="k">Características clínicas</div>Ideas delirantes persistentes · introspección pobre o ausente · pensamiento relativamente organizado · <b>sin alucinaciones prominentes</b> · funcionamiento cotidiano relativamente conservado.</div>
    <div class="card"><div class="k">Ejemplo</div>Hombre de 45 años convencido de que sus compañeros lo vigilan para perjudicarlo; interpreta cualquier mirada o conversación como persecución, pero sigue trabajando y conversa con coherencia.</div>
  </div>'''

DEL_STAT = '''
    <div class="stat" data-esq="1"><b>1–3</b><span>casos por 100 000 habitantes; el subtipo persecutorio es el más frecuente</span></div>'''

TPB = '''
  <div class="stats" style="margin-top:12px" data-esq="1">
    <div class="stat"><b>4.1</b><span>casos por 100 000 hab./año (psicosis aguda y transitoria, cohorte de Escocia)</span></div>
    <div class="stat"><b>2–7 %</b><span>de los primeros episodios debutan con psicosis aguda</span></div>
    <div class="stat"><b>~2:1</b><span>más en mujeres; más en países de ingresos bajos y medios</span></div>
    <div class="stat"><b>1–2 / 1000</b><span>mujeres en el posparto (inicio en el periparto)</span></div>
  </div>
  <p class="prose" style="margin-top:10px" data-esq="1"><span>Inicio abrupto, a menudo tras un estresor; puede iniciar en el periparto; <b>remisión total por definición</b>. En el periparto también participa una modulación inflamatoria e inmunológica. Es el trastorno psicótico con <b>menor respaldo empírico directo</b>: sus mecanismos se extrapolan del modelo general de psicosis.</span></p>'''

TEF = '''
  <div class="tbl" data-esq="1"><table>
    <tr><th>Grupo</th><th>Manifestaciones</th></tr>
    <tr><td><b>Positivos</b></td><td class="bad">Delirios (persecutorios, referenciales, grandiosos o somáticos; se evalúan en su contexto cultural), alucinaciones (cualquier modalidad, sobre todo auditivas; generan angustia y alteran la conducta) y desorganización</td></tr>
    <tr><td><b>Negativos</b></td><td>Abulia, alogia, anhedonia, asocialidad y afecto disminuido</td></tr>
    <tr><td><b>Cognitivos</b></td><td>Dificultades de atención y memoria</td></tr>
    <tr><td><b>Conductuales</b></td><td>Discurso incoherente o descarrilado, asociaciones poco comprensibles, conducta muy desorganizada o catatónica</td></tr>
  </table></div>'''

TEF_NOTE_OLD = 'Poco frecuente, más en adultos jóvenes. Parte de los diagnósticos cambia a esquizofrenia con el seguimiento.'
TEF_NOTE_NEW = 'Poco frecuente, más en adultos jóvenes; su incidencia y prevalencia son difíciles de determinar. Parte de los diagnósticos cambia a esquizofrenia con el seguimiento.'

DIF = '''
  <h3 data-esq="1">Diagnóstico diferencial <span class="tag">diap. 72</span></h3>
  <div class="tbl" data-esq="1"><table>
    <tr><th>Trastorno</th><th>Diferencia principal con la esquizofrenia</th></tr>
    <tr><td><b>Esquizofreniforme</b></td><td>Duración menor de 6 meses</td></tr>
    <tr><td><b>Delirante</b></td><td>No cumple el conjunto de síntomas de la esquizofrenia (criterio A)</td></tr>
    <tr><td><b>Esquizoafectivo</b></td><td>Episodios afectivos mayores durante la mayor parte de la evolución</td></tr>
    <tr><td><b>Bipolar con características psicóticas</b></td><td>Psicosis relacionada con los episodios afectivos</td></tr>
    <tr><td><b>Psicótico por sustancias</b></td><td>Relación causal con el consumo de sustancias</td></tr>
  </table></div>
'''

def rep(s, old, new, after=True, count=1):
    assert s.count(old) == count, (old[:60], s.count(old))
    return s.replace(old, old + new if after else new + old)

def patch(s):
    if 'data-esq="1"' in s:
        return s, False
    a = '''el paciente puede parecer completamente normal hasta que habla de su idea delirante.</div>'''
    s = rep(s, a, DEL)
    s = rep(s, '''<div class="stat"><b>1–4 %</b><span>de los ingresos psiquiátricos</span></div>''', DEL_STAT)
    s = rep(s, '''<div class="dur" style="margin-top:12px" id="tpbEvol"></div>''', TPB, after=False)
    s = rep(s, '''<span class="t">Descartar esquizoafectivo, trastornos afectivos con psicosis, sustancias y enfermedades médicas.</span></li>
  </ol>''', TEF)
    s = rep(s, TEF_NOTE_OLD, '', after=True)
    s = s.replace(TEF_NOTE_OLD, TEF_NOTE_NEW)
    s = rep(s, '''  <h3>Casos clínicos <span class="tag">elige el diagnóstico</span></h3>
  <div class="quiz" data-quiz="psicosis"></div>''', DIF, after=False)
    return s, True

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    s2, ch = patch(s)
    if ch:
        open(p, 'w', encoding='utf-8').write(s2)
    print(p, 'parcheado' if ch else 'ya tenía el parche')
