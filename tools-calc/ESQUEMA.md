# Esquema de una calculadora (`tools-calc/defs/<especialidad>.js`)

Cada archivo es JS plano con llamadas `CALC({...});`. Nada más (sin require, sin variables globales propias).
`tools-calc/build.py` los junta con `evaluar.js` + `motor.src.js` en `site/calculadoras.js`. `node tools-calc/test.js` corre las pruebas.

```js
CALC({
  id:"cha2ds2-vasc",                 // minúsculas-con-guiones, único
  nombre:"CHA₂DS₂-VASc",             // como se conoce
  cat:"Cardiología",                  // una de las categorías de abajo
  tags:["fibrilación auricular","anticoagulación","EVC"],   // para el buscador (español; puede llevar el nombre en inglés)
  desc:"Riesgo anual de EVC en fibrilación auricular no valvular.",   // una línea
  tipo:"puntos",                      // "puntos" (suma) o "formula"
  campos:[
    {id:"icc", t:"Insuficiencia cardiaca congestiva", tipo:"si", pts:1},          // casilla sí/no (no marcada = 0)
    {id:"edad",t:"Edad", tipo:"opc", op:[["< 65 años",0],["65–74 años",1],["≥ 75 años",2]]},  // opciones [texto, puntos]; valor = ÍNDICE 0..n-1
    {id:"cr",  t:"Creatinina sérica", tipo:"num", u:"mg/dL", min:0, max:30, paso:0.1,
       unidades:[["mg/dL",1],["µmol/L",1/88.4]],    // opcional: [texto, factor que lo pasa a la unidad base u]
       rangos:[[1.2,0],[1.9,1],[Infinity,2]]},       // SOLO en tipo "puntos": valor <= tope → puntos
    {id:"nota",t:"…", tipo:"num", opcional:true}     // opcional:true = puede quedar vacío (calc recibe NaN)
  ],
  // tipo "formula": calc(v) recibe {id: número} (opc = índice, si = 0/1) y regresa número o {valor, extra:[[etiqueta,texto]]}
  calc:v=>v.peso/(v.talla*v.talla),
  dec:1,                              // decimales al mostrar (y tolerancia de las pruebas = media unidad del último decimal)
  unidad:"kg/m²",                     // unidad del resultado ("" o "puntos")
  interp:[[0,"Riesgo bajo: no anticoagular",0],[1,"Riesgo intermedio: considerar anticoagulación",1],[Infinity,"Riesgo alto: anticoagular",3]],
     // [tope, texto, nivel]: se usa la primera fila con valor <= tope. nivel 0 verde · 1 amarillo · 2 naranja · 3 rojo
  // o bien interpFn:(valor,v)=>[texto,nivel]  (cuando depende de otros campos, p. ej. sexo)
  notas:"Cuándo NO usarla, aclaraciones breves.",   // opcional
  formula:"IMC = peso / talla²",      // opcional, se muestra en «Fórmula»
  ref:"Lip GY, et al. Chest. 2010;137:263-72.",     // referencia original (obligatoria)
  pruebas:[ {v:{icc:1,edad:2}, r:3} ]  // al menos 2; v en unidades base; r = valor esperado (número)
});
```

Categorías (en este orden en la pantalla): Cardiología · Neumología · Gastroenterología y hepatología · Nefrología y electrolitos ·
Neurología · Urgencias y terapia intensiva · Obstetricia y ginecología · Pediatría y neonatología · Endocrinología ·
Hematología · Infectología · Psiquiatría · Cirugía y trauma · General.

Reglas:
- Fórmulas y puntos EXACTOS a la referencia original. Si dudas de un punto de corte, no lo inventes: pon la duda en la respuesta al orquestador.
- Textos en español de México, cortos. Unidades base como en México (mg/dL, kg, cm, mmHg, °C).
- Todo lo que pongas es complemento (†) porque no viene de los apuntes de Marcos: el motor ya pone la marca, tú no.
