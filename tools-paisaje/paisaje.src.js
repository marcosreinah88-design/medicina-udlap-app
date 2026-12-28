/* Portada «Paisaje de Puebla» (dic 2026), fuente: tools-paisaje/paisaje.src.js
   - Es la portada Original. La anterior sigue en Configuración → Portada como «Clásica» (carrera-portada="clasica").
   - Relieve del Popo y el Izta en img/paisaje/ (tools-paisaje/terreno); el cielo lo decide tools-sky (clases dawn/dusk/night).
   - Humo suave siempre; cada 25–40 s ceniza (de día) o lava (amanecer, atardecer y noche). Quieto con Reducir movimiento.
   - Noche: Vía Láctea y estrellas dibujadas una sola vez en su propio lienzo (#pjEst); solo titilan las más brillantes.
   - «Hoy de un vistazo»: seguir donde me quedé (carrera-ultimo, lo escribe amboss.js en cada guía) y atajos.
   - Plan para hoy: una lista corta con el repaso (Repaso.hoy), los temas de examen que tocan (Progreso.exams) y los subtemas
     que faltan de esa materia (subtemas.json, tools-progreso/indice.py). No guarda nada: lo hecho sale de tu avance.
   - Nieve: baja desde las cumbres según los subtemas vistos del semestre actual; al completarlo hay una erupción especial (carrera-cumbre).
   - Temporadas: lluvia por la tarde de junio a septiembre, cempasúchil del 25 oct al 3 nov, más estrellas y fugaces en diciembre.
   - Un paisaje por estado (Configuración → Portada, carrera-portada-estado; vacío = Puebla): datos en estados.js, imágenes en
     img/estados/<id>-A|M.webp con las 4 horas apiladas (tools-paisaje/estados). Ahí no hay nieve de avance ni erupción (salvo Colima).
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
  /* per: silueta de los volcanes, 61 puntos en milésimas del alto del dibujo (de A-night.webp y M-night.webp) */
  let tT=0;
  const DIB={A:{a:790/2400,popo:[.5597,.066],izta:.8485,e:1,n:.36,per:[723,737,729,741,761,771,772,761,759,746,746,730,719,714,710,692,665,648,628,600,577,567,557,548,522,492,463,423,376,322,267,203,114,58,75,106,134,191,282,338,354,394,419,395,365,318,297,296,304,295,243,210,251,309,290,278,337,418,487,567,641]},M:{a:560/1170,popo:[.322,.195],izta:.7944,e:1.18,n:.24,per:[650,646,643,632,616,596,586,566,541,521,496,466,434,404,371,334,293,239,186,189,200,205,232,246,264,302,357,404,439,448,459,482,504,520,505,495,482,454,427,405,405,404,409,412,405,395,364,336,329,352,386,418,418,391,384,412,448,498,534,577,621]}};
  /* paisaje elegido: null es Puebla */
  const LSE="carrera-portada-estado",capa0=p1.innerHTML;
  const cualEst=()=>{let k="";try{k=localStorage.getItem(LSE)||""}catch(e){}const E=window.ESTADOS;return E&&Object.prototype.hasOwnProperty.call(E,k)&&E[k].A?k:""};
  let W=0,H=0,g=null,dpr=1,est0="";
  function vistePor(k,mob){
    if(k){root.dataset.est=k;const v=`url(img/estados/${k}-${mob?"M":"A"}.webp)`;if(root.style.getPropertyValue("--est")!==v)root.style.setProperty("--est",v)}
    else{delete root.dataset.est;root.style.removeProperty("--est")}
    if(k===est0)return;est0=k;
    if(k){p1.textContent=ESTADOS[k].l;const b=document.createElement("small");b.textContent=ESTADOS[k].n;p1.appendChild(b)}else p1.innerHTML=capa0;
  }
  function acomodo(){
    if(!on())return;
    W=cap.clientWidth;H=cap.clientHeight;if(!W||!H)return;
    const mob=innerWidth<=700,k=cualEst(),E=k&&ESTADOS[k][mob?"M":"A"];vistePor(k,mob);if(E)return acomodoEst(k,E,mob);const D=mob?DIB.M:DIB.A;
    /* computadora: el paisaje entero cabe a lo ancho (el Izta no se corta) y nada se estira */
    let w=mob?W*1.04:Math.max(W,900),h=w*D.a*D.e,x=mob?-W*.02:W-w;
    if(!mob){const m=1-D.popo[1];h=Math.min(h,(H-200)/m)}
    tierra.style.setProperty("--pjx",x+"px");tierra.style.setProperty("--pjw",w+"px");tierra.style.setProperty("--pjh",h+"px");tierra.style.removeProperty("bottom");
    g={v:1,k:"",x:x+w*D.popo[0],y:H-h+h*D.popo[1],h,S:mob?.62:Math.min(1.35,h/450),mob,n:D.n,x0:x,w,y0:H-h,per:D.per};
    g.top=D.popo[1];nieve();flores=null;p1.style.left=g.x+"px";p2.style.left=Math.min(W-58,x+w*D.izta)+"px";
    lienzo();
  }
  /* los demás estados: nada se estira; si la ventana es muy baja, lo que sobra se esconde por abajo */
  function acomodoEst(k,D,mob){
    const w=mob?W*1.04:Math.max(W,900),h=w*D.a,x=mob?-W*.02:W-w,baja=mob?0:Math.min(h*.24,Math.max(0,h-(H-190))),y0=H-h+baja,c=D.v||[D.u,.1];
    tierra.style.setProperty("--pjx",x+"px");tierra.style.setProperty("--pjw",w+"px");tierra.style.setProperty("--pjh",h+"px");tierra.style.bottom=-baja-2+"px";
    g={v:D.v?1:0,k,x:x+w*c[0],y:y0+h*c[1],h,S:(mob?.62:Math.min(1.35,h/450))*(D.v?.8:1),mob,n:0,top:c[1],x0:x,w,y0,per:D.per,f:D.f&&[x+w*D.f[0],y0+h*D.f[1]]};
    flores=null;p1.style.left=Math.min(W-90,Math.max(90,x+w*D.u))+"px";lienzo();
  }
  function lienzo(){
    const mob=g.mob;dpr=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    puffs=[];bombs=[];brasas=[];flows=[];ash=lava=glow=0;nubesC=[];cielo();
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
    const p=avance(),nv=tierra.querySelector(".pj-nieve");if(!nv||!g||g.k)return;nv.hidden=!p;if(!p)return;
    /* sin avance la nieve está donde siempre; de ahí baja hasta el pie de los volcanes */
    const y=100*(g.top+g.n+(.95-g.top-g.n)*Math.pow(p,1.1)),m=`linear-gradient(180deg,#000 ${(y-9).toFixed(1)}%,transparent ${(y+2).toFixed(1)}%)`;
    nv.style.webkitMaskImage=m;nv.style.maskImage=m;
  }
  /* ---------- temporadas ---------- */
  const ahora=()=>window.__skyNow?new Date(window.__skyNow):new Date();
  function temporada(){const d=ahora(),m=d.getMonth()+1,n=d.getDate(),h=d.getHours();
    if(m===10&&n>=25||m===11&&n<=3)return"muertos";if(m===12)return"estrellas";if(m>=6&&m<=9&&h>=15&&h<22)return"lluvia";return""}
  let tmp="",gotas=[],petalos=[],fugaz=null,sigF=6,flores=null,flor=null;
  function cempa(){/* una flor de cempasúchil: capas de pétalos rizados, de oscuro a claro */
    const c=document.createElement("canvas");c.width=c.height=72;const q=c.getContext("2d");q.translate(36,36);
    [[33,15,"#b84a0c"],[28,14,"#d9640f"],[22,12,"#ee7d16"],[15,10,"#f79a2a"],[8,6,"#fbb848"]].forEach(([r,n,col],k)=>{for(let i=0;i<n;i++){const a=6.283*i/n+k*.35;q.save();q.rotate(a);q.fillStyle=col;q.beginPath();q.ellipse(r*.66,0,r*.36,r*.2,0,0,6.3);q.fill();q.strokeStyle="rgba(120,40,0,.28)";q.lineWidth=.8;q.stroke();q.restore()}});
    return c}
  function tiempo(dt){
    const t=temporada();if(t!==tmp){tmp=t;gotas=[];petalos=[];fugaz=null;cielo();flores=null;cap.classList.toggle("pj-muertos",t==="muertos")}
    if(t==="lluvia"){if(!gotas.length)gotas=Array.from({length:g.mob?60:130},()=>({x:R(0,W),y:R(-H,H),l:R(9,20),v:R(520,760),a:R(.1,.3)}));
      for(const d of gotas){d.y+=d.v*dt;d.x-=d.v*.1*dt;if(d.y>H){d.y=-20;d.x=R(0,W*1.1)}}}
    if(t==="muertos"){const N=g.mob?9:16;while(petalos.length<N)petalos.push({x:R(0,W),y:R(-H*.4,H*.9),v:R(14,26),f:R(0,6),s:R(2.4,4.4)});
      for(const p of petalos){p.f+=dt;p.y+=p.v*dt;p.x+=(6+Math.sin(p.f*1.3)*14)*dt;if(p.y>H||p.x>W+10){p.y=-10;p.x=R(-20,W)}}}
    /* fugaces: de noche, más seguido en diciembre */
    if(t!=="lluvia"&&!RM.matches&&esc4()==="night"){sigF-=dt;if(sigF<0){sigF=t?R(8,16):R(18,34);const s=g.mob?.6:1;fugaz={x:W*R(.4,.95),y:H*R(.03,.16),vx:-R(380,560)*s,vy:R(120,210)*s,t:0,d:R(.8,1.2)}}}
    if(fugaz){fugaz.t+=dt;fugaz.x+=fugaz.vx*dt;fugaz.y+=fugaz.vy*dt;if(fugaz.t>fugaz.d)fugaz=null}
  }
  function pintaTiempo(){
    if(tmp==="lluvia"&&!RM.matches){cx.globalAlpha=1;cx.fillStyle="rgba(20,32,44,.16)";cx.fillRect(0,0,W,H);cx.strokeStyle="#dfeaf0";cx.lineWidth=1;for(const a of [.13,.24]){cx.globalAlpha=a;cx.beginPath();for(const d of gotas)if((d.a>.2)===(a>.2)){cx.moveTo(d.x,d.y);cx.lineTo(d.x-d.l*.1,d.y+d.l)}cx.stroke()}}
    if(tmp==="muertos"){flor=flor||cempa();
      if(!flores){flores=[];const paso=g.mob?15:21;for(let f=0;f<2;f++)for(let x=-10;x<W+20;x+=paso)flores.push([x+R(-4,4)+f*paso/2,H-(f?5:15)*(g.mob?.8:1)+R(-4,3),R(20,30)*(g.mob?.78:1),R(0,6)])}
      cx.globalAlpha=1;for(const[x,y,s,a]of flores){cx.save();cx.translate(x,y);cx.rotate(a);cx.drawImage(flor,-s/2,-s/2,s,s);cx.restore()}
      if(esc4()==="night"){cx.fillStyle="rgba(8,12,28,.35)";cx.globalCompositeOperation="source-atop";cx.fillRect(0,H-34,W,34);cx.globalCompositeOperation="source-over"}
      if(!RM.matches)for(const p of petalos){cx.globalAlpha=.85;cx.fillStyle=p.s>3.4?"#f28a1e":"#e06a12";cx.save();cx.translate(p.x,p.y);cx.rotate(p.f);cx.beginPath();cx.ellipse(0,0,p.s,p.s*(.35+.3*Math.abs(Math.sin(p.f*1.7))),0,0,6.3);cx.fill();cx.restore()}}
    cx.globalAlpha=1;
  }
  /* ---------- noche: Vía Láctea y estrellas ---------- */
  const est=document.createElement("canvas");est.id="pjEst";cap.insertBefore(est,tierra);
  const azar=s=>()=>(s=s*16807%2147483647)/2147483647;
  /* alto de la silueta en x, y recorte del cielo (arriba) o de la montaña (abajo) */
  const cima=x=>{const f=cl((x-g.x0)/g.w)*60,i=Math.min(59,f|0);return g.y0+g.h*(g.per[i]+(g.per[i+1]-g.per[i])*(f-i))/1000};
  function silueta(q,arriba){q.beginPath();for(let i=0;i<=60;i++){const X=g.x0+g.w*i/60;i?q.lineTo(X,g.y0+g.h*g.per[i]/1000):q.moveTo(X,g.y0+g.h*g.per[0]/1000)}const y=arriba?-10:H+10;q.lineTo(g.x0+g.w,y);q.lineTo(g.x0,y);q.closePath()}
  /* qué tan dentro de la franja está (u,v de 0 a 1): sube de la derecha del Izta al centro de arriba y deja libre el nombre */
  const franja=(u,v)=>{const ax=g.mob?1.05:1.04,ay=.66,dx=g.mob?-.95:-.62,dy=-.78,L=Math.hypot(dx,dy);return[((u-ax)*dy-(v-ay)*dx)/L,((u-ax)*dx+(v-ay)*dy)/L]};
  const TONO=["#cfdcff","#ffffff","#fff1d6","#ffd9b0"];
  let vivas=[],brillos=null,cieloK="",via=null,viaK=null;
  function lechosa(){/* nubes de la Vía Láctea en chico; al ampliarse quedan suaves */
    const w=240,h=136,c=document.createElement("canvas");c.width=w;c.height=h;const q=c.getContext("2d"),im=q.createImageData(w,h),rn=azar(91),P=Array.from({length:4096},rn);
    const no=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=sm(x-i),b=sm(y-j),f=(m,n)=>P[(n&63)*64+(m&63)];return(f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b};
    const fb=(x,y)=>.52*no(x,y)+.27*no(x*2.1+7,y*2.1+3)+.14*no(x*4.3+1,y*4.3+9)+.07*no(x*8.7,y*8.7+5);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h,[d,l]=franja(u,v),x=u*9,y=v*5.4,n=fb(x,y),e=d+(n-.5)*.09;
      const cuerpo=Math.exp(-e*e/.016),nucleo=Math.exp(-e*e/.0035)*Math.exp(-Math.pow((l-.3)/.34,2)),polvo=Math.exp(-Math.pow((d-.012+(fb(x*1.6+20,y*1.6)-.5)*.13)/.026,2))*cl(.2+1.5*(fb(x*2+40,y*2+11)-.25));
      const a=cl((cuerpo*(.16+.62*cl((n-.28)*1.9))+nucleo*.34)*(1-.78*polvo)),k=cl(nucleo*1.2),o=(j*w+i)*4;
      im.data[o]=136+88*k;im.data[o+1]=152+44*k;im.data[o+2]=214-4*k;im.data[o+3]=255*a*.66}
    q.putImageData(im,0,0);return c}
  function brillo(col){const c=document.createElement("canvas");c.width=c.height=64;const q=c.getContext("2d"),d=q.createRadialGradient(32,32,0,32,32,32);
    d.addColorStop(0,"#fff");d.addColorStop(.07,"#fff");d.addColorStop(.14,col+"88");d.addColorStop(.4,col+"1c");d.addColorStop(1,col+"00");q.fillStyle=d;q.fillRect(0,0,64,64);return c}
  function cielo(){
    if(!g||esc4()==="day")return;const dic=temporada()==="estrellas",k=[W,H,dic,g.mob,g.k].join();if(k===cieloK)return;cieloK=k;
    brillos=brillos||TONO.map(brillo);if(viaK!==g.mob){viaK=g.mob;via=lechosa()}
    est.width=Math.round(W*dpr);est.height=Math.round(H*dpr);const q=est.getContext("2d"),rn=azar(4211);for(let i=0;i<9;i++)rn();q.setTransform(dpr,0,0,dpr,0,0);
    q.imageSmoothingQuality="high";q.globalAlpha=g.mob?.8:1;q.drawImage(via,0,0,W,H);
    const N=Math.min(3600,W*H/(g.mob?340:400))*(dic?1.25:1)|0;vivas=[];const M=(g.mob?20:46)*(dic?1.5:1);
    /* polvo de estrellas: tres de cada cinco caen dentro de la franja */
    for(let i=0;i<N;i++){let u=rn(),v=rn();const[d]=franja(u,v);if(i%5<3&&rn()>Math.exp(-d*d/.014)+.03)continue;
      const m=Math.pow(rn(),5),z=.8+m*1.25;q.globalAlpha=.3+.38*rn()+.32*m;q.fillStyle=TONO[rn()*4|0];q.beginPath();q.arc(u*W,v*H,z*.62,0,6.3);q.fill()}
    /* las brillantes: pocas, con halo y color; éstas titilan */
    for(let i=0,j=0;vivas.length<M&&j<900;j++){const x=rn()*W,y=rn()*H*.86,m=Math.pow(rn(),3.2),c=rn()*4|0,f=rn()*6.3,ve=.5+rn()*1.5;if(y>cima(x)-14||vivas.some(e=>Math.hypot(e.x-x,e.y-y)<26))continue;vivas.push({x,y,r:(g.mob?3.6:4.4)+m*(g.mob?7:11),c,f,v:ve})}
  }
  function pintaNoche(){
    const k={night:1,dusk:.4,dawn:.28,day:0}[esc4()];if(!k||tmp==="lluvia"||!brillos)return;
    for(const e of vivas){const t=RM.matches?.6:.5+.5*Math.sin(e.f+lt*e.v)*Math.sin(e.f*2+lt*e.v*.37);cx.globalAlpha=k*(.5+.5*t);const z=e.r*(.88+.16*t);cx.drawImage(brillos[e.c],e.x-z,e.y-z,2*z,2*z)}
    if(fugaz){const a=Math.sin(Math.PI*cl(fugaz.t/fugaz.d)),l=.26,x2=fugaz.x-fugaz.vx*l,y2=fugaz.y-fugaz.vy*l,n=Math.hypot(fugaz.vx,fugaz.vy),px=-fugaz.vy/n*1.3,py=fugaz.vx/n*1.3;
      cx.save();silueta(cx,1);cx.clip();const d=cx.createLinearGradient(fugaz.x,fugaz.y,x2,y2);d.addColorStop(0,`rgba(255,252,240,${.95*a})`);d.addColorStop(.25,`rgba(206,222,255,${.5*a})`);d.addColorStop(1,"rgba(180,200,255,0)");
      cx.globalAlpha=1;cx.fillStyle=d;cx.beginPath();cx.moveTo(fugaz.x+px,fugaz.y+py);cx.lineTo(x2,y2);cx.lineTo(fugaz.x-px,fugaz.y-py);cx.fill();cx.globalAlpha=a;cx.drawImage(brillos[1],fugaz.x-8,fugaz.y-8,16,16);cx.restore()}
    cx.globalAlpha=1}
  let nubesC=[],spr=null,sprK="",puffs=[],bombs=[],brasas=[],flows=[],acc=0,ash=0,lava=0,lt=0,glow=0,edad=0;
  /* bocanadas dibujadas una sola vez por escena: lóbulos con luz arriba y sombra abajo */
  function nubes(pal){return [3,17,29,41].map(sd=>{const c=document.createElement("canvas");c.width=c.height=192;const q=c.getContext("2d");q.scale(1.5,1.5);let s=sd;
    const rnd=()=>(s=s*16807%2147483647)/2147483647,mx=(k,a)=>`rgba(${pal[0].map((v,i)=>Math.round(v+(pal[1][i]-v)*k))},${a})`;for(let i=0;i<5;i++)rnd();
    const L=Array.from({length:46},()=>{const a=rnd()*6.28,d=Math.sqrt(rnd())*41;return[64+Math.cos(a)*d,64+Math.sin(a)*d*.88,7+rnd()*13]}).sort((a,b)=>b[1]-a[1]);
    for(const[x,y,r]of L){const k=cl((92-y)/60-(x-64)/140),d=q.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);d.addColorStop(0,mx(.15+.85*k,.62));d.addColorStop(.6,mx(.6*k,.34));d.addColorStop(1,mx(.4*k,0));q.fillStyle=d;q.fillRect(x-r,y-r,2*r,2*r)}
    return c})}
  /* estados: nubes tenues que cruzan despacio por detrás del paisaje, y el haz del faro de Mazatlán */
  function nubesPaso(dt){
    if(!nubesC.length){const n=g.mob?3:5;for(let i=0;i<n;i++){const y=H*R(.10,.34)*(g.mob?.8:1)+(g.mob?H*.28:0),r=(g.mob?26:58)*R(.8,1.3);nubesC.push({x:W*(i+R(.1,.9))/n,y,v:R(2.5,5)*(g.mob?.6:1),a:R(.10,.2)*(g.mob?.55:1),L:Array.from({length:9},(_,j)=>[(j-4)*r*.62+R(-.2,.2)*r,R(-.22,.16)*r*(1-Math.abs(j-4)/6),r*(1.15-Math.abs(j-4)*.17)*R(.8,1.1),Math.random()*4|0]),w:r*4})}}
    for(const n of nubesC){n.x+=n.v*dt;if(n.x-n.w>W)n.x=-n.w}
  }
  function pintaNubes(){
    if(!nubesC.length||!spr)return;const k={day:1,dawn:1,dusk:.9,night:.5}[esc4()];cx.save();silueta(cx,1);cx.clip();
    for(const n of nubesC){cx.globalAlpha=n.a*k;for(const[x,y,r,i]of n.L)cx.drawImage(spr.s[i],n.x+x-r,n.y+y-r*.55,2*r,1.1*r)}
    cx.restore();cx.globalAlpha=1}
  function pintaFaro(){
    if(!g.f)return;const e=esc4();if(e==="day")return;const k=e==="night"?1:.55,[x,y]=g.f,s=g.mob?.55:1,t=RM.matches?.6:lt*.5,c=Math.cos(t),l=(120+300*Math.abs(c))*s,an=15*s;
    cx.globalCompositeOperation="lighter";
    for(const d of [1,-1]){const X=x+d*Math.sign(c||1)*l,q=cx.createLinearGradient(x,y,X,y);q.addColorStop(0,`rgba(255,240,200,${(d>0?.5:.28)*k*(.35+.65*Math.abs(c))})`);q.addColorStop(1,"rgba(255,240,200,0)");cx.fillStyle=q;cx.beginPath();cx.moveTo(x,y-1.5);cx.lineTo(X,y-an);cx.lineTo(X,y+an*.7);cx.lineTo(x,y+1.5);cx.fill()}
    const b=(9+16*Math.pow(Math.abs(Math.sin(t)),6))*s;cx.globalAlpha=k;if(brillos)cx.drawImage(brillos[2],x-b,y-b,2*b,2*b);cx.globalAlpha=1;cx.globalCompositeOperation="source-over"}
  /* fuerza de la erupción (0 a 1): arranca, late como fuente y se va apagando */
  const fuerza=()=>lava>0?sm(edad/1.1)*sm(lava/3)*(.7+.3*Math.sin(edad*2.1)*Math.sin(edad*.83+1)):0;
  function paso(dt){
    const S=g.S,sc=esc4();if(sprK!==sc){sprK=sc;spr={s:nubes(PAL[sc]),a:nubes(CEN[sc])};cielo()}
    lt+=dt;edad+=dt;tiempo(dt);if(g.k)nubesPaso(dt);if(!g.v)return;ash-=dt;lava-=dt;const F=fuerza(),A=ash>0?sm(ash/1.5):0,b=A>0||F>.15,m=g.mob;
    acc+=dt*(b?(m?9:17)*Math.max(A,.45+.4*F):4.5);
    /* columna: sale rápido, se frena, se ensancha y el viento la recuesta al subir */
    while(acc>1){acc--;const z=b&&(A||Math.random()<.8);puffs.push({x:g.x+R(-7,7)*S,y:g.y+R(0,5)*S,vx:R(-5,6)*S,vy:-(z?R(95,165)*(m?.62:1)*(.7+.3*Math.max(A,F)):R(20,30))*S,r:(z?R(8,14):R(6,10))*S,gr:(z?R(10,17):R(5,8))*S,a:z?.92:.5,l:z?R(8,12):R(8,11),t:0,b:z,i:Math.random()*4|0,rot:R(0,6)})}
    for(const q of puffs){q.t+=dt;q.vy+=((q.b?-17:-12)*S-q.vy)*dt*(q.b?.95:.75);const al=cl((g.y-q.y)/(170*S));q.vx+=((q.b?(m?14:12)+52*al:26)*S-q.vx)*dt*.45;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.gr*dt*(1-q.t/q.l*.5)}
    puffs=puffs.filter(q=>q.t<q.l);
    glow+=(Math.max(F*1.05,({day:0,dawn:.2,dusk:.38,night:.45})[sc])-glow)*dt*(F?2.6:.7);
    /* fuente de fragmentos incandescentes: unos se apagan en el aire y otros ruedan por la ladera */
    if(F>.1){let n=dt*(m?34:85)*F;while(n>0){if(Math.random()<n&&bombs.length<(m?70:190)){const a=R(-.42,.42)*R(.35,1.15),v=R(70,215)*S*(.55+.45*F);bombs.push({x:g.x+R(-6,6)*S,y:g.y+2,vx:Math.sin(a)*v+4*S,vy:-Math.cos(a)*v,l:R(1.7,3.6),t:0,s:R(.7,2)*Math.max(.8,S),f:Math.pow(Math.random(),1.4)*105*S})}n--}}
    for(const e of bombs){e.t+=dt;e.vy+=135*S*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.vy>0&&e.y>cima(e.x)+e.f){e.t=99;if(brasas.length<(m?50:140))brasas.push({x:e.x,y:e.y,d:(e.x-g.x)/(60*S)+R(-.25,.25),v:R(14,46)*S,l:R(1.8,4.6),t:0,s:e.s})}}
    bombs=bombs.filter(e=>e.t<e.l);
    for(const e of brasas){e.t+=dt;e.v*=1-.35*dt;const k=Math.max(-1.1,Math.min(1.1,e.d));e.x+=e.v*k*dt;e.y=Math.max(e.y+e.v*dt,cima(e.x)+1)}brasas=brasas.filter(e=>e.t<e.l);
    for(const f of flows)f.t+=dt;flows=flows.filter(f=>f.t<22);
  }
  /* coladas: bajan por las barrancas, delgadas y desiguales; la cabeza va al rojo vivo y detrás se enfría */
  const COL=[[-.05,-.25,.6,0],[.0,-.06,.42,1.4],[.03,.1,.76,.5],[.06,.24,.36,2.2],[.09,.42,.5,1]];
  /* color según qué tan caliente está (0 a 1) */
  const CAL=[[96,20,10],[186,48,16],[242,107,33],[255,176,84],[255,238,190]],calor=k=>{k=cl(k)*4;const i=Math.min(3,k|0),f=k-i;return CAL[i].map((v,j)=>Math.round(v+(CAL[i+1][j]-v)*f)).join()};
  let luz=null;/* mancha de luz naranja, una sola vez */
  function mancha(){const c=document.createElement("canvas");c.width=c.height=128;const q=c.getContext("2d"),d=q.createRadialGradient(64,64,0,64,64,64);for(const[p,a]of [[0,1],[.12,.72],[.3,.36],[.55,.12],[1,0]])d.addColorStop(p,`rgba(255,122,48,${a})`);q.fillStyle=d;q.fillRect(0,0,128,128);return c}
  const alumbra=(x,y,rx,ry,a)=>{cx.globalAlpha=Math.min(1,a);cx.drawImage(luz,x-rx,y-ry,2*rx,2*ry)};
  function colada(f,b,S){
    const vida=1-sm((f.t-13)/8);
    COL.forEach(([x0,dx,len,esp],j)=>{const pr=1-Math.pow(1-cl((f.t-esp)/11),1.8),n=64*pr*len|0;if(n<2||vida<=0)return;const X=[],Y=[];
      for(let i=0;i<=n;i++){const q=i/64;X.push(g.x+x0*120*S+dx*b*Math.pow(q*1.5,.93)+(Math.sin(q*19+j*2)*3+Math.sin(q*43+j*5)*1.7+Math.sin(q*97+j)*.7)*S*cl(q*7));Y.push(g.y+5*S+q*b*1.5)}
      const an=i=>S*(1.1+1.5*i/64+.8*Math.sin(i*.63+j*3)*Math.sin(i*.29))*(j%2?.7:1);
      cx.globalCompositeOperation="lighter";for(let i=2;i<=n;i+=5)alumbra(X[i],Y[i],17*S,13*S,.17*vida);
      cx.globalCompositeOperation="source-over";
      for(const paso of [0,1])for(let i=1;i<=n;i++){const cab=Math.exp(-(n-i)/9),pul=.5+.5*Math.sin(i*.55-lt*2.4+j*2),k=cl(.34+.2*pul*Math.sin(i*1.7+j)+.5*cab+.26*Math.exp(-i/10))*vida;
        cx.globalAlpha=vida*(paso?.95:.6);cx.strokeStyle=`rgb(${paso?calor(k+.12):calor(k*.42)})`;cx.lineWidth=Math.max(.7,an(i)*(paso?.62:1.7));cx.beginPath();cx.moveTo(X[i-1],Y[i-1]);cx.lineTo(X[i],Y[i]);cx.stroke()}
    });cx.globalAlpha=1}
  function pinta(){
    cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);const S=g.S,b=(H-g.y)*.6;pintaNoche();luz=luz||mancha();cx.lineCap="round";if(g.k){pintaNubes();pintaFaro();if(!g.v){if(tmp&&tmp!=="estrellas")pintaTiempo();return}}
    const viva=glow*(RM.matches?1:.9+.1*Math.sin(lt*5)*Math.sin(lt*2.3)),fz=cl((glow-.45)/.55);
    if(glow>.02){cx.globalCompositeOperation="lighter";
      cx.save();silueta(cx,1);cx.clip();alumbra(g.x,g.y-8*S,(95+170*fz)*S,(85+150*fz)*S,(.5+.35*fz)*viva);cx.restore();
      /* la nieve de arriba se pinta con la luz del cráter */
      cx.save();silueta(cx,0);cx.clip();alumbra(g.x,g.y+4*S,(60+90*fz)*S,(55+135*fz)*S,(.36+.62*fz)*viva);cx.restore();cx.globalCompositeOperation="source-over"}
    for(const f of flows)colada(f,b,S);
    for(const q of puffs){const al=q.a*sm(q.t/(q.b?.35:.9))*(1-sm((q.t/q.l-.25)/.75));cx.globalAlpha=al;cx.save();cx.translate(q.x,q.y);cx.rotate(Math.sin(q.rot)*.4+q.t*.03);cx.drawImage((q.b?spr.a:spr.s)[q.i],-q.r*1.3,-q.r*1.3,q.r*2.6,q.r*2.6);cx.restore();
      /* la base de la columna se alumbra desde abajo */
      if(fz>.05&&q.b){const k=1-(g.y-q.y)/(150*S);if(k>0){cx.globalCompositeOperation="lighter";alumbra(q.x,q.y+q.r*.35,q.r*1.05,q.r*.9,.95*k*k*fz*al);cx.globalCompositeOperation="source-over"}}}
    cx.globalCompositeOperation="lighter";
    if(fz>.05)alumbra(g.x,g.y-12*S,30*S,44*S,.85*fz*viva);
    for(const e of bombs){const k=1-e.t/e.l;cx.globalAlpha=Math.min(1,k*2.2);cx.strokeStyle=`rgb(${calor(.18+k*.85)})`;cx.lineWidth=e.s;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x-e.vx*.045,e.y-e.vy*.045);cx.stroke()}
    for(const e of brasas){const k=1-e.t/e.l;cx.globalAlpha=Math.min(1,k*1.8);cx.strokeStyle=`rgb(${calor(.1+k*.7)})`;cx.lineWidth=e.s;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x-e.v*.1*Math.max(-1.1,Math.min(1.1,e.d)),e.y-e.v*.1);cx.stroke()}
    cx.globalCompositeOperation="source-over";cx.globalAlpha=1;
    if(tmp&&tmp!=="estrellas")pintaTiempo();
  }
  /* solo con la portada a la vista: 30 cuadros por segundo; en el cel 20 mientras solo hay humo, y se detiene mientras deslizas */
  let raf=0,last=0,vista=true,sig=0,desl=0;
  addEventListener("scroll",()=>{desl=performance.now()},{passive:true});
  const puede=()=>on()&&g&&vista&&!document.hidden&&!RM.matches&&(typeof current==="undefined"||current===null)&&!document.querySelector(".cal:not([hidden])");
  function cuadro(t){raf=0;if(!puede()){return}
    const dt=(t-last)/1000,q=g.mob&&!(lava>0||ash>0||flows.length||brasas.length||bombs.length||tmp==="lluvia"||fugaz);
    if(g.mob&&t-desl<160)last=t;else if(dt>=(q?.048:.031)){last=t;paso(Math.min(.07,dt));pinta();if(!sig)sig=lt+9;if(lt>sig){sig=lt+R(25,40);if(g.v)erupcion()}}
    /* en el cel el siguiente cuadro se pide con reloj: pedirlo en cada refresco de pantalla gastaba batería aunque no se dibujara */
    if(g.mob)raf=setTimeout(()=>{raf=requestAnimationFrame(cuadro)},q?30:14);else raf=requestAnimationFrame(cuadro)}
  function arranca(){if(!raf&&puede()){last=performance.now();raf=requestAnimationFrame(cuadro)}}
  function erupcion(tipo){if(RM.matches||!g||!g.v)return;
    if(tipo==="cumbre"){edad=0;lava=22;ash=5;flows.push({t:0});setTimeout(()=>flows.push({t:0}),9000);return}
    if((tipo||(esc4()==="day"?"ceniza":"lava"))==="ceniza")ash=6;else{edad=0;lava=12;if(!flows.length)flows.push({t:-.6})}}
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
    const a=avance();t.querySelector(".pj-ley span").textContent=cualEst()?"":`La nieve de los volcanes baja con tu avance de ${semAct()}º semestre: llevas ${a>0&&a<.01?1:Math.floor(a*100)} %.`;
  }

  /* ---------- Original (paisaje) o Clásica ---------- */
  function modo(clasica){root.classList.toggle("pj",!clasica);mover();if(clasica){cancelAnimationFrame(raf);raf=0}else{W=0;acomodo();arranca()}
    if(window.__skyTick)__skyTick()}
  /* cambia el paisaje de estado ("" o "pue" = Puebla) sin recargar */
  function estado(){if(!on()){vistePor(cualEst(),innerWidth<=700);return}W=0;acomodo();anillos();nieve();arranca()}
  window.Paisaje={modo,estado,erupcion,refresh:()=>todo(),seguir,abrir,planHoy:()=>subtemas().then(d=>d&&window.Progreso&&Progreso.vistos?armaPlan():[])};
  const todo=()=>{hoy();plan();anillos();nieve();cumbre()};
  const listo=()=>{mover();acomodo();todo();arranca()};
  if(document.readyState==="complete")listo();else{mover();acomodo();addEventListener("load",listo)}
  addEventListener("storage",e=>{if(!e.key||/^carrera-(ultimo|vistos|last-sem|calendario|plan-hist|banco-casos|plan-casos|algoritmos)$/.test(e.key)){clearTimeout(tT);tT=setTimeout(todo,150)}if(!e.key||e.key===LSE)setTimeout(estado,0);if(e.key==="carrera-portada")setTimeout(()=>modo(e.newValue==="clasica"),0)});
})();
