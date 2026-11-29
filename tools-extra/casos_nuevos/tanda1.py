"""Tanda 1 de casos nuevos (28 nov 2026): 30 casos de temas que no tenía el simulador."""
from base import C, P

D = "†"
CASOS = [
C("n012", "int", "Giardiasis", 1, "Diarrea con mal olor después del campamento", "Hombre de 22 años",
  "Diarrea grasosa y distensión de 3 semanas", ("116/72", 80, 14, 36.6, 99),
  "Regresó de acampar y tomó agua de río. Evacuaciones pastosas, malolientes, que flotan; distensión, eructos con olor a azufre y pérdida de 3 kg. Sin fiebre ni sangre.",
  [P("est", "¿Qué pides?", [
      ("Antígeno o PCR de Giardia en heces", 1, "Más sensibles que el coproparasitoscópico."),
      ("Colonoscopia", 0, "No es necesaria." + D),
      ("Coprocultivo para Salmonella como único estudio", 0, "El cuadro no es de diarrea bacteriana invasiva." + D),
      ("Serología para amiba", 0, "No orienta." + D)],
     r="Antígeno de Giardia lamblia positivo."),
   P("tx", "¿Con qué lo tratas?", [
      ("Tinidazol dosis única (o metronidazol 5–7 días)", 1, "Primera línea para giardiasis."),
      ("Ciprofloxacino", 0, "No trata protozoarios." + D),
      ("Albendazol como primera elección", 0, "Funciona, pero es menos eficaz que los nitroimidazoles." + D),
      ("Loperamida sola", 0, "No trata la causa." + D)],
     add="Puede quedar intolerancia temporal a la lactosa.")],
  "Agua de río + diarrea grasosa, maloliente y distensión = Giardia. Antígeno en heces; tinidazol o metronidazol.",
  "Guía IDSA de diarrea infecciosa †"),

C("n015", "hbp", "Hepatitis alcohólica", 3, "Amarillo después de una racha de tomar", "Hombre de 46 años",
  "Ictericia y fiebre de 2 semanas", ("108/66", 104, 18, 38.0, 96),
  "Bebe 1 L de tequila al día desde hace años; dejó de beber hace 5 días. Ictericia, hepatomegalia dolorosa, ascitis leve. AST 210 U/L, ALT 80 U/L, BT 14 mg/dL, INR 1.8, creatinina 1.0, leucocitos 15 000. Paracentesis: PMN 80/µL. Hemocultivos y urocultivo negativos.",
  [P("dx", "¿Diagnóstico más probable?", [
      ("Hepatitis alcohólica grave", 1, "Ictericia de inicio reciente en bebedor, AST/ALT >1.5 con AST <400, fiebre y leucocitosis."),
      ("Hepatitis viral aguda", 0, "En la viral las transaminasas suelen pasar de 1 000." + D),
      ("Colangitis aguda", 0, "No hay obstrucción biliar." + D),
      ("Absceso hepático", 0, "No explica la ictericia tan intensa con AST/ALT > 2." + D)]),
   P("est", "¿Cómo defines la gravedad para decidir esteroide?", [
      ("Índice de Maddrey (≥32) o MELD (>20)", 1, "Definen hepatitis alcohólica grave candidata a prednisolona."),
      ("Child-Pugh", 0, "Evalúa cirrosis, no decide el esteroide." + D),
      ("Ranson", 0, "Es para pancreatitis." + D),
      ("Glasgow-Blatchford", 0, "Es para sangrado alto." + D)],
     r="Maddrey 58, MELD 26."),
   P("tx", "Sin infección activa ni sangrado, ¿qué das?", [
      ("Prednisolona 40 mg/día 28 días, evaluando Lille al día 7, más abstinencia y nutrición", 1, "Mejora la supervivencia a corto plazo; si Lille >0.45, se suspende."),
      ("Pentoxifilina como primera elección", 0, "No mejoró la supervivencia en STOPAH." + D),
      ("Trasplante hepático inmediato", 0, "Se considera en centros seleccionados si no responde." + D),
      ("Nada: solo abstinencia", 0, "Con Maddrey ≥32 se ofrecen esteroides." + D)])],
  "Hepatitis alcohólica: ictericia reciente, AST/ALT >1.5, AST <400. Maddrey ≥32 o MELD >20 → prednisolona, Lille al día 7.",
  "Guía ACG de enfermedad hepática por alcohol †"),

C("n016", "hbp", "Enfermedad de Wilson", 3, "Le tiemblan las manos y está amarilla", "Mujer de 19 años",
  "Ictericia y temblor de 2 meses", ("110/70", 84, 14, 36.7, 99),
  "Temblor de manos, cambios de ánimo y baja en la escuela. Ictericia. ALT 160 U/L, FA 40 U/L (baja), BT 4.2 mg/dL, Hb 10 con reticulocitos altos, Coombs negativo. Serologías virales negativas.",
  [P("est", "¿Qué pides?", [
      ("Ceruloplasmina, cobre en orina de 24 h y examen con lámpara de hendidura", 1, "Pruebas iniciales para Wilson."),
      ("Ferritina y saturación de transferrina", 0, "Es para hemocromatosis." + D),
      ("Anticuerpos antimitocondriales", 0, "Es para CBP." + D),
      ("Resonancia de columna", 0, "No orienta." + D)],
     r="Ceruloplasmina 6 mg/dL (baja), cobre urinario 240 µg/24 h, anillos de Kayser-Fleischer."),
   P("dx", "¿Diagnóstico?", [
      ("Enfermedad de Wilson con afección hepática y neurológica", 1, "Joven + hepatitis + hemólisis Coombs negativo + síntomas neuropsiquiátricos + Kayser-Fleischer."),
      ("Hepatitis autoinmune", 0, "No explica la hemólisis ni los anillos." + D),
      ("Hemocromatosis juvenil", 0, "No da Kayser-Fleischer." + D),
      ("Hepatitis por fármacos", 0, "No explica el cobre." + D)]),
   P("tx", "¿Tratamiento?", [
      ("Quelante (D-penicilamina o trientina) de por vida y tamizaje a hermanos", 1, "Quelación de por vida; zinc para mantenimiento."),
      ("Flebotomías", 0, "Es para hemocromatosis." + D),
      ("Prednisona", 0, "No es autoinmune." + D),
      ("Ácido ursodesoxicólico", 0, "No trata el exceso de cobre." + D)])],
  "Joven con hepatitis + hemólisis Coombs negativo + síntomas neurológicos = Wilson. FA baja con BT alta es pista. Quelantes de por vida.",
  "Guía AASLD de enfermedad de Wilson (2022) †"),

C("n018", "hbp", "Encefalopatía hepática", 2, "Lo encontraron confundido", "Hombre de 62 años con cirrosis por alcohol",
  "Somnolencia y confusión de 2 días", ("112/68", 86, 16, 36.8, 97),
  "Cirrosis Child B. Lleva 4 días estreñido y tomó un benzodiacepínico para dormir. Desorientado en tiempo, asterixis presente. Sin fiebre. Hb estable, sin melena. Na 132, K 3.4, glucosa 110.",
  [P("dx", "¿Qué tiene?", [
      ("Encefalopatía hepática manifiesta (grado II) con desencadenantes claros", 1, "Desorientación + asterixis en cirrótico; estreñimiento y benzodiacepina como precipitantes."),
      ("Evento vascular cerebral", 0, "No hay focalización." + D),
      ("Hipoglucemia", 0, "Glucosa normal." + D),
      ("Delirium por abstinencia alcohólica", 0, "No hay datos de hiperactividad autonómica." + D)]),
   P("est", "¿Es necesario medir amonio para diagnosticarla?", [
      ("No: el diagnóstico es clínico; un amonio normal ayuda a descartarla", 1, "El amonio alto no confirma ni gradúa."),
      ("Sí: sin amonio alto no hay encefalopatía", 0, "El diagnóstico es clínico." + D),
      ("Sí, y se repite cada 6 h para guiar el tratamiento", 0, "No guía el tratamiento." + D),
      ("No, pero sí necesita EEG", 0, "No es necesario." + D)]),
   P("tx", "¿Cómo la tratas?", [
      ("Lactulosa (2–3 evacuaciones blandas al día), corregir desencadenantes y suspender la benzodiacepina", 1, "Primera línea; agregar rifaximina para prevenir recurrencia."),
      ("Restricción estricta de proteínas", 0, "Empeora la desnutrición; se recomiendan 1.2–1.5 g/kg/día." + D),
      ("Flumazenil como tratamiento principal", 0, "Puede ayudar si hay benzodiacepina, pero el pilar es la lactulosa." + D),
      ("Neomicina de primera línea", 0, "Nefrotóxica y ototóxica." + D)],
     add="Rifaximina como profilaxis secundaria después del segundo episodio.")],
  "Encefalopatía hepática: diagnóstico clínico; buscar desencadenantes. Lactulosa y luego rifaximina. No restringir proteínas.",
  "Guía AASLD/EASL de encefalopatía hepática †"),

C("n024", "hbp", "Síndrome de Budd-Chiari", 3, "Se le llenó la panza de líquido en semanas", "Mujer de 31 años",
  "Ascitis y dolor en hipocondrio derecho de 3 semanas", ("114/72", 92, 16, 36.8, 98),
  "Toma anticonceptivos orales. Dolor en hipocondrio derecho, hepatomegalia dolorosa y ascitis de rápida aparición. Sin alcohol ni hepatitis. Plaquetas 520 000. Líquido ascítico: GASA 1.6, proteínas 3.2 g/dL.",
  [P("est", "¿Qué pides?", [
      ("Ultrasonido Doppler hepático", 1, "Primer estudio: evalúa las venas suprahepáticas."),
      ("Biopsia hepática", 0, "La imagen suele bastar." + D),
      ("Endoscopía como primer paso", 0, "No da el diagnóstico." + D),
      ("Ecocardiograma como único estudio", 0, "Descarta causa cardiaca, pero no ve las suprahepáticas." + D)],
     r="Ausencia de flujo en las venas suprahepáticas con trombo; lóbulo caudado hipertrófico."),
   P("dx", "¿Qué tiene?", [
      ("Síndrome de Budd-Chiari (trombosis de venas suprahepáticas)", 1, "Tríada: dolor, hepatomegalia y ascitis; GASA alto con proteínas altas."),
      ("Cirrosis descompensada", 0, "En cirrosis las proteínas del líquido son bajas y no hay trombo." + D),
      ("Carcinomatosis peritoneal", 0, "El GASA sería bajo." + D),
      ("Pericarditis constrictiva", 0, "Da GASA alto y proteínas altas, pero aquí hay trombo en las suprahepáticas." + D)]),
   P("tx", "¿Qué haces?", [
      ("Anticoagulación, suspender anticonceptivos y buscar trombofilia (incluida mutación JAK2)", 1, "Las neoplasias mieloproliferativas son la causa más común; escalonar a angioplastia, TIPS o trasplante si no responde."),
      ("Solo diuréticos", 0, "No trata la trombosis." + D),
      ("Trasplante de inmediato", 0, "Es el último escalón." + D),
      ("Antiagregante como único tratamiento", 0, "Se requiere anticoagulación." + D)])],
  "Dolor + hepatomegalia + ascitis de inicio rápido = Budd-Chiari. Doppler; anticoagular y buscar mieloproliferativo (JAK2).",
  "Guía EASL de enfermedades vasculares del hígado †"),

C("n029", "int", "Síndrome de Lynch", 3, "Cáncer de colon a los 38", "Mujer de 38 años",
  "Anemia y cambio en el hábito intestinal", ("112/70", 88, 14, 36.6, 98),
  "Su madre tuvo cáncer de endometrio a los 46 y un tío cáncer de colon a los 44. Colonoscopia: tumor en el colon ascendente; biopsia: adenocarcinoma.",
  [P("est", "En la pieza tumoral, ¿qué pides?", [
      ("Inmunohistoquímica de proteínas reparadoras (MLH1, MSH2, MSH6, PMS2) o inestabilidad de microsatélites", 1, "Se hace a todo cáncer colorrectal: tamiza Lynch y orienta el tratamiento."),
      ("Mutación APC en sangre como primer paso", 0, "La poliposis adenomatosa familiar da cientos de pólipos." + D),
      ("BRCA1", 0, "No es el síndrome que sugiere su familia." + D),
      ("Nada: es muy joven para que sea hereditario", 0, "Justo por joven hay que estudiarla." + D)],
     r="Pérdida de expresión de MSH2 y MSH6; alta inestabilidad de microsatélites."),
   P("dx", "¿Qué sospechas?", [
      ("Síndrome de Lynch (mutación germinal en MSH2)", 1, "Cáncer colorrectal joven + endometrio en la familia + pérdida de MSH2/MSH6."),
      ("Poliposis adenomatosa familiar", 0, "No tiene cientos de pólipos." + D),
      ("Síndrome de Peutz-Jeghers", 0, "Da pólipos hamartomatosos y manchas en labios." + D),
      ("Cáncer esporádico", 0, "La pérdida de MSH2 sugiere una causa germinal." + D)]),
   P("tx", "Confirmado en sangre. ¿Qué vigilancia le ofreces?", [
      ("Colonoscopia cada 1–2 años y vigilancia ginecológica; histerectomía con salpingooforectomía al terminar la paridad", 1, "Riesgo alto de cáncer de colon y de endometrio; asesoría genética a familiares."),
      ("Colonoscopia cada 10 años", 0, "Insuficiente para Lynch." + D),
      ("Colectomía total profiláctica a todos los familiares", 0, "No es la conducta estándar." + D),
      ("Ninguna", 0, "Necesita vigilancia estrecha." + D)])],
  "Cáncer colorrectal joven + endometrio en la familia = Lynch. IHQ de MMR a todo CCR; colonoscopia cada 1–2 años.",
  "Guía NCCN de síndromes hereditarios de cáncer colorrectal †"),

C("n030", "hbp", "Pancreatitis por hipertrigliceridemia", 2, "Dolor a la espalda con la sangre lechosa", "Hombre de 39 años con diabetes descontrolada",
  "Dolor epigástrico intenso de 10 horas", ("128/80", 112, 22, 37.5, 95),
  "DM2 con HbA1c 12 %, no bebe alcohol. Dolor en cinturón con vómito. Al tomar la muestra el suero se ve lechoso. Lipasa 1 400 U/L. US: vesícula sin litos, colédoco normal.",
  [P("est", "¿Qué pides para la causa?", [
      ("Triglicéridos séricos", 1, "≥1 000 mg/dL explican la pancreatitis."),
      ("CPRE", 0, "No hay litos ni dilatación." + D),
      ("IgG4 como primer estudio", 0, "Primero lo más probable." + D),
      ("Calcio iónico como único estudio", 0, "Se pide también, pero el suero lechoso apunta a triglicéridos." + D)],
     r="Triglicéridos 3 200 mg/dL."),
   P("tx", "¿Qué agregas al manejo habitual (líquidos con metas, analgesia)?", [
      ("Infusión de insulina con glucosa para bajar triglicéridos", 1, "Activa la lipoproteína lipasa; plasmaféresis en casos seleccionados."),
      ("Heparina en bolo como única medida", 0, "Efecto transitorio y riesgo de sangrado." + D),
      ("CPRE urgente", 0, "No es biliar." + D),
      ("Antibiótico profiláctico", 0, "No está indicado." + D)]),
   P("evo", "Al alta, ¿qué previene otro episodio?", [
      ("Control de la diabetes, fibrato, dieta baja en grasa y meta de triglicéridos <500 mg/dL", 1, "Evita las recurrencias."),
      ("Colecistectomía", 0, "No es biliar." + D),
      ("Enzimas pancreáticas", 0, "No previenen la recurrencia." + D),
      ("Nada", 0, "Recurre si no se controlan los triglicéridos." + D)])],
  "Suero lechoso + pancreatitis sin litos = triglicéridos (≥1 000). Insulina IV; luego fibrato y control metabólico.",
  "Guía ACG de pancreatitis aguda †"),
]
