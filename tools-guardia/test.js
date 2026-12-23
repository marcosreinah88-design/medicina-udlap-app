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
};
ventana.window = ventana;
vm.runInNewContext(codigo, ventana);
const G = ventana.Guardia;
if (!G) { console.error("✗ guardia.js no expone window.Guardia"); process.exit(1); }

const motivos = G.datos.m, fuentes = G.datos.f;
const CLASES_OK = ["mg", "mcg", "mL", "UI", "UI/h", "g"];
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
revisar("guardia.js no usa localStorage", !/localStorage/.test(codigo));
revisar("guardia.js usa sessionStorage para la sesión", /sessionStorage/.test(codigo) && /guardia-sesion/.test(codigo));
revisar("sin alert ni confirm", !/\b(alert|confirm)\s*\(/.test(codigo));
revisar("sin eval", !/\beval\s*\(/.test(codigo));
revisar("sin dependencias externas", !/https?:\/\//.test(codigo.replace(/https:\/\/[^"\\]*/g, "")) && !/<script\s+src=/.test(codigo));

console.log(`${total - fallas}/${total} pruebas bien: ${motivos.length} motivos, ${Object.keys(fuentes).length} fuentes`);
process.exit(fallas ? 1 : 0);
