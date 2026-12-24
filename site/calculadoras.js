/* Calculadoras tipo MDCalc (fuente: tools-calc/, se arma con python3 tools-calc/build.py) */
(function(){ if(window.Calc)return; var DEFS=[];function CALC(d){DEFS.push(d)}
/* Evalúa una calculadora con valores ya en unidades base. Lo usan el motor (site/calculadoras.js) y tools-calc/test.js.
   Regresa {falta:[textos]} si falta algo, o {valor, txt, nivel, extra}. */
function calcEvaluar(d,v){
  var falta=[],fuera=[],x={},i,c,n,val;
  for(i=0;i<d.campos.length;i++){c=d.campos[i];n=v[c.id];
    if(c.tipo==="si"){x[c.id]=n?1:0;continue}
    if(n===undefined||n===null||n===""||(typeof n==="number"&&isNaN(n))){if(c.opcional){x[c.id]=NaN;continue}falta.push(c.t);continue}
    n=+n;if((c.min!=null&&n<c.min)||(c.max!=null&&n>c.max)){fuera.push(c.t+" fuera de rango ("+c.min+"–"+c.max+(c.u?" "+c.u:"")+")");continue}
    x[c.id]=n}
  if(falta.length)return {falta:falta};
  if(fuera.length)return {error:fuera};
  if(d.tipo==="puntos"){val=0;
    for(i=0;i<d.campos.length;i++){c=d.campos[i];n=x[c.id];if(isNaN(n))continue;
      if(c.tipo==="si")val+=n?(c.pts==null?1:c.pts):0;
      else if(c.tipo==="opc"){var o=c.op[n];if(!o)return {falta:[c.t]};val+=o[1]}
      else if(c.rangos){for(var j=0;j<c.rangos.length;j++)if(n<=c.rangos[j][0]){val+=c.rangos[j][1];break}}}}
  else{var r;try{r=d.calc(x)}catch(e){return {error:["Revisa los datos"]}}
    if(r&&typeof r==="object"){val=r.valor;var extra=r.extra||[]}else val=r;
    if(typeof val!=="number"||!isFinite(val))return {error:["No se puede calcular con esos valores (¿algún divisor en 0?)"]}}
  var txt="",niv=0;
  if(d.interpFn){var q=d.interpFn(val,x)||["",0];txt=q[0];niv=q[1]||0}
  else if(d.interp){for(i=0;i<d.interp.length;i++)if(val<=d.interp[i][0]+1e-9){txt=d.interp[i][1];niv=d.interp[i][2]||0;break}}
  return {valor:val,txt:txt,nivel:niv,extra:extra||[]};
}
if(typeof module!=="undefined")module.exports=calcEvaluar;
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

CALC({
  id:"child-pugh",
  nombre:"Child-Pugh",
  cat:"Gastroenterología y hepatología",
  tags:["cirrosis","clasificación Child-Pugh","hepatopatía","bilirrubina","albúmina","INR","ascitis","encefalopatía","Child-Turcotte-Pugh"],
  desc:"Gravedad de la cirrosis hepática (clases A, B y C) a partir de 5 parámetros.",
  tipo:"puntos",
  campos:[
    {id:"bili",t:"Bilirrubina total",tipo:"num",u:"mg/dL",min:0,max:60,paso:0.1,unidades:[["mg/dL",1],["µmol/L",1/17.1]],rangos:[[1.99,1],[3,2],[Infinity,3]]},
    {id:"alb",t:"Albúmina sérica",tipo:"num",u:"g/dL",min:0,max:6,paso:0.1,unidades:[["g/dL",1],["g/L",0.1]],rangos:[[2.79,3],[3.5,2],[Infinity,1]]},
    {id:"inr",t:"INR",tipo:"num",u:"",min:0,max:15,paso:0.1,rangos:[[1.69,1],[2.3,2],[Infinity,3]]},
    {id:"asc",t:"Ascitis",tipo:"opc",op:[["Ausente",1],["Leve o controlada con diurético",2],["Moderada-grave o refractaria",3]]},
    {id:"enc",t:"Encefalopatía",tipo:"opc",op:[["Ninguna",1],["Grado 1–2 (o controlada con medicamento)",2],["Grado 3–4 (refractaria)",3]]}
  ],
  interp:[
    [6,"Clase A (5–6 puntos): cirrosis compensada. Mejor pronóstico; vigilancia y manejo de la causa.",0],
    [9,"Clase B (7–9 puntos): compromiso funcional significativo. Valorar hepatología y profilaxis según complicaciones.",2],
    [Infinity,"Clase C (10–15 puntos): descompensación grave. Referir a hepatología; valorar trasplante hepático.",3]
  ],
  notas:"Usa los valores más recientes. Cortes: bilirrubina < 2, 2–3, > 3 mg/dL; albúmina > 3.5, 2.8–3.5, < 2.8 g/dL; INR < 1.7, 1.7–2.3, > 2.3. No sirve para pacientes sin cirrosis confirmada.",
  ref:"Pugh RNH, Murray-Lyon IM, Dawson JL, Pietroni MC, Williams R. Br J Surg. 1973;60:646-9.",
  pruebas:[
    {v:{bili:1.5,alb:4.0,inr:1.2,asc:0,enc:0}, r:5},
    {v:{bili:2.5,alb:3.0,inr:1.2,asc:1,enc:0}, r:8},
    {v:{bili:5,alb:2.5,inr:1.5,asc:2,enc:0}, r:11}
  ]
});

CALC({
  id:"meld-na",
  nombre:"MELD-Na",
  cat:"Gastroenterología y hepatología",
  tags:["MELD-Na","MELD","trasplante hepático","falla hepática","cirrosis","sodio","UNOS","mortalidad","Wiesner"],
  desc:"Gravedad de la enfermedad hepática terminal y prioridad para trasplante (UNOS 2016).",
  tipo:"formula",
  campos:[
    {id:"bili",t:"Bilirrubina total",tipo:"num",u:"mg/dL",min:0,max:60,paso:0.1,unidades:[["mg/dL",1],["µmol/L",1/17.1]]},
    {id:"inr",t:"INR",tipo:"num",u:"",min:0,max:15,paso:0.1},
    {id:"cr",t:"Creatinina sérica",tipo:"num",u:"mg/dL",min:0,max:20,paso:0.1,unidades:[["mg/dL",1],["µmol/L",1/88.4]]},
    {id:"na",t:"Sodio sérico",tipo:"num",u:"mEq/L",min:100,max:160,paso:1},
    {id:"dial",t:"Diálisis al menos 2 veces en la última semana",tipo:"si"}
  ],
  calc:function(v){
    var bili=Math.max(v.bili,1), inr=Math.max(v.inr,1);
    var cr=v.dial?4:Math.min(Math.max(v.cr,1),4);
    var na=Math.min(Math.max(v.na,125),137);
    var m=Math.round((10*(0.957*Math.log(cr)+0.378*Math.log(bili)+1.120*Math.log(inr)+0.643))*10)/10;
    var mna=m>11?m+1.32*(137-na)-0.033*m*(137-na):m;
    var sinNa=Math.round(m), mort;
    if(sinNa<=9)mort="1.9 %";else if(sinNa<=19)mort="6.0 %";else if(sinNa<=29)mort="19.6 %";else if(sinNa<=39)mort="52.6 %";else mort="71.3 %";
    return {valor:Math.round(mna),extra:[["MELD sin sodio",String(sinNa)],["Mortalidad a 3 meses (≈ 90 días) por rango de MELD",mort]]};
  },
  dec:0,
  unidad:"puntos",
  interp:[
    [9,"MELD-Na ≤ 9: mortalidad baja. Seguimiento en consulta de hepatología.",0],
    [19,"MELD-Na 10–19: mortalidad intermedia. Valorar referencia a hepatología.",1],
    [29,"MELD-Na 20–29: mortalidad alta. Referir a centro de trasplante hepático.",2],
    [Infinity,"MELD-Na ≥ 30: mortalidad muy alta. Valoración urgente para trasplante.",3]
  ],
  notas:"Sodio acotado a 125–137 y creatinina a 1–4 mg/dL (4 si hay diálisis). Bilirrubina e INR mínimo 1.0. Con MELD ≤ 11 el resultado es el MELD sin ajuste de sodio. La mortalidad por rango es la de la serie original de MELD (Wiesner), no la de MELD-Na.",
  formula:"MELD(i) = 10 × (0.957·ln Cr + 0.378·ln Bili + 1.120·ln INR + 0.643), redondeado a 1 decimal. Si MELD(i) > 11: MELD-Na = MELD(i) + 1.32·(137 − Na) − 0.033·MELD(i)·(137 − Na). Resultado redondeado a entero.",
  ref:"Kim WR, Biggins SW, Kremers WK, et al. N Engl J Med. 2008;359:1018-26 (MELD-Na); política UNOS/OPTN 2016. Mortalidad por rango: Wiesner R, et al. Gastroenterology. 2003;124:91-6.",
  pruebas:[
    {v:{bili:1,inr:1,cr:1,na:137,dial:0}, r:6},
    {v:{bili:10,inr:2.5,cr:2.0,na:130,dial:0}, r:34},
    {v:{bili:1,inr:1,cr:1,na:137,dial:1}, r:20},
    {v:{bili:10,inr:2.5,cr:2.0,na:120,dial:0}, r:35}
  ]
});

CALC({
  id:"glasgow-blatchford",
  nombre:"Glasgow-Blatchford",
  cat:"Gastroenterología y hepatología",
  tags:["hemorragia digestiva alta","HDA","Glasgow-Blatchford","GBS","sangrado de tubo digestivo alto","endoscopia","BUN","manejo ambulatorio"],
  desc:"Riesgo de requerir tratamiento o endoscopia en hemorragia digestiva alta. Identifica pacientes de bajo riesgo.",
  tipo:"formula",
  campos:[
    {id:"bun",t:"BUN (nitrógeno ureico en sangre)",tipo:"num",u:"mg/dL",min:0,max:300,paso:0.1,unidades:[["mg/dL de BUN",1],["mmol/L de urea",2.8]]},
    {id:"sexo",t:"Sexo",tipo:"opc",op:[["Hombre",0],["Mujer",1]]},
    {id:"hb",t:"Hemoglobina",tipo:"num",u:"g/dL",min:0,max:25,paso:0.1},
    {id:"pas",t:"Presión arterial sistólica",tipo:"num",u:"mmHg",min:0,max:300,paso:1},
    {id:"fc",t:"Frecuencia cardiaca ≥ 100 lpm",tipo:"si"},
    {id:"melena",t:"Melena",tipo:"si"},
    {id:"sinc",t:"Síncope",tipo:"si"},
    {id:"hep",t:"Enfermedad hepática",tipo:"si"},
    {id:"icc",t:"Insuficiencia cardiaca",tipo:"si"}
  ],
  calc:function(v){
    var s=0,b=v.bun,h=v.hb,p=v.pas;
    s+=b<18.2?0:b<22.4?2:b<28?3:b<70?4:6;
    if(v.sexo===0)s+=h>=13?0:h>=12?1:h>=10?3:6;
    else s+=h>=12?0:h>=10?1:6;
    s+=p>=110?0:p>=100?1:p>=90?2:3;
    s+=v.fc?1:0; s+=v.melena?1:0; s+=v.sinc?2:0; s+=v.hep?2:0; s+=v.icc?2:0;
    return s;
  },
  dec:0,
  unidad:"puntos",
  interp:[
    [1,"0–1 puntos: riesgo bajo de requerir intervención. Puede considerarse manejo ambulatorio si el criterio clínico lo permite.",0],
    [Infinity,"≥ 2 puntos: no es de bajo riesgo. Hospitalizar y valorar endoscopia.",2]
  ],
  notas:"BUN: la tabla original está en urea (mmol/L); la conversión a BUN en mg/dL es ×2.8. La hemoglobina tiene puntos de corte distintos para hombres y mujeres. El valor de 0–1 para manejo ambulatorio es la recomendación habitual; confirmar con la guía local.",
  ref:"Blatchford O, Murray WR, Blatchford M. A risk score to predict need for treatment for upper-gastrointestinal haemorrhage. Lancet. 2000;356:1318-21.",
  pruebas:[
    {v:{bun:15,sexo:0,hb:14,pas:120,fc:0,melena:0,sinc:0,hep:0,icc:0}, r:0},
    {v:{bun:30,sexo:0,hb:11,pas:95,fc:1,melena:1,sinc:0,hep:0,icc:1}, r:13},
    {v:{bun:10,sexo:1,hb:9.5,pas:85,fc:0,melena:0,sinc:1,hep:0,icc:0}, r:11},
    {v:{bun:20,sexo:1,hb:11,pas:105,fc:1,melena:0,sinc:0,hep:0,icc:0}, r:5}
  ]
});

CALC({
  id:"rockall",
  nombre:"Rockall completo",
  cat:"Gastroenterología y hepatología",
  tags:["hemorragia digestiva alta","Rockall","puntuación de Rockall completa","endoscopia","resangrado","mortalidad"],
  desc:"Riesgo de resangrado y mortalidad tras hemorragia digestiva alta; se completa con los hallazgos endoscópicos.",
  tipo:"puntos",
  campos:[
    {id:"edad",t:"Edad",tipo:"opc",op:[["< 60 años",0],["60–79 años",1],["≥ 80 años",2]]},
    {id:"choque",t:"Choque",tipo:"opc",op:[["Sin choque (TAS ≥ 100, FC < 100)",0],["Taquicardia (TAS ≥ 100, FC ≥ 100)",1],["Hipotensión (TAS < 100)",2]]},
    {id:"comorb",t:"Comorbilidad",tipo:"opc",op:[["Ninguna",0],["Insuficiencia cardiaca, cardiopatía isquémica u otra comorbilidad mayor",2],["Insuficiencia renal, hepática o neoplasia diseminada",3]]},
    {id:"diag",t:"Diagnóstico endoscópico",tipo:"opc",op:[["Mallory-Weiss o sin lesión",0],["Otros diagnósticos",1],["Neoplasia gastrointestinal",2]]},
    {id:"srh",t:"Estigmas de hemorragia reciente",tipo:"opc",op:[["Ninguno o mancha oscura",0],["Sangre, coágulo adherido, vaso visible o sangrado activo",2]]}
  ],
  interp:[
    [2,"0–2 puntos: riesgo bajo de resangrado y mortalidad; candidato a egreso temprano.",0],
    [7,"3–7 puntos: riesgo intermedio. Hospitalización y vigilancia.",2],
    [Infinity,"≥ 8 puntos: riesgo alto de mortalidad. Vigilancia estrecha o terapia intensiva.",3]
  ],
  notas:"Puntuación completa (0–11), con hallazgos endoscópicos. En la serie original, ≤ 2 tuvo muy baja mortalidad y ≥ 8 la más alta.",
  ref:"Rockall TA, Logan RF, Devlin HB, Northfield TC. Risk assessment after acute upper gastrointestinal haemorrhage. Gut. 1996;38:316-21.",
  pruebas:[
    {v:{edad:0,choque:0,comorb:0,diag:0,srh:0}, r:0},
    {v:{edad:1,choque:2,comorb:1,diag:1,srh:1}, r:8},
    {v:{edad:2,choque:1,comorb:2,diag:2,srh:1}, r:10}
  ]
});

CALC({
  id:"bisap",
  nombre:"BISAP",
  cat:"Gastroenterología y hepatología",
  tags:["pancreatitis aguda","BISAP","mortalidad","nitrógeno ureico","SIRS","derrame pleural","Wu"],
  desc:"Predice mortalidad intrahospitalaria en pancreatitis aguda, con 5 datos de ingreso.",
  tipo:"puntos",
  campos:[
    {id:"bun",t:"BUN (nitrógeno ureico)",tipo:"num",u:"mg/dL",min:0,max:300,paso:1,rangos:[[25,0],[Infinity,1]]},
    {id:"mental",t:"Alteración del estado mental (Glasgow < 15)",tipo:"si"},
    {id:"sirs",t:"SIRS (≥ 2 criterios)",tipo:"si"},
    {id:"edad",t:"Edad",tipo:"num",u:"años",min:0,max:120,paso:1,rangos:[[60,0],[Infinity,1]]},
    {id:"pleural",t:"Derrame pleural",tipo:"si"}
  ],
  interp:[
    [2,"0–2 puntos: riesgo bajo de mortalidad. Manejo en piso con vigilancia.",1],
    [Infinity,"≥ 3 puntos: riesgo alto de mortalidad. Vigilancia estrecha, valorar terapia intensiva.",3]
  ],
  notas:"Se evalúa en las primeras 24 h del ingreso. Edad «> 60 años» y BUN «> 25 mg/dL» (estrictamente mayores).",
  ref:"Wu BU, Johannes RS, Sun X, Tabak Y, Conwell DL, Banks PA. Gut. 2008;57:1698-703.",
  pruebas:[
    {v:{bun:20,mental:0,sirs:0,edad:50,pleural:0}, r:0},
    {v:{bun:30,mental:1,sirs:1,edad:65,pleural:1}, r:5},
    {v:{bun:25,mental:0,sirs:1,edad:60,pleural:0}, r:1}
  ]
});

CALC({
  id:"ranson",
  nombre:"Ranson (pancreatitis no biliar)",
  cat:"Gastroenterología y hepatología",
  tags:["pancreatitis aguda","Ranson","criterios de Ranson","mortalidad","48 horas","no biliar","gravedad"],
  desc:"Gravedad de pancreatitis aguda no biliar: criterios al ingreso y a las 48 h.",
  tipo:"formula",
  campos:[
    {id:"edad",t:"Edad",tipo:"num",u:"años",min:0,max:120,paso:1,opcional:true},
    {id:"leuc",t:"Leucocitos (ingreso)",tipo:"num",u:"×10⁹/L",min:0,max:200,paso:0.1,opcional:true},
    {id:"gluc",t:"Glucosa (ingreso)",tipo:"num",u:"mg/dL",min:0,max:2000,paso:1,opcional:true},
    {id:"ldh",t:"LDH (ingreso)",tipo:"num",u:"UI/L",min:0,max:10000,paso:1,opcional:true},
    {id:"ast",t:"AST (TGO) (ingreso)",tipo:"num",u:"UI/L",min:0,max:10000,paso:1,opcional:true},
    {id:"dhct",t:"Descenso del hematocrito a 48 h",tipo:"num",u:"%",min:0,max:100,paso:1,opcional:true},
    {id:"dbun",t:"Aumento del BUN a 48 h",tipo:"num",u:"mg/dL",min:0,max:300,paso:1,opcional:true},
    {id:"ca",t:"Calcio sérico a 48 h",tipo:"num",u:"mg/dL",min:0,max:20,paso:0.1,opcional:true},
    {id:"pao2",t:"PaO₂ a 48 h",tipo:"num",u:"mmHg",min:0,max:700,paso:1,opcional:true},
    {id:"bd",t:"Déficit de base a 48 h",tipo:"num",u:"mEq/L",min:0,max:40,paso:0.1,opcional:true},
    {id:"liq",t:"Secuestro de líquidos a 48 h",tipo:"num",u:"L",min:0,max:30,paso:0.1,opcional:true}
  ],
  calc:function(v){
    var g=function(n,c){return (isNaN(n)||!c)?0:1};
    var ing=g(v.edad,v.edad>55)+g(v.leuc,v.leuc>16)+g(v.gluc,v.gluc>200)+g(v.ldh,v.ldh>350)+g(v.ast,v.ast>250);
    var h48=g(v.dhct,v.dhct>10)+g(v.dbun,v.dbun>5)+g(v.ca,v.ca<8)+g(v.pao2,v.pao2<60)+g(v.bd,v.bd>4)+g(v.liq,v.liq>6);
    return {valor:ing+h48,extra:[["Criterios al ingreso (0–5)",String(ing)],["Criterios a 48 h (0–6)",String(h48)]]};
  },
  dec:0,
  unidad:"puntos",
  interp:[
    [2,"0–2 criterios: mortalidad ≈ 1 %. Manejo de soporte y vigilancia.",1],
    [4,"3–4 criterios: mortalidad ≈ 15 %. Vigilancia estrecha; valorar unidad con vigilancia continua.",2],
    [6,"5–6 criterios: mortalidad ≈ 40 %. Ingreso a terapia intensiva.",3],
    [Infinity,"≥ 7 criterios: mortalidad muy alta (cercana a 100 % en la serie original).",3]
  ],
  notas:"Los datos de 48 h son necesarios para el total final; si faltan, el resultado es parcial (solo ingreso). Los campos vacíos cuentan como 0. Criterios de pancreatitis no biliar (en la versión biliar cambian los cortes de edad, leucocitos, glucosa y LDH).",
  ref:"Ranson JH, Rifkind KM, Roses DF, et al. Surg Gynecol Obstet. 1974;139:69-81.",
  pruebas:[
    {v:{edad:50,leuc:12,gluc:150,ldh:300,ast:200}, r:0},
    {v:{edad:60,leuc:18,gluc:250,ldh:400,ast:300,dhct:5,dbun:2,ca:9,pao2:70,bd:2,liq:3}, r:5},
    {v:{edad:40,leuc:17,gluc:100,ldh:200,ast:300,dhct:12,dbun:6,ca:7,pao2:50,bd:5,liq:7}, r:8}
  ]
});

CALC({
  id:"maddrey",
  nombre:"Función discriminante de Maddrey",
  cat:"Gastroenterología y hepatología",
  tags:["hepatitis alcohólica","Maddrey","función discriminante","prednisona","tiempo de protrombina","bilirrubina","esteroides","DF"],
  desc:"Gravedad de la hepatitis alcohólica y decisión de iniciar esteroides.",
  tipo:"formula",
  campos:[
    {id:"tp",t:"Tiempo de protrombina del paciente",tipo:"num",u:"s",min:0,max:150,paso:0.1},
    {id:"tc",t:"Tiempo de protrombina testigo",tipo:"num",u:"s",min:0,max:150,paso:0.1},
    {id:"bili",t:"Bilirrubina total",tipo:"num",u:"mg/dL",min:0,max:60,paso:0.1,unidades:[["mg/dL",1],["µmol/L",1/17.1]]}
  ],
  calc:function(v){
    return Math.round((4.6*(v.tp-v.tc)+v.bili)*10)/10;
  },
  dec:1,
  unidad:"",
  interpFn:function(val){
    if(val>=32)return ["Función discriminante ≥ 32: hepatitis alcohólica grave. Valorar prednisona (tras descartar infección y hemorragia digestiva) y ver pronóstico.",3];
    return ["Función discriminante < 32: hepatitis alcohólica no grave. Tratamiento de soporte y abstinencia.",0];
  },
  notas:"Para hepatitis alcohólica. Bilirrubina en mg/dL. Usar el mismo laboratorio y el testigo de ese laboratorio. El corte de 32 es el de la fuente original.",
  formula:"DF = 4.6 × (TP paciente − TP testigo) + bilirrubina total (mg/dL)",
  ref:"Maddrey WC, Boitnott JK, Bedine MS, et al. Gastroenterology. 1978;75:193-9.",
  pruebas:[
    {v:{tp:20,tc:12,bili:2}, r:38.8},
    {v:{tp:15,tc:12,bili:5}, r:18.8},
    {v:{tp:18,tc:12,bili:4.4}, r:32.0}
  ]
});

CALC({
  id:"alvarado",
  nombre:"Alvarado (MANTRELS)",
  cat:"Gastroenterología y hepatología",
  tags:["apendicitis","Alvarado","MANTRELS","dolor abdominal","diagnóstico","appendicitis score","cirugía"],
  desc:"Probabilidad de apendicitis aguda con datos clínicos y de laboratorio.",
  tipo:"puntos",
  campos:[
    {id:"migr",t:"Migración del dolor a la fosa ilíaca derecha",tipo:"si"},
    {id:"anor",t:"Anorexia",tipo:"si"},
    {id:"naus",t:"Náusea o vómito",tipo:"si"},
    {id:"sens",t:"Sensibilidad en fosa ilíaca derecha",tipo:"si",pts:2},
    {id:"reb",t:"Dolor de rebote",tipo:"si"},
    {id:"temp",t:"Temperatura ≥ 37.3 °C",tipo:"si"},
    {id:"leuc",t:"Leucocitos > 10 × 10⁹/L",tipo:"si",pts:2},
    {id:"izq",t:"Desviación a la izquierda en la fórmula",tipo:"si"}
  ],
  interp:[
    [4,"1–4 puntos: apendicitis poco probable.",0],
    [6,"5–6 puntos: apendicitis compatible. Observación y valorar imagen.",1],
    [8,"7–8 puntos: apendicitis probable. Valorar cirugía.",2],
    [Infinity,"9–10 puntos: apendicitis muy probable. Valorar cirugía.",3]
  ],
  notas:"Es apoyo diagnóstico, no sustituye la exploración ni la imagen. Puntaje de 0 a 10.",
  ref:"Alvarado A. A practical score for the early diagnosis of acute appendicitis. Ann Emerg Med. 1986;15:557-64.",
  pruebas:[
    {v:{migr:0,anor:0,naus:0,sens:0,reb:0,temp:0,leuc:0,izq:0}, r:0},
    {v:{migr:1,anor:0,naus:0,sens:1,reb:1,temp:1,leuc:1,izq:0}, r:7},
    {v:{migr:1,anor:1,naus:1,sens:1,reb:1,temp:1,leuc:1,izq:1}, r:10}
  ]
});

CALC({
  id:"apri",
  nombre:"APRI",
  cat:"Gastroenterología y hepatología",
  tags:["fibrosis hepática","cirrosis","APRI","AST","plaquetas","hepatitis C","no invasivo","Wai"],
  desc:"Índice no invasivo de fibrosis hepática a partir de AST y plaquetas.",
  tipo:"formula",
  campos:[
    {id:"ast",t:"AST (TGO)",tipo:"num",u:"UI/L",min:0,max:10000,paso:1},
    {id:"lsn",t:"Límite superior normal de AST del laboratorio",tipo:"num",u:"UI/L",min:1,max:500,paso:1},
    {id:"plq",t:"Plaquetas",tipo:"num",u:"×10⁹/L",min:1,max:2000,paso:1}
  ],
  calc:function(v){
    return (v.ast/v.lsn)*100/v.plq;
  },
  dec:2,
  unidad:"",
  interp:[
    [0.5,"≤ 0.5: fibrosis significativa poco probable.",0],
    [1.5,"0.5–1.5: zona indeterminada. Complementar con elastografía u otro método.",1],
    [2,"1.5–2: sugiere fibrosis significativa. Referir a hepatología.",2],
    [Infinity,"> 2: sugiere cirrosis. Referir a hepatología.",3]
  ],
  notas:"Los cortes son los de la cohorte original (hepatitis C). Usar el límite superior normal de AST del mismo laboratorio.",
  formula:"APRI = (AST / LSN de AST) × 100 / plaquetas (×10⁹/L)",
  ref:"Wai CT, Greenson JK, Fontana RJ, et al. Hepatology. 2003;38:518-26.",
  pruebas:[
    {v:{ast:80,lsn:40,plq:100}, r:2.0},
    {v:{ast:40,lsn:40,plq:200}, r:0.5},
    {v:{ast:120,lsn:40,plq:120}, r:2.5}
  ]
});

CALC({
  id:"fib-4",
  nombre:"FIB-4",
  cat:"Gastroenterología y hepatología",
  tags:["fibrosis hepática","cirrosis","FIB-4","esteatosis","NAFLD","MASLD","AST","ALT","plaquetas","no invasivo"],
  desc:"Estimación no invasiva de fibrosis hepática avanzada con edad, AST, ALT y plaquetas.",
  tipo:"formula",
  campos:[
    {id:"edad",t:"Edad",tipo:"num",u:"años",min:0,max:120,paso:1},
    {id:"ast",t:"AST (TGO)",tipo:"num",u:"UI/L",min:0,max:10000,paso:1},
    {id:"alt",t:"ALT (TGP)",tipo:"num",u:"UI/L",min:0,max:10000,paso:1},
    {id:"plq",t:"Plaquetas",tipo:"num",u:"×10⁹/L",min:1,max:2000,paso:1}
  ],
  calc:function(v){
    return (v.edad*v.ast)/(v.plq*Math.sqrt(v.alt));
  },
  dec:2,
  unidad:"",
  interp:[
    [1.45,"< 1.45: fibrosis avanzada poco probable.",0],
    [3.25,"1.45–3.25: zona indeterminada. Complementar con elastografía.",1],
    [Infinity,"> 3.25: sugiere fibrosis avanzada. Referir a hepatología.",2]
  ],
  notas:"Cortes de la cohorte original (coinfección VIH/VHC). En mayores de 65 años algunas guías usan un corte más alto (2.0); confirmar con la guía local.",
  formula:"FIB-4 = (edad × AST) / (plaquetas × √ALT)",
  ref:"Sterling RK, Lissen E, Clumeck N, et al. Hepatology. 2006;43:1317-25.",
  pruebas:[
    {v:{edad:50,ast:60,alt:40,plq:200}, r:2.37},
    {v:{edad:30,ast:20,alt:25,plq:300}, r:0.40},
    {v:{edad:70,ast:100,alt:50,plq:100}, r:9.90}
  ]
});

CALC({
  id:"parkland",
  nombre:"Fórmula de Parkland",
  cat:"Cirugía y trauma",
  tags:["quemaduras","reanimación con líquidos","Parkland","Ringer lactato","superficie corporal quemada","shock","volumen"],
  desc:"Reposición de líquidos en quemaduras: volumen total en 24 h y ritmo de infusión.",
  tipo:"formula",
  campos:[
    {id:"peso",t:"Peso",tipo:"num",u:"kg",min:1,max:300,paso:0.1},
    {id:"scq",t:"Superficie corporal quemada",tipo:"num",u:"%SCQ",min:0,max:100,paso:1}
  ],
  calc:function(v){
    var total=4*v.peso*v.scq, mitad=total/2;
    var f=function(n){return String(Math.round(n*10)/10)};
    return {valor:total,extra:[
      ["Primeras 8 h (mitad del total)",f(mitad)+" mL"],
      ["Ritmo de la primera mitad",f(mitad/8)+" mL/h"],
      ["Siguientes 16 h (mitad del total)",f(mitad)+" mL"],
      ["Ritmo de la segunda mitad",f(mitad/16)+" mL/h"]
    ]};
  },
  dec:0,
  unidad:"mL",
  interpFn:function(val,v){
    if(v.scq>=20)return ["Reposición con cristaloide (Ringer lactato) según Parkland: mitad en las primeras 8 h y mitad en las 16 h siguientes. Ajustar a diuresis y respuesta.",2];
    return ["Superficie quemada < 20 %: la fórmula no suele estar indicada en adultos; valorar reposición según el caso.",1];
  },
  notas:"Se cuenta desde la hora de la quemadura; el total es de las primeras 24 h. Ajustar según diuresis y signos de reanimación. En pediatría se requiere ajuste a la edad y al mantenimiento; no usar sin valoración.",
  formula:"Total 24 h = 4 mL × kg × %SCQ; mitad en las primeras 8 h y mitad en las 16 h siguientes.",
  ref:"Baxter CR, Shires T. Physiological response to crystalloid resuscitation of severe burns. Ann N Y Acad Sci. 1968;150:874-94.",
  pruebas:[
    {v:{peso:70,scq:20}, r:5600},
    {v:{peso:80,scq:30}, r:9600},
    {v:{peso:60,scq:45}, r:10800}
  ]
});

CALC({
  id:"indice-choque",
  nombre:"Índice de choque",
  cat:"Cirugía y trauma",
  tags:["shock index","índice de shock","choque","hipovolemia","trauma","hemorragia","FC/TAS","Allgöwer"],
  desc:"Frecuencia cardiaca dividida entre presión sistólica. Alerta de choque o hipovolemia.",
  tipo:"formula",
  campos:[
    {id:"fc",t:"Frecuencia cardiaca",tipo:"num",u:"lpm",min:0,max:250,paso:1},
    {id:"tas",t:"Presión arterial sistólica",tipo:"num",u:"mmHg",min:1,max:300,paso:1}
  ],
  calc:function(v){
    return v.fc/v.tas;
  },
  dec:2,
  unidad:"",
  interpFn:function(val){
    if(val<0.7)return ["Índice < 0.7: normal.",0];
    if(val<1)return ["0.7–0.99: alerta. Vigilar y valorar posible hipovolemia o hemorragia.",2];
    return ["≥ 1.0: choque probable. Reanimación y valorar transfusión y control del sangrado.",3];
  },
  notas:"Útil en trauma y hemorragia. Un índice alto con presión normal también alerta. Medirlo en varias ocasiones tiene más valor que una sola medición.",
  formula:"Índice de choque = FC / TAS",
  ref:"Allgöwer M, Burri C. Schockindex. Dtsch Med Wochenschr. 1967;92:1947-50.",
  pruebas:[
    {v:{fc:80,tas:120}, r:0.67},
    {v:{fc:130,tas:90}, r:1.44},
    {v:{fc:110,tas:100}, r:1.10}
  ]
});

CALC({
  id:"rcri",
  nombre:"Índice de riesgo cardiaco revisado de Lee",
  cat:"Cirugía y trauma",
  tags:["RCRI","Lee","riesgo cardiaco","cirugía no cardiaca","preoperatorio","MACE","evaluación preoperatoria"],
  desc:"Riesgo de complicación cardiaca mayor (MACE) en cirugía no cardiaca.",
  tipo:"puntos",
  campos:[
    {id:"cir",t:"Cirugía de alto riesgo (intraperitoneal, intratorácica o vascular suprainguinal)",tipo:"si"},
    {id:"ic",t:"Antecedente de insuficiencia cardiaca",tipo:"si"},
    {id:"evc",t:"Antecedente de EVC o AIT",tipo:"si"},
    {id:"cardio",t:"Antecedente de cardiopatía isquémica",tipo:"si"},
    {id:"ins",t:"Tratamiento con insulina",tipo:"si"},
    {id:"creat",t:"Creatinina > 2 mg/dL",tipo:"si"}
  ],
  interp:[
    [0,"Clase I (0 factores): riesgo de MACE ≈ 0.4 %.",0],
    [1,"Clase II (1 factor): riesgo de MACE ≈ 0.9 %.",1],
    [2,"Clase III (2 factores): riesgo de MACE ≈ 6.6 %. Valorar estudios cardiacos según el caso.",2],
    [Infinity,"Clase IV (≥ 3 factores): riesgo de MACE ≈ 11 %. Valorar estudios cardiacos y manejo cardiológico.",3]
  ],
  notas:"Los porcentajes son los de la validación original (1999); en estudios posteriores varían. No reemplaza la valoración funcional ni el juicio clínico.",
  ref:"Lee TH, Marcantonio ER, Mangione CM, et al. Circulation. 1999;100:1043-9.",
  pruebas:[
    {v:{cir:0,ic:0,evc:0,cardio:0,ins:0,creat:0}, r:0},
    {v:{cir:1,ic:1,evc:0,cardio:1,ins:0,creat:0}, r:3},
    {v:{cir:0,ic:0,evc:0,cardio:0,ins:1,creat:1}, r:2}
  ]
});

CALC({
  id:"choque-atls",
  nombre:"Clasificación de choque hemorrágico (ATLS)",
  cat:"Cirugía y trauma",
  tags:["choque hemorrágico","ATLS","trauma","clase de choque","hemorragia","transfusión","reanimación","Advanced Trauma Life Support"],
  desc:"Clase de choque hemorrágico (I a IV) según pérdida estimada y signos vitales.",
  tipo:"puntos",
  campos:[
    {id:"perdida",t:"Pérdida sanguínea estimada",tipo:"opc",op:[["< 15 % (< 750 mL)",1],["15–30 % (750–1500 mL)",2],["30–40 % (1500–2000 mL)",3],["> 40 % (> 2000 mL)",4]]},
    {id:"fc",t:"Frecuencia cardiaca",tipo:"num",u:"lpm",min:0,max:250,paso:1,opcional:true},
    {id:"tas",t:"Presión arterial sistólica",tipo:"num",u:"mmHg",min:0,max:300,paso:1,opcional:true},
    {id:"diur",t:"Gasto urinario",tipo:"num",u:"mL/h",min:0,max:500,paso:1,opcional:true}
  ],
  interpFn:function(val,v){
    var sc=1,tx=[
      "Clase I (< 15 %): generalmente sin reposición de volumen; vigilar.",
      "Clase II (15–30 %): cristaloide y vigilar la respuesta; valorar sangre si no responde.",
      "Clase III (30–40 %): transfusión de hemoderivados con cristaloide; control quirúrgico del sangrado.",
      "Clase IV (> 40 %): transfusión masiva y control inmediato del sangrado."
    ];
    if(!isNaN(v.fc))sc=Math.max(sc,v.fc>140?4:v.fc>120?3:v.fc>100?2:1);
    if(!isNaN(v.tas))sc=Math.max(sc,v.tas<70?4:v.tas<90?3:1);
    if(!isNaN(v.diur))sc=Math.max(sc,v.diur<5?4:v.diur<20?3:v.diur<=30?2:1);
    var c=Math.min(Math.max(val,1),4), fin=Math.max(c,sc);
    var txt=tx[fin-1];
    if(sc!==c&&(!isNaN(v.fc)||!isNaN(v.tas)||!isNaN(v.diur)))txt+=" Los signos vitales sugieren clase "+sc+"; se toma la clase mayor.";
    return [txt,fin-1];
  },
  notas:"La clase se toma de la pérdida estimada y se ajusta con FC, TA y gasto urinario (la clase mayor). Los signos tardíos (TA) indican pérdida grave. Es orientativo: no sustituye el juicio clínico ni la reevaluación seriada.",
  ref:"American College of Surgeons Committee on Trauma. Advanced Trauma Life Support (ATLS): Student Course Manual. 10.ª ed. Chicago: ACS; 2018.",
  pruebas:[
    {v:{perdida:0,fc:80,tas:120,diur:40}, r:1},
    {v:{perdida:2,fc:125,tas:85,diur:10}, r:3},
    {v:{perdida:1,fc:110,tas:115,diur:25}, r:2},
    {v:{perdida:3,fc:150}, r:4}
  ]
});

/* Calculadoras de Nefrología y electrolitos, Endocrinología y General. Formato: tools-calc/ESQUEMA.md */

CALC({
  id:"cockcroft-gault",
  nombre:"Cockcroft-Gault (depuración de creatinina)",
  cat:"Nefrología y electrolitos",
  tags:["depuración de creatinina","aclaramiento de creatinina","función renal","ajuste de dosis","Cockcroft-Gault","creatinine clearance","CrCl"],
  desc:"Estima el aclaramiento de creatinina para ajustar fármacos renales.",
  tipo:"formula",
  campos:[
    {id:"edad", t:"Edad", tipo:"num", u:"años", min:1, max:120, paso:1},
    {id:"peso", t:"Peso actual", tipo:"num", u:"kg", min:1, max:300, paso:0.1},
    {id:"cr",   t:"Creatinina sérica", tipo:"num", u:"mg/dL", min:0.1, max:30, paso:0.1,
       unidades:[["mg/dL",1],["µmol/L",1/88.4]]},
    {id:"sexo", t:"Sexo", tipo:"opc", op:[["Hombre",0],["Mujer",1]]}
  ],
  calc:v=>((140-v.edad)*v.peso)/(72*v.cr)*(v.sexo===1?0.85:1),
  dec:1,
  unidad:"mL/min",
  interpFn:(valor)=>valor<30?["Menor de 30 mL/min: ajustar dosis de muchos fármacos renales; revisa la ficha del fármaco",2]
    :valor<60?["30–59 mL/min: ajustar dosis según el fármaco",1]
    :["60 mL/min o más: en general no requiere ajuste",0],
  notas:"Usa peso real solo si no hay obesidad; en obesidad o extremos de peso y edad la estimación es poco confiable. Para la función renal en ERC prefiere CKD-EPI.",
  formula:"CrCl = (140 − edad) × peso / (72 × Cr) × 0.85 si es mujer",
  ref:"Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31-41.",
  pruebas:[
    {v:{edad:60,peso:70,cr:1.0,sexo:0}, r:77.7778},
    {v:{edad:50,peso:60,cr:1.2,sexo:1}, r:53.125},
    {v:{edad:75,peso:80,cr:2.0,sexo:0}, r:36.1111}
  ]
});

CALC({
  id:"ckd-epi",
  nombre:"CKD-EPI 2021 (TFG sin raza)",
  cat:"Nefrología y electrolitos",
  tags:["tasa de filtrado glomerular","TFG","eGFR","enfermedad renal crónica","ERC","estadios G1–G5","CKD-EPI 2021"],
  desc:"Estima la tasa de filtrado glomerular con creatinina sérica, sin factor racial.",
  tipo:"formula",
  campos:[
    {id:"edad", t:"Edad", tipo:"num", u:"años", min:18, max:120, paso:1},
    {id:"sexo", t:"Sexo", tipo:"opc", op:[["Hombre",0],["Mujer",1]]},
    {id:"cr",   t:"Creatinina sérica", tipo:"num", u:"mg/dL", min:0.1, max:30, paso:0.01,
       unidades:[["mg/dL",1],["µmol/L",1/88.4]]}
  ],
  calc:v=>{
    var f=v.sexo===1,k=f?0.7:0.9,a=f?-0.241:-0.302;
    return 142*Math.pow(Math.min(v.cr/k,1),a)*Math.pow(Math.max(v.cr/k,1),-1.2)*Math.pow(0.9938,v.edad)*(f?1.012:1);
  },
  dec:1,
  unidad:"mL/min/1.73 m²",
  interpFn:(valor)=>valor<15?["G5 (menor de 15): falla renal; valorar terapia de reemplazo y referir a nefrología",3]
    :valor<30?["G4 (15–29): ERC grave; referir a nefrología",3]
    :valor<45?["G3b (30–44): ERC moderada a grave",2]
    :valor<60?["G3a (45–59): ERC leve a moderada",1]
    :valor<90?["G2 (60–89): filtrado casi normal; la ERC requiere además marcadores de daño renal",1]
    :["G1 (90 o más): filtrado normal; sin marcadores de daño no hay ERC",0],
  notas:"Para diagnosticar ERC se necesitan más de 3 meses de alteración (filtrado o marcadores de daño). Con cambios agudos de creatinina no es válida.",
  formula:"TFG = 142 × mín(Scr/κ,1)^α × máx(Scr/κ,1)^−1.200 × 0.9938^edad × 1.012 si mujer; κ 0.7 (M) / 0.9 (H); α −0.241 (M) / −0.302 (H)",
  ref:"Inker LA, Eneanya ND, Coresh J, et al. New creatinine- and cystatin C-based equations to estimate GFR without race. N Engl J Med. 2021;385(19):1737-1749.",
  pruebas:[
    {v:{edad:60,sexo:0,cr:1.0}, r:86.1626},
    {v:{edad:50,sexo:1,cr:1.2}, r:55.1466},
    {v:{edad:75,sexo:0,cr:2.0}, r:34.1639},
    {v:{edad:70,sexo:1,cr:0.6}, r:96.5012}
  ]
});

CALC({
  id:"fena",
  nombre:"Fracción excretada de sodio (FENa)",
  cat:"Nefrología y electrolitos",
  tags:["fracción excretada de sodio","FENa","lesión renal aguda","prerrenal","necrosis tubular","sodio urinario","fractional excretion of sodium"],
  desc:"Distingue causa prerrenal de necrosis tubular en la lesión renal aguda.",
  tipo:"formula",
  campos:[
    {id:"naU", t:"Sodio urinario", tipo:"num", u:"mEq/L", min:1, max:300, paso:1},
    {id:"naS", t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"crU", t:"Creatinina urinaria", tipo:"num", u:"mg/dL", min:1, max:1000, paso:1},
    {id:"crS", t:"Creatinina sérica", tipo:"num", u:"mg/dL", min:0.1, max:30, paso:0.1}
  ],
  calc:v=>(v.naU*v.crS)/(v.naS*v.crU)*100,
  dec:2,
  unidad:"%",
  interp:[
    [1,"Menor de 1 %: sugiere causa prerrenal (hipovolemia, bajo gasto)",0],
    [2,"1–2 %: zona intermedia, correlaciona con el cuadro clínico",1],
    [Infinity,"Mayor de 2 %: sugiere necrosis tubular aguda u otra causa intrínseca",2]
  ],
  notas:"No es válida con diuréticos (puede dar falsos altos): usa la fracción excretada de urea. Tampoco en insuficiencia renal crónica basal.",
  formula:"FENa = (Na urinario × Cr sérica) / (Na sérico × Cr urinaria) × 100",
  ref:"Espinel CH. The FENa test. Use in the differential diagnosis of acute renal failure. JAMA. 1976;236(6):579-581.",
  pruebas:[
    {v:{naU:20,naS:140,crU:70,crS:1}, r:0.2041},
    {v:{naU:60,naS:135,crU:50,crS:2}, r:1.7778},
    {v:{naU:40,naS:130,crU:30,crS:3}, r:3.0769}
  ]
});

CALC({
  id:"feurea",
  nombre:"Fracción excretada de urea (FEUrea)",
  cat:"Nefrología y electrolitos",
  tags:["fracción excretada de urea","FEUrea","lesión renal aguda","diuréticos","fractional excretion of urea"],
  desc:"Distingue causa prerrenal de necrosis tubular, válida también con diuréticos.",
  tipo:"formula",
  campos:[
    {id:"ureaU", t:"Urea urinaria", tipo:"num", u:"mg/dL", min:1, max:2000, paso:1},
    {id:"crU",   t:"Creatinina urinaria", tipo:"num", u:"mg/dL", min:1, max:1000, paso:1},
    {id:"ureaS", t:"Urea sérica", tipo:"num", u:"mg/dL", min:1, max:500, paso:1},
    {id:"crS",   t:"Creatinina sérica", tipo:"num", u:"mg/dL", min:0.1, max:30, paso:0.1}
  ],
  calc:v=>(v.ureaU*v.crS)/(v.ureaS*v.crU)*100,
  dec:1,
  unidad:"%",
  interpFn:(valor)=>valor<35?["Menor de 35 %: sugiere causa prerrenal",0]
    :valor<=50?["35–50 %: zona intermedia, correlaciona con el cuadro clínico",1]
    :["Mayor de 50 %: sugiere necrosis tubular aguda",2],
  notas:"Útil cuando se usan diuréticos, en los que la FENa no es confiable. Los cortes son orientativos; confirma con la clínica.",
  formula:"FEUrea = (urea urinaria × Cr sérica) / (urea sérica × Cr urinaria) × 100",
  ref:"Carvounis CP, Nisar S, Guro-Razuman S. Significance of the fractional excretion of urea in the differential diagnosis of acute renal failure. Kidney Int. 2002;62(6):2223-2229.",
  pruebas:[
    {v:{ureaU:300,crU:100,ureaS:40,crS:1}, r:7.5},
    {v:{ureaU:500,crU:50,ureaS:60,crS:1.2}, r:20.0},
    {v:{ureaU:400,crU:40,ureaS:40,crS:1}, r:25.0}
  ]
});

CALC({
  id:"brecha-anionica",
  nombre:"Brecha aniónica",
  cat:"Nefrología y electrolitos",
  tags:["brecha aniónica","anion gap","acidosis metabólica","albúmina","acidosis de brecha alta"],
  desc:"Na − (Cl + HCO₃); con albúmina muestra también la brecha corregida.",
  tipo:"formula",
  campos:[
    {id:"na",  t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"cl",  t:"Cloro sérico", tipo:"num", u:"mEq/L", min:60, max:150, paso:1},
    {id:"hco3",t:"Bicarbonato (HCO₃)", tipo:"num", u:"mEq/L", min:1, max:60, paso:1},
    {id:"alb", t:"Albúmina sérica", tipo:"num", u:"g/dL", min:0.5, max:7, paso:0.1, opcional:true}
  ],
  calc:v=>{
    var ba=v.na-(v.cl+v.hco3);
    if(!isNaN(v.alb))return {valor:ba,extra:[["Brecha corregida por albúmina",(ba+2.5*(4-v.alb)).toFixed(1)+" mEq/L"]]};
    return ba;
  },
  dec:1,
  unidad:"mEq/L",
  interp:[
    [12,"Brecha normal (aprox. 8–12 mEq/L; el rango depende del laboratorio)",0],
    [Infinity,"Brecha aumentada: acidosis de brecha alta; busca la causa (cetoacidosis, acidosis láctica, uremia, tóxicos) y calcula el delta ratio",2]
  ],
  notas:"El rango normal varía según el laboratorio y si se incluye el potasio. La albúmina baja enmascara una brecha elevada: por eso se corrige.",
  formula:"BA = Na − (Cl + HCO₃); BA corregida = BA + 2.5 × (4 − albúmina)",
  ref:"Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol. 2007;2(1):162-174.",
  pruebas:[
    {v:{na:140,cl:104,hco3:24}, r:12},
    {v:{na:138,cl:98,hco3:14}, r:26},
    {v:{na:140,cl:100,hco3:18,alb:2}, r:22}
  ]
});

CALC({
  id:"delta-ratio",
  nombre:"Delta gap / delta ratio",
  cat:"Nefrología y electrolitos",
  tags:["delta ratio","delta gap","acidosis mixta","acidosis hiperclorémica","brecha aniónica","delta-delta"],
  desc:"Clasifica la acidosis de brecha alta: ¿pura, mixta o con alcalosis concomitante?",
  tipo:"formula",
  campos:[
    {id:"na",  t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"cl",  t:"Cloro sérico", tipo:"num", u:"mEq/L", min:60, max:150, paso:1},
    {id:"hco3",t:"Bicarbonato (HCO₃)", tipo:"num", u:"mEq/L", min:1, max:23.9, paso:0.1}
  ],
  calc:v=>{
    var ba=v.na-(v.cl+v.hco3);
    return (ba-12)/(24-v.hco3);
  },
  dec:2,
  unidad:"",
  interpFn:(valor)=>valor<0.4?["Menor de 0.4: acidosis hiperclorémica (brecha normal) predominante; busca pérdidas de bicarbonato",1]
    :valor<=0.8?["0.4–0.8: combinación de acidosis de brecha alta y de brecha normal",2]
    :valor<=2?["0.8–2: acidosis de brecha alta pura",2]
    :["Mayor de 2: acidosis de brecha alta con alcalosis metabólica concomitante o acidosis respiratoria crónica compensada previa",2],
  notas:"La brecha normal se toma como 12 y el HCO₃ normal como 24 mEq/L. No es interpretable si la brecha aniónica es normal.",
  formula:"Delta ratio = (BA − 12) / (24 − HCO₃)",
  ref:"Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol. 2007;2(1):162-174.",
  pruebas:[
    {v:{na:140,cl:104,hco3:12}, r:1.00},
    {v:{na:140,cl:107,hco3:18}, r:0.50},
    {v:{na:140,cl:80,hco3:20}, r:7.00}
  ]
});

CALC({
  id:"osmolaridad",
  nombre:"Osmolaridad sérica calculada",
  cat:"Nefrología y electrolitos",
  tags:["osmolaridad","osmolalidad","brecha osmolar","osmolar gap","hiponatremia","alcoholes tóxicos","serum osmolality"],
  desc:"2·Na + glucosa/18 + BUN/2.8; con osmolaridad medida muestra la brecha osmolar.",
  tipo:"formula",
  campos:[
    {id:"na",  t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"glu", t:"Glucosa sérica", tipo:"num", u:"mg/dL", min:20, max:1500, paso:1},
    {id:"bun", t:"Nitrógeno ureico (BUN)", tipo:"num", u:"mg/dL", min:1, max:300, paso:1},
    {id:"osmMed", t:"Osmolaridad medida", tipo:"num", u:"mOsm/kg", min:150, max:450, paso:1, opcional:true}
  ],
  calc:v=>{
    var c=2*v.na+v.glu/18+v.bun/2.8;
    if(!isNaN(v.osmMed)){
      var br=v.osmMed-c;
      return {valor:c,extra:[["Brecha osmolar (medida − calculada)",br.toFixed(1)+" mOsm/kg"],
        ["Interpretación de la brecha",br>10?"Elevada (mayor de 10): considera alcoholes tóxicos u otro osmol no medido":"Normal (10 o menos)"]]};
    }
    return c;
  },
  dec:1,
  unidad:"mOsm/kg",
  interpFn:(valor)=>valor<275?["Hipoosmolar (menor de 275 mOsm/kg): típico de hiponatremia hipoosmolar",1]
    :valor<=295?["Normal (275–295 mOsm/kg)",0]
    :["Hiperosmolar (mayor de 295 mOsm/kg): hiperglucemia, deshidratación, intoxicación o uremia",2],
  notas:"La brecha osmolar mayor de 10 mOsm/kg es el punto de corte clásico para tóxicos (metanol, etilenglicol, etc.). Con osmolaridad medida, la brecha se calcula en el resultado.",
  formula:"Osm = 2·Na + glucosa/18 + BUN/2.8; brecha osmolar = osmolaridad medida − calculada",
  ref:"Kraut JA, Kurtz I. Toxic alcohol ingestions: clinical features, diagnosis, and management. Clin J Am Soc Nephrol. 2008;3(1):208-225.",
  pruebas:[
    {v:{na:140,glu:90,bun:14}, r:290},
    {v:{na:150,glu:180,bun:56}, r:330},
    {v:{na:120,glu:90,bun:5.6}, r:247}
  ]
});

CALC({
  id:"calcio-corregido",
  nombre:"Calcio corregido por albúmina",
  cat:"Nefrología y electrolitos",
  tags:["calcio corregido","hipocalcemia","hipercalcemia","albúmina","corrected calcium"],
  desc:"Ajusta el calcio total por la albúmina sérica (referencia albúmina 4 g/dL).",
  tipo:"formula",
  campos:[
    {id:"ca",  t:"Calcio sérico total", tipo:"num", u:"mg/dL", min:2, max:20, paso:0.1},
    {id:"alb", t:"Albúmina sérica", tipo:"num", u:"g/dL", min:0.5, max:7, paso:0.1}
  ],
  calc:v=>v.ca+0.8*(4-v.alb),
  dec:1,
  unidad:"mg/dL",
  interpFn:(valor)=>valor<8.5?["Hipocalcemia (menor de 8.5 mg/dL): revisa PTH, vitamina D, magnesio y fósforo",2]
    :valor<=10.5?["Calcio normal (aprox. 8.5–10.5 mg/dL; el rango depende del laboratorio)",0]
    :["Hipercalcemia (mayor de 10.5 mg/dL): revisa PTH, malignidad y medicamentos",2],
  notas:"La corrección de Payne no es exacta en pacientes críticos o con alcalosis; en esos casos conviene el calcio ionizado.",
  formula:"Ca corregido = Ca total + 0.8 × (4 − albúmina)",
  ref:"Payne RB, Little AJ, Williams RB, Milner JR. Interpretation of serum calcium in patients with abnormal serum proteins. Br Med J. 1973;4(5893):643-646.",
  pruebas:[
    {v:{ca:7.0,alb:2.0}, r:8.6},
    {v:{ca:9.0,alb:4.0}, r:9.0},
    {v:{ca:8.0,alb:3.0}, r:8.8}
  ]
});

CALC({
  id:"sodio-corregido",
  nombre:"Sodio corregido por hiperglucemia",
  cat:"Nefrología y electrolitos",
  tags:["sodio corregido","hiponatremia","hiperglucemia","pseudohiponatremia","Katz","Hillier","corrected sodium"],
  desc:"Estima el sodio que tendría con glucosa normal (fórmula de Katz; Hillier en extra).",
  tipo:"formula",
  campos:[
    {id:"na",  t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"glu", t:"Glucosa sérica", tipo:"num", u:"mg/dL", min:20, max:1500, paso:1}
  ],
  calc:v=>({
    valor:v.na+0.016*(v.glu-100),
    extra:[["Fórmula de Hillier (factor 2.4)",(v.na+0.024*(v.glu-100)).toFixed(1)+" mEq/L"]]
  }),
  dec:1,
  unidad:"mEq/L",
  interpFn:(valor)=>valor<135?["Hiponatremia (menor de 135 mEq/L) tras corregir por glucosa: buscar causa",2]
    :valor<=145?["Sodio normal (135–145 mEq/L)",0]
    :["Hipernatremia (mayor de 145 mEq/L)",2],
  notas:"Factor de Katz 1.6 por cada 100 mg/dL de glucosa por arriba de 100 (principal); Hillier 2.4 se muestra como alternativa.",
  formula:"Na corregido (Katz) = Na + 0.016 × (glucosa − 100); Hillier: Na + 0.024 × (glucosa − 100)",
  ref:"Katz MA. Hyperglycemia-induced hyponatremia: calculation of expected serum sodium depression. N Engl J Med. 1973;289(16):843-844. Hillier TA, Abbott RD, Barrett EJ. Hyponatremia: evaluating the correction factor for hyperglycemia. Am J Med. 1999;106(4):399-403.",
  pruebas:[
    {v:{na:130,glu:400}, r:134.8},
    {v:{na:138,glu:100}, r:138},
    {v:{na:128,glu:600}, r:136}
  ]
});

CALC({
  id:"deficit-agua",
  nombre:"Déficit de agua libre",
  cat:"Nefrología y electrolitos",
  tags:["déficit de agua libre","hipernatremia","agua corporal total","free water deficit","ACT"],
  desc:"Litros de agua libre que faltan para corregir una hipernatremia.",
  tipo:"formula",
  campos:[
    {id:"peso", t:"Peso", tipo:"num", u:"kg", min:1, max:300, paso:0.1},
    {id:"grupo", t:"Sexo y edad (fracción de agua corporal)", tipo:"opc", op:[
      ["Hombre adulto (ACT 0.6)",0],["Mujer adulta (ACT 0.5)",1],["Hombre ≥ 65 años (ACT 0.5)",2],
      ["Mujer ≥ 65 años (ACT 0.45)",3],["Niño (ACT 0.6)",4]]},
    {id:"na", t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1}
  ],
  calc:v=>{
    var act=[0.6,0.5,0.5,0.45,0.6][v.grupo];
    return act*v.peso*(v.na/140-1);
  },
  dec:1,
  unidad:"L",
  interpFn:(valor)=>valor<=0
    ?["Sin déficit (sodio de 140 o menos). Un valor negativo indica exceso relativo de agua libre",0]
    :["Déficit de agua libre estimado: repón con cuidado; la velocidad depende de la cronicidad y del riesgo de corrección excesiva",1],
  notas:"Estimación para la hipernatremia; la reposición (oral o IV) y su velocidad deben individualizarse. Revisa el sodio tras cada corrección.",
  formula:"Déficit = ACT × peso × (Na/140 − 1); ACT: 0.6 hombre adulto, 0.5 mujer adulta y hombre mayor, 0.45 mujer mayor, 0.6 niño",
  ref:"Adrogué HJ, Madias NE. Hyponatremia. N Engl J Med. 2000;342(21):1581-1589.",
  pruebas:[
    {v:{peso:70,grupo:0,na:160}, r:6.0},
    {v:{peso:60,grupo:1,na:150}, r:2.1429},
    {v:{peso:50,grupo:3,na:148}, r:1.2857}
  ]
});

CALC({
  id:"adrogue-madias",
  nombre:"Fórmula de Adrogué-Madias",
  cat:"Nefrología y electrolitos",
  tags:["Adrogué-Madias","hiponatremia","soluciones IV","cambio de sodio","suero salino","Hartmann","corrección de sodio"],
  desc:"Cambio esperado del sodio sérico por cada litro de la solución elegida.",
  tipo:"formula",
  campos:[
    {id:"peso", t:"Peso", tipo:"num", u:"kg", min:1, max:300, paso:0.1},
    {id:"grupo", t:"Sexo y edad (fracción de agua corporal)", tipo:"opc", op:[
      ["Hombre adulto (ACT 0.6)",0],["Mujer adulta (ACT 0.5)",1],["Hombre ≥ 65 años (ACT 0.5)",2],
      ["Mujer ≥ 65 años (ACT 0.45)",3],["Niño (ACT 0.6)",4]]},
    {id:"na", t:"Sodio sérico", tipo:"num", u:"mEq/L", min:90, max:200, paso:1},
    {id:"sol", t:"Solución", tipo:"opc", op:[
      ["Solución salina 0.9 % (Na 154)",0],["Solución salina 3 % (Na 513)",1],
      ["Solución salina 0.45 % (Na 77)",2],["Hartmann (Na 130, K 4)",3],["Glucosada 5 % (Na 0)",4]]}
  ],
  calc:v=>{
    var act=[0.6,0.5,0.5,0.45,0.6][v.grupo]*v.peso;
    var s=[[154,0],[513,0],[77,0],[130,4],[0,0]][v.sol];
    return (s[0]+s[1]-v.na)/(act+1);
  },
  dec:2,
  unidad:"mEq/L por L",
  interpFn:(valor)=>valor>8
    ?["Sube más de 8 mEq/L por litro: riesgo de corrección excesiva. Limita la velocidad (límite típico de 8–10 mEq/L en 24 h)",3]
    :valor>0
    ?["Eleva el sodio sérico: suma el total en 24 h y compáralo con el límite de corrección",1]
    :["No eleva el sodio sérico (igual o baja)",0],
  notas:"Estima el cambio para 1 L de solución; multiplica por los litros previstos en 24 h. El agua corporal total se calcula como fracción × peso.",
  formula:"ΔNa = (Na inf + K inf − Na sérico) / (ACT + 1)",
  ref:"Adrogué HJ, Madias NE. Hyponatremia. N Engl J Med. 2000;342(21):1581-1589.",
  pruebas:[
    {v:{peso:70,grupo:0,na:140,sol:0}, r:0.3256},
    {v:{peso:70,grupo:0,na:140,sol:3}, r:-0.1395},
    {v:{peso:60,grupo:1,na:120,sol:1}, r:12.6774}
  ]
});

CALC({
  id:"homa-ir",
  nombre:"HOMA-IR",
  cat:"Endocrinología",
  tags:["resistencia a la insulina","HOMA-IR","insulina en ayunas","glucosa en ayunas","insulin resistance","homeostasis model assessment"],
  desc:"Resistencia a la insulina a partir de glucosa e insulina en ayunas.",
  tipo:"formula",
  campos:[
    {id:"glu", t:"Glucosa en ayunas", tipo:"num", u:"mg/dL", min:30, max:600, paso:1},
    {id:"ins", t:"Insulina en ayunas", tipo:"num", u:"µU/mL", min:0.5, max:300, paso:0.1}
  ],
  calc:v=>v.glu*v.ins/405,
  dec:2,
  unidad:"",
  interp:[
    [2.5,"Sin resistencia a la insulina (punto de corte orientativo de 2.5; varía según población y método)",0],
    [Infinity,"Probable resistencia a la insulina: correlaciona con obesidad, acantosis o síndrome metabólico",2]
  ],
  notas:"El punto de corte de HOMA-IR no es universal: depende de la población. Se usa en ayunas y no reemplaza la clínica.",
  formula:"HOMA-IR = glucosa (mg/dL) × insulina (µU/mL) / 405",
  ref:"Matthews DR, Hosker JP, Rudenski AS, et al. Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man. Diabetologia. 1985;28(7):412-419.",
  pruebas:[
    {v:{glu:90,ins:10}, r:2.2222},
    {v:{glu:200,ins:25}, r:12.3457}
  ]
});

CALC({
  id:"winter",
  nombre:"Fórmula de Winter",
  cat:"Endocrinología",
  tags:["Winter","acidosis metabólica","compensación respiratoria","PaCO₂ esperada","gasometría","acid-base"],
  desc:"PaCO₂ esperada en la acidosis metabólica; revela acidosis o alcalosis respiratoria agregada.",
  tipo:"formula",
  campos:[
    {id:"hco3", t:"Bicarbonato (HCO₃)", tipo:"num", u:"mEq/L", min:1, max:60, paso:0.1},
    {id:"paco2", t:"PaCO₂ medida", tipo:"num", u:"mmHg", min:5, max:150, paso:1, opcional:true}
  ],
  calc:v=>({
    valor:1.5*v.hco3+8,
    extra:[["Rango esperado (±2)",(1.5*v.hco3+6).toFixed(1)+" a "+(1.5*v.hco3+10).toFixed(1)+" mmHg"]]
  }),
  dec:1,
  unidad:"mmHg",
  interpFn:(valor,v)=>{
    if(isNaN(v.paco2))return ["Mide la PaCO₂ para comprobar si hay acidosis o alcalosis respiratoria agregada",0];
    if(v.paco2>valor+2)return ["PaCO₂ por arriba del rango esperado: acidosis respiratoria agregada",2];
    if(v.paco2<valor-2)return ["PaCO₂ por abajo del rango esperado: alcalosis respiratoria agregada",2];
    return ["PaCO₂ dentro del rango esperado: compensación respiratoria adecuada",0];
  },
  notas:"Solo aplica a la acidosis metabólica primaria. Para la compensación de otros trastornos usa sus propias fórmulas.",
  formula:"PaCO₂ esperada = 1.5 × HCO₃ + 8 (± 2)",
  ref:"Adrogué HJ, Madias NE. Management of life-threatening acid-base disorders. N Engl J Med. 1998;338(1):26-34.",
  pruebas:[
    {v:{hco3:12}, r:26},
    {v:{hco3:20}, r:38},
    {v:{hco3:15}, r:30.5}
  ]
});

CALC({
  id:"imc",
  nombre:"Índice de masa corporal (IMC)",
  cat:"General",
  tags:["IMC","índice de masa corporal","obesidad","sobrepeso","bajo peso","OMS","body mass index","BMI"],
  desc:"Peso entre talla al cuadrado, con la clasificación de la OMS para adultos.",
  tipo:"formula",
  campos:[
    {id:"peso", t:"Peso", tipo:"num", u:"kg", min:1, max:300, paso:0.1},
    {id:"talla", t:"Talla", tipo:"num", u:"m", min:0.5, max:2.5, paso:0.01, unidades:[["m",1],["cm",0.01]]}
  ],
  calc:v=>v.peso/(v.talla*v.talla),
  dec:1,
  unidad:"kg/m²",
  interpFn:(valor)=>valor<18.5?["Bajo peso (menor de 18.5)",1]
    :valor<25?["Peso normal (18.5–24.9)",0]
    :valor<30?["Sobrepeso (25–29.9)",1]
    :valor<35?["Obesidad grado I (30–34.9)",2]
    :valor<40?["Obesidad grado II (35–39.9)",2]
    :["Obesidad grado III (40 o más)",3],
  notas:"Clasificación de la OMS para adultos. No distingue masa muscular de grasa; en embarazo, edad avanzada o atletas interpreta con cautela.",
  formula:"IMC = peso (kg) / talla² (m²)",
  ref:"World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894. Geneva: WHO; 2000.",
  pruebas:[
    {v:{peso:70,talla:1.75}, r:22.8571},
    {v:{peso:100,talla:1.60}, r:39.0625},
    {v:{peso:50,talla:1.60}, r:19.5313}
  ]
});

CALC({
  id:"sc-mosteller",
  nombre:"Superficie corporal (Mosteller)",
  cat:"General",
  tags:["superficie corporal","BSA","Mosteller","dosis por superficie","índice cardiaco","body surface area"],
  desc:"Superficie corporal a partir de talla y peso.",
  tipo:"formula",
  campos:[
    {id:"talla", t:"Talla", tipo:"num", u:"cm", min:50, max:250, paso:1},
    {id:"peso", t:"Peso", tipo:"num", u:"kg", min:1, max:300, paso:0.1}
  ],
  calc:v=>Math.sqrt(v.talla*v.peso/3600),
  dec:2,
  unidad:"m²",
  interp:[[Infinity,"Úsala para dosificar fármacos por superficie corporal y para índices cardiacos (IC = GC / SC)",0]],
  notas:"Fórmula de Mosteller, simple y muy usada. Para dosis de quimioterapia confirma la fórmula que pida el protocolo.",
  formula:"SC (m²) = √(talla (cm) × peso (kg) / 3600)",
  ref:"Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317(17):1098.",
  pruebas:[
    {v:{talla:170,peso:70}, r:1.8181},
    {v:{talla:180,peso:90}, r:2.1213},
    {v:{talla:160,peso:55}, r:1.5635}
  ]
});

CALC({
  id:"peso-ideal",
  nombre:"Peso ideal (Devine) y peso ajustado",
  cat:"General",
  tags:["peso ideal","Devine","peso ajustado","dosis","peso corporal ideal","adjusted body weight","ideal body weight"],
  desc:"Peso ideal según talla y sexo; con peso real muestra el peso ajustado.",
  tipo:"formula",
  campos:[
    {id:"talla", t:"Talla", tipo:"num", u:"cm", min:100, max:230, paso:1},
    {id:"sexo", t:"Sexo", tipo:"opc", op:[["Hombre",0],["Mujer",1]]},
    {id:"peso", t:"Peso real", tipo:"num", u:"kg", min:1, max:300, paso:0.1, opcional:true}
  ],
  calc:v=>{
    var pulg=v.talla/2.54;
    var pi=(v.sexo===1?45.5:50)+2.3*(pulg-60);
    if(!isNaN(v.peso)){
      var pa=pi+0.4*(v.peso-pi);
      return {valor:pi,extra:[["Peso ajustado (PI + 0.4 × (peso real − PI))",pa.toFixed(1)+" kg"]]};
    }
    return pi;
  },
  dec:1,
  unidad:"kg",
  interp:[[Infinity,"Peso para calcular dosis de fármacos. Si el peso real supera mucho al ideal, la ficha del fármaco puede pedir el peso ajustado",0]],
  notas:"Fórmula de Devine (talla en pulgadas). El peso ajustado se usa cuando el peso real excede mucho al ideal; el criterio depende del fármaco.",
  formula:"Hombre: PI = 50 + 2.3 × (pulgadas − 60); mujer: PI = 45.5 + 2.3 × (pulgadas − 60); peso ajustado = PI + 0.4 × (peso real − PI)",
  ref:"Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650-655.",
  pruebas:[
    {v:{talla:175,sexo:0}, r:70.4646},
    {v:{talla:160,sexo:1}, r:52.3819},
    {v:{talla:170,sexo:0}, r:65.9365}
  ]
});

CALC({
  id:"ldl-friedewald",
  nombre:"Colesterol LDL (Friedewald)",
  cat:"General",
  tags:["LDL","colesterol LDL","Friedewald","triglicéridos","lípidos","dislipidemia","LDL cholesterol"],
  desc:"LDL calculado = colesterol total − HDL − triglicéridos/5.",
  tipo:"formula",
  campos:[
    {id:"ct", t:"Colesterol total", tipo:"num", u:"mg/dL", min:50, max:500, paso:1},
    {id:"hdl", t:"Colesterol HDL", tipo:"num", u:"mg/dL", min:10, max:150, paso:1},
    {id:"tg", t:"Triglicéridos", tipo:"num", u:"mg/dL", min:20, max:2000, paso:1}
  ],
  calc:v=>v.ct-v.hdl-v.tg/5,
  dec:1,
  unidad:"mg/dL",
  interpFn:(valor,v)=>{
    if(v.tg>=400)return ["No válido con triglicéridos de 400 mg/dL o más: usa LDL directo u otra fórmula",2];
    if(valor<100)return ["Óptimo (menor de 100 mg/dL)",0];
    if(valor<130)return ["Cerca del óptimo o por arriba del óptimo (100–129)",1];
    if(valor<160)return ["Límite alto (130–159)",1];
    if(valor<190)return ["Alto (160–189)",2];
    return ["Muy alto (190 o más)",3];
  },
  notas:"Categorías del ATP III. La fórmula de Friedewald no es válida con triglicéridos de 400 mg/dL o más, y pierde precisión con TG mayores de 200 mg/dL.",
  formula:"LDL = colesterol total − HDL − triglicéridos / 5",
  ref:"Friedewald WT, Levy RI, Fredrickson DS. Estimation of the concentration of low-density lipoprotein cholesterol in plasma, without use of the preparative ultracentrifuge. Clin Chem. 1972;18(6):499-502.",
  pruebas:[
    {v:{ct:200,hdl:50,tg:150}, r:120},
    {v:{ct:240,hdl:40,tg:250}, r:150},
    {v:{ct:200,hdl:50,tg:151}, r:119.8},
    {v:{ct:180,hdl:45,tg:400}, r:55}
  ]
});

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

var ARTE={};var CUERPO="";
// Arte de especialidades (lote A): Cardiología, Neumología, Gastro y hepatología, Nefrología y electrolitos,
// Neurología, Urgencias y terapia intensiva, Obstetricia y ginecología. Ver LEEME.md.
// Banners: usan var(--a), var(--a2), var(--s) y blanco. Patrones: solo stroke/fill #000, tile 140x140.

ARTE["Cardiología"]={
  color:"#b8432f",
  tinta:"#6b2418",
  suave:"#f9ebe7",
  lema:"Corazón y circulación",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="0.6"><path d="M0 0V140M20 0V140M40 0V140M60 0V140M80 0V140M100 0V140M120 0V140M140 0V140M0 0H140M0 20H140M0 40H140M0 60H140M0 80H140M0 100H140M0 120H140M0 140H140"/></g><g stroke="#000" fill="none" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"><path d="M10 34H24L27 26L31 42L34 34H48"/><path d="M80 104H94L97 96L101 112L104 104H118"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="452" cy="112" r="78" class="mc-pulso" style="fill:var(--a)" opacity=".08" stroke="none"/><path d="M420 80V26" style="stroke:var(--a2)" stroke-width="12"/><path d="M420 80V26" style="stroke:var(--s)" stroke-width="7"/><path d="M452 82C450 50 462 30 488 28C512 26 530 40 530 62" style="stroke:var(--a2)" stroke-width="14"/><path d="M452 82C450 50 462 30 488 28C512 26 530 40 530 62" style="stroke:var(--s)" stroke-width="9"/><path d="M470 30V12M490 27V8M510 31V14" style="stroke:var(--a2)" stroke-width="5"/><path d="M430 70C398 64 378 92 384 124C390 154 420 178 454 188C474 182 504 160 516 130C528 100 516 76 492 72C476 70 462 74 452 82C446 74 440 70 430 70Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="3.2"/><path d="M444 86C430 62 410 54 390 58" style="stroke:var(--a)" stroke-width="12"/><path d="M444 86C430 62 410 54 390 58" style="stroke:var(--s)" stroke-width="7"/><path d="M452 92C440 122 438 152 452 182" style="stroke:var(--a)" stroke-width="2.4"/><path d="M445 120C432 124 420 120 410 112M447 148C436 152 424 150 414 142" style="stroke:var(--a)" stroke-width="1.6"/><path d="M474 90C494 102 506 120 508 140" style="stroke:var(--a)" stroke-width="2.4"/><path d="M500 110C510 112 516 108 520 102" style="stroke:var(--a)" stroke-width="1.6"/><path d="M398 100C400 88 408 80 418 78" stroke="#fff" stroke-width="4" opacity=".9"/><path d="M0 178H40Q48 168 56 178H70L74 188L80 148L88 190L94 178Q108 162 122 178H200Q208 168 216 178H230L234 188L240 148L248 190L254 178Q268 162 282 178H340" class="mc-flujo" style="stroke:var(--a)" stroke-width="2.5"/></g></svg>'
};

ARTE["Neumología"]={
  color:"#1f7a78",
  tinta:"#134c4b",
  suave:"#e5f3f2",
  lema:"Vía aérea y pulmón",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8M12 11l-3-2M12 11l3-2"/><path d="M9 9C6 9 4 11.5 4 15.5c0 2.5 1.5 4.5 3.5 4.5 1.5 0 2.5-1 2.5-3V9z"/><path d="M15 9c3 0 5 2.5 5 6.5 0 2.5-1.5 4.5-3.5 4.5-1.5 0-2.5-1-2.5-3V9z"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1" stroke-linecap="round"><circle cx="25" cy="27" r="5"/><circle cx="35" cy="27" r="5"/><circle cx="30" cy="35" r="5"/><circle cx="20" cy="36" r="4"/><circle cx="100" cy="95" r="5"/><circle cx="110" cy="95" r="5"/><circle cx="105" cy="103" r="5"/><circle cx="96" cy="104" r="4"/><path d="M70 20V40L60 52M70 40L80 52M118 50V64L110 72M118 64L128 70M60 110V124L50 134M60 124L70 134"/></g><g fill="#000"><circle cx="30" cy="30" r="1.2"/><circle cx="104" cy="100" r="1.2"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g class="mc-pulso"><path d="M482 70C452 60 418 80 414 130C411 170 430 186 460 184C478 182 484 170 484 150Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="2.5" stroke-linejoin="round"/><path d="M518 70C548 60 582 80 586 130C589 170 570 186 540 184C522 182 516 170 516 150Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="2.5" stroke-linejoin="round"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M500 6V84" style="stroke:var(--a2)" stroke-width="5"/><path d="M500 84C496 98 480 104 466 118M466 118L446 140M466 118L470 150M446 140L432 158M470 150L462 172" style="stroke:var(--a)" stroke-width="2.5"/><path d="M500 84C504 98 520 104 534 118M534 118L556 138M534 118L530 150M556 138L572 156M530 150L540 172" style="stroke:var(--a)" stroke-width="2.5"/></g><g style="fill:var(--a);stroke:var(--a2)" stroke-width="1.2"><circle cx="424" cy="156" r="5"/><circle cx="438" cy="150" r="4.5"/><circle cx="440" cy="166" r="6"/><circle cx="428" cy="174" r="4"/><circle cx="452" cy="176" r="4"/><circle cx="462" cy="172" r="4"/><circle cx="566" cy="150" r="5"/><circle cx="580" cy="146" r="4.5"/><circle cx="576" cy="166" r="6"/><circle cx="570" cy="176" r="4"/><circle cx="548" cy="176" r="4"/><circle cx="540" cy="172" r="4"/></g></svg>'
};

ARTE["Gastroenterología y hepatología"]={
  color:"#b07a1a",
  tinta:"#6b4a0e",
  suave:"#f8f0df",
  lema:"Digestivo e hígado",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h10"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 120q10-10 20 0t20 0t20 0t20 0"/><path d="M30 56q10-10 20 0t20 0t20 0t20 0"/><path d="M30 78L39 78L34.5 85.8L25.5 85.8L21 78L25.5 70.2L34.5 70.2Z"/><path d="M95 28L104 28L99.5 35.8L90.5 35.8L86 28L90.5 20.2L99.5 20.2Z"/><path d="M100 100L109 100L104.5 107.8L95.5 107.8L91 100L95.5 92.2L104.5 92.2Z"/></g><g fill="#000"><circle cx="30" cy="78" r="1.4"/><circle cx="95" cy="28" r="1.4"/><circle cx="100" cy="100" r="1.4"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M356 58C376 40 446 38 482 50C496 56 494 72 480 80C446 98 396 110 368 106C350 102 344 74 356 58Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="3"/><path d="M372 70C392 62 420 60 446 62M392 92C410 88 430 82 450 74" style="stroke:var(--a)" stroke-width="1.6" opacity=".7"/><ellipse cx="432" cy="99" rx="10" ry="7" style="fill:var(--a);stroke:var(--a2)" stroke-width="2" opacity=".8"/><path d="M510 14C510 38 504 56 496 66" style="stroke:var(--a2)" stroke-width="10"/><path d="M510 14C510 38 504 56 496 66" style="stroke:var(--s)" stroke-width="5"/><path d="M496 66C516 52 546 56 554 78C562 104 550 126 520 134C496 140 474 134 466 122C480 124 498 120 508 110C518 98 514 86 498 80Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="3"/><path d="M518 72C530 80 538 94 536 108M506 92C514 100 516 110 512 118" style="stroke:var(--a)" stroke-width="1.6" opacity=".7"/><path d="M376 204V162C376 152 382 146 392 146H568C578 146 584 152 584 162V204" style="stroke:var(--a)" stroke-width="13"/><path d="M376 204V162C376 152 382 146 392 146H568C578 146 584 152 584 162V204" style="stroke:var(--s)" stroke-width="8"/><path d="M406 198C416 168 434 198 446 174C458 198 478 168 490 194C502 168 524 198 552 174" class="mc-flujo" style="stroke:var(--a2)" stroke-width="3"/><path d="M0 186C40 176 80 196 120 186S200 176 240 186S300 196 340 186" class="mc-flujo" style="stroke:var(--a)" stroke-width="2" opacity=".6"/></g></svg>'
};

ARTE["Nefrología y electrolitos"]={
  color:"#2f6f7a",
  tinta:"#1d4650",
  suave:"#e6f0f2",
  lema:"Riñón y equilibrio de líquidos y electrolitos",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4C5.6 4 3.5 7.4 3.5 12s2.1 8 6 8c2.4 0 3.6-1.5 3.6-3.6V11.5c0-1.5.6-2.6 1.4-2.6 1.6 0 2.8-1.6 3.2-3.2C18.3 5.6 16 4 14 4c-1 0-1.5.5-2 1.4C11.3 4.6 10.6 4 9.5 4z"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M30 18L38 34A8 8 0 0 1 22 34C22 30 24 26 30 18Z"/><path d="M30 18C36 26 38 30 38 34A8 8 0 0 1 22 34C22 30 24 26 30 18Z" transform="translate(70 70)"/><path d="M12 90V106C12 116 26 116 26 106V90"/><path d="M100 20V36C100 46 114 46 114 36V20"/><path d="M60 110V124C60 134 74 134 74 124V110"/></g><g fill="#000"><circle cx="50" cy="60" r="1.6"/><circle cx="120" cy="122" r="1.6"/><circle cx="18" cy="130" r="1.6"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><path d="M600 104C600 60 560 40 520 42C480 44 450 66 448 104C446 142 470 168 512 168C556 168 600 150 600 104Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="2.5" stroke-linejoin="round"/><path d="M476 104C476 74 500 62 524 62C556 62 578 82 578 106C578 136 554 150 520 150C492 150 476 132 476 104Z" fill="none" style="stroke:var(--a)" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M562 96V156" fill="none" style="stroke:var(--a2)" stroke-width="1.5" stroke-opacity=".6" stroke-linecap="round"/><circle cx="500" cy="84" r="16" fill="none" style="stroke:var(--a)" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="500" cy="84" r="10" style="fill:var(--s);stroke:var(--a2)" stroke-width="2"/><path d="M492 84C496 76 502 92 508 84C512 78 512 88 508 92" fill="none" style="stroke:var(--a2)" stroke-width="1.6" stroke-linecap="round"/><path d="M500 94C494 100 490 104 490 116L490 136C490 154 520 154 520 136L520 116C520 108 526 104 532 100" fill="none" style="stroke:var(--a)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(566 18)" d="M0 -10C4 -4 7 -1 7 3A7 7 0 0 1 -7 3C-7 -1 -4 -4 0 -10Z" style="fill:var(--a)"/><path transform="translate(596 16)" d="M0 -10C4 -4 7 -1 7 3A7 7 0 0 1 -7 3C-7 -1 -4 -4 0 -10Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="1.5"/><circle cx="626" cy="36" r="7" style="fill:var(--a);stroke:var(--a2)" stroke-width="1.5"/><path d="M626 32.5V39.5M622.5 36H629.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="620" cy="72" r="7" style="fill:var(--s);stroke:var(--a2)" stroke-width="1.5"/><path d="M616.5 72H623.5" style="stroke:var(--a2)" stroke-width="1.6" stroke-linecap="round"/><circle cx="630" cy="108" r="7" style="fill:var(--a);stroke:var(--a2)" stroke-width="1.5"/><path d="M630 104.5V111.5M626.5 108H633.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="622" cy="142" r="7" style="fill:var(--s);stroke:var(--a2)" stroke-width="1.5"/><path d="M618.5 142H625.5" style="stroke:var(--a2)" stroke-width="1.6" stroke-linecap="round"/></svg>'
};

ARTE["Neurología"]={
  color:"#2f5d4a",
  tinta:"#1c3a2f",
  suave:"#e7f0ec",
  lema:"Sistema nervioso",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 9V4M15 12h5M9 12H4M12 15v5M15 9l3-3M9 15l-3 3"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1" stroke-linecap="round"><circle cx="30" cy="30" r="3"/><circle cx="90" cy="60" r="3"/><circle cx="50" cy="110" r="3"/><path d="M30 27V20M33 30L40 30M27 31L20 35"/><path d="M90 57V50M87 61L80 64M93 62L100 66"/><path d="M50 107V100M47 110L40 116M53 112L60 120"/><path d="M33 31Q62 28 87 59"/><path d="M90 63C88 84 66 100 53 108"/></g><g fill="#000"><circle cx="120" cy="120" r="1.5"/><circle cx="15" cy="88" r="1.5"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><path d="M384 152C386 168 388 178 380 188" fill="none" style="stroke:var(--a2)" stroke-width="6" stroke-linecap="round"/><path d="M318 120C300 116 296 92 308 80C306 58 326 40 352 42C366 26 396 24 412 40C436 40 452 60 448 86C462 96 458 124 444 130C436 150 412 160 390 152C372 166 340 160 332 146C318 146 310 134 318 120Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="3" stroke-linejoin="round"/><path d="M330 92C344 78 360 94 374 80C386 70 402 86 416 72M338 120C354 106 370 124 386 112C400 102 418 118 432 104M362 54C372 62 380 60 390 70" fill="none" style="stroke:var(--a)" stroke-width="2" stroke-linecap="round"/><g fill="none" style="stroke:var(--a2)" stroke-width="1.8" stroke-linecap="round"><path d="M508 70C524 64 536 58 552 52"/><path d="M500 78C506 96 516 116 527 137"/><path d="M478 168C494 162 508 152 523 144"/><path d="M560 57C566 80 580 100 592 113"/><path d="M500 62L498 50M492 66L480 60M492 74L482 82"/><path d="M560 43L562 32M566 47L578 42M555 54L546 60"/><path d="M600 111L602 98M608 116L620 112M594 126L586 134M606 126L616 136"/><path d="M530 133L528 122M536 136L548 132M524 146L516 154"/><path d="M472 166L468 156M478 178L486 184"/></g><path d="M537 138C556 130 570 130 591 124" fill="none" class="mc-flujo" style="stroke:var(--a)" stroke-width="2.6" stroke-linecap="round"/><g style="fill:var(--s);stroke:var(--a2)" stroke-width="2"><circle cx="500" cy="70" r="8"/><circle cx="560" cy="50" r="7"/><circle cx="600" cy="120" r="9"/><circle cx="530" cy="140" r="7"/><circle cx="472" cy="172" r="6"/></g><circle cx="592" cy="124" r="2.5" style="fill:var(--a)"/></svg>'
};

ARTE["Urgencias y terapia intensiva"]={
  color:"#f26b21",
  tinta:"#7a2d0a",
  suave:"#fdeee6",
  lema:"Atención inmediata y cuidado crítico",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 25V35M25 30H35"/><path d="M100 95V105M95 100H105"/><path d="M118 20V26M115 23H121"/><path d="M60 70H76L80 60L84 80L88 70H112"/><path d="M6 128H18L22 120L26 136L30 128H44"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g fill="none" style="stroke:var(--a)" stroke-opacity=".14" stroke-width="14"><path d="M420 200L640 -20"/><path d="M470 200L640 30"/><path d="M520 200L640 80"/></g><path d="M488 154V170" fill="none" style="stroke:var(--a2)" stroke-width="3" stroke-linecap="round"/><path d="M452 172H524" fill="none" style="stroke:var(--a2)" stroke-width="3" stroke-linecap="round"/><rect x="372" y="44" width="232" height="110" rx="14" style="fill:var(--s);stroke:var(--a2)" stroke-width="3"/><rect x="386" y="58" width="204" height="82" rx="6" fill="#fff" style="stroke:var(--a)" stroke-width="1.2" stroke-opacity=".6"/><path d="M394 100H420L428 90L436 100H456L464 70L474 122L482 100H520L528 88L536 100H580" fill="none" class="mc-flujo" style="stroke:var(--a)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M394 124C414 116 424 116 440 124S470 132 486 124S520 116 540 124S566 132 580 124" fill="none" style="stroke:var(--a2)" stroke-width="1.6" stroke-linecap="round"/><path d="M615 8H625V15H632V25H625V36H615V25H608V15H615Z" style="fill:var(--a);stroke:var(--a2)" stroke-width="1.5" stroke-linejoin="round"/></svg>'
};

ARTE["Obstetricia y ginecología"]={
  color:"#b5566b",
  tinta:"#6e2d3b",
  suave:"#f8e9ec",
  lema:"Embarazo, parto y salud de la mujer",
  icono:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.1" stroke-linecap="round"><path d="M14.96 34.53A16 16 0 0 1 45.04 34.53"/><path d="M22.48 37.26A8 8 0 0 1 37.52 37.26"/><path d="M100 88A12 12 0 0 0 100 112A16.9 16.9 0 0 1 100 88Z"/><path d="M100 88A12 12 0 0 0 100 112A16.9 16.9 0 0 1 100 88Z" transform="translate(-70 10)"/></g><g fill="#000"><circle cx="30" cy="40" r="1.5"/><circle cx="110" cy="60" r="1.5"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="mc-pulso" style="stroke:var(--a)" stroke-width="2" opacity=".35"><path d="M360 70A120 120 0 0 0 360 150"/><path d="M340 54A150 150 0 0 0 340 166"/><path d="M580 70A120 120 0 0 1 580 150"/><path d="M600 54A150 150 0 0 1 600 166"/></g><path d="M470 24C522 24 558 60 558 106C558 146 530 174 500 182L492 198H448L440 182C410 174 382 146 382 106C382 60 418 24 470 24Z" style="fill:var(--s);stroke:var(--a2)" stroke-width="3.2"/><path d="M404 84C410 62 426 48 446 42" style="stroke:var(--a)" stroke-width="9" opacity=".45"/><path d="M488 108C458 114 444 140 456 160C468 178 500 172 508 152" style="stroke:var(--a)" stroke-width="22" opacity=".75"/><circle cx="500" cy="84" r="23" style="fill:var(--a)" opacity=".9" stroke="none"/><path d="M470 136C478 144 486 146 494 142M458 150C466 162 478 166 490 164" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M448 56C440 80 446 100 462 112" stroke="#fff" stroke-width="2.4" stroke-dasharray="1 5" opacity=".9"/><path d="M492 76C496 72 502 72 506 76" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M0 172C30 172 40 150 60 160S90 186 120 170S160 150 190 166S240 180 270 164S320 160 340 168" class="mc-flujo" style="stroke:var(--a)" stroke-width="2.4"/></g></svg>'
};

ARTE["Pediatría y neonatología"]={
  color:"#3f8f6b",
  tinta:"#22503b",
  suave:"#e8f4ee",
  lema:"Crecimiento y desarrollo desde el nacimiento",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9V7a3 3 0 0 1 6 0v2"/><rect x="7" y="9" width="10" height="12" rx="3"/><path d="M7 14h3"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 20v16M22 28h16M24 22l12 12M36 22l-12 12"/><circle cx="100" cy="24" r="4"/><path d="M92 34q8-5 16 0"/><path d="M96 36q4 12 8 0"/><rect x="23" y="92" width="14" height="24" rx="5"/><path d="M26 92v-5h8v5"/><path d="M26 87q4-9 8 0"/><path d="M106 96l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/><circle cx="64" cy="64" r="1.6" fill="#000"/><circle cx="60" cy="122" r="1.6" fill="#000"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:none;stroke:var(--a);stroke-width:1.8;stroke-linecap:round" opacity=".5"><path d="M300 150C380 120 470 80 640 40"/><path d="M300 162C380 134 470 96 640 58"/><path d="M300 174C380 146 470 110 640 76"/><path d="M300 186C380 160 470 124 640 94"/></g><g class="mc-pulso"><path d="M396 150C392 118 410 102 446 100C486 98 516 112 524 136C532 160 514 180 466 180C420 180 398 172 396 150Z" style="fill:var(--s);stroke:var(--a);stroke-width:2.5;stroke-linejoin:round"/><path d="M430 128Q462 142 500 128M412 152Q456 166 512 150" style="fill:none;stroke:var(--a2);stroke-width:2;stroke-linecap:round"/><circle cx="428" cy="112" r="20" style="fill:#fff;stroke:var(--a);stroke-width:2.5"/><path d="M420 96Q428 89 438 96M421 116q3 2 6 0M434 116q3 2 6 0" style="fill:none;stroke:var(--a2);stroke-width:2;stroke-linecap:round"/></g><g style="fill:none;stroke:var(--a2);stroke-width:2;stroke-linecap:round"><path d="M586 98C580 60 600 52 602 30M596 98C602 64 622 52 624 30M598 26H606M620 26H628"/><circle cx="591" cy="106" r="8" style="fill:#fff"/></g></svg>'
};

ARTE["Endocrinología"]={
  color:"#a8781c",
  tinta:"#5c3f0c",
  suave:"#f8efdc",
  lema:"Hormonas, glucosa y metabolismo",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 4v10l-7 4-7-4V7z"/><path d="M12 8.5c1.6 2 2.6 3.3 2.6 4.7a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.7 2.6-4.7z"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M49 35L42 47.1L28 47.1L21 35L28 22.9L42 22.9Z"/><path d="M119 35L112 47.1L98 47.1L91 35L98 22.9L112 22.9Z"/><path d="M49 105L42 117.1L28 117.1L21 105L28 92.9L42 92.9Z"/><path d="M119 105L112 117.1L98 117.1L91 105L98 92.9L112 92.9Z"/><path d="M49 35H91M49 105H91M35 47.1V92.9M105 47.1V92.9"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:var(--s);stroke:var(--a);stroke-width:2.5;stroke-linejoin:round"><path d="M424 124C402 128 380 112 380 88C380 70 396 62 412 66C422 69 428 80 428 96Z"/><path d="M436 124C458 128 480 112 480 88C480 70 464 62 448 66C438 69 432 80 432 96Z"/></g><g style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"><path d="M424 118Q430 126 436 118"/><path d="M414 132V200M446 132V200"/><path d="M414 144Q430 153 446 144M414 160Q430 169 446 160M414 176Q430 185 446 176"/></g><g style="fill:#fff;stroke:var(--a);stroke-width:2.5;stroke-linejoin:round"><path d="M560 22C566 34 574 42 574 52C574 62 567 68 560 68C553 68 546 62 546 52C546 42 554 34 560 22Z"/><path d="M612 78C615 84 620 88 620 94C620 100 616.5 103 612 103C607.5 103 604 100 604 94C604 88 609 84 612 78Z"/></g><path d="M552 54Q553 60 558 62" style="fill:none;stroke:var(--a);stroke-width:2;stroke-linecap:round"/><g style="fill:none;stroke:var(--a);stroke-width:2.5;stroke-linejoin:round"><path d="M611 140L598 162.5L572 162.5L559 140L572 117.5L598 117.5Z"/></g><g style="fill:none;stroke:var(--a2);stroke-width:1.5;stroke-linejoin:round" opacity=".7"><path d="M601 140L593 154L577 154L569 140L577 126L593 126Z"/></g><g style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"><path d="M611 140H620"/><circle cx="624" cy="140" r="4" style="fill:#fff"/></g></svg>'
};

ARTE["Hematología"]={
  color:"#9c2f3a",
  tinta:"#4f1820",
  suave:"#f7e6e8",
  lema:"Sangre, células y coagulación",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2"><ellipse cx="35" cy="35" rx="14" ry="9" transform="rotate(20 35 35)"/><ellipse cx="35" cy="35" rx="5" ry="3" transform="rotate(20 35 35)"/><ellipse cx="105" cy="105" rx="14" ry="9" transform="rotate(-30 105 105)"/><ellipse cx="105" cy="105" rx="5" ry="3" transform="rotate(-30 105 105)"/><circle cx="105" cy="35" r="2" fill="#000"/><circle cx="35" cy="105" r="2" fill="#000"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"><path d="M290 62C360 46 420 76 520 58S620 42 640 58"/><path d="M290 150C360 132 420 168 520 148S620 132 640 148"/></g><path class="mc-flujo" d="M290 104C360 92 420 116 520 100S620 92 640 104" stroke-dasharray="5 7" style="fill:none;stroke:var(--a);stroke-width:1.6;stroke-linecap:round" opacity=".7"/><g style="stroke:var(--a);stroke-width:2.2"><g transform="rotate(-12 330 96)"><ellipse cx="330" cy="96" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="330" cy="96" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g><g transform="rotate(8 384 106)"><ellipse cx="384" cy="106" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="384" cy="106" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g><g transform="rotate(-6 438 90)"><ellipse cx="438" cy="90" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="438" cy="90" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g><g transform="rotate(10 560 96)"><ellipse cx="560" cy="96" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="560" cy="96" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g><g transform="rotate(-14 612 110)"><ellipse cx="612" cy="110" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="612" cy="110" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g><g transform="rotate(14 468 126)"><ellipse cx="468" cy="126" rx="18" ry="11" style="fill:var(--s)"/><ellipse cx="468" cy="126" rx="7" ry="4" style="fill:#fff;stroke-width:1.4"/></g></g><g style="fill:var(--a2)"><circle cx="404" cy="80" r="3.5"/><circle cx="590" cy="76" r="3"/><circle cx="380" cy="128" r="2.5"/></g><circle cx="500" cy="100" r="20" style="fill:#fff;stroke:var(--a2);stroke-width:2.5"/><g style="fill:var(--s);stroke:var(--a2);stroke-width:1.6"><circle cx="493" cy="96" r="6.5"/><circle cx="506" cy="94" r="6"/><circle cx="502" cy="107" r="6"/></g></svg>'
};

ARTE["Infectología"]={
  color:"#5f7a2a",
  tinta:"#34431a",
  suave:"#eef3e0",
  lema:"Microorganismos, cultivos y virus",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M9 9.5h.01M14 14h.01"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round"><rect x="22" y="26" width="26" height="9" rx="4.5" transform="rotate(-20 35 30)"/><circle cx="96" cy="26" r="4"/><circle cx="104" cy="28" r="4"/><circle cx="100" cy="36" r="4"/><rect x="76" y="96" width="26" height="9" rx="4.5" transform="rotate(40 89 100)"/><circle cx="24" cy="104" r="3.5"/><circle cx="31" cy="108" r="3.5"/><circle cx="38" cy="104" r="3.5"/><circle cx="62" cy="62" r="1.6" fill="#000"/><circle cx="118" cy="124" r="1.6" fill="#000"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:var(--s);stroke:var(--a);stroke-width:2.2;stroke-linejoin:round"><rect x="510" y="34" width="36" height="13" rx="6.5" transform="rotate(-18 528 40)"/><rect x="572" y="52" width="32" height="12" rx="6" transform="rotate(24 588 58)"/><circle cx="604" cy="26" r="5"/><circle cx="614" cy="24" r="5"/><circle cx="624" cy="30" r="5"/></g><g style="fill:none;stroke:var(--a);stroke-width:2.5;stroke-linejoin:round"><path d="M390 118V146A100 28 0 0 0 590 146V118Z" style="fill:var(--s)"/><ellipse cx="490" cy="118" rx="100" ry="28" style="fill:#fff"/></g><g style="fill:var(--s);stroke:var(--a2);stroke-width:1.8"><circle cx="438" cy="114" r="7"/><circle cx="486" cy="108" r="5"/><circle cx="528" cy="122" r="9"/><circle cx="512" cy="138" r="5"/></g><g style="fill:var(--a2)"><circle cx="470" cy="132" r="4"/><circle cx="404" cy="126" r="3"/><circle cx="556" cy="112" r="3"/></g><g style="fill:var(--s);stroke:var(--a);stroke-width:2.5"><circle cx="330" cy="46" r="16"/></g><g style="fill:none;stroke:var(--a);stroke-width:2.5;stroke-linecap:round"><path d="M346 46H356M341.3 57.3L348.4 64.4M330 62V72M318.7 57.3L311.6 64.4M314 46H304M318.7 34.7L311.6 27.6M330 30V20M341.3 34.7L348.4 27.6"/></g><g style="fill:var(--a2)"><circle cx="356" cy="46" r="2.5"/><circle cx="348.4" cy="64.4" r="2.5"/><circle cx="330" cy="72" r="2.5"/><circle cx="311.6" cy="64.4" r="2.5"/><circle cx="304" cy="46" r="2.5"/><circle cx="311.6" cy="27.6" r="2.5"/><circle cx="330" cy="20" r="2.5"/><circle cx="348.4" cy="27.6" r="2.5"/></g><circle cx="330" cy="46" r="4" style="fill:none;stroke:var(--a2);stroke-width:1.4"/></svg>'
};

ARTE["Psiquiatría"]={
  color:"#6a5a7e",
  tinta:"#3a3046",
  suave:"#ece9f2",
  lema:"Mente, conducta y cerebro",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2-5 3 10 2-7 2 4 1-2h6"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round"><path d="M0 35C17.5 20 52.5 20 70 35C87.5 50 122.5 50 140 35"/><path d="M0 105C17.5 90 52.5 90 70 105C87.5 120 122.5 120 140 105"/><circle cx="35" cy="70" r="2" fill="#000"/><circle cx="105" cy="70" r="2" fill="#000"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:none;stroke:var(--a);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round"><path transform="translate(64 18) scale(.86)" d="M410 180C412 160 404 150 398 136C380 118 380 60 420 36C460 14 520 22 532 62C538 78 540 92 546 100L556 118L546 122C550 128 548 132 544 134C548 138 546 142 542 146C544 160 532 166 520 162C512 172 500 176 490 170C486 176 484 184 486 200"/></g><path class="mc-flujo" d="M420 96C436 78 452 114 468 96S500 78 516 96" stroke-dasharray="12 7" style="fill:none;stroke:var(--a2);stroke-width:2;stroke-linecap:round"/><path class="mc-flujo" d="M424 120C440 102 456 138 472 120S504 102 520 120" stroke-dasharray="12 7" style="fill:none;stroke:var(--a);stroke-width:1.6;stroke-linecap:round" opacity=".6"/></svg>'
};

ARTE["Cirugía y trauma"]={
  color:"#2e7d6b",
  tinta:"#173f36",
  suave:"#e2f2ee",
  lema:"Quirófano, incisión y cierre",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l8-8"/><path d="M11 9l4-5 3 3-5 4z"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-width="1.2" stroke-linecap="round"><path d="M35 27V43M27 35H43M105 97V113M97 105H113"/><path d="M0 70H140"/><path d="M10 66L16 74M30 66L36 74M50 66L56 74M70 66L76 74M90 66L96 74M110 66L116 74M130 66L136 74"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><g style="fill:none;stroke:var(--a2);stroke-width:1.6;stroke-linecap:round" opacity=".8"><path d="M372 129H604"/><path d="M372 135H604"/></g><path d="M390 118L402 144L414 118L426 144L438 118L450 144L462 118L474 144L486 118L498 144L510 118L522 144L534 118L546 144L558 118L570 144L582 118L594 144" style="fill:none;stroke:var(--a);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"/><path d="M400 74L456 58" style="fill:none;stroke:var(--a2);stroke-width:10;stroke-linecap:round"/><path d="M456 58L506 42Q512 40 511 46L468 68Z" style="fill:var(--s);stroke:var(--a);stroke-width:2.2;stroke-linejoin:round"/><path d="M520 172L608 160M520 172L608 184" style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"/><circle cx="520" cy="172" r="5" style="fill:var(--s);stroke:var(--a2);stroke-width:2.2"/><circle cx="606" cy="30" r="20" style="fill:var(--s);stroke:var(--a2);stroke-width:2.5"/><circle cx="606" cy="30" r="9" style="fill:#fff;stroke:var(--a);stroke-width:2"/><path d="M606 0V10" style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"/><path d="M592 56L580 96M606 58V100M620 56L632 96" stroke-dasharray="2 6" style="fill:none;stroke:var(--a);stroke-width:1.6;stroke-linecap:round" opacity=".7"/></svg>'
};

ARTE["General"]={
  color:"#00573c",
  tinta:"#00301f",
  suave:"#e6f1ec",
  lema:"Exploración, medición y herramientas básicas",
  icono:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3"/></svg>',
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><g stroke="#000" fill="none" stroke-linecap="round"><path d="M0 0V140M14 0V140M28 0V140M42 0V140M56 0V140M84 0V140M98 0V140M112 0V140M126 0V140M140 0V140M0 0H140M0 14H140M0 28H140M0 42H140M0 56H140M0 84H140M0 98H140M0 112H140M0 126H140M0 140H140" stroke-width=".5"/><path d="M70 0V140M0 70H140" stroke-width="1.2"/></g></svg>',
  banner:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice"><path d="M290 186H640" style="fill:none;stroke:var(--a2);stroke-width:2.5;stroke-linecap:round"/><g style="fill:var(--s);stroke:var(--a);stroke-width:2.2;stroke-linejoin:round"><rect x="440" y="160" width="180" height="18" rx="3"/></g><path d="M450 160v6M460 160v6M470 160v6M480 160v6M490 160v6M500 160v10M510 160v6M520 160v6M530 160v6M540 160v6M550 160v10M560 160v6M570 160v6M580 160v6M590 160v6M600 160v10M610 160v6" style="fill:none;stroke:var(--a2);stroke-width:1.4"/><path d="M372 152C392 166 410 170 440 168" style="fill:none;stroke:var(--a2);stroke-width:8;stroke-linecap:round"/><path d="M372 152C392 166 410 170 440 168" style="fill:none;stroke:var(--s);stroke-width:4.5;stroke-linecap:round"/><circle cx="350" cy="140" r="24" style="fill:var(--s);stroke:var(--a);stroke-width:2.5"/><circle cx="350" cy="140" r="14" style="fill:none;stroke:var(--a);stroke-width:1.5"/><circle cx="350" cy="140" r="4" style="fill:#f26b21"/><path d="M410 56C410 104 452 96 452 132M446 56C446 104 452 96 452 132" style="fill:none;stroke:var(--a);stroke-width:2.5;stroke-linecap:round"/><g style="fill:var(--a2)"><circle cx="410" cy="52" r="3.5"/><circle cx="446" cy="52" r="3.5"/></g><circle cx="452" cy="140" r="9" style="fill:#fff;stroke:var(--a);stroke-width:2.5"/><path d="M470 125H500" style="fill:none;stroke:var(--a2);stroke-width:2;stroke-linecap:round"/><rect x="500" y="121" width="14" height="8" rx="2" style="fill:var(--a2)"/><rect x="514" y="117" width="86" height="16" rx="3" style="fill:var(--s);stroke:var(--a);stroke-width:2.5"/><path d="M530 117V123M546 117V123M562 117V123M578 117V123M594 117V123" style="fill:none;stroke:var(--a2);stroke-width:1.4"/><rect x="600" y="112" width="6" height="26" rx="2" style="fill:var(--a2)"/><path d="M606 125H636" style="fill:none;stroke:#f26b21;stroke-width:4;stroke-linecap:round"/></svg>'
};

// Mapa del cuerpo (vista de frente) para la portada de Calculadoras. Generado por /home/user/scratch/cuerpo.py; editar con cuidado.
// Clases: .mc-sil silueta, .mc-zona[data-cat] zona tocable, .o órgano (relleno), .od detalle (solo trazo), .mc-zpunto lugar del contador.
CUERPO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 640" role="group" aria-label="Mapa del cuerpo: toca una zona"><g class="mc-cuerpo"><path class="mc-sil" d="M182 128V150C160 154 132 158 118 170C104 182 100 204 98 230L88 330C86 360 82 390 80 420C78 436 80 452 86 458C94 462 102 452 104 440L114 340C116 310 120 270 128 240L132 232C134 270 136 300 140 330C142 350 138 370 136 392C134 430 140 500 146 560L150 612C150 622 158 628 172 628C186 628 190 620 188 610L190 520C192 490 194 460 200 448C206 460 208 490 210 520L212 610C210 620 214 628 228 628C242 628 250 622 250 612L254 560C260 500 266 430 264 392C262 370 258 350 260 330C264 300 266 270 268 232L272 240C280 270 284 310 286 340L296 440C298 452 306 462 314 458C320 452 322 436 320 420C318 390 314 360 312 330L302 230C300 204 296 182 282 170C268 158 240 154 218 150V128Z"/><ellipse class="mc-sil" cx="200" cy="80" rx="46" ry="54"/></g><g class="mc-zona" data-cat="Psiquiatría"><path class="o" d="M270 52C262 40 272 26 286 30C290 16 312 14 318 28C332 22 346 34 340 48C352 54 346 72 332 70C326 82 306 82 300 72C288 80 270 70 270 52Z"/><path class="od" d="M286 50C292 42 300 58 306 50S318 42 324 52"/><circle class="o" cx="258" cy="76" r="5"/><circle class="o" cx="248" cy="90" r="3"/><circle class="mc-zpunto" cx="322" cy="40" r="12"/></g><g class="mc-zona" data-cat="Neurología"><path class="o" d="M200 40C186 34 168 38 162 52C152 58 152 74 160 82C158 94 170 104 184 102C190 108 200 108 200 104C200 108 210 108 216 102C230 104 242 94 240 82C248 74 248 58 238 52C232 38 214 34 200 40Z"/><path class="od" d="M200 42V102M172 60C180 56 186 62 184 70M170 84C178 78 188 84 186 92M228 60C220 56 214 62 216 70M230 84C222 78 212 84 214 92"/><circle class="mc-zpunto" cx="200" cy="34" r="12"/></g><g class="mc-zona" data-cat="Endocrinología"><path class="o" d="M200 140C194 132 182 130 180 140C178 150 190 156 198 150H202C210 156 222 150 220 140C218 130 206 132 200 140Z"/><circle class="mc-zpunto" cx="246" cy="142" r="12"/></g><g class="mc-zona" data-cat="Neumología"><path class="od" d="M200 152V186M200 186L182 200M200 186L218 200" style="stroke-width:3.5"/><path class="o" d="M178 192C160 192 150 214 148 240C146 262 148 280 156 286C168 292 186 286 190 274C194 254 192 214 186 198C184 194 182 192 178 192Z"/><path class="o" d="M222 192C240 192 250 214 252 240C254 262 252 280 244 286C232 292 214 286 210 274C206 254 208 214 214 198C216 194 218 192 222 192Z"/><path class="od" d="M168 224L178 236M164 254L176 260M232 224L222 236M236 254L224 260"/><circle class="mc-zpunto" cx="146" cy="206" r="12"/></g><g class="mc-zona" data-cat="Cardiología"><path class="o" d="M206 226C198 220 186 224 186 236C186 254 206 270 222 278C234 268 248 252 246 236C244 224 230 220 222 228C218 222 212 222 206 226Z"/><path class="od" d="M214 228C214 218 220 212 228 212"/><circle class="mc-zpunto" cx="250" cy="232" r="12"/></g><g class="mc-zona" data-cat="Gastroenterología y hepatología"><path class="o" d="M150 296C154 286 176 282 198 286C206 288 206 298 198 304C186 314 166 320 156 318C148 316 146 304 150 296Z"/><path class="o" d="M212 290C222 282 240 284 246 296C252 310 244 324 228 328C216 330 206 324 204 316C212 318 222 314 226 306C228 298 222 294 214 296Z"/><circle class="mc-zpunto" cx="136" cy="300" r="12"/></g><g class="mc-zona" data-cat="Nefrología y electrolitos"><path class="o" d="M172 334C164 334 160 344 162 354C164 366 174 370 180 364C184 358 180 352 182 346C184 340 180 334 172 334Z"/><path class="o" d="M228 334C236 334 240 344 238 354C236 366 226 370 220 364C216 358 220 352 218 346C216 340 220 334 228 334Z"/><path class="od" d="M180 362C186 376 192 386 196 396M220 362C214 376 208 386 204 396"/><circle class="mc-zpunto" cx="268" cy="346" r="12"/></g><g class="mc-zona" data-cat="Obstetricia y ginecología"><path class="o" d="M188 396C188 388 212 388 212 396C212 408 206 416 204 422H196C194 416 188 408 188 396Z"/><path class="od" d="M188 398C180 394 174 396 172 402M212 398C220 394 226 396 228 402"/><circle class="o" cx="170" cy="404" r="4"/><circle class="o" cx="230" cy="404" r="4"/><circle class="mc-zpunto" cx="200" cy="436" r="12"/></g><g class="mc-zona" data-cat="Hematología"><path class="od" d="M120 206C112 250 106 300 100 350C98 380 94 410 92 430" style="stroke-width:6;stroke-linecap:round"/><ellipse class="o" cx="111" cy="262" rx="5" ry="7"/><ellipse class="o" cx="104" cy="320" rx="5" ry="7"/><ellipse class="o" cx="98" cy="380" rx="5" ry="7"/><circle class="mc-zpunto" cx="66" cy="330" r="12"/></g><g class="mc-zona" data-cat="Urgencias y terapia intensiva"><rect class="o" x="326" y="224" width="58" height="42" rx="6"/><path class="od" d="M332 248H342L346 238L351 258L355 248H378M355 266V276M344 278H366"/><path class="od" d="M366 230V238M362 234H370" style="stroke-width:2.6"/><circle class="mc-zpunto" cx="370" cy="262" r="12"/></g><g class="mc-zona" data-cat="Infectología"><circle class="o" cx="88" cy="92" r="16"/><path class="od" d="M88 70V64M88 114V120M66 92H60M110 92H116M73 77L69 73M103 107L107 111M103 77L107 73M73 107L69 111"/><circle class="od" cx="84" cy="88" r="3"/><circle class="od" cx="94" cy="98" r="2.4"/><circle class="mc-zpunto" cx="58" cy="96" r="12"/></g><g class="mc-zona" data-cat="Cirugía y trauma"><ellipse class="o" cx="232" cy="499" rx="15" ry="32"/><path class="od" d="M232 476V522M226 484H238M226 494H238M226 504H238M226 514H238"/><circle class="mc-zpunto" cx="264" cy="500" r="12"/></g><g class="mc-zona" data-cat="Pediatría y neonatología"><circle class="o" cx="352" cy="536" r="15"/><path class="o" d="M352 554C336 554 330 568 330 584V612H374V584C374 568 368 554 352 554Z"/><path class="od" d="M346 534H346.1M358 534H358.1M347 542C350 545 354 545 357 542"/><circle class="mc-zpunto" cx="372" cy="540" r="12"/></g><g class="mc-zona" data-cat="General"><path class="od" d="M62 498C62 530 64 548 76 556C88 562 98 556 98 540M86 498C86 520 88 530 98 540" style="stroke-width:3"/><path class="od" d="M98 540C96 566 82 584 64 584"/><circle class="o" cx="54" cy="586" r="13"/><circle class="od" cx="54" cy="586" r="5"/><circle class="mc-zpunto" cx="42" cy="566" r="12"/></g></svg>';

var TEMAS=/*TEMAS*/{"heart":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Angina de pecho"]],"timi-sest":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Angina de pecho"],["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Infarto agudo de miocardio"]],"wells-tvp":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Clínica, ECG y TVP"]],"wells-tep":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"ginebra":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"perc":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"qtc":[["s3/fisiologia-clinica/index.html","Electrocardiograma: cómo leerlo","Ondas, segmentos e intervalos"],["s3/fisiologia-clinica/index.html","Electrocardiograma: cómo leerlo","Ritmo e intervalos"]],"pam":[["s3/simulacion-iii/index.html","Choque y paro: las H y las T","PAM y metabolismo"],["s7/cardiologia/index.html","Choque cardiogénico","Fármacos vasoactivos"]],"killip":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Infarto agudo de miocardio"]],"curb-65":[["s5/imagenologia/index.html","Tórax","Neumonía"]],"crb-65":[["s5/imagenologia/index.html","Tórax","Neumonía"]],"gradiente-aa":[["s3/simulacion-iii/index.html","Gasometría arterial","Valores normales"],["s3/simulacion-iii/index.html","Gasometría arterial","Método paso a paso"]],"pafi":[["s3/fisiologia-clinica/index.html","Sistema respiratorio","Lesión pulmonar aguda y SDRA"]],"centor":[["s5/otorrino/index.html","Infecciones de faringe","Viral vs. bacteriana"],["s5/otorrino/index.html","Infecciones de faringe","Estreptococo grupo A"]],"neutrofilos-abs":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Serie blanca"],["s4/apps/hematologia.html","Citometría hemática (biometría)","Neutropenia (cuenta absoluta = leucocitos × (% neutrófilos + % bandas))"]],"mentzer":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Los tres “apellidos” de la anemia"],["s4/apps/hematologia.html","Metabolismo del hierro y anemia ferropénica","Laboratorio"],["s4/apps/hematologia.html","Hemólisis intracorpuscular","Talasemias (defecto de cantidad)"]],"ipr":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Serie roja"],["s4/apps/hematologia.html","Anemias hemolíticas: generalidades","Pruebas de hemólisis"]],"child-pugh":[["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Historia natural y estadios"],["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/gastro/index.html","Hipertensión portal y cirrosis descompensada: Baveno VIII","Modificadores: alcohol, MASLD y factores pronósticos"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Historia natural y estadios"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/hepatobiliar/index.html","Hipertensión portal y cirrosis descompensada: Baveno VIII","Modificadores: alcohol, MASLD y factores pronósticos"]],"meld-na":[["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"]],"glasgow-blatchford":[["s5/cirugia/index.html","Sangrado de tubo digestivo alto y bajo","Abordaje inicial del STDA"],["s5/esofago/index.html","Sangrado de tubo digestivo alto","Estratificación y momento de la endoscopía"],["s5/gastro/index.html","Sangrado de tubo digestivo alto","Estratificación y momento de la endoscopía"]],"rockall":[["s5/cirugia/index.html","Sangrado de tubo digestivo alto y bajo","Factores predictores de muerte y resangrado (STDA)"],["s5/esofago/index.html","Sangrado de tubo digestivo alto","Después de la endoscopía y resangrado"],["s5/gastro/index.html","Sangrado de tubo digestivo alto","Después de la endoscopía y resangrado"]],"bisap":[["s5/gastro/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"],["s5/hepatobiliar/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"]],"ranson":[["s5/gastro/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"],["s5/hepatobiliar/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"]],"alvarado":[["s5/imagenologia/index.html","Abdomen e hígado","Apendicitis"]],"apri":[["s5/gastro/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/hepatobiliar/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"]],"fib-4":[["s5/gastro/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/gastro/index.html","Enfermedad hepática esteatósica asociada a disfunción metabólica (MASLD)","Cómo encontrar la MASH en riesgo: FIB-4, VCTE y ELF"],["s5/hepatobiliar/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/hepatobiliar/index.html","Enfermedad hepática esteatósica asociada a disfunción metabólica (MASLD)","Cómo encontrar la MASH en riesgo: FIB-4, VCTE y ELF"]],"parkland":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Fracturas y quemaduras"]],"indice-choque":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Choque"],["x/signos/index.html","Escalas que combinan signos","Índice de choque"]],"rcri":[["s4/apps/cirugia.html","Intervención quirúrgica y valoración preoperatoria","Índice de Lee (riesgo cardiaco revisado)"],["s4/apps/cirugia.html","Intervención quirúrgica y valoración preoperatoria","Otras escalas preoperatorias"]],"choque-atls":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Choque"],["s4/apps/cirugia.html","Hemostasia, hemorragia y transfusión","Choque hemorrágico (ATLS)"],["s4/apps/simulacion-iv.html","","Clasificación del choque hemorrágico"]],"cockcroft-gault":[["s2/guias/fisiologia.html","Fisiología renal","Depuración (clearance)"],["s3/propedeutica/index.html","Química sanguínea y función renal","Función renal †"]],"ckd-epi":[["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"],["s3/propedeutica/index.html","Química sanguínea y función renal","Función renal †"]],"fena":[["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"]],"feurea":[["s2/guias/fisiologia.html","Fisiología renal","Diuréticos"],["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"]],"brecha-anionica":[["s1/guias/bioquimica.html","Agua, pH y amortiguadores","Brecha aniónica"],["s3/simulacion-iii/index.html","Gasometría arterial","Anion gap"]],"delta-ratio":[["s3/simulacion-iii/index.html","Gasometría arterial","Anion gap"],["s3/simulacion-iii/index.html","Gasometría arterial","Ejemplos de clase"]],"osmolaridad":[["s2/guias/fisiologia.html","Membrana, transporte y potencial de reposo","Osmolalidad"]],"calcio-corregido":[["s3/propedeutica/index.html","Electrolitos séricos","Calcio, magnesio y fósforo †"]],"sodio-corregido":[["s3/propedeutica/index.html","Electrolitos séricos","Sodio, potasio y cloro †"]],"deficit-agua":[["s3/simulacion-iii/index.html","Líquidos y soluciones intravenosas","Agua corporal"],["s4/apps/nutricion.html","Compartimentos corporales e hidratación","Agua corporal"]],"adrogue-madias":[["s3/simulacion-iii/index.html","Líquidos y soluciones intravenosas","Las soluciones, una por una"]],"homa-ir":[["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Dislipidemia y diabetes"]],"winter":[["s2/guias/fisiologia.html","Equilibrio ácido-base","Abordaje de la gasometría"],["s3/simulacion-iii/index.html","Gasometría arterial","Fórmula de Winter"]],"imc":[["s4/apps/nutricion.html","Compartimentos corporales e hidratación","Composición corporal"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Obesidad"]],"peso-ideal":[["s4/apps/nutricion.html","Requerimientos por etapa de la vida y cálculo energético","Fórmulas y factores"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Obesidad"]],"ldl-friedewald":[["s1/guias/bioquimica.html","Lípidos: síntesis, oxidación, cetonas, colesterol y lipoproteínas","Lipoproteínas"],["s3/propedeutica/index.html","Química sanguínea y función renal","Perfil de lípidos †"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Dislipidemia y diabetes"]],"glasgow":[["s1/guias/simulacion-i.html","Evaluación del paciente: primaria y secundaria","Nivel de conciencia"],["s4/apps/simulacion-iv.html","","Escala de Glasgow"]],"nihss":[["s4/apps/simulacion-iv.html","","EVC agudo"],["s5/imagenologia/index.html","Neurorradiología","Evento vascular cerebral (EVC)"],["s5/imagenologia/index.html","Neurorradiología","Código ictus: perfusión, ASPECTS y transformación hemorrágica"]],"sirs":[["s4/apps/inmunologia.html","Sistema inmune innato","SIRS → muerte"]],"bishop":[["s6/obstetricia/index.html","Control prenatal","Resolución del embarazo e inducción"]],"silverman":[["s5/imagenologia/index.html","Pediatría","Dificultad respiratoria neonatal"]],"holliday-segar":[["s4/apps/nutricion.html","Requerimientos por etapa de la vida y cálculo energético","Niñez y adolescencia"],["s5/gastro/index.html","Diarrea aguda","Tratamiento: rehidratación, sintomáticos y antibióticos"],["s6/artefactos/infectologia.html","Infecciones gastrointestinales virales","Planes de hidratación"]],"phq-9":[["s5/psiquiatria/index.html","Trastorno bipolar I y II","Episodio de depresión mayor"]],"gad-7":[["s5/psiquiatria/index.html","Trastorno de ansiedad generalizada","Criterios DSM‑5"]],"cage":[["s5/psiquiatria/index.html","Patologías en las adicciones: alcohol y cannabis","Trastorno por consumo de alcohol"]],"audit-c":[["s5/psiquiatria/index.html","Patologías en las adicciones: alcohol y cannabis","Trastorno por consumo de alcohol"]]}/*FIN-TEMAS*/;
/* Calculadoras clínicas · motor. build.py lo envuelve con evaluar.js, defs/*.js y TEMAS.
   - Modo hub (existe #grBtn): botón «Calculadoras» en la fila de arriba y pantalla #calculadoras
     (portada con buscador, recientes, favoritas, especialidades y mosaico). Rutas: #calculadoras y #calculadoras~<id>.
   - Modo guía: Calc.modal(id) abre una ventana flotante autocontenida (clases mc-*).
   Expone window.Calc = {open, modal, close, defs}. Sin eval, sin librerías; todo texto de las
   definiciones pasa por esc() antes de innerHTML. */
(function(){
  var CATS=["Cardiología","Neumología","Gastroenterología y hepatología","Nefrología y electrolitos","Neurología","Urgencias y terapia intensiva","Obstetricia y ginecología","Pediatría y neonatología","Endocrinología","Hematología","Infectología","Psiquiatría","Cirugía y trauma","General"];
  var FAVK="carrera-calc-fav",RECK="carrera-calc-rec",NREC=6,NIV=["#0a7a55","#c99a06","#f26b21","#c62828"],NIVT=["#0a7a55","#8a6200","#b8480c","#b71c1c"],MATX={signos:"Signos vitales",triage:"Triage"},TITULO="Carrera de Medicina";
  var HUB=null,HC=null,MOD=null,PILL=null,Q="",CAT="Todas";
  var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>';
  /* íconos de línea (viewBox 24) por nombre */
  var P={
    heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l1.5-2 2 4 1.5-2H19"/>',
    lungs:'<path d="M12 3v7"/><path d="M9 6.5C7 6.5 5 8.5 5 12v4.5A2.5 2.5 0 0 0 7.5 19H9a1 1 0 0 0 1-1v-6.5"/><path d="M15 6.5c2 0 4 2 4 5.5v4.5a2.5 2.5 0 0 1-2.5 2.5H15a1 1 0 0 1-1-1v-6.5"/>',
    stomach:'<path d="M10 3v4.5c0 1.2-.6 2-1.5 3C7.3 11.8 6 13.4 6 15.5 6 18.5 8.5 21 12 21c4 0 7-3 7-7 0-2.8-1.8-4.5-4-4.5-1.8 0-3 1.2-3 2.8"/>',
    kidney:'<path d="M14 4c3 0 5 2.5 5 6.5 0 4-2 7.5-4.5 8.5-2 .7-3.5-.5-4.5-2-.8-1.2-1-2.5-1-4 0-2-.3-4.5-1-6.5C9.5 5.5 11.5 4 14 4z"/>',
    brain:'<path d="M9 5a3 3 0 0 0-3 3 3 3 0 0 0-2 3 3 3 0 0 0 2 3 3 3 0 0 0 3 3.5V5z"/><path d="M15 5a3 3 0 0 1 3 3 3 3 0 0 1 2 3 3 3 0 0 1-2 3 3 3 0 0 1-3 3.5V5z"/>',
    cross:'<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
    uterus:'<path d="M6 4c0 4 2 6 6 6s6-2 6-6"/><path d="M12 10v5"/><path d="M12 15c-2 0-3 1.5-4 4M12 15c2 0 3 1.5 4 4"/>',
    baby:'<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-6.5 7-6.5S19 17 19 21"/>',
    thyroid:'<path d="M8 6c-1.5 1-2 3-1.5 5 .5 2.5 2 4 3 6 .5 1.2 1 2 1.5 2s1-.8 1.5-2c1-2 2.5-3.5 3-6 .5-2 0-4-1.5-5"/><path d="M9.5 6.5c.8-1 1.6-1.3 2.5-1.3s1.7.3 2.5 1.3"/>',
    drop:'<path d="M12 3.5s5.5 6 5.5 10a5.5 5.5 0 0 1-11 0c0-4 5.5-10 5.5-10z"/><path d="M12 11v5M9.5 13.5h5"/>',
    microbe:'<circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    head:'<path d="M12 4a6 6 0 0 0-6 6c0 2.5 1 3.5 2 4.5V18a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-3.5c1-1 2-2 2-4.5a6 6 0 0 0-6-6z"/><path d="M9.5 10h.01M14.5 10h.01M10 14c.7.6 1.3.8 2 .8s1.3-.2 2-.8"/>',
    scalpel:'<path d="M4 20l5-5"/><path d="M9 15l7-7 2 2-7 7z"/><path d="M14 4l2-1 4 4-1 2"/>',
    steth:'<path d="M5 4v6a5 5 0 0 0 10 0V4"/><path d="M10 15v1a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="12" r="2"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    star:'<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>'
  };
  /* especialidad → [ícono, color de acento] (verdes, verde azulado, naranjas, ámbar, terracota) */
  var ESP={"Cardiología":["heart","#0a7a55"],"Neumología":["lungs","#17707a"],"Gastroenterología y hepatología":["stomach","#4d7a1c"],"Nefrología y electrolitos":["kidney","#0b6b5c"],"Neurología":["brain","#2f6a4a"],"Urgencias y terapia intensiva":["cross","#b8431a"],"Obstetricia y ginecología":["uterus","#a4512c"],"Pediatría y neonatología":["baby","#b35a14"],"Endocrinología":["thyroid","#8f5f00"],"Hematología":["drop","#9c2f2a"],"Infectología":["microbe","#4f7a2a"],"Psiquiatría":["head","#1f6f6a"],"Cirugía y trauma":["scalpel","#7d4e12"],"General":["steth","#00573c"]};
  var $=function(s){return document.querySelector(s)};
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var norm=function(s){return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase()};
  var pl=function(n,a,b){return n===1?a:b};
  var fin=function(x){return typeof x==="number"&&isFinite(x)};
  var unq=function(s){try{return decodeURIComponent(s)}catch(e){return s}};
  var GL=function(){try{return typeof G!=="undefined"?G:[]}catch(e){return []}};
  var gFile=function(g){try{return typeof guideFile==="function"?guideFile(g):""}catch(e){return ""}};
  var goH=function(h){if(typeof go==="function")go(h);else location.hash=h};
  var goInicio=function(){if(typeof go==="function")go("");else location.hash=""};
  var find=function(id){return DEFS.filter(function(d){return d.id===id})[0]||null};
  var catList=function(){var L=CATS.slice();DEFS.forEach(function(d){if(L.indexOf(d.cat)<0)L.push(d.cat)});return L};
  var hay=function(d){return norm([d.nombre,d.desc,d.cat,(d.tags||[]).join(" ")].join(" "))};
  var ctx=function(view,hub){return {view:view,hub:hub,d:null,V:{},last:null,prevN:null,prevPct:null,raf:0}};
  var reduced=function(){try{return document.documentElement.classList.contains("reduce-motion")||matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
  var catOf=function(c){return ESP[c]||ESP.General};
  var art=function(c){return (typeof ARTE!=="undefined"&&ARTE[c])||(typeof ARTE!=="undefined"&&ARTE.General)||null};
  var colStyle=function(c){var a=art(c);return "--mc-c:"+(a?a.color:catOf(c)[1])};
  var kOf=function(c){var i=catList().indexOf(c);return "mc-th mc-k"+(i<0?catList().length-1:i)};
  var banner=function(c){var a=art(c);return a?a.banner:""};
  var nCat=function(c){return DEFS.filter(function(d){return d.cat===c}).length};
  var salaH=function(c){return "#calculadoras~@"+encodeURIComponent(c)};
  var svgI=function(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+P[k]+'</svg>'};
  var ico=function(c,s){return '<span class="mc-ico mc-ico-'+s+'" aria-hidden="true">'+svgI(catOf(c)[0])+'</span>'};

  /* ===== favoritas y recientes ===== */
  function favs(){try{var a=JSON.parse(localStorage.getItem(FAVK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"}):[]}catch(e){return []}}
  function isFav(id){return favs().indexOf(id)>=0}
  function toggleFav(id){var a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);try{localStorage.setItem(FAVK,JSON.stringify(a))}catch(e){}return i<0}
  function recs(){try{var a=JSON.parse(localStorage.getItem(RECK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"&&!!find(x)}).slice(0,NREC):[]}catch(e){return []}}
  function pushRec(id){var a=recs().filter(function(x){return x!==id});a.unshift(id);try{localStorage.setItem(RECK,JSON.stringify(a.slice(0,NREC)))}catch(e){}}

  /* ===== guías (TEMAS) ===== */
  function materia(p){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return g.title;var m=/^x\/([^/]+)\//.exec(p);return m?(MATX[m[1]]||m[1]):p}
  function guiaHash(p,sub){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return "guia-"+g.id+(sub?"~"+encodeURIComponent(sub):"");var m=/^x\/([^/]+)\//.exec(p);return m?"mat-"+m[1]:""}
  function temas(d){
    var T=(typeof TEMAS!=="undefined"&&TEMAS&&Object.prototype.hasOwnProperty.call(TEMAS,d.id)&&TEMAS[d.id])||[];
    return T.map(function(t){return {p:t[0],tema:t[1]||"",sub:t[2]||"",h:guiaHash(t[0],t[2]||"")}}).filter(function(x){return x.h});
  }
  function etiqueta(t){var s=materia(t.p);if(t.tema)s+=" · "+t.tema;if(t.sub)s+=" › "+t.sub;return s}

  /* ===== estilos ===== */
  var LTV="--mc-bg:#fff;--mc-ink:#0e2219;--mc-line:#d6dfd9;--mc-trk:#a3b3aa;--mc-mut:#55685f;--mc-acc:#00573c;--mc-sel:#00573c;--mc-pt:#b8480c;--mc-st:#c94f12;--mc-lift:0%;--mc-sh:0 1px 2px rgba(14,34,25,.05),0 18px 34px -28px rgba(14,34,25,.5)";
  var DKV="--mc-bg:#16211c;--mc-page:#0f1714;--mc-ink:#eef2ef;--mc-line:#2b3a33;--mc-trk:#4d5f57;--mc-mut:#a9b5ae;--mc-acc:#7fd6b0;--mc-sel:#1d7a58;--mc-pt:#ffa070;--mc-st:#ff8a4c;--mc-lift:40%;--mc-sh:0 1px 2px rgba(0,0,0,.35),0 18px 34px -26px rgba(0,0,0,.8)";
  var CSS=`
#calcBtn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:560px){#calcBtn span{display:none}}
#calculadoras{--mc-page:var(--bg,#f3f5f2);--mc-bg:var(--paper,#fff);--mc-ink:var(--ink,#0e2219);--mc-line:var(--line,#d6dfd9);--mc-trk:#a3b3aa;--mc-mut:var(--muted,#55685f);--mc-acc:#00573c;--mc-sel:#00573c;--mc-pt:#b8480c;--mc-st:#c94f12;--mc-lift:0%;--mc-sh:0 1px 2px rgba(14,34,25,.05),0 18px 34px -28px rgba(14,34,25,.5);background:var(--mc-page)}
.mc-ov{${LTV};--mc-page:#f4f7f5}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov,html.dark #calculadoras,html[data-theme=dark] #calculadoras,body.dark #calculadoras{${DKV}}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .mc-ov,html:not([data-theme=light]) #calculadoras{${DKV}}}
#mcIn{max-width:1040px;margin:0 auto;width:100%}

/* fondo de la pantalla: papel con cuadrícula fina y luces suaves verde/naranja */
#calculadoras{background:radial-gradient(900px 520px at -10% -10%,rgba(0,87,60,.13),transparent 65%),radial-gradient(760px 520px at 110% 8%,rgba(242,107,33,.12),transparent 62%),radial-gradient(700px 600px at 50% 120%,rgba(0,87,60,.08),transparent 70%),linear-gradient(rgba(0,87,60,.05) 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,rgba(0,87,60,.05) 1px,transparent 1px) 0 0/26px 26px,var(--mc-page)}

/* temas por especialidad (variables puestas por mc-kN) */
.mc-th{--s:var(--sl);--a2:var(--a2l)}
html.dark #calculadoras .mc-th,html[data-theme=dark] #calculadoras .mc-th,body.dark #calculadoras .mc-th,html.dark .mc-ov .mc-th,html[data-theme=dark] .mc-ov .mc-th,body.dark .mc-ov .mc-th{--s:color-mix(in srgb,var(--a) 20%,#121b17);--a2:color-mix(in srgb,var(--a) 55%,#fff)}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-th,html:not([data-theme=light]) .mc-ov .mc-th{--s:color-mix(in srgb,var(--a) 20%,#121b17);--a2:color-mix(in srgb,var(--a) 55%,#fff)}}

.mc-th>.mc-sart svg{display:block;width:100%;height:100%}

/* portada: texto a la izquierda, mapa del cuerpo a la derecha */
.mc-hero{position:relative;overflow:hidden;isolation:isolate;display:grid;gap:10px;align-items:center;border-radius:28px;padding:clamp(20px,4vw,36px);margin-top:4px;color:var(--mc-ink);border:1px solid color-mix(in srgb,#00573c 18%,transparent);
  background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.20),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(0,87,60,.18),transparent 70%),linear-gradient(rgba(0,87,60,.06) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(0,87,60,.06) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#f6fbf8,#fff6ee);box-shadow:0 26px 50px -34px rgba(0,60,40,.6)}
html.dark #calculadoras .mc-hero,html[data-theme=dark] #calculadoras .mc-hero,body.dark #calculadoras .mc-hero,html.dark .mc-ov .mc-hero,html[data-theme=dark] .mc-ov .mc-hero,body.dark .mc-ov .mc-hero{background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.16),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(127,214,176,.14),transparent 70%),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#13241c,#1b1a14);border-color:#2b3a33}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-hero,html:not([data-theme=light]) .mc-ov .mc-hero{background:radial-gradient(380px 300px at 82% 46%,rgba(242,107,33,.16),transparent 70%),radial-gradient(520px 360px at 0% 0%,rgba(127,214,176,.14),transparent 70%),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(150deg,#13241c,#1b1a14);border-color:#2b3a33}}

@media (min-width:820px){.mc-hero{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr)}}
.mc-hl{min-width:0}
.mc-kick{margin:0 0 8px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#b8480c}
.mc-h1{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-weight:900;font-size:clamp(2rem,5vw,3rem);line-height:1.02;letter-spacing:-.015em;color:#00573c}
.mc-sub{margin:12px 0 18px;max-width:48ch;font-size:1rem;line-height:1.5;color:var(--mc-mut)}
html.dark #calculadoras .mc-h1,html[data-theme=dark] #calculadoras .mc-h1,body.dark #calculadoras .mc-h1,html.dark .mc-ov .mc-h1,html[data-theme=dark] .mc-ov .mc-h1,body.dark .mc-ov .mc-h1{color:#9fe3c3}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-h1,html:not([data-theme=light]) .mc-ov .mc-h1{color:#9fe3c3}}
html.dark #calculadoras .mc-kick,html[data-theme=dark] #calculadoras .mc-kick,body.dark #calculadoras .mc-kick,html.dark .mc-ov .mc-kick,html[data-theme=dark] .mc-ov .mc-kick,body.dark .mc-ov .mc-kick{color:#ffa070}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-kick,html:not([data-theme=light]) .mc-ov .mc-kick{color:#ffa070}}

.mc-stats{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0;padding:0}
.mc-stat{flex:1 1 90px;display:flex;flex-direction:column;gap:3px;padding:10px 14px;border-radius:16px;background:color-mix(in srgb,var(--mc-bg) 80%,transparent);border:1px solid var(--mc-line);backdrop-filter:blur(4px)}
.mc-stat b{font-family:var(--f-display,system-ui,sans-serif);font-size:1.5rem;font-weight:900;color:var(--mc-acc);line-height:1}
.mc-stat span{font-size:.76rem;color:var(--mc-mut)}
.mc-sbox{position:relative;display:flex;align-items:center;gap:10px;height:56px;padding:0 12px 0 16px;border-radius:18px;background:#fff;color:#0e2219;border:1px solid #cfe0d6;box-shadow:0 16px 32px -22px rgba(0,40,28,.6);cursor:text}
.mc-sbox>svg{width:22px;height:22px;flex:none;fill:none;stroke:#00573c;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mc-sbox input{flex:1;min-width:0;height:100%;border:0;background:transparent;font:inherit;font-size:1.02rem;color:#0e2219;outline:none}
.mc-sbox input::placeholder{color:#5c6d65;opacity:1}
.mc-sbox:focus-within{outline:3px solid #f26b21;outline-offset:2px}
.mc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.mc-kbd{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.8rem;font-weight:700;color:#00573c;border:1px solid #cfe0d6;border-bottom-width:2px;border-radius:8px;padding:2px 9px;background:#f4f8f6}
@media (max-width:560px){.mc-kbd{display:none}}

/* mapa del cuerpo */
.mc-mapa{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}
.mc-mapw{position:relative;width:100%;display:flex;justify-content:center}
.mc-mapw::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:min(92%,420px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0))}
html.dark #calculadoras .mc-mapw::before,html[data-theme=dark] #calculadoras .mc-mapw::before,body.dark #calculadoras .mc-mapw::before,html.dark .mc-ov .mc-mapw::before,html[data-theme=dark] .mc-ov .mc-mapw::before,body.dark .mc-ov .mc-mapw::before{background:radial-gradient(closest-side,rgba(127,214,176,.10),rgba(127,214,176,0))}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-mapw::before,html:not([data-theme=light]) .mc-ov .mc-mapw::before{background:radial-gradient(closest-side,rgba(127,214,176,.10),rgba(127,214,176,0))}}

.mc-mapw svg{width:auto;height:clamp(340px,52vh,470px);max-width:100%;overflow:visible}
.mc-sil{fill:#fffdf8;stroke:#a9c2b5;stroke-width:2}
html.dark #calculadoras .mc-sil,html[data-theme=dark] #calculadoras .mc-sil,body.dark #calculadoras .mc-sil,html.dark .mc-ov .mc-sil,html[data-theme=dark] .mc-ov .mc-sil,body.dark .mc-ov .mc-sil{fill:#1c2a24;stroke:#4d6a5d}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) #calculadoras .mc-sil,html:not([data-theme=light]) .mc-ov .mc-sil{fill:#1c2a24;stroke:#4d6a5d}}

.mc-zona{cursor:pointer;outline:none}
.mc-zona .o{fill:var(--s);stroke:var(--a);stroke-width:2;stroke-linejoin:round}
.mc-zona .od{fill:none;stroke:var(--a);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.mc-zona .mc-zpunto{fill:var(--a);stroke:#fff;stroke-width:2.5}
.mc-zn{fill:#fff;font:800 11px/1 var(--f-mono,ui-monospace,monospace);text-anchor:middle;pointer-events:none}
.mc-zona:hover .o,.mc-zona:focus-visible .o{fill:color-mix(in srgb,var(--a) 45%,var(--s));stroke-width:3}
.mc-zona:focus-visible .mc-zpunto{stroke:#f26b21;stroke-width:4}
.mc-z0{opacity:.35;cursor:default}
.mc-mcap{min-height:40px;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:color-mix(in srgb,var(--mc-bg) 85%,transparent);border:1px solid var(--mc-line);font-size:.88rem;color:var(--mc-mut)}
.mc-mcap.on{color:var(--mc-ink)}
.mc-mcap b{color:var(--mc-acc)}

/* recientes y favoritas */
.mc-rail{margin-top:22px}
.mc-rl{margin:0 0 8px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mc-mut)}
.mc-rrow{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin}
.mc-rc{position:relative;overflow:hidden;flex:0 0 auto;max-width:280px;display:flex;align-items:center;gap:9px;padding:7px 14px 7px 7px;border-radius:14px;background:var(--s);border:1px solid color-mix(in srgb,var(--a) 30%,transparent);color:var(--mc-ink);text-decoration:none;font-size:.86rem;font-weight:700}
.mc-rc span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-rc:hover{border-color:var(--a)}

/* salas por especialidad */
.mc-sh{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:30px 0 14px}
.mc-sh h2{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:1.35rem;font-weight:900;color:var(--mc-ink)}
.mc-sh p{margin:0;font-size:.88rem;color:var(--mc-mut)}
.mc-salas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.mc-sala,.mc-shead,.mc-hd{position:relative;overflow:hidden;isolation:isolate;background:var(--s);border:1px solid color-mix(in srgb,var(--a) 28%,transparent)}
.mc-sala::before,.mc-shead::before,.mc-hd::before,.mc-tile::before{content:"";position:absolute;inset:0;z-index:-2;background:var(--a);-webkit-mask:var(--pat) 0 0/140px 140px repeat;mask:var(--pat) 0 0/140px 140px repeat;opacity:.16;pointer-events:none}
.mc-sala::after,.mc-shead::after,.mc-hd::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--s) 30%,color-mix(in srgb,var(--s) 70%,transparent) 52%,transparent 78%);pointer-events:none}
.mc-sala{display:flex;min-height:158px;border-radius:24px;color:var(--mc-ink);text-decoration:none;box-shadow:var(--mc-sh)}
.mc-sart{position:absolute;z-index:-1;top:0;right:0;bottom:0;height:100%;aspect-ratio:16/5;pointer-events:none}
.mc-sala .mc-sart{z-index:-1}
.mc-sala .mc-stx,.mc-shead .mc-stx{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:16px 18px;max-width:62%}
.mc-sala b{margin-top:6px;font-family:var(--f-display,system-ui,sans-serif);font-size:1.08rem;font-weight:900;line-height:1.2;color:var(--a2)}
.mc-sala small{font-size:.8rem;line-height:1.35;color:var(--mc-mut)}
.mc-sala em{margin-top:auto;padding-top:8px;font-style:normal;font-family:var(--f-mono,ui-monospace,monospace);font-size:.74rem;font-weight:700;color:var(--a2)}
.mc-sala:hover{border-color:var(--a)}
.mc-th .mc-ico{background:color-mix(in srgb,var(--a) 18%,var(--mc-bg));color:var(--a2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--a) 30%,transparent)}

/* encabezado de una sala */
.mc-shead{display:flex;min-height:220px;margin-top:4px;border-radius:28px;box-shadow:var(--mc-sh)}
.mc-shead .mc-stx{max-width:min(60%,520px);padding:18px 22px 22px}
.mc-kick2{margin:14px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mc-mut)}
.mc-h1s{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(1.6rem,4.4vw,2.5rem);font-weight:900;line-height:1.05;color:var(--a2)}
.mc-lema{margin:4px 0 0;font-size:.95rem;color:var(--mc-mut)}
.mc-cnt{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.78rem;font-weight:700;color:var(--a2)}
@media (max-width:620px){.mc-sala .mc-stx,.mc-shead .mc-stx{max-width:74%}.mc-sart{opacity:.55}}

/* grupos de resultados y mosaico */
.mc-count{margin:20px 0 0;font-family:var(--f-mono,ui-monospace,monospace);font-size:.76rem;color:var(--mc-mut)}
.mc-sec{margin-top:22px}
.mc-cath{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-family:var(--f-display,system-ui,sans-serif);font-size:1rem;font-weight:800;color:var(--a2)}
.mc-cath a{color:inherit;text-decoration:none;white-space:nowrap}
.mc-cath a:hover{text-decoration:underline}
.mc-cath small{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.7rem;font-weight:700;color:var(--mc-mut);border:1px solid var(--mc-line);border-radius:999px;padding:1px 8px}
.mc-cath::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--a),transparent);opacity:.5;margin-left:4px}
.mc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px;margin-top:16px}
.mc-sec .mc-grid{margin-top:0}
.mc-tile{position:relative;isolation:isolate;overflow:hidden;min-width:0;display:flex;background:var(--mc-bg);border:1px solid var(--mc-line);border-top:4px solid var(--a);border-radius:18px;box-shadow:var(--mc-sh)}
.mc-tile::before{opacity:.07;-webkit-mask-position:right top;mask-position:right top}
.mc-tile:hover{border-color:var(--a);box-shadow:0 14px 28px -20px rgba(14,34,25,.55)}
.mc-tlink{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;padding:14px 14px 12px;border-radius:18px;color:var(--mc-ink);text-decoration:none}
.mc-tt{display:flex;align-items:center;gap:10px;min-width:0;padding-right:34px}
.mc-tn{font-family:var(--f-display,system-ui,sans-serif);font-weight:800;font-size:.98rem;line-height:1.25}
.mc-cd{font-size:.84rem;line-height:1.4;color:var(--mc-mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mc-tm{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.mc-tag{display:inline-flex;align-items:center;gap:4px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.68rem;font-weight:600;padding:3px 8px;border-radius:999px;border:1px solid var(--mc-line);color:var(--mc-mut)}
.mc-tag svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mc-tag-g{color:var(--mc-acc);border-color:color-mix(in srgb,var(--mc-acc) 45%,var(--mc-line))}
.mc-tstar{position:absolute;top:10px;right:10px;z-index:1;width:34px;height:34px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-mut);cursor:pointer}
.mc-tstar svg,.mc-star svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round}
.mc-tstar.on,.mc-star.on{color:var(--mc-st);border-color:var(--mc-st)}
.mc-tstar.on svg,.mc-star.on svg{fill:currentColor}
.mc-empty{margin:18px 0;color:var(--mc-mut);font-size:.92rem}

/* íconos */
.mc-ico{--s:40px;display:inline-grid;place-items:center;flex:none;width:var(--s);height:var(--s);border-radius:calc(var(--s) * .3);background:color-mix(in srgb,var(--mc-c,#00573c) 16%,transparent);color:color-mix(in srgb,var(--mc-c,#00573c),#fff var(--mc-lift,0%))}
.mc-ico svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mc-ico-xs{--s:22px}.mc-ico-sm{--s:28px}.mc-ico-md{--s:40px}.mc-ico-lg{--s:56px}

/* vista de calculadora */
.mc-top{margin:6px 0 12px}
.mc-back{display:inline-flex;align-items:center;gap:6px;padding:6px 14px 6px 10px;border-radius:999px;border:1px solid var(--mc-line);background:var(--mc-bg);font-weight:800;font-size:.9rem;color:var(--mc-acc);text-decoration:none}
.mc-back:hover{border-color:var(--mc-acc)}
.mc-view{color:var(--mc-ink)}
.mc-hd{display:flex;gap:14px;align-items:flex-start;margin:0 0 16px;padding:20px;min-height:150px;border-radius:24px;box-shadow:var(--mc-sh)}
.mc-hd .mc-sart{right:56px}
.mc-pan .mc-hd .mc-sart{opacity:.3;right:0}
.mc-hdt{max-width:68%}
.mc-cat a{color:inherit;text-decoration:none}.mc-cat a:hover{text-decoration:underline}
.mc-back2{margin-left:8px;color:var(--a2)!important;background:var(--s)!important;border-color:color-mix(in srgb,var(--a) 35%,transparent)!important}
@media (max-width:620px){.mc-hd .mc-sart{opacity:.3;right:0}.mc-hdt{max-width:none}}
.mc-pan .mc-hdt{max-width:none}
.mc-hdt{min-width:0;flex:1}
.mc-cat{margin:0 0 4px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--a2)}
.mc-nom{margin:0;font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(1.3rem,3vw,1.8rem);font-weight:900;line-height:1.15;color:var(--mc-ink)}
.mc-desc{margin:6px 0 0;font-size:.95rem;line-height:1.45;color:var(--mc-mut)}
.mc-star{flex:none;width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:14px;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-mut);cursor:pointer}
.mc-cols{display:grid;gap:14px;align-items:start}
.mc-panel,.mc-rcard{background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:20px;padding:18px;box-shadow:var(--mc-sh);min-width:0}
.mc-rh{margin:0 0 6px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mc-mut)}
.mc-f{padding:14px 0;border-top:1px solid var(--mc-line)}
.mc-f:first-child{border-top:0;padding-top:0}
.mc-q,.mc-lab{display:block;font-size:.92rem;font-weight:700;margin-bottom:8px;color:var(--mc-ink)}
.mc-lab small{font-weight:600;color:var(--mc-mut)}
.mc-si{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mc-tg{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer;font-size:.93rem;font-weight:600;color:var(--mc-ink)}
.mc-tg input{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;margin:0;pointer-events:none}
.mc-trk{flex:none;position:relative;width:46px;height:26px;border-radius:999px;background:var(--mc-trk)}
.mc-trk::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.mc-tg input:checked+.mc-trk{background:var(--mc-sel)}
.mc-tg input:checked+.mc-trk::after{transform:translateX(20px)}
.mc-tl{min-width:0}
.mc-pts{flex:none;font-family:var(--f-mono,ui-monospace,monospace);font-size:.76rem;font-weight:700;color:var(--mc-pt);background:color-mix(in srgb,var(--mc-pt) 12%,transparent);border-radius:999px;padding:2px 9px;white-space:nowrap}
.mc-opts{display:flex;flex-wrap:wrap;gap:8px}
.mc-opt{display:inline-flex;align-items:center;gap:7px;max-width:100%;font:inherit;font-size:.88rem;font-weight:600;text-align:left;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-trk);border-radius:999px;padding:8px 14px;cursor:pointer}
.mc-opt small{font-family:var(--f-mono,ui-monospace,monospace);font-size:.74rem;font-weight:700;color:var(--mc-pt)}
.mc-opt.on{background:var(--mc-sel);border-color:var(--mc-sel);color:#fff}
.mc-opt.on small{color:#fff}
.mc-nb{display:flex;align-items:stretch;border:1px solid var(--mc-trk);border-radius:14px;background:var(--mc-bg);overflow:hidden}
.mc-nb:focus-within{outline:2px solid #f26b21;outline-offset:2px}
.mc-nb input{flex:1;min-width:0;border:0;background:transparent;padding:12px 14px;font:inherit;font-size:1.05rem;font-weight:700;color:var(--mc-ink);outline:none;font-variant-numeric:tabular-nums}
.mc-u{flex:none;display:flex;align-items:center;padding:0 14px;font-family:var(--f-mono,ui-monospace,monospace);font-size:.82rem;font-weight:700;color:var(--mc-mut);border-left:1px solid var(--mc-line);background:color-mix(in srgb,var(--mc-line) 35%,transparent)}
.mc-sel{flex:none;border:0;border-left:1px solid var(--mc-line);padding:0 10px;font:inherit;font-size:.85rem;font-weight:700;background:var(--mc-bg);color:var(--mc-ink);outline:none}

/* resultado */
.mc-resw{min-width:0}
.mc-res{--nv:#00573c;--nvt:#00573c;position:relative;margin:4px 0 0;padding:16px 16px 14px;border-radius:18px;border:1px solid color-mix(in srgb,var(--nv) 40%,var(--mc-line));border-left:6px solid var(--nv);background:color-mix(in srgb,var(--nv) 10%,var(--mc-bg))}
.mc-res.mc-off{--nv:var(--mc-line);border-style:dashed;border-left-width:1px;background:transparent}
.mc-big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.mc-big b{font-family:var(--f-display,system-ui,sans-serif);font-size:clamp(3rem,9vw,4.3rem);font-weight:900;line-height:.95;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--nvt),#fff var(--mc-lift,0%))}
.mc-big span{font-size:1rem;font-weight:700;color:var(--mc-mut)}
.mc-txt{margin:10px 0 0;font-size:1rem;font-weight:700;line-height:1.4;color:var(--mc-ink)}
.mc-falta{margin:0;font-size:.95rem;font-weight:600;color:var(--mc-mut)}
.mc-scale{position:relative;margin:16px 2px 0;padding:12px 0 26px}
.mc-band{position:relative;height:12px;border-radius:999px;overflow:hidden;background:var(--mc-line)}
.mc-sg{position:absolute;top:0;bottom:0;background:var(--sg)}
.mc-mk{position:absolute;top:0;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid var(--mc-ink);transform:translateX(-50%)}
.mc-tk{position:absolute;top:28px;transform:translateX(-50%);font-family:var(--f-mono,ui-monospace,monospace);font-size:.7rem;font-weight:700;color:var(--mc-mut);white-space:nowrap}
.mc-ex{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:16px 0 0}
.mc-ex>div{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:14px;border:1px solid var(--mc-line);background:var(--mc-bg)}
.mc-ex dt{font-size:.78rem;color:var(--mc-mut)}
.mc-ex dd{margin:0;font-size:1rem;font-weight:800;color:var(--mc-ink)}
.mc-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}
.mc-btn{font:inherit;font-size:.88rem;font-weight:700;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-trk);border-radius:999px;padding:9px 16px;cursor:pointer}
.mc-pri{background:var(--mc-sel);border-color:var(--mc-sel);color:#fff}
.mc-msg{font-size:.82rem;font-weight:700;color:var(--mc-acc)}
.mc-more{margin-top:14px}
.mc-det{border-top:1px solid var(--mc-line);padding:9px 0}
.mc-det summary{cursor:pointer;font-weight:700;font-size:.9rem;color:var(--mc-ink)}
.mc-det p{margin:6px 0 0;font-size:.88rem;line-height:1.45;color:var(--mc-mut);overflow-wrap:anywhere;white-space:pre-wrap}
.mc-dag{margin:14px 0 0;font-size:.76rem;line-height:1.4;color:var(--mc-mut)}
.mc-gs{margin-top:14px;padding:16px;border-radius:20px;border:1px solid var(--mc-line);background:var(--mc-bg);box-shadow:var(--mc-sh)}
.mc-gs h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-family:var(--f-display,system-ui,sans-serif);font-size:1.05rem;font-weight:800;color:var(--mc-ink)}
.mc-gs h3 svg{width:20px;height:20px;fill:none;stroke:var(--mc-acc);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mc-note{margin:0;font-size:.8rem;line-height:1.4;color:var(--mc-mut)}
.mc-glist{display:grid;gap:8px;margin-top:10px}
.mc-glist button{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;font-size:.9rem;font-weight:600;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:14px;padding:10px 14px;cursor:pointer}
.mc-glist button:hover{border-color:#f26b21}
.mc-go{flex:none;font-size:1.1rem;font-weight:800;color:var(--mc-acc)}

/* barra inferior (solo cel, hub) */
.mc-pill{position:fixed;z-index:60;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));display:none;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:0;border-radius:18px;background:#00573c;color:#fff;font:inherit;font-weight:800;text-align:left;box-shadow:0 16px 30px -10px rgba(0,0,0,.55);cursor:pointer}
.mc-pill[hidden]{display:none!important}
.mc-pv b{font-family:var(--f-display,system-ui,sans-serif);font-size:1.3rem;font-weight:900}
.mc-pv small{font-weight:700;font-size:.9rem;color:#e6f3ec}
.mc-pgo{font-size:.82rem;font-weight:700;color:#ffd1b3;white-space:nowrap}
@media (max-width:899px){.mc-pill:not([hidden]){display:flex}#calculadoras .cal-body{padding-bottom:96px!important}}

/* escritorio: formulario a la izquierda, resultado pegajoso a la derecha (solo hub) */
@media (min-width:900px){
  #calculadoras .mc-cols{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:18px}
  #calculadoras .mc-resw{position:sticky;top:16px}
}

/* foco visible */
.mc-sala:focus-visible,.mc-cath a:focus-visible,.mc-cat a:focus-visible,.mc-tlink:focus-visible,.mc-tstar:focus-visible,.mc-star:focus-visible,.mc-opt:focus-visible,.mc-btn:focus-visible,.mc-back:focus-visible,.mc-x:focus-visible,.mc-glist button:focus-visible,.mc-rc:focus-visible,.mc-tg input:focus-visible+.mc-trk,.mc-sel:focus-visible,.mc-det summary:focus-visible,.mc-sbox input:focus-visible,.mc-pill:focus-visible,#mcBack:focus-visible{outline:2px solid #f26b21;outline-offset:2px}

/* ventana en las guías */
.mc-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:rgba(10,20,15,.6);font:inherit;text-align:left;color:var(--mc-ink)}
.mc-ov[hidden]{display:none}
.mc-pan{position:relative;width:min(580px,100%);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:14px;border-radius:20px;background:var(--mc-page,var(--mc-bg));color:var(--mc-ink);box-shadow:0 24px 64px rgba(0,0,0,.35)}
.mc-pan .mc-hd{padding-right:58px}
.mc-x{position:absolute;top:12px;right:12px;z-index:2;width:36px;height:36px;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);font:inherit;font-size:1rem;line-height:1;cursor:pointer}
@media (max-width:560px){.mc-ov{padding:6px}.mc-pan{width:100%;max-height:96vh;border-radius:16px}}

/* movimiento: solo si el sistema lo permite y la app no lo bloquea */
@media (prefers-reduced-motion:no-preference){
  html:not(.reduce-motion) #calculadoras:not([hidden]) .cal-body>.in{animation:mcIn .25s ease-out both}
  html:not(.reduce-motion) .mc-anim .mc-tile{animation:mcUp .42s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:min(calc(var(--i,0) * 28ms),420ms)}
  html:not(.reduce-motion) .mc-view{animation:mcUp .3s ease-out backwards}
  html:not(.reduce-motion) .mc-tile{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
  html:not(.reduce-motion) .mc-tile:hover{transform:translateY(-2px)}
  html:not(.reduce-motion) .mc-anim .mc-sala{animation:mcUp .45s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:min(calc(var(--i,0) * 40ms),520ms)}
  html:not(.reduce-motion) .mc-sala{transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
  html:not(.reduce-motion) .mc-sala:hover{transform:translateY(-3px);box-shadow:0 22px 34px -24px rgba(14,34,25,.6)}
  html:not(.reduce-motion) .mc-sala .mc-sart{transition:transform .5s cubic-bezier(.2,.7,.2,1)}
  html:not(.reduce-motion) .mc-sala:hover .mc-sart{transform:scale(1.04) translateX(-4px)}
  html:not(.reduce-motion) .mc-sala:hover .mc-flujo,html:not(.reduce-motion) .mc-shead .mc-flujo,html:not(.reduce-motion) .mc-hd .mc-flujo{stroke-dasharray:14 10;animation:mcFlujo 2.4s linear infinite}
  html:not(.reduce-motion) .mc-shead .mc-pulso,html:not(.reduce-motion) .mc-hd .mc-pulso{transform-box:fill-box;transform-origin:center;animation:mcPulso 2.6s ease-in-out infinite}
  html:not(.reduce-motion) .mc-zona .o{transition:fill .2s ease,stroke-width .2s ease}
  html:not(.reduce-motion) .mc-zona .mc-zpunto{transition:transform .2s ease;transform-box:fill-box;transform-origin:center}
  html:not(.reduce-motion) .mc-zona:hover .mc-zpunto,html:not(.reduce-motion) .mc-zona:focus-visible .mc-zpunto{transform:scale(1.25)}
  html:not(.reduce-motion) .mc-res{transition:background-color .35s ease,border-color .35s ease}
  html:not(.reduce-motion) .mc-mk{transition:left .45s cubic-bezier(.2,.7,.2,1)}
  html:not(.reduce-motion) .mc-trk,html:not(.reduce-motion) .mc-trk::after{transition:background-color .2s ease,transform .2s ease}
  html:not(.reduce-motion) .mc-opt,html:not(.reduce-motion) .mc-btn,html:not(.reduce-motion) .mc-glist button{transition:border-color .15s ease,background-color .15s ease,color .15s ease}
}
@keyframes mcFlujo{to{stroke-dashoffset:-48}}
@keyframes mcPulso{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes mcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mcUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;
  function temaCSS(){
    return catList().map(function(c,i){var a=art(c);if(!a)return "";
      var pat="url('data:image/svg+xml,"+encodeURIComponent(a.patron).replace(/'/g,"%27").replace(/\(/g,"%28").replace(/\)/g,"%29")+"')";
      return ".mc-k"+i+"{--mc-c:"+a.color+";--a:"+a.color+";--a2l:"+a.tinta+";--sl:"+a.suave+";--pat:"+pat+"}"}).join("\n");
  }
  function css(){if(document.getElementById("mcCss"))return;var s=document.createElement("style");s.id="mcCss";s.textContent=CSS+"\n"+temaCSS();document.head.appendChild(s)}

  /* ===== vista de calculadora (compartida) ===== */
  function det(t,x){return '<details class="mc-det"><summary>'+t+'</summary><p>'+esc(x)+'</p></details>'}
  function fieldHTML(c,V,did,pts){
    var id=c.id,fid="mc-"+did+"-"+id,x=V[id];
    if(c.tipo==="si"){var p=c.pts==null?1:c.pts;
      return '<div class="mc-f mc-si"><label class="mc-tg"><input type="checkbox" role="switch" data-f="'+esc(id)+'"'+(x?" checked":"")+'><span class="mc-trk" aria-hidden="true"></span><span class="mc-tl">'+esc(c.t)+'</span></label>'+(pts?'<b class="mc-pts" aria-label="'+esc(p)+' puntos">+'+esc(p)+'</b>':"")+'</div>';}
    if(c.tipo==="opc"){var ops=c.op||[];
      return '<div class="mc-f"><div class="mc-q" id="'+fid+'-l">'+esc(c.t)+'</div><div class="mc-opts" role="radiogroup" aria-labelledby="'+fid+'-l">'+
        ops.map(function(o,i){var on=x===i;return '<button type="button" role="radio" aria-checked="'+on+'" class="mc-opt'+(on?" on":"")+'" data-opt="'+esc(id)+'" data-i="'+i+'"><span>'+esc(o[0])+'</span>'+(pts?'<small>+'+esc(o[1])+'</small>':"")+'</button>'}).join("")+'</div></div>';}
    var u=c.unidades,sel=(x&&x.u)||0,val=x&&x.s!=null?x.s:"",attr=function(k,v){return fin(v)?' '+k+'="'+v+'"':""};
    var inp='<input id="'+fid+'" type="number" inputmode="decimal" step="'+(c.paso!=null?c.paso:"any")+'"'+attr("min",c.min)+attr("max",c.max)+' data-f="'+esc(id)+'" value="'+esc(val)+'">';
    var un=u?'<select class="mc-sel" data-u="'+esc(id)+'" aria-label="Unidad de '+esc(c.t)+'">'+u.map(function(k,i){return '<option value="'+i+'"'+(i===sel?" selected":"")+'>'+esc(k[0])+'</option>'}).join("")+'</select>':(c.u?'<span class="mc-u">'+esc(c.u)+'</span>':"");
    return '<div class="mc-f"><label class="mc-lab" for="'+fid+'">'+esc(c.t)+(c.opcional?' <small>(opcional)</small>':"")+'</label><div class="mc-nb">'+inp+un+'</div></div>';
  }
  function viewHTML(d,C){
    var fav=isFav(d.id),pts=d.tipo==="puntos",nid=C.hub?"mcNom":"mcNomM",L=fav?"Quitar de favoritas":"Marcar como favorita";
    return '<article class="mc-view" data-id="'+esc(d.id)+'" style="'+colStyle(d.cat)+'">'+
      '<header class="mc-hd '+kOf(d.cat)+'"><span class="mc-sart" aria-hidden="true">'+banner(d.cat)+'</span>'+ico(d.cat,"lg")+'<div class="mc-hdt"><p class="mc-cat">'+(C.hub?'<a href="'+salaH(d.cat)+'">'+esc(d.cat)+'</a>':esc(d.cat))+'</p><h2 class="mc-nom" id="'+nid+'">'+esc(d.nombre)+'</h2><p class="mc-desc">'+esc(d.desc)+'</p></div>'+
      '<button type="button" class="mc-star'+(fav?" on":"")+'" data-star aria-pressed="'+fav+'" aria-label="'+L+'" title="'+L+'">'+svgI("star")+'</button></header>'+
      '<div class="mc-cols"><section class="mc-panel" aria-label="Datos">'+d.campos.map(function(c){return fieldHTML(c,C.V,d.id,pts)}).join("")+'</section>'+
      '<div class="mc-resw"><section class="mc-rcard" aria-label="Resultado"><h3 class="mc-rh">Resultado</h3><div class="mc-res-box" aria-live="polite"></div>'+
      '<div class="mc-acts"><button type="button" class="mc-btn" data-clear>Limpiar</button><button type="button" class="mc-btn mc-pri" data-copy>Copiar resultado</button>'+(C.usar?'<button type="button" class="mc-btn mc-pri" data-usar>Agregar a la nota</button>':"")+'<span class="mc-msg" role="status"></span></div></section></div></div>'+
      ((d.formula||d.notas||d.ref)?'<div class="mc-more">'+(d.formula?det("Fórmula",d.formula):"")+(d.notas?det("Notas",d.notas):"")+(d.ref?det("Referencia",d.ref):"")+'</div>':"")+
      '<p class="mc-dag">† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.</p></article>';
  }
  function guidesHTML(d){
    var T=temas(d);if(!T.length)return"";
    return '<section class="mc-gs" aria-label="En tus guías"><h3>'+svgI("book")+'En tus guías</h3><p class="mc-note">Tócalo para abrir ese subtema en la guía.</p><div class="mc-glist">'+
      T.map(function(t){return '<button type="button" data-h="'+esc(t.h)+'"><span>'+esc(etiqueta(t))+'</span><span class="mc-go" aria-hidden="true">›</span></button>'}).join("")+'</div></section>';
  }
  function renderView(C,d){
    C.d=d;C.V={};C.last=null;C.prevN=null;C.prevPct=null;pushRec(d.id);
    C.view.innerHTML=(C.hub?'<nav class="mc-top"><a class="mc-back" href="#calculadoras">‹ Calculadoras</a><a class="mc-back mc-back2 '+kOf(d.cat)+'" href="'+salaH(d.cat)+'">Sala de '+esc(d.cat)+'</a></nav>':"")+viewHTML(d,C)+(C.hub?guidesHTML(d):"");
    updateResult(C);
  }
  function vals(d,V){
    var v={};
    d.campos.forEach(function(c){var x=V[c.id];
      if(c.tipo==="si"){v[c.id]=!!x;return}
      if(c.tipo==="opc"){if(x!=null)v[c.id]=x;return}
      if(x&&x.s!==""&&x.s!=null){var k=c.unidades&&c.unidades[x.u||0],n=parseFloat(String(x.s).replace(",","."));if(isFinite(n))v[c.id]=n*(k?k[1]:1)}
    });
    return v;
  }
  function fmt(x,dec){var d=dec==null?(Number.isInteger(x)?0:2):dec;return x.toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d})}

  /* escala: tramos entre topes finitos; el mínimo es 0 (o el primer tope menos su ancho si ese tope es ≤ 0) */
  function scaleOf(d){
    var I=d.interp;if(!I||!I.length)return null;
    var T=I.map(function(r){return r[0]}),F=T.filter(fin);if(!F.length)return null;
    var T0=F[0],w=F.length>1?F[1]-F[0]:(T0>0?T0:1),lo=T0>0?0:T0-w;
    var L=F[F.length-1],last=T[T.length-1],hi=fin(last)?last:L+Math.max(.2*(L-lo),1);
    if(!(hi>lo))return null;
    var segs=[];
    for(var i=0;i<I.length;i++){var a=i===0?lo:(fin(T[i-1])?T[i-1]:L),b=fin(T[i])?T[i]:hi;if(b>a)segs.push({a:a,b:b,l:I[i][2]||0})}
    return {lo:lo,hi:hi,segs:segs,F:F};
  }
  function scaleHTML(d,v){
    var s=scaleOf(d);if(!s)return "";
    var pos=function(x){return Math.max(0,Math.min(100,(x-s.lo)/(s.hi-s.lo)*100))};
    var segs=s.segs.map(function(g){var a=pos(g.a),b=pos(g.b);return '<i class="mc-sg" style="left:'+a+'%;width:'+Math.max(0,b-a)+'%;--sg:'+(NIV[g.l]||NIV[0])+'"></i>'}).join("");
    var ticks="",last=-100;
    s.F.forEach(function(t){var p=pos(t);if(p-last<9)return;last=p;ticks+='<span class="mc-tk" style="left:'+p+'%">'+esc(t.toLocaleString("es-MX"))+'</span>'});
    var mk=fin(v)?'<span class="mc-mk" data-p="'+pos(v)+'" style="left:'+pos(v)+'%"></span>':"";
    return '<div class="mc-scale" aria-hidden="true"><div class="mc-band">'+segs+'</div>'+mk+ticks+'</div>';
  }
  function resInner(d,r){
    var big='<div class="mc-big"><b>'+fmt(r.valor,d.dec)+'</b>'+(d.unidad?'<span>'+esc(d.unidad)+'</span>':"")+'</div>';
    var ex=(r.extra||[]).map(function(e){return '<div><dt>'+esc(e[0])+'</dt><dd>'+esc(e[1])+'</dd></div>'}).join("");
    return big+(r.txt?'<p class="mc-txt">'+esc(r.txt)+'</p>':"")+scaleHTML(d,r.valor)+(ex?'<dl class="mc-ex">'+ex+'</dl>':"");
  }
  function countUp(C,el,to,dec){
    if(!el)return;
    var from=fin(C.prevN)?C.prevN:0;C.prevN=to;cancelAnimationFrame(C.raf);
    if(reduced()||from===to){el.textContent=fmt(to,dec);return}
    var t0=null,D=400;el.textContent=fmt(from,dec);
    var step=function(ts){if(t0==null)t0=ts;var p=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e,dec);if(p<1)C.raf=requestAnimationFrame(step)};
    C.raf=requestAnimationFrame(step);
  }
  function slide(C,mk){
    if(!mk)return;var p=+mk.getAttribute("data-p");
    if(C.prevPct!=null&&!reduced()){mk.style.left=C.prevPct+"%";void mk.offsetWidth;mk.style.left=p+"%"}
    C.prevPct=p;
  }
  function updateResult(C){
    var box=C.view.querySelector(".mc-res-box");if(!box||!C.d)return;
    var d=C.d,r;try{r=calcEvaluar(d,vals(d,C.V))}catch(e){r={error:["Revisa los datos"]}}
    C.last=r;
    var ok=!r.falta&&!r.error,lv=ok&&NIV[r.nivel]?r.nivel:0;
    var res=box.querySelector(".mc-res");
    if(!res){box.innerHTML='<div class="mc-res"></div>';res=box.firstChild}
    res.className="mc-res"+(ok?"":" mc-off");
    res.style.setProperty("--nv",ok?NIV[lv]:"var(--mc-line)");
    res.style.setProperty("--nvt",ok?NIVT[lv]:"var(--mc-mut)");
    res.innerHTML=ok?resInner(d,r):'<p class="mc-falta">'+(r.falta?'Falta: '+esc(r.falta.join(", ")):'Revisa: '+esc(r.error.join(", ")))+'</p>';
    if(ok){countUp(C,res.querySelector(".mc-big b"),r.valor,d.dec);slide(C,res.querySelector(".mc-mk"))}
    pillUpd(C);
  }
  function pillUpd(C){
    if(!PILL||!C.hub)return;
    if(!C.d){PILL.hidden=true;return}
    PILL.hidden=false;var r=C.last,ok=!!r&&!r.falta&&!r.error;
    PILL.querySelector(".mc-pv").innerHTML=ok?'<b>'+esc(fmt(r.valor,C.d.dec))+'</b>'+(C.d.unidad?' <small>'+esc(C.d.unidad)+'</small>':""):'<small>'+(r&&r.error?"Revisa los datos":"Completa los datos")+'</small>';
  }
  function setMsg(C,t){var m=C.view.querySelector(".mc-msg");if(!m)return;m.textContent=t;clearTimeout(m._t);m._t=setTimeout(function(){m.textContent=""},2500)}
  function fb(t){var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
  function copy(C){
    var r=C.last;if(!C.d||!r||r.falta||r.error){setMsg(C,"Primero completa los datos");return}
    var L=[C.d.nombre+": "+fmt(r.valor,C.d.dec)+(C.d.unidad?" "+C.d.unidad:"")];
    if(r.txt)L.push(r.txt);(r.extra||[]).forEach(function(e){L.push(e[0]+": "+e[1])});
    L.push("† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.");
    var t=L.join("\n"),ok=function(){setMsg(C,"Copiado")},bad=function(){setMsg(C,"No se pudo copiar")};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fb(t)?ok():bad()});
    else fb(t)?ok():bad();
  }
  /* «Agregar a la nota»: una sola línea (nombre: valor unidad, interpretación) y cierra la ventana */
  function usarNota(C){
    var r=C.last;if(!C.d||!r||r.falta||r.error){setMsg(C,"Primero completa los datos");return}
    var linea=C.d.nombre+": "+fmt(r.valor,C.d.dec)+(C.d.unidad?" "+C.d.unidad:"");
    var txt=String(r.txt||"").replace(/\s+/g," ").trim();if(txt)linea+=", "+txt;
    var f=C.usar;modalClose();if(f)f(linea.replace(/\s+/g," ").trim());
  }

  /* ===== portada y lista (hub) ===== */
  function cuerpoHTML(){
    if(typeof CUERPO==="undefined"||!CUERPO)return "";
    return CUERPO.replace(/<g class="mc-zona" data-cat="([^"]+)">([\s\S]*?)<circle class="mc-zpunto" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/><\/g>/g,function(m,c,body,x,y,r){
      var n=nCat(c);
      if(!n)return '<g class="mc-zona mc-z0 '+kOf(c)+'" aria-hidden="true">'+body+'</g>';
      return '<g class="mc-zona '+kOf(c)+'" data-zona="'+esc(c)+'" tabindex="0" role="link" aria-label="'+esc(c)+': '+n+' '+pl(n,"calculadora","calculadoras")+'">'+body+
        '<circle class="mc-zpunto" cx="'+x+'" cy="'+y+'" r="'+r+'"/><text class="mc-zn" x="'+x+'" y="'+(+y+4)+'">'+n+'</text></g>';
    });
  }
  function heroHTML(){
    var nE=catList().filter(function(c){return nCat(c)>0}).length;
    var nG=DEFS.filter(function(d){return temas(d).length>0}).length;
    return '<section class="mc-hero" aria-labelledby="mcH1">'+
      '<div class="mc-hl">'+
      '<p class="mc-kick">Puntajes y fórmulas · con su interpretación</p>'+
      '<h2 class="mc-h1" id="mcH1">Calculadoras clínicas</h2>'+
      '<p class="mc-sub">Toca una zona del cuerpo o entra a la sala de una especialidad. Cada calculadora te lleva directo al tema de tus guías.</p>'+
      '<label class="mc-sbox">'+svgI("search")+'<span class="mc-sr">Buscar calculadora</span>'+
        '<input type="search" id="mcQ" placeholder="Buscar por nombre o tema" autocomplete="off" aria-keyshortcuts="/" value="'+esc(Q)+'">'+
        '<kbd class="mc-kbd" aria-hidden="true">/</kbd></label>'+
      '<div class="mc-stats">'+
        '<div class="mc-stat"><b>'+DEFS.length+'</b><span>calculadoras</span></div>'+
        '<div class="mc-stat"><b>'+nE+'</b><span>especialidades</span></div>'+
        '<div class="mc-stat"><b>'+nG+'</b><span>en tus guías</span></div></div></div>'+
      '<figure class="mc-mapa"><div class="mc-mapw">'+cuerpoHTML()+'</div><figcaption class="mc-mcap" aria-live="polite">Toca una zona del cuerpo</figcaption></figure>'+
      '</section>';
  }
  function railHTML(t,ids){
    return '<section class="mc-rail" aria-label="'+esc(t)+'"><h2 class="mc-rl">'+esc(t)+'</h2><div class="mc-rrow">'+ids.map(function(id){var d=find(id);
      return '<a class="mc-rc '+kOf(d.cat)+'" href="#calculadoras~'+encodeURIComponent(id)+'">'+ico(d.cat,"sm")+'<span>'+esc(d.nombre)+'</span></a>'}).join("")+'</div></section>';
  }
  function drawRecs(){
    var el=$("#mcRecs");if(!el)return;
    if(norm(Q).trim()||CAT!=="Todas"){el.innerHTML="";return}
    var F=favs().filter(function(id){return !!find(id)}),R=recs();
    el.innerHTML=(F.length?railHTML("Favoritas",F):"")+(R.length?railHTML("Recientes",R):"");
  }
  function salaHTML(c,i){
    var a=art(c),n=nCat(c);
    return '<a class="mc-sala '+kOf(c)+'" href="'+salaH(c)+'" style="--i:'+i+'"><span class="mc-sart" aria-hidden="true">'+banner(c)+'</span>'+
      '<span class="mc-stx">'+ico(c,"md")+'<b>'+esc(c)+'</b><small>'+esc(a?a.lema:"")+'</small><em>'+n+" "+pl(n,"calculadora","calculadoras")+' ›</em></span></a>';
  }
  function drawSalas(){
    var el=$("#mcSalas");if(!el)return;
    if(norm(Q).trim()){el.innerHTML="";return}
    var L=catList().filter(function(c){return nCat(c)>0});
    el.innerHTML='<section aria-labelledby="mcSalT"><div class="mc-sh"><h2 id="mcSalT">Salas por especialidad</h2><p>Cada sala reúne sus calculadoras.</p></div><div class="mc-salas mc-anim">'+L.map(salaHTML).join("")+'</div></section>';
  }
  function salaHead(c){
    var a=art(c),n=nCat(c);
    return '<header class="mc-shead '+kOf(c)+'"><span class="mc-sart" aria-hidden="true">'+banner(c)+'</span>'+
      '<div class="mc-stx"><a class="mc-back" href="#calculadoras">‹ Todas las salas</a>'+
      '<p class="mc-kick2">Sala de</p><h2 class="mc-h1s" id="mcSalaH">'+esc(c)+'</h2><p class="mc-lema">'+esc(a?a.lema:"")+'</p>'+
      '<p class="mc-cnt">'+ico(c,"sm")+n+" "+pl(n,"calculadora","calculadoras")+'</p></div></header>';
  }
  function tileHTML(d,i){
    var f=isFav(d.id),T=temas(d).length,L=(f?"Quitar ":"Marcar ")+d.nombre+(f?" de favoritas":" como favorita");
    return '<article class="mc-tile '+kOf(d.cat)+'" style="--i:'+i+'">'+
      '<a class="mc-tlink" href="#calculadoras~'+encodeURIComponent(d.id)+'">'+
        '<span class="mc-tt">'+ico(d.cat,"md")+'<span class="mc-tn">'+esc(d.nombre)+'</span></span>'+
        '<span class="mc-cd">'+esc(d.desc)+'</span>'+
        '<span class="mc-tm"><span class="mc-tag">'+(d.tipo==="puntos"?"Puntaje":"Fórmula")+'</span>'+(T?'<span class="mc-tag mc-tag-g">'+svgI("book")+'En tus guías</span>':"")+'</span>'+
      '</a>'+
      '<button type="button" class="mc-tstar'+(f?" on":"")+'" data-tstar="'+esc(d.id)+'" aria-pressed="'+f+'" aria-label="'+esc(L)+'" title="'+esc(L)+'">'+svgI("star")+'</button></article>';
  }
  function drawGrid(anim){
    var el=$("#mcGrid");if(!el)return;
    var sala=CAT!=="Todas",W=norm(Q).split(/\s+/).filter(Boolean),i=0;
    if(!sala&&!W.length){el.innerHTML="";el.className="";return}
    var L=DEFS.filter(function(d){return sala?d.cat===CAT:W.every(function(w){return hay(d).indexOf(w)>=0})});
    var n=L.length;
    var secs=sala?(n?'<div class="mc-grid">'+L.map(function(d){return tileHTML(d,i++)}).join("")+'</div>':""):
      catList().map(function(c){var it=L.filter(function(d){return d.cat===c});
      return it.length?'<section class="mc-sec"><h2 class="mc-cath '+kOf(c)+'">'+ico(c,"sm")+'<a href="'+salaH(c)+'">'+esc(c)+'</a><small>'+it.length+'</small></h2><div class="mc-grid">'+it.map(function(d){return tileHTML(d,i++)}).join("")+'</div></section>':""}).join("");
    el.className=anim?"mc-anim":"";
    el.innerHTML=(sala?"":'<p class="mc-count">'+n+" "+pl(n,"resultado","resultados")+'</p>')+
      (secs||'<p class="mc-empty">Ninguna calculadora coincide con tu búsqueda.</p>');
  }
  function drawHome(anim){drawRecs();drawSalas();drawGrid(anim)}
  function drawList(C){
    C.d=null;C.last=null;C.V={};C.prevN=null;C.prevPct=null;
    if(CAT!=="Todas"){C.view.innerHTML=salaHead(CAT)+'<div id="mcGrid"></div>';drawGrid(true)}
    else{C.view.innerHTML=heroHTML()+'<div id="mcRecs"></div><div id="mcSalas"></div><div id="mcGrid"></div>';drawHome(true)}
    pillUpd(C);
  }

  /* ===== eventos (uno por raíz; C es el contexto de esa raíz) ===== */
  function bind(el,C){
    el.addEventListener("click",function(ev){
      var t=ev.target,x;
      if(!t.closest)return;
      if(x=t.closest("[data-opt]")){var f=x.dataset.opt,i=+x.dataset.i;C.V[f]=i;
        x.parentNode.querySelectorAll("[data-opt]").forEach(function(b){var on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
        updateResult(C);return}
      if(x=t.closest("[data-zona]")){goH(salaH(x.dataset.zona).slice(1));return}
      if(x=t.closest("[data-tstar]")){ev.preventDefault();var id=x.dataset.tstar;toggleFav(id);drawRecs();drawGrid(false);
        var nb=C.view.querySelector('[data-tstar="'+id+'"]');if(nb)nb.focus({preventScroll:true});return}
      if(x=t.closest("[data-star]")){if(!C.d)return;var on=toggleFav(C.d.id),L=on?"Quitar de favoritas":"Marcar como favorita";
        x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);x.setAttribute("aria-label",L);x.title=L;drawRecs();return}
      if(x=t.closest("[data-clear]")){if(C.d)renderView(C,C.d);return}
      if(x=t.closest("[data-copy]")){copy(C);return}
      if(x=t.closest("[data-usar]")){usarNota(C);return}
      if(x=t.closest("[data-goto]")){var b=C.view.querySelector(".mc-res-box");if(b)b.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"});return}
      if(x=t.closest("[data-h]")){goH(x.dataset.h);return}
      if(x=t.closest("[data-mclose]")){modalClose();return}
    });
    el.addEventListener("input",function(ev){var t=ev.target;
      if(t.id==="mcQ"){Q=t.value;drawHome(false);return}
      if(t.dataset&&t.dataset.f&&t.type==="number"){var f=t.dataset.f;C.V[f]={s:t.value,u:(C.V[f]&&C.V[f].u)||0};updateResult(C)}
    });
    el.addEventListener("keydown",function(ev){var t=ev.target;
      if((ev.key==="Enter"||ev.key===" ")&&t.dataset&&t.dataset.zona){ev.preventDefault();goH(salaH(t.dataset.zona).slice(1))}
    });
    var cap=function(z){var c=el.querySelector(".mc-mcap");if(!c)return;
      if(z){var n=nCat(z.dataset.zona);c.innerHTML='<b>'+esc(z.dataset.zona)+'</b> · '+n+" "+pl(n,"calculadora","calculadoras")+' ›';c.classList.add("on")}
      else{c.textContent="Toca una zona del cuerpo";c.classList.remove("on")}};
    el.addEventListener("mouseover",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(z)});
    el.addEventListener("mouseout",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z&&!(ev.relatedTarget&&z.contains(ev.relatedTarget)))cap(null)});
    el.addEventListener("focusin",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(z)});
    el.addEventListener("focusout",function(ev){var z=ev.target.closest&&ev.target.closest("[data-zona]");if(z)cap(null)});
    el.addEventListener("change",function(ev){var t=ev.target;
      if(t.dataset&&t.dataset.f&&t.type==="checkbox"){C.V[t.dataset.f]=t.checked;updateResult(C);return}
      if(t.dataset&&t.dataset.u){var f=t.dataset.u,o=C.V[f]||{s:""};C.V[f]={s:o.s,u:+t.value};updateResult(C)}
    });
  }

  /* ===== modo hub ===== */
  function mountHub(){
    var gr=document.getElementById("grBtn");if(!gr)return null;
    var anc=document.getElementById("esBtn")||gr,b=document.createElement("a");
    b.className="theme";b.id="calcBtn";b.href="#calculadoras";b.innerHTML=ICO+"<span>Calculadoras</span>";
    anc.insertAdjacentElement("afterend",b);
    document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="calculadoras" hidden role="dialog" aria-modal="true" aria-labelledby="mcTtl"><div class="vbar gut"><a class="vbtn" href="#" id="mcBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a><div class="ttl" id="mcTtl">'+ICO+'Calculadoras</div></div><div class="cal-body gut"><div class="in" id="mcIn"></div></div>'+
      '<button type="button" class="mc-pill" id="mcPill" data-goto hidden><span class="mc-pv"></span><span class="mc-pgo">Ver resultado ↓</span></button></div>');
    var el=document.getElementById("calculadoras");
    HC=ctx(document.getElementById("mcIn"),true);
    PILL=document.getElementById("mcPill");
    bind(el,HC);
    document.getElementById("mcBack").addEventListener("click",function(ev){ev.preventDefault();goInicio()});
    return el;
  }
  function route(){
    if(!HUB)return;
    var p=location.hash.slice(1).split("~");
    if(p[0]!=="calculadoras"){if(!HUB.hidden){HUB.hidden=true;document.documentElement.style.overflow="";document.title=TITULO}return}
    if(HUB.hidden){HUB.hidden=false;document.documentElement.style.overflow="hidden"}
    var k=p[1]?unq(p[1]):"",sala=k.charAt(0)==="@"&&nCat(k.slice(1))>0?k.slice(1):"",d=k&&!sala?find(k):null;
    CAT=sala||"Todas";
    if(d){document.title=d.nombre+" · Calculadoras · "+TITULO;renderView(HC,d)}
    else{document.title=(sala?sala+" · ":"")+"Calculadoras · "+TITULO;drawList(HC)}
    var b=HUB.querySelector(".cal-body");if(b)b.scrollTop=0;
  }

  /* ===== modo guía: ventana flotante ===== */
  function modalMount(){
    if(MOD)return MOD;
    var ov=document.createElement("div");ov.className="mc-ov";ov.id="mcOv";ov.hidden=true;
    ov.innerHTML='<div class="mc-pan" role="dialog" aria-modal="true" aria-labelledby="mcNomM"><button type="button" class="mc-x" data-mclose aria-label="Cerrar">✕</button><div class="mc-body" id="mcBody"></div></div>';
    document.body.appendChild(ov);
    var C=ctx(ov.querySelector("#mcBody"),false);
    bind(ov,C);
    ov.addEventListener("click",function(ev){if(ev.target===ov)modalClose()});
    MOD={ov:ov,C:C,prev:null};return MOD;
  }
  function modal(id,opc){
    var d=find(id);if(!d)return false;
    css();var M=modalMount();
    if(M.ov.hidden)M.prev=document.activeElement;
    /* usar es de esta apertura: se reemplaza siempre (sin opc.usar queda en null) */
    M.C.usar=opc&&typeof opc.usar==="function"?opc.usar:null;
    renderView(M.C,d);M.ov.hidden=false;
    var b=M.ov.querySelector(".mc-x");if(b&&b.focus)b.focus({preventScroll:true});
    return true;
  }
  function modalClose(){
    if(!MOD||MOD.ov.hidden)return;
    MOD.ov.hidden=true;MOD.C.usar=null;
    if(MOD.prev&&MOD.prev.focus)MOD.prev.focus({preventScroll:true});
  }

  /* ===== arranque ===== */
  function boot(){css();HUB=mountHub();route()}
  addEventListener("hashchange",route);
  addEventListener("popstate",route);
  addEventListener("storage",function(ev){if(ev.key===FAVK&&HUB&&!HUB.hidden&&HC&&!HC.d){drawRecs();drawGrid(false)}});
  document.addEventListener("keydown",function(ev){
    var tag=(document.activeElement||{}).tagName||"",typing=/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||!!(document.activeElement&&document.activeElement.isContentEditable);
    if(ev.key==="/"&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!typing&&HUB&&!HUB.hidden&&HC&&!HC.d&&!(MOD&&!MOD.ov.hidden)){
      var s=document.getElementById("mcQ");if(s){ev.preventDefault();s.focus();s.select()}return}
    if(ev.key!=="Escape")return;
    if(MOD&&!MOD.ov.hidden){ev.preventDefault();modalClose();return}
    if(HUB&&!HUB.hidden&&!typing){ev.preventDefault();goInicio()}
  });
  window.Calc={
    open:function(id){if(HUB){goH(id?"calculadoras~"+encodeURIComponent(id):"calculadoras");return true}return modal(id)},
    modal:modal,
    close:function(){modalClose();if(HUB&&!HUB.hidden)goInicio()},
    defs:DEFS
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();

})();
