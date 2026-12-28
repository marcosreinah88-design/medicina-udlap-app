// Pruebas de avisos.sql sobre un Postgres temporal. Uso: node --test tools-avisos/test-base.mjs
// Arranca su propio Postgres (solo socket unix, carpeta nueva, usuario postgres si somos root), crea los roles
// anon, authenticated y service_role como en Supabase, un esquema vault de mentira y aplica avisos.sql.
// Las pruebas van en orden (comparten la base). Cada una comprueba un punto del contrato.

import { spawn, execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const AVISOS_SQL = path.join(AQUI, 'avisos.sql');
const BD = 'avisos_prueba';
const ES_ROOT = typeof process.getuid === 'function' && process.getuid() === 0;

// ---------- Binarios de Postgres ----------
function dirBin() {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  try {
    const versiones = fs.readdirSync('/usr/lib/postgresql').sort((a, b) => Number(b) - Number(a));
    for (const v of versiones) {
      const d = path.join('/usr/lib/postgresql', v, 'bin');
      if (fs.existsSync(path.join(d, 'initdb'))) return d;
    }
  } catch { /* sin carpeta de Postgres: se usa el PATH */ }
  return null;
}
const BIN = dirBin();
const bin = (nombre) => (BIN && fs.existsSync(path.join(BIN, nombre)) ? path.join(BIN, nombre) : nombre);

// Binarios de servidor: como root, se corren como el usuario postgres.
function pgExec(nombre, args) {
  if (ES_ROOT) return execFileSync('runuser', ['-u', 'postgres', '--', bin(nombre), ...args], { encoding: 'utf8', stdio: 'pipe' });
  return execFileSync(bin(nombre), args, { encoding: 'utf8', stdio: 'pipe' });
}

// ---------- Estado del Postgres de prueba ----------
let dir = '';
let puerto = 0;
let data = '';

// Ejecuta psql. texto va por la entrada; rol (opcional) cambia de rol antes. Devuelve la salida (texto).
// Un error de la base se lanza con .codigo (p. ej. 42501) y .clave (el mensaje, p. ej. 'clave').
function psql({ texto = '', rol = null, db = BD, archivo = null } = {}) {
  const args = ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-h', dir, '-p', String(puerto), '-U', 'postgres', '-d', db];
  if (archivo) args.push('-f', archivo);
  const entrada = archivo ? '' : '\\set VERBOSITY verbose\n' + (rol ? `set role ${rol};\n` : '') + texto + '\n';
  return new Promise((resolve, reject) => {
    const p = spawn(bin('psql'), args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.setEncoding('utf8');
    p.stderr.setEncoding('utf8');
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.stdin.on('error', () => {});
    p.on('close', (codigo) => {
      if (codigo === 0) return resolve(out.replace(/\n+$/, ''));
      const m = /ERROR:\s+(?:(\w{5}):\s+)?(.*)/.exec(err);
      const e = new Error(m ? m[2].trim() : err.trim());
      e.codigo = m && m[1] ? m[1] : '';
      e.clave = m ? m[2].trim() : err.trim();
      reject(e);
    });
    p.stdin.end(archivo ? undefined : entrada);
  });
}

const admin = (texto) => psql({ texto });
const como = (rol, texto) => psql({ texto, rol });
const uno = async (texto, rol = null) => (await psql({ texto, rol })).trim();

// Espera que una promesa falle con esa clave (o con ese código de error de permisos).
async function falla(promesa, { clave = null, codigo = null } = {}) {
  try {
    await promesa;
  } catch (e) {
    if (clave !== null) assert.equal(e.clave, clave, `clave distinta: ${e.clave}`);
    if (codigo !== null) assert.equal(e.codigo, codigo, `código distinto: ${e.codigo} (${e.clave})`);
    return;
  }
  assert.fail(`debía fallar (${clave ?? codigo})`);
}

const lit = (s) => (s === null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'");
const jl = (o) => `$j$${JSON.stringify(o)}$j$::jsonb`;
const sha = (a) => createHash('sha256').update(Buffer.from(a, 'utf8')).digest('hex');
const rnd = (bytes) => randomBytes(bytes).toString('base64url');

// Aparato de prueba: secreto de 43 caracteres, su hash (como lo guarda la base) y su suscripción.
let cuenta = 0;
function nuevo(nombre) {
  cuenta++;
  const a = rnd(32);
  return {
    nombre,
    a,
    h: sha(a),
    endpoint: `https://web.push.apple.com/${nombre}-${cuenta}-${rnd(6)}`,
    sub: { endpoint: '', keys: { p256dh: rnd(65), auth: rnd(16) } },
  };
}
const suscripcion = (x) => ({ endpoint: x.endpoint, keys: x.sub.keys });
// Aviso con hora relativa a ahora (en ms) y su código.
const it = (k, desdeMs) => ({ k, at: Date.now() + desdeMs });

async function guarda(x, items, rol = null) {
  const sub = suscripcion(x);
  return Number(await uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl(sub)}, ${jl(items)});`, rol));
}
// Códigos pendientes de un aparato.
async function colaDe(x) {
  const t = await uno(`select coalesce(string_agg(k, ',' order by k), '') from public.med_avisos_cola where sub = decode('${x.h}', 'hex');`);
  return t ? t.split(',') : [];
}
async function existe(x) {
  return Number(await uno(`select count(*) from public.med_avisos_sub where id = decode('${x.h}', 'hex');`));
}
// Toma (como service_role) y devuelve las filas como objetos.
async function tomar(lim) {
  const t = await uno(`select * from public.med_avisos_tomar(${lim});`, 'service_role');
  if (!t) return [];
  return t.split('\n').map((l) => {
    const [sub, k, endpoint, p256dh, auth] = l.split('|');
    return { sub, k, endpoint, p256dh, auth };
  });
}
const sinDuplicados = (filas) => {
  const claves = filas.map((f) => f.sub + '/' + f.k);
  return new Set(claves).size === claves.length;
};

// ---------- Preparación ----------
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'avisos-pg-'));
  fs.chmodSync(dir, 0o755);
  if (ES_ROOT) execFileSync('chown', ['postgres', dir]);
  data = path.join(dir, 'data');
  const log = path.join(dir, 'log.txt');
  puerto = 40000 + Math.floor(Math.random() * 2000);

  try {
    pgExec('initdb', ['-D', data, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--locale=C.UTF-8']);
  } catch {
    pgExec('initdb', ['-D', data, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--no-locale']);
  }
  fs.appendFileSync(path.join(data, 'postgresql.conf'), [
    "listen_addresses = ''",
    `unix_socket_directories = '${dir}'`,
    `port = ${puerto}`,
    'fsync = off',
    'synchronous_commit = off',
    'full_page_writes = off',
    '',
  ].join('\n'));
  pgExec('pg_ctl', ['-D', data, '-l', log, '-w', '-t', '60', 'start']);

  await psql({ db: 'postgres', texto: [
    'create role anon nologin;',
    'create role authenticated nologin;',
    'create role service_role nologin bypassrls;',
    `create database ${BD};`,
  ].join('\n') });

  // Lo que hace Supabase en el esquema public: privilegios por defecto para la API (incluido EXECUTE).
  // avisos.sql debe quitarlos de forma explícita; por eso se prueba aquí.
  const grants = path.join(dir, 'grants.sql');
  fs.writeFileSync(grants, [
    'grant usage on schema public to anon, authenticated, service_role;',
    'alter default privileges in schema public grant all on tables to anon, authenticated, service_role;',
    'alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;',
    '',
  ].join('\n'));
  await psql({ archivo: grants });

  // Esquema vault de mentira, con la forma que usa Supabase: vault.secrets, vista decrypted_secrets y create_secret.
  await admin([
    'create schema vault;',
    'create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique, description text not null default \'\', secret text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now());',
    'create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret, created_at, updated_at from vault.secrets;',
    'create function vault.create_secret(new_secret text, new_name text default null, new_description text default \'\') returns uuid language sql as $$ insert into vault.secrets (secret, name, description) values (new_secret, new_name, new_description) returning id $$;',
  ].join('\n'));

  await psql({ archivo: AVISOS_SQL });
});

after(async () => {
  if (data && fs.existsSync(data)) {
    try { pgExec('pg_ctl', ['-D', data, '-m', 'immediate', 'stop', '-w']); } catch { /* ya parado */ }
  }
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
});

// ---------- Pruebas (en orden) ----------

test('validaciones: clave, endpoint, llaves e items', async () => {
  const x = nuevo('valida');
  const ok = suscripcion(x);
  const items = [it('valida001', 3600000)];
  await falla(guarda({ ...x, a: 'corta' }, items), { clave: 'clave' });
  await falla(guarda({ ...x, a: rnd(33) }, items), { clave: 'clave' });
  await falla(guarda({ ...x, a: rnd(32) + '*' + rnd(10) }, items), { clave: 'clave' });
  await falla(
    uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl({ endpoint: 'https://evil.example.com/x', keys: ok.keys })}, ${jl(items)});`),
    { clave: 'endpoint' });
  await falla(
    uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl({ endpoint: 'https://push.apple.com.evil.com/x', keys: ok.keys })}, ${jl(items)});`),
    { clave: 'endpoint' });
  await falla(
    uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl({ endpoint: ok.endpoint, keys: { p256dh: 'corta', auth: ok.keys.auth } })}, ${jl(items)});`),
    { clave: 'llaves' });
  await falla(
    uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl({ endpoint: ok.endpoint, keys: { p256dh: ok.keys.p256dh, auth: 'x' } })}, ${jl(items)});`),
    { clave: 'llaves' });
  await falla(uno(`select public.med_avisos_guardar(${lit(x.a)}, ${jl(ok)}, ${jl({ no: 'lista' })});`), { clave: 'items' });
  const muchos = Array.from({ length: 201 }, (_, i) => it('mucho' + String(i).padStart(4, '0'), 3600000));
  await falla(guarda(x, muchos), { clave: 'items' });
  assert.equal(await existe(x), 0, 'no debe quedar ninguna fila tras un error');
});

test('guarda y reemplaza la cola; prox = at', async () => {
  const m = nuevo('reemplaza');
  assert.equal(await guarda(m, [it('aaaaaaaa1', 3600000), it('aaaaaaaa2', 720000), it('aaaaaaaa3', 10800000)]), 3);
  assert.equal(await existe(m), 1);
  assert.deepEqual(await colaDe(m), ['aaaaaaaa1', 'aaaaaaaa2', 'aaaaaaaa3']);
  assert.equal(await guarda(m, [it('bbbbbbbb1', 14400000), it('bbbbbbbb2', 18000000)]), 2);
  assert.deepEqual(await colaDe(m), ['bbbbbbbb1', 'bbbbbbbb2'], 'los pendientes futuros se reemplazan');
  assert.equal(await uno(`select count(*) from public.med_avisos_cola where sub = decode('${m.h}','hex') and prox <> at;`), '0');
});

test('filtra items malos sin rechazar el lote', async () => {
  const f = nuevo('filtra');
  const malos = [
    { k: 'x', at: Date.now() + 3600000 },                // k corto
    { k: 'con espacio!!', at: Date.now() + 3600000 },    // k con caracteres no válidos
    { k: 'viejo0001', at: Date.now() - 120000 },         // hace más de 1 minuto
    { k: 'lejos0001', at: Date.now() + 33 * 86400000 },  // más de 32 días
    { k: 'diez0001', at: 999999999999 },                 // 12 dígitos
    { k: 'texto001', at: 'hola' },                       // at no numérico
    { k: 'noobj001' },                                   // sin at
    5,                                                   // no es objeto
    null,
  ];
  assert.equal(await guarda(f, [...malos, it('buenok01', 3600000)]), 1);
  assert.deepEqual(await colaDe(f), ['buenok01']);
});

test('conserva los avisos vencidos y pendientes al reemplazar', async () => {
  const c = nuevo('conserva');
  assert.equal(await guarda(c, [it('venc0001', -30000), it('fut00001', 3600000)]), 2);
  assert.equal(await guarda(c, [it('nuevo001', 720000)]), 1);
  assert.deepEqual(await colaDe(c), ['nuevo001', 'venc0001'], 'el vencido sigue y el futuro viejo se fue');
});

test('mismo endpoint con otro secreto: la suscripción vieja se quita', async () => {
  const d1 = nuevo('mismo');
  const d2 = { ...nuevo('mismo'), endpoint: d1.endpoint };
  assert.equal(await guarda(d1, [it('d1item001', 3600000)]), 1);
  assert.equal(await guarda(d2, [it('d2item001', 3600000)]), 1);
  assert.equal(await existe(d1), 0, 'el secreto anterior ya no tiene fila');
  assert.equal(await existe(d2), 1);
  assert.deepEqual(await colaDe(d1), [], 'sus avisos cayeron en cascada');
  assert.equal(await uno(`select count(*) from public.med_avisos_sub where endpoint = ${lit(d1.endpoint)};`), '1');
  // Si el primero vuelve, el segundo se quita a su vez (el endpoint sigue siendo único).
  assert.equal(await guarda(d1, [it('d1item002', 3600000)]), 1);
  assert.equal(await existe(d2), 0);
  assert.equal(await existe(d1), 1);
});

test('borrar: quita la fila y sus avisos; clave mala falla', async () => {
  const b = nuevo('borra');
  await guarda(b, [it('borra0001', 3600000)]);
  await falla(admin(`select public.med_avisos_borrar('corta');`), { clave: 'clave' });
  await como('anon', `select public.med_avisos_borrar(${lit(b.a)});`);
  assert.equal(await existe(b), 0);
  assert.deepEqual(await colaDe(b), []);
  await como('anon', `select public.med_avisos_borrar(${lit(b.a)});`);  // otra vez no falla
});

test('tomar: saca lo que toca, lo reserva 2 min y no lo repite', async () => {
  const e = nuevo('lease');
  await guarda(e, [it('lease0001', -10000), it('lease0002', 2000), it('lease0003', 3600000)]);
  const uno1 = await tomar(1);
  assert.ok(uno1.length <= 1, 'p_lim limita la toma');
  const todas = [...uno1, ...(await tomar(100))];
  const mios = todas.filter((f) => f.sub === e.h).map((f) => f.k).sort();
  assert.deepEqual(mios, ['lease0001', 'lease0002'], 'el de dentro de 5 s sale; el de 1 h no');
  assert.ok(sinDuplicados(todas));
  const f = todas.find((x) => x.sub === e.h);
  assert.equal(f.endpoint, e.endpoint);
  assert.equal(f.p256dh, e.sub.keys.p256dh);
  assert.equal(f.auth, e.sub.keys.auth);
  assert.equal(await uno(`select prox > now() + interval '90 seconds' from public.med_avisos_cola where k = 'lease0001';`), 't');
  const otra = await tomar(100);
  assert.deepEqual(otra.filter((x) => x.sub === e.h), [], 'una segunda toma no repite');
});

test('hecho: quita de la cola lo entregado', async () => {
  const e = nuevo('hecho');
  await guarda(e, [it('hecho0001', -10000), it('hecho0002', -5000), it('hecho0003', 3600000)]);
  const tomados = (await tomar(100)).filter((x) => x.sub === e.h);
  assert.equal(tomados.length, 2);
  await como('service_role', `select public.med_avisos_hecho(${jl([{ s: e.h, k: 'hecho0001' }])}, array[]::text[]);`);
  assert.deepEqual(await colaDe(e), ['hecho0002', 'hecho0003']);
});

test('muertos: la suscripción y sus avisos se borran', async () => {
  const mu = nuevo('muerto');
  await guarda(mu, [it('muerto001', 3600000)]);
  await como('service_role', `select public.med_avisos_hecho('[]'::jsonb, array[${lit(mu.h)}]::text[]);`);
  assert.equal(await existe(mu), 0);
  assert.deepEqual(await colaDe(mu), []);
});

test('más de 3 horas no sale (se borra sin mandar); 2 horas sí', async () => {
  const g = nuevo('vieja');
  await guarda(g, [it('vieja0001', -30000), it('dos00001', -30000)]);
  await admin(`update public.med_avisos_cola set at = now() - interval '4 hours', prox = now() - interval '4 hours' where k = 'vieja0001';`);
  await admin(`update public.med_avisos_cola set at = now() - interval '2 hours', prox = now() - interval '2 hours' where k = 'dos00001';`);
  const filas = (await tomar(100)).filter((x) => x.sub === g.h);
  assert.deepEqual(filas.map((x) => x.k), ['dos00001']);
  assert.deepEqual(await colaDe(g), ['dos00001'], 'el de más de 3 horas se borró de la cola');
});

test('reloj_ok: solo la contraseña del Vault', async () => {
  const secreto = await admin(`select decrypted_secret from vault.decrypted_secrets where name = 'med_avisos_reloj';`);
  assert.equal(secreto.trim().length, 64);
  assert.equal(await uno(`select public.med_avisos_reloj_ok(${lit(secreto.trim())});`, 'service_role'), 't');
  const cambiado = secreto.trim().slice(0, 63) + (secreto.trim().endsWith('a') ? 'b' : 'a');
  assert.equal(await uno(`select public.med_avisos_reloj_ok(${lit(cambiado)});`, 'service_role'), 'f');
  assert.equal(await uno(`select public.med_avisos_reloj_ok('1234');`, 'service_role'), 'f');
  assert.equal(await uno(`select public.med_avisos_reloj_ok(null);`, 'service_role'), 'f');
  await falla(como('anon', `select public.med_avisos_reloj_ok(${lit(secreto.trim())});`), { codigo: '42501' });
});

test('llaves: se crean una sola vez, aunque dos llamadas lleguen a la vez', async () => {
  assert.equal(await uno(`select public.med_avisos_llaves(null, null);`, 'service_role'), '');
  assert.equal(await uno(`select public.med_avisos_llaves('corta', 'corta');`, 'service_role'), '');
  const p1 = { pub: rnd(65), priv: rnd(32) };
  const p2 = { pub: rnd(65), priv: rnd(32) };
  const [r1, r2] = await Promise.all([
    uno(`select public.med_avisos_llaves(${lit(p1.pub)}, ${lit(p1.priv)});`, 'service_role'),
    uno(`select public.med_avisos_llaves(${lit(p2.pub)}, ${lit(p2.priv)});`, 'service_role'),
  ]);
  assert.equal(r1, r2, 'las dos llamadas reciben el mismo juego');
  const guardado = JSON.parse(r1);
  assert.ok([p1.pub, p2.pub].includes(guardado.pub));
  assert.equal(Object.keys(guardado).sort().join(','), 'priv,pub');
  const p3 = { pub: rnd(65), priv: rnd(32) };
  assert.equal(await uno(`select public.med_avisos_llaves(${lit(p3.pub)}, ${lit(p3.priv)});`, 'service_role'), r1);
  assert.equal(await uno(`select public.med_avisos_llaves(null, null);`, 'service_role'), r1);
  assert.equal(await uno(`select count(*) from vault.secrets where name = 'med_avisos_vapid';`), '1');
  await falla(como('anon', `select public.med_avisos_llaves(null, null);`), { codigo: '42501' });
});

test('limpiar: suscripciones de hace más de 60 días y avisos de hace más de 3 horas', async () => {
  const h = nuevo('limpia-vieja');
  const i = nuevo('limpia-nueva');
  await guarda(h, [it('limp0001', -30000)]);
  await guarda(i, [it('limp0002', -30000)]);
  await admin(`update public.med_avisos_sub set actualizado = now() - interval '61 days' where id = decode('${h.h}', 'hex');`);
  await admin(`update public.med_avisos_cola set at = now() - interval '4 hours', prox = now() - interval '4 hours' where k = 'limp0002';`);
  await admin(`select public.med_avisos_limpiar();`);
  assert.equal(await existe(h), 0);
  assert.equal(await existe(i), 1);
  assert.deepEqual(await colaDe(i), []);
});

test('idempotencia: correr avisos.sql otra vez no cambia nada', async () => {
  const antes = await uno(`select (select count(*) from public.med_avisos_sub) || ',' || (select count(*) from public.med_avisos_cola);`);
  const secreto = await admin(`select decrypted_secret from vault.decrypted_secrets where name = 'med_avisos_reloj';`);
  await psql({ archivo: AVISOS_SQL });
  await psql({ archivo: AVISOS_SQL });
  assert.equal(await uno(`select (select count(*) from public.med_avisos_sub) || ',' || (select count(*) from public.med_avisos_cola);`), antes);
  assert.equal(await uno(`select count(*) from vault.secrets where name = 'med_avisos_reloj';`), '1');
  assert.equal(await uno(`select public.med_avisos_reloj_ok(${lit(secreto.trim())});`, 'service_role'), 't');
  assert.equal(await uno(`select count(*) from vault.secrets where name = 'med_avisos_vapid';`), '1');
});

test('tope: con 2000 suscripciones no entra un aparato nuevo, pero uno conocido sí', async () => {
  const conocido = nuevo('conocido');
  await guarda(conocido, [it('conoc0001', 3600000)]);
  const n = Number(await uno(`select count(*) from public.med_avisos_sub;`));
  await admin(`insert into public.med_avisos_sub (id, endpoint, p256dh, auth)
    select sha256(convert_to('relleno-' || g::text, 'UTF8')), 'https://web.push.apple.com/relleno-' || g::text,
           repeat('A', 86), repeat('A', 22)
      from generate_series(1, ${2000 - n}) g;`);
  assert.equal(await uno(`select count(*) from public.med_avisos_sub;`), '2000');
  const nuevoAparato = nuevo('lleno');
  await falla(guarda(nuevoAparato, [it('lleno0001', 3600000)]), { clave: 'lleno' });
  assert.equal(await guarda(conocido, [it('conoc0002', 3600000)]), 1);
  await admin(`delete from public.med_avisos_sub where endpoint like 'https://web.push.apple.com/relleno-%';`);
  await admin(`delete from public.med_avisos_sub where id = decode('${conocido.h}', 'hex');`);
});

test('permisos: anon solo guarda y borra; no lee tablas ni llama lo demás', async () => {
  const p = nuevo('permiso');
  assert.equal(await uno(`select public.med_avisos_guardar(${lit(p.a)}, ${jl(suscripcion(p))}, ${jl([it('perm0001', 3600000)])});`, 'anon'), '1');
  assert.equal(await existe(p), 1);
  await como('anon', `select public.med_avisos_borrar(${lit(p.a)});`);
  assert.equal(await existe(p), 0);

  await falla(como('anon', 'select count(*) from public.med_avisos_sub;'), { codigo: '42501' });
  await falla(como('anon', 'select count(*) from public.med_avisos_cola;'), { codigo: '42501' });
  await falla(como('anon', `insert into public.med_avisos_sub (id, endpoint, p256dh, auth) values ('\\x00', 'https://push.apple.com/x', 'a', 'b');`), { codigo: '42501' });
  await falla(como('anon', 'select * from public.med_avisos_tomar(1);'), { codigo: '42501' });
  await falla(como('anon', `select public.med_avisos_hecho('[]'::jsonb, array[]::text[]);`), { codigo: '42501' });
  await falla(como('anon', 'select public.med_avisos_limpiar();'), { codigo: '42501' });
  await falla(como('anon', `select public.med_avisos_llaves(null, null);`), { codigo: '42501' });
  await falla(como('authenticated', 'select count(*) from public.med_avisos_sub;'), { codigo: '42501' });

  assert.equal(await uno(`select relrowsecurity from pg_class where relname in ('med_avisos_sub') and relnamespace = 'public'::regnamespace;`), 't');
  const permisos = await uno(`select
    has_function_privilege('anon', 'public.med_avisos_guardar(text,jsonb,jsonb)', 'execute')::text || ',' ||
    has_function_privilege('anon', 'public.med_avisos_borrar(text)', 'execute')::text || ',' ||
    has_function_privilege('anon', 'public.med_avisos_tomar(int)', 'execute')::text || ',' ||
    has_function_privilege('anon', 'public.med_avisos_reloj_ok(text)', 'execute')::text || ',' ||
    has_function_privilege('service_role', 'public.med_avisos_tomar(int)', 'execute')::text || ',' ||
    has_function_privilege('service_role', 'public.med_avisos_hecho(jsonb,text[])', 'execute')::text || ',' ||
    has_function_privilege('service_role', 'public.med_avisos_llaves(text,text)', 'execute')::text || ',' ||
    has_function_privilege('service_role', 'public.med_avisos_reloj_ok(text)', 'execute')::text || ',' ||
    has_function_privilege('service_role', 'public.med_avisos_limpiar()', 'execute')::text;`);
  // anon: guardar=t, borrar=t, tomar=f, reloj_ok=f · service_role: tomar=t, hecho=t, llaves=t, reloj_ok=t, limpiar=f
  assert.equal(permisos, 'true,true,false,false,true,true,true,true,false');
});
