/* El archivo de «Descargar tarjetas», con tarjetas inventadas y un mazo cifrado de mentira. node tools-llevar/test-tarjetas.js
   Con APPMED=<ruta de simuladores-medicina> revisa además que grupos.js lo lea igual. */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), test = require('node:test'), ok = require('node:assert/strict'), { webcrypto: C } = require('crypto');
const te = new TextEncoder(), CLAVE = 'clave-de-prueba';
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
async function cifra(o) {
  const ikm = await C.subtle.importKey('raw', te.encode(CLAVE), 'HKDF', false, ['deriveKey']), k = await C.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('medicina-udlap/anking/v1'), info: te.encode('mazo') }, ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const iv = C.getRandomValues(new Uint8Array(12)); return Buffer.concat([iv, Buffer.from(await C.subtle.encrypt({ name: 'AES-GCM', iv }, k, zlib.gzipSync(JSON.stringify(o))))]).toString('base64');
}
async function app(clave) {
  const A = { 'anki/anking/index.json': '[{"id":"cardiologia","n":"Cardiología","c":2}]', 'anki/anking/steps.json': '{"cardiologia":"13"}', 'anki/leal/index.json': '[{"id":"pediatria","n":"Pediatría","c":1}]',
    'anki/anking/cardiologia.txt': await cifra({ c: [['', 'f1', 'r1'], ['', 'f2', 'r2']] }), 'anki/leal/pediatria.txt': await cifra({ c: [['Vacunas', 'f3', 'r3']] }) };
  const estado = { 'anking-cardiologia': { [hash('f1|r1')]: { q: 1, i: 4 } }, repaso: { x9: { id: 'x9', q: 1, i: 7 }, x8: { nw: 1 } } }, st = (id) => ({ get: (k) => (estado[id] || {})[k] });
  const w = { SRS: { hash, deckStore: st }, crypto: C, localStorage: { getItem: () => clave }, TextEncoder, Blob, Response, CompressionStream, DecompressionStream, atob, setTimeout, fetch: async (u) => new Response(A[u]) };
  w.Estudio = { ready: async () => 1, decks: () => [{ id: 'm:hematologia', name: 'Hematología', sem: 4, total: 2, cards: () => [{ k: 'x9', st: st('repaso'), f: 'g1', b: 's1', t: 'Tema' }, { k: 'x8', st: st('repaso'), f: 'g2', b: 's2', t: '' }] }] };
  w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(__dirname, 'tarjetas.src.js'), 'utf8'), w); return w.LlevarTarjetas;
}
const lee = async (b) => JSON.parse(zlib.gunzipSync(Buffer.from(await b.arrayBuffer())));
test('tres grupos aparte, con temas, Steps y avance', async () => {
  const L = await app(CLAVE), gs = await L.indice(); ok.deepEqual([...gs.map((g) => g.nombre)], ['Mis materias', 'AnKing', 'Dr. Leal']);
  const r = await L.arma(gs, new Set(['materias/hematologia', 'anking/cardiologia', 'leal/pediatria']), true, () => { }), j = await lee(r.blob); ok.equal(r.nombre, 'Mis tarjetas.tarjetas');
  ok.deepEqual(j.grupos, [
    { id: 'materias', nombre: 'Mis materias', mazos: [{ id: 'hematologia', n: 'Hematología', p: '4º semestre', c: [['Tema', 'g1', 's1'], ['', 'g2', 's2']], a: { [hash('g1|s1')]: { q: 1, i: 7 } } }] },
    { id: 'anking', nombre: 'AnKing', mazos: [{ id: 'cardiologia', n: 'Cardiología', c: [['', 'f1', 'r1'], ['', 'f2', 'r2']], pasos: '13', a: { [hash('f1|r1')]: { q: 1, i: 4 } } }] },
    { id: 'leal', nombre: 'Dr. Leal', mazos: [{ id: 'pediatria', n: 'Pediatría', c: [['Vacunas', 'f3', 'r3']] }] }]);
  if (process.env.APPMED) {
    const w = { indexedDB: { open: () => ({}) }, Blob, Response, DecompressionStream, console }; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(process.env.APPMED, 'grupos.js'), 'utf8'), w);
    const l = await w.Grupos.leer(r.blob); ok.deepEqual([...l.map((g) => `${g.nombre} ${g.N} ${g.A} ${g.mazos[0].id}`)], ['Mis materias 2 1 materias-hematologia', 'AnKing 2 1 anking-cardiologia', 'Dr. Leal 1 0 leal-pediatria']);
  }
});
test('solo lo elegido, y sin avance si no se quiere', async () => {
  const L = await app(CLAVE), r = await L.arma(await L.indice(), new Set(['anking/cardiologia']), false, () => { }), j = await lee(r.blob); ok.equal(r.nombre, 'Tarjetas de Cardiología.tarjetas'); ok.equal(j.grupos.length, 1); ok.ok(!('a' in j.grupos[0].mazos[0]));
});
test('con otra clave no se abre, y la clave nunca va en el archivo', async () => {
  const M = await app('otra'); await ok.rejects(M.arma(await M.indice(), new Set(['leal/pediatria']), true, () => { }), (e) => e.mala);
  const L = await app(CLAVE), r = await L.arma(await L.indice(), new Set(['leal/pediatria']), true, () => { }); ok.ok(!JSON.stringify(await lee(r.blob)).includes(CLAVE));
});
