CALC({
  id:"cha2ds2-vasc",
  nombre:"CHA₂DS₂-VASc",
  cat:"Cardiología",
  tags:["fibrilación auricular","anticoagulación","EVC","atrial fibrillation","stroke risk"],
  desc:"Riesgo anual de EVC/tromboembolia en fibrilación auricular no valvular.",
  tipo:"puntos",
  campos:[
    {id:"icc", t:"Insuficiencia cardiaca congestiva o FEVI ≤40 %", tipo:"si", pts:1},
    {id:"has", t:"Hipertensión arterial", tipo:"si", pts:1},
    {id:"edad", t:"Edad", tipo:"opc", op:[["< 65 años",0],["65–74 años",1],["≥ 75 años",2]]},
    {id:"dm", t:"Diabetes mellitus", tipo:"si", pts:1},
    {id:"evc", t:"EVC, AIT o tromboembolia previos", tipo:"si", pts:2},
    {id:"vasc", t:"Enfermedad vascular (IAM previo, EAP o placa aórtica)", tipo:"si", pts:1},
    {id:"sexo", t:"Sexo femenino", tipo:"si", pts:1}
  ],
  interpFn:(valor,v)=>{
    var sinSexo=valor-(v.sexo?1:0);
    if(sinSexo<=0)return ["Riesgo bajo: no se recomienda anticoagulación",0];
    if(sinSexo===1)return ["Riesgo intermedio: considerar anticoagulación (valoración individual)",2];
    return ["Riesgo alto: se recomienda anticoagulación",3];
  },
  notas:"El sexo femenino cuenta 1 punto, pero solo no justifica anticoagular. Se interpreta con los puntos sin sexo (criterios ESC 2020). No aplica con válvula mecánica o estenosis mitral moderada-grave.",
  dec:0,
  unidad:"puntos",
  ref:"Lip GY, Nieuwlaat R, Pisters R, Lane DA, Crijns HJ. Refining clinical risk stratification for predicting stroke and thromboembolism in atrial fibrillation using a novel risk factor-based approach: the Euro Heart Survey on Atrial Fibrillation. Chest. 2010;137:263-72. Hindricks G, et al. ESC Guidelines for AF. Eur Heart J. 2021;42:373-498.",
  pruebas:[
    {v:{sexo:1,edad:1,has:1,dm:1}, r:4},
    {v:{icc:1,edad:2,evc:1}, r:5},
    {v:{edad:0}, r:0}
  ]
});

CALC({
  id:"has-bled",
  nombre:"HAS-BLED",
  cat:"Cardiología",
  tags:["sangrado","anticoagulación","fibrilación auricular","bleeding risk","anticoagulation"],
  desc:"Riesgo de sangrado mayor en pacientes anticoagulados con fibrilación auricular.",
  tipo:"puntos",
  campos:[
    {id:"hta", t:"Hipertensión no controlada (PAS >160 mmHg)", tipo:"si", pts:1},
    {id:"renal", t:"Enfermedad renal (diálisis, trasplante, creatinina ≥2.26 mg/dL)", tipo:"si", pts:1},
    {id:"hep", t:"Enfermedad hepática (cirrosis o bilirrubina >2× y transaminasas >3× LSN)", tipo:"si", pts:1},
    {id:"evc", t:"EVC previo", tipo:"si", pts:1},
    {id:"sang", t:"Sangrado previo o predisposición al sangrado", tipo:"si", pts:1},
    {id:"inr", t:"INR lábil (TTR <60 %)", tipo:"si", pts:1},
    {id:"edad", t:"Edad >65 años", tipo:"si", pts:1},
    {id:"farm", t:"Fármacos: antiplaquetarios o AINEs", tipo:"si", pts:1},
    {id:"alc", t:"Alcohol ≥8 bebidas por semana", tipo:"si", pts:1}
  ],
  interp:[
    [0,"Riesgo bajo de sangrado (0): anticoagulación con seguimiento habitual",0],
    [2,"Riesgo intermedio (1–2): corregir factores modificables y vigilar",1],
    [Infinity,"Riesgo alto (≥3): vigilar de cerca y corregir factores modificables; no excluye anticoagular",3]
  ],
  notas:"Un puntaje alto indica vigilar y corregir factores modificables; no es una razón para suspender la anticoagulación por sí solo.",
  dec:0,
  unidad:"puntos",
  ref:"Pisters R, Lane DA, Nieuwlaat R, de Vos CB, Crijns HJ, Lip GY. A novel user-friendly score (HAS-BLED) to assess 1-year risk of major bleeding in patients with atrial fibrillation: the Euro Heart Survey. Chest. 2010;138:1093-100.",
  pruebas:[
    {v:{hta:1,farm:1,edad:1}, r:3},
    {v:{hta:1,renal:1,hep:1,evc:1,sang:1,inr:1,edad:1,farm:1,alc:1}, r:9},
    {v:{}, r:0}
  ]
});

CALC({
  id:"heart",
  nombre:"HEART",
  cat:"Cardiología",
  tags:["dolor torácico","SCA","urgencias","chest pain","acute coronary syndrome"],
  desc:"Estratifica el riesgo de eventos cardiacos mayores en dolor torácico en urgencias.",
  tipo:"puntos",
  campos:[
    {id:"hist", t:"Historia clínica", tipo:"opc", op:[["Poco sospechosa",0],["Moderadamente sospechosa",1],["Muy sospechosa",2]]},
    {id:"ecg", t:"Electrocardiograma", tipo:"opc", op:[["Normal",0],["Repolarización inespecífica",1],["Desviación significativa del ST",2]]},
    {id:"edad", t:"Edad", tipo:"opc", op:[["< 45 años",0],["45–64 años",1],["≥ 65 años",2]]},
    {id:"rf", t:"Factores de riesgo cardiovascular", tipo:"opc", op:[["Ninguno",0],["1–2 factores",1],["≥3 factores o aterosclerosis conocida",2]]},
    {id:"trop", t:"Troponina", tipo:"opc", op:[["≤ límite normal",0],["1–3 veces el límite",1],["> 3 veces el límite",2]]}
  ],
  interp:[
    [3,"Riesgo bajo (0–3): considerar alta con seguimiento ambulatorio",0],
    [6,"Riesgo moderado (4–6): observación y estudio adicional",2],
    [Infinity,"Riesgo alto (7–10): manejo intrahospitalario y valoración invasiva",3]
  ],
  notas:"Factores de riesgo: HTA, hipercolesterolemia, DM, tabaquismo actual o dejado hace <3 meses, obesidad (IMC >30), antecedente familiar y aterosclerosis conocida (EAC, EVC, EAP o revascularización). Ninguno, 1–2 o ≥3 factores.",
  dec:0,
  unidad:"puntos",
  ref:"Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J. 2008;16:191-6. Backus BE, et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol. 2013;168:2153-8.",
  pruebas:[
    {v:{hist:2,ecg:2,edad:2,rf:2,trop:2}, r:10},
    {v:{hist:0,ecg:0,edad:0,rf:0,trop:0}, r:0},
    {v:{hist:1,ecg:1,edad:1,rf:1,trop:0}, r:4}
  ]
});

CALC({
  id:"timi-sest",
  nombre:"TIMI para SICA sin elevación del ST",
  cat:"Cardiología",
  tags:["síndrome coronario agudo","angina inestable","IAMSEST","NSTEMI","TIMI","UA"],
  desc:"Riesgo de muerte, IAM o revascularización urgente a 14 días en angina inestable o IAM sin elevación del ST.",
  tipo:"puntos",
  campos:[
    {id:"edad65", t:"Edad ≥65 años", tipo:"si", pts:1},
    {id:"fr3", t:"≥3 factores de riesgo coronario (HTA, dislipidemia, DM, tabaquismo, antecedente familiar)", tipo:"si", pts:1},
    {id:"cad", t:"Enfermedad coronaria conocida (estenosis ≥50 %)", tipo:"si", pts:1},
    {id:"asa", t:"Uso de AAS en los últimos 7 días", tipo:"si", pts:1},
    {id:"angina", t:"Angina grave (≥2 episodios en 24 h)", tipo:"si", pts:1},
    {id:"st", t:"Desviación del ST ≥0.5 mm", tipo:"si", pts:1},
    {id:"marc", t:"Marcador cardiaco elevado", tipo:"si", pts:1}
  ],
  interp:[
    [1,"Riesgo bajo (0–1): eventos a 14 días ~5 %",0],
    [2,"Riesgo intermedio (2): eventos a 14 días ~8 %",1],
    [4,"Riesgo alto (3–4): eventos a 14 días ~13–20 %",2],
    [Infinity,"Riesgo muy alto (5–7): eventos a 14 días ~26–41 %",3]
  ],
  notas:"Cifras de eventos compuestos (muerte, IAM o revascularización urgente) a 14 días de la cohorte original, aproximadas.",
  dec:0,
  unidad:"puntos",
  ref:"Antman EM, Cohen M, Bernink PJ, et al. The TIMI risk score for unstable angina/non-ST elevation MI: a method for prognostication and therapeutic decision making. JAMA. 2000;284:835-42.",
  pruebas:[
    {v:{edad65:1,fr3:1,cad:1,asa:1,angina:1,st:1,marc:1}, r:7},
    {v:{edad65:1,st:1,marc:1}, r:3},
    {v:{}, r:0}
  ]
});

CALC({
  id:"wells-tvp",
  nombre:"Wells para trombosis venosa profunda",
  cat:"Cardiología",
  tags:["TVP","trombosis venosa profunda","probabilidad pretest","DVT","Wells"],
  desc:"Probabilidad pretest de trombosis venosa profunda de miembro inferior.",
  tipo:"puntos",
  campos:[
    {id:"cancer", t:"Cáncer activo (tratamiento en 6 meses o paliativo)", tipo:"si", pts:1},
    {id:"paral", t:"Parálisis, paresia o yeso reciente en pierna", tipo:"si", pts:1},
    {id:"postrado", t:"Postrado >3 días o cirugía mayor en las últimas 12 semanas", tipo:"si", pts:1},
    {id:"dolor", t:"Dolor a la palpación en trayecto venoso profundo", tipo:"si", pts:1},
    {id:"pierna", t:"Toda la pierna inflamada", tipo:"si", pts:1},
    {id:"pantorrilla", t:"Pantorrilla >3 cm más que la contralateral", tipo:"si", pts:1},
    {id:"fovea", t:"Edema con fóvea en la pierna sintomática", tipo:"si", pts:1},
    {id:"colat", t:"Venas superficiales colaterales", tipo:"si", pts:1},
    {id:"previa", t:"TVP previa documentada", tipo:"si", pts:1},
    {id:"alt", t:"Diagnóstico alternativo al menos tan probable como TVP", tipo:"si", pts:-2}
  ],
  interp:[
    [0,"Probabilidad baja (≤0): usar D-dímero",0],
    [2,"Probabilidad moderada (1–2): usar D-dímero",1],
    [Infinity,"Probabilidad alta (≥3): ultrasonido venoso sin esperar D-dímero",3]
  ],
  notas:"Versión de 3 niveles. Algunas guías usan la versión dicotómica (≥2 probable, ≤1 improbable).",
  dec:0,
  unidad:"puntos",
  ref:"Wells PS, Anderson DR, Bormanis J, et al. Value of assessment of pretest probability of deep-vein thrombosis in clinical management. Lancet. 1997;350:1795-8.",
  pruebas:[
    {v:{cancer:1,postrado:1,pantorrilla:1,pierna:1}, r:4},
    {v:{pantorrilla:1,pierna:1,alt:1}, r:0},
    {v:{}, r:0}
  ]
});

CALC({
  id:"wells-tep",
  nombre:"Wells para tromboembolia pulmonar",
  cat:"Cardiología",
  tags:["TEP","embolia pulmonar","probabilidad pretest","D-dímero","PE","Wells"],
  desc:"Probabilidad pretest de tromboembolia pulmonar, en 3 y en 2 niveles.",
  tipo:"puntos",
  campos:[
    {id:"tvp", t:"Signos clínicos de TVP", tipo:"si", pts:3},
    {id:"tep", t:"TEP es el diagnóstico más probable", tipo:"si", pts:3},
    {id:"fc", t:"Frecuencia cardiaca >100 lpm", tipo:"si", pts:1.5},
    {id:"inmov", t:"Inmovilización ≥3 días o cirugía en las últimas 4 semanas", tipo:"si", pts:1.5},
    {id:"previo", t:"TVP o TEP previos", tipo:"si", pts:1.5},
    {id:"hemop", t:"Hemoptisis", tipo:"si", pts:1},
    {id:"cancer", t:"Cáncer (en tratamiento, en 6 meses o paliativo)", tipo:"si", pts:1}
  ],
  interpFn:(valor)=>{
    var t3=valor<2?"baja (<2)":valor<=6?"moderada (2–6)":"alta (>6)";
    var t2=valor>4?"TEP probable (>4)":"TEP no probable (≤4)";
    var nivel=valor<2?0:valor<=6?2:3;
    return ["3 niveles: "+t3+". 2 niveles: "+t2,nivel];
  },
  notas:"3 niveles: baja (<2), moderada (2–6), alta (>6). 2 niveles: TEP no probable (≤4) o probable (>4). Cada criterio suma 1, 1.5 o 3 puntos.",
  dec:1,
  unidad:"puntos",
  ref:"Wells PS, Anderson DR, Rodger M, et al. Excluding pulmonary embolism at the bedside without diagnostic imaging: management of patients with suspected pulmonary embolism presenting to the emergency department by using a simple clinical model and d-dimer. Ann Intern Med. 2001;135:98-107. Wells PS, Anderson DR, Rodger M, et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism. Thromb Haemost. 2000;83:416-20.",
  pruebas:[
    {v:{tvp:1,tep:1,fc:1}, r:7.5},
    {v:{fc:1,inmov:1}, r:3},
    {v:{hemop:1,cancer:1}, r:2},
    {v:{}, r:0}
  ]
});

CALC({
  id:"ginebra",
  nombre:"Ginebra revisada",
  cat:"Cardiología",
  tags:["TEP","embolia pulmonar","probabilidad clínica","Ginebra","Geneva","PE"],
  desc:"Probabilidad clínica de embolia pulmonar en urgencias (versión original revisada).",
  tipo:"puntos",
  campos:[
    {id:"edad65", t:"Edad >65 años", tipo:"si", pts:1},
    {id:"previo", t:"TVP o TEP previos", tipo:"si", pts:3},
    {id:"cirugia", t:"Cirugía o fractura en el último mes", tipo:"si", pts:2},
    {id:"cancer", t:"Cáncer activo", tipo:"si", pts:2},
    {id:"dolor", t:"Dolor unilateral de miembro inferior", tipo:"si", pts:3},
    {id:"hemop", t:"Hemoptisis", tipo:"si", pts:2},
    {id:"fc", t:"Frecuencia cardiaca", tipo:"opc", op:[["< 75 lpm",0],["75–94 lpm",3],["≥ 95 lpm",5]]},
    {id:"palp", t:"Dolor a la palpación venosa profunda y edema unilateral", tipo:"si", pts:4}
  ],
  interp:[
    [3,"Probabilidad baja (0–3)",0],
    [10,"Probabilidad intermedia (4–10)",2],
    [Infinity,"Probabilidad alta (≥11)",3]
  ],
  notas:"Versión revisada original (2006), con puntajes de 3, 2 y 5 puntos. Hay una versión simplificada con otros puntos que no se incluye aquí.",
  dec:0,
  unidad:"puntos",
  ref:"Le Gal G, Righini M, Roy PM, et al. Prediction of pulmonary embolism in the emergency department: the revised Geneva score. Ann Intern Med. 2006;144:165-71.",
  pruebas:[
    {v:{edad65:1,previo:1,fc:2}, r:9},
    {v:{edad65:1,previo:1,cirugia:1,cancer:1,dolor:1,hemop:1,fc:1,palp:1}, r:20},
    {v:{fc:0}, r:0}
  ]
});

CALC({
  id:"perc",
  nombre:"PERC (criterios para descartar TEP)",
  cat:"Cardiología",
  tags:["TEP","embolia pulmonar","regla de descarte","PERC","PE rule-out"],
  desc:"Número de criterios PERC presentes. Con 0 y baja probabilidad clínica se descarta TEP sin estudios.",
  tipo:"puntos",
  campos:[
    {id:"edad", t:"Edad ≥50 años", tipo:"si", pts:1},
    {id:"fc", t:"Frecuencia cardiaca ≥100 lpm", tipo:"si", pts:1},
    {id:"sat", t:"Saturación de O₂ <95 %", tipo:"si", pts:1},
    {id:"edema", t:"Edema unilateral de miembro inferior", tipo:"si", pts:1},
    {id:"hemop", t:"Hemoptisis", tipo:"si", pts:1},
    {id:"cirugia", t:"Cirugía o trauma reciente que requirió tratamiento (4 semanas)", tipo:"si", pts:1},
    {id:"previo", t:"TVP o TEP previos", tipo:"si", pts:1},
    {id:"hormonas", t:"Uso de hormonas (estrógenos o anticonceptivos)", tipo:"si", pts:1}
  ],
  interp:[
    [0,"PERC negativo (0): en baja probabilidad clínica se puede descartar TEP sin más estudios",0],
    [Infinity,"PERC positivo (≥1): no se descarta TEP; continuar con dímero D o imagen",2]
  ],
  notas:"Solo aplica si tu probabilidad clínica pretest ya es baja (< 15 %). Si es intermedia o alta, no uses PERC. El resultado es el número de criterios presentes.",
  dec:0,
  unidad:"criterios",
  ref:"Kline JA, Mitchell AM, Kabrhel C, Richman PB, Courtney DM. Clinical criteria to prevent unnecessary diagnostic testing in emergency department patients with suspected pulmonary embolism. J Thromb Haemost. 2004;2:1247-55.",
  pruebas:[
    {v:{edad:1,fc:1,hormonas:1}, r:3},
    {v:{}, r:0},
    {v:{edad:1,fc:1,sat:1,edema:1,hemop:1,cirugia:1,previo:1,hormonas:1}, r:8}
  ]
});

CALC({
  id:"qtc",
  nombre:"QTc (corrección del intervalo QT)",
  cat:"Cardiología",
  tags:["QT","QTc","Bazett","Fridericia","Framingham","torsión de punta","arritmia","QT prolongado"],
  desc:"Corrige el intervalo QT por la frecuencia cardiaca (Bazett, con Fridericia y Framingham).",
  tipo:"formula",
  campos:[
    {id:"qt", t:"Intervalo QT", tipo:"num", u:"ms", min:200, max:800, paso:1},
    {id:"fc", t:"Frecuencia cardiaca", tipo:"num", u:"lpm", min:20, max:250, paso:1},
    {id:"mujer", t:"Mujer", tipo:"si"}
  ],
  calc:v=>{
    var rr=60/v.fc;
    var bazett=v.qt/Math.sqrt(rr);
    var fridericia=v.qt/Math.cbrt(rr);
    var framingham=v.qt+154*(1-rr);
    return {valor:bazett,extra:[["QTcF (Fridericia)",Math.round(fridericia)+" ms"],["QTcFram (Framingham)",Math.round(framingham)+" ms"]]};
  },
  interpFn:(valor,v)=>{
    var lim=v.mujer?460:450;
    if(valor>500)return ["QTc >500 ms: riesgo alto de torsión de punta",3];
    if(valor>lim)return ["QTc prolongado (>"+lim+" ms para "+(v.mujer?"mujer":"hombre")+")",2];
    return ["QTc dentro de lo normal",0];
  },
  notas:"Valor principal: Bazett (QT/√RR). Fridericia (QT/RR^⅓) es más exacta a frecuencias altas o bajas. Límites: hombre >450 ms, mujer >460 ms; riesgo alto >500 ms. Usar la derivación con QT más largo.",
  formula:"RR = 60/FC; QTc (Bazett) = QT/√RR; QTcF = QT/RR^⅓; QTcFram = QT + 154·(1−RR)",
  dec:0,
  unidad:"ms",
  ref:"Bazett HC. An analysis of the time-relations of electrocardiograms. Heart. 1920;7:353-70. Fridericia LS. Acta Med Scand. 1920;53:469-86. Sagie A, Larson MG, Goldberg RJ, Bengtson JR, Levy D. An improved method for adjusting the QT interval for heart rate (the Framingham Heart Study). Am J Cardiol. 1992;70:797-801.",
  pruebas:[
    {v:{qt:400,fc:60,mujer:0}, r:400},
    {v:{qt:360,fc:75,mujer:0}, r:402.49},
    {v:{qt:480,fc:90,mujer:0}, r:587.88},
    {v:{qt:470,fc:60,mujer:1}, r:470}
  ]
});

CALC({
  id:"pam",
  nombre:"Presión arterial media",
  cat:"Cardiología",
  tags:["PAM","presión arterial media","choque","hemodinamia","MAP","mean arterial pressure"],
  desc:"Presión arterial media a partir de la sistólica y la diastólica.",
  tipo:"formula",
  campos:[
    {id:"pas", t:"Presión arterial sistólica", tipo:"num", u:"mmHg", min:40, max:300, paso:1},
    {id:"pad", t:"Presión arterial diastólica", tipo:"num", u:"mmHg", min:20, max:200, paso:1}
  ],
  calc:v=>v.pad+(v.pas-v.pad)/3,
  interp:[
    [64.99,"PAM <65 mmHg: perfusión insuficiente; no cumple la meta mínima",3],
    [Infinity,"PAM ≥65 mmHg: cumple la meta mínima de perfusión",0]
  ],
  notas:"Meta mínima de PAM de 65 mmHg en choque o sepsis (referencia de la Surviving Sepsis Campaign).",
  formula:"PAM = PAD + (PAS − PAD)/3",
  dec:0,
  unidad:"mmHg",
  ref:"Guyton AC, Hall JE. Tratado de fisiología médica. 13.ª ed. Elsevier; 2016. Rhodes A, Evans LE, Alhazzani W, et al. Surviving Sepsis Campaign: international guidelines 2016. Intensive Care Med. 2017;43:304-77.",
  pruebas:[
    {v:{pas:120,pad:80}, r:93.33},
    {v:{pas:90,pad:60}, r:70},
    {v:{pas:60,pad:40}, r:46.67}
  ]
});

CALC({
  id:"killip",
  nombre:"Killip-Kimball",
  cat:"Cardiología",
  tags:["infarto","IAM","insuficiencia cardiaca","choque cardiogénico","Killip","Killip-Kimball"],
  desc:"Clasificación de gravedad clínica en el infarto agudo de miocardio, con mortalidad clásica por clase.",
  tipo:"puntos",
  campos:[
    {id:"clase", t:"Clase Killip", tipo:"opc", op:[
      ["I. Sin signos de insuficiencia cardiaca",1],
      ["II. Estertores, R3 o PVY elevada",2],
      ["III. Edema pulmonar agudo",3],
      ["IV. Choque cardiogénico",4]
    ]}
  ],
  interp:[
    [1,"Clase I: mortalidad clásica ~6 %",0],
    [2,"Clase II: mortalidad clásica ~17 %",1],
    [3,"Clase III: mortalidad clásica ~38 %",2],
    [Infinity,"Clase IV: mortalidad clásica ~81 %",3]
  ],
  notas:"El valor es la clase (1 a 4). Mortalidad de la clasificación original, muy anterior a la reperfusión; hoy es menor.",
  dec:0,
  unidad:"clase",
  ref:"Killip T 3rd, Kimball JT. Treatment of myocardial infarction in a coronary care unit. A two year experience with 250 patients. Am J Cardiol. 1967;20:457-64.",
  pruebas:[
    {v:{clase:0}, r:1},
    {v:{clase:3}, r:4},
    {v:{clase:2}, r:3}
  ]
});

CALC({
  id:"curb-65",
  nombre:"CURB-65",
  cat:"Neumología",
  tags:["neumonía","neumonía adquirida en comunidad","gravedad","hospitalización","CAP","pneumonia severity"],
  desc:"Gravedad de la neumonía adquirida en la comunidad y decisión de hospitalización.",
  tipo:"puntos",
  campos:[
    {id:"conf", t:"Confusión (desorientación nueva)", tipo:"si", pts:1},
    {id:"bun", t:"BUN >19 mg/dL (urea >7 mmol/L)", tipo:"si", pts:1},
    {id:"fr", t:"Frecuencia respiratoria ≥30 /min", tipo:"si", pts:1},
    {id:"pa", t:"PAS <90 mmHg o PAD ≤60 mmHg", tipo:"si", pts:1},
    {id:"edad", t:"Edad ≥65 años", tipo:"si", pts:1}
  ],
  interp:[
    [1,"Bajo riesgo (0–1): manejo ambulatorio",0],
    [2,"Riesgo intermedio (2): hospitalización corta o manejo estrecho",2],
    [Infinity,"Riesgo alto (3–5): hospitalizar; en 4–5 valorar terapia intensiva",3]
  ],
  dec:0,
  unidad:"puntos",
  ref:"Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58:377-82.",
  pruebas:[
    {v:{conf:1,fr:1,edad:1}, r:3},
    {v:{conf:1,bun:1,fr:1,pa:1,edad:1}, r:5},
    {v:{}, r:0}
  ]
});

CALC({
  id:"crb-65",
  nombre:"CRB-65",
  cat:"Neumología",
  tags:["neumonía","neumonía adquirida en comunidad","gravedad","ambulatorio","CAP","pneumonia severity"],
  desc:"Gravedad de la neumonía adquirida en la comunidad sin analítica (sin BUN).",
  tipo:"puntos",
  campos:[
    {id:"conf", t:"Confusión (desorientación nueva)", tipo:"si", pts:1},
    {id:"fr", t:"Frecuencia respiratoria ≥30 /min", tipo:"si", pts:1},
    {id:"pa", t:"PAS <90 mmHg o PAD ≤60 mmHg", tipo:"si", pts:1},
    {id:"edad", t:"Edad ≥65 años", tipo:"si", pts:1}
  ],
  interp:[
    [0,"0 puntos: manejo ambulatorio",0],
    [2,"1–2 puntos: valorar hospitalización (corta o seguimiento estrecho)",2],
    [Infinity,"3–4 puntos: hospitalización urgente; en 4 valorar terapia intensiva",3]
  ],
  notas:"Versión sin BUN, útil en atención primaria.",
  dec:0,
  unidad:"puntos",
  ref:"Bauer TT, Ewig S, Marre R, Suttorp N, Welte T; CAPNETZ study group. CRB-65 predicts death from community-acquired pneumonia. Thorax. 2006;61:1075-80.",
  pruebas:[
    {v:{conf:1,fr:1}, r:2},
    {v:{conf:1,fr:1,pa:1,edad:1}, r:4},
    {v:{}, r:0}
  ]
});

CALC({
  id:"gradiente-aa",
  nombre:"Gradiente alveolo-arterial de O₂",
  cat:"Neumología",
  tags:["gradiente A-a","PAO2","hipoxemia","intercambio de gases","alveolar-arterial gradient"],
  desc:"Diferencia entre la PO₂ alveolar calculada y la PaO₂ medida, comparada con lo esperado para la edad.",
  tipo:"formula",
  campos:[
    {id:"fio2", t:"FiO₂", tipo:"num", u:"%", min:21, max:100, paso:1},
    {id:"patm", t:"Presión barométrica (Puebla ≈585 mmHg; nivel del mar 760)", tipo:"num", u:"mmHg", min:300, max:800, paso:1},
    {id:"paco2", t:"PaCO₂", tipo:"num", u:"mmHg", min:5, max:150, paso:0.1},
    {id:"pao2", t:"PaO₂", tipo:"num", u:"mmHg", min:20, max:700, paso:0.1},
    {id:"edad", t:"Edad", tipo:"num", u:"años", min:0, max:120, paso:1}
  ],
  calc:v=>{
    var fi=v.fio2/100;
    var pao2a=fi*(v.patm-47)-v.paco2/0.8;
    var grad=pao2a-v.pao2;
    return {valor:grad,extra:[["PAO₂ alveolar",pao2a.toFixed(1)+" mmHg"],["Gradiente esperado para la edad",(v.edad/4+4).toFixed(1)+" mmHg"]]};
  },
  interpFn:(valor,v)=>{
    var esp=v.edad/4+4;
    if(valor<=esp)return ["Gradiente normal para la edad (≤ "+esp.toFixed(1)+" mmHg)",0];
    return ["Gradiente aumentado: hay alteración del intercambio (V/Q, shunt o difusión)",2];
  },
  notas:"Presión barométrica sugerida: Puebla ≈585 mmHg; nivel del mar 760 mmHg. Esperado ≈ edad/4 + 4 mmHg. El cociente respiratorio de 0.8 es el usado en la fórmula.",
  formula:"PAO₂ = FiO₂ × (Patm − 47) − PaCO₂/0.8; gradiente = PAO₂ − PaO₂",
  dec:1,
  unidad:"mmHg",
  ref:"West JB. Fisiología respiratoria. 9.ª ed. Wolters Kluwer; 2013. Sorbini CA, Grassi V, Solinas E, Muiesan G. Arterial oxygen tension in relation to age in healthy subjects. Respiration. 1968;25:3-13.",
  pruebas:[
    {v:{fio2:21,patm:760,paco2:40,pao2:90,edad:40}, r:9.73},
    {v:{fio2:40,patm:585,paco2:35,pao2:60,edad:60}, r:111.45},
    {v:{fio2:21,patm:585,paco2:30,pao2:70,edad:70}, r:5.48}
  ]
});

CALC({
  id:"pafi",
  nombre:"PaO₂/FiO₂ (criterios de Berlín)",
  cat:"Neumología",
  tags:["SDRA","relación PaO2/FiO2","ARDS","Berlín","oxigenación","P/F"],
  desc:"Relación PaO₂/FiO₂ y gravedad de SDRA según la definición de Berlín.",
  tipo:"formula",
  campos:[
    {id:"pao2", t:"PaO₂", tipo:"num", u:"mmHg", min:20, max:700, paso:0.1},
    {id:"fio2", t:"FiO₂", tipo:"num", u:"%", min:21, max:100, paso:1}
  ],
  calc:v=>v.pao2/(v.fio2/100),
  interp:[
    [100,"SDRA grave (≤100 mmHg)",3],
    [200,"SDRA moderado (>100 a 200 mmHg)",2],
    [300,"SDRA leve (>200 a 300 mmHg)",1],
    [Infinity,"Sin criterio de SDRA por oxigenación (>300 mmHg)",0]
  ],
  notas:"Los criterios de Berlín requieren ventilación con PEEP o CPAP ≥5 cmH₂O. Sin esa condición no se aplica la clasificación.",
  formula:"PaO₂/FiO₂ = PaO₂ / (FiO₂ en fracción)",
  dec:0,
  unidad:"mmHg",
  ref:"ARDS Definition Task Force. Acute respiratory distress syndrome: the Berlin Definition. JAMA. 2012;307:2526-33.",
  pruebas:[
    {v:{pao2:80,fio2:50}, r:160},
    {v:{pao2:60,fio2:21}, r:285.71},
    {v:{pao2:90,fio2:100}, r:90}
  ]
});

CALC({
  id:"centor",
  nombre:"Centor modificado (McIsaac)",
  cat:"Neumología",
  tags:["faringitis","amigdalitis","estreptococo","antibiótico","Streptococcus pyogenes","McIsaac","Centor"],
  desc:"Probabilidad de faringitis estreptocócica (grupo A) y decisión de cultivo o antibiótico.",
  tipo:"puntos",
  campos:[
    {id:"exud", t:"Exudado o aumento de tamaño amigdalino", tipo:"si", pts:1},
    {id:"nodos", t:"Adenopatías cervicales anteriores dolorosas o aumentadas", tipo:"si", pts:1},
    {id:"fiebre", t:"Temperatura >38 °C", tipo:"si", pts:1},
    {id:"sin_tos", t:"Ausencia de tos", tipo:"si", pts:1},
    {id:"edad", t:"Edad", tipo:"opc", op:[["3–14 años",1],["15–44 años",0],["≥ 45 años",-1]]}
  ],
  interp:[
    [1,"Riesgo bajo (≤1): no requiere cultivo ni antibiótico",0],
    [3,"Riesgo intermedio (2–3): prueba rápida o cultivo de exudado",2],
    [Infinity,"Riesgo alto (≥4): antibiótico empírico o prueba, según guía",3]
  ],
  notas:"Probabilidad de estreptococo del grupo A (McIsaac): 0 ≈ 1–2.5 %; 1 ≈ 5–10 %; 2 ≈ 11–17 %; 3 ≈ 28–35 %; ≥ 4 ≈ 51–53 %.",
  dec:0,
  unidad:"puntos",
  ref:"McIsaac WJ, White D, Tannenbaum D, Low DE. A clinical score to reduce unnecessary antibiotic use in patients with sore throat. CMAJ. 1998;158:75-83. Centor RM, Witherspoon JM, Dalton HP, Brody CM, Link K. The diagnosis of strep throat in adults in the emergency room. Med Decis Making. 1981;1:239-46.",
  pruebas:[
    {v:{exud:1,fiebre:1,sin_tos:1,edad:1}, r:3},
    {v:{exud:1,nodos:1,fiebre:1,sin_tos:1,edad:0}, r:5},
    {v:{fiebre:1,edad:2}, r:0}
  ]
});

CALC({
  id:"4ts",
  nombre:"4Ts (trombocitopenia inducida por heparina)",
  cat:"Hematología",
  tags:["TIH","trombocitopenia inducida por heparina","HIT","heparina","4Ts","plaquetas"],
  desc:"Probabilidad pretest de trombocitopenia inducida por heparina.",
  tipo:"puntos",
  campos:[
    {id:"plq", t:"Trombocitopenia", tipo:"opc", op:[
      ["Caída >50 % y nadir ≥20 ×10⁹/L",2],
      ["Caída 30–50 % o nadir 10–19 ×10⁹/L",1],
      ["Caída <30 % o nadir <10 ×10⁹/L",0]
    ]},
    {id:"tiempo", t:"Tiempo de la caída", tipo:"opc", op:[
      ["Caída clara día 5–10, o caída ≤1 día con heparina en los últimos 30 días",2],
      ["Compatible con día 5–10 pero no clara, o inicio después del día 10, o caída ≤1 día con exposición hace 30–100 días",1],
      ["Caída <4 días sin exposición reciente, o caída ≤1 día con exposición hace >100 días",0]
    ]},
    {id:"trombo", t:"Trombosis", tipo:"opc", op:[
      ["Trombosis nueva, necrosis cutánea o reacción sistémica aguda tras bolo IV",2],
      ["Trombosis progresiva o recurrente, lesiones cutáneas eritematosas o trombosis sospechada",1],
      ["Sin trombosis",0]
    ]},
    {id:"otras", t:"Otras causas de trombocitopenia", tipo:"opc", op:[
      ["Causa definitiva identificada",0],
      ["Causa posible",1],
      ["Ninguna causa aparente",2]
    ]}
  ],
  interp:[
    [3,"Probabilidad baja (0–3): TIH improbable",0],
    [5,"Probabilidad intermedia (4–5): continuar estudio (anticuerpos anti-PF4/heparina)",2],
    [Infinity,"Probabilidad alta (6–8): TIH probable; no esperar la confirmación para suspender heparina",3]
  ],
  notas:"Máximo 8 puntos. Si la probabilidad es intermedia o alta, suspender la heparina y no usar heparina de bajo peso molecular mientras se decide.",
  dec:0,
  unidad:"puntos",
  ref:"Lo GK, Juhl D, Warkentin TE, Sigouin CS, Eichler P, Greinacher A. Evaluation of pretest clinical score (4 T's) for the diagnosis of heparin-induced thrombocytopenia in two clinical settings. J Thromb Haemost. 2006;4:759-65.",
  pruebas:[
    {v:{plq:0,tiempo:0,trombo:0,otras:2}, r:8},
    {v:{plq:1,tiempo:0,trombo:1,otras:1}, r:5},
    {v:{plq:0,tiempo:0,trombo:0,otras:0}, r:6}
  ]
});

CALC({
  id:"khorana",
  nombre:"Khorana (riesgo de TEV en cáncer)",
  cat:"Hematología",
  tags:["tromboembolia venosa","cáncer","quimioterapia","profilaxis","Khorana","VTE"],
  desc:"Riesgo de tromboembolia venosa en pacientes con cáncer que inician quimioterapia.",
  tipo:"puntos",
  campos:[
    {id:"sitio", t:"Sitio del cáncer", tipo:"opc", op:[
      ["Otro sitio o ninguno",0],
      ["Riesgo alto: pulmón, linfoma, ginecológico, vejiga o testículo",1],
      ["Riesgo muy alto: estómago o páncreas",2]
    ]},
    {id:"plq", t:"Plaquetas ≥350 ×10⁹/L", tipo:"si", pts:1},
    {id:"hb", t:"Hemoglobina <10 g/dL o uso de agentes estimulantes de eritropoyesis", tipo:"si", pts:1},
    {id:"leuc", t:"Leucocitos >11 ×10⁹/L", tipo:"si", pts:1},
    {id:"imc", t:"IMC ≥35 kg/m²", tipo:"si", pts:1}
  ],
  interp:[
    [0,"Riesgo bajo (0): sin profilaxis rutinaria",0],
    [2,"Riesgo intermedio (1–2): valorar profilaxis según contexto",2],
    [Infinity,"Riesgo alto (≥3): considerar profilaxis de TEV",3]
  ],
  notas:"Pensado para pacientes ambulatorios que inician quimioterapia.",
  dec:0,
  unidad:"puntos",
  ref:"Khorana AA, Kuderer NM, Culakova E, Lyman GH, Francis CW. Development and validation of a predictive model for chemotherapy-associated thrombosis. Blood. 2008;111:4902-7.",
  pruebas:[
    {v:{sitio:2,plq:1,hb:1}, r:4},
    {v:{sitio:1}, r:1},
    {v:{sitio:0}, r:0}
  ]
});

CALC({
  id:"neutrofilos-abs",
  nombre:"Cuenta absoluta de neutrófilos",
  cat:"Hematología",
  tags:["neutropenia","neutrófilos","CAN","leucocitos","bandas","ANC","neutropenia clasificación"],
  desc:"Neutrófilos absolutos a partir de leucocitos, segmentados y bandas, con su clasificación.",
  tipo:"formula",
  campos:[
    {id:"leuc", t:"Leucocitos", tipo:"num", u:"/µL", min:0, max:200000, paso:100},
    {id:"seg", t:"Neutrófilos segmentados", tipo:"num", u:"%", min:0, max:100, paso:1},
    {id:"banda", t:"Neutrófilos en bandas", tipo:"num", u:"%", min:0, max:100, paso:1}
  ],
  calc:v=>v.leuc*(v.seg+v.banda)/100,
  interp:[
    [499.99,"Neutropenia grave (<500 /µL)",3],
    [999.99,"Neutropenia moderada (500–999 /µL)",2],
    [1499.99,"Neutropenia leve (1000–1499 /µL)",1],
    [Infinity,"Sin neutropenia (≥1500 /µL)",0]
  ],
  notas:"Fórmula: leucocitos × (% segmentados + % bandas) / 100. La clasificación de neutropenia (leve 1000–1499, moderada 500–999, grave <500 /µL) es la de uso común.",
  formula:"CAN = leucocitos × (% segmentados + % bandas) / 100",
  dec:0,
  unidad:"/µL",
  ref:"Grados de neutropenia: NCI Common Terminology Criteria for Adverse Events (CTCAE) v5.0, 2017.",
  pruebas:[
    {v:{leuc:6000,seg:60,banda:4}, r:3840},
    {v:{leuc:2500,seg:50,banda:0}, r:1250},
    {v:{leuc:2000,seg:30,banda:5}, r:700},
    {v:{leuc:1000,seg:20,banda:10}, r:300}
  ]
});

CALC({
  id:"mentzer",
  nombre:"Índice de Mentzer",
  cat:"Hematología",
  tags:["talasemia","anemia microcítica","ferropenia","VCM","eritrocitos","Mentzer","thalassemia"],
  desc:"Diferencia talasemia menor de anemia ferropénica a partir de VCM y eritrocitos.",
  tipo:"formula",
  campos:[
    {id:"vcm", t:"Volumen corpuscular medio (VCM)", tipo:"num", u:"fL", min:40, max:150, paso:0.1},
    {id:"ery", t:"Eritrocitos", tipo:"num", u:"×10⁶/µL", min:0.5, max:10, paso:0.01}
  ],
  calc:v=>v.vcm/v.ery,
  interp:[
    [12.999,"Sugiere talasemia menor (<13)",1],
    [13,"Valor límite (13): ambiguo; confirmar con ferritina o electroforesis de hemoglobina",2],
    [Infinity,"Sugiere anemia ferropénica (>13)",2]
  ],
  notas:"Índice = VCM / eritrocitos. Valores <13 sugieren talasemia; >13, ferropenia. Es orientativo: confirmar con ferritina y electroforesis.",
  formula:"Índice de Mentzer = VCM (fL) / eritrocitos (×10⁶/µL)",
  dec:1,
  unidad:"",
  ref:"Mentzer WC Jr. Differentiation of iron deficiency from thalassaemia trait. Lancet. 1973;1(7808):882.",
  pruebas:[
    {v:{vcm:70,ery:6}, r:11.67},
    {v:{vcm:72,ery:3}, r:24},
    {v:{vcm:80,ery:4}, r:20}
  ]
});

CALC({
  id:"ipr",
  nombre:"Índice de producción reticulocitaria",
  cat:"Hematología",
  tags:["reticulocitos","anemia","respuesta medular","médula ósea","IPR","reticulocyte production index"],
  desc:"Evalúa si la médula ósea responde adecuadamente a una anemia, corrigiendo por hematocrito y maduración.",
  tipo:"formula",
  campos:[
    {id:"ret", t:"Reticulocitos", tipo:"num", u:"%", min:0, max:50, paso:0.1},
    {id:"hto", t:"Hematocrito del paciente", tipo:"num", u:"%", min:5, max:70, paso:0.1}
  ],
  calc:v=>{
    var f=v.hto>=40?1:v.hto>=30?1.5:v.hto>=20?2:2.5;
    return {valor:v.ret*(v.hto/45)/f,extra:[["Factor de maduración",String(f)]]};
  },
  interp:[
    [1.9999,"IPR <2: respuesta medular inadecuada (hipoproliferativa)",2],
    [Infinity,"IPR ≥2: respuesta medular adecuada",0]
  ],
  notas:"Hematocrito normal de referencia: 45 %. Factor de maduración según el hematocrito del paciente: ≥40 → 1; 30–39 → 1.5; 20–29 → 2; <20 → 2.5.",
  formula:"IPR = reticulocitos % × (Hto paciente / 45) / factor de maduración",
  dec:1,
  unidad:"",
  ref:"Hillman RS, Finch CA. Red Cell Manual. 5.ª ed. Philadelphia: FA Davis; 1996.",
  pruebas:[
    {v:{ret:1,hto:30}, r:0.44},
    {v:{ret:6,hto:30}, r:2.67},
    {v:{ret:4,hto:20}, r:0.89}
  ]
});
