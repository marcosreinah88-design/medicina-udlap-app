// Pruebas de rivales automáticos, personaje, niveles y bancos propios. Uso: node --test tools-comunidad/test-juego.mjs

import { readFileSync } from 'node:fs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { arranca } from './local.mjs';

let app;
const S = {};
const llama = (nombre, p) => app.llama(nombre, p);
const sql = (t) => app.admin(t);
const uno = async (t) => (await sql(t)).trim();
const json = async (t) => JSON.parse(await sql(t));
const claveDe = (promesa) => promesa.then(() => null, (e) => e.clave || e.message);

async function grupo(nombre) {
  const g = await json(`select public.c_crear_grupo('${nombre}', 'gastro', 'Admin')::text;`);
  return { inv: g.invitacion, k: g.k };
}
async function entra(g, apodo, avatar = 0) {
  const { k } = await llama('c_entrar', { g: g.inv, apodo, avatar });
  return { k, apodo, id: (await llama('c_estado', { k })).yo.id };
}

before(async () => {
  app = await arranca({ puerto: 0 });
  S.g = await grupo('Uno');
  S.otro = await grupo('Dos');
  for (const a of ['Ana', 'Bea', 'Cata', 'Dani']) S[a] = await entra(S.g, a);
  S.lejos = await entra(S.otro, 'Lejos');
});
after(() => app.para());

// Correcta de la pregunta i de un reto.
const correcta = async (rid, i) => Number(await uno(`select q.correcta from public.c_reto r join public.c_pregunta q on q.id = r.preguntas[${i + 1}] where r.id = '${rid}';`));

// Juega un reto completo; aciertan = códigos que contestan bien. Los demás no contestan.
async function juega(rid, creador, aciertan) {
  await llama('c_reto_empezar', { k: creador, reto: rid });
  let r;
  for (let v = 0; v < 60; v++) {
    r = await llama('c_reto', { k: creador, reto: rid });
    if (r.fase === 'fin') return r;
    if (r.fase === 'pregunta') {
      const c = await correcta(rid, r.i);
      for (const k of aciertan) await claveDe(llama('c_reto_responder', { k, reto: rid, i: r.i, opcion: c }));
    }
    await sql(`update public.c_reto set desde = clock_timestamp() - interval '70 seconds' where id = '${rid}' and fase <> 'pregunta';`);
    if (r.fase === 'pregunta') await sql(`update public.c_reto set desde = clock_timestamp() - interval '61 seconds' where id = '${rid}' and fase = 'pregunta';`);
  }
  throw new Error('no terminó: ' + r.fase);
}

test('rivales: solo el creador, solo en la sala, de 0 a 4, y siempre marcados', async () => {
  const { reto } = await llama('c_reto_crear', { k: S.Ana.k, n: 5 });
  await llama('c_reto_unir', { k: S.Bea.k, reto });
  assert.equal(await claveDe(llama('c_reto_rivales', { k: S.Bea.k, reto, n: 2 })), 'permiso');
  assert.equal(await claveDe(llama('c_reto_rivales', { k: S.lejos.k, reto, n: 2 })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto_rivales', { k: S.Ana.k, reto, n: 5 })), 'datos');
  assert.equal(await claveDe(llama('c_reto_rivales', { k: S.Ana.k, reto, n: 2, nivel: 4 })), 'datos');
  await llama('c_reto_rivales', { k: S.Ana.k, reto, n: 4, nivel: 3 });
  await llama('c_reto_rivales', { k: S.Ana.k, reto, n: 2, nivel: 1 });
  const r = await llama('c_reto', { k: S.Bea.k, reto });
  assert.equal(r.rivales, 2);
  assert.equal(r.rivales_nivel, 1);
  const rivales = r.jugadores.filter((j) => j.rival);
  assert.equal(rivales.length, 2);
  for (const j of rivales) assert.equal(Math.floor(j.avatar / 10000) % 100, 99, 'antenas');
  assert.ok(r.jugadores.filter((j) => !j.rival).every((j) => j.nivel >= 1 && !('rival' in j)));
  assert.doesNotMatch(JSON.stringify(r), /semilla/);
  const e = await llama('c_estado', { k: S.Bea.k });
  assert.equal(e.retos.find((x) => x.id === reto).jugadores, 2, 'la invitación cuenta personas');
  await llama('c_reto_empezar', { k: S.Ana.k, reto });
  assert.equal(await claveDe(llama('c_reto_rivales', { k: S.Ana.k, reto, n: 1 })), 'no_existe');
  await sql(`delete from public.c_reto where id = '${reto}';`);
});

test('rivales: una persona sola juega, sube de experiencia y en la liga solo suma 5', async () => {
  const antes = await llama('c_estado', { k: S.Cata.k });
  const { reto } = await llama('c_reto_crear', { k: S.Cata.k, n: 5 });
  await llama('c_reto_rivales', { k: S.Cata.k, reto, n: 3, nivel: 2 });
  await llama('c_reto_empezar', { k: S.Cata.k, reto });
  await sql(`update public.c_reto set desde = clock_timestamp() - interval '4 seconds' where id = '${reto}';`);
  let r = await llama('c_reto', { k: S.Cata.k, reto });
  assert.equal(r.fase, 'pregunta');
  assert.equal(r.correcta, null);
  assert.ok(r.jugadores.every((j) => j.puntos === 0));
  await llama('c_reto_responder', { k: S.Cata.k, reto, i: 0, opcion: await correcta(reto, 0) });
  // A los rivales se les espera a lo más 1.5 s.
  await new Promise((ok) => setTimeout(ok, 1600));
  r = await llama('c_reto', { k: S.Cata.k, reto });
  assert.equal(r.fase, 'resultado');
  assert.equal(r.reparto.reduce((a, b) => a + b, 0), 4, 'sola contra rivales sí ve el reparto');
  assert.ok(r.jugadores.filter((j) => j.rival).every((j) => j.puntos >= 0 && j.puntos <= 1000));
  for (let v = 0; v < 30 && r.fase !== 'fin'; v++) {
    if (r.fase === 'pregunta') await claveDe(llama('c_reto_responder', { k: S.Cata.k, reto, i: r.i, opcion: await correcta(reto, r.i) }));
    await sql(`update public.c_reto set desde = clock_timestamp() - interval '62 seconds' where id = '${reto}';`);
    r = await llama('c_reto', { k: S.Cata.k, reto });
  }
  assert.equal(r.fase, 'fin');
  const des = await llama('c_estado', { k: S.Cata.k });
  assert.equal(des.juego.hoy - antes.juego.hoy, 5, 'sin puntos de podio');
  assert.ok(r.mis.xp >= 3 && r.mis.xp <= 3 * 5 + 15);
  assert.equal(r.mis.xp_total, des.yo.xp);
  assert.equal(des.yo.xp - antes.yo.xp, 5 + r.mis.xp);
  assert.ok(!des.liga.some((p) => ['Chip', 'Pixel', 'Turbo'].includes(p.apodo)));
  await llama('c_reto', { k: S.Cata.k, reto });
  assert.equal((await llama('c_estado', { k: S.Cata.k })).yo.xp, des.yo.xp, 'una sola vez');
});

test('rivales: aciertan según su nivel', async () => {
  const pct = async (nivel) => Number(await uno(`select round(100.0 * count(*) filter (where j.ok) / count(*)) from (select id from public.c_pregunta limit 60) q,
    generate_series(1, 20) s, lateral public.c_rival_juega(jsonb_build_object('nivel', ${nivel}, 'semilla', 's' || s), 0, q.id) j;`));
  const mal = Number(await uno(`select count(*) from public.c_pregunta q, generate_series(1, 3) s, generate_series(0, 4) i,
    lateral public.c_rival_juega(jsonb_build_object('nivel', 2, 'semilla', 'x' || s), i, q.id) j
    where j.opcion < 0 or j.opcion >= jsonb_array_length(q.opciones) or j.ok <> (j.opcion = q.correcta) or j.frac not between 0 and 1;`));
  assert.equal(mal, 0);
  const [a, b, c] = [await pct(1), await pct(2), await pct(3)];
  assert.ok(a < b && b < c, `${a} ${b} ${c}`);
});

test('personaje y niveles: la base y la página abren lo mismo en cada nivel', async () => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('./web/personaje.js', import.meta.url), 'utf8'), ctx);
  const P = ctx.window.ComunidadPersonaje;
  for (const xp of [0, 49, 50, 149, 150, 299, 300, 549, 550, 900, 1400, 2100, 2999, 3000, 4499, 4500, 99999]) {
    assert.equal(Number(await uno(`select public.c_nivel(${xp});`)), P.nivel(xp), 'xp ' + xp);
  }
  const casos = [];
  for (let nivel = 1; nivel <= 10; nivel++) {
    for (const x of P.PARTES) for (let n = 0; n <= 13; n++) casos.push({ nivel, av: n * x.peso, ok: x.id === 'animal' ? n <= 11 : n <= P.tope(x.id, nivel) });
  }
  const r = await json(`select json_agg(public.c_avatar_ok((e->>'av')::int, (e->>'nivel')::int) order by n) from jsonb_array_elements('${JSON.stringify(casos)}'::jsonb) with ordinality t(e, n);`);
  assert.deepEqual(r, casos.map((c) => c.ok));
  // En el último nivel está todo abierto, y el número va y vuelve.
  for (const x of P.PARTES) if (x.lista) assert.ok(P.tope(x.id, 10) >= x.lista.length - 1, x.id);
  assert.equal(P.arma(P.lee(612071104)), 612071104);
});

test('personaje: solo piezas ya abiertas; las antenas son de los rivales', async () => {
  assert.equal(await claveDe(llama('c_entrar', { g: S.g.inv, apodo: 'Rey', avatar: 120000 })), 'datos');
  assert.equal(await claveDe(llama('c_avatar', { k: S.Dani.k, avatar: 990003 })), 'datos');
  await llama('c_avatar', { k: S.Dani.k, avatar: 201020303 });
  assert.equal((await llama('c_estado', { k: S.Dani.k })).yo.avatar, 201020303);
  assert.equal(await claveDe(llama('c_avatar', { k: S.Dani.k, avatar: 120000 })), 'datos');
  await sql(`update public.c_persona set xp_reto = 4500 where id = '${S.Dani.id}';`);
  await llama('c_avatar', { k: S.Dani.k, avatar: 120000 });
  assert.equal((await llama('c_estado', { k: S.Dani.k })).yo.nivel, 10);
  assert.equal(await claveDe(llama('c_avatar', { k: S.Dani.k, avatar: 990003 })), 'datos');
});

const preg = (i, extra) => ({ texto: `¿Pregunta ${i}?`, opciones: ['uno', 'dos', 'tres'], correcta: i % 3, porque: 'Porque sí', ...extra });

test('bancos: nace privado, nadie más lo ve ni lo contesta', async () => {
  const { id } = await llama('c_banco_guardar', { k: S.Ana.k, titulo: 'Válvulas del corazón', materia: 'Cardiología' });
  S.banco = id;
  const r = await llama('c_banco_preguntas', { k: S.Ana.k, id, preguntas: [1, 2, 3, 4, 5, 6, 6].map((i) => preg(i)) });
  assert.deepEqual(r, { nuevas: 6, repetidas: 1, total: 6 });
  const mio = await llama('c_banco', { k: S.Ana.k, id });
  assert.deepEqual(mio.lista.map((q) => q.texto), [1, 2, 3, 4, 5, 6].map((i) => `¿Pregunta ${i}?`));
  S.q = mio.lista[0];
  assert.equal(await claveDe(llama('c_banco', { k: S.Bea.k, id })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco', { k: S.g.k, id })), 'no_existe', 'ni el admin');
  assert.equal(await claveDe(llama('c_practica', { k: S.Bea.k, banco: id })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto_crear', { k: S.Bea.k, banco: id, n: 5 })), 'no_existe');
  assert.equal(await claveDe(llama('c_responder', { k: S.Bea.k, pregunta: S.q.id, opcion: 0 })), 'no_existe');
  for (const que of ['mios', 'conmigo', 'publicos']) assert.equal((await llama('c_bancos', { k: S.Bea.k, que })).total, 0);
  for (const f of ['c_banco_borrar', 'c_banco_compartir']) assert.equal(await claveDe(llama(f, { k: S.Bea.k, id })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco_quitar_pregunta', { k: S.Bea.k, id, pregunta: S.q.id })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco_preguntas', { k: S.Bea.k, id, preguntas: [preg(9)] })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco_guardar', { k: S.Bea.k, id, titulo: 'x' })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco_retirar', { k: S.g.k, id, si: true })), 'no_existe', 'el admin no toca lo privado');
  // No se mezclan con la práctica del grupo.
  const todas = await json(`select json_agg(distinct q.banco) from public.c_pregunta q where q.id in (select e->>'id' from jsonb_array_elements(public.c_practica('{"k":"${S.Ana.k}","n":30}')->'preguntas') e);`);
  assert.deepEqual(todas, [null]);
});

test('bancos: compartir pide declarar que es propio y la fuente; solo entran las personas elegidas', async () => {
  const id = S.banco;
  const c = (p) => llama('c_banco_compartir', { k: S.Ana.k, id, ...p });
  assert.equal(await claveDe(c({ personas: [S.Bea.id] })), 'datos', 'sin declarar');
  assert.equal(await claveDe(c({ personas: [S.Bea.id], propio: true })), 'datos', 'sin fuente');
  await llama('c_banco_guardar', { k: S.Ana.k, id, titulo: 'Válvulas del corazón', materia: 'Cardiología', fuente: 'Mis notas' });
  await c({ personas: [S.Bea.id, S.lejos.id], propio: true });
  assert.equal((await llama('c_bancos', { k: S.Bea.k, que: 'conmigo' })).bancos[0].id, id);
  const b = await llama('c_banco', { k: S.Bea.k, id });
  assert.equal(b.muestra.length, 3);
  assert.doesNotMatch(JSON.stringify(b), /correcta|porque|llave|gente|lista/);
  assert.equal(await claveDe(llama('c_banco', { k: S.lejos.k, id })), 'no_existe', 'de otro grupo solo con link');
  assert.equal(await claveDe(llama('c_banco', { k: S.Cata.k, id })), 'no_existe');
  assert.equal((await llama('c_practica', { k: S.Bea.k, banco: id })).preguntas.length, 6);
  await c({ personas: [] });
  assert.equal(await claveDe(llama('c_banco', { k: S.Bea.k, id })), 'no_existe', 'se le quitó');
  assert.equal(await claveDe(llama('c_banco_guardar', { k: S.Ana.k, id, titulo: 'x', fuente: '' })), 'datos', 'compartido no se queda sin fuente');
});

test('bancos: con link entra quien lo abre, y un link nuevo invalida el anterior', async () => {
  const id = S.banco;
  const { llave } = await llama('c_banco_compartir', { k: S.Ana.k, id, llave: 'nueva' });
  assert.equal(await claveDe(llama('c_banco', { k: S.lejos.k, id, llave: 'f'.repeat(32) })), 'no_existe');
  await llama('c_banco', { k: S.lejos.k, id, llave });
  await llama('c_banco', { k: S.lejos.k, id });
  const dos = await llama('c_banco_compartir', { k: S.Ana.k, id, llave: 'nueva' });
  assert.equal(await claveDe(llama('c_banco', { k: S.Cata.k, id, llave })), 'no_existe');
  await llama('c_banco', { k: S.Cata.k, id, llave: dos.llave });
  const mio = await llama('c_banco', { k: S.Ana.k, id });
  assert.ok(mio.gente.find((x) => x.id === S.lejos.id).tiene);
  await llama('c_banco_compartir', { k: S.Ana.k, id, personas: [S.Cata.id], llave: 'no' });
  assert.equal(await claveDe(llama('c_banco', { k: S.lejos.k, id })), 'no_existe');
  assert.equal((await llama('c_banco', { k: S.Ana.k, id })).llave, null);
});

test('bancos: público se encuentra desde otro grupo por palabras sin acentos, se guarda y se deja de ver al hacerlo privado', async () => {
  const id = S.banco;
  await llama('c_banco_compartir', { k: S.Ana.k, id, personas: [], publico: true });
  const busca = async (t) => (await llama('c_bancos', { k: S.lejos.k, que: 'publicos', busca: t })).total;
  assert.equal(await busca('valvulas CARDIO'), 1);
  assert.equal(await busca('ana'), 1);
  assert.equal(await busca('riñon'), 0);
  assert.equal(await busca('100%_'), 0);
  await llama('c_banco_seguir', { k: S.lejos.k, id, si: true });
  assert.equal((await llama('c_bancos', { k: S.lejos.k, que: 'conmigo' })).total, 1);
  await llama('c_banco_compartir', { k: S.Ana.k, id, publico: false });
  assert.equal((await llama('c_bancos', { k: S.lejos.k, que: 'conmigo' })).total, 0);
  assert.equal(await claveDe(llama('c_banco', { k: S.lejos.k, id })), 'no_existe');
  const { id: chico } = await llama('c_banco_guardar', { k: S.Ana.k, titulo: 'Chico', fuente: 'Yo' });
  await llama('c_banco_preguntas', { k: S.Ana.k, id: chico, preguntas: [preg(1)] });
  assert.equal(await claveDe(llama('c_banco_compartir', { k: S.Ana.k, id: chico, publico: true, propio: true })), 'datos', 'público pide 5');
  await llama('c_banco_borrar', { k: S.Ana.k, id: chico });
});

test('bancos: practicar da pocos puntos y con tope; no toca las cifras del grupo', async () => {
  const { id } = await llama('c_banco_guardar', { k: S.Bea.k, titulo: 'Muchas' });
  await llama('c_banco_preguntas', { k: S.Bea.k, id, preguntas: Array.from({ length: 14 }, (_, i) => preg(i)) });
  const antes = (await llama('c_estado', { k: S.Bea.k })).temas.map((t) => [t.contestadas, t.total]);
  let pts = 0;
  for (const q of (await llama('c_banco', { k: S.Bea.k, id })).lista) pts += (await llama('c_responder', { k: S.Bea.k, pregunta: q.id, opcion: q.correcta })).puntos;
  assert.equal(pts, 40);
  const e = await llama('c_estado', { k: S.Bea.k });
  assert.deepEqual(e.temas.map((t) => [t.contestadas, t.total]), antes);
  assert.equal(e.bancos, 1);
});

test('bancos: reto con un banco propio; el no declarado es solo para quien lo creó', async () => {
  const { reto } = await llama('c_reto_crear', { k: S.Ana.k, banco: S.banco, n: 5 });
  const inv = (await llama('c_estado', { k: S.Bea.k })).retos.find((x) => x.id === reto);
  assert.equal(inv.banco, 'Válvulas del corazón');
  await llama('c_reto_unir', { k: S.Bea.k, reto });
  const antes = await Promise.all([S.Ana, S.Bea].map(async (x) => (await llama('c_estado', { k: x.k })).juego.hoy));
  const r = await juega(reto, S.Ana.k, [S.Ana.k, S.Bea.k]);
  assert.equal(r.tema_nombre, 'Válvulas del corazón');
  assert.equal(r.mis.xp, 0, 'su autora ya sabía las respuestas');
  const des = await Promise.all([S.Ana, S.Bea].map(async (x) => (await llama('c_estado', { k: x.k })).juego.hoy));
  assert.equal(des[0] - antes[0], 5);
  assert.ok([5 + 20, 5 + 12].includes(des[1] - antes[1]));

  const { bancos } = await llama('c_bancos', { k: S.Bea.k });
  const b = await llama('c_reto_crear', { k: S.Bea.k, banco: bancos[0].id, n: 5 });
  assert.ok((await llama('c_reto', { k: S.Bea.k, reto: b.reto })).solo);
  assert.ok(!(await llama('c_estado', { k: S.Ana.k })).retos.some((x) => x.id === b.reto));
  assert.equal(await claveDe(llama('c_reto_unir', { k: S.Ana.k, reto: b.reto })), 'no_existe');
  await llama('c_reto_salir', { k: S.Bea.k, reto: b.reto });
});

test('bancos: tres reportes lo retiran; el admin del grupo lo revisa y lo devuelve', async () => {
  const id = S.banco;
  await llama('c_banco_compartir', { k: S.Ana.k, id, publico: true });
  assert.equal(await claveDe(llama('c_banco_reportar', { k: S.Ana.k, id, motivo: 'yo' })), 'datos');
  for (const q of [S.Bea, S.Bea, S.Cata]) await llama('c_banco_reportar', { k: q.k, id, motivo: 'Copiado' });
  assert.equal((await llama('c_bancos', { k: S.lejos.k, que: 'publicos' })).total, 1);
  assert.equal(await claveDe(llama('c_bancos', { k: S.Bea.k, que: 'reportados' })), 'permiso');
  assert.equal((await llama('c_bancos', { k: S.otro.k, que: 'reportados' })).total, 0, 'otro grupo no modera');
  assert.equal(await claveDe(llama('c_banco_retirar', { k: S.otro.k, id, si: true })), 'no_existe');
  await llama('c_banco_reportar', { k: S.lejos.k, id, motivo: 'Copiado' });
  assert.equal((await llama('c_bancos', { k: S.lejos.k, que: 'publicos' })).total, 0);
  assert.equal(await claveDe(llama('c_banco', { k: S.lejos.k, id })), 'no_existe');
  assert.equal(await claveDe(llama('c_banco_compartir', { k: S.Ana.k, id, llave: 'nueva' })), 'permiso');
  const rep = (await llama('c_bancos', { k: S.g.k, que: 'reportados' })).bancos[0];
  assert.deepEqual(rep.motivos, ['Copiado', 'Copiado', 'Copiado']);
  assert.equal((await llama('c_banco', { k: S.g.k, id })).lista.length, 6);
  await llama('c_banco_retirar', { k: S.g.k, id, si: false });
  assert.equal((await llama('c_bancos', { k: S.lejos.k, que: 'publicos' })).total, 1);
  assert.equal(await claveDe(llama('c_banco', { k: S.g.k, id })), null);
});

test('bancos: preguntas mal formadas, topes, corregir, quitar y borrar', async () => {
  const id = S.banco;
  const pon = (x) => claveDe(llama('c_banco_preguntas', { k: S.Ana.k, id, preguntas: x }));
  for (const malo of [null, [], 'x', [1], [{}], [preg(1, { opciones: ['a'] })], [preg(1, { opciones: ['a', ''] })], [preg(1, { correcta: 3 })], [preg(1, { texto: '' })], [preg(1, { opciones: [1, 2] })]]) {
    assert.equal(await pon(malo), 'datos', JSON.stringify(malo));
  }
  assert.equal(await pon(Array.from({ length: 101 }, (_, i) => preg(i))), 'tope');
  assert.equal(await pon([preg(1, { id: 'ba0' })]), 'no_existe');
  await llama('c_banco_preguntas', { k: S.Ana.k, id, preguntas: [preg(1, { id: S.q.id, texto: 'Corregida' })] });
  await llama('c_banco_quitar_pregunta', { k: S.Ana.k, id, pregunta: (await llama('c_banco', { k: S.Ana.k, id })).lista[5].id });
  const l = (await llama('c_banco', { k: S.Ana.k, id })).lista;
  assert.equal(l[0].texto, 'Corregida');
  assert.equal(l.length, 5);
  for (let v = 0; v < 5; v++) await claveDe(llama('c_banco_preguntas', { k: S.Ana.k, id, preguntas: Array.from({ length: 100 }, (_, i) => preg(1000 + v * 100 + i)) }));
  assert.equal(Number(await uno(`select count(*) from public.c_pregunta where banco = '${id}';`)), 405);
  await llama('c_banco_borrar', { k: S.Ana.k, id });
  assert.equal(Number(await uno(`select count(*) from public.c_pregunta where banco = '${id}';`)), 0);
  for (let i = 0; i < 30; i++) await llama('c_banco_guardar', { k: S.Ana.k, titulo: 'B' + i });
  assert.equal(await claveDe(llama('c_banco_guardar', { k: S.Ana.k, titulo: 'De más' })), 'tope');
  await llama('c_salir', { k: S.Ana.k });
  assert.equal(Number(await uno("select count(*) from public.c_banco where titulo like 'B%';")), 0, 'al salir se borran');
});

test('bancos en la página: lee preguntas escritas y arma opciones desde tarjetas', async () => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('./web/bancos.js', import.meta.url), 'utf8'), ctx);
  const B = ctx.window.ComunidadBancos;
  const lee = (t) => JSON.parse(JSON.stringify(B.leeTexto(t)));
  assert.deepEqual(lee(`1. ¿Primera
sigue aquí?
a) uno
b) dos *
sigue dos
c) tres
Porque: razón
en dos renglones.
2) ¿Segunda?
A. sí
*B. no

¿Tercera sin número?
a) x
b) y
Respuesta: a

What is 4?
A) p
B) q
ANSWER: B
Texto suelto al final`), [
    { texto: '¿Primera sigue aquí?', opciones: ['uno', 'dos sigue dos', 'tres'], correcta: 1, porque: 'razón en dos renglones.' },
  ].concat(lee('x\na) sí\n*b) no').map((q) => ({ ...q, texto: '¿Segunda?' })), [
    { texto: '¿Tercera sin número?', opciones: ['x', 'y'], correcta: 0, porque: '' },
    { texto: 'What is 4?', opciones: ['p', 'q'], correcta: 1, porque: '' },
  ]));
  assert.deepEqual(lee('Hola\nsin opciones'), []);
  assert.deepEqual(lee(null), []);

  const t = [['f1', 'uno'], ['f2', 'dos'], ['f3', 'tres'], ['f4', 'cuatro'], ['f5', 'Cuatro.'], ['f6', 'x'.repeat(250)]].map(([f, r]) => ({ f, r }));
  const r = B.deTarjetas(t.concat({ f: 'k', r: 'b', opciones: ['a', 'b'], correcta: 1 }));
  assert.equal(r.fuera, 1);
  assert.equal(r.preguntas.length, 6);
  for (const [i, q] of r.preguntas.slice(0, 5).entries()) {
    assert.equal(q.opciones[q.correcta], t[i].r);
    assert.equal(q.opciones.length, 4);
    assert.equal(new Set(q.opciones.map((o) => o.toLowerCase().replace('.', ''))).size, 4);
    assert.equal(B.falta(q), '');
  }
  assert.equal(B.deTarjetas(t.slice(0, 3)).preguntas.length, 0, 'con menos de 4 respuestas no se arma');
  assert.equal(B.falta({ texto: 'x', opciones: ['a', 'b'], correcta: -1, porque: '' }), 'Toca la opción correcta.');
});
