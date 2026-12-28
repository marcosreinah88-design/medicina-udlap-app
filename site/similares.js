/* Carrera de Medicina: comparador local de tarjetas para Estudio (sin internet, sin APIs).
   Busca tarjetas iguales o parecidas entre todas las cargadas: guias, tu Anki, las tuyas, AnKing y Dr. Leal.
   Texto normalizado + indice invertido: milisegundos por consulta con ~60,000 tarjetas. Fuente: tools-repetidas/. */
(function(){
  if(window.Similares)return;
  const STOP=new Set(("a al algo ante antes como con contra cual cuales cuando de del desde donde dos el ella ellas ellos en entre era es esa ese eso esta este esto estos fue ha hay la las le les lo los mas me mi muy no nos o otra otro para pero por porque que se sea segun ser si sin sobre son su sus tambien te tiene tienen todo tras tu un una uno unos y ya "+
    "the of and or to in on for with by is are be as at an from that this which what who how why when where it its not").split(" "));
  const strip=s=>String(s==null?"":s).replace(/\{\{c\d+::(.*?)(::[^}]*)?\}\}/g,"$1").replace(/<br\s*\/?>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&[a-z]+;/g," ");
  const norm=s=>strip(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ]+/g," ").trim();
  function toks(s){const out=new Set();for(const w of norm(s).split(" ")){if(!w||STOP.has(w))continue;out.add(w.length>4?w.replace(/(es|s)$/,""):w)}return out}
  /* lo que de verdad pregunta la tarjeta: en las de huecos (AnKing) la respuesta es lo que va en **negritas** */
  const ans=b=>{const m=String(b||"").match(/\*\*(.+?)\*\*/g);return m?m.join(" "):b};
  const hueco=f=>/\[[^\]]{0,40}\]|_{3,}/.test(String(f||""));
  /* parecido ponderado: las palabras raras (nombres de bacterias, fármacos…) pesan más que las comunes («Gram», «tratamiento») */
  const W=(I,t)=>{const p=I.post.get(t),n=p?p.length:0;return Math.log((I.c.length+2)/(n+1))+.5};
  const dice=(I,a,b)=>{if(!a.size||!b.size)return 0;let n=0,sa=0,sb=0;for(const t of a){const w=W(I,t);sa+=w;if(b.has(t))n+=w}for(const t of b)sb+=W(I,t);return 2*n/(sa+sb)};
  const otro=(I,X,Y)=>{for(const t of X)if(!Y.has(t)&&W(I,t)>=5.5)return true;return false};
  function index(list){const I={c:[],F:[],B:[],A:[],N:[],H:[],post:new Map()};list.forEach(c=>add(I,c));return I}
  function add(I,c){const i=I.c.length,F=toks(c.f),B=toks(ans(c.b)),A=new Set([...F,...B]);
    I.c.push(c);I.F.push(F);I.B.push(B);I.A.push(A);I.H.push(hueco(c.f));I.N.push(norm(c.f)+"|"+norm(c.b));
    for(const t of A){let p=I.post.get(t);if(!p)I.post.set(t,p=[]);p.push(i)}return i}
  function match(I,f,b,o){
    o=o||{};const skip=o.skip||(()=>false),F=toks(f),B=toks(ans(b)),A=new Set([...F,...B]),H=hueco(f),N=norm(f)+"|"+norm(b),lim=Math.max(3000,I.c.length*.05);
    const cnt=new Map();
    for(const t of A){const p=I.post.get(t);if(!p||p.length>lim)continue;for(const i of p)cnt.set(i,(cnt.get(i)||0)+1)}
    const need=Math.min(2,A.size);let cand=[];
    for(const [i,n] of cnt)if(n>=need)cand.push([i,n]);
    cand.sort((x,y)=>y[1]-x[1]);cand=cand.slice(0,400);
    const out=[];
    for(const [i] of cand){const c=I.c[i];if(skip(c))continue;
      if(I.N[i]===N){out.push({c,s:1,fd:1,bd:1,tipo:"igual"});continue}
      const fd=dice(I,F,I.F[i]),bd=dice(I,B,I.B[i]),ad=dice(I,A,I.A[i]),s=Math.max(ad,fd*.6+bd*.4);
      let tipo=null;
      if(fd>=.95&&bd>=.9)tipo="igual";
      else if(fd>=.8&&bd>=.7)tipo="muy";
      else if(fd>=.65&&bd>=.6&&ad>=.65)tipo="par";
      else if(fd>=.9&&bd<.5&&F.size>=3&&!H&&!I.H[i])tipo="preg";
      /* cada una nombra algo raro que la otra no tiene (p. ej. «cefalosporinas» contra «carbapenémicos»): preguntan cosas distintas */
      if(tipo&&tipo!=="igual"&&tipo!=="preg"&&otro(I,F,I.A[i])&&otro(I,I.F[i],A))tipo=null;
      if(tipo)out.push({c,s:tipo==="igual"?Math.max(s,.97):s,fd,bd,tipo})}
    const ord={igual:0,muy:1,par:2,preg:3};
    out.sort((x,y)=>ord[x.tipo]-ord[y.tipo]||y.s-x.s);
    const seen=new Set(),res=[];for(const m of out){const k=m.c.sid+"|"+m.c.key;if(seen.has(k))continue;seen.add(k);res.push(m);if(res.length>=(o.max||3))break}
    return res;
  }
  /* en pedazos, para no trabar la pantalla del cel mientras se arma el índice */
  function indexAsync(list){return new Promise(ok=>{const I=index([]);let i=0;
    (function paso(){const fin=performance.now()+12;while(i<list.length){add(I,list[i++]);if(!(i&15)&&performance.now()>fin)break}if(i<list.length)setTimeout(paso,0);else ok(I)})()})}
  window.Similares={index,indexAsync,add,match,norm};
})();
