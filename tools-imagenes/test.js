#!/usr/bin/env node
// Revisa el banco de imágenes ya armado (site/x/imagenes). Sin dependencias: node tools-imagenes/test.js
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "site", "x", "imagenes");
const OPCIONES = { enarm: 4, mir: 4, usmle: 5 };
const errores = [];
const leer = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
const revisar = (bien, msg) => { if (!bien) errores.push(msg); };

const indice = leer("indice.json");
const vistos = new Set(), fotos = new Set();
let total = 0;
for (const cat of indice.cat) {
  const d = leer(cat.id + ".json");
  revisar(JSON.stringify(cat.p) === JSON.stringify(d.preguntas.map((p) => [p.id, p.x])), `${cat.id}: el índice no coincide con sus preguntas`);
  for (const p of d.preguntas) {
    const en = `${cat.id}/${p.id}`;
    total++;
    revisar(!vistos.has(p.id), `${en}: id repetido`);
    vistos.add(p.id);
    revisar(p.o.length === OPCIONES[p.x], `${en}: ${p.o.length} opciones para ${p.x}`);
    revisar(p.o.every((o) => o.length === 2 && o[0] && o[1]), `${en}: hay una opción sin texto o sin explicación`);
    revisar(new Set(p.o.map((o) => o[0])).size === p.o.length, `${en}: opciones repetidas`);
    for (const campo of ["t", "v", "q", "i", "e"]) revisar(p[campo], `${en}: falta ${campo}`);
    revisar(p.f.length && p.f.every((k) => d.fuentes[k] && /^https:\/\/\S+$/.test(d.fuentes[k].u)), `${en}: fuentes incompletas`);

    // La imagen existe, pesa poco, y su nombre no dice el diagnóstico.
    const { s, w, h, c } = p.foto;
    revisar(/^fotos\/[0-9a-f]{10}\.webp$/.test(s), `${en}: nombre de foto inesperado`);
    revisar(!fotos.has(s), `${en}: foto repetida`);
    fotos.add(s);
    const ruta = path.join(DIR, s);
    if (!fs.existsSync(ruta)) { errores.push(`${en}: no existe ${s}`); continue; }
    revisar(fs.statSync(ruta).size < 300 * 1024, `${en}: la foto pesa más de 300 KB`);
    revisar(w > 0 && h > 0, `${en}: foto sin medidas`);

    // Solo licencias que permiten usarla y con la atribución completa.
    revisar(/^(CC BY \d\.\d|CC0 1\.0)$/.test(c.licencia), `${en}: licencia no permitida (${c.licencia})`);
    revisar(/^https:\/\/creativecommons\.org\//.test(c.ligaLicencia), `${en}: falta la liga de la licencia`);
    revisar(c.autores && c.titulo && c.cita && /^10\.\d+\//.test(c.doi), `${en}: atribución incompleta`);

    // La viñeta y la pregunta no pueden decir el tema.
    const antes = (p.v + " " + p.q).toLowerCase();
    revisar(!antes.includes(p.t.toLowerCase()), `${en}: la viñeta o la pregunta dicen el tema`);
  }
}
for (const f of fs.readdirSync(path.join(DIR, "fotos"))) revisar(fotos.has("fotos/" + f), `foto sin pregunta: ${f}`);

if (errores.length) {
  console.error(`Banco de imágenes: ${errores.length} problema(s)\n- ` + errores.join("\n- "));
  process.exit(1);
}
console.log(`Banco de imágenes: ${total} preguntas en ${indice.cat.length} categorías, todo bien.`);
