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

var TEMAS=/*TEMAS*/{"heart":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Angina de pecho"]],"timi-sest":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Angina de pecho"],["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Infarto agudo de miocardio"]],"wells-tvp":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Clínica, ECG y TVP"]],"wells-tep":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"ginebra":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"perc":[["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Probabilidad clínica: Wells, Ginebra, PERC y YEARS"],["s7/cardiologia/index.html","Tromboembolia pulmonar (TEP)","Dímero D e imagen"]],"qtc":[["s3/fisiologia-clinica/index.html","Electrocardiograma: cómo leerlo","Ondas, segmentos e intervalos"],["s3/fisiologia-clinica/index.html","Electrocardiograma: cómo leerlo","Ritmo e intervalos"]],"pam":[["s3/simulacion-iii/index.html","Choque y paro: las H y las T","PAM y metabolismo"],["s7/cardiologia/index.html","Choque cardiogénico","Fármacos vasoactivos"]],"killip":[["s3/fisiologia-clinica/index.html","Cardiopatía isquémica e insuficiencia cardiaca","Infarto agudo de miocardio"]],"curb-65":[["s5/imagenologia/index.html","Tórax","Neumonía"]],"crb-65":[["s5/imagenologia/index.html","Tórax","Neumonía"]],"gradiente-aa":[["s3/simulacion-iii/index.html","Gasometría arterial","Valores normales"],["s3/simulacion-iii/index.html","Gasometría arterial","Método paso a paso"]],"pafi":[["s3/fisiologia-clinica/index.html","Sistema respiratorio","Lesión pulmonar aguda y SDRA"]],"centor":[["s5/otorrino/index.html","Infecciones de faringe","Viral vs. bacteriana"],["s5/otorrino/index.html","Infecciones de faringe","Estreptococo grupo A"]],"neutrofilos-abs":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Serie blanca"],["s4/apps/hematologia.html","Citometría hemática (biometría)","Neutropenia (cuenta absoluta = leucocitos × (% neutrófilos + % bandas))"]],"mentzer":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Los tres “apellidos” de la anemia"],["s4/apps/hematologia.html","Metabolismo del hierro y anemia ferropénica","Laboratorio"],["s4/apps/hematologia.html","Hemólisis intracorpuscular","Talasemias (defecto de cantidad)"]],"ipr":[["s4/apps/hematologia.html","Citometría hemática (biometría)","Serie roja"],["s4/apps/hematologia.html","Anemias hemolíticas: generalidades","Pruebas de hemólisis"]],"child-pugh":[["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Historia natural y estadios"],["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/gastro/index.html","Hipertensión portal y cirrosis descompensada: Baveno VIII","Modificadores: alcohol, MASLD y factores pronósticos"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Historia natural y estadios"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/hepatobiliar/index.html","Hipertensión portal y cirrosis descompensada: Baveno VIII","Modificadores: alcohol, MASLD y factores pronósticos"]],"meld-na":[["s5/gastro/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"],["s5/hepatobiliar/index.html","Cirrosis: prevenir la descompensación y la muerte","Descompensación: definición y pronóstico"]],"glasgow-blatchford":[["s5/cirugia/index.html","Sangrado de tubo digestivo alto y bajo","Abordaje inicial del STDA"],["s5/esofago/index.html","Sangrado de tubo digestivo alto","Estratificación y momento de la endoscopía"],["s5/gastro/index.html","Sangrado de tubo digestivo alto","Estratificación y momento de la endoscopía"]],"rockall":[["s5/cirugia/index.html","Sangrado de tubo digestivo alto y bajo","Factores predictores de muerte y resangrado (STDA)"],["s5/esofago/index.html","Sangrado de tubo digestivo alto","Después de la endoscopía y resangrado"],["s5/gastro/index.html","Sangrado de tubo digestivo alto","Después de la endoscopía y resangrado"]],"bisap":[["s5/gastro/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"],["s5/hepatobiliar/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"]],"ranson":[["s5/gastro/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"],["s5/hepatobiliar/index.html","Pancreatitis aguda","Gravedad: Atlanta revisada y colecciones"]],"alvarado":[["s5/imagenologia/index.html","Abdomen e hígado","Apendicitis"]],"apri":[["s5/gastro/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/hepatobiliar/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"]],"fib-4":[["s5/gastro/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/gastro/index.html","Enfermedad hepática esteatósica asociada a disfunción metabólica (MASLD)","Cómo encontrar la MASH en riesgo: FIB-4, VCTE y ELF"],["s5/hepatobiliar/index.html","Pruebas de función hepática alteradas","Pruebas no invasivas de fibrosis"],["s5/hepatobiliar/index.html","Enfermedad hepática esteatósica asociada a disfunción metabólica (MASLD)","Cómo encontrar la MASH en riesgo: FIB-4, VCTE y ELF"]],"parkland":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Fracturas y quemaduras"]],"indice-choque":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Choque"],["x/signos/index.html","Escalas que combinan signos","Índice de choque"]],"rcri":[["s4/apps/cirugia.html","Intervención quirúrgica y valoración preoperatoria","Índice de Lee (riesgo cardiaco revisado)"],["s4/apps/cirugia.html","Intervención quirúrgica y valoración preoperatoria","Otras escalas preoperatorias"]],"choque-atls":[["s1/guias/simulacion-i.html","Trauma prehospitalario: hemorragia, choque, columna y fracturas","Choque"],["s4/apps/cirugia.html","Hemostasia, hemorragia y transfusión","Choque hemorrágico (ATLS)"],["s4/apps/simulacion-iv.html","","Clasificación del choque hemorrágico"]],"cockcroft-gault":[["s2/guias/fisiologia.html","Fisiología renal","Depuración (clearance)"],["s3/propedeutica/index.html","Química sanguínea y función renal","Función renal †"]],"ckd-epi":[["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"],["s3/propedeutica/index.html","Química sanguínea y función renal","Función renal †"]],"fena":[["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"]],"feurea":[["s2/guias/fisiologia.html","Fisiología renal","Diuréticos"],["s3/fisiologia-clinica/index.html","Nefrología","Lesión renal aguda y crónica"]],"brecha-anionica":[["s1/guias/bioquimica.html","Agua, pH y amortiguadores","Brecha aniónica"],["s3/simulacion-iii/index.html","Gasometría arterial","Anion gap"]],"delta-ratio":[["s3/simulacion-iii/index.html","Gasometría arterial","Anion gap"],["s3/simulacion-iii/index.html","Gasometría arterial","Ejemplos de clase"]],"osmolaridad":[["s2/guias/fisiologia.html","Membrana, transporte y potencial de reposo","Osmolalidad"]],"calcio-corregido":[["s3/propedeutica/index.html","Electrolitos séricos","Calcio, magnesio y fósforo †"]],"sodio-corregido":[["s3/propedeutica/index.html","Electrolitos séricos","Sodio, potasio y cloro †"]],"deficit-agua":[["s3/simulacion-iii/index.html","Líquidos y soluciones intravenosas","Agua corporal"],["s4/apps/nutricion.html","Compartimentos corporales e hidratación","Agua corporal"]],"adrogue-madias":[["s3/simulacion-iii/index.html","Líquidos y soluciones intravenosas","Las soluciones, una por una"]],"homa-ir":[["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Dislipidemia y diabetes"]],"winter":[["s2/guias/fisiologia.html","Equilibrio ácido-base","Abordaje de la gasometría"],["s3/simulacion-iii/index.html","Gasometría arterial","Fórmula de Winter"]],"imc":[["s4/apps/nutricion.html","Compartimentos corporales e hidratación","Composición corporal"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Obesidad"]],"peso-ideal":[["s4/apps/nutricion.html","Requerimientos por etapa de la vida y cálculo energético","Fórmulas y factores"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Obesidad"]],"ldl-friedewald":[["s1/guias/bioquimica.html","Lípidos: síntesis, oxidación, cetonas, colesterol y lipoproteínas","Lipoproteínas"],["s3/propedeutica/index.html","Química sanguínea y función renal","Perfil de lípidos †"],["s4/apps/nutricion.html","Enfermedades relacionadas con la alimentación","Dislipidemia y diabetes"]],"glasgow":[["s1/guias/simulacion-i.html","Evaluación del paciente: primaria y secundaria","Nivel de conciencia"],["s4/apps/simulacion-iv.html","","Escala de Glasgow"]],"nihss":[["s4/apps/simulacion-iv.html","","EVC agudo"],["s5/imagenologia/index.html","Neurorradiología","Evento vascular cerebral (EVC)"],["s5/imagenologia/index.html","Neurorradiología","Código ictus: perfusión, ASPECTS y transformación hemorrágica"]],"sirs":[["s4/apps/inmunologia.html","Sistema inmune innato","SIRS → muerte"]],"bishop":[["s6/obstetricia/index.html","Control prenatal","Resolución del embarazo e inducción"]],"silverman":[["s5/imagenologia/index.html","Pediatría","Dificultad respiratoria neonatal"]],"holliday-segar":[["s4/apps/nutricion.html","Requerimientos por etapa de la vida y cálculo energético","Niñez y adolescencia"],["s5/gastro/index.html","Diarrea aguda","Tratamiento: rehidratación, sintomáticos y antibióticos"],["s6/artefactos/infectologia.html","Infecciones gastrointestinales virales","Planes de hidratación"]],"phq-9":[["s5/psiquiatria/index.html","Trastorno bipolar I y II","Episodio de depresión mayor"]],"gad-7":[["s5/psiquiatria/index.html","Trastorno de ansiedad generalizada","Criterios DSM‑5"]],"cage":[["s5/psiquiatria/index.html","Patologías en las adicciones: alcohol y cannabis","Trastorno por consumo de alcohol"]],"audit-c":[["s5/psiquiatria/index.html","Patologías en las adicciones: alcohol y cannabis","Trastorno por consumo de alcohol"]]}/*FIN-TEMAS*/;
/* Calculadoras clínicas · motor. build.py lo envuelve con evaluar.js, defs/*.js y TEMAS.
   - Modo hub (existe #grBtn): botón «Calculadoras» en la fila de arriba y pantalla #calculadoras
     (buscador, categorías, favoritas, «En tus guías»). Rutas: #calculadoras y #calculadoras~<id>.
   - Modo guía: Calc.modal(id) abre una ventana flotante autocontenida (clases mc-*).
   Expone window.Calc = {open, modal, close, defs}. Sin eval, sin librerías; todo texto de las
   definiciones pasa por esc() antes de innerHTML. */
(function(){
  var CATS=["Cardiología","Neumología","Gastroenterología y hepatología","Nefrología y electrolitos","Neurología","Urgencias y terapia intensiva","Obstetricia y ginecología","Pediatría y neonatología","Endocrinología","Hematología","Infectología","Psiquiatría","Cirugía y trauma","General"];
  var FAVK="carrera-calc-fav",NIV=["#0a7a55","#b8860b","#f26b21","#c62828"],MATX={signos:"Signos vitales",triage:"Triage"},TITULO="Carrera de Medicina";
  var HUB=null,HC=null,MOD=null,Q="",CAT="Todas";
  var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>';
  var $=function(s){return document.querySelector(s)};
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var norm=function(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()};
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
  var ctx=function(view,hub){return {view:view,hub:hub,d:null,V:{},last:null}};

  /* ===== favoritas ===== */
  function favs(){try{var a=JSON.parse(localStorage.getItem(FAVK)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string"}):[]}catch(e){return []}}
  function isFav(id){return favs().indexOf(id)>=0}
  function toggleFav(id){var a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);try{localStorage.setItem(FAVK,JSON.stringify(a))}catch(e){}return i<0}

  /* ===== guías (TEMAS) ===== */
  function materia(p){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return g.title;var m=/^x\/([^/]+)\//.exec(p);return m?(MATX[m[1]]||m[1]):p}
  function guiaHash(p,sub){var g=GL().filter(function(x){return gFile(x)===p})[0];if(g)return "guia-"+g.id+(sub?"~"+encodeURIComponent(sub):"");var m=/^x\/([^/]+)\//.exec(p);return m?"mat-"+m[1]:""}
  function temas(d){
    var T=(typeof TEMAS!=="undefined"&&TEMAS&&Object.prototype.hasOwnProperty.call(TEMAS,d.id)&&TEMAS[d.id])||[];
    return T.map(function(t){return {p:t[0],tema:t[1]||"",sub:t[2]||"",h:guiaHash(t[0],t[2]||"")}}).filter(function(x){return x.h});
  }
  function etiqueta(t){var s=materia(t.p);if(t.tema)s+=" · "+t.tema;if(t.sub)s+=" › "+t.sub;return s}

  /* ===== estilos ===== */
  var CSS=`
#calcBtn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:560px){#calcBtn span{display:none}}
#calculadoras{--mc-bg:var(--paper,#fff);--mc-ink:var(--ink,#1a1a1a);--mc-line:var(--line,#ddd);--mc-mut:var(--muted,#5f6b66);--mc-acc:#00573c}
.mc-ov{--mc-bg:#fff;--mc-ink:#1a1a1a;--mc-line:#ddd;--mc-mut:#5f6b66;--mc-acc:#00573c}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov,html.dark #calculadoras,html[data-theme=dark] #calculadoras,body.dark #calculadoras{--mc-acc:#7fd6b0}
html.dark .mc-ov,html[data-theme=dark] .mc-ov,body.dark .mc-ov{--mc-bg:#1c2420;--mc-ink:#eef2ef;--mc-line:#3a4640;--mc-mut:#a9b5ae}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .mc-ov{--mc-bg:#1c2420;--mc-ink:#eef2ef;--mc-line:#3a4640;--mc-mut:#a9b5ae;--mc-acc:#7fd6b0}html:not([data-theme=light]) #calculadoras{--mc-acc:#7fd6b0}}
.mc-search{margin-top:6px}
.mc-search input{width:100%;box-sizing:border-box;border:1px solid var(--mc-line);border-radius:14px;padding:12px 14px;font:inherit;font-size:1rem;background:var(--mc-bg);color:var(--mc-ink)}
.mc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.mc-chip{font:inherit;font-size:.8rem;font-weight:700;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);border-radius:999px;padding:6px 13px;cursor:pointer}
.mc-chip.on{background:#00573c;border-color:#00573c;color:#fff}
.mc-count{margin:10px 0 0;font-size:.8rem;color:var(--mc-mut)}
.mc-sec{margin-top:18px}
.mc-cath{margin:0 0 8px;font-size:.78rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mc-acc)}
.mc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
.mc-card{display:flex;flex-direction:column;gap:4px;min-width:0;text-decoration:none;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:14px;padding:12px 14px}
.mc-card:hover{border-color:#f26b21}
.mc-cn{font-weight:800;line-height:1.25}
.mc-fav{color:#f26b21}
.mc-cd{font-size:.8rem;line-height:1.35;color:var(--mc-mut)}
.mc-empty{margin:18px 0;color:var(--mc-mut);font-size:.92rem}
.mc-top{margin:4px 0 10px}
.mc-back{font-weight:800;color:var(--mc-acc);text-decoration:none;font-size:.92rem}
.mc-back:hover{text-decoration:underline}
.mc-view{background:var(--mc-bg);color:var(--mc-ink);border:1px solid var(--mc-line);border-radius:16px;padding:16px 16px 18px;box-sizing:border-box}
.mc-head{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
.mc-head>div{min-width:0}
.mc-cat{margin:0 0 2px;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mc-mut)}
.mc-nom{margin:0;font-size:1.25rem;line-height:1.2;font-weight:800}
.mc-desc{margin:6px 0 4px;font-size:.92rem;line-height:1.45;color:var(--mc-mut)}
.mc-star{flex:none;width:40px;height:40px;border-radius:999px;border:1px solid var(--mc-line);background:transparent;color:var(--mc-mut);font-size:1.2rem;line-height:1;cursor:pointer}
.mc-star.on{color:#f26b21;border-color:#f26b21}
.mc-f{padding:12px 0;border-top:1px solid var(--mc-line)}
.mc-f:first-child{border-top:0}
.mc-si{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mc-chk{display:flex;gap:10px;align-items:center;flex:1;min-width:0;cursor:pointer;font-size:.92rem;font-weight:600}
.mc-chk input{width:20px;height:20px;flex:none;accent-color:#00573c}
.mc-pts{flex:none;font-size:.85rem;font-weight:800;color:#f26b21;white-space:nowrap}
.mc-q,.mc-lab{display:block;font-size:.92rem;font-weight:700;margin-bottom:8px}
.mc-lab small{font-weight:600;color:var(--mc-mut)}
.mc-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.mc-opts{display:grid;gap:6px}
.mc-opt{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;box-sizing:border-box;font:inherit;font-size:.88rem;font-weight:600;text-align:left;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:10px;padding:9px 12px;cursor:pointer}
.mc-seg .mc-opt{flex-direction:column;justify-content:center;text-align:center;gap:2px;min-width:0}
.mc-opt small{font-weight:800;color:#f26b21;white-space:nowrap}
.mc-opt.on{border-color:#00573c;box-shadow:inset 0 0 0 1px #00573c;background:color-mix(in srgb,#00573c 14%,var(--mc-bg))}
.mc-in{display:flex;gap:8px;align-items:center}
.mc-in input{flex:1;min-width:0;border:1px solid var(--mc-line);border-radius:10px;padding:10px 12px;font:inherit;font-size:1rem;background:var(--mc-bg);color:var(--mc-ink)}
.mc-sel{flex:none;border:1px solid var(--mc-line);border-radius:10px;padding:9px 8px;font:inherit;background:var(--mc-bg);color:var(--mc-ink)}
.mc-u{flex:none;min-width:40px;font-size:.88rem;font-weight:700;color:var(--mc-mut)}
.mc-res-box{min-height:1px}
.mc-res{--nv:#00573c;margin:14px 0 6px;padding:12px 14px;border-radius:14px;border:1px solid var(--mc-line);border-left:6px solid var(--nv);background:color-mix(in srgb,var(--nv) 9%,var(--mc-bg))}
.mc-off{--nv:var(--mc-line);background:transparent}
.mc-big{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.mc-big b{font-size:2rem;line-height:1;font-weight:900;color:var(--nv)}
.mc-big span{font-weight:700;color:var(--mc-mut)}
.mc-txt{margin:8px 0 0;font-weight:700;line-height:1.35}
.mc-ex{margin:10px 0 0;display:grid;gap:4px;font-size:.86rem}
.mc-ex div{display:flex;justify-content:space-between;gap:10px}
.mc-ex dt{color:var(--mc-mut)}
.mc-ex dd{margin:0;font-weight:700;text-align:right}
.mc-falta{margin:0;font-size:.9rem;font-weight:600;color:var(--mc-mut)}
.mc-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px}
.mc-btn{font:inherit;font-size:.86rem;font-weight:700;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:10px;padding:9px 14px;cursor:pointer}
.mc-pri{background:#00573c;border-color:#00573c;color:#fff}
.mc-msg{font-size:.8rem;font-weight:700;color:var(--mc-acc)}
.mc-det{border-top:1px solid var(--mc-line);padding:8px 0}
.mc-det summary{cursor:pointer;font-weight:700;font-size:.9rem}
.mc-det p{margin:6px 0 0;font-size:.88rem;line-height:1.45;color:var(--mc-mut);overflow-wrap:anywhere;white-space:pre-wrap}
.mc-dag{margin:12px 0 0;font-size:.74rem;line-height:1.4;color:var(--mc-mut)}
.mc-gs{margin-top:16px}
.mc-gs h3{margin:0 0 4px;font-size:1.05rem;font-weight:800}
.mc-note{margin:0;font-size:.8rem;line-height:1.4;color:var(--mc-mut)}
.mc-glist{display:grid;gap:6px;margin-top:8px}
.mc-glist button{text-align:left;font:inherit;font-size:.88rem;font-weight:600;color:var(--mc-ink);background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:12px;padding:9px 12px;cursor:pointer}
.mc-glist button:hover{border-color:#f26b21}
.mc-chip:focus-visible,.mc-card:focus-visible,.mc-back:focus-visible,.mc-opt:focus-visible,.mc-btn:focus-visible,.mc-star:focus-visible,.mc-x:focus-visible,.mc-glist button:focus-visible,.mc-chk input:focus-visible,.mc-in input:focus-visible,.mc-sel:focus-visible,.mc-search input:focus-visible,.mc-det summary:focus-visible,#mcBack:focus-visible{outline:2px solid #f26b21;outline-offset:2px}
.mc-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:rgba(10,20,15,.6);font:inherit;text-align:left;color:var(--mc-ink)}
.mc-ov[hidden]{display:none}
.mc-pan{position:relative;width:min(560px,100%);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:14px 16px 18px;border-radius:16px;background:var(--mc-bg);color:var(--mc-ink);box-shadow:0 24px 64px rgba(0,0,0,.35)}
.mc-pan .mc-view{border:0;padding:0;background:transparent}
.mc-pan .mc-head{padding-right:48px}
.mc-x{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-bg);color:var(--mc-ink);font:inherit;font-size:1rem;line-height:1;cursor:pointer}
@media (max-width:560px){.mc-ov{padding:6px}.mc-pan{width:100%;max-height:96vh;border-radius:14px}}
@media (prefers-reduced-motion:no-preference){html:not(.reduce-motion) #calculadoras:not([hidden]) .cal-body>.in{animation:mcIn .25s ease-out}@keyframes mcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}html:not(.reduce-motion) .mc-card,html:not(.reduce-motion) .mc-opt,html:not(.reduce-motion) .mc-chip{transition:border-color .15s,background .15s}}
`;
  function css(){if(document.getElementById("mcCss"))return;var s=document.createElement("style");s.id="mcCss";s.textContent=CSS;document.head.appendChild(s)}

  /* ===== vista de calculadora (compartida) ===== */
  function det(t,x){return '<details class="mc-det"><summary>'+t+'</summary><p>'+esc(x)+'</p></details>'}
  function fieldHTML(c,V,did,pts){
    var id=c.id,fid="mc-"+did+"-"+id,x=V[id];
    if(c.tipo==="si"){var p=c.pts==null?1:c.pts;
      return '<div class="mc-f mc-si"><label class="mc-chk"><input type="checkbox" data-f="'+esc(id)+'"'+(x?" checked":"")+'><span>'+esc(c.t)+'</span></label>'+(pts?'<b class="mc-pts" aria-label="'+esc(p)+' puntos">+'+esc(p)+'</b>':"")+'</div>';}
    if(c.tipo==="opc"){var ops=c.op||[],seg=ops.length<=4&&ops.every(function(o){return String(o[0]).length<28});
      return '<div class="mc-f"><div class="mc-q" id="'+fid+'-l">'+esc(c.t)+'</div><div class="'+(seg?"mc-seg":"mc-opts")+'" role="radiogroup" aria-labelledby="'+fid+'-l">'+
        ops.map(function(o,i){var on=x===i;return '<button type="button" role="radio" aria-checked="'+on+'" class="mc-opt'+(on?" on":"")+'" data-opt="'+esc(id)+'" data-i="'+i+'"><span>'+esc(o[0])+'</span>'+(pts?'<small>+'+esc(o[1])+'</small>':"")+'</button>'}).join("")+'</div></div>';}
    var u=c.unidades,sel=(x&&x.u)||0,val=x&&x.s!=null?x.s:"",attr=function(k,v){return fin(v)?' '+k+'="'+v+'"':""};
    var inp='<input id="'+fid+'" type="number" inputmode="decimal" step="'+(c.paso!=null?c.paso:"any")+'"'+attr("min",c.min)+attr("max",c.max)+' data-f="'+esc(id)+'" value="'+esc(val)+'">';
    var un=u?'<select class="mc-sel" data-u="'+esc(id)+'" aria-label="Unidad de '+esc(c.t)+'">'+u.map(function(k,i){return '<option value="'+i+'"'+(i===sel?" selected":"")+'>'+esc(k[0])+'</option>'}).join("")+'</select>':(c.u?'<span class="mc-u">'+esc(c.u)+'</span>':"");
    return '<div class="mc-f"><label class="mc-lab" for="'+fid+'">'+esc(c.t)+(c.opcional?' <small>(opcional)</small>':"")+'</label><div class="mc-in">'+inp+un+'</div></div>';
  }
  function viewHTML(d,C){
    var fav=isFav(d.id),pts=d.tipo==="puntos",nid=C.hub?"mcNom":"mcNomM",L=fav?"Quitar de favoritas":"Marcar como favorita";
    return '<article class="mc-view" data-id="'+esc(d.id)+'">'+
      '<header class="mc-head"><div><p class="mc-cat">'+esc(d.cat)+'</p><h2 class="mc-nom" id="'+nid+'">'+esc(d.nombre)+'</h2></div>'+
      '<button type="button" class="mc-star'+(fav?" on":"")+'" data-star aria-pressed="'+fav+'" aria-label="'+L+'" title="'+L+'">★</button></header>'+
      '<p class="mc-desc">'+esc(d.desc)+'</p>'+
      '<div class="mc-campos">'+d.campos.map(function(c){return fieldHTML(c,C.V,d.id,pts)}).join("")+'</div>'+
      '<div class="mc-res-box" aria-live="polite"></div>'+
      '<div class="mc-acts"><button type="button" class="mc-btn" data-clear>Limpiar</button><button type="button" class="mc-btn mc-pri" data-copy>Copiar resultado</button><span class="mc-msg" role="status"></span></div>'+
      (d.formula?det("Fórmula",d.formula):"")+(d.notas?det("Notas",d.notas):"")+(d.ref?det("Referencia",d.ref):"")+
      '<p class="mc-dag">† Complemento: no viene de tus apuntes. Verifica con tu guía clínica.</p></article>';
  }
  function guidesHTML(d){
    var T=temas(d);if(!T.length)return"";
    return '<section class="ccard mc-gs"><h3>En tus guías</h3><p class="mc-note">Tócalo para abrir ese subtema en la guía.</p><div class="mc-glist">'+
      T.map(function(t){return '<button type="button" data-h="'+esc(t.h)+'">'+esc(etiqueta(t))+'</button>'}).join("")+'</div></section>';
  }
  function renderView(C,d){
    C.d=d;C.V={};C.last=null;
    C.view.innerHTML=(C.hub?'<nav class="mc-top"><a class="mc-back" href="#calculadoras">‹ Todas las calculadoras</a></nav>':"")+viewHTML(d,C)+(C.hub?guidesHTML(d):"");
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
  function resHTML(d,r){
    if(r.falta)return '<div class="mc-res mc-off"><p class="mc-falta">Falta: '+esc(r.falta.join(", "))+'</p></div>';
    if(r.error)return '<div class="mc-res mc-off"><p class="mc-falta">Revisa: '+esc(r.error.join(", "))+'</p></div>';
    var nv=NIV[r.nivel]||NIV[0],ex=(r.extra||[]).map(function(e){return '<div><dt>'+esc(e[0])+'</dt><dd>'+esc(e[1])+'</dd></div>'}).join("");
    return '<div class="mc-res" style="--nv:'+nv+'"><div class="mc-big"><b>'+fmt(r.valor,d.dec)+'</b>'+(d.unidad?'<span>'+esc(d.unidad)+'</span>':"")+'</div>'+
      (r.txt?'<p class="mc-txt">'+esc(r.txt)+'</p>':"")+(ex?'<dl class="mc-ex">'+ex+'</dl>':"")+'</div>';
  }
  function updateResult(C){
    var box=C.view.querySelector(".mc-res-box");if(!box||!C.d)return;
    var r;try{r=calcEvaluar(C.d,vals(C.d,C.V))}catch(e){r={error:["Revisa los datos"]}}
    C.last=r;box.innerHTML=resHTML(C.d,r);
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

  /* ===== lista (hub) ===== */
  function cardHTML(d){var f=isFav(d.id);return '<a class="mc-card" href="#calculadoras~'+encodeURIComponent(d.id)+'"><span class="mc-cn">'+esc(d.nombre)+(f?' <span class="mc-fav" title="Favorita" aria-label="Favorita">★</span>':"")+'</span><span class="mc-cd">'+esc(d.desc)+'</span></a>'}
  function drawChips(){
    var el=$("#mcChips");if(!el)return;
    var nF=DEFS.filter(function(d){return isFav(d.id)}).length;
    var keys=[["Todas","Todas"],["Favoritas","Favoritas"+(nF?" ("+nF+")":"")]].concat(catList().filter(function(c){return DEFS.some(function(d){return d.cat===c})}).map(function(c){return [c,c]}));
    el.innerHTML=keys.map(function(k){return '<button type="button" class="mc-chip'+(CAT===k[0]?" on":"")+'" data-cat="'+esc(k[0])+'" aria-pressed="'+(CAT===k[0])+'">'+esc(k[1])+'</button>'}).join("");
  }
  function drawGrid(){
    var el=$("#mcGrid");if(!el)return;
    var W=norm(Q).split(/\s+/).filter(Boolean),F=favs(),fav=CAT==="Favoritas";
    var L=DEFS.filter(function(d){return (CAT==="Todas"||(fav?F.indexOf(d.id)>=0:d.cat===CAT))&&W.every(function(w){return hay(d).indexOf(w)>=0})});
    var n=L.length,secs=catList().map(function(c){var it=L.filter(function(d){return d.cat===c});
      return it.length?'<section class="mc-sec"><h2 class="mc-cath">'+esc(c)+'</h2><div class="mc-grid">'+it.map(cardHTML).join("")+'</div></section>':""}).join("");
    el.innerHTML='<p class="mc-count">'+n+" "+pl(n,"calculadora","calculadoras")+'</p>'+
      (secs||'<p class="mc-empty">'+(fav&&!F.length?"Aún no tienes favoritas. Toca la estrella ☆ dentro de una calculadora.":"Ninguna calculadora coincide con tu búsqueda.")+'</p>');
  }
  function drawList(C){
    C.d=null;C.last=null;C.V={};
    C.view.innerHTML='<div class="mc-search"><input type="search" id="mcQ" placeholder="Buscar por nombre, tema o palabra clave" aria-label="Buscar calculadora" autocomplete="off" value="'+esc(Q)+'"></div>'+
      '<div class="mc-chips" id="mcChips" role="group" aria-label="Filtrar por categoría"></div><div id="mcGrid"></div>';
    drawChips();drawGrid();
  }

  /* ===== eventos (uno por raíz; C es el contexto de esa raíz) ===== */
  function bind(el,C){
    el.addEventListener("click",function(ev){
      var t=ev.target,x;
      if(!t.closest)return;
      if(x=t.closest("[data-opt]")){var f=x.dataset.opt,i=+x.dataset.i;C.V[f]=i;
        x.parentNode.querySelectorAll("[data-opt]").forEach(function(b){var on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
        updateResult(C);return}
      if(x=t.closest("[data-cat]")){CAT=x.dataset.cat;drawChips();drawGrid();return}
      if(x=t.closest("[data-star]")){if(!C.d)return;var on=toggleFav(C.d.id),L=on?"Quitar de favoritas":"Marcar como favorita";
        x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);x.setAttribute("aria-label",L);x.title=L;return}
      if(x=t.closest("[data-clear]")){if(C.d)renderView(C,C.d);return}
      if(x=t.closest("[data-copy]")){copy(C);return}
      if(x=t.closest("[data-h]")){goH(x.dataset.h);return}
      if(x=t.closest("[data-mclose]")){modalClose();return}
    });
    el.addEventListener("input",function(ev){var t=ev.target;
      if(t.id==="mcQ"){Q=t.value;drawGrid();return}
      if(t.dataset&&t.dataset.f&&t.type==="number"){var f=t.dataset.f;C.V[f]={s:t.value,u:(C.V[f]&&C.V[f].u)||0};updateResult(C)}
    });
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
    document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="calculadoras" hidden role="dialog" aria-modal="true" aria-labelledby="mcTtl"><div class="vbar gut"><a class="vbtn" href="#" id="mcBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Inicio</span></a><div class="ttl" id="mcTtl">'+ICO+'Calculadoras</div></div><div class="cal-body gut"><div class="in" id="mcIn"></div></div></div>');
    var el=document.getElementById("calculadoras");
    HC=ctx(document.getElementById("mcIn"),true);
    bind(el,HC);
    document.getElementById("mcBack").addEventListener("click",function(ev){ev.preventDefault();goInicio()});
    return el;
  }
  function route(){
    if(!HUB)return;
    var p=location.hash.slice(1).split("~");
    if(p[0]!=="calculadoras"){if(!HUB.hidden){HUB.hidden=true;document.documentElement.style.overflow="";document.title=TITULO}return}
    if(HUB.hidden){HUB.hidden=false;document.documentElement.style.overflow="hidden"}
    var d=p[1]?find(unq(p[1])):null;
    if(d){document.title=d.nombre+" · Calculadoras · "+TITULO;renderView(HC,d)}
    else{document.title="Calculadoras · "+TITULO;drawList(HC)}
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
  function modal(id){
    var d=find(id);if(!d)return false;
    css();var M=modalMount();
    if(M.ov.hidden)M.prev=document.activeElement;
    renderView(M.C,d);M.ov.hidden=false;
    var b=M.ov.querySelector(".mc-x");if(b&&b.focus)b.focus({preventScroll:true});
    return true;
  }
  function modalClose(){
    if(!MOD||MOD.ov.hidden)return;
    MOD.ov.hidden=true;
    if(MOD.prev&&MOD.prev.focus)MOD.prev.focus({preventScroll:true});
  }

  /* ===== arranque ===== */
  function boot(){css();HUB=mountHub();route()}
  addEventListener("hashchange",route);
  addEventListener("popstate",route);
  addEventListener("storage",function(ev){if(ev.key===FAVK&&HUB&&!HUB.hidden&&HC&&!HC.d)drawGrid()});
  document.addEventListener("keydown",function(ev){
    if(ev.key!=="Escape")return;
    if(MOD&&!MOD.ov.hidden){ev.preventDefault();modalClose();return}
    if(HUB&&!HUB.hidden&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){ev.preventDefault();goInicio()}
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
