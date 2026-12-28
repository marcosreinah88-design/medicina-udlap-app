// Junta los textos de la INTERFAZ del hub (no el contenido de guías) para traducirlos.
// Uso: node tools-i18n/extraer.js [salida.json]   (levanta un servidor local sobre site/)
// 1) estáticos: literales de los scripts del hub (index.html, estudio.js, repaso.js…, calculadoras.js)
// 2) en vivo: recorre rutas en Chromium y junta nodos de texto y atributos del documento principal.
// Los números se vuelven {0},{1}… (misma regla que i18n.src.js: plantilla()).
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..'),SITE=process.env.SITE||path.join(ROOT,'site');
const OUT=process.argv[2]||path.join(__dirname,'cadenas.json');
const {plantilla,util}=require('./comun.js');
const set=new Map(); // clave -> {n:veces, o:origen}
function add(s,o){s=util(s);if(!s)return;const k=plantilla(s);if(!set.has(k))set.set(k,{o});}
// --- estáticos
const JS=['estudio.js','repaso.js','progreso.js','respaldo.js','sync.js','depuracion.js','repetidas.js','portadas.js','assistant.js','favoritos.js','calculadoras.js','anki/srs.js','anki/anki.js','pwa.js','amboss.js','tablas.js'];
function literales(src,o){
  const re=/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;let m;
  while((m=re.exec(src))){let s=m[1]??m[2]??m[3];
    if(m[3]!==undefined)s=s.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g,'\u0001');
    try{s=s.replace(/\\u([0-9a-f]{4})/gi,(a,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\n/g,' ').replace(/\\(.)/g,'$1')}catch(e){}
    if(/[{};]\s*$|^\s*[.#][\w-]+\s*\{|:\s*[\w#-]+;/.test(s)&&/[{};]/.test(s))continue; // css
    for(const frag of s.split(/<[^>]*>|\u0001|&nbsp;/))add(frag.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'),o);
    // atributos dentro de html literal
    for(const a of s.matchAll(/(?:title|placeholder|aria-label|alt)="([^"]+)"/g))add(a[1],o);
  }
}
for(const f of JS){const p=path.join(SITE,f);if(fs.existsSync(p))literales(fs.readFileSync(p,'utf8').replace(/\/\*TABLA\*\/[\s\S]*?\/\*FIN\*\//g,''),f);}
const idx=fs.readFileSync(path.join(SITE,'index.html'),'utf8');
for(const m of idx.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g))if(m[1].length<400000)literales(m[1],'index.html');
const estaticos=set.size;
// --- en vivo
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':(MIME[path.extname(f)]||'application/octet-stream')+(/text|json|javascript/.test(MIME[path.extname(f)]||'')?'; charset=utf-8':'')});r.end(d)})});
srv.listen(0,async()=>{const port=srv.address().port;const {chromium}=require('playwright');
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:900}});
  await pg.addInitScript(()=>{window.__dlg=[];window.alert=m=>__dlg.push(String(m));window.confirm=m=>{__dlg.push(String(m));return false};window.prompt=m=>{__dlg.push(String(m));return null}});
  pg.on('dialog',d=>d.dismiss().catch(()=>{}));
  await pg.goto(`http://localhost:${port}/index.html`,{waitUntil:'load'});await pg.waitForTimeout(2500);
  const juntar=async(o)=>{const arr=await pg.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
      while((n=w.nextNode())){if(n.nodeType===3){const p=n.parentElement;if(p&&!p.closest('script,style,noscript,textarea,svg'))out.push(n.nodeValue)}
        else for(const a of ['title','placeholder','aria-label','alt'])if(n.getAttribute&&n.getAttribute(a))out.push(n.getAttribute(a));
        if(n.nodeType===1&&n.tagName==='OPTION')out.push(n.textContent)}
      out.push(...window.__dlg);window.__dlg=[];return out});
    arr.forEach(s=>add(s,o));};
  await juntar('portada');
  const rutas=['calendario','calificaciones','ajustes','estudio','repaso','progreso','calculadoras','otros','cto','sem-1','sem-5','sem-7'];
  // salas y calculadoras
  for(const r of rutas){await pg.evaluate(h=>{location.hash=h},r);await pg.waitForTimeout(1200);await juntar(r);
    // pestañas y botones inofensivos del panel abierto
    const n=await pg.evaluate(()=>document.querySelectorAll('[role=tab],.tab,.tabs button,.est-tabs button,.seg button,summary').length);
    for(let i=0;i<Math.min(n,60);i++){await pg.evaluate(i=>{const e=document.querySelectorAll('[role=tab],.tab,.tabs button,.est-tabs button,.seg button,summary')[i];if(e&&e.offsetParent)e.click()},i).catch(()=>{});await pg.waitForTimeout(150);}
    await juntar(r);}
  const ids=await pg.evaluate(()=>window.Calc&&Calc.defs?Calc.defs.map(c=>c.id):[]).catch(()=>[]);
  for(const id of ids){await pg.evaluate(h=>{location.hash=h},'calculadoras~'+id);await pg.waitForTimeout(250);await juntar('calc:'+id);}
  await pg.evaluate(()=>{location.hash=''});
  await b.close();srv.close();
  const lista=[...set.keys()].sort((a,b)=>a.localeCompare(b,'es'));
  fs.writeFileSync(OUT,JSON.stringify(lista.map(k=>[k,set.get(k).o]),null,0));
  console.log(`estáticos ${estaticos}, total ${lista.length}, calculadoras recorridas ${ids.length} → ${OUT}`);});
