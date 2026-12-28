CALC({
  id:"glasgow",
  nombre:"Escala de coma de Glasgow",
  cat:"Neurología",
  tags:["coma","nivel de conciencia","GCS","Glasgow Coma Scale","trauma craneoencefálico","neurología"],
  desc:"Valora el nivel de conciencia con apertura ocular, respuesta verbal y respuesta motora (3 a 15 puntos).",
  tipo:"puntos",
  campos:[
    {id:"ocular",t:"Apertura ocular",tipo:"opc",op:[["Espontánea",4],["Al llamado verbal",3],["Al dolor",2],["Sin apertura",1]]},
    {id:"verbal",t:"Respuesta verbal",tipo:"opc",op:[["Orientada",5],["Confusa",4],["Palabras inapropiadas",3],["Sonidos incomprensibles",2],["Sin respuesta verbal",1]]},
    {id:"motora",t:"Respuesta motora",tipo:"opc",op:[["Obedece órdenes",6],["Localiza el dolor",5],["Retira ante el dolor",4],["Flexión anormal, decorticación",3],["Extensión anormal, descerebración",2],["Sin respuesta motora",1]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[8,"Lesión grave (3 a 8): proteger la vía aérea y valorar manejo urgente",3],[12,"Lesión moderada (9 a 12)",2],[15,"Lesión leve (13 a 15)",1]],
  notas:"Usar la mejor respuesta de cada apartado. Si hay sedación, parálisis o intubación, anotarlo porque altera la puntuación.",
  ref:"Teasdale G, Jennett B. Assessment of coma and impaired consciousness. A practical scale. Lancet. 1974;2(7872):81-84.",
  pruebas:[
    {v:{ocular:0,verbal:0,motora:0},r:15},
    {v:{ocular:1,verbal:1,motora:1},r:12},
    {v:{ocular:3,verbal:4,motora:5},r:3},
    {v:{ocular:2,verbal:3,motora:2},r:8},
    {v:{ocular:0,verbal:0,motora:2},r:13}
  ]
});

CALC({
  id:"abcd2",
  nombre:"ABCD²",
  cat:"Neurología",
  tags:["AIT","ataque isquémico transitorio","riesgo de EVC","ABCD2","TIA","transient ischemic attack"],
  desc:"Estima el riesgo de EVC a 2 días tras un ataque isquémico transitorio (AIT).",
  tipo:"puntos",
  campos:[
    {id:"edad",t:"Edad ≥ 60 años",tipo:"si",pts:1},
    {id:"pa",t:"Presión arterial ≥ 140/90 mmHg al primer contacto",tipo:"si",pts:1},
    {id:"clinica",t:"Síntomas clínicos",tipo:"opc",op:[["Debilidad unilateral",2],["Alteración del lenguaje sin debilidad",1],["Otra alteración",0]]},
    {id:"duracion",t:"Duración de los síntomas",tipo:"opc",op:[["≥ 60 minutos",2],["10 a 59 minutos",1],["< 10 minutos",0]]},
    {id:"diabetes",t:"Diabetes mellitus",tipo:"si",pts:1}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[3,"Riesgo bajo (0 a 3): riesgo de EVC temprano bajo",0],[5,"Riesgo moderado (4 a 5): valorar estudio y manejo urgente",2],[Infinity,"Riesgo alto (6 a 7): manejo urgente y hospitalización",3]],
  notas:"Usar solo en AIT confirmado. El puntaje no sustituye la valoración clínica ni los estudios de imagen y de vasos.",
  ref:"Johnston SC, Rothwell PM, Nguyen-Huynh MN, et al. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet. 2007;369(9558):283-292.",
  pruebas:[
    {v:{edad:1,pa:1,clinica:0,duracion:0,diabetes:1},r:7},
    {v:{edad:0,pa:1,clinica:1,duracion:1,diabetes:0},r:3},
    {v:{edad:1,pa:0,clinica:1,duracion:0,diabetes:0},r:4},
    {v:{edad:0,pa:0,clinica:2,duracion:2,diabetes:0},r:0}
  ]
});

CALC({
  id:"nihss",
  nombre:"Escala de EVC de los NIH (NIHSS)",
  cat:"Neurología",
  tags:["EVC","ictus","stroke","NIHSS","NIH Stroke Scale","déficit neurológico"],
  desc:"Cuantifica la gravedad del déficit neurológico en el EVC agudo (0 a 42 puntos).",
  tipo:"puntos",
  campos:[
    {id:"nivel",t:"1a. Nivel de conciencia",tipo:"opc",op:[["0 – Alerta",0],["1 – No alerta, pero se despierta con estímulo mínimo",1],["2 – Requiere estímulo repetido o doloroso para responder",2],["3 – Solo responde con reflejos o es irresponsivo",3]]},
    {id:"preguntas",t:"1b. Preguntas del nivel de conciencia (mes y edad)",tipo:"opc",op:[["0 – Responde ambas correctamente",0],["1 – Responde una correctamente",1],["2 – No responde ninguna correctamente",2]]},
    {id:"ordenes",t:"1c. Órdenes del nivel de conciencia (abrir y cerrar ojos, apretar y soltar la mano)",tipo:"opc",op:[["0 – Realiza ambas órdenes",0],["1 – Realiza una orden",1],["2 – No realiza ninguna",2]]},
    {id:"mirada",t:"2. Mirada",tipo:"opc",op:[["0 – Normal",0],["1 – Parálisis parcial de la mirada",1],["2 – Desviación forzada o parálisis total de la mirada",2]]},
    {id:"campo",t:"3. Campo visual",tipo:"opc",op:[["0 – Sin pérdida",0],["1 – Hemianopsia parcial",1],["2 – Hemianopsia completa",2],["3 – Hemianopsia bilateral (ceguera)",3]]},
    {id:"facial",t:"4. Paresia facial",tipo:"opc",op:[["0 – Normal",0],["1 – Paresia menor (asimetría al sonreír)",1],["2 – Paresia parcial de la cara inferior",2],["3 – Parálisis completa de uno o ambos lados",3]]},
    {id:"brazoI",t:"5a. Motor, brazo izquierdo",tipo:"opc",op:[["0 – Mantiene el brazo a 90° (o 45°) durante 10 s",0],["1 – Claudica antes de 10 s, sin caer a la cama",1],["2 – Cae a la cama antes de 10 s, con algo de esfuerzo contra gravedad",2],["3 – Sin esfuerzo contra gravedad, cae",3],["4 – Sin movimiento",4],["UN – No valorable (amputación o fusión articular); no suma",0]]},
    {id:"brazoD",t:"5b. Motor, brazo derecho",tipo:"opc",op:[["0 – Mantiene el brazo a 90° (o 45°) durante 10 s",0],["1 – Claudica antes de 10 s, sin caer a la cama",1],["2 – Cae a la cama antes de 10 s, con algo de esfuerzo contra gravedad",2],["3 – Sin esfuerzo contra gravedad, cae",3],["4 – Sin movimiento",4],["UN – No valorable (amputación o fusión articular); no suma",0]]},
    {id:"piernaI",t:"6a. Motor, pierna izquierda",tipo:"opc",op:[["0 – Mantiene la pierna a 30° durante 5 s",0],["1 – Claudica antes de 5 s, sin caer a la cama",1],["2 – Cae a la cama antes de 5 s, con algo de esfuerzo contra gravedad",2],["3 – Sin esfuerzo contra gravedad, cae",3],["4 – Sin movimiento",4],["UN – No valorable (amputación o fusión articular); no suma",0]]},
    {id:"piernaD",t:"6b. Motor, pierna derecha",tipo:"opc",op:[["0 – Mantiene la pierna a 30° durante 5 s",0],["1 – Claudica antes de 5 s, sin caer a la cama",1],["2 – Cae a la cama antes de 5 s, con algo de esfuerzo contra gravedad",2],["3 – Sin esfuerzo contra gravedad, cae",3],["4 – Sin movimiento",4],["UN – No valorable (amputación o fusión articular); no suma",0]]},
    {id:"ataxia",t:"7. Ataxia de extremidades",tipo:"opc",op:[["0 – Ausente",0],["1 – Presente en un miembro",1],["2 – Presente en dos miembros",2],["UN – No valorable (amputación o fusión articular); no suma",0]]},
    {id:"sensibilidad",t:"8. Sensibilidad",tipo:"opc",op:[["0 – Normal",0],["1 – Pérdida leve a moderada",1],["2 – Pérdida grave o total",2]]},
    {id:"lenguaje",t:"9. Mejor lenguaje",tipo:"opc",op:[["0 – Sin afasia",0],["1 – Afasia leve a moderada",1],["2 – Afasia grave",2],["3 – Mudo o afasia global",3]]},
    {id:"disartria",t:"10. Disartria",tipo:"opc",op:[["0 – Normal",0],["1 – Leve a moderada",1],["2 – Grave, ininteligible o anártrica",2],["UN – No valorable (intubación u otra barrera física); no suma",0]]},
    {id:"extincion",t:"11. Extinción e inatención",tipo:"opc",op:[["0 – Sin anormalidad",0],["1 – Inatención o extinción en una modalidad",1],["2 – Hemi-inatención grave o extinción en más de una modalidad",2]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[0,"Sin déficit neurológico medible",0],[4,"ACV menor (1 a 4)",1],[15,"ACV moderado (5 a 15)",2],[20,"ACV moderado a grave (16 a 20)",3],[Infinity,"ACV grave (21 a 42)",3]],
  notas:"Las opciones «UN» no suman puntos: anotar la causa (amputación, fusión articular, intubación o barrera física). Los cortes de gravedad son de uso común y no vienen de la publicación original de 1989.",
  ref:"Brott T, Adams HP Jr, Olinger CP, et al. Measurements of acute cerebral infarction: a clinical examination scale. Stroke. 1989;20(7):864-870.",
  pruebas:[
    {v:{nivel:0,preguntas:0,ordenes:0,mirada:0,campo:0,facial:0,brazoI:0,brazoD:0,piernaI:0,piernaD:0,ataxia:0,sensibilidad:0,lenguaje:0,disartria:0,extincion:0},r:0},
    {v:{nivel:1,preguntas:0,ordenes:0,mirada:0,campo:0,facial:2,brazoI:2,brazoD:0,piernaI:3,piernaD:0,ataxia:0,sensibilidad:1,lenguaje:1,disartria:1,extincion:0},r:11},
    {v:{nivel:3,preguntas:2,ordenes:2,mirada:2,campo:3,facial:3,brazoI:4,brazoD:4,piernaI:4,piernaD:4,ataxia:2,sensibilidad:2,lenguaje:3,disartria:2,extincion:2},r:42},
    {v:{nivel:2,preguntas:0,ordenes:0,mirada:0,campo:0,facial:0,brazoI:5,brazoD:0,piernaI:0,piernaD:5,ataxia:0,sensibilidad:0,lenguaje:0,disartria:0,extincion:0},r:2}
  ]
});

CALC({
  id:"qsofa",
  nombre:"qSOFA",
  cat:"Urgencias y terapia intensiva",
  tags:["sepsis","qSOFA","mala evolución","quick SOFA","tamizaje de sepsis"],
  desc:"Tamizaje rápido fuera de la UCI: frecuencia respiratoria, alteración de la conciencia y presión sistólica (0 a 3).",
  tipo:"puntos",
  campos:[
    {id:"fr",t:"Frecuencia respiratoria ≥ 22 por minuto",tipo:"si",pts:1},
    {id:"estado",t:"Alteración del estado de alerta (Glasgow < 15)",tipo:"si",pts:1},
    {id:"pas",t:"Presión arterial sistólica ≤ 100 mmHg",tipo:"si",pts:1}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[1,"0 a 1 criterio: no positivo; no descarta sepsis",0],[Infinity,"≥ 2 criterios: positivo; valorar sepsis y riesgo de mala evolución",3]],
  notas:"Pensado para identificar mala evolución fuera de la UCI. No sirve como criterio diagnóstico de sepsis.",
  ref:"Seymour CW, Liu VX, Iwashyna TJ, et al. Assessment of clinical criteria for sepsis: for the Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):762-774.",
  pruebas:[
    {v:{fr:0,estado:0,pas:0},r:0},
    {v:{fr:1,estado:0,pas:1},r:2},
    {v:{fr:1,estado:1,pas:1},r:3},
    {v:{fr:0,estado:0,pas:1},r:1}
  ]
});

CALC({
  id:"sirs",
  nombre:"SIRS (respuesta inflamatoria sistémica)",
  cat:"Urgencias y terapia intensiva",
  tags:["SIRS","respuesta inflamatoria sistémica","sepsis","systemic inflammatory response syndrome"],
  desc:"Cuenta cuántos de los 4 criterios de respuesta inflamatoria sistémica están presentes (0 a 4).",
  tipo:"puntos",
  campos:[
    {id:"temp",t:"Temperatura > 38 °C o < 36 °C",tipo:"si",pts:1},
    {id:"fc",t:"Frecuencia cardiaca > 90 latidos por minuto",tipo:"si",pts:1},
    {id:"fr",t:"Frecuencia respiratoria > 20 por minuto o PaCO₂ < 32 mmHg",tipo:"si",pts:1},
    {id:"leuc",t:"Leucocitos > 12 000 o < 4 000 por mm³, o > 10 % de formas inmaduras (bandas)",tipo:"si",pts:1}
  ],
  dec:0,
  unidad:"criterios",
  interp:[[1,"0 a 1 criterio: no cumple SIRS",0],[Infinity,"≥ 2 criterios: cumple SIRS (sospechar infección)",2]],
  notas:"Criterios de 1992. Sepsis-3 (2016) ya no los usa para definir sepsis; sirven como referencia histórica y para tamizaje.",
  ref:"Bone RC, Balk RA, Cerra FB, et al. Definitions for sepsis and organ failure and guidelines for the use of innovative therapies in sepsis. Chest. 1992;101(6):1644-1655.",
  pruebas:[
    {v:{temp:0,fc:0,fr:0,leuc:0},r:0},
    {v:{temp:1,fc:1,fr:0,leuc:0},r:2},
    {v:{temp:1,fc:1,fr:1,leuc:1},r:4},
    {v:{temp:0,fc:1,fr:0,leuc:0},r:1}
  ]
});

CALC({
  id:"sofa",
  nombre:"SOFA (evaluación secuencial de falla orgánica)",
  cat:"Urgencias y terapia intensiva",
  tags:["SOFA","falla orgánica","disfunción orgánica","sepsis","Sepsis-related Organ Failure Assessment","UCI"],
  desc:"Mide la disfunción de 6 sistemas orgánicos (0 a 24 puntos). Cada sistema va de 0 (normal) a 4 (grave).",
  tipo:"puntos",
  campos:[
    {id:"resp",t:"Respiratorio (PaO₂/FiO₂, mmHg)",tipo:"opc",op:[["0: ≥ 400",0],["1: < 400",1],["2: < 300",2],["3: < 200 con soporte respiratorio",3],["4: < 100 con soporte respiratorio",4]]},
    {id:"coag",t:"Coagulación (plaquetas, ×10³/mm³)",tipo:"opc",op:[["0: ≥ 150",0],["1: < 150",1],["2: < 100",2],["3: < 50",3],["4: < 20",4]]},
    {id:"hep",t:"Hepático (bilirrubina, mg/dL)",tipo:"opc",op:[["0: < 1.2",0],["1: 1.2 a 1.9",1],["2: 2.0 a 5.9",2],["3: 6.0 a 11.9",3],["4: > 12.0",4]]},
    {id:"cv",t:"Cardiovascular",tipo:"opc",op:[["0: PAM ≥ 70 mmHg",0],["1: PAM < 70 mmHg",1],["2: dopamina ≤ 5 o dobutamina (cualquier dosis) µg/kg/min",2],["3: dopamina > 5, o epinefrina ≤ 0.1, o norepinefrina ≤ 0.1 µg/kg/min",3],["4: dopamina > 15, o epinefrina > 0.1, o norepinefrina > 0.1 µg/kg/min",4]]},
    {id:"snc",t:"Sistema nervioso central (escala de Glasgow)",tipo:"opc",op:[["0: 15",0],["1: 13 a 14",1],["2: 10 a 12",2],["3: 6 a 9",3],["4: < 6",4]]},
    {id:"renal",t:"Renal (creatinina, mg/dL, o diuresis)",tipo:"opc",op:[["0: < 1.2",0],["1: 1.2 a 1.9",1],["2: 2.0 a 3.4",2],["3: 3.5 a 4.9, o diuresis < 500 mL/día",3],["4: > 5.0, o diuresis < 200 mL/día",4]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[Infinity,"Un aumento de ≥ 2 puntos respecto a la basal, con infección sospechada, indica disfunción orgánica (sepsis, Sepsis-3). Interpretar la tendencia, no solo el valor.",2]],
  notas:"Evaluar el puntaje basal y el de las 24 h o de la evolución. Los puntos se toman del peor valor de cada sistema en el periodo.",
  ref:"Vincent JL, Moreno R, Takala J, et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707-710.",
  pruebas:[
    {v:{resp:0,coag:0,hep:0,cv:0,snc:0,renal:0},r:0},
    {v:{resp:2,coag:1,hep:0,cv:3,snc:0,renal:4},r:10},
    {v:{resp:1,coag:1,hep:1,cv:1,snc:1,renal:1},r:6},
    {v:{resp:4,coag:4,hep:4,cv:4,snc:4,renal:4},r:24}
  ]
});

CALC({
  id:"bishop",
  nombre:"Índice de Bishop",
  cat:"Obstetricia y ginecología",
  tags:["inducción del parto","madurez cervical","cérvix","Bishop","Bishop score","obstetricia"],
  desc:"Valora la madurez del cuello uterino para predecir el éxito de la inducción del parto (0 a 13 puntos).",
  tipo:"puntos",
  campos:[
    {id:"dilatacion",t:"Dilatación",tipo:"opc",op:[["0 cm",0],["1 a 2 cm",1],["3 a 4 cm",2],["≥ 5 cm",3]]},
    {id:"borramiento",t:"Borramiento",tipo:"opc",op:[["0 a 30 %",0],["40 a 50 %",1],["60 a 70 %",2],["≥ 80 %",3]]},
    {id:"estacion",t:"Estación de la presentación",tipo:"opc",op:[["−3",0],["−2",1],["−1 o 0",2],["+1 o +2",3]]},
    {id:"consistencia",t:"Consistencia del cérvix",tipo:"opc",op:[["Firme",0],["Media",1],["Blanda",2]]},
    {id:"posicion",t:"Posición del cérvix",tipo:"opc",op:[["Posterior",0],["Media o intermedia",1],["Anterior",2]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[6,"Cérvix desfavorable (≤ 6): menor probabilidad de inducción exitosa; valorar maduración cervical",2],[7,"Puntaje intermedio (7): valorar el contexto clínico",1],[Infinity,"Cérvix favorable (≥ 8): mayor probabilidad de inducción exitosa",0]],
  notas:"Los cortes de interpretación son los de uso común; revisar el protocolo del servicio. Es un índice pronóstico, no una indicación de inducción.",
  ref:"Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266-268.",
  pruebas:[
    {v:{dilatacion:0,borramiento:0,estacion:0,consistencia:0,posicion:0},r:0},
    {v:{dilatacion:3,borramiento:3,estacion:3,consistencia:2,posicion:2},r:13},
    {v:{dilatacion:1,borramiento:2,estacion:2,consistencia:1,posicion:1},r:7},
    {v:{dilatacion:2,borramiento:1,estacion:0,consistencia:0,posicion:2},r:5}
  ]
});

CALC({
  id:"apgar",
  nombre:"Puntaje de Apgar",
  cat:"Pediatría y neonatología",
  tags:["recién nacido","neonato","Apgar","reanimación neonatal","vigor al nacer","neonatología"],
  desc:"Valora el estado del recién nacido con 5 signos (0 a 10 puntos). Se mide al minuto 1, 5 y 10.",
  tipo:"puntos",
  campos:[
    {id:"fc",t:"Frecuencia cardiaca",tipo:"opc",op:[["Ausente",0],["< 100 por minuto",1],["≥ 100 por minuto",2]]},
    {id:"resp",t:"Esfuerzo respiratorio",tipo:"opc",op:[["Ausente",0],["Llanto débil o irregular",1],["Buen esfuerzo, llanto fuerte",2]]},
    {id:"tono",t:"Tono muscular",tipo:"opc",op:[["Flácido",0],["Alguna flexión de extremidades",1],["Movimientos activos",2]]},
    {id:"reflejos",t:"Respuesta refleja (irritabilidad)",tipo:"opc",op:[["Sin respuesta",0],["Muecas",1],["Tos, estornudo o llanto",2]]},
    {id:"color",t:"Color de la piel",tipo:"opc",op:[["Azul o pálido",0],["Cuerpo rosado y extremidades azules",1],["Completamente rosado",2]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[3,"Deprimido grave (0 a 3): requiere reanimación inmediata",3],[6,"Deprimido moderado (4 a 6): estimulación y valorar oxígeno",2],[Infinity,"Buen estado (7 a 10)",0]],
  notas:"El Apgar no es por sí solo un criterio de reanimación ni de diagnóstico. Anotar el puntaje a los 5 y 10 minutos si el de 1 minuto es bajo.",
  ref:"Apgar V. A proposal for a new method of evaluation of the newborn infant. Anesth Analg. 1953;32(4):260-267.",
  pruebas:[
    {v:{fc:2,resp:2,tono:2,reflejos:2,color:2},r:10},
    {v:{fc:1,resp:1,tono:1,reflejos:1,color:1},r:5},
    {v:{fc:0,resp:0,tono:0,reflejos:0,color:0},r:0},
    {v:{fc:2,resp:1,tono:2,reflejos:2,color:1},r:8}
  ]
});

CALC({
  id:"silverman",
  nombre:"Puntaje de Silverman-Andersen",
  cat:"Pediatría y neonatología",
  tags:["dificultad respiratoria","recién nacido","Silverman-Andersen","disnea neonatal","neonatología"],
  desc:"Valora la dificultad respiratoria del recién nacido con 5 signos de 0 a 2 puntos (0 a 10).",
  tipo:"puntos",
  campos:[
    {id:"mov",t:"Movimiento toracoabdominal",tipo:"opc",op:[["Sincrónico",0],["Tórax inmóvil, abdomen en movimiento",1],["Balanceo toracoabdominal, tórax y abdomen en sentido opuesto",2]]},
    {id:"intercostal",t:"Retracción intercostal",tipo:"opc",op:[["Ausente",0],["Leve",1],["Marcada",2]]},
    {id:"xifoidea",t:"Retracción xifoidea",tipo:"opc",op:[["Ausente",0],["Leve",1],["Marcada",2]]},
    {id:"aleteo",t:"Aleteo nasal",tipo:"opc",op:[["Ausente",0],["Leve",1],["Marcado",2]]},
    {id:"quejido",t:"Quejido espiratorio",tipo:"opc",op:[["Ausente",0],["Audible con estetoscopio",1],["Audible sin estetoscopio",2]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[0,"Sin dificultad respiratoria",0],[3,"Dificultad respiratoria leve (1 a 3)",1],[6,"Dificultad respiratoria moderada (4 a 6)",2],[Infinity,"Dificultad respiratoria grave (7 a 10)",3]],
  notas:"Valorar con el recién nacido en reposo. Un puntaje alto orienta a valorar oxigenación y causas, no reemplaza la gasometría.",
  ref:"Silverman WA, Andersen DH. A controlled clinical trial of effects of water mist on obstructive respiratory signs, dyspnea, and cyanosis in neonates. Pediatrics. 1956;17(1):1-10.",
  pruebas:[
    {v:{mov:0,intercostal:0,xifoidea:0,aleteo:0,quejido:0},r:0},
    {v:{mov:1,intercostal:0,xifoidea:0,aleteo:1,quejido:1},r:3},
    {v:{mov:2,intercostal:1,xifoidea:1,aleteo:1,quejido:1},r:6},
    {v:{mov:2,intercostal:2,xifoidea:2,aleteo:2,quejido:2},r:10}
  ]
});

CALC({
  id:"holliday-segar",
  nombre:"Líquidos de mantenimiento (Holliday-Segar)",
  cat:"Pediatría y neonatología",
  tags:["líquidos de mantenimiento","hidratación pediátrica","Holliday-Segar","regla 4-2-1","pediatría"],
  desc:"Calcula el requerimiento diario de líquidos de mantenimiento según el peso, y el equivalente por hora (regla 4-2-1).",
  tipo:"formula",
  campos:[
    {id:"peso",t:"Peso",tipo:"num",u:"kg",min:0.5,max:150,paso:0.1}
  ],
  calc:v=>{var p=v.peso,d=p<=10?100*p:p<=20?1000+50*(p-10):1500+20*(p-20),h=p<=10?4*p:p<=20?40+2*(p-10):60+(p-20);return {valor:d,extra:[["Por hora (regla 4-2-1)",(Math.round(h*10)/10)+" mL/h"]]}},
  dec:0,
  unidad:"mL/día",
  interp:[[Infinity,"Mantenimiento teórico: ajustar según la clínica, la diuresis y los electrolitos",0]],
  notas:"Primeros 10 kg: 100 mL/kg/día. Del kilo 11 al 20: 50 mL/kg/día. Arriba de 20 kg: 20 mL/kg/día. La regla 4-2-1 da un resultado ligeramente distinto por hora; es una aproximación.",
  formula:"10 kg: 100 mL/kg/día · 10 a 20 kg: 1000 + 50 mL por cada kg arriba de 10 · > 20 kg: 1500 + 20 mL por cada kg arriba de 20",
  ref:"Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics. 1957;19(5):823-832.",
  pruebas:[
    {v:{peso:8},r:800},
    {v:{peso:15},r:1250},
    {v:{peso:30},r:1700}
  ]
});

CALC({
  id:"phq-9",
  nombre:"PHQ-9 (cuestionario de salud del paciente)",
  cat:"Psiquiatría",
  tags:["depresión","tamizaje","PHQ-9","Patient Health Questionnaire","escala de depresión"],
  desc:"Tamizaje y gravedad de síntomas depresivos en las últimas 2 semanas (0 a 27 puntos).",
  tipo:"puntos",
  campos:[
    {id:"p1",t:"1. Poco interés o placer en hacer las cosas",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p2",t:"2. Sentirse decaído(a), deprimido(a) o sin esperanza",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p3",t:"3. Dificultad para quedarse o permanecer dormido(a), o dormir demasiado",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p4",t:"4. Sentirse cansado(a) o con poca energía",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p5",t:"5. Poco apetito o comer en exceso",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p6",t:"6. Sentirse mal consigo mismo(a), o sentir que es un fracaso o que se ha quedado mal con usted o con su familia",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p7",t:"7. Dificultad para concentrarse, como leer el periódico o ver la televisión",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p8",t:"8. Moverse o hablar tan despacio que otras personas lo habrían notado, o lo contrario: estar tan inquieto(a) que se mueve mucho más de lo normal",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"p9",t:"9. Pensamientos de que estaría mejor muerto(a) o de lastimarse de alguna manera",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[4,"Sintomatología mínima (0 a 4)",0],[9,"Depresión leve (5 a 9)",1],[14,"Depresión moderada (10 a 14)",2],[19,"Depresión moderadamente grave (15 a 19)",2],[Infinity,"Depresión grave (20 a 27)",3]],
  notas:"Si el reactivo 9 es positivo (cualquier respuesta distinta de «Para nada»), valorar riesgo suicida de inmediato, sin importar el puntaje total. Es un tamizaje, no un diagnóstico.",
  ref:"Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606-613.",
  pruebas:[
    {v:{p1:0,p2:0,p3:0,p4:0,p5:0,p6:0,p7:0,p8:0,p9:0},r:0},
    {v:{p1:2,p2:2,p3:2,p4:2,p5:2,p6:0,p7:0,p8:0,p9:0},r:10},
    {v:{p1:3,p2:3,p3:3,p4:3,p5:3,p6:0,p7:0,p8:0,p9:0},r:15},
    {v:{p1:3,p2:3,p3:3,p4:3,p5:3,p6:3,p7:3,p8:3,p9:3},r:27}
  ]
});

CALC({
  id:"gad-7",
  nombre:"GAD-7 (ansiedad generalizada)",
  cat:"Psiquiatría",
  tags:["ansiedad","tamizaje","GAD-7","Generalized Anxiety Disorder","trastorno de ansiedad generalizada"],
  desc:"Tamizaje y gravedad de ansiedad generalizada en las últimas 2 semanas (0 a 21 puntos).",
  tipo:"puntos",
  campos:[
    {id:"a1",t:"1. Sentirse nervioso(a), ansioso(a) o con los nervios de punta",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a2",t:"2. No poder dejar de preocuparse o no poder controlar la preocupación",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a3",t:"3. Preocuparse demasiado por diferentes cosas",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a4",t:"4. Dificultad para relajarse",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a5",t:"5. Estar tan inquieto(a) que es difícil permanecer sentado(a)",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a6",t:"6. Molestarse o enojarse fácilmente",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]},
    {id:"a7",t:"7. Sentir miedo, como si fuera a pasar algo terrible",tipo:"opc",op:[["Para nada",0],["Varios días",1],["Más de la mitad de los días",2],["Casi todos los días",3]]}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[4,"Ansiedad mínima (0 a 4)",0],[9,"Ansiedad leve (5 a 9)",1],[14,"Ansiedad moderada (10 a 14); punto de corte ≥ 10 sugiere probable trastorno de ansiedad",2],[Infinity,"Ansiedad grave (15 a 21)",3]],
  notas:"Un puntaje ≥ 10 sugiere probable trastorno de ansiedad generalizada; confirmar con valoración clínica. También tamiza otros trastornos de ansiedad.",
  ref:"Spitzer RL, Kroenke K, Williams JB, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-1097.",
  pruebas:[
    {v:{a1:0,a2:0,a3:0,a4:0,a5:0,a6:0,a7:0},r:0},
    {v:{a1:3,a2:3,a3:3,a4:0,a5:0,a6:0,a7:0},r:9},
    {v:{a1:2,a2:2,a3:2,a4:2,a5:2,a6:0,a7:0},r:10},
    {v:{a1:3,a2:3,a3:3,a4:3,a5:3,a6:3,a7:3},r:21}
  ]
});

CALC({
  id:"cage",
  nombre:"CAGE (consumo de alcohol)",
  cat:"Psiquiatría",
  tags:["alcohol","tamizaje","CAGE","problema con el alcohol","dependencia del alcohol","eye-opener"],
  desc:"Cuatro preguntas de tamizaje sobre consumo problemático de alcohol (0 a 4 «sí»).",
  tipo:"puntos",
  campos:[
    {id:"c",t:"C: ¿Alguna vez ha sentido que debería reducir su forma de beber?",tipo:"si",pts:1},
    {id:"a",t:"A: ¿Le ha molestado que la gente lo critique por su forma de beber?",tipo:"si",pts:1},
    {id:"g",t:"G: ¿Alguna vez se ha sentido culpable por su forma de beber?",tipo:"si",pts:1},
    {id:"e",t:"E: ¿Ha necesitado alguna vez un trago por la mañana para calmar los nervios o la resaca (eye-opener)?",tipo:"si",pts:1}
  ],
  dec:0,
  unidad:"puntos",
  interp:[[1,"0 a 1 «sí»: no sugiere problema con el alcohol (una respuesta no lo descarta)",0],[Infinity,"≥ 2 «sí»: positivo, sugiere problema con el alcohol; valorar con evaluación completa",3]],
  notas:"Tamizaje breve. Un resultado positivo amerita evaluación más completa (por ejemplo, AUDIT).",
  ref:"Ewing JA. Detecting alcoholism: the CAGE questionnaire. JAMA. 1984;252(14):1905-1907.",
  pruebas:[
    {v:{c:0,a:0,g:0,e:0},r:0},
    {v:{c:1,a:0,g:1,e:0},r:2},
    {v:{c:1,a:1,g:1,e:1},r:4},
    {v:{c:0,a:1,g:1,e:1},r:3}
  ]
});

CALC({
  id:"audit-c",
  nombre:"AUDIT-C (consumo de riesgo de alcohol)",
  cat:"Psiquiatría",
  tags:["alcohol","tamizaje","AUDIT-C","consumo de riesgo","trastorno por consumo de alcohol","Alcohol Use Disorders Identification Test"],
  desc:"Tres preguntas sobre frecuencia y cantidad de consumo de alcohol (0 a 12 puntos). El punto de corte depende del sexo.",
  tipo:"puntos",
  campos:[
    {id:"sexo",t:"Sexo",tipo:"opc",op:[["Hombre",0],["Mujer",0]]},
    {id:"q1",t:"1. ¿Con qué frecuencia toma bebidas alcohólicas?",tipo:"opc",op:[["Nunca",0],["Una vez al mes o menos",1],["De 2 a 4 veces al mes",2],["De 2 a 3 veces a la semana",3],["4 o más veces a la semana",4]]},
    {id:"q2",t:"2. ¿Cuántas bebidas con alcohol toma en un día típico de los que bebe?",tipo:"opc",op:[["1 o 2",0],["3 o 4",1],["5 o 6",2],["7 a 9",3],["10 o más",4]]},
    {id:"q3",t:"3. ¿Con qué frecuencia toma 6 o más bebidas en una sola ocasión?",tipo:"opc",op:[["Nunca",0],["Menos de una vez al mes",1],["Mensualmente",2],["Semanalmente",3],["A diario o casi a diario",4]]}
  ],
  dec:0,
  unidad:"puntos",
  interpFn:(val,x)=>{
    var hombre=x.sexo===0,corte=hombre?4:3,sx=hombre?"hombres":"mujeres";
    if(val>=corte)return ["Positivo (≥ "+corte+" en "+sx+"): sugiere consumo de riesgo o posible trastorno por consumo; valorar con AUDIT completo",3];
    return ["Negativo (< "+corte+" en "+sx+")",0];
  },
  notas:"Punto de corte: ≥ 4 en hombres y ≥ 3 en mujeres. Seleccionar el sexo registrado para aplicar el corte correcto.",
  ref:"Bush K, Kivlahan DR, McDonell MB, Fihn SD, Bradley KA. The AUDIT alcohol consumption questions (AUDIT-C): an effective brief screening test for problem drinking. Arch Intern Med. 1998;158(16):1789-1795.",
  pruebas:[
    {v:{sexo:0,q1:3,q2:1,q3:0},r:4},
    {v:{sexo:1,q1:3,q2:1,q3:0},r:4},
    {v:{sexo:1,q1:2,q2:0,q3:1},r:3},
    {v:{sexo:0,q1:0,q2:0,q3:3},r:3}
  ]
});
