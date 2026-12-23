// Prueba «Practicar» en la app con Chromium: botón en las guías, respuestas guardadas, avance previo intacto y repaso de hoy.
// Uso: node tools-ligas/test-app.js [carpeta de capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..','site'),cap=process.argv[2];let mal=0;
const ok=(c,m)=>{console.log(c?'  ok ':'FALLA',m);if(!c)mal++};
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=path.join(SITE,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':(t=>t?t+(/text|json|svg/.test(t)?';charset=utf-8':''):'application/octet-stream')(T[path.extname(f)])});r.end(e?'':d)})});
const GUIAS={gastro:'s5/gastro/index.html',esofago:'s5/esofago/index.html',hepatobiliar:'s5/hepatobiliar/index.html',cirugia:'s5/cirugia/index.html',oftalmo:'s5/oftalmo/index.html',otorrino:'s5/otorrino/index.html',psiquiatria:'s5/psiquiatria/index.html',imagenologia:'s5/imagenologia/index.html',
 hematologia:'s4/apps/hematologia.html','farmacologia-ii':'s4/apps/farmacologia-ii.html',inmunologia:'s4/apps/inmunologia.html','simulacion-iv':'s4/apps/simulacion-iv.html',nutricion:'s4/apps/nutricion.html','cirugia-principios':'s4/apps/cirugia.html',
 farmacologia:'s3/farmacologia/index.html',anatomia:'s3/anatomia/index.html','fisiologia-clinica':'s3/fisiologia-clinica/index.html',microbiologia:'s3/microbiologia/index.html','simulacion-iii':'s3/simulacion-iii/index.html',propedeutica:'s3/propedeutica/index.html',
 'histologia':'s1/guias/histologia.html','bioquimica':'s1/guias/bioquimica.html','anatomofisiologia':'s1/guias/anatomofisiologia.html','embriologia-genetica':'s1/guias/embriologia-genetica.html','simulacion-i':'s1/guias/simulacion-i.html','anatomia-humana-i':'s2/guias/anatomia-humana-i.html','biologia-celular':'s2/guias/biologia-celular.html','fisiologia':'s2/guias/fisiologia.html','simulacion-ii':'s2/guias/simulacion-ii.html','dermatologia':'s6/dermatologia/index.html','obstetricia':'s6/obstetricia/index.html','neurologia':'s6/neurologia/index.html','nefrologia':'s6/nefrologia/index.html','infectologia':'s6/artefactos/infectologia.html','salud-publica':'s6/artefactos/salud-publica.html','cardiologia':'s7/cardiologia/index.html'};
const LIG={i:{},p:{}};for(const f of fs.readdirSync(SITE+'/ligas')){const l=JSON.parse(fs.readFileSync(SITE+'/ligas/'+f,'utf8'));Object.assign(LIG.i,l.i);Object.assign(LIG.p,l.p)}
const BAN=JSON.parse(fs.readFileSync(SITE+'/estudio-banco.json','utf8')),Q=new Map(BAN.q.map(q=>[q[0],q]));
const ayer=(()=>{const d=new Date(Date.now()-2*864e5),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())})();
const pag=LIG.p[GUIAS.gastro],K=Object.keys(pag).find(k=>k.startsWith('acalasia')&&pag[k].q.length>4&&pag[k].c.length>3),E=pag[K];
/* avance previo, con el formato de antes (sin s ni n) */
const previo={'carrera-preguntas-prog':JSON.stringify({items:[{id:E.q[0],ok:1,ko:1,last:0,u:ayer},{id:'ajena',ok:3,ko:0,last:1,u:ayer}]}),
 'carrera-repaso':JSON.stringify({items:[{id:E.c.find(c=>c.startsWith('repaso|')).slice(7),q:1,s:0,e:250,i:4,n:2,l:0,d:Date.now()-864e5,u:Date.now()-5*864e5}]})};
(async()=>{await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port+'/',b=await chromium.launch();
const nueva=async(op,html)=>{const c=await b.newContext(op);await c.addInitScript(p=>{if(!localStorage.__t){localStorage.__t=1;for(const k in p)localStorage.setItem(k,p[k])}},previo);const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.U=U+html;return p};
const marco=async(p,f)=>{for(let i=0;i<60;i++){const m=p.frames().find(x=>x.url().includes(f)||x.url()==='about:srcdoc'&&f.includes('artefactos'));if(m&&await m.evaluate(()=>!!window.__mn).catch(()=>0))return m;await p.waitForTimeout(250)}};
await Promise.all([['cel',{viewport:{width:390,height:844},hasTouch:true,isMobile:true,colorScheme:'dark'},'app.html'],['mac',{viewport:{width:1280,height:850}},'index.html']].map(async([n,op,html])=>{
  const p=await nueva(op,html);await p.goto(p.U+'#guia-gastro');const m=await marco(p,GUIAS.gastro);
  for(let i=0;i<12&&!await m.evaluate(k=>window.__mn.ir(k),K);i++)await p.waitForTimeout(500);
  const btn=m.locator('.pr-btn.pr-reforzar').first();await btn.waitFor({timeout:8000}).catch(()=>{});
  ok(await btn.count()>0,n+': el botón sale y dice «Por reforzar»: '+await btn.textContent().catch(()=>'')); 
  await p.waitForTimeout(600);if(cap)await btn.scrollIntoViewIfNeeded(),await p.screenshot({path:cap+'/'+n+'-guia.png'});
  const h0=await p.evaluate(()=>location.hash);await btn.click();await p.waitForSelector('#practica .pr-big');if(cap)await p.screenshot({path:cap+'/'+n+'-inicio.png'});
  await p.click('[data-pr=preg]');await p.waitForSelector('#practica .pr-opt',{timeout:20000});
  const txt=await p.textContent('#practica .pr-q');ok(txt===Q.get(E.q[0])[3],n+': primero sale la que falló');
  const bien=Q.get(E.q[0]);await p.locator('#practica .pr-opt').filter({hasText:bien[4][bien[5]]}).first().click();
  let v=await p.evaluate(()=>JSON.parse(localStorage['carrera-preguntas-prog']).items);let x=v.find(y=>y.id===E.q[0]);
  ok(x.ok===2&&x.ko===1&&x.last===1&&x.s===1&&x.n,n+': guardada con racha 1 y fecha '+x.n);ok(v.find(y=>y.id==='ajena').ok===3,n+': el avance previo sigue');
  if(cap)await p.screenshot({path:cap+'/'+n+'-pregunta.png'});
  await p.click('[data-pr=sig]');const id2=await p.textContent('#practica .pr-q'),q2=[...Q.values()].find(q=>q[3]===id2&&E.q.includes(q[0]));
  await p.locator('#practica .pr-opt').filter({hasNotText:q2[4][q2[5]]}).first().click();
  x=await p.evaluate(i=>JSON.parse(localStorage['carrera-preguntas-prog']).items.find(y=>y.id===i),q2[0]);ok(x.last===0&&x.s===0&&x.n,n+': la fallada vuelve el '+x.n);
  await p.keyboard.press('Escape');ok(await p.evaluate(()=>document.querySelector('#practica').hidden)&&await p.evaluate(()=>location.hash)===h0,n+': Escape cierra y la guía sigue en su lugar');
  await btn.click();await p.click('[data-pr=tarj]');await p.waitForSelector('#practica .srs-card',{timeout:20000});await p.click('#practica [data-a=show]');if(cap)await p.screenshot({path:cap+'/'+n+'-tarjeta.png'});
  const r0=await p.evaluate(()=>localStorage['carrera-srs-log']||'');await p.click('#practica [data-g="2"]');ok(await p.evaluate(()=>localStorage['carrera-srs-log']||'')!==r0,n+': la tarjeta contestada queda en el historial');
  await p.click('#practica [data-pr=cerrar]');await p.evaluate(()=>{location.hash='repaso'});await p.waitForSelector('#prCard:not([hidden]) .pr-row',{timeout:20000});
  ok((await p.textContent('#prCard')).includes(E.s),n+': «Subtemas por reforzar» en Repaso de hoy');
  if(cap){await p.locator('#prCard').scrollIntoViewIfNeeded();await p.screenshot({path:cap+'/'+n+'-repaso.png'})}
  await p.click('[data-pr-mix]');await p.waitForTimeout(1500);const tit=await p.textContent('#prTit');ok(tit==='Repaso mezclado',n+': el mezclado no dice el tema: '+tit);await p.keyboard.press('Escape');
  await p.reload();ok(await p.evaluate(()=>JSON.parse(localStorage['carrera-preguntas-prog']).items.length)===3,n+': al recargar sigue todo');
  ok(!p.err.length,n+': sin errores '+p.err.slice(0,3));
}));
const cola=Object.entries(GUIAS);await Promise.all([0,1,2,3].map(async()=>{while(cola.length){const [g,f]=cola.shift();const p=await nueva({viewport:{width:1100,height:800}},'index.html');await p.goto(p.U+'#guia-'+g);const m=await marco(p,f);
  const P=LIG.p[LIG.i[f]||f],prop=JSON.parse(fs.readFileSync(SITE+'/subtemas.json','utf8'))[f].flatMap(t=>t[1].map(s=>s[1])),k=prop.find(k=>P[k]&&P[k].c.length+P[k].q.length);
  let s=0;for(let i=0;i<16&&!s;i++){m&&await m.evaluate(k=>window.__mn.ir(k),k).catch(()=>0);await p.waitForTimeout(500);s=m?await m.locator('.pr-btn').count():0}
  ok(s>0,g+': '+s+' botones a la vista');ok(!p.err.length,g+': sin errores '+p.err.slice(0,2));await p.close()}}));
await b.close();srv.close();console.log(mal?mal+' fallas':'todo bien');process.exit(mal?1:0)})().catch(e=>{console.error(e);process.exit(1)});
