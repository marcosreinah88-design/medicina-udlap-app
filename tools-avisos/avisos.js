/* Carrera de Medicina · avisos al celular (Web Push) con la nube (Supabase).
   Lo que sube el cel: su suscripción push y la HORA de cada aviso con un código opaco
   (SHA-256 de una sal del aparato, 16 caracteres). El TEXTO (título, cuerpo, ruta) nunca sale del cel:
   se guarda en IndexedDB "med-avisos" (almacén "t", llave = código) y sw.js lo busca al llegar el aviso.
   Lista de avisos: localStorage "medicina-avisos" (la escribe la página).
   Estado local con prefijo "__medsync_" (no se sincroniza ni entra al respaldo).
   Expone window.MedAvisos. Se carga ANTES de sync.js (sync.js lo usa para el botón de avisos). */
(()=>{
  if(window.MedAvisos)return;
  const API=(window.__MEDAVISOS_API||"https://anxlfgusyvubstldzyvr.supabase.co").replace(/\/$/,"");
  /* llave pública (publishable) del proyecto: es pública, no es un secreto */
  const PUB="sb_publishable_fF6qxjPp8MI8svMrI2bUNw_nnTNO-Gl";
  const P="__medsync_",LISTA="medicina-avisos",DB="med-avisos",ST="t";
  const HORA=3600000,DIA=86400000,MAX=190,REINTENTO=5*60000,CADA_12H=12*HORA;

  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(P+k)||"";if(v==="")localStorage.removeItem(P+k);else localStorage.setItem(P+k,v);}catch(e){}return "";};
  const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const unb64u=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");s+="===".slice((s.length+3)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0));};
  const rnd=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
  const esp=msg=>{const e=new Error(msg);e.esp=true;return e;};
  const NO_ACT="No se pudieron activar los avisos. Revisa tu internet e inténtalo otra vez.";

  /* secreto del aparato (32 bytes al azar, 43 caracteres) y sal del código (16 bytes, 22 caracteres) */
  const secreto=()=>{let a=ls("av_a");if(!/^[\w-]{43}$/.test(a)){a=rnd(32);ls("av_a",a);}return a;};
  const sal=()=>{let s=ls("av_s");if(!/^[\w-]{22}$/.test(s)){s=rnd(16);ls("av_s",s);}return s;};
  /* código opaco: base64url(SHA-256(sal+"|"+id+"|"+at)) a 16 caracteres */
  const codigo=(id,at)=>crypto.subtle.digest("SHA-256",new TextEncoder().encode(sal()+"|"+id+"|"+at)).then(h=>b64u(h).slice(0,16));
  const activo=()=>ls("av_on")==="1";
  const soportado=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
  const listo=()=>soportado();

  /* ---- textos en este celular (IndexedDB) ---- */
  function abreDB(){return new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(ST))r.result.createObjectStore(ST);};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);}catch(e){no(e);}});}
  /* guarda los textos ANTES de subir y borra los de avisos que pasaron hace más de 4 h */
  async function guardaTextos(L){
    const db=await abreDB();
    try{
      await new Promise((ok,no)=>{
        const tx=db.transaction(ST,"readwrite"),st=tx.objectStore(ST),lim=Date.now()-4*HORA;
        const cur=st.openCursor();
        cur.onsuccess=()=>{const c=cur.result;if(!c)return;if(c.value&&c.value.at<lim)c.delete();c.continue();};
        for(const x of L)st.put({title:x.title,body:x.body,route:x.route,id:x.id,at:x.at},x.k);
        tx.oncomplete=()=>ok();tx.onerror=tx.onabort=()=>no(tx.error||new Error("db"));
      });
    }finally{db.close();}
  }
  const borraDB=()=>new Promise(ok=>{try{const r=indexedDB.deleteDatabase(DB);r.onsuccess=r.onerror=r.onblocked=()=>ok();}catch(e){ok();}});

  /* ---- lista: los avisos de los próximos 31 días (máx. 190) + el de prueba si está pendiente ---- */
  function listaRaw(now){
    let L=[];try{L=JSON.parse(localStorage.getItem(LISTA)||"[]")}catch(e){}
    if(!Array.isArray(L))L=[];
    return L.filter(x=>x&&typeof x.id==="string"&&Number.isFinite(+x.at)&&+x.at>now&&+x.at<now+31*DIA)
      .sort((a,b)=>a.at-b.at).slice(0,MAX);
  }
  async function listaCon(){
    const now=Date.now();
    let pr=null;try{pr=JSON.parse(ls("av_pr")||"null")}catch(e){}
    if(pr&&!(+pr.at>now)){ls("av_pr","");pr=null;}
    const base=listaRaw(now);
    if(pr)base.push({id:pr.id,at:+pr.at,title:pr.title,body:pr.body,route:"calendario"});
    return Promise.all(base.map(async x=>{const at=Math.round(+x.at);return {k:await codigo(x.id,at),at,id:x.id,
      title:String(x.title||"").slice(0,120),body:String(x.body||"").slice(0,240),route:String(x.route||"calendario").slice(0,60)};}));
  }
  const huella=async(endpoint,L)=>b64u(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(endpoint+"|"+L.map(x=>x.k+"@"+x.at).join(",")))).slice(0,22);

  /* ---- nube ---- */
  async function rpc(fn,body){
    const r=await fetch(API+"/rest/v1/rpc/"+fn,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
      headers:{"apikey":PUB,"content-type":"application/json"},body:JSON.stringify(body)});
    if(!r.ok)throw new Error("nube "+r.status);
    return r;
  }
  async function traeClave(){
    const r=await fetch(API+"/functions/v1/med-avisos",{headers:{"apikey":PUB},credentials:"omit",referrerPolicy:"no-referrer"});
    let j={};try{j=await r.json()}catch(e){}
    if(!j||typeof j.pub!=="string"||!/^[\w-]{87}$/.test(j.pub))throw esp("Los avisos todavía no están listos en el servidor. Intenta más tarde.");
    return j.pub;
  }

  /* sube la suscripción y las horas (reemplaza todo lo de la nube). Sin gate de «activo»: lo usa activar() */
  let corriendo=null,reintento=0;
  function subeYa(forzar){
    if(corriendo)return corriendo;
    corriendo=(async()=>{
      clearTimeout(reintento);reintento=0;
      if(!("serviceWorker" in navigator))return false;
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      if(!sub){ls("av_on","");return false;}
      const j=sub.toJSON();
      const L=await listaCon();
      const sig=await huella(j.endpoint,L);
      const ult=+ls("av_t")||0;
      if(!forzar&&sig===ls("av_sig")&&Date.now()-ult<CADA_12H)return true;
      await guardaTextos(L);
      await rpc("med_avisos_guardar",{p_a:secreto(),p_sub:{endpoint:j.endpoint,keys:{p256dh:j.keys.p256dh,auth:j.keys.auth}},
        p_items:L.map(x=>({at:x.at,k:x.k}))});
      ls("av_sig",sig);ls("av_t",String(Date.now()));
      return true;
    })().catch(()=>{
      /* si falla, reintenta sola en 5 min (solo si sigue encendido) */
      if(activo())reintento=setTimeout(()=>sube(false),REINTENTO);
      return false;
    }).finally(()=>{corriendo=null;});
    return corriendo;
  }
  function sube(forzar){if(!activo())return Promise.resolve(false);return subeYa(!!forzar);}

  /* ---- activar / apagar ---- */
  async function activar(){
    if(!soportado())throw esp("Este navegador no permite avisos.");
    /* el permiso se pide primero, todavía dentro del toque (Safari lo exige) */
    const permiso=await Notification.requestPermission();
    if(permiso!=="granted")throw esp("Sin permiso: actívalo en Ajustes → Notificaciones → Carrera de Medicina.");
    let pub;
    try{pub=await traeClave();}catch(e){if(e&&e.esp)throw e;throw esp(NO_ACT);}
    try{
      const reg=await navigator.serviceWorker.ready;
      let sub=await reg.pushManager.getSubscription();
      if(sub){
        const k=sub.options&&sub.options.applicationServerKey;
        if(!(k&&b64u(k)===pub)){try{await sub.unsubscribe()}catch(e){}sub=null;}
      }
      if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64u(pub)});
    }catch(e){throw esp(NO_ACT);}
    const ok=await subeYa(true);
    if(!ok)throw esp(NO_ACT);
    ls("av_on","1");
    return true;
  }
  async function apagar(){
    /* primero se apaga para que nada nuevo suba; luego se espera lo que estuviera subiendo */
    ls("av_on","");
    if(corriendo)await corriendo.catch(()=>{});
    const secret=ls("av_a");
    try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}catch(e){}
    if(/^[\w-]{43}$/.test(secret)){try{await rpc("med_avisos_borrar",{p_a:secret})}catch(e){}}
    clearTimeout(reintento);reintento=0;
    ls("av_a","");ls("av_s","");ls("av_sig","");ls("av_t","");ls("av_pr","");
    await borraDB();
    return true;
  }
  /* aviso de prueba: sale en 60 s; devuelve true/false */
  async function prueba(){
    if(!activo())return false;
    if(corriendo)await corriendo.catch(()=>{});
    const at=Date.now()+60000;
    ls("av_pr",JSON.stringify({id:"prueba-"+at,at,title:"Aviso de prueba",body:"Si ves esto, tus avisos ya llegan a este cel.",route:"calendario"}));
    return subeYa(true);
  }

  /* ---- cuándo sube sola ---- */
  if(typeof document!=="undefined"){
    let ultimo=null;try{ultimo=localStorage.getItem(LISTA)}catch(e){}
    let deb=0;
    setTimeout(()=>sube(false),4000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)sube(false);});
    addEventListener("online",()=>sube(false));
    /* barato: solo compara el texto de la lista; si cambió, sube 5 s después del último cambio */
    setInterval(()=>{let v=null;try{v=localStorage.getItem(LISTA)}catch(e){}
      if(v!==ultimo){ultimo=v;clearTimeout(deb);deb=setTimeout(()=>sube(false),5000);}},5000);
  }

  window.MedAvisos={activo,activar,apagar,sube,prueba,listo};
})();
