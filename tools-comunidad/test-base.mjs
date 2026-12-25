// Pruebas de base.sql a través de local.mjs. Uso: node --test tools-comunidad/test-base.mjs
// Las pruebas van en orden (comparten grupos y personas). Cada una comprueba un punto del contrato.

import { readFileSync } from 'node:fs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { arranca, PUBLICAS } from './local.mjs';

const BASE_SQL = fileURLToPath(new URL('./base.sql', import.meta.url));
const CLAVES = ['codigo', 'invitacion', 'apodo', 'lleno', 'permiso', 'datos', 'tope', 'no_existe'];

let app;
const S = {};

// Clave de error de una promesa rechazada (o null si pasó).
async function claveDe(promesa) {
  try {
    await promesa;
    return null;
  } catch (e) {
    return e.clave || e.message;
  }
}

const sql = (texto) => app.admin(texto);
const uno = async (texto) => (await sql(texto)).trim();
const json = async (texto) => JSON.parse(await sql(texto));
const hoy = () => uno('select public.c_hoy();');
const llama = (nombre, p) => app.llama(nombre, p);

async function idPorK(k) {
  return uno(`select p.id from public.c_persona p where p.codigo_hash = encode(sha256(convert_to('${k}', 'UTF8')), 'hex');`);
}

async function entra(grupo, apodo, avatar = 0) {
  const r = await llama('c_entrar', { g: grupo.inv, apodo, avatar });
  return { k: r.k, id: await idPorK(r.k), apodo };
}

// Respuesta correcta y una incorrecta de una pregunta.
const bien = (q) => q.correcta;
const mal = (q) => (q.correcta + 1) % q.n;

async function puntosHoy(ids) {
  const lista = ids.map((i) => `'${i}'`).join(',');
  const filas = (await sql(`select persona, sum(puntos) from public.c_puntos where dia = public.c_hoy() and persona in (${lista}) group by persona;`))
    .split('\n').filter(Boolean);
  const mapa = {};
  for (const f of filas) {
    const [id, pts] = f.split('|');
    mapa[id] = Number(pts);
  }
  return ids.map((i) => mapa[i] || 0);
}

// Mueve el reloj del reto para que la fase actual ya haya vencido (solo para la prueba).
const atrasa = (rid, seg) => sql(`update public.c_reto set desde = clock_timestamp() - interval '${seg} seconds' where id = '${rid}';`);

// Estado del reto para una persona (avanza si toca).
const estadoReto = (k, rid) => llama('c_reto', { k, reto: rid });

// Pone la fecha de repaso de una tarjeta en ayer (simula otro día).
const diaAnterior = (id) => sql(`update public.c_tarjeta set repaso_dia = public.c_hoy() - 1, bien_dia = public.c_hoy() - 1 where id = '${id}';`);

// Grupo nuevo de gastro con su admin. Devuelve {inv, kAdmin, id}.
async function grupoNuevo(nombre) {
  const g = await json(`select public.c_crear_grupo('${nombre}', 'gastro', 'Admin')::text;`);
  const id = await uno(`select id from public.c_grupo where invitacion = '${g.invitacion}';`);
  return { inv: g.invitacion, kAdmin: g.k, id };
}

// Pregunta i (base 0) de un reto: id, correcta y número de opciones.
async function preguntaDeReto(rid, i) {
  return (await json(`select json_agg(x) from (select p.id, p.correcta, jsonb_array_length(p.opciones) n
    from public.c_reto r join public.c_pregunta p on p.id = r.preguntas[${i + 1}] where r.id = '${rid}') x;`))[0];
}

// Lleva el reto a la pregunta en curso (cuenta ya pasada) y la deja fresca.
async function empiezaPregunta(rid, creadorK) {
  await sql(`update public.c_reto set desde = clock_timestamp() - interval '4 seconds' where id = '${rid}';`);
  return estadoReto(creadorK, rid);
}

before(async () => {
  app = await arranca({ puerto: 0 });
  S.app = app;
  S.t1 = Number(await uno("select id from public.c_tema where materia = 'gastro' and orden = 1;"));
  S.t2 = Number(await uno("select id from public.c_tema where materia = 'gastro' and orden = 2;"));
  S.t3 = Number(await uno("select id from public.c_tema where materia = 'gastro' and orden = 3;"));
  S.q = await json(`select json_agg(x) from (
      select id, correcta, jsonb_array_length(opciones) n from public.c_pregunta
      where grupo is null and tema = ${S.t1} order by id limit 40) x;`);
  assert.ok(S.q.length >= 10, 'la guía gastro tiene preguntas para la tema 1');
});

after(async () => {
  if (app) await app.para();
});

test('entrar: apodo repetido, apodo y código inválidos, invitación inválida, JSON malo', async () => {
  const grupo = await json("select public.c_crear_grupo('Grupo A', 'gastro', 'Admin1')::text;");
  S.g1 = { inv: grupo.invitacion, kAdmin: grupo.k };
  S.g1.id = await uno(`select id from public.c_grupo where invitacion = '${S.g1.inv}';`);
  S.admin1 = { k: S.g1.kAdmin, id: await idPorK(S.g1.kAdmin) };
  assert.equal(S.admin1.id.length, 36);

  const ana = await entra(S.g1, 'Ana', 3);
  assert.match(ana.k, /^[0-9a-f]{32}$/);
  assert.equal(await claveDe(llama('c_entrar', { g: S.g1.inv, apodo: 'ANA' })), 'apodo');
  assert.equal(await claveDe(llama('c_entrar', { g: S.g1.inv, apodo: 'A' })), 'apodo');
  assert.equal(await claveDe(llama('c_entrar', { g: S.g1.inv, apodo: 'x'.repeat(21) })), 'apodo');
  assert.equal(await claveDe(llama('c_entrar', { g: 'zz', apodo: 'Luna' })), 'invitacion');
  assert.equal(await claveDe(llama('c_entrar', { g: '0'.repeat(32), apodo: 'Luna' })), 'invitacion');
  assert.equal(await claveDe(llama('c_entrar', { g: S.g1.inv, apodo: 'Luna', avatar: 99 })), 'datos');
  assert.equal(await claveDe(llama('c_estado', { k: 'abc' })), 'codigo');
  assert.equal(await claveDe(llama('c_estado', { k: '0'.repeat(32) })), 'codigo');

  const malo = await fetch(app.url + 'rest/v1/rpc/c_estado', { method: 'POST', body: '{bad' });
  assert.equal(malo.status, 400);
  assert.equal((await malo.json()).message, 'datos');

  // Lleno: 30 personas como máximo (el admin cuenta). Se usa un grupo aparte.
  const g3 = await json("select public.c_crear_grupo('Grupo lleno', 'gastro', 'Admin3')::text;");
  const grupo3 = { inv: g3.invitacion };
  for (let i = 0; i < 29; i++) await llama('c_entrar', { g: grupo3.inv, apodo: `Compa${i}` });
  assert.equal(await claveDe(llama('c_entrar', { g: grupo3.inv, apodo: 'Extra' })), 'lleno');

  // Admin: un solo admin con su código; Ana y compañeros entran como alumnos.
  S.ana = ana;
  S.bea = await entra(S.g1, 'Bea');
  S.cata = await entra(S.g1, 'Cata');
  S.dani = await entra(S.g1, 'Dani');
  S.mey = await entra(S.g1, 'Mey');
  S.eli = await entra(S.g1, 'Eli');
  S.fer = await entra(S.g1, 'Fer');
  const rol = await uno(`select rol from public.c_persona where id = '${S.ana.id}';`);
  assert.equal(rol, 'alumno');
});

test('anon no puede leer tablas ni llamar c_crear_grupo', async () => {
  await assert.rejects(app.anon('select count(*) from public.c_persona;'), (e) => e.codigo === '42501');
  await assert.rejects(app.anon("select public.c_crear_grupo('x', 'gastro', 'yyyy');"), (e) => e.codigo === '42501');
  await assert.rejects(app.anon('select public.c_codigo();'), (e) => e.codigo === '42501');
  const r = await fetch(app.url + 'rest/v1/rpc/c_crear_grupo', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"p":{}}',
  });
  assert.notEqual(r.status, 200);
});

test('umbral: el porcentaje del grupo sale solo con 5 personas en el tema', async () => {
  const qid = S.q[0];
  for (const p of [S.admin1, S.ana, S.bea, S.cata]) {
    await llama('c_responder', { k: p.k, pregunta: qid.id, opcion: bien(qid) });
  }
  const tema = (est) => est.temas.find((t) => t.id === S.t1);
  let est = await llama('c_estado', { k: S.ana.k });
  assert.equal(tema(est).grupo, null);
  assert.equal(tema(est).personas, 4);

  await llama('c_responder', { k: S.dani.k, pregunta: qid.id, opcion: mal(qid) });
  est = await llama('c_estado', { k: S.dani.k });
  assert.equal(tema(est).personas, 5);
  assert.equal(tema(est).grupo, 20, '1 falla de 5 primeros intentos = 20 %');
  assert.equal(tema(est).tu, 100, 'Dani falló su único intento');

  await llama('c_responder', { k: S.eli.k, pregunta: qid.id, opcion: bien(qid) });
  est = await llama('c_estado', { k: S.eli.k });
  assert.equal(tema(est).personas, 5, 'el tope de personas es 5');
  assert.equal(est.minimo, 5);
});

test('solo cuenta el primer intento', async () => {
  const q0 = S.q[1];
  await llama('c_responder', { k: S.ana.k, pregunta: q0.id, opcion: mal(q0) });
  const repite = await llama('c_responder', { k: S.ana.k, pregunta: q0.id, opcion: bien(q0) });
  assert.equal(repite.ok, true);
  const est = await llama('c_estado', { k: S.ana.k });
  const t = est.temas.find((x) => x.id === S.t1);
  // Ana: Q0 acertó (primer intento), Q1 falló (primer intento) -> 50 %.
  assert.equal(t.contestadas, 2);
  assert.equal(t.tu, 50);
  const primera = await uno(`select primera from public.c_respuesta where persona = '${S.ana.id}' and pregunta = '${q0.id}';`);
  assert.equal(primera, 'f');

  const q2 = S.q[2];
  await llama('c_responder', { k: S.bea.k, pregunta: q2.id, opcion: bien(q2) });
  await llama('c_responder', { k: S.bea.k, pregunta: q2.id, opcion: mal(q2) });
  const bea = await llama('c_estado', { k: S.bea.k });
  assert.equal(bea.temas.find((x) => x.id === S.t1).tu, 0);
});

test('puntos: 10 primer acierto, 0 repetir el mismo día, 1 falla, 4 acierto al repetir; racha y liga', async () => {
  const [q3, q4] = [S.q[3], S.q[4]];
  const a = await llama('c_responder', { k: S.cata.k, pregunta: q3.id, opcion: bien(q3) });
  assert.equal(a.puntos, 10);
  assert.equal(a.ok, true);
  assert.equal((await llama('c_responder', { k: S.cata.k, pregunta: q3.id, opcion: bien(q3) })).puntos, 0);
  assert.equal((await llama('c_responder', { k: S.cata.k, pregunta: q4.id, opcion: mal(q4) })).puntos, 1);
  assert.equal((await llama('c_responder', { k: S.cata.k, pregunta: q4.id, opcion: bien(q4) })).puntos, 4);

  let est = await llama('c_estado', { k: S.cata.k });
  // Cata también acertó Q0 en la prueba del umbral: 10 + 10 + 0 + 1 + 4.
  assert.equal(est.juego.hoy, 25);
  assert.equal(est.juego.racha, 1);
  assert.ok(est.juego.meta === 50);

  // Racha de 3 días (hoy y dos anteriores).
  await sql(`insert into public.c_puntos (persona, dia, puntos) values
    ('${S.cata.id}', public.c_hoy() - 1, 5), ('${S.cata.id}', public.c_hoy() - 2, 5)
    on conflict (persona, dia) do update set puntos = excluded.puntos;`);
  est = await llama('c_estado', { k: S.cata.k });
  assert.equal(est.juego.racha, 3);

  const liga = est.liga.find((x) => x.apodo === 'Cata');
  assert.ok(liga && liga.yo === true, 'Cata aparece en la liga');
  await llama('c_liga', { k: S.cata.k, si: false });
  est = await llama('c_estado', { k: S.ana.k });
  assert.equal(est.liga.some((x) => x.apodo === 'Cata'), false, 'quien sale no aparece');
  await llama('c_liga', { k: S.cata.k, si: true });

  const tarjeta = await llama('c_avatar', { k: S.cata.k, avatar: 7 });
  assert.equal(tarjeta.avatar, 7);
});

test('practica: no contestadas primero, sin respuesta correcta, n entre 1 y 30', async () => {
  const r = await llama('c_practica', { k: S.cata.k, tema: S.t1, n: 5 });
  assert.equal(r.preguntas.length, 5);
  assert.equal(r.preguntas.some((p) => 'correcta' in p || 'porque' in p), false);
  const contestadas = new Set([S.q[0].id, S.q[3].id, S.q[4].id]);
  assert.equal(contestadas.has(r.preguntas[0].id), false, 'primero una no contestada');
  assert.equal(await claveDe(llama('c_practica', { k: S.cata.k, n: 0 })), 'datos');
  assert.equal(await claveDe(llama('c_practica', { k: S.cata.k, tema: 999999 })), 'datos');
});

test('aportes: revisión por admin, clínico solo médico, pregunta aprobada se practica y al borrarla no', async () => {
  await llama('c_rol', { k: S.admin1.k, persona: S.mey.id, rol: 'medico' });
  assert.equal(await claveDe(llama('c_rol', { k: S.ana.k, persona: S.mey.id, rol: 'alumno' })), 'permiso');
  assert.equal(await claveDe(llama('c_rol', { k: S.admin1.k, persona: S.admin1.id, rol: 'medico' })), 'permiso');

  // Apunte no clínico de Ana: lo revisa el admin.
  const a1 = await llama('c_subir', {
    k: S.ana.k, tipo: 'apunte', tema: S.t1, titulo: 'Nota de prueba',
    cuerpo: { texto: 'Texto de prueba' }, fuente: 'Prueba interna', clinico: false,
  });
  assert.equal(a1.estado, 'revisar');
  S.a1 = a1.id;
  const pend = await llama('c_pendientes', { k: S.admin1.k });
  assert.ok(pend.aportes.some((a) => a.id === S.a1), 'el admin ve el aporte');
  assert.equal((await llama('c_pendientes', { k: S.ana.k })).aportes.length, 0);
  assert.equal(await claveDe(llama('c_aporte', { k: S.bea.k, id: S.a1 })), 'no_existe');
  assert.equal((await llama('c_aporte', { k: S.ana.k, id: S.a1 })).mio, true);

  const antes = (await puntosHoy([S.ana.id]))[0];
  assert.equal((await llama('c_revisar', { k: S.admin1.k, id: S.a1, si: true })).estado, 'aprobado');
  assert.equal((await puntosHoy([S.ana.id]))[0], antes + 25, 'aporte aprobado: 25 puntos');
  const nuevos = (await llama('c_estado', { k: S.bea.k })).nuevos;
  assert.ok(nuevos.some((n) => n.id === S.a1 && n.estado === 'aprobado'));

  // Clínico de Ana: el admin no puede; el médico sí; nadie revisa lo suyo.
  const a2 = await llama('c_subir', {
    k: S.ana.k, tipo: 'apunte', tema: S.t1, titulo: 'Dosis de prueba',
    cuerpo: { texto: 'Texto clínico de prueba' }, fuente: 'Prueba interna', clinico: true,
  });
  assert.equal(await claveDe(llama('c_revisar', { k: S.admin1.k, id: a2.id, si: true })), 'permiso');
  assert.equal(await claveDe(llama('c_revisar', { k: S.ana.k, id: a2.id, si: true })), 'permiso');
  assert.ok((await llama('c_pendientes', { k: S.mey.k })).aportes.some((a) => a.id === a2.id));
  assert.equal((await llama('c_revisar', { k: S.mey.k, id: a2.id, si: true })).estado, 'aprobado');

  const a3 = await llama('c_subir', {
    k: S.mey.k, tipo: 'apunte', tema: S.t1, titulo: 'Propio clínico',
    cuerpo: { texto: 'Texto clínico de prueba' }, fuente: 'Prueba interna', clinico: true,
  });
  assert.equal(await claveDe(llama('c_revisar', { k: S.mey.k, id: a3.id, si: true })), 'permiso');

  // Pregunta: aprobada se vuelve practicable; al borrarla deja de serlo.
  const a4 = await llama('c_subir', {
    k: S.ana.k, tipo: 'pregunta', tema: S.t1, titulo: 'Pregunta de prueba',
    cuerpo: { texto: 'Pregunta de prueba', opciones: ['A', 'B', 'C'], correcta: 2, porque: 'Porque sí, de prueba.' },
    fuente: 'Prueba interna', clinico: false,
  });
  await llama('c_revisar', { k: S.admin1.k, id: a4.id, si: true });
  const pid = 'ap' + a4.id.replace(/-/g, '');
  S.pregG1 = pid;
  const practica = await llama('c_practica', { k: S.bea.k, tema: S.t1, n: 30 });
  assert.ok(practica.preguntas.some((p) => p.id === pid), 'la aprobada sale en práctica');
  const aporte = await llama('c_aporte', { k: S.bea.k, id: a4.id });
  assert.equal('correcta' in aporte.cuerpo, false, 'a quien no revisa no se le da la respuesta');
  assert.equal((await llama('c_responder', { k: S.bea.k, pregunta: pid, opcion: 2 })).ok, true);
  await llama('c_borrar_aporte', { k: S.admin1.k, id: a4.id });
  assert.equal(await claveDe(llama('c_responder', { k: S.bea.k, pregunta: pid, opcion: 2 })), 'no_existe');

  // Rechazada: nunca se vuelve practicable.
  const a5 = await llama('c_subir', {
    k: S.ana.k, tipo: 'pregunta', tema: S.t1, titulo: 'Pregunta rechazada',
    cuerpo: { texto: 'Pregunta rechazada', opciones: ['A', 'B'], correcta: 0, porque: 'De prueba.' },
    fuente: 'Prueba interna', clinico: false,
  });
  assert.equal((await llama('c_revisar', { k: S.admin1.k, id: a5.id, si: false, nota: 'No es correcta' })).estado, 'rechazado');
  assert.equal(await claveDe(llama('c_responder', { k: S.bea.k, pregunta: 'ap' + a5.id.replace(/-/g, ''), opcion: 0 })), 'no_existe');

  // Borrar: solo el propio, o cualquiera si es admin.
  const a6 = await llama('c_subir', {
    k: S.bea.k, tipo: 'tarjeta', tema: S.t1, titulo: 'Tarjeta',
    cuerpo: { f: 'Frente', r: 'Reverso' }, fuente: 'Prueba interna', clinico: false,
  });
  assert.equal(await claveDe(llama('c_borrar_aporte', { k: S.ana.k, id: a6.id })), 'permiso');
  await llama('c_borrar_aporte', { k: S.bea.k, id: a6.id });
  assert.equal(await claveDe(llama('c_aporte', { k: S.bea.k, id: a6.id })), 'no_existe');

  // Datos inválidos.
  const base = { k: S.ana.k, tema: S.t1, titulo: 'x', fuente: 'y', clinico: false };
  assert.equal(await claveDe(llama('c_subir', { ...base, tipo: 'video', cuerpo: { texto: 'x' } })), 'datos');
  assert.equal(await claveDe(llama('c_subir', { ...base, tipo: 'apunte', clinico: 'si', cuerpo: { texto: 'x' } })), 'datos');
  assert.equal(await claveDe(llama('c_subir', { ...base, tipo: 'pregunta', cuerpo: { texto: 'x', opciones: ['A'], correcta: 0, porque: 'y' } })), 'datos');
  assert.equal(await claveDe(llama('c_subir', { ...base, tema: S.t1 + 100000, tipo: 'apunte', cuerpo: { texto: 'x' } })), 'datos');

  // Tope de 100 aportes en revisar por persona (Eli).
  for (let i = 0; i < 100; i++) {
    await llama('c_subir', {
      k: S.eli.k, tipo: 'apunte', tema: S.t1, titulo: `Lote ${i}`,
      cuerpo: { texto: 'Texto' }, fuente: 'Prueba interna', clinico: false,
    });
  }
  assert.equal(await claveDe(llama('c_subir', {
    k: S.eli.k, tipo: 'apunte', tema: S.t1, titulo: 'Extra', cuerpo: { texto: 'Texto' }, fuente: 'Prueba interna', clinico: false,
  })), 'tope');
});

test('tarjetas: repetidas, topes, cajas y fechas', async () => {
  const hoyStr = await hoy();
  const r1 = await llama('c_tarjetas_guardar', {
    k: S.dani.k, tema: S.t1,
    tarjetas: [{ f: 'a', r: '1' }, { f: 'b', r: '2' }, { f: 'a', r: '1' }],
  });
  assert.deepEqual(r1, { guardadas: 2, repetidas: 1 });
  const r2 = await llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: [{ f: 'a', r: '1' }, { f: 'b', r: '2' }] });
  assert.deepEqual(r2, { guardadas: 0, repetidas: 2 });
  assert.equal(await claveDe(llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: [] })), 'datos');
  const grande = Array.from({ length: 501 }, (_, i) => ({ f: 'f' + i, r: 'r' + i }));
  assert.equal(await claveDe(llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: grande })), 'tope');

  let t = await llama('c_tarjetas', { k: S.dani.k, hoy: true });
  assert.equal(t.tarjetas.length, 2);
  const cardA = t.tarjetas.find((x) => x.f === 'a');
  assert.equal(cardA.caja, 0);

  const bien1 = await llama('c_tarjeta_repaso', { k: S.dani.k, id: cardA.id, bien: true });
  assert.equal(bien1.caja, 1);
  assert.equal(bien1.puntos, 2);
  assert.equal(bien1.toca, await uno(`select (public.c_hoy() + 1)::text;`));
  t = await llama('c_tarjetas', { k: S.dani.k, hoy: true });
  assert.equal(t.tarjetas.some((x) => x.id === cardA.id), false, 'la de 1 día no toca hoy');

  const mal1 = await llama('c_tarjeta_repaso', { k: S.dani.k, id: cardA.id, bien: false });
  assert.equal(mal1.caja, 0);
  assert.equal(mal1.toca, hoyStr);
  // Un «bien» sube de caja una sola vez por día: se simula un día anterior antes de cada repaso.
  for (let i = 0; i < 7; i++) {
    await diaAnterior(cardA.id);
    await llama('c_tarjeta_repaso', { k: S.dani.k, id: cardA.id, bien: true });
  }
  const tope = await llama('c_tarjetas', { k: S.dani.k });
  const fin = tope.tarjetas.find((x) => x.id === cardA.id);
  assert.equal(fin.caja, 6);
  assert.equal(await uno(`select toca - public.c_hoy() from public.c_tarjeta where id = '${cardA.id}';`), '90');

  assert.equal(await claveDe(llama('c_tarjeta_repaso', { k: S.ana.k, id: cardA.id, bien: true })), 'no_existe');
  assert.equal(await claveDe(llama('c_tarjeta_borrar', { k: S.ana.k, id: cardA.id })), 'no_existe');
  await llama('c_tarjeta_borrar', { k: S.dani.k, id: cardA.id });
  assert.equal(await claveDe(llama('c_tarjeta_borrar', { k: S.dani.k, id: cardA.id })), 'no_existe');

  // Topes de tamaño: los mismos que usa pantallas.js para dejar fuera las muy largas.
  const largo = { f: 'á'.repeat(1000), r: 'é'.repeat(4000) };
  assert.equal((await llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: [largo] })).guardadas, 1);
  assert.equal(await claveDe(llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: [{ f: 'x', r: 'x'.repeat(4001) }] })), 'datos');
  assert.equal(await claveDe(llama('c_tarjetas_guardar', { k: S.dani.k, tarjetas: [{ f: 'x'.repeat(1001), r: 'x' }] })), 'datos');
  const front = readFileSync(new URL('./web/pantallas.js', import.meta.url), 'utf8');
  assert.match(front, /MAX_FRENTE = 1000;/);
  assert.match(front, /MAX_REVERSO = 4000;/);

  // Tope de 5 000 por persona (Fer).
  for (let lote = 0; lote < 10; lote++) {
    const tarjetas = Array.from({ length: 500 }, (_, i) => ({ f: `carta ${lote}-${i}`, r: 'r' }));
    const g = await llama('c_tarjetas_guardar', { k: S.fer.k, tarjetas });
    assert.equal(g.guardadas, 500);
  }
  assert.equal(await claveDe(llama('c_tarjetas_guardar', { k: S.fer.k, tarjetas: [{ f: 'extra', r: 'x' }] })), 'tope');
});

test('reto: 3 jugadores, respuesta doble, respuesta tarde, avance por reloj, premios una sola vez', async () => {
  assert.equal(await claveDe(llama('c_reto_crear', { k: S.ana.k, n: 7 })), 'datos');
  const { reto: r1 } = await llama('c_reto_crear', { k: S.ana.k, tema: S.t1, n: 5 });
  S.reto1 = r1;
  await llama('c_reto_unir', { k: S.bea.k, reto: r1 });
  await llama('c_reto_unir', { k: S.cata.k, reto: r1 });
  const estBea = await llama('c_estado', { k: S.bea.k });
  const rr = estBea.retos.find((x) => x.id === r1);
  assert.ok(rr && rr.fase === 'sala' && rr.jugadores === 3);

  assert.equal(await claveDe(llama('c_reto_empezar', { k: S.bea.k, reto: r1 })), 'permiso');
  await llama('c_reto_empezar', { k: S.ana.k, reto: r1 });
  assert.equal(await claveDe(llama('c_reto_empezar', { k: S.ana.k, reto: r1 })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto_unir', { k: S.dani.k, reto: r1 })), 'no_existe', 'no se une con el reto empezado');

  // Cuenta regresiva de 4 s: se mueve el reloj en vez de esperar.
  await sql(`update public.c_reto set desde = clock_timestamp() - interval '5 seconds' where id = '${r1}';`);
  let s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'pregunta');
  assert.equal(s.i, 0);
  assert.equal(s.total, 5);
  assert.equal(s.correcta, null, 'la correcta no viaja en fase pregunta');
  assert.equal(s.porque, null);
  assert.equal(s.reparto, null);
  assert.ok(s.pregunta && s.pregunta.opciones.length >= 2);
  assert.ok(s.quedan_ms > 0 && s.dura_ms >= 20000 && s.dura_ms <= 60000 && s.quedan_ms <= s.dura_ms);

  // i0: Ana acierta; Bea falla y repite (datos); Cata acierta. Todos contestan: resultado.
  const pr = (await json(`select json_agg(x) from (select id, correcta, jsonb_array_length(opciones) n from public.c_pregunta where id = (select (preguntas)[1] from public.c_reto where id = '${r1}')) x;`))[0];
  assert.equal(await claveDe(llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 0, opcion: bien(pr) })), null);
  s = await estadoReto(S.bea.k, r1);
  assert.equal(s.jugadores.find((j) => j.yo === false && j.apodo === 'Ana').puntos, 0, 'puntos de la pregunta en curso no cambian');
  assert.equal(await claveDe(llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 0, opcion: bien(pr) })), 'datos', 'respuesta doble');
  await llama('c_reto_responder', { k: S.bea.k, reto: r1, i: 0, opcion: mal(pr) });
  assert.equal(await claveDe(llama('c_reto_responder', { k: S.bea.k, reto: r1, i: 0, opcion: bien(pr) })), 'datos');
  await llama('c_reto_responder', { k: S.cata.k, reto: r1, i: 0, opcion: bien(pr) });
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'resultado');
  assert.equal(s.correcta, pr.correcta);
  assert.equal(s.reparto, null, 'con menos de 5 respuestas no hay reparto (revelaría quién eligió qué)');
  assert.ok(s.gane >= 500 && s.gane <= 1000, 'acierto entre 500 y 1000');
  s = await estadoReto(S.bea.k, r1);
  assert.equal(s.gane, 0);

  // Helper: pasar de resultado a la siguiente pregunta.
  const siguiente = async (seg = 16) => {
    await sql(`update public.c_reto set desde = clock_timestamp() - interval '${seg} seconds' where id = '${r1}';`);
    return estadoReto(S.ana.k, r1);
  };
  const preguntaDe = async (i) => (await json(`select json_agg(x) from (select id, correcta, jsonb_array_length(opciones) n from public.c_pregunta where id = (select (preguntas)[${i + 1}] from public.c_reto where id = '${r1}')) x;`))[0];

  // i1: Ana acierta; Bea no contesta; Cata llega tarde (datos) porque la pregunta venció.
  s = await siguiente();
  assert.equal(s.fase, 'pregunta');
  assert.equal(s.i, 1);
  const p1 = await preguntaDe(1);
  await llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 1, opcion: bien(p1) });
  await atrasa(r1, s.dura_ms / 1000 + 4);
  assert.equal(await claveDe(llama('c_reto_responder', { k: S.cata.k, reto: r1, i: 1, opcion: bien(p1) })), 'datos', 'respuesta tarde');
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'resultado');
  assert.equal(s.gane > 0, true, 'Ana acertó en i1');

  // i2: los tres contestan (Ana acierta, Bea falla, Cata acierta).
  s = await siguiente();
  assert.equal(s.i, 2);
  const p2 = await preguntaDe(2);
  await llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 2, opcion: bien(p2) });
  await llama('c_reto_responder', { k: S.bea.k, reto: r1, i: 2, opcion: mal(p2) });
  await llama('c_reto_responder', { k: S.cata.k, reto: r1, i: 2, opcion: bien(p2) });
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'resultado');

  // i3: Cata no contesta; se cierra por tiempo.
  s = await siguiente();
  assert.equal(s.i, 3);
  const p3 = await preguntaDe(3);
  await llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 3, opcion: bien(p3) });
  await llama('c_reto_responder', { k: S.bea.k, reto: r1, i: 3, opcion: mal(p3) });
  await atrasa(r1, s.dura_ms / 1000 + 4);
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'resultado');
  assert.equal(s.jugadores.find((j) => j.apodo === 'Cata').contesto, false);

  // i4: los tres; al terminar, premios.
  s = await siguiente(21); // antes de la última hay 5 s más, para apostar
  assert.equal(s.i, 4);
  const p4 = await preguntaDe(4);
  await llama('c_reto_responder', { k: S.ana.k, reto: r1, i: 4, opcion: bien(p4) });
  await llama('c_reto_responder', { k: S.bea.k, reto: r1, i: 4, opcion: mal(p4) });
  await llama('c_reto_responder', { k: S.cata.k, reto: r1, i: 4, opcion: bien(p4) });
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'resultado');

  const ids = [S.ana.id, S.cata.id, S.bea.id];
  const antes = await puntosHoy(ids);
  await siguiente();
  s = await estadoReto(S.ana.k, r1);
  assert.equal(s.fase, 'fin');
  const despues = await puntosHoy(ids);
  const diff = despues.map((v, i) => v - antes[i]).sort((a, b) => a - b);
  // Ana y Cata: 5 por jugar + 20 o 12 (los dos primeros con puntos). Bea: 5 (no tiene puntos de reto).
  assert.deepEqual(diff, [5, 17, 25]);
  await estadoReto(S.bea.k, r1);
  await estadoReto(S.ana.k, r1);
  assert.deepEqual(await puntosHoy(ids), despues, 'los premios se dan una sola vez');
});

test('reto: misma hora para todos, reintento sin castigo, toque con red lenta y reacciones', async () => {
  const { reto } = await llama('c_reto_crear', { k: S.ana.k, tema: S.t1, n: 5 });
  await llama('c_reto_unir', { k: S.bea.k, reto });
  await llama('c_reto_empezar', { k: S.ana.k, reto });
  await sql(`update public.c_reto set desde = clock_timestamp() - interval '4100 milliseconds' where id = '${reto}';`);
  const a = await estadoReto(S.ana.k, reto);
  const b = await estadoReto(S.bea.k, reto);
  assert.deepEqual([a.desde, a.abre, a.cierra, a.sigue], [b.desde, b.abre, b.cierra, b.sigue], 'todos reciben las mismas horas');
  assert.equal(a.abre - a.desde, 2400);
  assert.equal(a.cierra - a.abre, a.dura_ms);
  assert.equal(a.sigue - a.cierra, 700);
  assert.ok(Math.abs(a.ahora - Date.now()) < 2000);
  assert.equal(a.mis, null, 'la racha revelaría si acertaste antes de tiempo');
  assert.equal('pregunta' in (await llama('c_reto', { k: S.ana.k, reto, tengo: 0 })), false, 'no repite la pregunta que ya tiene');

  const pr = (await json(`select json_agg(x) from (select correcta, jsonb_array_length(opciones) n from public.c_pregunta where id = (select (preguntas)[1] from public.c_reto where id = '${reto}')) x;`))[0];
  // La pregunta lleva 10 s abierta. Ana tocó hace 1 s; Bea dice que tocó hace 9 s: solo se le creen 1.5 s.
  await sql(`update public.c_reto set desde = clock_timestamp() - interval '12400 milliseconds' where id = '${reto}';`);
  const t = Date.now();
  await llama('c_reto_responder', { k: S.ana.k, reto, i: 0, opcion: bien(pr), t: t - 1000 });
  assert.deepEqual(await llama('c_reto_responder', { k: S.ana.k, reto, i: 0, opcion: bien(pr), t: t - 1000 }), { repetida: true });
  assert.equal(await claveDe(llama('c_reto_responder', { k: S.ana.k, reto, i: 0, opcion: mal(pr), t })), 'datos', 'no se puede cambiar');
  await llama('c_reto_responder', { k: S.bea.k, reto, i: 0, opcion: bien(pr), t: t - 9000 });
  assert.deepEqual(await llama('c_reto_responder', { k: S.ana.k, reto, i: 0, opcion: bien(pr), t: t - 1000 }), { repetida: true }, 'el reintento vale aunque ya haya resultado');
  const ga = await estadoReto(S.ana.k, reto);
  const gb = await estadoReto(S.bea.k, reto);
  assert.equal(ga.fase, 'resultado');
  const T = a.dura_ms / 1000;
  const da = 500 + (500 * (T - 9)) / T;
  const max = 500 + (500 * (T - 8.4)) / T;
  assert.ok(Math.abs(ga.gane - da) < 12, `Ana ${ga.gane} vs ${da}`);
  assert.ok(gb.gane <= max + 2, `Bea ${gb.gane} no pasa de ${max}`);
  assert.deepEqual(ga.mis, { aciertos: 1, racha: 1, mejor: 1, aposto: null });

  await llama('c_reto_reaccion', { k: S.bea.k, reto, n: 3 });
  await llama('c_reto_reaccion', { k: S.bea.k, reto, n: 4 });
  const j = (await estadoReto(S.ana.k, reto)).jugadores.find((x) => x.apodo === 'Bea');
  assert.equal(j.reac[0], 3, 'la segunda, tan seguida, se ignora');
  assert.equal(await claveDe(llama('c_reto_reaccion', { k: S.bea.k, reto, n: 6 })), 'datos');
  assert.equal(await claveDe(llama('c_reto_reaccion', { k: S.dani.k, reto, n: 1 })), 'no_existe');
  await sql(`delete from public.c_reto where id = '${reto}';`);
});

test('reto: salir en sala, creador que sale borra el reto', async () => {
  const { reto } = await llama('c_reto_crear', { k: S.ana.k, tema: S.t1, n: 5 });
  const est = await llama('c_estado', { k: S.bea.k });
  assert.ok(est.retos.some((x) => x.id === reto));
  await llama('c_reto_unir', { k: S.bea.k, reto });
  await llama('c_reto_salir', { k: S.bea.k, reto });
  assert.equal(await claveDe(llama('c_reto', { k: S.bea.k, reto })), 'no_existe');
  await llama('c_reto_salir', { k: S.ana.k, reto });
  assert.equal(await claveDe(llama('c_reto', { k: S.ana.k, reto })), 'no_existe');
  assert.equal(await uno(`select count(*) from public.c_reto where id = '${reto}';`), '0');
});

test('aislamiento: otro grupo no ve ni toca nada de este grupo', async () => {
  const g2 = await json("select public.c_crear_grupo('Grupo B', 'gastro', 'Otro')::text;");
  const otro = { k: g2.k, id: await idPorK(g2.k) };
  const zoe = await entra({ inv: g2.invitacion }, 'Zoe');
  const est = await llama('c_estado', { k: zoe.k });
  assert.equal(est.nuevos.length, 0);
  assert.equal(est.retos.length, 0);
  assert.equal(est.grupo.personas, 2);
  assert.equal(est.temas.find((t) => t.id === S.t1).personas, 0);

  await assert.rejects(llama('c_aporte', { k: zoe.k, id: S.a1 }), (e) => e.clave === 'no_existe');
  assert.equal(await claveDe(llama('c_revisar', { k: zoe.k, id: S.a1, si: true })), 'no_existe');
  assert.equal(await claveDe(llama('c_borrar_aporte', { k: zoe.k, id: S.a1 })), 'no_existe');
  assert.equal(await claveDe(llama('c_responder', { k: zoe.k, pregunta: S.pregG1, opcion: 2 })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto', { k: zoe.k, reto: S.reto1 })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto_unir', { k: zoe.k, reto: S.reto1 })), 'no_existe');
  assert.equal(await claveDe(llama('c_reto_salir', { k: zoe.k, reto: S.reto1 })), 'no_existe');
  assert.equal(await claveDe(llama('c_rol', { k: otro.k, persona: S.ana.id, rol: 'medico' })), 'no_existe');
  const tarjetaDani = await uno(`select id from public.c_tarjeta where persona = '${S.dani.id}' limit 1;`);
  assert.match(tarjetaDani, /^[0-9a-f-]{36}$/);
  assert.equal(await claveDe(llama('c_tarjeta_repaso', { k: zoe.k, id: tarjetaDani, bien: true })), 'no_existe');
  assert.equal(await claveDe(llama('c_tarjeta_borrar', { k: zoe.k, id: tarjetaDani })), 'no_existe');
  assert.equal((await llama('c_personas', { k: otro.k })).personas.length, 2);
  assert.equal((await llama('c_pendientes', { k: otro.k })).aportes.length, 0);
  assert.equal(await claveDe(llama('c_personas', { k: zoe.k })), 'permiso');
});

test('c_salir: el último admin no puede salir; quien sale se borra con todo', async () => {
  assert.equal(await claveDe(llama('c_salir', { k: S.admin1.k })), 'permiso');
  await llama('c_salir', { k: S.ana.k });
  assert.equal(await claveDe(llama('c_estado', { k: S.ana.k })), 'codigo');
  assert.equal(await uno(`select count(*) from public.c_persona where id = '${S.ana.id}';`), '0');
  assert.equal(await uno(`select count(*) from public.c_respuesta where persona = '${S.ana.id}';`), '0');
  assert.equal(await uno(`select count(*) from public.c_puntos where persona = '${S.ana.id}';`), '0');
  assert.equal(await uno(`select count(*) from public.c_aporte where persona = '${S.ana.id}';`), '0');
  assert.equal(await uno(`select count(*) from public.c_reto_jugador where persona = '${S.ana.id}';`), '0');
  // Lo de los demás sigue.
  assert.equal(await uno(`select count(*) from public.c_persona where id = '${S.bea.id}';`), '1');
});

// ===================== Puntos que no se inflan =====================

test('puntos de práctica: falla 1 solo la primera vez del día; alternar acierto y falla no infla', async () => {
  const g = await grupoNuevo('Puntos');
  const x = await entra(g, 'Xavi');
  const q = S.q[20];
  const r = (opcion) => llama('c_responder', { k: x.k, pregunta: q.id, opcion });
  assert.equal((await r(mal(q))).puntos, 1, 'primera respuesta del día, falla: 1');
  assert.equal((await r(mal(q))).puntos, 0, 'otra falla el mismo día: 0');
  assert.equal((await r(bien(q))).puntos, 4, 'acierto después de la falla: 4');
  assert.equal((await r(mal(q))).puntos, 0);
  assert.equal((await r(bien(q))).puntos, 0, 'ya acertada hoy: 0');
  assert.equal((await r(mal(q))).puntos, 0);
  assert.equal((await r(bien(q))).puntos, 0, 'alternar no vuelve a dar puntos');

  // Al día siguiente vuelve a contar.
  await sql(`update public.c_respuesta set ts = ts - interval '1 day', acierto_dia = public.c_hoy() - 1
             where persona = '${x.id}' and pregunta = '${q.id}';`);
  assert.equal((await r(mal(q))).puntos, 1, 'otro día, falla: 1 otra vez');
  assert.equal((await r(bien(q))).puntos, 4, 'otro día, acierto: 4');
});

test('tarjetas: 2 puntos y subida de caja una vez por día; mal siempre baja a caja 0', async () => {
  const g = await grupoNuevo('Tarjetas');
  const x = await entra(g, 'Tina');
  await llama('c_tarjetas_guardar', { k: x.k, tarjetas: [{ f: 'uno', r: '1' }] });
  const id = (await llama('c_tarjetas', { k: x.k })).tarjetas[0].id;
  const rep = (bien) => llama('c_tarjeta_repaso', { k: x.k, id, bien });

  let a = await rep(true);
  assert.deepEqual([a.caja, a.puntos], [1, 2]);
  a = await rep(true);
  assert.deepEqual([a.caja, a.puntos], [1, 0], 'otro bien el mismo día: no sube ni da puntos');
  a = await rep(false);
  assert.deepEqual([a.caja, a.toca, a.puntos], [0, await hoy(), 0]);
  a = await rep(true);
  assert.equal(a.caja, 0, 'bien después de repasar hoy: no sube');
  await sql(`update public.c_tarjeta set repaso_dia = public.c_hoy() - 1, bien_dia = public.c_hoy() - 1 where id = '${id}';`);
  a = await rep(true);
  assert.deepEqual([a.caja, a.puntos], [1, 2], 'día siguiente: sube y vuelve a dar 2');
});

test('tarjetas: total y desde (200 por página fuera de hoy; 50 con hoy)', async () => {
  const g = await grupoNuevo('Paginas');
  const x = await entra(g, 'Pau');
  const tarjetas = Array.from({ length: 250 }, (_, i) => ({ f: `pagina ${i}`, r: 'r' }));
  await llama('c_tarjetas_guardar', { k: x.k, tarjetas });
  const p1 = await llama('c_tarjetas', { k: x.k });
  assert.equal(p1.total, 250);
  assert.equal(p1.tarjetas.length, 200);
  const p2 = await llama('c_tarjetas', { k: x.k, desde: 200 });
  assert.equal(p2.tarjetas.length, 50);
  assert.equal(p2.total, 250);
  const ids = new Set([...p1.tarjetas, ...p2.tarjetas].map((t) => t.id));
  assert.equal(ids.size, 250, 'páginas sin repetidos ni huecos');
  const hoyTarjetas = await llama('c_tarjetas', { k: x.k, hoy: true });
  assert.equal(hoyTarjetas.tarjetas.length, 50);
  assert.equal(hoyTarjetas.total, 250);
  assert.equal(await claveDe(llama('c_tarjetas', { k: x.k, desde: -1 })), 'datos');
  assert.equal(await claveDe(llama('c_tarjetas', { k: x.k, desde: 1e12 })), 'datos');
});

// ===================== Admin del grupo =====================

test('admin: invitación en c_estado solo para admin; nueva invitación; quitar persona', async () => {
  const g = await grupoNuevo('Admin dos');
  const ad = { k: g.kAdmin, id: await idPorK(g.kAdmin) };
  const al = await entra(g, 'Alma');
  const otro = await entra(g, 'Beto');

  assert.equal((await llama('c_estado', { k: ad.k })).grupo.invitacion, g.inv);
  assert.equal('invitacion' in (await llama('c_estado', { k: al.k })).grupo, false, 'alumno no ve la invitación');

  assert.equal(await claveDe(llama('c_nueva_invitacion', { k: al.k })), 'permiso');
  const nueva = await llama('c_nueva_invitacion', { k: ad.k });
  assert.match(nueva.invitacion, /^[0-9a-f]{32}$/);
  assert.notEqual(nueva.invitacion, g.inv);
  assert.equal(await claveDe(llama('c_entrar', { g: g.inv, apodo: 'Tarde' })), 'invitacion', 'el link anterior ya no sirve');
  await entra({ inv: nueva.invitacion }, 'Nueva');
  assert.equal((await llama('c_estado', { k: ad.k })).grupo.invitacion, nueva.invitacion);

  assert.equal(await claveDe(llama('c_quitar_persona', { k: al.k, persona: otro.id })), 'permiso');
  assert.equal(await claveDe(llama('c_quitar_persona', { k: ad.k, persona: ad.id })), 'permiso', 'a un admin no, ni a sí mismo');
  assert.equal(await claveDe(llama('c_quitar_persona', { k: ad.k, persona: '00000000-0000-0000-0000-000000000000' })), 'no_existe');
  const otroGrupo = await grupoNuevo('Admin tres');
  const ajena = await entra(otroGrupo, 'Ajena');
  assert.equal(await claveDe(llama('c_quitar_persona', { k: ad.k, persona: ajena.id })), 'no_existe', 'persona de otro grupo');

  await llama('c_quitar_persona', { k: ad.k, persona: otro.id });
  assert.equal(await claveDe(llama('c_estado', { k: otro.k })), 'codigo', 'quien fue quitado ya no tiene código válido');
  assert.equal(await uno(`select count(*) from public.c_persona where id = '${otro.id}';`), '0');
  assert.equal(await uno(`select count(*) from public.c_persona where id = '${ajena.id}';`), '1', 'el otro grupo no se toca');
});

test('entrar: máximo 60 entradas por grupo y día (tope); el día siguiente se reinicia', async () => {
  const g = await grupoNuevo('Tope');
  for (let ronda = 0; ronda < 2; ronda++) {
    const ks = [];
    for (let i = 0; i < 29; i++) ks.push(await llama('c_entrar', { g: g.inv, apodo: `Ronda${ronda}-${i}` }));
    for (const e of ks) await llama('c_salir', { k: e.k });
  }
  assert.equal(await uno(`select entrar_n from public.c_grupo where id = '${g.id}';`), '58');
  await llama('c_entrar', { g: g.inv, apodo: 'Final uno' });
  await llama('c_entrar', { g: g.inv, apodo: 'Final dos' });
  assert.equal(await claveDe(llama('c_entrar', { g: g.inv, apodo: 'Extra' })), 'tope');
  await sql(`update public.c_grupo set entrar_dia = public.c_hoy() - 1 where id = '${g.id}';`);
  await entra(g, 'Mañana');
});

// ===================== Reto: salidas, espera y reparto =====================

test('reto: quien sale después de empezar queda inactivo y conserva puntos; no se espera a quien lleva 10 s sin llamar', async () => {
  const g = await grupoNuevo('Reto salir');
  const c = await entra(g, 'Creo');
  const b = await entra(g, 'Bruno');
  const d = await entra(g, 'Dara');
  const e = await entra(g, 'Elio');
  const { reto } = await llama('c_reto_crear', { k: c.k, tema: S.t1, n: 5 });
  for (const x of [b, d, e]) await llama('c_reto_unir', { k: x.k, reto });
  await llama('c_reto_empezar', { k: c.k, reto });
  let s = await empiezaPregunta(reto, c.k);
  assert.equal(s.fase, 'pregunta');
  const p0 = await preguntaDeReto(reto, 0);

  await llama('c_reto_responder', { k: b.k, reto, i: 0, opcion: bien(p0) });
  await llama('c_reto_salir', { k: b.k, reto });
  assert.equal(await claveDe(llama('c_reto_responder', { k: b.k, reto, i: 0, opcion: bien(p0) })), 'datos', 'quien salió no contesta');
  await llama('c_reto_responder', { k: c.k, reto, i: 0, opcion: bien(p0) });
  await llama('c_reto_responder', { k: d.k, reto, i: 0, opcion: mal(p0) });
  s = await estadoReto(c.k, reto);
  assert.equal(s.fase, 'pregunta', 'Elio sigue activo y falta');

  // Elio deja de llamar 11 s: ya no se le espera.
  await sql(`update public.c_reto_jugador set visto = clock_timestamp() - interval '11 seconds' where reto = '${reto}' and persona = '${e.id}';`);
  s = await estadoReto(c.k, reto);
  assert.equal(s.fase, 'resultado', 'a quien no llama en 10 s no se espera');
  const bj = s.jugadores.find((j) => j.apodo === 'Bruno');
  assert.equal(bj.activo, false);
  assert.ok(bj.puntos > 0, 'conserva sus puntos');
  assert.equal(s.jugadores.find((j) => j.apodo === 'Elio').activo, true);

  // El creador también puede salir después de empezar: no borra el reto.
  await llama('c_reto_salir', { k: c.k, reto });
  s = await estadoReto(d.k, reto);
  assert.equal(s.jugadores.find((j) => j.apodo === 'Creo').activo, false);
  assert.equal(await uno(`select count(*) from public.c_reto where id = '${reto}';`), '1');
  assert.equal((await estadoReto(c.k, reto)).creador, true, 'quien salió sigue pudiendo mirar el reto');
});

test('reto: reparto solo con 5 o más respuestas; una pregunta de un reto no se contesta en práctica', async () => {
  const g = await grupoNuevo('Reparto');
  const xs = [];
  for (const nombre of ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco']) xs.push(await entra(g, nombre));
  const { reto } = await llama('c_reto_crear', { k: xs[0].k, tema: S.t1, n: 5 });
  for (const x of xs.slice(1)) await llama('c_reto_unir', { k: x.k, reto });
  const p0 = await preguntaDeReto(reto, 0);
  assert.equal(await claveDe(llama('c_responder', { k: xs[1].k, pregunta: p0.id, opcion: 0 })), 'datos', 'sala: no se revela');
  await llama('c_reto_empezar', { k: xs[0].k, reto });
  await empiezaPregunta(reto, xs[0].k);
  assert.equal(await claveDe(llama('c_responder', { k: xs[1].k, pregunta: p0.id, opcion: bien(p0) })), 'datos', 'cuenta/pregunta: no se revela');

  for (let j = 0; j < xs.length; j++) {
    await llama('c_reto_responder', { k: xs[j].k, reto, i: 0, opcion: j === 0 ? bien(p0) : mal(p0) });
  }
  const s = await estadoReto(xs[0].k, reto);
  assert.equal(s.fase, 'resultado');
  assert.equal(s.reparto.reduce((a, b) => a + b, 0), 5);
  assert.equal(s.reparto[p0.correcta], 1, 'la opción correcta la eligió una persona (base 0)');
  assert.equal(s.correcta, p0.correcta);
});

// ===================== Fugas de la respuesta correcta =====================

test('fugas: c_practica, c_estado y c_aporte no muestran la respuesta correcta ni la explicación', async () => {
  const g = await grupoNuevo('Fugas');
  const autora = await entra(g, 'Autora');
  const lector = await entra(g, 'Lector');
  const a = await llama('c_subir', {
    k: autora.k, tipo: 'pregunta', tema: S.t1, titulo: 'Pregunta de fuga',
    cuerpo: { texto: 'Pregunta de fuga', opciones: ['A', 'B', 'C'], correcta: 2, porque: 'Texto secreto de fuga' },
    fuente: 'Prueba interna', clinico: false,
  });
  await llama('c_revisar', { k: g.kAdmin, id: a.id, si: true });
  const pr = await llama('c_practica', { k: lector.k, tema: S.t1, n: 30 });
  const est = await llama('c_estado', { k: lector.k });
  const aporte = await llama('c_aporte', { k: lector.k, id: a.id });
  for (const cosa of [pr, est, aporte]) {
    const txt = JSON.stringify(cosa);
    assert.equal(txt.includes('"correcta"'), false);
    assert.equal(txt.includes('Texto secreto de fuga'), false);
  }
  assert.equal(pr.preguntas.some((p) => p.id === 'ap' + a.id.replace(/-/g, '')), true, 'la aprobada sí se practica');
});

// ===================== Carreras =====================

test('carreras: llamadas simultáneas no duplican puntos ni rebasan topes', async () => {
  const g = await grupoNuevo('Carreras');
  const x = await entra(g, 'Ximena');
  const q = S.q[21];
  const dos = await Promise.all([0, 1].map(() => llama('c_responder', { k: x.k, pregunta: q.id, opcion: bien(q) })));
  assert.deepEqual(dos.map((r) => r.ok), [true, true]);
  assert.deepEqual(dos.map((r) => r.puntos).sort((m, n) => m - n), [0, 10], 'solo una de las dos da puntos');
  assert.equal(await uno(`select veces from public.c_respuesta where persona = '${x.id}' and pregunta = '${q.id}';`), '2');
  assert.equal(await uno(`select primera from public.c_respuesta where persona = '${x.id}' and pregunta = '${q.id}';`), 't');

  const mismo = await Promise.allSettled([
    llama('c_entrar', { g: g.inv, apodo: 'Repetida' }),
    llama('c_entrar', { g: g.inv, apodo: 'REPETIDA' }),
  ]);
  assert.equal(mismo.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(mismo.find((r) => r.status === 'rejected').reason.clave, 'apodo');

  const g40 = await grupoNuevo('Cuarenta');
  const entradas = await Promise.allSettled(Array.from({ length: 40 }, (_, i) =>
    llama('c_entrar', { g: g40.inv, apodo: `Gente${i}` })));
  assert.equal(entradas.filter((r) => r.status === 'fulfilled').length, 29, 'admin + 29 = 30');
  assert.equal(entradas.filter((r) => r.status === 'rejected' && r.reason.clave === 'lleno').length, 11);
  assert.equal(await uno(`select count(*) from public.c_persona where grupo = '${g40.id}';`), '30');
  assert.equal(await uno(`select entrar_n from public.c_grupo where id = '${g40.id}';`), '29');

  const rg = await grupoNuevo('Reto doble');
  const c = await entra(rg, 'Cata2');
  const d = await entra(rg, 'Dani2');
  const { reto } = await llama('c_reto_crear', { k: c.k, tema: S.t1, n: 5 });
  await llama('c_reto_unir', { k: d.k, reto });
  await llama('c_reto_empezar', { k: c.k, reto });
  await empiezaPregunta(reto, c.k);
  const p0 = await preguntaDeReto(reto, 0);
  const dobles = await Promise.allSettled([0, 1].map(() =>
    llama('c_reto_responder', { k: d.k, reto, i: 0, opcion: bien(p0) })));
  assert.equal(dobles.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(dobles.find((r) => r.status === 'rejected').reason.clave, 'datos');
  assert.equal(await uno(`select count(*) from public.c_reto_resp where reto = '${reto}' and persona = '${d.id}';`), '1');
  assert.equal(await uno(`select puntos from public.c_reto_jugador where reto = '${reto}' and persona = '${d.id}';`),
    await uno(`select puntos from public.c_reto_resp where reto = '${reto}' and persona = '${d.id}';`));
});

// ===================== JSON raro =====================

test('JSON raro: siempre 400 con una clave del contrato, nunca error interno', async () => {
  const k = S.bea.k;
  const crudos = [
    ['c_estado', `{"p":{"k":null}}`],
    ['c_estado', `{"p":{"k":["${k}"]}}`],
    ['c_estado', `{"p":{"k":12345}}`],
    ['c_estado', `{"p":"texto"}`],
    ['c_estado', `[]`],
    ['c_estado', `{"p":{"k":"${k}"`],
    ['c_practica', `{"p":{"k":"${k}","n":99999999999999999999999}}`],
    ['c_practica', `{"p":{"k":"${k}","n":[1]}}`],
    ['c_practica', `{"p":{"k":"${k}","n":1.5}}`],
    ['c_practica', `{"p":{"k":"${k}","tema":"1"}}`],
    ['c_responder', `{"p":{"k":"${k}","pregunta":["x"],"opcion":0}}`],
    ['c_responder', `{"p":{"k":"${k}","pregunta":"a\\u0000b","opcion":0}}`],
    ['c_responder', `{"p":{"k":"${k}","pregunta":"x","opcion":null}}`],
    ['c_subir', `{"p":{"k":"${k}","tipo":"pregunta","tema":${S.t1},"titulo":"x","fuente":"y","cuerpo":{"texto":"t","opciones":"ab","correcta":0,"porque":"p"}}}`],
    ['c_subir', `{"p":{"k":"${k}","tipo":"pregunta","tema":${S.t1},"titulo":"x","fuente":"y","cuerpo":{"texto":"t","opciones":5,"correcta":0,"porque":"p"}}}`],
    ['c_subir', `{"p":{"k":"${k}","tipo":"apunte","tema":${S.t1},"titulo":"\\ud800","fuente":"y","cuerpo":{"texto":"t"}}}`],
    ['c_subir', `{"p":{"k":"${k}","tipo":"apunte","tema":${S.t1},"titulo":"x","fuente":"y","cuerpo":{"texto":"t"},"clinico":"si"}}`],
    ['c_tarjetas_guardar', `{"p":{"k":"${k}","tarjetas":"x"}}`],
    ['c_tarjetas_guardar', `{"p":{"k":"${k}","tarjetas":{"a":1}}}`],
    ['c_tarjetas', `{"p":{"k":"${k}","desde":1e12}}`],
    ['c_tarjetas', `{"p":{"k":"${k}","hoy":"si"}}`],
    ['c_entrar', `{"p":{"g":"${S.g1.inv}","apodo":["x","y"]}}`],
    ['c_entrar', `{"p":{"g":"${S.g1.inv}","apodo":"Zz","avatar":"3"}}`],
    ['c_entrar', `{"p":{"g":["${S.g1.inv}"],"apodo":"Zz"}}`],
    ['c_reto', `{"p":{"k":"${k}","reto":"no-uuid"}}`],
    ['c_reto_responder', `{"p":{"k":"${k}","reto":"00000000-0000-0000-0000-000000000000","i":"1","opcion":0}}`],
    ['c_rol', `{"p":{"k":"${S.admin1.k}","persona":"${S.bea.id}","rol":["medico"]}}`],
    ['c_revisar', `{"p":{"k":"${S.admin1.k}","id":"${S.a1}","si":"true"}}`],
    ['c_avatar', `{"p":{"k":"${k}","avatar":null}}`],
  ];
  for (const [fn, cuerpo] of crudos) {
    const r = await fetch(app.url + 'rest/v1/rpc/' + fn, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: cuerpo,
    });
    const msg = (await r.json()).message;
    assert.equal(r.status, 400, `${fn} ${cuerpo}`);
    assert.ok(CLAVES.includes(msg), `${fn} ${cuerpo}: clave ${msg}`);
  }
});

// ===================== Seguridad de permisos y base.sql =====================

test('seguridad: auxiliares sin EXECUTE para anon ni authenticated; search_path fijo; anon solo las públicas', async () => {
  const filas = await json(`select json_agg(x) from (
    select p.proname as nombre,
      has_function_privilege('anon', p.oid, 'EXECUTE') as anon,
      has_function_privilege('authenticated', p.oid, 'EXECUTE') as auth,
      exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
              where a.grantee = 0 and a.privilege_type = 'EXECUTE') as publico,
      coalesce(p.proconfig, '{}') as cfg
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'c\\_%') x;`);
  assert.ok(filas.length >= 30);
  for (const f of filas) {
    assert.equal(f.publico, false, `${f.nombre}: PUBLIC no puede ejecutarla`);
    assert.equal(f.auth, false, `${f.nombre}: authenticated no puede ejecutarla`);
    assert.equal(f.anon, PUBLICAS.has(f.nombre), `${f.nombre}: anon solo si es pública`);
    assert.ok(f.cfg.includes('search_path=""'), `${f.nombre}: search_path fijo`);
  }
  assert.equal(filas.filter((f) => f.anon).length, PUBLICAS.size);

  await assert.rejects(app.anon("select public.c_falla('datos');"), (e) => e.codigo === '42501');
  await assert.rejects(app.anon('select public.c_codigo();'), (e) => e.codigo === '42501');
  await assert.rejects(app.anon("select public.c_hash('x');"), (e) => e.codigo === '42501');
  await assert.rejects(app.auth('select public.c_codigo();'), (e) => e.codigo === '42501');
  await assert.rejects(app.auth('select count(*) from public.c_persona;'), (e) => e.codigo === '42501');
  const r = await fetch(app.url + 'rest/v1/rpc/c_falla', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"p":{}}' });
  assert.equal(r.status, 404);
});

test('base.sql se aplica otra vez sin error y los permisos siguen igual', async () => {
  await app.admin(`\\i '${BASE_SQL}'`);
  const est = await llama('c_estado', { k: S.bea.k });
  assert.ok(est.temas.length > 0);
  await assert.rejects(app.anon('select public.c_codigo();'), (e) => e.codigo === '42501');
});
