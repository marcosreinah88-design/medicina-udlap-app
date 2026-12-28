/* ===== 5 · JUEGO ===== */
{
const UC=["#8a3b78","#1f7fb8","#0f8a5e","#c0392b","#f26b21","#2b6cb0","#6b7280","#6b7280","#00573c","#b8860b"];
const NODE_IC=["study","book","cards","layers","star"];
/* avance real de cada guía (subtemas vistos); las que no tienen subtemas cuentan al abrirlas */
const prog=g=>{const d=pro().g[g.id];return d&&d.n?pc(d):VISTOS()[g.id]?100:0};
/* sigue: la guía que dejaste a medias; si no, la primera sin terminar */
const CUR5=()=>{const g=S[NOWI].g,u=window.Paisaje&&Paisaje.seguir&&Paisaje.seguir(),a=u?g.findIndex(x=>"guia-"+x.id===u.h&&prog(x)<100):-1;return a>=0?a:g.findIndex(x=>prog(x)<100)};
const wav=i=>Math.round(Math.sin(i*.9)*70)+"px";
const MASCOT=`<div class="j-mascot" id="jMascot"><div class="say" id="jSay" data-no-i18n></div><svg viewBox="0 0 120 130" width="120"><ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.12)"/><g class="j-body"><path d="M30 60 Q30 40 60 40 Q90 40 90 60 L96 118 Q60 126 24 118Z" fill="#fff" stroke="#cfd8d3" stroke-width="2"/><path d="M60 42 L52 70 L60 118 L68 70Z" fill="#e8eeeb"/><path d="M48 44 Q60 78 72 44" fill="none" stroke="#00573c" stroke-width="3"/><circle cx="72" cy="80" r="5" fill="#00573c"/><path d="M72 75 L72 62" stroke="#00573c" stroke-width="3"/><rect x="36" y="86" width="14" height="10" rx="2" fill="#f26b21"/><circle cx="60" cy="24" r="20" fill="#f1c7a3"/><path d="M40 20 Q44 2 62 4 Q80 4 80 22 Q72 12 56 14 Q46 14 40 20z" fill="#3a2a20"/><g class="j-blink" style="transform-origin:60px 24px"><ellipse cx="52" cy="25" rx="3" ry="4" fill="#222"/><ellipse cx="68" cy="25" rx="3" ry="4" fill="#222"/></g><path d="M53 33 Q60 39 67 33" fill="none" stroke="#7a3b20" stroke-width="2.4" stroke-linecap="round"/><circle cx="47" cy="31" r="3" fill="#ffb3a0" opacity=".7"/><circle cx="73" cy="31" r="3" fill="#ffb3a0" opacity=".7"/><g class="j-wave" transform="translate(88,52)"><path d="M0 6 Q14 -2 22 -18" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M0 6 Q14 -2 22 -18" stroke="#cfd8d3" stroke-width="1.5" fill="none"/><circle cx="23" cy="-20" r="5" fill="#f1c7a3"/></g></g></svg></div>`;
function build(){let h=`<div class="j-done"><small>Unidades completadas</small><div>${S.filter(s=>s.st==="done").map((s,i)=>`<button type="button" class="j-dn" data-sem="${s.k}" style="--c:${UC[i]}">${ic("trophy")}<b>${s.o}</b><span>${semP(s)} %</span></button>`).join("")}</div></div>`;
 S.forEach((s,i)=>{if(s.st==="done")return;const lock=s.st==="fut"&&!s.g.length,adv=s.st==="fut"&&s.g.length;
  h+=`<div class="j-unit ${lock?"lock":""}" style="background:${UC[i]}"><div><small>${s.k==="mip"?"Etapa 9":s.k==="ss"?"Etapa 10":"Unidad "+s.k} · ${s.st==="done"?"Completada":s.st==="now"?"En curso":adv?"Adelanto":"Bloqueada"}</small><b>${s.name}</b></div><button type="button" data-sem="${s.k}">${ic(lock?"lock":"book")}${lock?"Pronto":"Abrir"}</button></div>`;
  let nodes=[];
  if(s.st==="now"){const c=CUR5();nodes=s.g.map((g,k)=>{const p=prog(g);return {t:g.t,id:g.id,p,cls:p>=100?"done":k===c?"cur":"",ic:p>=100?"check":NODE_IC[k%NODE_IC.length]}})}
  else if(adv)nodes=s.g.map(g=>{const p=prog(g);return {t:g.t,id:g.id,p,cls:p>=100?"done":"adv",ic:p>=100?"check":"star"}});
  else if(s.k==="ss")nodes=[{t:"Médico Cirujano",cls:"lock",ic:"trophy"}];
  if(!nodes.length)return;
  h+=`<div class="j-nodes${s.st==="now"?" act":""}" style="--u:${UC[i]}">${nodes.map((n,k)=>`<button type="button" class="j-node ${n.cls}" style="--dx:${wav(k+i*2)};--p:${n.p||0}" ${n.id?`data-guia="${n.id}"`:`data-sem="${s.k}"`} aria-label="${esc(n.t)}">${n.cls==="cur"?`<span class="j-bub">${n.p?"¡SIGUE!":"¡EMPEZAR!"}</span>`:""}${ic(n.ic)}<span class="tip">${esc(n.t)}${n.p&&n.p<100?`<em>${n.p} %</em>`:""}</span></button>`).join("")}</div>`;
  if(s.st==="now")h+=MASCOT});
 $("#jPath").innerHTML=h;camino();placeMascot()}
/* el camino que une las lecciones y los dibujos de los lados */
const DECO=["1","2","3","4","5","6","mip"];
function camino(){$$(".j-nodes").forEach((N,q)=>{N.querySelectorAll(".j-road,.j-deco").forEach(e=>e.remove());const W=N.clientWidth,n=[...N.querySelectorAll(".j-node")];if(n.length<2||!W)return;
 const P=n.map(b=>[b.offsetLeft+b.offsetWidth/2+parseFloat(b.style.getPropertyValue("--dx")),b.offsetTop+b.offsetHeight/2]);
 let d=`M${P[0]}`;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],m=(a[1]+b[1])/2;d+=` C${a[0]},${m} ${b[0]},${m} ${b[0]},${b[1]}`}
 let x=`<svg class="j-road" width="${W}" height="${N.clientHeight}" aria-hidden="true"><path d="${d}"/><path class="r" d="${d}"/></svg>`;
 for(let i=N.classList.contains("act")?4:1;i<P.length;i+=3){const iz=P[i][0]>W/2;x+=`<span class="j-deco" aria-hidden="true" style="top:${P[i][1]-34}px;${iz?"left":"right"}:${Math.max(4,W/2-190)}px">${ic(DECO[(i+q)%DECO.length])}</span>`}
 N.insertAdjacentHTML("afterbegin",x)})}
function placeMascot(){const m=$("#jMascot"),cur=$("#jPath .j-node.cur");if(!m)return;if(!cur){m.style.display="none";return}
 const p=$("#jPath").getBoundingClientRect(),N=cur.closest(".j-nodes"),r=cur.getBoundingClientRect(),mv=innerWidth<=820,w=mv?112:150,izq=r.left+r.width/2-p.left>p.width/2;
 m.style.left=(izq?Math.max(0,r.left-p.left-w-(mv?46:66)):Math.min(p.width-w,r.right-p.left+(mv?26:40)))+"px";m.style.top=(N.getBoundingClientRect().top-p.top+cur.offsetTop-(mv?0:20))+"px"}
build();addEventListener("resize",()=>{camino();placeMascot()});
let done=M.done,xp=M.xp;
const SAYS=()=>VAC?["¡Vacaciones! Con 15 minutos al día no pierdes tu racha.","Tu escudo de racha está activo. Descansa sin culpa.",`${QD[0]}`]:[M.streak>1?`¡${M.streak} días seguidos! No rompas la racha.`:"Hoy es buen día para empezar tu racha.",done>=M.goal?"¡Meta de hoy cumplida! Descansa o adelanta un tema.":`Te falta${M.goal-done>1?"n":""} ${Math.max(0,M.goal-done)} tema${M.goal-done===1?"":"s"} para tu meta de hoy.`,M.exam?`${M.examCap} tienes ${M.exam}. ¡Tú puedes!`:"Sin exámenes cerca: buen momento para adelantar.",`“${QD[0]}”`];
let si=0;const say=()=>{const e=$("#jSay");if(!e)return;const a=SAYS();e.style.opacity=0;setTimeout(()=>{e.textContent=a[si++%a.length];e.style.opacity=1},300)};say();setInterval(say,5200);
const setGoal=()=>{const n=VAC?1:M.goal,d=Math.min(done,n);$("#jRing").setAttribute("stroke-dasharray",`${(277*d/n).toFixed(0)} 277`);$("#jRingT").textContent=VAC?(d?"✓":"15'"):`${d}/${n}`;$("#jGoalB").textContent=d>=n?"¡Meta cumplida!":VAC?"15 minutos":"Estudia 3 temas";$("#jGoalP").textContent=VAC?"Modo vacaciones: meta ligera y racha protegida":d>=n?"Ganaste +150 XP hoy":`Vas ${d} de ${n}. Cada tema da +50 XP`;$("#jStep").textContent=VAC?"Hice 15 min":"+1 tema";$("#jXp").textContent=xp.toLocaleString("es-MX");$("#jGoalH").textContent=VAC?"Meta de vacaciones":"Meta diaria"};
$("#jStep").addEventListener("click",e=>{const n=VAC?1:M.goal;if(done>=n)return;metaAdd();done++;xp+=50;setGoal();renderMis();if(done>=n){e.target.setAttribute("aria-pressed","true");celebrate(e.target,"¡Meta diaria cumplida! +150 XP")}else toast("+50 XP")});
const MIS=[["Estudia 3 temas","study","#1f9d63",()=>Math.min(done,M.goal),M.goal],["Repasa 50 tarjetas","cards","#3a8dff",()=>Math.min(M.cards,50),50],["Mantén tu racha hoy","fire","#f26b21",()=>M.today?1:0,1]];
const CHEST='<svg viewBox="0 0 40 40"><rect x="4" y="16" width="32" height="18" rx="3" fill="#c97a2b"/><path d="M4 18 Q4 6 20 6 Q36 6 36 18z" fill="#e3964a"/><rect x="4" y="16" width="32" height="4" fill="#8a5520"/><rect x="17" y="14" width="6" height="9" rx="1.5" fill="#ffc800"/></svg>';
const claimed=new Set();
function renderMis(){$("#jMis").innerHTML=MIS.map(([t,k,c,f,n],i)=>{const v=f(),ok=v>=n;return `<div class="j-mi"><span class="ic" style="background:${c}">${ic(k)}</span><div><b>${t}</b><div class="j-bar"><i style="width:${(v/n*100).toFixed(0)}%"></i><span>${v} / ${n}</span></div></div><button type="button" class="j-chest ${ok&&!claimed.has(i)?"ready":""}" data-ch="${i}" aria-label="Cofre" ${claimed.has(i)?'style="opacity:.35"':""}>${CHEST}</button></div>`}).join("")}
$("#jMis").addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(!b)return;const i=+b.dataset.ch,[,, ,f,n]=MIS[i];if(claimed.has(i))return;if(f()>=n){claimed.add(i);xp+=100;setGoal();renderMis();celebrate(b,"¡Cofre abierto! +100 XP")}else toast("Termina la misión para abrir el cofre")});
renderMis();setGoal();
const WD=["L","M","M","J","V","S","D"],dow=(NOW.getDay()+6)%7,ACT=activeDays();
$("#jWeek").innerHTML=WD.map((d,i)=>`<div><span>${d}</span><i class="${ACT.has(dayAdd(TD,i-dow))?"on":""} ${i===dow?"today":""}">${ic(ACT.has(dayAdd(TD,i-dow))?"fire":"clock")}</i></div>`).join("");
$("#jQ").textContent=QD[0];$("#jQa").textContent="— "+QD[1];
const BC=["#ffc800","#1f9d63","#ff8a00","#f26b21","#3a8dff","#8a9a94"];
$("#jBadges").innerHTML=LOGROS.map((l,i)=>`<div class="j-bd ${l[3]?"":"lock"}"><div class="hx" style="background:${BC[i]}">${ic(l[3]?l[2]:"lock")}</div>${l[0]}</div>`).join("");
const NAV=[["home","Aprender",""],["cal","Calendario","cal"],["study","Estudio","est"],["chart","Calificaciones","cal2"],["cards","AnKing","ank"],["layers","Material","otros"],["gear","Ajustes","aj"]];
$("#jNav").innerHTML=NAV.map((n,i)=>`<button type="button" class="${i?"":"on"}" ${n[2]?`data-open="${n[2]}"`:""}>${ic(n[0])}${n[1]}</button>`).join("");
$("#jTab").innerHTML=[NAV[0],NAV[1],NAV[2],NAV[3],["layers","Más","otros"]].map((n,i)=>`<button type="button" class="${i?"":"on"}" ${n[2]?`data-open="${n[2]}"`:""}>${ic(n[0])}${n[1]}</button>`).join("");
onVac(v=>{done=M.done;$("#jStep").removeAttribute("aria-pressed");setGoal();renderMis();si=0;say()});
reg({id:"juego",name:"Ruta tipo juego",d:"Tu carrera como un juego de niveles: un camino de lecciones por semestre, un doctorcito que te saluda y te anima, racha con fueguito, XP, misiones del día con cofres que se abren y meta diaria que se llena.",show(){setTimeout(()=>{camino();placeMascot()},60)}});
}
