// Pruebas de tools-comunidad/web/importar.js (node --test).
// Los archivos de prueba son reales (los escribió el exportador oficial de Anki, o openpyxl y
// sqlite3; ver fixtures/genera.py). Todo el contenido es ficticio.
// La prueba de Chromium (zstd cargado por script, DOMParser y PDF) se salta si no hay playwright.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import zlib from 'node:zlib';
import vm from 'node:vm';

const AQUI = dirname(fileURLToPath(import.meta.url));
const WEB = join(AQUI, 'web');
const FIX = join(AQUI, 'fixtures');

const leeFix = (n) => new Uint8Array(readFileSync(join(FIX, n)));
const archivo = (n, nombre = n) => new File([leeFix(n)], nombre);

// Carga el script clásico en un contexto aislado (sin DOMParser: camino sin DOM).
function cargaImportar({ sinDescompresion = false } = {}) {
  const ctx = {
    console,
    setTimeout,
    TextDecoder,
    ReadableStream,
    URL,
    Uint8Array,
    ArrayBuffer,
    Map,
    Set,
    Blob,
    File,
  };
  if (!sinDescompresion) ctx.DecompressionStream = DecompressionStream;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(WEB, 'vendor/fzstd.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(WEB, 'gizmo.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(WEB, 'importar.js'), 'utf8'), ctx);
  return ctx.ComunidadImportar;
}
const I = cargaImportar();
// Los resultados vienen de otro contexto: se normalizan a objetos de este.
const plano = (x) => JSON.parse(JSON.stringify(x));

async function falla(promesa, clave) {
  await assert.rejects(promesa, (e) => e && e.clave === clave, `se esperaba ${clave}`);
}

// ---------- Esperados (escritos a mano desde el contenido de los fixtures) ----------

const LARGO = 'Texto largo de prueba para forzar páginas de desborde en SQLite. '.repeat(110).trim() + ' Fin.';

const RICA_MAZOS = [
  {
    nombre: 'Medicina › Cardio',
    tarjetas: [
      { f: 'La [presión alta] es un factor de riesgo de infarto.', r: 'hipertensión\nCloze de prueba.' },
      { f: 'La hipertensión es un factor de riesgo de […].', r: 'infarto\nCloze de prueba.' },
      { f: 'Componentes de la cadena CO2 y m2', r: '• Primero\n• Segundo\nTercero\nDosis < 5 mg /kg & ya' },
    ],
    dudosas: [],
  },
  {
    nombre: 'Medicina › Gastro',
    tarjetas: [
      { f: '¿Qué es la colecistitis?', r: 'Inflamación de la vesícula biliar.' },
      { f: 'Hipoxia', r: 'Falta de oxígeno en los tejidos.' },
      { f: 'Texto largo', r: LARGO },
    ],
    dudosas: [
      { f: '', r: 'Signo de Murphy', motivo: 'Es una imagen' },
      { f: 'Signo de Cullen', r: 'Equimosis periumbilical', motivo: 'Tenía una imagen' },
      { f: '', r: '', motivo: 'Image occlusion' },
    ],
  },
];

const KAHOOT_PLANTILLA = [
  { f: '¿Cuál es el antídoto del paracetamol?', r: 'N-acetilcisteína' },
  { f: '¿Qué vitamina causa escorbuto si falta?', r: 'Vitamina C' },
  { f: 'Elige los signos de meningitis', r: 'Rigidez de nuca; Signo de Kernig' },
  { f: '¿Cuál es la fórmula del IMC?', r: 'kg/m²' },
];

const KAHOOT_REPORTE = [
  { f: '¿Qué arteria se ocluye en el infarto inferior?', r: 'Coronaria derecha' },
  { f: '¿Qué hormona baja la glucemia?', r: 'Insulina' },
  { f: '¿Cuál es el valor normal de la FC en reposo?', r: '60–100; 120–150' },
];

const CUATRO_TARJETAS_UNO_MAZO = (nombre, tarjetas) => [{ nombre, tarjetas, dudosas: [] }];

// ---------- Anki: colecciones reales exportadas por el exportador oficial ----------

test('apkg nuevo (anki21b, zstd): mazos, cloze, HTML, imagen, IO y texto largo exactos', async () => {
  const r = plano(await I.deArchivo(archivo('rica_nuevo.apkg')));
  assert.equal(r.origen, 'anki');
  assert.deepEqual(r.mazos, RICA_MAZOS);
});

test('apkg legacy (collection.anki21 con col.decks en JSON): mismas tarjetas que el nuevo', async () => {
  const r = plano(await I.deArchivo(archivo('rica_legacy.apkg')));
  assert.equal(r.origen, 'anki');
  assert.deepEqual(r.mazos, RICA_MAZOS);
});

test('exportado en texto (cabeceras de separador, mazo y tipo de nota): mismas tarjetas', async () => {
  const r = plano(await I.deArchivo(archivo('rica_texto.txt')));
  assert.equal(r.origen, 'anki');
  assert.deepEqual(r.mazos, RICA_MAZOS);
});

test('colección de 3 000 notas con árbol de tres niveles (páginas de 512 bytes): 3 000 tarjetas exactas', async () => {
  const r = plano(await I.deArchivo(archivo('tres_mil_p512.apkg')));
  assert.equal(r.mazos.length, 1);
  assert.equal(r.mazos[0].nombre, 'Medicina › Volumen');
  assert.equal(r.mazos[0].dudosas.length, 0);
  const esperado = Array.from({ length: 3000 }, (_, i) => {
    const n = String(i).padStart(4, '0');
    return { f: `Concepto ${n}`, r: `Definición ${n}.` };
  });
  assert.deepEqual(r.mazos[0].tarjetas, esperado);
});

test('página de 65 536 bytes (tamaño codificado como 1): las dos notas salen', async () => {
  const r = plano(await I.deArchivo(archivo('p64k_legacy.apkg')));
  assert.deepEqual(r.mazos, CUATRO_TARJETAS_UNO_MAZO('Medicina › Gastro', [
    { f: 'Pág. grande', r: 'Una sola página de 64 KB.' },
    { f: 'Segunda', r: 'Otra nota.' },
  ]));
});

test('no se conservan nombres de jugadores del reporte de Kahoot ni de su hoja de resumen', async () => {
  const r = plano(await I.deArchivo(archivo('kahoot_reporte.xlsx')));
  const texto = JSON.stringify(r);
  for (const nombre of ['Jugadora', 'Jugador Ficticio', 'Persona Inventada', 'Puntos', '2500']) {
    assert.equal(texto.includes(nombre), false, `apareció «${nombre}»`);
  }
});

// ---------- Excel ----------

const sinOpciones = (mazos) => mazos.map((m) => ({ ...m, tarjetas: m.tarjetas.map(({ f, r }) => ({ f, r })) }));
// Las de una sola correcta conservan sus opciones (las usan los bancos de preguntas).
function revisaOpciones(tarjetas) {
  assert.ok(tarjetas.some((t) => t.opciones));
  for (const t of tarjetas) if (t.opciones) assert.equal(t.opciones[t.correcta], t.r);
}

test('xlsx Kahoot plantilla (encabezado, respuesta por número y por texto): exacto', async () => {
  const r = plano(await I.deArchivo(archivo('kahoot_plantilla.xlsx')));
  assert.equal(r.origen, 'kahoot');
  revisaOpciones(r.mazos[0].tarjetas);
  assert.deepEqual(sinOpciones(r.mazos), CUATRO_TARJETAS_UNO_MAZO('kahoot_plantilla', KAHOOT_PLANTILLA));
});

test('xlsx Kahoot reporte (un renglón por jugador, celda con fórmula y en línea): 3 preguntas', async () => {
  const r = plano(await I.deArchivo(archivo('kahoot_reporte.xlsx')));
  assert.equal(r.origen, 'kahoot');
  revisaOpciones(r.mazos[0].tarjetas);
  assert.deepEqual(sinOpciones(r.mazos), CUATRO_TARJETAS_UNO_MAZO('kahoot_reporte', KAHOOT_REPORTE));
});

test('xlsx de dos columnas con encabezado Pregunta/Respuesta: el encabezado no es tarjeta', async () => {
  const r = plano(await I.deArchivo(archivo('dos_columnas.xlsx')));
  assert.equal(r.origen, 'excel');
  assert.deepEqual(r.mazos, CUATRO_TARJETAS_UNO_MAZO('dos_columnas', [
    { f: '¿Qué es la disnea?', r: 'Sensación subjetiva de falta de aire.' },
    { f: '¿Qué es la ictericia?', r: 'Coloración amarilla por bilirrubina.' },
    { f: '¿Qué es la poliuria?', r: 'Volumen de orina mayor de lo habitual.' },
  ]));
});

test('xlsx de Brainscape: Q. Prompt + Q. Body en el frente, A. Body en el reverso; celdas vacías saltadas', async () => {
  const r = plano(await I.deArchivo(archivo('brainscape.xlsx')));
  assert.equal(r.origen, 'brainscape');
  assert.deepEqual(r.mazos, CUATRO_TARJETAS_UNO_MAZO('brainscape', [
    { f: 'Fiebre\nTemperatura mayor de 38 °C', r: 'Respuesta inflamatoria o infección.' },
    { f: 'Epistaxis', r: 'Sangrado nasal.' },
    { f: '¿Qué es la hemoptisis?', r: 'Expectoración de sangre desde vías respiratorias.' },
  ]));
});

// ---------- Texto, CSV y codificaciones ----------

test('texto de Quizlet (tabulador entre término y definición, salto entre tarjetas)', () => {
  const r = plano(I.deTexto('Hipoxia\tFalta de oxígeno\nAnemia\tBaja hemoglobina'));
  assert.equal(r.origen, 'texto');
  assert.deepEqual(r.mazos, CUATRO_TARJETAS_UNO_MAZO('Texto pegado', [
    { f: 'Hipoxia', r: 'Falta de oxígeno' },
    { f: 'Anemia', r: 'Baja hemoglobina' },
  ]));
});

test('CSV con comillas, coma dentro del campo y encabezado Front,Back', async () => {
  const bytes = new TextEncoder().encode('Front,Back\nHipoxia,Falta de O2\n"Coma, aquí","Respuesta ""x"""\n');
  const r = plano(await I.deArchivo(new File([bytes], 'mazo.csv')));
  assert.equal(r.origen, 'csv');
  assert.deepEqual(r.mazos[0].tarjetas, [
    { f: 'Hipoxia', r: 'Falta de O2' },
    { f: 'Coma, aquí', r: 'Respuesta "x"' },
  ]);
});

test('separador de punto y coma con encabezado Pregunta;Respuesta', () => {
  const r = plano(I.deTexto('Pregunta;Respuesta\n¿Uno?;Uno\n¿Dos?;Dos'));
  assert.deepEqual(r.mazos[0].tarjetas, [
    { f: '¿Uno?', r: 'Uno' },
    { f: '¿Dos?', r: 'Dos' },
  ]);
});

test('UTF-16 con BOM (little y big endian) y windows-1252 se leen bien', async () => {
  const texto = 'Front,Back\nA,B';
  const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(texto, 'utf16le')]);
  const be = Buffer.concat([Buffer.from([0xfe, 0xff]), Buffer.from(texto, 'utf16le').swap16()]);
  for (const b of [le, be]) {
    const r = plano(await I.deArchivo(new File([new Uint8Array(b)], 'u16.csv')));
    assert.deepEqual(r.mazos[0].tarjetas, [{ f: 'A', r: 'B' }]);
  }
  // «Qué,sí» en windows-1252 (é = 0xE9, í = 0xED): no es UTF-8 válido.
  const cp = Buffer.from([0x46, 0x72, 0x6f, 0x6e, 0x74, 0x2c, 0x42, 0x61, 0x63, 0x6b, 0x0a, 0x51, 0x75, 0xe9, 0x2c, 0x73, 0xed]);
  const r = plano(await I.deArchivo(new File([new Uint8Array(cp)], 'cp.csv')));
  assert.deepEqual(r.mazos[0].tarjetas, [{ f: 'Qué', r: 'sí' }]);
});

test('texto suelto con Front/Back en su renglón se delega a gizmo (origen texto)', () => {
  const r = plano(I.deTexto('Front\n¿Qué es la fiebre?\nBack\nTemperatura mayor de 38 °C.'));
  assert.equal(r.origen, 'texto');
  assert.deepEqual(r.mazos[0].tarjetas, [{ f: '¿Qué es la fiebre?', r: 'Temperatura mayor de 38 °C.' }]);
});

test('texto exportado de Anki con separador coma: básica con comillas y cloze por número', () => {
  const txt = [
    '#separator:comma',
    '#html:false',
    '#notetype column:1',
    '#deck column:2',
    'Basic,Medicina::Gastro,"Pregunta, con coma",Respuesta',
    'Cloze,Medicina::Gastro,"{{c1::Uno}} y {{c2::Dos}}",',
  ].join('\n');
  const r = plano(I.deTexto(txt));
  assert.equal(r.origen, 'anki');
  assert.deepEqual(r.mazos, [{
    nombre: 'Medicina › Gastro',
    tarjetas: [
      { f: 'Pregunta, con coma', r: 'Respuesta' },
      { f: '[…] y Dos', r: 'Uno' },
      { f: 'Uno y […]', r: 'Dos' },
    ],
    dudosas: [],
  }]);
});

test('aCSV escribe BOM, encabezado y comillas, y se vuelve a leer igual', () => {
  const tarjetas = [{ f: 'A, b', r: 'x "y"' }, { f: 'Sal\nta', r: 'ok' }];
  const csv = I.aCSV(tarjetas);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.equal(csv, '\uFEFFFrente,Reverso\r\n"A, b","x ""y"""\r\n"Sal\nta",ok\r\n');
  const back = plano(I.deTexto(csv));
  assert.deepEqual(back.mazos[0].tarjetas, tarjetas);
});

// ---------- HTML → texto (camino sin DOM) ----------

test('[sound:…] de Anki se quita; PDF por encima de 20 MB se rechaza sin leerlo', async () => {
  assert.equal(I._pruebas.htmlATexto('Hola[sound:a.mp3] mundo'), 'Hola mundo');
  const pdf = new Uint8Array(21 * 1024 * 1024);
  pdf.set(new TextEncoder().encode('%PDF-1.4'), 0);
  await falla(I.deArchivo(new File([pdf], 'grande.pdf')), 'archivo_grande');
});

test('HTML: listas, sub/sup con contenido, estilos y scripts fuera, entidades y saltos', () => {
  const h = I._pruebas.htmlATextoRegex;
  assert.equal(h('<ul><li>Uno</li><li>Dos</li></ul>'), '• Uno\n• Dos');
  assert.equal(h('a<sub>2</sub>O <sup>+</sup>'), 'a2O +');
  assert.equal(h('<style>x{}</style>Hola<script>alert(1)</script>'), 'Hola');
  assert.equal(h('&lt;b&gt; &amp;amp; &#65; &#x42; &ndash; &nbsp;fin'), '<b> &amp; A B – fin');
  assert.equal(h('Línea<br>dos<div>tres</div>'), 'Línea\ndos\ntres');
  assert.equal(h('<img src="x.png"> texto'), 'texto');
  assert.equal(h('<table><tr><td>A</td><td>B</td></tr></table>'), 'A B');
  assert.equal(h('<pre>x</pre><b>y</b>'), 'x\ny');
});

// ---------- Archivos truncados, corruptos y límites ----------

// Escribe un ZIP con entradas sin comprimir (método 0) o las datos que se le den tal cual.
function zipGuardado(entradas) {
  const partes = [];
  const central = [];
  let off = 0;
  for (const e of entradas) {
    const nombre = Buffer.from(e.nombre, 'utf8');
    const datos = Buffer.from(e.datos);
    const metodo = e.metodo ?? 0;
    const tam = e.tam ?? datos.length;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(metodo, 8);
    lh.writeUInt32LE(datos.length, 18);
    lh.writeUInt32LE(tam, 22);
    lh.writeUInt16LE(nombre.length, 26);
    partes.push(lh, nombre, datos);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(metodo, 10);
    ch.writeUInt32LE(datos.length, 20);
    ch.writeUInt32LE(tam, 24);
    ch.writeUInt16LE(nombre.length, 28);
    ch.writeUInt32LE(off, 42);
    central.push(ch, nombre);
    off += 30 + nombre.length + datos.length;
  }
  const cd = Buffer.concat(central);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entradas.length, 8);
  fin.writeUInt16LE(entradas.length, 10);
  fin.writeUInt32LE(cd.length, 12);
  fin.writeUInt32LE(off, 16);
  return Buffer.concat([...partes, cd, fin]);
}

// Saca el archivo de colección (sqlite plano) de un apkg: método 0 o 8.
function sqliteDe(nombreApkg, entrada) {
  const cab = Buffer.from(leeFix(nombreApkg));
  const e = I._pruebas.leeZip(new Uint8Array(cab)).entradas.get(entrada);
  const ini = e.off + 30 + cab.readUInt16LE(e.off + 26) + cab.readUInt16LE(e.off + 28);
  const crudo = cab.subarray(ini, ini + e.comp);
  return e.metodo === 8 ? inflateRawSync(crudo) : Buffer.from(crudo);
}

test('truncado a la mitad, vacío y binario dan archivo_malo o archivo_vacio, sin colgarse', async () => {
  const buf = leeFix('rica_nuevo.apkg');
  await falla(I.deArchivo(new File([buf.subarray(0, Math.floor(buf.length / 2))], 'cortado.apkg')), 'archivo_malo');
  await falla(I.deArchivo(new File([new Uint8Array(0)], 'vacio.apkg')), 'archivo_vacio');
  const rnd = new Uint8Array(5000);
  for (let i = 0; i < rnd.length; i++) rnd[i] = (i * 2654435761) >>> 24;
  rnd[0] = 0;
  await falla(I.deArchivo(new File([rnd], 'raro.bin')), 'archivo_malo');
});

test('xlsx sin hojas legibles es archivo_malo; con una hoja sin renglones es archivo_vacio', async () => {
  const sinHojas = zipGuardado([{ nombre: 'xl/workbook.xml', datos: Buffer.from('<workbook><sheets/></workbook>') }]);
  await falla(I.deArchivo(new File([sinHojas], 'sin.xlsx')), 'archivo_malo');
  const libro = zipGuardado([
    { nombre: 'xl/workbook.xml', datos: Buffer.from('<workbook><sheets><sheet name="H" r:id="rId1"/></sheets></workbook>') },
    { nombre: 'xl/_rels/workbook.xml.rels', datos: Buffer.from('<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>') },
    { nombre: 'xl/worksheets/sheet1.xml', datos: Buffer.from('<worksheet><sheetData/></worksheet>') },
  ]);
  await falla(I.deArchivo(new File([libro], 'vacio.xlsx')), 'archivo_vacio');
});

test('zip sin registro de directorio central (EOCD) es archivo_malo', async () => {
  const ok = zipGuardado([{ nombre: 'collection.anki2', datos: Buffer.from('x') }]);
  await falla(I.deArchivo(new File([ok.subarray(0, ok.length - 10)], 'roto.apkg')), 'archivo_malo');
});

test('archivo mayor de 200 MB se rechaza sin leerlo', async () => {
  const falso = { name: 'enorme.apkg', size: 201 * 1024 * 1024, arrayBuffer: () => { throw new Error('no debía leerse'); } };
  await falla(I.deArchivo(falso), 'archivo_grande');
});

test('entrada que declara más de 600 MB descomprimidos se rechaza sin descomprimir', async () => {
  const zip = zipGuardado([{ nombre: 'collection.anki21b', datos: Buffer.from('nada'), tam: 700 * 1024 * 1024 }]);
  await falla(I.deArchivo(new File([zip], 'bomba.apkg')), 'archivo_grande');
});

test('colección con ciclo en el árbol (página interior que se apunta a sí misma) da archivo_malo', async () => {
  const sql = Buffer.from(sqliteDe('tres_mil_p512.apkg', 'collection.anki2'));
  const ps = sql.readUInt16BE(16) === 1 ? 65536 : sql.readUInt16BE(16);
  // Primera página interior (0x05): su puntero «más a la derecha» (bytes 8..11) pasa a ser su propio número.
  let hallada = false;
  for (let pn = 1; pn * ps <= sql.length && !hallada; pn++) {
    const h = (pn - 1) * ps + (pn === 1 ? 100 : 0);
    if (sql[h] === 0x05) {
      sql.writeUInt32BE(pn, h + 8);
      hallada = true;
    }
  }
  assert.ok(hallada, 'el fixture debe tener páginas interiores');
  await falla(I.deArchivo(new File([zipGuardado([{ nombre: 'collection.anki2', datos: sql }])], 'ciclo.apkg')), 'archivo_malo');
});

test('colección con puntero de página fuera de rango o celda inválida da archivo_malo', async () => {
  const base = Buffer.from(sqliteDe('tres_mil_p512.apkg', 'collection.anki2'));
  const ps = base.readUInt16BE(16);
  // a) puntero de hijo fuera del archivo
  const a = Buffer.from(base);
  for (let pn = 1; pn * ps <= a.length; pn++) {
    const h = (pn - 1) * ps + (pn === 1 ? 100 : 0);
    if (a[h] === 0x05) {
      a.writeUInt32BE(0xfffff, h + 8);
      break;
    }
  }
  await falla(I.deArchivo(new File([zipGuardado([{ nombre: 'collection.anki2', datos: a }])], 'fuera.apkg')), 'archivo_malo');
  // b) primer puntero de celda de una hoja apuntando dentro de la cabecera
  const b = Buffer.from(base);
  for (let pn = 1; pn * ps <= b.length; pn++) {
    const h = (pn - 1) * ps + (pn === 1 ? 100 : 0);
    if (b[h] === 0x0d && b.readUInt16BE(h + 3) > 0) {
      b.writeUInt16BE(1, h + 8);
      break;
    }
  }
  await falla(I.deArchivo(new File([zipGuardado([{ nombre: 'collection.anki2', datos: b }])], 'celda.apkg')), 'archivo_malo');
});

test('colección truncada a 60 % (páginas que faltan) da archivo_malo', async () => {
  const base = Buffer.from(sqliteDe('tres_mil_p512.apkg', 'collection.anki2'));
  const corta = base.subarray(0, Math.floor(base.length * 0.6));
  await falla(I.deArchivo(new File([zipGuardado([{ nombre: 'collection.anki2', datos: corta }])], 'corta.apkg')), 'archivo_malo');
});

test('deflate dañado dentro del zip da archivo_malo', async () => {
  const xlsx = leeFix('kahoot_plantilla.xlsx');
  const copia = Buffer.from(xlsx);
  const z = I._pruebas.leeZip(xlsx);
  const e = z.entradas.get('xl/worksheets/sheet1.xml');
  // Se corrompe la mitad del flujo comprimido de esa hoja.
  const ini = e.off + 30 + copia.readUInt16LE(e.off + 26) + copia.readUInt16LE(e.off + 28);
  for (let i = ini + 2; i < ini + Math.min(e.comp, 40); i++) copia[i] ^= 0xa5;
  await falla(I.deArchivo(new File([copia], 'dañado.xlsx')), 'archivo_malo');
});

test('sin DecompressionStream, un zip deflate da navegador_viejo (y el stored sigue leyéndose)', async () => {
  const sin = cargaImportar({ sinDescompresion: true });
  await falla(sin.deArchivo(archivo('dos_columnas.xlsx')), 'navegador_viejo');
  const stored = zipGuardado([{ nombre: 'collection.anki21b', datos: Buffer.from('nada') }]);
  await falla(sin.deArchivo(new File([stored], 'stored.apkg')), 'archivo_malo');
});

test('zip deflate que no es de Anki ni de Excel da archivo_malo', () => {
  const zip = zipGuardado([{ nombre: 'nada.txt', datos: deflateRawSync(Buffer.from('hola')), metodo: 8 }]);
  return falla(I.deArchivo(new File([zip], 'nada.zip')), 'archivo_malo');
});

test('zstd: varios bloques exactos y corte al pasar el tope', { skip: !zlib.zstdCompressSync && 'este Node no comprime zstd' }, async () => {
  const datos = new Uint8Array(3_000_000).map((_, i) => (i * i) >> 7);
  const comp = new Uint8Array(zlib.zstdCompressSync(datos));
  const vuelta = await I._pruebas.descomprimeZstd(comp);
  assert.equal(Buffer.compare(Buffer.from(vuelta), Buffer.from(datos)), 0);
  const bomba = new Uint8Array(zlib.zstdCompressSync(new Uint8Array(20_000_000)));
  await falla(I._pruebas.descomprimeZstd(bomba, 1_000_000), 'archivo_grande');
});

// ---------- Chromium: zstd cargado por script, DOMParser y PDF ----------

let chromium = null;
try {
  chromium = createRequire(import.meta.url)('playwright').chromium;
} catch {
  chromium = null;
}
const SALTAR = chromium ? false : 'playwright no instalado (CI)';

function sirveWeb() {
  const tipos = { '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };
  return createServer((req, res) => {
    const ruta = new URL(req.url, 'http://127.0.0.1').pathname;
    if (ruta === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><html><head><meta charset="utf-8"></head><body>' +
        '<script src="/gizmo.js"></script><script src="/importar.js"></script></body></html>');
      return;
    }
    const seguro = ruta.replace(/\.\.+/g, '');
    try {
      const datos = readFileSync(join(WEB, seguro));
      res.writeHead(200, { 'content-type': tipos[extname(seguro)] || 'application/octet-stream' });
      res.end(datos);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
}

test(
  'Chromium: zstd carga fzstd por script solo cuando hace falta; DOMParser da lo mismo; PDF tipo Gizmo',
  { skip: SALTAR, timeout: 55000 },
  async () => {
    const browser = await chromium.launch();
    const servidor = sirveWeb();
    try {
      // PDF de prueba (Front/Back sueltos) generado por Chromium.
      const pdfHtml = '<!doctype html><html><head><meta charset="utf-8"></head><body style="font-family:Arial">' +
        '<p>Front</p><p>¿Qué es la disnea?</p><p>Back</p><p>Sensación subjetiva de falta de aire.</p>' +
        '<p>Front</p><p>¿Qué es la poliuria?</p><p>Back</p><p>Volumen de orina mayor de lo habitual.</p>' +
        '</body></html>';
      const gen = await browser.newPage();
      await gen.setContent(pdfHtml, { waitUntil: 'load' });
      const pdf = await gen.pdf({ format: 'A4' });
      await gen.close();

      await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
      const { port } = servidor.address();
      const pg = await browser.newPage();
      await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(() => typeof globalThis.ComunidadImportar !== 'undefined');

      assert.equal(await pg.evaluate(() => typeof globalThis.fzstd), 'undefined', 'fzstd no debe cargarse antes');

      const cargar = (bytes, nombre) =>
        pg.evaluate(
          async ([arr, n]) => {
            const f = new File([new Uint8Array(arr)], n);
            return globalThis.ComunidadImportar.deArchivo(f);
          },
          [Array.from(bytes), nombre]
        );

      const rica = await cargar(leeFix('rica_nuevo.apkg'), 'rica_nuevo.apkg');
      assert.equal(await pg.evaluate(() => typeof globalThis.fzstd), 'object', 'fzstd se carga con un script');
      assert.deepEqual(rica.mazos, RICA_MAZOS, 'DOMParser y camino sin DOM dan lo mismo');

      const legacy = await cargar(leeFix('rica_legacy.apkg'), 'rica_legacy.apkg');
      assert.deepEqual(legacy.mazos, RICA_MAZOS);

      const pdfRes = await cargar(new Uint8Array(pdf), 'gizmo.pdf');
      assert.equal(pdfRes.origen, 'pdf');
      assert.deepEqual(pdfRes.mazos[0].tarjetas, [
        { f: '¿Qué es la disnea?', r: 'Sensación subjetiva de falta de aire.' },
        { f: '¿Qué es la poliuria?', r: 'Volumen de orina mayor de lo habitual.' },
      ]);

      const comparacion = await pg.evaluate(() => {
        const H = globalThis.ComunidadImportar._pruebas;
        const casos = [
          '<ul><li>Uno</li><li>Dos</li></ul>',
          'a<sub>2</sub>O <sup>+</sup>',
          '<style>x{}</style>Hola<script>alert(1)</script>',
          '&lt;b&gt; &amp;amp; &#65; &#x42; &ndash; &nbsp;fin',
          'Línea<br>dos<div>tres</div>',
          '<table><tr><td>A</td><td>B</td></tr></table>',
        ];
        return casos.map((c) => [H.htmlATextoDOM(c), H.htmlATextoRegex(c)]);
      });
      for (const [dom, sinDom] of comparacion) assert.equal(dom, sinDom);
    } finally {
      servidor.close();
      await browser.close();
    }
  }
);

test('CSV con opciones en español (letra, número o texto en Correcta) conserva opciones y explicación', async () => {
  const csv = 'Pregunta,Opción A,Opción B,Opción C,Correcta,Explicación\nUno,a1,b1,c1,B,porque b\nDos,a2,b2,,1,\nTres,a3,b3,c3,c3,\n';
  const r = plano(await I.deArchivo(new Blob([csv])));
  assert.deepEqual(r.mazos[0].tarjetas, [
    { f: 'Uno', r: 'b1', opciones: ['a1', 'b1', 'c1'], correcta: 1, porque: 'porque b' },
    { f: 'Dos', r: 'a2', opciones: ['a2', 'b2'], correcta: 0, porque: '' },
    { f: 'Tres', r: 'c3', opciones: ['a3', 'b3', 'c3'], correcta: 2, porque: '' },
  ]);
});
