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
