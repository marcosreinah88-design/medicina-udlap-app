/* ===== 4 · HOSPITAL ===== */
{
const night=HOUR<6||HOUR>=19,dusk=HOUR>=17&&HOUR<19;
const K=night?{sky:"linear-gradient(#050b1f,#0f2148 55%,#1c3563)",wl:"#40525a",wr:"#2b3a41",top:"#56686f",off:"#0e1a24",on:"#ffd27a",glass:"#1a2d3f",ground:"#0d2019",grass:"#123526",road:"#1b2226",line:"#4a4a3a",tree:"#0e3a27",tree2:"#0a2c1d"}
 :dusk?{sky:"linear-gradient(#2a1f52,#a8507a 55%,#f39a5a)",wl:"#e9dcd6",wr:"#bfa9a8",top:"#f2e6e0",off:"#5d6f8f",on:"#ffd27a",glass:"#8fb4d6",ground:"#3a4a3a",grass:"#4f7a4a",road:"#3b3f45",line:"#e8d9a0",tree:"#2f5e3c",tree2:"#244a30"}
 :{sky:"linear-gradient(#4a9de0,#9fd0f0 60%,#e6f4fa)",wl:"#f6f8f7",wr:"#d5dfda",top:"#ffffff",off:"#8fb8d8",on:"#ffe6a6",glass:"#a9d2ee",ground:"#7aa66a",grass:"#8fbf74",road:"#4b5157",line:"#f4e7a1",tree:"#3d8a4e",tree2:"#2f6f3f"};
const hero=$("#hHero");hero.style.background=K.sky;
const R=rng(9);
if(night)$("#hSky").innerHTML=Array.from({length:120},()=>`<rect class="${R()<.3?"h-tw":""}" style="animation-delay:${(R()*3).toFixed(1)}s" x="${(R()*100).toFixed(2)}" y="${(R()*60).toFixed(2)}" width=".18" height=".28" fill="#fff" opacity="${(.4+R()*.6).toFixed(2)}"/>`).join("");
const u=44,c=.866,s=.5,OX=520,OY=560;
const iso=(x,y,z)=>[OX+(x-y)*c*u,OY+(x+y)*s*u-z*u];
const P=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ");
const poly=(pts,fill,extra="")=>`<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;
const W=6,D=4,LB=1.4,FH=1.05,NF=9;
const zf=k=>LB+(k-1)*FH; // floor k (1..9) base z
const box=(x0,y0,x1,y1,z0,z1,cl,cr,ct)=>poly([iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)],cl)+poly([iso(x1,y0,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x1,y0,z1)],cr)+(ct?poly([iso(x0,y0,z1),iso(x1,y0,z1),iso(x1,y1,z1),iso(x0,y1,z1)],ct):"");
const winL=(x0,x1,z0,z1,fill,cls="")=>`<polygon class="h-win ${cls}" points="${P([iso(x0,D,z0),iso(x1,D,z0),iso(x1,D,z1),iso(x0,D,z1)])}" fill="${fill}"/>`;
const winR=(y0,y1,z0,z1,fill,cls="")=>`<polygon class="h-win ${cls}" points="${P([iso(W,y0,z0),iso(W,y1,z0),iso(W,y1,z1),iso(W,y0,z1)])}" fill="${fill}"/>`;
const tree=(x,y,sc=1)=>{const [a,b]=iso(x,y,0);return `<g><rect x="${a-2}" y="${b-14*sc}" width="4" height="${14*sc}" fill="#5b3b22"/><circle cx="${a}" cy="${b-24*sc}" r="${14*sc}" fill="${K.tree}"/><circle cx="${a+6*sc}" cy="${b-30*sc}" r="${9*sc}" fill="${K.tree2}" opacity=".6"/></g>`};
let out="";
const MOV=innerWidth<860,GX0=MOV?-5.6:-6,GX1=MOV?8.2:12.8,GY0=MOV?-1.6:-2.2,GY1=8,LK=MOV?1.75:1.12;
// isla: tierra de los lados y pasto arriba
const suelo=(a,b,z0,z1,c)=>poly([iso(...a,z0),iso(...b,z0),iso(...b,z1),iso(...a,z1)],c);
out+=`<ellipse cx="${(iso(GX0,GY1,0)[0]+iso(GX1,GY0,0)[0])/2}" cy="${iso(GX1,GY1,-1.5)[1]-62}" rx="${(iso(GX1,GY0,0)[0]-iso(GX0,GY1,0)[0])*.42}" ry="52" fill="#00131f" opacity=".16"/>`;
out+=suelo([GX0,GY1],[GX1,GY1],-.28,0,K.tree2)+suelo([GX1,GY0],[GX1,GY1],-.28,0,K.tree)+suelo([GX0,GY1],[GX1,GY1],-1.1,-.28,night?"#2a2119":"#8a6a4a")+suelo([GX1,GY0],[GX1,GY1],-1.1,-.28,night?"#1f1812":"#6f5338");
out+=poly([iso(GX0,GY0,0),iso(GX1,GY0,0),iso(GX1,GY1,0),iso(GX0,GY1,0)],K.grass);
out+=poly([iso(GX0,5.4,0),iso(GX1,5.4,0),iso(GX1,7.4,0),iso(GX0,7.4,0)],K.road);
for(let i=Math.ceil(GX0);i+1<=GX1;i+=2)out+=`<line x1="${iso(i,6.4,0)[0]}" y1="${iso(i,6.4,0)[1]}" x2="${iso(i+1,6.4,0)[0]}" y2="${iso(i+1,6.4,0)[1]}" stroke="${K.line}" stroke-width="2"/>`;
out+=poly([iso(-1,4,0),iso(W+1,4,0),iso(W+1,5.4,0),iso(-1,5.4,0)],night?"#2a3337":"#d9d4c7");
// clouds (day)
if(!night)out+=[[80,90,1],[600,50,.8],[330,150,.6]].map(([x,y,k],i)=>`<g class="h-cloud" style="animation-delay:${-i*20}s;animation-duration:${60+i*15}s"><g transform="translate(${x-500},${y}) scale(${k})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="60" ry="16"/><ellipse cx="22" cy="-12" rx="34" ry="18"/><ellipse cx="-20" cy="-6" rx="26" ry="14"/></g></g>`).join("");
else out+=`<circle cx="860" cy="90" r="26" fill="#f1ecd8"/><circle cx="872" cy="84" r="24" fill="#0c1a3c"/>`;
// back trees
out+=(MOV?[[-4.8,-.8],[-2.6,-1],[7.4,-.9]]:[[-5.2,-1.2],[-2.6,-1.5],[8,-1.5],[12.2,-1.2]]).map(([x,y])=>tree(x,y,1.1)).join("");
// left wing (3 floors)
out+=box(-4.5,0.5,0,3.6,0,3.2,K.wl,K.wr,K.top);
for(let f=0;f<3;f++)for(let i=0;i<4;i++){const x0=-4.2+i*1.05,z0=.35+f*1.0;out+=`<polygon points="${P([iso(x0,3.6,z0),iso(x0+.6,3.6,z0),iso(x0+.6,3.6,z0+.55),iso(x0,3.6,z0+.55)])}" fill="${night&&R()<.6?K.on:K.glass}" opacity=".9"/>`}
{const [a,b]=iso(-3.35,3.6,MOV?2.55:2.4);out+=`<g transform="translate(${a},${b}) scale(${MOV?1.35:1})"><rect x="-42" y="-11" width="84" height="21" rx="4" fill="#c0392b"/><text x="0" y="4.5" text-anchor="middle" font-family="Overpass" font-weight="900" font-size="12" fill="#fff">URGENCIAS</text></g>`}
// lobby
out+=box(0,0,W,D,0,LB,K.wl,K.wr,null);
out+=poly([iso(.2,D,.05),iso(W-.2,D,.05),iso(W-.2,D,1.05),iso(.2,D,1.05)],night?"#ffe2a0":"#bfe0f2",'opacity=".85"');
out+=poly([iso(2.4,D,.05),iso(3.6,D,.05),iso(3.6,D,.9),iso(2.4,D,.9)],"#00573c");
out+=poly([iso(0,D,1.1),iso(W,D,1.1),iso(W,D,1.35),iso(0,D,1.35)],"#00573c");
{const [a,b]=iso(3,D,1.22);out+=`<text x="${a}" y="${b+4}" text-anchor="middle" font-family="Overpass" font-weight="900" font-size="11" fill="#fff" transform="rotate(30 ${a} ${b})" letter-spacing="2">PLANTA BAJA · ENTRADA</text>`}
// floors
const floors=[];
for(let k=1;k<=NF;k++){const sm=S[k-1],z0=zf(k),z1=z0+FH,st=sm.st,adv=st==="fut"&&sm.g.length;
 let g=`<g class="h-fl" data-sem="${sm.k}" data-fl="${k}">`;
 g+=box(0,0,W,D,z0,z1,K.wl,K.wr,null);
 g+=poly([iso(0,D,z0),iso(W,D,z0),iso(W,D,z0+.08),iso(0,D,z0+.08)],night?"#3b4d55":"#b8c4bf");
 for(let i=0;i<6;i++){const x0=.3+i*.95;const lit=st==="done"?R()<.75:st==="now"?true:adv?R()<.4:false;const col=lit?(st==="now"?"#ffb066":K.on):K.off;g+=winL(x0,x0+.62,z0+.22,z0+.82,col,lit&&R()<.25?"h-flick":"")}
 for(let i=0;i<4;i++){const y0=.3+i*.95;const lit=st==="done"?R()<.6:st==="now"?true:adv?R()<.3:false;g+=winR(y0,y0+.6,z0+.22,z0+.82,lit?(st==="now"?"#ffb066":K.on):K.off)}
 if(st==="now"){const [a0,b0]=iso(.3,D,z0+.25),[a1,b1]=iso(W-.6,D,z0+.25);[0,1,2].forEach(i=>{g+=`<g class="h-ppl" style="--dx:${(a1-a0).toFixed(0)}px;--dy:${(b1-b0).toFixed(0)}px;--d:${7+i*3}s;animation-delay:${-i*2.6}s"><rect x="${a0+4}" y="${b0-22}" width="7" height="18" rx="3" fill="${i===1?"#fff":"#0b2a20"}" opacity=".8"/><circle cx="${a0+7.5}" cy="${b0-26}" r="4" fill="#0b2a20" opacity=".8"/></g>`})}
 g+=`<polygon class="hlp" points="${P([iso(0,D,z0),iso(W,D,z0),iso(W,D,z1),iso(0,D,z1)])}"/>`;
 const [lx,ly]=iso(0,D,z0+FH/2);g+=`<g transform="translate(${lx-(MOV?50:32)},${ly+6}) scale(${MOV?1.62:1.12})"><rect x="-27" y="-14" width="54" height="27" rx="7" fill="${st==="now"?"#f26b21":st==="done"?"#00573c":"#5f6f69"}"/><text x="0" y="4" text-anchor="middle" font-family="Overpass" font-weight="900" font-size="15" fill="#fff">${sm.o}</text></g>`;
 g+="</g>";floors.push(g)}
out+=floors.join("");
const zt=zf(NF)+FH;
out+=poly([iso(0,0,zt),iso(W,0,zt),iso(W,D,zt),iso(0,D,zt)],K.top);
out+=poly([iso(0,D,zt),iso(W,D,zt),iso(W,D,zt+.25),iso(0,D,zt+.25)],"#00573c")+poly([iso(W,0,zt),iso(W,D,zt),iso(W,D,zt+.25),iso(W,0,zt+.25)],"#00422d");
{const [a,b]=iso(2.2,D,zt+.4);out+=`<text x="${a}" y="${b}" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="18" fill="#f26b21" transform="rotate(30 ${a} ${b})" letter-spacing="1">MEDICINA</text>`}
// elevator shaft on right face
{const y0=1.6,y1=2.4;out+=poly([iso(W+.05,y0,0),iso(W+.05,y1,0),iso(W+.05,y1,zt),iso(W+.05,y0,zt)],night?"rgba(120,180,220,.25)":"rgba(170,220,250,.55)",'stroke="#7aa" stroke-width="1"');
 const zc=zf(NOWI+1)+.15,[ax,ay]=iso(W+.05,y0,zc),[bx,by]=iso(W+.05,y1,zc);const e0=(FH*u).toFixed(0);
 out+=`<g class="h-elev" style="--e0:${e0}px"><polygon points="${P([[ax,ay],[bx,by],[bx,by-.75*u],[ax,ay-.75*u]])}" fill="#f26b21" stroke="#fff" stroke-width="1.5"/></g>`}
// helipad + helicopter
{const [hx,hy]=iso(3,2,zt);out+=`<ellipse cx="${hx}" cy="${hy}" rx="${1.6*u}" ry="${.92*u}" fill="none" stroke="#ffd98a" stroke-width="3"/><text x="${hx}" y="${hy+8}" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="22" fill="#ffd98a" transform="translate(0,0)">H</text>`;
 out+=`<g transform="translate(${hx+18},${hy-46})"><ellipse cx="0" cy="18" rx="22" ry="11" fill="#f26b21"/><path d="M-10,12 a10,10 0 0 1 20,0z" fill="#9fd0f0"/><rect x="18" y="14" width="30" height="5" rx="2" fill="#f26b21"/><rect x="44" y="6" width="4" height="14" rx="2" fill="#c4500f"/><rect x="-2" y="1" width="4" height="8" fill="#333"/><rect class="h-rotor" x="-42" y="-2" width="84" height="4" rx="2" fill="#2a2a2a"/><line x1="-14" y1="30" x2="14" y2="30" stroke="#333" stroke-width="3"/></g>`;
 out+=`<g transform="translate(${hx},${hy-(MOV?112:98)}) scale(${LK})"><rect x="-78" y="-15" width="156" height="26" rx="13" fill="rgba(5,25,18,.8)"/><text x="0" y="3" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="13" fill="#fff">Azotea: Médico Cirujano</text></g>`;
 const [bx,by]=iso(W,0,zt+.25);out+=`<circle class="h-beacon" cx="${bx}" cy="${by-6}" r="5" fill="#ff3b2f"/>`}
// SS clinic
if(!MOV){out+=box(9,0.5,11.6,3,0,1.5,K.wl,K.wr,null);out+=poly([iso(9,0.5,1.5),iso(11.6,.5,1.5),iso(11.6,1.75,2.4),iso(9,1.75,2.4)],"#c4500f")+poly([iso(9,1.75,2.4),iso(11.6,1.75,2.4),iso(11.6,3,1.5),iso(9,3,1.5)],"#e2621b");
 out+=poly([iso(9.8,3,.05),iso(10.6,3,.05),iso(10.6,3,.95),iso(9.8,3,.95)],"#5b3b22");
 const [a,b]=iso(10.3,3,2.9);out+=`<g transform="translate(${a+10},${b-14}) scale(1.2)"><rect x="-58" y="-12" width="116" height="22" rx="11" fill="${S[9].st==="fut"?"#5f6f69":"#00573c"}"/><text x="0" y="4" text-anchor="middle" font-family="Overpass" font-weight="900" font-size="11" fill="#fff">SS · CLÍNICA RURAL</text></g>`;
 for(let i=0;i<5;i++){const p=iso(7.2+i*.4,3.6+i*.4,0);out+=`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="${K.line}" opacity=".7"/>`}}
// front trees
out+=(MOV?[[-2,4.8],[7.5,4.6],[-5,4.6]]:[[-2,4.8],[7.6,4.6],[12.2,4.4],[-5.4,4.6]]).map(([x,y])=>tree(x,y,1)).join("");
// ambulance along road
{const [x0,y0]=iso(GX0+.9,6.1,0),[x1,y1]=iso(GX1-.4,6.1,0);out+=`<g class="h-amb" style="--ax0:${x0.toFixed(0)}px;--ay0:${y0.toFixed(0)}px;--ax1:${x1.toFixed(0)}px;--ay1:${y1.toFixed(0)}px"><g transform="skewY(30) translate(-30,-22)"><rect width="50" height="22" rx="3" fill="#fff" stroke="#c9d3ce"/><rect x="34" y="4" width="14" height="9" rx="2" fill="#9fd0f0"/><rect x="4" y="9" width="26" height="4" fill="#e0483a"/><rect x="15" y="4" width="4" height="14" fill="#e0483a"/><rect x="13" y="8" width="8" height="6" fill="#e0483a"/><rect class="h-siren" x="20" y="-4" width="10" height="5" rx="2" fill="#ff3b2f"/><circle cx="10" cy="23" r="4" fill="#222"/><circle cx="40" cy="23" r="4" fill="#222"/></g></g>`}
const svg=$("#hSvg");
const setVB=()=>{svg.setAttribute("viewBox",MOV?"65 -10 800 1000":"-40 0 1130 1010");svg.setAttribute("preserveAspectRatio","xMidYMid meet")};setVB();
svg.innerHTML=out;
// directory
const dir=$("#hDir");
dir.innerHTML=[...S].reverse().map(s=>`<li class="${s.st==="now"?"now":s.st==="fut"&&!s.g.length?"fut":""}"><button type="button" data-sem="${s.k}" data-hl="${s.k}"><b>${s.k==="ss"?"SS":s.k==="mip"?"MIP":s.k}</b><span>${s.k==="ss"?"Servicio social · clínica rural":s.k==="mip"?"Internado (MIP)":s.name}${s.st==="now"?'<span class="h-here">Usted está aquí</span>':""}${s.g.length?barra(semP(s)):""}</span><small>${s.g.length?nG(s):s.short}</small></button></li>`).join("");
dir.addEventListener("pointerover",e=>{const b=e.target.closest("[data-hl]");$$("#hSvg .h-fl").forEach(f=>f.classList.toggle("hl",!!b&&f.dataset.sem===b.dataset.hl))});
dir.addEventListener("pointerleave",()=>$$("#hSvg .h-fl").forEach(f=>f.classList.remove("hl")));
svg.addEventListener("pointerover",e=>{const f=e.target.closest(".h-fl");$$("#hDir [data-hl]").forEach(b=>b.classList.toggle("hl",!!f&&b.dataset.hl===f.dataset.sem))});
const clk=()=>$("#hClock").textContent=new Intl.DateTimeFormat("es-MX",{timeZone:tz,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());clk();setInterval(clk,30000);
let seen=M.done;const setG=()=>{const n=VAC?1:M.goal;$("#hGoalL").textContent=VAC?"Guardia ligera":"Pase de visita";$("#hGoal").textContent=VAC?(seen?"15 min listos":"15 min hoy"):`${seen} de ${n} temas`;$("#hStep").textContent=VAC?"Hice 15 min":"Vi un paciente"};
$("#hStep").addEventListener("click",e=>{const n=VAC?1:M.goal;if(seen>=n)return;metaAdd();seen++;setG();if(seen>=n){e.target.setAttribute("aria-pressed","true");celebrate(e.target,"¡Pase de visita completo! Todos estables.")}else toast("Paciente visto. ¡Uno más!")});
setG();onVac(v=>{seen=M.done;$("#hStep").removeAttribute("aria-pressed");setG()});
$("#hMip").dataset.count=M.mip;$("#hDate").textContent=TODAYC;
$("#hDay").innerHTML=DAY.map(d=>`<div><small>${esc(d[0])}</small><b>${esc(d[1])}</b></div>`).join("");
$("#hRonda").innerHTML=PEND.map((p,i)=>`<li><button type="button" data-done="¡Paciente dado de alta!" aria-pressed="false"><span class="bed" style="background:${PCOL[p[1]]}">C${i+1}</span><span>${esc(p[0])}</span><em>${esc(p[2])}</em></button></li>`).join("");
$("#hQ").textContent="“"+QD[0]+"”";$("#hQa").textContent="— "+QD[1];
$("#hActs").innerHTML=ACTS.map(([k,l,o])=>`<button type="button" data-open="${o}">${ic(k)}${l}</button>`).join("");
$("#hDipl").innerHTML=LOGROS.map(l=>`<div class="h-dip rv ${l[3]?"":"lock"}"><div class="seal">${ic(l[3]?l[2]:"lock")}</div><b>${l[0]}</b><span>${l[1]}</span></div>`).join("");
reg({id:"hospital",name:"Hospital por pisos",d:"La carrera como una torre de hospital: cada piso es un semestre, con luces encendidas en los que ya pasaste, gente caminando en tu piso, elevador, ambulancia, helicóptero en la azotea (el título) y la clínica rural del servicio social.",show(){countUp($("#op-hospital"))}});
}
