/* Carrera de Medicina · SRS: el mismo programador estilo Anki para las tarjetas de las guías, las páginas de materia,
   el mazo AnKing y la sección Estudio. Incluye la pantalla de repaso (como Anki), el historial y las Estadísticas.
   Todo se guarda en este aparato (localStorage) y sync.js lo copia cifrado a tus otros aparatos. Nada va al repo.
   Datos:
   - carrera-anki-<mazo>  {v:2,c:{clave:estado},lim,rlim,N,name}   estado de cada tarjeta de un mazo de Anki
   - carrera-repaso       {items:[{id,...estado}]}                  tarjetas de tus guías y las tuyas (Estudio)
   - carrera-srs-log      {items:[{id,r:[t,mazo,botón,tipo,ivl,ivlAnt,facilidad,ms,nueva]}]}  últimos 5000 repasos
   - carrera-srs-dias     {v:1,d:{"aaaa-mm-dd":{mazo:[apr,joven,madura,reapr,ms,jOk,jMal,mOk,mMal,nuevas]}},n:{mazo:nombre}}
   estado: q 0 aprendiendo · 1 repaso · 2 reaprendiendo | s paso | e facilidad % | i intervalo (días) | n repasos | l olvidos
           d cuándo toca (ms) | u último repaso (ms) | sp suspendida | bu enterrada (día) | nw sigue siendo nueva */
(function(){
  if(window.SRS)return;
  const DAY=864e5,MIN=6e4,LS=[1,10],RS=[10],GRAD=1,EASY=4,MAXI=36500,AHEAD=20*MIN,LOGMAX=5000;
  const J=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
  const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const pad=n=>String(n).padStart(2,"0");
  const dayStart=t=>{const d=new Date(t-4*36e5);d.setHours(4,0,0,0);return d.getTime()};/* el día cambia a las 4 a. m., como en Anki */
  const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const dayKey=t=>ymd(new Date(dayStart(t)));
  const keyMs=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d,4).getTime()};
  const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
  const isNew=p=>!p||p.nw;
  const dark=()=>{const t=document.documentElement.dataset.theme||document.body&&document.body.dataset.theme;
    if(t)return t==="dark";try{return matchMedia("(prefers-color-scheme: dark)").matches}catch(e){return false}};

  /*opc1*/ /* ===== Opciones de mazo como en Anki (tools-opciones; las mete patch_opciones.py) =====
     carrera-srs-opciones (se sincroniza): {v:1,g:{ajustes globales},m:{mazo:{p:{ajustes propios},n,r}},hoy:{d:"aaaa-mm-dd",m:{mazo|"*":{n,r}}}}
     g/p = preajuste · m[mazo].n/r = límite «Este mazo» · hoy = límite «Solo hoy» (se borra solo al día siguiente).
     Lo que falte toma el valor recomendado (RECO). Prioridad de límites: hoy del mazo > hoy de todos > este mazo > preajuste. */
  const OPK="carrera-srs-opciones";
  const RECO={nuevas:20,repasos:9999,pasos:[1,10],grad:1,facil:4,ordenN:"orden",rpasos:[10],minIvl:1,nuevoIvl:0,sangui:8,sanguiAcc:"etiquetar",
    mezcla:"antes",ordenR:"venc",maxResp:60,verIvl:true,verCnt:true,maxIvl:36500,facIni:250,bonoF:130,modIvl:100,difIvl:120,adelanto:20};
  const FABRICA=Object.assign({},RECO,{repasos:200,mezcla:"mezclar"});/* lo que trae Anki de fábrica */
  const RANGO={nuevas:[0,9999],repasos:[0,99999],grad:[1,365],facil:[1,3650],minIvl:[1,365],nuevoIvl:[0,100],sangui:[0,99],maxResp:[10,600],
    maxIvl:[1,36500],facIni:[130,500],bonoF:[100,500],modIvl:[50,200],difIvl:[50,200],adelanto:[0,120]};
  const ELEG={ordenN:["orden","azar"],sanguiAcc:["etiquetar","suspender"],mezcla:["antes","mezclar","despues"],ordenR:["venc","azar","asc","desc","fac"]};
  let opTxt=null,opObj=null;
  function opRaw(){
    let t=null;try{t=localStorage.getItem(OPK)}catch(e){}
    if(t===opTxt&&opObj)return opObj;
    let o=null;try{o=t?JSON.parse(t):null}catch(e){}
    if(!o||typeof o!=="object"||Array.isArray(o)){o={v:1};
      /* primera vez: respeta lo que ya habías elegido en «Tarjetas nuevas por día» de Estudio */
      const a=J("carrera-estudio-ajustes",null);if(a&&typeof a==="object"){const g={};if(typeof a.nuevas==="number")g.nuevas=a.nuevas;if(typeof a.repasos==="number"&&a.repasos!==200)g.repasos=a.repasos;if(Object.keys(g).length)o.g=g}}
    opTxt=t;opObj=o;return o;
  }
  function opSave(o){o.v=1;o.u=Date.now();S(OPK,o);opTxt=null;opObj=null;try{dispatchEvent(new CustomEvent("srs-opciones"))}catch(e){}}
  const okSteps=v=>Array.isArray(v)&&v.length<=10&&v.every(x=>typeof x==="number"&&x>0&&x<=525600);
  function clean(p){
    const o={};p=p&&typeof p==="object"?p:{};
    for(const k in RECO){const v=p[k],r=RECO[k];
      if(k==="pasos"||k==="rpasos")o[k]=okSteps(v)?v.slice():r.slice();
      else if(ELEG[k])o[k]=ELEG[k].includes(v)?v:r;
      else if(typeof r==="boolean")o[k]=typeof v==="boolean"?v:r;
      else o[k]=typeof v==="number"&&isFinite(v)&&v>=RANGO[k][0]&&v<=RANGO[k][1]?v:r}
    if(o.facil<o.grad)o.facil=o.grad;
    return o;
  }
  function own(id){const o=opRaw();return !!(id&&id!=="*"&&o.m&&o.m[id]&&o.m[id].p)}
  function opts(id){const o=opRaw();return clean(own(id)?o.m[id].p:o.g)}
  const oidOf=o=>o&&(o.optId||(o.ids&&o.ids.length===1?o.ids[0]:null))||null;
  function hoyMap(){const o=opRaw();return o.hoy&&o.hoy.d===dayKey(Date.now())&&o.hoy.m&&typeof o.hoy.m==="object"?o.hoy.m:{}}
  function lim(id,k){/* k: "n" nuevas · "r" repasos */
    const o=opRaw(),h=hoyMap(),num=x=>x&&typeof x[k]==="number"&&x[k]>=0?x[k]:null;
    let v=id?num(h[id]):null;if(v==null)v=num(h["*"]);if(v==null&&id&&o.m)v=num(o.m[id]);
    if(v==null){const O=opts(id);v=k==="n"?O.nuevas:O.repasos}
    return v;
  }
  function setHoy(id,k,v){/* v null = quitar */
    const o=JSON.parse(JSON.stringify(opRaw())),tk=dayKey(Date.now());
    if(!o.hoy||o.hoy.d!==tk)o.hoy={d:tk,m:{}};const e=o.hoy.m[id]||(o.hoy.m[id]={});
    if(v==null)delete e[k];else e[k]=v;if(!Object.keys(e).length)delete o.hoy.m[id];opSave(o);
  }
  const stepTxt=a=>a.map(m=>m%1440===0?m/1440+"d":m%60===0&&m>=60?m/60+"h":m+"m").join(" ");
  function parseSteps(t){
    const out=[];for(const w of String(t||"").trim().split(/[\s,]+/).filter(Boolean)){
      const x=w.toLowerCase().replace(",",".").match(/^(\d+(?:\.\d+)?)(s|m|min|h|d)?$/);if(!x)return null;
      const n=parseFloat(x[1]),u=x[2]||"m",m=u==="s"?n/60:u==="h"?n*60:u==="d"?n*1440:n;if(!(m>0))return null;out.push(Math.max(1,Math.round(m)))}
    return out.length<=10?out:null;
  }

  /* ----- pantalla de Opciones (como «Opciones» del mazo en Anki), con la recomendación debajo de cada ajuste ----- */
  const ESN=v=>Number(v).toLocaleString("es-MX");
  const CAMPOS=[
    {s:"Límites diarios",d:"Cuántas tarjetas te tocan al día en cada mazo."},
    {k:"nuevas",v:[0,5,10,15,20,25,30,40,50,75,100],l:"Tarjetas nuevas por día",t:"num",u:"por mazo",r:"20 por mazo",
      x:"Piensa en una alberca que tienes que vaciar cada día: las nuevas (azul) son el agua que le echas y los repasos (verde) el agua que ya está adentro. Con 20 avanzas sin que se te junten; si preparas el ENARM y te da el tiempo, 30 a 50. Cada nueva trae unos 10 repasos en las semanas siguientes. Si te atrasaste (por ejemplo, no estudiaste el fin de semana), pon 0 en «Solo hoy» hasta terminar lo pendiente; mañana vuelve solo a tu número."},
    {k:"repasos",v:[100,200,300,500,1000,9999],l:"Máximo de repasos por día",t:"num",u:"por mazo",r:"9999 (sin tope)",
      x:"Déjalo en un número alto: la meta es terminar todos los repasos que tocan cada día para que nunca se acumulen. Si lo bajas, los que no alcanzas se pasan a mañana y la pila crece. Anki trae 200."},
    {s:"Tarjetas nuevas",d:"Cómo se aprende una tarjeta que nunca has visto."},
    {k:"pasos",v:["1m 10m","1m 5m 10m","1m 10m 1h","1m 10m 1d","10m 1d","15m 1h 1d"],l:"Pasos de aprendizaje",t:"steps",r:"1m 10m",
      x:"Cuándo vuelve a salir una tarjeta nueva antes de pasar a repaso: Otra vez la regresa al primer paso y Bien la avanza al siguiente. Escríbelos separados por espacio (m minutos, h horas, d días). Es lo que trae Anki; agrega 1d (1m 10m 1d) solo si al día siguiente se te olvidan mucho."},
    {k:"grad",v:[1,2,3,4],l:"Intervalo de graduación",t:"num",u:"días",r:"1 día",
      x:"Días hasta volver a verla cuando terminas los pasos con Bien. Un día después es lo que mejor fija lo recién aprendido."},
    {k:"facil",v:[3,4,5,7,10],l:"Intervalo fácil",t:"num",u:"días",r:"4 días",
      x:"Días hasta volver a verla si desde nueva la marcas Fácil. Úsalo solo cuando ya te la sabías; tiene que ser mayor que el de graduación."},
    {k:"ordenN",l:"Orden de las nuevas",t:"sel",o:[["orden","Como vienen en el mazo"],["azar","Al azar"]],r:"Como vienen en el mazo",
      x:"«Como vienen» respeta el orden de la guía o del mazo (los temas juntos y lo básico primero). «Al azar» las revuelve; úsalo solo si el mazo no tiene un orden lógico."},
    {s:"Fallos",d:"Qué pasa cuando olvidas una tarjeta que ya estaba en repaso."},
    {k:"rpasos",v:["","10m","1m 10m","10m 1d"],l:"Pasos de reaprendizaje",t:"steps",r:"10m",
      x:"Cuando contestas Otra vez a un repaso, la tarjeta vuelve a salir tras estos pasos antes de regresar a repaso. Vacío = regresa directo a repaso."},
    {k:"minIvl",v:[1,2,3],l:"Intervalo mínimo",t:"num",u:"días",r:"1 día",
      x:"Lo menos que espera una tarjeta olvidada para su siguiente repaso, al terminar el reaprendizaje."},
    {k:"nuevoIvl",v:[0,10,20,30,50],l:"Nuevo intervalo",t:"num",u:"%",r:"0 %",
      x:"Qué parte de su intervalo anterior conserva una tarjeta olvidada. 0 % = vuelve a empezar desde el intervalo mínimo (lo de Anki). Súbelo a 10–20 % solo si sientes que las olvidadas te salen demasiado seguido."},
    {k:"sangui",v:[0,4,6,8,10,12,16],l:"Umbral de sanguijuela",t:"num",u:"olvidos",r:"8 olvidos",
      x:"Una sanguijuela es una tarjeta que olvidas una y otra vez y te quita tiempo. Con 8 olvidos se marca y vuelve a avisar cada 4 más. 0 = nunca marcar."},
    {k:"sanguiAcc",l:"Qué hacer con una sanguijuela",t:"sel",o:[["etiquetar","Solo marcarla"],["suspender","Suspenderla"]],r:"Solo marcarla",
      x:"«Solo marcarla» la sigue mostrando con la etiqueta Sanguijuela para que la reescribas o la estudies de otra forma (un dibujo, un caso, un truco). «Suspenderla» la saca del repaso hasta que la reactives desde el resumen del mazo."},
    {s:"Orden de visualización",d:"En qué orden salen las tarjetas de hoy."},
    {k:"mezcla",l:"Nuevas y repasos",t:"sel",o:[["antes","Nuevas primero"],["mezclar","Mezcladas con los repasos"],["despues","Nuevas al final"]],r:"Nuevas primero",
      x:"Como recomienda el video de configuración para el ENARM: empiezas el día con la mente fresca con lo nuevo, que es lo que más cuesta porque todavía no está en tu ciclo de repetición. Las que estás aprendiendo siempre salen a su hora. Anki trae «mezcladas»."},
    {k:"ordenR",l:"Orden de los repasos",t:"sel",o:[["venc","Por fecha (las más atrasadas primero), luego al azar"],["azar","Al azar"],["asc","Intervalos cortos primero"],["desc","Intervalos largos primero"],["fac","Las más difíciles primero"]],r:"Por fecha, luego al azar",
      x:"Primero las que llevan más tiempo esperando y, dentro del mismo día, revueltas para que no te aprendas el orden. Es lo de Anki."},
    {s:"Temporizador y pantalla",d:"Cómo se ve el repaso."},
    {k:"maxResp",v:[20,30,45,60,90,120],l:"Máximo de segundos por respuesta",t:"num",u:"segundos",r:"60 segundos",
      x:"Si te tardas más, solo se cuenta este tiempo en tus estadísticas (dejar la tarjeta abierta no infla tus minutos). No cambia los intervalos."},
    {k:"verIvl",l:"Mostrar el siguiente intervalo sobre los botones",t:"chk",r:"Encendido",
      x:"Ver cuándo regresaría la tarjeta con cada botón te ayuda a elegir bien entre Difícil, Bien y Fácil."},
    {k:"verCnt",l:"Mostrar cuántas quedan (azul + rojo + verde)",t:"chk",r:"Encendido",
      x:"Azul = nuevas, rojo = aprendiendo, verde = por repasar. Así ves cuánto falta para vaciar la alberca de hoy."},
    {s:"Avanzado",d:"Lo que trae Anki de fábrica funciona bien: cámbialo solo con una razón."},
    {k:"maxIvl",v:[90,180,365,730,1825,36500],l:"Intervalo máximo",t:"num",u:"días",r:"36500 días (sin tope)",
      x:"Lo más que puede pasar sin ver una tarjeta. Bájalo a 180–365 si quieres ver todo al menos una vez antes de tu examen o del ENARM."},
    {k:"facIni",v:[200,230,250,270,300],l:"Facilidad inicial",t:"num",u:"%",r:"250 %",
      x:"Con cuánta facilidad empieza cada tarjeta al graduarse. Luego Difícil le baja 15 %, Otra vez 20 % y Fácil le sube 15 %. 250 % es lo de Anki."},
    {k:"bonoF",v:[115,120,130,140,150],l:"Bono de Fácil",t:"num",u:"%",r:"130 %",
      x:"Cuánto más largo es el intervalo con Fácil que con Bien."},
    {k:"modIvl",v:[80,85,90,95,100,105,110],l:"Modificador de intervalo",t:"num",u:"%",r:"100 %",
      x:"Multiplica todos los intervalos. Déjalo en 100 %. Bájalo a 80–90 % solo si en Estadísticas tu retención real queda debajo de 85 %; súbelo si pasa de 95 % y quieres menos repasos."},
    {k:"difIvl",v:[100,110,120,130],l:"Intervalo de Difícil",t:"num",u:"%",r:"120 %",
      x:"Con Difícil, el nuevo intervalo es el anterior por este porcentaje. 120 % es lo de Anki."},
    {k:"adelanto",v:[0,10,20,30,60],l:"Aprender por adelantado",t:"num",u:"minutos",r:"20 minutos",
      x:"Cuando ya no queda nada más, te enseña las tarjetas en aprendizaje que tocan dentro de estos minutos en vez de hacerte esperar."}];
  const fmtV=(k,v)=>{const c=CAMPOS.find(x=>x.k===k);if(!c)return String(v);
    if(c.t==="steps")return v.length?stepTxt(v):"(vacío)";if(c.t==="chk")return v?"Encendido":"Apagado";
    if(c.t==="sel"){const o=c.o.find(x=>x[0]===v);return o?o[1]:v}return ESN(v)+(c.u&&c.u!=="por mazo"?" "+c.u:"")};
  const OPCSS=`.srs-mod{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 10px 14px;overflow:auto}
.srs-mod>.srs{width:min(760px,100%);min-height:0;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.35);overflow:hidden}
@media (prefers-reduced-motion:no-preference){html:not(.reduce-motion) .srs-mod>.srs{animation:srsOpIn .18s ease-out}}
@keyframes srsOpIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.srs-opb{padding:14px 16px 22px}
.srs-opb h4{margin:20px 0 2px;font-size:15.5px;border-bottom:1px solid var(--s-line);padding-bottom:6px}.srs-opb h4+p{margin:4px 0 8px;color:var(--s-mute);font-size:12.5px}
.srs-f{padding:10px 0;border-bottom:1px dashed var(--s-line)}.srs-f:last-child{border-bottom:0}
.srs-f label{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:600}
.srs-f input[type=number],.srs-f input[type=text],.srs-f select{font:inherit;font-weight:400;padding:6px 8px;border:1px solid var(--s-line);border-radius:7px;background:var(--s-btn);color:var(--s-ink);max-width:100%}
.srs-f input[type=number]{width:110px;text-align:right}.srs-f input[type=text]{width:150px}.srs-f select{max-width:280px}
.srs-in{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.srs-f select.pk{max-width:190px;width:auto;color:var(--s-ink)}
.srs-f input[type=checkbox]{width:20px;height:20px;accent-color:var(--s-acc)}
.srs-f .u{font-weight:400;color:var(--s-mute);font-size:12.5px;margin-left:6px}
.srs-lg{margin:6px 0 0;font-size:12.5px;line-height:1.5;color:var(--s-mute);border-left:3px solid #f26b21;padding:2px 0 2px 9px}
.srs-lg b{color:var(--s-ink)}.srs-f.dif .srs-lg{border-left-color:var(--s-lrn)}
.srs-lg button{border:0;background:none;color:var(--s-acc)!important;text-decoration:underline;padding:0 2px;font-size:12.5px}
.srs-opbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 6px}
.srs-ps{background:var(--s-bar);border:1px solid var(--s-line);border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:13.5px}
.srs-ps .srs-seg{margin-top:6px}
.srs-vid{background:var(--s-bar);border:1px solid var(--s-line);border-radius:10px;padding:8px 12px;margin:10px 0 4px;font-size:13px}
.srs-vid summary{cursor:pointer;font-weight:600}.srs-vid ul{margin:6px 0 2px;padding-left:18px}.srs-vid li{margin:3px 0}
.srs-gear{border:0;background:none;padding:4px 6px;border-radius:6px;color:var(--s-mute)!important;line-height:0}.srs-gear:hover{background:var(--s-btnh);color:var(--s-ink)!important}
.srs-b:disabled{opacity:.55;cursor:default}
.srs-gear svg,.srs-tb svg,.srs-b svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px}
.srs-b svg{margin-right:5px}
.srs-decks td.g{width:30px;padding:2px 2px 2px 0;text-align:center}
.srs-lc{display:inline-block;background:#f26b21;color:#fff;border-radius:5px;font-size:11px;padding:1px 6px;margin-left:6px;letter-spacing:0;text-transform:none;vertical-align:1px}
.srs-ovs{margin-top:16px;font-size:13px;color:var(--s-mute)}
@media (max-width:560px){.srs-f label{flex-direction:column;align-items:flex-start}.srs-f select{max-width:100%;width:100%}.srs-f .srs-in{display:flex;flex-wrap:nowrap;width:100%}.srs-f .srs-in input{flex:0 0 auto}.srs-f select.pk{flex:1;max-width:none;width:auto;min-width:0}.srs-opb{padding:12px 12px 18px}}`;
  const GEAR=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`;
  let opEl=null,opPrev=null;
  function closeOptions(){if(!opEl)return;opEl.remove();opEl=null;document.removeEventListener("keydown",opKey,true);try{opPrev&&opPrev.focus()}catch(e){}opPrev=null}
  function opKey(e){if(e.key==="Escape"&&opEl){e.preventDefault();e.stopPropagation();closeOptions()}}
  function openOptions(id,name){
    css();if(!document.getElementById("srs-opcss")){const s=document.createElement("style");s.id="srs-opcss";s.textContent=OPCSS;document.head.appendChild(s)}
    closeOptions();opPrev=document.activeElement;id=id||"*";
    const wrap=document.createElement("div");wrap.className="srs-mod";wrap.setAttribute("role","dialog");wrap.setAttribute("aria-modal","true");wrap.setAttribute("aria-label","Opciones de estudio");
    const root=document.createElement("div");root.className="srs";if(dark())root.dataset.dark="";wrap.appendChild(root);document.body.appendChild(wrap);opEl=wrap;
    document.addEventListener("keydown",opKey,true);
    let layer="p",toastT=0;/* p preajuste · m este mazo · h solo hoy */
    const isAll=id==="*";
    function toast(t){clearTimeout(toastT);root.querySelectorAll(".srs-toast").forEach(x=>x.remove());const el=document.createElement("div");el.className="srs-toast";el.style.position="fixed";el.style.top="18px";el.textContent=t;root.appendChild(el);toastT=setTimeout(()=>el.remove(),1500)}
    function draw(){
      const o=opRaw(),mine=own(id),O=opts(id),hm=hoyMap(),dm=!isAll&&o.m&&o.m[id]||{},sc=root.querySelector(".srs-main"),y=sc?sc.scrollTop:0;
      const fab=Object.keys(RECO).every(k=>JSON.stringify(O[k])===JSON.stringify(RECO[k]));
      let h=`<div class="srs-top"><b>Opciones · ${esc(isAll?"todos los mazos":name||id)}</b><button class="srs-tb" type="button" data-x="close">Listo</button></div><div class="srs-main" style="max-height:calc(100dvh - 90px)"><div class="srs-opb">`;
      if(!isAll)h+=`<div class="srs-ps"><b>Este mazo usa</b><div class="srs-seg" role="group" aria-label="Qué ajustes usa este mazo"><button type="button" data-x="pg" aria-pressed="${!mine}">Ajustes globales</button><button type="button" data-x="pm" aria-pressed="${mine}">Ajustes propios</button></div>
        <p class="srs-lg" style="margin-top:8px"><b>Recomendado: ajustes globales.</b> Así cambias todo en un solo lugar (Estudio normal, AnKing, Dr. Leal y las tarjetas de cada guía). Usa ajustes propios solo para un mazo que quieras llevar distinto, por ejemplo más nuevas para la materia de tu próximo examen.</p></div>`;
      else h+=`<p class="srs-lg" style="margin:0 0 10px"><b>Ajustes globales:</b> los usan todos los mazos que no tengan ajustes propios. Para cambiar un solo mazo, ábrelo y toca Opciones.</p>`;
      h+=`<div class="srs-opbar"><button class="srs-b p" type="button" data-x="reco" ${fab?"disabled":""}>Usar recomendado</button><button class="srs-b" type="button" data-x="reset">Restablecer a predeterminadas</button><button class="srs-b" type="button" data-x="fab">Valores de fábrica de Anki</button></div>
        <p class="srs-lg"><b>${fab?"Estás usando la configuración recomendada.":"Hay ajustes distintos a lo recomendado (marcados en rojo)."}</b> «Restablecer a predeterminadas» borra tus cambios de aquí (también límites propios y de «Solo hoy») y deja lo recomendado. Recomendado = lo de fábrica de Anki con los dos cambios del video de configuración para el ENARM: repasos sin tope y nuevas primero.</p>
        <details class="srs-vid"><summary>Cómo configurarlo (resumen del video)</summary><ul>
          <li>Diferencia las nuevas (azul) de los repasos (verde). Tu trabajo es vaciar la «alberca» cada día: las nuevas son el agua que agregas y los repasos el agua que ya está.</li>
          <li>Pon tus nuevas por día según tu carga (20 para empezar; 30 a 50 si te da el tiempo). Si se te juntaron, ponlas en 0 «Solo hoy» hasta acabar lo pendiente.</li>
          <li>Repasos máximos: un número alto, para terminar siempre todo lo que toca.</li>
          <li>Orden: las nuevas al principio del día, con la mente fresca.</li>
          <li>Lo demás, como viene de fábrica. Aprovecha los tiempos muertos (traslados, esperas) para avanzar.</li></ul></details>`;
      for(const c of CAMPOS){
        if(c.s){h+=`<h4>${esc(c.s)}</h4><p>${esc(c.d)}</p>`;
          if(c.s==="Límites diarios")h+=`<div class="srs-seg" role="group" aria-label="Qué límite cambiar" style="margin-bottom:4px">${(isAll?[["p","Preajuste"],["h","Solo hoy (todos)"]]:[["p",mine?"Preajuste propio":"Preajuste global"],["m","Este mazo"],["h","Solo hoy"]]).map(([v,l])=>`<button type="button" data-x="ly" data-v="${v}" aria-pressed="${layer===v}">${l}</button>`).join("")}</div>
            <p class="srs-lg">${layer==="p"?(mine||isAll?"Cambia el límite de todos los mazos que usan estos ajustes.":"Cambia el límite de <b>todos</b> los mazos con ajustes globales."):layer==="m"?"Solo para este mazo y se queda así. Vacío = usar el del preajuste.":"Solo por hoy: mañana regresa solo a tu número normal. Ideal para poner 0 nuevas un día que vas atrasado. Vacío = sin cambio."}</p>`;
          continue}
        const k=c.k,lay=(k==="nuevas"||k==="repasos")?layer:"p",kk=k==="nuevas"?"n":"r";
        let v=O[k],inp;
        if(lay!=="p"){const src=lay==="m"?dm:(hm[id]||{}),ov=typeof src[kk]==="number"?src[kk]:"";
          inp=`<input type="number" inputmode="numeric" min="0" max="${RANGO[k][1]}" step="1" data-f="${k}" data-l="${lay}" value="${ov}" placeholder="${ESN(lay==="h"?(isAll?O[k]:(typeof dm[kk]==="number"?dm[kk]:O[k])):O[k])}">`;
          v=lay==="m"&&ov!==""?ov:v}
        else if(c.t==="num")inp=`<input type="number" inputmode="numeric" min="${RANGO[k][0]}" max="${RANGO[k][1]}" step="1" data-f="${k}" value="${v}">`;
        else if(c.t==="steps")inp=`<input type="text" data-f="${k}" value="${esc(stepTxt(v))}" placeholder="vacío" autocomplete="off" spellcheck="false">`;
        else if(c.t==="sel")inp=`<select data-f="${k}">${c.o.map(([a,b])=>`<option value="${a}"${a===v?" selected":""}>${esc(b)}</option>`).join("")}</select>`;
        else inp=`<input type="checkbox" data-f="${k}"${v?" checked":""}>`;
        if(c.v){/* menú con valores sugeridos (el campo sigue aceptando lo que escribas) */
          const cur=c.t==="steps"?stepTxt(v):String(v),rv=c.t==="steps"?stepTxt(RECO[k]):String(RECO[k]),
            lab=x=>c.t==="steps"?(x===""?"(vacío)":x):ESN(x)+(c.u&&c.u!=="por mazo"?" "+c.u:""),
            opt=x=>`<option value="${esc(String(x))}"${String(x)===cur&&lay==="p"?" selected":""}>${esc(lab(x))}${String(x)===rv?" ★ recomendado":""}</option>`;
          inp=`<span class="srs-in">${inp}<select class="pk" data-pick="${k}" aria-label="Elegir ${esc(c.l)}"><option value="" disabled${c.v.some(x=>String(x)===cur)&&lay==="p"?"":" selected"}>Elegir…</option>${lay!=="p"?`<option value="__">Sin cambio</option>`:""}${c.v.map(opt).join("")}</select></span>`}
        const dif=lay==="p"&&JSON.stringify(O[k])!==JSON.stringify(RECO[k]);
        h+=`<div class="srs-f${dif?" dif":""}"><label><span>${esc(c.l)}</span><span>${inp}${c.u&&c.t==="num"?`<span class="u">${esc(c.u)}</span>`:""}</span></label>
          <p class="srs-lg"><b>Recomendado: ${esc(c.r)}.</b> ${esc(c.x)}${dif?` <button type="button" data-x="r1" data-f="${k}">Volver a ${esc(fmtV(k,RECO[k]))}</button>`:""}</p></div>`;
      }
      h+=`<p class="srs-k" style="text-align:center;margin-top:16px">Se guarda solo y se sincroniza con tus otros aparatos. No cambia lo que ya estudiaste: los nuevos ajustes se usan desde tu siguiente respuesta.</p></div></div>`;
      root.innerHTML=h;const m=root.querySelector(".srs-main");if(m)m.scrollTop=y;
    }
    function edit(fn){const o=JSON.parse(JSON.stringify(opRaw()));fn(o);opSave(o);draw();toast("Guardado")}
    function preset(o){/* objeto donde vive el preajuste que se está editando */
      if(!isAll&&own(id)){o.m=o.m||{};o.m[id]=o.m[id]||{};return o.m[id].p}
      return o.g||(o.g={})}
    wrap.addEventListener("click",e=>{
      if(e.target===wrap){closeOptions();return}
      const b=e.target.closest("[data-x]");if(!b||b.disabled)return;const x=b.dataset.x;
      if(x==="close")closeOptions();
      else if(x==="ly"){layer=b.dataset.v;draw()}
      else if(x==="pg"||x==="pm")edit(o=>{o.m=o.m||{};const e2=o.m[id]||(o.m[id]={});if(x==="pm"){if(!e2.p)e2.p=clean(o.g)}else{delete e2.p;if(!Object.keys(e2).length)delete o.m[id]}});
      else if(x==="reco"||x==="fab")edit(o=>{const P=preset(o),src=x==="reco"?RECO:FABRICA;for(const k in RECO)P[k]=JSON.parse(JSON.stringify(src[k]));
        if(!isAll&&o.m&&o.m[id]){delete o.m[id].n;delete o.m[id].r}});
      else if(x==="reset"){/* vuelve a lo predeterminado de ahora (RECO): ajustes, límites propios y los de «Solo hoy» */
        if(b.dataset.ok!=="1"){b.dataset.ok="1";b.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{if(b.isConnected){b.dataset.ok="";b.textContent="Restablecer a predeterminadas"}},4000);return}
        edit(o=>{if(isAll){delete o.g;if(o.hoy)delete o.hoy.m["*"]}else{if(o.m)delete o.m[id];if(o.hoy&&o.hoy.m)delete o.hoy.m[id]}})}
      else if(x==="r1")edit(o=>{const k=b.dataset.f;preset(o)[k]=JSON.parse(JSON.stringify(RECO[k]))});
    });
    wrap.addEventListener("change",e=>{
      const pk=e.target.dataset.pick;if(pk){const i=e.target.parentNode.querySelector("[data-f]");if(!i)return;
        i.value=e.target.value==="__"?"":e.target.value;i.dispatchEvent(new Event("change",{bubbles:true}));return}
      const f=e.target.dataset.f;if(!f)return;const c=CAMPOS.find(z=>z.k===f),l=e.target.dataset.l,t=e.target;
      if(l){const kk=f==="nuevas"?"n":"r",raw=t.value.trim();let v=raw===""?null:Math.round(+raw);if(v!=null&&!(v>=0)){draw();toast("Escribe un número");return}
        if(v!=null)v=Math.min(v,RANGO[f][1]);
        if(l==="h"){setHoy(id,kk,v);draw();toast(v==null?"Quitado":"Guardado solo por hoy");return}
        edit(o=>{o.m=o.m||{};const e2=o.m[id]||(o.m[id]={});if(v==null)delete e2[kk];else e2[kk]=v;if(!Object.keys(e2).length)delete o.m[id]});return}
      let v;
      if(c.t==="num"){v=Math.round(+t.value);if(!isFinite(v)||t.value.trim()===""){draw();toast("Escribe un número");return}v=Math.max(RANGO[f][0],Math.min(RANGO[f][1],v))}
      else if(c.t==="steps"){v=parseSteps(t.value);if(!v){draw();toast("Usa números con m, h o d, separados por espacio");return}}
      else if(c.t==="chk")v=t.checked;else v=t.value;
      edit(o=>{const P=preset(o);P[f]=v;if(f==="grad"&&(P.facil||RECO.facil)<v)P.facil=v;if(f==="facil"&&v<(P.grad||RECO.grad))P.grad=v});
    });
    draw();const fb=root.querySelector("[data-x=close]");if(fb)fb.focus({preventScroll:true});
  }
  /* engrane en cualquier lado: <button data-srs-opt="mazo|*" data-srs-name="Nombre"> */
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-srs-opt]");if(!b)return;e.preventDefault();e.stopPropagation();openOptions(b.dataset.srsOpt,b.dataset.srsName||"")},true);
  /*opc1-fin*/

  /* ===== programador (SM-2 de Anki: pasos 1 y 10 min, se gradúa a 1 día, Fácil 4 días, facilidad 250 %) ===== */
  function sched(p,g,now,O){/* O = opciones del mazo (opts); sin O usa las globales */
    O=O||opts(null);const LS=O.pasos,RS=O.rpasos,mod=O.modIvl/100;
    const c=p&&!p.nw?Object.assign({},p):{q:0,s:0,e:O.facIni,i:0,n:0,l:0,d:now};let m=0;
    delete c.bu;delete c.lch;
    if(c.q!==1){
      const st=c.q===2?RS:LS;let grad=0;c.s=Math.min(c.s||0,Math.max(0,st.length-1));
      const gi=c.q===2?Math.max(O.minIvl,c.i||1):O.grad;
      if(!st.length)grad=g===3?(c.q===2?gi+1:O.facil):gi;
      else if(g===0){c.s=0;m=st[0]}
      else if(g===1)m=c.s===0?(st.length>1?Math.round((st[0]+st[1])/2):Math.min(Math.round(st[0]*1.5),st[0]+1440)):st[c.s];
      else if(g===2){if(c.s+1<st.length){c.s++;m=st[c.s]}else grad=gi}
      else grad=c.q===2?gi+1:O.facil;
      if(grad){c.q=1;c.s=0;c.i=grad}
    }else{
      const late=Math.max(0,Math.floor((dayStart(now)-c.d)/DAY)),hf=O.difIvl/100,
        h=hf>1?Math.max(c.i+1,Math.round(c.i*hf*mod)):Math.max(1,Math.round(c.i*hf*mod)),
        gd=Math.max(h+1,Math.round((c.i+late/2)*c.e/100*mod)),ez=Math.max(gd+1,Math.round((c.i+late)*c.e/100*O.bonoF/100*mod));
      if(g===0){c.l=(c.l||0)+1;c.e=Math.max(130,c.e-20);c.i=Math.max(O.minIvl,Math.round(c.i*O.nuevoIvl/100));if(RS.length){c.q=2;c.s=0;m=RS[0]}
        const th=O.sangui;if(th>0&&c.l>=th&&(c.l-th)%Math.max(1,Math.ceil(th/2))===0){c.lc=1;c.lch=1;if(O.sanguiAcc==="suspender")c.sp=1}}
      else if(g===1){c.i=h;c.e=Math.max(130,c.e-15)}
      else if(g===2)c.i=gd;
      else{c.i=ez;c.e+=15}
    }
    c.i=Math.min(c.i,O.maxIvl);c.n=(c.n||0)+1;c.d=m?now+m*MIN:dayStart(now)+c.i*DAY;c.u=now;c.m=m;return c;
  }
  function answer(p,g,now,O){/* como sched, más el "fuzz" de Anki para que no se amontonen el mismo día */
    O=O||opts(null);const n=sched(p,g,now,O);
    if(!n.m&&n.i>=3){const f=Math.max(1,Math.round(n.i*.05));n.i=Math.max(1,Math.min(O.maxIvl,n.i+Math.round((Math.random()*2-1)*f)));n.d=dayStart(now)+n.i*DAY}
    return n;
  }
  const ivTxt=c=>{if(c.m)return c.m<60?"<"+c.m+" min":Math.round(c.m/60)+" h";
    const i=c.i,f=x=>String(Math.round(x*10)/10).replace(".",",");return i<30?i+" d":i<365?f(i/30)+" m":f(i/365)+" a"};

  /* ===== dónde se guarda cada tarjeta ===== */
  const stores=new Map();
  /* los campos del programador siempre son números */
  const nums=p=>{if(p&&typeof p==="object")for(const k of ["q","s","e","i","n","l","d","u","m"])if(k in p&&typeof p[k]!=="number")p[k]=+p[k]||0;return p};
  function deckStore(M){
    if(stores.has("a:"+M))return stores.get("a:"+M);
    const KEY="carrera-anki-"+M;let P;
    const load=()=>{P=J(KEY,null);
      if(Array.isArray(P)){/* versión 1: lista de "ya me la sé" → repaso a 4 días */
        const now=Date.now(),c={};P.forEach(h=>c[h]={q:1,s:0,e:250,i:4,n:1,l:0,d:dayStart(now)+4*DAY});P={v:2,c};S(KEY,P)}
      if(!P||typeof P!=="object"||!P.c||typeof P.c!=="object")P={v:2,c:{}};
      for(const k in P.c)P.c[k]=nums(P.c[k]);if(P.N!=null)P.N=+P.N||0;return P};
    load();
    const st={id:M,KEY,get:k=>P.c[k],meta:()=>P,reload:load,all:()=>P.c,
      put(k,s){load();if(s)P.c[k]=s;else delete P.c[k];S(KEY,P)},
      set(o){load();Object.assign(P,o);S(KEY,P)}};
    stores.set("a:"+M,st);return st;
  }
  /*rep1*/ /* ===== tarjetas repetidas: contestar una marca igual a las de su grupo (anki/repetidas/mapa.json) ===== */
  const REP={m:null,g:[],p:null};
  const repURL=(()=>{try{return new URL("repetidas/mapa.json",document.currentScript&&document.currentScript.src||location.href).href}catch(e){return "anki/repetidas/mapa.json"}})();
  function repLoad(){if(REP.p)return REP.p;
    REP.p=fetch(repURL).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{const m=new Map();REP.g=d&&Array.isArray(d.g)?d.g:[];
      REP.g.forEach((g,i)=>g.forEach(x=>m.set(x[0]+"|"+x[1],i)));REP.m=m;REP.d=d;return REP});return REP.p}
  const stOf=id=>id==="repaso"?repasoStore():deckStore(id);
  function repGroup(st,k){if(!st)return null;const i=repAll().m.get(st.id+"|"+k);return i==null?null:i}
  function repSync(st,k,n){/* copia el estado a las demás tarjetas del grupo; regresa lo que había para Deshacer */
    const i=repGroup(st,k);if(i==null)return [];const out=[],seen=new Set([st.id+"|"+k]);
    for(const [sid,key] of repAll().g[i]){if(seen.has(sid+"|"+key))continue;seen.add(sid+"|"+key);const s2=stOf(sid),prev=s2.get(key);
      s2.put(key,n?Object.assign({},n):null);out.push({s:s2,key,prev})}
    return out}
  /*rep2*/ /* grupos que confirmas tú (llave carrera-repetidas-dec): pendientes revisadas y tarjetas nuevas enlazadas */
  const REPK="carrera-repetidas-dec";let repRaw=null,repBase=null,repX=null;
  /*rep3*/ /* por defecto, las decisiones que vienen en mapa.json ("d", revisión ya hecha); tu decisión en localStorage siempre gana */
  function repDec(){let d={};try{const v=JSON.parse(localStorage.getItem(REPK)||"null");d=v&&v.d&&typeof v.d==="object"?v.d:{}}catch(e){}return Object.assign({},(REP.d&&REP.d.d)||{},d)}
  function repAll(){let raw=null;try{raw=localStorage.getItem(REPK)}catch(e){}
    if(repX&&raw===repRaw&&repBase===REP.m)return repX;repRaw=raw;repBase=REP.m;
    const g=REP.g.map(x=>x.slice()),m=new Map(REP.m||[]),d=repDec();
    for(const id in d){const e=d[id];if(!e||e.s!=="si"||!Array.isArray(e.m))continue;
      const ks=e.m.filter(x=>Array.isArray(x)&&x.length>=2&&x[0]&&x[1]!=null);if(ks.length<2)continue;
      let gi=null;for(const x of ks){const i=m.get(x[0]+"|"+x[1]);if(i!=null){gi=i;break}}
      if(gi==null){gi=g.length;g.push([])}
      for(const x of ks){const kk=x[0]+"|"+x[1],i=m.get(kk);
        if(i==null){g[gi].push([x[0],x[1]]);m.set(kk,gi)}
        else if(i!==gi){for(const y of g[i]){g[gi].push(y);m.set(y[0]+"|"+y[1],gi)}g[i]=[]}}}
    return repX={g,m}}
  /* guarda una decisión (null = deshacer: deja s:"x" para que la sincronización no la reviva).
     Al confirmar «son la misma», las que siguen nuevas toman el avance de la que contestaste al último. */
  function repDecide(id,e){let v=null;try{v=JSON.parse(localStorage.getItem(REPK)||"null")}catch(_){}
    if(!v||typeof v!=="object"||!v.d||typeof v.d!=="object")v={v:1,d:{}};
    v.d[id]=e?Object.assign({},e,{t:Date.now()}):{s:"x",t:Date.now()};
    try{localStorage.setItem(REPK,JSON.stringify(v))}catch(_){}
    if(e&&e.s==="si"&&Array.isArray(e.m)){let best=null;
      for(const x of e.m){const p=stOf(x[0]).get(x[1]);if(p&&!isNew(p)&&(!best||(p.u||0)>(best.u||0)))best=p}
      if(best)for(const x of e.m){const s2=stOf(x[0]),p=s2.get(x[1]);if(!p||isNew(p))s2.put(x[1],Object.assign({},best))}}
    try{dispatchEvent(new CustomEvent("repetidas-dec"))}catch(_){}
    return v.d[id]}
  repLoad();
  function repasoStore(){
    if(stores.has("r"))return stores.get("r");
    const KEY="carrera-repaso";let M;
    const conv=x=>{if(typeof x.d!=="string")return x;/* formato viejo de Estudio (fechas aaaa-mm-dd) */
      const y=Object.assign({},x),q=x.st!==undefined?x.st:(x.n>0?1:0);y.q=q;y.d=keyMs(x.d);y.s=x.s||0;y.e=x.e||250;delete y.st;return y};
    const load=()=>{const v=J(KEY,null);M=new Map();(v&&Array.isArray(v.items)?v.items:[]).forEach(x=>x&&x.id!=null&&M.set(x.id,nums(conv(x))));return M};
    load();
    const st={id:"repaso",KEY,get:k=>M.get(k),reload:load,
      put(k,s){load();if(s)M.set(k,Object.assign({},s,{id:k}));else M.delete(k);const v=J(KEY,{})||{};v.items=[...M.values()];S(KEY,v)}};
    stores.set("r",st);return st;
  }
  const reloadAll=()=>stores.forEach(s=>s.reload());

  /* ===== historial ===== */
  const LOGK="carrera-srs-log",DIASK="carrera-srs-dias";
  const dias=()=>{const v=J(DIASK,null);if(!v||!v.d||typeof v.d!=="object")return {v:1,d:{},n:{}};if(!v.n||typeof v.n!=="object")v.n={};
    /* siempre números: el archivo puede venir de otro lado */for(const k in v.d)for(const m in v.d[k])v.d[k][m]=Array.isArray(v.d[k][m])?Array.from({length:10},(_,i)=>+v.d[k][m][i]||0):Array(10).fill(0);return v};
  const logItems=()=>{const v=J(LOGK,null);return v&&Array.isArray(v.items)?v.items.filter(x=>x&&Array.isArray(x.r)).map(x=>Object.assign({},x,{r:x.r.map((y,i)=>i===1?String(y):+y||0)})):[]};
  function record(deck,name,g,prev,next,ms,now){
    const wasNew=isNew(prev),y=wasNew||prev.q===0?0:prev.q===2?2:1,li=wasNew?0:prev.q===1?prev.i:-(prev.q===2?RS[0]:LS[prev.s||0]);
    const it={id:now.toString(36)+Math.random().toString(36).slice(2,5),r:[now,deck,g+1,y,next.m?-next.m:next.i,li,wasNew?250:prev.e,Math.round(ms),wasNew?1:0]};
    const L=logItems();L.push(it);S(LOGK,{items:L.slice(-LOGMAX)});
    const D=dias(),dk=dayKey(now),day=D.d[dk]||(D.d[dk]={}),row=day[deck]||(day[deck]=[0,0,0,0,0,0,0,0,0,0]),before=row.slice();
    if(y===0)row[0]++;else if(y===2)row[3]++;else if(li>=21){row[2]++;row[g>0?7:8]++}else{row[1]++;row[g>0?5:6]++}
    row[4]+=Math.round(ms);if(wasNew)row[9]++;if(name)D.n[deck]=name;S(DIASK,D);
    return {id:it.id,dk,deck,before};
  }
  function unrecord(u){
    S(LOGK,{items:logItems().filter(x=>x.id!==u.id)});
    const D=dias();if(D.d[u.dk]){D.d[u.dk][u.deck]=u.before;S(DIASK,D)}
  }
  function today(ids){/* nuevas y repasos de hoy en esos mazos */
    const d=dias().d[dayKey(Date.now())]||{};let nw=0,rv=0,n=0,ms=0;
    for(const k in d)if(!ids||ids.includes(k)){const r=d[k];nw+=r[9];rv+=r[1]+r[2];n+=r[0]+r[1]+r[2]+r[3];ms+=r[4]}
    return {nw,rv,n,ms};
  }

  /* ===== colas (como Anki: aprendiendo primero, luego repasos con las nuevas intercaladas) ===== */
  function queues(cards,o,now){
    const O=o.O||opts(oidOf(o)),AH=O.adelanto*MIN,end=dayStart(now)+DAY,tk=dayKey(now),L=[],La=[],R=[],N=[];let wait=Infinity,sus=0,bur=0;
    for(const c of cards){const p=c.st.get(c.k);
      if(p&&p.sp){sus++;continue}if(p&&p.bu===tk){bur++;continue}
      if(isNew(p))N.push(c);
      else if(p.q!==1){if(p.d<=now)L.push(c);else if(p.d<=now+AH)La.push(c);else if(p.d<end)wait=Math.min(wait,p.d)}
      else if(p.d<end)R.push(c)}
    const g=c=>c.st.get(c.k),rnd=o.rnd||(()=>0);
    L.sort((a,b)=>g(a).d-g(b).d);La.sort((a,b)=>g(a).d-g(b).d);
    const ord=O.ordenR;
    R.sort(ord==="azar"?(a,b)=>rnd(a)-rnd(b):ord==="asc"?(a,b)=>g(a).i-g(b).i||rnd(a)-rnd(b):ord==="desc"?(a,b)=>g(b).i-g(a).i||rnd(a)-rnd(b):
      ord==="fac"?(a,b)=>g(a).e-g(b).e||rnd(a)-rnd(b):(a,b)=>(dayStart(g(a).d)-dayStart(g(b).d))||(rnd(a)-rnd(b)));
    if(O.ordenN==="azar")N.sort((a,b)=>rnd(a)-rnd(b));
    const t=today(o.ids),allN=N.length;
    return {L,La,R:R.slice(0,Math.max(0,o.revLim()-t.rv)),N:N.slice(0,Math.max(0,o.newLim()-t.nw)),allN,allR:R.length,wait,sus,bur,t,O};
  }

  /* ===== estilos (pantalla tipo Anki) ===== */
  const CSS=`.srs{--s-bg:#fff;--s-bar:#f2f2f2;--s-ink:#111;--s-mute:#6b6b6b;--s-line:#d9d9d9;--s-btn:#fff;--s-btnh:#e8e8e8;
--s-new:#1f6fde;--s-lrn:#c3312a;--s-rev:#1e8a3a;--s-cz:#1a5fd0;--s-acc:#00573c;
font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:var(--s-ink);background:var(--s-bg);text-align:left;
display:flex;flex-direction:column;min-height:420px;border-radius:inherit}
.srs[data-dark]{--s-bg:#2c2c2e;--s-bar:#232325;--s-ink:#ececec;--s-mute:#a5a5a8;--s-line:#47474a;--s-btn:#3a3a3d;--s-btnh:#47474b;
--s-new:#6ea8ff;--s-lrn:#ff7b6b;--s-rev:#5fd07a;--s-cz:#7fb0ff;--s-acc:#4fbf8f}
.srs *{box-sizing:border-box}.srs button{font:inherit;cursor:pointer;color:inherit}
.srs-top{display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--s-bar);border-bottom:1px solid var(--s-line);font-size:13.5px;flex-wrap:nowrap;min-height:44px}
.srs-top b{font-weight:600;margin-right:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 120px}
.srs-tb{border:0;background:none;padding:5px 9px;border-radius:6px;color:var(--s-ink)!important}.srs-tb:hover,.srs-tb[aria-pressed=true]{background:var(--s-btnh)}
.srs-main{flex:1;display:flex;flex-direction:column;overflow:auto;position:relative}
.srs-card{flex:1;padding:28px 20px 30px;text-align:center;font-size:21px;line-height:1.5;max-width:780px;width:100%;margin:0 auto;overflow-wrap:anywhere}
.srs-card hr{border:0;border-top:1px solid var(--s-line);margin:20px 0}
.srs-card .tema{font-size:12px;color:var(--s-mute);letter-spacing:.04em;text-transform:uppercase;margin-bottom:14px}
.srs-card .cz{color:var(--s-cz);font-weight:700}
.srs-bot{position:sticky;bottom:0;background:var(--s-bar);border-top:1px solid var(--s-line);padding:8px 10px 10px;text-align:center}
.srs-cnt{font-variant-numeric:tabular-nums;font-size:14px;margin-bottom:6px;color:var(--s-mute)}
.srs-cnt .n{color:var(--s-new)}.srs-cnt .l{color:var(--s-lrn)}.srs-cnt .r{color:var(--s-rev)}.srs-cnt u{text-underline-offset:3px;text-decoration-thickness:2px}
.srs-b{border:1px solid var(--s-line);background:var(--s-btn);border-radius:6px;padding:8px 22px;min-width:120px;box-shadow:0 1px 0 rgba(0,0,0,.06)}
.srs-b:hover{background:var(--s-btnh)}.srs-b.p{background:var(--s-acc);border-color:var(--s-acc);color:#fff!important}
.srs-ans{display:flex;justify-content:center;gap:8px;flex-wrap:nowrap}
.srs-ans div{display:flex;flex-direction:column;align-items:center;gap:3px;flex:0 1 120px}
.srs-ans small{font-size:12px;color:var(--s-mute);font-variant-numeric:tabular-nums}
.srs-ans .srs-b{min-width:0;width:100%;padding:8px 6px;font-weight:600}
.srs-ans .g0{color:var(--s-lrn)!important}.srs-ans .g2{color:var(--s-rev)!important}.srs-ans .g3{color:var(--s-new)!important}
.srs-k{font-size:11.5px;color:var(--s-mute);margin-top:6px}
.srs-ov{padding:34px 20px;text-align:center;max-width:520px;margin:0 auto;width:100%}
.srs-ov h3{font-size:22px;margin:0 0 18px;font-weight:600}
.srs-ov table{margin:0 auto 20px;border-collapse:collapse;font-size:16px}.srs-ov td{padding:3px 10px;text-align:left}.srs-ov td+td{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.srs-ov .n{color:var(--s-new)}.srs-ov .l{color:var(--s-lrn)}.srs-ov .r{color:var(--s-rev)}
.srs-ov p{color:var(--s-mute);font-size:13.5px;margin:14px 0 0}
.srs-opt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px;font-size:13px;color:var(--s-mute)}
.srs-opt select{font:inherit;padding:3px 6px;border:1px solid var(--s-line);border-radius:6px;background:var(--s-btn);color:var(--s-ink)}
.srs-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.srs-menu{position:absolute;right:10px;top:6px;z-index:5;background:var(--s-bg);border:1px solid var(--s-line);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.2);padding:4px;display:flex;flex-direction:column;min-width:190px}
.srs-menu button{border:0;background:none;text-align:left;padding:8px 10px;border-radius:6px;display:flex;justify-content:space-between;gap:12px}.srs-menu button:hover{background:var(--s-btnh)}.srs-menu kbd{color:var(--s-mute);font:12px inherit}
.srs-toast{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:var(--s-ink);color:var(--s-bg);padding:6px 12px;border-radius:6px;font-size:13px;z-index:6}
.srs-decks{width:100%;border-collapse:collapse;font-size:14.5px}.srs-decks th{font-weight:600;color:var(--s-mute);font-size:12.5px;text-align:right;padding:6px 10px;border-bottom:1px solid var(--s-line)}
.srs-decks th:first-child,.srs-decks td:first-child{text-align:left}.srs-decks td{padding:7px 10px;text-align:right;border-bottom:1px solid var(--s-line);font-variant-numeric:tabular-nums}
.srs-decks tr[data-deck]{cursor:pointer}.srs-decks tr[data-deck]:hover td{background:var(--s-btnh)}.srs-decks .z{color:var(--s-mute);opacity:.45}
.srs-decks td.n{color:var(--s-new)}.srs-decks td.l{color:var(--s-lrn)}.srs-decks td.r{color:var(--s-rev)}.srs-decks .sem td{font-weight:600;color:var(--s-mute);font-size:12px;text-transform:uppercase;letter-spacing:.04em;background:var(--s-bar);cursor:default}
/* estadísticas */
.srs-st{padding:14px 14px 30px;max-width:900px;margin:0 auto;width:100%}
.srs-st .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.srs-seg{display:inline-flex;border:1px solid var(--s-line);border-radius:8px;overflow:hidden}.srs-seg button{border:0;background:var(--s-btn);padding:5px 11px;font-size:13px}.srs-seg button[aria-pressed=true]{background:var(--s-acc);color:#fff!important}
.srs-sc{background:var(--s-bg);border:1px solid var(--s-line);border-radius:10px;padding:14px 16px;margin-bottom:12px}
.srs-sc h4{margin:0 0 4px;font-size:16px;text-align:center}.srs-sc .sub{color:var(--s-mute);font-size:12.5px;text-align:center;margin:0 0 10px}
.srs-sc svg{display:block;width:100%;height:auto;overflow:visible}.srs-sc svg text{fill:var(--s-mute);font-size:10px}
.srs-sc .kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 16px;font-size:13.5px;margin-top:10px}.srs-sc .kv b{font-variant-numeric:tabular-nums}
.srs-sc table{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}.srs-sc th,.srs-sc td{padding:5px 6px;border-bottom:1px solid var(--s-line);text-align:right}.srs-sc th:first-child,.srs-sc td:first-child{text-align:left}.srs-sc th{color:var(--s-mute);font-weight:600;font-size:12px}
.srs-leg{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font-size:12.5px;margin-top:8px}.srs-leg span{display:inline-flex;align-items:center;gap:5px}.srs-leg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.srs-today{font-size:15px;text-align:center;line-height:1.7}
.srs-tip{position:fixed;z-index:2147483646;pointer-events:none;background:#111;color:#fff;font:12.5px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:6px 9px;border-radius:6px;max-width:240px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.srs [data-tip]:hover{opacity:.8}
@media (max-width:560px){.srs-top .tx{display:none}.srs-top{padding:6px 6px;font-size:13px}.srs-card{font-size:19px;padding:22px 14px}.srs-ans{gap:5px}.srs-ans .srs-b{font-size:14px;padding:9px 2px}.srs-k{display:none}}`;
  function css(){if(document.getElementById("srs-css"))return;const s=document.createElement("style");s.id="srs-css";s.textContent=CSS+OPCSS;document.head.appendChild(s)}
  let tipEl=null;
  function tips(root){
    root.addEventListener("pointermove",e=>{const t=e.target.closest&&e.target.closest("[data-tip]");
      if(!t){if(tipEl)tipEl.hidden=true;return}
      if(!tipEl){tipEl=document.createElement("div");tipEl.className="srs-tip";document.body.appendChild(tipEl)}
      tipEl.hidden=false;tipEl.innerHTML=t.dataset.tip;const w=tipEl.offsetWidth,h=tipEl.offsetHeight;
      tipEl.style.left=Math.max(4,Math.min(innerWidth-w-4,e.clientX-w/2))+"px";tipEl.style.top=Math.max(4,e.clientY-h-12)+"px"});
    root.addEventListener("pointerleave",()=>{if(tipEl)tipEl.hidden=true});
  }

  /* ===== texto de la tarjeta (negritas, renglones y huecos tipo cloze) ===== */
  const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").split(" · ").join("<br>");
  const CZ=/\[(?:…|\.\.\.|[^\]\n]{1,40})\]/;
  const isCloze=c=>CZ.test(c.f)&&/\*\*/.test(c.b);
  const front=c=>isCloze(c)?esc(c.f).replace(/\[(…|\.\.\.|[^\]\n]{1,40})\]/g,'<span class="cz">[$1]</span>').split(" · ").join("<br>"):fmt(c.f);
  const back=c=>isCloze(c)?esc(c.b).replace(/\*\*(.+?)\*\*/g,'<span class="cz">$1</span>').split(" · ").join("<br>"):fmt(c.f)+'<hr id="answer">'+fmt(c.b);

  /* ===== pantalla de repaso =====
     o: {title, cards:()=>[{k,st,f,b,t,deck,dn}], ids:[mazos] o null, newLim(), revLim(), setLim({lim,rlim}), onStats(), onBack(), back:"Mazos"} */
  function reviewer(host,o){
    css();const root=document.createElement("div");root.className="srs";if(o.dark!=null?o.dark:dark())root.dataset.dark="";
    host.appendChild(root);tips(root);
    const ord=new Map();o.rnd=c=>{const k=c.st.id+c.k;if(!ord.has(k))ord.set(k,Math.random());return ord.get(k)};
    let scr=o.start||"ov",cur=null,curQ="",show=false,undo=[],cnt=0,shown=0,menu=false,toastT=0,timer=0,Q=null,extraNew=0;
    const oid=oidOf(o),OP=()=>opts(oid);
    const newLim=()=>(oid?lim(oid,"n"):o.newLim())+extraNew,revLim=()=>oid?lim(oid,"r"):o.revLim();
    const qo={ids:o.ids,optId:oid,newLim,revLim,rnd:o.rnd,shuffleNew:o.shuffleNew};
    const ovOpts=()=>{const hn=hoyMap(),h0=!!(hn[oid]&&hn[oid].n===0),rl=lim(oid,"r");
      return `<div class="srs-row"><button class="srs-b" data-a="opts">${GEAR} Opciones</button><button class="srs-b" data-a="hoy0" aria-pressed="${h0}">${h0?"Volver a poner nuevas hoy":"Hoy sin nuevas"}</button></div>
        <p class="srs-ovs">Nuevas por día: <b>${ESN(lim(oid,"n"))}</b> · Repasos máx.: <b>${rl>=9999?"sin tope":ESN(rl)}</b> · ${own(oid)?"ajustes propios":"ajustes globales"}${h0?" · hoy sin nuevas para vaciar lo pendiente":""}</p>`};
    const onOp=()=>{if(!root.isConnected){removeEventListener("srs-opciones",onOp);return}if(scr!=="rv"){Q=null;draw()}};
    addEventListener("srs-opciones",onOp);
    function pick(){
      const now=Date.now();Q=queues(o.cards(),qo,now);show=false;menu=false;
      const mz=Q.O.mezcla;
      if(Q.L.length){cur=Q.L[0];curQ="l"}
      else if(Q.R.length&&Q.N.length&&mz==="mezclar"){const k=Math.max(2,Math.round(Q.R.length/Q.N.length)+1);cnt++;if(cnt%k===0){cur=Q.N[0];curQ="n"}else{cur=Q.R[0];curQ="r"}}
      else if(Q.N.length&&(mz==="antes"||!Q.R.length)){cur=Q.N[0];curQ="n"}else if(Q.R.length){cur=Q.R[0];curQ="r"}
      else if(Q.La.length){cur=Q.La[0];curQ="l"}else{cur=null;curQ=""}
      shown=Date.now();
    }
    const counts=()=>({n:Q.N.length,l:Q.L.length+Q.La.length,r:Q.R.length});
    function toast(t){clearTimeout(toastT);const el=document.createElement("div");el.className="srs-toast";el.textContent=t;
      const m=root.querySelector(".srs-main");if(m){m.querySelectorAll(".srs-toast").forEach(x=>x.remove());m.appendChild(el)}toastT=setTimeout(()=>el.remove(),1600)}
    function grade(g){
      if(!cur||!show)return;const c=cur,prev=c.st.get(c.k),now=Date.now();
      const O=OP(),n=answer(prev,g,now,O),m=n.m,lch=n.lch;delete n.m;delete n.lch;
      const rec=record(c.deck,c.dn,g,prev,Object.assign({m},n),Math.min(O.maxResp*1e3,now-shown),now);
      c.st.put(c.k,n);const sy=repSync(c.st,c.k,n);undo.push({c,prev,rec,show:true,sy});if(undo.length>30)undo.shift();
      pick();draw();if(lch)toast(n.sp?"Sanguijuela: la olvidaste muchas veces y se suspendió":"Sanguijuela: ya la olvidaste muchas veces; intenta reescribirla");
    }
    function act(a){
      if(!cur)return;const c=cur,prev=c.st.get(c.k),tk=dayKey(Date.now());
      const n=Object.assign({},prev||{nw:1});if(a==="bury")n.bu=tk;else n.sp=1;
      c.st.put(c.k,n);undo.push({c,prev,rec:null});pick();draw();toast(a==="bury"?"Tarjeta enterrada hasta mañana":"Tarjeta suspendida");
    }
    function doUndo(){const u=undo.pop();if(!u)return;u.c.st.put(u.c.k,u.prev||null);if(u.sy)u.sy.slice().reverse().forEach(x=>x.s.put(x.key,x.prev||null));if(u.rec)unrecord(u.rec);
      Q=queues(o.cards(),qo,Date.now());cur=u.c;curQ=isNew(u.prev)?"n":u.prev.q===1?"r":"l";show=!!u.show;shown=Date.now();menu=false;scr="rv";draw();toast("Se deshizo")}
    function top(){
      return `<div class="srs-top">${scr!=="ov"||o.onBack?`<button class="srs-tb" data-a="back" title="Volver">‹ ${esc(scr==="ov"?o.back||"Mazos":"Resumen")}</button>`:""}<b>${esc(o.title())}</b>
        ${o.onStats?`<button class="srs-tb" data-a="stats">Estadísticas</button>`:""}
        ${scr==="rv"?`<button class="srs-tb" data-a="undo" ${undo.length?"":"disabled style=opacity:.4"} title="Deshacer (Z)">↶<span class="tx"> Deshacer</span></button><button class="srs-tb" data-a="menu" aria-label="Más" title="Más">⋯</button>`:""}</div>`;
    }
    function draw(){
      clearTimeout(timer);
      if(!Q)pick();
      if(scr==="rv"&&!cur)scr="done";
      let h=top()+`<div class="srs-main">`;
      if(scr==="ov"){
        const k=counts(),t=Q.t;
        h+=`<div class="srs-ov"><h3>${esc(o.title())}</h3><table><tr><td>Nuevas:</td><td class="n">${k.n}</td></tr><tr><td>Aprendiendo:</td><td class="l">${k.l}</td></tr><tr><td>Por repasar:</td><td class="r">${k.r}</td></tr></table>
          <button class="srs-b p" data-a="study" ${k.n+k.l+k.r?"":"disabled"}>Estudiar ahora</button>
          <p>${t.n?`Hoy estudiaste ${t.n} tarjeta${t.n===1?"":"s"} en ${Math.max(1,Math.round(t.ms/MIN))} min.`:"Hoy aún no estudias este mazo."}${Q.allN>k.n?` Quedan ${Q.allN.toLocaleString("es-MX")} nuevas sin ver.`:""}</p>
          ${oid?ovOpts():`<div class="srs-opt"><label>Nuevas por día <select data-k="lim">${[0,5,10,20,30,50,100,9999].map(v=>`<option value="${v}"${v===o.newLim()?" selected":""}>${v===9999?"sin límite":v}</option>`).join("")}</select></label>
          <label>Repasos máx. por día <select data-k="rlim">${[50,100,200,500,9999].map(v=>`<option value="${v}"${v===o.revLim()?" selected":""}>${v===9999?"sin límite":v}</option>`).join("")}</select></label></div>`}
          ${Q.sus?`<div class="srs-row"><button class="srs-tb" data-a="unsus">Reactivar ${Q.sus} suspendida${Q.sus===1?"":"s"}</button></div>`:""}</div>`;
      }else if(scr==="done"){
        const w=Q.wait<Infinity?Q.wait-Date.now():0;
        if(w>0&&w<36e5)timer=setTimeout(()=>{pick();if(cur)scr="rv";draw()},w+500);
        h+=`<div class="srs-ov"><h3>¡Enhorabuena! Terminaste este mazo por ahora.</h3>
          <p style="font-size:15px">${w>0?`Las que estás aprendiendo regresan en ${w<36e5?Math.max(1,Math.round(w/MIN))+" min":Math.round(w/36e5)+" h"}.`:"Lo siguiente toca mañana."}${Q.allN?` Te quedan ${Q.allN.toLocaleString("es-MX")} nuevas sin ver.`:""}${Q.allR>Q.R.length?` Llegaste al límite de repasos de hoy (${Q.allR-Q.R.length} más esperan).`:""}</p>
          <div class="srs-row">${Q.allN?`<button class="srs-b" data-a="more">Estudiar 10 nuevas más</button>`:""}${w>0?`<button class="srs-b" data-a="ahead">Repasarlas ya</button>`:""}${undo.length?`<button class="srs-b" data-a="undo">Deshacer</button>`:""}${o.onStats?`<button class="srs-b" data-a="stats">Ver estadísticas</button>`:""}</div></div>`;
      }else{
        const c=cur,p=c.st.get(c.k),now=Date.now(),k=counts(),O=OP();
        const num=(x,cl,q)=>q===curQ?`<u class="${cl}">${x}</u>`:`<span class="${cl}">${x}</span>`;
        h+=`<div class="srs-card">${c.t||p&&p.lc?`<div class="tema">${esc(c.t||"")}${p&&p.lc?`<span class="srs-lc">Sanguijuela</span>`:""}</div>`:""}${show?back(c):front(c)}</div>`;
        if(menu)h+=`<div class="srs-menu"><button data-a="undo" ${undo.length?"":"disabled"}>Deshacer <kbd>Z</kbd></button><button data-a="bury">Enterrar hasta mañana <kbd>-</kbd></button><button data-a="sus">Suspender tarjeta <kbd>@</kbd></button></div>`;
        h+=`</div><div class="srs-bot"><div class="srs-cnt"${O.verCnt?"":" hidden"}>${num(k.n,"n","n")} + ${num(k.l,"l","l")} + ${num(k.r,"r","r")}</div>`+
          (show?`<div class="srs-ans">${["Otra vez","Difícil","Bien","Fácil"].map((l,g)=>`<div><small>${O.verIvl?ivTxt(sched(p,g,now,O)):"&nbsp;"}</small><button class="srs-b g${g}" data-g="${g}">${l}</button></div>`).join("")}</div><div class="srs-k">1 Otra vez · 2 Difícil · 3 Bien (o espacio) · 4 Fácil · Z deshacer</div>`
                :`<button class="srs-b" data-a="show">Mostrar respuesta</button><div class="srs-k">Espacio para mostrar</div>`)+`</div>`;
        root.innerHTML=h;return;
      }
      root.innerHTML=h+`</div>`;
    }
    root.addEventListener("click",e=>{
      const t=e.target.closest("[data-a],[data-g]");if(!t||t.disabled)return;
      if(t.dataset.g){grade(+t.dataset.g);return}
      const a=t.dataset.a;
      if(a==="back"){if(scr==="ov")o.onBack&&o.onBack();else{scr="ov";Q=null;draw()}return}
      if(a==="stats"){o.onStats&&o.onStats();return}
      if(a==="menu"){menu=!menu;draw();return}
      if(a==="opts"){openOptions(oid,o.title());return}
      if(a==="hoy0"){const hn=hoyMap();setHoy(oid,"n",hn[oid]&&hn[oid].n===0?null:0);Q=null;draw();return}
      if(a==="study"){scr="rv";pick();draw()}
      else if(a==="show"){show=true;draw()}
      else if(a==="undo")doUndo();
      else if(a==="bury"||a==="sus")act(a==="bury"?"bury":"sus");
      else if(a==="more"){extraNew+=10;scr="rv";pick();draw()}
      else if(a==="ahead"){const now=Date.now();let best=null;for(const c of o.cards()){const p=c.st.get(c.k);if(p&&!p.nw&&!p.sp&&p.q!==1&&(!best||p.d<best.p.d))best={c,p}}
        if(best){cur=best.c;curQ="l";show=false;shown=Date.now();scr="rv";Q=queues(o.cards(),qo,now);draw()}}
      else if(a==="unsus"){for(const c of o.cards()){const p=c.st.get(c.k);if(p&&p.sp){const n=Object.assign({},p);delete n.sp;c.st.put(c.k,n.nw&&Object.keys(n).length===1?null:n)}}Q=null;draw()}
    });
    root.addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;o.setLim({[k]:+e.target.value});Q=null;draw()});
    const key=e=>{
      if(!root.isConnected){document.removeEventListener("keydown",key);return}
      if(root.offsetParent===null&&getComputedStyle(root).position!=="fixed")return;/* pestaña escondida */
      if(/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName||"")||e.metaKey||e.ctrlKey&&e.key!=="z"||e.altKey)return;
      if(scr==="ov"&&(e.key===" "||e.key==="Enter")&&counts().n+counts().l+counts().r){e.preventDefault();scr="rv";pick();draw();return}
      if(scr!=="rv"){if((e.key==="z"||e.key==="Z")&&undo.length)doUndo();return}
      if((e.key===" "||e.key==="Enter")&&e.target&&e.target.closest&&e.target.closest("button,a,summary,[role=button]")&&root.contains(e.target))return;/* Tab + Enter en un botón: que haga lo del botón */
      if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!show){show=true;draw()}else grade(2)}
      else if(show&&/^[1-4]$/.test(e.key))grade(+e.key-1);
      else if(e.key==="z"||e.key==="Z")doUndo();
      else if(e.key==="-")act("bury");
      else if(e.key==="@"||e.key==="!")act("sus");
      else if(e.key==="Escape"&&menu){menu=false;draw()}
    };
    document.addEventListener("keydown",key);
    draw();
    return {el:root,refresh(){if(scr==="rv"&&cur&&show)Q=queues(o.cards(),qo,Date.now());/* con la respuesta a la vista no se cambia de tarjeta */else{Q=null;if(scr==="rv"&&cur)pick()}draw()},study(){scr="rv";pick();draw()},destroy(){clearTimeout(timer);document.removeEventListener("keydown",key);removeEventListener("srs-opciones",onOp);root.remove()}};
  }

  /* ===== lista de mazos (como la pantalla principal de Anki) =====
     decks: [{id,name,group,cards:()=>[...],ids,newLim,revLim}] */
  function deckCounts(d){const ord=()=>0;const Q=queues(d.cards(),{ids:d.ids,optId:d.optId||d.id,newLim:d.newLim,revLim:d.revLim,rnd:ord},Date.now());return {n:Q.N.length,l:Q.L.length+Q.La.length,r:Q.R.length,total:d.cards().length}}
  function deckList(decks){
    let grp=null,h=`<table class="srs-decks"><thead><tr><th>Mazo</th><th>Nuevas</th><th>Aprender</th><th>Por repasar</th><th><span hidden>Opciones</span></th></tr></thead><tbody>`;
    for(const d of decks){
      if(d.group&&d.group!==grp){grp=d.group;h+=`<tr class="sem"><td colspan="5">${esc(grp)}</td></tr>`}
      const k=deckCounts(d),z=v=>v?"":" z";
      h+=`<tr data-deck="${esc(d.id)}"><td>${esc(d.name)} <small style="color:var(--s-mute)">${k.total.toLocaleString("es-MX")}</small></td><td class="n${z(k.n)}">${k.n}</td><td class="l${z(k.l)}">${k.l}</td><td class="r${z(k.r)}">${k.r}</td><td class="g"><button class="srs-gear" type="button" data-srs-opt="${esc(d.optId||d.id)}" data-srs-name="${esc(d.name)}" aria-label="Opciones de ${esc(d.name)}" title="Opciones">${GEAR}</button></td></tr>`;
    }
    return h+`</tbody></table>`;
  }

  /* ===== estadísticas (como las de Anki) =====
     o: {title, decks:()=>[{id,name,total,states:()=>[estado...]}], scopes:[[valor,etiqueta]], scope} */
  const COL={nw:"#3b82f6",lrn:"#f59e0b",rl:"#dc2626",yg:"#7cc46f",mt:"#23753a",sus:"#a3a3a3",bur:"#c8b27a"};
  function svgBars(data,o){/* data: [{x,tip,segs:[[valor,color]]}] → barras apiladas */
    const W=640,H=o.h||170,P=[8,4,22,34],n=data.length||1,raw=Math.max(1,Math.max(0,...data.map(d=>d.segs.reduce((a,s)=>a+s[0],0)))/3),e10=Math.pow(10,Math.floor(Math.log10(raw))),stp=o.fmtY?raw:[1,2,5,10].map(m=>m*e10).find(v=>v>=raw),mx=stp*3,bw=(W-P[3]-P[1])/n,y=v=>(H-P[2])-(v/mx)*(H-P[2]-P[0]);
    let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||"")}">`;
    for(let i=0;i<=3;i++){const v=mx*i/3,yy=y(v);s+=`<line x1="${P[3]}" x2="${W-P[1]}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity=".12"/><text x="${P[3]-5}" y="${yy+3}" text-anchor="end">${o.fmtY?o.fmtY(v):Math.round(v)}</text>`}
    data.forEach((d,i)=>{let acc=0;const x=P[3]+i*bw+Math.min(2,bw*.15),w=Math.max(1,bw-Math.min(4,bw*.3));
      d.segs.forEach(([v,c])=>{if(!v)return;const y1=y(acc+v),y0=y(acc);s+=`<rect x="${x}" y="${y1}" width="${w}" height="${Math.max(.5,y0-y1-(acc?1:0))}" fill="${c}" rx="${Math.min(2,w/2)}"/>`;acc+=v});
      s+=`<rect x="${P[3]+i*bw}" y="${P[0]}" width="${bw}" height="${H-P[2]-P[0]}" fill="transparent" data-tip="${esc(d.tip)}"/>`;
      if(d.lab)s+=`<text x="${x+w/2}" y="${H-P[2]+13}" text-anchor="middle">${esc(d.lab)}</text>`});
    return s+`</svg>`;
  }
  const leg=items=>`<div class="srs-leg">${items.map(([c,l])=>`<span><i style="background:${c}"></i>${l}</span>`).join("")}</div>`;
  const pc=(a,b)=>b?Math.round(a/b*1000)/10+" %":"—";
  const nf=v=>Math.round(v).toLocaleString("es-MX");
  const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const dlab=k=>{const [y,m,d]=k.split("-").map(Number);return d+" "+MES[m-1]};
  function stats(host,o){
    css();const root=document.createElement("div");root.className="srs";if(o.dark!=null?o.dark:dark())root.dataset.dark="";host.appendChild(root);tips(root);
    let scope=o.scope||"",range=30;
    function draw(){
      reloadAll();
      const all=o.decks(),decks=all.filter(d=>!scope||d.id===scope||(d.ids||[]).includes(scope)||(scope.startsWith("@")&&d.group===scope.slice(1)));
      const ids=new Set();decks.forEach(d=>{ids.add(d.id);(d.ids||[]).forEach(i=>ids.add(i))});
      const D=dias(),now=Date.now(),t0=dayStart(now),tk=dayKey(now),inS=k=>ids.has(k);
      /* recuento de tarjetas */
      const cc={nw:0,lrn:0,rl:0,yg:0,mt:0,sus:0,bur:0},iv=[],ez=[],fc=new Map();let total=0;
      for(const d of decks){total+=d.total;let seen=0;
        for(const p of d.states()){if(!p)continue;if(p.nw){if(p.sp)cc.sus++;else if(p.bu===tk)cc.bur++;continue}seen++;
          if(p.sp)cc.sus++;else if(p.bu===tk)cc.bur++;else if(p.q===0)cc.lrn++;else if(p.q===2)cc.rl++;else if(p.i>=21)cc.mt++;else cc.yg++;
          if(p.q===1&&!p.sp){iv.push(p.i);ez.push(p.e);const dd=Math.max(0,Math.ceil((dayStart(p.d)-t0)/DAY));fc.set(dd,(fc.get(dd)||0)+1)}
          else if(!p.sp&&p.q!==1&&p.d<t0+DAY)fc.set(0,(fc.get(0)||0)+1)}
        }
      cc.nw=Math.max(0,total-cc.lrn-cc.rl-cc.yg-cc.mt-cc.sus-cc.bur);
      /* repasos por día */
      const days=Object.keys(D.d).sort(),rowsOf=k=>{const r=[0,0,0,0,0,0,0,0,0,0],d=D.d[k]||{};for(const dk in d)if(inS(dk))d[dk].forEach((v,i)=>r[i]+=v);return r};
      const T=rowsOf(tk),tn=T[0]+T[1]+T[2]+T[3];
      const L=logItems().filter(x=>inS(x.r[1]));const lt=L.filter(x=>x.r[0]>=t0);
      const again=lt.filter(x=>x.r[2]===1).length,lrnT=lt.filter(x=>x.r[3]===0).length,revT=lt.filter(x=>x.r[3]===1).length,rlT=lt.filter(x=>x.r[3]===2).length,
        matT=lt.filter(x=>x.r[3]===1&&x.r[5]>=21);
      let h=`<div class="srs-st"><div class="bar">${o.scopes?`<select data-k="scope" style="font:inherit;padding:5px 8px;border:1px solid var(--s-line);border-radius:8px;background:var(--s-btn);color:var(--s-ink);max-width:100%">${o.scopes().map(([v,l])=>`<option value="${esc(v)}"${v===scope?" selected":""}>${esc(l)}</option>`).join("")}</select>`:`<b>${esc(o.title||"")}</b>`}
        <span class="srs-seg" style="margin-left:auto">${[[30,"1 mes"],[90,"3 meses"],[365,"1 año"]].map(([v,l])=>`<button data-r="${v}" aria-pressed="${v===range}">${l}</button>`).join("")}</span></div>`;
      /* Hoy */
      h+=`<section class="srs-sc"><h4>Hoy</h4><div class="srs-today">${tn?`Estudiaste <b>${tn}</b> tarjeta${tn===1?"":"s"} en <b>${Math.max(1,Math.round(T[4]/MIN))} min</b> hoy (${(T[4]/1000/tn).toFixed(1).replace(".",",")} s/tarjeta).<br>
        Veces que pulsaste Otra vez: <b>${again}</b> (${pc(lt.length-again,lt.length)} correctas)<br>Aprender: <b>${lrnT}</b>, Repasar: <b>${revT}</b>, Reaprender: <b>${rlT}</b><br>
        Tarjetas maduras: <b>${matT.filter(x=>x.r[2]>1).length}</b> de ${matT.length} correctas (${pc(matT.filter(x=>x.r[2]>1).length,matT.length)})`:"Hoy no has estudiado ninguna tarjeta."}</div></section>`;
      /* Previsión */
      const fd=[];for(let i=0;i<range;i++)fd.push(fc.get(i)||0);const fsum=fd.reduce((a,b)=>a+b,0);
      const step=range>60?7:1,fb=[];for(let i=0;i<range;i+=step){const v=fd.slice(i,i+step).reduce((a,b)=>a+b,0);const dt=dayKey(t0+i*DAY+36e5);fb.push({segs:[[v,COL.yg]],tip:`${step>1?"Semana del "+dlab(dt):i===0?"Hoy":i===1?"Mañana":dlab(dt)}: <b>${v}</b> tarjeta${v===1?"":"s"}`,lab:i%(step>1?28:range>30?14:5)===0?(i===0?"hoy":"+"+i+" d"):""})}
      h+=`<section class="srs-sc"><h4>Previsión</h4><p class="sub">Tarjetas que te tocará repasar en los próximos días</p>${svgBars(fb,{label:"Previsión"})}
        <div class="kv"><span>Total: <b>${nf(fsum)}</b> repasos</span><span>Promedio: <b>${(fsum/range).toFixed(1).replace(".",",")}</b> al día</span><span>Toca mañana: <b>${nf(fd[1]||0)}</b></span><span>Atrasadas y de hoy: <b>${nf(fd[0]||0)}</b></span></div></section>`;
      /* Calendario */
      const yr=[];let mxc=1;for(let i=364;i>=0;i--){const k=dayKey(t0-i*DAY+36e5),r=rowsOf(k),n=r[0]+r[1]+r[2]+r[3];yr.push([k,n]);mxc=Math.max(mxc,n)}
      const first=new Date(keyMs(yr[0][0])).getDay(),cw=11.4,cs=10;let cal=`<svg viewBox="0 0 ${Math.ceil((yr.length+first)/7)*cw+20} ${7*cw+16}" role="img" aria-label="Calendario">`;
      const shade=n=>!n?"currentColor":["#c6e8bf","#8fd18a","#4daf5c","#23753a"][Math.min(3,Math.floor(n/mxc*4))];
      let lm=-1;yr.forEach(([k,n],i)=>{const j=i+first,x=20+Math.floor(j/7)*cw,y=12+(j%7)*cw,m=+k.split("-")[1];
        if(j%7===0&&m!==lm){lm=m;cal+=`<text x="${x}" y="8">${MES[m-1]}</text>`}
        cal+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="2" fill="${shade(n)}" ${n?"":`fill-opacity=".08"`} data-tip="${dlab(k)}: <b>${n}</b> repaso${n===1?"":"s"}"/>`});
      ["L","M","V"].forEach((d,i)=>cal+=`<text x="2" y="${12+[1,3,5][i]*cw+8}">${d}</text>`);
      const studied=yr.filter(x=>x[1]).length;let streak=0;for(let i=yr.length-1;i>=0;i--){if(yr[i][1])streak++;else if(i===yr.length-1)continue;else break}
      h+=`<section class="srs-sc"><h4>Calendario</h4>${cal}</svg><div class="kv"><span>Días estudiados: <b>${studied}</b> de 365</span><span>Racha: <b>${streak}</b> día${streak===1?"":"s"}</span></div></section>`;
      /* Repasos */
      const rb=[];let rs=[0,0,0,0,0],rdays=0;const rstep=range>60?7:1;
      for(let i=range-rstep;i>=0;i-=rstep){const seg=[0,0,0,0,0];for(let j=0;j<rstep;j++){const r=rowsOf(dayKey(t0-(i+j)*DAY+36e5));for(let q=0;q<5;q++)seg[q]+=r[q];if(r[0]+r[1]+r[2]+r[3])rdays++}
        for(let q=0;q<5;q++)rs[q]+=seg[q];const n=seg[0]+seg[1]+seg[2]+seg[3],dt=dayKey(t0-i*DAY+36e5);
        rb.push({segs:[[seg[2],COL.mt],[seg[1],COL.yg],[seg[3],COL.rl],[seg[0],COL.lrn]],tip:`${rstep>1?"Semana al "+dlab(dt):i===0?"Hoy":dlab(dt)}: <b>${n}</b> repasos<br>Aprender ${seg[0]} · Jóvenes ${seg[1]} · Maduras ${seg[2]} · Reaprender ${seg[3]}<br>${Math.round(seg[4]/MIN)} min`,lab:(i/rstep)%(range>60?4:range>30?14:5)===0?(i===0?"hoy":"−"+i+" d"):""})}
      const rn=rs[0]+rs[1]+rs[2]+rs[3];
      h+=`<section class="srs-sc"><h4>Repasos</h4><p class="sub">Cuántas tarjetas repasaste cada día</p>${svgBars(rb,{label:"Repasos"})}${leg([[COL.lrn,"Aprender"],[COL.yg,"Jóvenes"],[COL.mt,"Maduras"],[COL.rl,"Reaprender"]])}
        <div class="kv"><span>Días estudiados: <b>${rdays}</b> de ${range} (${pc(rdays,range)})</span><span>Total: <b>${nf(rn)}</b> repasos</span><span>Promedio: <b>${(rn/range).toFixed(1).replace(".",",")}</b> al día</span><span>Tiempo: <b>${Math.round(rs[4]/MIN)} min</b></span></div></section>`;
      /* Recuento de tarjetas */
      const parts=[["nw","Nuevas"],["lrn","Aprendiendo"],["rl","Reaprendiendo"],["yg","Jóvenes"],["mt","Maduras"],["sus","Suspendidas"],["bur","Enterradas"]],ct=Math.max(1,parts.reduce((a,[k])=>a+cc[k],0));
      let x=0,stk=`<svg viewBox="0 0 640 28" role="img" aria-label="Recuento de tarjetas">`;parts.forEach(([k,l])=>{if(!cc[k])return;const w=cc[k]/ct*640;stk+=`<rect x="${x}" y="2" width="${Math.max(1,w-2)}" height="24" rx="4" fill="${COL[k]}" data-tip="${l}: <b>${nf(cc[k])}</b> (${pc(cc[k],ct)})"/>`;x+=w});
      h+=`<section class="srs-sc"><h4>Recuento de tarjetas</h4>${stk}</svg><table style="margin-top:10px"><tbody>${parts.map(([k,l])=>`<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${COL[k]};margin-right:6px"></i>${l}</td><td>${nf(cc[k])}</td><td>${pc(cc[k],ct)}</td></tr>`).join("")}<tr><td><b>Total</b></td><td><b>${nf(ct)}</b></td><td></td></tr></tbody></table></section>`;
      /* Intervalos y facilidad */
      const hist=(arr,edges,labf)=>edges.slice(0,-1).map((e,i)=>{const n=arr.filter(v=>v>=e&&v<edges[i+1]).length;return {segs:[[n,COL.mt]],tip:`${labf(e,edges[i+1])}: <b>${n}</b> tarjeta${n===1?"":"s"}`,lab:i%2===0?String(e):""}});
      const ie=[1,2,3,4,5,7,10,14,21,30,45,60,90,120,180,270,365,730,36501];
      h+=`<section class="srs-sc"><h4>Intervalos</h4><p class="sub">Cada cuántos días vuelve cada tarjeta (las que ya están en repaso)</p>${iv.length?svgBars(hist(iv,ie,(a,b)=>b>36500?`${a}+ días`:`${a}–${b-1} días`),{label:"Intervalos"})+`<div class="kv"><span>Intervalo promedio: <b>${(iv.reduce((a,b)=>a+b,0)/iv.length).toFixed(1).replace(".",",")} días</b></span><span>Más largo: <b>${Math.max(...iv)} días</b></span></div>`:`<p class="sub">Todavía no hay tarjetas en repaso.</p>`}</section>`;
      const ee=[130,150,170,190,210,230,250,270,290,310,400];
      h+=`<section class="srs-sc"><h4>Facilidad</h4><p class="sub">Qué tan fáciles te resultan (250 % es lo normal; baja con Otra vez y Difícil)</p>${ez.length?svgBars(hist(ez,ee,(a,b)=>`${a}–${b-1} %`),{label:"Facilidad"})+`<div class="kv"><span>Facilidad promedio: <b>${Math.round(ez.reduce((a,b)=>a+b,0)/ez.length)} %</b></span></div>`:`<p class="sub">Todavía no hay tarjetas en repaso.</p>`}</section>`;
      /* Botones de respuesta */
      const lr=L.filter(x=>x.r[0]>=t0-(range-1)*DAY),grp=[["Aprendiendo",x=>x.r[3]!==1],["Jóvenes",x=>x.r[3]===1&&x.r[5]<21],["Maduras",x=>x.r[3]===1&&x.r[5]>=21]];
      const bc=["#dc2626","#9ca3af","#23753a","#3b82f6"],bd=[];
      grp.forEach(([gl,f])=>{const s=lr.filter(f),tot=s.length;[0,1,2,3].forEach(b=>{const n=s.filter(x=>x.r[2]===b+1).length;bd.push({segs:[[n,bc[b]]],tip:`${gl} · ${["Otra vez","Difícil","Bien","Fácil"][b]}: <b>${n}</b> (${pc(n,tot)})`,lab:b===1?gl:""})});bd.push({segs:[],tip:"",lab:""})});bd.pop();
      const corr=grp.map(([gl,f])=>{const s=lr.filter(f);return `${gl}: <b>${pc(s.filter(x=>x.r[2]>1).length,s.length)}</b> correctas (${s.length})`});
      h+=`<section class="srs-sc"><h4>Botones de respuesta</h4>${lr.length?svgBars(bd,{label:"Botones de respuesta"})+leg([[bc[0],"Otra vez"],[bc[1],"Difícil"],[bc[2],"Bien"],[bc[3],"Fácil"]])+`<div class="kv">${corr.map(c=>`<span>${c}</span>`).join("")}</div>`:`<p class="sub">Sin repasos en este periodo.</p>`}</section>`;
      /* Desglose por hora */
      const hb=[];for(let hr=0;hr<24;hr++){const s=lr.filter(x=>new Date(x.r[0]).getHours()===hr),ok=s.filter(x=>x.r[2]>1).length;hb.push({segs:[[s.length,COL.nw]],tip:`${hr}:00–${hr}:59: <b>${s.length}</b> repasos<br>${pc(ok,s.length)} correctas`,lab:hr%3===0?hr+"h":""})}
      h+=`<section class="srs-sc"><h4>Desglose por hora</h4><p class="sub">A qué hora estudias (pasa el cursor para ver qué tanto aciertas)</p>${lr.length?svgBars(hb,{label:"Desglose por hora",h:140}):`<p class="sub">Sin repasos en este periodo.</p>`}</section>`;
      /* Retención real */
      const per=[["Hoy",0],["Ayer",-1],["Última semana",7],["Último mes",30],["Último año",365],["Total",99999]];
      const sumR=(a,b)=>{const r=[0,0,0,0];for(const k of days){const ms=keyMs(k);if(ms<t0-a*DAY||ms>t0-b*DAY)continue;const x=rowsOf(k);r[0]+=x[5];r[1]+=x[6];r[2]+=x[7];r[3]+=x[8]}return r};
      h+=`<section class="srs-sc"><h4>Retención real</h4><p class="sub">De las tarjetas en repaso, cuántas recordaste (Difícil, Bien o Fácil cuentan como correctas)</p><table><thead><tr><th></th><th>Jóvenes</th><th>Maduras</th><th>Total</th><th>Repasos</th></tr></thead><tbody>${per.map(([l,v])=>{const r=v===0?sumR(0,0):v===-1?sumR(1,1):sumR(v-1,0);
        return `<tr><td>${l}</td><td>${pc(r[0],r[0]+r[1])}</td><td>${pc(r[2],r[2]+r[3])}</td><td>${pc(r[0]+r[2],r[0]+r[1]+r[2]+r[3])}</td><td>${nf(r[0]+r[1]+r[2]+r[3])}</td></tr>`}).join("")}</tbody></table></section>`;
      /* Por materia */
      if(all.length>1){
        const rows=decks.map(d=>{let a=0,yg=0,mt=0;for(const p of d.states()){if(!p||p.nw)continue;a++;if(p.q===1){if(p.i>=21)mt++;else yg++}}
          const dd=new Set([d.id].concat(d.ids||[]));let n=0,ok=0,bad=0;for(const k of days){if(keyMs(k)<t0-29*DAY)continue;const r=D.d[k];for(const x in r)if(dd.has(x)){n+=r[x][0]+r[x][1]+r[x][2]+r[x][3];ok+=r[x][5]+r[x][7];bad+=r[x][6]+r[x][8]}}
          return {d,a,yg,mt,n,ok,bad}}).filter(r=>r.a||r.n).sort((x,y)=>y.n-x.n||y.a-x.a);
        h+=`<section class="srs-sc"><h4>Por materia</h4><p class="sub">Repasos y retención de los últimos 30 días</p>${rows.length?`<div style="overflow-x:auto"><table><thead><tr><th>Mazo</th><th>Vistas</th><th>Jóvenes</th><th>Maduras</th><th>Repasos (30 d)</th><th>Retención</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.d.name)}</td><td>${nf(r.a)} / ${nf(r.d.total)}</td><td>${nf(r.yg)}</td><td>${nf(r.mt)}</td><td>${nf(r.n)}</td><td>${pc(r.ok,r.ok+r.bad)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="sub">Aún no has estudiado ningún mazo.</p>`}</section>`;
      }
      root.innerHTML=h+`</div>`;
    }
    root.addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(b){range=+b.dataset.r;draw()}});
    root.addEventListener("change",e=>{if(e.target.dataset.k==="scope"){scope=e.target.value;draw()}});
    draw();
    return {el:root,refresh:draw,setScope(s){scope=s;draw()},destroy(){root.remove()}};
  }

  /* todos los mazos de Anki que ya se abrieron en este aparato (para las estadísticas de "todas las materias") */
  function knownDecks(){
    const out=[],D=dias();
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("carrera-anki-")&&k!=="carrera-anking-clave"){const id=k.slice(13),st=deckStore(id),P=st.meta();
      out.push({id,name:P.name||D.n[id]||id,total:Math.max(P.N||0,Object.keys(P.c).length),states:()=>Object.values(st.all())})}}}catch(e){}
    return out.sort((a,b)=>a.name.localeCompare(b.name,"es"));
  }

  window.SRS={repAll,repDec,repDecide,opts,lim,setHoy,openOptions,closeOptions,oidOf,RECO,FABRICA,GEAR,parseSteps,stepTxt,repLoad,repGroup,repSync,sched,answer,ivTxt,dayStart,dayKey,hash,isNew,deckStore,repasoStore,reloadAll,record,today,queues,reviewer,deckList,deckCounts,stats,knownDecks,css,dark,front,back,isCloze};
})();
