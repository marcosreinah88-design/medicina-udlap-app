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
