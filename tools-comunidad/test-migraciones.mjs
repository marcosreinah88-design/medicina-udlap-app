// Las migraciones que se aplicaron en Supabase deben dejar la misma base que base.sql.
// Uso: node --test tools-comunidad/test-migraciones.mjs
// Con HUELLAS=1 imprime las huellas para compararlas con la base en línea (ver LEEME.md).

import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { arranca } from './local.mjs';
import { configura } from './web/armar.mjs';

const DIR = fileURLToPath(new URL('./supabase/migrations/', import.meta.url));
const migraciones = readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort().map((f) => DIR + f);

// Funciones (código, permisos), columnas, llaves, índices y permisos de tablas.
export const FOTO = `select jsonb_build_object(
 'funciones', (select jsonb_object_agg(p.oid::regprocedure::text, md5(p.prosrc) || ' ' || p.prosecdef || ' ' || p.provolatile::text || ' ' || coalesce(array_to_string(p.proconfig, ','), '') || ' anon=' || has_function_privilege('anon', p.oid, 'execute') || ' auth=' || has_function_privilege('authenticated', p.oid, 'execute')) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'c\\_%'),
 'columnas', (select jsonb_object_agg(c.table_name || '.' || c.column_name, c.data_type || ' ' || c.is_nullable || ' ' || coalesce(c.column_default, '')) from information_schema.columns c where c.table_schema = 'public' and c.table_name like 'c\\_%'),
 'reglas', (select jsonb_object_agg(k.conrelid::regclass::text || '.' || k.conname, pg_get_constraintdef(k.oid)) from pg_constraint k where k.connamespace = 'public'::regnamespace and k.contype <> 'n'),
 'indices', (select jsonb_object_agg(i.indexname, i.indexdef) from pg_indexes i where i.schemaname = 'public'),
 'tablas', (select jsonb_object_agg(t.relname, t.relrowsecurity || ' anon=' || has_table_privilege('anon', t.oid, 'select,insert,update,delete') || ' auth=' || has_table_privilege('authenticated', t.oid, 'select,insert,update,delete')) from pg_class t where t.relnamespace = 'public'::regnamespace and t.relkind = 'r')
);`.replace(/\n/g, ' ');

// La misma foto, resumida: una huella por parte. Se puede correr tal cual en el editor de SQL de Supabase.
export const HUELLA = `select jsonb_object_agg(e.key, md5(e.value::text)) from jsonb_each((${FOTO.replace(/;$/, '')})) e;`;

let h; // md5 de cada parte de la foto

async function foto(base) {
  const app = await arranca({ puerto: 0, ...(base ? { base } : {}) });
  try {
    const t = await app.admin(FOTO);
    h = JSON.parse(await app.admin(HUELLA));
    return JSON.parse(t);
  } finally {
    await app.para();
  }
}

test('las migraciones dejan la misma base que base.sql', async () => {
  const [a, b] = await Promise.all([foto(), foto(migraciones)]);
  assert.ok(Object.keys(a.funciones).length > 40);
  assert.deepEqual(b, a);
  for (const [t, v] of Object.entries(a.tablas)) assert.equal(v, 'true anon=false auth=false', t);
  if (process.env.HUELLAS) console.log(JSON.stringify(h));
});

test('la página publicada solo acepta la clave pública', () => {
  const url = 'https://' + 'a'.repeat(20) + '.supabase.co';
  assert.match(configura(url, 'sb_publishable_' + 'x'.repeat(20)), /^window\.COMUNIDAD = \{"url"/);
  assert.throws(() => configura(url, 'sb_secret_' + 'x'.repeat(20)));
  assert.throws(() => configura(url, 'eyJhbGciOi'));
  assert.throws(() => configura('https://otro.com', 'sb_publishable_' + 'x'.repeat(20)));
});
