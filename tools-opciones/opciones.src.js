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
      else h+=`<p class="srs-lg" style="margin:0 0 10px"><b>Ajustes globales:</b> los usan todos los mazos que no tengan ajustes propios. Para cambiar un solo mazo, toca el engrane junto a su nombre en la lista de mazos.</p>`;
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
