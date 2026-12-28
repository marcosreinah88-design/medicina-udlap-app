/* Lo corre Vercel al publicar: copia la página a salida/ y escribe config.js con la dirección y la clave
   pública de Supabase, que viven en las variables del proyecto de Vercel y no en el repo.
   Variables: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY. */
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function configura(url, clave) {
  if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url || '')) throw new Error('Falta SUPABASE_URL o no es de Supabase');
  // Solo la clave pública. Una secreta en la página dejaría la base abierta a cualquiera.
  if (!/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(clave || '')) throw new Error('SUPABASE_PUBLISHABLE_KEY debe empezar con sb_publishable_');
  return `window.COMUNIDAD = ${JSON.stringify({ url: url.replace(/\/$/, ''), clave })};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const aqui = dirname(fileURLToPath(import.meta.url));
  const salida = join(aqui, 'salida');
  const fuera = new Set(['salida', 'armar.mjs', 'vercel.json', 'config.js', '.vercel', 'node_modules']);
  const config = configura(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY);
  rmSync(salida, { recursive: true, force: true });
  mkdirSync(salida);
  for (const f of readdirSync(aqui)) if (!fuera.has(f)) cpSync(join(aqui, f), join(salida, f), { recursive: true });
  writeFileSync(join(salida, 'config.js'), config);
  console.log('Página lista en salida/');
}
