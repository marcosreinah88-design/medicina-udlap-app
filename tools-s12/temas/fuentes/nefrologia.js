/* ============ 1. FENa ============ */
function wFENa(){
 var C=card("fena","¿Prerrenal o necrosis tubular?","Escribe los valores de sangre y orina.","#0f7c86"),res=mkRes();
 var a=num({label:"Na en orina (mEq/L)",min:1,max:300,value:12,on:calc}),b=num({label:"Na en sangre (mEq/L)",min:90,max:190,value:138,on:calc}),c=num({label:"Creatinina en orina (mg/dL)",min:1,max:500,value:110,on:calc}),d=num({label:"Creatinina en sangre (mg/dL)",min:.1,max:30,value:2.4,on:calc});
 var u=num({label:"Urea o BUN en orina (opcional)",min:0,max:5000,on:calc}),v=num({label:"Urea o BUN en sangre (opcional)",min:0,max:500,on:calc}),di=sw("Tomó **diurético**",{on_:calc});
 function calc(){var A=a.get(),B=b.get(),K=c.get(),D=d.get();if(!(A>0&&B>0&&K>0&&D>0)){setRes(res,"info",'<p class="rh">Faltan datos</p><p class="sm">Se necesitan los cuatro primeros.</p>');return}
  var f=A*D/(B*K)*100,U=u.get(),V=v.get(),fu=U>0&&V>0?U*D/(V*K)*100:null,use=di.i.checked;
  var s,t;if(use){if(fu==null){s="warn";t="Con diurético usa la urea"}else{s=fu<35?"ok":"bad";t=fu<35?"Orienta a prerrenal":"Orienta a daño tubular"}}
  else{s=f<1?"ok":f>2?"bad":"warn";t=f<1?"Orienta a prerrenal":f>2?"Orienta a necrosis tubular":"Zona gris (1-2 %)"}
  setRes(res,s,'<p class="rh"><span class="big">'+fmt(f,2)+' %</span> '+t+'</p>'+(fu!=null?'<p>Fracción excretada de urea: <b>'+fmt(fu,1)+' %</b> (&lt;35 % = prerrenal).</p>':"")+(use&&fu==null?"<p>La FENa sube con furosemida o tiazida. Llena urea o BUN de orina y sangre, las dos en la misma unidad.</p>":"")+'<p class="sm">También sale &lt;1 % con contraste, rabdomiólisis y glomerulonefritis: siempre ve el sedimento.</p>')}
 C.b.append(el("div",{class:"cd-row"},[a.w,b.w]),el("div",{class:"cd-row"},[c.w,d.w]),el("div",{class:"cd-row"},[u.w,v.w]),el("div",{class:"cd-grid one"},[di.l]),res);calc();return C.root}

/* ============ 2. Hiponatremia en tres pasos ============ */
function wHipoNa(){
 var C=card("hipona","Tres pasos de la hiponatremia","Corrige por glucosa y sigue la orina.","#2f6db0"),res=mkRes();
 var n=rng({label:"Sodio sérico",min:105,max:134,value:122,fmt:function(v){return v+" mEq/L"},on:function(){calc()}}),g=rng({label:"Glucosa",min:70,max:900,step:10,value:100,fmt:function(v){return v+" mg/dL"},on:function(){calc()}});
 var o=rng({label:"Osmolaridad urinaria",min:50,max:900,step:10,value:450,fmt:function(v){return v+" mOsm/kg"},on:function(){calc()}}),u=rng({label:"Sodio urinario",min:5,max:120,value:55,fmt:function(v){return v+" mEq/L"},on:function(){calc()}});
 var e=sw("Tiene **edema**",{on_:calc}),gr=sw("**Convulsiona** o está en coma",{on_:calc,cls:"bad"});
 function calc(){var N=n.get(),G=g.get(),cor=G>100?N+1.6*(G-100)/100:N,h="";
  if(gr.i.checked){setRes(res,"bad",'<p class="rh">Salina al 3 % ya</p><p>Bolo de <b>100-150 mL</b> en 10-20 min; se repite hasta 3 veces. Meta: subir <b>4-6 mEq/L</b> en las primeras horas y no más de <b>8-10 en 24 h</b>. La causa se busca después.</p>');return}
  if(cor>=135){setRes(res,"info",'<p class="rh">Es por la glucosa</p><p>Sodio corregido: <b>'+fmt(cor)+'</b>. Trata la hiperglucemia.</p>');return}
  if(o.get()<=100)h='<p class="rh">Vasopresina apagada</p><p>Orina diluida: <b>polidipsia</b> o pocos solutos («té y pan», cerveza). Menos agua y mejor dieta.</p>';
  else if(u.get()<30)h=e.i.checked?'<p class="rh">Hipervolémica</p><p>Insuficiencia cardiaca, cirrosis o nefrótico: restringir agua y sal, diurético.</p>':'<p class="rh">Hipovolémica</p><p>Vómito, diarrea, sudor: <b>solución salina 0.9 %</b>. Vigila que no suba de golpe.</p>';
  else h=e.i.checked?'<p class="rh">Edema con sodio urinario alto</p><p>Diurético o enfermedad renal.</p>':'<p class="rh">SIADH, si está euvolémico</p><p>Descarta <b>tiazidas</b>, hipotiroidismo y falta de cortisol. <b>Restringe agua</b>; la salina 0.9 % puede empeorarlo.</p>';
  setRes(res,"warn",h+(G>100?'<p class="sm">Sodio corregido por glucosa: '+fmt(cor)+' mEq/L.</p>':""))}
 C.b.append(el("div",{class:"cd-two"},[el("div",{},[n.w,g.w]),el("div",{},[o.w,u.w])]),el("div",{class:"cd-grid wide"},[e.l,gr.l]),res);[n,g,o,u].forEach(function(x){x.upd()});return C.root}

/* ============ 3. Déficit de agua libre ============ */
function wAgua(){
 var C=card("agua","Cuánta agua le falta","Para hipernatremia, ya sin choque.","#2f6db0"),res=mkRes();
 var n=rng({label:"Sodio sérico",min:146,max:185,value:160,fmt:function(v){return v+" mEq/L"},on:function(){calc()}}),p=rng({label:"Peso",min:35,max:140,value:70,fmt:function(v){return v+" kg"},on:function(){calc()}});
 var q=sel({label:"Agua corporal",opts:[{t:"Hombre · 60 %"},{t:"Mujer u hombre mayor · 50 %"},{t:"Mujer mayor · 45 %"}],on:function(){calc()}});
 function calc(){var N=n.get(),k=[.6,.5,.45][q.get()],d=p.get()*k*(N/140-1),dias=Math.max(1,Math.ceil((N-140)/10));
  setRes(res,N>=160?"bad":"warn",'<p class="rh"><span class="big">'+fmt(d)+' L</span> de déficit</p><p>Repártelo en unos <b>'+dias+' día'+(dias>1?"s":"")+'</b> (bajar máximo 10 mEq/L por día) y <b>súmale</b> lo que sigue perdiendo en orina, evacuaciones y piel.</p><p class="sm">Se da como agua por boca o sonda, o glucosa al 5 %. Revisa el sodio cada 4-6 h.</p>')}
 C.b.append(el("div",{class:"cd-two"},[el("div",{},[n.w,p.w]),el("div",{},[q.w])]),res);n.upd();p.upd();return C.root}

/* ============ 4. Potasio y ECG ============ */
function wK(){
 var C=card("k","Mueve el potasio y mira el corazón","Es un trazo de estudio: en la vida real el ECG puede salir normal con potasio muy alto.","#c2611f"),res=mkRes(),fig=el("div",{class:"cd-ecg"});
 var k=rng({label:"Potasio sérico",min:2,max:9,step:.1,value:4.2,fmt:function(v){return fmt(v)+" mEq/L"},on:function(){draw()}});
 function g(x,m,s){return Math.exp(-((x-m)*(x-m))/(2*s*s))}
 function draw(){var K=k.get(),W=600,H=130,B=84,d="",sen=clamp((K-7.6)/1,0,1),hi=clamp((K-5.4)/1.6,0,1),lo=clamp((3.6-K)/1.2,0,1),an=1+clamp((K-6.5)/1.3,0,1)*2.2;
  for(var i=0;i<=W;i++){var x=(i%150)/150,v=7*(1-clamp((K-5.8)/1.4,0,1))*g(x,.16,.032)-7*g(x,.33,.012*an)+56*(1-.3*sen)*g(x,.37,.014*an)-15*g(x,.41,.014*an)+(15*(1-.75*lo)+34*hi)*g(x,.66,.055-.022*hi)+14*lo*g(x,.82,.04)-5*lo*g(x,.52,.05);
   v=v*(1-sen)+34*Math.sin(i/150*2*Math.PI-1.2)*sen;d+=(i?"L":"M")+i+" "+(B-v).toFixed(1)}
  var s="";for(var gx=0;gx<=W;gx+=10)s+='<line class="'+(gx%50?"g1":"g5")+'" x1="'+gx+'" y1="0" x2="'+gx+'" y2="'+H+'"/>';for(var gy=0;gy<=H;gy+=10)s+='<line class="'+(gy%50?"g1":"g5")+'" x1="0" y1="'+gy+'" x2="'+W+'" y2="'+gy+'"/>';
  fig.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Trazo de ECG con potasio de '+fmt(K)+'">'+s+'<path class="tr" d="'+d+'"/></svg>';
  var t,x2,st;
  if(K<2.5){st="bad";t="Hipopotasemia grave";x2="T aplanada y <b>onda U</b>. Potasio IV con monitor (10 mEq/h periférico) y mide <b>magnesio</b>."}
  else if(K<3.5){st="warn";t="Hipopotasemia";x2="Cloruro de potasio oral. Busca diarrea, vómito o diurético."}
  else if(K<5.5){st="ok";t=K>5?"Límite alto":"Normal";x2="T asimétrica y sin onda U."}
  else if(K<6){st="warn";t="Hiperpotasemia leve";x2="Repite la muestra, revisa fármacos y dieta."}
  else if(K<6.5){st="warn";t="Hiperpotasemia moderada";x2="<b>ECG urgente.</b> Si cambió: calcio IV. Valora insulina con glucosa y quelante."}
  else{st="bad";t="Hiperpotasemia grave";x2="<b>Calcio IV</b> si el ECG cambió → <b>insulina 10 U + glucosa 25 g</b> ± salbutamol → sacarlo: quelante, furosemida si orina o <b>diálisis</b>."}
  setRes(res,st,'<p class="rh">'+t+'</p><p>'+x2+'</p>')}
 C.b.append(k.w,fig,res);k.upd();return C.root}

/* ============ 5. Gasometría ============ */
function wGaso(){
 var C=card("gaso","Brecha aniónica y Winter","Para una acidosis metabólica (bicarbonato bajo).","#6a4c9c"),res=mkRes();
 var na=num({label:"Na",min:100,max:180,value:140,on:calc}),cl=num({label:"Cl",min:60,max:150,value:100,on:calc}),h=num({label:"HCO₃⁻",min:1,max:50,value:10,on:calc}),p=num({label:"PCO₂ (mmHg)",min:5,max:120,value:23,on:calc}),al=num({label:"Albúmina (g/dL)",min:.5,max:6,step:.1,value:4,on:calc});
 function calc(){var N=na.get(),K=cl.get(),H=h.get(),P=p.get(),A=al.get();if([N,K,H,P].some(function(x){return x==null})){setRes(res,"info",'<p class="rh">Faltan datos</p>');return}
  var b=N-K-H,bc=b+(A!=null&&A<4?2.5*(4-A):0),w=1.5*H+8;
  if(H>=22){setRes(res,"info",'<p class="rh">No hay acidosis metabólica evidente</p><p>Brecha: <b>'+fmt(bc)+'</b>.'+(bc>12?" Está alta: puede haber una acidosis escondida por una alcalosis.":"")+'</p>');return}
  setRes(res,bc>12?"bad":"warn",'<p class="rh"><span class="big">'+fmt(bc)+'</span> Brecha '+(bc>12?"alta":"normal")+'</p><p>'+(bc>12?"Lactato, cetoacidosis, uremia o tóxicos.":"Diarrea, acidosis tubular renal, acetazolamida o mucha salina.")+'</p><p>PCO₂ esperada: <b>'+fmt(w-2)+'-'+fmt(w+2)+'</b>. '+(P>w+2?"La tuya es más alta: se suma una <b>acidosis respiratoria</b>.":P<w-2?"La tuya es más baja: se suma una <b>alcalosis respiratoria</b>.":"Compensa bien.")+'</p>'+(bc!==b?'<p class="sm">Corregida por albúmina (sin corregir: '+fmt(b)+').</p>':""))}
 C.b.append(el("div",{class:"cd-row"},[na.w,cl.w,h.w]),el("div",{class:"cd-row"},[p.w,al.w]),res);calc();return C.root}

/* ============ 6. Calcio, fósforo y PTH ============ */
function wCa(){
 var C=card("ca","Lee calcio, fósforo y PTH","Corrige el calcio por albúmina y mira el patrón.","#9a6200"),res=mkRes();
 var c=rng({label:"Calcio total",min:5,max:17,step:.1,value:11.6,fmt:function(v){return fmt(v)+" mg/dL"},on:function(){calc()}}),a=rng({label:"Albúmina",min:1,max:5,step:.1,value:4,fmt:function(v){return fmt(v)+" g/dL"},on:function(){calc()}}),f=rng({label:"Fósforo",min:1,max:9,step:.1,value:2.2,fmt:function(v){return fmt(v)+" mg/dL"},on:function(){calc()}});
 var p=sel({label:"PTH",value:2,opts:[{t:"Baja"},{t:"Normal"},{t:"Alta"}],on:function(){calc()}});
 function calc(){var k=c.get()+.8*(4-a.get()),F=f.get(),P=p.get(),t,x,s="warn";
  if(k>10.5){if(P>0){t="Hiperparatiroidismo primario";x="Calcio alto con PTH que no se apaga. Mide calcio en orina de 24 h y busca litiasis y osteoporosis: son razones para operar."}
   else{t="Hipercalcemia sin PTH";x=F>4.5?"Exceso de vitamina D, sarcoidosis u otro granuloma.":"Piensa en <b>cáncer</b> (PTHrP o metástasis)."}if(k>=14){s="bad";x+=" <b>Urgente: solución salina IV</b>, calcitonina y ácido zoledrónico."}}
  else if(k<8.5){if(P===2){t="Hiperparatiroidismo secundario";x=F>4.5?"Con fósforo alto: <b>enfermedad renal crónica</b>.":"Con fósforo bajo o normal: <b>falta de vitamina D</b>. Pide 25(OH)D."}else{t="Hipoparatiroidismo";x="La PTH debería estar alta. Revisa cirugía de cuello y <b>magnesio</b>."}}
  else if(P===2){t="PTH alta con calcio normal";x="Casi siempre secundario: revisa <b>25(OH)D</b> y función renal."}
  else{t="Sin patrón anormal";x="Calcio dentro de lo normal.";s="ok"}
  setRes(res,s,'<p class="rh">'+t+'</p><p>'+x+'</p><p class="sm">Calcio corregido: <b>'+fmt(k)+' mg/dL</b>.</p>')}
 C.b.append(el("div",{class:"cd-two"},[el("div",{},[c.w,a.w]),el("div",{},[f.w,p.w])]),res);[c,a,f].forEach(function(x){x.upd()});return C.root}

var W={"Prerrenal o necrosis tubular: índices urinarios":["fena",wFENa],"Hiponatremia: cómo se estudia":["hipona",wHipoNa],"Hipernatremia":["agua",wAgua],"El ECG del potasio":["k",wK],"Acidosis metabólica y brecha aniónica":["gaso",wGaso],"Qué hace cada hormona":["ca",wCa]};

/* ---- portada: una nefrona con una gota que la recorre; cada parcial es un segmento ---- */
var PARC=[{k:"den",n:"El riñón por dentro",c:"--cd-p0",ld:"Glom."},{k:"lra",n:"El riñón que falla de golpe",c:"--cd-p1",ld:"Prox."},{k:"ele",n:"Agua, sodio y potasio",c:"--cd-p2",ld:"Asa"},{k:"cal",n:"Calcio, vitamina D y piedras",c:"--cd-p3",ld:"Distal"}];
var RIN='<path d="M15.5 3.6c4 .4 5.6 4.4 5 8.6-.7 4.6-4 8.4-8 8.2-3.4-.2-4.6-3-3-5.2 1-1.4 1.2-2 .2-3.6C8 8.8 10 3 15.5 3.6z"/><path d="M8.8 13.4c-2.6.2-4 2.4-4.2 7"/>';
var ICO={den:RIN,lra:'<path d="M12 3s-6.4 7-6.4 11.4a6.4 6.4 0 0 0 12.8 0C18.4 10 12 3 12 3z"/><path d="M12 9.6v4.6"/><circle class="f" cx="12" cy="17" r="1.2"/>',
 ele:'<path d="M2.6 14h4l1.8-3 2.6 8 3-14 2.2 9h5.2"/>',cal:'<path d="M7 4.4l7-1.2 5.6 5-1.2 7.6-7.2 4.8-6.8-4.4.4-7z"/><path d="M7 4.4l4.4 6 8.2-2.2M11.4 10.4l-.2 10.2M11.4 10.4L4.4 16.2"/>'};
var TUB="M74 46C92 14 108 24 116 42S140 58 142 36S164 20 164 44S146 66 150 82V136C150 156 178 156 178 136V72C178 52 190 44 198 52S212 66 220 46S242 34 246 54S258 60 264 60V158";
function monitor(){var f=el("figure",{class:"cd-mon nef"});
 f.innerHTML='<div class="mtop"><span>Nefrona</span><span>180 L filtrados · 1.5 L de orina</span></div><svg viewBox="0 0 320 168" aria-hidden="true"><rect class="med" x="0" y="86" width="320" height="82" rx="8"/><text x="8" y="80">CORTEZA</text><text x="8" y="100">MÉDULA</text><path class="tb0" d="'+TUB+'"/><path class="tb" d="'+TUB+'"/>'+
  '<circle class="gl" cx="54" cy="46" r="21"/><path class="cap" d="M42 40q6-12 12 0t12 0M42 50q6 12 12 0t12 0M26 26L42 40M26 66L42 50"/><circle class="gota" r="5" cx="74" cy="46"/></svg>';
 var tb=f.querySelector(".tb"),go=f.querySelector(".gota"),L=0;
 f.append(canales(),el("figcaption",{text:"Un segmento por parcial · toca para ir"}));
 anima(f,function(t){if(!L)L=tb.getTotalLength();var p=tb.getPointAtLength(t/1000*46%L);go.setAttribute("cx",p.x.toFixed(1));go.setAttribute("cy",p.y.toFixed(1))},function(){go.setAttribute("cx",74);go.setAttribute("cy",46)});
 return f}
var TXT={k:"Nefrología · 6.º semestre",h:"El riñón, <em>gota a gota</em>",l:"Los temas de tu examen de Nefrología en una guía: nefrona, lesión renal aguda, nefritis intersticial, sodio, potasio, ácido-base, calcio, vitamina D y litiasis, con calculadoras, tarjetas y preguntas tipo examen."};
var PAL=[["#0f7c86","#5fd0da"],["#b3392f","#f29a90"],["#a8325e","#f08ab8"],["#2f6db0","#8ab8ef"],["#c2611f","#f2a36b"],["#6a4c9c","#b9a2e6"],["#5b54a8","#aaa4ee"],["#9a6200","#ebc066"],["#4b6b2f","#a9cf86"]];
