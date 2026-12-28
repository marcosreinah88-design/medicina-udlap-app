/* Carrera de Medicina · sincronización entre aparatos (Mac y cel).
   Todo lo que la página guarda en este aparato (exámenes, plan, material, avances de las guías) se copia a un
   gist privado de la cuenta de GitHub de Marcos. Cada aparato junta sus cambios con los del otro (mezcla a tres bandas). */
(()=>{
  if(window.__medSync)return;window.__medSync=1;
  /* para el respaldo manual (respaldo.js): juntar un valor con las mismas reglas, sin base (no borra nada; si chocan, gana lo de aquí) */
  window.__medMerge=(k,local,inc)=>both(k,local,inc,false,null);
  const okHost=location.protocol==="app:"||/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if(!okHost)return;
  const API=window.__MEDSYNC_API||"https://api.github.com",P="__medsync_",FILE="medicina-udlap.json",SENT="avisos-enviados.json";
  /* v2: el archivo va cifrado (AES-256-GCM) con una llave que sale de tu clave; GitHub solo guarda datos ilegibles.
     DESC_OLD es la copia vieja sin cifrar: si aparece, se junta con lo de este aparato y se borra. */
  const DESC="Medicina UDLAP · sincronización cifrada (no borrar)",DESC_OLD="Medicina UDLAP · sincronización (no borrar)";
  const GID=P+"gist2",BASE=P+"base2",BID=P+"bid",LCHK=P+"lchk";
  const SKIP=new Set(["carrera-theme","carrera-banco-casos-sim","guardia-equipo","guardia-carpeta"]);
  const GD=window.Guardado||null;/* guardado.js: IndexedDB */
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{if(GD)return GD.crudo(k,v);try{localStorage.setItem(k,v);return true}catch(e){return false}},del=k=>{try{localStorage.removeItem(k)}catch(e){}};
  /* sin espacio: lo que no se pudo guardar NO puede quedar en la base, o la siguiente mezcla lo tomaría como «borrado aquí» y lo borraría en los dos aparatos */
  const SPACE="Este aparato se quedó sin espacio: no sincronicé para no perder nada. Libera espacio (Configuración → Respaldo te deja bajar una copia) y vuelve a intentar";
  /* La base vive en IndexedDB y aquí solo queda su marca (BID). Las dos tienen que coincidir: si localStorage se vació, la marca ya no está y
     la base NO se usa (si se usara, todo lo que falta parecería «borrado aquí» y se borraría también en el otro aparato). Sin base se junta sin borrar. */
  let BC=null,BCid=null;
  const setBase=async o=>{
    if(GD&&await GD.ready){
      const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      try{await GD.pon("base",{id,d:o});if(set(BID,id)){del(BASE);BC=o;BCid=id;return true}}catch(e){}
    }
    del(BID);BC=null;BCid=null;
    if(set(BASE,JSON.stringify(o))){BC=o;return true}del(BASE);return false};
  const clearBase=()=>{del(BASE);del(BID);BC=null;BCid=null};
  const T0=Date.now();let flash=0,busy=false,again=false,nokey=false,lastOk=+get(P+"ok")||0,lastErr="";
  const token=()=>get(P+"token");
  function snap(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!k.startsWith(P)&&!SKIP.has(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
  /* base guardada, o null si no hay (o no se puede confiar en ella) */
  async function loadBase(){
    const id=get(BID);
    if(id){
      if(BC&&BCid===id)return BC;
      let r=null;if(GD&&await GD.ready)try{r=await GD.lee("base")}catch(e){}
      if(r&&r.id===id&&r.d&&typeof r.d==="object"){BC=r.d;BCid=id;return BC}
      BC=null;BCid=null;return null;
    }
    BCid=null;try{const o=JSON.parse(get(BASE)||"null");return BC=o&&typeof o==="object"?o:null}catch(e){return BC=null}
  }
  /* ===== cifrado ===== */
  const te=new TextEncoder(),td=new TextDecoder();
  const toB64=u=>{let s="";const a=new Uint8Array(u);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s)};
  const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  let kc=null,kfor=null;
  async function aesKey(){
    const t=token();if(kc&&kfor===t)return kc;
    const ikm=await crypto.subtle.importKey("raw",te.encode(t),"HKDF",false,["deriveKey"]);
    kc=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:te.encode("medicina-udlap/sync/v2"),info:te.encode("datos")},ikm,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    kfor=t;return kc;
  }
  const AAD=te.encode(FILE);
  async function seal(data){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:AAD},await aesKey(),te.encode(JSON.stringify({data})));
    return JSON.stringify({v:2,alg:"A256GCM",saved:new Date().toISOString(),iv:toB64(iv),ct:toB64(ct)});
  }
  async function unseal(txt){
    /* si no se puede leer, error (NO «vacío»: un {} haría que la mezcla borrara todo en los dos aparatos) */
    let j;try{j=JSON.parse(txt)}catch(e){throw new Error("gist ilegible")}
    if(!j||j.v!==2){if(j&&j.data&&typeof j.data==="object")return j.data;throw new Error("gist ilegible")}
    let pt;try{pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:fromB64(j.iv),additionalData:AAD},await aesKey(),fromB64(j.ct))}
    catch(e){throw Object.assign(new Error("llave"),{nokey:true})}
    const d=JSON.parse(td.decode(pt)).data;return d&&typeof d==="object"?d:{};
  }
  async function gh(path,opt={}){
    const r=await fetch(API+path,Object.assign({cache:"no-store"},opt,{headers:Object.assign({Authorization:"Bearer "+token(),Accept:"application/vnd.github+json"},opt.body?{"Content-Type":"application/json"}:{})}));
    if(r.status===401||r.status===403)throw Object.assign(new Error("clave"),{auth:true});
    if(!r.ok)throw new Error("GitHub "+r.status);
    return r.status===204?{}:r.json();
  }
  async function findGists(){
    const out={enc:null,old:[]};
    for(let page=1;page<=5;page++){
      const l=await gh("/gists?per_page=100&page="+page);
      for(const x of l){if(!x||!x.files||!x.files[FILE])continue;if(x.description===DESC&&!out.enc)out.enc=x.id;else if(x.description===DESC_OLD)out.old.push(x.id)}
      if(l.length<100)break;
    }
    return out;
  }
  async function fileText(f){if(!f)return null;if(!f.truncated)return f.content;const r=await fetch(f.raw_url,{cache:"no-store"});if(!r.ok)throw new Error("GitHub raw "+r.status+" (archivo grande)");return r.text()}
  async function readGist(path){
    const g=await gh(path),txt=await fileText(g.files&&g.files[FILE]);
    if(txt==null)throw new Error("gist sin archivo");
    return {d:await unseal(txt),ver:g.history&&g.history[0]&&g.history[0].version||null};
  }
  const readRemote=id=>readGist("/gists/"+id);
  /* conflicto (los dos aparatos cambiaron lo mismo): listas con id se juntan; el calendario junta exámenes y palomitas */
  function both(k,l,r,first,bv){
    try{
      const a=JSON.parse(l),b=JSON.parse(r);let o=null;try{o=bv?JSON.parse(bv):null}catch(e){}
      /* tarjetas (anki/srs.js): por tarjeta gana la que se repasó al último; el historial por día se junta */
      const newer=(x,y)=>!y?x:!x?y:(x.u||0)!==(y.u||0)?((x.u||0)>(y.u||0)?x:y):((x.n||0)>=(y.n||0)?x:y);
      if(/^carrera-anki-/.test(k)&&a&&b&&a.c&&b.c&&!Array.isArray(a)&&!Array.isArray(b)){const c=Object.assign({},b.c);for(const h in a.c)c[h]=newer(a.c[h],b.c[h]);return JSON.stringify(Object.assign({},b,a,{c}))}
      if(k==="carrera-srs-dias"&&a&&b&&a.d&&b.d){const d=JSON.parse(JSON.stringify(b.d));for(const day in a.d){const t=d[day]||(d[day]={});for(const m in a.d[day]){const x=a.d[day][m],y=t[m];/* con base: lo de los dos aparatos se suma (x + y − base); sin base, el máximo */const z=o&&o.d?(o.d[day]&&o.d[day][m]||[]):null;t[m]=y?x.map((v,i)=>Math.max(v,y[i]||0,z?v+(y[i]||0)-(z[i]||0):0)):x}}return JSON.stringify({v:1,d,n:Object.assign({},b.n,a.n)})}
      /* preguntas de Estudio: por pregunta gana la contestada más reciente (u = aaaa-mm-dd); si empatan, la que lleva más respuestas */
      if(k==="carrera-preguntas-prog"&&a&&b&&Array.isArray(a.items)&&Array.isArray(b.items)){const tot=e=>(e.ok||0)+(e.ko||0),m=new Map();b.items.forEach(e=>e&&e.id!=null&&m.set(e.id,e));
        a.items.forEach(e=>{if(!e||e.id==null)return;const y=m.get(e.id),ue=String(e.u||""),uy=y?String(y.u||""):"";if(!y||ue>uy||ue===uy&&tot(e)>=tot(y))m.set(e.id,e)});return JSON.stringify(Object.assign({},b,a,{items:[...m.values()]}))}
      if(k==="carrera-repaso"&&a&&b&&Array.isArray(a.items)&&Array.isArray(b.items)){const m=new Map();b.items.forEach(e=>e&&e.id!=null&&m.set(e.id,e));a.items.forEach(e=>e&&e.id!=null&&m.set(e.id,newer(e,m.get(e.id))));return JSON.stringify(Object.assign({},b,a,{items:[...m.values()]}))}
      /* simulador de casos: por caso gana el último intento; el mejor puntaje es el más alto; un «reiniciar» borra lo anterior */
      if(k==="sim-gastro-final-v1"&&a&&b&&!Array.isArray(a)&&!Array.isArray(b)){const z=Math.max(a.z||0,b.z||0),p={},best={};for(const id of new Set([...Object.keys(a.p||{}),...Object.keys(b.p||{})])){const e=newer((a.p||{})[id],(b.p||{})[id]);if(e&&(e.u||0)>=z){p[id]=e;const x=[(a.best||{})[id],(b.best||{})[id]].filter(v=>v!=null);best[id]=x.length?Math.max(...x):e.l}}return JSON.stringify(Object.assign({},b,a,{p,best},z?{z}:{}))}
      /* examen de Gastro dx/cl/tx: por pregunta gana la respuesta más reciente; «borrar mi progreso» (z) descarta lo anterior */
      if(k==="examen-gastro-dxtx-mem-v1"&&a&&b&&!Array.isArray(a)&&!Array.isArray(b)){const z=Math.max(a.z||0,b.z||0),p={};for(const id of new Set([...Object.keys(a.p||{}),...Object.keys(b.p||{})])){const e=newer((a.p||{})[id],(b.p||{})[id]);if(e&&(e.u||0)>=z)p[id]=e}return JSON.stringify(Object.assign({},b,a,{p},z?{z}:{}))}
      /* tarjetas repetidas que revisas: por decisión gana la más reciente (deshacer = s:"x", no se revive) */
      /* última guía leída: gana la más reciente, completa */
      if(k==="carrera-ultimo"&&a&&b)return (a.t||0)>=(b.t||0)?l:r;
      /*imagenes*/if(k==="carrera-banco-imagenes"&&a&&b&&a.r&&b.r){const r2=Object.assign({},b.r);for(const id in a.r)r2[id]=newer(a.r[id],b.r[id]);return JSON.stringify(Object.assign({},b,a,{r:r2}))}/*/imagenes*/
      /*algoritmos*/if(k==="carrera-algoritmos"&&a&&b){const j=(x,y)=>{const z=Object.assign({},y);for(const id in x||{})z[id]=newer(x[id],z[id]);return z};return JSON.stringify(Object.assign({},b,a,{r:j(a.r,b.r),m:j(a.m,b.m)}))}/*/algoritmos*/
      /*guardia*/if(k==="carrera-guardia-mias"&&a&&b){const j=(x,y)=>{const z=Object.assign({},y);for(const id in x||{})z[id]=newer(x[id],z[id]);return z};return JSON.stringify(Object.assign({},b,a,{m:j(a.m,b.m),f:newer(a.f,b.f)}))}/*/guardia*/
      /* plan de simulacros del día: igual que carrera-ultimo (gana el más reciente, completo) */
      if(k==="carrera-plan-casos"&&a&&b)return (a.t||0)>=(b.t||0)?l:r;
      if(k==="carrera-depuracion-dec"&&a&&b&&a.d&&b.d){const d=Object.assign({},b.d);for(const id in a.d){const x=a.d[id],y=d[id];if(!y||(x&&(x.t||0)>=(y.t||0)))d[id]=x}return JSON.stringify(Object.assign({},b,a,{d}))}
      if(k==="carrera-repetidas-dec"&&a&&b&&a.d&&b.d){const d=Object.assign({},b.d);for(const id in a.d){const x=a.d[id],y=d[id];if(!y||(x&&(x.t||0)>=(y.t||0)))d[id]=x}return JSON.stringify(Object.assign({},b,a,{d}))}
      /* con base: lo que estaba en la base y uno de los dos aparatos borró, se queda borrado */
      const ids=v=>new Set((Array.isArray(v)?v:[]).filter(e=>e&&e.id!=null).map(e=>e.id));
      const byId=(x,y,bl)=>{const m=new Map();y.forEach(e=>e&&e.id!=null&&m.set(e.id,e));x.forEach(e=>e&&e.id!=null&&m.set(e.id,e));if(Array.isArray(bl)){const hx=ids(x),hy=ids(y);for(const id of ids(bl))if(!hx.has(id)||!hy.has(id))m.delete(id)}return [...m.values()]};
      if(Array.isArray(a)&&Array.isArray(b)&&a.concat(b).every(e=>e&&typeof e==="object"&&"id" in e))return JSON.stringify(byId(a,b,o));
      if(a&&b&&Array.isArray(a.items)&&Array.isArray(b.items))return JSON.stringify(Object.assign({},b,a,{items:byId(a.items,b.items,o&&o.items)}));
      if(a&&b&&Array.isArray(a.exams)&&Array.isArray(b.exams))return JSON.stringify(Object.assign({},b,a,{exams:byId(a.exams,b.exams,o&&o.exams),done:(()=>{const d=Object.assign({},b.done,a.done);if(o&&o.done)for(const x in o.done)if(!(a.done&&x in a.done)||!(b.done&&x in b.done))delete d[x];return d})(),tasks:byId(a.tasks||[],b.tasks||[],o&&o.tasks)}));
      /* banco de casos del entrenador: por pregunta (r) gana la respuesta más reciente (u); los simulacros (s) se juntan por id
         (respeta lo borrado en la base) y se quedan los 30 más recientes, ordenados por u */
      if(k==="carrera-banco-casos"&&a&&b&&a.r&&b.r&&typeof a.r==="object"&&typeof b.r==="object"){
        const r={};for(const id of new Set([...Object.keys(a.r),...Object.keys(b.r)])){const e=newer(a.r[id],b.r[id]);if(e)r[id]=e}
        const sa=Array.isArray(a.s)?a.s:[],sb=Array.isArray(b.s)?b.s:[],s=byId(sa,sb,o&&Array.isArray(o.s)?o.s:null).sort((x,y)=>(x.u||0)-(y.u||0)).slice(-30);
        return JSON.stringify(Object.assign({},b,a,{r,s}))}
      /* lo demás (subrayados, favoritos, casos, datos de la portada…): se junta por partes con la misma regla de tres bandas */
      const isO=v=>v&&typeof v==="object"&&!Array.isArray(v);
      if(isO(a)&&isO(b))return JSON.stringify(deep(a,b,isO(o)?o:null,first));
    }catch(e){}
    return first?r:l;
  }
  function deep(a,b,o,first){
    const J=v=>v===undefined?undefined:JSON.stringify(v),isO=v=>v&&typeof v==="object"&&!Array.isArray(v),out={};
    for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
      const va=a[k],vb=b[k],vo=o?o[k]:undefined,sa=J(va),sb=J(vb),so=J(vo);let v;
      if(sa===sb)v=va;else if(o&&sa===so)v=vb;else if(o&&sb===so)v=va;
      else if(va===undefined||vb===undefined)v=va===undefined?vb:va;
      else if(isO(va)&&isO(vb))v=deep(va,vb,isO(vo)?vo:null,first);
      else if(Array.isArray(va)&&Array.isArray(vb)){
        const all=va.concat(vb),bo=Array.isArray(vo)?vo:null;
        if(all.every(e=>e&&typeof e==="object"&&"id" in e)){const m=new Map();vb.forEach(e=>m.set(e.id,e));va.forEach(e=>m.set(e.id,e));if(bo){const hx=new Set(va.map(e=>e.id)),hy=new Set(vb.map(e=>e.id));for(const e of bo)if(e&&e.id!=null&&(!hx.has(e.id)||!hy.has(e.id)))m.delete(e.id)}v=[...m.values()]}
        else if(all.every(e=>e===null||typeof e!=="object")){const ka=new Set(va.map(J)),kb=new Set(vb.map(J)),gone=new Set(bo?bo.map(J).filter(x=>!ka.has(x)||!kb.has(x)):[]),seen=new Set();v=[];for(const e of va.concat(vb)){const x=J(e);if(gone.has(x)||seen.has(x))continue;seen.add(x);v.push(e)}}
        else v=first?vb:va;
      }else v=first?vb:va;
      if(v!==undefined)out[k]=v;
    }
    return out;
  }
  function merge(B,L,R,first){
    const out={},keys=new Set([...Object.keys(B),...Object.keys(L),...Object.keys(R)]);
    for(const k of keys){
      if(k.startsWith(P)||SKIP.has(k))continue;
      const b=B[k],l=L[k],r=R[k];let v;
      if(l===r)v=l;else if(l===b)v=r;else if(r===b)v=l;else if(l===undefined||r===undefined)v=l===undefined?r:l;else v=both(k,l,r,first,b);
      if(typeof v==="string")out[k]=v;
    }
    return out;
  }
  const same=(a,b)=>{const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>a[k]===b[k])};
  /* copia vieja sin cifrar: se junta con lo de este aparato (sin borrar nada de aquí) */
  async function absorbOld(ids){
    let changed=false,sent=null;const done=[];
    for(const oid of ids){
      const g=await gh("/gists/"+oid),txt=await fileText(g.files&&g.files[FILE]);
      let R0;try{const j=JSON.parse(txt);R0=j&&j.data&&typeof j.data==="object"?j.data:null}catch(e){R0=null}
      if(!R0)continue;/* ilegible: no se junta ni se borra */
      done.push(oid);
      if(g.files&&g.files[SENT])sent=await fileText(g.files[SENT]);
      const L=snap();
      for(const k in R0){
        const v=R0[k];if(k.startsWith(P)||SKIP.has(k)||typeof v!=="string")continue;
        const m=k in L?both(k,L[k],v,false):v;
        if(m!==L[k]){if(!set(k,m))throw Object.assign(new Error("espacio"),{msg:SPACE});/* sin guardarlo no se puede borrar la copia vieja */changed=true}
      }
    }
    return {changed,sent,done};
  }
  async function sync(manual,force){
    if(!token())return;
    if(busy){again=true;return}
    busy=true;paint("…");
    try{
      if(GD)await GD.ready;
      const B0=await loadBase();let id=get(GID),first=!B0,old=[],changed=false,warn="";nokey=false;
      const now=Date.now();
      if(!id||now-(+get(LCHK)||0)>10*60e3){const f=await findGists();if(!id&&f.enc){id=f.enc;set(GID,id)}old=f.old;set(LCHK,String(now))}
      let sentOld=null;
      if(old.length){const a=await absorbOld(old);changed=a.changed;sentOld=a.sent;old=a.done}
      const L=snap();
      if(!id){
        const files={[FILE]:{content:await seal(L)}};if(sentOld)files[SENT]={content:sentOld};
        const g=await gh("/gists",{method:"POST",body:JSON.stringify({description:DESC,public:false,files})});
        set(GID,g.id);if(!await setBase(L))warn=SPACE;
      }else{
        let R,ver=null;
        try{const x=await readRemote(id);R=x.d;ver=x.ver}
        catch(e){
          if(/ 404$/.test(e.message)){del(GID);clearBase();del(LCHK);busy=false;return sync(manual)}
          if(!e.nokey)throw e;
          /* la copia de GitHub está cifrada con otra clave: no se toca (antes se reemplazaba sola y los dos aparatos se pisaban
             uno al otro). Solo se reemplaza si tú lo pides con «Usar lo de este aparato». */
          if(!force){nokey=true;throw Object.assign(new Error("llave"),{msg:"La copia en GitHub está cifrada con otra clave"})}
          R=null;first=true;
        }
        let out=R?merge(B0||{},L,R,first):L,cur=L;
        for(let t=0;;t++){
          /* lo que cambiaste aquí mientras se leía o subía la copia: se junta antes de aplicar (antes se pisaba con lo que llegó) */
          const N=snap();if(!same(N,cur)){out=merge(cur,N,out,false);cur=N}
          const ch=[];
          for(const k of Object.keys(cur))if(!(k in out)){del(k);ch.push(k)}
          let full=false;
          for(const k in out)if(cur[k]!==out[k]){if(set(k,out[k]))ch.push(k);else full=true}
          /* el evento storage no llega a la ventana que escribe: se avisa a mano para que calendario, Estudio, Repaso… relean */
          if(ch.length){changed=true;for(const k of ch){try{dispatchEvent(new StorageEvent("storage",{key:k,oldValue:cur[k]==null?null:cur[k],newValue:out[k]==null?null:out[k],url:location.href}))}catch(e){}}}
          if(full){if(ch.length)arrived();throw Object.assign(new Error("espacio"),{msg:SPACE})}
          cur=out;
          if(R&&same(out,R))break;
          const res=await gh("/gists/"+id,{method:"PATCH",body:JSON.stringify({files:{[FILE]:{content:await seal(out)}}})});
          /* si el otro aparato escribió entre que leímos y escribimos, lo acabamos de pisar: se recupera su versión y se junta */
          const h=res&&res.history||[];
          if(!R||!ver||!h[1]||h[1].version===ver||t>=3)break;
          const R2=(await readGist("/gists/"+id+"/"+h[1].version)).d;
          const m=merge(R,out,R2,false);
          R=out;ver=h[0]&&h[0].version||null;out=m;
        }
        if(!await setBase(out))warn=SPACE;
      }
      /* ya quedó la copia cifrada: se borran las copias viejas sin cifrar */
      for(const oid of old){try{await gh("/gists/"+oid,{method:"DELETE"})}catch(e){}}
      del(P+"gist");del(P+"base");
      if(changed)arrived();
      lastOk=Date.now();set(P+"ok",String(lastOk));lastErr=warn;
    }catch(e){lastErr=e.msg||(e.auth?"La clave no sirve o ya no tiene permiso":navigator.onLine===false?"Sin internet: se sincroniza al volver":"No pude sincronizar ahora")}
    busy=false;paint();
    if(again){again=false;sync()}
  }
  /* lo que llega ya se aplicó (calendario, Estudio, Repaso… se repintan solos); recargar solo si recién abrió la app
     y no hay nada a medias. En segundo plano no se recarga: el aviso sale al volver (antes se perdía un examen en curso). */
  let later=false;
  const midWork=()=>{try{return !!(window.Estudio&&Estudio.busy&&Estudio.busy())}catch(e){return false}};
  function arrived(){
    if(Date.now()-T0<10000&&!document.hidden&&!midWork()){location.reload();return}
    if(document.hidden){later=true;return}
    toast(midWork()?"Llegaron cambios de tu otro aparato (termina tu examen antes de verlos)":"Llegaron cambios de tu otro aparato","Ver",()=>location.reload());
  }
  addEventListener("visibilitychange",()=>{if(!document.hidden&&later){later=false;arrived()}});
  function toast(msg,btn,fn){
    if(document.getElementById("syncToast"))return;
    const d=document.createElement("div");d.id="syncToast";
    d.style.cssText="position:fixed;z-index:99998;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#00543c;color:#fff;font:600 14px system-ui;padding:10px 12px 10px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:12px;align-items:center;max-width:calc(100vw - 32px)";
    d.innerHTML='<span></span><button style="border:0;background:#f26b21;color:#fff;font:700 13px system-ui;padding:7px 14px;border-radius:999px;cursor:pointer;white-space:nowrap"></button>';
    d.querySelector("span").textContent=msg;const b=d.querySelector("button");b.textContent=btn;b.onclick=()=>{d.remove();fn()};
    document.body.appendChild(d);
  }
  window.__medToast=toast;
  window.__medSyncRun=(manual,force)=>sync(manual,force);

  /* ===== botón y panel ===== */
  const css=`#syncBtn{position:fixed;z-index:9990;right:calc(14px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(0,59,42,.88);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25);backdrop-filter:blur(6px)}
#syncBtn svg{width:20px;height:20px}#syncBtn i{position:absolute;right:3px;top:3px;width:9px;height:9px;border-radius:50%;background:#9aa;border:2px solid #003b2a}
#syncBtn.ok i{background:#3ddc84}#syncBtn.err i{background:#f26b21}#syncBtn.run svg{animation:syncspin 1s linear infinite}@keyframes syncspin{to{transform:rotate(360deg)}}
#syncDlg{position:fixed;inset:0;z-index:99997;background:rgba(0,20,14,.55);display:grid;place-items:center;padding:16px}
#syncDlg .card{background:#fffdf8;color:#1d2a24;max-width:440px;width:100%;border-radius:18px;padding:22px 20px;font:15px/1.5 system-ui;box-shadow:0 20px 60px rgba(0,0,0,.4);max-height:calc(100vh - 32px);overflow:auto}
#syncDlg h3{margin:0 0 6px;font:700 19px system-ui;color:#00543c}#syncDlg p{margin:6px 0}#syncDlg ol{padding-left:20px;margin:8px 0}#syncDlg li{margin:6px 0}
#syncDlg a{color:#c4521a;font-weight:600}#syncDlg input{width:100%;box-sizing:border-box;font:14px ui-monospace,monospace;padding:10px 12px;border:1px solid #c9d3cd;border-radius:10px;margin:6px 0;background:#fff;color:#1d2a24}
#syncDlg .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#syncDlg button{border:0;border-radius:999px;padding:9px 16px;font:700 14px system-ui;cursor:pointer;background:#00543c;color:#fff}
#syncDlg button.sec{background:#e8ece9;color:#1d2a24}#syncDlg .st{font-size:13px;color:#5b6b63}#syncDlg .bad{color:#b3401a}
@media (prefers-color-scheme:dark){#syncDlg .card{background:#13201b;color:#e7eee9}#syncDlg input{background:#0c1612;color:#e7eee9;border-color:#2c3d35}#syncDlg button.sec{background:#24332c;color:#e7eee9}#syncDlg .st{color:#9fb2a8}#syncDlg a{color:#ff9a5c}}`;
  const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18 2v4h-4"/><path d="M6 22v-4h4"/></svg>';
  const ago=t=>{if(!t)return "nunca";const m=Math.round((Date.now()-t)/6e4);return m<1?"hace un momento":m<60?"hace "+m+" min":m<1440?"hace "+Math.round(m/60)+" h":"hace "+Math.round(m/1440)+" días"};
  function paint(run){
    const b=document.getElementById("syncBtn");if(!b)return;
    b.className=run?"run":!token()?"":lastErr?"err":"ok";
    b.title=!token()?"Sincronizar Mac y cel":lastErr||("Sincronizado "+ago(lastOk));
    b.hidden=!!location.hash.replace("#","")&&location.hash!=="#inicio";
    const c=document.getElementById("calSync");
    if(c&&token()&&!lastErr&&lastOk){c.classList.add("ok");const s=c.querySelector("span");if(s)s.textContent="Sincronizado con tu Mac y tu cel · "+ago(lastOk)}
    const d=document.getElementById("syncDlg");if(d&&!run)render(d);
  }
  function render(d){
    const c=d.querySelector(".card");
    if(token()){
      c.innerHTML=`<h3>Sincronización activa</h3><p>Tus exámenes, plan de estudio, material y avances de las guías se comparten entre todos los aparatos donde pegaste esta clave.</p>
<p class="st ${lastErr?"bad":""}" style="${!lastErr&&Date.now()-flash<5000?"color:#0a7a4f;font-weight:700":""}">${lastErr||(Date.now()-flash<5000?"✓ Listo, todo está al día en este aparato":"Última sincronización: "+ago(lastOk))}</p>
<div class="row"><button data-a="now">Sincronizar ahora</button><button class="sec" data-a="close">Cerrar</button></div>
${nokey?`<p>Tu otro aparato guardó la copia con una clave distinta, así que no la toqué. Si cambiaste de clave, pega la nueva también en el otro aparato. Si <b>este</b> aparato es el que está más al día, puedes reemplazar la copia con lo de aquí: lo del otro aparato no se borra, se junta cuando le pongas esta misma clave.</p><div class="row"><button class="sec" data-a="replace">Usar lo de este aparato</button></div>`:""}
${pushHTML()}
<p class="st" style="margin-top:16px">¿Cambiaste de clave? <a href="#" data-a="off">Desconectar este aparato</a></p>`;
    }else{
      c.innerHTML=`<h3>Sincronizar Mac y cel</h3><p>Tus exámenes, plan, material y avances se guardan cifrados en un archivo privado de tu cuenta de GitHub, y tus aparatos lo comparten. Se hace una sola vez:</p>
<ol><li><a href="https://github.com/settings/tokens/new?scopes=gist&description=Carrera%20de%20Medicina" target="_blank" rel="noopener">Abre esta página de GitHub</a> (ya trae todo marcado).</li><li>En <b>Expiration</b> elige <b>No expiration</b>, baja hasta el final y presiona <b>Generate token</b>.</li><li>Copia la clave que empieza con <b>ghp_</b> y pégala aquí. Usa la misma en tu Mac y en tu cel.</li></ol>
<input placeholder="ghp_…" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="st bad" hidden></p>
<div class="row"><button data-a="go">Conectar</button><button class="sec" data-a="close">Cerrar</button></div>`;
    }
  }
  /* ===== avisos en el cel (Web Push) ===== */
  const canPush=()=>location.protocol!=="app:"&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
  const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const pushOn=()=>!!get(P+"pushdev")&&window.Notification&&Notification.permission==="granted";
  function pushHTML(){
    if(location.protocol==="app:")return `<p class="st">En esta Mac los avisos los manda la app (menú Avisos).</p>`;
    if(!canPush())return `<h3 style="margin-top:18px;font-size:16px">Avisos en este cel</h3><p class="st">${/iPhone|iPad/.test(navigator.userAgent)&&!standalone()?"Para recibir avisos, primero agrega la app a tu pantalla de inicio (Compartir → Agregar a pantalla de inicio) y ábrela desde ese ícono.":"Este navegador no permite avisos."}</p>`;
    if(!pushOn())return `<h3 style="margin-top:18px;font-size:16px">Avisos en este cel</h3><p>Exámenes, plan de estudio, fechas escolares y partidos, aunque la app esté cerrada.</p><p class="st bad" id="pushErr" hidden></p><div class="row"><button data-a="push">Activar avisos</button></div>`;
    return `<h3 style="margin-top:18px;font-size:16px">Avisos en este cel: activados</h3>${get(P+"secret")?`<p class="st">GitHub te los manda (pueden llegar unos minutos tarde).</p>`:`<p><b>Último paso, una sola vez:</b> para que GitHub pueda mandarte los avisos necesita tu misma clave.</p><ol><li><a href="https://github.com/marcosreinah88-design/medicina-udlap-app/settings/secrets/actions/new" target="_blank" rel="noopener">Abre esta página de GitHub</a>.</li><li>En <b>Name</b> escribe <b>MED_SYNC</b>.</li><li>En <b>Secret</b> pega tu clave (la misma ghp_…) y presiona <b>Add secret</b>.</li></ol><div class="row"><button class="sec" data-a="secret">Ya la guardé</button></div>`}<div class="row"><button class="sec" data-a="ptest">Probar un aviso aquí</button><button class="sec" data-a="poff">Apagar avisos en este cel</button></div>`;
  }
  const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const ub64=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");s+="===".slice((s.length+3)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
  async function vapid(){
    let v=null;try{v=JSON.parse(get("medicina-push-vapid")||"null")}catch(e){}
    if(v&&v.publicKey&&v.privateKey)return v;
    const k=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign"]);
    const pub=b64u(await crypto.subtle.exportKey("raw",k.publicKey)),jwk=await crypto.subtle.exportKey("jwk",k.privateKey);
    v={publicKey:pub,privateKey:jwk.d};set("medicina-push-vapid",JSON.stringify(v));return v;
  }
  async function pushEnable(){
    const perm=await Notification.requestPermission();
    if(perm!=="granted")throw new Error("Sin permiso: actívalo en Ajustes → Notificaciones → Carrera de Medicina.");
    await sync(true);
    const v=await vapid(),reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(sub&&b64u(sub.options&&sub.options.applicationServerKey||new ArrayBuffer(0))!==v.publicKey){try{await sub.unsubscribe()}catch(e){}sub=null}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(v.publicKey)});
    const dev=get(P+"pushdev")||("cel-"+Math.random().toString(36).slice(2,10));
    let subs=[];try{subs=JSON.parse(get("medicina-push-subs")||"[]")}catch(e){}
    subs=subs.filter(x=>x&&x.id!==dev).concat([{id:dev,sub:sub.toJSON(),ua:navigator.userAgent.slice(0,120),t:Date.now()}]);
    set("medicina-push-subs",JSON.stringify(subs));set(P+"pushdev",dev);
    await sync(true);
  }
  async function pushOff(){
    const dev=get(P+"pushdev");
    try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch(e){}
    let subs=[];try{subs=JSON.parse(get("medicina-push-subs")||"[]")}catch(e){}
    set("medicina-push-subs",JSON.stringify(subs.filter(x=>x&&x.id!==dev)));del(P+"pushdev");await sync(true);
  }
  function open(){
    let d=document.getElementById("syncDlg");if(d)return;
    d=document.createElement("div");d.id="syncDlg";d.innerHTML='<div class="card" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(d);render(d);
    d.addEventListener("click",async ev=>{
      if(ev.target===d){d.remove();return}
      const a=ev.target.closest("[data-a]");if(!a)return;
      const k=a.dataset.a;
      if(k==="close")d.remove();
      else if(k==="now"){a.disabled=true;a.textContent="Sincronizando…";await sync(true);flash=Date.now();render(d);setTimeout(()=>{const x=document.getElementById("syncDlg");if(x)render(x)},5200)}
      else if(k==="off"){ev.preventDefault();[P+"token",GID,BASE,LCHK,P+"gist",P+"base",P+"ok",P+"secret"].forEach(del);clearBase();kc=null;lastOk=0;lastErr="";paint()}
      else if(k==="push"){a.disabled=true;a.textContent="Activando…";try{await pushEnable()}catch(er){render(d);const e=d.querySelector("#pushErr");if(e){e.hidden=false;e.textContent=er.message&&/[áéíóú]|Sin/.test(er.message)?er.message:"No se pudo activar: "+(er.message||er)}return}render(d)}
      else if(k==="replace"){a.disabled=true;a.textContent="Reemplazando…";await sync(true,true);flash=Date.now();render(d)}
      else if(k==="secret"){set(P+"secret","1");render(d)}
      else if(k==="poff"){await pushOff();render(d)}
      else if(k==="ptest"){try{const reg=await navigator.serviceWorker.ready;reg.showNotification("Aviso de prueba",{body:"Así te van a llegar los avisos de exámenes, plan, fechas escolares y partidos.",icon:"icon-192.png"})}catch(e){}}
      else if(k==="go"){
        const v=d.querySelector("input").value.trim(),e=d.querySelector(".bad");
        if(!/^(ghp_|github_pat_)[A-Za-z0-9_]{20,}$/.test(v)){e.hidden=false;e.textContent="Esa no parece una clave de GitHub (empieza con ghp_).";return}
        a.disabled=true;a.textContent="Conectando…";set(P+"token",v);[GID,LCHK,P+"base",P+"gist"].forEach(del);clearBase();
        await sync(true);
        if(lastErr&&!nokey){const er=lastErr;del(P+"token");lastErr="";render(d);const e2=d.querySelector(".bad");e2.hidden=false;e2.textContent=er}
      }
    });
  }
  function mount(){
    const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
    const b=document.createElement("button");b.id="syncBtn";b.type="button";b.setAttribute("aria-label","Sincronizar Mac y cel");b.innerHTML=ICON+"<i></i>";b.onclick=open;
    document.body.appendChild(b);paint();
    addEventListener("hashchange",()=>paint());addEventListener("popstate",()=>paint());
  }
  if(document.readyState==="loading")addEventListener("DOMContentLoaded",mount);else mount();
  /* cuándo sincroniza: al abrir, al volver a la app, cada minuto, y unos segundos después de cualquier cambio */
  setTimeout(()=>sync(),1200);
  addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
  addEventListener("online",()=>sync());
  setInterval(()=>{if(!document.hidden)sync()},60000);
  setInterval(()=>{if(token()&&!busy&&!document.hidden&&!same(snap(),BC||{}))sync()},5000);
  setInterval(()=>paint(),30000);
})();
