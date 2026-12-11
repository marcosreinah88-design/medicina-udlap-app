/* Evalúa una calculadora con valores ya en unidades base. Lo usan el motor (site/calculadoras.js) y tools-calc/test.js.
   Regresa {falta:[textos]} si falta algo, o {valor, txt, nivel, extra}. */
function calcEvaluar(d,v){
  var falta=[],fuera=[],x={},i,c,n,val;
  for(i=0;i<d.campos.length;i++){c=d.campos[i];n=v[c.id];
    if(c.tipo==="si"){x[c.id]=n?1:0;continue}
    if(n===undefined||n===null||n===""||(typeof n==="number"&&isNaN(n))){if(c.opcional){x[c.id]=NaN;continue}falta.push(c.t);continue}
    n=+n;if((c.min!=null&&n<c.min)||(c.max!=null&&n>c.max)){fuera.push(c.t+" fuera de rango ("+c.min+"–"+c.max+(c.u?" "+c.u:"")+")");continue}
    x[c.id]=n}
  if(falta.length)return {falta:falta};
  if(fuera.length)return {error:fuera};
  if(d.tipo==="puntos"){val=0;
    for(i=0;i<d.campos.length;i++){c=d.campos[i];n=x[c.id];if(isNaN(n))continue;
      if(c.tipo==="si")val+=n?(c.pts==null?1:c.pts):0;
      else if(c.tipo==="opc"){var o=c.op[n];if(!o)return {falta:[c.t]};val+=o[1]}
      else if(c.rangos){for(var j=0;j<c.rangos.length;j++)if(n<=c.rangos[j][0]){val+=c.rangos[j][1];break}}}}
  else{var r;try{r=d.calc(x)}catch(e){return {error:["Revisa los datos"]}}
    if(r&&typeof r==="object"){val=r.valor;var extra=r.extra||[]}else val=r;
    if(typeof val!=="number"||!isFinite(val))return {error:["No se puede calcular con esos valores (¿algún divisor en 0?)"]}}
  var txt="",niv=0;
  if(d.interpFn){var q=d.interpFn(val,x)||["",0];txt=q[0];niv=q[1]||0}
  else if(d.interp){for(i=0;i<d.interp.length;i++)if(val<=d.interp[i][0]+1e-9){txt=d.interp[i][1];niv=d.interp[i][2]||0;break}}
  return {valor:val,txt:txt,nivel:niv,extra:extra||[]};
}
if(typeof module!=="undefined")module.exports=calcEvaluar;
