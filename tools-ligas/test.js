// Pruebas de la lógica de «Practicar» (site/practica.js): toca, califica y estado.
// Uso: node tools-ligas/test.js   (sale con código 1 si algo falla)
// Datos inventados: no hay casos ni preguntas reales aquí.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const archivo = path.join(__dirname, '..', 'site', 'practica.js');
const ctx = {console};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(archivo, 'utf8'), ctx, {filename: archivo});
const L = ctx.Practica._;

let fallos = 0, pasan = 0;
function prueba(nombre, fn) {
  try {
    fn();
    pasan++;
  } catch (e) {
    fallos++;
    console.log('FALLA: ' + nombre + '\n   ' + e.message);
  }
}
function igual(real, esperado, msg) {
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a !== b) throw new Error((msg || '') + ' esperaba ' + b + ' y salió ' + a);
}

const HOY = '2026-12-23';
const AYER = '2026-12-22';

// ---------- toca ----------
prueba('toca: fallada hoy-1 cae al día siguiente de u', () => {
  igual(L.toca({last: 0, u: AYER}, HOY), '2026-12-23');
});
prueba('toca: fin de mes y de año se cuentan bien', () => {
  igual(L.toca({last: 0, u: '2026-12-31'}, '2026-12-31'), '2027-01-01');
  igual(L.toca({last: 1, ko: 1, u: '2026-12-30'}, '2026-12-31'), '2027-01-02');
});
prueba('toca: acertada después de fallar cae a u+3', () => {
  igual(L.toca({last: 1, ko: 2, u: '2026-12-20'}, HOY), '2026-12-23');
});
prueba('toca: nunca fallada no se programa', () => {
  igual(L.toca({last: 1, ko: 0, ok: 4, u: AYER}, HOY), null);
  igual(L.toca({ok: 1, ko: 0}, HOY), null);
});
prueba('toca: si p.n existe manda p.n', () => {
  igual(L.toca({last: 1, ko: 1, u: AYER, n: '2027-01-05'}, HOY), '2027-01-05');
});

// ---------- califica ----------
prueba('califica: primer acierto suma racha 1 y no programa', () => {
  const p = L.califica({}, true, HOY);
  igual([p.ok, p.ko, p.last, p.u, p.s, 'n' in p], [1, 0, 1, HOY, 1, false]);
});
prueba('califica: fallo pone racha 0 y la vuelve a poner mañana', () => {
  const p = L.califica({s: 3, ok: 5}, false, HOY);
  igual([p.ok, p.ko, p.last, p.s, p.n], [5, 1, 0, 0, '2026-12-24']);
});
prueba('califica: dato viejo sin s ni n que ya tocaba sube racha y programa', () => {
  const p = L.califica({last: 0, u: '2026-12-20', ko: 1, ok: 2}, true, HOY);
  igual([p.s, p.n], [1, '2026-12-26']);
});
prueba('califica: fallar y acertar el mismo día no sube la racha dos veces', () => {
  const p = {ok: 0, ko: 0, s: 0};
  L.califica(p, false, HOY);
  igual(p.n, '2026-12-24');
  L.califica(p, true, HOY);
  igual([p.s, p.n], [0, '2026-12-24'], 'segunda respuesta el mismo día:');
});
prueba('califica: fallada que ya tocaba y acierta sube una vez', () => {
  const p = {ok: 0, ko: 1, last: 0, u: AYER, n: HOY, s: 1};
  L.califica(p, true, HOY);
  igual([p.s, p.n], [2, '2026-12-30']);
  L.califica(p, true, HOY);
  igual([p.s, p.n], [2, '2026-12-30'], 'otra vez el mismo día:');
});
prueba('califica: escalones 1→3, 2→7, 3→16, 4→35, 5 o más→90', () => {
  const pasos = [[0, 3], [1, 7], [2, 16], [3, 35], [4, 90], [9, 90]];
  pasos.forEach(([s, dias]) => {
    const p = {ok: 0, ko: 1, last: 0, u: AYER, n: HOY, s};
    L.califica(p, true, HOY);
    const esperado = L.sumaDias(HOY, dias);
    igual(p.n, esperado, 'racha ' + (s + 1) + ':');
  });
});
prueba('califica: si aún no toca no cambia racha ni fecha', () => {
  const p = {ok: 2, ko: 1, last: 0, u: '2026-12-20', n: '2026-12-30', s: 2};
  L.califica(p, true, HOY);
  igual([p.s, p.n, p.last, p.u], [2, '2026-12-30', 1, HOY]);
});
prueba('califica: fallo al cierre de año deja el 1 de enero', () => {
  const p = L.califica({}, false, '2026-12-31');
  igual(p.n, '2027-01-01');
});
prueba('califica: acierto con racha al cambio de año suma bien', () => {
  const p = {ok: 0, ko: 1, last: 0, u: '2026-12-29', n: '2026-12-31', s: 0};
  L.califica(p, true, '2026-12-31');
  igual([p.s, p.n], [1, '2027-01-03']);
});

// ---------- estado ----------
// fin de hoy = 24 de diciembre 4 a. m. hora local (como SRS.dayStart + 1 día)
const FIN = new Date(2026, 11, 24, 4).getTime();
const ANTES = FIN - 3600e3, DESPUES = FIN + 3600e3;
const LIGA = {c: ['repaso|a', 'gastro|b', 'gastro|c'], q: ['q1', 'q2'], x: ['qx']};

prueba('estado: cuenta tarjetas, preguntas y el nivel «reforzar»', () => {
  const cartas = {
    'repaso|a': {q: 1, d: ANTES, l: 0},       // toca hoy
    'gastro|b': {q: 2, d: DESPUES, l: 3},     // en reaprendizaje y con olvidos
    'gastro|c': {q: 1, d: DESPUES, l: 0},     // no toca
  };
  const pregs = {q1: {last: 0, u: AYER, ko: 1, ok: 0}, q2: {last: 1, ok: 3, ko: 0, u: AYER}};
  const r = L.estado(LIGA, cartas, pregs, HOY, FIN);
  igual([r.c, r.q, r.h, r.f, r.d, r.v, r.g, r.nivel], [3, 2, 1, 1, 0, 5, 1, 'reforzar']);
});
prueba('estado: tarjeta suspendida no toca hoy', () => {
  const cartas = {'repaso|a': {q: 1, d: ANTES, l: 0, sp: 1}};
  const r = L.estado({c: ['repaso|a'], q: []}, cartas, {}, HOY, FIN);
  igual([r.h, r.v], [0, 1]);
});
prueba('estado: tarjeta enterrada hoy no toca hoy', () => {
  const cartas = {'repaso|a': {q: 1, d: ANTES, l: 0, bu: HOY}};
  const r = L.estado({c: ['repaso|a'], q: []}, cartas, {}, HOY, FIN);
  igual(r.h, 0);
});
prueba('estado: sin nada visto es «nuevo»', () => {
  const r = L.estado(LIGA, {}, {}, HOY, FIN);
  igual([r.c, r.q, r.v, r.nivel], [3, 2, 0, 'nuevo']);
});
prueba('estado: tarjeta nueva (nw=1) no cuenta como vista', () => {
  const r = L.estado({c: ['gastro|b'], q: []}, {'gastro|b': {nw: 1, q: 0, d: ANTES}}, {}, HOY, FIN);
  igual([r.v, r.h, r.nivel], [0, 0, 'nuevo']);
});
prueba('estado: dominado con todo visto y nada pendiente', () => {
  const liga = {c: ['gastro|b', 'gastro|c'], q: ['q1', 'q2']};
  const cartas = {'gastro|b': {q: 1, d: DESPUES, l: 0}, 'gastro|c': {q: 1, d: DESPUES, l: 1}};
  const pregs = {q1: {last: 1, ok: 4, ko: 1, u: '2026-12-10', n: '2027-01-01'}, q2: {last: 1, ok: 2, ko: 0, u: AYER}};
  const r = L.estado(liga, cartas, pregs, HOY, FIN);
  igual([r.v, r.h, r.d, r.f, r.nivel], [4, 0, 0, 0, 'dominado']);
});
prueba('estado: «vas» cuando hay progreso pero nada que reforzar ni dominado', () => {
  const cartas = {'gastro|b': {q: 1, d: DESPUES, l: 0}};
  const r = L.estado(LIGA, cartas, {}, HOY, FIN);
  igual([r.v, r.nivel], [1, 'vas']);
});
prueba('estado: pregunta fallada la última vez cuenta como falla', () => {
  const r = L.estado({c: [], q: ['q1']}, {}, {q1: {last: 0, u: AYER, ko: 1}}, HOY, FIN);
  igual([r.f, r.d, r.nivel], [1, 0, 'reforzar']);
});
prueba('estado: pregunta acertada que ya toca cuenta como debida (d)', () => {
  const r = L.estado({c: [], q: ['q1']}, {}, {q1: {last: 1, ko: 1, u: '2026-12-20'}}, HOY, FIN);
  igual([r.d, r.f, r.h], [1, 0, 0]);
});
prueba('estado: pregunta programada para después no cuenta', () => {
  const r = L.estado({c: [], q: ['q1']}, {}, {q1: {last: 1, ko: 1, u: AYER, n: '2027-01-05'}}, HOY, FIN);
  igual([r.d, r.f], [0, 0]);
});
prueba('estado: x no entra en c ni q', () => {
  const r = L.estado(LIGA, {}, {}, HOY, FIN);
  igual([r.c, r.q], [3, 2]);
});

const fallosTotal = fallos;
console.log(`${pasan} pruebas bien, ${fallosTotal} con falla`);
process.exitCode = fallosTotal ? 1 : 0;
