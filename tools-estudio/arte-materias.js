/*arte1*/
/* Dibujos propios por materia (48×48, línea + acento naranja). Fuente: tools-estudio/arte-materias.js;
   tools-estudio/arte.py los copia a site/estudio.js y tools-casos-examen/casos.js. Cada uno: [línea, acento]. */
const ARTE=(()=>{
  const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
  const A={
    corazon:["M24 41C11 32 6 25 6 17.5a8.5 8.5 0 0 1 18-3 8.5 8.5 0 0 1 18 3C42 25 37 32 24 41z","M9 25h8l3-6 5 11 3-5h11"],
    estomago:["M19 5v9c0 4-3 6-5 9-5 8-1 19 10 19 11 0 17-9 17-18 0-6-4-10-9-10-3 0-5 2-6 1V5","M17 32c5 3 11 2 15-3M20 25c3 2 7 1 9-2M13 36c-4 0-6 3-6 7"],
    cerebro:["M23 10c-2-4-9-4-10 1-5 0-7 5-5 9-3 4-1 9 3 10 0 5 5 8 9 6 1 2 2 2 3 2zM25 10c2-4 9-4 10 1 5 0 7 5 5 9 3 4 1 9-3 10 0 5-5 8-9 6-1 2-2 2-3 2z","M14 19c3-1 5 1 5 4M34 19c-3-1-5 1-5 4M15 30c2 1 4 0 5-3M33 30c-2 1-4 0-5-3"],
    neurona:[c(17,17,6)+"M13 13L7 8M11 18H4M14 22l-4 7M19 11l1-7M23 15l6-4","M21 21c7 4 6 13 14 15M35 36l7-2M35 36l6 6M35 36l-2 7"],
    mente:["M31 43v-6c6 0 8-2 8-7l4-2-5-8C37 11 31 5 22 5 13 5 6 12 6 21c0 7 5 10 5 15v7","M23 30v-5M23 25c-5-1-7-5-5-8 2-4 9-4 10 1 1 4-3 5-5 7zM15 12"],
    pulmones:["M20 15C14 14 7 26 7 37c0 5 4 5 7 4 4-1 6-3 6-7zM28 15c6-1 13 11 13 22 0 5-4 5-7 4-4-1-6-3-6-7zM24 5v15","M24 20l-7 8M24 20l7 8M17 28v6M31 28v6"],
    rinon:["M20 7C10 7 6 15 6 24s4 17 13 17c6 0 7-5 5-9-2-3-2-6 0-9 3-5 4-16-4-16z","M22 27h8c5 0 7 4 7 8v8M13 16c3 1 4 4 3 7M13 32c1-2 3-3 5-3"],
    ojo:["M4 24c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13S10 33 4 24z"+c(24,24,8),c(24,24,3)],
    oido:["M13 20c0-8 5-14 12-14s13 5 13 13c0 8-7 9-9 15-1 5-4 8-9 8s-7-4-7-8","M19 21c0-5 2-8 6-8s7 3 7 7c0 5-6 5-6 9M19 21c3 0 4 2 3 5"],
    piel:["M5 17c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0v24H5zM5 28c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0","M29 5c-5 9 1 16-3 28"+c(25,35,2)+c(13,35,1.5)+c(36,36,1.5)],
    sangre:["M24 5c8 10 13 16 13 24a13 13 0 0 1-26 0c0-8 5-14 13-24z","M17 29a7 7 0 0 0 7 7"],
    anticuerpo:["M20 43V27L9 14M28 43V27l11-13M24 24v0","M14 10l11 13M34 10L23 23M5 12l8-6M43 12l-8-6M20 34h8"],
    virus:[c(24,24,11)+"M24 13V6M24 42v-7M13 24H6M42 24h-7M16 16l-5-5M37 37l-5-5M32 16l5-5M11 37l5-5",c(20,21,2.5)+c(28,26,3)+c(21,29,1.2)],
    bacteria:["M11 29L29 11a8 8 0 0 1 11 11L22 40A8 8 0 0 1 11 29z","M9 38c-4 0-3 4-6 4M39 10c0-4 4-3 4-6M18 27l4 4M24 21l4 4M30 15l4 4"],
    microscopio:["M17 8l8-3 8 19-8 3zM10 43h28M18 36h12M31 20c9 3 10 17 2 23","M10 32h15M19 13l8-3"],
    adn:["M14 4c0 15 20 15 20 28v12M34 4c0 15-20 15-20 28v12","M16 9h16M20 16h8M20 28h8M15 35h18M14 41h20"],
    utero:["M13 11c2 5 5 6 7 8v9c0 5 2 9 4 15 2-6 4-10 4-15v-9c2-2 5-3 7-8-5 3-17 3-22 0zM13 11c-5-3-9 1-9 7M35 11c5-3 9 1 9 7",c(6,23,3)+c(42,23,3)+"M24 20v9"],
    matraz:["M18 5h12M20 5v13L8 37c-2 3 0 6 4 6h24c4 0 6-3 4-6L28 18V5","M14 30h20"+c(20,36,1.5)+c(28,37,2)+c(24,25,1.2)],
    craneo:["M24 5C13 5 7 12 7 21c0 6 3 8 5 10l1 6h22l1-6c2-2 5-4 5-10 0-9-6-16-17-16zM16 37v6h16v-6M21.5 37v6M26.5 37v6",c(17,22,4)+c(31,22,4)+"M24 27l-2 4h4z"],
    hueso:["M15 28l13-13c-2-5 1-10 6-10 3 0 4 3 4 5 3 0 6 1 6 4 0 5-5 8-10 6L21 33c2 5-1 10-6 10-3 0-4-3-4-5-3 0-6-1-6-4 0-5 5-8 10-6z","M22 22l4 4"],
    celula:[c(24,24,19)+"M31 33c4-3 7-1 6 1s-5 3-7 2M30 11l5 4M11 33l4 3",c(20,22,7)+c(21,21,2)],
    monitor:["M5 8h38v26H5zM16 42h16M24 34v8","M9 23h8l3-8 5 14 3-6h11"],
    cuerpo:[c(24,10,6)+"M9 43V31c0-7 5-11 15-11s15 4 15 11v12","M24 39c-6-4-7-6-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 2-1 4-7 8z"],
    hoja:["M10 38C6 20 18 7 41 7c1 22-11 34-31 31z","M6 43C12 31 20 23 31 17M18 30v-9M18 30h10"],
    capsula:["M9 27L27 9a8.5 8.5 0 0 1 12 12L21 39A8.5 8.5 0 0 1 9 27z","M18 18l12 12M31 13c2 0 4 2 4 4"],
    estetoscopio:["M12 6H8v12c0 6 4 10 10 10s10-4 10-10V6h-4M18 28v6c0 5 4 9 9 9s9-4 9-9v-6",c(36,23,5)+c(36,23,1.2)],
    birrete:["M3 18l21-10 21 10-21 10zM12 23v11c7 6 17 6 24 0V23","M45 18v13M45 31l-2 5h4z"],
    manzana:["M24 15c-4-5-17-4-17 9 0 11 7 19 12 19 2 0 3-1 5-1s3 1 5 1c5 0 12-8 12-19 0-13-13-14-17-9z","M24 14c0-5 3-9 9-10 0 5-3 9-9 10zM13 25c0-3 2-6 5-6"],
    bisturi:["M5 43c4-9 10-16 18-22l5 5C22 34 15 40 5 43zM23 21L38 6c3-2 6 1 4 4L28 26","M26 18l5 5M31 13l4 4"],
    balanza:["M24 6v35M14 42h20M8 13h32","M9 13L3 27h12zM39 13l-6 14h12zM3 27c1 6 11 6 12 0M33 27c1 6 11 6 12 0"],
    expediente:["M10 10h28v33H10zM18 5h12v8H18z","M15 27h5l3-6 4 11 2-5h4M16 37h16"],
    radiografia:["M6 5h36v38H6zM24 11v26","M24 16c-5-3-12-1-12 3M24 16c5-3 12-1 12 3M24 23c-6-3-13-1-13 3M24 23c6-3 13-1 13 3M24 30c-6-3-12-1-12 3M24 30c6-3 12-1 12 3"],
    comunidad:[c(24,12,5)+c(9,19,4)+c(39,19,4)+"M14 42V30c0-5 4-8 10-8s10 3 10 8v12M4 40v-8c0-4 3-5 6-5M44 40v-8c0-4-3-5-6-5","M24 28v8M20 32h8"],
    escudo:["M24 4l17 6v13c0 10-7 16-17 21C14 39 7 33 7 23V10z","M24 15v16M16 23h16"],
    tiroides:["M24 27c-3-1-4-5-5-12-1-6-9-6-11 2-2 10 1 21 8 21 5 0 4-6 8-6s3 6 8 6c7 0 10-11 8-21-2-8-10-8-11-2-1 7-2 11-5 12z","M19 5v5M29 5v5M24 5v14"],
    bebe:[c(24,26,17)+"M24 9c-3-5 5-7 5-3",c(18,24,1.5)+c(30,24,1.5)+"M17 32c4 4 10 4 14 0"],
    grafica:["M6 6v36h37","M12 33l8-10 7 5 13-17M33 11h7v7"],
    jeringa:["M30 10l8 8L19 37l-9 1 1-9zM34 14l6-6M35 3l10 10M10 38l-6 6","M17 23l4 4M22 18l4 4M27 13l4 4"],
    diana:[c(22,26,18)+c(22,26,10),c(22,26,2.5)+"M23 25L42 6M35 6v7h7"],
    imagen:["M5 9h38v30H5zM5 32l11-10 9 8 6-5 12 9",c(32,17,3.5)],
    libro:["M24 12C18 7 11 7 5 9v30c6-2 13-2 19 3 6-5 13-5 19-3V9c-6-2-13-2-19 3zM24 12v30","M10 17c3-1 6 0 9 1M10 24c3-1 6 0 9 1M29 18c3-1 6-2 9-1M29 25c3-1 6-2 9-1"]
  };
  const R=[["enarm|residencia|mir|usmle","diana"],["conocimientos basicos","birrete"],["casos","expediente"],["campos|propede|medicina interna","estetoscopio"],["bioetica|etica","balanza"],
    ["urgenc","escudo"],["simulacion","jeringa"],["imagen|radio","radiografia"],["cardio","corazon"],["gastro|digest","estomago"],["neurolog","neurona"],["psiq|mental","mente"],["neumo|respira","pulmones"],["nefro|urolog|renal","rinon"],
    ["oftalmo","ojo"],["otorrino","oido"],["derma","piel"],["hemato|onco","sangre"],["inmuno","anticuerpo"],["microbio|parasito","virus"],["infecto","bacteria"],["histo","microscopio"],["embrio|genet","adn"],
    ["gineco|obste","utero"],["bioquim","matraz"],["anatomofis","cuerpo"],["fisiolog","monitor"],["anatom","craneo"],["reuma|trauma|orto|musculo","hueso"],["celular","celula"],["ecosof","hoja"],["farma|toxico","capsula"],
    ["nutri","manzana"],["cirug|quirur","bisturi"],["bioestad","grafica"],["salud publ|epidem","comunidad"],["endocri","tiroides"],["pediat","bebe"],["neuro","cerebro"]].map(([r,k])=>[new RegExp(r),k]);
  const N=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const clave=s=>{if(A[s])return s;const n=N(s),x=R.find(r=>r[0].test(n));return x?x[1]:"libro"};
  const T=Object.keys(A);
  return {claves:T,tono:s=>T.indexOf(clave(s))%4,/* cuatro tonos sobrios: verde, petróleo, olivo y terracota */
    svg:s=>{const [l,a]=A[clave(s)];return `<svg class="am" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="am-l" d="${l}"/><path class="am-a" d="${a}"/></svg>`}};
})();
/*/arte1*/
