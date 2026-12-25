// La página del juego: que no falte ninguna imagen, que la biblioteca acomode todos los temas y que la música salga bien.
// Uso: node --test tools-comunidad/test-pagina.mjs

import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const web = (f) => new URL('./web/' + f, import.meta.url);
function carga(...archivos) {
  const ctx = { window: {}, console };
  ctx.document = { createElement: () => ({}) };
  vm.createContext(ctx);
  for (const f of archivos) vm.runInContext(readFileSync(web(f), 'utf8'), ctx);
  return ctx.window;
}

test('personajes: existe el dibujo de cada animal, gesto y pieza', () => {
  const { ComunidadPersonaje: P, ComunidadAvatares: A } = carga('personaje.js', 'avatares.js');
  assert.equal(A.total, 12);
  const faltan = new Set();
  const revisa = (p) => ['feliz', 'triste', 'normal'].forEach((g) => A.capas(P.arma({ animal: 0, cabeza: 0, cara: 0, cuello: 0, fondo: 0, ...p }), g).forEach((r) => { if (!existsSync(web(r))) faltan.add(r); }));
  for (let animal = 0; animal < 12; animal++) {
    revisa({ animal });
    for (const parte of ['cabeza', 'cara', 'cuello']) for (let n = 1; n < 100; n++) if (P.existe(parte, n)) revisa({ animal, [parte]: n });
  }
  assert.deepEqual([...faltan], []);
});

test('cartas y colecciones: existen sus dibujos', () => {
  const { ComunidadMaldades: M } = carga('maldades.js');
  assert.equal(Object.keys(M.CARTAS).length, 6);
  for (const t of Object.keys(M.CARTAS)) assert.ok(existsSync(web(`personajes/c-${t}.webp`)), t);
  const base = readFileSync(new URL('./base.sql', import.meta.url), 'utf8');
  for (const t of Object.keys(M.CARTAS)) assert.ok(base.includes(`'${t}'`), t);
  const usados = [...readFileSync(web('biblioteca.js'), 'utf8').matchAll(/personajes\/(i-[a-z]+)\.webp/g)].map((m) => m[1]);
  for (const f of usados) assert.ok(existsSync(web(`personajes/${f}.webp`)), f);
});

test('la página carga todos sus archivos y no deja hacer zoom', () => {
  const html = readFileSync(web('index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) if (m[1] !== 'config.js') assert.ok(existsSync(web(m[1])), m[1]);
  assert.match(html, /user-scalable=no/);
  for (const i of JSON.parse(readFileSync(web('manifest.webmanifest'), 'utf8')).icons) assert.ok(existsSync(web(i.src)), i.src);
});
