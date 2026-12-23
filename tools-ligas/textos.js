// Saca el texto de cada subtema de las guías de un semestre; con eso liga.py busca a qué subtema va cada tarjeta y pregunta.
// Uso: node tools-ligas/textos.js s5 > /tmp/lig/s5-textos.json   → {"<página>":{"<llave del subtema>":"texto"}}
// Abre cada tema con los mismos botones que tools-amboss/harvest.js. Las llaves son las de site/subtemas.json.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const SITE=process.env.SITE||path.join(__dirname,'..','site'),sem=process.argv[2]||'s5';
const NAV=eval('('+fs.readFileSync(path.join(__dirname,'..','tools-amboss','harvest.js'),'utf8').match(/const NAV=(\{[\s\S]*?\});/)[1]+')');
const IDX=JSON.parse(fs.readFileSync(path.join(SITE,'subtemas.json'),'utf8'));
const leer=()=>{window.__amb&&window.__amb.run();const o={};
  const limpio=e=>{const c=e.cloneNode(true);c.querySelectorAll('.amb-w,script,style,svg').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
  for(const b of document.querySelectorAll('.mn-btn')){const k=b.__id.slice(b.__id.indexOf('|')+1),w=b.closest('.amb-w');let t='';
    const d=w.parentElement;if(d.tagName==='DETAILS')t=limpio(d);
    else{const p=[];for(let e=w.previousElementSibling;e;e=e.previousElementSibling){if(e.classList.contains('amb-w'))break;p.unshift(limpio(e))}t=p.join(' ')}
    if(t.length>(o[k]||'').length)o[k]=t}
  return o};
(async()=>{const b=await chromium.launch(),out={};
for(const f of Object.keys(IDX).filter(f=>f.startsWith(sem+'/'))){
  const url='file://'+path.join(SITE,f),r=out[f]={};
  const suma=o=>{for(const k in o)if(o[k].length>(r[k]||'').length)r[k]=o[k]};
  let c=await b.newContext(),p=await c.newPage();await p.goto(url);await p.waitForTimeout(700);suma(await p.evaluate(leer));
  const n=NAV[f]?await p.$$eval(NAV[f],e=>e.length):0;
  for(let i=0;i<n;i++){await c.close();c=await b.newContext();p=await c.newPage();await p.goto(url);await p.waitForTimeout(500);/* contexto nuevo: la guía recuerda el último tema */await p.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];e&&e.click()},[NAV[f],i]);await p.waitForTimeout(500);suma(await p.evaluate(leer))}
  await c.close();const ks=IDX[f].flatMap(t=>t[1].map(x=>x[1])),falta=ks.filter(k=>!(r[k]||'').trim());
  console.error(f,ks.length,'subtemas, sin texto:',falta.length,falta.slice(0,4).join(' | '))}
await b.close();process.stdout.write(JSON.stringify(out))})();
