/* ===== 6 · METRO ===== */
{
const N=innerWidth>=1100?25:innerWidth>=560?22:innerWidth>=360?21:18,CH="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const ROWS=metroRows();
const ALT=metroAlt();
/* si no cabe, corta en palabra completa */
const pad=t=>{t=t.toUpperCase();if(t.length>N){const c=t.slice(0,N+1),k=c.lastIndexOf(" ");t=k>N*.5?c.slice(0,k):t.slice(0,N)}return (t+" ".repeat(N)).slice(0,N)};
$("#tBoard").innerHTML=ROWS.map((r,i)=>`<div class="t-row"><span class="tm">${r[0]}</span><span class="t-cells" data-no-i18n data-r="${i}">${Array.from({length:N},()=>'<span class="t-c"> </span>').join("")}</span><span class="st" style="background:${r[3]};color:#fff">${r[2]}</span></div>`).join("");
function flap(i,text){const cells=$$(`#tBoard [data-r="${i}"] .t-c`),tx=pad(text);cells.forEach((c,k)=>{if(RM){c.textContent=tx[k];return}let n=3+k%5+Math.floor(Math.random()*3);const step=()=>{c.classList.remove("f");void c.offsetWidth;c.classList.add("f");if(n--<=0){c.textContent=tx[k];return}c.textContent=CH[Math.floor(Math.random()*CH.length)];setTimeout(step,70)};setTimeout(step,k*25+i*120)})}
let flapped=false;const flapAll=()=>{ROWS.forEach((r,i)=>flap(i,r[1]));flapped=true};
let ai=0;setInterval(()=>{if(CUR!=="metro")return;const ks=Object.keys(ALT),k=+ks[ai%ks.length],t=ALT[k][(Math.floor(ai/ks.length)+1)%2];ai++;flap(k,t)},9000);
const clk=()=>$("#tClock").textContent=new Intl.DateTimeFormat("es-MX",{timeZone:tz,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());clk();setInterval(clk,30000);
/* los 14 agujeros son los últimos 14 días: se pica el día que estudiaste */
let punched=M.streak;const holes=()=>{$("#tHoles").innerHTML=Array.from({length:14},(_,i)=>{const d=dayAdd(TD,i-13);return `<i class="${activeDays().has(d)?"p":""}${i===13?" h":""}"><span>${+d.slice(8)}</span></i>`}).join("");$("#tStreak").textContent=`${punched} ${punched===1?"día seguido":"días seguidos"}`};holes();
if(M.today){$("#tPunch").setAttribute("aria-pressed","true");$("#tPunch").textContent="Boleto picado ✓"}
$("#tPunch").addEventListener("click",e=>{if(e.target.getAttribute("aria-pressed")==="true")return;metaAdd();punched=M.streak;holes();e.target.setAttribute("aria-pressed","true");e.target.textContent=VAC?"Racha protegida ✓":"Boleto picado ✓";celebrate(e.target,VAC?"Vacaciones: 15 min y tu racha sigue":"¡Día "+M.streak+" de tu racha!")});
onVac(v=>{const b=$("#tPunch");if(M.today){b.setAttribute("aria-pressed","true");b.textContent=v?"Racha protegida ✓":"Boleto picado ✓"}else{b.removeAttribute("aria-pressed");b.textContent=v?"Picar con 15 min":"Picar el boleto de hoy"}punched=M.streak;holes();ROWS[3][1]=v?"15 MIN AL DÍA":M.goal+" TEMAS HOY";if(flapped)flap(3,ROWS[3][1])});
$("#tQ").textContent="“"+QD[0]+"”";$("#tQa").textContent=QD[1];
const line=$("#tLine");let sel=NOWI;
const COL=["#00573c","#f26b21","#3a6fd8","#8a3b78","#e0483a","#1f8a8a","#b8860b","#555"];
function drawLine(){const tr=line.querySelector(".t-track").outerHTML;
 line.innerHTML=tr+S.map((s,i)=>`<button type="button" class="t-st ${s.st==="now"?"now":s.st==="fut"?(s.g.length?"adv":"fut"):""}" aria-pressed="${i===sel}" data-t="${i}"><span class="t-pic">${ic(s.k)}</span><b>${s.k==="mip"||s.k==="ss"?s.name:s.o+" semestre"}</b><small>${s.st==="now"?"Usted está aquí":s.g.length?`${nG(s)} · ${semP(s)} % visto`:s.soon&&i<8?"Pronto":"Más adelante"}</small></button>`).join("")+`<svg class="t-train" id="tTrain" viewBox="0 0 86 30"><rect x="1" y="2" width="84" height="24" rx="10" fill="#f26b21" stroke="#fff" stroke-width="2"/><rect x="1" y="17" width="84" height="5" fill="#00573c"/>${[10,26,42,58].map(x=>`<rect x="${x}" y="6" width="12" height="8" rx="2" fill="#dff3ff"/>`).join("")}<rect x="72" y="6" width="10" height="9" rx="3" fill="#dff3ff"/><circle cx="81" cy="20" r="2" fill="#ffe07a"/></svg>`;
 const s=S[sel];$("#tPanel").innerHTML=`<div><h3>Estación ${esc(s.name)}</h3><p>${esc(s.note)}${s.g.length?` ${nG(s)}, ${s.temas} temas.`:""}</p>${s.g.length?`<div class="t-av">${barra(semP(s))}</div><button class="t-go" type="button" data-sem="${s.k}">Bajar en esta estación →</button>`:""}</div><div class="t-corr"><h4>${s.g.length?"CORRESPONDENCIAS":"SIN CORRESPONDENCIAS TODAVÍA"}</h4><ul>${s.g.map((x,k)=>`<li><button type="button" data-guia="${x.id}"><i style="background:${COL[k%COL.length]}">${k+1}</i><span>${esc(x.t)}${pro().g[x.id]?`<small>${guiaP(x.id)} % visto</small>`:""}</span></button></li>`).join("")}</ul></div>`;
 layoutTrack()}
let PTS=[],VERT=false;
function layoutTrack(){const lr=line.getBoundingClientRect();VERT=innerWidth<=860;PTS=$$(".t-st",line).map(b=>{const p=b.querySelector(".t-pic").getBoundingClientRect();return[p.left+p.width/2-lr.left,p.top+p.height/2-lr.top]});
 const tk=line.querySelector(".t-track"),ti=tk.querySelector("i");if(!PTS.length)return;
 if(VERT){tk.style.top=PTS[0][1]+"px";tk.style.bottom="auto";tk.style.height=(PTS[9][1]-PTS[0][1])+"px";tk.style.left="10px";tk.style.width="10px";ti.style.height=(PTS[NOWI][1]-PTS[0][1])+"px";ti.style.width="100%"}
 else{tk.style.left=PTS[0][0]+"px";tk.style.right="auto";tk.style.width=(PTS[9][0]-PTS[0][0])+"px";tk.style.top=(PTS[0][1]-7)+"px";tk.style.height="14px";ti.style.width=(PTS[NOWI][0]-PTS[0][0])+"px";ti.style.height="100%"}}
line.addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;sel=+b.dataset.t;drawLine()});
addEventListener("resize",()=>{if(CUR==="metro")layoutTrack()});
drawLine();
const SEG=1.3,STOP=.6,HOLD=3.5,PER=NOWI*(SEG+STOP)+HOLD;
const ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function tick(t){const tr=$("#tTrain");if(!tr||!PTS.length)return;let s=RM?PER-1:(t/1000)%PER,pos;
 if(s>=NOWI*(SEG+STOP))pos=PTS[NOWI];else{const k=Math.floor(s/(SEG+STOP)),f=s-k*(SEG+STOP);const a=PTS[k],b=PTS[k+1];const u=f<STOP?0:ez((f-STOP)/SEG);pos=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
 if(VERT){tr.style.width="58px";tr.style.height="20px";tr.style.left="15px";tr.style.top=pos[1]+"px";tr.style.transform="translate(-50%,-50%) rotate(90deg)"}
 else{tr.style.left=pos[0]+"px";tr.style.top=(pos[1]-50)+"px";tr.style.transform="translateX(-50%)"}}
$("#tAnn").textContent=`Próxima estación: ${S[NOWI+1]?S[NOWI+1].name.toLowerCase():"la meta"}. · ${M.exam?`Examen de ${M.exam} ${M.examDay}: repasa tus temas de hoy.`:"Sin exámenes cerca: buen momento para adelantar."} · Llevas ${M.streak} días seguidos, no te bajes del tren. · “${QD[0]}” (${QD[1]}) · Faltan unos ${M.mip.toLocaleString("es-MX")} días para el internado.`;
$("#tPend").innerHTML=PEND.map(p=>`<button type="button" data-done="¡Pendiente listo!" aria-pressed="false"><em style="background:${PCOL[p[1]]}">${esc(p[2])}</em><span>${esc(p[0])}</span></button>`).join("");
const SV=[["cal","Calendario","cal","#00573c"],["chart","Calificaciones","cal2","#3a6fd8"],["study","Estudio","est","#8a3b78"],["cards","AnKing","ank","#e0483a"],["layers","Material extra","otros","#f26b21"],["gear","Ajustes","aj","#777"]];
$("#tSvc").innerHTML=SV.map(v=>`<button type="button" data-open="${v[2]}"><i style="background:${v[3]}">${ic(v[0])}</i>${v[1]}</button>`).join("");
$("#tLogros").innerHTML=LOGROS.map(l=>`<div class="t-lg rv ${l[3]?"":"lock"}"><i>${ic(l[3]?l[2]:"lock")}</i><b>${l[0]}</b><span>${l[1]}</span></div>`).join("");
reg({id:"metro",name:"Línea del metro",d:"La carrera como una línea del Metro: tablero de salidas con letras que giran (exámenes y pendientes), un tren que recorre tus estaciones hasta 5º, boleto de racha que se pica cada día y avisos que corren como en el andén.",tick,show(){setTimeout(()=>{layoutTrack();if(!flapped)flapAll()},60)}});
}
