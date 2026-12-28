import re,sys
EP='Esquema propio'
def OS(sec,kind='ilustración'): return f'OpenStax, Anatomy & Physiology 2e, sección «{sec}» · {kind} de OpenStax · CC BY 4.0 · nombres en inglés cambiados por marcadores'
FI={
'Tipos de transporte':[('transporte.svg','Transporte pasivo (a favor del gradiente, sin ATP) y activo: la **Na⁺/K⁺-ATPasa** saca 3 Na⁺ y mete 2 K⁺; el **SGLT** aprovecha ese gradiente de Na⁺ para meter glucosa.',EP)],
'Fases del potencial de acción':[('pa-neuronal.svg','Potencial de acción neuronal: entra Na⁺ (despolarización), sale K⁺ (repolarización) y el K⁺ cierra tarde (hiperpolarización). En rojo y amarillo, los periodos refractarios.',EP)],
'Sinapsis química':[('sinapsis.svg','Sinapsis química: el Ca²⁺ que entra a la terminal dispara la exocitosis; el neurotransmisor actúa en el receptor y se retira por recaptura o por una enzima.',EP)],
'Músculo esquelético':[('sarcomero.svg','Al contraerse, los filamentos se deslizan: los discos Z se acercan y se acortan la banda I y la zona H; la **banda A no cambia**.',EP),
                       ('longitud-tension.svg','La tensión es máxima con la superposición óptima de actina y miosina (≈ 2.0–2.2 µm); muy corto o muy estirado, la fuerza cae.',EP)],
'Potenciales de acción cardiacos':[('pa-cardiaco.svg','Miocito ventricular (fases 0–4, con meseta de Ca²⁺) frente al nodo sinusal, que sube solo en la fase 4 por la corriente funny.',EP)],
'Electrocardiograma':[('ecg.svg','Ondas, segmento e intervalos de un latido normal con sus valores.',EP)],
'Ciclo cardiaco':[('wiggers.svg','Diagrama de Wiggers: presiones de aorta, ventrículo y aurícula izquierdos, volumen ventricular, ECG y ruidos en las 6 fases del ciclo.',EP)],
'Gasto cardiaco y Frank-Starling':[('presion-volumen.svg','Asa presión-volumen del ventrículo izquierdo: sus 4 fases, las válvulas que abren y cierran, y el volumen latido (VTD − VTS).',EP),
                                   ('pv-cambios.svg','Cómo se deforma el asa al subir la precarga, la poscarga o la contractilidad.',EP),
                                   ('frank-starling.svg','Curvas de Frank-Starling: el inotropismo las sube y la insuficiencia cardiaca las aplana.',EP)],
'Reflejo barorreceptor (control rápido)':[('barorreflejo.svg','Asa del reflejo barorreceptor ante una caída de la presión arterial.',EP)],
'Fuerzas de Starling y edema':[('starling-capilar.svg','En el extremo arterial gana la presión hidrostática (filtración); en el venoso, la oncótica (reabsorción). Lo que sobra se lo llevan los linfáticos.',EP)],
'Volúmenes y capacidades':[('volumenes.svg','Espirograma con los 4 volúmenes y las capacidades que se forman al sumarlos (adulto promedio).',EP)],
'Espirometría':[('flujo-volumen.svg','Curvas flujo-volumen: la obstructiva es «excavada» y con aire atrapado; la restrictiva es pequeña y angosta.',EP)],
'Ventilación/perfusión':[('vq-pulmon.svg','De pie, la perfusión cae del todo hacia el vértice más que la ventilación: V/Q bajo en la base y alto en el vértice.',EP),
                         ('vq-espectro.svg','Los extremos del V/Q: cortocircuito (V/Q = 0) y espacio muerto (V/Q = ∞).',EP)],
'Filtración glomerular':[('arteriolas.svg','Qué le pasa a la TFG al dilatar o contraer cada arteriola, y los fármacos que lo hacen.',EP)],
'Concentración de la orina':[('contracorriente.svg','Multiplicador por contracorriente: la rama descendente pierde agua, la ascendente saca NaCl y deja un intersticio de hasta 1200 mOsm/kg; la ADH decide cuánta agua sale en el colector.',EP)],
'Diuréticos':[('nefrona.svg','La nefrona por segmentos: qué reabsorbe cada uno, con qué transportador y qué diurético lo bloquea.',EP)],
'Abordaje de la gasometría':[('gasometria.svg','Algoritmo para leer una gasometría.',EP)],
'Eje tiroideo':[('ejes.svg','Ejes tiroideo y suprarrenal con su retroalimentación negativa (líneas rojas).',EP)],
'Secreción gástrica':[('celula-parietal.svg','Célula parietal: acetilcolina, gastrina e histamina convergen en la bomba H⁺/K⁺, blanco de los IBP.',EP)],
'Digestión y absorción':[('tubo-digestivo.svg','Hormonas de cada segmento y sitios clave de absorción.',EP)],
}
AF={
'Posición anatómica, planos y términos':[('planos.webp','Los planos del cuerpo: sagital, coronal (frontal), transversal (axial) y un plano oblicuo.',OS('Anatomical Terminology'),[(60,58,'Plano sagital'),(21,64,'Plano coronal (frontal)'),(9,40,'Plano transversal (axial)'),(38,74,'Plano oblicuo')])],
'Cavidades y regiones':[('regiones-abdomen.svg','Las 9 regiones y los 4 cuadrantes del abdomen.',EP)],
'Homeostasis':[('homeostasis.svg','Retroalimentación negativa (corrige el cambio) y positiva (lo amplifica hasta un desenlace).',EP)],
'Líquidos corporales':[('agua-corporal.svg','Distribución del agua corporal (regla 60-40-20).',EP)],
'Funciones y clasificación de los huesos':[('hueso-largo.webp','Partes de un hueso largo (fémur), con la epífisis proximal a la izquierda.',OS('Bone Structure'),[(2.5,12,'Cartílago articular'),(6.7,50,'Hueso esponjoso con médula roja'),(12.5,45,'Línea epifisaria'),(16.7,50,'Metáfisis'),(33,52,'Cavidad medular'),(33,35,'Hueso compacto'),(49.7,52,'Médula amarilla'),(56,61,'Periostio'),(67.8,68,'Arteria nutricia'),(75.5,43,'Diáfisis'),(91,50,'Epífisis distal')])],
'Sinoviales según su forma':[('sinoviales.webp','Los seis tipos de articulación sinovial y dónde hay un ejemplo en el esqueleto.',OS('Synovial Joints'),[(19,11,'Trocoide (pivote): atlantoaxoidea C1–C2'),(8.3,40,'Troclear (bisagra): codo'),(21,70,'En silla de montar: trapecio y 1.er metacarpiano'),(81,72,'Plana: entre los huesos del tarso'),(89,45,'Condílea: radiocarpiana (muñeca)'),(81,13,'Esferoidea: cadera')])],
'Unión neuromuscular':[('union-neuromuscular.svg','Unión neuromuscular: el Ca²⁺ libera acetilcolina, que activa el receptor nicotínico de la placa motora.',EP)],
'Sistema nervioso autónomo':[('sna.svg','Simpático (toracolumbar, ganglios cerca de la médula) y parasimpático (craneosacro, ganglios junto al órgano).',EP)],
'Corazón y circulaciones':[('circulacion.svg','Circulación pulmonar (corazón derecho → pulmones) y sistémica (corazón izquierdo → cuerpo).',EP)],
'Sistema de conducción':[('conduccion.webp','Recorrido del impulso: (1) nodo sinusal → (2) aurículas → (3) nodo AV con retraso → (4) haz de His y ramas → (5) Purkinje → (6) despolarización ventricular.','OpenStax, Anatomy & Physiology 2e, sección «Cardiac Muscle and Electrical Activity» · ilustración de OpenStax · CC BY 4.0 · texto en inglés retirado')],
'Alvéolo y surfactante':[('alveolo.webp','Bronquiolo terminal, sacos alveolares con su red de capilares y un alvéolo por dentro.',OS('Organs and Structures of the Respiratory System'),[(52,11.5,'Bronquiolo'),(40.7,34.6,'Saco alveolar'),(81,38,'Red de capilares pulmonares'),(45,81,'Alvéolo (espacio con aire)'),(20,60,'Neumocito tipo I'),(53.5,76.7,'Neumocito tipo II (surfactante)'),(34,75.5,'Macrófago alveolar'),(61,61.7,'Capilar con eritrocito')])],
'Mecánica e intercambio':[('volumenes.svg','Volúmenes y capacidades pulmonares en un espirograma.',EP)],
'Pared del tubo digestivo':[('capas-tubo.webp','Las capas de la pared del tubo digestivo, de la luz hacia afuera, con sus plexos nerviosos.',OS('Overview of the Digestive System'),[(29.5,84,'Luz'),(24,82,'Mucosa'),(37,51,'Submucosa'),(50,70,'Muscular: capa circular'),(54.5,84,'Muscular: capa longitudinal'),(61.7,72.5,'Serosa'),(59,65,'Plexo mientérico (Auerbach)'),(51.5,42,'Plexo submucoso (Meissner)'),(79,15,'Mesenterio'),(66.5,24.5,'Arteria'),(56,31,'Vena'),(28.8,70,'Glándula de la mucosa')])],
'Recorrido y función de cada segmento':[('tubo-digestivo.svg','Hormonas de cada segmento y sitios clave de absorción.',EP)],
'Qué hace cada segmento':[('nefrona.svg','La nefrona por segmentos: qué reabsorbe cada uno y qué fármaco actúa ahí.',EP)],
'Eje hipotálamo-hipófisis':[('hipofisis.svg','El hipotálamo controla la adenohipófisis por el sistema porta y la neurohipófisis por axones.',EP)],
'Tiroides, paratiroides, suprarrenal y páncreas':[('suprarrenal.svg','Capas de la suprarrenal y la hormona de cada una.',EP)],
'Reproductor femenino y ciclo menstrual':[('ciclo-menstrual.svg','Hormonas hipofisarias y ováricas y cambios del endometrio en un ciclo de 28 días.',EP)],
}
def run(path,M):
    L=open(path).read().split('\n'); out=[]; used=set()
    for line in L:
        out.append(line)
        if line.startswith('## '):
            k=line[3:].strip()
            if k in M:
                used.add(k)
                for it in M[k]:
                    out.append(f'^ {it[0]} :: {it[1]} :: {it[2]}')
                    for x,y,l in (it[3] if len(it)>3 else []): out.append(f'^^ {x},{y} :: {l}')
    miss=set(M)-used
    if miss: sys.exit(f'{path}: faltan {miss}')
    assert not any(l.startswith('^ ') for l in L), 'ya tiene imágenes'
    open(path,'w').write('\n'.join(out))
run('tools-s12/guias/s2-fisiologia.txt',FI); run('tools-s12/guias/s1-anatomofisiologia.txt',AF)
print('ok')
