/* Carrera de Medicina · funciona sin internet.
   1) Al instalarse guarda lo básico (portada, tipografías, scripts) para que la app abra sin internet.
   2) Después baja el resto (semestres y guías) poco a poco; si se corta, sigue donde se quedó.
   3) Cada vez que se abre la app revisa manifest.json y solo baja los archivos que cambiaron.
   No hay que cambiar nada aquí al publicar: la versión sale de manifest.json. */
const C="med-offline",H="__hashes";
const scope=()=>self.registration.scope;
const urlOf=f=>new URL(f.split("/").map(encodeURIComponent).join("/"),scope()).href;
const skip=f=>f==="_headers"||f==="sw.js"||f==="manifest.json"||f==="manifest.sig";
const basic=f=>!f.includes("/")||f.startsWith("fonts/")||(f.startsWith("img/")&&!f.startsWith("img/estados/"));/* los paisajes de los estados bajan después, con las guías */

async function getManifest(){
  const r=await fetch(new URL("manifest.json",scope()).href+"?t="+Date.now(),{cache:"no-store"});
  if(!r.ok)throw new Error("manifest");
  return r.json();
}
async function readHashes(cache){const r=await cache.match(H);return r?r.json():{}}
async function fetchOk(url){
  let err;
  for(let i=0;i<3;i++){
    try{const r=await fetch(url,{cache:"no-cache"});if(r.ok&&!r.redirected)return r;err=new Error(r.status)}catch(e){err=e}
    await new Promise(z=>setTimeout(z,800*(i+1)));
  }
  throw err;
}
/* baja f y revisa que sea justo la versión del manifiesto (sha256); si el CDN todavía da la vieja, la pide otra vez sin caché */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function fetchVerified(f,want){
  for(const u of [urlOf(f),urlOf(f)+"?v="+want.slice(0,12)]){
    const r=u===urlOf(f)?await fetchOk(u):await fetch(u,{cache:"reload"});
    if(!r.ok)continue;
    const body=await r.arrayBuffer();
    if(hex(await crypto.subtle.digest("SHA-256",body))===want)return new Response(body,{headers:r.headers});
  }
  throw new Error("versión vieja: "+f);
}
/* copia lo que ya estaba en cachés viejas (versiones anteriores de este sw) para no volver a bajarlo */
async function adoptOld(cache,man,hashes){
  for(const k of await caches.keys()){
    if(k===C||!k.startsWith("med-"))continue;
    const old=await caches.open(k);const r=await old.match(H);const oh=r?await r.json():{};
    for(const f in man.files){
      if(hashes[f]===man.files[f]||oh[f]!==man.files[f])continue;
      const hit=await old.match(urlOf(f));if(hit){await cache.put(urlOf(f),hit);hashes[f]=man.files[f]}
    }
  }
}
/* versión de la portada guardada: cambia solo si cambió alguno de sus archivos. pwa.js la compara con la que tiene abierta */
async function appVer(hashes){
  const t=Object.keys(hashes).filter(basic).sort().map(f=>f+hashes[f]).join();
  return t?hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t))).slice(0,16):"";
}
async function tell(msg){for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(msg)}

/* baja lo que falte o haya cambiado; onlyBasic=true solo lo necesario para abrir */
let running=null,runningFull=false,again=false;
function sync(onlyBasic){
  if(running){
    if(onlyBasic)return running;
    if(runningFull){again=true;return running}
    return running.catch(()=>{}).then(()=>sync(false));
  }
  again=false;
  runningFull=!onlyBasic;
  running=(async()=>{
    const man=await getManifest();
    const cache=await caches.open(C);
    const hashes=await readHashes(cache);
    await adoptOld(cache,man,hashes);
    const want=Object.keys(man.files).filter(f=>!skip(f)&&(!onlyBasic||basic(f)));
    const todo=want.filter(f=>hashes[f]!==man.files[f]).sort((a,b)=>basic(b)-basic(a));
    let done=0,failed=0,lastSave=Date.now();
    const save=()=>cache.put(H,new Response(JSON.stringify(hashes)));
    /* la portada va primero y completa: se baja todo y se guarda junto, para no mezclar archivos de dos versiones.
       Si algo falla no se guarda nada de la portada y se intenta en la siguiente revisión; las guías sí avanzan. */
    const port=todo.filter(basic),resto=todo.filter(f=>!basic(f)),listos=[];let portOk=true;
    if(port.length){
      const q=port.slice();
      try{await Promise.all(Array.from({length:6},async()=>{while(q.length){const f=q.shift();listos.push([f,await fetchVerified(f,man.files[f])])}}));
        for(const [f,r] of listos){await cache.put(urlOf(f),r);hashes[f]=man.files[f]}
        done+=port.length;await save();
      }catch(e){if(onlyBasic)throw e;portOk=false;failed+=port.length;q.length=0}
    }
    if(!onlyBasic&&portOk)tell({type:"med-app",v:await appVer(hashes)});
    const queue=onlyBasic?[]:resto;
    await Promise.all(Array.from({length:4},async()=>{
      while(queue.length){
        const f=queue.shift();
        try{await cache.put(urlOf(f),await fetchVerified(f,man.files[f]));hashes[f]=man.files[f]}
        catch(e){failed++}
        done++;
        if(Date.now()-lastSave>3000){lastSave=Date.now();await save();if(!onlyBasic)tell({type:"med-progress",done,total:todo.length})}
      }
    }));
    if(!onlyBasic){
      for(const f of Object.keys(hashes))if(!(f in man.files)){delete hashes[f];await cache.delete(urlOf(f))}
    }
    await save();
    const r={complete:!onlyBasic&&failed===0,downloaded:todo.length-failed,failed,portada:portOk};
    if(!onlyBasic)tell({type:"med-synced",...r});
    return r;
  })().finally(()=>{running=null;runningFull=false});
  /* si pidieron revisar otra vez mientras bajaba (por ejemplo, volvió el internet), repite una vez */
  running.then(r=>{if(again&&!r.complete)return sync(false)}).catch(()=>{});
  return running;
}

self.addEventListener("install",ev=>ev.waitUntil(sync(true).then(()=>self.skipWaiting())));
self.addEventListener("activate",ev=>ev.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C&&k.startsWith("med-"))await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("message",ev=>{
  if(ev.data==="sync")ev.waitUntil(sync(false).catch(()=>tell({type:"med-synced",offline:true})));
  else if(ev.data==="version")ev.waitUntil(caches.open(C).then(readHashes).then(appVer).then(v=>ev.source&&ev.source.postMessage({type:"med-version",v})));
  else if(ev.data==="skip")self.skipWaiting();
});
self.addEventListener("fetch",ev=>{
  const u=new URL(ev.request.url);
  if(ev.request.method!=="GET"||u.origin!==location.origin)return;
  const sp=new URL(scope()).pathname;
  if(!u.pathname.startsWith(sp))return;
  let rel=decodeURIComponent(u.pathname.slice(sp.length));
  if(rel===""||rel.endsWith("/"))rel+=rel===""&&ev.request.mode==="navigate"?"app.html":"index.html";
  if(rel==="manifest.json"||rel==="manifest.sig"||rel==="sw.js")return;
  ev.respondWith((async()=>{
    const cache=await caches.open(C);
    const hit=await cache.match(urlOf(rel));
    if(hit)return hit;
    try{
      const r=await fetch(ev.request);
      /* lo que se abra con internet también queda guardado */
      if(r.ok&&!r.redirected&&r.type==="basic")cache.put(urlOf(rel),r.clone()).catch(()=>{});
      return r;
    }catch(e){
      /* sin internet: la portada solo para la ventana principal (en un marco saldría el hub entero adentro) */
      if(ev.request.mode==="navigate"&&ev.request.destination!=="iframe"&&ev.request.destination!=="frame"){const a=await cache.match(urlOf("app.html"));if(a)return a}
      return new Response("Sin internet",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
  })());
});
/* avisos (Web Push). La nube (Supabase) manda solo {k}: un código y la hora; el texto está en este celular
   (IndexedDB "med-avisos", almacén "t", lo guarda avisos.js). El formato viejo {id,title,body,route} sigue sirviendo.
   Safari exige mostrar SIEMPRE un aviso por cada push: si el texto no aparece en 3 s, sale uno genérico. */
/* sello propio: vibración "ta-ta-taaa" (Android), siempre con sonido, y si la app está abierta suena su campanita (pwa.js) */
const VIBRA=[90,60,90,60,260];
function avTexto(k){return Promise.race([new Promise(ok=>{try{const r=indexedDB.open("med-avisos",1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("t"))r.result.createObjectStore("t");};
  r.onsuccess=()=>{const db=r.result;try{const q=db.transaction("t").objectStore("t").get(k);q.onsuccess=()=>{db.close();ok(q.result||null)};q.onerror=()=>{db.close();ok(null)};}catch(x){db.close();ok(null)}};
  r.onerror=()=>ok(null);}catch(x){ok(null)}}),new Promise(ok=>setTimeout(()=>ok(null),3000))]);}
self.addEventListener("push",ev=>{
  let d={};try{d=ev.data?ev.data.json():{}}catch(e){d={title:"Carrera de Medicina",body:ev.data?ev.data.text():""}}
  ev.waitUntil((async()=>{
    let t=d.title,b=d.body,route=d.route,id=d.id;
    if(typeof d.k==="string"){
      const x=await avTexto(d.k);
      if(x&&x.title){t=x.title;b=x.body;route=x.route;id=x.id||d.k}
      else{t="Carrera de Medicina";b="Tienes un aviso. Toca para verlo.";id=d.k}
    }
    await self.registration.showNotification(t||"Aviso",{body:b||"",icon:"icon-192.png",badge:"icon-192.png",tag:id||undefined,renotify:!!id,silent:false,vibrate:VIBRA,timestamp:Date.now(),data:{route:route||"calendario"}});
    const cs=await self.clients.matchAll({type:"window"});
    for(const c of cs)c.postMessage({type:"med-aviso"});
  })());
});
self.addEventListener("notificationclick",ev=>{
  ev.notification.close();
  const url=new URL("app.html#"+(ev.notification.data&&ev.notification.data.route||"calendario"),self.registration.scope).href;
  ev.waitUntil((async()=>{
    const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const c of cs){if("focus" in c){try{await c.navigate(url)}catch(e){}return c.focus()}}
    return self.clients.openWindow(url);
  })());
});
