#!/usr/bin/env python3
"""Convierte s3/anatomia (Anatomía II · Digestivo) en «Anatomía 2» completa con las notas de Notion.
Idempotente: marca data-a2 en el <html>. Uso: python3 patch_anatomia2.py <repo>
"""
import sys, os, re
repo = sys.argv[1] if len(sys.argv) > 1 else '.'
here = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(repo, 'site/s3/anatomia/index.html')
s = open(P, encoding='utf8').read()
if '<!--a2-->' in s:
    print('ya aplicado'); sys.exit(0)

def rep(old, new, count=1):
    global s
    assert s.count(old) >= 1, 'no encontré: ' + old[:80]
    s = s.replace(old, new, count)

# 1. Título y cabecera
rep('<title>Anatomía II · Digestivo</title>', '<title>Anatomía 2</title><!--a2-->')
rep('<h1>Anatomía II <i>·</i> Digestivo</h1>', '<h1>Anatomía <i>2</i></h1>')
rep('<p class="sub">Del tubo digestivo al páncreas, con la irrigación como eje. Para el 2º parcial.</p>',
    '<p class="sub">Todo el curso con tus notas de Notion: columna y tórax, respiratorio, mediastino y corazón, tubo digestivo, riñón, aparatos reproductores y mama. Completado y corregido.</p>')
rep('MED 5º · ANATOMÍA II<br><b id="ov-n">0</b> temas · <b>9</b> unidades',
    'MED 3º · ANATOMÍA II<br><b id="ov-n">0</b> temas · <b id="ov-u">0</b> unidades')
rep('placeholder="Buscar: Riolano, Calot, Auerbach, gastroduodenal…"',
    'placeholder="Buscar: Kiesselbach, carina, Hesselbach, Calot, Riolano…"')
rep('$("#ov-n").textContent=T.length;', '$("#ov-n").textContent=T.length;$("#ov-u").textContent=UNITS.length;')

# 2. Pestaña de examen (el código ya existía pero no tenía dónde mostrarse)
rep('<button class="tab" role="tab" aria-selected="false" data-view="lam">Láminas</button>',
    '<button class="tab" role="tab" aria-selected="false" data-view="lam">Láminas</button>\n      <button class="tab" role="tab" aria-selected="false" data-view="ex">Examen</button>')
rep('  <p class="foot">', '  <section id="v-ex" hidden>\n    <div class="qz" id="qz"></div>\n  </section>\n\n  <p class="foot">')
rep('const views=["study","irr","fc","tab","lam"];', 'const views=["study","irr","fc","tab","lam","ex"];')

# 3. Unidades en el orden del curso
units_new = '''const UNITS=[
 {id:"u0",t:"Generalidades"},
 {id:"u10",t:"Columna y tórax óseo"},
 {id:"u11",t:"Músculos del tronco, diafragma y periné"},
 {id:"u12",t:"Vía respiratoria superior"},
 {id:"u13",t:"Tráquea, bronquios y pulmones"},
 {id:"u14",t:"Mediastino"},
 {id:"u15",t:"Corazón"},
 {id:"u1",t:"Pared del tubo y cavidad oral"},
 {id:"u2",t:"Esófago"},
 {id:"u3",t:"Cavidad abdominal"},
 {id:"u4",t:"Estómago"},
 {id:"u5",t:"Intestino delgado"},
 {id:"u6",t:"Intestino grueso, recto y ano"},
 {id:"u7",t:"Hígado y vía biliar"},
 {id:"u8",t:"Páncreas"},
 {id:"u9",t:"Irrigación digestiva integrada"},
 {id:"u16",t:"Riñón, suprarrenales y vía urinaria"},
 {id:"u17",t:"Región inguinal y aparato reproductor masculino"},
 {id:"u18",t:"Aparato reproductor femenino"},
 {id:"u19",t:"Mama"}
];
/* Bloques para el examen */
const BLQ={tor:{t:"Tórax, respiratorio y corazón",u:["u0","u10","u11","u12","u13","u14","u15"]},dig:{t:"Digestivo",u:["u1","u2","u3","u4","u5","u6","u7","u8","u9"]},uro:{t:"Urinario, reproductor y mama",u:["u16","u17","u18","u19"]}};
/* Esquemas propios (SVG) */
const FIGS={
 focos:{c:"Focos de auscultación sobre la pared anterior (vista de frente: la derecha del paciente queda a tu izquierda).",svg:`<svg viewBox="0 0 320 290" role="img" aria-label="Focos de auscultación cardíaca" style="width:100%;max-width:420px;display:block;margin:0 auto;color:var(--ink)"><path d="M60 30 Q160 0 260 30 L285 270 L35 270 Z" fill="var(--sunk)" stroke="var(--line)"/><rect x="146" y="30" width="28" height="200" rx="10" fill="var(--panel)" stroke="var(--muted)"/><g stroke="var(--line)" stroke-width="1.5" fill="none"><path d="M60 70 Q110 60 146 66"/><path d="M174 66 Q210 60 260 70"/><path d="M58 100 Q110 92 146 96"/><path d="M174 96 Q210 92 262 100"/><path d="M57 130 Q110 124 146 126"/><path d="M174 126 Q210 124 264 130"/><path d="M56 160 Q110 156 146 156"/><path d="M174 156 Q210 156 266 160"/><path d="M55 190 Q110 188 146 186"/><path d="M174 186 Q210 188 268 190"/></g><line x1="232" y1="40" x2="232" y2="260" stroke="var(--muted)" stroke-dasharray="4 4"/><text x="236" y="252" font-size="10" fill="var(--muted)">LMC</text><g font-size="11" font-family="var(--mono)" fill="var(--muted)"><text x="40" y="88">2º</text><text x="40" y="148">4º</text><text x="40" y="178">5º</text></g><g font-size="12" font-weight="600"><circle cx="134" cy="82" r="8" fill="var(--art)"/><text x="70" y="78" fill="var(--art)">Aórtico</text><circle cx="186" cy="82" r="8" fill="var(--ven)"/><text x="196" y="78" fill="var(--ven)">Pulmonar</text><circle cx="186" cy="112" r="7" fill="var(--ams)"/><text x="196" y="116" fill="var(--ams)">Erb</text><circle cx="186" cy="170" r="8" fill="var(--good)"/><text x="178" y="200" fill="var(--good)">Tricuspídeo</text><circle cx="232" cy="176" r="8" fill="var(--ami)"/><text x="244" y="180" fill="var(--ami)">Mitral</text></g><text x="18" y="285" font-size="10" fill="var(--muted)">Derecha del paciente</text><text x="210" y="285" font-size="10" fill="var(--muted)">Izquierda</text></svg>`},
 medias:{c:"Corte sagital esquemático: el plano del ángulo de Louis a T4–T5 separa el mediastino superior del inferior (anterior, medio y posterior).",svg:`<svg viewBox="0 0 340 300" role="img" aria-label="Divisiones del mediastino" style="width:100%;max-width:440px;display:block;margin:0 auto"><rect x="30" y="20" width="18" height="250" rx="8" fill="var(--panel)" stroke="var(--muted)"/><text x="10" y="150" font-size="11" fill="var(--muted)" transform="rotate(-90 14 150)">Esternón</text><g fill="var(--panel)" stroke="var(--muted)">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="282" y="${20+i*25}" width="30" height="20" rx="3"/>`).join("")}</g><text x="318" y="80" font-size="10" fill="var(--muted)">T4</text><text x="318" y="105" font-size="10" fill="var(--muted)">T5</text><line x1="48" y1="70" x2="282" y2="92" stroke="var(--art)" stroke-width="2" stroke-dasharray="6 4"/><text x="58" y="62" font-size="10" fill="var(--art)">Ángulo de Louis</text><text x="120" y="48" font-size="15" font-weight="600" fill="var(--ink)">SUPERIOR</text><path d="M48 272 Q160 300 282 272" fill="none" stroke="var(--muted)"/><text x="140" y="292" font-size="10" fill="var(--muted)">Diafragma</text><ellipse cx="150" cy="185" rx="70" ry="68" fill="var(--art-soft)" stroke="var(--art)"/><text x="122" y="182" font-size="14" font-weight="600" fill="var(--art)">MEDIO</text><text x="112" y="198" font-size="10" fill="var(--art)">pericardio y corazón</text><text x="68" y="235" font-size="11" font-weight="600" fill="var(--ven)" transform="rotate(-90 68 235)">ANTERIOR</text><text x="232" y="150" font-size="12" font-weight="600" fill="var(--ams)" transform="rotate(90 246 170)">POSTERIOR</text></svg>`}
};'''
s = re.sub(r'const UNITS=\[\n.*?\n\];', lambda m: units_new, s, count=1, flags=re.S)

# 4. Render de esquemas propios
rep('  if(t.img){const o=OWN[t.img];',
    '  if(t.fig&&FIGS[t.fig])b+=`<figure class="own">${FIGS[t.fig].svg}<figcaption>${esc(FIGS[t.fig].c)}</figcaption></figure>`;\n  if(t.img){const o=OWN[t.img];')

# 5. Temas nuevos al final de T
nuevos = open(os.path.join(here, 'temas_nuevos.js'), encoding='utf8').read().strip()
rep('"Paraumbilicales."]]}\n];', '"Paraumbilicales."]]},\n\n' + nuevos + '\n];')

# 6. Correcciones al bloque digestivo
rep('"En tu clase: la parótida aporta el 95% del litro diario y el 5% restante mantiene limpios y cómodos los tejidos orales.",\n"Complemento: en reposo la submandibular produce la mayor parte; al estimular (comer) domina la parótida.",',
    '"<b>Corrección</b>: en tus notas la parótida aporta el 95% del litro diario; en realidad en reposo la <b>submandibular</b> produce ≈70% y la parótida ≈25%, y al comer la parótida sube a ≈50%. Las sublinguales aportan ≈5%.",')
rep('"Bilirrubina <b>directa</b> elevada: obstrucción (lito o tumor en la vía biliar). <b>Indirecta</b>: falla de la «fábrica» (hepatitis)."',
    '"Bilirrubina <b>directa</b> elevada: obstrucción (lito o tumor en la vía biliar). <b>Corrección</b>: en la hepatitis suben las dos (patrón mixto) porque falla la «fábrica»; la <b>indirecta</b> predomina cuando hay demasiada producción (hemólisis) o falla la conjugación (Gilbert)."')
rep('células <b>alfa</b> → glucagón.",', 'células <b>alfa</b> → glucagón (saca glucosa del glucógeno del hígado y sube la glucemia).",')

# 7. Examen por bloques
rep('function setup(){const cnt=k=>QALL.filter(q=>k==="all"||(k==="dk"&&q.dk)||(k==="irr"&&q.irr)).length;',
    'const inPool=(q,k)=>k==="all"||(k==="dk"&&q.dk)||(k==="irr"&&q.irr)||(BLQ[k]&&BLQ[k].u.includes(TOP[q.t].u));\nfunction setup(){const cnt=k=>QALL.filter(q=>inPool(q,k)).length;')
rep('«Irrigación» se concentra en arterias, arcadas y territorios.</p>', 'Elige un bloque o todo el curso; «Irrigación» se concentra en arterias, arcadas y territorios.</p>')
rep('<div class="chips wrapy" id="exPool"><button class="chip" aria-pressed="true" data-k="irr">Irrigación (${cnt("irr")})</button><button class="chip" aria-pressed="false" data-k="all">Todo (${cnt("all")})</button></div>',
    '<div class="chips wrapy" id="exPool"><button class="chip" aria-pressed="true" data-k="all">Todo (${cnt("all")})</button>${Object.entries(BLQ).map(([k,b])=>`<button class="chip" aria-pressed="false" data-k="${k}">${esc(b.t)} (${cnt(k)})</button>`).join("")}<button class="chip" aria-pressed="false" data-k="irr">Irrigación (${cnt("irr")})</button></div>')
rep('const src=shuffle(QALL.filter(q=>k==="all"||(k==="dk"&&q.dk)||(k==="irr"&&q.irr))).slice(0,n);',
    'const src=shuffle(QALL.filter(q=>inPool(q,k))).slice(0,n);')
rep('/* ---------- tablas ---------- */', 'setup();\n\n/* ---------- tablas ---------- */')

# 8. Tablas rápidas nuevas
tablas = ''' {t:"Niveles vertebrales del tronco",h:["Nivel","Estructura"],r:[
  ["C6","Cricoides: fin de laringe y faringe, inicio de tráquea y esófago"],["T4–T5","Ángulo de Louis, carina, arco aórtico, límite del mediastino superior"],["T8","Orificio de la vena cava inferior"],["T10","Hiato esofágico"],["T12","Hiato aórtico, tronco celíaco"],["L1–L2","Fin de la médula espinal, AMS, arterias renales, cisterna del quilo"],["T12–L3","Riñones"]]},
 {t:"Cartílagos de la laringe",h:["Cartílago","Tipo","Clave"],r:[
  ["Epiglotis","Impar","Elástico; cierra la laringe al deglutir"],["Tiroides","Impar","El más grande; 90° hombre / 120° mujer"],["Cricoides","Impar","Único anillo completo, C6"],["Aritenoides","Par","Sobre el cricoides; de su proceso vocal salen las cuerdas verdaderas"],["Corniculados","Par","Sobre los aritenoides"],["Cuneiformes","Par","En los pliegues ariepiglóticos"]]},
 {t:"Pulmón derecho vs izquierdo",h:["","Derecho","Izquierdo"],r:[
  ["Lóbulos","3","2 (+ língula)"],["Fisuras","Horizontal y oblicua","Oblicua"],["Segmentos","10","8–10"],["Bronquio principal","Corto, ancho, vertical","Largo, angosto, horizontal"],["Hilio, lo más alto","Bronquio del lóbulo superior (eparterial)","Arteria pulmonar"]]},
 {t:"Contenido del mediastino",h:["Mediastino","Contenido"],r:[
  ["Superior","Tráquea, esófago, arco aórtico, VCS y braquiocefálicas, timo, frénicos, vagos, conducto torácico"],["Anterior","Grasa, linfáticos, timo (remanente)"],["Medio","Corazón, pericardio, coronarias, raíces de grandes vasos, bronquios principales, frénicos"],["Posterior","Esófago torácico, aorta descendente, ácigos, conducto torácico, vagos, simpáticos"]]},
 {t:"Focos de auscultación",h:["Foco","Sitio"],r:[
  ["Aórtico","2º EIC derecho, paraesternal"],["Pulmonar","2º EIC izquierdo, paraesternal"],["Erb (aórtico accesorio)","3er EIC izquierdo, paraesternal"],["Tricuspídeo","4º–5º EIC izquierdo, paraesternal"],["Mitral","5º EIC izquierdo, línea medioclavicular"]]},
 {t:"Coronarias",h:["Arteria","Ramas","Territorio"],r:[
  ["Coronaria derecha","Nodo sinusal (≈60%), marginal derecha, nodo AV (≈80%), interventricular posterior (si es dominante)","VD, cara inferior, nodos"],["Interventricular anterior","Septales anteriores, diagonales","Cara anterior, 2/3 anteriores del tabique, ápice"],["Circunfleja","Marginal izquierda (obtusa), ventriculares posteriores","Cara lateral del VI"],["Vena cardíaca magna / media / menor","→ seno coronario → aurícula derecha","Izquierda / posterior / borde derecho"]]},
 {t:"Corteza suprarrenal",h:["Zona","Hormona","Regla"],r:[["Glomerulosa","Aldosterona","Sal"],["Fascicular","Cortisol","Azúcar"],["Reticular","Andrógenos","Sexo"],["Médula","Adrenalina, noradrenalina","Simpático"]]},
 {t:"Hernias inguinales",h:["","Directa","Indirecta"],r:[["Sitio","Fosa inguinal medial (Hesselbach)","Fosa inguinal lateral (anillo profundo)"],["Relación con epigástricos","Medial","Lateral"],["Origen","Adquirida, debilidad de la pared","Congénita, proceso vaginal permeable"],["Frecuencia","Menos frecuente","La más frecuente"]]},
 {t:"Homólogos masculino / femenino",h:["Masculino","Femenino"],r:[["Escroto","Labios mayores"],["Pene (cuerpos cavernosos, glande)","Clítoris"],["Cuerpo esponjoso / bulbo","Bulbos del vestíbulo"],["Glándulas de Cowper","Glándulas de Bartholin"],["Próstata","Glándulas de Skene"],["Gubernáculo testicular","Ligamento propio del ovario y ligamento redondo"]]},
 {t:"Medidas del tórax, urinario y reproductor",h:["Estructura","Dato"],r:[
  ["Tráquea","16–20 anillos; ≈10–12 cm"],["Riñón","≈10–12 cm; 130–150 g; ≈1 millón de nefronas"],["Uréter","25–30 cm"],["Uretra","Hombre ≈18–20 cm · mujer ≈4 cm"],["Conducto deferente","35–45 cm"],["Próstata","3 × 4 × 2 cm"],["Útero","7.5 × 5 × 2.5 cm"],["Tuba uterina","≈10–12 cm"],["Vagina","7–9 cm"],["Mama","Costillas 2–6; 15–20 lóbulos"]]},
'''
rep('const TABLES=[\n', 'const TABLES=[\n' + tablas)

# 9. Pie
s = re.sub(r'<p class="foot">Hecho con tus apuntes de Notion.*?</p>',
    '<p class="foot">Hecho con tus apuntes de Notion (Medicina › Anatomia 2, de «Generalidades» a «mamas»). Lo marcado como «Corrección» estaba mal o incompleto en tus notas y se corrigió con Moore (Anatomía con orientación clínica) y Gray; lo marcado como «complemento» no venía en tus notas. Láminas: Henry Gray, <i>Anatomy of the Human Body</i> (1918), dominio público vía Wikimedia Commons; los esquemas de focos y mediastino son propios.</p>',
    s, count=1, flags=re.S)

open(P, 'w', encoding='utf8').write(s)
print('ok', P)
