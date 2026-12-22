/* Carrera de Medicina · instalación en el cel (pantalla de inicio), uso sin internet y avisos de versión nueva */
(()=>{
  if(!("serviceWorker" in navigator)||location.protocol!=="https:"&&location.hostname!=="localhost")return;
  const sw=navigator.serviceWorker;
  let box;
  function toast(msg,btn,fn,ms){
    if(!document.body)return;
    if(!box){box=document.createElement("div");box.setAttribute("role","status");
      box.style.cssText="position:fixed;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;max-width:calc(100% - 32px);display:flex;gap:12px;align-items:center;background:#00573c;color:#fff;font:500 14px/1.3 system-ui,-apple-system,sans-serif;padding:10px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25)";
      document.body.appendChild(box)}
    box.textContent=msg;box.style.display="flex";
    if(btn){const b=document.createElement("button");b.textContent=btn;
      b.style.cssText="background:#f26b21;color:#fff;border:0;border-radius:8px;padding:6px 10px;font:600 13px system-ui,-apple-system,sans-serif";
      b.onclick=()=>{box.style.display="none";fn&&fn()};box.appendChild(b)}
    clearTimeout(box._t);if(ms)box._t=setTimeout(()=>{box.style.display="none"},ms);
  }
  /* campanita propia de los avisos (si la app está abierta): tres notas de marimba Mi–Sol#–Si */
  let ac;
  function campanita(){
    try{
      ac=ac||new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==="suspended")ac.resume();
      const t0=ac.currentTime+.02;
      [[659.25,0],[830.61,.13],[987.77,.26]].forEach(([f,dt],i)=>{
        const o=ac.createOscillator(),g=ac.createGain(),t=t0+dt,len=i===2?.9:.35;
        o.type="sine";o.frequency.value=f;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);
        o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.05);
      });
    }catch(e){}
  }
  /* el navegador solo deja sonar audio después de un toque: se "despierta" con el primero */
  document.addEventListener("pointerdown",()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},{once:true,passive:true});
  const KEY="med-offline-listo";
  const ready=()=>{try{return localStorage.getItem(KEY)==="1"}catch(e){return false}};
  let shownProgress=false,intentos=0;
  /* versión abierta (mia) y versión ya descargada (nueva). iOS deja la app viva en segundo plano por días: por eso no basta con
     «la próxima vez que abra»; se recarga sola si estás en la portada sin hacer nada, y si no, pregunta. */
  let mia="",nueva="",toque=0,desde=Date.now();
  for(const e of ["pointerdown","keydown","scroll"])addEventListener(e,()=>{toque=Date.now()},{passive:true,capture:true});
  function aplica(){
    if(!nueva||nueva===mia||document.hidden)return;
    let ocupado=false,ya="";try{ocupado=!!(window.Estudio&&Estudio.busy&&Estudio.busy());ya=sessionStorage.getItem("med-recarga")}catch(e){}
    const libre=(!location.hash||location.hash==="#")&&!ocupado&&!document.querySelector(".cal:not([hidden])")&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"");
    /* sin tocarla, o recién abierta o de vuelta: se recarga. Una sola vez por versión, para nunca entrar en ciclo */
    if(libre&&ya!==nueva&&(toque<desde||Date.now()-toque>20e3)){try{sessionStorage.setItem("med-recarga",nueva)}catch(e){}location.reload();return}
    toast("Hay una versión nueva del repositorio","Actualizar",()=>location.reload());
  }
  sw.addEventListener("message",ev=>{
    const d=ev.data||{};
    if(d.type==="med-aviso")campanita();
    if(d.type==="med-progress"&&!ready()&&d.total>20){shownProgress=true;toast("Guardando para usar sin internet… "+Math.round(100*d.done/d.total)+"%")}
    if(d.type==="med-synced"){
      if(d.complete&&!ready()){try{localStorage.setItem(KEY,"1")}catch(e){}toast("Listo: ya funciona sin internet","OK",null,6000)}
      else if(shownProgress&&box)box.style.display="none";
      /* no se completó (red lenta o GitHub todavía repartía la versión anterior): otra vuelta en un minuto */
      if((d.failed||d.portada===false)&&intentos<5){intentos++;setTimeout(ask,60e3)}
      if(d.failed===0)intentos=0;
    }
    if(d.type==="med-version"&&!mia)mia=d.v;
    if(d.type==="med-app"){if(!mia)mia=d.v;else if(d.v&&d.v!==mia&&d.v!==nueva){nueva=d.v;aplica()}}
  });
  const ask=()=>{if(navigator.onLine!==false&&sw.controller)sw.controller.postMessage("sync")};
  if(sw.controller)sw.controller.postMessage("version");
  sw.register("sw.js").then(reg=>{
    sw.ready.then(ask);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden){desde=Date.now();aplica();reg.update().catch(()=>{});ask()}});
    window.addEventListener("online",ask);
    setInterval(()=>{reg.update().catch(()=>{});ask()},30*60e3);
  }).catch(()=>{});
  /* cuando entra un service worker nuevo, recarga una vez para que tome el control */
  /* recién abierta se recarga sola; si ya la estás usando, pregunta (no se pierde un examen o caso a medias) */
  const hadController=!!sw.controller,T0=Date.now();let reloading=false;
  sw.addEventListener("controllerchange",()=>{
    if(!hadController||reloading)return ask();
    const busy=(()=>{try{return !!(window.Estudio&&Estudio.busy&&Estudio.busy())}catch(e){return false}})();
    if(Date.now()-T0<10000&&!document.hidden&&!busy){reloading=true;location.reload()}
    else toast("Hay una versión nueva del repositorio","Actualizar",()=>location.reload());
  });
})();
