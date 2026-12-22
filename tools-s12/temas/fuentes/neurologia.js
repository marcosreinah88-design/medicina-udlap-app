/* ============ 1. Glasgow ============ */
function wGlasgow(){
 var C=card("glasgow","Calcula el Glasgow","Elige la mejor respuesta de cada renglón.","#3b4a9e"),res=mkRes();
 var o=sel({label:"Ocular",value:0,opts:["4 · Espontánea","3 · A la voz","2 · A la presión","1 · Ninguna"].map(function(t){return{t:t}}),on:calc});
 var v=sel({label:"Verbal",value:0,opts:["5 · Orientado","4 · Confuso","3 · Palabras inapropiadas","2 · Sonidos","1 · Ninguna"].map(function(t){return{t:t}}),on:calc});
 var m=sel({label:"Motora",value:0,opts:["6 · Obedece","5 · Localiza","4 · Retira","3 · Decorticación (flexión anormal)","2 · Descerebración (extensión)","1 · Ninguna"].map(function(t){return{t:t}}),on:calc});
 function calc(){var a=4-o.get(),b=5-v.get(),c=6-m.get(),t=a+b+c,s=t<=8?"bad":t<=12?"warn":"ok";
  setRes(res,s,'<p class="rh"><span class="big">'+t+'</span> O'+a+' V'+b+' M'+c+'</p><p>'+(t<=8?"<b>Grave.</b> Valora proteger la vía aérea.":t<=12?"<b>Moderado.</b> TC y vigilancia estrecha.":"<b>Leve.</b> Vigila que no baje.")+'</p>'+
   (c===2?"<p class=\"sm\">M2: mesencéfalo o protuberancia superior.</p>":c===3?"<p class=\"sm\">M3: lesión por arriba del mesencéfalo.</p>":"")+'<p class="sm">Los cortes de leve, moderado y grave son para traumatismo craneal.</p>')}
 C.b.append(el("div",{class:"cd-row"},[o.w,v.w,m.w]),res);calc();return C.root}

/* ============ 2. Campo visual ============ */
/* cuadrantes como los ve el paciente: arriba izq., arriba der., abajo izq., abajo der. */
var CV={no:["Nervio óptico derecho","Ceguera del ojo derecho",[0,0,0,0],[1,1,1,1]],qu:["Quiasma","Hemianopsia heterónima bitemporal",[1,0,1,0],[0,1,0,1]],
 ci:["Cintilla óptica derecha","Hemianopsia homónima izquierda",[1,0,1,0],[1,0,1,0]],me:["Asa de Meyer derecha (temporal)","Cuadrantanopsia homónima superior izquierda",[1,0,0,0],[1,0,0,0]],
 pa:["Radiación parietal derecha","Cuadrantanopsia homónima inferior izquierda",[0,0,1,0],[0,0,1,0]],oc:["Corteza occipital derecha","Hemianopsia homónima izquierda con respeto macular",[1,0,1,0],[1,0,1,0]]};
function wCampo(){
 var C=card("campo","Mueve la lesión y mira el campo","Lo oscuro es lo que el paciente deja de ver. Los campos se dibujan como los ve el paciente.","#3b4a9e"),res=mkRes(),fig=el("div",{class:"cd-ecg"}),cur="qu";
 function ojo(cx,q,n,mac){var s='<circle cx="'+cx+'" cy="78" r="58" fill="#fff"/>',A=["M"+cx+" 78V20A58 58 0 0 0 "+(cx-58)+" 78Z","M"+cx+" 78V20A58 58 0 0 1 "+(cx+58)+" 78Z","M"+cx+" 78V136A58 58 0 0 1 "+(cx-58)+" 78Z","M"+cx+" 78V136A58 58 0 0 0 "+(cx+58)+" 78Z"];
  q.forEach(function(x,i){if(x)s+='<path d="'+A[i]+'" fill="#22264a"/>'});if(mac)s+='<circle cx="'+cx+'" cy="78" r="13" fill="#fff"/>';
  return s+'<circle cx="'+cx+'" cy="78" r="58" fill="none" stroke="#7d86c4" stroke-width="2.5"/><path d="M'+cx+' 20V136M'+(cx-58)+' 78H'+(cx+58)+'" stroke="#7d86c4" stroke-width="1"/><text x="'+cx+'" y="156" text-anchor="middle" font-size="12.5" class="cvt">'+n+'</text>'}
 var ch=chips(Object.keys(CV).map(function(k){return{t:CV[k][0],v:k}}),cur,go);
 function go(k){cur=k;ch.mark(k);var x=CV[k];fig.innerHTML='<svg viewBox="0 0 340 164" style="max-width:380px;margin:auto" role="img" aria-label="'+x[1]+'">'+ojo(95,x[2],"Ojo izquierdo",k==="oc")+ojo(245,x[3],"Ojo derecho",k==="oc")+'</svg>';
  setRes(res,"info",'<p class="rh">'+x[1]+'</p><p class="sm">Lesión: '+x[0]+'.'+(k==="qu"?" Se pierden las dos mitades temporales; en el examen puede venir como «bitemporal».":k==="oc"?" El centro se conserva por la doble irrigación.":"")+'</p>')}
 C.b.append(ch,fig,res);go(cur);return C.root}

/* ============ 3. Trombólisis ============ */
function wTrombo(){
 var C=card("trombo","Dosis de trombólisis","Pon el peso, las horas y la presión.","#e0621c"),res=mkRes();
 var p=rng({label:"Peso",min:40,max:140,value:70,fmt:function(v){return v+" kg"},on:function(){calc()}});
 var h=rng({label:"Horas desde que se le vio bien",min:.5,max:12,step:.5,value:2,fmt:function(v){return fmt(v)+" h"},on:function(){calc()}});
 var s=rng({label:"Sistólica",min:90,max:240,value:165,fmt:function(v){return v+" mmHg"},on:function(){calc()}});
 var d=rng({label:"Diastólica",min:50,max:140,value:90,fmt:function(v){return v+" mmHg"},on:function(){calc()}});
 var inc=sw("El déficit es **incapacitante**",{on:true,on_:calc}),sg=sw("La TC muestra **sangre**",{on_:calc,cls:"bad"});
 function calc(){var w=p.get(),a=Math.min(90,w*.9),t=Math.min(25,w*.25),H=h.get();
  if(sg.i.checked){setRes(res,"bad",'<p class="rh">No trombolizar</p><p>Es hemorragia: sistólica a <b>140 mmHg</b>, revertir anticoagulantes y valorar cirugía.</p>');return}
  if(!inc.i.checked){setRes(res,"warn",'<p class="rh">Mejor doble antiagregante</p><p>Con déficit no incapacitante la trombólisis no demostró beneficio: aspirina + clopidogrel.</p>');return}
  var alta=s.get()>=185||d.get()>=110;
  var dosis='<ul><li><b>Alteplasa: '+fmt(a)+' mg</b> = '+fmt(a*.1)+' mg en bolo y '+fmt(a*.9)+' mg en 60 min</li><li><b>Tenecteplasa: '+fmt(t)+' mg</b> en un solo bolo</li></ul>';
  if(H>4.5){setRes(res,"warn",'<p class="rh">Fuera de la ventana de 4.5 h</p><p>'+(H<=9?"De 4.5 a 9 h solo si la imagen avanzada muestra tejido salvable.":"Ya no hay trombólisis de rutina.")+' Busca oclusión de vaso grande: la <b>trombectomía</b> puede hacerse hasta las 24 h.</p>');return}
  setRes(res,alta?"warn":"ok",'<p class="rh">'+(alta?"Primero baja la presión":"En ventana")+'</p>'+(alta?"<p>Debe quedar <b>&lt;185/110</b> antes de empezar.</p>":"")+dosis+'<p class="sm">Antes: glucosa capilar y revisar contraindicaciones. Después: &lt;180/105 por 24 h.</p>')}
 C.b.append(el("div",{class:"cd-two"},[el("div",{},[p.w,h.w]),el("div",{},[s.w,d.w])]),el("div",{class:"cd-grid wide"},[inc.l,sg.l]),res);[p,h,s,d].forEach(function(x){x.upd()});return C.root}

/* ============ 4. Estado epiléptico ============ */
function wEpi(){
 var C=card("epi","Dosis y reloj del estado epiléptico","Mueve el peso y los minutos que lleva la crisis.","#c2541a"),res=mkRes();
 var p=rng({label:"Peso",min:40,max:120,value:70,fmt:function(v){return v+" kg"},on:function(){calc()}});
 var m=rng({label:"Minutos de crisis",min:0,max:70,value:8,fmt:function(v){return v+" min"},on:function(){calc()}});
 function calc(){var w=p.get(),t=m.get(),f=function(k,x){return fmt(Math.min(x,w*k),0)};
  if(t<5)setRes(res,"info",'<p class="rh">Estabiliza</p><p>ABC, oxígeno, <b>glucosa capilar</b>, vena y monitor. La mayoría de las crisis termina antes de 5 minutos.</p>');
  else if(t<20)setRes(res,"warn",'<p class="rh">Benzodiacepina ya</p><ul><li>Lorazepam <b>'+fmt(Math.min(4,w*.1))+' mg IV</b>, se repite una vez</li><li>Diazepam <b>'+fmt(Math.min(10,w*.15))+' mg IV</b></li><li>Sin vena: midazolam <b>'+(w>40?10:5)+' mg IM</b></li></ul>');
  else if(t<40)setRes(res,"bad",'<p class="rh">Segunda línea: elige una</p><ul><li>Levetiracetam <b>'+f(60,4500)+' mg IV</b></li><li>Valproato <b>'+f(40,3000)+' mg IV</b> (no en embarazo ni hepatopatía)</li><li>Fosfenitoína <b>'+f(20,1500)+' mg EP IV</b> con monitor</li></ul>');
  else setRes(res,"bad",'<p class="rh">Estado refractario</p><p>Intubar, infusión de <b>midazolam o propofol</b> y <b>EEG continuo</b> en terapia intensiva.</p>')}
 C.b.append(p.w,m.w,res);p.upd();m.upd();return C.root}

/* ============ 5. LCR ============ */
function wLCR(){
 var C=card("lcr","Lee el líquido cefalorraquídeo","Mueve los valores y mira hacia dónde apunta.","#1f7a5c"),res=mkRes();
 var c=rng({label:"Células por mm³",min:0,max:2000,step:5,value:900,fmt:function(v){return fmt(v,0)},on:function(){calc()}});
 var n=rng({label:"Polimorfonucleares",min:0,max:100,value:88,fmt:function(v){return v+" %"},on:function(){calc()}});
 var g=rng({label:"Glucosa del LCR entre la de la sangre",min:5,max:90,value:25,fmt:function(v){return v+" %"},on:function(){calc()}});
 var p=rng({label:"Proteína",min:10,max:500,step:5,value:220,fmt:function(v){return v+" mg/dL"},on:function(){calc()}});
 function calc(){var C_=c.get(),N=n.get(),G=g.get(),P=p.get(),t,x,s;
  if(C_<=5&&P<=45){t="Normal";x="Hasta 5 células, casi todas mononucleares.";s=G<40?"warn":"ok"}
  else if(C_<10&&P>45){t="Disociación albuminocitológica";x="Proteína alta sin células: piensa en <b>Guillain-Barré</b>.";s="info"}
  else if(N>=50&&G<40){t="Patrón bacteriano";x="<b>Antibiótico y dexametasona de inmediato.</b> No esperes el cultivo.";s="bad"}
  else if(N>=50){t="Polimorfonucleares con glucosa conservada";x="Bacteriana temprana o ya tratada, o viral en las primeras 24 h. Trata como bacteriana hasta tener cultivo.";s="warn"}
  else if(G<40){t="Linfocitos con glucosa baja";x="<b>Tuberculosis, hongos, Listeria</b> o carcinomatosis.";s="bad"}
  else{t="Patrón viral";x="Enterovirus lo más común. Si hay confusión, crisis o eritrocitos: <b>aciclovir</b> por herpes.";s="warn"}
  setRes(res,s,'<p class="rh">'+t+'</p><p>'+x+'</p>')}
 C.b.append(el("div",{class:"cd-two"},[el("div",{},[c.w,n.w]),el("div",{},[g.w,p.w])]),res);[c,n,g,p].forEach(function(x){x.upd()});return C.root}

var W={"Escala de coma de Glasgow":["glasgow",wGlasgow],"Vía visual":["campo",wCampo],"Trombólisis intravenosa":["trombo",wTrombo],"Estado epiléptico":["epi",wEpi],"Leer el líquido cefalorraquídeo":["lcr",wLCR]};

/* ---- portada: electroencefalograma, un canal por parcial ---- */
var PARC=[{k:"loc",n:"Explorar y localizar",c:"--cd-p0",ld:"Fp1"},{k:"urg",n:"Dolor, vasos y crisis",c:"--cd-p1",ld:"C3"},{k:"men",n:"Mente y movimiento",c:"--cd-p2",ld:"T7"},{k:"inf",n:"Inflamación, infección y nervio",c:"--cd-p3",ld:"O1"}];
var ICO={loc:'<circle cx="12" cy="12" r="7"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/><circle class="f" cx="12" cy="12" r="1.8"/>',
 urg:'<path d="M13.2 2.6L5 13.6h5.8L9.6 21.4 19 9.8h-6.2z"/>',
 men:'<path d="M11.8 5.2A3 3 0 0 0 6.4 6.6 3.4 3.4 0 0 0 4.6 12a3.4 3.4 0 0 0 2 5.4 3 3 0 0 0 5.2 1zM12.2 5.2a3 3 0 0 1 5.4 1.4 3.4 3.4 0 0 1 1.8 5.4 3.4 3.4 0 0 1-2 5.4 3 3 0 0 1-5.2 1z"/><path d="M8 11.6h2M14 13.4h2"/>',
 inf:'<circle cx="7" cy="8" r="3.4"/><path d="M7 2.8v1.8M7 11.4v1.8M1.8 8h1.8M10.4 8c4 0 3 6 6 6s2 5 5 5"/><circle class="f" cx="16.4" cy="14" r="1.3"/>'};
var MW=320,RH=34;
function onda(i,x){var t=x/MW*4,s=Math.sin;
 if(i===0)return 3.4*s(t*31)+2*s(t*47+1);
 if(i===1){var f=(t%4);if(f<1.5||f>3.1)return 2.6*s(t*38)+1.6*s(t*23);var u=(t*3)%1;return u<.16?-15*Math.exp(-Math.pow((u-.08)/.03,2)):8*s((u-.16)/.84*Math.PI)}
 if(i===2)return 5.2*s(t*17)+2.4*s(t*11+2);
 return 6.4*s(t*58)*(.45+.55*Math.abs(s(t*1.6)))}
function monitor(){var f=el("figure",{class:"cd-mon eeg"}),H=RH*4+8,g="";
 for(var gx=0;gx<=MW;gx+=20)g+='<path class="grid'+(gx%80?"":" m")+'" d="M'+gx+' 0V'+H+'"/>';
 PARC.forEach(function(P,i){var y=RH*i+RH/2+4,d="";for(var x=0;x<=MW;x+=1)d+=(x?"L":"M")+x+" "+(y+onda(i,x)).toFixed(1);g+='<path class="tr" style="stroke:var('+P.c+')" d="'+d+'"/>'});
 f.innerHTML='<div class="mtop"><span>Electroencefalograma</span><span>10-20 · 4 canales</span></div><svg viewBox="0 0 '+MW+' '+H+'" aria-hidden="true">'+g+'<rect class="cur" x="-30" y="0" width="16" height="'+H+'"/><path class="ln" d="M-20 0V'+H+'"/></svg>';
 f.append(canales(),el("figcaption",{text:"Un canal por parcial · toca para ir"}));
 var cur=f.querySelector(".cur"),ln=f.querySelector(".ln");
 anima(f,function(t){var x=t/1000*52%MW;cur.setAttribute("x",x.toFixed(1));ln.setAttribute("transform","translate("+(x+20).toFixed(1)+" 0)")},function(){cur.setAttribute("x",-30);ln.removeAttribute("transform")});
 return f}
var TXT={k:"Neurología · 6.º semestre",h:"Primero <em>dónde</em>, luego qué",l:"Los temas de tus exámenes de Neurología en una guía: localización, coma, cefalea, EVC, epilepsia, demencias, Parkinson, desmielinizantes, infecciones y neuropatías, con calculadoras, tarjetas y preguntas tipo examen."};
var PAL=[["#3b4a9e","#a3b0f2"],["#5b54a8","#b3adf0"],["#c2541a","#f5a571"],["#b3392f","#f29a90"],["#9a6200","#ebc066"],["#6a4c9c","#c0abec"],["#2f6db0","#8ab8ef"],["#1f7a5c","#6bcba4"],["#17808a","#6fd0d8"],["#3f7d3a","#93d18c"]];
