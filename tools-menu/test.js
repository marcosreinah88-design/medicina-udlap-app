// Pruebas del menú «Más» de la portada: node tools-menu/test.js
// Sirve site/ (ya parcheado con patch_menu.py) en un puerto libre y prueba app.html en 320, 393, 820, 1224 y 1600 px en paralelo.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const SITE = path.join(__dirname, '..', 'site');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };
const ANCHOS = [320, 393, 820, 1224, 1600];
const ITEMS = ['grBtn', 'calcBtn', 'algoBtn', 'guardBtn', 'jugBtn', 'themeBtn', 'langBtn', 'cfgBtn'];
const ENLACES = [['grBtn', '#calificaciones'], ['calcBtn', '#calculadoras'], ['algoBtn', '#algoritmos'],
  ['guardBtn', '#guardia'], ['jugBtn', null], ['cfgBtn', '#ajustes']];  // #jugar abre el juego y limpia el hash (ruta propia)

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

async function probarAncho(navegador, base, ancho) {
  const ctx = await navegador.newContext({ locale: 'es-MX', serviceWorkers: 'block',
    viewport: { width: ancho, height: 800 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errores = [];
  page.on('pageerror', (e) => errores.push(String(e.message)));
  const etiq = (m) => `[${ancho}px] ${m}`;
  const cargar = async () => {
    await page.goto(base + '/app.html', { waitUntil: 'load' });
    await page.waitForSelector('#masBtn', { state: 'attached' });
  };
  const abierto = () => page.locator('#masMenu').isVisible();
  const abrir = async () => {
    await page.click('#masBtn');
    await page.waitForSelector('#masMenu:not([hidden])', { state: 'visible' });
  };
  try {
    await cargar();

    // Fila: solo Calendario, Estudio y Más, dentro de la pantalla y sin encimarse
    const fila = await page.evaluate(() => {
      const row = document.querySelector('.topbtns');
      const vis = [...row.children].filter((e) => getComputedStyle(e).display !== 'none' && e.getClientRects().length);
      return { ids: vis.map((e) => e.id), cajas: vis.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }), vw: innerWidth };
    });
    assert.deepStrictEqual(fila.ids, ['calBtn', 'esBtn', 'masBtn'], etiq('fila visible: ' + fila.ids.join(',')));
    const orden = fila.cajas.slice().sort((a, b) => a.l - b.l);
    orden.forEach((c, i) => {
      assert.ok(c.l >= 0 && c.r <= fila.vw, etiq('la fila se sale de la pantalla'));
      if (i > 0) assert.ok(orden[i - 1].r <= c.l + 0.5, etiq('botones de la fila encimados'));
    });

    // Panel: abre, cabe y muestra los 8 botones con texto
    await abrir();
    const caja = await page.evaluate(() => { const r = document.getElementById('masMenu').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, vw: innerWidth, vh: innerHeight }; });
    assert.ok(caja.l >= 0 && caja.r <= caja.vw && caja.t >= 0 && caja.b <= caja.vh, etiq('el panel se sale de la pantalla'));
    for (const id of ITEMS) {
      const info = await page.evaluate((i) => {
        const el = document.getElementById(i);
        if (!el || !el.getClientRects().length) return null;
        const r = el.getBoundingClientRect();
        const txt = [...el.querySelectorAll('span')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => s.textContent.trim()).join(' ');
        return { txt, l: r.left, r: r.right, inPanel: !!el.closest('#masMenu') };
      }, id);
      assert.ok(info, etiq(`${id} no está visible en el panel`));
      assert.ok(info.inPanel, etiq(`${id} no está dentro del panel`));
      assert.ok(info.txt.length > 0, etiq(`${id} sin texto`));
      assert.ok(info.l >= caja.l - 0.5 && info.r <= caja.r + 0.5, etiq(`${id} se sale del panel`));
    }

    // Enlaces: cada uno lleva a su hash y cierra el menú
    await page.keyboard.press('Escape');
    for (const [id, hash] of ENLACES) {
      await cargar();
      await abrir();
      await page.click('#' + id);
      await page.waitForFunction((h) => (h === null ? !location.hash : location.hash === h), hash, { timeout: 10000 });
      assert.strictEqual(await abierto(), false, etiq(`${id} no cerró el menú`));
    }

    // Tema e idioma no cierran el menú
    await cargar();
    await abrir();
    const tema0 = await page.evaluate(() => document.documentElement.dataset.theme || '');
    await page.click('#themeBtn');
    assert.notStrictEqual(await page.evaluate(() => document.documentElement.dataset.theme || ''), tema0, etiq('el tema no cambió'));
    assert.strictEqual(await abierto(), true, etiq('el tema cerró el menú'));
    await page.click('#langBtn');
    assert.strictEqual(await abierto(), true, etiq('el idioma cerró el menú'));

    // Escape cierra y devuelve el foco al botón
    await cargar();
    await abrir();
    await page.keyboard.press('Escape');
    assert.strictEqual(await abierto(), false, etiq('Escape no cerró el menú'));
    assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.id), 'masBtn', etiq('el foco no volvió a Más'));

    // Con teclado: Enter abre y enfoca el primero
    await cargar();
    await page.focus('#masBtn');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#masMenu:not([hidden])', { state: 'visible' });
    assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.id), 'grBtn', etiq('al abrir con teclado no enfocó el primero'));
    await page.keyboard.press('Escape');

    // Barra fija: no se desborda y su «Más» abre el panel visible bajo el clon
    await cargar();
    await page.evaluate(() => window.scrollTo(0, document.querySelector('header.hero').offsetHeight + 400));
    await page.waitForSelector('#inNav.on', { state: 'attached' });
    // la barra entra con una transición: espera a que el clon quede quieto antes de tocarlo
    await page.waitForFunction(() => new Promise((ok) => {
      const c = document.querySelector('#inNav.on .mas-btn');
      const y0 = c ? c.getBoundingClientRect().bottom : -1;
      setTimeout(() => { const c2 = document.querySelector('#inNav.on .mas-btn'); ok(!!c2 && c2.getBoundingClientRect().bottom === y0 && y0 > 0); }, 350);
    }), null, { timeout: 10000 });
    const nav = await page.evaluate(() => {
      const n = document.getElementById('inNav');
      const c = n.querySelector('.mas-btn');
      const r = c ? c.getBoundingClientRect() : null;
      return { desborda: n.scrollWidth > n.clientWidth + 1, clon: !!(r && r.width > 0), cloneBottom: r && r.bottom, vw: innerWidth };
    });
    assert.strictEqual(nav.desborda, false, etiq('la barra fija se desborda'));
    assert.strictEqual(nav.clon, true, etiq('el «Más» de la barra fija no se ve'));
    await page.click('#inNav .mas-btn');
    await page.waitForSelector('#masMenu:not([hidden])', { state: 'visible' });
    // el panel sigue al clon cada cuadro: espera a que quede pegado (8 px bajo el clon)
    await page.waitForFunction(() => {
      const c = document.querySelector('#inNav.on .mas-btn');
      const m = document.getElementById('masMenu');
      return !!c && Math.abs(m.getBoundingClientRect().top - (c.getBoundingClientRect().bottom + 8)) < 1;
    }, null, { timeout: 3000 }).catch(() => {});
    const bajo = await page.evaluate(() => {
      const r = document.getElementById('masMenu').getBoundingClientRect();
      const c = document.querySelector('#inNav.on .mas-btn').getBoundingClientRect();
      return { top: r.top, cloneBottom: c.bottom, l: r.left, rr: r.right, vw: innerWidth };
    });
    assert.ok(Math.abs(bajo.top - (bajo.cloneBottom + 8)) < 3, etiq('el panel no abrió bajo el clon de la barra: top=' + bajo.top + ' clon=' + bajo.cloneBottom));
    assert.ok(bajo.l >= 0 && bajo.rr <= bajo.vw, etiq('el panel abierto desde la barra se sale'));
    await page.keyboard.press('Escape');

    assert.deepStrictEqual(errores.filter((e) => /mas|menu|topbtns/i.test(e)), [], etiq('errores de JS del menú'));
    return `ok  ${ancho}px: fila de 3, panel con 8 botones, enlaces, tema, Escape, teclado y barra fija`;
  } finally {
    await ctx.close();
  }
}

async function main() {
  const { chromium } = require('playwright');
  const srv = await servir(SITE);
  const base = 'http://127.0.0.1:' + srv.address().port;
  const navegador = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const res = await Promise.all(ANCHOS.map((w) => probarAncho(navegador, base, w)));
    res.forEach((r) => console.log(r));
    console.log(`\nTodo bien: ${ANCHOS.length} anchos, ${ANCHOS.length} pruebas de menú pasaron.`);
  } finally {
    await navegador.close();
    srv.close();
  }
}

main().catch((e) => {
  console.error('\nFALLO:', e && e.message ? e.message : e);
  process.exitCode = 1;
});
