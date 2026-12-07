#!/usr/bin/env python3
"""Agrega a la guía de Psiquiatría (s5/psiquiatria/index.html) el tema 14
«Patologías en las adicciones» (trastornos por consumo de alcohol y de cannabis)
del PDF «PATOLOGÍAS EN LAS ADICCIONES» (Canva, 36 diapositivas; equipo de
Bianey Acosta, María Fernanda Franco, Rosamary González, Roberto García y
Ximena Jiménez). Figuras: img/a9.webp, img/a19.webp, img/a28.webp.
Idempotente (marca data-ad). Lo que no viene del PDF lleva †.
Uso: python3 patch_adicciones.py ruta/a/index.html [...]"""
import sys

TOC_OLD = '''    <li data-np="1"><a href="#neuropsiq"><span class="n">13</span>Neuropsiquiátricos<span class="ok">✓</span></a></li>'''
TOC_NEW = '''
    <li data-ad="1"><a href="#adicciones"><span class="n">14</span>Adicciones: alcohol y cannabis<span class="ok">✓</span></a></li>'''

SECTION = '''
<!-- ================= 14 ADICCIONES ================= -->
<section class="tema" id="adicciones" data-t="adicciones" data-ad="1">
  <div class="tema-head"><span class="num">14</span><h2>Patologías en las adicciones: alcohol y cannabis</h2><button class="mark" aria-pressed="false">Marcar como repasado</button></div>
  <div class="def"><b>Adicción (DSM‑5):</b> patrón problemático de consumo que causa <b>deterioro o malestar clínicamente significativo</b>. Característica central: consumo <b>persistente a pesar de sus consecuencias negativas</b>, asociado a cambios en los circuitos cerebrales, <b>craving</b> y recaídas.</div>

  <h3>Qué cambió en el DSM‑5 (2013) <span class="tag">diap. 2</span></h3>
  <div class="grid g3">
    <div class="card"><div class="k">Un solo trastorno</div>Fusiona «abuso» y «dependencia» en el <b>trastorno por consumo de sustancias</b>.</div>
    <div class="card alert"><div class="k">Sale un criterio, entra otro</div>Elimina el criterio de <b>problemas legales</b> y agrega el de <b>ansia (craving)</b>.</div>
    <div class="card teal"><div class="k">Gravedad</div>Se gradúa por el <b>número de síntomas</b>; hay <b>10 clases</b> de sustancias.</div>
  </div>

  <h3>Clasificación DSM‑5: dos grandes grupos <span class="tag">diap. 3</span></h3>
  <div class="grid g2">
    <div class="card plum"><div class="k">Trastornos por consumo de sustancias</div>Patrón <b>crónico</b> de consumo con <b>≥ 2 de 11 criterios en 12 meses</b>. Es el diagnóstico de la «adicción» (antes abuso/dependencia).</div>
    <div class="card"><div class="k">Trastornos inducidos por sustancias</div><ul class="clean"><li><b>Intoxicación:</b> síndrome agudo y reversible por ingesta reciente.</li><li><b>Abstinencia:</b> síndrome tras el cese o reducción de un consumo intenso y prolongado.</li><li><b>Otros trastornos mentales inducidos:</b> psicótico, bipolar, depresivo, ansiedad, sueño, disfunción sexual, delirium, neurocognitivo.</li></ul></div>
  </div>

  <h3>Los 11 criterios diagnósticos <span class="tag">diap. 4–7</span></h3>
  <p class="prose"><span>Valen para cualquier sustancia (en el PDF la sustancia se muestra con dibujos de alcohol y cannabis). Se agrupan en cuatro bloques; con el <b>Modo memoria</b> de arriba puedes ocultarlos.</span></p>
  <h4 style="margin-top:14px">Control deficiente (1–4)</h4>
  <ol class="crit">
    <li><span class="L">1</span><span class="t">Se consume con frecuencia en <b>cantidades superiores</b> o durante un tiempo más prolongado del previsto.</span></li>
    <li><span class="L">2</span><span class="t">Deseo persistente o <b>esfuerzos fracasados</b> de abandonar o controlar el consumo.</span></li>
    <li><span class="L">3</span><span class="t">Se invierte <b>mucho tiempo</b> en conseguir la sustancia, consumirla o recuperarse de sus efectos.</span></li>
    <li><span class="L">4</span><span class="t"><b>Ansias</b> o un poderoso deseo o necesidad de consumir (craving).</span></li>
  </ol>
  <h4 style="margin-top:14px">Deterioro social (5–7)</h4>
  <ol class="crit">
    <li><span class="L">5</span><span class="t">Consumo recurrente que lleva al <b>incumplimiento de deberes</b> fundamentales en el trabajo, la escuela o el hogar.</span></li>
    <li><span class="L">6</span><span class="t">Consumo continuado a pesar de <b>problemas sociales o interpersonales</b> persistentes o recurrentes provocados o exacerbados por sus efectos.</span></li>
    <li><span class="L">7</span><span class="t">El consumo provoca el <b>abandono o la reducción</b> de actividades sociales, profesionales o de ocio importantes.</span></li>
  </ol>
  <h4 style="margin-top:14px">Consumo de riesgo (8–9)</h4>
  <ol class="crit">
    <li><span class="L">8</span><span class="t">Consumo recurrente en situaciones en las que provoca un <b>riesgo físico</b>.</span></li>
    <li><span class="L">9</span><span class="t">Se continúa a pesar de saber que se sufre un <b>problema físico o psicológico</b> persistente o recurrente probablemente causado o exacerbado por la sustancia.</span></li>
  </ol>
  <h4 style="margin-top:14px">Farmacológicos (10–11)</h4>
  <ol class="crit">
    <li><span class="L">10</span><span class="t"><b>Tolerancia:</b> (a) necesidad de cantidades cada vez mayores para conseguir la intoxicación o el efecto deseado, o (b) efecto notablemente reducido con la misma cantidad.</span></li>
    <li><span class="L">11</span><span class="t"><b>Abstinencia:</b> (a) síndrome de abstinencia característico de la sustancia, o (b) se consume la sustancia (o una similar) para aliviar o evitar la abstinencia.</span></li>
  </ol>

  <div class="stats" style="margin-top:14px">
    <div class="stat"><b>≥ 2</b><span>criterios en 12 meses, con malestar o deterioro significativo (criterio A)</span></div>
    <div class="stat"><b>2–3</b><span>leve</span></div>
    <div class="stat"><b>4–5</b><span>moderado</span></div>
    <div class="stat"><b>≥ 6</b><span>grave</span></div>
  </div>

  <div class="card teal" style="margin-top:14px" data-ad="calc">
    <div class="k">Contador de criterios: marca los que cumple tu paciente</div>
    <div class="adCalc" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 14px;margin:8px 0">
      <label><input type="checkbox"> 1 · Más cantidad o tiempo</label>
      <label><input type="checkbox"> 2 · No logra dejarlo</label>
      <label><input type="checkbox"> 3 · Mucho tiempo invertido</label>
      <label><input type="checkbox"> 4 · Craving</label>
      <label><input type="checkbox"> 5 · Incumple deberes</label>
      <label><input type="checkbox"> 6 · Problemas sociales</label>
      <label><input type="checkbox"> 7 · Abandona actividades</label>
      <label><input type="checkbox"> 8 · Riesgo físico</label>
      <label><input type="checkbox"> 9 · Sigue pese a daño</label>
      <label><input type="checkbox"> 10 · Tolerancia</label>
      <label><input type="checkbox"> 11 · Abstinencia</label>
    </div>
    <div class="adCalcOut" aria-live="polite"><b>0 criterios:</b> no cumple el trastorno por consumo (se requieren ≥ 2 en 12 meses).</div>
  </div>
  <script>
  (function(){var box=document.querySelector('[data-ad="calc"]');if(!box)return;var out=box.querySelector('.adCalcOut');
  function g(){var n=box.querySelectorAll('input:checked').length,t;
    if(n<2)t='no cumple el trastorno por consumo (se requieren ≥ 2 en 12 meses).';else if(n<4)t='trastorno por consumo <b>leve</b>.';else if(n<6)t='trastorno por consumo <b>moderado</b>.';else t='trastorno por consumo <b>grave</b>.';
    out.innerHTML='<b>'+n+(n===1?' criterio':' criterios')+':</b> '+t;}
  box.addEventListener('change',g);})();
  </script>
  <div class="pearl"><span class="ic">OJO</span><span>Tolerancia y abstinencia <b>no cuentan</b> si aparecen solo con un medicamento tomado bajo supervisión médica (opioides, sedantes, estimulantes) †.</span></div>

  <h4 style="margin-top:20px">Especificadores <span class="tag">diap. 8</span></h4>
  <div class="grid g3">
    <div class="card"><div class="k">Remisión inicial</div><b>≥ 3 y &lt; 12 meses</b> sin cumplir criterios (excepto A4, ansias).</div>
    <div class="card"><div class="k">Remisión continuada</div><b>≥ 12 meses</b> sin cumplir criterios (excepto A4, ansias).</div>
    <div class="card"><div class="k">En entorno controlado</div>Especificador adicional: acceso restringido a la sustancia.</div>
  </div>

  <!-- ---------- CIRCUITO DE RECOMPENSA ---------- -->
  <h3>Fisiología común: el circuito de recompensa <span class="tag">diap. 9</span></h3>
  <div class="cycle">
    <div class="step hot"><b>ATV</b>Área tegmental ventral (neuronas de dopamina)</div><span class="arrow">→</span>
    <div class="step"><b>NAcc</b>Núcleo accumbens: placer, refuerzo</div><span class="arrow">→</span>
    <div class="step cool"><b>CPF</b>Corteza prefrontal: control, juicio</div>
  </div>
  <div class="grid g3" style="margin-top:14px">
    <div class="card gold"><div class="k">1 · Atracción / intoxicación</div>El alcohol y el cannabis <b>aumentan la dopamina en el NAcc</b> (vía mesolímbica) → <b>refuerzo positivo</b>.</div>
    <div class="card alert"><div class="k">2 · Abstinencia / afecto negativo</div>Con el consumo repetido aparece <b>neuroadaptación</b>: ↓ sensibilidad de recompensa y ↑ sistemas de estrés → malestar y <b>refuerzo negativo</b>.</div>
    <div class="card teal"><div class="k">3 · Anticipación / craving</div>La <b>hipofunción prefrontal</b> reduce el control inhibitorio; predominan el deseo intenso y la búsqueda de consumo.</div>
  </div>
  <button class="fig wide" data-src="img/a9.webp" style="margin-top:14px"><img src="img/a9.webp" alt="Circuito de recompensa en alcohol y cannabis" loading="lazy"><figcaption><b>Diap. 9.</b> En alcohol y cannabis, el circuito de recompensa favorece placer inicial, neuroadaptación, abstinencia y craving.</figcaption></button>

  <!-- ---------- ALCOHOL ---------- -->
  <h3>Trastorno por consumo de alcohol <span class="tag">diap. 10–20</span></h3>
  <div class="grid g2">
    <div class="card plum"><div class="k">Definición (DSM‑5)</div>Patrón problemático de consumo de alcohol que causa deterioro o malestar clínicamente significativo, con <b>≥ 2 de 11 criterios en 12 meses</b>. Características: pérdida de control, prioridad del consumo sobre otras actividades, tolerancia y abstinencia.</div>
    <div class="card"><div class="k">Conceptos clave</div><ul class="clean"><li><b>Etanol:</b> depresor del SNC, hidrosoluble y de amplia distribución tisular.</li><li><b>Bebida alcohólica</b> (Ley General de Salud, art. 217): entre <b>2 % y 55 %</b> de alcohol en volumen.</li><li><b>Bebida estándar:</b> 10 g (OMS) o 14 g (NIAAA) de etanol puro.</li></ul></div>
  </div>

  <h4 style="margin-top:20px">Epidemiología</h4>
  <div class="stats">
    <div class="stat"><b>2.6 M</b><span>muertes al año atribuibles al alcohol (4.7 % de todas las muertes)</span></div>
    <div class="stat"><b>400 M</b><span>personas con trastornos por consumo de alcohol; 209 M con dependencia</span></div>
    <div class="stat"><b>8.5 %</b><span>prevalencia a 12 meses en adultos; 4.6 % en 12–17 años</span></div>
    <div class="stat"><b>20–30</b><span>años: pico de inicio entre el final de la adolescencia y los 20–30 años</span></div>
  </div>
  <div class="dur" style="margin-top:14px" id="adSexoAlc"></div>

  <h4 style="margin-top:20px">Perfil de riesgo</h4>
  <div class="grid g3">
    <div class="card"><div class="k">Antecedentes familiares</div>Padre, madre u otro familiar cercano con problemas con el alcohol: <b>≈ 50 % del riesgo es hereditario</b>.</div>
    <div class="card alert"><div class="k">Inicio a edad temprana</div>En la adolescencia o antes de los 14 años, de forma compulsiva: <b>hasta 4 veces más probabilidad</b>.</div>
    <div class="card"><div class="k">Trauma</div>Abuso físico, verbal o sexual, o inestabilidad severa en la infancia o adolescencia.</div>
    <div class="card"><div class="k">Consumo constante</div>Excesivo/compulsivo y regular durante un periodo prolongado.</div>
    <div class="card"><div class="k">Cirugía bariátrica</div>Se asocia a más riesgo de recaída o de desarrollar trastorno por consumo de alcohol.</div>
    <div class="card"><div class="k">Salud mental y entorno</div>Ansiedad, depresión, esquizofrenia, bipolar («huir» del malestar). Amigos, pareja, familia y medios pueden normalizar el consumo excesivo.</div>
  </div>

  <h4 style="margin-top:20px">Fisiopatología del alcoholismo <span class="tag">diap. 19</span></h4>
  <div class="grid g2">
    <div class="card gold"><div class="k">A · Efecto agudo (intoxicación)</div><ul class="clean"><li>Deprime el SNC de forma inmediata.</li><li>Sedación, ansiolisis y desinhibición.</li><li>Activa la recompensa (↑ dopamina) → refuerzo y euforia.</li></ul></div>
    <div class="card teal"><div class="k">C · Consumo crónico: neuroadaptación</div><ul class="clean"><li>El cerebro se adapta a la depresión sostenida.</li><li><b>↓ sensibilidad de receptores GABA‑A.</b></li><li><b>↑ número y función de receptores NMDA.</b></li></ul></div>
  </div>
  <div class="tbl" style="margin-top:14px"><table>
    <tr><th>B · Sistema</th><th>Acción del alcohol</th><th>Resultado</th></tr>
    <tr><td><b>GABA‑A</b></td><td>↑ Inhibición</td><td>Ansiolítico, sedante</td></tr>
    <tr><td><b>NMDA</b></td><td>↓ Glutamato (excitador)</td><td>Amnesia, «lagunas»</td></tr>
    <tr><td><b>Dopamina</b></td><td>↑ Liberación en el NAcc</td><td>Refuerzo, placer</td></tr>
    <tr><td><b>Opioides</b></td><td>↑ β‑endorfinas</td><td>Euforia, bienestar</td></tr>
  </table></div>
  <div class="card alert" style="margin-top:14px"><div class="k">D · Al suspender el alcohol (abstinencia)</div>El SNC queda <b>hiperexcitable</b> al perder el efecto inhibidor: temblor, ansiedad, insomnio, convulsiones y delirium.</div>
  <div class="cycle" style="margin-top:14px">
    <div class="step"><b>1</b>Depresión del SNC (agudo)</div><span class="arrow">→</span>
    <div class="step"><b>2</b>Neuroadaptación (crónico)</div><span class="arrow">→</span>
    <div class="step hot"><b>3</b>Hiperexcitabilidad del SNC (abstinencia)</div>
  </div>
  <div class="grid g4" style="margin-top:14px">
    <div class="card"><div class="k">SNC</div>Deterioro cognitivo (memoria, atención, aprendizaje).</div>
    <div class="card"><div class="k">Hígado</div>Esteatosis, hepatitis y cirrosis (daño por metabolitos tóxicos).</div>
    <div class="card"><div class="k">Nutrición</div>Déficit de <b>tiamina (B1)</b>: riesgo de encefalopatía de Wernicke‑Korsakoff.</div>
    <div class="card"><div class="k">Psiquiatría</div>Ansiedad, depresión y mayor riesgo de otros trastornos mentales.</div>
  </div>
  <button class="fig wide" data-src="img/a19.webp" style="margin-top:14px"><img src="img/a19.webp" alt="Fisiopatología del alcoholismo" loading="lazy"><figcaption><b>Diap. 19.</b> El alcohol deprime el SNC, activa la recompensa y produce neuroadaptación; al suspenderlo aparecen hiperexcitabilidad y abstinencia.</figcaption></button>

  <h4 style="margin-top:20px">Manifestaciones clínicas <span class="tag">diap. 14</span></h4>
  <div class="grid g3">
    <div class="card"><div class="k">Psiquiátricas</div><ul class="clean"><li>Ánimo depresivo, ansiedad, insomnio.</li><li>Lagunas mentales (<b>blackouts</b>).</li><li>Riesgo suicida aumentado.</li><li>Violencia, accidentes, problemas legales.</li></ul></div>
    <div class="card"><div class="k">Físicas</div><ul class="clean"><li>Hígado: esteatosis → hepatitis → cirrosis.</li><li>Gastritis, pancreatitis.</li><li>HTA, miocardiopatía.</li><li>Neuropatía periférica, eritema palmar, telangiectasias.</li></ul></div>
    <div class="card teal"><div class="k">Laboratorio</div><ul class="clean"><li><b>GGT</b> elevada (&gt; 35 U/L).</li><li><b>VCM</b> elevado: macrocitosis.</li><li><b>AST/ALT &gt; 2:1</b>.</li><li>Transferrina deficiente en carbohidratos (<b>CDT</b>).</li></ul></div>
  </div>
  <div class="pearl"><span class="ic">TAMIZAJE</span><span><b>AUDIT</b> (OMS): ≥ 8 es positivo. <b>CAGE:</b> ≥ 2 respuestas afirmativas sugiere trastorno por consumo de alcohol. CAGE = Cut down (¿ha sentido que debe beber menos?), Annoyed (¿le molestan las críticas?), Guilty (¿se ha sentido culpable?), Eye‑opener (¿bebe al despertar?) †.</span></div>

  <h4 style="margin-top:20px">Intoxicación por alcohol (DSM‑5) <span class="tag">diap. 15–16</span></h4>
  <ol class="crit">
    <li><span class="L">A</span><span class="t">Ingesta reciente de alcohol.</span></li>
    <li><span class="L">B</span><span class="t">Comportamiento problemático o cambios psicológicos clínicamente significativos (conducta sexual inapropiada o agresiva, cambios de humor, juicio alterado) durante o poco después de la ingestión.</span></li>
    <li><span class="L">C</span><span class="t"><b>≥ 1</b> de: habla pastosa · incoordinación · marcha insegura · <b>nistagmo</b> · alteración de la atención o la memoria · estupor o coma.</span></li>
    <li><span class="L">D</span><span class="t">No se atribuye a otra afección médica ni se explica mejor por otro trastorno mental, incluida la intoxicación por otra sustancia.</span></li>
  </ol>

  <h4 style="margin-top:20px">Abstinencia de alcohol (DSM‑5) <span class="tag">diap. 17–18</span></h4>
  <ol class="crit">
    <li><span class="L">A</span><span class="t">Cese (o reducción) de un consumo <b>muy intenso y prolongado</b>.</span></li>
    <li><span class="L">B</span><span class="t"><b>≥ 2</b>, a las pocas horas o días: hiperactividad autonómica (sudoración o FC &gt; 100 lpm) · ↑ temblor de manos · insomnio · náuseas o vómitos · alucinaciones o ilusiones transitorias visuales, táctiles o auditivas · agitación psicomotora · ansiedad · convulsiones tonicoclónicas generalizadas.</span></li>
    <li><span class="L">C</span><span class="t">Malestar clínicamente significativo o deterioro social, laboral u otras áreas.</span></li>
    <li><span class="L">D</span><span class="t">No se atribuye a otra afección médica ni se explica mejor por otro trastorno mental, incluida la intoxicación o abstinencia por otra sustancia.</span></li>
  </ol>
  <div class="card gold" style="margin-top:14px"><div class="k">Para el examen: tiempos y manejo de la abstinencia †</div>Temblor y síntomas autonómicos desde las <b>6–24 h</b>; convulsiones a las <b>12–48 h</b>; <b>delirium tremens</b> a las <b>48–96 h</b> (el más grave). Benzodiacepinas de primera línea y <b>tiamina antes de la glucosa</b> para no precipitar Wernicke (confusión, ataxia, oftalmoplejía).</div>

  <!-- ---------- CANNABIS ---------- -->
  <h3>Trastorno por consumo de marihuana <span class="tag">diap. 20–28</span></h3>
  <div class="grid g2">
    <div class="card plum"><div class="k">Definición (DSM‑5)</div>Patrón problemático de consumo de cannabis que causa deterioro o malestar clínicamente significativo, con <b>≥ 2 de 11 criterios en 12 meses</b>. Incluye marihuana, hachís, aceites concentrados y cannabinoides sintéticos.</div>
    <div class="card"><div class="k">Conceptos clave</div><ul class="clean"><li><b>Δ9‑THC:</b> principal componente psicoactivo; <b>agonista parcial CB1</b>.</li><li><b>CBD:</b> no intoxicante; modula algunos efectos del THC.</li><li><b>Potencia actual:</b> el THC va en aumento (≈ 4 % → &gt; 15 %).</li></ul></div>
  </div>

  <h4 style="margin-top:20px">Epidemiología <span class="tag">la droga ilegal más consumida</span></h4>
  <div class="stats">
    <div class="stat"><b>228 M</b><span>consumidores en el mundo (UNODC, 2022)</span></div>
    <div class="stat"><b>3 de 10</b><span>consumidores desarrollan algún grado de trastorno (NIDA)</span></div>
    <div class="stat"><b>1.5 %</b><span>prevalencia a 12 meses en adultos; 3.4 % en 12–17 años (DSM‑5)</span></div>
    <div class="stat"><b>8.6 %</b><span>de los mexicanos de 12–65 años la ha probado (ENCODAT 2016‑17)</span></div>
  </div>
  <div class="dur" style="margin-top:14px" id="adSexoCan"></div>
  <p class="prose" style="margin-top:8px"><span>México: la probaron alguna vez 14.0 % de los hombres y 3.7 % de las mujeres; 2.1 % la consumió en el último año. Es la droga ilegal de mayor consumo y de inicio en adolescentes. El trastorno es más frecuente en hombres y en adolescentes y adultos jóvenes.</span></p>

  <h4 style="margin-top:20px">Perfil de riesgo</h4>
  <div class="grid g2">
    <div class="card alert"><div class="k">Del consumo</div>Edad &lt; 18 años (hasta 4 veces más probabilidad) · <b>potencia</b> (altos niveles de THC, vapeo y <i>dabbing</i>) · frecuencia · depresión · uso de otras sustancias (alcohol, nicotina, alucinógenos).</div>
    <div class="card"><div class="k">En adolescentes</div>Consumo de sustancias por los padres · bajo rendimiento escolar · conductas antisociales y de oposición · consumo de alcohol o nicotina · abuso sexual infantil.</div>
  </div>

  <h4 style="margin-top:20px">Fisiopatología de la intoxicación por cannabis <span class="tag">diap. 28</span></h4>
  <div class="grid g2">
    <div class="card"><div class="k">Vía de entrada y farmacocinética del THC</div><ul class="clean"><li><b>Inhalada</b> (fumada o vaporizada): inicio en segundos a minutos. <b>Oral</b> (comestibles): inicio en 30–120 min.</li><li>Se absorbe principalmente por vía pulmonar; <b>muy lipofílico</b>: se guarda en tejido graso y permanece mucho tiempo.</li><li>Metabolismo hepático: <b>CYP2C9 y CYP3A4</b> → 11‑OH‑THC (activo) → THC‑COOH (inactivo).</li><li>Eliminación renal; detectable en orina hasta <b>≥ 4 semanas</b> en uso crónico.</li></ul></div>
    <div class="card teal"><div class="k">Sistema endocannabinoide</div><ul class="clean"><li><b>CB1:</b> SNC (hipocampo, corteza, cerebelo, ganglios basales, hipotálamo); media la psicoactividad (euforia, alteración de memoria y juicio).</li><li><b>CB2:</b> sistema inmune y periférico; modula la respuesta inflamatoria.</li><li>↓ liberación de <b>GABA</b> (desinhibición) · ↑ <b>dopamina</b> en ATV‑NAcc · modula glutamato, serotonina y opioides.</li></ul></div>
  </div>
  <div class="cycle" style="margin-top:14px">
    <div class="step"><b>1</b>Entra el THC</div><span class="arrow">→</span>
    <div class="step"><b>2</b>Activa CB1 y CB2</div><span class="arrow">→</span>
    <div class="step"><b>3</b>↓ GABA (desinhibición)</div><span class="arrow">→</span>
    <div class="step"><b>4</b>↑ Dopamina en la recompensa</div><span class="arrow">→</span>
    <div class="step hot"><b>5</b>Efectos psicoactivos</div>
  </div>
  <p class="prose" style="margin-top:10px"><span><b>Manifestaciones de la intoxicación aguda:</b> euforia y relajación · hiperemia conjuntival · alteración de la percepción y del juicio · déficit de memoria y atención · ↑ apetito («munchies») · ansiedad, pánico o, en dosis altas, psicosis transitoria.</span></p>
  <button class="fig wide" data-src="img/a28.webp" style="margin-top:14px"><img src="img/a28.webp" alt="Fisiopatología de la intoxicación por cannabis" loading="lazy"><figcaption><b>Diap. 28.</b> El THC activa el sistema endocannabinoide (sobre todo CB1), ↓ GABA y ↑ dopamina en áreas de memoria, recompensa, coordinación y juicio.</figcaption></button>

  <h4 style="margin-top:20px">Manifestaciones clínicas <span class="tag">diap. 24</span></h4>
  <div class="grid g3">
    <div class="card"><div class="k">Psiquiátricas</div><ul class="clean"><li><b>Psicosis inducida</b>; mayor riesgo y adelanto de esquizofrenia.</li><li>Ansiedad y crisis de pánico.</li><li>Depresión, apatía, desmotivación.</li><li>Ideación suicida en adolescentes.</li></ul></div>
    <div class="card"><div class="k">Cognitivas</div><ul class="clean"><li>Déficit de atención y memoria de trabajo.</li><li>Menor rendimiento académico y laboral.</li><li>Más persistentes si el consumo inicia en la adolescencia.</li></ul></div>
    <div class="card"><div class="k">Físicas</div><ul class="clean"><li>Bronquitis crónica, tos, sibilancias.</li><li>Taquicardia; ↑ riesgo de evento coronario.</li><li>Síndrome de hiperémesis cannabinoide.</li></ul></div>
  </div>
  <div class="pearl"><span class="ic">CLAVE</span><span><b>Hiperémesis cannabinoide:</b> vómito cíclico y dolor abdominal en consumidores crónicos; se alivia con <b>baños calientes</b> y solo se resuelve al suspender el cannabis.</span></div>

  <h4 style="margin-top:20px">Intoxicación por cannabis (DSM‑5) <span class="tag">diap. 25–26</span></h4>
  <ol class="crit">
    <li><span class="L">A</span><span class="t">Consumo reciente de cannabis.</span></li>
    <li><span class="L">B</span><span class="t">Comportamiento problemático o cambios psicológicos significativos (descoordinación motora, euforia, ansiedad, sensación de que el tiempo pasa lento, juicio alterado, aislamiento social) durante o poco después del consumo.</span></li>
    <li><span class="L">C</span><span class="t"><b>≥ 2</b> en las <b>2 horas</b> siguientes: inyección conjuntival · aumento del apetito · boca seca · taquicardia.</span></li>
    <li><span class="L">D</span><span class="t">No se atribuye a otra afección médica ni se explica mejor por otro trastorno mental, incluida la intoxicación por otra sustancia.</span></li>
  </ol>

  <h4 style="margin-top:20px">Abstinencia de cannabis (DSM‑5) <span class="tag">diap. 27</span></h4>
  <ol class="crit">
    <li><span class="L">A</span><span class="t">Suspensión de un consumo intenso y prolongado (<b>diario o casi diario durante varios meses</b>).</span></li>
    <li><span class="L">B</span><span class="t"><b>≥ 3</b> en aproximadamente <b>1 semana</b>: irritabilidad, ira o agresividad · nerviosismo o ansiedad · insomnio o pesadillas · ↓ apetito o pérdida de peso · inquietud · ánimo deprimido · ≥ 1 síntoma físico (dolor abdominal, temblor, sudoración, fiebre, escalofríos o cefalea).</span></li>
    <li><span class="L">C</span><span class="t">Malestar clínicamente significativo o deterioro social, laboral u otras áreas importantes.</span></li>
    <li><span class="L">D</span><span class="t">No atribuible a otra afección médica, trastorno mental ni consumo o abstinencia de otra sustancia.</span></li>
  </ol>

  <h4 style="margin-top:20px">Alcohol frente a cannabis, de un vistazo †</h4>
  <div class="tbl"><table>
    <tr><th></th><th>Alcohol</th><th>Cannabis</th></tr>
    <tr><td><b>Intoxicación: signos C</b></td><td>≥ 1: habla pastosa, incoordinación, marcha insegura, nistagmo, atención/memoria, estupor o coma</td><td>≥ 2 en 2 h: inyección conjuntival, ↑ apetito, boca seca, taquicardia</td></tr>
    <tr><td><b>Abstinencia: síntomas B</b></td><td>≥ 2 en horas a días</td><td>≥ 3 en ≈ 1 semana</td></tr>
    <tr><td><b>Abstinencia peligrosa</b></td><td class="bad">Sí: convulsiones y delirium tremens</td><td class="good">No: molesta, pero no pone en riesgo la vida</td></tr>
    <tr><td><b>Receptores clave</b></td><td>GABA‑A ↑, NMDA ↓ (agudo); al revés en la neuroadaptación</td><td>CB1 (SNC) y CB2 (inmune)</td></tr>
    <tr><td><b>Laboratorio</b></td><td>GGT, VCM, AST/ALT &gt; 2:1, CDT</td><td>THC‑COOH en orina (hasta ≥ 4 semanas en uso crónico)</td></tr>
  </table></div>

  <!-- ---------- CASOS DEL PDF ---------- -->
  <h3>Casos clínicos <span class="tag">de la presentación · diap. 29–35</span></h3>
  <details class="case">
    <summary>Caso 1 · Mujer de 21 años, estudiante universitaria</summary>
    <div class="body">
      <p>Consume cannabis <b>diariamente desde hace 2 años</b>. Hace 4 días decidió suspenderlo por problemas familiares y bajo rendimiento académico. A las 48 h comenzó con nerviosismo, cambios de humor, insomnio, sudoración, cefalea, dolor abdominal, menos apetito, inquietud y un <b>deseo intenso de volver a consumir</b> para aliviar los síntomas. TA 120/80, FC 98, FR 20, T 36.8 °C, SpO₂ 98 %.</p>
      <button class="btn" data-reveal>Ver diagnóstico</button>
      <div class="reveal" hidden>
        <p><b>Síndrome de abstinencia por cannabis</b>, asociado a probable trastorno por consumo de cannabis.<br><b>A</b> suspensión brusca de un consumo intenso y prolongado · <b>B</b> ≥ 3 síntomas en la primera semana: irritabilidad, ansiedad, insomnio, ↓ apetito, inquietud, ánimo deprimido y molestias físicas · <b>C</b> malestar que afecta su funcionamiento académico y familiar · <b>D</b> falta descartar otra enfermedad mental, afección médica o consumo de otra sustancia.</p>
      </div>
    </div>
  </details>
  <details class="case">
    <summary>Caso 2 · Hombre de 22 años, estudiante universitario</summary>
    <div class="body">
      <p>Bebe <b>diariamente desde hace ≈ 2 años</b>, cada vez más. Ha intentado dejarlo varias veces sin éxito. Continúa pese a conflictos familiares y problemas de salud. Al suspenderlo: temblor de manos, sudoración, insomnio y deseo intenso de beber. Necesita más alcohol para sentir lo mismo. TA 140/90, FC 108, FR 20, T 36.8 °C, SpO₂ 98 %.</p>
      <button class="btn" data-reveal>Ver diagnóstico</button>
      <div class="reveal" hidden>
        <p><b>Trastorno por consumo de alcohol, grave, con síntomas de abstinencia.</b><br>Cumple 7 criterios en 12 meses (≥ 6 = grave): consume más de lo previsto · intentos fallidos · craving · problemas interpersonales · sigue pese a saber el daño a su salud · tolerancia · abstinencia (temblor, sudoración, ansiedad, insomnio; FC 108 = hiperactividad autonómica).</p>
      </div>
    </div>
  </details>

  <h3>Casos para practicar <span class="tag">complemento †, no vienen en las diapositivas</span></h3>
  <div class="quiz" data-quiz="adic"></div>
</section>
'''

FOOT_OLD = ' Trastornos neuropsiquiátricos: Nataly Ramírez Cortez, Samary Jaretzi Catalán Hernández, Adrián Merlos Contreras, Jean Cyran Díaz Lima y Valeria Cortés.'
FOOT_NEW = ' Patologías en las adicciones: Bianey Acosta Suárez, María Fernanda Franco García, Rosamary González Gutiérrez, Roberto García Montalvo y Ximena Josselin Jiménez Vázquez (DSM‑5, OMS 2024, UNODC 2024, NIDA, ENCODAT 2016‑17, Ley General de Salud).'

ERR_OLD = '''    <li>Erratas menores: "Transtornos", "anõs", "Trastorno de panico".</li>
  </ul>'''
ERR_NEW = '''
  <p class="prose" style="margin:14px 0 8px" data-ad="1"><b>Patologías en las adicciones:</b></p>
  <ul class="errata" data-ad="1">
    <li>Diap. 4: dice «&gt; 2 criterios» y «Grave (&gt; 6)»; en el DSM‑5 son <b>≥ 2</b> criterios y grave con <b>≥ 6</b> (con «&gt;», 2 y 6 quedarían fuera).</li>
    <li>Caso 2: la ficha dice 22 años y la historia 21; las preguntas hablan de «la paciente» aunque es un hombre.</li>
    <li>La presentación no incluye tratamiento; los tiempos y el manejo de la abstinencia de alcohol, la tabla comparativa y los casos de práctica son complemento †.</li>
    <li>Erratas menores: "dererioro", "alchol", "alcochol", "Maculino", "pre visto", "Farmacologicos".</li>
  </ul>'''

HERO_OLD = 'conducta alimentaria y trastornos neuropsiquiátricos)'
HERO_NEW = 'conducta alimentaria, trastornos neuropsiquiátricos y adicciones)'

DURS_OLD = '''["Delirium",0.05,"horas a días","short"]'''
DURS_NEW = ''',
    ["Intoxicación por cannabis (signos C)",0.02,"≤ 2 h","short"],["Abstinencia de cannabis",0.23,"≈ 1 semana","short"],["Remisión inicial (sustancias)",3,"≥ 3 y < 12 meses"],["Consumo de sustancias / remisión continuada",6,"12 meses"]'''

BARS_OLD = '''  bars(document.getElementById('imc'),'''
BARS_NEW = '''  if(document.getElementById('adSexoAlc')){bars(document.getElementById('adSexoAlc'),[["Hombres: trastorno por alcohol",12.4,"12.4 %"],["Mujeres: trastorno por alcohol",4.9,"4.9 %","short"]],12.4);
  bars(document.getElementById('adSexoCan'),[["Hombres: trastorno por cannabis",2.2,"2.2 %","short"],["Mujeres: trastorno por cannabis",0.8,"0.8 %","short"]],12.4);}
'''

CARDS_OLD = '''    ["Neuro","Espectroscopia por RM en tumor","↑ colina y ↓ N‑acetilaspartato."]'''
CARDS_NEW = ''',
    ["Adicc","Trastorno por consumo de sustancias","≥ 2 de 11 criterios en 12 meses, con malestar o deterioro significativo."],
    ["Adicc","Gravedad del trastorno por consumo","Leve 2–3 · moderado 4–5 · grave ≥ 6 criterios."],
    ["Adicc","Cambios del DSM‑5 en sustancias","Fusiona abuso y dependencia, quita problemas legales, agrega craving y gradúa por número de síntomas."],
    ["Adicc","Remisión inicial vs continuada","Inicial ≥ 3 y < 12 meses; continuada ≥ 12 meses sin criterios (el craving, A4, no cuenta)."],
    ["Adicc","Circuito de recompensa","ATV (dopamina) → núcleo accumbens (placer, refuerzo) → corteza prefrontal (control, juicio)."],
    ["Adicc","Neuroadaptación al alcohol","↓ sensibilidad de GABA‑A y ↑ número y función de NMDA → hiperexcitabilidad al suspender."],
    ["Adicc","Laboratorio del alcoholismo","GGT > 35 U/L, macrocitosis (VCM ↑), AST/ALT > 2:1 y transferrina deficiente en carbohidratos."],
    ["Adicc","AUDIT y CAGE positivos","AUDIT ≥ 8; CAGE ≥ 2 respuestas afirmativas."],
    ["Adicc","Intoxicación por alcohol (signos C)","Habla pastosa, incoordinación, marcha insegura, nistagmo, atención/memoria, estupor o coma (≥ 1)."],
    ["Adicc","Abstinencia de alcohol","≥ 2: autonómica, temblor, insomnio, náusea, alucinaciones transitorias, agitación, ansiedad, convulsiones."],
    ["Adicc","Delirium tremens †","48–96 h tras el último trago: la abstinencia más grave; benzodiacepinas y tiamina antes de glucosa."],
    ["Adicc","Δ9‑THC","Principal psicoactivo del cannabis; agonista parcial CB1. El CBD no intoxica."],
    ["Adicc","Intoxicación por cannabis (C)","≥ 2 en 2 h: inyección conjuntival, ↑ apetito, boca seca, taquicardia."],
    ["Adicc","Abstinencia de cannabis","Consumo diario por meses → ≥ 3 síntomas en ≈ 1 semana (irritabilidad, ansiedad, insomnio, ↓ apetito…)."],
    ["Adicc","Hiperémesis cannabinoide","Vómito cíclico y dolor abdominal en uso crónico; alivio con baños calientes; se resuelve al suspender."],
    ["Adicc","Metabolismo del THC","CYP2C9 y CYP3A4 → 11‑OH‑THC (activo) → THC‑COOH (inactivo), en orina hasta ≥ 4 semanas."]'''

QUIZ_OLD = '''    final:['''
QUIZ_NEW = '''    adic:[
      {q:"Hombre de 45 años, ingresado hace 2 días por fractura de tibia. Hoy está tembloroso, sudoroso, FC 118, TA 160/95, agitado y dice ver insectos en la pared. Su esposa cuenta que bebe 1 litro de tequila al día.",o:["Intoxicación por alcohol","Abstinencia de alcohol","Intoxicación por cannabis"],a:1,w:"Cese de un consumo muy intenso y prolongado + ≥ 2 síntomas (autonómicos, temblor, alucinaciones transitorias, agitación): abstinencia. A las 48–96 h con desorientación sería delirium tremens †. Benzodiacepinas y tiamina."},
      {q:"Estudiante de 19 años llega de una fiesta: habla pastosa, marcha insegura, nistagmo y está agresivo. Glucosa capilar normal; sin otras sustancias.",o:["Intoxicación por alcohol","Abstinencia de alcohol","Trastorno por consumo de alcohol grave"],a:0,w:"Ingesta reciente + cambios conductuales + ≥ 1 signo C (habla pastosa, marcha insegura, nistagmo). Un solo episodio no basta para el trastorno por consumo (≥ 2 criterios en 12 meses)."},
      {q:"Hombre de 24 años que fuma marihuana a diario desde hace 3 años. Acude por tercera vez por vómito cíclico y dolor abdominal; dice que solo mejora con baños de agua caliente. Endoscopia y laboratorios normales.",o:["Gastroparesia diabética","Síndrome de hiperémesis cannabinoide","Abstinencia de cannabis"],a:1,w:"Vómito cíclico en consumidor crónico que se alivia con baños calientes: hiperémesis cannabinoide. Solo se resuelve al suspender el cannabis."},
      {q:"Mujer de 30 años: bebe más de lo que planea, ya no va a sus clases de baile por beber y necesita más vino para relajarse. Niega otros problemas. ¿Gravedad del trastorno por consumo?",o:["Leve","Moderado","Grave"],a:0,w:"3 criterios (más cantidad de la prevista, abandono de actividades, tolerancia) = leve (2–3)."},
      {q:"Joven de 17 años, 30 minutos después de fumar: ojos rojos, boca seca, FC 110, mucha hambre, risa fácil y siente que el tiempo pasa lento.",o:["Intoxicación por cannabis","Abstinencia de cannabis","Crisis de pánico"],a:0,w:"Consumo reciente + cambios conductuales + ≥ 2 signos en 2 h (inyección conjuntival, boca seca, taquicardia, ↑ apetito)."}
    ],
    final:['''

FINAL_OLD = '''      {q:"¿Qué estudio da el diagnóstico definitivo de un tumor cerebral?",o:["RM con espectroscopia","TC contrastada","Biopsia o resección (histopatología y perfil molecular)"],a:2,w:"La imagen orienta; la histopatología tipifica y gradúa."}'''
FINAL_NEW = ''',
      {q:"¿Qué criterio eliminó el DSM‑5 del trastorno por consumo de sustancias?",o:["Craving","Problemas legales","Tolerancia"],a:1,w:"Quitó los problemas legales y agregó el craving (ansia)."},
      {q:"Un paciente cumple 5 criterios de trastorno por consumo de alcohol. Gravedad:",o:["Leve","Moderado","Grave"],a:1,w:"Leve 2–3, moderado 4–5, grave ≥ 6."},
      {q:"La remisión continuada exige al menos…",o:["3 meses sin criterios","6 meses sin criterios","12 meses sin criterios (excepto el craving)"],a:2,w:"Inicial: ≥ 3 y < 12 meses. Continuada: ≥ 12 meses. El criterio A4 (ansias) puede persistir."},
      {q:"En la neuroadaptación al alcohol crónico ocurre:",o:["↑ GABA‑A y ↓ NMDA","↓ sensibilidad GABA‑A y ↑ NMDA","Sin cambios en receptores"],a:1,w:"Por eso, al suspender, el SNC queda hiperexcitable (temblor, convulsiones, delirium)."},
      {q:"Hallazgo de laboratorio típico del consumo crónico de alcohol:",o:["AST/ALT < 1","Macrocitosis y GGT elevada","Microcitosis hipocrómica"],a:1,w:"VCM ↑, GGT > 35 U/L, AST/ALT > 2:1 y CDT."},
      {q:"¿Cuál de estos NO es un signo C de intoxicación por cannabis?",o:["Inyección conjuntival","Nistagmo","Boca seca"],a:1,w:"El nistagmo es de la intoxicación por alcohol. En cannabis: inyección conjuntival, ↑ apetito, boca seca, taquicardia."},
      {q:"La abstinencia de cannabis requiere:",o:["≥ 2 síntomas en horas","≥ 3 síntomas en ≈ 1 semana tras consumo diario por meses","Convulsiones"],a:1,w:"Criterios A (consumo intenso y prolongado) y B (≥ 3 síntomas en ≈ 1 semana)."},
      {q:"El principal receptor que media los efectos psicoactivos del THC es:",o:["CB2","CB1","GABA‑A"],a:1,w:"CB1 (SNC); CB2 es inmune y periférico."}'''

CHIPS_OLD = '<span class="chip">14 temas</span><span class="chip">47 figuras de los PDF</span>'
CHIPS_NEW = '<span class="chip">15 temas</span><span class="chip">50 figuras de los PDF</span>'

SUB_OLD = '<div class="sub">Ansiedad, bipolar, psicosis, TCA y neuropsiquiatría</div>'
SUB_NEW = '<div class="sub">Ansiedad, bipolar, psicosis, TCA, neuropsiquiatría y adicciones</div>'

REPASO_ANCHOR = '''
<!-- ================= REPASO ================= -->'''


def rep(s, old, new, after=True):
    assert s.count(old) == 1, (old[:70], s.count(old))
    return s.replace(old, old + new if after else new + old)


def patch(s):
    if 'data-ad="1"' in s:
        return s, False
    s = rep(s, TOC_OLD, TOC_NEW)
    s = rep(s, REPASO_ANCHOR, SECTION, after=False)
    s = rep(s, FOOT_OLD, FOOT_NEW)
    s = rep(s, ERR_OLD, ERR_NEW)
    s = rep(s, DURS_OLD, DURS_NEW)
    s = rep(s, BARS_OLD, BARS_NEW, after=False)
    s = rep(s, CARDS_OLD, CARDS_NEW)
    assert s.count(QUIZ_OLD) == 1
    s = s.replace(QUIZ_OLD, QUIZ_NEW)
    s = rep(s, FINAL_OLD, FINAL_NEW)
    for a, b in ((HERO_OLD, HERO_NEW), (CHIPS_OLD, CHIPS_NEW), (SUB_OLD, SUB_NEW)):
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    return s, True


for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    s2, ch = patch(s)
    if ch:
        open(p, 'w', encoding='utf-8').write(s2)
    print(p, 'parcheado' if ch else 'ya tenía el parche')
