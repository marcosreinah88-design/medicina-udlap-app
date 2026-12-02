// Tablas rápidas por tema: arma site/tablas/<guía>.json con lo que YA está en cada guía (no se inventa nada).
//  - «temas»: por tema, el texto de cada subtema cuyo título es un apartado (Definición, Cuadro clínico, Diagnóstico,
//         Tratamiento, Posología…; palabras de tools-buscador/apartados-cats.json), copiado tal cual de la guía en renglones.
//         Los subtemas son los mismos que encuentra amboss.js (y que lee «Escuchar»).
//  - «t»: las tablas que la guía ya trae (diagnóstico diferencial, clasificaciones, fármacos…), con su tema y título.
// site/tablas.js (lo carga amboss.js en cada guía) los muestra: Comparar temas lado a lado, Un apartado en todos los temas
// y Tablas de la guía.
// Uso: node tools-tablas/extraer.js [ids…]      (SITE=<carpeta> para otra copia del sitio; sin ids = todas)
// Correrlo otra vez al agregar o cambiar una guía.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ROOT=path.join(__dirname,'..');const SITE=process.env.SITE||path.join(ROOT,'site');
const apSrc=fs.readFileSync(path.join(ROOT,'tools-buscador','apartados.js'),'utf8');
const grab=(a,b)=>apSrc.slice(apSrc.indexOf(a),apSrc.indexOf(b,apSrc.indexOf(a)));
const PAGES=eval('('+grab('const PAGES=','};').replace(/^const PAGES=/,'')+'})');
const NAV=eval('('+grab('const NAV=','};').replace(/^const NAV=/,'')+'})');
const CATS=require(path.join(ROOT,'tools-buscador','apartados-cats.json'));
const ambSrc=fs.readFileSync(path.join(ROOT,'tools-amboss','amboss.src.js'),'utf8');
const S12={h:"details.sub>summary",t:"h3",c:[["article.tema",".thead h2"]]};
const CFG=eval('('+ambSrc.slice(ambSrc.indexOf('var CFG=')+8,ambSrc.indexOf('};',ambSrc.indexOf('var CFG='))+1)+')');
const AMBG=Object.fromEntries((fs.readFileSync(path.join(ROOT,'tools-amboss','patch_amboss.py'),'utf8').match(/'([^']+\.html)':'[^']+'/g)||[]).map(x=>{const p=x.split("'");return [p[1],p[3]]}));

/* subtemas de la página: [[tema, subtema, renglones]] (usa window.__voz, que ya conoce cada subtema) */
function subsIn(){
  const V=window.__voz;if(!V)return [];
  const SKIP='script,style,svg,img,picture,video,audio,canvas,iframe,button,input,select,textarea,noscript,template,.amb-w,.mn-p,.vz-bar,[aria-hidden=true]';
  const BLOCK='p,li,h1,h2,h3,h4,h5,h6,tr,dt,dd,div,section,article,figcaption,caption,summary,blockquote,pre,table,ul,ol,details';
  return V.items().filter(it=>it.h.isConnected&&it.w.isConnected).map(it=>{
    const r=document.createRange();try{r.setStartAfter(it.h);r.setEndBefore(it.w)}catch(e){return null}
    const d=document.createElement('div');d.appendChild(r.cloneContents());d.querySelectorAll(SKIP).forEach(n=>n.remove());
    d.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
    d.querySelectorAll('td,th').forEach(n=>{if(n.nextElementSibling)n.append(' — ')});
    d.querySelectorAll('li').forEach(n=>n.prepend('• '));
    d.querySelectorAll(BLOCK).forEach(n=>{n.prepend('\n');n.append('\n')});
    const L=d.textContent.split(/\n+/).map(x=>x.replace(/[ \t\u00a0]+/g,' ').replace(/^[\s—]+|[\s—]+$/g,'').trim()).filter(x=>x&&/[a-záéíóúñ0-9]/i.test(x)&&!/^(abrir todas|cerrar todas|toca para revelar|mostrar|ocultar)/i.test(x));
    const out=[];for(const x of L){if(out[out.length-1]===x)continue;out.push(x.length>500?x.slice(0,500).replace(/\s\S*$/,'')+' …':x)}
    return [it.c,it.s,out.slice(0,60)]}).filter(Boolean)}
/* tablas que ya están en la página: [[lugar, título, filas]] */
function tablesIn({amb}){
  const own=e=>(e.textContent||'').replace(/\s+/g,' ').trim();
  const SKIP='script,style,svg,noscript,template,.amb-w,[aria-hidden=true],.ak-ov,.cc-ov,.tb-ov';
  const subs=amb&&amb.h?[...document.querySelectorAll(amb.h)]:[];
  const txt=(el,tsel)=>{const x=tsel&&el.querySelector(tsel);return own(x||el).replace(/^\s*(clase|tema)?\s*\d+(\.\d+)*\s*[·.\-:)]?\s*/i,'').slice(0,90)};
  const where=n=>{let sub='',tema='';
    for(let i=subs.length-1;i>=0;i--){if(subs[i]===n||subs[i].compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING){sub=txt(subs[i],amb.t);break}}
    for(const [box,ts] of (amb&&amb.c)||[]){const b=n.closest(box);if(b){const t=b.querySelector(ts);if(t){tema=txt(t);break}}}
    if(!tema&&!(amb&&amb.c)){const t=document.querySelector('h1');tema=t?txt(t):''}
    return sub&&sub!==tema?tema+' › '+sub:(tema||sub)};
  const cell=c=>{const k=c.cloneNode(true);k.querySelectorAll(SKIP).forEach(x=>x.remove());k.querySelectorAll('br,li,p').forEach(x=>x.before(' · '));return own(k).replace(/^·\s*/,'').replace(/(\s·\s)+/g,' · ').slice(0,400)};
  const out=[];
  for(const t of document.querySelectorAll('table')){
    if(t.closest(SKIP))continue;
    const rows=[...t.rows].slice(0,60).map(r=>[...r.cells].map(cell)).filter(r=>r.some(Boolean));
    if(rows.length<2||Math.max(...rows.map(r=>r.length))<2)continue;
    /* título: caption o el título más cercano antes de la tabla */
    let cap=t.caption?own(t.caption):'';
    if(!cap){let n=t;for(let k=0;k<6&&n&&!cap;k++){let s=n.previousElementSibling;while(s&&!cap){const h=s.matches('h1,h2,h3,h4,h5,h6,summary,b,strong,.label,.lbl,.kicker')?s:s.querySelector&&[...s.querySelectorAll('h1,h2,h3,h4,h5,h6,b,strong')].pop();if(h&&own(h).length<=90)cap=own(h);s=s.previousElementSibling}n=n.parentElement}}
    out.push([where(t),cap.slice(0,90),rows]);
  }
  return out;
}
const tema=w=>String(w).split(' › ')[0].trim();
(async()=>{
  const only=process.argv.slice(2);
  fs.mkdirSync(path.join(SITE,'tablas'),{recursive:true});
  const b=await chromium.launch();const idx={};
  const prevIdx=fs.existsSync(path.join(SITE,'tablas','index.json'))?JSON.parse(fs.readFileSync(path.join(SITE,'tablas','index.json'),'utf8')):{};
  for(const [f,gid] of Object.entries(PAGES)){
    if(only.length&&!only.includes(gid)){if(prevIdx[f])idx[f]=prevIdx[f];continue}
    const key=AMBG[f]||'';const amb=/^s[12]-/.test(key)?S12:CFG[key]||null;
    const url='file://'+path.join(SITE,f);const recs=[],tabs=[];
    const run=async p=>{await p.waitForTimeout(450);
      recs.push(...await p.evaluate(subsIn));
      tabs.push(...await p.evaluate(tablesIn,{amb}))};
    let ctx=await b.newContext();let p=await ctx.newPage();
    await p.goto(url,{waitUntil:'load'});await p.waitForTimeout(700);await run(p);
    const sel=NAV[f];
    if(sel){const n=await p.$$eval(sel,e=>e.length);
      for(let i=0;i<n;i++){await ctx.close();ctx=await b.newContext();p=await ctx.newPage();await p.goto(url,{waitUntil:'load'});await p.waitForTimeout(450);
        const els=await p.$$(sel);if(!els[i])continue;
        try{await els[i].click({timeout:3000})}catch(e){await els[i].evaluate(x=>x.click())}
        await p.waitForTimeout(550);await run(p)}}
    await ctx.close();
    /* tema → apartado → [[subtema, renglones]]; un título como «Cuadro clínico y diagnóstico» va en los dos */
    const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const RX=CATS.map(c=>[c.id,new RegExp('(^|[^a-z])(?:'+c.rx+')','i')]);
    const T=new Map(),done=new Set();
    for(const [c0,s0,L] of recs){const tm=(c0||'').trim()||(s0||'').trim(),sub=(s0||'').trim();if(!tm||!L.length)continue;
      const k=tm+'|'+sub;if(done.has(k))continue;done.add(k);
      const cats=RX.filter(([id,r])=>r.test(fold(sub))).map(([id])=>id);if(!cats.length)continue;
      if(!T.has(tm))T.set(tm,{});const a=T.get(tm);
      for(const c of cats)(a[c]=a[c]||[]).push([sub,L])}
    const temas=[...T.entries()].map(([t,a])=>({t,a})).filter(x=>Object.keys(x.a).length);
    const seen=new Set(),tb=[];
    for(const [w,cap,rows] of tabs){const h=JSON.stringify(rows);if(seen.has(h))continue;seen.add(h);tb.push({w,c:cap,r:rows})}
    const out={v:1,g:gid,cats:CATS.map(c=>[c.id,c.label]),temas,tablas:tb};
    const file=gid+'.json';fs.writeFileSync(path.join(SITE,'tablas',file),JSON.stringify(out));
    idx[f]={f:file,n:temas.length,t:tb.length};
    console.error(gid.padEnd(20),'temas',temas.length,'tablas',tb.length,(fs.statSync(path.join(SITE,'tablas',file)).size/1024).toFixed(0)+' KB');
  }
  await b.close();
  fs.writeFileSync(path.join(SITE,'tablas','index.json'),JSON.stringify(idx));
})();
