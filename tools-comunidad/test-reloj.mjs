/* Reloj compartido del reto: node --test tools-comunidad/test-reloj.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import './web/reloj.js';

const { crea } = globalThis.ComunidadReloj;

test('dos aparatos con relojes distintos ven la misma hora', () => {
  let a = 1000;
  let b = 990000;
  const uno = crea(() => a);
  const dos = crea(() => b);
  uno.muestra(a - 40, a, 5_000_000 - 20);
  dos.muestra(b - 200, b, 5_000_000 - 100);
  assert.equal(uno.ahora(), 5_000_000);
  assert.equal(dos.ahora(), 5_000_000);
  a += 700; b += 700;
  assert.equal(uno.ahora(), dos.ahora());
});

test('una respuesta lenta y dispareja no mueve la hora si ya hubo una rápida', () => {
  let t = 10_000;
  const r = crea(() => t);
  r.muestra(t - 20, t, 500_000 - 10);
  t += 3000;
  r.muestra(t - 1800, t, 503_000 - 50); // casi todo el retraso fue de ida
  assert.equal(r.ahora(), 503_000);
  assert.equal(r.error(), 10);
});

test('la muestra rápida caduca y se vuelve a medir', () => {
  let t = 0;
  const r = crea(() => t);
  r.muestra(0, 10, 1005);
  t = 100_000;
  r.muestra(t - 60, t, 101_500 - 30);
  assert.equal(r.ahora(), 101_500);
});

test('al volver de segundo plano solo cuenta lo nuevo, y lo inválido se ignora', () => {
  let t = 100;
  const r = crea(() => t);
  assert.equal(r.listo(), false);
  r.muestra(t + 5, t, 900);
  r.muestra(t - 5, t, NaN);
  assert.equal(r.listo(), false);
  r.muestra(t - 10, t, 9995);
  r.reinicia();
  assert.equal(r.ahora(), 10_000, 'mientras llega otra muestra se queda la última hora');
  r.muestra(t - 400, t, 59_800);
  assert.equal(r.ahora(), 60_000);
});
