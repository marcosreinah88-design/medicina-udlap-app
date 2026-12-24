// Pruebas de tools-comunidad/web/gizmo.js (node --test).
// La prueba real de PDF necesita playwright; si no está instalado, se salta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import vm from 'node:vm';

const AQUI = dirname(fileURLToPath(import.meta.url));
const WEB = join(AQUI, 'web');
const FUENTE = readFileSync(join(WEB, 'gizmo.js'), 'utf8');

// Carga el script clásico en un contexto aislado y devuelve ComunidadGizmo.
function cargaGizmo() {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(FUENTE, ctx);
  return ctx.ComunidadGizmo;
}
const G = cargaGizmo();
// Los resultados vienen de otro contexto: se normalizan a objetos de este.
const plano = (x) => JSON.parse(JSON.stringify(x));

// Tarjetas médicas ficticias para la prueba de PDF (30 en total).
const CARTAS = [
  ['¿Qué es el signo de Murphy?', 'Dolor a la palpación del hipocondrio derecho durante la inspiración profunda; sugiere colecistitis aguda.'],
  ['¿Cuál es la fórmula del índice de masa corporal?', 'Peso en kilogramos dividido entre la talla en metros al cuadrado (kg/m²).'],
  ['¿Qué significa la letra griega α en los subtipos de receptor?', 'Alfa; por ejemplo, α1 y α2 son subtipos adrenérgicos con efectos distintos.'],
  ['¿Qué representa la flecha → en una vía metabólica?', 'Un paso de conversión de un sustrato en su producto.'],
  ['¿Cuál es el valor normal de la glucosa en ayunas?', 'Menor de 100 mg/dL.'],
  ['¿Qué es la anemia?', 'Disminución de la concentración de hemoglobina o del número de glóbulos rojos por debajo del valor de referencia para la edad y el sexo.'],
  ['¿Qué vitamina se asocia con el escorbuto?', 'Vitamina C (ácido ascórbico).'],
  ['¿Qué hormona baja la glucosa en sangre?', 'Insulina, producida por las células beta de los islotes pancreáticos.'],
  ['¿Qué nervio se afecta en la muñeca caída?', 'Nervio radial.'],
  ['¿Qué es la disnea?', 'Sensación subjetiva de dificultad para respirar.'],
  ['¿Qué signos se buscan en la meningitis?', 'Rigidez de nuca; también los signos de Kernig y de Brudzinski.'],
  ['¿Qué es la taquicardia sinusal?', 'Ritmo sinusal con frecuencia cardiaca mayor de 100 latidos por minuto.'],
  ['¿Cuál es la causa más común de pielonefritis?', 'Escherichia coli.'],
  ['¿Qué mide el índice tobillo-brazo?', 'Relación entre la presión sistólica del tobillo y la del brazo; valores bajos sugieren enfermedad arterial periférica.'],
  ['¿Qué es la hiperpotasemia?', 'Concentración sérica de potasio mayor de 5,0 mEq/L.'],
  ['¿Qué es un hemangioma?', 'Tumor benigno formado por la proliferación de vasos sanguíneos.'],
  ['¿Cuál es el antídoto del paracetamol?', 'N-acetilcisteína.'],
  ['¿Qué es la ictericia?', 'Coloración amarillenta de piel y mucosas por aumento de la bilirrubina.'],
  ['¿Qué signo sugiere irritación peritoneal?', 'Signo de Blumberg: dolor al retirar la mano bruscamente tras presionar el abdomen.'],
  ['¿Qué es la poliuria?', 'Eliminación de un volumen de orina mayor de lo habitual.'],
  ['¿Qué significa FC en una nota clínica?', 'Frecuencia cardiaca.'],
  ['¿Qué arteria suele ocluirse en el infarto de la cara inferior?', 'La coronaria derecha en la mayoría de los casos.'],
  ['¿Qué es la sepsis?', 'Disfunción orgánica potencialmente mortal causada por una respuesta desregulada del huésped a una infección.'],
  ['¿Qué provoca el signo de Trousseau?', 'Hipocalcemia, en el contexto de tetania latente.'],
  ['¿Qué es la hipoxemia?', 'Disminución de la presión parcial de oxígeno en la sangre arterial.'],
  ['¿Qué es la epistaxis?', 'Sangrado por la nariz.'],
  ['¿Qué célula produce la mielina en el sistema nervioso central?', 'Oligodendrocito.'],
  ['¿Qué es la diarrea osmótica?', 'Diarrea causada por solutos no absorbidos que arrastran agua hacia la luz intestinal.'],
  ['¿Qué valor de hemoglobina define anemia en un hombre adulto?', 'Menor de 13 g/dL, según la OMS.'],
  ['¿Qué es la superficie corporal?', 'Cálculo a partir del peso y la talla, expresado en m²; se usa para dosificar algunos fármacos.'],
];
const ETIQUETAS_D = [
  ['Q:', 'A:'],
  ['P:', 'R:'],
  ['Front:', 'Back:'],
  ['Frente:', 'Reverso:'],
  ['Question:', 'Answer:'],
  ['Pregunta:', 'Respuesta:'],
];

// ---------- deTexto ----------

test('deTexto: tabla con tabulador y encabezado', () => {
  const r = plano(G.deTexto('Frente\tReverso\nQué es A\tRespuesta A\nQué es B\tRespuesta B'));
  assert.deepEqual(r.tarjetas, [
    { f: 'Qué es A', r: 'Respuesta A' },
    { f: 'Qué es B', r: 'Respuesta B' },
  ]);
  assert.deepEqual(r.dudosas, []);
});

test('deTexto: bloques separados por línea en blanco (frente y debajo reverso)', () => {
  const r = plano(G.deTexto('¿Qué es X?\nRespuesta X.\n\n¿Qué es Y?\nRespuesta Y\ncon segundo renglón.\n\nSolo una línea'));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es X?', r: 'Respuesta X.' },
    { f: '¿Qué es Y?', r: 'Respuesta Y con segundo renglón.' },
  ]);
  assert.deepEqual(r.dudosas, [{ f: 'Solo una línea', r: '', motivo: 'Falta la respuesta' }]);
});

test('deTexto: numeradas con «1.» y «2)»', () => {
  const r = plano(G.deTexto('1. ¿Uno?\nRespuesta uno\n2) ¿Dos?\nRespuesta dos'));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Uno?', r: 'Respuesta uno' },
    { f: '¿Dos?', r: 'Respuesta dos' },
  ]);
});

test('deTexto: etiquetas Q:/A:, P:/R:, Front/Back, Frente/Reverso, Question/Answer, Pregunta/Respuesta', () => {
  const texto = [
    'Q: ¿A?', 'A: uno',
    'P: ¿B?', 'R: dos',
    'Front: C', 'Back: tres',
    'Frente: D', 'Reverso: cuatro',
    'Question: E', 'Answer: cinco',
    'Pregunta: F', 'Respuesta: seis',
  ].join('\n');
  const r = plano(G.deTexto(texto));
  assert.equal(r.tarjetas.length, 6);
  assert.deepEqual(r.tarjetas[0], { f: '¿A?', r: 'uno' });
  assert.deepEqual(r.tarjetas[5], { f: 'F', r: 'seis' });
  assert.deepEqual(r.dudosas, []);
});

test('deTexto: pregunta sin respuesta con etiquetas va a dudosas', () => {
  const r = plano(G.deTexto('Q: ¿Solo pregunta?\nQ: ¿Otra?\nA: sí'));
  assert.deepEqual(r.tarjetas, [{ f: '¿Otra?', r: 'sí' }]);
  assert.deepEqual(r.dudosas, [{ f: '¿Solo pregunta?', r: '', motivo: 'Falta la respuesta' }]);
});

test('deTexto: elige UN separador, el que parte más renglones (no «: » si hay otro mejor)', () => {
  const r = plano(G.deTexto('Hipoxia - falta de O2\nAnemia - baja Hb\nTos – reflejo\nFiebre - alza térmica'));
  assert.deepEqual(r.tarjetas.map((x) => x.f), ['Hipoxia', 'Anemia', 'Fiebre']);
  assert.deepEqual(r.dudosas, [{ f: 'Tos – reflejo', r: '', motivo: 'Falta la respuesta' }]);
});

test('deTexto: «: » gana si es el que más parte', () => {
  const r = plano(G.deTexto('Anemia: baja Hb\nTos: reflejo\nSin separador'));
  assert.deepEqual(r.tarjetas, [
    { f: 'Anemia', r: 'baja Hb' },
    { f: 'Tos', r: 'reflejo' },
  ]);
  assert.deepEqual(r.dudosas, [{ f: 'Sin separador', r: '', motivo: 'Falta la respuesta' }]);
});

test('deTexto: punto y coma por renglón', () => {
  const r = plano(G.deTexto('Edema; retención de líquidos\nCianosis; color azulado\nMelena; sangre digerida'));
  assert.equal(r.tarjetas.length, 3);
  assert.deepEqual(r.tarjetas[1], { f: 'Cianosis', r: 'color azulado' });
});

test('deTexto: CSV con comillas, comas dentro de campos y saltos de línea', () => {
  const csv = '"Frente","Reverso"\n"Pregunta, con coma","Respuesta ""q"""\n"multi\nlínea","ok"\nsolo';
  const r = plano(G.deTexto(csv));
  assert.deepEqual(r.tarjetas, [
    { f: 'Pregunta, con coma', r: 'Respuesta "q"' },
    { f: 'multi\nlínea', r: 'ok' },
  ]);
  assert.deepEqual(r.dudosas, [{ f: 'solo', r: '', motivo: 'Falta la respuesta' }]);
});

test('deTexto: opción múltiple va a dudosas con motivo', () => {
  const r = plano(G.deTexto('¿Cuál es el antídoto?\tA) Flumazenil B) N-acetilcisteína C) Naloxona'));
  assert.deepEqual(r.tarjetas, []);
  assert.deepEqual(r.dudosas, [
    { f: '¿Cuál es el antídoto?', r: 'A) Flumazenil B) N-acetilcisteína C) Naloxona', motivo: 'Parece de opción múltiple' },
  ]);
});

test('deTexto: quita encabezados y pies repetidos (página, URL, fecha) y une palabras cortadas', () => {
  const texto = [
    'Página 1 de 3', 'https://ejemplo.invalid/mazo', '24/12/2026',
    '¿Qué es la fiebre?\tElevación de la temperatura corporal.',
    'Página 2 de 3', 'https://ejemplo.invalid/mazo', '24/12/2026',
    'Fisiopa-\ntología\tEstudio de la función.',
    'Página 3 de 3', '1/3',
  ].join('\n');
  const r = plano(G.deTexto(texto));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es la fiebre?', r: 'Elevación de la temperatura corporal.' },
    { f: 'Fisiopatología', r: 'Estudio de la función.' },
  ]);
  assert.deepEqual(r.dudosas, []);
});

test('deTexto: conserva acentos, superíndices y símbolos tal cual', () => {
  const r = plano(G.deTexto('Superficie corporal m²\tSe mide en m². α → β ≥ 5'));
  assert.deepEqual(r.tarjetas, [{ f: 'Superficie corporal m²', r: 'Se mide en m². α → β ≥ 5' }]);
});

test('deTexto: tarjeta demasiado larga va a dudosas con motivo', () => {
  const largo = 'palabra '.repeat(300).trim();
  const r = plano(G.deTexto(`Pregunta corta\t${largo}`));
  assert.equal(r.tarjetas.length, 0);
  assert.equal(r.dudosas[0].motivo, 'Muy larga');
  // Pedido: en dudosas va el texto completo, sin recortar (antes se cortaba a 2000).
  assert.equal(r.dudosas[0].r, largo);
  assert.equal(r.dudosas[0].f, 'Pregunta corta');
});

test('deTexto: devuelve todas las tarjetas aunque pasen de 500', () => {
  const texto = Array.from({ length: 620 }, (_, i) => `Pregunta ${i}\tRespuesta ${i}`).join('\n');
  const r = plano(G.deTexto(texto));
  assert.equal(r.tarjetas.length, 620);
  assert.deepEqual(r.tarjetas[619], { f: 'Pregunta 619', r: 'Respuesta 619' });
});

test('deTexto: texto vacío', () => {
  assert.deepEqual(plano(G.deTexto('   ')), { tarjetas: [], dudosas: [] });
  assert.deepEqual(plano(G.deTexto(null)), { tarjetas: [], dudosas: [] });
});

// ---------- deRenglones ----------

// Crea items con la forma {x,y,ancho,alto,t}; cada línea es [y, texto, x?].
function renglones(lineas, altoPagina = 842) {
  const pag = lineas.map(([y, t, x = 57]) => ({ x, y, ancho: t.length * 5, alto: 12, t }));
  pag.altoPagina = altoPagina;
  return pag;
}

test('deRenglones: quita encabezado repetido y «Página N de M», y une tarjeta que cruza de página', () => {
  const p1 = renglones([
    [20, 'Mazo de prueba'],
    [700, '¿Qué es la fiebre?'],
    [716, 'Elevación de la temperatura'],
    [732, 'corporal por encima de lo normal, y'],
    [748, 'Hoja llena hasta el final del pie, y'],
    [800, 'Página 1 de 2'],
  ]);
  const p2 = renglones([
    [20, 'Mazo de prueba'],
    [70, 'sigue aquí el cuerpo de la respuesta.'],
    [116, '¿Cuál es el siguiente?'],
    [132, 'Otra respuesta.'],
    [800, 'Página 2 de 2'],
  ]);
  const r = plano(G.deRenglones([p1, p2]));
  assert.deepEqual(r.tarjetas[0], {
    f: '¿Qué es la fiebre?',
    r: 'Elevación de la temperatura corporal por encima de lo normal, y Hoja llena hasta el final del pie, y sigue aquí el cuerpo de la respuesta.',
  });
  assert.deepEqual(r.tarjetas[1], { f: '¿Cuál es el siguiente?', r: 'Otra respuesta.' });
  assert.equal(r.tarjetas.length, 2);
  assert.deepEqual(r.dudosas, []);
});

test('deRenglones: tabla de dos columnas con celdas de varios renglones', () => {
  const p1 = renglones([
    [60, 'Frente', 57], [60, 'Reverso', 330],
    [90, 'Pregunta uno', 57], [90, 'Respuesta uno', 330],
    [106, 'con segundo renglón', 57], [106, 'de respuesta', 330],
    [122, 'continúa', 57],
    [190, 'Pregunta dos', 57], [190, 'Respuesta dos', 330],
    [220, 'Pregunta tres', 57], [220, 'Respuesta tres', 330],
  ]);
  const r = plano(G.deRenglones([p1]));
  assert.deepEqual(r.tarjetas, [
    { f: 'Pregunta uno con segundo renglón continúa', r: 'Respuesta uno de respuesta' },
    { f: 'Pregunta dos', r: 'Respuesta dos' },
    { f: 'Pregunta tres', r: 'Respuesta tres' },
  ]);
});

test('deRenglones: sin texto devuelve vacío', () => {
  assert.deepEqual(plano(G.deRenglones([])), { tarjetas: [], dudosas: [] });
  assert.deepEqual(plano(G.deRenglones([[]])), { tarjetas: [], dudosas: [] });
});

// ---------- dePDF (real, con playwright) ----------

let chromium = null;
try {
  chromium = createRequire(import.meta.url)('playwright').chromium;
} catch {
  chromium = null;
}
const SALTAR = chromium ? false : 'playwright no instalado (CI)';

function html(cuerpo) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body { font-family: Arial, sans-serif; font-size: 15px; line-height: 1.5; color: #000; }
    .t { margin-bottom: 16px; break-inside: avoid; page-break-inside: avoid; }
    .f { margin-bottom: 4px; }
    p { margin: 0 0 4px; }
    table { width: 100%; border-collapse: collapse; }
    td, th { border: 1px solid #888; padding: 10px; vertical-align: top; text-align: left; width: 50%; }
    tr { break-inside: avoid; page-break-inside: avoid; }
  </style></head><body>${cuerpo}</body></html>`;
}

function formatos() {
  const a = html(
    '<table><tr><th>Frente</th><th>Reverso</th></tr>' +
      CARTAS.map(([f, r]) => `<tr><td>${f}</td><td>${r}</td></tr>`).join('') +
      '</table>'
  );
  const b = html(CARTAS.map(([f, r]) => `<div class="t"><div class="f"><b>${f}</b></div><div>${r}</div></div>`).join(''));
  const c = html(
    CARTAS.map(([f, r], i) => {
      const num = i < 15 ? `${i + 1}.` : `${i + 1})`;
      return `<p><b>${num}</b> ${f}</p><p>${r}</p><p>&nbsp;</p>`;
    }).join('')
  );
  const d = html(
    CARTAS.map(([f, r], i) => {
      const [q, a2] = ETIQUETAS_D[i % ETIQUETAS_D.length];
      return `<p><b>${q}</b> ${f}</p><p><b>${a2}</b> ${r}</p><p>&nbsp;</p>`;
    }).join('')
  );
  return { a, b, c, d };
}

const PIE = '<div style="font-size:8px;width:100%;text-align:center">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>';
const CABECERA = '<div style="font-size:8px;width:100%;text-align:center">Mazo de prueba · 24/12/2026 · https://ejemplo.invalid/mazo</div>';

function sirveWeb() {
  const tipos = { '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };
  return createServer((req, res) => {
    const ruta = new URL(req.url, 'http://127.0.0.1').pathname;
    if (ruta === '/' || ruta === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><html><head><meta charset="utf-8"></head><body><script src="/gizmo.js"></script></body></html>');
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
  'dePDF: formatos a, b, c y d generados por Chromium salen con las 30 tarjetas exactas',
  { skip: SALTAR, timeout: 55000 },
  async () => {
    const browser = await chromium.launch();
    const servidor = sirveWeb();
    try {
      const pdfs = {};
      const gen = await browser.newPage();
      for (const [nombre, cuerpo] of Object.entries(formatos())) {
        await gen.setContent(cuerpo, { waitUntil: 'load' });
        pdfs[nombre] = await gen.pdf({
          format: 'A4',
          margin: { top: '2.5cm', bottom: '2.5cm', left: '2cm', right: '2cm' },
          displayHeaderFooter: true,
          headerTemplate: CABECERA,
          footerTemplate: PIE,
        });
      }
      await gen.close();

      await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
      const { port } = servidor.address();
      const pg = await browser.newPage();
      await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(() => typeof globalThis.ComunidadGizmo !== 'undefined');

      for (const nombre of ['a', 'b', 'c', 'd']) {
        const bytes = Array.from(pdfs[nombre]);
        const res = await pg.evaluate(async (arr) => {
          const buf = new Uint8Array(arr).buffer;
          return globalThis.ComunidadGizmo.dePDF(buf);
        }, bytes);
        assert.equal(res.dudosas.length, 0, `formato ${nombre}: dudosas ${JSON.stringify(res.dudosas.slice(0, 3))}`);
        assert.equal(res.tarjetas.length, 30, `formato ${nombre}: ${res.tarjetas.length} tarjetas`);
        assert.deepEqual(
          res.tarjetas.map((t) => t.f),
          CARTAS.map(([f]) => f),
          `formato ${nombre}: frentes`
        );
        assert.deepEqual(
          res.tarjetas.map((t) => t.r),
          CARTAS.map(([, r]) => r),
          `formato ${nombre}: reversos`
        );
      }
    } finally {
      servidor.close();
      await browser.close();
    }
  }
);

test('dePDF: rechaza lo que no es PDF y lo grande con clave', async () => {
  // Sin navegador: solo validaciones previas a la carga de pdf.js.
  const cadena = new TextEncoder().encode('esto no es un pdf');
  await assert.rejects(G.dePDF(cadena.buffer), (e) => e.clave === 'pdf_malo');
  const grande = new ArrayBuffer(20 * 1024 * 1024 + 1);
  await assert.rejects(G.dePDF(grande), (e) => e.clave === 'pdf_grande');
});

// ---------- Etiquetas «Front» / «Back» sueltas (Gizmo y equivalentes en español) ----------

test('deTexto: Front/Back sueltos; «back» dentro de una frase no se parte; varios párrafos', () => {
  const texto = [
    'Front', '¿Qué es el dolor de espalda?', 'Back',
    'Suele ser mecánico (back pain, en inglés).', 'Mejora con reposo relativo.', '',
    'Front', '¿Otra?', 'Back', 'Respuesta dos.',
  ].join('\n');
  const r = plano(G.deTexto(texto));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es el dolor de espalda?', r: 'Suele ser mecánico (back pain, en inglés). Mejora con reposo relativo.' },
    { f: '¿Otra?', r: 'Respuesta dos.' },
  ]);
  assert.deepEqual(r.dudosas, []);
});

test('deTexto: Frente/Reverso, Anverso/Reverso y Término/Definición sueltos', () => {
  const a = plano(G.deTexto('Frente\n¿Uno?\nReverso\nUno\n\nFrente\n¿Dos?\nReverso\nDos'));
  assert.deepEqual(a.tarjetas, [{ f: '¿Uno?', r: 'Uno' }, { f: '¿Dos?', r: 'Dos' }]);
  const b = plano(G.deTexto('Anverso\nA\nReverso\nB\nAnverso\nC\nReverso\nD'));
  assert.deepEqual(b.tarjetas, [{ f: 'A', r: 'B' }, { f: 'C', r: 'D' }]);
  const c = plano(G.deTexto('Término\nHipoxia\nDefinición\nFalta de oxígeno en tejidos\nTérmino\nAnemia\nDefinición\nBaja hemoglobina'));
  assert.deepEqual(c.tarjetas, [
    { f: 'Hipoxia', r: 'Falta de oxígeno en tejidos' },
    { f: 'Anemia', r: 'Baja hemoglobina' },
  ]);
  assert.deepEqual(c.dudosas, []);
});

test('deTexto: encabezado «Front<tab>Back» con etiquetas por tarjeta en columnas', () => {
  const r = plano(G.deTexto('Front\tBack\n¿Q1?\tA1\nsigue\tAquí\nFront\tBack\n¿Q2?\tA2'));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Q1? sigue', r: 'A1 Aquí' },
    { f: '¿Q2?', r: 'A2' },
  ]);
});

test('deTexto: tarjeta con etiqueta de frente pero sin reverso va a dudosas', () => {
  const r = plano(G.deTexto('Front\n¿Sola?\nFront\n¿Con par?\nBack\nSí.'));
  assert.deepEqual(r.tarjetas, [{ f: '¿Con par?', r: 'Sí.' }]);
  assert.deepEqual(r.dudosas, [{ f: '¿Sola?', r: '', motivo: 'Falta la respuesta' }]);
});

// Renglones con posición: [y, texto, x] → items como los da pdf.js.
function item(y, t, x, alto = 12) {
  return { x, y, ancho: t.length * 5, alto, t };
}

test('deRenglones: Front/Back sueltos con la tarjeta cortada entre páginas', () => {
  const p1 = [item(20, 'Mazo de prueba', 57), item(60, 'Front', 57), item(80, '¿Qué es la fiebre?', 57), item(100, 'Back', 57), item(120, 'Elevación de la temperatura', 57), item(136, 'corporal por encima de lo normal, y', 57), item(800, 'Página 1 de 2', 57)];
  const p2 = [item(20, 'Mazo de prueba', 57), item(80, 'hasta 38 °C; sin excepción.', 57), item(96, 'Front', 57), item(116, '¿Cuál sigue?', 57), item(132, 'Back', 57), item(152, 'Otra respuesta.', 57), item(800, 'Página 2 de 2', 57)];
  const r = plano(G.deRenglones([p1, p2]));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es la fiebre?', r: 'Elevación de la temperatura corporal por encima de lo normal, y hasta 38 °C; sin excepción.' },
    { f: '¿Cuál sigue?', r: 'Otra respuesta.' },
  ]);
  assert.deepEqual(r.dudosas, []);
});

test('deRenglones: Front y Back lado a lado (dos columnas) con texto debajo de cada una', () => {
  const p1 = [
    item(60, 'Front', 57), item(60, 'Back', 330),
    item(80, '¿Qué es el signo de Murphy?', 57), item(80, 'Dolor en el hipocondrio derecho', 330),
    item(96, 'al hacer inspiración profunda.', 57), item(96, 'Sugiere colecistitis.', 330),
    item(160, 'Front', 57), item(160, 'Back', 330),
    item(180, '¿Qué es la disnea?', 57), item(180, 'Sensación subjetiva de falta de aire.', 330),
  ];
  const r = plano(G.deRenglones([p1]));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es el signo de Murphy? al hacer inspiración profunda.', r: 'Dolor en el hipocondrio derecho Sugiere colecistitis.' },
    { f: '¿Qué es la disnea?', r: 'Sensación subjetiva de falta de aire.' },
  ]);
});

test('deRenglones: etiqueta a la izquierda y texto a su derecha (mismo renglón)', () => {
  const p1 = [
    item(60, 'Front', 57), item(60, '¿Qué es la anemia?', 150),
    item(76, 'Baja hemoglobina.', 150),
    item(100, 'Back', 57), item(100, 'Disminución de glóbulos rojos.', 150),
    item(116, 'Según el criterio de referencia.', 150),
    item(140, 'Front', 57), item(140, '¿Qué es la disnea?', 150),
    item(156, 'Back', 57), item(156, 'Falta de aire.', 150),
  ];
  const r = plano(G.deRenglones([p1]));
  assert.deepEqual(r.tarjetas, [
    { f: '¿Qué es la anemia? Baja hemoglobina.', r: 'Disminución de glóbulos rojos. Según el criterio de referencia.' },
    { f: '¿Qué es la disnea?', r: 'Falta de aire.' },
  ]);
});

// 48 tarjetas ficticias para el PDF tipo Gizmo (30 más 18 de repaso); una con «back» dentro de una frase.
const GIZMO48 = [
  ...CARTAS,
  ...CARTAS.slice(0, 18).map(([f, r]) => [`${f} (repaso)`, r]),
];
GIZMO48[7] = ['¿Cómo se llama el dolor de espalda en inglés?', 'Se le llama back pain; suele ser de origen mecánico.'];

// Parte el reverso en dos párrafos (en el espacio más cercano a la mitad).
function enDosParrafos(t) {
  const m = t.indexOf(' ', Math.floor(t.length / 2));
  if (m < 0) return `<p>${t}</p>`;
  return `<p>${t.slice(0, m)}</p><p>${t.slice(m + 1)}</p>`;
}

// Tres diseños: S (Front y Back solos en su renglón), C (columnas lado a lado), L (etiqueta a la izquierda).
function gizmoHtml(diseño) {
  const bloques = GIZMO48.map(([f, r], i) => {
    const espacio = `<div style="height:${150 + ((i * 97) % 5) * 120}px"></div>`;
    if (diseño === 'S') {
      return `<div class="g"><p>Front</p><p>${f}</p><p>Back</p>${enDosParrafos(r)}</div>${espacio}`;
    }
    if (diseño === 'C') {
      return `<table class="gc"><tr><td>Front</td><td>Back</td></tr><tr><td>${f}</td><td>${r}</td></tr></table>${espacio}`;
    }
    return `<table class="gl"><tr><td class="lab">Front</td><td>${f}</td></tr><tr><td class="lab">Back</td><td>${r}</td></tr></table>${espacio}`;
  });
  return html(
    bloques.join('') +
      '<style>.g{margin-bottom:6px} .gc td{font-weight:normal} .gl .lab{width:70px;font-weight:bold}</style>'
  );
}

test(
  'dePDF: Gizmo con Front/Back sueltos en tres diseños (S, C, L), 48 tarjetas en varias páginas',
  { skip: SALTAR, timeout: 55000 },
  async () => {
    const browser = await chromium.launch();
    const servidor = sirveWeb();
    try {
      const gen = await browser.newPage();
      const pdfs = {};
      for (const d of ['S', 'C', 'L']) {
        await gen.setContent(gizmoHtml(d), { waitUntil: 'load' });
        pdfs[d] = await gen.pdf({
          format: 'A4',
          margin: { top: '2.5cm', bottom: '2.5cm', left: '2cm', right: '2cm' },
          displayHeaderFooter: true,
          headerTemplate: CABECERA,
          footerTemplate: PIE,
        });
      }
      await gen.close();

      await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
      const { port } = servidor.address();
      const pg = await browser.newPage();
      await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(() => typeof globalThis.ComunidadGizmo !== 'undefined');

      for (const d of ['S', 'C', 'L']) {
        // Cuántas páginas tiene de verdad (para que haya tarjetas cortadas entre hojas).
        const paginas = (Buffer.from(pdfs[d]).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        assert.ok(paginas >= 20, `diseño ${d}: solo ${paginas} páginas`);
        const res = await pg.evaluate(async (arr) => {
          return globalThis.ComunidadGizmo.dePDF(new Uint8Array(arr).buffer);
        }, Array.from(pdfs[d]));
        assert.deepEqual(res.dudosas, [], `diseño ${d}: dudosas ${JSON.stringify(res.dudosas.slice(0, 3))}`);
        assert.equal(res.tarjetas.length, 48, `diseño ${d}: ${res.tarjetas.length} tarjetas`);
        assert.deepEqual(res.tarjetas.map((t) => t.f), GIZMO48.map(([f]) => f), `diseño ${d}: frentes`);
        assert.deepEqual(res.tarjetas.map((t) => t.r.replace(/\s+/g, ' ')), GIZMO48.map(([, r]) => r), `diseño ${d}: reversos`);
      }
    } finally {
      servidor.close();
      await browser.close();
    }
  }
);

test('deRenglones: «Front» y frentes que solo cambian de número arriba de cada página no son encabezado', () => {
  const pag = (n) => [
    { x: 40, y: 20, ancho: 30, alto: 10, t: 'Front' }, { x: 40, y: 34, ancho: 200, alto: 10, t: `¿Qué valora la escala ${n}?` },
    { x: 40, y: 60, ancho: 30, alto: 10, t: 'Back' }, { x: 40, y: 74, ancho: 60, alto: 10, t: n === 2 ? '1/2' : `Respuesta ${n}` },
    { x: 40, y: 790, ancho: 30, alto: 10, t: `${n}/4` },
  ];
  const paginas = [1, 2, 3, 4].map(pag);
  const r = G.deRenglones(paginas);
  assert.deepEqual(JSON.parse(JSON.stringify(r)), {
    tarjetas: [1, 2, 3, 4].map((n) => ({ f: `¿Qué valora la escala ${n}?`, r: n === 2 ? '1/2' : `Respuesta ${n}` })), dudosas: [] });
});

// La hoja que imprime Gizmo (medida el 24 dic 2026 en dos mazos públicos de app.gizmo.ai): título a la derecha en
// cada página, recuadros con «Front» y «Back», las palabras que tapa al final del reverso, y recuadros sin
// etiquetas con sus frases para completar. Aquí el contenido es propio.
const FRASES = [
  'La triada de Charcot incluye fiebre, ictericia y dolor en el hipocondrio derecho, y orienta a una colangitis aguda que hay que drenar',
  'El signo de Murphy orienta a colecistitis',
  'Vesícula biliar',
  'El potasio normal va de 3.5 a 5.0 mEq/L',
];
const PASOS = [
  ['Pasos para leer un electrocardiograma', '1. Revisa la calibración y la frecuencia\n2. Busca una onda P antes de cada QRS, porque así se reconoce el ritmo sinusal en casi todos los trazos\n3. Mide PR, QRS y QT', 'QRS\nonda P'],
  ['Causas de ictericia', '- Hemólisis\n- Hepatitis\n- Obstrucción', 'Hepatitis'],
];
function hojaGizmo() {
  const lado = (l, t) => `<div class="side"><div class="side-label">${l}</div><div class="side-text">${t.replace(/\n/g, '<br>')}</div></div>`;
  const cajas = [];
  for (let v = 0; v < 6; v++) {
    for (const [f, r, claves] of PASOS) cajas.push(`${lado('Front', `${f} ${v}`)}<hr>${lado('Back', `${r}\n\n${claves}`)}`);
    for (const x of FRASES) cajas.push(`<div class="side"><div class="side-text">${x}${v ? `, serie ${v}` : ''}</div></div>`);
  }
  return `<style>*{box-sizing:border-box}html,body{margin:0;font:12pt/1.45 sans-serif}table{width:100%;border-collapse:collapse}thead{display:table-header-group}
    .cab{display:flex;justify-content:space-between;padding:0 0 10px;margin:0 0 8px;border-bottom:1px solid #ccc}.tit{font-size:11pt;font-weight:600}
    .card{break-inside:avoid;border:1px solid #ccc;border-radius:8px;padding:14px 16px;margin:0 0 14px}.side-label{font-size:9pt;font-weight:700;margin-bottom:4px}
    .side-text{white-space:pre-wrap;overflow-wrap:anywhere}hr{border:0;border-top:1px dashed #ccc;margin:12px 0}</style>
    <table><thead><tr><th><div class="cab"><i></i><div class="tit">Mazo de prueba</div></div></th></tr></thead>
    <tbody>${cajas.map((c) => `<tr><td><article class="card">${c}</article></td></tr>`).join('')}</tbody></table>`;
}

test('dePDF: hoja real de Gizmo, con frases sin etiquetas y palabras tapadas al final', { skip: SALTAR, timeout: 55000 }, async () => {
  const browser = await chromium.launch();
  const servidor = sirveWeb();
  try {
    const gen = await browser.newPage();
    await gen.setContent(hojaGizmo(), { waitUntil: 'load' });
    const pdf = await gen.pdf({ format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
    await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
    const pg = await browser.newPage();
    await pg.goto(`http://127.0.0.1:${servidor.address().port}/`);
    await pg.waitForFunction(() => typeof globalThis.ComunidadGizmo !== 'undefined');
    const res = await pg.evaluate((arr) => globalThis.ComunidadGizmo.dePDF(new Uint8Array(arr).buffer), Array.from(pdf));
    const tarjetas = [];
    const frases = [];
    for (let v = 0; v < 6; v++) {
      for (const [f, r] of PASOS) tarjetas.push({ f: `${f} ${v}`, r });
      for (const x of FRASES) frases.push(`${x}${v ? `, serie ${v}` : ''}`);
    }
    assert.deepEqual(res.tarjetas, tarjetas);
    assert.deepEqual(res.dudosas.filter((d) => !d.frase), []);
    assert.deepEqual(res.dudosas.map((d) => d.f), frases);
  } finally {
    servidor.close();
    await browser.close();
  }
});

test('tapa: deja la puntuación fuera y sugiere cifras, siglas o la palabra con más peso', () => {
  assert.deepEqual(plano(G.tapa('La causa es (Escherichia), casi siempre.', 3)), { f: 'La causa es (_____), casi siempre.', r: 'Escherichia' });
  const sugerida = (x) => G.tapa(x, G.tapaSugerida(x)).r;
  assert.equal(sugerida('El signo de Murphy orienta a colecistitis'), 'colecistitis');
  assert.equal(sugerida('La TSH baja orienta a hipertiroidismo primario'), 'TSH');
  assert.equal(G.tapaSugerida('es de la'), -1);
});
