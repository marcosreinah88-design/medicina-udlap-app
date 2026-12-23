// Arma site/estudio-banco.json: tarjetas y preguntas sacadas de las guías de cada semestre,
// para el repaso con tarjetas y el modo examen de la sección "Estudio".
// Uso: node tools-estudio/banco.js   (correrlo otra vez cuando se agregue o cambie una guía)
const fs=require('fs'),path=require('path'),crypto=require('crypto'),extraer=require('./extraer.js');
const site=path.join(__dirname,'..','site');
// guía → archivo y materia (la materia es la del plan de estudios con que se cruza el calendario)
const GUIAS=[
  ['histologia','s1/guias/histologia.html','Histología',1],
  ['bioquimica','s1/guias/bioquimica.html','Bioquímica Clínica',1],
  ['anatomofisiologia','s1/guias/anatomofisiologia.html','Anatomofisiología',1],
  ['embriologia-genetica','s1/guias/embriologia-genetica.html','Embriología y Genética',1],
  ['simulacion-i','s1/guias/simulacion-i.html','Simulación',1],
  ['fisiologia','s2/guias/fisiologia.html','Fisiología',2],
  ['biologia-celular','s2/guias/biologia-celular.html','Biología Celular y Molecular',2],
  ['anatomia-humana-i','s2/guias/anatomia-humana-i.html','Anatomía Humana I',2],
  ['simulacion-ii','s2/guias/simulacion-ii.html','Simulación',2],
  ['farmacologia','s3/farmacologia/index.html','Farmacología',3],
  ['anatomia','s3/anatomia/index.html','Anatomía',3],
  ['fisiologia-clinica','s3/fisiologia-clinica/index.html','Fisiología Clínica',3],
  ['microbiologia','s3/microbiologia/index.html','Microbiología y Parasitología',3],
  ['simulacion-iii','s3/simulacion-iii/index.html','Simulación',3],
  ['propedeutica','s3/propedeutica/index.html','Propedéutica',3],
  ['hematologia','s4/apps/hematologia.html','Hematología',4],
  ['farmacologia-ii','s4/apps/farmacologia-ii.html','Farmacología',4],
  ['inmunologia','s4/apps/inmunologia.html','Inmunología',4],
  ['simulacion-iv','s4/apps/simulacion-iv.html','Simulación',4],
  ['nutricion','s4/apps/nutricion.html','Nutrición',4],
  ['cirugia-principios','s4/apps/cirugia.html','Principios de cirugía',4],
  ['psiquiatria','s5/psiquiatria/index.html','Psiquiatría',5],
  ['gastro','s5/gastro/index.html','Gastroenterología',5],
  ['esofago','s5/esofago/index.html','Gastroenterología',5],
  ['hepatobiliar','s5/hepatobiliar/index.html','Gastroenterología',5],
  ['quiz-hepatico','s5/quiz-hepatico/index.html','Gastroenterología',5],
  ['examen-bloque-iii','s5/examen-bloque-iii/index.html','Gastroenterología',5],
  ['examenes-por-articulo','s5/examenes-por-articulo/index.html','Gastroenterología',5],
  ['examen-gastro-dx-tx','s5/examen-gastro-dx-tx/index.html','Gastroenterología',5],
  ['cirugia','s5/cirugia/index.html','Cirugía',5],
  ['oftalmo','s5/oftalmo/index.html','Oftalmología',5],
  ['otorrino','s5/otorrino/index.html','Otorrinolaringología',5],
  ['dermatologia','s6/dermatologia/index.html','Dermatología',6],
  ['obstetricia','s6/obstetricia/index.html','Obstetricia',6],
  ['neurologia','s6/neurologia/index.html','Neurología',6],
  ['nefrologia','s6/nefrologia/index.html','Nefrología',6],
  ['infectologia','s6/artefactos/infectologia.html','Infectología',6],
  ['salud-publica','s6/artefactos/salud-publica.html','Salud Pública',6],
  ['cardiologia','s7/cardiologia/index.html','Cardiología',7],
];
const id=(p,s)=>p+crypto.createHash('sha1').update(s).digest('base64url').slice(0,9);
// datos de diseño de la guía que parecen tarjeta (colores, íconos y grupos del menú de Dermatología, ids de imagen)
const basura=(gid,x)=>/^#[0-9a-f]{6}$/i.test(x.f)||/^(?=.*\d)[0-9a-f]{8}$/.test(x.f)||gid==='dermatologia'&&!x.t;
const out={v:1,g:[],q:[],c:[]},seen=new Set();
for(const [gid,file,mat,sem] of GUIAS){
  const f=path.join(site,file);if(!fs.existsSync(f)){console.log('falta',file);continue}
  const r=extraer(f),gi=out.g.length;let nq=0,nc=0;
  out.g.push([gid,mat,sem]);
  for(const x of r.q){const k='q'+x.q+'|'+x.o.join('|');if(seen.has(k)||x.o.length<2||x.a<0||x.a>=x.o.length)continue;seen.add(k);out.q.push([id('q',k),gi,x.t||'',x.q,x.o,x.a,x.e||'']);nq++}
  for(const x of r.c){const k='c'+x.f+'|'+x.b;if(seen.has(k)||x.b.length>700||basura(gid,x))continue;seen.add(k);out.c.push([id('c',k),gi,x.t||'',x.f,x.b]);nc++}
  console.log(gid.padEnd(20),'preguntas',String(nq).padStart(4),'tarjetas',String(nc).padStart(4));
}
// casos clínicos tipo examen de las guías de 5º (site/casos/<guía>.json, los arma tools-casos/build.py): van como preguntas de su guía
const cc=path.join(site,'casos');
// (gastro primero: esófago y hepatobiliar repiten sus casos; imagenología no saca preguntas de su guía, así que se agrega aquí)
const ccOrden=f=>f==='gastro.json'?'0':f;
for(const f of (fs.existsSync(cc)?fs.readdirSync(cc):[]).filter(f=>f.endsWith('.json')).sort((a,b)=>ccOrden(a)<ccOrden(b)?-1:1)){
  const d=JSON.parse(fs.readFileSync(path.join(cc,f),'utf8'));let gi=out.g.findIndex(g=>g[0]===d.g);
  if(gi<0){if(d.g!=='imagenologia'){console.log('casos sin guía',d.g);continue}gi=out.g.length;out.g.push(['imagenologia','Imagenología',5])}
  let nq=0;
  for(const c of d.c){const q='Caso clínico: '+c.v+' '+c.q,o=c.o.map(x=>x[0]),k='q'+q+'|'+o.join('|');if(seen.has(k))continue;seen.add(k);
    out.q.push([id('q',k),gi,c.t,q,o,0,[c.o[0][1],c.e].filter(Boolean).join(' ')]);nq++}
  console.log(('casos '+d.g).padEnd(20),'preguntas',String(nq).padStart(4));
}
// tarjetas de Anki de cada materia (site/anki/<id>.json, las arma tools-anki): fuente "a"
const ak=path.join(site,'anki');
for(const f of (fs.existsSync(ak)?fs.readdirSync(ak):[]).filter(f=>f.endsWith('.json')).sort()){
  const d=JSON.parse(fs.readFileSync(path.join(ak,f),'utf8')),gi=out.g.length;let nq=0,nc=0;
  out.g.push(['anki-'+d.id,d.n,d.s]);
  for(const x of d.q){const k='q'+x[1]+'|'+x[2].join('|');if(seen.has(k))continue;seen.add(k);out.q.push([id('q',k),gi,x[0],x[1],x[2],x[3],x[4]||'','a']);nq++}
  for(const x of d.c){const k='c'+x[1]+'|'+x[2];if(seen.has(k)||x[2].length>700)continue;seen.add(k);out.c.push([id('c',k),gi,x[0],x[1],x[2],'a']);nc++}
  console.log(('anki '+d.id).padEnd(20),'preguntas',String(nq).padStart(4),'tarjetas',String(nc).padStart(4));
}
fs.writeFileSync(path.join(site,'estudio-banco.json'),JSON.stringify(out));
console.log('total',out.q.length,'preguntas,',out.c.length,'tarjetas,',Math.round(fs.statSync(path.join(site,'estudio-banco.json')).size/1024),'KB');
