#!/usr/bin/env node
// Revisa la sección Modo guardia ya armada. Sin dependencias.
//   node tools-guardia/test.js [ruta de guardia.js, por defecto site/guardia.js]
// index.html y app.html se buscan en la misma carpeta que guardia.js.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const archivo = path.resolve(process.argv[2] || path.join(__dirname, "..", "site", "guardia.js"));
const SITIO = path.dirname(archivo);
const leerSi = (f) => { try { return fs.readFileSync(path.join(SITIO, f), "utf8"); } catch (e) { return ""; } };
let total = 0, fallas = 0;
const revisar = (nombre, bien) => { total++; if (!bien) { fallas++; console.error("✗ " + nombre); } };

const codigo = fs.readFileSync(archivo, "utf8");
const nada = () => {};
const ventana = {
  document: { title: "", readyState: "loading", addEventListener: nada },
  addEventListener: nada, location: { hash: "" },
  sessionStorage: { getItem: () => null, setItem: nada },
  /* la lista de equipo (antepuesta al armar) usa estas funciones al cargar */
  TextEncoder, TextDecoder, btoa, atob, crypto: require("crypto").webcrypto,
};
ventana.window = ventana;
vm.runInNewContext(codigo, ventana);
const G = ventana.Guardia;
if (!G) { console.error("✗ guardia.js no expone window.Guardia"); process.exit(1); }

const motivos = G.datos.m, fuentes = G.datos.f;
const CLASES_OK = ["mg", "mcg", "mL", "UI", "UI/h", "g", "mL/h", "mEq", "mg/h", "mcg/min"];
// secciones por grupo (mismas que GRUPOS en build.py)
const SECCIONES = {
  adulto: ["Emergencias", "Corazón y pulmón", "Neurología", "Digestivo", "Infecciones", "Riñón y metabolismo", "Trauma y piel", "Intoxicaciones y salud mental", "Ojos, oído y nariz"],
  gineco: ["Embarazo y parto", "Ginecología"],
  pediatria: ["Urgencias del niño", "Recién nacido"],
};
// fármacos de pediatría con «/kg» en la dosis que pueden ir sin cálculo; «motivo|fármaco». Vacía al inicio.
const EXCEPCIONES_KG = [];
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// ---- datos completos
revisar("hay motivos", motivos.length > 0);
const ids = new Set();
for (const m of motivos) {
  revisar(`${m.id}: id único`, !ids.has(m.id)); ids.add(m.id);
  revisar(`${m.id}: alarmas (≥4)`, m.r.length >= 4);
  revisar(`${m.id}: preguntas (≥6)`, m.q.length >= 6);
  revisar(`${m.id}: exploraciones (≥4)`, m.e.length >= 4);
  revisar(`${m.id}: estudios a todos (≥4)`, m.p.length >= 4);
  revisar(`${m.id}: según sospecha (≥2)`, m.s.length >= 2);
  revisar(`${m.id}: fármacos (≥3)`, m.d.length >= 3);
  revisar(`${m.id}: N1, N2 y N3 con texto`, m.t.length === 3 && m.t.every((t) => typeof t === "string" && t.length > 0));
  revisar(`${m.id}: fuentes existentes con https`, m.f.length > 0 && m.f.every((k) => fuentes[k] && /^https:\/\/\S+$/.test(fuentes[k][1])));
  revisar(`${m.id}: algoritmos y calculadoras con nombre`, m.a.concat(m.c).every(([i, n]) => i && n));
  revisar(`${m.id}: búsqueda no vacía`, m.b.trim().length > 0);
  for (const d of m.d) {
    if (!d.c) continue;
    const [mn, mx, tp, un] = d.c;
    revisar(`${m.id}: C de ${d.n} con min<=max, tope>=0 y unidad válida`, mn <= mx && tp >= 0 && CLASES_OK.includes(un));
  }
}
revisar("fuentes usadas: todas con https", Object.values(fuentes).every(([, u]) => /^https:\/\/\S+$/.test(u)));

// ---- dosis
const PARA = [15, 15, 1000, "mg"], MORFINA = [0.05, 0.1, 10, "mg"];
const d1 = G.dosis(PARA, 62);
revisar("paracetamol 15 mg/kg a 62 kg = 930 mg, sin tope", d1 && d1.min === 930 && d1.max === 930 && d1.tope === false);
const d2 = G.dosis(MORFINA, 62);
revisar("morfina 0.05 a 0.1 mg/kg a 62 kg = 3.1 a 6.2 mg", d2 && Math.abs(d2.min - 3.1) < 1e-9 && Math.abs(d2.max - 6.2) < 1e-9 && d2.tope === false);
const d3 = G.dosis(PARA, 80);
revisar("tope de 1000 mg aplicado a 80 kg", d3 && d3.min === 1000 && d3.max === 1000 && d3.tope === true);
const d4 = G.dosis(MORFINA, 100);
revisar("tope en rango: 5 a 10 mg a 100 kg, sin tope", d4 && d4.min === 5 && d4.max === 10 && d4.tope === false);
const d5 = G.dosis(MORFINA, 200);
revisar("tope en rango: 10 mg aplicado al máximo a 200 kg", d5 && d5.min === 10 && d5.max === 10 && d5.tope === true);
for (const p of [29, 251, "29", "251", "abc", "", "0", null, undefined, NaN]) {
  revisar(`peso ${JSON.stringify(p)} fuera de rango o inválido: no calcula`, G.dosis(PARA, p) === null);
}
const coma = G.dosis(MORFINA, "62,5"), punto = G.dosis(MORFINA, 62.5);
revisar("coma decimal igual que punto", coma && punto && coma.min === punto.min && coma.max === punto.max);
revisar("sin c no calcula", G.dosis(null, 62) === null);

// ---- nota
const m0 = motivos[0], fecha = new Date(2026, 11, 23, 14, 5);
const vacia = G.nota(m0, { q: {}, e: {} }, "", fecha);
revisar("sin respuestas: no hay «Refiere» ni «Niega»", !/Refiere|Niega/.test(vacia));
revisar("sin respuestas: exploración sin Con ni Sin", vacia.includes("Exploración física: Estado general y mental ___.\n"));
revisar("fecha y hora local en formato dd/mm/aaaa hh:mm", vacia.includes("Fecha y hora: 23/12/2026 14:05"));
revisar("sin peso: no aparece en signos vitales", !vacia.includes(", peso"));
const apartados = ["NOTA DE INGRESO", "Fecha y hora:", "Motivo de consulta:", "Signos vitales:", "Antecedentes:", "Padecimiento actual:", "Exploración física:", "Resultados relevantes:", "Diagnóstico:", "Plan:", "Pronóstico:", "Elaboró:"];
const pos = apartados.map((t) => vacia.indexOf(t));
revisar("apartados NOM-004 presentes y en orden", pos.every((v, i) => v >= 0 && (i === 0 || pos[i - 1] < v)));
const una = G.nota(m0, { q: { 0: 1 }, e: {} }, "", fecha);
revisar("una respuesta: Refiere con su frase", una.includes("Refiere " + m0.q[0][1] + "."));
revisar("una respuesta: sin Niega", !una.includes("Niega"));
const dos = G.nota(m0, { q: { 0: 1, 1: 0 }, e: {} }, "", fecha);
revisar("dos respuestas: Refiere una y Niega otra", dos.includes("Refiere " + m0.q[0][1] + ".") && dos.includes("Niega " + m0.q[1][1] + "."));
const tres = G.nota(m0, { q: { 0: 1, 1: 1, 2: 1 }, e: {} }, "", fecha);
const conj = /^(i|hi(?!e))/.test(norm(m0.q[2][1])) ? " e " : " y ";
revisar("tres respuestas: «a, b y c»", tres.includes("Refiere " + m0.q[0][1] + ", " + m0.q[1][1] + conj + m0.q[2][1] + "."));
const ex = G.nota(m0, { q: {}, e: { 0: 1, 1: 0 } }, "", fecha);
revisar("exploración: Con y Sin", ex.includes("Con " + m0.e[0][1] + ".") && ex.includes("Sin " + m0.e[1][1] + "."));
const fake = (frases) => ({ n: "x", q: frases.map((f) => ["¿?", f]), e: [], t: ["N1", "N2", "N3"] });
const ye = (a, b) => G.nota(fake([a, b]), { q: { 0: 1, 1: 1 }, e: {} }, "", fecha);
revisar("y→e antes de i: «fiebre e ictericia»", ye("fiebre", "ictericia").includes("Refiere fiebre e ictericia."));
revisar("y→e antes de hi (no hie): «fiebre e hiporexia»", ye("fiebre", "hiporexia").includes("Refiere fiebre e hiporexia."));
revisar("y se queda antes de hie: «fiebre y hielo»", ye("fiebre", "hielo").includes("Refiere fiebre y hielo."));
revisar("y→e con í acentuada: «fiebre e íleo»", ye("fiebre", "íleo").includes("Refiere fiebre e íleo."));
const con = G.nota(m0, { q: {}, e: {} }, "62,5", fecha);
revisar("peso válido aparece en signos vitales", con.includes(", peso 62.5 kg."));
const mal = G.nota(m0, { q: {}, e: {} }, "251", fecha);
revisar("peso inválido no aparece en la nota", !mal.includes(", peso"));

// ---- grupos y secciones
for (const m of motivos) {
  const g = m.g || [];
  revisar(`${m.id}: grupo y sección válidos`, g.length === 2 && SECCIONES[g[0]] !== undefined && SECCIONES[g[0]].includes(g[1]));
}
revisar("hay al menos un motivo de adultos y uno de gineco", motivos.some((m) => m.g[0] === "adulto") && motivos.some((m) => m.g[0] === "gineco"));

// ---- peso por grupo
revisar("peso pediátrico: 0.5 kg válido", G.peso(0.5, true) === 0.5);
revisar("peso pediátrico: 80 kg válido", G.peso(80, true) === 80);
revisar("peso pediátrico: 81 kg no calcula", G.peso(81, true) === null);
revisar("peso pediátrico: coma decimal", G.peso("0,5", true) === 0.5);
revisar("peso adulto: 20 kg no calcula", G.peso(20, false) === null);
revisar("dosis pediátrica por kilo: 15 mg/kg a 10 kg = 150 mg", G.linea([15, 15, 1000, "mg"], 10, true) === "Para 10 kg: 150 mg");
revisar("dosis mínima: 0.15 mg/kg a 10 kg sube a 2.5 mg", G.linea([0.15, 0.15, 5, "mg", "Cada dosis", 2.5], 10, true) === "Cada dosis para 10 kg: 2.5 mg");
revisar("dosis sin ped usa el rango adulto", G.linea([15, 15, 1000, "mg"], 10) === "");

// ---- redondeo: menos de 1 con hasta 3 decimales
revisar("0.045 mg no se vuelve 0.05", G.linea([0.045, 0.045, 0, "mg"], 1, true) === "Para 1 kg: 0.045 mg");
revisar("redondeo: 0.0456 → 0.046", G.redondea(0.0456) === "0.046");
revisar("redondeo: 12.345 → 12.3", G.redondea(12.345) === "12.3");

// ---- nota: sin marcas igual que el formato de hoy
const esperada = [
  "NOTA DE INGRESO",
  "Fecha y hora: 23/12/2026 14:05",
  `Motivo de consulta: ${m0.n}.`,
  "Signos vitales: TA ___/___ mmHg, FC ___ lpm, FR ___ rpm, Temp ___ °C, SatO2 ___ %, glucosa capilar ___ mg/dL.",
  "Antecedentes: alergias ___; enfermedades ___; medicamentos ___; cirugías ___.",
  `Padecimiento actual: ${m0.t[0]}`,
  "Exploración física: Estado general y mental ___.",
  "Resultados relevantes: ___",
  `Diagnóstico: ${m0.t[1]}`,
  `Plan: ${m0.t[2]}`,
  "Pronóstico: ___",
  "Elaboró: ___",
].join("\n");
revisar("nota sin marcas igual a la de hoy", G.nota(m0, {}, "", fecha) === esperada);
revisar("formato original igual a la nota sin formato", G.nota(m0, {}, "", fecha, G.original) === esperada);
revisar("formato vacío usa el original", G.nota(m0, {}, "", fecha, "   ") === esperada);

// ---- nota con marcas (motivo de prueba)
const pru = {
  id: "prueba", n: "Dolor torácico", b: "", g: ["adulto", "Corazón y pulmón"], t: ["Dolor en pecho", "Síndrome coronario agudo", "Monitor y ECG"],
  q: [["¿Dolor?", "dolor opresivo"], ["¿Disnea?", "disnea"]], e: [["Piel", "palidez"], ["Pulmones", "estertores"]],
  r: [["Hipotensión", "Vía"], ["Dolor persistente", "Avisar"]], p: [["Biometría hemática", "anemia"]], s: [["Embolia pulmonar", "Dímero D"]],
  d: [
    { n: "Heparina no fraccionada", p: "anticoagulación", x: "Bolo de 60 UI/kg IV. Máximo 4000 UI", w: "", c: [60, 60, 4000, "UI", "Bolo"] },
    { n: "Paracetamol", p: "dolor", x: "1 g IV", w: "" },
    { n: "Morfina", p: "dolor", x: "2 mg IV", w: "" },
  ],
  c: [["heart", "HEART"]], f: [], a: [],
};
const resp = {
  v: { edad: "54", sexo: "mujer", ta: "120/80", fc: "88" },
  q: { 0: 1, 1: 0 }, e: { 0: 1, 1: 0 }, r: { 0: 1 }, p: { 0: 1 }, s: { 0: 1 }, d: { 0: 1, 2: 1 },
  k: { heart: "HEART: 4 puntos, riesgo moderado" },
};
const llena = G.nota(pru, resp, "62", fecha);
revisar("nota: paciente en una línea", llena.includes("Paciente: mujer de 54 años."));
revisar("nota: signos vitales llenos sustituyen a los ___", llena.includes("TA 120/80 mmHg, FC 88 lpm, FR ___ rpm") && llena.includes(", peso 62 kg."));
revisar("nota: datos de alarma solo los presentes", llena.includes("Datos de alarma: Hipotensión.") && !llena.includes("Dolor persistente"));
revisar("nota: refiere y niega", llena.includes("Refiere dolor opresivo.") && llena.includes("Niega disnea."));
revisar("nota: exploración con y sin", llena.includes("Con palidez.") && llena.includes("Sin estertores."));
revisar("nota: escalas con su texto", llena.includes("Resultados relevantes: ___\nEscalas: HEART: 4 puntos, riesgo moderado."));
revisar("nota: sospecha en diagnóstico", llena.includes("Diagnóstico: Síndrome coronario agudo A descartar: Embolia pulmonar."));
revisar("nota: se solicita con estudios pedidos y de sospecha", llena.includes("Se solicita: Biometría hemática; Dímero D."));
revisar("nota: indicados con cálculo por peso", llena.includes("- Heparina no fraccionada: Bolo de 60 UI/kg IV. Máximo 4000 UI. (Bolo para 62 kg: 3720 UI)"));
revisar("nota: indicado sin cálculo", llena.includes("- Morfina: 2 mg IV."));
revisar("nota: lo no marcado no aparece", !llena.includes("Paracetamol") && !llena.includes("Dolor persistente"));
const sinPeso = G.nota(pru, resp, "", fecha);
revisar("nota: sin peso no hay cálculo", sinPeso.includes("- Heparina no fraccionada: Bolo de 60 UI/kg IV. Máximo 4000 UI.") && !sinPeso.includes(", peso"));

// ---- cuadro de los estudios: 1 pedido, 2 falta resultado, 3 con resultado
const nMitad = G.nota(pru, { ...resp, p: { 0: 2 }, s: {} }, "62", fecha), nLleno = G.nota(pru, { ...resp, p: { 0: 3 }, s: { 0: 3 } }, "62", fecha);
revisar("nota: lo ya mandado sigue en se solicita", nMitad.includes("Se solicita: Biometría hemática."));
revisar("nota: con resultado deja su espacio y sale de se solicita", nLleno.includes("Biometría hemática: ___\nDímero D: ___") && !nLleno.includes("Se solicita"));
revisar("nota: con resultado la sospecha sigue en diagnóstico", nLleno.includes("A descartar: Embolia pulmonar."));

// ---- plantilla propia: $& y campos desconocidos
const pru2 = { id: "p2", n: "A $& B", g: ["adulto", "Digestivo"], t: ["n1", "n2", "P $1 y $'"], q: [], e: [], r: [], p: [], s: [], d: [], c: [] };
revisar("plantilla propia: $& y $' quedan literales", G.nota(pru2, {}, "", fecha, "Motivo: {motivo}. Plan: {plan} $& fin\n{paciente}\nNada: {desconocido}") === "Motivo: A $& B. Plan: P $1 y $' $& fin\nNada: {desconocido}");

// ---- pediatría: toda dosis con «/kg» lleva cálculo (salvo excepciones)
for (const m of motivos.filter((x) => x.g[0] === "pediatria")) {
  for (const d of m.d) {
    if (!/\/kg/.test(d.x)) continue;
    revisar(`${m.id}: ${d.n} con /kg lleva cálculo`, !!d.c || EXCEPCIONES_KG.includes(`${m.id}|${d.n}`));
  }
}

// ---- polaridad: las frases de interrogatorio y exploración no empiezan con negación
for (const m of motivos) {
  for (const it of m.q.concat(m.e)) {
    revisar(`${m.id}: «${it[1]}» no empieza con no, sin o ausencia`, !/^(no |sin |ausencia)/.test(norm(it[1])));
  }
}

// ---- conexiones con el hub
for (const f of ["index.html", "app.html"]) {
  const h = leerSi(f);
  revisar(`${f}: bloque <!--guardia--> una sola vez`, h.split("<!--guardia-->").length === 2 && h.split("<!--/guardia-->").length === 2);
  revisar(`${f}: cargador de guardia.js una sola vez`, h.split('s.src="guardia.js"').length === 2);
  revisar(`${f}: botón guardBtn`, h.includes('document.getElementById("guardBtn")') && h.includes('id="guardBtn"'));
  revisar(`${f}: bloque después de algoritmos`, h.indexOf("<!--/algoritmos-->") >= 0 && h.indexOf("<!--/algoritmos-->") < h.indexOf("<!--guardia-->"));
}

// ---- etiqueta del cálculo cuando la dosis tiene varias partes
{
  const hep = motivos.find((m) => m.id === "torax").d.find((d) => d.n === "Heparina no fraccionada");
  const alt = motivos.find((m) => m.id === "evc").d.find((d) => d.n === "Alteplasa");
  revisar("heparina: el cálculo dice que es el bolo", hep && hep.c[4] === "Bolo");
  revisar("alteplasa: el cálculo dice que es la dosis total", alt && alt.c[4] === "Dosis total");
}

// ---- reglas del código
// la única llave de localStorage es «carrera-guardia-mias»; «guardia-sesion» solo va con sessionStorage
{
  const sinComentarios = codigo.replace(/\/\*[\s\S]*?\*\//g, "");
  const usosLocal = [...sinComentarios.matchAll(/localStorage\.\w+\(\s*([A-Za-z_]\w*)/g)].map((x) => x[1]);
  const menciones = (sinComentarios.match(/localStorage/g) || []).length;
  /* la lista del equipo usa su propia llave («guardia-equipo», fuera de la sincronía y del respaldo) */
  const llaveEquipo = /CLAVE="guardia-equipo"/.test(codigo);
  revisar("localStorage: solo mis notas y la llave del equipo", usosLocal.length > 0 && usosLocal.length === menciones && usosLocal.every((u) => u === "CLAVE_MIAS" || (u === "CLAVE" && llaveEquipo)));
  revisar("localStorage: la llave es «carrera-guardia-mias»", /CLAVE_MIAS="carrera-guardia-mias"/.test(codigo));
  const usosSesion = [...sinComentarios.matchAll(/sessionStorage\.\w+\(\s*([A-Za-z_]\w*)/g)].map((x) => x[1]);
  revisar("sessionStorage: solo sesión y grupo", usosSesion.length > 0 && usosSesion.every((u) => u === "CLAVE" || u === "CLAVE_GRUPO"));
  revisar("sessionStorage: la sesión es «guardia-sesion» y el grupo «guardia-grupo»", /CLAVE="guardia-sesion"/.test(codigo) && /CLAVE_GRUPO="guardia-grupo"/.test(codigo));
}
revisar("sin alert ni confirm", !/\b(alert|confirm)\s*\(/.test(codigo));
revisar("sin eval", !/\beval\s*\(/.test(codigo));
revisar("sin dependencias externas", !/https?:\/\//.test(codigo.replace(/https:\/\/[^"\\]*/g, "").replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "")) && !/<script\s+src=/.test(codigo));

// ---- pendientes del equipo (tools-guardia/equipo): ruta, tarjeta, mandar, privacidad, CSP y bundle de la web
{
  const EQ = path.join(__dirname, "equipo");
  const leeEq = (f) => fs.readFileSync(path.join(EQ, f), "utf8");
  revisar("equipo: ruta #guardia~equipo monta la pantalla", /p\[0\]==="equipo"/.test(codigo) && /function equipo\(C,tab\)/.test(codigo) && /GuardiaEquipo\.monta\(/.test(codigo));
  revisar("equipo: título «Pendientes del equipo · Modo guardia»", codigo.includes("Pendientes del equipo · Modo guardia"));
  revisar("equipo: quita() al cambiar de ruta y al cerrar el hub", (codigo.match(/quitaEq\(/g) || []).length >= 4);
  revisar("equipo: tarjeta de inicio con resumen o texto fijo", /gd-eqc/.test(codigo) && codigo.includes("Una lista para toda tu guardia"));
  revisar("equipo: sección Mandar a pendientes con GuardiaEquipo.mandar", codigo.includes("Mandar a pendientes") && /GuardiaEquipo\.mandar\(/.test(codigo));
  revisar("equipo: red solo en github.io, localhost o 127.0.0.1", /github/.test(codigo) && /127\.0\.0\.1/.test(codigo) && /protocol!=="app:"/.test(codigo));
  revisar("equipo: la cama de Mandar no va a sessionStorage ni a localStorage", !/CAMA_M[^;]*(sessionStorage|localStorage)/.test(codigo));
  const webJs = path.join(EQ, "web", "equipo.js");
  const web = fs.existsSync(webJs) ? fs.readFileSync(webJs, "utf8") : "";
  ["qr.min.js", "datos.src.js", "carpeta.src.js", "pantallas.src.js"].forEach((f) => {
    revisar(`bundle: site/guardia.js lleva ${f} actual`, codigo.includes(leeEq(f)));
    revisar(`bundle: web/equipo.js lleva ${f} actual`, web.includes(leeEq(f)));
  });
  revisar("bundle: web/equipo.js inserta el CSS de la guardia y de equipo", web.includes('s.id="geCss"') && web.includes("ge-cama-b"));
  revisar("bundle: el CSS de equipo está en site/guardia.js", codigo.includes("ge-cama-b"));
  const sync = leerSi("sync.js"), resp = leerSi("respaldo.js");
  revisar("sync: guardia-equipo en SKIP (no viaja ni se borra)", /SKIP=new Set\(\[[^\]]*"guardia-equipo"/.test(sync));
  revisar("guardia-carpeta (llave de Drive) no viaja en la sincronía ni en el respaldo", /SKIP=new Set\(\[[^\]]*"guardia-carpeta"/.test(sync) && /SECRET=.*\|guardia-carpeta\$\)/.test(resp));
  revisar("respaldo: guardia-equipo fuera de exportar e importar", /SECRET=.*\|guardia-equipo\$/.test(resp));
  ["index.html", "app.html"].forEach((f) => {
    revisar(`CSP de ${f} permite https://guardia-equipo.vercel.app`, /connect-src[^;]*https:\/\/guardia-equipo\.vercel\.app/.test(leerSi(f)));
  });
}

console.log(`${total - fallas}/${total} pruebas bien: ${motivos.length} motivos, ${Object.keys(fuentes).length} fuentes`);
process.exit(fallas ? 1 : 0);
