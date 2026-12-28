/* Portada «Paisaje de Puebla» (dic 2026), fuente: tools-paisaje/paisaje.src.js
   - Es la portada Original. La anterior sigue en Configuración → Portada como «Clásica» (carrera-portada="clasica").
   - Relieve del Popo y el Izta en img/paisaje/ (tools-paisaje/terreno); el cielo lo decide tools-sky (clases dawn/dusk/night).
   - Humo suave siempre; cada 25–40 s ceniza (de día) o lava (amanecer, atardecer y noche). Quieto con Reducir movimiento.
   - «Hoy de un vistazo»: seguir donde me quedé (carrera-ultimo, lo escribe amboss.js en cada guía) y atajos.
   - Plan para hoy: una lista corta con el repaso (Repaso.hoy), los temas de examen que tocan (Progreso.exams) y los subtemas
     que faltan de esa materia (subtemas.json, tools-progreso/indice.py). No guarda nada: lo hecho sale de tu avance.
   - Nieve: baja desde las cumbres según los subtemas vistos del semestre actual; al completarlo hay una erupción especial (carrera-cumbre).
   - Temporadas: lluvia por la tarde de junio a septiembre, cempasúchil del 25 oct al 3 nov, más estrellas y fugaces en diciembre.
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
  let tT=0;
  const DIB={A:{a:790/2400,popo:[.5597,.066],izta:.8485,e:1,n:.36},M:{a:560/1170,popo:[.322,.195],izta:.7944,e:1.18,n:.24}};
  let W=0,H=0,g=null,dpr=1;
  function acomodo(){
    if(!on())return;
    W=cap.clientWidth;H=cap.clientHeight;if(!W||!H)return;
    const mob=innerWidth<=700,D=mob?DIB.M:DIB.A;
    /* computadora: el paisaje entero cabe a lo ancho (el Izta no se corta) y nada se estira */
    let w=mob?W*1.04:Math.max(W,900),h=w*D.a*D.e,x=mob?-W*.02:W-w;
    if(!mob){const m=1-D.popo[1];h=Math.min(h,(H-200)/m)}
    tierra.style.setProperty("--pjx",x+"px");tierra.style.setProperty("--pjw",w+"px");tierra.style.setProperty("--pjh",h+"px");
    g={x:x+w*D.popo[0],y:H-h+h*D.popo[1],h,S:mob?.62:Math.min(1.35,h/450),mob,n:D.n};
    g.top=D.popo[1];nieve();flores=null;p1.style.left=g.x+"px";p2.style.left=Math.min(W-58,x+w*D.izta)+"px";
    dpr=Math.min(devicePixelRatio||1,mob?1.5:1.5);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    puffs=[];bombs=[];flows=[];ash=lava=0;
    if(RM.matches){for(let i=0;i<240;i++)paso(.05);pinta()}
  }

  /* ---------- humo, ceniza y lava ---------- */
  const PAL={day:[[150,170,162],[246,248,245]],dawn:[[132,120,146],[255,228,210]],dusk:[[92,62,84],[255,190,150]],night:[[44,54,76],[150,164,194]]},
    CEN={day:[[84,84,80],[205,203,196]],dawn:[[84,74,92],[240,196,176]],dusk:[[62,44,60],[236,150,112]],night:[[30,34,46],[104,112,134]]};
  const esc4=()=>hero.classList.contains("night")?"night":hero.classList.contains("dusk")?"dusk":hero.classList.contains("dawn")?"dawn":"day";
  /* ---------- nieve: avance del semestre actual ---------- */
  const semAct=()=>{try{return SEM_ACTUAL}catch(e){return 5}};
  function avance(){try{const d=Progreso.porSemestre()[semAct()];return d&&d.n?d.v/d.n:0}catch(e){return 0}}
  function nieve(){
    const p=avance(),nv=tierra.querySelector(".pj-nieve");if(!nv||!g)return;nv.hidden=!p;if(!p)return;
    /* sin avance la nieve está donde siempre; de ahí baja hasta el pie de los volcanes */
    const y=100*(g.top+g.n+(.95-g.top-g.n)*Math.pow(p,1.1)),m=`linear-gradient(180deg,#000 ${(y-9).toFixed(1)}%,transparent ${(y+2).toFixed(1)}%)`;
    nv.style.webkitMaskImage=m;nv.style.maskImage=m;
  }
  /* ---------- temporadas ---------- */
  const ahora=()=>window.__skyNow?new Date(window.__skyNow):new Date();
  function temporada(){const d=ahora(),m=d.getMonth()+1,n=d.getDate(),h=d.getHours();
    if(m===10&&n>=25||m===11&&n<=3)return"muertos";if(m===12)return"estrellas";if(m>=6&&m<=9&&h>=15&&h<22)return"lluvia";return""}
  let tmp="",gotas=[],petalos=[],estrellas=[],fugaz=null,sigF=6,flores=null,flor=null;
  function cempa(){/* una flor de cempasúchil: capas de pétalos rizados, de oscuro a claro */
    const c=document.createElement("canvas");c.width=c.height=72;const q=c.getContext("2d");q.translate(36,36);
    [[33,15,"#b84a0c"],[28,14,"#d9640f"],[22,12,"#ee7d16"],[15,10,"#f79a2a"],[8,6,"#fbb848"]].forEach(([r,n,col],k)=>{for(let i=0;i<n;i++){const a=6.283*i/n+k*.35;q.save();q.rotate(a);q.fillStyle=col;q.beginPath();q.ellipse(r*.66,0,r*.36,r*.2,0,0,6.3);q.fill();q.strokeStyle="rgba(120,40,0,.28)";q.lineWidth=.8;q.stroke();q.restore()}});
    return c}
  function tiempo(dt){
    const t=temporada();if(t!==tmp){tmp=t;gotas=[];petalos=[];estrellas=[];fugaz=null;flores=null;cap.classList.toggle("pj-muertos",t==="muertos")}
    if(t==="lluvia"){if(!gotas.length)gotas=Array.from({length:g.mob?60:130},()=>({x:R(0,W),y:R(-H,H),l:R(9,20),v:R(520,760),a:R(.1,.3)}));
      for(const d of gotas){d.y+=d.v*dt;d.x-=d.v*.1*dt;if(d.y>H){d.y=-20;d.x=R(0,W*1.1)}}}
    if(t==="muertos"){const N=g.mob?9:16;while(petalos.length<N)petalos.push({x:R(0,W),y:R(-H*.4,H*.9),v:R(14,26),f:R(0,6),s:R(2.4,4.4)});
      for(const p of petalos){p.f+=dt;p.y+=p.v*dt;p.x+=(6+Math.sin(p.f*1.3)*14)*dt;if(p.y>H||p.x>W+10){p.y=-10;p.x=R(-20,W)}}}
    if(t==="estrellas"||!t&&g.mob){/* en el cel las estrellas que parpadean van aquí y no en el SVG (repintaba todo el cielo) */if(!estrellas.length)estrellas=Array.from({length:t?g.mob?70:170:26},()=>({x:Math.random(),y:Math.pow(Math.random(),1.25),s:R(.7,1.9),f:R(0,6),v:R(.5,1.6)}));
      if(t&&!RM.matches&&esc4()==="night"){sigF-=dt;if(sigF<0){sigF=R(9,20);const s=g.mob?.6:1;fugaz={x:W*R(.35,.9),y:H*R(.04,.16),vx:-R(330,460)*s,vy:R(110,170)*s,t:0}}}
      if(fugaz){fugaz.t+=dt;fugaz.x+=fugaz.vx*dt;fugaz.y+=fugaz.vy*dt;if(fugaz.t>.9)fugaz=null}}
  }
  function pintaTiempo(){
    if(tmp==="estrellas"||!tmp&&g.mob){const k={night:1,dusk:.45,dawn:.3,day:0}[esc4()],lim=g.y-16;if(k){cx.fillStyle="#fff";for(const e of estrellas){cx.globalAlpha=k*(.45+.4*Math.sin(e.f+(RM.matches?0:lt)*e.v));cx.fillRect(e.x*W,e.y*lim,e.s,e.s)}
      if(fugaz){const a=Math.sin(Math.PI*cl(fugaz.t/.9)),x2=fugaz.x-fugaz.vx*.2,y2=fugaz.y-fugaz.vy*.2,d=cx.createLinearGradient(fugaz.x,fugaz.y,x2,y2);d.addColorStop(0,`rgba(255,250,235,${.9*a})`);d.addColorStop(1,"rgba(255,250,235,0)");cx.globalAlpha=1;cx.strokeStyle=d;cx.lineWidth=1.6;cx.beginPath();cx.moveTo(fugaz.x,fugaz.y);cx.lineTo(x2,y2);cx.stroke()}}}
    if(tmp==="lluvia"&&!RM.matches){cx.globalAlpha=1;cx.fillStyle="rgba(20,32,44,.16)";cx.fillRect(0,0,W,H);cx.strokeStyle="#dfeaf0";cx.lineWidth=1;for(const a of [.13,.24]){cx.globalAlpha=a;cx.beginPath();for(const d of gotas)if((d.a>.2)===(a>.2)){cx.moveTo(d.x,d.y);cx.lineTo(d.x-d.l*.1,d.y+d.l)}cx.stroke()}}
    if(tmp==="muertos"){flor=flor||cempa();
      if(!flores){flores=[];const paso=g.mob?15:21;for(let f=0;f<2;f++)for(let x=-10;x<W+20;x+=paso)flores.push([x+R(-4,4)+f*paso/2,H-(f?5:15)*(g.mob?.8:1)+R(-4,3),R(20,30)*(g.mob?.78:1),R(0,6)])}
      cx.globalAlpha=1;for(const[x,y,s,a]of flores){cx.save();cx.translate(x,y);cx.rotate(a);cx.drawImage(flor,-s/2,-s/2,s,s);cx.restore()}
      if(esc4()==="night"){cx.fillStyle="rgba(8,12,28,.35)";cx.globalCompositeOperation="source-atop";cx.fillRect(0,H-34,W,34);cx.globalCompositeOperation="source-over"}
      if(!RM.matches)for(const p of petalos){cx.globalAlpha=.85;cx.fillStyle=p.s>3.4?"#f28a1e":"#e06a12";cx.save();cx.translate(p.x,p.y);cx.rotate(p.f);cx.beginPath();cx.ellipse(0,0,p.s,p.s*(.35+.3*Math.abs(Math.sin(p.f*1.7))),0,0,6.3);cx.fill();cx.restore()}}
    cx.globalAlpha=1;
  }
  let spr=null,sprK="",puffs=[],bombs=[],flows=[],acc=0,ash=0,lava=0,lt=0,glow=0;
  /* bocanadas dibujadas una sola vez por escena: lóbulos con luz arriba y sombra abajo */
  function nubes(pal){return [3,17,29,41].map(sd=>{const c=document.createElement("canvas");c.width=c.height=128;const q=c.getContext("2d");let s=sd;
    const rnd=()=>(s=s*16807%2147483647)/2147483647,mx=(k,a)=>`rgba(${pal[0].map((v,i)=>Math.round(v+(pal[1][i]-v)*k))},${a})`;for(let i=0;i<5;i++)rnd();
    const L=Array.from({length:26},()=>{const a=rnd()*6.28,d=Math.sqrt(rnd())*36;return[64+Math.cos(a)*d,64+Math.sin(a)*d*.85,11+rnd()*13]}).sort((a,b)=>b[1]-a[1]);
    for(const[x,y,r]of L){const k=cl((92-y)/60-(x-64)/140),d=q.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);d.addColorStop(0,mx(.15+.85*k,.62));d.addColorStop(.6,mx(.6*k,.34));d.addColorStop(1,mx(.4*k,0));q.fillStyle=d;q.fillRect(x-r,y-r,2*r,2*r)}
    return c})}
  function paso(dt){
    const S=g.S,sc=esc4();if(sprK!==sc){sprK=sc;spr={s:nubes(PAL[sc]),a:nubes(CEN[sc])}}
    lt+=dt;tiempo(dt);acc+=dt*(ash>0?22:4.5);ash-=dt;lava-=dt;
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
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const S=g.S,b=(H-g.y)*.6;if(tmp==="estrellas"||!tmp&&g.mob)pintaTiempo();
    if(glow>.02){cx.globalCompositeOperation="screen";const f=glow*(RM.matches?1:.88+.12*Math.sin(lt*5)*Math.sin(lt*2.3)),r=120*S,d=cx.createRadialGradient(g.x,g.y,0,g.x,g.y,r);
      d.addColorStop(0,`rgba(250,150,80,${.75*f})`);d.addColorStop(.3,`rgba(226,104,44,${.3*f})`);d.addColorStop(1,"rgba(180,70,30,0)");cx.fillStyle=d;cx.fillRect(g.x-r,g.y-r,2*r,2*r);cx.globalCompositeOperation="source-over"}
    for(const f of flows){COL.forEach(([x0,dx,len],j)=>{const pr=1-Math.pow(1-cl((f.t-j*.9)/9),2),n=60*pr*len|0;if(n<2)return;cx.globalAlpha=1-sm((f.t-10)/7);
      const L=[];for(let i=0;i<=n;i++){const q=i/60;L.push([g.x+x0*150*S+dx*b*Math.pow(q*1.5,.93)+Math.sin(q*21+j*2)*2.4*S+Math.sin(q*47+j)*1.1*S,g.y+5*S+q*b*1.5,S*(.45+.9*q+.18*Math.sin(q*33+j))*.5*(i>n-4?(n-i+1)/5:1)])}
      for(const[wd,c]of CAPAS){cx.fillStyle=c;cx.beginPath();L.forEach((e,i)=>i?cx.lineTo(e[0]-e[2]*wd,e[1]):cx.moveTo(e[0]-e[2]*wd,e[1]));for(let i=n;i>=0;i--)cx.lineTo(L[i][0]+L[i][2]*wd,L[i][1]);cx.fill()}})}
    for(const q of puffs){cx.globalAlpha=q.a*sm(q.t/.9)*(1-sm((q.t/q.l-.25)/.75));cx.save();cx.translate(q.x,q.y);cx.rotate(Math.sin(q.rot)*.4+q.t*.03);cx.drawImage((q.b?spr.a:spr.s)[q.i],-q.r*1.3,-q.r*1.3,q.r*2.6,q.r*2.6);cx.restore()}
    cx.globalAlpha=1;cx.lineCap="round";
    for(const e of bombs){const k=1-e.t/e.l;cx.strokeStyle=`rgba(${k>.6?"255,186,116":k>.3?"236,112,44":"150,64,34"},${Math.min(1,k*2)})`;cx.lineWidth=e.s;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x-e.vx*.05,e.y-e.vy*.05);cx.stroke()}
    if(tmp&&tmp!=="estrellas")pintaTiempo();
  }
  /* solo con la portada a la vista: 30 cuadros por segundo; en el cel 20 mientras solo hay humo, y se detiene mientras deslizas */
  let raf=0,last=0,vista=true,sig=0,desl=0;
  addEventListener("scroll",()=>{desl=performance.now()},{passive:true});
  const puede=()=>on()&&g&&vista&&!document.hidden&&!RM.matches&&(typeof current==="undefined"||current===null)&&!document.querySelector(".cal:not([hidden])");
  function cuadro(t){raf=0;if(!puede()){return}
    const dt=(t-last)/1000,q=g.mob&&!(lava>0||ash>0||flows.length||bombs.length||tmp==="lluvia"||fugaz);
    if(g.mob&&t-desl<160)last=t;else if(dt>=(q?.048:.031)){last=t;paso(Math.min(.07,dt));pinta();if(!sig)sig=lt+9;if(lt>sig){sig=lt+R(25,40);erupcion()}}
    /* en el cel el siguiente cuadro se pide con reloj: pedirlo en cada refresco de pantalla gastaba batería aunque no se dibujara */
    if(g.mob)raf=setTimeout(()=>{raf=requestAnimationFrame(cuadro)},q?30:14);else raf=requestAnimationFrame(cuadro)}
  function arranca(){if(!raf&&puede()){last=performance.now();raf=requestAnimationFrame(cuadro)}}
  function erupcion(tipo){if(RM.matches||!g)return;if(tipo==="cumbre"){lava=20;ash=6;flows.push({t:0});setTimeout(()=>flows.push({t:0}),6500);setTimeout(()=>flows.push({t:0}),13000);return}if((tipo||(esc4()==="day"?"ceniza":"lava"))==="ceniza")ash=3.2;else{lava=8;ash=.5;flows.push({t:0})}}
  if("IntersectionObserver" in window)new IntersectionObserver(es=>{vista=es[0].isIntersecting;arranca()}).observe(hero);
  document.addEventListener("visibilitychange",arranca);
  for(const ev of ["hashchange","popstate"])addEventListener(ev,()=>setTimeout(()=>{arranca();if(!location.hash||location.hash==="#")todo();else hoy()},60));
  if("ResizeObserver" in window)new ResizeObserver(()=>{if(on()&&(cap.clientWidth!==W||cap.clientHeight!==H)){acomodo();arranca()}}).observe(cap);else addEventListener("resize",acomodo);
  if(RM.addEventListener)RM.addEventListener("change",()=>{acomodo();arranca()});
  new MutationObserver(()=>{if(RM.matches&&on()&&sprK!==esc4()&&g)acomodo()}).observe(hero,{attributes:true,attributeFilter:["class"]});

  /* ---------- Hoy de un vistazo ---------- */
  const guia=p=>{try{return G.find(x=>guideFile(x)===p)||null}catch(e){return null}};
  /* espera a que la guía cargue y baja al subtema; si la guía lo arma hasta que abres su tema, usa el buscador */
  function irA(k,titulo,id){let n=0;const t=setInterval(()=>{const f=document.querySelector("#frames iframe:not([hidden])");if(location.hash!=="#guia-"+id){clearInterval(t);return}
    let ok=false;try{const m=f&&f.contentDocument.readyState==="complete"&&f.contentWindow.__mn;ok=!!(m&&m.ir&&m.ir(k))}catch(e){}
    if(ok){clearInterval(t);setTimeout(()=>{try{f.contentWindow.__mn.ir(k)}catch(e){}},700)}
    else if(++n>30){clearInterval(t);if(f&&titulo)try{Finder.run(f,titulo,id)}catch(e){}}},300)}
  /* dónde se quedó: {t título, s tema, h ruta, k y c subtema} o null (también lo usan las otras portadas) */
  function seguir(){
    const u=J("carrera-ultimo",null),x=u&&guia(u.p);
    if(x){const q=u.s||"";return {t:x.title+(q?": "+q:""),s:u.c&&u.c!==q?u.c:"",h:"guia-"+x.id,k:u.k||"",c:q}}
    let s=null;try{s=semsWith.find(y=>String(y.n)===localStorage.getItem("carrera-last-sem"))}catch(e){}
    return s?{t:s.name||s.n+"º semestre",s:"",h:"sem-"+s.n,k:"",c:""}:null}
  function abrir(o){if(!o||!o.h||typeof go!=="function")return;go(o.h);if(o.k)irA(o.k,o.c,o.h.slice(5))}
  function hoy(){
    const hd=$("#homeToday");if(!hd)return;
    let b=$("#pjSig");
    if(!b){
      const k=hd.querySelector(".hd-k"),tt=hd.querySelector(".hd-h .mono");if(tt)tt.textContent="Hoy de un vistazo";hd.setAttribute("aria-label","Hoy de un vistazo");
      b=document.createElement("button");b.type="button";b.id="pjSig";b.className="pj-sig";hd.insertBefore(b,k);
      b.addEventListener("click",()=>abrir(b.__o));
      const n=document.createElement("nav");n.className="pj-ata";n.setAttribute("aria-label","Atajos");
      n.innerHTML=`<a class="pj-jugar" href="#jugar"><img src="comunidad/personajes/1f.webp" alt="" width="56" height="56"><span><strong>Jugar en vivo</strong><small>Retos, bancos y tu personaje</small></span></a>${$("#repaso")||window.Repaso?'<a href="#repaso">Repaso de hoy</a>':""}<a href="#guardia">Guardia</a><button type="button" data-ex>Exámenes</button><a href="#algoritmos">Algoritmos</a><a href="#calculadoras">Calculadoras</a><button type="button" data-q>Buscar un tema</button>`;
      n.addEventListener("click",e=>{if(e.target.closest("[data-q]")){const q=$("#q");if(q){q.scrollIntoView({block:"center",behavior:RM.matches?"auto":"smooth"});q.focus({preventScroll:true})}}
        if(e.target.closest("[data-ex]")){if(window.Estudio)go("estudio");else go("otros")}});
      hd.appendChild(n);
    }
    const o=b.__o=seguir();b.hidden=!o;if(!o)return;
    b.innerHTML=`<span><small>Seguir donde me quedé</small><strong>${esc(o.t)}</strong>${o.s?`<em>${esc(o.s)}</em>`:""}</span><span class="b">Continuar</span>`;
  }
  /* el entrenador (iframe) habla con el hub: solo le hacemos caso a nuestros propios iframes */
  addEventListener("message",ev=>{const d=ev.data;if(!ev.source||!d||typeof d!=="object"||d.med!=="entrenador")return;
    if(!Array.from(document.querySelectorAll("iframe")).some(f=>f.contentWindow===ev.source))return;
    if(d.t==="hola"){ev.source.postMessage({med:"entrenador",t:"listo",practica:!!window.Practica},"*");return}
    if(d.t==="algoritmos"){go("algoritmos~repaso");return}
    if(d.t==="guia"&&typeof d.p==="string"&&typeof d.k==="string"){const x=guia(d.p);if(x)abrir({h:"guia-"+x.id,k:d.k,c:String(d.s||"").slice(0,200)})}});
  /* si abre una guía desde el buscador o un enlace, queda como la última aunque todavía no vea ningún subtema */
  addEventListener("hashchange",()=>{const m=/^#guia-([^~]+)/.exec(location.hash);if(!m)return;let x;try{x=G.find(y=>y.id===decodeURIComponent(m[1]))}catch(e){}
    if(!x)return;const p=guideFile(x),u=J("carrera-ultimo",null);if(u&&u.p===p)return;try{localStorage.setItem("carrera-ultimo",JSON.stringify({p,k:"",t:Date.now()}))}catch(e){}});

  /* ---------- plan para hoy ---------- */
  const plano=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const hoyD=()=>{const d=new Date(),z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
  let SUB=null,subP=null;
  const subtemas=()=>SUB?Promise.resolve(SUB):subP||(subP=fetch("subtemas.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{subP=null;return SUB=d}));
  /* la guía de un examen: por el nombre de la materia */
  function guiaDe(nombre){const n=" "+plano(nombre)+" ";let m=null,mejor=0;try{for(const x of G){for(const t of [x.title,x.area]){const p=plano(t);if(p.length>4&&n.includes(" "+p+" ")){const v=p.length+(x.sem===semAct()?100:0);if(v>mejor){mejor=v;m=x}}}}}catch(e){}return m}
  /* renglón del entrenador (carrera-banco-casos y carrera-plan-casos): lo que toca hoy, o null si no hay avance */
  const diaDe=ms=>{const d=new Date(ms),z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
  function casosRen(){
    const bc=J("carrera-banco-casos",null),r=bc&&bc.r&&typeof bc.r==="object"?bc.r:null;
    if(!r||!Object.keys(r).length)return null;
    const hoy=hoyD(),dest="mat-casos-examen";let n=0;
    for(const id in r){const x=r[id]||{};let toca=null;
      if(typeof x.d==="string")toca=x.d;
      else if(x.ok===0&&typeof x.u==="number"){const d=new Date(x.u);d.setDate(d.getDate()+1);toca=diaDe(d.getTime())}
      if(toca&&toca<=hoy)n++}
    const pl=J("carrera-plan-casos",null);
    if(pl&&pl.d===hoy){const hecha=x=>{const v=r[x];return !!(v&&typeof v.u==="number"&&diaDe(v.u)===hoy)},
      ids=[...new Set([...(Array.isArray(pl.rep)?pl.rep:[]),...(Array.isArray(pl.nue)?pl.nue:[])])],f=ids.filter(x=>!hecha(x)).length;
      return f?{t:"Plan de simulacros",s:f===1?"Falta 1 pregunta de hoy":`Faltan ${f} preguntas de hoy`,h:dest}
        :{ok:1,t:"Plan de simulacros",s:"Listo por hoy",h:dest}}
    if(n>0)return {t:n===1?"Repasar 1 caso que fallaste":`Repasar ${n} casos que fallaste`,s:"Simulacros ENARM, MIR y USMLE",h:dest};
    return {t:"Abrir tu plan de simulacros",s:"Casos nuevos según tus fallos",h:dest}}
  /* renglón de los algoritmos: rutas que toca repasar hoy, o las que ya repasó hoy */
  function algoRen(){
    const x=J("carrera-algoritmos",null),r=x&&x.r&&typeof x.r==="object"?x.r:{},hoy=hoyD();let n=0,h=0;
    for(const id in r){const e=r[id]||{};if(typeof e.d==="string"&&e.d<=hoy)n++;else if(e.n>1&&typeof e.u==="number"&&diaDe(e.u)===hoy)h++}
    if(n)return {t:n===1?"Repasar 1 algoritmo":`Repasar ${n} rutas de algoritmos`,s:"Paso a paso, con el corte exacto",h:"algoritmos~repaso"};
    return h?{ok:1,t:"Repasar algoritmos",s:"Listo por hoy",h:"algoritmos"}:null}
  function armaPlan(){
    const L=[],hoy=hoyD(),pl=(n,a,b)=>n===1?a:b;
    const r=window.Repaso&&Repaso.hoy&&Repaso.hoy();
    if(r){const g=r.g,f=(k,a,b)=>{const n=g?Math.max(0,g[k]-r.d[k]):0;return n?n+" "+pl(n,a,b):""},q=g?[f("t","tarjeta","tarjetas"),f("p","pregunta","preguntas"),f("c","caso","casos")].filter(Boolean):r.due?[r.due+" "+pl(r.due,"tarjeta","tarjetas")]:[];
      if(q.length)L.push({t:"Repasar "+q.join(", ").replace(/, ([^,]*)$/," y $1"),s:g&&r.pct?`Vas al ${r.pct} % de tu meta`:r.due?"Lo que vence hoy de todas tus materias":"Tarjetas nuevas de tus materias",h:"repaso"});
      else if(g&&r.parts)L.push({ok:1,t:"Repaso de hoy",s:"Meta cumplida",h:"repaso"})}
    /* el renglón del entrenador va después del repaso y antes de los temas de examen; con él (y con el de algoritmos) sube el tope de examen */
    let cas=null;try{cas=casosRen()}catch(e){}
    if(cas)L.push(cas);
    let alg=null;try{alg=algoRen()}catch(e){}
    if(alg)L.push(alg);
    const tope=3+(cas?1:0)+(alg?1:0);
    let X=[];try{X=Progreso.exams()}catch(e){}
    for(const o of X){if(!o.hoy||L.length>=tope)continue;const q=o.d===0?"es hoy":o.d===1?"es mañana":`en ${o.d} días`;
      if(!o.falta)L.push({ok:1,t:"Temas de "+o.e.name,s:`${o.hoy} de ${o.hoy} de hoy · examen ${q}`,h:"calendario"});
      else o.next.slice(0,2).forEach(t=>L.push({t,s:`Tema de examen: ${o.e.name}, ${q}`,h:"calendario"}))}
    /* materia de la que faltan subtemas: la del examen más cercano, la última que leíste o la más avanzada del semestre */
    const V=Progreso.vistos(),falta=x=>{const f=guideFile(x);return SUB&&SUB[f]&&SUB[f].some(t=>t[1].some(s=>!(V[f]||{})[s[1]]))?x:null},u=J("carrera-ultimo",null);let x=null;
    for(const o of X)if(!x){const m=guiaDe(o.e.name);x=m&&falta(m)}
    if(!x&&u){const m=guia(u.p);x=m&&falta(m)}
    if(!x)try{x=G.filter(y=>y.sem===semAct()&&falta(y)).sort((a,b)=>Object.keys(V[guideFile(b)]||{}).length-Object.keys(V[guideFile(a)]||{}).length)[0]}catch(e){}
    if(x){const f=guideFile(x),v=V[f]||{},T=SUB[f],n=Math.max(2,4-L.length),todos=T.flatMap(([c,s])=>s.map(z=>({c,s:z[0],k:z[1]})));
      const hechos=todos.filter(z=>v[z.k]===hoy).slice(-n);
      /* sigue en el tema donde te quedaste; si no, desde el principio */
      let i=u&&u.p===f?todos.findIndex(z=>z.k===u.k):-1;if(i<0)i=0;
      /* si el plan del examen pide temas para hoy, primero sus subtemas */
      const pide=X.filter(o=>o.falta&&guiaDe(o.e.name)===x).flatMap(o=>o.next.map(plano)).filter(t=>t.length>3),toca=z=>pide.some(t=>plano(z.c+" "+z.s).includes(t));
      const sig=[...todos.filter(toca),...todos.slice(i),...todos.slice(0,i)].filter((z,j,a)=>a.indexOf(z)===j).filter(z=>!v[z.k]).slice(0,n-hechos.length);
      for(const z of [...hechos,...sig])L.push({ok:v[z.k]?1:0,t:z.s||z.c,s:x.title+(z.c&&z.c!==z.s?" · "+z.c:""),h:"guia-"+x.id,k:z.k,c:z.s||z.c})}
    return L}
  function plan(){
    const hd=$("#homeToday"),b=$("#pjSig");if(!hd||!b||!window.Progreso||!Progreso.vistos)return;
    if(!SUB){subtemas().then(d=>{if(d)plan()});return}
    let s=$("#pjPlan");if(!s){s=document.createElement("section");s.id="pjPlan";s.className="pj-plan";s.setAttribute("aria-labelledby","pjPlanT");b.insertAdjacentElement("afterend",s);hd.classList.add("pj-cp");
      s.addEventListener("click",e=>{const a=e.target.closest("[data-i]");if(!a)return;abrir(s.__l[+a.dataset.i])})}
    const L=s.__l=armaPlan(),n=L.filter(o=>o.ok).length,fin=L.length&&n===L.length;s.hidden=!L.length;
    const h=`<div class="pj-ph"><h3 id="pjPlanT">Plan para hoy</h3><span>${fin?"Listo por hoy":`${n} de ${L.length}`}</span></div><ol>${L.map((o,i)=>`<li class="${o.ok?"ok":""}"><button type="button" data-i="${i}"><i aria-hidden="true">${o.ok?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':""}</i><span><strong>${esc(o.t)}</strong><small>${esc(o.s)}</small></span>${o.ok?'<span class="sr">Hecho</span>':""}<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></li>`).join("")}</ol>`;
    if(s.__h!==h){s.__h=h;s.innerHTML=h}
  }
  addEventListener("carrera-repaso-listo",plan);
  /* barra de estado del iPhone: transparente mientras se ve la portada */
  function alto(){root.classList.toggle("pj-alto",!root.classList.contains("pt-on")&&scrollY<hero.offsetHeight-90&&(!location.hash||location.hash==="#"))}
  addEventListener("scroll",alto,{passive:true});for(const ev of ["hashchange","popstate","resize"])addEventListener(ev,()=>setTimeout(alto,60));alto();


  /* al ver todos los subtemas del semestre actual: erupción especial, una sola vez por semestre */
  function cumbre(){
    const n=semAct(),c=J("carrera-cumbre",{})||{};if(avance()<1)return;const hd=$("#homeToday");
    if(!c[n]){c[n]=hoyD();try{localStorage.setItem("carrera-cumbre",JSON.stringify(c))}catch(e){}setTimeout(()=>erupcion("cumbre"),1500)}
    if(c[n]===hoyD()&&hd&&!$("#pjCumbre"))hd.insertAdjacentHTML("afterbegin",`<p id="pjCumbre" class="pj-cumbre" role="status"><strong>Llegaste a la cumbre.</strong> Ya viste todos los subtemas de ${n}º semestre.</p>`);
  }

  /* ---------- anillos ---------- */
  function anillos(){
    const t=$("#track");if(!t||!window.Progreso||!Progreso.porSemestre)return;const D=Progreso.porSemestre();t.classList.add("pj-tl");
    t.querySelectorAll(".tnode[data-sem]").forEach(n=>{const d=D[n.dataset.sem];if(!d||!d.n)return;const p=d.v?Math.max(1,Math.round(100*d.v/d.n)):0,dot=n.querySelector(".dot");
      let r=dot.querySelector(".pj-r"),l=n.querySelector(".pj-p");
      if(!r){n.classList.add("pj-an");dot.insertAdjacentHTML("beforeend",'<svg class="pj-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="45"/></svg>');r=dot.querySelector(".pj-r");l=document.createElement("span");l.className="pj-p";n.appendChild(l)}
      const c=r.lastElementChild;c.setAttribute("stroke-dasharray",(p*2.827).toFixed(1)+" 999");c.style.opacity=p?1:0;l.textContent=p+"%";
      if(!n.dataset.t0)n.dataset.t0=n.title;n.title=n.dataset.t0+` · ${d.v} de ${d.n} subtemas vistos`;n.setAttribute("aria-label",n.title)});
    if(!t.querySelector(".pj-ley"))t.insertAdjacentHTML("beforeend",'<p class="pj-ley">El anillo de cada semestre muestra los subtemas que ya viste en sus guías. <span></span></p>');
    const a=avance();t.querySelector(".pj-ley span").textContent=`La nieve de los volcanes baja con tu avance de ${semAct()}º semestre: llevas ${a>0&&a<.01?1:Math.floor(a*100)} %.`;
  }

  /* ---------- Original (paisaje) o Clásica ---------- */
  function modo(clasica){root.classList.toggle("pj",!clasica);mover();if(clasica){cancelAnimationFrame(raf);raf=0}else{W=0;acomodo();arranca()}
    if(window.__skyTick)__skyTick()}
  window.Paisaje={modo,erupcion,refresh:()=>todo(),seguir,abrir,planHoy:()=>subtemas().then(d=>d&&window.Progreso&&Progreso.vistos?armaPlan():[])};
  const todo=()=>{hoy();plan();anillos();nieve();cumbre()};
  const listo=()=>{mover();acomodo();todo();arranca()};
  if(document.readyState==="complete")listo();else{mover();acomodo();addEventListener("load",listo)}
  addEventListener("storage",e=>{if(!e.key||/^carrera-(ultimo|vistos|last-sem|calendario|plan-hist|banco-casos|plan-casos|algoritmos)$/.test(e.key)){clearTimeout(tT);tT=setTimeout(todo,150)}if(e.key==="carrera-portada")setTimeout(()=>modo(e.newValue==="clasica"),0)});
})();
