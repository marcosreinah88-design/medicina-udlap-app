/* Carrera de Medicina · guardado seguro en este aparato. Va antes de sync.js; lo conecta tools-velocidad/patch_guardado.py.
   Las páginas siguen leyendo y guardando en localStorage como siempre. Esto agrega, en IndexedDB (cabe mucho más):
   1) «base»: la copia interna de la sincronización, que antes ocupaba la mitad del espacio de localStorage.
   2) «copia»: copia de rescate de todo lo guardado; si localStorage aparece vacío se regresa sola. Además una por día (las últimas 3).
   3) «pend»: lo que no cupo; se avisa y se vuelve a intentar en vez de perderse en silencio.
   Todo vive en este aparato; si IndexedDB no sirve, la app funciona como antes. */
(()=>{
  if(window.Guardado)return;
  const P="__medsync_",VIVO=P+"vivo",NO=new Set([P+"base2",P+"bid",P+"base",P+"lchk",P+"ok",VIVO]),DIAS=3;
  const crudoSet=Storage.prototype.setItem,LS=(()=>{try{return window.localStorage}catch(e){return null}})();
  const get=k=>{try{return LS.getItem(k)}catch(e){return null}};
  const crudo=(k,v)=>{try{crudoSet.call(LS,k,v);return true}catch(e){return false}};
  /* ===== IndexedDB, con tope de tiempo: en iPhone a veces no contesta ===== */
  let dbP=null;
  const tope=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("tiempo")),ms))]);
  const abre=()=>dbP||(dbP=tope(new Promise((ok,no)=>{const r=indexedDB.open("carrera-medicina",1);
    r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onerror=()=>no(r.error);
    r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();dbP=null};d.onclose=()=>{dbP=null};ok(d)}}),4000).catch(e=>{dbP=null;throw e}));
  const op=(modo,f)=>abre().then(d=>tope(new Promise((ok,no)=>{const t=d.transaction("kv",modo),r=f(t.objectStore("kv"));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error||new Error("idb"))}),8000)).catch(e=>{dbP=null;throw e});
  const lee=k=>op("readonly",s=>s.get(k)),pon=(k,v)=>op("readwrite",s=>s.put(v,k)),quita=k=>op("readwrite",s=>s.delete(k)),llaves=()=>op("readonly",s=>s.getAllKeys());
  /* ===== copia de rescate ===== */
  function foto(){const o={};try{for(let i=0;i<LS.length;i++){const k=LS.key(i);if(k&&!NO.has(k))o[k]=LS.getItem(k)}}catch(e){return null}return o}
  const mismo=(a,b)=>{const x=Object.keys(a),y=Object.keys(b);return x.length===y.length&&x.every(k=>a[k]===b[k])};
  const dia=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
  let ultima=null,cuando=0,listo=false,copiando=null;
  function copia(){
    if(!listo||!LS||!get(VIVO))return Promise.resolve(false);/* sin la marca, localStorage se vació: no se pisa la copia buena */
    if(copiando)return copiando;
    const d=foto();if(!d||!Object.keys(d).length||ultima&&mismo(ultima,d))return Promise.resolve(false);
    const t=Date.now(),h="copia-"+dia();
    return copiando=op("readwrite",s=>{s.put({t,d},"copia");const x={};for(const k in d)if(!k.startsWith(P))x[k]=d[k];/* las diarias van sin claves */return s.put({t,d:x},h)}).then(()=>{ultima=d;cuando=t;return llaves()})
      .then(ks=>Promise.all(ks.filter(k=>/^copia-/.test(k)).sort().slice(0,-DIAS).map(quita))).then(()=>true,()=>false).then(r=>{copiando=null;return r});
  }
  async function rescata(){
    const c=await lee("copia").catch(()=>null);
    if(get(VIVO)){if(c&&c.d){ultima=c.d;cuando=c.t}return false}
    try{LS.removeItem(P+"bid")}catch(e){}/* localStorage se vació (o es la primera vez): la base de la sincronización ya no corresponde */
    let n=0;const falta=[];
    if(c&&c.d){
      for(const k in c.d){const hoy=get(k);let v=c.d[k];
        if(hoy===v)continue;
        if(hoy!=null&&window.__medMerge)try{v=window.__medMerge(k,c.d[k],hoy)}catch(e){}
        if(typeof v==="string"){if(crudo(k,v))n++;else falta.push([k,v])}}
    }
    /* lo que no cupo queda pendiente (se guarda antes de poner la marca, para que la copia buena no se pise) */
    if(falta.length){await cargaP();for(const [k,v] of falta)pend[k]={v,was:get(k),t:Date.now()};await pon("pend",pend)}
    crudo(VIVO,"1");return n>0;
  }
  /* ===== lo que no cupo ===== */
  let pend=null;
  const cargaP=async()=>pend||(pend=await lee("pend").catch(()=>null)||{});
  async function noCupo(k,v){const was=get(k);await cargaP();pend[k]={v,was:pend[k]&&pend[k].was===was?pend[k].was:was,t:Date.now()};
    let bien=true;await pon("pend",pend).catch(()=>{bien=false});avisa(bien)}
  async function reintenta(){
    await cargaP();const ks=Object.keys(pend);if(!ks.length)return 0;let n=0;
    for(const k of ks){const p=pend[k],hoy=get(k);let v=p.v;
      if(hoy==null&&p.was!=null){delete pend[k];n++;continue}/* lo borraste después: no se revive */
      if(hoy!=null&&hoy!==p.was&&hoy!==p.v)try{v=window.__medMerge?window.__medMerge(k,hoy,p.v):hoy}catch(e){v=hoy}
      if(hoy===v||crudo(k,v)){delete pend[k];n++;if(hoy!==v)try{dispatchEvent(new StorageEvent("storage",{key:k,oldValue:hoy,newValue:v,url:location.href}))}catch(e){}}}
    if(n)await pon("pend",pend).catch(()=>{});return n;
  }
  let ava=0;
  function avisa(bien){if(Date.now()-ava<10*60e3||!document.body)return;ava=Date.now();
    const t=bien?"Se llenó el espacio de la app en este aparato. Tu último avance quedó en la copia de rescate; descarga un respaldo.":"Se llenó el espacio de la app en este aparato y lo último no se guardó. Descarga un respaldo.";
    if(window.__medToast)window.__medToast(t,"Respaldo",()=>{location.hash="ajustes"})}
  /* todas las páginas (también dentro de los marcos) guardan con setItem: si falla por espacio se rescata aquí. El error sigue saliendo igual. */
  function vigila(w){try{
    const S=w.Storage.prototype,o=S.setItem;if(o.__med)return;
    const f=function(k,v){try{return o.call(this,k,v)}catch(e){try{if(this===w.localStorage&&!String(k).startsWith(P))noCupo(String(k),String(v))}catch(_){}throw e}};
    f.__med=1;S.setItem=f;
    const marcos=d=>d.querySelectorAll("iframe").forEach(x=>{try{if(x.contentWindow)vigila(x.contentWindow)}catch(e){}});
    w.document.addEventListener("load",ev=>{const x=ev.target;if(x&&x.tagName==="IFRAME")try{vigila(x.contentWindow)}catch(e){}},true);marcos(w.document);
  }catch(e){}}
  /* ===== arranque ===== */
  const puede=!!LS&&typeof indexedDB!=="undefined";
  const ready=!puede?Promise.resolve(false):(async()=>{
    try{await abre()}catch(e){return false}
    /* sync.js (que carga después) da las reglas para juntar */
    if(document.readyState==="loading")await new Promise(z=>document.addEventListener("DOMContentLoaded",z,{once:true}));
    const hubo=await rescata().catch(()=>false);await reintenta().catch(()=>{});listo=true;
    if(hubo){let ya=true;try{ya=Date.now()-(+sessionStorage.getItem("med-rescate")||0)<60e3;sessionStorage.setItem("med-rescate",String(Date.now()))}catch(e){}if(!ya){location.reload();return new Promise(()=>{})}}
    setTimeout(copia,8000);return true;
  })();
  if(puede){
    vigila(window);
    setInterval(()=>{if(!document.hidden){reintenta().catch(()=>{});copia()}},60e3);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)copia()});addEventListener("pagehide",()=>{copia()});
    /* pedirle al sistema que no borre los datos de la app cuando falte espacio */
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{})}catch(e){}
  }
  function usado(){let n=0;try{for(let i=0;i<LS.length;i++){const k=LS.key(i);n+=k.length+(LS.getItem(k)||"").length}}catch(e){}return n}
  window.Guardado={ready,lee,pon,quita,crudo,copia,reintenta,usado,cuando:()=>cuando,pendientes:()=>pend?Object.keys(pend).length:0,
    copias:async()=>{const ks=(await llaves()).filter(k=>/^copia-/.test(k)).sort().reverse(),r=[];for(const k of ks){const c=await lee(k);if(c&&c.d){for(const x in c.d)if(x.startsWith(P))delete c.d[x];/* sin claves */r.push(c)}}return r}};
})();
