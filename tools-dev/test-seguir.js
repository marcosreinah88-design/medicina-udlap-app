// «Seguir donde me quedé» y «Plan para hoy»: abre 7 subtemas repartidos de cada guía con __mn.ir() y revisa que queden a la vista.
// Uso: node tools-dev/test-seguir.js [regex de guías]   (≈1 min; usa Playwright y abre site/ con file://)
const {chromium}=require('playwright');const D=require('../site/subtemas.json'),SITE='file://'+require('path').join(__dirname,'..','site')+'/';const only=process.argv[2];
const J=[];for(const f in D){if(only&&!new RegExp(only).test(f))continue;const L=D[f].flatMap(t=>t[1]);const n=Math.min(7,L.length);for(let i=0;i<n;i++)J.push([f,L[Math.round(i*(L.length-1)/(n-1||1))][1]])}
(async()=>{const b=await chromium.launch();let ok=0,mal={};
await Promise.all([0,1,2,3,4,5].map(async()=>{let j;while(j=J.shift()){const [f,k]=j,c=await b.newContext({viewport:{width:1100,height:800}}),p=await c.newPage();
 await p.goto(SITE+f,{waitUntil:'load'});
 const r=await p.evaluate(k=>new Promise(res=>{let n=0;const t=setInterval(()=>{const m=window.__mn;if(m&&m.ir(k)){clearInterval(t);setTimeout(()=>{m.ir(k);setTimeout(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.__mk===k&&e.getClientRects().length);const y=h?h.getBoundingClientRect().top:null;const fin=innerHeight+scrollY>=document.documentElement.scrollHeight-4;res(h&&y>-5&&y<(fin?800:260)?'':'y='+y)},700)},700)}else if(++n>20){clearInterval(t);res('no llegó')}},300)}),k);
 if(r)(mal[f]=mal[f]||[]).push(k+' → '+r);else ok++;await c.close()}}));
console.log('bien',ok,JSON.stringify(mal,null,1).slice(0,5000));await b.close();process.exit(Object.keys(mal).length?1:0)})()
