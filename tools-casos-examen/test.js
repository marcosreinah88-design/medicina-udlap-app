#!/usr/bin/env node
// Valida los JSON de site/x/casos-examen (mismas reglas que build.py). Sin dependencias: `node tools-casos-examen/test.js`.
// Si la carpeta todavía no existe (aún no hay casos publicados) avisa y sale bien.
const fs = require("fs");
const path = require("path");

const DIR = process.env.CASOS_DIR || path.join(__dirname, "..", "site", "x", "casos-examen");
const EXAMENES = { enarm: 4, mir: 4, usmle: 5 };
const errores = [];
const err = (m) => errores.push(m);

if (!fs.existsSync(DIR)) {
  console.log("Casos clínicos: aún no hay datos publicados (" + path.relative(process.cwd(), DIR) + "). Nada que validar.");
  process.exit(0);
}

function leer(f) {
  try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
  catch (e) { err(f + ": no es JSON válido (" + e.message + ")"); return null; }
}
const https = (u) => typeof u === "string" && /^https:\/\/\S+$/.test(u);
const ID = /^[a-z0-9][a-z0-9-]*$/;

// Llaves de las guías: el enlace «Repasar la guía» de cada caso debe existir en site/subtemas.json
const RUTA_SUB = path.join(__dirname, "..", "site", "subtemas.json");
const guias = new Set();
const sub = JSON.parse(fs.readFileSync(RUTA_SUB, "utf8"));
Object.keys(sub).forEach((p) => sub[p].forEach((t) => t[1].forEach((s) => guias.add(p + "|" + s[1]))));
let conGuia = 0;

const indice = leer("indice.json");
if (indice) {
  if (indice.v !== 1 || !Array.isArray(indice.esp)) err("indice.json: formato v1 esperado {v, esp:[...]}");
}
const idsCaso = new Set();
const idsPreg = new Set();

(indice && Array.isArray(indice.esp) ? indice.esp : []).forEach((e) => {
  const f = e.id + ".json";
  if (!ID.test(String(e.id))) err("indice.json: id de especialidad no válido: " + e.id);
  const d = leer(f);
  if (!d) return;
  if (d.v !== 1 || d.id !== e.id) err(f + ": v o id no coinciden con indice.json");
  if (!Array.isArray(d.casos) || !d.casos.length) { err(f + ": sin casos"); return; }
  const fuentes = d.fuentes && typeof d.fuentes === "object" ? d.fuentes : {};
  Object.keys(fuentes).forEach((k) => {
    if (!https(fuentes[k].u)) err(f + ": la fuente " + k + " no tiene URL https");
    if (!fuentes[k].t) err(f + ": la fuente " + k + " no tiene título");
  });
  const cuenta = { enarm: 0, mir: 0, usmle: 0 };
  d.casos.forEach((c) => {
    const where = f + " caso " + c.id;
    if (!ID.test(String(c.id))) err(where + ": id no válido");
    if (idsCaso.has(c.id)) err(where + ": id de caso repetido");
    idsCaso.add(c.id);
    if (!EXAMENES[c.x]) err(where + ": examen no válido (" + c.x + ")");
    if (!c.t) err(where + ": falta tema");
    if (c.l !== undefined && c.l !== "en") err(where + ": l solo puede ser \"en\"");
    if (!c.v) err(where + ": falta viñeta");
    if (c.g !== undefined) {
      conGuia++;
      if (!Array.isArray(c.g) || c.g.length !== 6 || !c.g[2]) err(where + ": g debe ser [página, llave, subtema, tarjetas, preguntas, tema]");
      else if (!guias.has(c.g[0] + "|" + c.g[1])) err(where + ": la guía no existe en subtemas.json (" + c.g[0] + " · " + c.g[1] + ")");
    }
    if (!Array.isArray(c.qs) || c.qs.length < 1 || c.qs.length > 3) { err(where + ": debe tener de 1 a 3 preguntas"); return; }
    c.qs.forEach((q) => {
      const w = where + " pregunta " + q.id;
      if (!q.id || idsPreg.has(q.id)) err(w + ": id repetido o falta");
      idsPreg.add(q.id);
      if (!q.q) err(w + ": falta el texto");
      if (!Array.isArray(q.o) || q.o.length !== EXAMENES[c.x]) {
        err(w + ": " + String(c.x).toUpperCase() + " necesita " + EXAMENES[c.x] + " opciones");
      } else {
        q.o.forEach((o, i) => {
          if (!Array.isArray(o) || !o[0] || !o[1]) err(w + ": la opción " + (i + 1) + " necesita texto y explicación");
        });
      }
      if (!q.e) err(w + ": falta E (perla o resumen)");
      if (!Array.isArray(q.f) || !q.f.length) err(w + ": falta F (fuentes)");
      (q.f || []).forEach((k) => { if (!fuentes[k]) err(w + ": clave de fuente inexistente " + k); });
      cuenta[c.x]++;
    });
  });
  const pr = e.preg || {};
  ["enarm", "mir", "usmle"].forEach((x) => {
    if ((pr[x] || 0) !== cuenta[x]) err("indice.json " + e.id + ": preguntas " + x + " son " + (pr[x] || 0) + " y el JSON tiene " + cuenta[x]);
  });
  if (e.casos !== d.casos.length) err("indice.json " + e.id + ": casos son " + e.casos + " y el JSON tiene " + d.casos.length);
});

if (errores.length) {
  console.error("Casos clínicos: " + errores.length + " problema(s)");
  errores.forEach((m) => console.error("  - " + m));
  process.exit(1);
}
console.log("Casos clínicos: " + idsCaso.size + " casos y " + idsPreg.size + " preguntas válidos; " + conGuia + " casos con guía.");
