/* ===== 3 · CONSTELACIONES ===== */
{
const loop=n=>Array.from({length:n},(_,i)=>[i,(i+1)%n]);
const chain=n=>Array.from({length:n-1},(_,i)=>[i,i+1]);
const ring=(n,r,cx=50,cy=50,o=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(o+i/n*6.283),cy+r*Math.sin(o+i/n*6.283)]);
const SH=[
 {n:"Célula",p:[...ring(8,40),[44,46],[56,44],[50,57]],e:[...loop(8),[8,9],[9,10],[10,8]]},
 {n:"Corazón",p:[[50,90],[22,64],[10,42],[16,22],[33,14],[50,28],[67,14],[84,22],[90,42],[78,64]],e:loop(10)},
 {n:"Cápsula",p:[[18,42],[30,30],[70,30],[82,42],[82,58],[70,70],[30,70],[18,58],[50,30],[50,70]],e:[...loop(8),[8,9]]},
 {n:"Gota de sangre",p:[[50,8],[64,32],[76,54],[70,76],[50,88],[30,76],[24,54],[36,32]],e:loop(8)},
 {n:"Estómago",p:[[32,8],[36,26],[30,46],[34,66],[50,82],[70,80],[84,64],[80,46],[66,42],[56,50],[52,36],[50,18]],e:chain(12)},
 {n:"Virus",p:[...ring(6,22,50,50,.3),...ring(6,44,50,50,.3)],e:[...loop(6),[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]]},
 {n:"Cerebro",p:[[18,56],[16,38],[28,22],[44,16],[58,18],[72,22],[84,38],[82,56],[66,66],[50,60],[34,66],[50,18]],e:[...loop(11),[11,9]]},
 {n:"Pulmones",p:[[50,6],[50,26],[42,30],[28,36],[20,60],[26,82],[42,74],[58,30],[72,36],[80,60],[74,82],[58,74]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2],[1,7],[7,8],[8,9],[9,10],[10,11],[11,7]]},
 {n:"Estrella",p:[...Array.from({length:10},(_,i)=>{const r=i%2?18:44,a=-1.5708+i*Math.PI/5;return[50+r*Math.cos(a),52+r*Math.sin(a)]})],e:loop(10)},
 {n:"Casa",p:[[18,50],[50,18],[82,50],[72,50],[72,84],[28,84],[28,50],[44,84],[44,64],[56,64],[56,84]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[7,8],[8,9],[9,10]]}];
const cv=$("#cCv"),sky=$("#cSky");
const R=rng(5);
const BG=Array.from({length:420},()=>({x:R(),y:R(),r:R()<.92?R()*1+.2:R()*1.6+.8,p:R()*6.28,s:.4+R()*2,c:R()<.15?"#ffd9a8":R()<.3?"#bcd2ff":"#ffffff"}));
const MW=Array.from({length:500},()=>{const u=R();return{u,v:(R()+R()+R()-1.5)*.08,r:R()*.8+.2,a:R()*.5+.1}});
/* en el semestre actual se enciende una estrella por cada parte del avance real */
const LIT=Math.max(1,Math.round(SH[NOWI].p.length*semP(S[NOWI])/100));
let mx=.5,my=.5,hover=-1,CEN=[],SZ=60,shoot=null,lit=M.done;
const DPOS=[[.07,.62],[.17,.44],[.27,.62],[.37,.44],[.47,.62],[.57,.44],[.67,.62],[.77,.44],[.86,.62],[.93,.36]];
function layout(w,h){if(w<760){SZ=Math.min(w*.31,140);const a=$(".c-head",sky).getBoundingClientRect(),b=$(".c-hud",sky).getBoundingClientRect(),r=sky.getBoundingClientRect(),top=a.bottom-r.top+SZ*.5+20,step=(b.top-r.top-top-SZ*.5-56)/9;CEN=S.map((_,i)=>[w*(i%2?.73:.27),top+i*step])}else{SZ=Math.min(w*.092,h*.17);CEN=DPOS.map(([a,b])=>[a*w,b*h])}}
function tick(t){const {x,w,h}=fitCanvas(cv);layout(w,h);const ts=t/1000,px=(mx-.5)*14,py=(my-.5)*10;
 let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#03060f");g.addColorStop(.5,"#081028");g.addColorStop(1,"#0b1636");x.fillStyle=g;x.fillRect(0,0,w,h);
 const neb=(cx,cy,r,col)=>{const n=x.createRadialGradient(cx,cy,0,cx,cy,r);n.addColorStop(0,col);n.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=n;x.fillRect(cx-r,cy-r,r*2,r*2)};
 neb(w*.7+Math.sin(ts/20)*30,h*.35,Math.max(w,h)*.4,"rgba(242,107,33,.16)");neb(w*.2+Math.cos(ts/25)*30,h*.7,Math.max(w,h)*.45,"rgba(0,140,96,.18)");neb(w*.5,h*.15,Math.max(w,h)*.3,"rgba(90,80,200,.12)");
 if(VAC){for(let k=0;k<3;k++){x.beginPath();x.moveTo(0,h*.05);for(let i=0;i<=40;i++){const xx=i/40*w;x.lineTo(xx,h*(.12+k*.05)+Math.sin(i*.4+ts*(.6+k*.2)+k)*h*.04)}x.lineTo(w,0);x.lineTo(0,0);const a=x.createLinearGradient(0,0,0,h*.3);a.addColorStop(0,k%2?"rgba(255,140,60,.0)":"rgba(80,255,170,.0)");a.addColorStop(1,k%2?"rgba(255,140,60,.22)":"rgba(80,255,170,.25)");x.fillStyle=a;x.fill()}}
 // milky way
 x.save();x.translate(w/2+px*.3,h/2+py*.3);x.rotate(-.42);const L=Math.hypot(w,h);for(const s of MW){x.globalAlpha=s.a;x.fillStyle="#dfe6ff";x.fillRect((s.u-.5)*L,s.v*L,s.r,s.r)}x.restore();x.globalAlpha=1;
 for(const s of BG){x.globalAlpha=.35+.65*Math.abs(Math.sin(ts*s.s+s.p));x.fillStyle=s.c;x.beginPath();x.arc(s.x*w+px*s.r*.5,s.y*h+py*s.r*.5,s.r,0,6.28);x.fill()}x.globalAlpha=1;
 if(!shoot&&!RM&&Math.random()<.006)shoot={x:Math.random()*w,y:Math.random()*h*.4,t:0,a:.35+Math.random()*.3};if(shoot){shoot.t++;const d=shoot.t*11,e=1-shoot.t/45;x.strokeStyle=`rgba(255,255,255,${Math.max(0,e)})`;x.lineWidth=1.6;x.beginPath();x.moveTo(shoot.x+d,shoot.y+d*shoot.a);x.lineTo(shoot.x+d-110,shoot.y+(d-110)*shoot.a);x.stroke();if(shoot.t>45)shoot=null}
 // road
 x.setLineDash([2,7]);x.strokeStyle="rgba(255,217,138,.28)";x.lineWidth=1.5;x.beginPath();CEN.forEach((c,i)=>{if(!i)x.moveTo(...c);else{const p=CEN[i-1];x.quadraticCurveTo((p[0]+c[0])/2,(p[1]+c[1])/2+(i%2?-40:40),c[0],c[1])}});x.stroke();x.setLineDash([]);
 // comet along road 0..NOWI
 if(!RM){const k=(ts*.18)%1,seg=k*NOWI,i=Math.floor(seg),f=seg-i,p=CEN[i],c=CEN[i+1],mxp=(p[0]+c[0])/2,myp=(p[1]+c[1])/2+((i+1)%2?-40:40);const qx=(1-f)**2*p[0]+2*(1-f)*f*mxp+f*f*c[0],qy=(1-f)**2*p[1]+2*(1-f)*f*myp+f*f*c[1];const cg=x.createRadialGradient(qx,qy,0,qx,qy,22);cg.addColorStop(0,"rgba(255,230,180,.95)");cg.addColorStop(1,"rgba(255,180,90,0)");x.fillStyle=cg;x.beginPath();x.arc(qx,qy,22,0,6.28);x.fill()}
 // constellations
 S.forEach((s,i)=>{const sh=SH[i],[cx,cy]=CEN[i],hv=i===hover,cur=i===NOWI,done=i<NOWI,adv=!done&&!cur&&s.g.length;const sz=SZ*(hv?1.08:1);const P=sh.p.map(([a,b])=>[cx+(a-50)/100*sz,cy+(b-50)/100*sz]);
  if(cur||hv){const hg=x.createRadialGradient(cx,cy,0,cx,cy,sz*.9);hg.addColorStop(0,cur?"rgba(242,107,33,.22)":"rgba(255,217,138,.15)");hg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=hg;x.beginPath();x.arc(cx,cy,sz*.9,0,6.28);x.fill()}
  {x.strokeStyle=cur?"rgba(255,178,127,.9)":done?"rgba(255,217,138,.6)":adv?"rgba(160,175,220,.4)":"rgba(150,160,200,.28)";x.lineWidth=cur?1.8:1.2;if(!done&&!cur)x.setLineDash([3,5]);
   const frac=cur&&!RM?Math.min(1,(ts%7)/4):1,ne=Math.ceil(sh.e.length*frac);
   sh.e.slice(0,ne).forEach(([a,b],k)=>{let B=P[b];if(k===ne-1&&frac<1){const ff=sh.e.length*frac-(ne-1);B=[P[a][0]+(P[b][0]-P[a][0])*ff,P[a][1]+(P[b][1]-P[a][1])*ff]}x.beginPath();x.moveTo(...P[a]);x.lineTo(...B);x.stroke()});x.setLineDash([])}
  P.forEach(([a,b],k)=>{const tw=.6+.4*Math.abs(Math.sin(ts*1.5+k+i));const on=done||adv||(cur&&k<LIT);const r=on?(k%3?1.8:2.6)*tw+.6:1.2;
   if(on){const sg=x.createRadialGradient(a,b,0,a,b,r*4);sg.addColorStop(0,cur?"rgba(255,200,150,.9)":"rgba(255,240,210,.8)");sg.addColorStop(1,"rgba(255,240,210,0)");x.fillStyle=sg;x.beginPath();x.arc(a,b,r*4,0,6.28);x.fill()}
   x.fillStyle=on?(cur?"#ffd0ae":"#fffaf0"):"rgba(170,180,215,.6)";x.beginPath();x.arc(a,b,r,0,6.28);x.fill()});
  const lx=Math.min(w-80,Math.max(70,cx));x.textAlign="center";x.font=`600 ${w<760?12:13}px "JetBrains Mono"`;x.fillStyle=cur?"#ffb27f":done?"#ffd98a":"rgba(170,180,215,.7)";x.fillText((tx(s.o)+" · "+tx(sh.n)).toUpperCase(),lx,cy+sz*.5+20);
  x.font="400 13px Archivo";x.fillStyle="rgba(200,210,235,.7)";x.fillText(tx(s.g.length?(semP(s)||!adv?`${semP(s)} % visto`:"adelanto"):s.k==="mip"||s.k==="ss"?"más adelante":"por descubrir"),lx,cy+sz*.5+37);
  if(cur){x.font="800 12px Archivo";const mv=w<760,bx=cx,by=(mv?cy+sz*.5+55:cy-sz*.5-18)+(RM?0:Math.sin(ts*2.4)*3);x.fillStyle="#f26b21";x.beginPath();x.roundRect(bx-40,by-13,80,22,11);x.fill();x.fillStyle="#fff";x.fillText(tx("Estás aquí"),bx,by+2)}});
}
cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height;const X=e.clientX-r.left,Y=e.clientY-r.top;hover=CEN.findIndex(c=>Math.hypot(c[0]-X,c[1]-Y)<SZ*.6);cv.style.cursor=hover>=0?"pointer":"default";if(RM)tick(0)});
cv.addEventListener("pointerleave",()=>{hover=-1});
cv.addEventListener("click",()=>{if(hover>=0)openSem(S[hover].k)});
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>';
const drawStars=()=>{const n=VAC?1:M.goal;$("#cGoalL").textContent=VAC?"Enciende 1 estrella hoy":"Enciende 3 estrellas hoy";$("#cStars").innerHTML=Array.from({length:n},(_,i)=>`<button type="button" class="${i<lit?"on":""}" aria-label="Estrella ${i+1}">${STAR}</button>`).join("");$("#cHint").textContent=lit>=n?"¡Cielo completo por hoy!":VAC?"Vacaciones: con 15 minutos basta":"Toca la que falta cuando termines un tema"};
$("#cStars").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.classList.contains("on"))return;metaAdd();lit++;drawStars();const n=VAC?1:M.goal;if(lit>=n)celebrate(b,"¡Encendiste todas tus estrellas de hoy!");else toast("Una estrella más en tu cielo")});
drawStars();onVac(v=>{lit=M.done;drawStars()});
$("#cDate").textContent=TODAYC;
$("#cDay").innerHTML=DAY.map(d=>`<div><small>${esc(d[0])}</small><b>${esc(d[1])}</b></div>`).join("");
const ST2='<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>';
$("#cPend").innerHTML=PEND.map(p=>`<li><button type="button" data-done="¡Una estrella más!" aria-pressed="false">${ST2}<span>${esc(p[0])}</span><em style="color:${PCOL[p[1]]}">${esc(p[2])}</em></button></li>`).join("");
$("#cQ").textContent="“"+QD[0]+"”";$("#cQa").textContent=QD[1];$("#cMip").dataset.count=M.mip;
$("#cActs").innerHTML=ACTS.map(([k,l,o])=>`<button type="button" data-open="${o}">${ic(k)}${l}</button>`).join("");
$("#cSems").innerHTML=S.map((s,i)=>{const sh=SH[i];const st=i<=NOWI?(i===NOWI?"now":""):s.g.length?"":"fut";return `<button type="button" class="c-sem rv ${st}" data-sem="${s.k}" style="transition-delay:${i*40}ms"><svg viewBox="0 0 100 100">${sh.e.map(([a,b])=>`<line x1="${sh.p[a][0].toFixed(1)}" y1="${sh.p[a][1].toFixed(1)}" x2="${sh.p[b][0].toFixed(1)}" y2="${sh.p[b][1].toFixed(1)}"/>`).join("")}${sh.p.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2"/>`).join("")}</svg><small>${s.o} · ${sh.n}</small><b>${s.name}</b><span>${s.g.length?`${nG(s)} · ${s.temas} temas`:esc(s.short)}</span>${s.g.length?barra(semP(s)):""}</button>`}).join("");
$("#cLogros").innerHTML=LOGROS.map(l=>`<div class="c-glass c-logro rv ${l[3]?"":"lock"}"><div class="st">${ic(l[3]?l[2]:"lock")}</div><b>${l[0]}</b><span>${l[1]}</span></div>`).join("");
reg({id:"cielo",name:"Constelaciones",d:"Un cielo nocturno donde cada semestre es una constelación con forma de órgano (célula, corazón, cápsula, gota, estómago, virus…). Las estrellas de tu semestre se encienden con lo que vas viendo, pasa un cometa por tu ruta y hay estrellas fugaces.",tick,show(){countUp($("#op-cielo"))}});
}
