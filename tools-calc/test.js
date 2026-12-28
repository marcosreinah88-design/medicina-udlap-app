// Corre las pruebas de cada calculadora: node tools-calc/test.js [id]
const fs=require('fs'),path=require('path'),vm=require('vm');
const ev=require('./evaluar.js');
const DEFS=[];const ctx={CALC:d=>DEFS.push(d),Math,Infinity,NaN,isNaN,isFinite,Number,String,Array,Object};vm.createContext(ctx);
const dir=path.join(__dirname,'defs');let errores=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){
  try{vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f})}catch(e){console.log('✗ '+f+': '+e.message);errores++}}
const solo=process.argv[2],ids=new Set(),CATS=["Cardiología","Neumología","Gastroenterología y hepatología","Nefrología y electrolitos","Neurología","Urgencias y terapia intensiva","Obstetricia y ginecología","Pediatría y neonatología","Endocrinología","Hematología","Infectología","Psiquiatría","Cirugía y trauma","General"];
let n=0;
for(const d of DEFS){
  const mal=m=>{console.log('✗ '+d.id+': '+m);errores++};
  if(ids.has(d.id))mal('id repetido');ids.add(d.id);
  if(solo&&d.id!==solo)continue;n++;
  if(!/^[a-z0-9-]+$/.test(d.id||''))mal('id inválido');
  for(const k of ['nombre','cat','desc','tipo','ref'])if(!d[k])mal('falta '+k);
  if(!CATS.includes(d.cat))mal('categoría desconocida: '+d.cat);
  if(!['puntos','formula'].includes(d.tipo))mal('tipo inválido');
  if(d.tipo==='formula'&&typeof d.calc!=='function')mal('formula sin calc');
  if(!d.interp&&!d.interpFn)mal('sin interp ni interpFn');
  if(!Array.isArray(d.campos)||!d.campos.length)mal('sin campos');
  for(const c of d.campos||[]){if(!c.id||!c.t||!['si','opc','num'].includes(c.tipo))mal('campo inválido '+JSON.stringify(c.id));
    if(c.tipo==='opc'&&!(Array.isArray(c.op)&&c.op.length>1))mal('opc sin opciones: '+c.id);}
  if(!Array.isArray(d.pruebas)||d.pruebas.length<2)mal('menos de 2 pruebas');
  const tol=d.dec==null?1e-9:0.5*Math.pow(10,-d.dec)+1e-9;
  (d.pruebas||[]).forEach((p,i)=>{const r=ev(d,p.v);
    if(r.falta)return mal(`prueba ${i+1}: falta ${r.falta.join(', ')}`);
    if(Math.abs(r.valor-p.r)>tol)mal(`prueba ${i+1}: esperado ${p.r}, salió ${r.valor}`);
    if(!r.txt)mal(`prueba ${i+1}: sin texto de interpretación`)});
}
console.log(`${n} calculadoras, ${errores} errores`);process.exit(errores?1:0);
