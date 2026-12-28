// Pruebas del motor i18n: node tools-i18n/test.js
// 1) Funciones puras (sin navegador). 2) Navegador (Playwright ya instalado) sobre una copia en /tmp de site/.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const M = require('./i18n.src.js');
const t = M.t;

let pasadas = 0;
function prueba(nombre, fn) {
  fn();
  pasadas++;
  console.log('ok  ' + nombre);
}

// ---------- Pruebas puras ----------
prueba('exacto', () => {
  assert.strictEqual(t('Calendario', { 'Calendario': 'Calendar' }), 'Calendar');
});

prueba('plantilla con dos números', () => {
  const d = { 'Semana {0} de {1}': 'Week {0} of {1}' };
  assert.strictEqual(t('Semana 3 de 12', d), 'Week 3 of 12');
  assert.strictEqual(t('Semana 7.5 de 12,0', d), 'Week 7.5 of 12,0');
});

prueba('ordinales: 1º, 2º semestre, 13, 22', () => {
  assert.strictEqual(t('1º', { '1º': '1st' }), '1st');
  assert.strictEqual(t('2º semestre', { '{0}º semestre': '{0}th semester' }), '2nd semester');
  assert.strictEqual(t('13º', { '{0}º': '{0}th' }), '13th');
  assert.strictEqual(t('22º', { '{0}º': '{0}th' }), '22nd');
  assert.strictEqual(t('11º', { '{0}º': '{0}th' }), '11th');
  assert.strictEqual(M.ordinales('21st 3rd 12th 101th'), '21st 3rd 12th 101st');
});

prueba('fechas: sábado 13 de diciembre y lun 15 dic', () => {
  assert.strictEqual(t('sábado 13 de diciembre', {}), 'Saturday December 13');
  assert.strictEqual(t('lun 15 dic', {}), 'Mon Dec 15');
  assert.strictEqual(t('13 de diciembre (de 2026)', {}), 'December 13, 2026');
  // «mar» después de número es mes; «mar» seguido de número es martes
  assert.strictEqual(t('15 mar 2026', {}), 'Mar 15, 2026');
  assert.strictEqual(t('mar 15 dic', {}), 'Tue Dec 15');
});

prueba('separadores «·» y «:» con ambos lados en el diccionario', () => {
  const d = { 'Calendario': 'Calendar', 'Hoy': 'Today' };
  assert.strictEqual(t('Calendario · Hoy', d), 'Calendar · Today');
  assert.strictEqual(t('Hoy: Calendario', d), 'Today: Calendar');
});

prueba('conserva espacios de inicio y fin', () => {
  assert.strictEqual(t('  Calendario  ', { 'Calendario': 'Calendar' }), '  Calendar  ');
  assert.strictEqual(t('\n Hoy\t', { 'Hoy': 'Today' }), '\n Today\t');
});

prueba('texto sin traducción regresa igual (incluidos sus espacios)', () => {
  assert.strictEqual(t('Texto sin traducir', {}), 'Texto sin traducir');
  assert.strictEqual(t('  Texto   sin  traducir ', {}), '  Texto   sin  traducir ');
  assert.strictEqual(t('constructor', {}), 'constructor');
  assert.strictEqual(t('2º semestre', {}), '2º semestre');
  assert.strictEqual(t('', {}), '');
});

// ---------- Prueba de navegador ----------
const SITE_REAL = path.join(__dirname, '..', 'site');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };

function servir(dir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const ruta = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(dir, ruta === '/' ? 'index.html' : ruta);
      if (!f.startsWith(dir + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

async function pruebaNavegador() {
  const { chromium } = require('playwright');
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-prueba-'));
  // Copia del site (nunca se toca site/); el diccionario sale del ejemplo.tsv con build.py
  execFileSync('cp', ['-r', SITE_REAL + path.sep + '.', copia]);
  execFileSync('python3', [path.join(__dirname, 'build.py'), path.join(__dirname, 'ejemplo.tsv')],
    { env: Object.assign({}, process.env, { SITE: copia }), stdio: 'pipe' });
  execFileSync('python3', [path.join(__dirname, 'patch_i18n.py'), path.join(copia, 'index.html'), path.join(copia, 'app.html')], { stdio: 'pipe' });

  const srv = await servir(copia);
  const base = 'http://127.0.0.1:' + srv.address().port;
  const navegador = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const ctx = await navegador.newContext({ locale: 'es-MX', serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(String(e.message)));
    // #langBtn vive dentro del menú «Más» (tools-menu): ábrelo si está cerrado
    const abrirMenu = async () => {
      if (!(await page.locator('#masMenu').isVisible())) await page.click('#masBtn');
    };
    await page.goto(base + '/index.html', { waitUntil: 'load' });
    await page.waitForSelector('#langBtn', { state: 'attached', timeout: 15000 });
    assert.strictEqual(await page.locator('#langBtn').count(), 1, 'debe existir #langBtn');

    const textoCal = () => page.evaluate(() => {
      const s = document.querySelector('#calBtn span');
      return s ? s.textContent.trim() : null;
    });
    assert.strictEqual(await textoCal(), 'Calendario', 'texto inicial en español');

    await abrirMenu();
    await page.click('#langBtn');
    await page.waitForFunction(() => {
      const s = document.querySelector('#calBtn span');
      return s && s.textContent.trim() === 'Calendar';
    }, null, { timeout: 10000 });
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'en');
    console.log('ok  navegador: al cambiar a EN «Calendario» → «Calendar»');

    await abrirMenu();
    await page.click('#langBtn');
    await page.waitForFunction(() => {
      const s = document.querySelector('#calBtn span');
      return s && s.textContent.trim() === 'Calendario';
    }, null, { timeout: 10000 });
    console.log('ok  navegador: al volver a ES regresa «Calendario»');

    await abrirMenu();
    await page.click('#langBtn');
    await page.waitForFunction(() => {
      const s = document.querySelector('#calBtn span');
      return s && s.textContent.trim() === 'Calendar';
    }, null, { timeout: 10000 });
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#langBtn', { state: 'attached', timeout: 15000 });
    await page.waitForFunction(() => {
      const s = document.querySelector('#calBtn span');
      return s && s.textContent.trim() === 'Calendar';
    }, null, { timeout: 10000 });
    console.log('ok  navegador: la elección persiste al recargar');

    assert.deepStrictEqual(errores.filter((e) => /i18n/i.test(e)), [], 'sin errores de i18n en la página');
    pasadas += 3;
  } finally {
    await navegador.close();
    srv.close();
    fs.rmSync(copia, { recursive: true, force: true });
  }
}

pruebaNavegador()
  .then(() => {
    console.log(`\nTodo bien: ${pasadas} pruebas pasaron.`);
  })
  .catch((e) => {
    console.error('\nFALLO:', e && e.message ? e.message : e);
    process.exitCode = 1;
  });
