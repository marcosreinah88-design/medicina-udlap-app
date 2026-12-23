#!/usr/bin/env node
// Revisa la sección Algoritmos ya armada (site/algoritmos.js). Sin dependencias: node tools-algoritmos/test.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SITIO = path.join(__dirname, "..", "site");
const leer = (f) => fs.readFileSync(path.join(SITIO, f), "utf8");
let total = 0, fallas = 0;
const revisar = (nombre, bien) => { total++; if (!bien) { fallas++; console.error("✗ " + nombre); } };

// Se carga el motor sin página: solo se usan sus funciones de datos.
const nada = () => {};
const ventana = {
  document: { title: "", readyState: "loading", addEventListener: nada },
  addEventListener: nada, location: { hash: "" }, localStorage: { getItem: () => null, setItem: nada },
};
ventana.window = ventana;
vm.runInNewContext(leer("algoritmos.js"), ventana);
const { datos, camino, califica, pendientes } = ventana.Algo;

const subtemas = JSON.parse(leer("subtemas.json"));
const claves = new Set(Object.entries(subtemas).flatMap(([p, t]) => t.flatMap(([, s]) => s.map((x) => p + "|" + x[1]))));
const amboss = leer("amboss.js");
const esps = new Set(datos.e.map((e) => e[0]));

for (const a of datos.a) {
  const pasos = Object.values(a.p), finales = pasos.filter((n) => n.t === "A" && !n.s).length;
  revisar(`${a.id}: especialidad conocida`, esps.has(a.e));
  revisar(`${a.id}: una ruta por cada final`, a.r.length === finales);
  revisar(`${a.id}: cada ruta llega a un final distinto`, new Set(a.r.map((r) => camino(a, r).pop().id)).size === finales);
  revisar(`${a.id}: sin pasos sueltos`, new Set(a.r.flatMap((r) => camino(a, r).map((p) => p.id))).size === pasos.length);
  revisar(`${a.id}: fuentes con enlace seguro`, a.f.length > 0 && a.f.every((f) => /^https:\/\/\S+$/.test(datos.f[f][1])));
  revisar(`${a.id}: notas de los tres exámenes`, ["ENARM", "MIR", "USMLE"].every((e) => a.x[e]));
  for (const [p, k] of a.g) {
    revisar(`${a.id}: la guía existe (${k})`, claves.has(p + "|" + k));
    revisar(`${a.id}: botón en la guía (${k})`, amboss.includes(JSON.stringify(p + "|" + k)));
  }
  for (const [i, n] of Object.entries(a.p)) {
    revisar(`${a.id}/${i}: pregunta, porqué y corte`, n.q && n.w && n.k);
    if (n.t !== "A") continue;
    const op = [n.l, ...n.o.map((o) => o[0])];
    revisar(`${a.id}/${i}: tres opciones distintas y con explicación`, new Set(op).size === 3 && n.o.every((o) => o[1]));
  }
  // El nombre de la ruta es el diagnóstico: no debe salir en el paciente.
  for (const r of a.r) revisar(`${a.id}/${r.id}: el paciente no dice la respuesta`, !r.v.toLowerCase().includes(r.n.toLowerCase()));
}

// Repaso espaciado
const d = (dia) => new Date(2026, 0, dia, 12).getTime();
let x = califica(undefined, false, d(1));
revisar("fallada vuelve al día siguiente", x.ok === 0 && x.d === "2026-01-02" && x.k === 1);
x = califica(x, true, d(2));
revisar("dominada vuelve a los 3 días", x.ok === 1 && x.d === "2026-01-05" && x.n === 2);
revisar("repetirla antes de tiempo no la aleja", califica(x, true, d(3)).d === "2026-01-05");
x = califica(x, true, d(5));
revisar("la segunda vez, a los 7 días", x.d === "2026-01-12");
revisar("fallar reinicia la cuenta", califica(x, false, d(12)).s === 0);
let antes;
for (let i = 0; i < 5; i++) { antes = x.d; x = califica(x, true, new Date(x.d + "T12:00").getTime()); }
revisar("al final, cada 90 días", (new Date(x.d) - new Date(antes)) / 864e5 === 90);
const uno = datos.a[0].id, R = { [uno + "/1"]: { d: "2026-01-02" }, [uno + "/2"]: { d: "2026-01-01" }, [uno + "/3"]: { d: "2026-01-09" }, "ya-no-existe/1": { d: "2026-01-01" } };
revisar("pendientes: solo las vencidas y la más vieja primero", JSON.stringify(pendientes(R, "2026-01-05").map((p) => p[1])) === '["2","1"]');

// Conexiones
for (const f of ["index.html", "app.html"]) revisar(`${f}: cargador`, leer(f).split('s.src="algoritmos.js"').length === 2);
revisar("portada: atajo", leer("paisaje.js").includes('href="#algoritmos"'));
revisar("sincronización", leer("sync.js").includes('k==="carrera-algoritmos"'));

console.log(`${total - fallas}/${total} pruebas bien: ${datos.a.length} algoritmos, ${datos.a.reduce((s, a) => s + a.r.length, 0)} rutas`);
process.exit(fallas ? 1 : 0);
