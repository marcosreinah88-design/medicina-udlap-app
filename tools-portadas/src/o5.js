/* ===== 5 · JUEGO ===== */
{
const UC=["#8a3b78","#1f7fb8","#0f8a5e","#c0392b","#f26b21","#2b6cb0","#6b7280","#6b7280","#00573c","#b8860b"];
const NODE_IC=["study","book","cards","check","star"];
const DONE5=()=>{const g=S[NOWI].g;const i=g.findIndex(x=>!VISTOS()[x.id]);return i<0?g.length:i};
const wav=i=>Math.round(Math.sin(i*.9)*70)+"px";
const MASCOT=`<div class="j-mascot" id="jMascot"><div class="say" id="jSay"></div><svg viewBox="0 0 120 130" width="120"><ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.12)"/><g class="j-body"><path d="M30 60 Q30 40 60 40 Q90 40 90 60 L96 118 Q60 126 24 118Z" fill="#fff" stroke="#cfd8d3" stroke-width="2"/><path d="M60 42 L52 70 L60 118 L68 70Z" fill="#e8eeeb"/><path d="M48 44 Q60 78 72 44" fill="none" stroke="#00573c" stroke-width="3"/><circle cx="72" cy="80" r="5" fill="#00573c"/><path d="M72 75 L72 62" stroke="#00573c" stroke-width="3"/><rect x="36" y="86" width="14" height="10" rx="2" fill="#f26b21"/><circle cx="60" cy="24" r="20" fill="#f1c7a3"/><path d="M40 20 Q44 2 62 4 Q80 4 80 22 Q72 12 56 14 Q46 14 40 20z" fill="#3a2a20"/><g class="j-blink" style="transform-origin:60px 24px"><ellipse cx="52" cy="25" rx="3" ry="4" fill="#222"/><ellipse cx="68" cy="25" rx="3" ry="4" fill="#222"/></g><path d="M53 33 Q60 39 67 33" fill="none" stroke="#7a3b20" stroke-width="2.4" stroke-linecap="round"/><circle cx="47" cy="31" r="3" fill="#ffb3a0" opacity=".7"/><circle cx="73" cy="31" r="3" fill="#ffb3a0" opacity=".7"/><g class="j-wave" transform="translate(88,52)"><path d="M0 6 Q14 -2 22 -18" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M0 6 Q14 -2 22 -18" stroke="#cfd8d3" stroke-width="1.5" fill="none"/><circle cx="23" cy="-20" r="5" fill="#f1c7a3"/></g></g></svg></div>`;
function build(){let h=`<div class="j-done"><small>Unidades completadas</small><div>${S.filter(s=>s.st==="done").map((s,i)=>`<button type="button" class="j-dn" data-sem="${s.k}" style="--c:${UC[i]}">${ic("trophy")}<b>${s.o}</b><span>${s.g.length} guías</span></button>`).join("")}</div></div>`;
 S.forEach((s,i)=>{if(s.st==="done")return;const lock=s.st==="fut"&&!s.g.length,adv=s.st==="fut"&&s.g.length;
  h+=`<div class="j-unit ${lock?"lock":""}" style="background:${UC[i]}"><div><small>${s.k==="mip"?"Etapa 9":s.k==="ss"?"Etapa 10":"Unidad "+s.k} · ${s.st==="done"?"Completada":s.st==="now"?"En curso":adv?"Adelanto":"Bloqueada"}</small><b>${s.name}</b></div><button type="button" data-sem="${s.k}">${ic(lock?"lock":"book")}${lock?"Pronto":"Abrir"}</button></div>`;
  let nodes=[];
  if(s.st==="now"){const d5=DONE5(),V=VISTOS();nodes=s.g.map((g,k)=>({t:g.t,id:g.id,cls:V[g.id]?"done":k===d5?"cur":"lock",ic:V[g.id]?"check":NODE_IC[k%NODE_IC.length]}))}
  else if(s.st==="done")nodes=[{t:`${s.g.length} guías superadas`,cls:"done",ic:"trophy"}];
  else if(adv)nodes=s.g.map(g=>({t:g.t,id:g.id,cls:VISTOS()[g.id]?"done":"",ic:VISTOS()[g.id]?"check":"star"}));
  else nodes=[{t:s.k==="ss"?"Médico Cirujano":s.k==="mip"?"Un año de hospital":"Por descubrir",cls:"lock",ic:s.k==="ss"||s.k==="mip"?"trophy":"lock"}];
  h+=`<div class="j-nodes">${nodes.map((n,k)=>`<button type="button" class="j-node ${n.cls}" style="--dx:${wav(k+i*2)}" ${n.id?`data-guia="${n.id}"`:`data-sem="${s.k}"`} aria-label="${esc(n.t)}">${n.cls==="cur"?'<span class="j-bub">¡EMPEZAR!</span>':""}${ic(n.ic)}<span class="tip">${esc(n.t)}</span></button>`).join("")}</div>`;
  if(s.st==="now")h+=MASCOT});
 $("#jPath").innerHTML=h;placeMascot()}
function placeMascot(){const m=$("#jMascot"),cur=$("#jPath .j-node.cur");if(!m||!cur)return;const p=$("#jPath").getBoundingClientRect(),r=cur.getBoundingClientRect();const left=r.left-p.left>p.width/2?r.left-p.left-170:r.right-p.left+40;m.style.left=Math.max(0,Math.min(p.width-150,left))+"px";const ub=cur.closest(".j-nodes"),bn=ub&&ub.previousElementSibling,bb=bn?bn.getBoundingClientRect().bottom-p.top+70:0;m.style.top=Math.max(r.top-p.top-30,bb)+"px"}
build();addEventListener("resize",placeMascot);
let done=M.done,xp=M.xp;
const SAYS=()=>VAC?["¡Vacaciones! Con 15 minutos al día no pierdes tu racha.","Tu escudo de racha está activo. Descansa sin culpa.",`${QD[0]}`]:[`¡${M.streak} días seguidos! No rompas la racha.`,`Te falta${M.goal-done>1?"n":""} ${Math.max(0,M.goal-done)} tema${M.goal-done===1?"":"s"} para tu meta de hoy.`,M.exam?`${M.examCap} tienes ${M.exam}. ¡Tú puedes!`:"Sin exámenes cerca: buen momento para adelantar.",`“${QD[0]}”`];
let si=0;const say=()=>{const e=$("#jSay");if(!e)return;const a=SAYS();e.style.opacity=0;setTimeout(()=>{e.textContent=a[si++%a.length];e.style.opacity=1},300)};say();setInterval(say,5200);
const setGoal=()=>{const n=VAC?1:M.goal,d=Math.min(done,n);$("#jRing").setAttribute("stroke-dasharray",`${(277*d/n).toFixed(0)} 277`);$("#jRingT").textContent=VAC?(d?"✓":"15'"):`${d}/${n}`;$("#jGoalB").textContent=d>=n?"¡Meta cumplida!":VAC?"15 minutos":"Estudia 3 temas";$("#jGoalP").textContent=VAC?"Modo vacaciones: meta ligera y racha protegida":d>=n?"Ganaste +150 XP hoy":`Vas ${d} de ${n}. Cada tema da +50 XP`;$("#jStep").textContent=VAC?"Hice 15 min":"+1 tema";$("#jXp").textContent=xp.toLocaleString("es-MX");$("#jGoalH").textContent=VAC?"Meta de vacaciones":"Meta diaria"};
$("#jStep").addEventListener("click",e=>{const n=VAC?1:M.goal;if(done>=n)return;metaAdd();done++;xp+=50;setGoal();renderMis();if(done>=n){e.target.setAttribute("aria-pressed","true");celebrate(e.target,"¡Meta diaria cumplida! +150 XP")}else toast("+50 XP")});
const MIS=[["Estudia 3 temas","study","#58cc02",()=>Math.min(done,M.goal),M.goal],["Repasa 50 tarjetas","cards","#3a8dff",()=>Math.min(M.cards,50),50],["Mantén tu racha hoy","fire","#f26b21",()=>M.today?1:0,1]];
const CHEST='<svg viewBox="0 0 40 40"><rect x="4" y="16" width="32" height="18" rx="3" fill="#c97a2b"/><path d="M4 18 Q4 6 20 6 Q36 6 36 18z" fill="#e3964a"/><rect x="4" y="16" width="32" height="4" fill="#8a5520"/><rect x="17" y="14" width="6" height="9" rx="1.5" fill="#ffc800"/></svg>';
const claimed=new Set();
function renderMis(){$("#jMis").innerHTML=MIS.map(([t,k,c,f,n],i)=>{const v=f(),ok=v>=n;return `<div class="j-mi"><span class="ic" style="background:${c}">${ic(k)}</span><div><b>${t}</b><div class="j-bar"><i style="width:${(v/n*100).toFixed(0)}%"></i><span>${v} / ${n}</span></div></div><button type="button" class="j-chest ${ok&&!claimed.has(i)?"ready":""}" data-ch="${i}" aria-label="Cofre" ${claimed.has(i)?'style="opacity:.35"':""}>${CHEST}</button></div>`}).join("")}
$("#jMis").addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(!b)return;const i=+b.dataset.ch,[,, ,f,n]=MIS[i];if(claimed.has(i))return;if(f()>=n){claimed.add(i);xp+=100;setGoal();renderMis();celebrate(b,"¡Cofre abierto! +100 XP")}else toast("Termina la misión para abrir el cofre")});
renderMis();setGoal();
const WD=["L","M","M","J","V","S","D"],dow=(NOW.getDay()+6)%7;
$("#jWeek").innerHTML=WD.map((d,i)=>`<div><span>${d}</span><i class="${i<=dow?"on":""} ${i===dow?"today":""}">${ic(i<=dow?"fire":"clock")}</i></div>`).join("");
$("#jQ").textContent=QD[0];$("#jQa").textContent="— "+QD[1];
const BC=["#ffc800","#58cc02","#ff8a00","#f26b21","#3a8dff","#8a9a94"];
$("#jBadges").innerHTML=LOGROS.map((l,i)=>`<div class="j-bd ${l[3]?"":"lock"}"><div class="hx" style="background:${BC[i]}">${ic(l[3]?l[2]:"lock")}</div>${l[0]}</div>`).join("");
const NAV=[["home","Aprender",""],["cal","Calendario","cal"],["study","Estudio","est"],["chart","Calificaciones","cal2"],["cards","AnKing","ank"],["layers","Material","otros"],["gear","Ajustes","aj"]];
$("#jNav").innerHTML=NAV.map((n,i)=>`<button type="button" class="${i?"":"on"}" ${n[2]?`data-open="${n[2]}"`:""}>${ic(n[0])}${n[1]}</button>`).join("");
$("#jTab").innerHTML=[NAV[0],NAV[1],NAV[2],NAV[3],["layers","Más","otros"]].map((n,i)=>`<button type="button" class="${i?"":"on"}" ${n[2]?`data-open="${n[2]}"`:""}>${ic(n[0])}${n[1]}</button>`).join("");
onVac(v=>{done=M.done;$("#jStep").removeAttribute("aria-pressed");setGoal();renderMis();si=0;say()});
reg({id:"juego",name:"Ruta tipo juego",d:"Tu carrera como un juego de niveles: un camino de lecciones por semestre, un doctorcito que te saluda y te anima, racha con fueguito, XP, misiones del día con cofres que se abren y meta diaria que se llena.",show(){setTimeout(placeMascot,50);const c=$("#jPath .j-node.cur");if(c&&!location.hash.includes("juego-top"))setTimeout(()=>{},0)}});
}
