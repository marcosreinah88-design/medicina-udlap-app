// Cada script de la página se carga una sola vez, y volver a correr los parches no la cambia.
// Uso: node tools-portadas/test.js
const fs=require("fs"),os=require("os"),path=require("path"),{execFileSync}=require("child_process");
const R=path.join(__dirname,".."),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"portadas-"));let mal=0;
const ok=(b,t)=>{console.log((b?"ok   ":"MAL  ")+t);if(!b)mal++};
for(const f of ["index.html","app.html"]){
  const s=fs.readFileSync(path.join(R,"site",f),"utf8"),L=[...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1]),rep=[...new Set(L.filter((x,i)=>L.indexOf(x)!==i))];
  ok(L.includes("portadas.js"),f+": carga portadas.js");ok(!rep.length,f+": ningún script repetido"+(rep.length?" ("+rep.join(", ")+")":""));
  fs.copyFileSync(path.join(R,"site","estados.js"),path.join(tmp,"estados.js"));
  const c=path.join(tmp,f);fs.writeFileSync(c,s);
  for(let i=0;i<2;i++){execFileSync("python3",[path.join(R,"tools-portadas/patch_portadas.py"),c]);execFileSync("python3",[path.join(R,"tools-paisaje/patch_paisaje.py"),c])}
  ok(fs.readFileSync(c,"utf8")===s,f+": correr los parches dos veces no la cambia")}
fs.rmSync(tmp,{recursive:true,force:true});process.exit(mal?1:0);
