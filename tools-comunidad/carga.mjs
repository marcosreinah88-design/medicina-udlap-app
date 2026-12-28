// Manda los temas y preguntas a la base en línea una sola vez (función carga_unica, que se borra al terminar).
// Uso: SUPABASE_URL=… SUPABASE_PUBLISHABLE_KEY=… CARGA_CODIGO=… node tools-comunidad/carga.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function datos() {
  const d = JSON.parse(readFileSync(fileURLToPath(new URL('../site/estudio-banco.json', import.meta.url)), 'utf8'));
  const g = d.g.findIndex((x) => x[0] === 'gastro');
  const preguntas = d.q.filter((q) => q[1] === g)
    .map(([id, , tema, texto, opciones, correcta, porque]) => [id, tema, texto, opciones, correcta, porque]);
  return { temas: [...new Set(preguntas.map((q) => q[1]))], preguntas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/carga_unica`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: process.env.SUPABASE_PUBLISHABLE_KEY },
    body: JSON.stringify({ p: { codigo: process.env.CARGA_CODIGO, ...datos() } }),
  });
  console.log(r.status, await r.text());
}
