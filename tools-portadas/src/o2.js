/* ===== 2 · MONITOR ===== */
{
const cv=$("#mCv"),hrt=$("#mHrt");
let HR=78,lastBeat=0,mDone=M.done;
const gauss=(p,c,w,a)=>a*Math.exp(-((p-c)**2)/(2*w*w));
const ecg=p=>gauss(p,.12,.025,.12)-gauss(p,.235,.008,.15)+gauss(p,.25,.009,1)-gauss(p,.268,.01,.28)+gauss(p,.47,.045,.25);
const pleth=p=>{const q=(p+.82)%1;return q<.18?Math.sin(q/.18*Math.PI/2):Math.max(0,1-(q-.18)/.82)*.95+gauss(q,.42,.03,.12)};
const resp=p=>.5-.5*Math.cos(p*Math.PI*2);
function tick(t){const {x,w,h}=fitCanvas(cv);x.clearRect(0,0,w,h);
 const sec=t/1000,speed=Math.max(120,w/5),head=(sec*speed)%w,gap=26;
 const per=60/HR,rper=60/(VAC?10:16);
 const ch=[{f:s=>ecg((s/per)%1),c:getComputedStyle(cv.parentElement).getPropertyValue("--ecg")||"#4be38f",y0:h*.07,hh:h*.22,inv:1},{f:s=>pleth((s/per)%1),c:"#4fd6e8",y0:h*.43,hh:h*.17,inv:1},{f:s=>resp((s/rper)%1),c:"#f2d14e",y0:h*.74,hh:h*.17,inv:1}];
 for(const c of ch){x.strokeStyle=c.c.trim();x.lineWidth=2;x.shadowColor=c.c.trim();x.shadowBlur=6;x.beginPath();let pen=false;
  for(let px=0;px<=w;px+=2){let d=head-px;if(d<0)d+=w;if(d<gap&&!RM){pen=false;continue}const s=RM?px/speed:sec-d/speed;const v=c.f(s);const y=c.y0+c.hh*(1-v);if(!pen){x.moveTo(px,y);pen=true}else x.lineTo(px,y)}x.stroke()}
 x.shadowBlur=0;
 if(!RM){x.fillStyle="rgba(255,255,255,.85)";x.fillRect(head-1,0,2,h)}
 const ph=(sec/per)%1;if(ph<.05&&sec-lastBeat>per*.5){lastBeat=sec;hrt.classList.add("beat");setTimeout(()=>hrt.classList.remove("beat"),140)}
}
function clock(){$("#mClock").textContent=new Intl.DateTimeFormat("es-MX",{timeZone:tz,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(new Date())}
clock();setInterval(clock,1000);
const setGoal=()=>{if(VAC){$("#mGoal").textContent=mDone>=1?"15'":"0'";$("#mGoalL").textContent="minutos";$("#mGoalP").textContent="Modo reposo: 15 minutos y tu racha sigue viva";$("#mStep").textContent="HICE 15 MIN"}else{$("#mGoal").textContent=`${mDone}/${M.goal}`;$("#mGoalL").textContent="temas";$("#mGoalP").textContent=mDone>=M.goal?"¡Meta cumplida!":`Falta${M.goal-mDone>1?"n":""} ${M.goal-mDone} tema${M.goal-mDone>1?"s":""}`;$("#mStep").textContent="+1 TEMA"}};
$("#mStep").addEventListener("click",e=>{if(mDone>=(VAC?1:M.goal))return;metaAdd();mDone=VAC?M.goal:Math.min(M.goal,mDone+1);setGoal();HR=Math.min(110,HR+10);setTimeout(()=>HR=VAC?58:78,4000);if(mDone>=M.goal){e.target.setAttribute("aria-pressed","true");celebrate(e.target,"¡Meta de hoy cumplida! Signos vitales excelentes.")}else toast("Taquicardia de estudio: ¡vas bien!")});
setGoal();
$("#mSil").addEventListener("click",()=>{const a=$("#mAlarm");a.classList.remove("on");setTimeout(()=>{if(!a.classList.contains("res"))a.classList.add("on")},120000);toast("Alarma silenciada 2 minutos")});
$("#mOk").addEventListener("click",()=>go("calendario"));
/* la alarma avisa lo más urgente de verdad: examen en 3 días o menos, si no el pendiente más urgente; sin nada, estable */
{const a=$("#mAlarm"),t=$("#mAlT"),d=M.examIn,p=PEND[0];
 if(d!==null&&d<=3)t.textContent=`ALARMA ALTA · Examen ${M.examDay}: ${M.exam}`;
 else if(!PEND.vacia&&(p[1]==="u"||p[1]==="n"))t.textContent=`${p[1]==="u"?"ALARMA MEDIA · Pendiente urgente":"AVISO · Pendiente"}: ${p[0]}`;
 else{a.classList.remove("on");a.classList.add("res");t.textContent="PACIENTE ESTABLE · Sin pendientes urgentes";$("#mSil").hidden=$("#mOk").hidden=true}}
$("#mTick").innerHTML=`<b>NOTA:</b> ${esc(QD[0])} (${esc(QD[1])}) &nbsp;·&nbsp; <b>PRÓXIMO EXAMEN:</b> ${esc(M.examTxt)} &nbsp;·&nbsp; <b>TARJETAS:</b> ${M.cards} repasadas hoy &nbsp;·&nbsp; <b>INTERNADO:</b> faltan unos ${M.mip.toLocaleString("es-MX")} días &nbsp;·&nbsp; <b>CLASES HOY:</b> ${esc(DAY[3][1])}`;
$("#mKeys").innerHTML=ACTS.map(([k,l,o])=>`<button type="button" data-open="${o}">${ic(k)}${l}</button>`).join("");
const ECGP="M0,30 L18,30 L22,27 L26,30 L32,30 L35,8 L38,44 L41,30 L52,30 L57,24 L63,30 L80,30 L84,27 L88,30 L94,30 L97,8 L100,44 L103,30 L114,30 L119,24 L125,30 L142,30 L146,27 L150,30 L156,30 L159,8 L162,44 L165,30 L176,30 L181,24 L187,30 L200,30";
$("#mBeds").innerHTML=S.map((s,i)=>`<button type="button" class="m-bed rv ${s.st==="now"?"now":s.g.length?"":"fut"}" data-sem="${s.k}" style="transition-delay:${i*40}ms"><span class="hd"><span>CAMA ${String(i+1).padStart(2,"0")}</span><b>${s.st==="done"?"ALTA":s.st==="now"?"EN CURSO":s.g.length?"ADELANTO":"EN ESPERA"}</b></span><svg viewBox="0 0 200 50" preserveAspectRatio="none"><path d="${s.g.length?ECGP:"M0,30 L200,30"}" style="animation-delay:${-i*.37}s"/></svg><h3>${s.name}</h3><p>${s.g.length?`${nG(s)} · ${s.temas} temas`:esc(s.short)}</p>${s.g.length?barra(semP(s)):""}</button>`).join("");
$("#mOrd").innerHTML=PEND.map(p=>`<li><button type="button" data-done="Indicación cumplida" aria-pressed="false"><span>${esc(p[0])}</span></button><em style="background:${PCOL[p[1]]}">${esc(p[2].toUpperCase())}</em></li>`).join("");
$("#mQ").textContent=QD[0];$("#mQa").textContent="— "+QD[1];
$("#mLabs").innerHTML=LOGROS.map(l=>`<tr><td>${l[0]}</td><td class="${l[3]?"ok":"pd"}">${l[3]?"POSITIVO":"PENDIENTE"} · ${esc(l[1])}</td></tr>`).join("");
onVac(v=>{HR=v?58:78;$("#mMode").textContent=v?"MODO REPOSO · VACACIONES":"MODO ESTUDIO";mDone=M.done;$("#mStep").removeAttribute("aria-pressed");setGoal()});
reg({id:"monitor",name:"Monitor de UCI",d:"Tu portada como un monitor de signos vitales en vivo: ECG, pletismografía y respiración que corren, la racha late como corazón, la alarma avisa tu pendiente urgente y cada semestre es una cama con su monitor.",tick,show(){countUp($("#op-monitor"))}});
}
