/* ===== 1 · ASCENSO ===== */
{
const cv=$("#aCv"),hero=$("#aHero"),stage=$("#aStage");
/* relieve del Popo visto de cerca (tools-paisaje/terreno, S-<escena>.webp). HW = medio ancho del cono según la altura */
const IM={a:760/1740,cx:.558,top:.19,base:.70,H:[.19,.3,.4,.5,.6,.7],HW:[.018,.042,.071,.106,.150,.19]},PIC={};
const SC={
 day:{s:["#2f7fc4","#7dbce6","#dcedf0"],img:"day",suelo:"#052518",tx:"Día",cl:"255,255,255"},
 dawn:{s:["#2b3a70","#a86a8a","#f6b98a"],img:"dawn",suelo:"#101b1a",tx:"Amanecer",cl:"255,214,190"},
 dusk:{s:["#261d4e","#8a3d5c","#f28a48"],img:"dusk",suelo:"#0d0a0d",tx:"Atardecer",cl:"255,180,150"},
 night:{s:["#030818","#0c1838","#1d3060"],img:"night",suelo:"#040c17",tx:"Noche",cl:"150,170,214"}};
const pic=k=>{let i=PIC[k];if(!i){i=PIC[k]=new Image();i.onload=()=>{i.ok=1;if(RM&&CUR==="ascenso")tick(0)};i.src="img/paisaje/S-"+k+".webp"}return i.ok?i:null};
const ORDER=["day","dusk","night","dawn"];
let auto=HOUR<6||HOUR>=20?"night":HOUR<8?"dawn":HOUR>=17?"dusk":"day",sc=auto;
const rnd=rng(11);
const stars=Array.from({length:180},()=>({x:rnd(),y:rnd()*.7,r:rnd()*1.3+.3,p:rnd()*6.28,s:.6+rnd()*2}));
const clouds=[[.06,.34,.9],[.93,.16,.7],[.72,.52,1.1],[.2,.62,1.2],[.5,.8,1]].map(([x,y,k])=>({x,y,k,v:.003+rnd()*.004,b:Array.from({length:9},()=>[(rnd()-.5)*170,(rnd()-.5)*24,22+rnd()*26])}));
let smoke=[],shoot=null,mx=0,my=0,G0=null,camps=[],hover=-1,climb=Math.min(1,M.done/(VAC?1:M.goal));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function geo(w,h){const hr=hero.getBoundingClientRect(),sr=stage.getBoundingClientRect(),ph=w<760,top=sr.top-hr.top;
 const sy=ph?top+64:Math.max(150,h*.2),by=top+sr.height-(ph?26:18),cx=ph?w*.5:w*.69;
 /* el ancho cubre toda la pantalla; el alto pone la cumbre en sy y el bosque en by */
 const ih=(by-sy)/(IM.base-IM.top),iw=Math.max(ih/IM.a*(ph?.86:1),cx/IM.cx,(w-cx)/(1-IM.cx));
 return{ph,cx,sy,by,ih,iw,ix:cx-iw*IM.cx,iy:sy-IM.top*ih}}
const half=(g,y)=>{const f=(y-g.iy)/g.ih,A=IM.H,B=IM.HW;let i=0;while(i<A.length-2&&f>A[i+1])i++;return g.iw*(B[i]+(B[i+1]-B[i])*Math.max(0,Math.min(1,(f-A[i])/(A[i+1]-A[i]))))};
function campPts(g){const a=[];for(let i=0;i<10;i++){const y=g.by-(i*.098)*(g.by-g.sy);a.push([g.cx+(i%2?1:-1)*Math.min(half(g,y)*(i>7?.5:.62),g.ph?g.cx-34:1e4),y])}return a}
function tick(t){const {x,w,h}=fitCanvas(cv);const C=SC[sc],g=geo(w,h);G0=g;camps=campPts(g);
 const px=(mx-.5),py=(my-.5);
 // sky
 let gr=x.createLinearGradient(0,0,0,g.by);gr.addColorStop(0,C.s[0]);gr.addColorStop(.55,C.s[1]);gr.addColorStop(1,C.s[2]);x.fillStyle=gr;x.fillRect(0,0,w,h);
 // stars
 if(sc!=="day"){const k=sc==="night"?1:.35;for(const s of stars){x.globalAlpha=k*(.45+.55*Math.sin(t/1000*s.s+s.p)**2);x.fillStyle="#fff";x.beginPath();x.arc(s.x*w,s.y*g.by,s.r,0,6.28);x.fill()}x.globalAlpha=1;
  if(sc==="night"){if(!shoot&&Math.random()<.004)shoot={x:Math.random()*w*.7,y:Math.random()*g.by*.3,t:0};if(shoot){shoot.t+=1;const L=120,a=1-shoot.t/50;x.strokeStyle=`rgba(255,255,255,${Math.max(0,a)})`;x.lineWidth=2;x.beginPath();x.moveTo(shoot.x+shoot.t*9,shoot.y+shoot.t*4);x.lineTo(shoot.x+shoot.t*9-L,shoot.y+shoot.t*4-L*.45);x.stroke();if(shoot.t>50)shoot=null}}}
 // sun / moon
 const sx=g.ph?w*.86:w*.9,syy=g.sy+(g.by-g.sy)*(sc==="day"||sc==="night"?.02:.34),R0=sc==="night"?80:g.ph?120:190;
 const glow=x.createRadialGradient(sx,syy,4,sx,syy,R0);glow.addColorStop(0,sc==="night"?"rgba(240,235,210,.45)":"rgba(255,236,190,.85)");glow.addColorStop(1,"rgba(255,230,170,0)");x.fillStyle=glow;x.beginPath();x.arc(sx,syy,R0,0,6.28);x.fill();
 if(sc==="night"){x.fillStyle="#f1ecd8";x.beginPath();x.arc(sx,syy,g.ph?18:24,0,6.28);x.fill();x.fillStyle="#0f1d42";x.beginPath();x.arc(sx+(g.ph?8:11),syy-5,g.ph?16:22,0,6.28);x.fill()}
 else{x.fillStyle=sc==="day"?"#fff6d8":"#ffd9a4";x.beginPath();x.arc(sx,syy,g.ph?20:32,0,6.28);x.fill()}
 // clouds
 const nube=c=>{if(!RM){c.x+=c.v/60;if(c.x>1.25)c.x=-.25}const kx=c.k*(g.ph?.6:1.15),X=c.x*w-px*12,Y=g.sy+(g.by-g.sy)*c.y;for(const [a,b,r] of c.b){const rr=r*kx,q=x.createRadialGradient(X+a*kx,Y+b*kx,0,X+a*kx,Y+b*kx,rr);const al=sc==="night"?.12:.3;q.addColorStop(0,`rgba(${C.cl},${al})`);q.addColorStop(1,`rgba(${C.cl},0)`);x.fillStyle=q;x.fillRect(X+a*kx-rr,Y+b*kx-rr,rr*2,rr*2)}};
 clouds.slice(0,3).forEach(nube);
 // volcanes
 const im=pic(C.img);x.fillStyle=C.suelo;x.fillRect(0,g.iy+g.ih-2,w,h);
 if(im)x.drawImage(im,g.ix,g.iy,g.iw,g.ih);
 {const q=x.createLinearGradient(0,g.iy+g.ih*.86,0,g.iy+g.ih);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,C.suelo);x.fillStyle=q;x.fillRect(0,g.iy+g.ih*.86,w,g.ih*.14)}
 clouds.slice(3).forEach(nube);
 const cr=g.iw*.018;
 // smoke
 if(!RM&&Math.random()<.5)smoke.push({x:g.cx+(Math.random()-.5)*cr,y:g.sy-4,r:6+Math.random()*6,a:.5,vx:.35+Math.random()*.4,vy:-.5-Math.random()*.3});
 if(RM&&!smoke.length)for(let i=0;i<40;i++)smoke.push({x:g.cx+i*3,y:g.sy-4-i*2.2,r:6+i*.9,a:.5-i*.011,vx:0,vy:0});
 x.fillStyle={night:"#8a93a8",dusk:"#d9a08f",dawn:"#f3d3c4",day:"#ffffff"}[sc];smoke=smoke.filter(p=>p.a>0.01);for(const p of smoke){if(!RM){p.x+=p.vx;p.y+=p.vy;p.vy*=.995;p.r+=.25;p.a*=.988}x.globalAlpha=p.a*.55;x.beginPath();x.arc(p.x,p.y,p.r,0,6.28);x.fill()}x.globalAlpha=1;
 // trail
 const path=[...camps,[g.cx,g.sy-2]];x.lineCap="round";x.lineJoin="round";
 x.setLineDash([2,10]);x.strokeStyle="rgba(8,32,28,.55)";x.lineWidth=3;x.beginPath();path.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
 x.setLineDash([14,10]);x.lineDashOffset=RM?0:-t/40;x.strokeStyle="#f26b21";x.shadowColor="#f26b21";x.shadowBlur=14;x.lineWidth=5;x.beginPath();camps.slice(0,NOWI+1).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));
 const a=camps[NOWI],b=camps[NOWI+1];const cl=Math.min(1,climb)*.8,clx=a[0]+(b[0]-a[0])*cl,cly=a[1]+(b[1]-a[1])*cl;x.lineTo(clx,cly);x.stroke();x.setLineDash([]);x.shadowBlur=0;
 // summit flag
 const fx=g.cx,fy=g.sy-4;x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy-38);x.stroke();
 x.fillStyle="#f26b21";x.beginPath();x.moveTo(fx,fy-38);for(let i=0;i<=10;i++){const u=i/10;x.lineTo(fx+u*30,fy-38+Math.sin(t/220+u*4)*3*u)}for(let i=10;i>=0;i--){const u=i/10;x.lineTo(fx+u*30,fy-24+Math.sin(t/220+u*4)*3*u)}x.fill();
 x.font="800 14px Archivo";x.textAlign="center";x.lineWidth=4;x.strokeStyle="rgba(0,0,0,.4)";x.strokeText(tx("Médico Cirujano"),fx,fy-46);x.fillStyle="#fff";x.fillText(tx("Médico Cirujano"),fx,fy-46);
 // camps
 camps.forEach((p,i)=>{const s=S[i],cur=i===NOWI,ps=i<NOWI,hv=i===hover;const r=(cur?17:13)+(hv?3:0);
  if(cur){const pr=(t/1400)%1;x.strokeStyle=`rgba(242,107,33,${1-pr})`;x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],r+pr*22,0,6.28);x.stroke()}
  if(ps||cur){const gl=x.createRadialGradient(p[0],p[1],2,p[0],p[1],r*2.4);gl.addColorStop(0,cur?"rgba(255,180,90,.6)":"rgba(120,255,190,.35)");gl.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gl;x.beginPath();x.arc(p[0],p[1],r*2.4,0,6.28);x.fill()}
  x.fillStyle=cur?"#f26b21":ps?"#00573c":"#ffffff";x.strokeStyle=cur||ps?"#fff":"#00573c";x.lineWidth=2.5;x.beginPath();x.arc(p[0],p[1],r,0,6.28);x.fill();x.stroke();
  x.fillStyle=cur||ps?"#fff":"#00573c";x.font=`800 ${s.o.length>2?11:cur?16:13}px Archivo`;x.textBaseline="middle";x.fillText(s.o.replace("º",""),p[0],p[1]+1);x.textBaseline="alphabetic";
  if(hv){const lb=tx(s.name)+(s.g.length?" · "+L(nG(s)):"");x.font="700 13px Archivo";const tw=x.measureText(lb).width+18;const lx=Math.min(w-tw/2-6,Math.max(tw/2+6,p[0]));x.fillStyle="rgba(5,20,15,.85)";x.beginPath();x.roundRect(lx-tw/2,p[1]-r-34,tw,24,8);x.fill();x.fillStyle="#fff";x.fillText(lb,lx,p[1]-r-17)}});
 // "Estás aquí"
 {const p=camps[NOWI],side=p[0]<g.cx?-1:1,lx=Math.min(w-54,Math.max(54,p[0]+side*(30+48))),ly=p[1]+(RM?0:Math.sin(t/400)*3);x.fillStyle="#fff";x.beginPath();x.roundRect(lx-48,ly-14,96,28,9);x.fill();x.fillStyle="#c4500f";x.font="800 13px Archivo";x.fillText(tx("Estás aquí"),lx,ly+5)}
 // climber
 {const s=1.1,bob=RM?0:Math.abs(Math.sin(t/180))*2,sw=RM?0:Math.sin(t/180)*4;x.save();x.translate(clx,cly-16-bob);x.scale(s,s);
  x.strokeStyle="#1d2b25";x.lineWidth=2.6;x.beginPath();x.moveTo(-2,8);x.lineTo(-2-sw*.6,16);x.moveTo(2,8);x.lineTo(2+sw*.6,16);x.stroke();
  x.fillStyle="#f26b21";x.beginPath();x.roundRect(-8,-6,6,12,2);x.fill();
  x.fillStyle="#fff";x.beginPath();x.roundRect(-4,-7,9,16,3);x.fill();
  x.fillStyle="#e8b48c";x.beginPath();x.arc(1,-11,4.2,0,6.28);x.fill();
  x.strokeStyle="#00573c";x.lineWidth=1.6;x.beginPath();x.moveTo(-1,-3);x.quadraticCurveTo(3,3,2,6);x.stroke();
  x.strokeStyle="#8a6a3a";x.lineWidth=1.8;x.beginPath();x.moveTo(6,-2);x.lineTo(9+sw*.3,16);x.stroke();x.restore()}
}
function setScene(s){sc=s;$("#aTag").textContent=`${SC[s].tx} en Puebla`;$("#aTag").insertAdjacentHTML("afterbegin",ic(s==="night"?"moon":"sun","width:16px;height:16px"))}
$("#aTag").addEventListener("click",()=>{const i=ORDER.indexOf(sc);setScene(ORDER[(i+1)%4]);if(sc===auto)toast("Cielo automático otra vez")});
cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height;const X=e.clientX-r.left,Y=e.clientY-r.top;hover=camps.findIndex(p=>Math.hypot(p[0]-X,p[1]-Y)<22);cv.style.cursor=hover>=0?"pointer":"default";if(RM)tick(0)});
cv.addEventListener("pointerleave",()=>{hover=-1;mx=.5;my=.5});
cv.addEventListener("click",()=>{if(hover>=0)openSem(S[hover].k)});
setScene(sc);
/* HUD */
const altOf=i=>Math.round(2150+(5393-2150)*(i+1)/10);
const setHud=()=>{const base=altOf(NOWI),nx=altOf(NOWI+1),cur=Math.round(base+(nx-base)*Math.min(1,climb)*.8);$("#aAlt").textContent=cur.toLocaleString("es-MX")+" m";$("#aAltS").textContent=`Te faltan ${(5393-cur).toLocaleString("es-MX")} m para la cima`;$("#aAltI").style.height=(cur/5393*100).toFixed(0)+"%";
 const g=VAC?1:M.goal,d=VAC?(climb>=1?1:0):Math.round(climb*M.goal);$("#aGoal").textContent=VAC?(d?"15 min listos":"15 min"):`${d} de ${g} temas`;$("#aGoalS").textContent=VAC?"Racha protegida en vacaciones":"36 m por tema";$("#aRing").setAttribute("stroke-dasharray",`${(176*Math.min(1,climb)).toFixed(0)} 176`)};
$("#aStep").addEventListener("click",e=>{if(climb>=1)return;metaAdd();if(VAC){climb=1}else climb=Math.min(1,climb+1/M.goal);setHud();if(climb>=1){celebrate(e.target,VAC?"¡Listo por hoy! Racha a salvo.":"¡Meta de hoy cumplida! Subiste 108 m.");e.target.setAttribute("aria-pressed","true");e.target.textContent="Meta cumplida"}else toast("+36 m. ¡Sigue subiendo!")});
setTimeout(setHud,300);
onVac(v=>{$$("#op-ascenso [data-vacshow]").forEach(e=>e.hidden=!v);setScene(v?"dawn":auto);climb=Math.min(1,M.done/(v?1:M.goal));const b=$("#aStep");b.removeAttribute("aria-pressed");b.textContent=v?"Hice mis 15 min":"+1 tema estudiado";setHud()});
/* lower sections */
$("#aDate").textContent=TODAYC;
$("#aDay").innerHTML=DAY.map(d=>`<div><i>${ic(d[2])}</i><span><small>${esc(d[0])}</small><b>${esc(d[1])}</b></span></div>`).join("");
$("#aPend").innerHTML=PEND.map(p=>`<li><button type="button" data-done="¡Pendiente listo!" aria-pressed="false"><span>${esc(p[0])}</span><em style="background:${PCOL[p[1]]}">${esc(p[2])}</em></button></li>`).join("");
$("#aQ").innerHTML=`${esc(QD[0])}<cite>${esc(QD[1])}</cite>`;
$("#aMip").dataset.count=M.mip;
$("#aActs").innerHTML=ACTS.map(([k,l,o])=>`<button type="button" data-open="${o}">${ic(k)}${l}</button>`).join("");
const alt=i=>altOf(i).toLocaleString("es-MX");
const mini=(i,s)=>{const pts=[[14,74],[34,64],[24,54],[40,44],[30,34],[42,26],[36,19],[44,14],[40,10],[50,7]].map(([a,b])=>[a*2,b]);const cur=s.st==="now";
 return `<svg class="mt" viewBox="0 0 200 84" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="mg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.st==="fut"?"#9fb2c4":cur?"#ffb27f":"#7fc7a8"}"/><stop offset="1" stop-color="${s.st==="fut"?"#dfe7ee":cur?"#ffe3cf":"#d6efe3"}"/></linearGradient></defs><rect width="200" height="84" fill="url(#mg${i})"/><path d="M10,84 L92,8 Q100,2 108,8 L190,84Z" fill="${s.st==="fut"?"#8796a8":cur?"#c4500f":"#00573c"}" opacity=".9"/><path d="M84,16 L92,8 Q100,2 108,8 L116,16 L110,20 L104,15 L98,21 L92,15 L88,19Z" fill="#fff"/><circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="6" fill="#fff" stroke="${cur?"#f26b21":"#00573c"}" stroke-width="3"/></svg>`};
$("#aCamps").innerHTML=S.map((s,i)=>{const inner=`${mini(i,s)}<span class="bd"><span class="alt">Campamento ${i+1} · ${alt(i)} m</span><h3>${s.name}</h3><p>${s.g.length?`${nG(s)} · ${s.temas} temas`:esc(s.short)}</p>${s.g.length?barra(semP(s)):""}<span class="st">${s.st==="done"?"Cumbre superada":s.st==="now"?"Estás aquí":s.k===6?"Adelanto":s.soon&&i<8?"Pronto":"Más arriba"}</span></span>`;
 return `<button type="button" class="a-camp rv ${s.st==="now"?"now":""} ${s.soon&&i<8?"soon":""}" data-sem="${s.k}" style="transition-delay:${i*50}ms">${s.st==="now"?`<span class="in">${inner}</span>`:inner}</button>`}).join("");
$("#aBadges").innerHTML=LOGROS.map(l=>`<div class="a-badge rv ${l[3]?"":"lock"}"><div class="md">${ic(l[3]?l[2]:"lock")}</div><b>${l[0]}</b><span>${l[1]}</span></div>`).join("");
reg({id:"ascenso",name:"Ascenso al volcán",d:"Tu cielo de Puebla vivo: estrellas fugaces, nubes, fumarola, bandera que ondea y un doctorcito que sube del campamento 5º según avanzas tu meta del día. La etiqueta de la hora cambia el cielo.",tick,show(){countUp($("#op-ascenso"));setTimeout(setHud,200)}});
}
