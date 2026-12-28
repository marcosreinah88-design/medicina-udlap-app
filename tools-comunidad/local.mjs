// Servidor de prueba de la comunidad. Sin dependencias npm.
//
//   node tools-comunidad/local.mjs [puerto=8095] [--demo]
//
// Arranca un Postgres 16 temporal (solo socket unix, carpeta nueva), crea los roles
// anon y authenticated, aplica base.sql y semilla.sql, sirve tools-comunidad/web/ y
// contesta POST /rest/v1/rpc/<función> llamando a las funciones COMO el rol anon.
// Las llamadas van por psql persistente (pool de 4). El JSON viaja en base64 dentro de
// una variable de psql (\set p ...) y se lee con :'p'; nunca se concatena al SQL.

import { spawn, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(AQUI, 'web');
const BASE_SQL = path.join(AQUI, 'base.sql');
const SEMILLA_PY = path.join(AQUI, 'semilla.py');
const SEMILLA_SQL = path.join(AQUI, 'semilla.sql');
const BIN_PG_16 = '/usr/lib/postgresql/16/bin';
const BIN_PG = process.env.PG_BIN || (fs.existsSync(BIN_PG_16) ? BIN_PG_16 : null);
const ES_ROOT = typeof process.getuid === 'function' && process.getuid() === 0;
const BD = 'comunidad';
const POOL = 4;
const TOPE_CUERPO = 2 * 1024 * 1024;
const TIMEOUT_PSQL_MS = 30000;

// Lo único que anon puede llamar por HTTP. c_crear_grupo y las auxiliares no están aquí.
// Debe coincidir con la lista `publicas` de base.sql (lo comprueba test-base.mjs).
export const PUBLICAS = new Set([
  'c_entrar', 'c_estado', 'c_practica', 'c_responder', 'c_subir', 'c_aporte', 'c_pendientes',
  'c_revisar', 'c_borrar_aporte', 'c_personas', 'c_rol', 'c_tarjetas_guardar', 'c_tarjetas',
  'c_tarjeta_repaso', 'c_tarjeta_borrar', 'c_salir', 'c_avatar', 'c_liga', 'c_reto_crear',
  'c_reto_unir', 'c_reto_empezar', 'c_reto', 'c_reto_responder', 'c_reto_salir', 'c_reto_reaccion',
  'c_reto_rivales', 'c_reto_trampas', 'c_reto_carta', 'c_reto_apostar', 'c_nueva_invitacion', 'c_quitar_persona',
  'c_bancos', 'c_banco', 'c_banco_guardar', 'c_banco_preguntas', 'c_banco_quitar_pregunta',
  'c_banco_compartir', 'c_banco_seguir', 'c_banco_reportar', 'c_banco_retirar', 'c_banco_borrar',
]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
};

function binario(nombre) {
  if (BIN_PG && fs.existsSync(path.join(BIN_PG, nombre))) return path.join(BIN_PG, nombre);
  return nombre;
}

// Binarios de Postgres. Como root, initdb y pg_ctl corren como el usuario postgres.
function pgExec(nombre, args) {
  const cmd = binario(nombre);
  if (ES_ROOT) {
    return execFileSync('runuser', ['-u', 'postgres', '--', cmd, ...args], { encoding: 'utf8', stdio: 'pipe' });
  }
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: 'pipe' });
}

// Sesión persistente de psql. Una tarea a la vez. Cada tarea termina con dos marcas:
// una en stdout (\echo) y otra en stderr (\warn). Así se separa resultado y error.
class Sesion {
  constructor({ sock, puerto, db, rol }) {
    this.cola = [];
    this.actual = null;
    this.out = '';
    this.err = '';
    this.muerta = false;
    const args = ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=0',
      '-h', sock, '-p', String(puerto), '-U', 'postgres', '-d', db];
    this.proc = spawn(binario('psql'), args, { stdio: ['pipe', 'pipe', 'pipe'] });
    this.proc.stdout.setEncoding('utf8');
    this.proc.stderr.setEncoding('utf8');
    this.proc.stdout.on('data', (d) => { this.out += d; this.revisa(); });
    this.proc.stderr.on('data', (d) => { this.err += d; this.revisa(); });
    this.proc.stdin.on('error', () => {});
    this.proc.on('exit', () => {
      this.muerta = true;
      const pendientes = this.actual ? [this.actual.tarea, ...this.cola] : [...this.cola];
      this.actual = null;
      this.cola = [];
      for (const t of pendientes) {
        clearTimeout(t.timer);
        t.reject(new Error('psql terminó'));
      }
    });
    this.listo = this.run([...(rol ? [`set role ${rol};`] : []), '\\set VERBOSITY verbose']);
    this.listo.catch(() => {});
  }

  run(lineas) {
    return new Promise((resolve, reject) => {
      if (this.muerta) {
        reject(new Error('psql terminó'));
        return;
      }
      this.cola.push({ lineas, resolve, reject, timer: null });
      this.siguiente();
    });
  }

  siguiente() {
    if (this.actual || this.cola.length === 0 || this.muerta) return;
    const tarea = this.cola.shift();
    const id = randomBytes(8).toString('hex');
    this.actual = { id, tarea };
    tarea.timer = setTimeout(() => {
      this.actual = null;
      this.matar();
      tarea.reject(new Error('psql no respondió a tiempo'));
    }, TIMEOUT_PSQL_MS);
    const marca = `@@FIN${id}@@`;
    this.proc.stdin.write([...tarea.lineas, `\\echo ${marca}`, `\\warn ${marca}`].join('\n') + '\n');
  }

  revisa() {
    if (!this.actual) return;
    const { id, tarea } = this.actual;
    const marca = `@@FIN${id}@@\n`;
    const i = this.out.indexOf(marca);
    const j = this.err.indexOf(marca);
    if (i < 0 || j < 0) return;
    const salida = this.out.slice(0, i);
    const error = this.err.slice(0, j);
    this.out = this.out.slice(i + marca.length);
    this.err = this.err.slice(j + marca.length);
    clearTimeout(tarea.timer);
    this.actual = null;
    tarea.resolve({ salida: salida.replace(/\n+$/, ''), error: error.trim() });
    this.siguiente();
  }

  matar() {
    this.muerta = true;
    try { this.proc.kill(); } catch { /* ya había terminado */ }
  }
}

// Lee el texto de error de psql. Devuelve null si no hubo error.
function errorDe(error) {
  if (!error) return null;
  const linea = error.split('\n').find((l) => /ERROR:/.test(l)) || error.split('\n')[0];
  const m = /ERROR:\s+(\w{5}):\s+(.*)$/.exec(linea);
  if (m) return { codigo: m[1], clave: m[2].trim() };
  const m2 = /ERROR:\s+(.*)$/.exec(linea);
  return { codigo: '', clave: m2 ? m2[1].trim() : error.trim() };
}

// Error de la base a estado HTTP. P0001 es una clave del contrato; 22xxx es JSON o dato mal formado.
function httpDeError(e) {
  if (e.codigo === 'P0001') return { status: 400, message: e.clave };
  if (e.codigo === '42501') return { status: 403, message: 'permiso' };
  if (e.codigo.startsWith('22')) return { status: 400, message: 'datos' };
  return { status: 500, message: 'interno' };
}

function leeCuerpo(req) {
  return new Promise((resolve, reject) => {
    const trozos = [];
    let total = 0;
    req.on('data', (d) => {
      total += d.length;
      if (total > TOPE_CUERPO) {
        reject(Object.assign(new Error('cuerpo grande'), { status: 413 }));
        req.destroy();
        return;
      }
      trozos.push(d);
    });
    req.on('end', () => resolve(Buffer.concat(trozos).toString('utf8')));
    req.on('error', reject);
  });
}

function enviaJson(res, status, cuerpo) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo));
}

// Los mismos encabezados que en producción (con su política de contenido).
const ENCABEZADOS = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(WEB, 'vercel.json'), 'utf8')).headers[0].headers.map((x) => [x.key.toLowerCase(), x.value]),
);

// Sirve un archivo de web/ sin salirse de la carpeta.
function sirveEstatico(res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const ruta = path.normalize(path.join(WEB, rel));
  if (!ruta.startsWith(WEB + path.sep) || !fs.existsSync(ruta) || !fs.statSync(ruta).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('no encontrado');
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[path.extname(ruta).toLowerCase()] || 'application/octet-stream',
    'cache-control': 'no-cache',
    ...ENCABEZADOS,
  });
  fs.createReadStream(ruta).pipe(res);
}

// Arranca el Postgres temporal y la app. Devuelve:
//   url        http://127.0.0.1:<puerto>/
//   llama(nombre, p)  llama una función como anon (por HTTP). Lanza Error con .clave y .status
//   admin(sql)  ejecuta SQL como superusuario (para pruebas: mover reloj, leer datos). Devuelve texto
//   anon(sql)   ejecuta SQL como el rol anon. Lanza Error con .codigo y .clave si falla
//   auth(sql)   ejecuta SQL como el rol authenticated (igual que anon, para pruebas de permisos)
//   para()      mata procesos y borra la carpeta
//   invitacion, kAdmin  solo con demo
// base: archivos .sql que arman la base, en orden (por defecto, base.sql). semilla: false la deja sin preguntas.
export async function arranca({ puerto = 8095, demo = false, base = [BASE_SQL], semilla = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'comunidad-pg-'));
  fs.chmodSync(dir, 0o755);
  if (ES_ROOT) execFileSync('chown', ['postgres', dir]);
  const data = path.join(dir, 'data');
  const log = path.join(dir, 'log.txt');
  const pgPuerto = 40000 + Math.floor(Math.random() * 20000);

  let pool = [];
  let admin = null;
  let sqlAnon = null;
  let sqlAuth = null;
  let servidor = null;
  let parado = false;

  function para() {
    if (parado) return Promise.resolve();
    parado = true;
    for (const s of pool) s.matar();
    if (admin) admin.matar();
    if (sqlAnon) sqlAnon.matar();
    if (sqlAuth) sqlAuth.matar();
    if (servidor) {
      servidor.closeAllConnections?.();
      servidor.close();
    }
    if (fs.existsSync(data)) {
      try {
        pgExec('pg_ctl', ['-D', data, '-m', 'immediate', 'stop', '-w']);
      } catch { /* el servidor no había arrancado */ }
    }
    fs.rmSync(dir, { recursive: true, force: true });
    return Promise.resolve();
  }

  const psqlArchivo = (archivo, db) => execFileSync(binario('psql'), [
    '-X', '-q', '-v', 'ON_ERROR_STOP=1', '-h', dir, '-p', String(pgPuerto), '-U', 'postgres', '-d', db, '-f', archivo,
  ], { encoding: 'utf8', stdio: 'pipe' });

  try {
    try {
      pgExec('initdb', ['-D', data, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--locale=C.UTF-8']);
    } catch {
      pgExec('initdb', ['-D', data, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--no-locale']);
    }
    fs.appendFileSync(path.join(data, 'postgresql.conf'), [
      "listen_addresses = ''",
      `unix_socket_directories = '${dir}'`,
      `port = ${pgPuerto}`,
      'fsync = off',
      'synchronous_commit = off',
      'full_page_writes = off',
      'max_connections = 50',
      '',
    ].join('\n'));
    pgExec('pg_ctl', ['-D', data, '-l', log, '-w', '-t', '60', 'start']);

    admin = new Sesion({ sock: dir, puerto: pgPuerto, db: 'postgres', rol: null });
    const r0 = await admin.run([
      'create role anon nologin;',
      'create role authenticated nologin;',
      `create database ${BD};`,
    ]);
    if (r0.error) throw new Error('roles: ' + r0.error);
    // Lo mismo que Supabase: el esquema public es visible para los roles de la API.
    admin.matar();
    admin = new Sesion({ sock: dir, puerto: pgPuerto, db: BD, rol: null });
    await admin.listo;
    // Lo mismo que Supabase: el esquema public es visible para los roles de la API.
    // Lo que hace Supabase: esquema visible y privilegios por defecto para anon y authenticated
    // (incluido EXECUTE en funciones nuevas). base.sql debe quitarlos de forma explícita.
    fs.writeFileSync(path.join(dir, 'grants.sql'), [
      'grant usage on schema public to anon, authenticated;',
      'alter default privileges in schema public grant all on tables to anon, authenticated;',
      'alter default privileges in schema public grant execute on functions to anon, authenticated;',
      '',
    ].join('\n'));
    psqlArchivo(path.join(dir, 'grants.sql'), BD);
    for (const archivo of base) psqlArchivo(archivo, BD);
    execFileSync('python3', ['-I', SEMILLA_PY], { encoding: 'utf8', stdio: 'pipe' });
    if (semilla) psqlArchivo(SEMILLA_SQL, BD);

    pool = Array.from({ length: POOL }, () => new Sesion({ sock: dir, puerto: pgPuerto, db: BD, rol: 'anon' }));
    sqlAnon = new Sesion({ sock: dir, puerto: pgPuerto, db: BD, rol: 'anon' });
    sqlAuth = new Sesion({ sock: dir, puerto: pgPuerto, db: BD, rol: 'authenticated' });
    await Promise.all([...pool.map((s) => s.listo), sqlAnon.listo, sqlAuth.listo]);
  } catch (e) {
    await para();
    throw e;
  }

  let rr = 0;

  async function rpc(nombre, p) {
    const sesion = pool[rr++ % pool.length];
    const b64 = Buffer.from(JSON.stringify(p), 'utf8').toString('base64');
    const r = await sesion.run([
      `\\set p ${b64}`,
      `select public.${nombre}(convert_from(decode(:'p', 'base64'), 'UTF8')::jsonb);`,
    ]);
    const e = errorDe(r.error);
    if (e) return { status: httpDeError(e).status, cuerpo: { message: httpDeError(e).message }, error: e };
    return { status: 200, cuerpo: r.salida, error: null };
  }

  function sql(sesion, texto) {
    return sesion.run([texto]).then((r) => {
      const e = errorDe(r.error);
      if (e) {
        const err = new Error(e.clave);
        err.codigo = e.codigo;
        err.clave = e.clave;
        throw err;
      }
      return r.salida;
    });
  }

  servidor = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method === 'POST' && url.pathname.startsWith('/rest/v1/rpc/')) {
        const nombre = url.pathname.slice('/rest/v1/rpc/'.length);
        if (!PUBLICAS.has(nombre)) {
          enviaJson(res, 404, { message: 'no_existe' });
          return;
        }
        const texto = await leeCuerpo(req);
        let cuerpo;
        try {
          cuerpo = texto.trim() ? JSON.parse(texto) : {};
        } catch {
          enviaJson(res, 400, { message: 'datos' });
          return;
        }
        if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
          enviaJson(res, 400, { message: 'datos' });
          return;
        }
        const p = cuerpo.p === undefined || cuerpo.p === null ? {} : cuerpo.p;
        const r = await rpc(nombre, p);
        if (r.error) console.error(`[rpc ${nombre}] ${r.error.codigo} ${r.error.clave}`);
        enviaJson(res, r.status, r.cuerpo);
        return;
      }
      if (req.method === 'GET' || req.method === 'HEAD') {
        sirveEstatico(res, url.pathname);
        return;
      }
      enviaJson(res, 405, { message: 'no_permitido' });
    } catch (e) {
      const status = e.status || 500;
      enviaJson(res, status, { message: status === 413 ? 'datos' : 'interno' });
    }
  });

  await new Promise((resolve, reject) => {
    servidor.once('error', reject);
    servidor.listen(puerto, '127.0.0.1', resolve);
  });
  const { port } = servidor.address();
  const url = `http://127.0.0.1:${port}/`;

  const llama = async (nombre, p = {}) => {
    const r = await fetch(url + 'rest/v1/rpc/' + nombre, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ p }),
    });
    const cuerpo = await r.json();
    if (!r.ok) {
      const err = new Error(cuerpo.message);
      err.clave = cuerpo.message;
      err.status = r.status;
      throw err;
    }
    return cuerpo;
  };

  const salida = {
    url, llama, para,
    admin: (texto) => sql(admin, texto),
    anon: (texto) => sql(sqlAnon, texto),
    auth: (texto) => sql(sqlAuth, texto),
  };

  if (demo) {
    const demoDatos = await demoCrea(salida);
    salida.invitacion = demoDatos.invitacion;
    salida.kAdmin = demoDatos.kAdmin;
    console.log('Grupo de prueba listo.');
    console.log(`Link para entrar: ${url}#g=${demoDatos.invitacion}`);
    console.log(`Código personal de Marcos (admin): ${demoDatos.kAdmin}`);
  }
  return salida;
}

// Grupo de prueba: admin Marcos, 6 compañeros inventados, respuestas, puntos y 3 aportes.
async function demoCrea({ admin, llama }) {
  const creado = JSON.parse(await admin(
    "select public.c_crear_grupo('Grupo de prueba', 'gastro', 'Marcos');"));
  const invitacion = creado.invitacion;
  const kAdmin = creado.k;

  const temas = JSON.parse(await admin(
    "select coalesce(json_agg(t.id order by t.orden), '[]') from public.c_tema t where t.materia = 'gastro' and t.orden <= 6;"));
  const preguntas = JSON.parse(await admin(
    `select coalesce(json_agg(x order by x.tema, x.id), '[]') from (
       select z.id, z.correcta, z.tema, jsonb_array_length(z.opciones) n from (
         select p.id, p.correcta, p.tema, p.opciones,
           row_number() over (partition by p.tema order by p.id) rn
         from public.c_pregunta p
         where p.grupo is null and p.tema in (${temas.join(',')})
       ) z where z.rn <= 8
     ) x;`));

  const gente = [
    ['Marcos', 0, kAdmin],
    ['Colibrí', 2], ['Armadillo', 9], ['Quetzal', 3], ['Jaguar', 1], ['Tlacuache', 4], ['Tortuga', 7],
  ];
  const claves = { Marcos: kAdmin };
  for (const [apodo, avatar] of gente.slice(1)) {
    const e = await llama('c_entrar', { g: invitacion, apodo, avatar });
    claves[apodo] = e.k;
  }

  // Respuestas variadas: cada persona acierta según un patrón propio.
  for (let j = 0; j < gente.length; j++) {
    const k = claves[gente[j][0]];
    for (let q = 0; q < preguntas.length; q++) {
      const pr = preguntas[q];
      const acierta = ((j * 5 + q * 3) % 10) < 4 + (j % 4) * 2;
      const opcion = acierta ? pr.correcta : (pr.correcta + 1) % pr.n;
      await llama('c_responder', { k, pregunta: pr.id, opcion });
    }
  }

  await llama('c_rol', { k: kAdmin, persona: await idDe(admin, invitacion, 'Tlacuache'), rol: 'medico' });

  // Aporte 1 (apunte, aprobado), aporte 2 (pregunta, aprobada), aporte 3 (tarjeta, pendiente).
  const a1 = await llama('c_subir', {
    k: claves.Colibrí, tipo: 'apunte', tema: temas[0], titulo: 'Nota de prueba',
    cuerpo: { texto: 'Texto de prueba de la demo. No es material clínico.' },
    fuente: 'Demo: contenido inventado para probar la comunidad', clinico: false,
  });
  await llama('c_revisar', { k: kAdmin, id: a1.id, si: true });
  const a2 = await llama('c_subir', {
    k: claves.Armadillo, tipo: 'pregunta', tema: temas[1], titulo: 'Pregunta de prueba',
    cuerpo: { texto: 'Pregunta de prueba (demo)', opciones: ['Opción A', 'Opción B', 'Opción C'], correcta: 1, porque: 'Explicación de prueba.' },
    fuente: 'Demo: pregunta inventada', clinico: false,
  });
  await llama('c_revisar', { k: kAdmin, id: a2.id, si: true });
  await llama('c_subir', {
    k: claves.Quetzal, tipo: 'tarjeta', tema: temas[2], titulo: 'Tarjeta de prueba',
    cuerpo: { f: 'Frente de prueba', r: 'Reverso de prueba' },
    fuente: 'Demo: tarjeta inventada', clinico: false,
  });

  return { invitacion, kAdmin };
}

// Id de una persona del grupo de prueba (invitación en hexadecimal; apodo fijo de la demo).
async function idDe(admin, invitacion, apodo) {
  const fila = await admin(
    `select p.id from public.c_persona p join public.c_grupo g on g.id = p.grupo
     where g.invitacion = '${invitacion.replace(/[^0-9a-f]/g, '')}' and p.apodo = '${apodo.replace(/'/g, "''")}';`);
  return fila.trim();
}

// Uso desde la línea de comandos.
const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  const args = process.argv.slice(2);
  const demo = args.includes('--demo');
  const numeros = args.filter((a) => /^\d+$/.test(a));
  const puerto = numeros.length ? Number(numeros[0]) : 8095;
  let inst = null;
  const salir = () => {
    if (inst) inst.para().finally(() => process.exit(0));
    else process.exit(0);
  };
  process.on('SIGINT', salir);
  process.on('SIGTERM', salir);
  arranca({ puerto, demo }).then((x) => {
    inst = x;
    console.log(`Comunidad de prueba en ${x.url}  (Ctrl+C para cerrar)`);
  }, (e) => {
    console.error('No pude arrancar:', e.message);
    process.exit(1);
  });
}
