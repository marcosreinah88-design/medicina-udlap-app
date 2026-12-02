/* ===== 1 · ASCENSO ===== */
{
const cv=$("#aCv"),hero=$("#aHero"),stage=$("#aStage");
const SC={
 day:{s:["#3f8fd0","#8cc4e8","#e3f1f6"],far:"#7d9db0",izta:"#6a8799",popo:["#5d7b8d","#3e5767"],snow:"#f6f9fb",snowSh:"#c9d8e3",h1:"#2e6a4c",h2:"#173f2d",h3:"#0b2a1e",tx:"Día",cl:"rgba(255,255,255,.85)"},
 dawn:{s:["#26346a","#a86a8a","#f6b27a"],far:"#7a6f8c",izta:"#5d5878",popo:["#5a5577","#3a3655"],snow:"#fbe1d2",snowSh:"#d9b3b1",h1:"#2b3e3b",h2:"#1a2b29",h3:"#0e1b19",tx:"Amanecer",cl:"rgba(255,214,190,.7)"},
 dusk:{s:["#241b4a","#8a3d5c","#f28a48"],far:"#6e4b66",izta:"#54395a",popo:["#4f3554","#2f1f36"],snow:"#f7c9b0",snowSh:"#c98f8f",h1:"#2a2530",h2:"#1b1720",h3:"#100d14",tx:"Atardecer",cl:"rgba(255,190,160,.6)"},
 night:{s:["#030818","#0c1838","#1d3060"],far:"#1f2c48",izta:"#24324f",popo:["#2b3a5a","#18223a"],snow:"#b8c4da",snowSh:"#7d8bab",h1:"#0f2420",h2:"#0a1916",h3:"#050e0c",tx:"Noche",cl:"rgba(160,180,220,.22)"}};
const ORDER=["day","dusk","night","dawn"];
let auto=HOUR<6||HOUR>=20?"night":HOUR<8?"dawn":HOUR>=17?"dusk":"day",sc=auto;
const rnd=rng(11);
const stars=Array.from({length:180},()=>({x:rnd(),y:rnd()*.7,r:rnd()*1.3+.3,p:rnd()*6.28,s:.6+rnd()*2}));
const clouds=Array.from({length:6},(_,i)=>({x:rnd(),y:.08+rnd()*.3,w:120+rnd()*180,v:.004+rnd()*.008}));
const pines=Array.from({length:46},()=>({x:rnd(),s:.6+rnd()*.8,l:rnd()<.5?0:1}));
let smoke=[],shoot=null,mx=0,my=0,G0=null,camps=[],hover=-1,climb=Math.min(1,M.done/(VAC?1:M.goal));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function geo(w,h){const hr=hero.getBoundingClientRect(),sr=stage.getBoundingClientRect();const ph=w<760;
 const top=sr.top-hr.top,sh=sr.height;const sy=ph?top+sh*.1:h*.2,by=ph?top+sh*.98:h*.93;const cx=ph?w*.5:w*.63;const hb=Math.min(ph?w*.62:w*.33,(by-sy)*1.2);return{ph,cx,sy,by,hb}}
const half=(g,y)=>g.hb*Math.pow(Math.max(0,(y-g.sy)/(g.by-g.sy)),.82)+g.hb*.06;
function campPts(g){const a=[];for(let i=0;i<10;i++){const f=.15+i*.086,y=g.by-f*(g.by-g.sy)*.97;a.push([g.cx+(i%2?1:-1)*half(g,y)*.5,y])}return a}
function tick(t){const {x,w,h}=fitCanvas(cv);const C=SC[sc],g=geo(w,h);G0=g;camps=campPts(g);
 const px=(mx-.5),py=(my-.5);
 // sky
 let gr=x.createLinearGradient(0,0,0,g.by);gr.addColorStop(0,C.s[0]);gr.addColorStop(.55,C.s[1]);gr.addColorStop(1,C.s[2]);x.fillStyle=gr;x.fillRect(0,0,w,h);
 // stars
 if(sc!=="day"){const k=sc==="night"?1:.35;for(const s of stars){x.globalAlpha=k*(.45+.55*Math.sin(t/1000*s.s+s.p)**2);x.fillStyle="#fff";x.beginPath();x.arc(s.x*w,s.y*g.by,s.r,0,6.28);x.fill()}x.globalAlpha=1;
  if(sc==="night"){if(!shoot&&Math.random()<.004)shoot={x:Math.random()*w*.7,y:Math.random()*g.by*.3,t:0};if(shoot){shoot.t+=1;const L=120,a=1-shoot.t/50;x.strokeStyle=`rgba(255,255,255,${Math.max(0,a)})`;x.lineWidth=2;x.beginPath();x.moveTo(shoot.x+shoot.t*9,shoot.y+shoot.t*4);x.lineTo(shoot.x+shoot.t*9-L,shoot.y+shoot.t*4-L*.45);x.stroke();if(shoot.t>50)shoot=null}}}
 // sun / moon
 const sx=g.ph?w*.84:g.cx+g.hb*.98,syy=g.ph?g.sy+(g.by-g.sy)*.02:sc==="day"||sc==="night"?g.sy+(g.by-g.sy)*.22:g.sy+(g.by-g.sy)*.55;
 const glow=x.createRadialGradient(sx,syy,4,sx,syy,sc==="night"?90:160);glow.addColorStop(0,sc==="night"?"rgba(240,235,210,.5)":"rgba(255,230,170,.9)");glow.addColorStop(1,"rgba(255,230,170,0)");x.fillStyle=glow;x.beginPath();x.arc(sx,syy,sc==="night"?90:160,0,6.28);x.fill();
 if(sc==="night"){x.fillStyle="#f1ecd8";x.beginPath();x.arc(sx,syy,24,0,6.28);x.fill();x.fillStyle=C.s[1];x.globalAlpha=.85;x.beginPath();x.arc(sx+11,syy-5,22,0,6.28);x.fill();x.globalAlpha=1}
 else{x.fillStyle=sc==="day"?"#fff6d8":"#ffd59a";x.beginPath();x.arc(sx,syy,sc==="day"?30:40,0,6.28);x.fill()}
 // clouds
 x.fillStyle=C.cl;for(const c of clouds){c.x+=c.v/60*(RM?0:1);if(c.x>1.2)c.x=-.2;const cx=c.x*w+px*-10,cy=c.y*g.by;x.beginPath();x.ellipse(cx,cy,c.w*.5,c.w*.11,0,0,6.28);x.ellipse(cx+c.w*.18,cy-c.w*.07,c.w*.25,c.w*.12,0,0,6.28);x.ellipse(cx-c.w*.15,cy-c.w*.04,c.w*.2,c.w*.09,0,0,6.28);x.fill()}
 // far ridge
 x.fillStyle=C.far;x.globalAlpha=.6;x.beginPath();x.moveTo(0,g.by);for(let i=0;i<=24;i++){const xx=i/24*w;x.lineTo(xx+px*-6,g.by-g.hb*.25-Math.sin(i*1.7)*g.hb*.05-Math.sin(i*.6)*g.hb*.06)}x.lineTo(w,g.by);x.fill();x.globalAlpha=1;
 // Izta (reclining)
 const ix=g.ph?g.cx+g.hb*1.05:g.cx+g.hb*1.15,iw=g.hb*1.25,ib=g.by-g.hb*.05,ih=g.hb*.42;
 x.fillStyle=C.izta;x.beginPath();x.moveTo(ix-iw*.75,ib);x.bezierCurveTo(ix-iw*.5,ib-ih*.5,ix-iw*.45,ib-ih*.85,ix-iw*.32,ib-ih*.9);x.bezierCurveTo(ix-iw*.2,ib-ih*.95,ix-iw*.12,ib-ih*1.05,ix,ib-ih);x.bezierCurveTo(ix+iw*.12,ib-ih*.95,ix+iw*.2,ib-ih*.82,ix+iw*.3,ib-ih*.88);x.bezierCurveTo(ix+iw*.42,ib-ih*.92,ix+iw*.55,ib-ih*.55,ix+iw*.8,ib);x.fill();
 x.fillStyle=C.snow;x.globalAlpha=.85;x.beginPath();x.moveTo(ix-iw*.36,ib-ih*.86);x.bezierCurveTo(ix-iw*.2,ib-ih*.98,ix-iw*.1,ib-ih*1.05,ix,ib-ih);x.bezierCurveTo(ix+iw*.12,ib-ih*.95,ix+iw*.2,ib-ih*.82,ix+iw*.32,ib-ih*.87);x.lineTo(ix+iw*.26,ib-ih*.74);x.lineTo(ix+iw*.14,ib-ih*.8);x.lineTo(ix+iw*.02,ib-ih*.86);x.lineTo(ix-iw*.12,ib-ih*.84);x.lineTo(ix-iw*.26,ib-ih*.76);x.fill();x.globalAlpha=1;
 // Popo cone
 const cr=g.hb*.07;
 const cone=()=>{x.beginPath();x.moveTo(g.cx-half(g,g.by),g.by);for(let i=40;i>=0;i--){const y=g.sy+(g.by-g.sy)*i/40;x.lineTo(g.cx-half(g,y),y)}x.quadraticCurveTo(g.cx,g.sy-cr*.35,g.cx+half(g,g.sy),g.sy);for(let i=0;i<=40;i++){const y=g.sy+(g.by-g.sy)*i/40;x.lineTo(g.cx+half(g,y),y)}x.closePath()};
 gr=x.createLinearGradient(g.cx-g.hb,0,g.cx+g.hb,0);gr.addColorStop(0,C.popo[0]);gr.addColorStop(.52,C.popo[0]);gr.addColorStop(.6,C.popo[1]);gr.addColorStop(1,C.popo[1]);x.fillStyle=gr;cone();x.fill();
 x.save();cone();x.clip();
 const sl=g.sy+(g.by-g.sy)*.24;x.fillStyle=C.snow;x.beginPath();x.moveTo(g.cx-g.hb,g.sy-40);x.lineTo(g.cx+g.hb,g.sy-40);x.lineTo(g.cx+g.hb,sl);
 for(let i=0;i<=16;i++){const xx=g.cx+g.hb-(2*g.hb)*i/16;x.lineTo(xx,sl+(i%2?-1:1)*(g.by-g.sy)*.03+Math.sin(i*2.3)*(g.by-g.sy)*.02)}x.closePath();x.fill();
 x.fillStyle=C.snowSh;x.globalAlpha=.6;x.fillRect(g.cx+g.hb*.02,g.sy-40,g.hb,sl-g.sy+60);x.globalAlpha=1;
 // ravines
 x.strokeStyle="rgba(0,0,0,.12)";x.lineWidth=2;for(let k=-3;k<=3;k++){if(!k)continue;x.beginPath();x.moveTo(g.cx+k*cr*.5,g.sy+8);x.quadraticCurveTo(g.cx+k*g.hb*.18,g.sy+(g.by-g.sy)*.5,g.cx+k*g.hb*.3,g.by);x.stroke()}
 x.restore();
 // smoke
 if(!RM&&Math.random()<.5)smoke.push({x:g.cx+(Math.random()-.5)*cr,y:g.sy-4,r:6+Math.random()*6,a:.5,vx:.35+Math.random()*.4,vy:-.5-Math.random()*.3});
 if(RM&&!smoke.length)for(let i=0;i<40;i++)smoke.push({x:g.cx+i*3,y:g.sy-4-i*2.2,r:6+i*.9,a:.5-i*.011,vx:0,vy:0});
 x.fillStyle=sc==="night"?"#8a93a8":"#ffffff";smoke=smoke.filter(p=>p.a>0.01);for(const p of smoke){if(!RM){p.x+=p.vx;p.y+=p.vy;p.vy*=.995;p.r+=.25;p.a*=.988}x.globalAlpha=p.a*.55;x.beginPath();x.arc(p.x,p.y,p.r,0,6.28);x.fill()}x.globalAlpha=1;
 // trail
 const path=[...camps,[g.cx,g.sy-2]];x.lineCap="round";x.lineJoin="round";
 x.setLineDash([2,10]);x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=3;x.beginPath();path.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
 x.setLineDash([14,10]);x.lineDashOffset=RM?0:-t/40;x.strokeStyle="#f26b21";x.shadowColor="#f26b21";x.shadowBlur=14;x.lineWidth=5;x.beginPath();camps.slice(0,NOWI+1).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));
 const a=camps[NOWI],b=camps[NOWI+1];const cl=Math.min(1,climb)*.8,clx=a[0]+(b[0]-a[0])*cl,cly=a[1]+(b[1]-a[1])*cl;x.lineTo(clx,cly);x.stroke();x.setLineDash([]);x.shadowBlur=0;
 // summit flag
 const fx=g.cx,fy=g.sy-4;x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy-38);x.stroke();
 x.fillStyle="#f26b21";x.beginPath();x.moveTo(fx,fy-38);for(let i=0;i<=10;i++){const u=i/10;x.lineTo(fx+u*30,fy-38+Math.sin(t/220+u*4)*3*u)}for(let i=10;i>=0;i--){const u=i/10;x.lineTo(fx+u*30,fy-24+Math.sin(t/220+u*4)*3*u)}x.fill();
 x.font="800 14px Archivo";x.textAlign="center";x.lineWidth=4;x.strokeStyle="rgba(0,0,0,.4)";x.strokeText("Médico Cirujano",fx,fy-46);x.fillStyle="#fff";x.fillText("Médico Cirujano",fx,fy-46);
 // camps
 camps.forEach((p,i)=>{const s=S[i],cur=i===NOWI,ps=i<NOWI,hv=i===hover;const r=(cur?17:13)+(hv?3:0);
  if(cur){const pr=(t/1400)%1;x.strokeStyle=`rgba(242,107,33,${1-pr})`;x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],r+pr*22,0,6.28);x.stroke()}
  if(ps||cur){const gl=x.createRadialGradient(p[0],p[1],2,p[0],p[1],r*2.4);gl.addColorStop(0,cur?"rgba(255,180,90,.6)":"rgba(120,255,190,.35)");gl.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gl;x.beginPath();x.arc(p[0],p[1],r*2.4,0,6.28);x.fill()}
  x.fillStyle=cur?"#f26b21":ps?"#00573c":"rgba(255,255,255,.92)";x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.arc(p[0],p[1],r,0,6.28);x.fill();x.stroke();
  x.fillStyle=cur||ps?"#fff":"#00573c";x.font=`800 ${s.o.length>2?10:cur?15:12}px Archivo`;x.textBaseline="middle";x.fillText(s.o.replace("º",""),p[0],p[1]+1);x.textBaseline="alphabetic";
  if(hv){const lb=`${s.name}${s.g.length?` · ${s.g.length} guías`:""}`;x.font="700 13px Archivo";const tw=x.measureText(lb).width+18;const lx=Math.min(w-tw/2-6,Math.max(tw/2+6,p[0]));x.fillStyle="rgba(5,20,15,.85)";x.beginPath();x.roundRect(lx-tw/2,p[1]-r-34,tw,24,8);x.fill();x.fillStyle="#fff";x.fillText(lb,lx,p[1]-r-17)}});
 // "Estás aquí"
 {const p=camps[NOWI],side=p[0]<g.cx?-1:1,lx=Math.min(w-54,Math.max(54,p[0]+side*(30+48))),ly=p[1]+(RM?0:Math.sin(t/400)*3);x.fillStyle="#fff";x.beginPath();x.roundRect(lx-48,ly-14,96,28,9);x.fill();x.fillStyle="#c4500f";x.font="800 13px Archivo";x.fillText("Estás aquí",lx,ly+5)}
 // climber
 {const s=1.1,bob=RM?0:Math.abs(Math.sin(t/180))*2,sw=RM?0:Math.sin(t/180)*4;x.save();x.translate(clx,cly-16-bob);x.scale(s,s);
  x.strokeStyle="#1d2b25";x.lineWidth=2.6;x.beginPath();x.moveTo(-2,8);x.lineTo(-2-sw*.6,16);x.moveTo(2,8);x.lineTo(2+sw*.6,16);x.stroke();
  x.fillStyle="#f26b21";x.beginPath();x.roundRect(-8,-6,6,12,2);x.fill();
  x.fillStyle="#fff";x.beginPath();x.roundRect(-4,-7,9,16,3);x.fill();
  x.fillStyle="#e8b48c";x.beginPath();x.arc(1,-11,4.2,0,6.28);x.fill();
  x.strokeStyle="#00573c";x.lineWidth=1.6;x.beginPath();x.moveTo(-1,-3);x.quadraticCurveTo(3,3,2,6);x.stroke();
  x.strokeStyle="#8a6a3a";x.lineWidth=1.8;x.beginPath();x.moveTo(6,-2);x.lineTo(9+sw*.3,16);x.stroke();x.restore()}
 // foreground hills + church + pines
 const hl=(col,base,amp,ph,par)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let i=0;i<=30;i++){const xx=i/30*w;x.lineTo(xx+px*par,base-Math.sin(i*.7+ph)*amp-Math.sin(i*1.9+ph)*amp*.4)}x.lineTo(w,h);x.fill()};
 hl(C.h1,g.by+4,g.hb*.05,1,-10);
 if(!g.ph){const cx=w*.12+px*-14,cb=g.by-g.hb*.02;x.fillStyle=C.h2;x.beginPath();x.ellipse(cx,cb+12,g.hb*.24,g.hb*.1,0,Math.PI,0);x.fill();const u=g.hb*.012;x.fillRect(cx-6*u,cb-g.hb*.1,12*u,g.hb*.06);x.beginPath();x.arc(cx,cb-g.hb*.1,4*u,Math.PI,0);x.fill();x.fillRect(cx-8*u,cb-g.hb*.13,2.4*u,g.hb*.09);x.fillRect(cx+5.6*u,cb-g.hb*.13,2.4*u,g.hb*.09);x.beginPath();x.moveTo(cx-8*u,cb-g.hb*.13);x.lineTo(cx-6.8*u,cb-g.hb*.15);x.lineTo(cx-5.6*u,cb-g.hb*.13);x.moveTo(cx+5.6*u,cb-g.hb*.13);x.lineTo(cx+6.8*u,cb-g.hb*.15);x.lineTo(cx+8*u,cb-g.hb*.13);x.fill()}
 hl(C.h2,g.by+18,g.hb*.035,3,-18);
 x.fillStyle=C.h3;for(const p of pines){const b=g.by+26+p.l*8,xx=p.x*w+px*(-26-p.l*10),hh=g.hb*.09*p.s;x.beginPath();x.moveTo(xx,b-hh);x.lineTo(xx+hh*.3,b);x.lineTo(xx-hh*.3,b);x.fill()}
 x.fillStyle=C.h3;x.fillRect(0,g.by+24,w,h);
 if(sc==="night"){camps.slice(0,NOWI+1).forEach((p,i)=>{})}
}
function setScene(s){sc=s;$("#aTag").textContent=`${SC[s].tx} en Puebla · ${TODAYC}${s!==auto?" · cielo cambiado a mano":""}`}
$("#aEsc").addEventListener("click",()=>{const i=ORDER.indexOf(sc);setScene(ORDER[(i+1)%4]);if(sc===auto)toast("Cielo automático otra vez")});
cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height;const X=e.clientX-r.left,Y=e.clientY-r.top;hover=camps.findIndex(p=>Math.hypot(p[0]-X,p[1]-Y)<22);cv.style.cursor=hover>=0?"pointer":"default";if(RM)tick(0)});
cv.addEventListener("pointerleave",()=>{hover=-1;mx=.5;my=.5});
cv.addEventListener("click",()=>{if(hover>=0)openSem(S[hover].k)});
setScene(sc);
/* HUD */
const altOf=i=>Math.round(2150+(5393-2150)*(i+1)/10);
const setHud=()=>{const base=altOf(NOWI),nx=altOf(NOWI+1),cur=Math.round(base+(nx-base)*Math.min(1,climb)*.8);$("#aAlt").textContent=cur.toLocaleString("es-MX")+" m";$("#aAltS").textContent=`Te faltan ${(5393-cur).toLocaleString("es-MX")} m para la cima`;$("#aAltI").style.height=(cur/5393*100).toFixed(0)+"%";
 const g=VAC?1:M.goal,d=VAC?(climb>=1?1:0):Math.round(climb*M.goal);$("#aGoal").textContent=VAC?(d?"15 min listos":"15 min"):`${d} de ${g} temas`;$("#aGoalS").textContent=VAC?"Racha protegida en vacaciones":"Cada tema te sube 36 m";$("#aRing").setAttribute("stroke-dasharray",`${(176*Math.min(1,climb)).toFixed(0)} 176`)};
$("#aStep").addEventListener("click",e=>{if(climb>=1)return;metaAdd();if(VAC){climb=1}else climb=Math.min(1,climb+1/M.goal);setHud();if(climb>=1){celebrate(e.target,VAC?"¡Listo por hoy! Racha a salvo.":"¡Meta de hoy cumplida! Subiste 108 m.");e.target.setAttribute("aria-pressed","true");e.target.textContent="Meta cumplida"}else toast("+36 m. ¡Sigue subiendo!")});
setTimeout(setHud,300);
onVac(v=>{$$("#op-ascenso [data-vacshow]").forEach(e=>e.hidden=!v);setScene(v?"dawn":auto);climb=Math.min(1,M.done/(v?1:M.goal));const b=$("#aStep");b.removeAttribute("aria-pressed");b.textContent=v?"Hice mis 15 min":"+1 tema estudiado";setHud()});
/* lower sections */
$("#aDate").textContent=TODAYC;
$("#aDay").innerHTML=DAY.map(d=>`<div><i>${ic(d[2])}</i><span><small>${esc(d[0])}</small><b>${esc(d[1])}</b></span></div>`).join("");
$("#aPend").innerHTML=PEND.map(p=>`<li><button type="button" data-done="¡Pendiente listo!" aria-pressed="false"><span>${esc(p[0])}</span><em style="background:${PCOL[p[1]]}">${esc(p[2])}</em></button></li>`).join("");
$("#aQ").innerHTML=`${esc(QD[0])}<br><cite>${esc(QD[1])}</cite>`;
$("#aMip").dataset.count=M.mip;
$("#aActs").innerHTML=ACTS.map(([k,l,o])=>`<button type="button" data-open="${o}">${ic(k)}${l}</button>`).join("");
const alt=i=>altOf(i).toLocaleString("es-MX");
const mini=(i,s)=>{const pts=[[14,74],[34,64],[24,54],[40,44],[30,34],[42,26],[36,19],[44,14],[40,10],[50,7]].map(([a,b])=>[a*2,b]);const cur=s.st==="now";
 return `<svg class="mt" viewBox="0 0 200 84" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="mg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.st==="fut"?"#9fb2c4":cur?"#ffb27f":"#7fc7a8"}"/><stop offset="1" stop-color="${s.st==="fut"?"#dfe7ee":cur?"#ffe3cf":"#d6efe3"}"/></linearGradient></defs><rect width="200" height="84" fill="url(#mg${i})"/><path d="M10,84 L92,8 Q100,2 108,8 L190,84Z" fill="${s.st==="fut"?"#8796a8":cur?"#c4500f":"#00573c"}" opacity=".9"/><path d="M84,16 L92,8 Q100,2 108,8 L116,16 L110,20 L104,15 L98,21 L92,15 L88,19Z" fill="#fff"/><circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="6" fill="#fff" stroke="${cur?"#f26b21":"#00573c"}" stroke-width="3"/></svg>`};
$("#aCamps").innerHTML=S.map((s,i)=>{const inner=`${mini(i,s)}<span class="bd"><span class="alt">Campamento ${i+1} · ${alt(i)} m</span><h3>${s.name}</h3><p>${s.g.length?`${s.g.length} guías · ${s.temas} temas`:esc(s.short)}</p><span class="st">${s.st==="done"?"Cumbre superada":s.st==="now"?"Estás aquí":s.k===6?"Adelanto":s.soon&&i<8?"Pronto":"Más arriba"}</span></span>`;
 return `<button type="button" class="a-camp rv ${s.st==="now"?"now":""} ${s.soon&&i<8?"soon":""}" data-sem="${s.k}" style="transition-delay:${i*50}ms">${s.st==="now"?`<span class="in">${inner}</span>`:inner}</button>`}).join("");
$("#aBadges").innerHTML=LOGROS.map(l=>`<div class="a-badge rv ${l[3]?"":"lock"}"><div class="md">${ic(l[3]?l[2]:"lock")}</div><b>${l[0]}</b><span>${l[1]}</span></div>`).join("");
reg({id:"ascenso",name:"Ascenso al volcán",d:"Tu cielo de Puebla vivo: estrellas fugaces, nubes, fumarola, bandera que ondea y un doctorcito que sube del campamento 5º según avanzas tu meta del día. El escudo cambia el cielo.",tick,show(){countUp($("#op-ascenso"));setTimeout(setHud,200)}});
}
