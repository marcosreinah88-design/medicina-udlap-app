/* ===== Núcleo de las portadas alternativas =====
   Datos reales del hub (G, SEMS, SEM_ACTUAL), calendario (carrera-calendario), tarjetas (carrera-srs-dias)
   y lo propio de la portada (carrera-portada-datos). Todo vive dentro de un shadow root para que sus estilos
   no choquen con los del hub; el buscador real se mete con un <slot>. */
const LSD="carrera-portada",LSDAT="carrera-portada-datos";
const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const rdj=(k,d)=>{try{const v=JSON.parse(rd(k)||"null");return v==null?d:v}catch(e){return d}};
const CROWN='<svg viewBox="0 0 24 14"><path d="M2 13h20L20 3l-5 5-3-7-3 7-5-5z" fill="currentColor"/></svg>';
const CROWN_URL="https://marcosreinah88-design.github.io/plan-volumen/";
const tx=s=>window.I18n?I18n.t(s):s;/* textos dibujados en canvas */
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let SR=null;
const $=(q,r)=>(r||SR).querySelector(q),$$=(q,r)=>[...(r||SR).querySelectorAll(q)];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- guías y etapas (del hub) ---- */
const G=HG.map(g=>({s:g.sem,t:g.title,n:+g.temas||0,id:g.id}));
const TXT={1:["Primer semestre","Ciencias básicas"],2:["Segundo semestre","Fisiología y anatomía"],3:["Tercer semestre","Farmacología y anatomía 2"],4:["Cuarto semestre","Hemato, inmuno y cirugía"],5:["Quinto semestre","Clínicas"],6:["Sexto semestre","Infecto y salud pública"],7:["Séptimo semestre","Por descubrir"],8:["Octavo semestre","Por descubrir"],int:["Internado","Médico interno"],ss:["Servicio social","La meta"]};
const S=HSEMS.map(h=>{const n=h.n,k=n==="int"?"mip":n,t=TXT[n]||[h.name||h.label||String(n),""];
 return {k,n,o:k==="mip"?"MIP":k==="ss"?"SS":n+"º",name:h.name||h.label||t[0],short:t[1],note:h.note||(k==="mip"?"Un año de hospital como médico interno de pregrado.":k==="ss"?"El último año. Después: Médico Cirujano.":"Sus guías aparecerán cuando lo empieces.")}});
const NOWI=Math.max(0,S.findIndex(s=>s.n===HSA));
S.forEach((s,i)=>{s.i=i;s.g=G.filter(x=>x.s===s.n);s.temas=s.g.reduce((a,x)=>a+x.n,0);s.st=i<NOWI?"done":i===NOWI?"now":"fut";s.soon=!s.g.length});
const TOT={g:G.length,t:G.reduce((a,x)=>a+x.n,0),s:S.filter(s=>s.g.length).length};
const PAGE=new Set(HSW.map(s=>String(s.n)));

/* ---- íconos ---- */
const P={cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',study:'<path d="M2 8l10-5 10 5-10 5zM6 10v5c3 2.5 9 2.5 12 0v-5"/>',cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',board:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20l4-4 4 4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',book:'<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7"/>',layers:'<path d="M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',home:'<path d="M3 11l9-7 9 7v10H3z"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',chev:'<path d="M9 6l6 6-6 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',fire:'<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>',check:'<path d="M5 12l5 5 9-10"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',quote:'<path d="M7 7h4v6H5V9a2 2 0 0 1 2-2zM15 7h4v6h-6V9a2 2 0 0 1 2-2zM9 13c0 3-2 4-4 4M17 13c0 3-2 4-4 4"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',palm:'<path d="M12 22V11M12 11C9 7 5 7 3 9M12 11c3-4 7-4 9-2M12 11c-1-4-4-6-7-6M12 11c1-4 4-6 7-6"/>',
 1:'<path d="M5 21h14M8 21v-2h8v2M14 4l-5 9M12 3l4 2-1.5 3-4-2zM9 13a5 5 0 0 0 8 4"/>',2:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10zM4 12h4l2-3 2 6 2-3h6"/>',3:'<path d="M4.5 13.5l9-9a4.2 4.2 0 0 1 6 6l-9 9a4.2 4.2 0 0 1-6-6zM9 9l6 6"/>',4:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',5:'<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="12" r="2"/>',6:'<circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5"/>',7:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',8:'<path d="M2 9l10-5 10 5-10 5zM20 10v6"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',mip:'<path d="M3 21V8l9-5 9 5v13zM10 21v-5h4v5M12 7v5M9.5 9.5h5"/>',ss:'<path d="M3 11l9-7 9 7M5 10v11h14V10M12 13v5M9.5 15.5h5"/>'};
const ic=(k,st)=>`<svg class="i" viewBox="0 0 24 24"${st?` style="${st}"`:""}>${P[k]||P.star}</svg>`;
const ACTS=[["cal","Calendario","cal"],["chart","Calificaciones","cal2"],["study","Estudio","est"],["cards","AnKing","ank"],["layers","Material extra","otros"],["gear","Ajustes","aj"]];

/* ---- fechas (Puebla) ---- */
const tz="America/Mexico_City",NOW=new Date();
const fmt=o=>new Intl.DateTimeFormat("es-MX",{timeZone:tz,...o}).format(NOW);
const TODAY=fmt({weekday:"long",day:"numeric",month:"long"}),TODAYC=TODAY[0].toUpperCase()+TODAY.slice(1);
const HOUR=+new Intl.DateTimeFormat("en-US",{timeZone:tz,hour:"numeric",hourCycle:"h23"}).format(NOW);
const DOY=Math.floor((NOW-new Date(NOW.getFullYear(),0,0))/864e5);
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const TD=ymd(NOW);
const dayAdd=(s,n)=>{const d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));d.setDate(d.getDate()+n);return ymd(d)};
const daysTo=s=>Math.round((new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))-new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()))/864e5);

/* ---- lo propio de la portada: meta diaria, días activos, guías abiertas, vacaciones ---- */
function dat(){const d=rdj(LSDAT,{});return {vac:!!d.vac,meta:d.meta&&d.meta.d?d.meta:{d:"",n:0},dias:Array.isArray(d.dias)?d.dias.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)):[],vistos:d.vistos&&typeof d.vistos==="object"?d.vistos:{},xp:+d.xp||0}}
function datSet(f){const d=dat();f(d);d.dias=[...new Set(d.dias)].sort().slice(-500);wr(LSDAT,JSON.stringify(d))}
const VISTOS=()=>dat().vistos;
let _srs=null,_cal=null,_stk=null,_pro=null;const clearCache=()=>{_srs=_cal=_stk=_pro=null};
/* avance real: subtemas vistos por semestre y por guía, días con actividad y vistos hoy (progreso.js) */
function pro(){if(_pro)return _pro;const o={sem:{},g:{},dias:[],hoy:0};try{o.sem=Progreso.porSemestre();o.g=Progreso.porGuia();o.dias=Progreso.dias();const V=Progreso.vistos();for(const p in V)for(const k in V[p])if(V[p][k]===TD)o.hoy++}catch(e){}return _pro=o}
const pc=d=>d&&d.n&&d.v?Math.max(1,Math.floor(100*d.v/d.n)):0;
const semP=s=>pc(pro().sem[s.n]),guiaP=id=>pc(pro().g[id]);
const nG=s=>s.g.length+(s.g.length===1?" guía":" guías");
const barra=(p,t)=>`<span class="pgb"><i style="width:${p}%"></i></span><span class="pgt">${p} % visto${t||""}</span>`;
function srsDays(){if(_srs)return _srs;const v=rdj("carrera-srs-dias",null),out=_srs={};if(v&&v.d)for(const k in v.d){let n=0;const m=v.d[k];for(const z in m){const a=m[z];if(Array.isArray(a))n+=(+a[0]||0)+(+a[1]||0)+(+a[2]||0)+(+a[3]||0)}if(n)out[k]=n}return out}
function activeDays(){const s=new Set(Object.keys(srsDays()));dat().dias.forEach(d=>s.add(d));pro().dias.forEach(d=>s.add(d));return s}
function streakCalc(){if(_stk)return _stk;const A=activeDays();let d=A.has(TD)?TD:dayAdd(TD,-1),n=0;while(A.has(d)){n++;d=dayAdd(d,-1)}
 const L=[...A].sort();let best=0,run=0,prev="";for(const x of L){run=prev&&dayAdd(prev,1)===x?run+1:1;best=Math.max(best,run);prev=x}return _stk={n,best:Math.max(best,n)}}
function metaAdd(){_stk=null;datSet(d=>{if(d.meta.d!==TD)d.meta={d:TD,n:0};d.meta.n++;d.xp+=50;d.dias.push(TD)})}
/* próximo examen y pendientes (calendario) */
function cal(){if(_cal)return _cal;const v=rdj("carrera-calendario",{});return _cal={exams:Array.isArray(v.exams)?v.exams:[],tasks:Array.isArray(v.tasks)?v.tasks:[]}}
const DIAS_L=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
function nextExam(){const e=cal().exams.filter(x=>x&&x.date>=TD&&x.name).sort((a,b)=>a.date<b.date?-1:1)[0];return e||null}
const M={goal:3,get done(){const d=dat();return Math.min(this.goal,(d.meta.d===TD?d.meta.n:0)+pro().hoy)},get today(){return activeDays().has(TD)},
 get streak(){return streakCalc().n},get best(){return streakCalc().best},get cards(){return srsDays()[TD]||0},
 get xp(){const s=srsDays();let n=0;for(const k in s)n+=s[k];for(const k in pro().sem)n+=50*pro().sem[k].v;return n+dat().xp},
 get exam(){const e=nextExam();return e?e.name:null},
 get examDay(){const e=nextExam();if(!e)return "";const n=daysTo(e.date);return n===0?"hoy":n===1?"mañana":n<7?"el "+DIAS_L[new Date(+e.date.slice(0,4),+e.date.slice(5,7)-1,+e.date.slice(8,10)).getDay()]:"en "+n+" días"},
 get examCap(){const t=this.examDay;return t?t[0].toUpperCase()+t.slice(1):""},
 get examIn(){const e=nextExam();return e?daysTo(e.date):null},
 get examTxt(){return this.exam?this.exam+", "+this.examDay:"sin exámenes próximos"},
 mip:Math.max(0,Math.ceil((new Date("2028-08-01T12:00:00-06:00")-NOW)/864e5))};
const QUOTES=[["El buen médico trata la enfermedad; el gran médico trata al paciente que tiene la enfermedad.","William Osler"],["Todo hombre puede ser, si se lo propone, escultor de su propio cerebro.","Santiago Ramón y Cajal"],["La medicina es una ciencia de la incertidumbre y un arte de la probabilidad.","William Osler"],["Escucha a tu paciente: te está diciendo el diagnóstico.","Atribuida a William Osler"],["Curar a veces, aliviar a menudo, consolar siempre.","Aforismo médico clásico"]];
const QD=QUOTES[DOY%QUOTES.length];
/* «Tu día»: lo mismo que calcula la portada original (#hmK1–4) */
function dayFromHub(){const lab=["Próximo examen","Por estudiar hoy","Pendientes","Clases hoy"],ics=["cal","study","flag","clock"];
 return [1,2,3,4].map((i,k)=>{const el=document.getElementById("hmK"+i);let a=lab[k],b="–";if(el){const sm=el.querySelector("small"),em=el.querySelector("em");const bb=el.querySelector("b"),n=bb?bb.textContent.trim():"";if(sm&&sm.textContent.trim())a=sm.textContent.trim();if(em&&em.textContent.trim()){b=em.textContent.trim();if(n&&n!=="–"){if(/^[a-záéíóúñ0-9]/.test(b))b=n+" "+b;else a=a+": "+n}}else{const t=el.textContent.replace(a,"").trim();if(t)b=t}}return [a,b,ics[k]]})}
let DAY=dayFromHub();
const FK={urgente:"u",necesario:"n",delegar:"d",eliminar:"x"},FL={u:"Urgente",n:"Necesario",d:"Delegar",x:"Eliminar",s:"Pendiente"};
const PCOL={u:"#e0483a",n:"#f26b21",d:"#3a6fd8",x:"#8d9a94",s:"#1f8a6a"};
function pendList(){const o={u:0,n:1,s:2,d:3,x:4};const t=cal().tasks.filter(x=>x&&x.title&&!x.done).map(x=>{const f=FK[x.flag]||"s";return [x.title,f,x.due?FL[f]+" · "+(daysTo(x.due)<=0?"hoy":daysTo(x.due)===1?"mañana":"en "+daysTo(x.due)+" d"):FL[f],x.due||"9999"]}).sort((a,b)=>o[a[1]]-o[b[1]]||(a[3]<b[3]?-1:1)).slice(0,4);
 if(t.length)return t;const v=[["Sin pendientes. ¡Vas al día!","s","Listo"]];v.vacia=true;return v}
let PEND=pendList();
const stg=S[NOWI];
const mkLogros=()=>[["Biblioteca viva",`${TOT.g} guías en tu repositorio`,"book",TOT.g>=10],[NOWI===1?"Primera cima":NOWI+" cimas",NOWI?`1º a ${S[NOWI-1].o} superados`:"Supera tu primer semestre","trophy",NOWI>0],["Racha de fuego",`${Math.max(M.best,0)} días seguidos como récord`,"fire",M.best>=7],["Constancia","30 días con racha","star",M.best>=30],["Repaso diario",`${M.cards} tarjetas hoy`,"cards",M.cards>=50],["Mitad del camino",`Llega a ${S[5]?S[5].o:"6º"} semestre`,"flag",NOWI>=5]];
let LOGROS=mkLogros();
let VAC=dat().vac;

/* ---- nombre y corona (Ajustes) ---- */
const NAME_DEF="Marcos David Reinah Guzmán";
const nameGet=()=>{const v=(rd("carrera-nombre")||"").replace(/\s+/g," ").trim();return v||NAME_DEF};
const crownOn=()=>rd("carrera-corona")!=="0";
const PART=/^(de|del|la|las|los|y|e|van|von|da|di|do|dos|das|le|du|mc|san|santa)$/i;
function nameParts(name){const w=name.split(" ");let ci=w.length>=4?2:w.length>=2?1:0;while(ci<w.length-1&&PART.test(w[ci]))ci++;
 let best=1,bd=1e9;for(let k=1;k<w.length;k++){const a=w.slice(0,k).join(" ").length,b=w.slice(k).join(" ").length,d=Math.max(a,b);if(d<bd){bd=d;best=k}}
 if(w.length===1)best=1;return {w,ci,split:best}}
function nameHTML(name,two,crown){const {w,ci,split}=nameParts(name);
 const word=(x,i)=>i===ci&&crown?`<span class="crw">${esc(x[0])}<a class="crown" href="${CROWN_URL}" target="_blank" rel="noopener" aria-label="Corona">${CROWN}</a></span>${esc(x.slice(1))}`:esc(x);
 const ws=w.map(word);if(!two||w.length<2)return ws.join(" ");return `<span>${ws.slice(0,split).join(" ")}</span><span class="or">${ws.slice(split).join(" ")}</span>`}
function fit(el,one){if(!el||!el.isConnected)return;el.style.fontSize="";const base=parseFloat(getComputedStyle(el).fontSize);let f=base,k=0;
 const kids=el.children.length?[...el.children]:[el];
 const over=()=>el.scrollWidth>el.clientWidth+1||kids.some(c=>c.scrollWidth>c.clientWidth+1||(one&&c.getBoundingClientRect().height>f*1.45));
 while(over()&&f>base*.4&&k++<40){f*=.95;el.style.fontSize=f+"px"}}
function fillName(root){const n=nameGet(),c=crownOn();$$(".pt-name",root).forEach(e=>{e.innerHTML=nameHTML(n,e.hasAttribute("data-two"),c);if(e.hasAttribute("data-fit"))requestAnimationFrame(()=>fit(e,1))})}

/* ---- utilidades compartidas ---- */
let ESCSRC="";
function fillCommon(root){$$("[data-ic]",root).forEach(e=>e.innerHTML=ic(e.dataset.ic));$$("img.esc",root).forEach(i=>i.src=ESCSRC);$$("a.crown",root).forEach(a=>{if(a.closest(".pt-name"))return;a.innerHTML=CROWN;a.href=CROWN_URL;a.target="_blank";a.rel="noopener";a.setAttribute("aria-label","Corona")});fillName(root)}
const go=h=>{if(h==="")return;if(location.hash.slice(1)===h){window.dispatchEvent(new HashChangeEvent("hashchange"))}else location.hash=h};
function openSem(k){const s=S.find(x=>String(x.k)===String(k));if(!s)return;if(PAGE.has(String(s.n))){go("sem-"+s.n);return}
 toast(s.k==="mip"||s.k==="ss"?`${s.name}: se llena cuando llegues.`:`${s.name}: pronto.`)}
function openGuia(id){datSet(d=>{d.vistos[id]=TD});go("guia-"+encodeURIComponent(id))}
function openMsg(k){
 if(k==="cal")go("calendario");else if(k==="cal2")go("calificaciones");else if(k==="aj")go("ajustes");else if(k==="cto")go("cto");else if(k==="otros")go("otros");
 else if(k==="est"){if(window.Estudio)go("estudio");else toast("Estudio está en la app de la Mac y del cel.")}
 else if(k==="ank"){const b=document.getElementById("akBtn");if(b)b.click();else go("mat-anking")}
 else if(k==="cont"){const r=document.getElementById("resume");if(r&&!r.hidden)r.click();else openSem(HSA)}}
let toastT=0;function toast(t){$$(".toast").forEach(e=>e.remove());const d=document.createElement("div");d.className="toast";d.textContent=t;SR.append(d);clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),2600)}
const CF={parts:[],run:false};
function confetti(x,y,n=90){if(RM)return;const c=$("#confetti"),dpr=devicePixelRatio||1;c.width=innerWidth*dpr;c.height=innerHeight*dpr;const ctx=c.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 const cols=["#f26b21","#00573c","#ffd166","#ffffff","#3fbf8a","#ff9a5c"];
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=4+Math.random()*8;CF.parts.push({x:x??innerWidth/2,y:y??innerHeight/3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-6,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.4,w:6+Math.random()*6,h:3+Math.random()*5,c:cols[i%cols.length],life:120+Math.random()*40})}
 if(CF.run)return;CF.run=true;
 const step=()=>{ctx.clearRect(0,0,innerWidth,innerHeight);CF.parts=CF.parts.filter(p=>p.life-->0&&p.y<innerHeight+40);
  for(const p of CF.parts){p.vy+=.28;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=Math.min(1,p.life/40);ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}
  if(CF.parts.length)requestAnimationFrame(step);else{CF.run=false;ctx.clearRect(0,0,innerWidth,innerHeight)}};step()}
function celebrate(el,msg){const r=el?el.getBoundingClientRect():null;confetti(r?r.left+r.width/2:undefined,r?r.top+r.height/2:undefined);if(msg)toast(msg)}
/* metro: tablero con datos reales */
function metroRows(){const e=nextExam(),p=PEND[0],dd=e?daysTo(e.date):0,up=s=>String(s).toUpperCase();
 const sh=s=>{const d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));return ["DOM","LUN","MAR","MIÉ","JUE","VIE","SÁB"][d.getDay()]};
 return [e?[dd<7?sh(e.date):e.date.slice(8,10)+"/"+e.date.slice(5,7),up(e.name),"EXAMEN "+(dd===0?"HOY":dd===1?"MAÑANA":"EN "+dd+" D"),"#f26b21"]:["—","SIN EXÁMENES","AL DÍA","#2f9e6a"],
  ["HOY","TARJETAS: "+M.cards,M.cards?"EN MARCHA":"POR EMPEZAR",M.cards?"#2f9e6a":"#6b7280"],
  PEND.vacia?["HOY","SIN PENDIENTES","AL DÍA","#2f9e6a"]:["HOY",up(p[0]),up(FL[p[1]]),PCOL[p[1]]],
  ["HOY",(VAC?"15 MIN AL DÍA":M.goal+" TEMAS HOY"),Math.min(M.done,M.goal)+" DE "+M.goal,"#3a6fd8"],
  ["2028","INTERNADO","≈"+M.mip+" DÍAS","#6b7280"]]}
function metroAlt(){const ex=cal().exams.filter(x=>x&&x.date>=TD).sort((a,b)=>a.date<b.date?-1:1),o={};
 if(ex[0]&&ex[0].topics&&ex[0].topics.length)o[0]=[String(ex[0].name).toUpperCase(),String(ex[0].topics[0]).toUpperCase()];
 const ps=PEND.slice(0,2);if(ps.length>1)o[2]=[ps[0][0].toUpperCase(),ps[1][0].toUpperCase()];return o}
/* animación */
const OPS=[];let CUR=null;
function reg(o){const i=OPS.findIndex(x=>x.id===o.id);if(i>=0)OPS[i]=o;else OPS.push(o)}
const GEN={};
const homeVisible=()=>HOST&&!HOST.hidden&&location.hash.length<2&&!document.hidden;
function frame(t){const o=OPS.find(x=>x.id===CUR);if(o&&o.tick&&homeVisible())o.tick(t);if(!RM)requestAnimationFrame(frame)}
let VACL=[],BUILD=null;function onVac(f){VACL.push({f,id:BUILD&&BUILD.id,g:BUILD&&BUILD.g})}
function setVac(v,quiet){VAC=v;datSet(d=>{d.vac=v});const r=$(".pt-root");if(r)r.classList.toggle("vac",v);$$("[data-vac]").forEach(b=>b.setAttribute("aria-pressed",v));VACL.forEach(o=>{if(o.id&&GEN[o.id]!==o.g)return;try{o.f(v)}catch(e){console.error(e)}});if(!v&&M.done>=M.goal)$$("#aStep,#mStep,#hStep,#jStep").forEach(b=>{b.setAttribute("aria-pressed","true");b.textContent="Meta cumplida"});if(v&&!quiet)toast("Modo vacaciones: metas ligeras, racha protegida")}
function countUp(root){$$("[data-count]",root).forEach(el=>{const to=+el.dataset.count||0,suf=el.dataset.suf||"";if(RM){el.textContent=to.toLocaleString("es-MX")+suf;return}const t0=performance.now(),d=1400;const st=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e).toLocaleString("es-MX")+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}
function fitCanvas(c){const dpr=Math.min(2,devicePixelRatio||1),r=c.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(c.width!==w*dpr||c.height!==h*dpr){c.width=w*dpr;c.height=h*dpr}const x=c.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);return {x,w,h}}
function rng(seed){let s=seed;return()=>(s=s*16807%2147483647)/2147483647}
/* Hoy: seguir donde me quedé y plan para hoy, con lo mismo que calcula la portada Original (paisaje.js) */
function hoyFill(root){const PJ=window.Paisaje;$$("[data-hoy]",root).forEach(el=>{if(!PJ||!PJ.planHoy){el.innerHTML="";return}
 const pinta=L=>{const o=PJ.seguir(),n=L.filter(x=>x.ok).length;el.__l=L;el.__s=o;
  el.innerHTML=(o?`<button type="button" class="sg" data-ir="s"><span><small>Seguir donde me quedé</small><strong>${esc(o.t)}</strong>${o.s?`<em>${esc(o.s)}</em>`:""}</span><span class="b">Continuar</span></button>`:"")+
   (L.length?`<h3>${esc(el.dataset.hoy)}<span>${n===L.length?"Listo por hoy":`${n} de ${L.length}`}</span></h3><ol>${L.map((x,i)=>`<li class="${x.ok?"ok":""}"><button type="button" data-ir="${i}"><i>${ic("check")}</i><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${ic("chev")}</button></li>`).join("")}</ol>`:"")};
 pinta(el.__l||[]);PJ.planHoy().then(pinta).catch(()=>{})})}
function hoyIr(b){const el=b.closest("[data-hoy]"),k=b.dataset.ir;Paisaje.abrir(k==="s"?el.__s:el.__l[+k])}
