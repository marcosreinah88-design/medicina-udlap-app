/* Portada «Paisaje de Puebla» (dic 2026), fuente: tools-paisaje/paisaje.src.js
   - Es la portada Original. La anterior sigue en Configuración → Portada como «Clásica» (carrera-portada="clasica").
   - Relieve del Popo y el Izta en img/paisaje/ (tools-paisaje/terreno); el cielo lo decide tools-sky (clases dawn/dusk/night).
   - Humo suave siempre; cada 25–40 s ceniza (de día) o lava (amanecer, atardecer y noche). Quieto con Reducir movimiento.
   - «Hoy de un vistazo»: seguir donde me quedé (carrera-ultimo, lo escribe amboss.js en cada guía) y atajos.
   - Anillos por semestre: subtemas vistos (Progreso.porSemestre). */
(()=>{
  if(window.Paisaje)return;
  const $=s=>document.querySelector(s),root=document.documentElement,hero=$("body>header.hero"),cap=$("#pjCap");
  if(!hero||!cap)return;
  const RM=matchMedia("(prefers-reduced-motion: reduce)"),R=(a,b)=>a+Math.random()*(b-a),cl=t=>t<0?0:t>1?1:t,sm=t=>(t=cl(t),t*t*(3-2*t));
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}};
  const on=()=>root.classList.contains("pj")&&!root.classList.contains("pt-on");
  const cv=$("#pjCv"),cx=cv.getContext("2d"),tierra=cap.querySelector(".pj-tierra"),p1=$("#pjPopo"),p2=$("#pjIzta");

  /* la hora y la luna viven en el horizonte de la portada clásica: se prestan a ésta */
  const lbl=$("#skyLbl"),luna=$("#luna"),stars=$("#skyStars"),seal=$("#seal");
  const casa=[lbl,luna,stars].map(e=>e&&[e.parentNode,e.nextSibling]);
  function mover(){
    if(on()){if(lbl&&seal&&lbl.parentNode!==seal.parentNode)seal.parentNode.appendChild(lbl);
      if(stars&&stars.parentNode!==cap)cap.insertBefore(stars,tierra);if(luna&&luna.parentNode!==cap)cap.insertBefore(luna,tierra)}
    else [lbl,luna,stars].forEach((e,i)=>{const c=casa[i];if(e&&c&&e.parentNode!==c[0])c[0].insertBefore(e,c[1])});
  }

  /* ---------- acomodo: dónde quedan las cumbres (medidas por terreno/luz.py) ---------- */
  const DIB={A:{a:520/1920,popo:[.5782,.318],izta:.8875,e:1.12},M:{a:560/1170,popo:[.322,.195],izta:.7944,e:1.18}};
  let W=0,H=0,g=null,dpr=1;
  function acomodo(){
    if(!on())return;
    W=cap.clientWidth;H=cap.clientHeight;if(!W||!H)return;
    const mob=innerWidth<=700,D=mob?DIB.M:DIB.A;
    let w=mob?W*1.04:Math.max(W*1.06,1040),h=w*D.a*D.e,x=mob?-W*.02:W*.605-w*D.popo[0];
    if(!mob){x=Math.min(0,x);if(x+w<W)x=W-w;const lim=(H-150)/(1-D.popo[1]);h=Math.min(h,lim)}
    tierra.style.setProperty("--pjx",x+"px");tierra.style.setProperty("--pjw",w+"px");tierra.style.setProperty("--pjh",h+"px");
    g={x:x+w*D.popo[0],y:H-h+h*D.popo[1],h,S:mob?.62:Math.min(1.1,h/470),mob};
    p1.style.left=g.x+"px";p2.style.left=Math.min(W-58,x+w*D.izta)+"px";
    dpr=Math.min(devicePixelRatio||1,mob?2:1.5);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    puffs=[];bombs=[];flows=[];ash=lava=0;
    if(RM.matches){for(let i=0;i<240;i++)paso(.05);pinta()}
  }

  /* ---------- humo, ceniza y lava ---------- */
  const PAL={day:[[150,170,162],[246,248,245]],dawn:[[132,120,146],[255,228,210]],dusk:[[92,62,84],[255,190,150]],night:[[44,54,76],[150,164,194]]},
    CEN={day:[[84,84,80],[205,203,196]],dawn:[[84,74,92],[240,196,176]],dusk:[[62,44,60],[236,150,112]],night:[[30,34,46],[104,112,134]]};
  const esc4=()=>hero.classList.contains("night")?"night":hero.classList.contains("dusk")?"dusk":hero.classList.contains("dawn")?"dawn":"day";
  let spr=null,sprK="",puffs=[],bombs=[],flows=[],acc=0,ash=0,lava=0,lt=0,glow=0;
  /* bocanadas dibujadas una sola vez por escena: lóbulos con luz arriba y sombra abajo */
  function nubes(pal){return [3,17,29,41].map(sd=>{const c=document.createElement("canvas");c.width=c.height=128;const q=c.getContext("2d");let s=sd;
    const rnd=()=>(s=s*16807%2147483647)/2147483647,mx=(k,a)=>`rgba(${pal[0].map((v,i)=>Math.round(v+(pal[1][i]-v)*k))},${a})`;for(let i=0;i<5;i++)rnd();
    const L=Array.from({length:26},()=>{const a=rnd()*6.28,d=Math.sqrt(rnd())*36;return[64+Math.cos(a)*d,64+Math.sin(a)*d*.85,11+rnd()*13]}).sort((a,b)=>b[1]-a[1]);
    for(const[x,y,r]of L){const k=cl((92-y)/60-(x-64)/140),d=q.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);d.addColorStop(0,mx(.15+.85*k,.62));d.addColorStop(.6,mx(.6*k,.34));d.addColorStop(1,mx(.4*k,0));q.fillStyle=d;q.fillRect(x-r,y-r,2*r,2*r)}
    return c})}
  function paso(dt){
    const S=g.S,sc=esc4();if(sprK!==sc){sprK=sc;spr={s:nubes(PAL[sc]),a:nubes(CEN[sc])}}
    lt+=dt;acc+=dt*(ash>0?22:4.5);ash-=dt;lava-=dt;
    while(acc>1){acc--;const b=ash>0;puffs.push({x:g.x+R(-7,7)*S,y:g.y+4,vx:R(-2,3),vy:-(b?R(70,115)*(g.mob?.6:1):R(20,30))*S,r:R(6,10)*S,gr:(b?R(9,14):R(5,8))*S,a:b?.9:.5,l:b?R(7,10):R(8,11),t:0,b,i:Math.random()*4|0,rot:R(0,6)})}
    for(const q of puffs){q.t+=dt;q.vy+=((q.b?-20:-12)*S-q.vy)*dt*.75;q.vx+=((q.b?(g.mob?90:38):26)*S-q.vx)*dt*.3;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.gr*dt*(1-q.t/q.l*.5)}
    puffs=puffs.filter(q=>q.t<q.l);
    glow+=((lava>0?1:({day:0,dawn:.2,dusk:.38,night:.45})[sc])-glow)*dt*1.5;
    if(lava>1.5&&Math.random()<dt*16){const a=R(-.55,.55),v=R(80,165)*S;bombs.push({x:g.x+R(-4,4),y:g.y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,l:R(1.1,1.9),t:0,s:R(1,2.2)*S})}
    for(const b of bombs){b.t+=dt;b.vy+=150*S*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}bombs=bombs.filter(b=>b.t<b.l);
    for(const f of flows)f.t+=dt;flows=flows.filter(f=>f.t<17);
  }
  /* coladas: siguen las barrancas; costra oscura, cuerpo naranja y un hilo claro al centro */
  const COL=[[-.05,-.24,.62],[.03,.1,.74],[.09,.42,.5]],CAPAS=[[9,"rgba(200,80,34,.16)"],[4.6,"rgba(84,30,18,.85)"],[3,"rgba(226,98,38,.95)"],[1.1,"rgba(255,190,120,.9)"]];
  function pinta(){
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const S=g.S,b=(H-g.y)*.6;
    if(glow>.02){cx.globalCompositeOperation="screen";const f=glow*(RM.matches?1:.88+.12*Math.sin(lt*5)*Math.sin(lt*2.3)),r=120*S,d=cx.createRadialGradient(g.x,g.y,0,g.x,g.y,r);
      d.addColorStop(0,`rgba(250,150,80,${.75*f})`);d.addColorStop(.3,`rgba(226,104,44,${.3*f})`);d.addColorStop(1,"rgba(180,70,30,0)");cx.fillStyle=d;cx.fillRect(g.x-r,g.y-r,2*r,2*r);cx.globalCompositeOperation="source-over"}
    for(const f of flows){COL.forEach(([x0,dx,len],j)=>{const pr=1-Math.pow(1-cl((f.t-j*.9)/9),2),n=60*pr*len|0;if(n<2)return;cx.globalAlpha=1-sm((f.t-10)/7);
      const L=[];for(let i=0;i<=n;i++){const q=i/60;L.push([g.x+x0*150*S+dx*b*Math.pow(q*1.5,.93)+Math.sin(q*21+j*2)*2.4*S+Math.sin(q*47+j)*1.1*S,g.y+5*S+q*b*1.5,S*(.45+.9*q+.18*Math.sin(q*33+j))*.5*(i>n-4?(n-i+1)/5:1)])}
      for(const[wd,c]of CAPAS){cx.fillStyle=c;cx.beginPath();L.forEach((e,i)=>i?cx.lineTo(e[0]-e[2]*wd,e[1]):cx.moveTo(e[0]-e[2]*wd,e[1]));for(let i=n;i>=0;i--)cx.lineTo(L[i][0]+L[i][2]*wd,L[i][1]);cx.fill()}})}
    for(const q of puffs){cx.globalAlpha=q.a*sm(q.t/.9)*(1-sm((q.t/q.l-.25)/.75));cx.save();cx.translate(q.x,q.y);cx.rotate(Math.sin(q.rot)*.4+q.t*.03);cx.drawImage((q.b?spr.a:spr.s)[q.i],-q.r*1.3,-q.r*1.3,q.r*2.6,q.r*2.6);cx.restore()}
    cx.globalAlpha=1;cx.lineCap="round";
    for(const e of bombs){const k=1-e.t/e.l;cx.strokeStyle=`rgba(${k>.6?"255,186,116":k>.3?"236,112,44":"150,64,34"},${Math.min(1,k*2)})`;cx.lineWidth=e.s;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x-e.vx*.05,e.y-e.vy*.05);cx.stroke()}
  }
  /* trabaja a 30 cuadros por segundo y solo con la portada a la vista */
  let raf=0,last=0,vista=true,sig=0;
  const puede=()=>on()&&g&&vista&&!document.hidden&&!RM.matches&&(typeof current==="undefined"||current===null)&&!document.querySelector(".cal:not([hidden])");
  function cuadro(t){raf=0;if(!puede()){return}
    const dt=(t-last)/1000;if(dt>=.031){last=t;paso(Math.min(.05,dt));pinta();if(!sig)sig=lt+9;if(lt>sig){sig=lt+R(25,40);erupcion()}}
    raf=requestAnimationFrame(cuadro)}
  function arranca(){if(!raf&&puede()){last=performance.now();raf=requestAnimationFrame(cuadro)}}
  function erupcion(tipo){if(RM.matches||!g)return;if((tipo||(esc4()==="day"?"ceniza":"lava"))==="ceniza")ash=3.2;else{lava=8;ash=.5;flows.push({t:0})}}
  if("IntersectionObserver" in window)new IntersectionObserver(es=>{vista=es[0].isIntersecting;arranca()}).observe(hero);
  document.addEventListener("visibilitychange",arranca);
  for(const ev of ["hashchange","popstate"])addEventListener(ev,()=>setTimeout(()=>{arranca();hoy()},60));
  if("ResizeObserver" in window)new ResizeObserver(()=>{if(on()&&(cap.clientWidth!==W||cap.clientHeight!==H)){acomodo();arranca()}}).observe(cap);else addEventListener("resize",acomodo);
  if(RM.addEventListener)RM.addEventListener("change",()=>{acomodo();arranca()});
  new MutationObserver(()=>{if(RM.matches&&on()&&sprK!==esc4()&&g)acomodo()}).observe(hero,{attributes:true,attributeFilter:["class"]});

  /* ---------- Hoy de un vistazo ---------- */
  const guia=p=>{try{return G.find(x=>guideFile(x)===p)||null}catch(e){return null}};
  /* espera a que la guía cargue y baja al subtema; si la guía lo arma hasta que abres su tema, usa el buscador */
  function irA(k,titulo,id){let n=0;const t=setInterval(()=>{const f=document.querySelector("#frames iframe:not([hidden])");if(location.hash!=="#guia-"+id){clearInterval(t);return}
    let ok=false;try{const m=f&&f.contentDocument.readyState==="complete"&&f.contentWindow.__mn;ok=!!(m&&m.ir&&m.ir(k))}catch(e){}
    if(ok){clearInterval(t);setTimeout(()=>{try{f.contentWindow.__mn.ir(k)}catch(e){}},700)}
    else if(++n>20){clearInterval(t);if(f&&titulo)try{Finder.run(f,titulo,id)}catch(e){}}},300)}
  function hoy(){
    const hd=$("#homeToday");if(!hd)return;
    let b=$("#pjSig");
    if(!b){
      const k=hd.querySelector(".hd-k"),tt=hd.querySelector(".hd-h .mono");if(tt)tt.textContent="Hoy de un vistazo";hd.setAttribute("aria-label","Hoy de un vistazo");
      b=document.createElement("button");b.type="button";b.id="pjSig";b.className="pj-sig";hd.insertBefore(b,k);
      b.addEventListener("click",()=>{const h=b.dataset.h;if(!h||typeof go!=="function")return;go(h);if(b.dataset.k)irA(b.dataset.k,b.dataset.c,h.slice(5))});
      const n=document.createElement("nav");n.className="pj-ata";n.setAttribute("aria-label","Atajos");
      n.innerHTML=`${$("#repaso")||window.Repaso?'<a href="#repaso">Repaso de hoy</a>':""}<button type="button" data-ex>Exámenes</button><a href="#calculadoras">Calculadoras</a><button type="button" data-q>Buscar un tema</button>`;
      n.addEventListener("click",e=>{if(e.target.closest("[data-q]")){const q=$("#q");if(q){q.scrollIntoView({block:"center",behavior:RM.matches?"auto":"smooth"});q.focus({preventScroll:true})}}
        if(e.target.closest("[data-ex]")){if(window.Estudio)go("estudio");else go("otros")}});
      hd.appendChild(n);
    }
    const u=J("carrera-ultimo",null),x=u&&guia(u.p);
    if(x){const q=u.s||"",c=u.c&&u.c!==q?u.c:"";
      b.innerHTML=`<span><small>Seguir donde me quedé</small><strong>${esc(x.title)}${q?": "+esc(q):""}</strong>${c?`<em>${esc(c)}</em>`:""}</span><span class="b">Continuar</span>`;
      b.dataset.h="guia-"+x.id;b.dataset.k=u.k||"";b.dataset.c=u.s||"";b.hidden=false;return}
    b.dataset.k="";
    let s=null;try{s=semsWith.find(y=>String(y.n)===localStorage.getItem("carrera-last-sem"))}catch(e){}
    if(!s){b.hidden=true;return}
    b.innerHTML=`<span><small>Seguir donde me quedé</small><strong>${esc(s.name||s.n+"º semestre")}</strong></span><span class="b">Continuar</span>`;b.dataset.h="sem-"+s.n;b.hidden=false;
  }
  /* si abre una guía desde el buscador o un enlace, queda como la última aunque todavía no vea ningún subtema */
  addEventListener("hashchange",()=>{const m=/^#guia-([^~]+)/.exec(location.hash);if(!m)return;let x;try{x=G.find(y=>y.id===decodeURIComponent(m[1]))}catch(e){}
    if(!x)return;const p=guideFile(x),u=J("carrera-ultimo",null);if(u&&u.p===p)return;try{localStorage.setItem("carrera-ultimo",JSON.stringify({p,k:"",t:Date.now()}))}catch(e){}});

  /* ---------- anillos ---------- */
  function anillos(){
    const t=$("#track");if(!t||!window.Progreso||!Progreso.porSemestre)return;const D=Progreso.porSemestre();t.classList.add("pj-tl");
    t.querySelectorAll(".tnode[data-sem]").forEach(n=>{const d=D[n.dataset.sem];if(!d||!d.n)return;const p=d.v?Math.max(1,Math.round(100*d.v/d.n)):0,dot=n.querySelector(".dot");
      let r=dot.querySelector(".pj-r"),l=n.querySelector(".pj-p");
      if(!r){n.classList.add("pj-an");dot.insertAdjacentHTML("beforeend",'<svg class="pj-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="45"/></svg>');r=dot.querySelector(".pj-r");l=document.createElement("span");l.className="pj-p";n.appendChild(l)}
      const c=r.lastElementChild;c.setAttribute("stroke-dasharray",(p*2.827).toFixed(1)+" 999");c.style.opacity=p?1:0;l.textContent=p+"%";
      if(!n.dataset.t0)n.dataset.t0=n.title;n.title=n.dataset.t0+` · ${d.v} de ${d.n} subtemas vistos`;n.setAttribute("aria-label",n.title)});
    if(!t.querySelector(".pj-ley"))t.insertAdjacentHTML("beforeend",'<p class="pj-ley">El anillo de cada semestre muestra los subtemas que ya viste en sus guías.</p>');
  }

  /* ---------- Original (paisaje) o Clásica ---------- */
  function modo(clasica){root.classList.toggle("pj",!clasica);mover();if(clasica){cancelAnimationFrame(raf);raf=0}else{W=0;acomodo();arranca()}
    if(window.__skyTick)__skyTick()}
  window.Paisaje={modo,erupcion,refresh:()=>{hoy();anillos()}};
  const listo=()=>{mover();acomodo();hoy();anillos();arranca()};
  if(document.readyState==="complete")listo();else{mover();acomodo();addEventListener("load",listo)}
  addEventListener("storage",e=>{if(!e.key||/^carrera-(ultimo|vistos|last-sem)$/.test(e.key)){hoy();anillos()}if(e.key==="carrera-portada")setTimeout(()=>modo(e.newValue==="clasica"),0)});
})();
