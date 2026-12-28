/* qrcode-generator 2.0.4 · Copyright (c) 2009 Kazuhiko Arase · Licencia MIT · «QR Code» es marca de DENSO WAVE INCORPORATED */
var GuardiaQR=(()=>{var F=Object.defineProperty;var V=Object.getOwnPropertyDescriptor;var q=Object.getOwnPropertyNames;var z=Object.prototype.hasOwnProperty;var tt=(a,w)=>{for(var g in w)F(a,g,{get:w[g],enumerable:!0})},et=(a,w,g,i)=>{if(w&&typeof w=="object"||typeof w=="function")for(let o of q(w))!z.call(a,o)&&o!==g&&F(a,o,{get:()=>w[o],enumerable:!(i=V(w,o))||i.enumerable});return a};var nt=a=>et(F({},"__esModule",{value:!0}),a);var gt={};tt(gt,{default:()=>at,qrcode:()=>U,stringToBytes:()=>ht});var U=function(a,w){let o=a,l=j[w],e=null,t=0,u=null,x=[],y={},d=function(r,c){t=o*4+17,e=(function(n){let f=new Array(n);for(let s=0;s<n;s+=1){f[s]=new Array(n);for(let p=0;p<n;p+=1)f[s][p]=null}return f})(t),h(0,0),h(t-7,0),h(0,t-7),D(),P(),I(r,c),o>=7&&E(r),u==null&&(u=$(o,l,x)),m(u,c)},h=function(r,c){for(let n=-1;n<=7;n+=1)if(!(r+n<=-1||t<=r+n))for(let f=-1;f<=7;f+=1)c+f<=-1||t<=c+f||(0<=n&&n<=6&&(f==0||f==6)||0<=f&&f<=6&&(n==0||n==6)||2<=n&&n<=4&&2<=f&&f<=4?e[r+n][c+f]=!0:e[r+n][c+f]=!1)},_=function(){let r=0,c=0;for(let n=0;n<8;n+=1){d(!0,n);let f=O.getLostPoint(y);(n==0||r>f)&&(r=f,c=n)}return c},P=function(){for(let r=8;r<t-8;r+=1)e[r][6]==null&&(e[r][6]=r%2==0);for(let r=8;r<t-8;r+=1)e[6][r]==null&&(e[6][r]=r%2==0)},D=function(){let r=O.getPatternPosition(o);for(let c=0;c<r.length;c+=1)for(let n=0;n<r.length;n+=1){let f=r[c],s=r[n];if(e[f][s]==null)for(let p=-2;p<=2;p+=1)for(let A=-2;A<=2;A+=1)p==-2||p==2||A==-2||A==2||p==0&&A==0?e[f+p][s+A]=!0:e[f+p][s+A]=!1}},E=function(r){let c=O.getBCHTypeNumber(o);for(let n=0;n<18;n+=1){let f=!r&&(c>>n&1)==1;e[Math.floor(n/3)][n%3+t-8-3]=f}for(let n=0;n<18;n+=1){let f=!r&&(c>>n&1)==1;e[n%3+t-8-3][Math.floor(n/3)]=f}},I=function(r,c){let n=l<<3|c,f=O.getBCHTypeInfo(n);for(let s=0;s<15;s+=1){let p=!r&&(f>>s&1)==1;s<6?e[s][8]=p:s<8?e[s+1][8]=p:e[t-15+s][8]=p}for(let s=0;s<15;s+=1){let p=!r&&(f>>s&1)==1;s<8?e[8][t-s-1]=p:s<9?e[8][15-s-1+1]=p:e[8][15-s-1]=p}e[t-8][8]=!r},m=function(r,c){let n=-1,f=t-1,s=7,p=0,A=O.getMaskFunction(c);for(let B=t-1;B>0;B-=2)for(B==6&&(B-=1);;){for(let M=0;M<2;M+=1)if(e[f][B-M]==null){let T=!1;p<r.length&&(T=(r[p]>>>s&1)==1),A(f,B-M)&&(T=!T),e[f][B-M]=T,s-=1,s==-1&&(p+=1,s=7)}if(f+=n,f<0||t<=f){f-=n,n=-n;break}}},Z=function(r,c){let n=0,f=0,s=0,p=new Array(c.length),A=new Array(c.length);for(let b=0;b<c.length;b+=1){let C=c[b].dataCount,L=c[b].totalCount-C;f=Math.max(f,C),s=Math.max(s,L),p[b]=new Array(C);for(let R=0;R<p[b].length;R+=1)p[b][R]=255&r.getBuffer()[R+n];n+=C;let Q=O.getErrorCorrectPolynomial(L),S=K(p[b],Q.getLength()-1).mod(Q);A[b]=new Array(Q.getLength()-1);for(let R=0;R<A[b].length;R+=1){let Y=R+S.getLength()-A[b].length;A[b][R]=Y>=0?S.getAt(Y):0}}let B=0;for(let b=0;b<c.length;b+=1)B+=c[b].totalCount;let M=new Array(B),T=0;for(let b=0;b<f;b+=1)for(let C=0;C<c.length;C+=1)b<p[C].length&&(M[T]=p[C][b],T+=1);for(let b=0;b<s;b+=1)for(let C=0;C<c.length;C+=1)b<A[C].length&&(M[T]=A[C][b],T+=1);return M},$=function(r,c,n){let f=G.getRSBlocks(r,c),s=J();for(let A=0;A<n.length;A+=1){let B=n[A];s.put(B.getMode(),4),s.put(B.getLength(),O.getLengthInBits(B.getMode(),r)),B.write(s)}let p=0;for(let A=0;A<f.length;A+=1)p+=f[A].dataCount;if(s.getLengthInBits()>p*8)throw"code length overflow. ("+s.getLengthInBits()+">"+p*8+")";for(s.getLengthInBits()+4<=p*8&&s.put(0,4);s.getLengthInBits()%8!=0;)s.putBit(!1);for(;!(s.getLengthInBits()>=p*8||(s.put(236,8),s.getLengthInBits()>=p*8));)s.put(17,8);return Z(s,f)};y.addData=function(r,c){c=c||"Byte";let n=null;switch(c){case"Numeric":n=rt(r);break;case"Alphanumeric":n=ot(r);break;case"Byte":n=it(r);break;case"Kanji":n=st(r);break;default:throw"mode:"+c}x.push(n),u=null},y.isDark=function(r,c){if(r<0||t<=r||c<0||t<=c)throw r+","+c;return e[r][c]},y.getModuleCount=function(){return t},y.make=function(){if(o<1){let r=1;for(;r<40;r++){let c=G.getRSBlocks(r,l),n=J();for(let s=0;s<x.length;s++){let p=x[s];n.put(p.getMode(),4),n.put(p.getLength(),O.getLengthInBits(p.getMode(),r)),p.write(n)}let f=0;for(let s=0;s<c.length;s++)f+=c[s].dataCount;if(n.getLengthInBits()<=f*8)break}o=r}d(!1,_())},y.createTableTag=function(r,c){r=r||2,c=typeof c>"u"?r*4:c;let n="";n+='<table style="',n+=" border-width: 0px; border-style: none;",n+=" border-collapse: collapse;",n+=" padding: 0px; margin: "+c+"px;",n+='">',n+="<tbody>";for(let f=0;f<y.getModuleCount();f+=1){n+="<tr>";for(let s=0;s<y.getModuleCount();s+=1)n+='<td style="',n+=" border-width: 0px; border-style: none;",n+=" border-collapse: collapse;",n+=" padding: 0px; margin: 0px;",n+=" width: "+r+"px;",n+=" height: "+r+"px;",n+=" background-color: ",n+=y.isDark(f,s)?"#000000":"#ffffff",n+=";",n+='"/>';n+="</tr>"}return n+="</tbody>",n+="</table>",n},y.createSvgTag=function(r,c,n,f){let s={};typeof arguments[0]=="object"&&(s=arguments[0],r=s.cellSize,c=s.margin,n=s.alt,f=s.title),r=r||2,c=typeof c>"u"?r*4:c,n=typeof n=="string"?{text:n}:n||{},n.text=n.text||null,n.id=n.text?n.id||"qrcode-description":null,f=typeof f=="string"?{text:f}:f||{},f.text=f.text||null,f.id=f.text?f.id||"qrcode-title":null;let p=y.getModuleCount()*r+c*2,A,B,M,T,b="",C;for(C="l"+r+",0 0,"+r+" -"+r+",0 0,-"+r+"z ",b+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',b+=s.scalable?"":' width="'+p+'px" height="'+p+'px"',b+=' viewBox="0 0 '+p+" "+p+'" ',b+=' preserveAspectRatio="xMinYMin meet"',b+=f.text||n.text?' role="img" aria-labelledby="'+v([f.id,n.id].join(" ").trim())+'"':"",b+=">",b+=f.text?'<title id="'+v(f.id)+'">'+v(f.text)+"</title>":"",b+=n.text?'<description id="'+v(n.id)+'">'+v(n.text)+"</description>":"",b+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',b+='<path d="',M=0;M<y.getModuleCount();M+=1)for(T=M*r+c,A=0;A<y.getModuleCount();A+=1)y.isDark(M,A)&&(B=A*r+c,b+="M"+B+","+T+C);return b+='" stroke="transparent" fill="black"/>',b+="</svg>",b},y.createDataURL=function(r,c){r=r||2,c=typeof c>"u"?r*4:c;let n=y.getModuleCount()*r+c*2,f=c,s=n-c;return lt(n,n,function(p,A){if(f<=p&&p<s&&f<=A&&A<s){let B=Math.floor((p-f)/r),M=Math.floor((A-f)/r);return y.isDark(M,B)?0:1}else return 1})},y.createImgTag=function(r,c,n){r=r||2,c=typeof c>"u"?r*4:c;let f=y.getModuleCount()*r+c*2,s="";return s+="<img",s+=' src="',s+=y.createDataURL(r,c),s+='"',s+=' width="',s+=f,s+='"',s+=' height="',s+=f,s+='"',n&&(s+=' alt="',s+=v(n),s+='"'),s+="/>",s};let v=function(r){let c="";for(let n=0;n<r.length;n+=1){let f=r.charAt(n);switch(f){case"<":c+="&lt;";break;case">":c+="&gt;";break;case"&":c+="&amp;";break;case'"':c+="&quot;";break;default:c+=f;break}}return c},W=function(r){r=typeof r>"u"?2:r;let n=y.getModuleCount()*1+r*2,f=r,s=n-r,p,A,B,M,T,b={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},C={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},L="";for(p=0;p<n;p+=2){for(B=Math.floor((p-f)/1),M=Math.floor((p+1-f)/1),A=0;A<n;A+=1)T="\u2588",f<=A&&A<s&&f<=p&&p<s&&y.isDark(B,Math.floor((A-f)/1))&&(T=" "),f<=A&&A<s&&f<=p+1&&p+1<s&&y.isDark(M,Math.floor((A-f)/1))?T+=" ":T+="\u2588",L+=r<1&&p+1>=s?C[T]:b[T];L+=`
`}return n%2&&r>0?L.substring(0,L.length-n-1)+Array(n+1).join("\u2580"):L.substring(0,L.length-1)};return y.createASCII=function(r,c){if(r=r||1,r<2)return W(c);r-=1,c=typeof c>"u"?r*2:c;let n=y.getModuleCount()*r+c*2,f=c,s=n-c,p,A,B,M,T=Array(r+1).join("\u2588\u2588"),b=Array(r+1).join("  "),C="",L="";for(p=0;p<n;p+=1){for(B=Math.floor((p-f)/r),L="",A=0;A<n;A+=1)M=1,f<=A&&A<s&&f<=p&&p<s&&y.isDark(B,Math.floor((A-f)/r))&&(M=0),L+=M?T:b;for(B=0;B<r;B+=1)C+=L+`
`}return C.substring(0,C.length-1)},y.renderTo2dContext=function(r,c){c=c||2;let n=y.getModuleCount();for(let f=0;f<n;f++)for(let s=0;s<n;s++)r.fillStyle=y.isDark(f,s)?"black":"white",r.fillRect(s*c,f*c,c,c)},y};U.stringToBytes=function(a){let w=[];for(let g=0;g<a.length;g+=1){let i=a.charCodeAt(g);w.push(i&255)}return w};U.createStringToBytes=function(a,w){let g=(function(){let o=ct(a),l=function(){let u=o.read();if(u==-1)throw"eof";return u},e=0,t={};for(;;){let u=o.read();if(u==-1)break;let x=l(),y=l(),d=l(),h=String.fromCharCode(u<<8|x),_=y<<8|d;t[h]=_,e+=1}if(e!=w)throw e+" != "+w;return t})(),i=63;return function(o){let l=[];for(let e=0;e<o.length;e+=1){let t=o.charCodeAt(e);if(t<128)l.push(t);else{let u=g[o.charAt(e)];typeof u=="number"?(u&255)==u?l.push(u):(l.push(u>>>8),l.push(u&255)):l.push(i)}}return l}};var k={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},j={L:1,M:0,Q:3,H:2},N={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},O=(function(){let a=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],w=1335,g=7973,i=21522,o={},l=function(e){let t=0;for(;e!=0;)t+=1,e>>>=1;return t};return o.getBCHTypeInfo=function(e){let t=e<<10;for(;l(t)-l(w)>=0;)t^=w<<l(t)-l(w);return(e<<10|t)^i},o.getBCHTypeNumber=function(e){let t=e<<12;for(;l(t)-l(g)>=0;)t^=g<<l(t)-l(g);return e<<12|t},o.getPatternPosition=function(e){return a[e-1]},o.getMaskFunction=function(e){switch(e){case N.PATTERN000:return function(t,u){return(t+u)%2==0};case N.PATTERN001:return function(t,u){return t%2==0};case N.PATTERN010:return function(t,u){return u%3==0};case N.PATTERN011:return function(t,u){return(t+u)%3==0};case N.PATTERN100:return function(t,u){return(Math.floor(t/2)+Math.floor(u/3))%2==0};case N.PATTERN101:return function(t,u){return t*u%2+t*u%3==0};case N.PATTERN110:return function(t,u){return(t*u%2+t*u%3)%2==0};case N.PATTERN111:return function(t,u){return(t*u%3+(t+u)%2)%2==0};default:throw"bad maskPattern:"+e}},o.getErrorCorrectPolynomial=function(e){let t=K([1],0);for(let u=0;u<e;u+=1)t=t.multiply(K([1,H.gexp(u)],0));return t},o.getLengthInBits=function(e,t){if(1<=t&&t<10)switch(e){case k.MODE_NUMBER:return 10;case k.MODE_ALPHA_NUM:return 9;case k.MODE_8BIT_BYTE:return 8;case k.MODE_KANJI:return 8;default:throw"mode:"+e}else if(t<27)switch(e){case k.MODE_NUMBER:return 12;case k.MODE_ALPHA_NUM:return 11;case k.MODE_8BIT_BYTE:return 16;case k.MODE_KANJI:return 10;default:throw"mode:"+e}else if(t<41)switch(e){case k.MODE_NUMBER:return 14;case k.MODE_ALPHA_NUM:return 13;case k.MODE_8BIT_BYTE:return 16;case k.MODE_KANJI:return 12;default:throw"mode:"+e}else throw"type:"+t},o.getLostPoint=function(e){let t=e.getModuleCount(),u=0;for(let d=0;d<t;d+=1)for(let h=0;h<t;h+=1){let _=0,P=e.isDark(d,h);for(let D=-1;D<=1;D+=1)if(!(d+D<0||t<=d+D))for(let E=-1;E<=1;E+=1)h+E<0||t<=h+E||D==0&&E==0||P==e.isDark(d+D,h+E)&&(_+=1);_>5&&(u+=3+_-5)}for(let d=0;d<t-1;d+=1)for(let h=0;h<t-1;h+=1){let _=0;e.isDark(d,h)&&(_+=1),e.isDark(d+1,h)&&(_+=1),e.isDark(d,h+1)&&(_+=1),e.isDark(d+1,h+1)&&(_+=1),(_==0||_==4)&&(u+=3)}for(let d=0;d<t;d+=1)for(let h=0;h<t-6;h+=1)e.isDark(d,h)&&!e.isDark(d,h+1)&&e.isDark(d,h+2)&&e.isDark(d,h+3)&&e.isDark(d,h+4)&&!e.isDark(d,h+5)&&e.isDark(d,h+6)&&(u+=40);for(let d=0;d<t;d+=1)for(let h=0;h<t-6;h+=1)e.isDark(h,d)&&!e.isDark(h+1,d)&&e.isDark(h+2,d)&&e.isDark(h+3,d)&&e.isDark(h+4,d)&&!e.isDark(h+5,d)&&e.isDark(h+6,d)&&(u+=40);let x=0;for(let d=0;d<t;d+=1)for(let h=0;h<t;h+=1)e.isDark(h,d)&&(x+=1);let y=Math.abs(100*x/t/t-50)/5;return u+=y*10,u},o})(),H=(function(){let a=new Array(256),w=new Array(256);for(let i=0;i<8;i+=1)a[i]=1<<i;for(let i=8;i<256;i+=1)a[i]=a[i-4]^a[i-5]^a[i-6]^a[i-8];for(let i=0;i<255;i+=1)w[a[i]]=i;let g={};return g.glog=function(i){if(i<1)throw"glog("+i+")";return w[i]},g.gexp=function(i){for(;i<0;)i+=255;for(;i>=256;)i-=255;return a[i]},g})(),K=function(a,w){if(typeof a.length>"u")throw a.length+"/"+w;let g=(function(){let o=0;for(;o<a.length&&a[o]==0;)o+=1;let l=new Array(a.length-o+w);for(let e=0;e<a.length-o;e+=1)l[e]=a[e+o];return l})(),i={};return i.getAt=function(o){return g[o]},i.getLength=function(){return g.length},i.multiply=function(o){let l=new Array(i.getLength()+o.getLength()-1);for(let e=0;e<i.getLength();e+=1)for(let t=0;t<o.getLength();t+=1)l[e+t]^=H.gexp(H.glog(i.getAt(e))+H.glog(o.getAt(t)));return K(l,0)},i.mod=function(o){if(i.getLength()-o.getLength()<0)return i;let l=H.glog(i.getAt(0))-H.glog(o.getAt(0)),e=new Array(i.getLength());for(let t=0;t<i.getLength();t+=1)e[t]=i.getAt(t);for(let t=0;t<o.getLength();t+=1)e[t]^=H.gexp(H.glog(o.getAt(t))+l);return K(e,0).mod(o)},i},G=(function(){let a=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],w=function(o,l){let e={};return e.totalCount=o,e.dataCount=l,e},g={},i=function(o,l){switch(l){case j.L:return a[(o-1)*4+0];case j.M:return a[(o-1)*4+1];case j.Q:return a[(o-1)*4+2];case j.H:return a[(o-1)*4+3];default:return}};return g.getRSBlocks=function(o,l){let e=i(o,l);if(typeof e>"u")throw"bad rs block @ typeNumber:"+o+"/errorCorrectionLevel:"+l;let t=e.length/3,u=[];for(let x=0;x<t;x+=1){let y=e[x*3+0],d=e[x*3+1],h=e[x*3+2];for(let _=0;_<y;_+=1)u.push(w(d,h))}return u},g})(),J=function(){let a=[],w=0,g={};return g.getBuffer=function(){return a},g.getAt=function(i){let o=Math.floor(i/8);return(a[o]>>>7-i%8&1)==1},g.put=function(i,o){for(let l=0;l<o;l+=1)g.putBit((i>>>o-l-1&1)==1)},g.getLengthInBits=function(){return w},g.putBit=function(i){let o=Math.floor(w/8);a.length<=o&&a.push(0),i&&(a[o]|=128>>>w%8),w+=1},g},rt=function(a){let w=k.MODE_NUMBER,g=a,i={};i.getMode=function(){return w},i.getLength=function(e){return g.length},i.write=function(e){let t=g,u=0;for(;u+2<t.length;)e.put(o(t.substring(u,u+3)),10),u+=3;u<t.length&&(t.length-u==1?e.put(o(t.substring(u,u+1)),4):t.length-u==2&&e.put(o(t.substring(u,u+2)),7))};let o=function(e){let t=0;for(let u=0;u<e.length;u+=1)t=t*10+l(e.charAt(u));return t},l=function(e){if("0"<=e&&e<="9")return e.charCodeAt(0)-48;throw"illegal char :"+e};return i},ot=function(a){let w=k.MODE_ALPHA_NUM,g=a,i={};i.getMode=function(){return w},i.getLength=function(l){return g.length},i.write=function(l){let e=g,t=0;for(;t+1<e.length;)l.put(o(e.charAt(t))*45+o(e.charAt(t+1)),11),t+=2;t<e.length&&l.put(o(e.charAt(t)),6)};let o=function(l){if("0"<=l&&l<="9")return l.charCodeAt(0)-48;if("A"<=l&&l<="Z")return l.charCodeAt(0)-65+10;switch(l){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+l}};return i},it=function(a){let w=k.MODE_8BIT_BYTE,g=a,i=U.stringToBytes(a),o={};return o.getMode=function(){return w},o.getLength=function(l){return i.length},o.write=function(l){for(let e=0;e<i.length;e+=1)l.put(i[e],8)},o},st=function(a){let w=k.MODE_KANJI,g=a,i=U.stringToBytes;(function(e,t){let u=i(e);if(u.length!=2||(u[0]<<8|u[1])!=t)throw"sjis not supported."})("\u53CB",38726);let o=i(a),l={};return l.getMode=function(){return w},l.getLength=function(e){return~~(o.length/2)},l.write=function(e){let t=o,u=0;for(;u+1<t.length;){let x=(255&t[u])<<8|255&t[u+1];if(33088<=x&&x<=40956)x-=33088;else if(57408<=x&&x<=60351)x-=49472;else throw"illegal char at "+(u+1)+"/"+x;x=(x>>>8&255)*192+(x&255),e.put(x,13),u+=2}if(u<t.length)throw"illegal char at "+(u+1)},l},X=function(){let a=[],w={};return w.writeByte=function(g){a.push(g&255)},w.writeShort=function(g){w.writeByte(g),w.writeByte(g>>>8)},w.writeBytes=function(g,i,o){i=i||0,o=o||g.length;for(let l=0;l<o;l+=1)w.writeByte(g[l+i])},w.writeString=function(g){for(let i=0;i<g.length;i+=1)w.writeByte(g.charCodeAt(i))},w.toByteArray=function(){return a},w.toString=function(){let g="";g+="[";for(let i=0;i<a.length;i+=1)i>0&&(g+=","),g+=a[i];return g+="]",g},w},ft=function(){let a=0,w=0,g=0,i="",o={},l=function(t){i+=String.fromCharCode(e(t&63))},e=function(t){if(t<0)throw"n:"+t;if(t<26)return 65+t;if(t<52)return 97+(t-26);if(t<62)return 48+(t-52);if(t==62)return 43;if(t==63)return 47;throw"n:"+t};return o.writeByte=function(t){for(a=a<<8|t&255,w+=8,g+=1;w>=6;)l(a>>>w-6),w-=6},o.flush=function(){if(w>0&&(l(a<<6-w),a=0,w=0),g%3!=0){let t=3-g%3;for(let u=0;u<t;u+=1)i+="="}},o.toString=function(){return i},o},ct=function(a){let w=a,g=0,i=0,o=0,l={};l.read=function(){for(;o<8;){if(g>=w.length){if(o==0)return-1;throw"unexpected end of file./"+o}let u=w.charAt(g);if(g+=1,u=="=")return o=0,-1;if(u.match(/^\s$/))continue;i=i<<6|e(u.charCodeAt(0)),o+=6}let t=i>>>o-8&255;return o-=8,t};let e=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(t==43)return 62;if(t==47)return 63;throw"c:"+t};return l},ut=function(a,w){let g=a,i=w,o=new Array(a*w),l={};l.setPixel=function(x,y,d){o[y*g+x]=d},l.write=function(x){x.writeString("GIF87a"),x.writeShort(g),x.writeShort(i),x.writeByte(128),x.writeByte(0),x.writeByte(0),x.writeByte(0),x.writeByte(0),x.writeByte(0),x.writeByte(255),x.writeByte(255),x.writeByte(255),x.writeString(","),x.writeShort(0),x.writeShort(0),x.writeShort(g),x.writeShort(i),x.writeByte(0);let y=2,d=t(y);x.writeByte(y);let h=0;for(;d.length-h>255;)x.writeByte(255),x.writeBytes(d,h,255),h+=255;x.writeByte(d.length-h),x.writeBytes(d,h,d.length-h),x.writeByte(0),x.writeString(";")};let e=function(x){let y=x,d=0,h=0,_={};return _.write=function(P,D){if(P>>>D)throw"length over";for(;d+D>=8;)y.writeByte(255&(P<<d|h)),D-=8-d,P>>>=8-d,h=0,d=0;h=P<<d|h,d=d+D},_.flush=function(){d>0&&y.writeByte(h)},_},t=function(x){let y=1<<x,d=(1<<x)+1,h=x+1,_=u();for(let m=0;m<y;m+=1)_.add(String.fromCharCode(m));_.add(String.fromCharCode(y)),_.add(String.fromCharCode(d));let P=X(),D=e(P);D.write(y,h);let E=0,I=String.fromCharCode(o[E]);for(E+=1;E<o.length;){let m=String.fromCharCode(o[E]);E+=1,_.contains(I+m)?I=I+m:(D.write(_.indexOf(I),h),_.size()<4095&&(_.size()==1<<h&&(h+=1),_.add(I+m)),I=m)}return D.write(_.indexOf(I),h),D.write(d,h),D.flush(),P.toByteArray()},u=function(){let x={},y=0,d={};return d.add=function(h){if(d.contains(h))throw"dup key:"+h;x[h]=y,y+=1},d.size=function(){return y},d.indexOf=function(h){return x[h]},d.contains=function(h){return typeof x[h]<"u"},d};return l},lt=function(a,w,g){let i=ut(a,w);for(let t=0;t<w;t+=1)for(let u=0;u<a;u+=1)i.setPixel(u,t,g(u,t));let o=X();i.write(o);let l=ft(),e=o.toByteArray();for(let t=0;t<e.length;t+=1)l.writeByte(e[t]);return l.flush(),"data:image/gif;base64,"+l},at=U,ht=U.stringToBytes;return nt(gt);})();

;
// Guardia en equipo: datos, mezcla, cifrado y sincronización. Sin DOM.
// Expone globalThis.GuardiaDatos. Ver LEEME.md de esta carpeta.
(function () {
  "use strict";

  const C = globalThis.crypto;
  const te = new TextEncoder();
  const td = new TextDecoder();
  const DIA = 86400000;
  const VIVAS_MAX = 150; // tareas sin borrar por guardia: con esto la lista cifrada cabe en el servidor

  // Reloj corregido con la hora del servidor: un cel con la hora mal no gana, no pierde ni caduca la guardia.
  let desfase = 0;
  const hoy = () => Date.now() + desfase;
  const RE_SECRETO = /^[A-Za-z0-9_-]{22}$/;
  const RE_ID = /^[a-z0-9]{4,16}$/;
  const RE_MOTIVO = /^[a-z0-9-]{2,40}$/;
  const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
  const ESTADOS = ["", "estable", "vigilar", "grave"];
  const LIM = { cama: 14, q: 160, r: 160, d: 200, v: 200, nombre: 24, guardia: 40 };

  // ---- utilidades

  const nulo = () => Object.create(null);
  const tiene = (o, k) => o !== null && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  // JSON con claves ordenadas: sirve para comparar estados sin depender del orden de inserción.
  const ser = (x) =>
    JSON.stringify(x, (k, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]]))
        : v
    );

  function b64u(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function deB64u(s) {
    const std = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(std.padEnd(Math.ceil(std.length / 4) * 4, "="));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const hex = (bytes) => Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
  function azar(n, abc) {
    const b = C.getRandomValues(new Uint8Array(n));
    return Array.from(b, (x) => abc[x % abc.length]).join("");
  }

  function texto(v, max) {
    if (typeof v !== "string") return undefined;
    return v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max).trim();
  }
  // Cama sin «cama» inicial, en minúsculas y sin acentos. Idempotente.
  function normCama(s) {
    if (typeof s !== "string") return "";
    let x = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    while (/^cama\b/.test(x)) x = x.replace(/^cama\b\s*/, "");
    return x.slice(0, LIM.cama).trim();
  }

  // Validadores por campo. Devuelven el valor limpio o undefined si no sirve.
  const V = {
    nombre: (v) => texto(v, LIM.guardia),
    pnombre: (v) => texto(v, LIM.nombre),
    cama: (v) => (typeof v === "string" ? normCama(v) : undefined),
    bit: (v) => (v === 0 || v === 1 ? v : undefined),
    hora: (v) => (v === "" || (typeof v === "string" && RE_HORA.test(v)) ? v : undefined),
    id: (v) => (v === "" || (typeof v === "string" && RE_ID.test(v)) ? v : undefined),
    motivo: (v) => (v === "" || (typeof v === "string" && RE_MOTIVO.test(v)) ? v : undefined),
    estado: (v) => (ESTADOS.includes(v) ? v : undefined),
    q: (v) => texto(v, LIM.q),
    r: (v) => texto(v, LIM.r),
    d: (v) => texto(v, LIM.d),
    v: (v) => texto(v, LIM.d),
  };
  const CAMPOS_T = { c: V.cama, q: V.q, h: V.hora, u: V.bit, a: V.id, x: V.bit, s: V.bit, r: V.r, m: V.motivo, b: V.bit }; // s = 1: ya se mandó, falta el resultado
  const CAMPOS_P = { n: V.pnombre, j: V.bit }; // j = 1: no juega en el marcador
  const CAMPOS_C = { g: V.estado, d: V.d, v: V.v };

  // Triplete [valor, ts, autor] de datos ajenos. Descarta ts no finito o > 24 h al futuro.
  function campo(f, valida) {
    if (!Array.isArray(f) || f.length < 3) return null;
    const [val, ts, autor] = f;
    if (typeof ts !== "number" || !Number.isFinite(ts) || ts > hoy() + DIA) return null;
    if (typeof autor !== "string") return null;
    const v = valida(val);
    if (v === undefined) return null;
    return [v, ts, autor.slice(0, 40)];
  }
  // Registro (t, p o c) limpio, o null si no le queda ningún campo válido.
  function registro(src, campos) {
    if (!src || typeof src !== "object") return null;
    const r = nulo();
    let algo = false;
    for (const f of Object.keys(campos)) {
      const c = campo(src[f], campos[f]);
      if (c) { r[f] = c; algo = true; }
    }
    return algo ? r : null;
  }

  // Orden total para resolver un campo: gana ts mayor; empate, autor mayor; último desempate, valor.
  // Con porValor (fin) gana el 1: una guardia terminada no vuelve a abrirse.
  function cmpTrip(x, y, porValor) {
    if (porValor && x[0] !== y[0]) return x[0] < y[0] ? -1 : 1;
    if (x[1] !== y[1]) return x[1] < y[1] ? -1 : 1;
    if (x[2] !== y[2]) return x[2] < y[2] ? -1 : 1;
    return cmp(JSON.stringify(x[0]), JSON.stringify(y[0]));
  }
  const gana = (x, y, porValor) => (!x ? y : !y ? x : cmpTrip(x, y, porValor) >= 0 ? x : y);
  const minimo = (x, y) => (x === undefined ? y : y === undefined ? x : Math.min(x, y));
  const unionClaves = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();

  function fusionaRegistro(x, y, campos) {
    if (!x) return y || null;
    if (!y) return x;
    const r = nulo();
    for (const f of Object.keys(campos)) {
      const g = gana(x[f], y[f], f === "b");
      if (g) r[f] = g;
    }
    const k = minimo(x.k, y.k);
    if (k !== undefined) r.k = k;
    return Object.keys(r).length ? r : null;
  }

  // Una tarea borrada no vuelve: solo queda su marca, para que la lista no crezca.
  function poda(rec) {
    if (!rec.b || rec.b[0] !== 1) return rec;
    const r = nulo();
    r.b = rec.b;
    return r;
  }

  // Marcador final (lo que queda al terminar): solo apodos y conteos. Nada de camas ni tareas.
  const PREMIOS_K = ["codigo", "reloj", "buho", "rayo", "nota", "dedo"];
  function marcadorLimpio(m) {
    if (!m || typeof m !== "object" || !Array.isArray(m.filas)) return undefined;
    const num = (x, max) => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(max, Math.round(x))) : 0);
    const filas = [], lugar = new Map(); // lugar: posición original → posición ya limpia
    for (const [i, f] of m.filas.slice(0, 60).entries()) {
      if (!f || typeof f !== "object" || typeof f.id !== "string" || !RE_ID.test(f.id)) continue;
      lugar.set(i, filas.length);
      filas.push({
        id: f.id, n: texto(f.n, LIM.nombre) || "Sin nombre", pts: num(f.pts, 99999), h: num(f.h, 999), u: num(f.u, 999),
        p: num(f.p, 999), pend: num(f.pend, 999), l: num(f.l, 99), cafe: f.cafe ? 1 : 0, j: f.j ? 1 : 0,
      });
    }
    const premios = [];
    for (const x of Array.isArray(m.premios) ? m.premios.slice(0, 12) : []) {
      if (x && PREMIOS_K.includes(x.k) && filas.some((f) => f.id === x.id)) premios.push({ k: x.k, id: x.id, v: num(x.v, 9999) });
    }
    const dur = num(m.dur, 10 * DIA), lat = [];
    for (const x of Array.isArray(m.lat) ? m.lat.slice(0, VIVAS_MAX) : []) {
      if (Array.isArray(x) && Number.isFinite(x[0])) lat.push([num(x[0], Math.floor(dur / 60000)), lugar.has(x[1]) ? lugar.get(x[1]) : -1]);
    }
    lat.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { ini: num(m.ini, 1e14), n: texto(m.n, LIM.guardia) || "", total: num(m.total, 9999), pend: num(m.pend, 9999), dur, filas, premios, lat };
  }

  // Deja un estado de datos ajenos en forma segura. Tolera null, tipos raros y __proto__.
  function limpia(e) {
    if (e === null || typeof e !== "object") e = {};
    const r = { t: nulo(), p: nulo(), c: nulo() };
    if (typeof e.ini === "number" && Number.isFinite(e.ini) && e.ini > hoy() - 10 * DIA && e.ini < hoy() + DIA) r.ini = e.ini;
    const n = campo(e.n, V.nombre);
    if (n) r.n = n;
    const fin = campo(e.fin, V.bit);
    if (fin) r.fin = fin;
    const z = fin && fin[0] === 1 ? campo(e.z, marcadorLimpio) : null;
    if (z) r.z = z;
    if (e.t && typeof e.t === "object") {
      for (const id of Object.keys(e.t)) {
        if (!RE_ID.test(id)) continue;
        const src = e.t[id];
        const rec = registro(src, CAMPOS_T);
        if (!rec || !(rec.q || rec.b)) continue;
        if (typeof src.k === "number" && Number.isFinite(src.k)) rec.k = src.k;
        r.t[id] = poda(rec);
      }
    }
    if (e.p && typeof e.p === "object") {
      for (const id of Object.keys(e.p)) {
        if (!RE_ID.test(id)) continue;
        const rec = registro(e.p[id], CAMPOS_P);
        if (rec) r.p[id] = rec;
      }
    }
    if (e.c && typeof e.c === "object") {
      for (const k0 of Object.keys(e.c)) {
        const k = normCama(k0);
        if (!k) continue;
        const rec = registro(e.c[k0], CAMPOS_C);
        if (rec) r.c[k] = fusionaRegistro(r.c[k], rec, CAMPOS_C);
      }
    }
    return r;
  }

  // ---- secreto y cifrado

  function nuevoSecreto() {
    return b64u(C.getRandomValues(new Uint8Array(16)));
  }

  // Saca el secreto de un link (…/#g=XXXX, con texto alrededor) o de un secreto solo.
  function secretoDe(texto0) {
    if (typeof texto0 !== "string") return null;
    const m = /#g=([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/.exec(texto0);
    if (m) return m[1];
    const s = texto0.trim();
    return RE_SECRETO.test(s) ? s : null;
  }

  // Deriva del secreto la clave de escritura (w), el id público y la llave AES-GCM.
  async function llaves(secreto) {
    if (typeof secreto !== "string" || !RE_SECRETO.test(secreto)) throw new Error("secreto no válido");
    const raw = deB64u(secreto);
    const base = await C.subtle.importKey("raw", raw, "HKDF", false, ["deriveBits", "deriveKey"]);
    const salt = te.encode("guardia-equipo/v1");
    const idBits = await C.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt, info: te.encode("escribe") }, base, 128
    );
    const llave = await C.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt, info: te.encode("llave") },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
    // El id que ve el servidor es el resumen de la clave de escritura: con el id se lee, pero no se escribe.
    const escribe = new Uint8Array(idBits);
    const id = hex(new Uint8Array(await C.subtle.digest("SHA-256", escribe)).slice(0, 16));
    return { id, llave, w: hex(escribe) };
  }

  // iv(12) + ct en base64url. El id va como datos adicionales: otra guardia no descifra.
  async function cifra(llave, id, estado) {
    const iv = C.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(
      await C.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(id) }, llave, te.encode(JSON.stringify(estado)))
    );
    const out = new Uint8Array(12 + ct.length);
    out.set(iv, 0);
    out.set(ct, 12);
    return b64u(out);
  }
  async function descifra(llave, id, d) {
    if (typeof d !== "string" || !/^[A-Za-z0-9_-]+$/.test(d)) throw new Error("formato no válido");
    const bytes = deB64u(d);
    if (bytes.length < 29) throw new Error("texto demasiado corto");
    const pt = await C.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.slice(0, 12), additionalData: te.encode(id) }, llave, bytes.slice(12)
    );
    return JSON.parse(td.decode(pt));
  }

  // ---- estado

  function vacio(nombre, autor, ahora) {
    const a = String(autor || "").slice(0, 40);
    const t = Number.isFinite(ahora) ? ahora : hoy();
    return { v: 1, n: [texto(nombre, LIM.guardia) || "", t, a], ini: t, fin: [0, t, a], t: nulo(), p: nulo(), c: nulo() };
  }

  function junta(a, b) {
    const A = limpia(a), B = limpia(b);
    const r = { v: 1 };
    const n = gana(A.n, B.n, false);
    if (n) r.n = n;
    const fin = gana(A.fin, B.fin, true);
    if (fin) r.fin = fin;
    const inis = [A.ini, B.ini].filter((x) => x !== undefined);
    r.ini = inis.length ? Math.min(...inis) : hoy();
    r.t = nulo(); r.p = nulo(); r.c = nulo();
    // Guardia terminada: no queda nada de tareas, camas ni personas; solo el marcador final.
    if (fin && fin[0] === 1) {
      const z = gana(A.z, B.z, false);
      if (z) r.z = z;
    }
    if (!(fin && fin[0] === 1)) {
      for (const id of unionClaves(A.t, B.t)) {
        const rec = fusionaRegistro(A.t[id], B.t[id], CAMPOS_T);
        if (rec) r.t[id] = poda(rec);
      }
      for (const id of unionClaves(A.p, B.p)) {
        const rec = fusionaRegistro(A.p[id], B.p[id], CAMPOS_P);
        if (rec) r.p[id] = rec;
      }
      for (const k of unionClaves(A.c, B.c)) {
        const rec = fusionaRegistro(A.c[k], B.c[k], CAMPOS_C);
        if (rec) r.c[k] = rec;
      }
    }
    return r;
  }

  // Mayor ts visto en el estado (para que un cambio nuevo siempre gane).
  function maxTs(e) {
    let m = 0;
    const mira = (x) => { if (Array.isArray(x) && typeof x[1] === "number" && x[1] > m) m = x[1]; };
    mira(e.n); mira(e.fin);
    for (const id of Object.keys(e.t || {})) for (const f of Object.keys(e.t[id])) mira(e.t[id][f]);
    for (const id of Object.keys(e.p || {})) for (const f of Object.keys(e.p[id])) mira(e.p[id][f]);
    for (const k of Object.keys(e.c || {})) for (const f of Object.keys(e.c[k])) mira(e.c[k][f]);
    return m;
  }
  const tsNuevo = (e) => Math.max(hoy(), maxTs(e) + 1);

  // Cambia un campo. ruta: ["t",id,campo] | ["p",id,"n"] | ["c",cama,campo] | ["n"] | ["fin"]
  function pon(e, autor, ruta, valor) {
    const ts = tsNuevo(e);
    const a = String(autor || "").slice(0, 40);
    let dest, clave, valida;
    if (ruta[0] === "t") {
      if (!tiene(e.t, ruta[1])) throw new Error("no existe la tarea");
      dest = e.t[ruta[1]]; clave = ruta[2]; valida = CAMPOS_T[clave];
    } else if (ruta[0] === "p") {
      if (!RE_ID.test(ruta[1])) throw new Error("id de persona no válido");
      if (!tiene(e.p, ruta[1])) e.p[ruta[1]] = nulo();
      dest = e.p[ruta[1]]; clave = ruta[2]; valida = CAMPOS_P[clave];
    } else if (ruta[0] === "c") {
      const cama = normCama(ruta[1]);
      if (!cama) throw new Error("cama no válida");
      if (!tiene(e.c, cama)) e.c[cama] = nulo();
      dest = e.c[cama]; clave = ruta[2]; valida = CAMPOS_C[clave];
    } else if (ruta[0] === "n" && ruta.length === 1) {
      dest = e; clave = "n"; valida = V.nombre;
    } else if (ruta[0] === "fin" && ruta.length === 1) {
      dest = e; clave = "fin"; valida = V.bit;
    } else {
      throw new Error("ruta no válida");
    }
    const v = valida ? valida(valor) : undefined;
    if (v === undefined) throw new Error("valor no válido para " + clave);
    dest[clave] = [v, ts, a];
    if (ruta[0] === "t" && clave === "b" && v === 1) e.t[ruta[1]] = poda(dest);
    if (ruta[0] === "fin" && v === 1 && !e.z) {
      const m = marcador(e);
      if (m.total) e.z = [marcadorLimpio(m), ts, a];
    }
    if (ruta[0] === "fin" && v === 1) { e.t = nulo(); e.c = nulo(); e.p = nulo(); }
  }

  // Crea una tarea y devuelve su id.
  function tarea(e, autor, d) {
    if (Object.keys(e.t).filter((x) => !(e.t[x].b && e.t[x].b[0] === 1)).length >= VIVAS_MAX) throw new Error("lista llena");
    const ts = tsNuevo(e);
    const a = String(autor || "").slice(0, 40);
    const val = {
      c: V.cama(d.c ?? ""), q: V.q(d.q ?? ""), h: V.hora(d.h ?? ""),
      a: V.id(d.a ?? ""), m: V.motivo(d.m ?? ""),
    };
    for (const f of Object.keys(val)) if (val[f] === undefined) throw new Error("tarea: " + f + " no válido");
    let id;
    do { id = azar(8, "abcdefghijklmnopqrstuvwxyz0123456789"); } while (tiene(e.t, id));
    // k único dentro de la guardia: así el orden de tareas creadas en el mismo ms es estable.
    const usados = new Set(Object.keys(e.t).map((x) => e.t[x].k));
    let k = Math.floor(hoy());
    while (usados.has(k)) k++;
    e.t[id] = {
      c: [val.c, ts, a], q: [val.q, ts, a], h: [val.h, ts, a],
      u: [d.u ? 1 : 0, ts, a], a: [val.a, ts, a], x: [0, ts, a], // `s` se escribe hasta que se manda: así la lista llena sigue cabiendo
      r: ["", ts, a], m: [val.m, ts, a], b: [0, ts, a], k,
    };
    return id;
  }

  const hayLugar = (e) => Object.keys(e.t || {}).length + Object.keys(e.c || {}).length + Object.keys(e.p || {}).length > 0;

  // Tareas no borradas, ya sin ts. No hechas primero; urgentes; por hora desde el inicio; luego k.
  // Hechas: la más reciente primero.
  function lista(e) {
    const inicio = new Date(e.ini ?? Date.now());
    const minIni = inicio.getHours() * 60 + inicio.getMinutes();
    const off = (h) => {
      if (!h) return Infinity;
      const [hh, mm] = h.split(":").map(Number);
      return (hh * 60 + mm - minIni + 1440) % 1440;
    };
    const filas = [];
    for (const id of Object.keys(e.t || {})) {
      const r = e.t[id];
      if (r.b && r.b[0] === 1) continue;
      const v = (k, d) => (r[k] ? r[k][0] : d);
      filas.push({
        id, c: v("c", ""), q: v("q", ""), h: v("h", ""), u: v("u", 0), a: v("a", ""),
        x: v("x", 0), s: v("s", 0), r: v("r", ""), m: v("m", ""), k: r.k ?? 0,
        ht: r.h ? r.h[1] : 0, st: r.s && r.s[0] === 1 ? r.s[1] : 0, sa: r.s ? r.s[2] : "", xt: r.x ? r.x[1] : 0, xa: r.x ? r.x[2] : "",
      });
    }
    filas.sort(
      (p, q) =>
        cmp(p.x, q.x) ||
        (p.x ? cmp(q.xt, p.xt) : cmp(q.u, p.u) || cmp(off(p.h), off(q.h))) ||
        cmp(p.k, q.k) ||
        cmp(p.id, q.id)
    );
    return filas;
  }

  function nombrePersona(e, a) {
    const p = tiene(e.p, a) ? e.p[a] : null;
    return (p && p.n && p.n[0]) || "Sin nombre";
  }

  // El cuadro de cada pendiente: 0 vacío (sin hacer), 1 mitad en diagonal (ya se mandó, falta el resultado), 2 lleno (listo).
  const cuadro = (t) => (t.x ? 2 : t.s ? 1 : 0);
  // Cambia el cuadro; solo escribe lo que cambia. Lo lleno conserva `s`: así «Deshacer» regresa a la mitad.
  function ponCuadro(e, autor, id, n) {
    const r = tiene(e.t, id) ? e.t[id] : null;
    if (!r) return;
    const x = n === 2 ? 1 : 0;
    if ((r.x ? r.x[0] : 0) !== x) pon(e, autor, ["t", id, "x"], x);
    if (n < 2 && (r.s ? r.s[0] : 0) !== n) pon(e, autor, ["t", id, "s"], n);
  }

  function textoLista(e) {
    const nombre = (e.n && e.n[0]) || "";
    const cabeza = "*Pendientes" + (nombre ? " de " + nombre : "") + "*";
    const pend = lista(e).filter((t) => !t.x);
    if (!pend.length) return cabeza + "\n\nSin pendientes.";
    // Grupos por persona; «Sin asignar» primero.
    const grupos = new Map();
    for (const t of pend) {
      if (!grupos.has(t.a)) grupos.set(t.a, []);
      grupos.get(t.a).push(t);
    }
    const claves = [...grupos.keys()].sort((x, y) => (x === "" ? -1 : y === "" ? 1 : 0));
    const bloques = claves.map((a) => {
      const nom = a === "" ? "Sin asignar" : nombrePersona(e, a);
      const lineas = grupos.get(a).map(
        (t) => (t.s ? "◪ " : "□ ") + (t.c ? "Cama " + t.c : "Sin cama") + ": " + t.q + (t.h ? " (" + t.h + ")" : "") + (t.u ? " URGENTE" : "") + (t.s ? " - falta resultado" : "")
      );
      return ["*" + nom + "*", ...lineas].join("\n");
    });
    return [cabeza, ...bloques].join("\n\n");
  }

  // Orden natural: «2» antes que «10».
  function natural(x, y) {
    const a = x.match(/\d+|\D+/g) || [];
    const b = y.match(/\d+|\D+/g) || [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const p = a[i], q = b[i];
      if (p === q) continue;
      if (/^\d/.test(p) && /^\d/.test(q)) {
        const d = Number(p) - Number(q);
        if (d) return d;
        continue;
      }
      return p < q ? -1 : 1;
    }
    return a.length - b.length;
  }

  function textoEntrega(e, fecha) {
    const nombre = (e.n && e.n[0]) || "";
    const fechaTxt =
      typeof fecha === "string" ? fecha
        : fecha instanceof Date || typeof fecha === "number" ? new Date(fecha).toLocaleDateString("es-MX")
          : "";
    const tareas = lista(e);
    const camas = new Set(Object.keys(e.c || {}).filter(Boolean));
    for (const t of tareas) if (t.c) camas.add(t.c);
    const ETQ = { estable: "Estable", vigilar: "Vigilar", grave: "Grave" };
    const bloques = [];
    for (const cama of [...camas].sort(natural)) {
      const info = (tiene(e.c, cama) ? e.c[cama] : null) || {};
      const g = info.g ? info.g[0] : "";
      const d = info.d ? info.d[0] : "";
      const vg = info.v ? info.v[0] : "";
      const mias = tareas.filter((t) => t.c === cama);
      const pend = mias.filter((t) => !t.x && !t.s && t.q).map((t) => t.q);
      const falta = mias.filter((t) => !t.x && t.s && t.q).map((t) => t.q);
      const hechos = mias.filter((t) => t.x && t.q).map((t) => t.q + (t.r ? " (" + t.r + ")" : ""));
      const lineas = [d, vg ? "Vigilar: " + vg : "", pend.length ? "Pendiente: " + pend.join("; ") : "", falta.length ? "Falta resultado: " + falta.join("; ") : "", hechos.length ? "Hecho: " + hechos.join("; ") : ""].filter(Boolean);
      if (!lineas.length) continue;
      bloques.push(["Cama " + cama + (ETQ[g] ? " · " + ETQ[g] : ""), ...lineas].join("\n"));
    }
    // Tareas sin cama, al final.
    const sinCama = tareas.filter((t) => !t.c);
    const pendSin = sinCama.filter((t) => !t.x && t.q).map((t) => "- " + t.q + (t.s ? " (falta resultado)" : ""));
    const hechSin = sinCama.filter((t) => t.x && t.q).map((t) => t.q + (t.r ? " (" + t.r + ")" : ""));
    const lineasSin = [...pendSin, hechSin.length ? "Hecho: " + hechSin.join("; ") : ""].filter(Boolean);
    if (lineasSin.length) bloques.push(["Pendientes sin cama", ...lineasSin].join("\n"));
    if (!bloques.length) return "Sin pendientes registrados.";
    const cabeza = "*Entrega de " + (nombre || "guardia") + "*" + (fechaTxt ? " · " + fechaTxt : "");
    return [cabeza, ...bloques].join("\n\n");
  }

  // ---- marcador: un juego entre compañeros, no una medida de la atención

  const PUNTOS = { hecho: 10, urgente: 5, tiempo: 5, resultado: 2 };
  const GRACIA = 15 * 60000;

  // Momento en que vence una tarea con hora: la primera vez que da esa hora desde que se le puso (con 30 min de margen).
  function vence(t) {
    if (!t.h || !t.ht) return 0;
    const [hh, mm] = t.h.split(":").map(Number);
    const desde = t.ht - 30 * 60000;
    const d = new Date(desde);
    d.setHours(hh, mm, 0, 0);
    if (d.getTime() < desde) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  const aTiempo = (t) => { const v = vence(t); return !!v && (t.st ? Math.min(t.st, t.xt) : t.xt) <= v + GRACIA; }; // lo que se mandó a tiempo cuenta, aunque el resultado tarde
  // Puntos de una tarea hecha. Son de quien la tomó; si nadie la tomó, de quien la marcó.
  const puntos = (t) =>
    PUNTOS.hecho + (t.u ? PUNTOS.urgente : 0) + (aTiempo(t) ? PUNTOS.tiempo : 0) + (t.r ? PUNTOS.resultado : 0);
  const duenoDe = (t) => t.a || t.xa;

  function marcador(e) {
    const ts = lista(e);
    const hechas = ts.filter((t) => t.x);
    const gente = new Map();
    const ficha = (id) => {
      if (!gente.has(id)) {
        const p = tiene(e.p, id) ? e.p[id] : null;
        gente.set(id, { id, n: nombrePersona(e, id), pts: 0, h: 0, u: 0, p: 0, pend: 0, l: 0, cafe: 0, j: p && p.j && p.j[0] === 1 ? 1 : 0, r: 0, noche: 0, pide: 0, mins: [] });
      }
      return gente.get(id);
    };
    for (const id of Object.keys(e.p || {})) if (e.p[id].n) ficha(id);
    for (const t of ts) if (!t.x && RE_ID.test(t.a)) ficha(t.a).pend++;
    for (const t of hechas) {
      const id = duenoDe(t);
      if (!RE_ID.test(id)) continue;
      const f = ficha(id);
      f.pts += puntos(t); f.h++;
      if (t.u) f.u++;
      if (aTiempo(t)) f.p++;
      if (t.r) f.r++;
      if (new Date(t.xt).getHours() < 6) f.noche++;
      const ra = e.t[t.id].a;
      const min = ra && ra[0] ? (t.xt - ra[1]) / 60000 : 0;
      if (min >= 1) f.mins.push(min);
      const pidio = e.t[t.id].q ? e.t[t.id].q[2] : "";
      if (pidio && pidio !== id && gente.has(pidio)) gente.get(pidio).pide++;
    }
    const filas = [...gente.values()].sort((a, b) => a.j - b.j || b.pts - a.pts || b.h - a.h || cmp(a.n, b.n) || cmp(a.id, b.id));
    const juegan = filas.filter((f) => !f.j);
    juegan.forEach((f, i) => { f.l = i && juegan[i - 1].pts === f.pts ? juegan[i - 1].l : i + 1; });
    // El último lugar solo se anuncia cuando ya hay juego: dos o más personas, tres o más hechos y diferencia de puntos.
    const minimoPts = juegan.length ? juegan[juegan.length - 1].pts : 0;
    if (juegan.length >= 2 && hechas.length >= 3 && juegan[0].pts > minimoPts) for (const f of juegan) if (f.pts === minimoPts) f.cafe = 1;

    const premios = [];
    const mejor = (k, val, min) => {
      let g = null;
      for (const f of juegan) if (val(f) >= min && (!g || val(f) > val(g))) g = f;
      if (g) premios.push({ k, id: g.id, v: val(g) });
    };
    if (juegan.length >= 2) {
      mejor("codigo", (f) => f.u, 2);
      mejor("reloj", (f) => f.p, 2);
      mejor("buho", (f) => f.noche, 2);
      const media = (f) => { const m = f.mins.slice().sort((a, b) => a - b); return m[Math.floor((m.length - 1) / 2)]; };
      const rap = juegan.filter((f) => f.mins.length >= 3).sort((a, b) => media(a) - media(b))[0];
      if (rap) premios.push({ k: "rayo", id: rap.id, v: Math.max(1, Math.round(media(rap))) });
      mejor("nota", (f) => f.r, 2);
      mejor("dedo", (f) => f.pide, 3);
    }
    // Latidos: [minuto desde el inicio, posición de la persona en filas], uno por pendiente hecho.
    const ini = e.ini ?? hoy(), dur = Math.max(hoy() - ini, 60000), pos = new Map(filas.map((f, i) => [f.id, i]));
    const lat = hechas.map((t) => [
      Math.max(0, Math.min(Math.floor(dur / 60000), Math.floor((t.xt - ini) / 60000))), pos.get(duenoDe(t)) ?? -1,
    ]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return {
      n: (e.n && e.n[0]) || "", total: hechas.length, pend: ts.length - hechas.length, dur,
      filas: filas.map(({ id, n, pts, h, u, p, pend, l, cafe, j }) => ({ id, n, pts, h, u, p, pend, l, cafe, j })),
      premios, lat, ini,
    };
  }

  // La hora con más pendientes hechos: {d: minuto en que empieza, n: cuántos}. null si no pasa de 2.
  function pico(lat) {
    let g = null;
    for (let i = 0, j = 0; i < lat.length; i++) {
      if (j < i) j = i;
      while (j < lat.length && lat[j][0] < lat[i][0] + 60) j++;
      if (j - i > (g ? g.n : 2)) g = { d: lat[i][0], n: j - i };
    }
    return g;
  }

  const cuantos = (n, uno, varios) => n + " " + (n === 1 ? uno : varios);
  // [título, detalle con el dato]
  const PREMIOS = {
    codigo: ["Código rojo", (v) => cuantos(v, "urgente resuelto", "urgentes resueltos")],
    reloj: ["Reloj suizo", (v) => cuantos(v, "pendiente a tiempo", "pendientes a tiempo")],
    buho: ["Búho de guardia", (v) => cuantos(v, "hecho de madrugada", "hechos de madrugada")],
    rayo: ["Rayo", (v) => v + " min por pendiente"],
    nota: ["Todo por escrito", (v) => cuantos(v, "resultado anotado", "resultados anotados")],
    dedo: ["Dedo señalador", (v) => cuantos(v, "encargo a otros", "encargos a otros")],
  };
  const juntaNombres = (ns) => (ns.length < 2 ? ns.join("") : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1]);

  function textoMarcador(m, final) {
    const de = (id) => (m.filas.find((f) => f.id === id) || {}).n || "";
    const med = ["", "\u{1F947}", "\u{1F948}", "\u{1F949}"];
    const bloques = ["*" + (final ? "Resultados" : "Así va el marcador") + (m.n ? " de " + m.n : "") + "*\n" + cuantos(m.total, "pendiente hecho", "pendientes hechos") + " entre todos"];
    const juegan = m.filas.filter((f) => !f.j);
    if (juegan.length) bloques.push(juegan.map((f) => (med[f.l] || f.l + ".") + " " + f.n + ": " + cuantos(f.pts, "punto", "puntos") + " (" + cuantos(f.h, "hecho", "hechos") + ")").join("\n"));
    if (m.premios.length) bloques.push(m.premios.map((x) => "*" + PREMIOS[x.k][0] + ":* " + de(x.id) + ", " + PREMIOS[x.k][1](x.v)).join("\n"));
    const cafe = juegan.filter((f) => f.cafe).map((f) => f.n);
    if (cafe.length) bloques.push("\u2615 " + (final ? "" : "Por ahora, ") + juntaNombres(cafe) + (cafe.length > 1 ? " pagan" : " paga") + " el café.");
    return bloques.join("\n\n");
  }

  const caduca = (e, ahora) => ahora - e.ini >= 72 * 3600000;

  // ---- sincronización

  // o: {url, secreto, estado, e, nueva, guarda(estado, meta), avisa(info), fetch, ahora, tiempo}
  // tiempo (opcional) = {set(fn, ms) → id, clear(id)}; sirve para pruebas sin esperar.
  function sincro(o) {
    const ahora = o.ahora || (() => Date.now());
    const f = o.fetch || globalThis.fetch;
    const tm = o.tiempo || { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h) };
    const guarda = o.guarda || (() => {});
    const avisa = o.avisa || (() => {});
    const url = o.url;

    let estado = o.estado;
    let e = o.e ?? null;
    let llave = null, id = null, w = null, valido = false, oido = false;
    const listo = llaves(o.secreto).then(
      (k) => { llave = k.llave; id = k.id; w = k.w; valido = true; },
      () => {}
    );

    let sucio = !!o.nueva, cambios = 0, ultimo = o.ultimo || 0;
    let ultimaAct = -Infinity, ultimaLectura = -Infinity, ultimoCambio = -Infinity;
    let vis = true, parado = true, enCurso = false, enviando = false, noExiste = false;
    let base = "al-dia", fallos = 0, esperaHasta = 0, tProx = null;

    const reloj = () => ahora() + desfase;
    const terminada = () => !!estado.fin && estado.fin[0] === 1;
    // La caducidad solo se decide con la hora del servidor, nunca con la del cel.
    const caducada = () => oido && caduca(estado, reloj());
    const cerrada = () => terminada() || caducada();
    // Si terminó o caducó, vacía tareas, camas y personas. Solo «terminada» se manda: caducar borra lo de este aparato.
    function cierraSi() {
      if (!cerrada()) return;
      if (!terminada()) sucio = false;
      if (!hayLugar(estado)) return;
      estado = { ...estado, t: nulo(), c: nulo(), p: nulo() };
      if (terminada()) sucio = true;
    }
    // Aprende la hora del servidor. La primera vez baja a «ahora» lo que este cel marcó en el futuro.
    function oye(t) {
      if (typeof t !== "number" || !Number.isFinite(t)) return;
      const dif = t - ahora();
      desfase = Math.abs(dif) > 120000 ? dif : 0;
      if (oido) return;
      oido = true;
      const tope = reloj(), mal = tope + 600000;
      const baja = (r) => {
        for (const f of Object.keys(r)) if (Array.isArray(r[f]) && r[f][1] > mal) r[f] = [r[f][0], tope, r[f][2]];
      };
      const x = JSON.parse(JSON.stringify(estado));
      baja(x);
      for (const g of ["t", "p", "c"]) for (const k of Object.keys(x[g] || {})) baja(x[g][k]);
      if (e === null && o.nueva && Math.abs(x.ini - tope) > 600000 && desfase) x.ini = tope;
      estado = x;
    }
    const info = () => ({
      estatus: cerrada() ? "cerrada" : noExiste ? "no-existe" : enviando ? "enviando" : base,
      ultimo,
      sucio,
    });
    const persiste = () => guarda(estado, { e, sucio, ultimo });
    const notifica = () => avisa(info());
    const espera = (ms) => new Promise((res) => tm.set(res, ms));
    const tasa = () => {
      const d = ahora() - ultimaAct;
      return d < 45000 ? 8000 : d < 180000 ? 20000 : d < 600000 ? 60000 : 300000;
    };
    function bien() { fallos = 0; esperaHasta = 0; base = "al-dia"; ultimo = ahora(); }
    function falla(st) {
      enviando = false;
      base = st === 503 ? "llena" : st === 413 || st === 400 ? "muy-grande" : "sin-red";
      fallos++;
      if (base !== "sin-red") { esperaHasta = ahora() + 600000; return; }
      esperaHasta = ahora() + [5, 10, 20, 40, 60][Math.min(fallos - 1, 4)] * 1000;
    }

    async function peticion(m, cuerpo, destino) {
      const op = { method: m };
      if (cuerpo) {
        op.headers = { "Content-Type": "text/plain;charset=UTF-8" };
        op.body = JSON.stringify(cuerpo);
      }
      let res;
      try { res = await f(destino || url, op); } catch (err) { return { status: 0, json: null }; }
      let json = null;
      try { json = await res.json(); } catch (err) { json = null; }
      if (json) oye(json.t);
      return { status: res.status, json };
    }

    async function lee() {
      const cuando = cambios;
      ultimaLectura = ahora();
      const q = url + (url.includes("?") ? "&" : "?") + "id=" + id + (e !== null ? "&e=" + encodeURIComponent(e) : "");
      const r = await peticion("GET", null, q);
      if (r.status === 200 && r.json && r.json.igual) { bien(); return; }
      if (r.status === 404) { noExiste = true; return; }
      if (r.status !== 200 || !r.json) { falla(r.status); return; }
      let remoto;
      try { remoto = await descifra(llave, id, r.json.d); } catch (err) { falla(0); return; }
      const canon = junta(remoto, remoto);
      const antes = ser(estado);
      e = r.json.e ?? e;
      estado = junta(estado, remoto);
      cierraSi();
      sucio = cambios !== cuando || ser(estado) !== ser(canon);
      if (ser(estado) !== antes) ultimaAct = ahora(); // cambio recibido: consultar más seguido
      bien();
    }

    async function envia() {
      let r409 = 0;
      for (;;) {
        // Guardia nueva: antes de crearla se pregunta la hora, para que nazca con la fecha correcta.
        if (e === null && !oido) {
          const h = await peticion("GET", null, url + (url.includes("?") ? "&" : "?") + "id=" + id);
          if (!oido) { falla(h.status); return; }
          cierraSi();
          if (caducada()) return;
        }
        const cuando = cambios;
        const snap = estado;
        enviando = true;
        let d;
        try { d = await cifra(llave, id, snap); } catch (err) { falla(0); return; }
        const cuerpo = e === null ? { id, w, d, nueva: 1 } : { id, w, d, e };
        const r = await peticion("POST", cuerpo);
        enviando = false;
        if (r.status === 200 && r.json) {
          e = r.json.e ?? e;
          bien();
          sucio = cambios !== cuando;
          return;
        }
        if (r.status === 409 && r.json) {
          let remoto;
          try { remoto = await descifra(llave, id, r.json.d); } catch (err) { falla(0); return; }
          e = r.json.e ?? e;
          const canon = junta(remoto, remoto);
          estado = junta(estado, remoto);
          cierraSi();
          sucio = cambios !== cuando || ser(estado) !== ser(canon);
          bien();
          persiste();
          r409++;
          if (!sucio) return;
          if (r409 > 5) { falla(409); return; } // sigue chocando: esperar en vez de gastar el cupo
          await espera(100 + Math.random() * 500);
          if (parado) return;
          continue;
        }
        if (r.status === 404) {
          // Ya no existe: se vuelve a crear solo si no caducó ni terminó.
          if (cuerpo.nueva || cerrada()) { noExiste = true; return; }
          e = null;
          continue;
        }
        falla(r.status);
        return;
      }
    }

    async function ciclo() {
      if (enCurso || parado || !valido) return;
      enCurso = true;
      try {
        cierraSi();
        if (sucio) { if (!noExiste) await envia(); }
        else if (!noExiste && !cerrada()) await lee();
      } catch (err) {
        falla(0);
      }
      enCurso = false;
      persiste();
      notifica();
      programa();
    }

    function programa() {
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
      if (parado || !valido || enCurso) return;
      let cuando = null;
      if (sucio) {
        if (!noExiste) cuando = Math.max(ultimoCambio + 1200, esperaHasta);
      } else if (vis && !noExiste && !cerrada()) {
        cuando = Math.max(ultimaLectura + tasa(), esperaHasta);
      }
      if (cuando === null) return;
      tProx = tm.set(() => { tProx = null; ciclo(); }, Math.max(0, cuando - ahora()));
    }

    function ya() {
      if (parado || !valido || enCurso) return;
      if (!sucio && !vis) return;
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
      const cuando = sucio
        ? Math.max(0, esperaHasta - ahora())
        : Math.max(ultimaLectura + 2000, esperaHasta) - ahora();
      tProx = tm.set(() => { tProx = null; ciclo(); }, Math.max(0, cuando));
    }

    function cambia(fn) {
      const r = fn(estado);
      if (r !== undefined && r !== null && typeof r === "object") estado = r;
      cierraSi();
      cambios++;
      sucio = true;
      noExiste = false;
      ultimoCambio = ahora();
      ultimaAct = ahora();
      persiste();
      notifica();
      programa();
    }

    async function arranca() {
      parado = false;
      await listo;
      if (!valido) { base = "sin-red"; notifica(); return; }
      ultimaAct = ahora();
      // Recargar la página respeta el ritmo: si se leyó hace menos de 1 min, no lee de inmediato.
      const hace = ahora() - ultimo;
      if (e !== null && !sucio && hace >= 0 && hace < 60000) ultimaLectura = ultimo;
      cierraSi();
      persiste();
      notifica();
      programa();
    }

    function para() {
      parado = true;
      if (tProx !== null) { tm.clear(tProx); tProx = null; }
    }

    function actividad() {
      ultimaAct = ahora();
      if (!enCurso) programa();
    }

    function visible(b) {
      vis = !!b;
      if (vis) ya(); else programa();
    }

    return {
      get estado() { return estado; },
      cambia, arranca, para, actividad, visible, ya, info,
    };
  }

  globalThis.GuardiaDatos = {
    nuevoSecreto, secretoDe, llaves, cifra, descifra, vacio, junta, pon, tarea,
    normCama, lista, textoLista, textoEntrega, caduca, sincro,
    marcador, marcadorLimpio, pico, textoMarcador, vence, puntos, duenoDe, cuadro, ponCuadro, PREMIOS, PUNTOS,
  };
})();

;
/* Resultados (foto o PDF) en la carpeta de cada quien. Sin DOM. Expone globalThis.GuardiaCarpeta.
   El archivo nunca pasa por el servidor de la guardia ni se guarda en la app: va del aparato al Google Drive de la persona.
   Permiso pedido: drive.file, la app solo ve lo que ella misma creó. */
(function(){
"use strict";
if(globalThis.GuardiaCarpeta)return;
var CLAVE="guardia-carpeta",PERMISO="https://www.googleapis.com/auth/drive.file",API="https://www.googleapis.com/";
var CARP="application/vnd.google-apps.folder",LADO=2600,CHICO=5000000,MAX=30000000;
/* acomodo: niveles de carpetas y partes del nombre del archivo */
var NIVELES=[["guardia","Guardia"],["paciente","Paciente"],["estudio","Estudio"],["fecha","Fecha"]];
var PARTES=[["paciente","Cama"],["estudio","Estudio"],["fecha","Fecha"],["hora","Hora"]];
var DEF={raiz:"Resultados de guardia",niveles:["guardia","paciente"],nombre:["fecha","hora","estudio"]};

function copia(x){return JSON.parse(JSON.stringify(x))}
function limpiaNombre(s,max){
  return String(s==null?"":s).replace(/[\\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+|\.+$/g,"").slice(0,max||80).trim();
}
function lista(v,ops,def){
  if(!Array.isArray(v))return def.slice();
  var ok=ops.map(function(o){return o[0]});
  return v.filter(function(x,i){return ok.indexOf(x)>=0&&v.indexOf(x)===i});
}
function acomodo(x){
  x=x&&typeof x==="object"?x:{};
  var nombre=lista(x.nombre,PARTES,DEF.nombre);
  return {raiz:limpiaNombre(x.raiz,60)||DEF.raiz,niveles:lista(x.niveles,NIVELES,DEF.niveles),nombre:nombre.length?nombre:DEF.nombre.slice()};
}
function lee(){
  var x=null;try{x=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
  x=x&&typeof x==="object"?x:{};
  return {modo:x.modo==="drive"||x.modo==="otro"?x.modo:"",aco:acomodo(x.aco),rt:typeof x.rt==="string"?x.rt:"",at:typeof x.at==="string"?x.at:"",exp:+x.exp||0,pend:x.pend&&typeof x.pend==="object"?x.pend:null};
}
function pon(cambio){
  var x=lee();Object.keys(cambio).forEach(function(k){x[k]=cambio[k]});
  localStorage.setItem(CLAVE,JSON.stringify(x));return x;
}
function dd(n){return (n<10?"0":"")+n}
function dia(ms){var d=new Date(ms);return d.getFullYear()+"-"+dd(d.getMonth()+1)+"-"+dd(d.getDate())}
/* c = {guardia, gid, cama, ck: cama normalizada, estudio, ms, ini} */
function valores(c){
  var d=new Date(c.ms);
  return {guardia:limpiaNombre(c.guardia,60)||"Guardia",paciente:c.cama?"Cama "+limpiaNombre(c.cama,20):"Sin cama",
    estudio:limpiaNombre(c.estudio,60)||"Resultado",fecha:dia(c.ms),hora:dd(d.getHours())+"."+dd(d.getMinutes())};
}
/* carpetas desde la raíz. Sin nivel Guardia, el paciente lleva el día en que empezó: la cama 5 de otra guardia es otra persona */
function carpetas(a,c){
  var v=valores(c),conG=a.niveles.indexOf("guardia")>=0;
  return [a.raiz].concat(a.niveles.map(function(n){
    return n==="paciente"&&!conG?v.paciente+" ("+dia(c.ini||c.ms)+")":v[n];
  }));
}
/* el nombre siempre dice la cama si las carpetas no la dicen */
function archivo(a,c,ext,n,suelto){
  var v=valores(c),ps=a.nombre.slice();
  if((suelto||a.niveles.indexOf("paciente")<0)&&ps.indexOf("paciente")<0)ps.unshift("paciente");
  return limpiaNombre(ps.map(function(p){return v[p]}).join(" "),150)+(n>1?" ("+n+")":"")+"."+ext;
}
async function resumen(s){
  var b=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
  return Array.from(b.slice(0,16)).map(function(x){return (x<16?"0":"")+x.toString(16)}).join("");
}
function b64u(b){return btoa(String.fromCharCode.apply(null,b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function azar(n){return b64u(crypto.getRandomValues(new Uint8Array(n)))}
function falla(cod,msg){var e=new Error(msg);e.cod=cod;return e}

/* ---------- archivos: la foto se vuelve a dibujar para quitarle ubicación y datos del celular ---------- */
async function prepara(f){
  if(f.size>MAX)throw falla("grande","El archivo pesa más de 30 MB.");
  if(f.type==="application/pdf"||/\.pdf$/i.test(f.name))return {blob:f,ext:"pdf",tipo:"application/pdf"};
  if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name))throw falla("tipo","Solo se pueden subir fotos o PDF.");
  var im;
  try{im=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){throw falla("foto","No se pudo abrir la foto. Prueba con una captura de pantalla o un PDF.")}
  var k=Math.min(1,LADO/Math.max(im.width,im.height)),cv=document.createElement("canvas");
  cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
  var x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
  if(im.close)im.close();
  var b=await new Promise(function(r){cv.toBlob(r,"image/jpeg",.9)});
  if(!b)throw falla("foto","No se pudo abrir la foto. Prueba con una captura de pantalla o un PDF.");
  return {blob:b,ext:"jpg",tipo:"image/jpeg"};
}

/* ---------- conexión con Google: código con PKCE; el secreto vive en el servidor, que no guarda nada ---------- */
async function servidor(url,cuerpo){
  var r;
  try{r=await fetch(url+"/api/drive",cuerpo?{method:"POST",headers:{"content-type":"text/plain"},body:JSON.stringify(cuerpo)}:{cache:"no-store"})}
  catch(e){throw falla("red","Sin conexión. Intenta otra vez.")}
  var j=null;try{j=await r.json()}catch(e){}
  if(r.status===401)throw falla("sesion","Google pide que conectes tu Drive otra vez.");
  if(!r.ok||!j)throw falla("srv","No se pudo conectar con Google. Intenta otra vez.");
  return j;
}
async function disponible(url){try{var j=await servidor(url);return typeof j.id==="string"?j.id:""}catch(e){return null}}
function regreso(app){return app?location.origin+location.pathname.replace(/[^\/]*$/,"")+"app.html":location.origin+"/"}
async function conecta(id,app){
  var v=azar(48),st="ge."+azar(16),r=regreso(app);
  var reto=b64u(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))));
  pon({pend:{st:st,v:v,r:r,t:Date.now()}});
  var q=new URLSearchParams({client_id:id,redirect_uri:r,response_type:"code",scope:PERMISO,access_type:"offline",prompt:"consent",state:st,code_challenge:reto,code_challenge_method:"S256"});
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?"+q);
}
/* vuelta de Google. busca = los parámetros con que regresó la página */
async function vuelve(url,busca){
  var q=new URLSearchParams(busca||""),st=q.get("state")||"";
  if(st.indexOf("ge.")!==0)return false;
  var p=lee().pend;pon({pend:null});
  if(q.get("error"))throw falla("no","No se conectó tu Drive. Puedes intentarlo cuando quieras.");
  if(!p||p.st!==st||Date.now()-p.t>1800000)throw falla("estado","No se pudo terminar la conexión. Elige otra vez «Mi Google Drive».");
  var j=await servidor(url,{a:"code",code:q.get("code"),v:p.v,r:p.r});
  if(String(j.scope||"").split(" ").indexOf(PERMISO)<0||!j.rt)throw falla("permiso","Falta dar permiso para guardar en tu Drive. Elige otra vez «Mi Google Drive».");
  pon({modo:"drive",rt:j.rt,at:j.at,exp:Date.now()+(j.dura-120)*1000});
  return true;
}
async function llave(url,nueva){
  var x=lee();
  if(!x.rt)throw falla("sesion","Google pide que conectes tu Drive otra vez.");
  if(!nueva&&x.at&&x.exp>Date.now())return x.at;
  try{
    var j=await servidor(url,{a:"ref",rt:x.rt});
    pon({at:j.at,exp:Date.now()+(j.dura-120)*1000});return j.at;
  }catch(e){if(e.cod==="sesion")pon({rt:"",at:"",exp:0});throw e}
}
async function desconecta(url){
  var rt=lee().rt;pon({rt:"",at:"",exp:0,modo:""});
  if(rt)try{await servidor(url,{a:"rev",rt:rt})}catch(e){}
}
async function g(url,ruta,op){
  op=op||{};
  for(var i=0;i<2;i++){
    var at=await llave(url,i>0),r;
    try{r=await fetch(/^https:/.test(ruta)?ruta:API+ruta,{method:op.m||"GET",body:op.b,headers:Object.assign({authorization:"Bearer "+at},op.h||{})})}
    catch(e){throw falla("red","Sin conexión. Intenta otra vez.")}
    if(r.status===401&&!i)continue;
    if(r.ok)return r;
    var j=null;try{j=await r.json()}catch(e){}
    if(/storageQuota/i.test(JSON.stringify(j||"")))throw falla("lleno","Tu Google Drive está lleno.");
    throw falla("drive","Google Drive no aceptó el archivo. Intenta otra vez.");
  }
}
var CAMPOS="id,name,webViewLink,createdTime,mimeType";
function busca(url,prop,val,extra){
  var q="appProperties has { key='"+prop+"' and value='"+val+"' } and trashed=false"+(extra||"");
  return g(url,"drive/v3/files?"+new URLSearchParams({q:q,fields:"files("+CAMPOS+")",orderBy:"createdTime",pageSize:"100"})).then(function(r){return r.json()}).then(function(j){return j.files||[]});
}
/* cada carpeta lleva una marca invisible: si la persona la renombra o la mueve en Drive, se sigue encontrando */
async function asegura(url,a,c){
  var ns=carpetas(a,c),cadena="v1",padre="",ult=null;
  for(var i=0;i<ns.length;i++){
    var niv=i?a.niveles[i-1]:"raiz";
    cadena+="/"+niv+":"+(i===0?"":niv==="guardia"?c.gid:niv==="paciente"?c.gid+":"+c.ck:ns[i]);
    var k=await resumen(cadena),h=(await busca(url,"gecarp",k," and mimeType='"+CARP+"'"))[0];
    if(!h){
      var m={name:ns[i],mimeType:CARP,appProperties:{gecarp:k}};if(padre)m.parents=[padre];
      h=await (await g(url,"drive/v3/files?fields="+CAMPOS,{m:"POST",h:{"content-type":"application/json"},b:JSON.stringify(m)})).json();
    }
    padre=h.id;ult=h;
  }
  return ult;
}
function paciente(c){return resumen("p:"+c.gid+":"+c.ck)}
async function sube(url,a,c,ps,avance){
  var carp=await asegura(url,a,c),pk=await paciente(c),out=[];
  for(var i=0;i<ps.length;i++){
    var p=ps[i];if(avance)avance(i+1,ps.length);
    if(p.hecho){out.push(p.hecho);continue}
    var meta=JSON.stringify({name:archivo(a,c,p.ext,ps.length>1?i+1:1),parents:[carp.id],appProperties:{geres:pk}}),r;
    if(p.blob.size<=CHICO){
      var lim="ge"+azar(12);
      r=await g(url,"upload/drive/v3/files?uploadType=multipart&fields="+CAMPOS,{m:"POST",h:{"content-type":"multipart/related; boundary="+lim},
        b:new Blob(["--"+lim+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+meta+"\r\n--"+lim+"\r\nContent-Type: "+p.tipo+"\r\n\r\n",p.blob,"\r\n--"+lim+"--"])});
    }else{
      var s=await g(url,"upload/drive/v3/files?uploadType=resumable&fields="+CAMPOS,{m:"POST",h:{"content-type":"application/json; charset=UTF-8","x-upload-content-type":p.tipo},b:meta});
      var a2=s.headers.get("location")||"";
      if(a2.indexOf(API)!==0)throw falla("drive","Google Drive no aceptó el archivo. Intenta otra vez.");
      r=await g(url,a2,{m:"PUT",h:{"content-type":p.tipo},b:p.blob});
    }
    /* si uno falla, al reintentar no se repiten los que ya subieron */
    p.hecho=await r.json();out.push(p.hecho);
  }
  return {carpeta:carp,archivos:out};
}
async function dePaciente(url,c){return busca(url,"geres",await paciente(c))}

globalThis.GuardiaCarpeta={CLAVE:CLAVE,NIVELES:NIVELES,PARTES:PARTES,DEF:copia(DEF),lee:lee,pon:pon,acomodo:acomodo,carpetas:carpetas,archivo:archivo,resumen:resumen,
  prepara:prepara,disponible:disponible,conecta:conecta,vuelve:vuelve,desconecta:desconecta,sube:sube,dePaciente:dePaciente};
})();

;
/* Pantallas de la guardia en equipo. Mismo estilo que ../motor.src.js: función el(), texto siempre con textContent,
   un solo listener delegado por data-ge-a. Expone globalThis.GuardiaEquipo = {monta, mandar, resumen}.
   Depende de GuardiaDatos (datos.src.js) y, para el código QR, de GuardiaQR (qr.min.js). Sin innerHTML. */
(function(){
"use strict";
if(window.GuardiaEquipo)return;

var CLAVE="guardia-equipo",URL_DEF="https://guardia-equipo.vercel.app",NS="http://www.w3.org/2000/svg";
var TABS=[["pendientes","Pendientes"],["entrega","Entrega"],["equipo","Marcador"]];
var FILTROS=[["todos","Todos"],["mios","Míos"],["libres","Libres"],["falta","Falta resultado"]];
var CUADRO=["Sin hacer","Falta resultado","Listo"];
var ESTADOS=[["estable","Estable"],["vigilar","Vigilar"],["grave","Grave"]];
var MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var PIE="Usa solo el número de cama. No escribas nombres ni expedientes.";

var G=null;                       /* {yo:{id,n}, sec, e, sucio, ult, st} */
var SINC=null,ARR=false,OP={},URL=URL_DEF,CAJA=null,ROOT=null;
var LIS=[],TICK=null,BORR={},DET={},MSG="",ANUNC="",PREV=null,FOCO="",ASEG=false,OCUP=false,PEND=false;
var T_OC=null,T_AV=null,T_AN=null,T_ED={};
var UI={tab:"pendientes",filtro:"todos",nuevoU:false,edita:"",menu:"",conf:"",aviso:"",invita:false,cierraYo:false,uniendo:false,cerrando:"",sube:false,terminando:false,pico:""};
var COLORES=["#00573c","#9a3f0c","#1f4e79","#6b3a7d","#725600","#0b626b","#8c2f4b","#475a52"];

/* ---------- utilidades ---------- */
function el(tag,attrs,kids){
  var e=document.createElement(tag),k;
  for(k in attrs||{}){var v=attrs[k];if(v===undefined||v===null||v===false)continue;
    if(k==="cls")e.className=v;else e.setAttribute(k,v===true?"":String(v))}
  (kids||[]).forEach(function(c){if(c===null||c===undefined||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c)});
  return e;
}
function txt(v){return v==null?"":String(v)}
/* texto escrito por personas (cama, tarea, resultado, nombres): el traductor no lo toca */
function sv(tag,at,kids){
  var n=document.createElementNS(NS,tag),k;
  for(k in at||{})n.setAttribute(k,at[k]);
  (kids||[]).forEach(function(c){n.appendChild(c)});
  return n;
}
/* íconos propios, trazo de 2 px en cuadro de 24 */
var ICO={
  mas:"M12 5v14M5 12h14",
  izq:"M15 5l-7 7 7 7",der:"M9 5l7 7-7 7",equis:"M6 6l12 12M18 6 6 18",
  sube2:"M5 14l7-7 7 7",baja2:"M5 10l7 7 7-7",clip:"M12 16V4M7 9l5-5 5 5M5 16v4h14v-4",carp:"M3 6h7l2 2h9v11H3z",
  mvp:"M8 4h8v5a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4v3h-4z",
  cafe:"M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3",
  codigo:"M5 19h14M7 19v-6a5 5 0 0 1 10 0v6M12 2v3M3.5 6l2 2M20.5 6l-2 2",
  reloj:"M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M10 2h4",
  buho:"M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z",
  rayo:"M13 2 5 14h6l-1 8 8-12h-6z",
  nota:"M6 3h9l4 4v14H6zM9 12h6M9 16h6M14 3v5h5",
  dedo:"M9 21h7a3 3 0 0 0 3-3v-5a2 2 0 0 0-2-2h-5V5a2 2 0 0 0-4 0v9l-2-2a1.800 1.800 0 0 0-2.500 2.500z"
};
function ico(k){return sv("svg",{viewBox:"0 0 24 24","class":"ge-ico","aria-hidden":"true"},[sv("path",{d:ICO[k]})])}
/* un color por persona; si dos coinciden, la segunda toma el siguiente libre */
var COL=Object.create(null);
function reparte(ids){
  var usados={},n=COLORES.length;COL=Object.create(null);
  ids.slice().sort().forEach(function(id){
    var h=0,i;for(i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;
    h=h%n;for(i=0;i<n&&usados[h];i++)h=(h+1)%n;
    usados[h]=true;COL[id]=COLORES[h];
  });
}
function colorDe(id){return COL[id]||COLORES[0]}
function iniciales(n){
  var ps=txt(n).trim().split(/\s+/).filter(Boolean),a=Array.from(ps[0]||"?");
  return (ps.length>1?a[0]+Array.from(ps[1])[0]:a.slice(0,2).join("")).toLocaleUpperCase("es");
}
function avatar(id,n,cls){
  return el("span",{cls:"ge-ava"+(cls?" "+cls:""),style:"background:"+colorDe(id),"aria-hidden":"true","data-no-i18n":true},[iniciales(n)]);
}
function suelto(v){return el("span",{"data-no-i18n":true},[txt(v)])}
function dd2(n){return (n<10?"0":"")+n}
function hasOwn(o,k){return !!o&&Object.prototype.hasOwnProperty.call(o,k)}
function cuenta(n,uno,varios){return n+" "+(n===1?uno:varios)}
function clonar(x){return x?JSON.parse(JSON.stringify(x)):null}
function vale(x,k){return x&&x[k]?x[k][0]:undefined}
function autorDe(x,k){return x&&x[k]?x[k][2]:""}
function est(){return SINC?SINC.estado:(G?G.st:null)}
function tareas(e){return e&&e.t&&window.GuardiaDatos?GuardiaDatos.lista(e):[]}
function buscaT(id){var ts=tareas(est());for(var i=0;i<ts.length;i++)if(ts[i].id===id)return ts[i];return null}
function ficha(e,k){return e&&e.c&&hasOwn(e.c,k)&&e.c[k]?e.c[k]:{}}
function fv(f,c){return f&&f[c]?f[c][0]:""}
function leer(){try{var x=JSON.parse(localStorage.getItem(CLAVE));if(x&&typeof x==="object")return x}catch(e){}return {}}
function persiste(){
  try{localStorage.setItem(CLAVE,JSON.stringify({v:1,yo:G.yo,sec:G.sec||"",e:G.e||"",sucio:!!G.sucio,ult:G.ult||0,st:G.st||null,res:G.res||null}))}catch(e){}
}
function aleat(){
  var a=new Uint8Array(8),s="",i,ab="abcdefghijklmnopqrstuvwxyz0123456789";
  crypto.getRandomValues(a);for(i=0;i<8;i++)s+=ab.charAt(a[i]%36);return s;
}
/* carga el almacén una sola vez; crea el id del aparato si falta */
function carga(){
  if(G)return G;
  var x=leer(),yo=null;
  if(x.yo&&typeof x.yo.id==="string"&&/^[a-z0-9]{4,16}$/.test(x.yo.id))yo={id:x.yo.id,n:typeof x.yo.n==="string"?x.yo.n.slice(0,24):""};
  if(!yo)yo={id:aleat(),n:""};
  G={yo:yo,sec:"",e:typeof x.e==="string"?x.e:"",sucio:!!x.sucio,ult:typeof x.ult==="number"?x.ult:0,st:null,res:null};
  var fin=x.res&&window.GuardiaDatos?GuardiaDatos.marcadorLimpio(x.res.m):null;
  if(fin&&Date.now()-x.res.t<7*86400000)G.res={m:fin,t:x.res.t};
  if(typeof x.sec==="string"&&/^[A-Za-z0-9_-]{22}$/.test(x.sec)&&x.st&&typeof x.st==="object"){G.sec=x.sec;G.st=x.st}
  persiste();
  return G;
}
function nombreDe(id,e){
  e=e||est();
  if(id&&e&&e.p&&e.p[id]&&e.p[id].n&&e.p[id].n[0])return e.p[id].n[0];
  if(id&&G&&id===G.yo.id)return G.yo.n||"Tú";
  return id?"Alguien":"";
}
function personas(e){
  var out=[],ids={};
  if(e&&e.p)Object.keys(e.p).forEach(function(id){
    var n=e.p[id]&&e.p[id].n&&e.p[id].n[0];
    if(n){ids[id]=true;out.push({id:id,n:String(n)})}
  });
  if(G&&!ids[G.yo.id])out.push({id:G.yo.id,n:G.yo.n||"Tú"});
  out.sort(function(a,b){return a.n.localeCompare(b.n,"es")});
  return out;
}
function opcionesPersonas(){return [["","Sin asignar"]].concat(personas(est()).map(function(p){return [p.id,p.n]}))}
function fechaCorta(){var d=new Date();return d.getDate()+" "+MESES[d.getMonth()]}
/* atrasada: ya pasó la hora de la tarea */
function atrasada(t){
  var v=t.x||t.s?0:GuardiaDatos.vence(t);
  return !!v&&Date.now()>v;
}
function duracion(ms){
  var m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);
  return h?h+" h"+(m%60?" "+(m%60)+" min":""):m+" min";
}
function enFiltro(t){
  if(UI.filtro==="mios")return t.a===G.yo.id;
  if(UI.filtro==="libres")return !t.a;
  if(UI.filtro==="falta")return !t.x&&!!t.s;
  return true;
}
function estadoTexto(){
  if(!SINC)return "";
  var i=SINC.info()||{};
  if(i.estatus==="sin-red")return "Sin conexión, se guarda aquí";
  if(i.estatus==="llena")return "Se llenó el límite gratis por ahora: sigue en este aparato, comparte la lista por WhatsApp";
  if(i.estatus==="muy-grande")return "La lista ya es muy larga. Termina esta guardia y empieza otra";
  if(i.estatus==="no-existe")return "No está en el servidor";
  if(i.sucio)return "Guardando…";
  if(!i.ultimo)return UI.uniendo?"Entrando…":"Conectando…";
  var mins=Math.floor((Date.now()-i.ultimo)/60000);
  return "Al día"+(mins>=1?" · hace "+mins+" min":"");
}
function enlace(){return URL+"/#g="+G.sec}

/* ---------- borradores y foco ---------- */
function porClave(k){
  var ns=ROOT?ROOT.querySelectorAll("[data-ge-k]"):[];
  for(var i=0;i<ns.length;i++)if(ns[i].getAttribute("data-ge-k")===k)return ns[i];
  return null;
}
function valor(k){
  var n=porClave(k);
  if(n)return n.value;
  return hasOwn(BORR,k)?BORR[k]:"";
}
function limpiaEd(){
  Object.keys(BORR).forEach(function(k){if(k.indexOf("ed-")===0)delete BORR[k]});
  UI.conf="";
}
function firma(n){
  if(!n||!n.getAttribute)return "";
  var k=n.getAttribute("data-ge-k");if(k)return "k:"+k;
  var a=n.getAttribute("data-ge-a");
  if(a)return "a:"+a+"|"+(n.getAttribute("data-ge-x")||"")+"|"+(n.getAttribute("data-ge-v")||"");
  return "";
}
function campo(etq,clave,def,max,ph,tipo){
  var v=hasOwn(BORR,clave)?BORR[clave]:def;
  var inp=el("input",{type:tipo||"text",maxlength:max,placeholder:ph,"data-ge-k":clave,autocomplete:"off",cls:"gd-busca"});
  inp.value=txt(v);
  return el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},[etq]),inp]);
}
function selectCampo(etq,clave,ops,def){
  var s=el("select",{cls:"gd-busca","data-ge-k":clave,"data-no-i18n":true});
  ops.forEach(function(o){s.appendChild(el("option",{value:o[0]},[o[1]]))});
  s.value=hasOwn(BORR,clave)?BORR[clave]:def;
  return el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},[etq]),s]);
}

/* ---------- acciones sobre el estado (un solo punto de escritura) ---------- */
function cambia(fn){if(SINC)SINC.cambia(fn)}
function showMsg(t){MSG=t;pinta()}
function setA(id,v){UI.menu="";cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"a"],v)});pinta()}
function toma(id){
  var t=buscaT(id);if(!t)return;
  if(!t.a)setA(id,G.yo.id);
  else if(t.a===G.yo.id)setA(id,"");
  else{UI.menu=UI.menu===id?"":id;pinta()}
}
function pone(id,n){cambia(function(e){GuardiaDatos.ponCuadro(e,G.yo.id,id,n)})}
/* cada toque llena más el cuadro: vacío, mitad (ya se mandó), lleno (listo); lleno, se vacía */
function cuadroSig(id,n){
  var t=buscaT(id);if(!t)return;
  if(n==null)n=(GuardiaDatos.cuadro(t)+1)%3;
  if(!n){UI.aviso="";clearTimeout(T_AV);pone(id,0);pinta();return}
  UI.aviso=id;UI.menu="";UI.edita="";limpiaEd();armaAviso();
  pone(id,n);pinta();
}
/* el aviso «Hecho. ¿Resultado?» se quita solo a los 12 s, salvo que se esté escribiendo */
function armaAviso(){
  clearTimeout(T_AV);
  T_AV=setTimeout(function(){
    T_AV=null;if(!UI.aviso)return;
    var a=document.activeElement,k="res-"+UI.aviso;
    if((a&&a.getAttribute&&a.getAttribute("data-ge-k")===k)||BORR[k]){armaAviso();return}
    UI.aviso="";pinta();
  },12000);
}
function resultado(id){
  var k="res-"+id,r=valor(k).trim().slice(0,160);
  delete BORR[k];UI.aviso="";clearTimeout(T_AV);
  if(r)cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"r"],r)});
  pinta();
}
/* regresa un paso: de lleno a como estaba, de mitad a vacío */
function deshace(id){
  var t=buscaT(id);
  delete BORR["res-"+id];UI.aviso="";clearTimeout(T_AV);
  if(t)pone(id,t.x&&t.s?1:0);
  pinta();
}
function abreEdita(id){
  if(UI.edita===id){UI.edita="";limpiaEd();pinta();return}
  var t=buscaT(id);if(!t)return;
  limpiaEd();UI.edita=id;UI.menu="";
  BORR["ed-c-"+id]=t.c||"";BORR["ed-q-"+id]=t.q||"";BORR["ed-h-"+id]=t.h||"";
  BORR["ed-u-"+id]=t.u?"1":"0";BORR["ed-a-"+id]=t.a||"";BORR["ed-r-"+id]=t.r||"";BORR["ed-s-"+id]=String(GuardiaDatos.cuadro(t));
  pinta();
}
function guardaEdita(id){
  var t=buscaT(id);if(!t)return;
  var q=valor("ed-q-"+id).trim().slice(0,160);
  if(!q){showMsg("Escribe qué hay que hacer.");return}
  var nv={c:valor("ed-c-"+id).trim().slice(0,14),q:q,h:valor("ed-h-"+id),a:valor("ed-a-"+id),
    u:BORR["ed-u-"+id]==="1"?1:0,r:valor("ed-r-"+id).trim().slice(0,160)};
  var cs=[];
  if(nv.c!==(t.c||""))cs.push(["c",nv.c]);
  if(nv.q!==(t.q||""))cs.push(["q",nv.q]);
  if(nv.h!==(t.h||""))cs.push(["h",nv.h]);
  if(nv.a!==(t.a||""))cs.push(["a",nv.a]);
  if(nv.u!==(t.u?1:0))cs.push(["u",nv.u]);
  var cu=+BORR["ed-s-"+id];
  if(cu===2&&nv.r!==(t.r||""))cs.push(["r",nv.r]);
  limpiaEd();UI.edita="";
  if(cs.length)cambia(function(e){cs.forEach(function(p){GuardiaDatos.pon(e,G.yo.id,["t",id,p[0]],p[1])})});
  if(cu!==GuardiaDatos.cuadro(t))pone(id,cu);
  pinta();
}
function borraTarea(id){
  limpiaEd();UI.edita="";
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["t",id,"b"],1)});
  pinta();
}
function agregar(){
  var c=valor("nuevo-c").trim().slice(0,14),q=valor("nuevo-q").trim().slice(0,160),h=valor("nuevo-h"),a=valor("nuevo-a"),u=UI.nuevoU?1:0;
  if(!q){FOCO="k:nuevo-q";showMsg("Escribe qué hay que hacer.");return}
  delete BORR["nuevo-q"];delete BORR["nuevo-h"];BORR["nuevo-a"]="";BORR["nuevo-c"]=c;
  UI.nuevoU=false;MSG="";FOCO="k:nuevo-q";
  try{cambia(function(e){GuardiaDatos.tarea(e,G.yo.id,{c:c,q:q,h:h,u:u,a:a,m:""})})}
  catch(x){BORR["nuevo-q"]=q;MSG="La lista está llena. Borra pendientes que ya no sirvan."}
  pinta();
}
function estadoCama(k,v){
  var f=fv(ficha(est(),k),"g"),nuevo=f===v?"":v;
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["c",k,"g"],nuevo)});
  pinta();
}
/* guarda «Resumen» o «Qué vigilar»: al salir del campo, o 800 ms sin escribir */
function guardaCS(k,fin){
  clearTimeout(T_ED[k]);delete T_ED[k];
  var n=porClave(k),v=n?n.value:(hasOwn(BORR,k)?BORR[k]:null);
  if(v===null)return;
  var tipo=k.charAt(3)==="d"?"d":"v",cama=k.slice(5),val=v.trim().slice(0,200);
  var actual=fv(ficha(est(),cama),tipo);
  if(fin)delete BORR[k];
  if(val!==actual)cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["c",cama,tipo],val)});
  if(fin||val===actual)pinta();
}
function agregaCama(){
  var n=GuardiaDatos.normCama(valor("nueva-cama"));
  if(!n){showMsg("Escribe el número de cama.");return}
  var e=est();
  if(hasOwn(e&&e.c,n)){showMsg("Esa cama ya está en la lista.");return}
  delete BORR["nueva-cama"];
  cambia(function(x){GuardiaDatos.pon(x,G.yo.id,["c",n,"d"],"")});
  pinta();
}
function cambiaNombre(){
  var n=valor("yo-n").trim().slice(0,24);
  if(!n){showMsg("Escribe tu nombre o apodo.");return}
  G.yo.n=n;persiste();
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["p",G.yo.id,"n"],n)});
  showMsg("Nombre guardado.");
}
/* antes de cerrar se trae lo último de los demás, para que el marcador final cuente todo; sin red, cierra a los 8 s */
var T_FIN=null,FIN0=0;
function pideFin(){
  UI.terminando=true;FIN0=Date.now();
  clearTimeout(T_FIN);T_FIN=setTimeout(terminar,8000);
  SINC.ya();pinta();
}
function terminar(){
  clearTimeout(T_FIN);T_FIN=null;
  if(!UI.terminando)return;
  UI.terminando=false;
  if(!SINC||!G.sec)return;
  UI.cierraYo=true;
  cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["fin"],1)});
  pinta();
}
function copia(t,ok){
  var p=null;
  try{p=navigator.clipboard&&navigator.clipboard.writeText(t)}catch(e){p=null}
  if(p&&p.then)p.then(function(){showMsg(ok)},function(){copiaVieja(t,ok)});
  else copiaVieja(t,ok);
}
function copiaVieja(t,ok){
  var ta=document.createElement("textarea");
  ta.value=t;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.top="0";ta.style.opacity="0";
  document.body.appendChild(ta);ta.select();
  var r=false;try{r=document.execCommand("copy")}catch(e){}
  document.body.removeChild(ta);
  showMsg(r?ok:"No se pudo copiar. Selecciona el texto en «Ver texto».");
}
function comparte(d){if(navigator.share)navigator.share(d).catch(function(){})}

/* ---------- ciclo de la guardia ---------- */
/* creada en este aparato sin red: el servidor todavía no la conoce */
function sinEnviar(){return !G.e&&!!(G.st&&G.st.n&&G.st.n[0])}
function crea(nueva){
  if(SINC){try{SINC.para()}catch(e){}}
  ARR=false;
  /* con cambios sin enviar no se pasan e ni ult: con el mismo etag el servidor diría «igual» y no se mandarían */
  var con=!nueva&&G.sucio!==true&&typeof G.e==="string"&&G.e!=="";
  SINC=GuardiaDatos.sincro({
    url:URL+"/api/g",secreto:G.sec,estado:G.st,autor:G.yo.id,nueva:!!nueva,
    e:con?G.e:undefined,ultimo:con?G.ult:undefined,
    guarda:function(e2,meta){
      if(!G)return;
      G.st=e2;
      if(meta){if(typeof meta.e==="string")G.e=meta.e;if(typeof meta.sucio==="boolean")G.sucio=meta.sucio;if(typeof meta.ultimo==="number")G.ult=meta.ultimo}
      persiste();alGuardar(e2);
    },
    avisa:function(info){alAvisar(info||{})},
    fetch:function(u,o){return window.fetch(u,o)},
    ahora:function(){return Date.now()}
  });
}
function arranca(){
  if(!SINC)return;
  if(!ARR){SINC.arranca();ARR=true}
  SINC.visible(!!ROOT);
}
/* la persona debe estar en la lista de la guardia; se agrega una vez */
function asegura(){
  var e=est();
  if(ASEG||!SINC||!e||!e.n||!e.n[0])return;
  if(e.fin&&e.fin[0]===1)return;
  if(e.p&&e.p[G.yo.id])return;
  ASEG=true;
  try{SINC.cambia(function(x){GuardiaDatos.pon(x,G.yo.id,["p",G.yo.id,"n"],G.yo.n||"Sin nombre")})}finally{ASEG=false}
}
/* describe lo que hicieron otros: «Ana tomó: BH, cama 5» */
function cambios(a,b){
  var out=[],ta=(a&&a.t)||{},tb=(b&&b.t)||{};
  function desc(n){var q=vale(n,"q")||"",c=vale(n,"c");return q+(c?", cama "+c:"")}
  Object.keys(tb).forEach(function(id){
    var n=tb[id],p=ta[id];
    if(!n)return;
    var borN=vale(n,"b")===1,borP=!!p&&vale(p,"b")===1;
    if(borN){
      if(!borP&&autorDe(n,"b")!==G.yo.id)out.push(nombreDe(autorDe(n,"b"),b)+" borró: "+desc(p||n));
      return;
    }
    if(!p){if(autorDe(n,"q")!==G.yo.id)out.push(nombreDe(autorDe(n,"q"),b)+" agregó: "+desc(n));return}
    if(!vale(p,"x")&&vale(n,"x")===1&&autorDe(n,"x")!==G.yo.id)out.push(nombreDe(autorDe(n,"x"),b)+" marcó hecha: "+desc(n));
    else if(!vale(p,"s")&&vale(n,"s")===1&&vale(n,"x")!==1&&autorDe(n,"s")!==G.yo.id)out.push(nombreDe(autorDe(n,"s"),b)+" ya mandó: "+desc(n));
    if(txt(vale(p,"a"))!==txt(vale(n,"a"))&&autorDe(n,"a")!==G.yo.id){
      var v=vale(n,"a");
      out.push(v?nombreDe(autorDe(n,"a"),b)+" tomó: "+desc(n):nombreDe(autorDe(n,"a"),b)+" soltó: "+desc(n));
    }
  });
  return out;
}
/* marcador final: el que dejó quien terminó; si caducó sola, el de la última lista que vio este aparato */
var ULT=null;
function guardaRes(a,b){
  if(b&&b.z){ULT=b.z[0];return}
  if(tareas(a).length&&!tareas(b).length)ULT=GuardiaDatos.marcador(a);
}
function alGuardar(e2){
  if(!ROOT){guardaRes(PREV,e2);PREV=clonar(e2);return}
  guardaRes(PREV,e2);
  var msgs=cambios(PREV,e2);PREV=clonar(e2);
  if(msgs.length){
    ANUNC=msgs.slice(-2).join(". ")+".";
    clearTimeout(T_AN);T_AN=setTimeout(function(){T_AN=null;ANUNC="";pinta()},6000);
  }
  asegura();
  pinta();
}
function alAvisar(info){
  if(!G||!G.sec)return;
  /* al cerrar, el sincro manda antes el estado cerrado: se espera a que termine el envío */
  if(info.estatus==="cerrada"){
    var m=UI.cierraYo?"Terminaste la guardia. La lista se borró en todos los aparatos.":"Esta guardia ya terminó. La lista se borró de este aparato.";
    if(info.sucio){UI.cerrando=m;pinta();return}
    borraLocal(m,true);
    return;
  }
  if(UI.cerrando&&!info.sucio){var c=UI.cerrando;borraLocal(c,true);return}
  if(info.estatus==="no-existe"){
    borraLocal(UI.uniendo?"No encontré esa guardia. Revisa el link.":"Esa guardia ya no está en el servidor. Se borró de este aparato.");
    return;
  }
  if(info.estatus==="al-dia"&&info.ultimo)UI.uniendo=false;
  if(UI.terminando&&info.estatus==="al-dia"&&!info.sucio&&info.ultimo>FIN0){terminar();return}
  pinta();
}
/* quita la guardia de este aparato (no toca a los demás) */
function borraLocal(msg,conRes){
  if(!G)carga();
  var e=est();
  if(SINC){try{SINC.para()}catch(e){}}
  SINC=null;ARR=false;
  var fin=conRes?((e&&e.z&&e.z[0])||(tareas(e).length?GuardiaDatos.marcador(e):ULT)):null;
  fin=fin?GuardiaDatos.marcadorLimpio(fin):null;
  if(fin&&fin.total)G.res={m:fin,t:Date.now()};
  ULT=null;if(conRes)OP.secreto="";
  G.sec="";G.st=null;G.e="";G.sucio=false;G.ult=0;persiste();
  PREV=null;ANUNC="";MSG=msg||"";
  UI.edita="";UI.menu="";UI.aviso="";UI.invita=false;UI.uniendo=false;UI.conf="";UI.tab="pendientes";UI.cerrando="";UI.terminando=false;UI.pico="";clearTimeout(T_FIN);
  clearTimeout(T_AV);limpiaEd();
  pinta();
}
function caducada(){
  var e=est();
  if(e&&window.GuardiaDatos&&GuardiaDatos.caduca(e,Date.now()-86400000)){
    borraLocal("Esta guardia ya terminó. La lista se borró de este aparato.",true);
    return true;
  }
  return false;
}
function crearGuardia(){
  var nombre=valor("nombre-yo").trim().slice(0,24),gn=valor("nueva-nombre").trim().slice(0,40);
  if(!nombre){showMsg("Escribe tu nombre o apodo.");return}
  if(!gn){showMsg("Escribe el nombre de la guardia.");return}
  var sec=GuardiaDatos.nuevoSecreto(),st=GuardiaDatos.vacio(gn,G.yo.id,Date.now());
  GuardiaDatos.pon(st,G.yo.id,["p",G.yo.id,"n"],nombre);
  G.res=null;ULT=null;UI.pico="";G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=true;G.ult=0;
  MSG="";ANUNC="";UI.tab="pendientes";UI.uniendo=false;UI.cierraYo=false;PREV=null;
  persiste();
  crea(true);arranca();SINC.cambia(function(){});SINC.ya();
  pinta();
}
function unirEnlace(sec,nombre){
  /* nombre de la guardia a 0 y fin a 0 con ts viejo: lo que hay en el servidor gana */
  var st=GuardiaDatos.vacio("",G.yo.id,Date.now());
  st.n=["",0,G.yo.id];st.fin=[0,0,G.yo.id];
  G.res=null;ULT=null;UI.pico="";G.yo.n=nombre;G.sec=sec;G.st=st;G.e="";G.sucio=false;G.ult=0;
  MSG="";ANUNC="";UI.uniendo=true;UI.cierraYo=false;UI.tab="pendientes";PREV=null;
  persiste();
  crea(false);arranca();SINC.ya();
  pinta();
}
function unirme(){
  var nombre=valor("nombre-yo").trim().slice(0,24);
  if(!nombre){showMsg("Escribe tu nombre o apodo.");return}
  var sec=GuardiaDatos.secretoDe(valor("pega"));
  if(!sec){showMsg("No encontré el link. Pega el link completo de la guardia.");return}
  unirEnlace(sec,nombre);
}
function salir(){borraLocal("Saliste de la guardia en este aparato. La lista sigue para el equipo.")}

/* ---------- vistas ---------- */
function sinRed(){
  var link=G&&G.sec?URL+"/#g="+G.sec:URL;
  return el("div",{},[
    el("h1",{cls:"gd-h1"},["Pendientes del equipo"]),
    el("p",{cls:"gd-sub"},["Aquí no se puede sincronizar. Ábrela en el navegador."]),
    el("a",{cls:"gd-b p gd-w",href:link,target:"_blank",rel:"noopener noreferrer"},["Abrir en el navegador"])
  ]);
}
function sinGuardia(w){
  var res=OP.secreto?null:G.res;
  if(res){
    if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
    w.appendChild(el("section",{cls:"ge-hero ge-fin"},[
      el("h1",{cls:"gd-h1"},["Resultados"]),
      el("p",{cls:"ge-est"},[suelto(res.m.n)," · ",duracion(res.m.dur)]),
      tira(res.m,true),
      cuentas(res.m)
    ]));
    w.appendChild(tablero(res.m,true));
    w.appendChild(el("h2",{cls:"gd-sec"},["Siguiente guardia"]));
  }else{
    w.appendChild(el("section",{cls:"ge-hero ge-ini"},[
      el("h1",{cls:"gd-h1"},["Pendientes del equipo"]),
      el("p",{cls:"ge-est"},["Una lista para todos los de la guardia. Se abre con un link, sin cuenta."]),
      tira(null)
    ]));
    if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
  }
  w.appendChild(campo("Tu nombre o apodo","nombre-yo",G.yo.n||"",24,"Por ejemplo: Ana"));
  if(OP.secreto){
    w.appendChild(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"entrar","data-ge-x":""},["Entrar a la guardia"]));
  }else{
    w.appendChild(campo("Nombre de la guardia","nueva-nombre","Guardia "+fechaCorta(),40));
    w.appendChild(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"crear"},["Empezar guardia"]));
    w.appendChild(el("details",{cls:"gd-de","data-ge-d":"pega",open:!!DET.pega},[
      el("summary",{},["Ya tengo un link"]),
      campo("Pega el link o el mensaje","pega","",600,"https://…"),
      el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"unirme"},["Unirme"])
    ]));
  }
  if(OP.salir&&OP.app)w.appendChild(el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"volver"},["Volver"]));
}
/* ---------- electrocardiograma de la guardia ----------
   El eje es el tiempo: la línea llega hasta la hora actual y sube un pico cuando se marca hecho un pendiente. */
var PW=336,TOCA=null;
var VENT=[12,24,36,48,72];
function hhmm(ms){var d=new Date(ms);return dd2(d.getHours())+":"+dd2(d.getMinutes())}
/* {ini, min: minutos que abarca el papel, hasta: minuto en que va la línea, horas:[[minuto,etiqueta]]} */
function eje(m,final){
  var hasta=Math.floor(m.dur/60000),h=hasta/60,w=0,paso=0,horas=[],i;
  if(final)w=Math.max(60,hasta);
  else{for(i=0;i<VENT.length&&!w;i++)if(h<VENT[i])w=VENT[i]*60;w=w||72*60}
  [1,2,3,4,6,8,12].forEach(function(p){if(!paso&&w/60/p<=6)paso=p});
  paso=paso||12;
  var d=new Date(m.ini);d.setMinutes(0,0,0);
  for(i=0;i<100;i++){
    d.setHours(d.getHours()+1);
    var x=(d.getTime()-m.ini)/60000;
    if(x>w)break;
    if(d.getHours()%paso===0)horas.push([x,dd2(d.getHours())+":00"]);
  }
  return {ini:m.ini,min:w,hasta:Math.min(hasta,w),horas:horas};
}
/* picos: los pendientes que caen casi juntos se suman en uno más alto. {x: centro, i: primero, n: cuántos} */
function picos(mins,ej,W,an){
  var gs=[],x=0,i=0;
  while(i<mins.length){
    var g=mins[i]/ej.min*W,n=1;
    while(i+n<mins.length&&mins[i+n]/ej.min*W-g<an)n++;
    g=Math.max(g,x+an*.5);gs.push({x:g,i:i,n:n});x=g+an*.5;i+=n;
  }
  return gs;
}
function trazo(mins,ej,W,H,an){
  var b=H*.66,fin=ej.hasta/ej.min*W,d="M0 "+b.toFixed(1),x=0,gs=picos(mins,ej,W,an);
  var max=gs.reduce(function(a,g){return Math.max(a,g.n)},3);
  function p(px,y){d+=" L"+Math.max(0,Math.min(W,px)).toFixed(1)+" "+y.toFixed(1)}
  gs.forEach(function(g){
    var c=g.x,a=(.5+.5*(g.n-1)/(max-1))*(b-2);
    p(c-an*.5,b);p(c-an*.3,b+H*.07);p(c,b-a);p(c+an*.28,b+H*.26);p(c+an*.5,b);
    x=c+an*.5;
  });
  if(fin>x)p(fin,b);
  return d;
}
function minutos(m){return m.lat.map(function(l){return l[0]})}
function pct(v,ej){return (v/ej.min*100).toFixed(2)+"%"}
function papel(m,ej,H,vivo,sel){
  var pk=GuardiaDatos.pico(m.lat),W=PW,k=[],g="";
  ej.horas.forEach(function(h){var x=(h[0]/ej.min*W).toFixed(1);g+="M"+x+" 0V"+H});
  if(pk)k.push(sv("rect",{"class":"ge-pico",x:pk.d/ej.min*W,y:0,width:Math.max(6,Math.min(60,ej.min-pk.d)/ej.min*W),height:H}));
  k.push(sv("path",{"class":"ge-reja",d:g||"M0 0"}));
  if(ej.hasta<ej.min)k.push(sv("path",{"class":"ge-falta",d:"M"+(ej.hasta/ej.min*W).toFixed(1)+" "+(H*.66)+"H"+W}));
  k.push(sv("path",{"class":"ge-onda",d:trazo(minutos(m),ej,W,H,W/48)}));
  return el("span",{cls:"ge-papel",style:"height:"+H+"px"},[
    sv("svg",{viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"},k),
    vivo?el("i",{cls:"ge-ya",style:"left:"+pct(ej.hasta,ej)+";top:66%"}):null,
    sel?el("i",{cls:"ge-sel",style:"left:"+(sel.x/W*100).toFixed(2)+"%"}):null
  ]);
}
function horasEje(ej){
  return el("div",{cls:"ge-horas","aria-hidden":"true"},ej.horas.filter(function(h){var p=h[0]/ej.min;return p>.05&&p<.95}).map(function(h){
    return el("span",{style:"left:"+pct(h[0],ej)},[h[1]]);
  }));
}
function textoPico(m){
  var pk=GuardiaDatos.pico(m.lat);
  return pk?hhmm(m.ini+pk.d*60000)+" a "+hhmm(m.ini+Math.min(pk.d+60,Math.max(pk.d+1,m.dur/60000))*60000):"";
}
/* encabezado: el pulso de todos. Sin guardia, un trazo de muestra */
function tira(m,final){
  if(!m){
    var ej={ini:0,min:600,hasta:600,horas:[]},q=[60,170,195,300,420,440,460];
    return el("div",{cls:"ge-ecg"},[el("div",{cls:"ge-papel",style:"height:48px"},[sv("svg",{viewBox:"0 0 336 48",preserveAspectRatio:"none","aria-hidden":"true"},[sv("path",{"class":"ge-onda",d:trazo(q,ej,336,48,7)})])])]);
  }
  var e=eje(m,final),pk=GuardiaDatos.pico(m.lat),hs=hechos(m,final),gs=picos(minutos(m),e,PW,PW/48),k=cualPico(gs,hs),g=k<0?null:gs[k];
  return el("div",{cls:"ge-ecg","data-ge-ecg":final?"fin":"vivo"},[
    hs.length?el("button",{type:"button",cls:"ge-graf","data-ge-a":"graf","data-ge-x":final?"1":"","aria-label":"Ver los pendientes hechos en la gráfica"},[papel(m,e,64,!final,g)])
      :papel(m,e,64,!final,null),
    horasEje(e),
    g?detalle(hs.slice(g.i,g.i+g.n),k,gs.length,final):hs.length?el("p",{cls:"ge-pes"},["Toca la gráfica para ver cada pendiente."]):null,
    pk?el("p",{cls:"ge-pes"},[el("i",{cls:"ge-mu"}),el("span",{},["Lo más pesado: ",el("b",{},[textoPico(m)])," · ",el("span",{},[cuenta(pk.n,"hecho","hechos")])])]):null
  ]);
}
/* pendientes hechos en el mismo orden que m.lat. Al terminar ya no hay tareas: solo quedan hora y persona */
function hechos(m,final){
  if(final)return m.lat.map(function(l,i){var f=m.filas[l[1]];return {k:String(i),h:hhmm(m.ini+l[0]*60000),id:f?f.id:"",n:f?f.n:""}});
  var e=est();
  return tareas(e).filter(function(t){return t.x}).map(function(t){
    var id=GuardiaDatos.duenoDe(t);
    return {k:t.id,ms:t.xt,h:hhmm(Math.max(m.ini,t.xt)),id:id,n:nombreDe(id,e),t:t};
  }).sort(function(a,b){return a.ms-b.ms});
}
function cualPico(gs,hs){
  for(var i=0;i<gs.length;i++)for(var j=gs[i].i;j<gs[i].i+gs[i].n;j++)if(UI.pico&&hs[j]&&hs[j].k===UI.pico)return i;
  return -1;
}
function detalle(hs,k,total,final){
  function paso(d,et,dis){return el("button",{type:"button",cls:"ge-mv","data-ge-a":"graf-paso","data-ge-x":(final?"1":"")+d,"aria-label":et,disabled:dis},[ico(d==="-"?"izq":"der")])}
  return el("div",{cls:"ge-det",role:"status"},[
    el("ul",{},hs.map(function(h){
      return el("li",{},[
        avatar(h.id,h.n),
        el("span",{cls:"ge-dt"},[
          h.t?el("strong",{},[suelto(h.t.q)]):el("strong",{},[suelto(h.n)]),
          el("span",{cls:"ge-dq"},[h.h].concat(h.t?[" · ",suelto(h.n)]:[],h.t&&h.t.c?[" · ",el("span",{},["Cama ",suelto(h.t.c)])]:[],h.t&&h.t.r?[" · ",suelto(h.t.r)]:[]))
        ])
      ]);
    })),
    el("div",{cls:"ge-mvs"},[paso("-","Pendiente anterior",k<=0),paso("+","Pendiente siguiente",k>=total-1),
      el("button",{type:"button",cls:"ge-mv","data-ge-a":"graf-cierra","aria-label":"Cerrar"},[ico("equis")])])
  ]);
}
/* d vacío: el pico más cercano a donde se tocó; «-» o «+»: el de al lado */
function eligePico(final,d,b){
  var m=final?G.res.m:GuardiaDatos.marcador(est()),hs=hechos(m,final),gs=picos(minutos(m),eje(m,final),PW,PW/48),k=cualPico(gs,hs);
  if(!gs.length)return;
  if(d)k=Math.max(0,Math.min(gs.length-1,k+(d==="+"?1:-1)));
  else{
    var r=b.getBoundingClientRect(),x=TOCA===null?PW:(TOCA-r.left)/r.width*PW;k=0;
    gs.forEach(function(g,i){if(Math.abs(g.x-x)<Math.abs(gs[k].x-x))k=i});
  }
  UI.pico=hs[gs[k].i]?hs[gs[k].i].k:"";
  pinta();
}
/* la línea avanza sola: se redibuja sin tocar el resto de la pantalla */
function pintaPulso(){
  if(!ROOT||!SINC||OCUP)return;
  var n=ROOT.querySelector("[data-ge-ecg=vivo]");
  if(n&&!n.contains(document.activeElement))n.replaceWith(tira(GuardiaDatos.marcador(est()),false));
}
function cuentas(m){
  return el("p",{cls:"ge-cta"},[
    el("span",{},[el("b",{},[String(m.total)])," ",m.total===1?"hecho":"hechos"]),
    el("span",{},[el("b",{},[String(m.pend)])," ",m.pend===1?"pendiente":"pendientes"])
  ]);
}
/* al final de las tres pestañas; pide confirmar porque borra la lista de todos */
function finGuardia(m){
  if(UI.terminando||UI.conf!=="terminar")return el("button",{type:"button",cls:"gd-b gd-w ge-peligro ge-fin","data-ge-a":"terminar",disabled:!!UI.terminando},[UI.terminando?"Terminando…":"Terminar guardia"]);
  return el("section",{cls:"ge-finc",role:"status"},[
    el("h2",{cls:"gd-sec"},["¿Terminar la guardia?"]),
    m.pend?el("p",{},[el("strong",{},[m.pend===1?"Queda 1 pendiente sin terminar.":"Quedan "+m.pend+" pendientes sin terminar."])]):null,
    el("p",{},["La lista se borra en todos los celulares del equipo y no se puede recuperar. Solo queda el marcador final."]),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"no-terminar"},["Seguir en guardia"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"copia-entrega"},["Copiar entrega"]),
      el("button",{type:"button",cls:"gd-b ge-peligro","data-ge-a":"terminar"},["Sí, terminar"])
    ]),
    MSG?el("p",{},[MSG]):null
  ]);
}
function conGuardia(w){
  var e=est(),nom=(e&&e.n&&e.n[0])||"Entrando…";
  var m=GuardiaDatos.marcador(e),gente=personas(e);
  w.appendChild(el("section",{cls:"ge-hero"},[
    el("div",{cls:"ge-cab"},[
      el("div",{cls:"ge-tit"},[el("h1",{cls:"gd-h1","data-no-i18n":true},[nom]),el("p",{cls:"ge-est","data-ge-est":true},[estadoTexto()])]),
      el("button",{type:"button",cls:"gd-b ge-invb","data-ge-a":"invita"},["Invitar"])
    ]),
    UI.uniendo?null:tira(m,false),
    UI.uniendo?null:el("div",{cls:"ge-pieh"},[
      cuentas(m),
      el("p",{cls:"ge-avas"},gente.slice(0,gente.length>4?3:4).map(function(p){return avatar(p.id,p.n)}).concat(
        gente.length>4?[el("span",{cls:"ge-ava ge-avm"},["+"+(gente.length-3)])]:[],
        [el("span",{cls:"ge-oc"},[cuenta(gente.length,"persona","personas")])]))
    ])
  ]));
  if(UI.invita)w.appendChild(panelInvita());
  if(ANUNC&&!UI.aviso)w.appendChild(el("p",{cls:"ge-anc",role:"status","data-no-i18n":true},[ANUNC]));
  if(MSG)w.appendChild(el("p",{cls:"ge-msg",role:"status"},[MSG]));
  if(UI.uniendo){w.appendChild(el("p",{cls:"gd-no"},["Entrando a la guardia…"]));return}
  w.appendChild(el("div",{cls:"gd-tabs",role:"tablist","aria-label":"Secciones"},TABS.map(function(t){
    var on=UI.tab===t[0];
    return el("button",{type:"button",cls:"gd-tab"+(on?" on":""),role:"tab","aria-selected":on?"true":"false","data-ge-a":"tab","data-ge-x":t[0]},[t[1]]);
  })));
  var pan=el("div",{cls:"gd-pan",role:"tabpanel"});
  if(UI.tab==="entrega")pan.appendChild(vistaEntrega());
  else if(UI.tab==="equipo")pan.appendChild(vistaEquipo());
  else pan.appendChild(vistaPendientes());
  w.appendChild(pan);
  w.appendChild(finGuardia(m));
}
function vista(){
  var w=el("div",{cls:"gd-in ge-in"});
  if(OP.puedeRed===false){w.appendChild(sinRed());return w}
  if(!G||!G.sec||!G.st)sinGuardia(w);else conGuardia(w);
  w.appendChild(el("p",{cls:"ge-pie"},[PIE]));
  return w;
}

function formNuevo(){
  var bt=el("button",{type:"submit",cls:"gd-b p ge-agr","aria-label":"Agregar"},[ico("mas")]);
  return el("form",{cls:"ge-nuevo","data-ge-f":"agregar",autocomplete:"off"},[
    campo("Cama","nuevo-c","",14,"5"),
    campo("Qué hay que hacer","nuevo-q","",160,"Ej. BH de control"),
    bt,
    el("details",{cls:"gd-de","data-ge-d":"hora",open:!!DET.hora},[
      el("summary",{},["Hora y prioridad"]),
      el("div",{cls:"ge-dos"},[
        campo("Hora","nuevo-h","",undefined,undefined,"time"),
        el("div",{cls:"ge-campo"},[
          el("span",{cls:"ge-etq"},["Prioridad"]),
          el("button",{type:"button",cls:"gd-tg ge-tog"+(UI.nuevoU?" on":""),"aria-pressed":UI.nuevoU?"true":"false","data-ge-a":"nuevo-u"},["Urgente"])
        ])
      ]),
      selectCampo("Para","nuevo-a",opcionesPersonas(),"")
    ])
  ]);
}
function juega(id){var e=est(),p=e&&e.p&&hasOwn(e.p,id)?e.p[id]:null;return !(p&&p.j&&p.j[0]===1)}
/* el cuadro dibujado; lo que significa va siempre también en texto o en la etiqueta */
function cua(n){return el("span",{cls:"gd-cua gd-c"+n,"aria-hidden":"true"})}
function avisoRes(t){
  if(!t.x)return el("div",{cls:"ge-aviso",role:"status"},[
    el("p",{cls:"ge-av-t"},["Ya se mandó. Falta el resultado."]),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"cua-listo","data-ge-x":t.id},["Ya quedó listo"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"res-deshace","data-ge-x":t.id},["Deshacer"])
    ])
  ]);
  return el("div",{cls:"ge-aviso",role:"status"},[
    el("p",{cls:"ge-av-t"},["Hecho. ¿Resultado?"]),
    juega(GuardiaDatos.duenoDe(t))?el("p",{cls:"ge-pts"},[el("b",{},["+"+GuardiaDatos.puntos(t)])," puntos para ",suelto(nombreDe(GuardiaDatos.duenoDe(t)))]):null,
    campo("Resultado (opcional)","res-"+t.id,"",160,"Ej. Hb 9.1"),
    el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b p","data-ge-a":"res-guarda","data-ge-x":t.id},["Guardar"]),
      hayCarpeta()?el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-sube","data-ge-x":t.id},["Subir foto o PDF"]):null,
      el("button",{type:"button",cls:"gd-b","data-ge-a":"res-deshace","data-ge-x":t.id},["Deshacer"])
    ])
  ]);
}
function editor(t){
  var id=t.id,w=el("div",{cls:"ge-ed"});
  w.appendChild(el("div",{cls:"ge-seg ge-segc",role:"group","aria-label":"Cómo va"},CUADRO.map(function(s,i){
    var on=BORR["ed-s-"+id]===String(i);
    return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"ed-s","data-ge-x":id,"data-ge-v":String(i)},[cua(i),s]);
  })));
  w.appendChild(campo("Cama","ed-c-"+id,"",14,"5"));
  w.appendChild(campo("Qué hay que hacer","ed-q-"+id,"",160));
  w.appendChild(campo("Hora","ed-h-"+id,"",undefined,undefined,"time"));
  w.appendChild(el("div",{cls:"ge-campo"},[
    el("span",{cls:"ge-etq"},["Prioridad"]),
    el("button",{type:"button",cls:"gd-tg ge-tog"+(BORR["ed-u-"+id]==="1"?" on":""),"aria-pressed":BORR["ed-u-"+id]==="1"?"true":"false","data-ge-a":"ed-u","data-ge-x":id},["Urgente"])
  ]));
  w.appendChild(selectCampo("Para","ed-a-"+id,opcionesPersonas(),t.a||""));
  if(BORR["ed-s-"+id]==="2")w.appendChild(campo("Resultado","ed-r-"+id,"",160,"Ej. Hb 9.1"));
  var nm=OP.nombreMotivo&&t.m?OP.nombreMotivo(t.m):null;
  var conf=UI.conf==="b-"+id;
  var botones=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"guarda-ed","data-ge-x":id},["Guardar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"cierra-ed","data-ge-x":id},["Cerrar"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"borra","data-ge-x":id},[conf?"Toca otra vez para borrar":"Borrar"])];
  if(hayCarpeta())botones.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-sube","data-ge-x":id},["Subir foto o PDF"]));
  if(nm&&OP.abreMotivo)botones.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"hoja","data-ge-x":t.m},["Ver hoja: "+nm]));
  w.appendChild(el("div",{cls:"ge-botones"},botones));
  return w;
}
function tarjeta(t){
  var e=est(),yo=G.yo.id,mia=t.a===yo,libre=!t.a,urg=!!t.u&&!t.x,at=atrasada(t),cu=GuardiaDatos.cuadro(t);
  var meta=[];
  if(t.h&&(!t.s||t.x))meta.push(t.h);
  if(at)meta.push(el("strong",{},["Atrasado"]));
  if(urg)meta.push(el("strong",{},["URGENTE"]));
  if(t.s&&!t.x)meta.push(el("span",{cls:"ge-fr"},["Falta resultado"]),el("span",{},["Mandado "+hhmm(t.st)+" por ",suelto(nombreDe(t.sa,e))]));
  if(t.x)meta.push(el("span",{},["Hecha por ",suelto(nombreDe(t.xa,e))]));
  var metaNodos=[];
  meta.forEach(function(m,i){if(i)metaNodos.push(" · ");metaNodos.push(m)});
  var chk=el("button",{type:"button",cls:"ge-chk"+(UI.aviso===t.id?" ge-pop":""),"aria-label":CUADRO[cu]+": "+t.q,
    title:["Marcar que ya se mandó","Marcar listo","Vaciar el cuadro"][cu],"data-ge-a":"cuadro","data-ge-x":t.id},[cua(cu)]);
  var largo=t.c.length>7?" ge-l":t.c.length>3?" ge-m":"";
  var placa=el("span",{cls:"ge-placa"+(t.c?largo:" ge-nada")},t.c?[el("small",{},["Cama"]),el("b",{"data-no-i18n":true},[t.c])]:[el("small",{},["Sin cama"])]);
  var cuerpo=el("button",{type:"button",cls:"ge-txt","data-ge-a":"edita","data-ge-x":t.id,"aria-expanded":UI.edita===t.id?"true":"false"},[
    placa,
    el("span",{cls:"ge-cu"},[el("span",{cls:"ge-q"},[suelto(t.q)]),metaNodos.length?el("span",{cls:"ge-meta"},metaNodos):null,
      t.x&&t.r?el("span",{cls:"ge-res"},["Resultado: ",suelto(t.r)]):null])
  ]);
  var acc=null,menu=null;
  if(!t.x){
    if(libre)acc=el("button",{type:"button",cls:"ge-due ge-lib","data-ge-a":"toma","data-ge-x":t.id},["La tomo"]);
    else if(mia)acc=el("button",{type:"button",cls:"ge-due ge-mia","aria-pressed":"true","data-ge-a":"toma","data-ge-x":t.id},[avatar(yo,nombreDe(yo,e)),"Mía"]);
    else acc=el("button",{type:"button",cls:"ge-due","aria-expanded":UI.menu===t.id?"true":"false","data-ge-a":"menu","data-ge-x":t.id},[avatar(t.a,nombreDe(t.a,e)),suelto(nombreDe(t.a,e))]);
    if(!libre&&!mia&&UI.menu===t.id)menu=el("div",{cls:"ge-menu"},[
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"toma-yo","data-ge-x":t.id},["Tomarla yo"]),
      el("button",{type:"button",cls:"gd-tg","data-ge-a":"suelta","data-ge-x":t.id},["Dejarla libre"])
    ]);
  }
  var ed=UI.edita===t.id?editor(t):null;
  return el("li",{cls:"ge-t"+(urg?" ge-urg":"")+(t.x?" ge-ok":"")},[
    el("div",{cls:"ge-fila"},[cuerpo,chk]),acc?el("div",{cls:"ge-quien"},[acc,menu]):null,ed
  ]);
}
function vistaPendientes(){
  var e=est(),ts=tareas(e),pend=ts.filter(function(t){return !t.x}),hech=ts.filter(function(t){return t.x}),yo=G.yo.id;
  var conteo={todos:pend.length,mios:pend.filter(function(t){return t.a===yo}).length,libres:pend.filter(function(t){return !t.a}).length,falta:pend.filter(function(t){return t.s}).length};
  var w=el("div",{});
  w.appendChild(el("div",{cls:"ge-filtros",role:"group","aria-label":"Ver"},FILTROS.filter(function(f){return f[0]!=="falta"||conteo.falta||UI.filtro==="falta"}).map(function(f){
    var on=UI.filtro===f[0];
    return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"filtro","data-ge-x":f[0]},[f[1]+" ("+conteo[f[0]]+")"]);
  })));
  w.appendChild(formNuevo());
  if(ts.length)w.appendChild(el("p",{cls:"ge-ley"},CUADRO.map(function(s,i){return el("span",{},[cua(i),s])})));
  var vis=pend.filter(enFiltro),hv=hech.filter(enFiltro);
  if(!ts.length)w.appendChild(el("p",{cls:"ge-vacio"},["Todavía no hay pendientes. Agrega el primero arriba."]));
  else if(!vis.length&&!hv.length)w.appendChild(el("p",{cls:"ge-vacio"},[
    UI.filtro==="mios"?"No tienes pendientes.":UI.filtro==="libres"?"No hay pendientes libres.":UI.filtro==="falta"?"No falta ningún resultado.":"No quedan pendientes."]));
  var ya=vis.filter(function(t){return t.u||atrasada(t)}),lue=vis.filter(function(t){return !(t.u||atrasada(t))});
  if(ya.length)w.appendChild(el("h2",{cls:"ge-gr ge-gya"},["Primero"]));
  if(ya.length)w.appendChild(el("ul",{cls:"ge-lista"},ya.map(tarjeta)));
  if(ya.length&&lue.length)w.appendChild(el("h2",{cls:"ge-gr"},["Después"]));
  if(lue.length)w.appendChild(el("ul",{cls:"ge-lista"},lue.map(tarjeta)));
  if(hv.length)w.appendChild(el("details",{cls:"gd-de","data-ge-d":"hechos",open:!!DET.hechos},[
    el("summary",{},["Hechos ("+hv.length+")"]),
    el("ul",{cls:"ge-lista"},hv.map(tarjeta))
  ]));
  if(UI.aviso){
    var at=null;ts.forEach(function(t){if(t.id===UI.aviso)at=t});
    if(at&&(at.x||at.s))w.appendChild(avisoRes(at));
  }
  return w;
}

/* entrega: por cama, en orden natural; «Sin cama» solo lista lo pendiente */
function camasOrden(e,ts){
  var set=Object.create(null);
  ts.forEach(function(t){set[GuardiaDatos.normCama(t.c)]=true});
  if(e&&e.c)Object.keys(e.c).forEach(function(k){set[k]=true});
  var ks=Object.keys(set);
  ks.sort(function(a,b){
    if(a==="")return 1;if(b==="")return -1;
    return a.localeCompare(b,"es",{numeric:true});
  });
  return ks;
}
function bloqueCama(k,e,ts){
  var f=ficha(e,k),pend=ts.filter(function(t){return !t.x&&GuardiaDatos.normCama(t.c)===k}),hech=ts.filter(function(t){return t.x&&GuardiaDatos.normCama(t.c)===k});
  var b=el("section",{cls:"ge-cama-b"+(k!==""&&fv(f,"g")?" ge-g-"+fv(f,"g"):"")},[el("h2",{cls:"ge-ch"},k===""?["Sin cama"]:["Cama ",suelto(k)])]);
  if(k!==""){
    var g=fv(f,"g");
    b.appendChild(el("div",{cls:"ge-seg",role:"group","aria-label":"Estado de la cama "+k},ESTADOS.map(function(s){
      var on=g===s[0];
      return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false","data-ge-a":"estado","data-ge-x":k,"data-ge-v":s[0]},[s[1]]);
    })));
    b.appendChild(campo("Resumen","cs-d-"+k,fv(f,"d"),200,"Ej. estable, sin fiebre"));
    b.appendChild(campo("Qué vigilar","cs-v-"+k,fv(f,"v"),200,"Ej. diuresis, Hb"));
  }
  if(pend.length||hech.length){
    var items=pend.map(function(t){
      return el("li",{},[cua(t.s?1:0),el("strong",{},[t.s?"Falta resultado: ":"Pendiente: "]),suelto(t.q+(t.h?" ("+t.h+")":"")+(t.u?" URGENTE":""))]);
    }).concat(hech.map(function(t){
      return el("li",{},[cua(2),el("strong",{},["Hecho: "]),suelto(t.q+(t.r?" ("+t.r+")":""))]);
    }));
    b.appendChild(el("ul",{cls:"ge-pl"},items));
  }
  if(hayCarpeta()&&GuardiaCarpeta.lee().rt)b.appendChild(el("button",{type:"button",cls:"gd-b gd-w ge-rd","data-ge-a":"carp-lista","data-ge-x":k},[ico("carp"),"Resultados en mi Drive"]));
  return b;
}
function vistaEntrega(){
  var e=est(),ts=tareas(e),w=el("div",{});
  var acc=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"copia-entrega"},["Copiar entrega"])];
  if(navigator.share)acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"comparte-entrega"},["Compartir"]));
  if(hayCarpeta())acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-conf"},[ico("carp"),"Mi carpeta de resultados"]));
  w.appendChild(el("div",{cls:"ge-acc"},acc));
  var texto=GuardiaDatos.textoEntrega(e,new Date());
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"texto",open:!!DET.texto},[
    el("summary",{},["Ver texto"]),
    el("textarea",{cls:"gd-ta gd-ta2",readonly:true,"data-no-i18n":true},[texto])
  ]));
  camasOrden(e,ts).forEach(function(k){w.appendChild(bloqueCama(k,e,ts))});
  w.appendChild(el("section",{cls:"ge-cama-b"},[
    el("h2",{cls:"gd-sec"},["Agregar cama"]),
    campo("Número de cama","nueva-cama","",14,"5"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"agrega-cama"},["Agregar cama"])
  ]));
  return w;
}
/* ---------- marcador ---------- */
function deId(m,id){for(var i=0;i<m.filas.length;i++)if(m.filas[i].id===id)return m.filas[i];return null}
function podio(m){
  var j=m.filas.filter(function(f){return !f.j&&f.h}).slice(0,3);
  if(j.length<2)return null;
  var orden=j.length===3?[j[1],j[0],j[2]]:[j[0],j[1]];
  return el("ol",{cls:"ge-pod"+(UI.sube?" ge-sube":""),"aria-hidden":"true"},orden.map(function(f){
    return el("li",{cls:"ge-p"+Math.min(3,f.l)},[
      f.l===1?ico("mvp"):null,
      avatar(f.id,f.n,"ge-avg"),
      el("span",{cls:"ge-pn","data-no-i18n":true},[f.n]),
      el("span",{cls:"ge-pb"},[el("b",{},[String(f.l)]),el("span",{},[String(f.pts)])])
    ]);
  }));
}
function tablero(m,final){
  var w=el("div",{cls:"ge-tab"}),yo=G.yo.id,juegan=m.filas.filter(function(f){return !f.j}),fuera=m.filas.filter(function(f){return f.j});
  var hay=m.total>0&&juegan.some(function(f){return f.h});
  if(!hay)w.appendChild(el("p",{cls:"ge-vacio"},["Cuando marquen el primer pendiente hecho, aquí aparece quién va ganando."]));
  else{var po=podio(m);if(po)w.appendChild(po)}
  if(juegan.length)w.appendChild(el("ol",{cls:"ge-per"},juegan.map(function(f){
    var det=[el("span",{},[cuenta(f.h,"hecho","hechos")])];
    if(f.u)det.push(" · ",el("span",{},[cuenta(f.u,"urgente","urgentes")]));
    if(f.pend&&!final)det.push(" · ",el("span",{},[cuenta(f.pend,"pendiente","pendientes")]));
    var tag=null;
    if(hay&&juegan.length>1&&f.l===1&&f.h)tag=el("span",{cls:"ge-tag ge-tm"},[ico("mvp"),final?"Lo mejor de la guardia":"Va ganando"]);
    else if(f.cafe)tag=el("span",{cls:"ge-tag ge-tc"},[ico("cafe"),final?"Paga el café":"Va a pagar el café"]);
    return el("li",{},[
      el("span",{cls:"ge-lug"},[hay?String(f.l):"–"]),avatar(f.id,f.n),
      el("span",{cls:"ge-pd"},[el("strong",{},[suelto(f.n),f.id===yo?" (tú)":null]),el("span",{cls:"ge-sub"},det),tag]),
      el("span",{cls:"ge-pp"},[el("b",{},[String(f.pts)]),el("small",{},[f.pts===1?"punto":"puntos"])])
    ]);
  })));
  if(m.premios.length){
    w.appendChild(el("h2",{cls:"gd-sec"},[final?"Premios":"Premios hasta ahora"]));
    w.appendChild(el("ul",{cls:"ge-prs"},m.premios.map(function(x){
      var d=GuardiaDatos.PREMIOS[x.k],f=deId(m,x.id);
      return el("li",{},[ico(x.k),el("span",{cls:"ge-prt"},[d[0]]),el("strong",{"data-no-i18n":true},[f?f.n:""]),el("span",{cls:"ge-sub"},[d[1](x.v)])]);
    })));
  }
  if(fuera.length)w.appendChild(el("p",{cls:"gd-nota"},["No juegan: ",suelto(fuera.map(function(f){return f.n}).join(", "))]));
  if(hay)w.appendChild(el("div",{cls:"ge-acc"},[
    el("button",{type:"button",cls:"gd-b p","data-ge-a":"img-marcador","data-ge-x":final?"1":""},["Compartir imagen"]),
    el("button",{type:"button",cls:"gd-b","data-ge-a":"txt-marcador","data-ge-x":final?"1":""},["Copiar como texto"])
  ]));
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"puntos",open:!!DET.puntos},[
    el("summary",{},["Cómo se cuentan los puntos"]),
    el("ul",{cls:"ge-reg"},[["Pendiente hecho",GuardiaDatos.PUNTOS.hecho],["Si era urgente",GuardiaDatos.PUNTOS.urgente],["Si tenía hora y se hizo a tiempo",GuardiaDatos.PUNTOS.tiempo],["Con resultado anotado",GuardiaDatos.PUNTOS.resultado]].map(function(x){
      return el("li",{},[el("span",{},[x[0]]),el("b",{},["+"+x[1]])]);
    })),
    el("p",{cls:"gd-nota"},["Los puntos son de quien tomó el pendiente. Si nadie lo tomó, de quien lo marcó hecho."]),
    el("p",{cls:"gd-nota"},["Es un juego: no mide la calidad de la atención. Marca hecho solo lo que ya se hizo."])
  ]));
  return w;
}
/* imagen vertical para el grupo: solo apodos y conteos */
function imagenMarcador(m,final){
  var W=1080,c=document.createElement("canvas"),x,y=0,juegan=m.filas.filter(function(f){return !f.j}).slice(0,8),pr=m.premios.slice(0,4);
  var cafe=m.filas.filter(function(f){return f.cafe}),fam='"Archivo",system-ui,-apple-system,"Segoe UI",sans-serif';
  c.width=W;c.height=548+juegan.length*104+(pr.length?90+Math.ceil(pr.length/2)*170:0)+(cafe.length?170:0)+90;
  x=c.getContext("2d");
  function t(s,px,py,tam,peso,col,al,max){
    x.font=peso+" "+tam+"px "+fam;x.fillStyle=col;x.textAlign=al||"left";x.textBaseline="alphabetic";s=txt(s);
    if(max&&x.measureText(s).width>max){while(s.length>1&&x.measureText(s+"…").width>max)s=s.slice(0,-1);s+="…"}
    x.fillText(s,px,py);
  }
  function caja(px,py,w,h,r,col){x.fillStyle=col;x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();x.fill()}
  function icono(k,px,py,tam,col){x.save();x.translate(px,py);x.scale(tam/24,tam/24);x.strokeStyle=col;x.lineWidth=2;x.lineCap=x.lineJoin="round";x.stroke(new Path2D(ICO[k]));x.restore()}
  x.fillStyle="#003b29";x.fillRect(0,0,W,c.height);
  t(final?"Resultados":"Así va el marcador",72,136,76,800,"#fff");
  t([m.n,duracion(m.dur)].filter(Boolean).join(" · "),72,196,36,600,"#bfe0d1","left",W-144);
var ej=eje(m,final),pk=GuardiaDatos.pico(m.lat),LX=48,LW=W-96;
  x.save();x.translate(LX,226);
  if(pk){x.fillStyle="#1d6148";x.fillRect(pk.d/ej.min*LW,0,Math.max(14,Math.min(60,ej.min-pk.d)/ej.min*LW),150)}
  x.strokeStyle="#1d6148";x.lineWidth=2;ej.horas.forEach(function(h){var hx=h[0]/ej.min*LW;x.beginPath();x.moveTo(hx,0);x.lineTo(hx,150);x.stroke()});
  x.strokeStyle="#f58a4b";x.lineWidth=5;x.lineJoin=x.lineCap="round";x.stroke(new Path2D(trazo(minutos(m),ej,LW,150,LW/48)));x.restore();
  ej.horas.forEach(function(h){var p=h[0]/ej.min;if(p>.04&&p<.96)t(h[1],LX+p*LW,412,26,600,"#bfe0d1","center")});
  t(pk?cuenta(m.total,"hecho","hechos")+". Lo más pesado: "+textoPico(m):m.total+(m.total===1?" pendiente hecho":" pendientes hechos")+" entre todos",72,472,34,700,"#fff","left",W-144);
  y=512;
  juegan.forEach(function(f){
    var uno=f.l===1&&f.h;
    caja(48,y,W-96,92,24,uno?"#fff":"#0c4d37");
    var col=uno?"#06291d":"#fff";
    t(f.l,104,y+62,44,800,col,"center");
    x.fillStyle=colorDe(f.id);x.beginPath();x.arc(188,y+46,32,0,7);x.fill();x.lineWidth=3;x.strokeStyle="#fff";x.stroke();
    t(iniciales(f.n),188,y+57,28,800,"#fff","center");
    t(f.n,244,y+60,42,700,col,"left",470);
    t(f.pts,W-88,y+61,48,800,col,"right");
    t(cuenta(f.h,"hecho","hechos"),W-232,y+59,30,600,uno?"#3d5a4d":"#bfe0d1","right");
    y+=104;
  });
  if(pr.length){
    y+=64;t("Premios",72,y,44,800,"#fff");y+=26;
    pr.forEach(function(p,i){
      var px=48+(i%2)*(W-96+24)/2,py=y+Math.floor(i/2)*170,an=(W-96-24)/2,d=GuardiaDatos.PREMIOS[p.k],f=deId(m,p.id);
      caja(px,py,an,150,24,"#0c4d37");icono(p.k,px+26,py+26,52,"#f58a4b");
      t(d[0],px+98,py+52,30,700,"#bfe0d1","left",an-120);
      t(f?f.n:"",px+98,py+92,38,800,"#fff","left",an-120);
      t(d[1](p.v),px+98,py+126,26,600,"#bfe0d1","left",an-120);
    });
    y+=Math.ceil(pr.length/2)*170;
  }
  if(cafe.length){
    y+=20;caja(48,y,W-96,120,24,"#f58a4b");icono("cafe",84,y+32,56,"#2a1000");
    var ns=cafe.map(function(f){return f.n}),nt=ns.length<2?ns[0]:ns.slice(0,-1).join(", ")+" y "+ns[ns.length-1];
    t(nt+(final?(ns.length>1?" pagan el café":" paga el café"):(ns.length>1?" van a pagar el café":" va a pagar el café")),168,y+75,42,800,"#2a1000","left",W-96-150);
  }
  t("Es un juego entre compañeros",W/2,c.height-40,28,600,"#bfe0d1","center");
  return c;
}
/* la imagen se hace dentro del mismo toque: toBlob puede tardar más de un segundo y el iPhone ya no deja compartir */
function comparteImagen(m,final){
  var b,a=null;
  try{
    var s=atob(imagenMarcador(m,final).toDataURL("image/png").split(",")[1]),u=new Uint8Array(s.length),i;
    for(i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    b=new Blob([u],{type:"image/png"});
  }catch(x){showMsg("No se pudo hacer la imagen. Usa «Copiar como texto».");return}
  try{a=new File([b],"marcador-guardia.png",{type:"image/png"})}catch(x){}
  if(a&&navigator.canShare&&navigator.canShare({files:[a]}))navigator.share({files:[a]}).catch(function(x){if(x&&x.name!=="AbortError")baja(b)});
  else baja(b);
}
function baja(b){
  var u=window.URL.createObjectURL(b),l=el("a",{href:u,download:"marcador-guardia.png"});
  document.body.appendChild(l);l.click();document.body.removeChild(l);
  setTimeout(function(){window.URL.revokeObjectURL(u)},20000);
  showMsg("Imagen descargada.");
}
function vistaEquipo(){
  var e=est(),m=GuardiaDatos.marcador(e),yo=G.yo.id,w=el("div",{});
  w.appendChild(tablero(m,false));
  var libres=tareas(e).filter(function(t){return !t.x&&!t.a}).length;
  if(libres)w.appendChild(el("p",{cls:"ge-lbr"},[el("span",{},[cuenta(libres,"pendiente libre","pendientes libres")]),el("button",{type:"button",cls:"gd-tg","data-ge-a":"ver-libres"},["Verlos"])]));
  w.appendChild(el("h2",{cls:"gd-sec"},["Esta guardia"]));
  if(e&&typeof e.ini==="number"&&e.ini>0){
    var cad=new Date(e.ini+72*3600000);
    w.appendChild(el("p",{cls:"gd-nota"},["Se borra sola el "+cad.getDate()+" "+MESES[cad.getMonth()]+" a las "+dd2(cad.getHours())+":"+dd2(cad.getMinutes())]));
  }
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"nombre",open:!!DET.nombre},[
    el("summary",{},["Cambiar mi nombre"]),
    campo("Mi nombre","yo-n",G.yo.n||"",24,"Por ejemplo: Ana"),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"nombre"},["Guardar nombre"])
  ]));
  var jg=juega(yo);
  w.appendChild(el("div",{cls:"ge-jg"},[
    el("span",{},[jg?"Estás en el marcador":"No estás en el marcador"]),
    el("button",{type:"button",cls:"gd-tg","data-ge-a":"juega"},[jg?"No jugar":"Volver a jugar"])
  ]));
  w.appendChild(el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"copia-lista"},["Copiar lista para WhatsApp"]));
  var quiereSalir=UI.conf==="salir";
  w.appendChild(el("details",{cls:"gd-de","data-ge-d":"mas",open:!!(DET.mas||quiereSalir)},[
    el("summary",{},["Más"]),
    el("p",{cls:"gd-nota"},["Salir de esta guardia solo la quita de este aparato. La lista sigue para el equipo."]),
    el("button",{type:"button",cls:"gd-b gd-w","data-ge-a":"salir"},[quiereSalir?"Toca otra vez para salir":"Salir de esta guardia"])
  ]));
  return w;
}

/* QR en SVG: un solo path negro sobre blanco, margen de 4 módulos */
function qrNodo(texto){
  try{
    var q=GuardiaQR.qrcode(0,"M");q.addData(texto);q.make();
    var n=q.getModuleCount(),m=4,tam=n+2*m,d="",r,c;
    for(r=0;r<n;r++)for(c=0;c<n;c++)if(q.isDark(r,c))d+="M"+(c+m)+" "+(r+m)+"h1v1h-1z";
    var svg=document.createElementNS(NS,"svg");
    svg.setAttribute("viewBox","0 0 "+tam+" "+tam);
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label","Código QR para entrar a la guardia");
    svg.setAttribute("shape-rendering","crispEdges");
    var fondo=document.createElementNS(NS,"rect");
    fondo.setAttribute("width",tam);fondo.setAttribute("height",tam);fondo.setAttribute("fill","#fff");
    var path=document.createElementNS(NS,"path");
    path.setAttribute("d",d);path.setAttribute("fill","#000");
    svg.appendChild(fondo);svg.appendChild(path);
    return el("div",{cls:"ge-qr"},[svg]);
  }catch(err){
    return el("p",{cls:"gd-nota"},["No se pudo dibujar el código. Usa el link."]);
  }
}
function panelInvita(){
  var link=enlace();
  var wa="https://wa.me/?text="+encodeURIComponent("Pendientes de la guardia. Entra aquí: "+link);
  var acc=[el("button",{type:"button",cls:"gd-b p","data-ge-a":"copia-link"},["Copiar link"])];
  if(navigator.share)acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"comparte-link"},["Compartir"]));
  else acc.push(el("a",{cls:"gd-b",href:wa,target:"_blank",rel:"noopener noreferrer"},["Compartir por WhatsApp"]));
  acc.push(el("button",{type:"button",cls:"gd-b","data-ge-a":"cierra-invita"},["Cerrar"]));
  return el("section",{cls:"ge-inv"},[
    el("h2",{cls:"gd-sec"},["Invitar al equipo"]),
    qrNodo(link),
    el("p",{cls:"gd-nota"},["Quien tenga el link puede ver y cambiar la lista. Compártelo solo con tu equipo."]),
    el("label",{cls:"ge-campo"},[el("span",{cls:"ge-etq"},["Link"]),el("input",{type:"text",readonly:true,value:link,cls:"gd-busca ge-link"})]),
    el("div",{cls:"ge-acc"},acc)
  ]);
}

/* ---------- resultados en la carpeta de cada quien (carpeta.src.js) ---------- */
/* CARP = {v:"sube"|"conf"|"lista", c: datos para nombrar, t: id de la tarea, fs: archivos, oc: ocupado, msg, mal, fin, ls, id} */
var CARP=null;
function hayCarpeta(){return !!window.GuardiaCarpeta&&OP.puedeRed!==false}
function camposCarp(q,cama){
  var e=est();
  return {guardia:(e&&e.n&&e.n[0])||"Guardia",gid:"",cama:cama||"",ck:GuardiaDatos.normCama(cama||""),estudio:q||"",ms:Date.now(),ini:(e&&e.ini)||Date.now()};
}
function abreCarp(v,c,id){
  var o=CARP={v:v,c:c,t:id||"",fs:[],oc:false,msg:"",mal:false,fin:null,ls:null,id:undefined,ir:true,ej:camposCarp("BH de control","5")};
  UI.aviso="";clearTimeout(T_AV);
  pinta();
  GuardiaCarpeta.resumen("g:"+G.sec).then(function(x){o.c.gid=x;if(v==="lista")traeLista(o)});
  GuardiaCarpeta.disponible(URL).then(function(x){o.id=x;if(CARP===o)pinta()});
}
function cierraCarp(){CARP=null;Object.keys(BORR).forEach(function(k){if(k.indexOf("cr-")===0)delete BORR[k]});pinta()}
function dice(o,m,mal){o.oc=false;o.msg=m;o.mal=!!mal;if(CARP===o)pinta()}
function deError(x){return x&&x.cod?x.message:"No se pudo. Intenta otra vez."}
function traeLista(o){
  o.oc=true;o.msg="Buscando…";o.mal=false;pinta();
  GuardiaCarpeta.dePaciente(URL,o.c).then(function(l){o.ls=l;dice(o,"")},function(x){dice(o,deError(x),true)});
}
function eligeArchivos(files){
  var o=CARP;if(!o||o.oc)return;
  var l=Array.from(files||[]).slice(0,Math.max(0,10-o.fs.length));if(!l.length)return;
  o.oc=true;o.fin=null;o.msg="Preparando…";o.mal=false;pinta();
  (async function(){
    var mal="";
    for(var i=0;i<l.length;i++)try{o.fs.push(await GuardiaCarpeta.prepara(l[i]))}catch(x){mal=deError(x)}
    dice(o,mal,!!mal);
  })();
}
function terminaCarp(o,msg,fin){
  o.fin=fin;o.fs=[];
  var t=o.t&&buscaT(o.t);
  if(t&&!t.x){pone(o.t,2);msg+=" El pendiente quedó listo."}
  dice(o,msg);
}
function guardaCarp(){
  var o=CARP,x=GuardiaCarpeta.lee();if(!o||o.oc||!o.fs.length||!o.c.gid)return;
  if(x.modo==="drive"){
    o.oc=true;o.msg="Subiendo…";o.mal=false;pinta();
    GuardiaCarpeta.sube(URL,x.aco,o.c,o.fs,function(i,n){o.msg="Subiendo "+i+" de "+n+"…";if(CARP===o)pinta()}).then(
      function(r){terminaCarp(o,"Guardado en tu Drive.",r.carpeta)},function(e){dice(o,deError(e),true)});
    return;
  }
  var fs=o.fs.map(function(p,i){return new File([p.blob],GuardiaCarpeta.archivo(x.aco,o.c,p.ext,o.fs.length>1?i+1:1,true),{type:p.tipo})});
  if(navigator.canShare&&navigator.canShare({files:fs})){
    navigator.share({files:fs}).then(function(){terminaCarp(o,"Listo.",null)},function(e){if(!e||e.name!=="AbortError")dice(o,"No se pudo abrir el menú de compartir. Intenta otra vez.",true)});
    return;
  }
  fs.forEach(function(f){var u=window.URL.createObjectURL(f),a=el("a",{href:u,download:f.name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){window.URL.revokeObjectURL(u)},60000)});
  terminaCarp(o,"Se descargó en este aparato.",null);
}
function conectaCarp(){
  var o=CARP;if(!o||!o.id)return;
  o.oc=true;o.msg="Abriendo Google…";pinta();
  GuardiaCarpeta.conecta(o.id,!!OP.app).catch(function(){dice(o,"No se pudo abrir Google. Intenta otra vez.",true)});
}
/* mueve, quita o agrega un nivel de carpeta o una parte del nombre */
function acomodaCarp(x){
  var p=x.split("|"),a=GuardiaCarpeta.lee().aco,l=a[p[0]],i=l.indexOf(p[1]),j=i+(p[2]==="sube"?-1:1);
  if(p[2]==="pon")l.push(p[1]);
  else if(p[2]==="quita"){if(p[0]==="nombre"&&l.length<2)return;l.splice(i,1)}
  else{if(j<0||j>=l.length)return;l[i]=l[j];l[j]=p[1]}
  GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(a)});pinta();
}
function listaAcomodo(k,ops,l,tit){
  var falta=ops.filter(function(p){return l.indexOf(p[0])<0});
  function b(v,ac,ic,et,dis){return el("button",{type:"button",cls:"ge-mv2",disabled:!!dis,"aria-label":et,"data-ge-a":"carp-aco","data-ge-x":k+"|"+v+"|"+ac},[ico(ic)])}
  return el("div",{cls:"ge-aco"},[el("h3",{cls:"ge-etq"},[tit]),
    el("ol",{},l.map(function(v,i){
      var n=ops.filter(function(p){return p[0]===v})[0][1];
      return el("li",{},[el("span",{},[n]),b(v,"sube","sube2","Subir: "+n,!i),b(v,"baja","baja2","Bajar: "+n,i===l.length-1),b(v,"quita","equis","Quitar: "+n,k==="nombre"&&l.length<2)]);
    })),
    falta.length?el("div",{cls:"ge-menu"},falta.map(function(p){return el("button",{type:"button",cls:"gd-tg","data-ge-a":"carp-aco","data-ge-x":k+"|"+p[0]+"|pon"},["+ "+p[1]])})):null]);
}
function arbol(x,c,n){
  var a=x.aco,dr=x.modo==="drive",ps=dr?GuardiaCarpeta.carpetas(a,c):[],ns=n||[GuardiaCarpeta.archivo(a,c,"jpg",1,!dr)];
  return el("ul",{cls:"ge-arb","data-no-i18n":true},ps.map(function(p,i){return el("li",{style:"--n:"+i},[ico("carp"),p])}).concat(
    ns.map(function(p){return el("li",{style:"--n:"+ps.length},[ico("nota"),p])})));
}
function destinos(o,x){
  var out=[];
  if(o.id)out.push(el("button",{type:"button",cls:"gd-ln-b","data-ge-a":"carp-conecta",disabled:o.oc},["Mi Google Drive",el("small",{},["Crea tu carpeta y la ordena por paciente"])]));
  out.push(el("button",{type:"button",cls:"gd-ln-b","data-ge-a":"carp-otro",disabled:o.oc},["Otro lugar",el("small",{},["Eliges cada vez: Archivos, iCloud, OneDrive u otra app"])]));
  if(o.id===undefined)out.push(el("p",{cls:"gd-nota"},["Revisando si Google Drive está disponible…"]));
  else if(!o.id)out.push(el("p",{cls:"gd-nota"},[o.id===null?"Sin conexión no se puede conectar Google Drive.":"Google Drive todavía no está activado."]));
  return el("div",{cls:"ge-dest"},out);
}
/* un solo campo de archivos por hoja: si se pinta otra vez mientras la persona elige la foto, la elección no se pierde */
function entrada(o){
  if(!o.inp){
    o.inp=el("input",{type:"file",accept:"image/*,application/pdf",multiple:true,"data-ge-f":"archivos"});
    o.inp.addEventListener("change",function(){var fs=Array.from(o.inp.files);o.inp.value="";if(CARP===o)eligeArchivos(fs)});
  }
  o.inp.disabled=!!o.oc;
  return o.inp;
}
function hojaCarp(){
  var o=CARP,x=GuardiaCarpeta.lee(),dr=x.modo==="drive",k=[],listo=x.modo==="otro"||(dr&&!!x.rt),c=o.c;
  var tit=o.v==="conf"?"Mi carpeta de resultados":o.v==="lista"?"Resultados en mi Drive":"Subir resultado";
  k.push(el("div",{cls:"ge-hc"},[el("h2",{id:"geHojaT",tabindex:"-1"},[tit]),el("button",{type:"button",cls:"ge-mv2","aria-label":"Cerrar","data-ge-a":"carp-cierra"},[ico("equis")])]));
  if(o.v!=="conf")k.push(el("p",{cls:"ge-hs","data-no-i18n":true},[(c.estudio?c.estudio+" · ":"")+(c.cama?"Cama "+c.cama:"Sin cama")]));
  if(!listo){
    k.push(el("p",{},["La app no guarda tus resultados. Elige dónde se quedan:"]),destinos(o,x));
  }else if(o.v==="conf"){
    k.push(el("p",{},[dr?"Se guardan en tu Google Drive. Solo tú los ves, y la app no puede ver el resto de tu Drive.":"Se guardan donde tú elijas cada vez."]));
    k.push(el("h3",{cls:"ge-etq"},["Así quedan"]),arbol(x,o.ej));
    if(dr)k.push(campo("Nombre de la carpeta principal","cr-raiz",x.aco.raiz,60),listaAcomodo("niveles",GuardiaCarpeta.NIVELES,x.aco.niveles,"Carpetas, de afuera hacia adentro"));
    k.push(listaAcomodo("nombre",GuardiaCarpeta.PARTES,x.aco.nombre,"Nombre de cada archivo"));
    if(dr)k.push(el("p",{cls:"gd-nota"},["Los cambios valen para lo que subas después. En tu Drive puedes renombrar o mover las carpetas y la app las sigue encontrando."]));
    k.push(el("div",{cls:"ge-botones"},[
      el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-def"},["Volver al predeterminado"]),
      el("button",{type:"button",cls:"gd-b","data-ge-a":"carp-fuera"},[dr?"Desconectar mi Drive":"Cambiar de lugar"])]));
  }else if(o.v==="lista"){
    if(o.ls&&!o.ls.length)k.push(el("p",{},["Todavía no subes resultados de esta cama."]));
    if(o.ls&&o.ls.length)k.push(el("ul",{cls:"ge-arch"},o.ls.map(function(f){
      return el("li",{},[/^https:\/\//.test(f.webViewLink||"")?el("a",{href:f.webViewLink,target:"_blank",rel:"noopener noreferrer","data-no-i18n":true},[f.name]):suelto(f.name)]);
    })));
    k.push(el("button",{type:"button",cls:"gd-b p gd-w","data-ge-a":"carp-otra"},["Subir foto o PDF"]));
  }else{
    var ns=o.fs.map(function(p,i){return GuardiaCarpeta.archivo(x.aco,c,p.ext,o.fs.length>1?i+1:1,!dr)});
    k.push(el("p",{cls:"ge-tapa"},["Tapa el nombre y el expediente antes de tomar la foto."]));
    k.push(el("label",{cls:"gd-b gd-w ge-file"+(o.fs.length?"":" p")},[ico("clip"),o.fs.length?"Agregar otro":"Elegir foto o PDF",
      entrada(o)]));
    if(o.fs.length)k.push(el("h3",{cls:"ge-etq"},["Así se guarda"]),arbol(x,c,ns),
      el("div",{cls:"ge-botones"},[el("button",{type:"button",cls:"gd-b p",disabled:o.oc,"data-ge-a":"carp-guarda"},[dr?"Subir a mi Drive":"Elegir dónde guardar"]),
        el("button",{type:"button",cls:"gd-b",disabled:o.oc,"data-ge-a":"carp-vacia"},["Quitar"])]));
    if(!o.oc)k.push(el("button",{type:"button",cls:"ge-lig","data-ge-a":"carp-aconf"},["Cambiar el acomodo"]));
  }
  k.push(el("p",{cls:"ge-hm"+(o.mal?" ge-mal":""),role:"status"},[o.msg]));
  if(o.fin&&/^https:\/\//.test(o.fin.webViewLink||""))k.push(el("a",{cls:"gd-b gd-w",href:o.fin.webViewLink,target:"_blank",rel:"noopener noreferrer"},["Abrir la carpeta en Drive"]));
  return el("div",{cls:"ge-velo","data-ge-velo":true},[el("section",{cls:"ge-hoja",role:"dialog","aria-modal":"true","aria-labelledby":"geHojaT"},k)]);
}
function accionCarp(a,x){
  var o=CARP,t;
  if(a==="carp-sube"){t=buscaT(x);if(t){UI.edita="";limpiaEd();abreCarp("sube",camposCarp(t.q,t.c),x)}return}
  if(a==="carp-lista"){var c=tareas(est()).filter(function(y){return GuardiaDatos.normCama(y.c)===x})[0];abreCarp("lista",camposCarp("",c?c.c:x));return}
  if(a==="carp-conf"){abreCarp("conf",camposCarp("",""));return}
  if(!o)return;
  if(a==="carp-cierra")cierraCarp();
  else if(a==="carp-conecta")conectaCarp();
  else if(a==="carp-otro"){GuardiaCarpeta.pon({modo:"otro"});pinta()}
  else if(a==="carp-guarda")guardaCarp();
  else if(a==="carp-vacia"){o.fs=[];dice(o,"")}
  else if(a==="carp-aco")acomodaCarp(x);
  else if(a==="carp-aconf"){o.v="conf";o.ej=camposCarp(o.c.estudio||"BH de control",o.c.cama||"5");o.msg="";o.fin=null;pinta()}
  else if(a==="carp-otra"){o.v="sube";o.c.ms=Date.now();o.msg="";pinta()}
  else if(a==="carp-def"){delete BORR["cr-raiz"];GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(null)});dice(o,"Quedó el acomodo predeterminado.")}
  else if(a==="carp-fuera"){
    if(GuardiaCarpeta.lee().modo==="drive")GuardiaCarpeta.desconecta(URL).then(function(){dice(o,"Drive desconectado. Tus archivos siguen en tu Drive.")});
    else GuardiaCarpeta.pon({modo:""});
    pinta();
  }
}
/* vuelta de Google: se termina la conexión y se abre el acomodo */
function vueltaDrive(){
  var q=window.__GUARDIA_VUELTA;if(!q||!hayCarpeta())return;
  window.__GUARDIA_VUELTA="";
  accionCarp("carp-conf","");
  var o=CARP;o.oc=true;o.msg="Conectando tu Drive…";pinta();
  GuardiaCarpeta.vuelve(URL,q).then(function(ok){dice(o,ok?"Tu Drive quedó conectado.":"")},function(e){dice(o,deError(e),true)});
}

/* ---------- pintado: conserva foco, selección, borradores y scroll ---------- */
function pinta(){
  if(!ROOT||!CAJA)return;
  if(OCUP){PEND=true;return}
  var act=document.activeElement,f=ROOT.contains(act)?firma(act):"",ss=null,se=null;
  if(f&&act.selectionStart!=null){ss=act.selectionStart;se=act.selectionEnd}
  var dest=FOCO||f;FOCO="";
  var fk=f.indexOf("k:")===0?f.slice(2):"";
  /* los resúmenes de cama no enfocados se leen del servidor, no de un borrador viejo */
  Object.keys(BORR).forEach(function(k){
    if(k.indexOf("cs-")===0&&k!==fk){delete BORR[k];clearTimeout(T_ED[k]);delete T_ED[k]}
  });
  var y=window.scrollY;
  var ge=est();
  reparte(G&&G.sec?Object.keys((ge&&ge.p)||{}).concat(G.yo.id).filter(function(x,i,a){return a.indexOf(x)===i}):G&&G.res?G.res.m.filas.map(function(f){return f.id}):[]);
  var hs=ROOT.querySelector(".ge-hoja"),hy=hs?hs.scrollTop:0,vis=vista();
  ROOT.textContent="";
  ROOT.appendChild(vis);
  if(CARP){
    vis.inert=true;ROOT.appendChild(hojaCarp());
    if(CARP.ir){CARP.ir=false;dest="";ROOT.querySelector("#geHojaT").focus({preventScroll:true})}
    else ROOT.querySelector(".ge-hoja").scrollTop=hy;
  }
  if(dest){
    var ns=ROOT.querySelectorAll("[data-ge-k],[data-ge-a]"),n=null,i;
    for(i=0;i<ns.length;i++)if(firma(ns[i])===dest){n=ns[i];break}
    if(n){
      try{n.focus({preventScroll:true})}catch(err){n.focus()}
      if(dest===f&&ss!=null){try{n.setSelectionRange(ss,se)}catch(err){}}
    }
  }
  if(CARP&&!ROOT.contains(document.activeElement))ROOT.querySelector("#geHojaT").focus({preventScroll:true});
  if(window.scrollY!==y)window.scrollTo(0,y);
}
function pintaEstado(){
  if(!ROOT)return;
  var n=ROOT.querySelector("[data-ge-est]");
  if(n)n.textContent=estadoTexto();
}

/* ---------- acciones y eventos ---------- */
function acciona(a,x,b){
  if(a.indexOf("carp-")===0){accionCarp(a,x);return}
  switch(a){
  case "tab":
    if(TABS.some(function(t){return t[0]===x})){UI.sube=x==="equipo"&&UI.tab!==x;UI.tab=x;UI.conf="";limpiaEd();UI.menu="";if(OP.app&&OP.ir)OP.ir(x)}
    pinta();UI.sube=false;break;
  case "graf":eligePico(!!x,"",b);break;
  case "graf-paso":eligePico(x.length>1,x.slice(-1),b);break;
  case "graf-cierra":UI.pico="";pinta();break;
  case "ver-libres":UI.filtro="libres";acciona("tab","pendientes",b);window.scrollTo(0,0);break;
  case "juega":var j=juega(G.yo.id)?1:0;cambia(function(e){GuardiaDatos.pon(e,G.yo.id,["p",G.yo.id,"j"],j)});pinta();break;
  case "img-marcador":comparteImagen(x?G.res.m:GuardiaDatos.marcador(est()),!!x);break;
  case "txt-marcador":copia(GuardiaDatos.textoMarcador(x?G.res.m:GuardiaDatos.marcador(est()),!!x),"Marcador copiado.");break;
  case "filtro":UI.filtro=x;pinta();break;
  case "nuevo-u":UI.nuevoU=!UI.nuevoU;pinta();break;
  case "cuadro":cuadroSig(x);break;
  case "cua-listo":cuadroSig(x,2);break;
  case "ed-s":BORR["ed-s-"+x]=b.getAttribute("data-ge-v")||"0";pinta();break;
  case "toma":toma(x);break;
  case "menu":UI.menu=UI.menu===x?"":x;pinta();break;
  case "toma-yo":setA(x,G.yo.id);break;
  case "suelta":setA(x,"");break;
  case "edita":abreEdita(x);break;
  case "cierra-ed":UI.edita="";limpiaEd();pinta();break;
  case "ed-u":BORR["ed-u-"+x]=BORR["ed-u-"+x]==="1"?"0":"1";pinta();break;
  case "guarda-ed":guardaEdita(x);break;
  case "borra":
    if(UI.conf==="b-"+x)borraTarea(x);else{UI.conf="b-"+x;pinta()}
    break;
  case "hoja":if(OP.abreMotivo)OP.abreMotivo(x);break;
  case "res-guarda":resultado(x);break;
  case "res-deshace":deshace(x);break;
  case "estado":estadoCama(x,b.getAttribute("data-ge-v")||"");break;
  case "agrega-cama":agregaCama();break;
  case "copia-entrega":copia(GuardiaDatos.textoEntrega(est(),new Date()),"Entrega copiada.");break;
  case "comparte-entrega":comparte({title:"Entrega de guardia",text:GuardiaDatos.textoEntrega(est(),new Date())});break;
  case "invita":UI.invita=true;pinta();window.scrollTo(0,0);break;
  case "cierra-invita":UI.invita=false;pinta();break;
  case "copia-link":copia(enlace(),"Link copiado.");break;
  case "comparte-link":comparte({title:"Guardia",text:"Pendientes de la guardia. Entra aquí:",url:enlace()});break;
  case "copia-lista":copia(GuardiaDatos.textoLista(est()),"Lista copiada.");break;
  case "nombre":cambiaNombre();break;
  case "terminar":
    if(UI.conf==="terminar"){UI.conf="";pideFin()}else{UI.conf="terminar";pinta()}
    break;
  case "no-terminar":UI.conf="";pinta();break;
  case "salir":
    if(UI.conf==="salir"){UI.conf="";salir()}else{UI.conf="salir";pinta()}
    break;
  case "crear":crearGuardia();break;
  case "unirme":unirme();break;
  case "entrar":
    var nombre=valor("nombre-yo").trim().slice(0,24);
    if(!nombre){showMsg("Escribe tu nombre o apodo.");break}
    unirEnlace(OP.secreto,nombre);break;
  case "volver":if(OP.salir)OP.salir();break;
  }
}
function onClick(ev){
  var t=ev.target&&ev.target.closest?ev.target.closest("[data-ge-a]"):null;
  if(!t||!ROOT.contains(t)||t.disabled)return;
  if(SINC)SINC.actividad();
  /* el toque ya llegó a su botón: se puede volver a pintar sin esperar a onUp */
  clearTimeout(T_OC);OCUP=false;
  MSG="";TOCA=ev.detail?ev.clientX:null;
  acciona(t.getAttribute("data-ge-a"),t.getAttribute("data-ge-x")||"",t);
  if(PEND){PEND=false;pinta()}
}
function onInput(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-k"):null;
  if(!k)return;
  BORR[k]=t.value;
  if(k.indexOf("cs-")===0){clearTimeout(T_ED[k]);T_ED[k]=setTimeout(function(){guardaCS(k,false)},800)}
  if(SINC)SINC.actividad();
}
function onChange(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-k"):null;
  if(!k)return;
  BORR[k]=t.value;
  if(k==="cr-raiz"){var ac=GuardiaCarpeta.lee().aco;ac.raiz=t.value;GuardiaCarpeta.pon({aco:GuardiaCarpeta.acomodo(ac)});delete BORR[k];pinta();return}
  if(k.indexOf("cs-")===0)guardaCS(k,true);
}
function onSubmit(ev){
  var f=ev.target;
  if(!f||f.getAttribute("data-ge-f")!=="agregar")return;
  ev.preventDefault();
  agregar();
}
function onToggle(ev){
  var t=ev.target,k=t&&t.getAttribute?t.getAttribute("data-ge-d"):null;
  if(k)DET[k]=!!t.open;
}
function onKey(ev){
  if(SINC)SINC.actividad();
  if(ev.key==="Escape"){
    if(UI.invita){UI.invita=false;pinta()}
    else if(UI.edita){UI.edita="";limpiaEd();pinta()}
  }
}
function onDown(){
  if(SINC)SINC.actividad();
  OCUP=true;clearTimeout(T_OC);
  T_OC=setTimeout(function(){OCUP=false;if(PEND){PEND=false;pinta()}},3000);
}
function onUp(){
  clearTimeout(T_OC);
  setTimeout(function(){OCUP=false;if(PEND){PEND=false;pinta()}},250);
}
function onFoco(){if(SINC)SINC.ya()}
function onVis(){if(SINC)SINC.visible(document.visibilityState==="visible"&&!!ROOT)}
function onTick(){
  if(!ROOT)return;
  if(caducada())return;
  pintaEstado();pintaPulso();
}
/* otra pestaña del mismo aparato cambió el almacén: se junta, no se pisa */
function reemplaza(dst,src){
  Object.keys(dst).forEach(function(k){delete dst[k]});
  Object.keys(src).forEach(function(k){dst[k]=src[k]});
}
function onStorage(ev){
  if(ev&&ev.key!==null&&ev.key!==CLAVE)return;
  var x=leer();
  if(!SINC||!x.sec||x.sec!==G.sec){
    if(SINC){try{SINC.para()}catch(err){}}
    SINC=null;ARR=false;G=null;carga();
    if(ROOT){
      if(G.sec&&G.st){crea(sinEnviar());arranca();SINC.ya()}
      pinta();
    }
    return;
  }
  if(!x.st||typeof x.st!=="object")return;
  var j=GuardiaDatos.junta(est(),x.st);
  if(JSON.stringify(j)!==JSON.stringify(est()))SINC.cambia(function(e){reemplaza(e,j)});
}
function on(target,tipo,fn,cap){target.addEventListener(tipo,fn,!!cap);LIS.push([target,tipo,fn,!!cap])}
/* con la hoja abierta, Escape la cierra a ella y no a la app que está detrás */
function onEsc(ev){if(CARP&&ROOT&&ev.key==="Escape"){ev.preventDefault();ev.stopImmediatePropagation();cierraCarp()}}

function quita(){
  LIS.forEach(function(x){x[0].removeEventListener(x[1],x[2],x[3])});LIS=[];
  if(TICK)clearInterval(TICK);TICK=null;
  clearTimeout(T_OC);clearTimeout(T_AV);clearTimeout(T_AN);
  Object.keys(T_ED).forEach(function(k){clearTimeout(T_ED[k])});T_ED={};
  UI.aviso="";UI.menu="";CARP=null;
  if(SINC){try{SINC.visible(false)}catch(err){}}
  if(ROOT&&ROOT.parentNode)ROOT.parentNode.removeChild(ROOT);
  ROOT=null;CAJA=null;OCUP=false;PEND=false;
}
function ruta(t){
  if(TABS.some(function(x){return x[0]===t})&&UI.tab!==t){UI.tab=t;UI.conf="";limpiaEd();UI.menu=""}
  pinta();
}
function monta(caja,op){
  OP=op||{};
  URL=String(OP.url||URL_DEF).replace(/\/+$/,"");
  carga();
  if(ROOT)quita();
  CAJA=caja;
  ROOT=el("div",{cls:"gd ge"});
  caja.textContent="";
  caja.appendChild(ROOT);
  ROOT.addEventListener("click",onClick);
  ROOT.addEventListener("input",onInput);
  ROOT.addEventListener("change",onChange);
  ROOT.addEventListener("submit",onSubmit);
  ROOT.addEventListener("keydown",onKey);
  ROOT.addEventListener("pointerdown",onDown,true);
  ROOT.addEventListener("toggle",onToggle,true);
  on(window,"keydown",onEsc,true);
  on(window,"pointerup",onUp);
  on(window,"pointercancel",onUp);
  on(window,"focus",onFoco);
  on(window,"online",onFoco);
  on(window,"storage",onStorage);
  on(document,"visibilitychange",onVis);
  /* sin red (app de Mac, artefacto) no se sincroniza: la pantalla solo dice dónde abrirla */
  if(OP.puedeRed!==false&&G.sec&&G.st&&!caducada()){
    if(!SINC)crea(sinEnviar());
    arranca();
    SINC.ya();
  }
  PREV=clonar(est());
  TICK=setInterval(onTick,30000);
  pinta();
  vueltaDrive();
  return {ruta:ruta,quita:quita};
}

/* para la hoja de guardia y otras partes de la app: agrega tareas sin abrir la pantalla */
function mandar(op,items,cama){
  carga();
  if(!G.sec||!G.st)return false;
  if(op&&op.url)URL=String(op.url).replace(/\/+$/,"");
  if(caducada())return false;
  if(!SINC)crea(sinEnviar());
  arranca();
  var c=String(cama==null?"":cama).trim().slice(0,14),nc=GuardiaDatos.normCama(c),lista=items||[],van=0,av=0;
  SINC.cambia(function(e){
    lista.forEach(function(it){
      var q=String((it&&it.q)||"").trim().slice(0,160);
      if(!q)return;
      var dup=tareas(e).filter(function(t){return !t.x&&GuardiaDatos.normCama(t.c)===nc&&t.q===q})[0];
      if(dup){if(it.s&&!dup.s){GuardiaDatos.ponCuadro(e,G.yo.id,dup.id,1);av++}return}
      var id=GuardiaDatos.tarea(e,G.yo.id,{c:c,q:q,h:"",u:0,a:"",m:(it&&it.m)||""});
      if(it.s)GuardiaDatos.ponCuadro(e,G.yo.id,id,1);
      van++;
    });
  });
  return {n:van,av:av};
}
function resumen(){
  carga();
  if(!G.sec||!G.st)return null;
  var e=est();
  if(!e||(window.GuardiaDatos&&GuardiaDatos.caduca(e,Date.now()-86400000)))return null;
  var p=tareas(e).filter(function(t){return !t.x}),yo=G.yo.id;
  return {
    n:(e.n&&e.n[0])||"",
    pend:p.length,
    mios:p.filter(function(t){return t.a===yo}).length,
    libres:p.filter(function(t){return !t.a}).length,
    urg:p.filter(function(t){return t.u}).length
  };
}

window.GuardiaEquipo={monta:monta,mandar:mandar,resumen:resumen};
})();


;
/* Modo guardia: motivo de consulta por grupo (adultos, gineco-obstetricia, pediatría), alarmas, preguntas, pedidos, dosis y nota de ingreso.
   Archivo armado por tools-guardia/build.py. No editar site/guardia.js a mano.
   En el hub se abre con #guardia, #guardia~<motivo> y #guardia~<motivo>~<alarma|preguntar|pedir|dosis|nota>.
   Lo que se marca del paciente vive solo en sessionStorage («guardia-sesion»), nunca en el almacenamiento local del aparato.
   Única llave de localStorage: «carrera-guardia-mias» (lo del hospital: dosis, claves, formato; no datos de pacientes). */
(function(){
"use strict";
if(window.Guardia)return;
var DATOS={"m":[{"id":"alergia","n":"Reacción alérgica","b":"anafilaxia, ronchas, urticaria, angioedema, picadura, hinchazón de cara","g":["adulto","Emergencias"],"f":["wao-2020","msd-anafilaxia","pmc-anafilaxia-2014","nom-004"],"a":[["urg-anafilaxia","Anafilaxia"]],"c":[],"r":[["Piel más dificultad para respirar, hipotensión o vómito repetido","Anafilaxia: adrenalina IM en el muslo ya."],["Hipotensión, broncoespasmo o laringe tras un alérgeno conocido","Anafilaxia aunque no haya ronchas."],["Voz ronca, estridor o lengua hinchada","Preparar vía aérea temprano; pedir ayuda de Anestesia."],["Sigue mal tras 2 dosis de adrenalina","Infusión de adrenalina, líquidos y Terapia Intensiva."],["Toma betabloqueador y no responde","Glucagón IV."],["Hinchazón sin ronchas y toma un IECA","Angioedema por IECA: no responde bien a adrenalina ni antihistamínico; cuidar vía aérea."]],"q":[["¿Le falta el aire o le silba el pecho?","disnea o sibilancias"],["¿Cambio de voz o dificultad para tragar?","cambio de voz o dificultad para tragar"],["¿Ronchas o comezón?","urticaria o prurito"],["¿Se hinchó cara, labios o lengua?","edema de cara, labios o lengua"],["¿Mareo o desmayo?","mareo o síncope"],["¿Vómito o dolor abdominal?","vómito o dolor abdominal"],["¿Alimento, medicamento o picadura antes?","exposición a alimento, medicamento o picadura"],["¿Le había pasado antes?","reacciones previas"],["¿Asma?","asma"],["¿Betabloqueador o IECA?","uso de betabloqueador o IECA"]],"e":[["Estridor","estridor"],["Sibilancias","sibilancias"],["Urticaria","urticaria"],["Edema de lengua o úvula","edema de lengua o úvula"],["Piel fría o llenado lento","piel fría o llenado capilar lento"]],"p":[["Diagnóstico clínico","No esperar estudios para tratar."],["Monitor, presión y oximetría","Continuos; presión cada 5 min al inicio."],["ECG","Mayor de 50 años, dolor torácico o cardiopatía."],["Triptasa sérica","Si hay duda: entre 15 min y 3 h del inicio."]],"s":[["Broncoespasmo que persiste","Radiografía y gasometría."],["Hinchazón sin ronchas repetida","C4 para angioedema hereditario."]],"d":[{"n":"Adrenalina IM","p":"Anafilaxia, primer fármaco siempre","x":"0.01 mg/kg de 1 mg/mL en la cara lateral del muslo. Máximo 0.5 mg; repetir cada 5-15 min","w":"Acostado y con piernas en alto. No hay contraindicación absoluta. No dar SC ni en bolo IV si tiene pulso.","c":[0.01,0.01,0.5,"mg"]},{"n":"Solución salina","p":"Hipotensión","x":"Bolos de 10-20 mL/kg IV","w":"Pueden necesitar varios litros. Vigilar si hay falla cardiaca.","c":[10,20,0,"mL"]},{"n":"Adrenalina en infusión","p":"Sin respuesta a 2 dosis IM y líquidos","x":"Iniciar 0.1 µg/kg/min IV y titular","w":"Solo con monitor y apoyo de un experto."},{"n":"Salbutamol nebulizado","p":"Broncoespasmo que persiste","x":"2.5-5 mg cada 20 min","w":"Va después de la adrenalina, no en su lugar."},{"n":"Difenhidramina","p":"Ronchas y comezón","x":"25-50 mg IV lento","w":"Solo quita síntomas de piel. Da sueño."},{"n":"Metilprednisolona","p":"Asma o cuadro prolongado","x":"1 mg/kg IV. Máximo 80 mg","w":"No actúa en la urgencia ni previene con certeza una segunda reacción.","c":[1,1,80,"mg"]},{"n":"Glucagón","p":"Usa betabloqueador y no responde","x":"1-5 mg IV en 5 min; luego 5-15 µg/min","w":"Provoca vómito: proteger la vía aérea."}],"t":["Inicia ___ min después de ___ (alimento/medicamento/picadura) con ___. Adrenalina a las ___ (dosis: ___), respuesta: ___.","___ (anafilaxia / urticaria aguda / angioedema) por probable ___.","Observación ___ h (1 h si fue leve y respondió a una dosis; 6 h o más si fue grave o requirió más de una). Alta con autoinyector si es posible, plan escrito, evitar el detonante y referir a Alergología."]},{"id":"paro","n":"Paro cardiaco","b":"paro, sin pulso, no respira, reanimación, RCP, colapso, desfibrilación","g":["adulto","Emergencias"],"f":["aha-paro-alg","aha-posparo-alg","aha-acls-2025","msd-hipoglucemia","nom-004"],"a":[["urg-paro","Paro cardiaco en el adulto"]],"c":[],"r":[["Sin pulso y sin respiración normal","RCP ya, monitor y desfibrilador. Compresiones de 5 cm o más, a 100-120 por minuto."],["Fibrilación o taquicardia ventricular sin pulso","Descarga de inmediato: bifásica de 120 a 200 J o la del fabricante."],["Asistolia o actividad eléctrica sin pulso","No se descarga. RCP y adrenalina cuanto antes."],["Pulso de nuevo tras la RCP","Cuidados posparo: ECG de 12 derivaciones, oxígeno y temperatura de 32 a 37.5 °C si no obedece órdenes."],["Pausas largas en las compresiones","Cambiar al compresor cada 2 min. Sin vía aérea avanzada, 30 compresiones por 2 ventilaciones."],["Causa reversible probable","Hipoxia, hipovolemia, potasio alto o bajo, taponamiento, neumotórax a tensión, intoxicación o embolia: buscarla y tratarla mientras sigue la RCP."]],"q":[["¿Colapsó de golpe, sin aviso?","colapso súbito"],["¿Alguien lo vio caer o estaba acompañado?","testigos presenciales"],["¿Tuvo dolor de pecho antes?","dolor torácico previo"],["¿Tiene cardiopatía o arritmia previa?","cardiopatía o arritmia previa"],["¿Tiene desfibrilador implantado?","desfibrilador implantado"],["¿Hubo golpe, caída o ahogamiento?","trauma, caída o ahogamiento"],["¿Sangró mucho o vomitó sangre?","hemorragia importante"],["¿Tomó drogas o un medicamento en exceso?","intoxicación o sobredosis"],["¿Tiene insuficiencia renal o diálisis?","enfermedad renal o diálisis"],["¿Está embarazada o en posparto?","embarazo o puerperio"],["¿Usa insulina?","diabetes con insulina"],["¿Tuvo falta de aire antes del colapso?","dificultad respiratoria previa"]],"e":[["Pulso carotídeo","pulso carotídeo"],["Jadeos o boqueadas","respiración agónica"],["Ritmo desfibrilable en el monitor","ritmo desfibrilable"],["Pupilas fijas y dilatadas","pupilas fijas y dilatadas"],["Yugulares llenas","ingurgitación yugular"],["Lesiones de trauma visibles","lesiones de trauma visibles"]],"p":[["Monitor y ECG continuo","Ritmo en cada revisión de 2 min."],["Glucosa capilar","La hipoglucemia es causa reversible."],["Gasometría con potasio, calcio y lactato","Hiperpotasemia o acidosis."],["Ecografía a pie de cama","Taponamiento, neumotórax o volumen bajo, en menos de 10 s sin interrumpir la RCP."],["Electrolitos completos","Potasio, magnesio y calcio."]],"s":[["Fibrilación o taquicardia ventricular","Descarga y RCP; luego amiodarona."],["Asistolia o disociación electromecánica","Buscar causa reversible y dar adrenalina."],["Embolia pulmonar o taponamiento","Ecografía a pie de cama y tratamiento de la causa."],["Causa coronaria","Hemodinamia si hay retorno de la circulación y sospecha de infarto."]],"d":[{"n":"Adrenalina","p":"Paro sin ritmo desfibrilable y tras el segundo choque","x":"1 mg IV o intraóseo cada 3-5 min","w":"No retrasa la RCP ni la descarga. En ritmo desfibrilable, primero el choque."},{"n":"Amiodarona","p":"Fibrilación o taquicardia ventricular que no responde al tercer choque","x":"300 mg IV o intraóseo; la segunda dosis es de 150 mg","w":"Los fármacos acompañan a la descarga, no la sustituyen."},{"n":"Dextrosa al 50 %","p":"Paro con glucosa menor de 60 mg/dL","x":"50 mL IV (25 g)","w":"Repetir la glucosa capilar a los 15 min."}],"t":["Colapsó a las ___ (testigos: ___), ritmo inicial ___, RCP desde las ___, descargas ___, adrenalina a las ___ (dosis: ___).","Paro cardiaco por ___ (causa probable o reversible: ___).","Continuar RCP y tratamiento según ritmo, buscar y corregir causa reversible, cuidados posparo si hay retorno de circulación. Interconsulta a Cardiología: ___."]},{"id":"choque","n":"Presión muy baja o choque","b":"presión baja, choque, hipotensión, shock, sepsis con presión baja, piel fría, sangrado con presión baja","g":["adulto","Emergencias"],"f":["ssc-2026","sepsis3","pmc-vasopresores","msd-trauma","msd-anafilaxia","pmc-anafilaxia-2014","wao-2020","nom-004"],"a":[["inf-sepsis","Sepsis y choque séptico"]],"c":[["indice-choque","Índice de choque"],["choque-atls","Clasificación de choque hemorrágico (ATLS)"],["qsofa","qSOFA"],["pam","Presión arterial media"]],"r":[["PAS menor de 90 o PAM menor de 65 con piel fría o confusión","Choque: dos vías gruesas, cristaloide y avisar a Terapia Intensiva."],["Sangre en el vómito, heces negras o sangrado vaginal con presión baja","Choque hemorrágico: dos vías gruesas, cruce de sangre y avisar a Cirugía."],["Confusión, FR de 22 o más o piel moteada","Sepsis hasta demostrar lo contrario: cultivos y antibiótico en 1 h."],["Ronchas, hinchazón o dificultad para respirar tras picadura o alimento","Anafilaxia: adrenalina IM en el muslo ya."],["Dolor de pecho, yugulares llenas y ruidos apagados","Pensar en taponamiento: ecocardiograma a pie de cama y avisar a Cardiología."],["Pulso débil, llenado lento o somnolencia tras vómito o diarrea","Choque por pérdida de líquidos: líquidos ya y revalorar."]],"q":[["¿Tuvo fiebre o escalofríos?","fiebre o escalofríos"],["¿Tuvo sangrado por vómito, heces negras o vagina?","sangrado visible"],["¿Tuvo vómito o diarrea con poca orina?","vómito o diarrea con poca orina"],["¿Se desmayó o está confundido?","pérdida de conciencia o confusión"],["¿Tiene dolor de pecho o falta de aire?","dolor torácico o disnea"],["¿Tuvo picadura, alimento nuevo o alergia?","reacción alérgica reciente"],["¿Tomó antihipertensivos, diuréticos o sedantes?","medicamentos que bajan la presión"],["¿Tiene una infección urinaria, herida o neumonía?","infección conocida"],["¿Está embarazada o en posparto?","embarazo o puerperio"],["¿Tiene cirrosis o enfermedad renal?","cirrosis o enfermedad renal"],["¿Tiene orina escasa en las últimas horas?","disminución de la orina"],["¿Ha tenido infarto o falla cardiaca antes?","cardiopatía previa"]],"e":[["Piel fría, pálida o moteada","piel fría, pálida o moteada"],["Llenado capilar lento","llenado capilar lento"],["Pulsos débiles o filiformes","pulsos débiles o filiformes"],["Yugulares ingurgitadas","ingurgitación yugular"],["Ruidos cardiacos apagados","ruidos cardiacos apagados"],["Estertores pulmonares","estertores pulmonares"],["Sangrado activo o hematoma","sangrado activo o hematoma"]],"p":[["Lactato","Mayor de 2 mmol/L sugiere hipoperfusión."],["Biometría, creatinina, electrolitos y glucosa","Anemia, función renal y potasio."],["Gasometría","pH, bicarbonato y lactato."],["Hemocultivos y urocultivo","Antes del antibiótico, sin retrasarlo."],["Tipo y cruce de sangre","Si hay sangrado."],["ECG y ecocardiograma","Función del corazón e isquemia."]],"s":[["Sepsis","Cultivos, lactato y antibiótico en 1 h, con cristaloide."],["Choque hemorrágico","Tipo y cruce, hemoglobina seriada y ultrasonido FAST."],["Choque cardiogénico","ECG, troponina y ecocardiograma."],["Anafilaxia","Adrenalina primero y vigilar la vía aérea."]],"d":[{"n":"Cristaloide balanceado","p":"Hipotensión o lactato alto","x":"30 mL/kg IV en las primeras 3 h","w":"En bolos, revalorando. Con falla cardiaca o renal, bolos chicos.","c":[30,30,0,"mL"]},{"n":"Norepinefrina","p":"PAM menor de 65 a pesar de líquidos","x":"0.05-0.1 µg/kg/min IV, titular a PAM de 65 mmHg","w":"Puede iniciarse por vena periférica buena mientras hay catéter. Con extravasación daña el tejido."},{"n":"Adrenalina IM","p":"Anafilaxia, primer fármaco","x":"0.01 mg/kg de 1 mg/mL en la cara lateral del muslo. Máximo 0.5 mg; repetir cada 5-15 min","w":"No dar en bolo IV si tiene pulso.","c":[0.01,0.01,0.5,"mg"]}],"t":["Acude por presión de ___/___ mmHg, con ___ (hace ___ h). Causa probable: ___. Lactato: ___.","Choque ___ (séptico, hemorrágico, cardiogénico, anafiláctico o hipovolémico) por ___.","Dos vías gruesas, líquidos o vasopresor según respuesta, control de la causa, meta de PAM de 65 mmHg e interconsulta a Terapia Intensiva: ___."]},{"id":"politrauma","n":"Accidente o golpe fuerte","b":"politrauma, trauma, choque de auto, atropellado, caída, arma blanca, arma de fuego, ABCDE, ATLS, fractura expuesta, hemorragia","g":["adulto","Emergencias"],"f":["msd-trauma","atls11-acs","crash3","pmc-txa-trauma","vumc-fractura","ucsf-intubacion","cdc-tetanos","ficha-morfina","nom-004"],"a":[["urg-tce","Trauma de cráneo en el adulto"]],"c":[["choque-atls","Clasificación de choque hemorrágico (ATLS)"],["indice-choque","Índice de choque"],["glasgow","Escala de coma de Glasgow"]],"r":[["Sangrado externo que no para","Presión directa y, en brazo o pierna, torniquete con la hora anotada. Va antes que la vía aérea."],["No protege la vía aérea o Glasgow de 8 o menos","Intubar con control del cuello. Collarín hasta descartar lesión cervical."],["Sin ruidos en un lado, presión baja y yugulares llenas","Neumotórax a tensión: descomprimir ya, sin esperar la radiografía."],["PAS menor de 90, FC mayor de 120 o piel fría","Choque hemorrágico: sangre pronto, FAST y Cirugía. Poco cristaloide."],["Pelvis inestable o dolorosa","Cinturón pélvico y no moverla otra vez. Sospechar sangrado retroperitoneal."],["Hueso expuesto o miembro sin pulso","Alinear, cubrir, antibiótico en la primera hora y Ortopedia."],["Embarazada con trauma","Inclinarla a la izquierda, monitoreo fetal y avisar a Obstetricia aunque se vea bien."]],"q":[["¿Perdió el conocimiento?","pérdida de conocimiento"],["¿Fue a alta velocidad, volcadura o caída de más de 3 m?","mecanismo de alta energía"],["¿Salió expulsado o murió alguien más en el accidente?","expulsión del vehículo o muerte de otro ocupante"],["¿Dolor en el cuello o la espalda?","dolor cervical o de espalda"],["¿Dolor en el pecho o falta de aire?","dolor torácico o disnea"],["¿Dolor en el abdomen o la pelvis?","dolor abdominal o pélvico"],["¿Toma anticoagulante o antiagregante?","uso de anticoagulante o antiagregante"],["¿Tiene alergias?","alergias"],["¿Tomó alcohol o drogas?","consumo de alcohol o drogas"],["¿Está embarazada o puede estarlo?","posibilidad de embarazo"]],"e":[["Vía aérea con sangre, vómito o ronquido","obstrucción de la vía aérea"],["Ruidos respiratorios disminuidos de un lado","ruidos respiratorios disminuidos de un lado"],["Abdomen doloroso o con marca del cinturón","dolor abdominal o marca del cinturón de seguridad"],["Pelvis dolorosa a la compresión suave","dolor o inestabilidad pélvica"],["Deformidad o herida en brazos o piernas","deformidad o herida en extremidades"],["Déficit de fuerza o sensibilidad","déficit motor o sensitivo"],["Dolor en la línea media de la columna al girarlo","dolor en la línea media de la columna"]],"p":[["Ultrasonido FAST","Líquido en abdomen o pericardio. Si es negativo y sigue inestable, repetir."],["Radiografía de tórax y pelvis","Junto a la camilla, sin sacarlo de sala."],["Tipo y cruce, biometría, gasometría y lactato","La primera hemoglobina puede salir normal."],["Coagulación y fibrinógeno","Coagulopatía temprana."],["Prueba de embarazo","A toda mujer en edad fértil."],["Tomografía","Solo si está estable."]],"s":[["Hemorragia interna","FAST, tomografía si está estable; quirófano si no."],["Lesión de tórax","Radiografía y ultrasonido; sonda pleural si hay hemotórax o neumotórax."],["Lesión de cráneo","Glasgow, pupilas y tomografía. Ver el algoritmo."],["Lesión de columna","Tomografía de columna e inmovilización."]],"d":[{"n":"Ácido tranexámico","p":"Hemorragia importante, en las primeras 3 h","x":"1 g IV en 10 min y luego otro gramo en infusión de 8 h","w":"Después de 3 h puede hacer daño. Entre más pronto, mejor."},{"n":"Cristaloide","p":"Mientras llega la sangre","x":"Bolos de 250-500 mL IV tibios, hasta tener pulso radial","w":"Mucho cristaloide enfría y diluye la coagulación. Con trauma de cráneo, cuidar PAS de 110 o más."},{"n":"Cefazolina","p":"Fractura expuesta con herida chica","x":"2 g IV cada 8 h, 3 dosis","w":"Preguntar alergia. Darla en la primera hora."},{"n":"Ceftriaxona","p":"Fractura expuesta grande o contaminada","x":"2 g IV cada 24 h","w":"Contaminación con tierra o heces: preguntar por cobertura para anaerobios."},{"n":"Ketamina","p":"Inducción para intubar","x":"1-2 mg/kg IV","w":"Bajar la dosis si está en choque. Solo con quien sepa manejar la vía aérea.","c":[1,2,0,"mg"]},{"n":"Rocuronio","p":"Relajante para intubar","x":"1.2 mg/kg IV, por peso ideal","w":"Dura mucho: tener plan si no se logra intubar.","c":[1.2,1.2,0,"mg","Escribe el peso ideal, no el real"]},{"n":"Morfina","p":"Dolor con presión estable","x":"2 a 4 mg IV lento; repetir cada 5-15 min","w":"No dar con presión baja o Glasgow bajo."},{"n":"Inmunoglobulina antitetánica","p":"Herida sucia y esquema incompleto o desconocido","x":"250 UI IM, más vacuna en otro sitio","w":"Con esquema completo solo se vacuna si pasaron 5 años o más."}],"t":["Sufre ___ (mecanismo) a las ___ h, a velocidad o altura de ___, con pérdida de conocimiento de ___ min. Traído por ___ a las ___ h. A su llegada TA ___/___, FC ___, SatO2 ___ %, Glasgow ___.","Politrauma por ___ con lesiones de ___. Choque hemorrágico grado ___. FAST ___.","A: ___. B: ___. C: ___. D: ___. E: ___. Sangre: ___ unidades. Imagen: ___. Interconsulta a Cirugía, Ortopedia y ___: ___ h."]},{"id":"torax","n":"Dolor en el pecho","b":"dolor torácico, infarto, angina, precordial, disección, pericarditis","g":["adulto","Corazón y pulmón"],"f":["aha-sca-2025","msd-dolor-toracico","msd-sca-farmacos","esc-aorta-2024","ficha-enoxaparina","ficha-morfina","pmc-nitratos","nom-004"],"a":[["car-dolor","Dolor torácico agudo"],["car-tep","Sospecha de embolia pulmonar"]],"c":[["heart","HEART"],["timi-sest","TIMI para SICA sin elevación del ST"],["killip","Killip-Kimball"],["wells-tep","Wells para tromboembolia pulmonar"],["perc","PERC (criterios para descartar TEP)"]],"r":[["Cualquier dolor torácico","ECG en 10 min o menos y mostrarlo de inmediato. Si no es claro y sigue el dolor, repetirlo."],["Elevación del ST","Código infarto: angioplastia en 120 min o menos, o fibrinólisis si no se alcanza."],["Dolor desgarrante a la espalda, pulsos o presión distintos entre brazos","Pensar en disección: angiotomografía. No dar anticoagulante."],["Hipoxia, taquicardia o pierna hinchada","Pensar en embolia pulmonar: Wells y angiotomografía."],["Hipotensión, yugulares llenas y ruidos apagados","Pensar en taponamiento: ecocardiograma a pie de cama."],["Dolor súbito, un pulmón sin ruidos e hipotensión","Neumotórax a tensión: descomprimir sin esperar la radiografía."]],"q":[["¿Es opresivo?","dolor opresivo"],["¿Se va al brazo, cuello o mandíbula?","irradiación a brazo, cuello o mandíbula"],["¿Aparece con el esfuerzo?","relación con el esfuerzo"],["¿Sudó o tuvo náusea?","diaforesis o náusea"],["¿Falta de aire?","disnea"],["¿Fue súbito, máximo desde el inicio?","inicio súbito de máxima intensidad"],["¿Aumenta al respirar o al acostarse?","aumento con la respiración o al acostarse"],["¿Se desmayó?","síncope"],["¿Hipertensión, diabetes, colesterol alto o tabaco?","factores de riesgo cardiovascular"],["¿Infarto, stent o cirugía cardiaca antes?","cardiopatía isquémica previa"],["¿Viaje largo, cirugía, cáncer o trombosis?","factores de riesgo de trombosis"],["¿Cocaína o anfetaminas?","uso de cocaína o anfetaminas"],["¿Usó sildenafil o tadalafil en los últimos 2 días?","uso reciente de sildenafil o tadalafil"]],"e":[["Diferencia de pulsos o de presión entre brazos","asimetría de pulsos o de presión entre brazos"],["Soplo nuevo","soplo nuevo"],["Frote pericárdico","frote pericárdico"],["Estertores","estertores"],["Yugulares ingurgitadas","ingurgitación yugular"],["Edema o dolor en una sola pierna","edema o dolor unilateral de pierna"],["Dolor que se reproduce al palpar","dolor reproducible a la palpación"]],"p":[["ECG de 12 derivaciones","En 10 min o menos. Con cambios inferiores, agregar derecha y posterior."],["Troponina","De alta sensibilidad: repetir a la 1-2 h. Convencional: a las 3-6 h."],["Radiografía de tórax","Neumotórax, neumonía, mediastino ancho."],["Biometría, creatinina, electrolitos y glucosa","Antes de anticoagulante y contraste."]],"s":[["Embolia pulmonar","Wells; dímero D si es improbable, angiotomografía si es probable."],["Disección","Angiotomografía de aorta."],["Pericarditis o taponamiento","Ecocardiograma y proteína C reactiva."],["Riesgo bajo","HEART de 0 a 3 con troponinas negativas: valorar alta con seguimiento."]],"d":[{"n":"Ácido acetilsalicílico","p":"Sospecha de infarto","x":"162-325 mg masticados, una vez","w":"No dar si hay sospecha de disección, sangrado activo o alergia."},{"n":"Nitroglicerina o isosorbida sublingual","p":"Dolor isquémico","x":"Nitroglicerina 0.4 mg cada 5 min, máximo 3 dosis","w":"No dar con PAS menor de 90, infarto del ventrículo derecho, ni sildenafil en 24 h o tadalafil en 48 h. La isosorbida tiene otra dosis: ver la presentación."},{"n":"Ticagrelor","p":"Infarto, según Hemodinamia","x":"180 mg VO de carga; luego 90 mg cada 12 h","w":"No dar con hemorragia intracraneal previa o sangrado activo. Después, el ácido acetilsalicílico no debe pasar de 100 mg al día."},{"n":"Clopidogrel","p":"Infarto, si no hay ticagrelor o habrá fibrinólisis","x":"300 mg VO de carga (600 mg si va a angioplastia); luego 75 mg al día","w":"Con fibrinólisis y más de 75 años: sin carga, 75 mg."},{"n":"Heparina no fraccionada","p":"Infarto confirmado","x":"Bolo de 60 UI/kg IV (máximo 4 000 UI) y luego 12 UI/kg/h (máximo 1 000 UI/h)","w":"Descartar disección y sangrado. Control con TTP.","c":[60,60,4000,"UI","Bolo"]},{"n":"Enoxaparina","p":"Infarto sin elevación del ST o embolia","x":"1 mg/kg SC cada 12 h","w":"Depuración menor de 30 mL/min: 1 mg/kg cada 24 h. No mezclar con heparina.","c":[1,1,0,"mg"]},{"n":"Morfina","p":"Dolor que no cede","x":"2 a 4 mg IV lento; repetir cada 5-15 min","w":"Puede bajar la presión y retrasar el efecto del antiagregante oral."}],"t":["Inicia hace ___ (hora: ___) con dolor torácico en ___, tipo ___, intensidad ___/10, irradiado a ___, duración ___, en ___ (reposo/esfuerzo). ECG a las ___ con ___.","Dolor torácico en estudio, HEART de ___ puntos, a descartar ___.","Monitor, ECG y troponinas seriadas, tratamiento según resultado. Interconsulta a Cardiología: ___."]},{"id":"disnea","n":"Falta de aire","b":"disnea, asma, EPOC, neumonía, edema pulmonar, insuficiencia cardiaca, embolia, ahogo","g":["adulto","Corazón y pulmón"],"f":["msd-disnea","msd-crisis-asma","gina-2026","msd-exac-epoc","bts-oxigeno","ficha-furosemida","aafp-nac-2020","ficha-enoxaparina","nom-004"],"a":[["neu-asma","Crisis asmática en el adulto"],["neu-nac","Neumonía adquirida en la comunidad"],["car-tep","Sospecha de embolia pulmonar"],["inf-sepsis","Sepsis y choque séptico"]],"c":[["curb-65","CURB-65"],["wells-tep","Wells para tromboembolia pulmonar"],["perc","PERC (criterios para descartar TEP)"],["pafi","PaO₂/FiO₂ (criterios de Berlín)"]],"r":[["Habla con palabras sueltas, usa músculos accesorios o está cianótico","Oxígeno, monitor y sala de choque."],["Somnolencia, confusión o tórax silente","Falla respiratoria inminente: preparar vía aérea y avisar a Terapia Intensiva."],["Un hemitórax sin ruidos con hipotensión","Neumotórax a tensión: descomprimir sin esperar la radiografía."],["Estridor o hinchazón de cara y lengua","Vía aérea alta: si es anafilaxia, adrenalina 0.5 mg IM en el muslo."],["Disnea súbita con dolor o síncope","Pensar en embolia pulmonar."],["PaCO2 normal o alta en una crisis asmática","Se está agotando: Terapia Intensiva."]],"q":[["¿Empezó de golpe?","inicio súbito"],["¿Se ahoga al acostarse o de noche?","ortopnea o disnea paroxística nocturna"],["¿Tos con flema?","tos con expectoración"],["¿Fiebre?","fiebre"],["¿Le silba el pecho?","sibilancias"],["¿Dolor en el pecho?","dolor torácico"],["¿Tosió sangre?","hemoptisis"],["¿Se le hincharon las piernas?","edema de miembros inferiores"],["¿Asma o EPOC?","antecedente de asma o EPOC"],["¿Intubado o en terapia por asma?","intubación o terapia intensiva previa por asma"],["¿Fuma o cocinó con leña?","tabaquismo o exposición a humo de leña"],["¿Cirugía, viaje largo, cáncer o trombosis?","factores de riesgo de trombosis"]],"e":[["Uso de músculos accesorios","uso de músculos accesorios"],["Sibilancias","sibilancias"],["Estertores en ambas bases","estertores bibasales"],["Estertores o matidez de un solo lado","estertores o matidez unilateral"],["Yugulares ingurgitadas","ingurgitación yugular"],["Edema de una sola pierna","edema unilateral de pierna"]],"p":[["Oximetría continua","Meta de 94-98 %; con EPOC o riesgo de retener CO2, 88-92 %."],["Radiografía de tórax","Neumonía, edema, neumotórax o derrame."],["ECG","Isquemia, arritmia o sobrecarga derecha."],["Gasometría","Si SpO2 menor de 92 %, somnolencia o EPOC."],["Biometría, química y electrolitos","Infección, función renal y potasio."]],"s":[["Falla cardiaca","BNP o NT-proBNP, troponina y ecocardiograma."],["Embolia pulmonar","Wells, dímero D o angiotomografía."],["Neumonía","CURB-65, cultivos si es grave, prueba de influenza y COVID-19."],["Asma","Flujo máximo (PEF) antes y después del broncodilatador."]],"d":[{"n":"Oxígeno","p":"SpO2 baja","x":"Titular a 94-98 %; en EPOC, 88-92 % con Venturi o puntas","w":"En la crisis asmática, 92-95 %. El exceso de oxígeno puede elevar el CO2 en EPOC."},{"n":"Salbutamol nebulizado","p":"Asma o EPOC","x":"2.5-5 mg cada 20 min, 3 dosis; luego cada 1-4 h","w":"Baja el potasio y da taquicardia."},{"n":"Ipratropio nebulizado","p":"Junto con salbutamol si es grave","x":"0.5 mg cada 20 min, 3 dosis","w":"En EPOC, después 0.25-0.5 mg cada 4-6 h. Cuidado con glaucoma y retención urinaria."},{"n":"Prednisona","p":"Asma o EPOC","x":"40-50 mg VO al día por 5 días (asma, 5-7)","w":"Darla en la primera hora. Vigilar glucosa."},{"n":"Hidrocortisona","p":"Asma, si no puede tomar","x":"200 mg IV al día, en dosis divididas","w":"Por vía oral funciona igual si la tolera."},{"n":"Sulfato de magnesio","p":"Asma grave que no mejora","x":"2 g IV en 20 min, dosis única","w":"Vigilar presión y reflejos; cuidado en falla renal."},{"n":"Furosemida","p":"Edema agudo pulmonar","x":"40 mg IV en 1-2 min; si no responde en 1 h, 80 mg","w":"Vigilar potasio y presión. Si ya la toma, suele necesitar más."},{"n":"Nitroglicerina IV","p":"Edema pulmonar con presión alta","x":"Iniciar 5 µg/min y subir cada 5 min","w":"No dar con PAS menor de 90 ni sildenafil o tadalafil reciente."},{"n":"Ceftriaxona + azitromicina","p":"Neumonía hospitalizada","x":"Ceftriaxona 1-2 g IV cada 24 h + azitromicina 500 mg al día","w":"La azitromicina alarga el QT. Preguntar alergia."},{"n":"Enoxaparina","p":"Embolia pulmonar estable","x":"1 mg/kg SC cada 12 h","w":"Depuración menor de 30 mL/min: cada 24 h. Con sospecha alta se inicia antes de la imagen.","c":[1,1,0,"mg"]}],"t":["Inicia hace ___ con disnea de ___ (reposo/pequeños/medianos esfuerzos), de inicio ___, SpO2 de ___ % al aire ambiente.","Insuficiencia respiratoria ___ (sí/no) por probable ___.","Oxígeno con meta de ___ %, monitor, tratamiento según causa y revaloración en ___ min. Interconsulta: ___."]},{"id":"presion","n":"Presión muy alta","b":"hipertensión, crisis hipertensiva, emergencia hipertensiva, urgencia hipertensiva, TA alta","g":["adulto","Corazón y pulmón"],"f":["pronam-has","aha-has-2025","aafp-ha-aguda-2026","aafp-ha-grave-2026","msd-emergencia-ha","ficha-labetalol","ficha-nicardipino","ficha-nitroprusiato","esc-aorta-2024","nom-004"],"a":[["car-crisis","Presión arterial muy alta"],["gin-hta","Hipertensión en el embarazo"],["nrl-evc","Evento vascular cerebral agudo"]],"c":[["pam","Presión arterial media"]],"r":[["Déficit focal, confusión, convulsión o visión borrosa","Emergencia: tomografía. No bajar la presión de golpe."],["Dolor torácico o edema pulmonar","ECG, troponina y tratamiento IV con monitor."],["Dolor desgarrante a la espalda","Disección: primero betabloqueador IV; meta de FC de 60 o menos y PAS menor de 120."],["Embarazo o posparto con 160/110 o más","Tratar en 30-60 min; si es preeclampsia, además sulfato de magnesio."],["Orina escasa o creatinina que sube","Daño renal agudo: hospitalizar."]],"q":[["¿Dolor de cabeza intenso?","cefalea intensa"],["¿Visión borrosa o doble?","alteraciones visuales"],["¿Debilidad, habla rara o confusión?","déficit neurológico o confusión"],["¿Dolor en el pecho o espalda?","dolor torácico o dorsal"],["¿Falta de aire?","disnea"],["¿Orina menos?","disminución de la orina"],["¿Dejó su medicamento?","suspensión del tratamiento"],["¿Cocaína, anfetaminas o descongestionantes?","uso de simpaticomiméticos"],["¿Está embarazada o en posparto?","embarazo o puerperio"]],"e":[["Déficit neurológico focal","déficit neurológico focal"],["Hemorragias o papiledema en fondo de ojo","hemorragias o papiledema en fondo de ojo"],["Estertores","estertores"],["Diferencia de presión entre brazos","diferencia de presión entre brazos"],["Edema","edema"]],"p":[["Repetir la toma","En ambos brazos, sentado, tras 5 min de reposo y con brazalete correcto."],["Buscar daño agudo","Sin síntomas ni datos en la exploración, no hacen falta estudios de urgencia de rutina."],["Creatinina, electrolitos y orina","Si se sospecha daño de órgano."],["ECG","Isquemia o hipertrofia."]],"s":[["Síntomas neurológicos","Tomografía simple de cráneo."],["Dolor torácico","Troponina, radiografía y angiotomografía si se sospecha disección."],["Edema pulmonar","Radiografía y BNP."]],"d":[{"n":"Sin daño de órgano: ajustar vía oral","p":"180/110 o más sin síntomas de alarma","x":"Reiniciar o ajustar su tratamiento de base; amlodipino 5-10 mg VO al día es una opción","w":"Bajar en días, no en minutos. No dar nifedipino sublingual ni fármacos IV: aumentan el daño."},{"n":"Labetalol","p":"Emergencia","x":"20 mg IV en 2 min; luego 20-80 mg cada 10 min. Máximo 300 mg","w":"No dar con asma, bloqueo AV, bradicardia o falla cardiaca aguda."},{"n":"Nicardipino","p":"Emergencia","x":"5 mg/h IV; subir 2.5 mg/h cada 5-15 min. Máximo 15 mg/h","w":"Precaución con estenosis aórtica grave."},{"n":"Nitroprusiato","p":"Emergencia, si no hay otra opción","x":"0.3 µg/kg/min IV y titular. Máximo 10 µg/kg/min por no más de 10 min","w":"Solo con monitor continuo. Riesgo de cianuro. Evitar en embarazo, falla renal o presión intracraneal alta."},{"n":"Meta de descenso","p":"Emergencia","x":"Bajar la presión media 20-25 % en la primera hora","w":"Excepciones: disección, evento vascular cerebral y embarazo. Ver el algoritmo."}],"t":["Acude por presión arterial de ___/___ mmHg, detectada hace ___, con síntomas ___. Tratamiento habitual: ___; última dosis: ___.","___ (hipertensión grave sin daño agudo / emergencia hipertensiva con daño en ___).","Repetir toma, buscar daño de órgano, ___ (ajuste oral / tratamiento IV con meta de ___ mmHg en ___ h) y seguimiento en ___."]},{"id":"palpitaciones","n":"Palpitaciones o taquicardia","b":"palpitaciones, taquicardia, latidos rápidos, corazón acelerado, fibrilación auricular, arritmia, taquiarritmia","g":["adulto","Corazón y pulmón"],"f":["aha-taqui-2025","aha-acls-2025","esc-fa-2024","esc-tsv-2019","pmc-control-fa","nom-004"],"a":[["car-taqui","Taquicardia con pulso"]],"c":[["cha2ds2-vasc","CHA₂DS₂-VASc"],["has-bled","HAS-BLED"],["qtc","QTc (corrección del intervalo QT)"]],"r":[["Presión baja, confusión, dolor de pecho o falta de aire con la taquicardia","Inestable: cardioversión sincronizada ya. Energía de 100 J en QRS estrecho regular y de 200 J en fibrilación o aleteo."],["QRS ancho y regular con pulso, FC de más de 150","Sospechar taquicardia ventricular: no verapamilo. Amiodarona si está estable."],["Ritmo irregular sin ondas P","Fibrilación auricular: no adenosina; controlar la frecuencia y valorar anticoagulación."],["QT largo o pausas con palpitaciones y desmayo","Riesgo de torsión de punta: no dar fármacos que alarguen el QT y consultar con experto."],["FEVI de 40 % o menos con taquicardia","No diltiazem ni verapamilo. Consulta con Cardiología."],["Pulso que desaparece o no hay pulso","Paro cardiaco: ir al algoritmo de paro."]],"q":[["¿Empezó de golpe?","inicio súbito"],["¿Dura más de un día?","duración de más de un día"],["¿Se siente mareo o desmayo?","mareo o desmayo"],["¿Tiene dolor de pecho o falta de aire?","dolor torácico o disnea"],["¿Consume cafeína, alcohol, cocaína o anfetaminas?","consumo de cafeína, alcohol, cocaína o anfetaminas"],["¿Tiene problemas de tiroides?","enfermedad de tiroides"],["¿Tiene fiebre, sudoración o pérdida de peso?","fiebre, sudoración o pérdida de peso"],["¿Tiene insuficiencia cardiaca o infarto antes?","cardiopatía previa"],["¿Toma digoxina, amiodarona u otro antiarrítmico?","uso de antiarrítmicos o digoxina"],["¿Ya tuvo episodios parecidos?","episodios previos de palpitaciones"],["¿Toma anticoagulante o tiene sangrado?","anticoagulación o sangrado reciente"],["¿Hay muerte súbita en la familia?","antecedente familiar de muerte súbita"]],"e":[["Pulso irregular","pulso irregular"],["Presión arterial baja","presión arterial baja"],["Estertores","estertores"],["Soplo cardiaco","soplo cardiaco"],["Tiroides aumentada o con nódulos","tiroides aumentada o con nódulos"],["Temblor o sudoración excesiva","temblor o sudoración excesiva"]],"p":[["ECG de 12 derivaciones","Ritmo, QRS, QTc e isquemia. Es el estudio que decide."],["Electrolitos, potasio, magnesio y calcio","Causas que alargan el QT o provocan arritmia."],["Biometría, química, TSH y tiroxina libre","Anemia, infección y tiroides."],["Troponina","Si hay dolor torácico o cardiopatía."],["Ecocardiograma","Función del ventrículo y de las válvulas."]],"s":[["Fibrilación auricular","Anticoagulación según CHA2DS2-VASc y HAS-BLED; ecocardiograma."],["Taquicardia supraventricular","ECG; maniobras vagales y adenosina si es QRS estrecho regular."],["Taquicardia ventricular","ECG; amiodarona si es estable y consulta a experto."],["Tirotoxicosis","TSH y tiroxina libre."]],"d":[{"n":"Adenosina","p":"Taquicardia supraventricular de QRS estrecho regular","x":"6 mg IV rápido; si no cede, 12 mg","w":"No en fibrilación auricular, ritmo irregular, preexcitación ni asma."},{"n":"Diltiazem","p":"Controlar la frecuencia en fibrilación auricular estable","x":"0.25 mg/kg IV en 2 min; puede repetirse con 0.35 mg/kg. Luego 5-15 mg/h","w":"No dar con fracción de expulsión baja, preexcitación, presión baja ni junto con betabloqueador IV.","c":[0.25,0.25,0,"mg","Primera dosis"]},{"n":"Metoprolol","p":"Controlar la frecuencia en fibrilación auricular estable","x":"2.5-5 mg IV en 2 min, hasta 3 dosis","w":"No dar con asma, bloqueo AV, presión baja, preexcitación o falla cardiaca descompensada."},{"n":"Amiodarona","p":"Taquicardia ventricular monomórfica estable o QRS ancho con pulso","x":"150 mg IV en 10 min","w":"Tener el desfibrilador al lado y consultar con experto. Alarga el QT."},{"n":"Procainamida","p":"Taquicardia ventricular de QRS ancho estable, si no hay amiodarona","x":"20-50 mg/min IV; máximo 17 mg/kg","w":"No si hay QT largo ni insuficiencia cardiaca."}],"t":["Inicia hace ___ con palpitaciones de ___ (regulares/irregulares), FC de ___/min, PA de ___/___ mmHg. Síntomas: ___.","Taquicardia de QRS ___ (estrecho/ancho), ___ (estable/inestable), probable ___.","Tratamiento según estabilidad y ECG, control de frecuencia o ritmo, anticoagulación según CHA2DS2-VASc: ___. Interconsulta a Cardiología: ___."]},{"id":"sincope","n":"Desmayo","b":"desmayo, síncope, pérdida de conciencia, se cayó, perdió el conocimiento, mareo con caída, pulso lento, lipotimia","g":["adulto","Corazón y pulmón"],"f":["esc-av-2022","esc-marcapasos-2021","msd-hipoglucemia","msf-colera","aha-bradi-2025","nom-004"],"a":[],"c":[["qtc","QTc (corrección del intervalo QT)"],["glasgow","Escala de coma de Glasgow"]],"r":[["Desmayo con dolor de pecho o falta de aire","ECG en 10 min o menos. Pensar en infarto, embolia o arritmia."],["Pulso lento con mareo o desmayo","Bradicardia sintomática: atropina y marcapasos transcutáneo si no responde."],["Desmayo al esfuerzo, sin aviso o con antecedente de muerte súbita","Riesgo alto: ECG, ecocardiograma y valoración por Cardiología antes de dar de alta."],["Desmayo con glucosa menor de 60 mg/dL","Hipoglucemia: dextrosa al 50 % y repetir la glucosa."],["Desmayo con cefalea súbita, debilidad o habla rara","Pensar en evento vascular cerebral: tomografía de cráneo."],["Desmayo con sangre en el vómito, heces o vagina","Hemorragia: dos vías gruesas y cruce de sangre."]],"q":[["¿Se desmayó al ponerse de pie?","desmayo al ponerse de pie"],["¿Fue durante un esfuerzo o al hacer fuerza?","desmayo con esfuerzo"],["¿Sintió palpitaciones antes?","palpitaciones previas"],["¿Tuvo dolor de pecho antes?","dolor torácico previo"],["¿Sintió náusea, sudor o vista borrosa antes?","prodromo vagal"],["¿Hubo movimientos o mordedura de lengua?","movimientos o mordedura de lengua"],["¿Usa insulina o sulfonilureas?","uso de insulina o sulfonilureas"],["¿Toma medicamentos para la presión, el corazón o el ánimo?","medicamentos que bajan la presión o el ritmo"],["¿Tiene cardiopatía, arritmia o marcapasos?","cardiopatía, arritmia o marcapasos"],["¿Tuvo sangrado, vómito o diarrea?","sangrado, vómito o diarrea"],["¿Algún familiar murió joven de repente?","antecedente familiar de muerte súbita"],["¿Tuvo cefalea o debilidad después del desmayo?","cefalea o debilidad después del desmayo"]],"e":[["Pulso lento","pulso lento"],["Soplo cardiaco","soplo cardiaco"],["Caída de la presión al ponerse de pie","caída de la presión al ponerse de pie"],["Palidez de piel y mucosas","palidez de piel y mucosas"],["Déficit neurológico focal","déficit neurológico focal"],["Ingurgitación yugular","ingurgitación yugular"]],"p":[["ECG de 12 derivaciones","Bradicardia, bloqueos, pausas, QT e isquemia."],["Glucosa capilar","Hipoglucemia como causa."],["Biometría, química y electrolitos","Anemia, potasio y creatinina."],["Troponina","Si hay dolor torácico o cardiopatía."],["Monitor de ritmo","Pausas o arritmias. Si no se capta, monitor ambulatorio."]],"s":[["Síncope ortostático","Presión de pie y volumen; hidratación."],["Síncope arrítmico","ECG, monitor y consulta con Cardiología."],["Síncope cardiogénico","Ecocardiograma y troponina."],["Reflejo vasovagal","Diagnóstico clínico; sin estudios de urgencia si no hay alarmas."]],"d":[{"n":"Atropina","p":"Pulso lento con desmayo, presión baja o confusión","x":"1 mg IV; repetir cada 3-5 min. Máximo 3 mg","w":"Si no responde: marcapasos transcutáneo, dopamina o adrenalina. Sirve poco en bloqueo AV de tercer grado con QRS ancho."},{"n":"Dopamina en infusión","p":"Bradicardia que no responde a atropina","x":"5-20 µg/kg/min IV y titular","w":"Solo con monitor, mientras llega el marcapasos."},{"n":"Adrenalina en infusión","p":"Bradicardia que no responde a atropina","x":"2-10 µg/min IV y titular","w":"Solo con monitor. No es la dosis de paro."},{"n":"Dextrosa al 50 %","p":"Desmayo con glucosa menor de 60 mg/dL","x":"50 mL IV (25 g)","w":"Repetir la glucosa a los 15 min y seguir con dextrosa al 5-10 %. Con sulfonilurea, vigilar 24 h."},{"n":"Ringer lactato","p":"Desmayo con deshidratación grave o presión baja","x":"Bolos de 500 mL IV y revalorar después de cada uno","w":"Con falla cardiaca o renal, bolos de 250 mL. Con deshidratación grave ver el motivo de diarrea."}],"t":["Pérdida de conciencia de ___ min, ___ (de pie, con esfuerzo o sin aviso), recuperación ___. Glucosa ___ mg/dL, FC ___.","Síncope ___ (vasovagal, ortostático, arrítmico o cardiogénico), riesgo ___.","ECG y monitor, ___, hidratación o tratamiento de la causa. Alta solo con valoración de riesgo. Interconsulta a Cardiología: ___."]},{"id":"pierna","n":"Pierna hinchada o dolorosa","b":"pierna hinchada, pantorrilla dolorosa, trombosis, TVP, celulitis, pierna fría, isquemia, síndrome compartimental, dolor de pierna","g":["adulto","Corazón y pulmón"],"f":["msd-compartimental","ficha-enoxaparina","ficha-morfina","esc-tep-2019","aha-tep-2026","ficha-paracetamol","msd-tvp-farmacos","nom-004"],"a":[["car-tep","Sospecha de embolia pulmonar"]],"c":[["wells-tvp","Wells para trombosis venosa profunda"],["wells-tep","Wells para tromboembolia pulmonar"]],"r":[["Pierna fría, pálida, sin pulso o con adormecimiento","Isquemia aguda: avisar a Cirugía vascular de urgencia."],["Dolor que aumenta al estirar los dedos, piel tensa o brillante","Síndrome compartimental: medir la presión y avisar a Ortopedia o Cirugía de urgencia."],["Pierna hinchada con falta de aire o dolor de pecho","Pensar en embolia pulmonar: Wells y angiotomografía."],["Enrojecimiento que avanza con fiebre o ampollas","Celulitis complicada o fascitis necrosante: Cirugía si el dolor es desproporcionado."],["Sangrado o hematoma que crece en el muslo o la ingle","Hemorragia en expansión: presión directa y avisar a Cirugía."],["Crepitación o piel oscura con dolor desproporcionado","Fascitis necrosante: Cirugía urgente, sin esperar estudios."]],"q":[["¿Empezó de golpe?","inicio súbito"],["¿Hizo un viaje largo, tuvo cirugía o inmovilidad reciente?","viaje, cirugía o inmovilidad reciente"],["¿Tiene cáncer o toma anticonceptivos hormonales?","cáncer o anticonceptivos hormonales"],["¿Tuvo trombosis antes?","trombosis previa"],["¿Hubo golpe, caída o fractura en la pierna?","trauma reciente en la pierna"],["¿Tiene fiebre o la pierna roja y caliente?","fiebre o pierna roja y caliente"],["¿Tuvo dolor de pecho o falta de aire?","dolor torácico o disnea"],["¿Tiene diabetes o heridas que no cierran?","diabetes o heridas que no cierran"],["¿Tiene enfermedad arterial o cardiaca?","enfermedad arterial o cardiaca"],["¿Toma anticoagulante o tiene sangrado?","anticoagulación o sangrado reciente"],["¿Hay dolor que no cede con analgésicos?","dolor que no cede con analgésicos"],["¿Tiene orina oscura o dolor muscular intenso?","orina oscura o dolor muscular intenso"]],"e":[["Edema de una pierna","edema de una pierna"],["Pulsos pedio o tibial","pulsos pedio o tibial"],["Pierna fría o pálida","pierna fría o pálida"],["Dolor a la palpación de la pantorrilla","dolor a la palpación de la pantorrilla"],["Piel tensa y brillante","piel tensa y brillante"],["Parestesias o pérdida de fuerza","parestesias o pérdida de fuerza"],["Cambio de color en la pierna","cambio de color en la pierna"]],"p":[["Ultrasonido venoso de la pierna","Confirma o descarta trombosis venosa profunda."],["Dímero D","Si Wells es bajo, un resultado negativo descarta trombosis o embolia."],["Biometría, creatinina y electrolitos","Antes de anticoagulante y para la función renal."],["CPK","Lesión muscular o síndrome compartimental."],["Medición de presión compartimental","Si se sospecha síndrome compartimental."]],"s":[["Trombosis venosa profunda","Wells y ultrasonido; anticoagular si no hay contraindicación."],["Embolia pulmonar","Wells, dímero D o angiotomografía."],["Isquemia aguda","Doppler y Cirugía vascular de urgencia."],["Síndrome compartimental","Presión intracompartimental y Ortopedia."]],"d":[{"n":"Enoxaparina","p":"Trombosis venosa profunda o embolia pulmonar confirmadas o muy probables","x":"1 mg/kg SC cada 12 h","w":"Con sangrado activo, no dar. Depuración menor de 30 mL/min: 1 mg/kg cada 24 h.","c":[1,1,0,"mg"]},{"n":"Apixabán","p":"Trombosis venosa confirmada, paciente estable","x":"10 mg VO cada 12 h por 7 días; luego 5 mg cada 12 h","w":"No dar con sangrado activo, embarazo, síndrome antifosfolípido ni depuración menor de 30 mL/min."},{"n":"Rivaroxabán","p":"Alternativa a apixabán","x":"15 mg VO cada 12 h con alimento por 21 días; luego 20 mg al día","w":"Mismas precauciones que apixabán."},{"n":"Morfina","p":"Dolor que no cede","x":"2 a 4 mg IV lento; repetir cada 5-15 min","w":"Puede bajar la presión y deprimir la respiración."},{"n":"Paracetamol","p":"Dolor de la pierna","x":"1 g IV en 15 min cada 6 h. Máximo 4 g al día","w":"Con daño hepático, máximo 3 g; en falla hepática grave, no dar."}],"t":["Inicia hace ___ con dolor, edema o palidez de la pierna ___ (derecha/izquierda), de inicio ___, con ___. Factores de riesgo: ___.","Pierna dolorosa a descartar ___ (TVP, TEP, isquemia aguda, síndrome compartimental o celulitis). Wells de TVP de ___ puntos.","Ultrasonido, anticoagulación según Wells, control del dolor y revaloración en ___ h. Interconsulta a ___: ___."]},{"id":"hemoptisis","n":"Tos con sangre","b":"tos con sangre, hemoptisis, esputo con sangre, escupe sangre, tos hemoptoica","g":["adulto","Corazón y pulmón"],"f":["esc-tep-2019","aafp-nac-2020","bts-oxigeno","msd-neumotorax","pmc-hemoptisis","nom-004"],"a":[["car-tep","Sospecha de embolia pulmonar"],["neu-nac","Neumonía adquirida en la comunidad"]],"c":[["wells-tep","Wells para tromboembolia pulmonar"],["perc","PERC (criterios para descartar TEP)"],["curb-65","CURB-65"]],"r":[["Sangre en gran cantidad o que no para","Hemoptisis masiva: vía aérea protegida, posición de lado y avisar a Terapia Intensiva."],["Sangre que ahoga o impide respirar","Proteger la vía aérea ya y avisar a Terapia Intensiva."],["Hipoxia, taquicardia o presión baja","Pensar en embolia pulmonar o sangrado masivo: oxígeno, monitor y Wells."],["Dolor de pecho súbito con falta de aire","Pensar en embolia pulmonar: angiotomografía si la probabilidad es alta."],["Un pulmón sin ruidos, presión baja y distensión de yugulares","Neumotórax a tensión: descomprimir sin esperar la radiografía."],["Vómito con sangre roja o café","Es sangrado digestivo, no pulmonar: abrir el motivo «Sangrado digestivo»."]],"q":[["¿La sangre sale con la tos?","sangre expulsada con la tos"],["¿La sangre es roja, brillante y espumosa?","sangre roja, brillante y espumosa"],["¿Tiene fiebre o flema con mal olor?","fiebre o esputo purulento"],["¿Fuma o consume cocaína?","tabaquismo o cocaína"],["¿Tiene tuberculosis o contacto con alguien con tuberculosis?","tuberculosis o contacto con tuberculosis"],["¿Tiene cáncer o ha perdido peso sin razón?","cáncer o pérdida de peso"],["¿Toma anticoagulante o tiene sangrado?","anticoagulación o sangrado"],["¿Se le hinchó una pierna o hizo un viaje largo?","pierna hinchada o viaje largo"],["¿Tuvo cirugía o inmovilidad reciente?","cirugía o inmovilidad reciente"],["¿Tiene falta de aire o dolor de pecho?","disnea o dolor torácico"],["¿Tiene insuficiencia cardiaca o válvula enferma?","enfermedad cardiaca"],["¿Ya había tenido sangre al toser?","hemoptisis previa"]],"e":[["Estertores localizados","estertores localizados"],["Matidez en un lado del tórax","matidez en un lado del tórax"],["Soplo cardiaco","soplo cardiaco"],["Estridor o ruido al respirar","estridor o ruido al respirar"],["Edema de una pierna","edema de una pierna"],["Saturación de oxígeno baja","saturación de oxígeno baja"],["Ingurgitación yugular","ingurgitación yugular"]],"p":[["Radiografía de tórax","Masas, infiltrados, neumotórax o derrame."],["Angiotomografía de tórax","Sangrado, embolia, bronquiectasias o tumor."],["Biometría, coagulación y plaquetas","Anemia, sangrado y tiempos de coagulación."],["Gasometría","Oxigenación y CO2."],["Oximetría continua","Saturación de oxígeno."]],"s":[["Neumonía","CURB-65, cultivo y antibiótico."],["Tuberculosis","Baciloscopía y PCR; aislamiento respiratorio."],["Embolia pulmonar","Wells, dímero D o angiotomografía."],["Neoplasia","Angiotomografía y broncoscopía."],["Bronquiectasias","Tomografía de tórax."]],"d":[{"n":"Oxígeno","p":"Hipoxia","x":"Titular a 94-98 %; en EPOC, 88-92 % con Venturi o puntas","w":"El exceso de oxígeno puede elevar el CO2 en EPOC."},{"n":"Ácido tranexámico nebulizado","p":"Sangrado que no pone en riesgo la vida","x":"500 mg nebulizados, 1 a 3 veces al día","w":"Sale de una revisión, no de una guía: decidir con el adscrito. Puede dar broncoespasmo. En sangrado masivo lo primero es la vía aérea y la embolización o broncoscopia."},{"n":"Ceftriaxona + azitromicina","p":"Neumonía como causa","x":"Ceftriaxona 1-2 g IV cada 24 h + azitromicina 500 mg al día","w":"La azitromicina alarga el QT. Preguntar alergia. Tomar baciloscopía antes si se sospecha tuberculosis."},{"n":"Suspender anticoagulante o antiagregante","p":"Sangrado activo","x":"Suspenderlo y anotar la hora de la última dosis","w":"Revertir solo si el sangrado pone en riesgo la vida, con el adscrito."}],"t":["Inicia hace ___ con tos y sangre en cantidad ___ (poca, moderada o abundante), de color ___, con ___. Fuma: ___.","Hemoptisis ___ (masiva o no masiva) por probable ___.","Oxígeno con meta de ___ %, vía aérea según el sangrado, estudios de imagen y ___. Interconsulta a Neumología: ___."]},{"id":"cefalea","n":"Dolor de cabeza","b":"cefalea, migraña, hemorragia subaracnoidea, meningitis, jaqueca","g":["adulto","Neurología"],"f":["snnoop10","aafp-ottawa-2018","msd-migrana","msd-hsa","msd-meningitis","msd-acg","umich-meningitis","ficha-sumatriptan","ficha-nimodipino","ficha-ketorolaco","ficha-metoclopramida","pmc-migrana-urg","nom-004"],"a":[["inf-meningitis","Sospecha de meningitis bacteriana"],["nrl-evc","Evento vascular cerebral agudo"],["car-crisis","Presión arterial muy alta"]],"c":[["glasgow","Escala de coma de Glasgow"]],"r":[["La peor de su vida o máxima en segundos","Hemorragia subaracnoidea: tomografía simple ya; punción o angiotomografía si es negativa y pasaron más de 6 h."],["Fiebre con rigidez de nuca o confusión","Meningitis: hemocultivos, dexametasona y antibiótico sin esperar la tomografía."],["Déficit focal, convulsión o somnolencia","Tomografía urgente."],["50 años o más con dolor en la sien o visión alterada","Arteritis de células gigantes: esteroide de inmediato, antes de la biopsia."],["Embarazo o posparto","Pensar en preeclampsia y trombosis venosa cerebral."],["Ojo rojo, dolor ocular y visión borrosa","Glaucoma agudo: Oftalmología urgente."],["Anticoagulante o golpe reciente","Tomografía simple."]],"q":[["¿Empezó de golpe, máximo en menos de 1 min?","inicio súbito en trueno"],["¿Es la peor de su vida?","intensidad mayor a cualquier cefalea previa"],["¿Fiebre?","fiebre"],["¿Cuello rígido o doloroso?","dolor o rigidez de cuello"],["¿Debilidad, visión doble o habla rara?","síntomas neurológicos focales"],["¿Se desmayó o convulsionó?","síncope o convulsión"],["¿Cambió su patrón o es nueva después de los 50?","cefalea nueva o cambio de patrón"],["¿Empeora al acostarse, toser o hacer esfuerzo?","aumento al acostarse, toser o con el esfuerzo"],["¿Náusea, o le molestan la luz y el ruido?","náusea, fotofobia o fonofobia"],["¿Golpe en la cabeza?","traumatismo craneal reciente"],["¿Cáncer, VIH o inmunosupresión?","cáncer o inmunosupresión"],["¿Toma analgésicos casi diario?","uso frecuente de analgésicos"]],"e":[["Rigidez de nuca","rigidez de nuca"],["Déficit focal","déficit focal"],["Papiledema","papiledema"],["Arteria temporal dolorosa o sin pulso","arteria temporal dolorosa o sin pulso"],["Pupilas desiguales u ojo rojo","anisocoria u ojo rojo"],["Petequias o púrpura","petequias o púrpura"]],"p":[["Exploración neurológica y fondo de ojo","Sin alarma y con exploración normal, no se necesita imagen."],["Presión arterial y temperatura","Emergencia hipertensiva e infección."],["Glucosa capilar","Si hay confusión."],["Prueba de embarazo","Mujer en edad fértil: cambia el tratamiento."]],"s":[["Cefalea en trueno","Tomografía simple. Hecha en las primeras 6 h y bien leída, prácticamente descarta."],["Meningitis","Hemocultivos y punción lumbar; tomografía antes si hay déficit focal, papiledema, convulsión, inmunosupresión o conciencia alterada."],["Arteritis","Velocidad de sedimentación y proteína C reactiva."],["Trombosis venosa","Venografía por tomografía o resonancia."]],"d":[{"n":"Metoclopramida","p":"Migraña y náusea","x":"10 mg IV lento, en 15 min","w":"Puede dar inquietud o distonía. No dar en epilepsia, oclusión ni feocromocitoma."},{"n":"Ketorolaco","p":"Migraña","x":"30 mg IV, una dosis","w":"15 mg con 65 años o más, menos de 50 kg o daño renal. No dar si se sospecha hemorragia, ni con úlcera, anticoagulante, falla renal o embarazo."},{"n":"Sumatriptán","p":"Migraña sin riesgo vascular","x":"6 mg SC; se puede repetir a la hora. Máximo 12 mg al día","w":"No dar con cardiopatía isquémica, evento cerebral previo, hipertensión sin control, migraña hemipléjica, IMAO ni ergotamina en 24 h."},{"n":"Dexametasona","p":"Sospecha de meningitis","x":"10 mg IV cada 6 h por 4 días","w":"Antes o junto con la primera dosis de antibiótico."},{"n":"Ceftriaxona","p":"Sospecha de meningitis","x":"2 g IV cada 12 h","w":"No retrasarla por la tomografía ni la punción."},{"n":"Vancomicina","p":"Meningitis, junto con ceftriaxona","x":"15-20 mg/kg IV cada 8-12 h","w":"Pasar lento, no más de 1 g por hora. Ajustar por función renal y niveles.","c":[15,20,0,"mg"]},{"n":"Ampicilina","p":"Meningitis con más de 50 años, embarazo o inmunosupresión","x":"2 g IV cada 4 h","w":"Cubre Listeria. Preguntar alergia."},{"n":"Nimodipino","p":"Hemorragia subaracnoidea confirmada","x":"60 mg VO cada 4 h por 21 días","w":"La presentación oral nunca se pasa por la vena. Vigilar presión; en cirrosis, 30 mg cada 4 h."},{"n":"Prednisona","p":"Arteritis de células gigantes","x":"40-60 mg VO al día","w":"Con síntomas visuales: metilprednisolona 500-1 000 mg IV al día, 3-5 días."}],"t":["Inicia hace ___ con cefalea en ___, de inicio ___ (súbito/gradual), tipo ___, intensidad ___/10, duración ___, con ___.","Cefalea ___ (primaria, probable ___ / secundaria, a descartar ___).","Analgesia, exploración neurológica seriada, imagen o punción si hay datos de alarma y revaloración en ___ h."]},{"id":"evc","n":"Debilidad o habla rara de golpe","b":"EVC, ictus, embolia, infarto cerebral, derrame, parálisis facial, hemiparesia, ACV","g":["adulto","Neurología"],"f":["aha-evc-2026","evtoday-evc-2026","guia-evc-uic","pmc-pa-evc","gpc-evc","aafp-aas-evc","nom-004"],"a":[["nrl-evc","Evento vascular cerebral agudo"]],"c":[["nihss","Escala de EVC de los NIH (NIHSS)"],["abcd2","ABCD²"],["glasgow","Escala de coma de Glasgow"]],"r":[["Déficit súbito, visto bien hace 24 h o menos, o sin hora conocida","Código ictus: tomografía simple en 20-25 min. Trombólisis hasta 4.5 h; trombectomía, hasta 24 h en casos elegidos."],["Glucosa menor de 60 mg/dL","Corregirla: imita un infarto cerebral."],["Glasgow de 8 o menos, o vómito con somnolencia","Asegurar la vía aérea."],["Cefalea intensa, vómito o anticoagulante","Pensar en hemorragia: revertir anticoagulante si se confirma."],["Mejoró por completo","Sigue siendo urgente: isquemia transitoria con riesgo alto en las primeras 48 h."]],"q":[["¿Empezó hace menos de 4.5 h?","inicio hace menos de 4.5 h"],["¿Debilidad de un lado?","debilidad de un lado del cuerpo"],["¿Habla mal o no entiende?","alteración del lenguaje"],["¿Se le fue la cara de lado?","desviación de la cara"],["¿Perdió la vista o ve doble?","alteración visual"],["¿Vértigo o no puede caminar?","vértigo o inestabilidad para caminar"],["¿Convulsionó al inicio?","convulsión al inicio"],["¿Toma anticoagulante? ¿Última dosis?","uso de anticoagulantes"],["¿Cirugía, golpe en la cabeza o sangrado reciente?","cirugía, traumatismo craneal o sangrado reciente"],["¿Fibrilación auricular?","fibrilación auricular conocida"],["¿Antes era independiente?","independencia funcional previa"]],"e":[["Asimetría facial","asimetría facial"],["Caída de un brazo o una pierna","caída de extremidad del mismo lado"],["Afasia o disartria","afasia o disartria"],["Mirada desviada","desviación de la mirada"],["Pérdida de campo visual","pérdida de campo visual"],["Ataxia","ataxia"]],"p":[["Glucosa capilar","Es el único laboratorio que debe esperarse antes de trombolizar."],["Tomografía simple de cráneo","Descarta hemorragia."],["NIHSS y peso","Gravedad y dosis."],["Biometría, plaquetas, INR y TTP","No retrasan la trombólisis, salvo anticoagulante o sospecha de coagulopatía."],["ECG","Fibrilación auricular o infarto."]],"s":[["Gran vaso (NIHSS de 6 o más)","Angiotomografía de cuello y cráneo para trombectomía."],["Hora desconocida o más de 4.5 h","Perfusión o resonancia para seleccionar."],["Isquemia transitoria","Resonancia, carótidas y ritmo cardiaco en 24 h."]],"d":[{"n":"Tenecteplasa","p":"Infarto con déficit incapacitante, 4.5 h o menos","x":"0.25 mg/kg IV en un solo bolo. Máximo 25 mg","w":"No dar con hemorragia en la tomografía, sangrado activo, plaquetas menores de 100 000, INR mayor de 1.7, ni cirugía de cráneo o trauma craneal grave recientes. Con anticoagulante directo, decidir con Neurología. Presión menor de 185/110 antes.","c":[0.25,0.25,25,"mg"]},{"n":"Alteplasa","p":"Alternativa a tenecteplasa","x":"0.9 mg/kg IV: 10 % en bolo de 1 min y el resto en 60 min. Máximo 90 mg","w":"Suspender y repetir tomografía si hay cefalea intensa, vómito o deterioro.","c":[0.9,0.9,90,"mg","Dosis total"]},{"n":"Labetalol","p":"Presión de más de 185/110 antes de trombolizar","x":"10-20 mg IV en 1-2 min; se puede repetir una vez","w":"Después de trombolizar: menos de 180/105 por 24 h. No dar con asma o bradicardia."},{"n":"Nicardipino","p":"Alternativa a labetalol","x":"5 mg/h IV; subir 2.5 mg/h cada 5-15 min. Máximo 15 mg/h","w":"Sin trombólisis ni trombectomía, no se trata si es de 220/120 o menos."},{"n":"Ácido acetilsalicílico","p":"Infarto cerebral sin trombólisis","x":"160-325 mg al día, en las primeras 24-48 h","w":"Solo tras descartar hemorragia y probar la deglución. Si hubo trombólisis, esperar 24 h. Con NIHSS de 3 o menos se agrega clopidogrel por 21 días."},{"n":"Dextrosa al 50 %","p":"Glucosa menor de 60 mg/dL","x":"50 mL IV","w":"Repetir glucosa capilar a los 15 min."}],"t":["Visto bien por última vez a las ___ del ___. Inicia con ___. Llegada a las ___; tomografía a las ___.","Evento vascular cerebral ___ (isquémico/hemorrágico/transitorio), NIHSS de ___ puntos, territorio ___.","Código ictus, control de presión con meta de ___, ___ (trombólisis/trombectomía/antiagregante), ayuno hasta valorar deglución e interconsulta a Neurología."]},{"id":"alerta","n":"Somnoliento o confundido","b":"alteración del estado de alerta, coma, delirium, intoxicación, inconsciente, estupor, confusión, hipoglucemia","g":["adulto","Neurología"],"f":["msd-coma","msd-delirium","msd-hipoglucemia","ficha-naloxona","ficha-flumazenil","msd-wernicke","nom-004"],"a":[["nrl-evc","Evento vascular cerebral agudo"],["nrl-ee","Estado epiléptico"],["inf-sepsis","Sepsis y choque séptico"],["end-cad","Crisis hiperglucémica"],["urg-tce","Trauma de cráneo en el adulto"]],"c":[["glasgow","Escala de coma de Glasgow"],["osmolaridad","Osmolaridad sérica calculada"],["sodio-corregido","Sodio corregido por hiperglucemia"]],"r":[["Todo paciente con alerta alterada","Glucosa capilar ya. Vía aérea, respiración y circulación antes de buscar la causa."],["Glasgow de 8 o menos, o no protege la vía aérea","Preparar intubación."],["Pupila fija, postura anormal o respiración irregular","Herniación: cabecera a 30°, manitol o salina hipertónica y tomografía."],["Fiebre o rigidez de nuca","Meningitis o sepsis: antibiótico sin demora."],["Pupilas pequeñas y FR menor de 12","Opioides: ventilar y dar naloxona."],["Golpe, anticoagulante o déficit focal","Tomografía simple."]],"q":[["¿Empezó de golpe?","inicio súbito"],["¿Cambia a lo largo del día?","curso fluctuante"],["¿Fiebre?","fiebre"],["¿Dolor de cabeza antes?","cefalea previa"],["¿Convulsionó?","convulsión"],["¿Golpe en la cabeza?","traumatismo craneal"],["¿Alcohol o drogas?","consumo de alcohol o drogas"],["¿Medicamento nuevo, sedantes u opioides?","uso de sedantes, opioides o medicamento nuevo"],["¿Diabetes? ¿Insulina o pastillas?","diabetes en tratamiento"],["¿Enfermedad del hígado o riñón?","enfermedad hepática o renal"],["¿Ideas de hacerse daño?","ideación suicida o ingesta intencional"]],"e":[["Pupilas anormales","pupilas anormales"],["Déficit focal","déficit focal"],["Rigidez de nuca","rigidez de nuca"],["Falla la atención (meses del año al revés)","inatención"],["Asterixis o ictericia","asterixis o ictericia"],["Golpes o mordedura de lengua","huellas de trauma o mordedura de lengua"]],"p":[["Glucosa capilar","Antes que cualquier otro estudio."],["Electrolitos, calcio, urea y creatinina","Sodio, uremia e hipercalcemia."],["Biometría y pruebas hepáticas","Infección y falla hepática."],["Gasometría","Hipoxia, hipercapnia o acidosis."],["Examen de orina","No atribuir la confusión a bacteriuria sin síntomas."],["ECG","Tóxicos, isquemia o arritmia."]],"s":[["Déficit focal, trauma o sin causa clara","Tomografía simple."],["Fiebre","Cultivos y punción lumbar."],["Tóxicos","Tamizaje, paracetamol y salicilatos."],["No despierta tras convulsión","Electroencefalograma."]],"d":[{"n":"Dextrosa al 50 %","p":"Hipoglucemia","x":"50 mL IV (25 g); repetir si sigue baja","w":"Medir a los 15 min y seguir con dextrosa al 5-10 %. Con sulfonilurea, vigilar 24 h."},{"n":"Glucagón","p":"Hipoglucemia sin vena","x":"1 mg IM o SC","w":"Sirve poco con desnutrición, alcohol o falla hepática."},{"n":"Tiamina","p":"Alcoholismo o desnutrición","x":"100 mg IV; con sospecha de Wernicke, 500 mg IV en 30 min cada 8 h por 2 días","w":"Antes o junto con la glucosa, pero sin retrasar la glucosa."},{"n":"Naloxona","p":"Opioides con respiración deprimida","x":"0.4-2 mg IV; repetir cada 2-3 min. Si no responde con 10 mg, dudar del diagnóstico","w":"Si usa opioides a diario, se puede empezar con 0.1 mg. La meta es que respire, no que despierte. Dura menos que el opioide: vigilar."},{"n":"Flumazenil","p":"Solo sedación causada en el hospital","x":"0.2 mg IV en 15 s; repetir cada min. Máximo 1 mg","w":"No dar en intoxicación desconocida, uso crónico de benzodiacepinas, epilepsia o antidepresivos tricíclicos: provoca convulsiones."}],"t":["Visto en su estado habitual por última vez hace ___. Informa ___ (familiar/paramédico). Inicia con ___. Glucosa capilar al llegar: ___ mg/dL.","Alteración del estado de alerta, Glasgow de ___ (O__ V__ M__), a descartar ___ (metabólica/tóxica/infecciosa/estructural).","Vía aérea y monitor, corregir glucosa, laboratorios, tomografía si ___, y revaloración neurológica cada ___."]},{"id":"convulsion","n":"Convulsión","b":"crisis convulsiva, epilepsia, estado epiléptico, ataque","g":["adulto","Neurología"],"f":["aes-ee-2016","pmc-ee-2020","nhs-ee","msd-hipoglucemia","nom-004"],"a":[["nrl-ee","Estado epiléptico"],["gin-hta","Hipertensión en el embarazo"]],"c":[["glasgow","Escala de coma de Glasgow"],["sodio-corregido","Sodio corregido por hiperglucemia"]],"r":[["Dura 5 min o más, o se repite sin despertar","Estado epiléptico: benzodiacepina en dosis completa ya."],["Glucosa menor de 60 mg/dL","Dextrosa IV, con tiamina si hay alcoholismo."],["Embarazo o posparto reciente","Eclampsia: sulfato de magnesio y Obstetricia."],["Fiebre, rigidez de nuca o inmunosupresión","Meningitis o encefalitis: tratamiento empírico."],["No recupera su estado en 30-60 min","Puede seguir en crisis sin moverse: electroencefalograma."],["Golpe, anticoagulante o déficit focal","Tomografía simple."]],"q":[["¿Ya había convulsionado antes?","crisis previas"],["¿Duró 5 min o más?","duración de 5 min o más"],["¿Empezó en una sola parte del cuerpo?","inicio focal"],["¿Se mordió la lengua o se orinó?","mordedura de lengua o relajación de esfínteres"],["¿Quedó confundido después?","confusión posterior"],["¿Epilepsia y dejó o cambió su medicamento?","suspensión o cambio del antiepiléptico"],["¿Dejó el alcohol o las pastillas para dormir?","suspensión reciente de alcohol o sedantes"],["¿Fiebre?","fiebre"],["¿Golpe en la cabeza?","traumatismo craneal"],["¿Está embarazada o en posparto?","embarazo o puerperio"]],"e":[["Movimientos sutiles en cara u ojos","movimientos sutiles en cara u ojos"],["Déficit focal","déficit focal posterior a la crisis"],["Rigidez de nuca","rigidez de nuca"],["Lesión de lengua","lesión de lengua"],["Hombro doloroso o deformado","hombro doloroso o deformado"]],"p":[["Glucosa capilar","Durante la crisis."],["Sodio, calcio, magnesio y creatinina","Causas corregibles."],["Nivel de antiepiléptico","Si ya toma alguno."],["Prueba de embarazo","Mujer en edad fértil."]],"s":[["Primera crisis, déficit o trauma","Tomografía simple; después resonancia."],["Fiebre o inmunosupresión","Punción lumbar."],["No despierta","Electroencefalograma."]],"d":[{"n":"Midazolam","p":"Crisis de 5 min o más, sin vena","x":"10 mg IM, una dosis (más de 40 kg)","w":"Tener listo oxígeno y bolsa. Con menos de 40 kg: 5 mg."},{"n":"Lorazepam","p":"Crisis de 5 min o más, con vena","x":"0.1 mg/kg IV. Máximo 4 mg por dosis; se repite una vez","w":"El error más común es quedarse corto en la dosis.","c":[0.1,0.1,4,"mg"]},{"n":"Diazepam","p":"Si no hay lorazepam","x":"0.15-0.2 mg/kg IV. Máximo 10 mg por dosis; se repite una vez","w":"No usar IM. Vigilar respiración.","c":[0.15,0.2,10,"mg"]},{"n":"Levetiracetam","p":"Segunda línea, si sigue tras la benzodiacepina","x":"60 mg/kg IV en 10-15 min. Máximo 4 500 mg","w":"Ajustar el mantenimiento por función renal.","c":[60,60,4500,"mg"]},{"n":"Valproato","p":"Segunda línea","x":"40 mg/kg IV en 10 min. Máximo 3 000 mg","w":"No dar en embarazo, y evitarlo en edad fértil si hay otra opción. Tampoco con daño hepático o enfermedad mitocondrial.","c":[40,40,3000,"mg"]},{"n":"Fenitoína","p":"Segunda línea","x":"20 mg/kg IV, a no más de 50 mg/min. Máximo 2 000 mg","w":"Con ECG y presión continuos. Solo en solución salina y vena grande. No dar con bloqueo cardiaco.","c":[20,20,2000,"mg"]}],"t":["Presenta crisis a las ___, de ___ min de duración, con ___, presenciada por ___. Recuperó su estado habitual en ___ min.","Crisis ___ (única/estado epiléptico), ___ (provocada por ___ / primera no provocada / epilepsia conocida).","Vía aérea y monitor, corregir causa, ___ (fármaco y hora de la dosis), imagen si procede. No conducir hasta valoración por Neurología."]},{"id":"vertigo","n":"Mareo o vértigo","b":"mareo, vértigo, todo da vueltas, VPPB, neuritis vestibular, HINTS, Epley, Dix-Hallpike, Menière","g":["adulto","Neurología"],"f":["aafp-vertigo-2005","aafp-mareo-2023","gpc-evc","nom-004"],"a":[["nrl-evc","Evento vascular cerebral agudo"]],"c":[["abcd2","ABCD²"],["nihss","Escala de EVC de los NIH (NIHSS)"]],"r":[["No puede sentarse o caminar solo","Pensar en evento vascular del cerebelo: activar el código y resonancia."],["Visión doble, voz rara, dificultad para tragar o debilidad","Evento vascular posterior hasta demostrar lo contrario."],["Dolor de cabeza o de cuello súbito e intenso","Hemorragia o disección vertebral: angiotomografía."],["Se desmayó, tiene palpitaciones o dolor de pecho","No es vértigo: ECG y seguir el motivo de desmayo."],["Sordera nueva de un lado","Puede ser vascular o sordera súbita: Otorrinolaringología hoy."],["Fiebre con dolor de oído y vértigo","Laberintitis u otitis complicada: antibiótico y Otorrinolaringología."]],"q":[["¿Siente que todo da vueltas?","sensación de giro"],["¿Dura menos de 1 minuto y aparece al mover la cabeza?","episodios de menos de 1 min con cambios de posición"],["¿Es continuo desde hace horas o días?","vértigo continuo"],["¿Náusea o vómito?","náusea o vómito"],["¿Oye menos o tiene zumbido?","hipoacusia o acúfeno"],["¿Visión doble, voz rara o debilidad?","diplopía, disartria o debilidad"],["¿Dolor de cabeza o cuello nuevo?","cefalea o dolor cervical nuevo"],["¿Tuvo gripa hace poco?","infección viral reciente"],["¿Tiene presión alta, diabetes o arritmia?","factores de riesgo vascular"],["¿Empezó un medicamento nuevo?","medicamento nuevo"]],"e":[["Nistagmo que cambia de dirección o es vertical","nistagmo vertical o que cambia de dirección"],["Impulso cefálico normal con vértigo continuo","impulso cefálico normal"],["Desviación vertical de un ojo al taparlo","desviación ocular vertical"],["Dix-Hallpike positivo","maniobra de Dix-Hallpike positiva"],["Marcha inestable","marcha inestable"],["Falla en la prueba dedo-nariz","dismetría"]],"p":[["Glucosa capilar","A todos."],["ECG y presión acostado y de pie","Arritmia o caída de la presión."],["Prueba HINTS","Solo sirve si el vértigo es continuo y hay nistagmo. Un dato central obliga a estudiar."],["Resonancia con difusión","Si se sospecha causa central. La tomografía no descarta infarto del cerebelo."]],"s":[["Vértigo posicional benigno","Dix-Hallpike; no necesita imagen."],["Neuritis vestibular","Impulso cefálico anormal y nistagmo hacia un solo lado."],["Evento vascular posterior","Resonancia y angiotomografía."],["Enfermedad de Menière","Crisis de horas con zumbido y audición que baja."]],"d":[{"n":"Maniobra de Epley","p":"Vértigo posicional benigno","x":"Una vez en urgencias; se puede repetir","w":"Es el tratamiento. Los fármacos no lo curan."},{"n":"Dimenhidrinato","p":"Vértigo intenso con vómito","x":"25-100 mg VO, IM o IV cada 4-8 h. Máximo 400 mg al día","w":"Usarlo pocos días: retrasa la recuperación. Da sueño; cuidado en ancianos y glaucoma."},{"n":"Meclizina","p":"Alternativa por boca","x":"12.5-50 mg VO cada 4-8 h","w":"Igual: pocos días."},{"n":"Metoclopramida","p":"Vómito","x":"5-10 mg VO o IV lento cada 6 h","w":"Puede dar inquietud o distonía. No dar en epilepsia ni Parkinson."}],"t":["Inicia hace ___ con vértigo ___ (en episodios de ___ s o continuo), desencadenado por ___, con ___. Audición: ___.","Síndrome vertiginoso ___ (periférico o central), probable ___. HINTS: ___.","___ (Epley, sintomáticos o resonancia). Camina solo: ___. Alta con datos de alarma o interconsulta a Neurología: ___."]},{"id":"abdomen","n":"Dolor abdominal","b":"abdomen agudo, panza, estómago, apendicitis, colecistitis, pancreatitis, vesícula, oclusión","g":["adulto","Digestivo"],"f":["msd-dolor-abd","msd-apendicitis","msd-colecistitis","msd-pancreatitis","idsa-intraabdominal","ficha-paracetamol","ficha-ketorolaco","ficha-butilhioscina","ficha-morfina","ficha-ondansetron","nom-004"],"a":[["gas-coledoco","Coledocolitiasis y colangitis"],["gin-sangrado","Sangrado del primer trimestre"]],"c":[["alvarado","Alvarado (MANTRELS)"],["bisap","BISAP"],["indice-choque","Índice de choque"]],"r":[["Hipotensión, taquicardia o piel fría","Dos vías gruesas, cristaloide, cruce de sangre y avisar a Cirugía."],["Abdomen rígido o rebote generalizado","Ayuno, antibiótico y Cirugía urgente. Si está inestable, no esperar la tomografía."],["Dolor intenso con exploración casi normal","Pensar en isquemia mesentérica: lactato y angiotomografía."],["Mayor de 50 años con dolor súbito en abdomen, espalda o flanco","Pensar en aneurisma roto: ultrasonido a pie de cama."],["Mujer en edad fértil","Prueba de embarazo antes que nada: descartar ectópico."],["Fiebre e ictericia con dolor en hipocondrio derecho","Colangitis: antibiótico y drenaje biliar; si hay choque o confusión, urgente."],["Dolor en epigastrio con sudoración o disnea","ECG de 12 derivaciones en los primeros 10 min."]],"q":[["¿Empezó en el ombligo y se pasó abajo a la derecha?","migración del dolor a fosa iliaca derecha"],["¿Ha vomitado?","vómito"],["¿Fiebre o escalofrío?","fiebre"],["¿Dejó de evacuar o de canalizar gases?","que haya dejado de evacuar o de canalizar gases"],["¿Sangre en heces o heces negras?","sangrado digestivo"],["¿Ardor al orinar o sangre en la orina?","síntomas urinarios"],["¿Aparece después de comer grasa?","dolor después de alimentos grasos"],["¿Retraso menstrual o sangrado vaginal?","retraso menstrual o sangrado vaginal"],["¿Lo han operado del abdomen?","cirugías abdominales previas"],["¿Toma alcohol o antiinflamatorios seguido?","consumo de alcohol o antiinflamatorios"]],"e":[["Distensión","distensión abdominal"],["Dolor en el punto de McBurney","dolor en el punto de McBurney"],["Signo de Murphy","signo de Murphy"],["Rebote o rigidez involuntaria","datos de irritación peritoneal"],["Hernia dolorosa o que no reduce","hernia dolorosa o irreductible"],["Dolor a la puñopercusión lumbar","dolor a la puñopercusión lumbar"]],"p":[["Biometría hemática","Leucocitosis y anemia. Si sale normal, no descarta."],["Química, electrolitos y creatinina","Deshidratación y función renal antes del contraste."],["Lipasa","Pancreatitis: 3 veces el límite superior o más."],["Examen general de orina","Infección o litiasis; la apendicitis también puede dar leucocitos en orina."],["Prueba de embarazo","A toda mujer en edad fértil."]],"s":[["Vesícula o vía biliar","Ultrasonido, bilirrubinas y fosfatasa alcalina."],["Apendicitis","Alvarado; ultrasonido o tomografía si queda duda."],["Oclusión o perforación","Tomografía con contraste; radiografía de tórax de pie si no hay."],["Isquemia mesentérica","Lactato y angiotomografía sin esperar."],["Causa cardiaca","ECG y troponina."]],"d":[{"n":"Paracetamol","p":"Dolor o fiebre","x":"1 g IV en 15 min cada 6 h. Máximo 4 g al día","w":"Con menos de 50 kg: 15 mg/kg por dosis, máximo 60 mg/kg al día. Con daño hepático o desnutrición, máximo 3 g; en falla hepática grave, no dar."},{"n":"Ketorolaco","p":"Dolor","x":"30 mg IV cada 6 h. Máximo 120 mg al día y 5 días","w":"15 mg (máximo 60 mg al día) si tiene 65 años o más, pesa menos de 50 kg o tiene daño renal. No dar con sangrado, úlcera, anticoagulante, alergia o asma por antiinflamatorios, deshidratación, falla renal avanzada ni embarazo."},{"n":"Butilhioscina","p":"Dolor cólico","x":"20 mg IV lento cada 6-8 h. Máximo 100 mg al día","w":"No dar con glaucoma de ángulo cerrado, retención urinaria, íleo u oclusión, ni taquicardia."},{"n":"Morfina","p":"Dolor intenso","x":"4 a 6 mg IV en 4-5 min; revalorar a los 15 min antes de repetir","w":"Empezar con 2.5 mg en ancianos. Vigilar respiración y presión, con naloxona a la mano. No oculta los datos de peritonitis."},{"n":"Ondansetrón","p":"Náusea o vómito","x":"4 mg IV en 2-5 min; se puede repetir a las 8 h","w":"Alarga el QT."},{"n":"Ceftriaxona + metronidazol","p":"Infección abdominal","x":"Ceftriaxona 1-2 g IV cada 24 h + metronidazol 500 mg IV cada 8 h","w":"Preguntar alergia a betalactámicos. Falta controlar el foco."}],"t":["Inicia hace ___ con dolor en ___, de inicio ___, tipo ___, intensidad ___/10, irradiado a ___, que aumenta con ___ y mejora con ___.","Dolor abdominal en estudio, a descartar ___.","Ayuno, soluciones IV, analgesia, laboratorios e imagen según sospecha. Revaloración en ___ h. Interconsulta a Cirugía: ___."]},{"id":"sangrado","n":"Sangrado digestivo","b":"hematemesis, melena, vómito con sangre, heces negras, hematoquecia, várices, úlcera, STDA, STDB","g":["adulto","Digestivo"],"f":["acg-stda-2021","ccjm-stda-2024","baveno-7","pmc-varices","aafp-stdb-2024","guia-kcentra","nom-004"],"a":[["gas-stda","Sangrado digestivo alto"]],"c":[["glasgow-blatchford","Glasgow-Blatchford"],["rockall","Rockall completo"],["child-pugh","Child-Pugh"],["indice-choque","Índice de choque"]],"r":[["PAS menor de 90, FC mayor de 100 o piel fría","Dos vías gruesas, cristaloide, cruce de sangre y activar transfusión masiva si sigue sangrando."],["Vómito con sangre abundante o somnolencia","Asegurar la vía aérea antes de la endoscopia."],["Ictericia, ascitis o cirrosis conocida","Tratar como várices desde ya: vasoactivo y ceftriaxona. Endoscopia en 12 h."],["Toma anticoagulante","Suspenderlo, pedir INR y preguntar la última dosis. Revertir si el sangrado pone en riesgo la vida."],["Sangre roja por recto con inestabilidad","Puede ser alto: endoscopia alta; si no, angiotomografía."]],"q":[["¿Vomitó sangre o «pozos de café»?","hematemesis o vómito en pozos de café"],["¿Heces negras, pegajosas y fétidas?","melena"],["¿Sangre roja con la evacuación?","hematoquecia"],["¿Mareo o desmayo?","mareo o síncope"],["¿Dolor abdominal?","dolor abdominal"],["¿Toma antiinflamatorios o aspirina?","uso de antiinflamatorios o aspirina"],["¿Toma anticoagulante?","uso de anticoagulantes"],["¿Hígado enfermo o alcohol diario?","hepatopatía o consumo diario de alcohol"],["¿Ha sangrado antes?","sangrado digestivo previo"],["¿Bajó de peso o cambió su hábito intestinal?","pérdida de peso o cambio del hábito intestinal"]],"e":[["Palidez y piel fría","palidez y piel fría"],["Datos de hígado crónico (arañas, ascitis, ictericia)","datos de hepatopatía crónica"],["Dolor o rigidez abdominal","dolor o rigidez abdominal"],["Tacto rectal con melena o sangre","melena o sangre al tacto rectal"],["Confusión o asterixis","confusión o asterixis"]],"p":[["Biometría hemática","La primera hemoglobina puede salir normal: repetir."],["Grupo y pruebas cruzadas","Pedirlas al llegar."],["INR, TTP y plaquetas","Coagulopatía o anticoagulante."],["Urea, creatinina y electrolitos","La urea alta apoya sangrado alto y entra en Glasgow-Blatchford."],["Pruebas hepáticas","Cirrosis no conocida."]],"s":[["Sangrado alto","Endoscopia en 24 h; en 12 h si se sospechan várices."],["Sangrado bajo estable","Colonoscopia; hacerla en las primeras 24 h no mejora los resultados."],["Sangrado bajo grave","Angiotomografía."],["Mayor de 50 años o cardiopatía","ECG y troponina."]],"d":[{"n":"Concentrado eritrocitario","p":"Anemia por sangrado","x":"Transfundir con hemoglobina menor de 7 g/dL (menor de 8 con enfermedad cardiovascular)","w":"En várices, meta de 7-8 g/dL: subirla más puede reactivar el sangrado. Si está en choque, no esperar la hemoglobina."},{"n":"Omeprazol o pantoprazol","p":"Úlcera con sangrado","x":"80 mg IV y luego 40 mg cada 6-12 h, o 8 mg/h, por 72 h tras la hemostasia","w":"Darlo antes no debe retrasar la endoscopia."},{"n":"Octreotida","p":"Várices","x":"50 µg IV en bolo y luego 50 µg/h por 2-5 días","w":"Se inicia por sospecha, antes de la endoscopia. Vigilar glucosa y FC."},{"n":"Terlipresina","p":"Várices, en lugar de octreotida","x":"2 mg IV cada 4 h por 48 h; luego 1 mg cada 4 h","w":"Riesgo de isquemia y falla respiratoria: no dar con isquemia activa ni SpO2 menor de 90 %."},{"n":"Ceftriaxona","p":"Cirrosis con sangrado","x":"1 g IV cada 24 h, hasta 5 días","w":"Con cirrosis se da siempre, aunque no haya fiebre."},{"n":"Eritromicina","p":"Antes de la endoscopia","x":"250 mg IV en 20-30 min, 30-90 min antes","w":"Alarga el QT; revisar interacciones."},{"n":"Complejo protrombínico","p":"Warfarina con sangrado que pone en riesgo la vida","x":"Según INR: 2-3.9, 25 UI/kg; 4-6, 35 UI/kg; más de 6, 50 UI/kg. Máximo 2 500, 3 500 y 5 000 UI","w":"Puede causar trombosis. La guía ACG-CAG 2022 no sugiere vitamina K en sangrado digestivo; la ficha del complejo pide darla junto: decidirlo con el adscrito."}],"t":["Inicia hace ___ con sangrado tipo ___, ___ episodios, volumen aproximado ___, último episodio hace ___.","Sangrado digestivo ___ (alto/bajo), Glasgow-Blatchford de ___ puntos, probable origen ___.","Ayuno, dos vías, laboratorios y cruce de sangre, tratamiento según origen y endoscopia en ___ h. Vigilar signos cada ___ y hemoglobina cada ___ h."]},{"id":"diarrea","n":"Diarrea y vómito","b":"gastroenteritis, deshidratación, evacuaciones, vomitando, infección intestinal","g":["adulto","Digestivo"],"f":["aafp-diarrea-2022","idsa-diarrea-2017","msf-colera","aafp-cdiff-2022","ficha-ondansetron","nom-004"],"a":[],"c":[["sodio-corregido","Sodio corregido por hiperglucemia"],["brecha-anionica","Brecha aniónica"]],"r":[["Pulso débil, hipotensión, llenado lento o somnolencia","Deshidratación grave: Ringer lactato IV de inmediato."],["Sangre con fiebre o dolor abdominal intenso","Estudio de heces; no dar loperamida."],["Antibiótico u hospitalización reciente","Buscar C. difficile y suspender el antibiótico si se puede."],["65 años o más, embarazo o inmunosupresión","Umbral bajo para laboratorio y observación."],["Vómito sin diarrea","No asumir gastroenteritis: pensar en oclusión, embarazo, cetoacidosis, infarto o causa neurológica."]],"q":[["¿Cuántas evacuaciones? ¿Más de 6 al día?","más de 6 evacuaciones al día"],["¿Sangre o moco?","evacuaciones con sangre o moco"],["¿Fiebre?","fiebre"],["¿Vomita todo lo que toma?","intolerancia a la vía oral"],["¿Orina menos?","disminución de la orina"],["¿Se marea al pararse?","mareo al ponerse de pie"],["¿Antibióticos en los últimos 3 meses?","uso reciente de antibióticos"],["¿Viaje, comida dudosa o alguien más enfermo?","viaje, alimento sospechoso o contactos enfermos"],["¿Más de 7 días así?","evolución de más de 7 días"]],"e":[["Mucosas secas","mucosas secas"],["Llenado capilar mayor de 2 s","llenado capilar lento"],["Pulso radial débil","pulso radial débil"],["Dolor localizado, rigidez o rebote","datos de irritación peritoneal"],["Distensión","distensión abdominal"]],"p":[["Deshidratación clínica","Es lo que decide el manejo. Muchos pacientes sin alarma no necesitan estudios."],["Electrolitos, creatinina y glucosa","Si hay deshidratación, vómito persistente o comorbilidad."],["Biometría hemática","Si hay fiebre, sangre o mal estado general."],["Prueba de embarazo","Mujer en edad fértil con vómito."]],"s":[["Sangre, fiebre, sepsis o 7 días o más","Panel molecular o coprocultivo."],["Antibiótico reciente u hospital","Prueba de C. difficile."],["Sangre sin fiebre","Buscar toxina Shiga: evitar antibiótico hasta descartarla."]],"d":[{"n":"Vida Suero Oral","p":"Deshidratación leve o moderada","x":"Sorbos frecuentes; reponer lo que pierde en cada evacuación o vómito","w":"Si vomita, esperar 10 min y seguir más despacio."},{"n":"Ringer lactato, primera parte","p":"Deshidratación grave","x":"30 mL/kg IV en 30 min; se repite si el pulso radial sigue débil","w":"Con falla cardiaca o renal: bolos chicos y revalorar.","c":[30,30,0,"mL"]},{"n":"Ringer lactato, segunda parte","p":"Después de la primera","x":"70 mL/kg IV en 3 h","w":"Revalorar cada hora; pasar a vía oral en cuanto tolere.","c":[70,70,0,"mL"]},{"n":"Ondansetrón","p":"Vómito que impide beber","x":"4 mg IV en 2-5 min; se puede repetir a las 8 h","w":"Alarga el QT: revisar potasio."},{"n":"Loperamida","p":"Diarrea acuosa sin fiebre ni sangre","x":"4 mg VO y luego 2 mg tras cada evacuación líquida. Máximo 16 mg al día","w":"No dar con sangre, fiebre o sospecha de C. difficile."},{"n":"Azitromicina","p":"Disentería con fiebre o diarrea del viajero grave","x":"1 g VO dosis única, o 500 mg al día por 3 días","w":"La diarrea acuosa común no lleva antibiótico. Evitarlo si se sospecha toxina Shiga."},{"n":"Vancomicina oral","p":"C. difficile","x":"125 mg VO cada 6 h por 10 días","w":"La vía IV no sirve. Fidaxomicina 200 mg cada 12 h es la preferida si hay. Con choque, íleo o megacolon: 500 mg cada 6 h más metronidazol IV, y Cirugía."}],"t":["Inicia hace ___ con evacuaciones ___ (líquidas/con sangre), ___ al día, y vómito ___ veces al día. Última orina hace ___. Tolera vía oral: ___.","Diarrea aguda ___ (acuosa/disentérica) con deshidratación ___ (sin datos/algún grado/grave).","Hidratación ___ (oral/IV), control de ingresos y egresos, estudios si hay datos de alarma y revaloración en ___ h."]},{"id":"ictericia","n":"Piel u ojos amarillos","b":"ictericia, piel amarilla, ojos amarillos, colangitis, hepatitis, bilirrubina, falla hepática, colestasis, cirrosis","g":["adulto","Digestivo"],"f":["msd-coledoco","asge-colangitis","msd-encefalopatia","msd-cirrosis","ucsf-colangitis","uw-pbe","msd-paracetamol","nom-004"],"a":[["gas-coledoco","Coledocolitiasis y colangitis"]],"c":[["child-pugh","Child-Pugh"],["meld-na","MELD-Na"]],"r":[["Fiebre, dolor en la parte alta derecha del abdomen e ictericia","Colangitis: hemocultivos y antibiótico. Valorar hospitalización y drenaje de la vía biliar."],["Ictericia con confusión, presión baja o fiebre","Colangitis grave: sala de choque y drenaje urgente de la vía biliar."],["Ictericia con confusión o asterixis","Encefalopatía hepática: buscar el desencadenante (sangrado, infección o medicamento)."],["Sangrado digestivo en paciente con cirrosis","Sangrado por várices: vía IV, monitor y hospitalizar."],["Ictericia de inicio rápido en paciente joven o con medicamento nuevo","Hepatitis aguda o toxicidad: pruebas hepáticas y revisar medicamentos."]],"q":[["¿Fiebre o escalofríos?","fiebre o escalofríos"],["¿Dolor en la parte alta derecha del abdomen?","dolor en hipocondrio derecho"],["¿Orina oscura o heces claras?","orina oscura o heces claras"],["¿Picazón en la piel?","prurito"],["¿Náusea o vómito?","náusea o vómito"],["¿Bajó de peso sin querer?","pérdida de peso no intencionada"],["¿Consume alcohol de forma diaria o en exceso?","consumo elevado de alcohol"],["¿Tomó medicamentos nuevos o remedios naturales?","uso reciente de medicamentos o remedios herbolarios"],["¿Tiene hepatitis, cirrosis o trasplante?","enfermedad hepática previa o trasplante"],["¿Tuvo cólicos biliares o litiasis de la vesícula?","cólicos biliares o litiasis biliar"],["¿Tiene sangrado o vómito con sangre?","hemorragia digestiva"],["¿Confusión o sueño invertido?","alteración de la conciencia o sueño invertido"]],"e":[["Dolor o hepatomegalia en hipocondrio derecho","dolor o hepatomegalia en hipocondrio derecho"],["Signo de Murphy","signo de Murphy"],["Ascitis","ascitis"],["Asterixis","asterixis"],["Arañas vasculares o eritema palmar","arañas vasculares o eritema palmar"]],"p":[["Bilirrubinas total y directa, transaminasas y fosfatasa alcalina","Patrón hepatocelular o colestásico."],["Biometría y tiempo de protrombina con INR","Función de síntesis del hígado."],["Ultrasonido de hígado y vías biliares","Dilatación de la vía biliar o litiasis."],["Albúmina, creatinina y electrolitos","Para calcular Child-Pugh y MELD-Na."],["Hemocultivos y lactato","Si hay fiebre o datos de colangitis."]],"s":[["Colangitis","Hemocultivos y ultrasonido. Después, CPRE según la guía ASGE."],["Hepatitis viral o por medicamento","Serologías y revisión de medicamentos."],["Colestasis de otra causa","Ultrasonido y valoración con Gastroenterología."],["Falla hepática aguda","INR, lactato y valoración de encefalopatía. Interconsulta urgente."]],"d":[{"n":"Ceftriaxona + metronidazol","p":"Colangitis sin choque","x":"Ceftriaxona 1-2 g IV cada 24 h + metronidazol 500 mg IV cada 8 h","w":"Tomar hemocultivos antes. Sin drenaje, el antibiótico no basta."},{"n":"Piperacilina-tazobactam","p":"Colangitis grave o adquirida en el hospital","x":"4.5 g IV cada 6 h","w":"Preguntar alergia a penicilina. Ajustar a la función renal. Drenaje en menos de 24 h si es grave."},{"n":"Lactulosa","p":"Encefalopatía hepática","x":"Titular hasta lograr 2-3 evacuaciones blandas al día; la dosis inicial depende de la presentación","w":"El exceso deshidrata y empeora la confusión. Buscar sangrado, infección y potasio bajo."},{"n":"Cefotaxima + albúmina","p":"Ascitis infectada (250 neutrófilos/mm³ o más)","x":"Cefotaxima 2 g IV cada 8 h por 5 días + albúmina 1.5 g/kg el día 1 y 1 g/kg el día 3","w":"Puncionar la ascitis antes de tratar. Vigilar sobrecarga de volumen."},{"n":"N-acetilcisteína","p":"Daño hepático por paracetamol","x":"150 mg/kg IV en 60 min; luego 50 mg/kg en 4 h y 100 mg/kg en 16 h","w":"Vigilar ronchas y broncoespasmo durante la primera hora.","c":[150,150,0,"mg","Primera dosis, en 60 min"]}],"t":["Inicia hace ___ con ictericia de ___ días de evolución, fiebre ___, dolor en hipocondrio derecho ___, orina oscura ___. Consumo de alcohol: ___.","Ictericia ___ (hepatocelular / colestásica) por probable ___. Child-Pugh ___ si hay cirrosis.","Hemocultivos, bilirrubinas e INR, ultrasonido de vías biliares. Tratamiento según causa. Interconsulta a Gastroenterología: ___."]},{"id":"fiebre","n":"Fiebre o sepsis","b":"infección, sepsis, choque séptico, escalofrío, bacteriemia, neutropenia","g":["adulto","Infecciones"],"f":["ssc-2026","sepsis3","pmc-vasopresores","aafp-pielonefritis-2020","aafp-nac-2020","idsa-intraabdominal","ficha-paracetamol","nom-004"],"a":[["inf-sepsis","Sepsis y choque séptico"],["inf-meningitis","Sospecha de meningitis bacteriana"],["neu-nac","Neumonía adquirida en la comunidad"]],"c":[["qsofa","qSOFA"],["sofa","SOFA (evaluación secuencial de falla orgánica)"],["sirs","SIRS (respuesta inflamatoria sistémica)"],["curb-65","CURB-65"]],"r":[["PAS menor de 90, PAM menor de 65 o lactato mayor de 2 mmol/L","Choque séptico probable: cultivos, antibiótico en 1 h y cristaloide."],["Confusión, FR de 22 o más o piel moteada","Sepsis hasta demostrar lo contrario."],["Quimioterapia reciente","Neutropenia febril: antibiótico antipseudomonas en 1 h, sin esperar la biometría. Fármaco y dosis según el protocolo del hospital."],["Púrpura o rigidez de nuca","Meningococo o meningitis: ceftriaxona 2 g IV ya; en meningitis sigue cada 12 h."],["Dolor desproporcionado en piel, ampollas o crepitación","Fascitis necrosante: Cirugía urgente."],["Zona de dengue con dolor abdominal intenso, vómito persistente o sangrado de mucosas","Dengue con signos de alarma: hospitalizar, líquidos y vigilar hematócrito y plaquetas."],["Orina infectada con obstrucción, o absceso","Sin drenaje no mejora: controlar el foco."]],"q":[["¿Desde cuándo? ¿Más de 7 días?","fiebre de más de 7 días"],["¿Escalofrío que lo hace temblar?","escalofrío intenso"],["¿Tos o falta de aire?","tos o disnea"],["¿Ardor al orinar o dolor en el costado?","disuria o dolor en flanco"],["¿Dolor abdominal o diarrea?","dolor abdominal o diarrea"],["¿Dolor de cabeza con cuello rígido?","cefalea con rigidez de cuello"],["¿Herida, piel roja o manchas?","lesiones en piel"],["¿Cirugía, sonda, catéter u hospital reciente?","procedimiento u hospitalización reciente"],["¿Viaje o zona de dengue o paludismo?","viaje o estancia en zona de dengue o paludismo"],["¿Quimioterapia, esteroides, VIH o sin bazo?","inmunosupresión"],["¿Antibióticos en los últimos 3 meses?","uso reciente de antibióticos"]],"e":[["Piel moteada o llenado lento","piel moteada o llenado capilar lento"],["Confusión","confusión"],["Estertores","estertores"],["Dolor abdominal o a la puñopercusión","dolor abdominal o a la puñopercusión lumbar"],["Rigidez de nuca","rigidez de nuca"],["Petequias o púrpura","petequias o púrpura"],["Soplo cardiaco","soplo cardiaco"]],"p":[["Lactato","Hipoperfusión; repetirlo para guiar la reanimación."],["Hemocultivos","2 pares antes del antibiótico, si no lo retrasan."],["Biometría, creatinina, bilirrubinas y plaquetas","Daño de órgano (SOFA)."],["Examen general y cultivo de orina","Foco urinario."],["Radiografía de tórax","Foco pulmonar."]],"s":[["Foco abdominal o urinario obstruido","Ultrasonido o tomografía."],["Zona de dengue","NS1 y serología; evitar antiinflamatorios y ácido acetilsalicílico."],["Zona de paludismo","Gota gruesa."],["Soplo o catéter","Ecocardiograma y retiro del catéter."]],"d":[{"n":"Cristaloide balanceado","p":"Hipotensión o lactato alto","x":"30 mL/kg IV en las primeras 3 h","w":"En bolos y revalorando. Con falla cardiaca o renal, bolos chicos.","c":[30,30,0,"mL"]},{"n":"Antibiótico empírico","p":"Choque o sepsis probable","x":"En 1 h o menos. Si es posible sepsis pero sin choque, hasta 3 h","w":"Elegir por foco, alergias y resistencia del hospital."},{"n":"Ceftriaxona","p":"Foco urinario, pulmonar o abdominal comunitario","x":"1-2 g IV cada 24 h","w":"Pulmón: agregar azitromicina 500 mg. Abdomen: agregar metronidazol 500 mg cada 8 h. No cubre Pseudomonas."},{"n":"Norepinefrina","p":"PAM menor de 65 a pesar de líquidos","x":"Iniciar 0.05-0.1 µg/kg/min IV y titular a PAM de 65 mmHg","w":"Puede iniciar por vena periférica buena mientras hay catéter. En mayores de 65 años, PAM de 60-65."},{"n":"Hidrocortisona","p":"Choque que sigue pidiendo vasopresor","x":"200 mg IV al día (50 mg cada 6 h)","w":"Vigilar glucosa."},{"n":"Paracetamol","p":"Fiebre con malestar","x":"1 g IV o VO cada 6 h. Máximo 4 g al día","w":"Con menos de 50 kg: 15 mg/kg por dosis. Con daño hepático, máximo 3 g al día."}],"t":["Inicia hace ___ con fiebre de hasta ___ °C, con ___. Foco probable: ___. Lactato inicial: ___ mmol/L.","___ (infección sin sepsis / sepsis / choque séptico) de foco ___.","Cultivos a las ___, antibiótico (___) a las ___, líquidos ___ mL, control del foco y repetir lactato en ___ h."]},{"id":"orinar","n":"Ardor al orinar","b":"ardor al orinar, disuria, cistitis, infección urinaria, pielonefritis, ITU, embarazo, orina turbia","g":["adulto","Infecciones"],"f":["aafp-pielonefritis-2020","aafp-ivu-2024","nom-004"],"a":[["inf-sepsis","Sepsis y choque séptico"]],"c":[],"r":[["Fiebre, dolor en el costado o vómito","Pielonefritis: urocultivo antes del antibiótico y valorar hospitalización."],["Embarazo con ardor o fiebre","Pielonefritis en el embarazo es urgencia: urocultivo y valorar admisión."],["Confusión, presión baja o frecuencia cardiaca alta","Sepsis urinaria: sala de choque y antibiótico lo antes posible."],["Hombre con ardor o fiebre","Infección urinaria complicada: descartar prostatitis y retención."],["Sangre en la orina con dolor tipo cólico","Pensar en litiasis o hemorragia: ultrasonido."]],"q":[["¿Urgencia o frecuencia para orinar?","urgencia o frecuencia urinaria"],["¿Orina turbia o con mal olor?","orina turbia o fétida"],["¿Sangre en la orina?","hematuria"],["¿Fiebre o escalofríos?","fiebre o escalofríos"],["¿Dolor en la espalda baja o en el costado?","dolor lumbar o en flanco"],["¿Náusea o vómito?","náusea o vómito"],["¿Está embarazada o puede estarlo?","embarazo o posibilidad de embarazo"],["¿Infecciones urinarias antes?","infección urinaria previa"],["¿Tiene diabetes, cálculos o sonda urinaria?","diabetes, litiasis o sonda urinaria"],["¿Tuvo relaciones sexuales recientes?","relaciones sexuales recientes"],["¿Tomó antibiótico en los últimos 3 meses?","antibiótico reciente"]],"e":[["Puñopercusión lumbar dolorosa","puñopercusión lumbar dolorosa"],["Fiebre o taquicardia","fiebre o taquicardia"],["Dolor a la palpación suprapúbica","dolor a la palpación suprapúbica"],["Próstata dolorosa","próstata dolorosa a la exploración"],["Hipotensión","hipotensión"]],"p":[["Examen general de orina","Leucocitos, nitritos y sedimento."],["Urocultivo","Antes del antibiótico."],["Biometría, creatinina y electrolitos","Respuesta a la infección y función renal."],["Hemocultivos","Si hay fiebre alta o datos de sepsis."],["Ultrasonido de vías urinarias","Litiasis, absceso o retención si no responde."]],"s":[["Cistitis","Examen de orina y urocultivo."],["Pielonefritis","Urocultivo, biometría y creatinina. Ultrasonido si no mejora en 48 a 72 h."],["ITU en el embarazo","Urocultivo antes del antibiótico y otro de control."],["Prostatitis o ITU complicada en hombre","Urocultivo y ultrasonido."]],"d":[{"n":"Nitrofurantoína","p":"Cistitis en la mujer","x":"100 mg VO cada 12 h por 5 días (liberación prolongada)","w":"No sirve en pielonefritis. No dar con daño renal avanzado, en el primer trimestre si hay otra opción, ni cerca del término."},{"n":"Fosfomicina","p":"Cistitis, alternativa","x":"3 g VO, una sola dosis","w":"No sirve en pielonefritis."},{"n":"Trimetoprima-sulfametoxazol","p":"Cistitis, si la resistencia local es menor de 20 %","x":"160/800 mg VO cada 12 h por 3 días; en hombre, 7 días","w":"No dar en embarazo ni alergia a sulfas. Puede subir el potasio."},{"n":"Ceftriaxona","p":"Pielonefritis que se hospitaliza o embarazo con pielonefritis","x":"1 g IV cada 24 h","w":"Preguntar alergia. Ajustar con el urocultivo. Con choque u obstrucción: más amplio y drenaje."},{"n":"Ciprofloxacino","p":"Pielonefritis leve que se va a casa","x":"500 mg VO cada 12 h por 7 días","w":"No dar en embarazo. Riesgo de rotura de tendón y QT largo. Si la resistencia local pasa de 10 %, iniciar con ceftriaxona 1 g una vez."}],"t":["Inicia hace ___ con ardor al orinar, frecuencia ___, fiebre de ___ °C, dolor lumbar ___ (sí / no), embarazo ___ (sí / no).","Infección de vías urinarias ___ (cistitis / pielonefritis / complicada), a descartar ___.","Examen general de orina y urocultivo antes del antibiótico. Tratamiento según guía, con revaloración en ___ h. Interconsulta: ___."]},{"id":"glucosa","n":"Azúcar muy alta","b":"hiperglucemia, cetoacidosis, estado hiperosmolar, diabetes descontrolada, CAD, EHH","g":["adulto","Riñón y metabolismo"],"f":["ada-crisis-2024","nom-004"],"a":[["end-cad","Crisis hiperglucémica"],["nef-hiperk","Potasio alto"]],"c":[["brecha-anionica","Brecha aniónica"],["osmolaridad","Osmolaridad sérica calculada"],["sodio-corregido","Sodio corregido por hiperglucemia"],["delta-ratio","Delta gap / delta ratio"],["winter","Fórmula de Winter"]],"r":[["Respiración profunda, aliento a fruta o vómito","Cetoacidosis: cetonas, gasometría y potasio ya."],["Potasio menor de 3.5 mmol/L","No iniciar insulina: primero reponer potasio."],["Confusión con glucosa de 600 mg/dL o más","Estado hiperosmolar: líquidos y vigilancia estrecha."],["Toma empagliflozina, dapagliflozina o canagliflozina","Puede haber cetoacidosis con glucosa casi normal: pedir cetonas."],["Dolor torácico, fiebre o déficit focal","Buscar el detonante: infarto, infección o evento cerebral."]],"q":[["¿Mucha sed y orina mucho?","poliuria y polidipsia"],["¿Vómito o dolor abdominal?","vómito o dolor abdominal"],["¿Dejó o cambió la insulina?","omisión o cambio de insulina"],["¿Fiebre, tos o ardor al orinar?","síntomas de infección"],["¿Dolor en el pecho?","dolor torácico"],["¿Bajó de peso?","pérdida de peso"],["¿Esteroides o medicamento nuevo?","uso de esteroides o medicamento nuevo"],["¿Toma algún «-gliflozina»?","uso de inhibidor de SGLT2"],["¿Está embarazada?","embarazo"]],"e":[["Respiración profunda y rápida","respiración de Kussmaul"],["Aliento cetónico","aliento cetónico"],["Mucosas secas","mucosas secas"],["Somnolencia o confusión","somnolencia o confusión"],["Foco de infección (piel, pie, pulmón, orina)","foco infeccioso aparente"]],"p":[["Glucosa y β-hidroxibutirato","Cetosis: 3 mmol/L o más, o cetonas en orina de 2+ o más."],["Gasometría venosa","Cetoacidosis: pH menor de 7.3 o HCO3 menor de 18."],["Electrolitos y creatinina","El potasio decide si se inicia insulina. Repetir cada 2-4 h."],["Osmolalidad efectiva","Hiperosmolar: mayor de 300 mOsm/kg."],["ECG","Potasio e isquemia."],["Prueba de embarazo","Mujer en edad fértil."]],"s":[["Infección","Biometría, orina, radiografía y cultivos."],["Isquemia","Troponina."],["Dolor abdominal que no cede al corregir","Lipasa e imagen."]],"d":[{"n":"Solución salina o balanceada","p":"Cetoacidosis o hiperosmolar","x":"500-1 000 mL/h IV por 2-4 h","w":"Con falla cardiaca o renal: bolos de 250 mL y revalorar."},{"n":"Potasio","p":"Junto con la insulina si está entre 3.5 y 5","x":"10-20 mmol en cada litro. Meta de 4-5 mmol/L","w":"Menor de 3.5: 10 mmol/h y esperar la insulina. Mayor de 5: no dar y medir cada 2 h. Confirmar que orina."},{"n":"Insulina rápida IV","p":"Cetoacidosis con potasio de 3.5 o más","x":"0.1 UI/kg/h en infusión","w":"Bajar a 0.05 UI/kg/h con glucosa menor de 250 mg/dL. No suspender mientras haya cetosis.","c":[0.1,0.1,0,"UI/h"]},{"n":"Insulina rápida IV, hiperosmolar","p":"Hiperosmolar sin cetosis","x":"0.05 UI/kg/h en infusión","w":"Primero líquidos. No bajar la glucosa más de 90-120 mg/dL por hora.","c":[0.05,0.05,0,"UI/h"]},{"n":"Dextrosa al 5-10 %","p":"Glucosa menor de 250 mg/dL","x":"Agregarla a los líquidos y seguir con insulina","w":"Permite cerrar la cetosis sin hipoglucemia."},{"n":"Bicarbonato","p":"Solo con pH menor de 7.0","x":"100 mmol en 400 mL de agua estéril, en 2 h","w":"De rutina no sirve y baja el potasio."}],"t":["Inicia hace ___ con ___. Diabetes tipo ___ desde hace ___; tratamiento: ___; última dosis de insulina: ___.","___ (cetoacidosis leve/moderada/grave / estado hiperosmolar / hiperglucemia sin crisis), detonante probable: ___. Glucosa ___, pH ___, HCO3 ___, cetonas ___, potasio ___.","Líquidos, potasio, insulina ___ UI/h desde las ___, glucosa cada hora, electrolitos y gasometría cada 2-4 h, y tratar el detonante."]},{"id":"renal","n":"Dolor de costado o de espalda","b":"cólico renal, litiasis, piedras, pielonefritis, lumbalgia, cintura, riñón","g":["adulto","Riñón y metabolismo"],"f":["eau-litiasis-2025","nice-ng118","aafp-pielonefritis-2020","aafp-tamsulosina","nhs-cauda","msd-lumbalgia","ficha-ketorolaco","ficha-metamizol","ficha-paracetamol","nom-004"],"a":[],"c":[["qsofa","qSOFA"],["ckd-epi","CKD-EPI 2021 (TFG sin raza)"]],"r":[["Fiebre con obstrucción o piedra","Drenaje urgente (catéter o nefrostomía) y antibiótico de inmediato."],["Mayor de 50 años con primer «cólico», hipotensión o masa pulsátil","Aneurisma de aorta: ultrasonido a pie de cama."],["No puede orinar, anestesia en silla de montar o debilidad en ambas piernas","Cauda equina: resonancia urgente."],["Riñón único, falla renal o no orina","Urología y descomprimir."],["Dolor de espalda con cáncer, fiebre o drogas IV","Metástasis o absceso epidural: resonancia."],["Embarazo","Ultrasonido primero; sin antiinflamatorios."]],"q":[["¿Va y viene, y no encuentra postura?","dolor cólico sin posición antiálgica"],["¿Baja a la ingle o genitales?","irradiación a ingle o genitales"],["¿Sangre en la orina?","hematuria"],["¿Fiebre o escalofrío?","fiebre o escalofrío"],["¿Ardor o urgencia al orinar?","disuria o urgencia"],["¿Ha tenido piedras?","litiasis previa"],["¿Dejó de orinar?","anuria o retención urinaria"],["¿Debilidad u hormigueo en piernas?","debilidad o parestesias en piernas"],["¿Se le duerme la zona de los genitales o el ano?","anestesia en silla de montar"],["¿Empezó al cargar o con un golpe?","relación con esfuerzo o traumatismo"],["¿Cáncer o pérdida de peso?","cáncer o pérdida de peso"]],"e":[["Dolor a la puñopercusión","dolor a la puñopercusión lumbar"],["Masa abdominal pulsátil","masa abdominal pulsátil"],["Dolor o masa testicular","dolor o masa testicular"],["Debilidad o reflejos disminuidos en piernas","debilidad o hiporreflexia en piernas"],["Dolor al tocar la columna","dolor a la palpación de la columna"]],"p":[["Examen general de orina","Sangre e infección. Sin sangre no se descarta una piedra."],["Creatinina y electrolitos","Función renal antes de antiinflamatorio o contraste."],["Biometría","Infección."],["Prueba de embarazo","Mujer en edad fértil."]],"s":[["Cólico renal","Tomografía simple de baja dosis; ultrasonido en embarazo o jóvenes."],["Pielonefritis","Urocultivo; imagen si hay sepsis, sospecha de piedra o no mejora en 48-72 h."],["Cauda equina o absceso","Resonancia urgente; medir orina residual."],["Lumbalgia sin alarma","No necesita imagen."]],"d":[{"n":"Ketorolaco","p":"Cólico renal","x":"30 mg IV; luego cada 6 h. Máximo 5 días","w":"15 mg con 65 años o más, menos de 50 kg o daño renal. No dar con falla renal avanzada, sangrado, úlcera, anticoagulante, alergia a antiinflamatorios, deshidratación ni embarazo."},{"n":"Metamizol","p":"Alternativa al antiinflamatorio","x":"1 g IV muy lento cada 6-8 h. Máximo 4 g al día","w":"Si se pasa rápido baja la presión. No dar con alergia a pirazolonas, agranulocitosis previa o tercer trimestre."},{"n":"Paracetamol","p":"Si no puede usar antiinflamatorio","x":"1 g IV en 15 min cada 6 h. Máximo 4 g al día","w":"Con menos de 50 kg: 15 mg/kg por dosis. Con daño hepático, máximo 3 g al día."},{"n":"Tamsulosina","p":"Piedra de 5-10 mm en uréter distal","x":"0.4 mg VO al día, hasta 4 semanas","w":"Uso fuera de ficha. Puede causar mareo al pararse."},{"n":"Ceftriaxona","p":"Pielonefritis que se hospitaliza","x":"1 g IV cada 24 h","w":"Ajustar con el urocultivo. Con choque u obstrucción: antibiótico más amplio y drenaje."}],"t":["Inicia hace ___ con dolor en ___ (derecho/izquierdo), de inicio ___, intensidad ___/10, irradiado a ___, con ___.","Probable ___ (cólico renal / pielonefritis / lumbalgia mecánica), sin/con datos de complicación: ___.","Analgesia, orina y función renal, imagen según sospecha. Alta con datos de alarma si controla el dolor y tolera vía oral, o ingreso por ___."]},{"id":"hipoglucemia","n":"Azúcar baja","b":"hipoglucemia, glucosa baja, azúcar baja, mareo, temblor, desmayo, insulina, sulfonilurea, diabetes","g":["adulto","Riñón y metabolismo"],"f":["msd-hipoglucemia","msd-insulinoma","pi-hipoglucemia","nom-004"],"a":[["end-dm2","Diabetes tipo 2: diagnóstico e inicio"]],"c":[],"r":[["Glucosa menor de 70 mg/dL con síntomas, o menor de 54 mg/dL","Tratar ya con glucosa por vía oral si traga o por vía IV si no. Repetir la glucosa cada 15 min."],["Confusión, convulsión o no despierta","Glucosa capilar de inmediato. Si no hay vía IV, dar glucagón IM. Cuidar la vía aérea."],["Hipoglucemia por sulfonilurea o insulina de acción prolongada","Puede repetirse en horas. Vigilar la glucosa por más tiempo del que parece necesario."],["Glucosa baja sin diabetes ni medicamentos","Pensar en insulinoma, falla hepática o renal, sepsis o desnutrición."],["La glucosa no sube después del tratamiento","Buscar otra causa y valorar admisión con vigilancia continua."]],"q":[["¿Tiene diabetes?","diabetes"],["¿Usa insulina?","uso de insulina"],["¿Toma sulfonilurea, como glibenclamida o glimepirida?","uso de sulfonilurea"],["¿Comió poco o se saltó comidas?","ingesta escasa o ayuno prolongado"],["¿Tomó alcohol?","ingesta de alcohol"],["¿Vómito o diarrea?","vómito o diarrea"],["¿Temblor, sudor o palpitaciones antes de la confusión?","síntomas adrenérgicos"],["¿Se desmayó o tuvo una convulsión?","pérdida de la conciencia o convulsión"],["¿Dejó de tomar o cambió la dosis de su insulina?","omisión o cambio de la dosis de insulina"],["¿Tiene enfermedad del riñón o del hígado?","enfermedad renal o hepática"],["¿Tomó más pastillas de las indicadas?","ingesta de más medicamento de lo indicado"]],"e":[["Glucosa capilar menor de 70 mg/dL","glucosa capilar menor de 70 mg/dL"],["Sudoración o temblor","sudoración o temblor"],["Alteración de la conciencia u orientación","alteración de la conciencia u orientación"],["Déficit neurológico focal","déficit neurológico focal"],["Ictericia o hepatomegalia","ictericia o hepatomegalia"],["Pupilas dilatadas o aliento con olor a alcohol","pupilas dilatadas o aliento alcohólico"]],"p":[["Glucosa capilar","Repetir cada 15 min hasta llegar a 70 mg/dL o más."],["Glucosa plasmática y electrolitos","Confirma la cifra y revisa potasio y función renal."],["Creatinina, pruebas de función hepática y biometría","Causa renal, hepática o infecciosa."],["Gasometría y lactato","Si hay acidosis o choque."],["ECG","Arritmia o intervalo QT alargado."]],"s":[["Insulinoma","Glucosa e insulina en ayuno, con péptido C. Solo si hay hipoglucemia sin causa clara."],["Hipoglucemia por medicamento","Vigilancia prolongada de la glucosa y revisión de la dosis."],["Causa hepática o renal","Pruebas de función hepática y creatinina."],["Sepsis o desnutrición","Lactato, cultivos según la clínica."]],"d":[{"n":"Glucosa por boca","p":"Despierto y traga bien","x":"15-20 g VO (gel, jugo o 3-4 cucharaditas de azúcar en agua); repetir a los 15 min si sigue baja","w":"No dar nada por boca si está somnoliento. Después, un alimento con carbohidratos."},{"n":"Dextrosa al 50 %","p":"No puede tragar y hay vena","x":"50 mL IV (25 g); repetir si sigue baja","w":"Usar vena grande: si se sale, daña el tejido. Seguir con dextrosa al 5-10 %."},{"n":"Dextrosa al 10 %","p":"Alternativa al 50 %, con menos daño a la vena","x":"150-160 mL IV","w":"Vigilar volumen en falla cardiaca o renal."},{"n":"Glucagón","p":"No hay vena","x":"1 mg IM o SC","w":"Sirve poco con desnutrición, alcohol o daño hepático. No dar con insulinoma ni feocromocitoma. Provoca vómito."},{"n":"Tiamina","p":"Alcoholismo o desnutrición","x":"100 mg IV","w":"Antes o junto con la glucosa, sin retrasarla."}],"t":["Inicia hace ___ con síntomas de hipoglucemia, glucosa capilar de ___ mg/dL a las ___ h, uso de ___ (insulina o sulfonilurea), última comida hace ___.","Hipoglucemia ___ (por medicamento / sin causa aparente), a descartar ___.","Glucosa capilar cada ___ min, tratamiento según guía y revaloración en ___ h. Interconsulta a Endocrinología: ___."]},{"id":"potasio","n":"Potasio alto o bajo","b":"potasio, hiperpotasemia, hipopotasemia, hiperkalemia, K alto, K bajo, arritmia, debilidad","g":["adulto","Riñón y metabolismo"],"f":["msd-hiperk","ukka-hiperk","msd-hipok","nsw-potasio","nom-004"],"a":[["nef-hiperk","Potasio alto"]],"c":[["ckd-epi","CKD-EPI 2021 (TFG sin raza)"],["cockcroft-gault","Cockcroft-Gault (depuración de creatinina)"]],"r":[["Potasio de 6.5 mmol/L o más, o cambios en el ECG","Hiperpotasemia urgente: monitor, ECG y calcio IV de inmediato."],["Ondas T altas, QRS ancho o pulso lento","Mismo manejo urgente. El ECG manda más que la cifra."],["Potasio menor de 2.5 mmol/L o arritmia con potasio bajo","Reponer con monitor cardiaco continuo. Revisar magnesio."],["Debilidad que sube hasta parálisis","Puede ser potasio alto o bajo: potasio y ECG ya."],["Potasio alto con daño renal agudo o rabdomiólisis","Riesgo de arritmia. Tratar la causa y valorar diálisis si no responde."]],"q":[["¿Tiene enfermedad renal?","enfermedad renal"],["¿Toma espironolactona, IECA, ARA II o suplementos de potasio?","uso de espironolactona, IECA, ARA II o suplementos de potasio"],["¿Toma diuréticos o laxantes?","uso de diuréticos o laxantes"],["¿Vómito o diarrea prolongados?","vómito o diarrea prolongados"],["¿Debilidad en brazos o piernas?","debilidad muscular"],["¿Palpitaciones o desmayo?","palpitaciones o pérdida de la conciencia"],["¿Dolor muscular intenso u orina oscura?","dolor muscular intenso u orina oscura"],["¿Toma digoxina?","uso de digoxina"],["¿Toma antiinflamatorios no esteroideos?","uso de antiinflamatorios no esteroideos"],["¿Tiene diabetes tratada con insulina?","diabetes tratada con insulina"],["¿Sufrió aplastamiento, quemadura extensa o golpe grave?","trauma por aplastamiento, quemadura extensa o golpe grave"],["¿Ayuno o poca ingesta de alimentos?","ingesta escasa de alimentos"]],"e":[["Debilidad o parálisis flácida","debilidad o parálisis flácida"],["Arritmia o pulso irregular","arritmia o pulso irregular"],["Bradicardia","bradicardia"],["Edema de piernas","edema de piernas"],["Dolor muscular a la palpación","dolor muscular a la palpación"],["Deshidratación","signos de deshidratación"]],"p":[["ECG de 12 derivaciones","Ondas T altas, QRS ancho u onda P ausente si hay potasio alto. Aplanamiento de T u onda U si es bajo."],["Potasio sérico en muestra no hemolizada","Una muestra hemolizada da falsa hiperpotasemia. Repetir si hay duda."],["Creatinina, glucosa y gasometría","Causa renal, acidosis y glucemia."],["Magnesio","Si está bajo, el potasio no se corrige."],["CK","Si hay dolor muscular o orina oscura."]],"s":[["Hiperpotasemia por daño renal o medicamentos","Creatinina, gasometría y revisión de medicamentos."],["Hipopotasemia por pérdida digestiva o diurético","Magnesio, potasio urinario y gasometría."],["Rabdomiólisis","CK y examen de orina para mioglobina."],["Seudohiperpotasemia","Repetir el potasio en muestra no hemolizada."]],"d":[{"n":"Gluconato de calcio al 10 %","p":"Potasio alto con cambios en el ECG","x":"10-20 mL IV en 5-10 min; repetir si el ECG sigue alterado","w":"Protege el corazón, no baja el potasio. Cuidado si toma digoxina. No mezclar con bicarbonato."},{"n":"Insulina rápida + dextrosa","p":"Potasio alto, para meterlo a la célula","x":"5-10 UI IV con 50 mL de dextrosa al 50 %; seguir con dextrosa al 10 % a 50 mL/h","w":"Medir la glucosa cada hora: la hipoglucemia puede tardar horas. Si la glucosa ya pasa de 250 mg/dL, dar la insulina sin dextrosa."},{"n":"Salbutamol nebulizado","p":"Junto con la insulina","x":"10-20 mg nebulizados en 10 min","w":"Es más que la dosis de asma. Da taquicardia: evitar con infarto o angina."},{"n":"Cloruro de potasio IV","p":"Potasio bajo con arritmia, debilidad o que no tolera la vía oral","x":"No más de 10 mEq/h; por vena periférica, no más de 40 mEq/L","w":"Nunca en bolo ni sin diluir: causa paro. Con monitor y confirmando que orina. Corregir el magnesio."},{"n":"Potasio por boca","p":"Potasio bajo sin síntomas graves ni cambios en el ECG","x":"20-80 mEq al día, repartidos","w":"Irrita el estómago: con alimento. Cuidado con daño renal, IECA, ARA II o espironolactona."}],"t":["Inicia hace ___ con ___. Potasio de ___ mmol/L a las ___ h, ECG con ___.","Trastorno de potasio ___ (alto / bajo) por probable ___, con arritmia ___ (sí / no).","Monitor cardiaco, ECG seriado y potasio de control en ___ h. Tratamiento según causa. Interconsulta: ___."]},{"id":"sodio","n":"Sodio alto o bajo","b":"sodio, hiponatremia, hipernatremia, natremia, sed, confusión, convulsión, diabetes insípida","g":["adulto","Riñón y metabolismo"],"f":["msd-hiponatremia","ese-hipona","pmc-hipona-2016","aafp-sodio-2015","nom-004"],"a":[["nef-hipona","Sodio bajo"]],"c":[["sodio-corregido","Sodio corregido por hiperglucemia"],["adrogue-madias","Fórmula de Adrogué-Madias"],["deficit-agua","Déficit de agua libre"]],"r":[["Sodio menor de 120 mEq/L con confusión, convulsión o coma","Hiponatremia grave: solución salina hipertónica y vigilancia estrecha. Consultar al adscrito."],["Corrección de más de 8 mEq/L en 24 h (10 si el riesgo es bajo)","Riesgo de desmielinización. Vigilar el sodio cada 2 a 4 h."],["Sodio mayor de 160 mEq/L con alteración de la conciencia","Hipernatremia grave: corregir despacio y vigilar."],["Orina muy abundante con sodio alto","Pensar en diabetes insípida. Vigilar la diuresis y el sodio."],["Hiponatremia de inicio rápido con síntomas graves","Riesgo de edema cerebral: tratamiento urgente con monitor."]],"q":[["¿Sed muy intensa?","sed intensa"],["¿Orina mucho, sobre todo de noche?","poliuria o nicturia"],["¿Vómito o diarrea?","vómito o diarrea"],["¿Toma diuréticos?","uso de diuréticos"],["¿Toma ISRS o carbamazepina?","uso de ISRS o carbamazepina"],["¿Toma mucha agua en poco tiempo?","ingesta excesiva de agua"],["¿Confusión, somnolencia o convulsión?","alteración de la conciencia o convulsión"],["¿Dolor de cabeza o náusea?","cefalea o náusea"],["¿Tiene insuficiencia cardiaca, cirrosis o enfermedad renal?","insuficiencia cardiaca, cirrosis o enfermedad renal"],["¿Tuvo cirugía reciente?","cirugía reciente"],["¿Toma desmopresina o tiene diabetes insípida?","uso de desmopresina o diabetes insípida"],["¿Tuvo pérdida importante de líquidos, quemaduras o sudor excesivo?","pérdida importante de líquidos"]],"e":[["Edema o ascitis","edema o ascitis"],["Mucosas secas o deshidratación","mucosas secas o deshidratación"],["Alteración de la conciencia u orientación","alteración de la conciencia u orientación"],["Hipotensión o taquicardia","hipotensión o taquicardia"],["Déficit neurológico focal","déficit neurológico focal"]],"p":[["Sodio y glucosa en plasma","La glucosa alta baja el sodio: corregirlo antes de decidir."],["Osmolalidad en plasma y en orina","Clasifica la causa."],["Sodio, potasio y creatinina en orina","Distingue causa renal y volumen."],["Cortisol matutino y TSH","Hipotiroidismo o insuficiencia suprarrenal."]],"s":[["Hiponatremia hipovolémica","Sodio urinario y respuesta al volumen."],["Hiponatremia por secreción inadecuada de hormona antidiurética","Osmolalidad urinaria alta, con sodio urinario alto."],["Diabetes insípida","Osmolalidad plasmática alta con orina diluida. Confirmar con el adscrito."],["Hiponatremia por agua en exceso","Antecedente de ingesta de agua y osmolalidad urinaria baja."]],"d":[{"n":"Solución salina al 3 %","p":"Sodio bajo con convulsión, coma o vómito con somnolencia","x":"100-150 mL IV en 10-20 min; repetir según respuesta","w":"La meta es quitar los síntomas: suelen bastar 4-6 mEq/L. Medir el sodio después de cada bolo."},{"n":"Límite de corrección","p":"Sodio bajo crónico o de tiempo desconocido","x":"No subir más de 8-10 mEq/L en 24 h","w":"Con alcoholismo, desnutrición, daño hepático o potasio bajo, no pasar de 8. Si se corrige de más, avisar al adscrito."},{"n":"Restricción de líquidos","p":"Sodio bajo por secreción inadecuada, sin síntomas graves","x":"Restringir líquidos y tratar la causa","w":"No restringir si está deshidratado: ahí se dan líquidos."},{"n":"Agua por boca o dextrosa al 5 %","p":"Sodio alto","x":"Bajar no más de 0.5 mEq/L por hora y 8-10 mEq/L en 24 h","w":"Calcular el déficit de agua. Con presión baja, primero solución salina."}],"t":["Inicia hace ___ con ___, sodio de ___ mEq/L a las ___ h, osmolalidad de ___ mOsm/kg.","Trastorno de sodio ___ (alto / bajo) por probable ___, con síntomas ___ (sí / no).","Monitor de sodio cada ___ h, límite de corrección de ___ mEq/L en 24 h. Restricción de líquidos o tratamiento según causa. Interconsulta: ___."]},{"id":"orina-poca","n":"Orina poco o no puede orinar","b":"orina escasa, oliguria, anuria, no orina, retención urinaria, sonda, insuficiencia renal, lesión renal aguda, globo vesical","g":["adulto","Riñón y metabolismo"],"f":["msd-lra","msd-hiperk","aafp-hpb-2023","nom-004"],"a":[["nef-hiperk","Potasio alto"]],"c":[["ckd-epi","CKD-EPI 2021 (TFG sin raza)"],["cockcroft-gault","Cockcroft-Gault (depuración de creatinina)"]],"r":[["Orina menos de 0.5 mL/kg/h por 6 h o más","Lesión renal aguda: valorar la causa y la sonda. Vigilar la diuresis cada hora."],["Globo vesical doloroso sin salida de orina","Retención aguda: sonda vesical y vigilar la diuresis."],["Potasio de 6.5 mmol/L o más, o cambios en el ECG","Hiperpotasemia urgente: calcio IV, monitor y ECG."],["Acidosis grave, potasio que no responde, edema pulmonar o confusión por urea","Diálisis urgente: consultar a Nefrología de inmediato."],["Creatinina que sube 0.3 mg/dL en 48 h, o a 1.5 veces la basal en 7 días","Lesión renal aguda: hospitalizar."]],"q":[["¿Casi no orina?","orina escasa"],["¿Dolor o sensación de vejiga llena sin poder orinar?","retención urinaria"],["¿Tiene próstata agrandada o cirugía urológica previa?","hiperplasia prostática o cirugía urológica previa"],["¿Tiene sonda vesical?","sonda vesical"],["¿Vómito, diarrea o poca ingesta de líquidos?","pérdida de líquidos o ingesta escasa"],["¿Tomó antiinflamatorios, IECA o ARA II?","uso de antiinflamatorios, IECA o ARA II"],["¿Tiene diabetes, hipertensión o enfermedad renal?","diabetes, hipertensión o enfermedad renal"],["¿Tuvo infección o sepsis recientes?","infección o sepsis recientes"],["¿Fiebre o dolor en la espalda baja?","fiebre o dolor lumbar"],["¿Hinchazón de piernas o falta de aire?","edema o disnea"],["¿Contraste yodado o cirugía mayor recientes?","contraste yodado o cirugía mayor recientes"],["¿Toma litio o aminoglucósidos?","uso de litio o aminoglucósidos"]],"e":[["Globo vesical a la palpación","globo vesical a la palpación"],["Edema de piernas","edema de piernas"],["Estertores","estertores"],["Hipotensión","hipotensión"],["Dolor en flanco","dolor en flanco"],["Mucosas secas","mucosas secas"]],"p":[["Creatinina y nitrógeno ureico","Base para clasificar la lesión renal."],["Potasio, sodio y bicarbonato","Hiperpotasemia y acidosis."],["Biometría y química sanguínea","Causa infecciosa y función general."],["Examen general de orina","Sedimento y cilindros."],["Ultrasonido de vías urinarias","Hidronefrosis, retención o litiasis."]],"s":[["Retención urinaria","Ultrasonido de vejiga y revisión de la sonda."],["Lesión renal prerrenal","Sodio urinario y respuesta al volumen."],["Lesión renal intrínseca","Sedimento, proteinuria y valoración con Nefrología."],["Obstrucción alta","Ultrasonido con hidronefrosis."]],"d":[{"n":"Gluconato de calcio al 10 %","p":"Potasio alto con cambios en el ECG","x":"10-20 mL IV en 5-10 min","w":"Protege el corazón, no baja el potasio. Cuidado si toma digoxina."},{"n":"Insulina rápida + dextrosa","p":"Potasio alto","x":"5-10 UI IV con 50 mL de dextrosa al 50 %","w":"Medir la glucosa cada hora. En falla renal la insulina dura más."},{"n":"Tamsulosina","p":"Retención por próstata, al colocar la sonda","x":"0.4 mg VO al día","w":"Mareo al pararse. Avisar si tendrá cirugía de cataratas."},{"n":"Solución balanceada","p":"Lesión renal por falta de volumen","x":"Bolos de 250-500 mL IV y revalorar","w":"Suspender si hay estertores o edema. No forzar la orina con diurético si está seco."},{"n":"Suspender nefrotóxicos","p":"Toda lesión renal aguda","x":"Quitar antiinflamatorios, IECA, ARA II, aminoglucósidos y metformina","w":"Ajustar la dosis de los demás fármacos a la función renal."}],"t":["Inicia hace ___ con orina de ___ mL en ___ h, sonda ___ (sí / no), creatinina de ___ mg/dL.","Lesión renal aguda ___ (prerrenal / renal / posrenal) por probable ___.","Diuresis y creatinina cada ___ h, potasio de control en ___ h. Sonda o tratamiento según causa. Interconsulta a Nefrología: ___."]},{"id":"testiculo","n":"Dolor en el testículo","b":"testículo, escroto, torsión testicular, epididimitis, dolor escrotal, hinchazón escrotal","g":["adulto","Riñón y metabolismo"],"f":["msd-torsion-testicular","cdc-epididimitis","aafp-torsion-2006","ficha-ketorolaco","ficha-morfina","nom-004"],"a":[],"c":[],"r":[["Dolor súbito e intenso en el testículo, con náusea o testículo alto","Torsión: cirugía en menos de 6 h. No retrasar por estudios si la clínica es clara."],["Testículo horizontal o en posición alta, sin reflejo cremastérico","Torsión probable: urología de inmediato."],["Hinchazón con fiebre","Descartar torsión antes de pensar en epididimitis."],["Dolor testicular después de un golpe, con hematoma","Valorar ruptura testicular: ultrasonido y urología."],["Dolor escrotal con fiebre alta y sonda urinaria","Pensar en infección complicada o absceso."]],"q":[["¿Dolor de inicio súbito?","inicio súbito del dolor"],["¿Náusea o vómito?","náusea o vómito"],["¿Fiebre?","fiebre"],["¿Ardor al orinar o secreción por el pene?","disuria o secreción uretral"],["¿Golpe o trauma en la zona?","trauma escrotal"],["¿Dolor parecido antes que se quitó solo?","episodios previos de dolor que se resolvieron solos"],["¿Pareja sexual nueva o relaciones sin protección?","pareja nueva o relaciones sin protección"],["¿Aumento de tamaño o hinchazón del testículo?","aumento de volumen escrotal"],["¿Dolor en la ingle o en el abdomen bajo?","dolor inguinal o abdominal bajo"],["¿Sangre en la orina?","hematuria"],["¿Tiene diabetes?","diabetes"],["¿Hizo un esfuerzo intenso o levantó peso antes del dolor?","esfuerzo intenso previo"]],"e":[["Testículo en posición alta u horizontal","testículo en posición alta u horizontal"],["Reflejo cremastérico presente","reflejo cremastérico"],["Epidídimo engrosado y doloroso","epidídimo engrosado y doloroso"],["Escroto rojo o caliente","escroto rojo o caliente"],["Hidrocele o masa escrotal","hidrocele o masa escrotal"]],"p":[["Ultrasonido Doppler de testículos","Flujo testicular. No retrasar la cirugía si la clínica es clara."],["Examen general de orina","Hematuria, leucocitos y nitritos."],["Urocultivo y pruebas de infecciones de transmisión sexual","Si se sospecha epididimitis."],["Biometría y proteína C reactiva","Respuesta inflamatoria."]],"s":[["Torsión testicular","Urología de inmediato. Cirugía en menos de 6 h."],["Epididimitis","Urocultivo y pruebas de infecciones de transmisión sexual."],["Torsión del apéndice testicular","Dolor localizado y flujo normal en el Doppler."],["Orquitis","Fiebre con antecedente viral o paperas. Doppler y valoración por Urología."]],"d":[{"n":"Ketorolaco","p":"Dolor","x":"30 mg IV; luego cada 6 h. Máximo 120 mg al día y 5 días","w":"15 mg (máximo 60 mg al día) con 65 años o más, menos de 50 kg o daño renal. No dar con sangrado, úlcera, anticoagulante o alergia a antiinflamatorios."},{"n":"Morfina","p":"Dolor intenso","x":"4 a 6 mg IV en 4-5 min; revalorar a los 15 min antes de repetir","w":"No retrasa ni oculta el diagnóstico de torsión. Vigilar respiración."},{"n":"Ceftriaxona + doxiciclina","p":"Epididimitis con sospecha de transmisión sexual","x":"Ceftriaxona 500 mg IM una vez + doxiciclina 100 mg VO cada 12 h por 10 días","w":"Solo después de descartar torsión. Tratar a la pareja."}],"t":["Inicia hace ___ con dolor en el testículo ___ (izquierdo / derecho), de inicio ___, intensidad ___/10, náusea ___, fiebre ___.","Dolor testicular a descartar torsión, epididimitis u otra causa.","Urología de inmediato si hay sospecha de torsión, con ultrasonido Doppler. Hora de inicio del dolor: ___. Interconsulta: ___."]},{"id":"tce","n":"Golpe en la cabeza","b":"trauma de cráneo, TCE, golpe en la cabeza, conmoción, hematoma epidural, subdural, Glasgow, pupila dilatada","g":["adulto","Trauma y piel"],"f":["btf-2016","msd-tce","mdcalc-cchr","crash3","pmc-hiperosmolar","pmc-ee-2020","ficha-paracetamol","nom-004"],"a":[["urg-tce","Trauma de cráneo en el adulto"]],"c":[["glasgow","Escala de coma de Glasgow"],["pam","Presión arterial media"]],"r":[["Glasgow de 8 o menos","Asegurar la vía aérea antes de la tomografía y avisar a Neurocirugía."],["Pupila dilatada que no responde, postura anormal o pulso lento con presión alta","Herniación: cabecera a 30°, solución hipertónica o manitol y Neurocirugía ya."],["PAS menor de 110 o SatO2 menor de 90 %","Corregir ya: empeoran mucho el pronóstico. Buscar sangrado en otro lado."],["Toma anticoagulante","Tomografía aunque se vea bien, y revertir si hay sangrado."],["Convulsión, vómito repetido o baja el Glasgow 2 puntos","Tomografía de inmediato, o repetirla."],["Líquido claro por nariz u oído, ojos de mapache o moretón detrás de la oreja","Fractura de base de cráneo: tomografía y nada por la nariz."]],"q":[["¿Perdió el conocimiento?","pérdida de conocimiento"],["¿Olvidó lo que pasó?","amnesia del evento"],["¿Vomitó 2 veces o más?","dos o más vómitos"],["¿Convulsionó?","convulsión después del golpe"],["¿El dolor de cabeza va en aumento?","cefalea progresiva"],["¿Toma anticoagulante o antiagregante?","uso de anticoagulante o antiagregante"],["¿Tomó alcohol o drogas?","consumo de alcohol o drogas"],["¿Se golpeó también en días pasados?","otro golpe reciente en la cabeza"],["¿Fue atropellado, expulsado o cayó de más de 1 m?","mecanismo peligroso"],["¿Le duele el cuello?","dolor cervical"]],"e":[["Glasgow menor de 15 a las 2 h","Glasgow menor de 15 a las 2 h"],["Pupilas de distinto tamaño","anisocoria"],["Déficit de fuerza","déficit motor"],["Hundimiento o herida con hueso visible","fractura de cráneo hundida o abierta"],["Datos de fractura de base de cráneo","datos de fractura de base de cráneo"],["Dolor en la línea media del cuello","dolor cervical en la línea media"]],"p":[["Tomografía de cráneo simple","A todo Glasgow menor de 15 a las 2 h, 65 años o más, anticoagulado o con regla canadiense positiva."],["Tomografía de columna cervical","Si hay dolor, déficit o Glasgow bajo."],["Glucosa capilar","Antes de atribuir la confusión al golpe."],["Biometría, coagulación y sodio","Sobre todo si toma anticoagulante o hay sangrado."],["Tipo y cruce","Si puede ir a quirófano."]],"s":[["Hematoma epidural","Lúcido y luego se deteriora: tomografía y quirófano."],["Hematoma subdural","Anciano, alcohol o anticoagulante: tomografía aunque el golpe sea leve."],["Conmoción","Tomografía normal o no indicada; reposo y datos de alarma por escrito."],["Lesión de otra parte que explica la presión baja","El trauma de cráneo aislado casi nunca baja la presión."]],"d":[{"n":"Solución salina al 3 %","p":"Herniación o presión intracraneal alta","x":"2 mL/kg IV en 10-20 min","w":"Vigilar que el sodio no pase de 155 mEq/L. Es la mejor opción si la presión está baja.","c":[2,2,0,"mL"]},{"n":"Manitol al 20 %","p":"Herniación con buena presión","x":"0.25-1 g/kg IV en 30-60 min; más rápido si hay herniación","w":"No dar con presión baja o anuria. Requiere sonda vesical.","c":[0.25,1,0,"g"]},{"n":"Ácido tranexámico","p":"Glasgow de 9 a 15 con sangrado en la tomografía, en las primeras 3 h","x":"1 g IV en 10 min y luego otro gramo en infusión de 8 h","w":"Decidir con Neurocirugía. No después de 3 h."},{"n":"Levetiracetam","p":"Convulsión que no cede con benzodiacepina","x":"60 mg/kg IV en 10-15 min. Máximo 4 500 mg","w":"Primero lorazepam o midazolam. Ajustar el mantenimiento por función renal.","c":[60,60,4500,"mg"]},{"n":"Paracetamol","p":"Dolor o fiebre","x":"1 g IV en 15 min cada 6 h. Máximo 4 g al día","w":"Evitar antiinflamatorios hasta descartar sangrado. No dar corticoides: aumentan la mortalidad."}],"t":["Sufre golpe en la cabeza por ___ a las ___ h, con pérdida de conocimiento de ___ min, amnesia de ___ min, vómito ___ veces. Glasgow inicial ___ (O__ V__ M__), a las 2 h ___. Pupilas ___.","Trauma craneoencefálico ___ (leve, moderado o grave) con tomografía ___.","Vigilancia neurológica cada ___ h, cabecera a 30°, tomografía a las ___ h. Alta con acompañante y datos de alarma por escrito, o interconsulta a Neurocirugía: ___."]},{"id":"quemadura","n":"Quemadura","b":"quemadura, quemado, Parkland, fuego, agua hirviendo, electricidad, inhalación de humo, monóxido","g":["adulto","Trauma y piel"],"f":["msd-quemaduras","aafp-quemaduras-2025","msd-co","ficha-morfina","ficha-paracetamol","cdc-tetanos","nom-004"],"a":[],"c":[["parkland","Fórmula de Parkland"]],"r":[["Hollín en la boca, voz ronca, estridor o quemadura en la cara","Intubar temprano: la vía aérea se cierra en horas."],["Estuvo en un lugar cerrado con humo, confusión o cefalea","Oxígeno al 100 % y carboxihemoglobina. La oximetría sale falsamente normal."],["20 % o más de la superficie corporal","Líquidos con cálculo, sonda vesical y traslado a unidad de quemados."],["Quemadura que rodea el tórax o un miembro","Puede cortar la respiración o la circulación: escarotomía con Cirugía."],["Quemadura eléctrica","ECG, CPK y orina: el daño por dentro es mayor que el que se ve."],["Quemadura en cara, manos, pies, genitales o articulaciones","Valoración en unidad de quemados aunque sea chica."]],"q":[["¿Fue en un lugar cerrado o con humo?","exposición a humo en lugar cerrado"],["¿Fue con electricidad?","quemadura eléctrica"],["¿Fue con una sustancia química?","quemadura química"],["¿Tiene la voz ronca o falta de aire?","disfonía o disnea"],["¿Perdió el conocimiento?","pérdida de conocimiento"],["¿Se cayó o se golpeó también?","trauma asociado"],["¿Pasaron más de 5 años de su última vacuna de tétanos?","última vacuna antitetánica hace más de 5 años"],["¿Tiene diabetes, falla cardiaca o renal?","diabetes, falla cardiaca o renal"],["¿Está embarazada?","embarazo"],["¿La historia no cuadra o alguien lo lastimó?","sospecha de agresión"]],"e":[["Hollín o pelo nasal quemado","hollín o vibrisas quemadas"],["Estridor o voz ronca","estridor o disfonía"],["Ampollas dolorosas con fondo rosado","quemadura de segundo grado"],["Piel blanca, acartonada y sin dolor","quemadura de tercer grado"],["Quemadura que rodea tórax o un miembro","quemadura circunferencial"],["Pulsos distales débiles","pulsos distales disminuidos"]],"p":[["Superficie corporal quemada","Regla de los 9 o la palma (1 %). No contar el primer grado."],["Biometría, química, electrolitos y CPK","Base para la reanimación y para rabdomiólisis."],["Gasometría con carboxihemoglobina y lactato","Si hubo humo. Lactato muy alto: pensar en cianuro."],["ECG","En toda quemadura eléctrica."],["Diuresis por hora","Es la guía de los líquidos."]],"s":[["Inhalación de humo","Carboxihemoglobina, broncoscopia y vía aérea temprana."],["Intoxicación por monóxido","Carboxihemoglobina; oxígeno al 100 %."],["Rabdomiólisis","CPK y orina oscura, sobre todo si fue eléctrica."],["Síndrome compartimental","Dolor al estirar, tensión y pulso débil."]],"d":[{"n":"Ringer lactato","p":"20 % o más de superficie quemada","x":"2 mL/kg por cada 1 % quemado, en las primeras 24 h; la mitad en las primeras 8 h desde la quemadura","w":"La guía de 2025 inicia con 2 mL y Parkland clásico con 4: confirmar cuál usa el hospital. La calculadora de abajo usa Parkland clásico (4 mL). Ajustar a la orina, no a la fórmula."},{"n":"Meta de orina","p":"Toda reanimación","x":"0.5 mL/kg por hora","w":"Si orina más, bajar los líquidos: el exceso causa edema y síndrome compartimental.","c":[0.5,0.5,0,"mL/h"]},{"n":"Morfina","p":"Dolor","x":"2 a 4 mg IV lento; repetir cada 5-15 min","w":"Siempre IV, no IM: se absorbe mal. Vigilar respiración."},{"n":"Paracetamol","p":"Dolor, junto con opioide","x":"1 g IV o VO cada 6 h. Máximo 4 g al día","w":"Con menos de 50 kg: 15 mg/kg por dosis."},{"n":"Enfriar y cubrir","p":"Primeras 3 h","x":"Agua corriente fresca 20 min y cubrir con apósito limpio","w":"No usar hielo. En quemaduras grandes, cuidar que no se enfríe. El antibiótico preventivo no se da."},{"n":"Vacuna e inmunoglobulina antitetánica","p":"Según esquema","x":"Vacuna si pasaron 5 años o más; inmunoglobulina 250 UI IM si el esquema es incompleto o desconocido","w":"Aplicarlas en sitios distintos."}],"t":["Quemadura por ___ a las ___ h, en ___ (lugar abierto o cerrado). Superficie quemada ___ %, de segundo grado ___ % y tercero ___ %, en ___. Peso ___ kg.","Quemadura de ___ grado de ___ % de superficie corporal, por ___, con ___ (inhalación de humo o sin ella).","Líquidos: ___ mL en 24 h, ___ mL/h las primeras 8 h desde las ___ h. Meta de orina ___ mL/h. Analgesia, curación y tétanos. Traslado a unidad de quemados: ___."]},{"id":"herida","n":"Herida o mordedura","b":"herida, cortada, laceración, sutura, puntos, mordedura de perro, gato, rabia, tétanos, lidocaína","g":["adulto","Trauma y piel"],"f":["umem-lidocaina","aafp-mordeduras-2023","ops-rabia-2025","cdc-tetanos","ficha-paracetamol","nom-004"],"a":[],"c":[],"r":[["Sangrado que brota a chorro","Presión directa; torniquete si es brazo o pierna y no cede. Cirugía."],["Dedo o mano sin sensibilidad, sin fuerza o sin pulso","Lesión de nervio, tendón o arteria: no cerrar, avisar a Ortopedia o Cirugía."],["Mordedura de perro, gato, murciélago o animal silvestre","Lavar 15 min con agua y jabón, y valorar rabia hoy mismo."],["Herida sobre una articulación o con hueso visible","Pensar en articulación o fractura abierta: radiografía y Ortopedia."],["Herida por puñetazo en la boca de otro","Infecta la articulación de la mano: explorar, antibiótico y Ortopedia."],["Dolor desproporcionado, gas o piel morada","Fascitis necrosante: Cirugía urgente."]],"q":[["¿Fue hace más de 12 horas?","herida de más de 12 h de evolución"],["¿Fue mordedura de animal?","mordedura de animal"],["¿El animal es silvestre, desconocido o actuaba raro?","animal silvestre, desconocido o con conducta anormal"],["¿El animal se escapó o murió?","animal no localizable o muerto"],["¿Se le durmió o no puede mover algo?","pérdida de sensibilidad o movimiento"],["¿Pudo quedar vidrio, metal o madera dentro?","posible cuerpo extraño"],["¿Pasaron más de 5 años de su última vacuna de tétanos?","última vacuna antitetánica hace más de 5 años"],["¿Es alérgico a la lidocaína o la penicilina?","alergia a lidocaína o penicilina"],["¿Tiene diabetes o defensas bajas?","diabetes o inmunosupresión"],["¿Alguien lo lastimó a propósito?","agresión"]],"e":[["Sangrado activo","sangrado activo"],["Tendón, hueso o grasa a la vista","exposición de tendón, hueso o tejido profundo"],["Sensibilidad disminuida después de la herida","hipoestesia distal"],["Debilidad al mover contra resistencia","debilidad distal a la herida"],["Cuerpo extraño visible","cuerpo extraño visible"],["Enrojecimiento, pus o calor","datos de infección local"]],"p":[["Exploración con luz y sin sangrado","Ver el fondo de la herida en todo el movimiento del dedo o la articulación."],["Radiografía","Vidrio, metal, fractura o mordida de gato profunda en la mano."],["Llenado capilar y pulsos distales","Antes y después de cerrar."],["Datos del animal y su dueño","Observar perro o gato 10 días si se puede."]],"s":[["Lesión de tendón o nervio","Exploración formal por Ortopedia o Cirugía de mano."],["Herida infectada","Abrir, lavar y cultivar; no suturar."],["Riesgo de rabia","Clasificar la exposición y avisar a Epidemiología."]],"d":[{"n":"Lidocaína sin epinefrina","p":"Anestesia local","x":"Hasta 4 mg/kg infiltrada. Máximo 300 mg","w":"Al 1 % son 10 mg por mL; al 2 %, 20 mg por mL. Aspirar antes de inyectar. Zumbido o sabor metálico: suspender.","c":[4,4,300,"mg","Máximo total"]},{"n":"Lidocaína con epinefrina","p":"Anestesia con menos sangrado","x":"Hasta 7 mg/kg infiltrada. Máximo 500 mg","w":"Lo clásico es evitarla en dedos, nariz, orejas y pene: decidir con el adscrito.","c":[7,7,500,"mg","Máximo total"]},{"n":"Amoxicilina-clavulanato","p":"Mordedura en mano, de gato, profunda o en paciente con defensas bajas","x":"875/125 mg VO cada 12 h","w":"Preventivo, 3 a 5 días. Preguntar alergia a penicilina."},{"n":"Inmunoglobulina antirrábica","p":"Exposición grave a rabia, sin vacuna previa","x":"20 UI/kg infiltrada en la herida, una vez","w":"Todo lo que quepa en la herida. Nunca en el mismo sitio que la vacuna.","c":[20,20,0,"UI"]},{"n":"Vacuna antirrábica","p":"Exposición a rabia","x":"1 dosis IM en el deltoides, con el esquema que marque Epidemiología","w":"Nunca en el glúteo. El embarazo no la contraindica."},{"n":"Vacuna e inmunoglobulina antitetánica","p":"Según esquema","x":"Vacuna si pasaron 5 años o más (10 si es limpia); inmunoglobulina 250 UI IM si es sucia y el esquema es incompleto","w":"Aplicarlas en sitios distintos."}],"t":["Herida en ___ de ___ cm, por ___, hace ___ h. Mecanismo ___. Sensibilidad ___, movilidad ___, llenado capilar ___ s. Última vacuna de tétanos: ___.","Herida ___ (limpia, contaminada o por mordedura) en ___, con lesión de ___.","Lavado con ___ mL, anestesia con ___, cierre con ___ puntos de ___ (o cierre diferido). Tétanos: ___. Rabia: ___. Retiro de puntos en ___ días."]},{"id":"articulacion","n":"Articulación hinchada o dolor al moverla","b":"articulación hinchada, rodilla hinchada, gota, artritis séptica, dedo gordo, monoartritis, pseudogota, líquido sinovial","g":["adulto","Trauma y piel"],"f":["msd-artritis-septica","idsa-piel-2014","msd-gota","msd-cppd","acr-gota-2020","ficha-ketorolaco","nom-004"],"a":[],"c":[],"r":[["Fiebre con una articulación roja que no puede mover","Artritis séptica: puncionar antes del antibiótico y avisar a Ortopedia hoy."],["Prótesis en esa articulación","Ortopedia antes de puncionar."],["Golpe con deformidad o miembro frío","Luxación o fractura: revisar pulso, alinear y radiografía."],["Usa drogas inyectadas, tiene diabetes o defensas bajas","Riesgo alto de infección, aunque no tenga fiebre."],["Varias articulaciones con lesiones en la piel","Pensar en gonococo o endocarditis: hemocultivos."],["Toma anticoagulante y se hinchó de golpe","Sangre en la articulación: INR y punción con el adscrito."]],"q":[["¿Fiebre o escalofrío?","fiebre o escalofrío"],["¿Empezó de golpe en la noche o la madrugada?","inicio súbito nocturno"],["¿Ya le había pasado?","episodios previos de artritis"],["¿Es el dedo gordo del pie?","afección de la primera metatarsofalángica"],["¿Se golpeó?","trauma reciente"],["¿Comió mucha carne, mariscos o tomó alcohol?","transgresión dietética o alcohol"],["¿Toma diurético o ácido acetilsalicílico?","uso de diurético o ácido acetilsalicílico"],["¿Secreción genital o pareja sexual nueva?","secreción genital o pareja sexual nueva"],["¿Le han inyectado u operado esa articulación?","infiltración o cirugía articular previa"],["¿Tiene daño renal o úlcera?","enfermedad renal o úlcera péptica"]],"e":[["Derrame en la articulación","derrame articular"],["Calor y enrojecimiento","calor y enrojecimiento articular"],["Dolor con el mínimo movimiento","dolor con el mínimo movimiento"],["Tofos","tofos"],["Pústulas o lesiones en la piel","lesiones cutáneas"],["Dolor solo al mover contra resistencia","dolor periarticular"]],"p":[["Punción articular","Células, Gram, cultivo y cristales. Es el estudio que decide."],["Biometría, PCR y creatinina","La creatinina define qué fármaco puede tomar."],["Radiografía","Fractura, calcificación o daño previo."],["Hemocultivos","Con fiebre o sospecha de infección."],["Ácido úrico","Puede salir normal durante el ataque de gota."]],"s":[["Artritis séptica","Líquido con más de 50 000 células sugiere infección, pero menos no la descarta. Tener cristales tampoco."],["Gota","Cristales de urato en el líquido."],["Pseudogota","Rodilla o muñeca en ancianos; cristales de pirofosfato."],["Infección por gonococo","Cultivo o PCR de garganta, recto y genitales."]],"d":[{"n":"Vancomicina","p":"Sospecha de artritis séptica con cocos grampositivos o sin Gram","x":"15 mg/kg IV cada 12 h (cerca de 1 g)","w":"Después de puncionar. No más de 1 g por hora. Ajustar por función renal y niveles.","c":[15,15,0,"mg","Cada dosis"]},{"n":"Ceftriaxona","p":"Sospecha de gonococo o gramnegativos","x":"1 g IV cada 24 h","w":"Preguntar alergia. Tratar también clamidia y a la pareja."},{"n":"Colchicina","p":"Gota en las primeras 36 h","x":"1.2 mg VO y 0.6 mg una hora después","w":"No dar con falla renal o hepática grave, ni con claritromicina. Da diarrea."},{"n":"Prednisona","p":"Gota, si no puede usar antiinflamatorio ni colchicina","x":"0.5 mg/kg VO al día por 5-7 días","w":"Descartar infección antes. Sube la glucosa.","c":[0.5,0.5,0,"mg","Dosis al día"]},{"n":"Ketorolaco","p":"Gota sin daño renal","x":"30 mg IV cada 6 h. Máximo 120 mg al día y 5 días","w":"15 mg (máximo 60 mg al día) con 65 años o más, menos de 50 kg o daño renal. No dar con úlcera, sangrado, anticoagulante o falla renal avanzada."}],"t":["Inicia hace ___ con dolor e hinchazón en ___, de inicio ___, con fiebre de ___ °C. Arco de movimiento ___. Episodios previos: ___.","Monoartritis aguda de ___, a descartar artritis séptica. Líquido: ___ células, Gram ___, cristales ___.","Punción, cultivos y ___ (antibiótico o antiinflamatorio). Lavado quirúrgico con Ortopedia: ___. Revaloración en ___ h."]},{"id":"piel","n":"Piel roja, caliente o con pus","b":"celulitis, absceso, erisipela, fascitis necrosante, infección de piel, pus, pie diabético","g":["adulto","Trauma y piel"],"f":["idsa-piel-2014","msd-sjs","nom-004"],"a":[["inf-sepsis","Sepsis y choque séptico"]],"c":[["qsofa","qSOFA"]],"r":[["Dolor mucho mayor de lo que se ve, gas, ampollas o piel morada","Fascitis necrosante: Cirugía ya. No esperar la imagen."],["Presión baja, confusión o respiración rápida","Sepsis: cultivos, líquidos y antibiótico en 1 h."],["Rojo alrededor del ojo con dolor al moverlo o visión doble","Celulitis orbitaria: tomografía, antibiótico IV y Oftalmología."],["Enrojecimiento en genitales o periné","Pensar en gangrena de Fournier: Cirugía y Urología ya."],["Piel que se desprende o llagas en la boca tras un medicamento","Stevens-Johnson: suspender el fármaco y hospitalizar."],["Diabético con herida en el pie","Revisar pulsos y si se toca hueso; no tratar solo la piel."]],"q":[["¿Fiebre o escalofrío?","fiebre o escalofrío"],["¿Crece rápido, en horas?","progresión rápida en horas"],["¿Le salió pus?","secreción purulenta"],["¿Tuvo herida, piquete o cirugía ahí?","puerta de entrada en la piel"],["¿Tiene diabetes o defensas bajas?","diabetes o inmunosupresión"],["¿Ya ha tenido infecciones así?","infecciones de piel previas"],["¿Ya tomó antibiótico y no mejoró?","falla a antibiótico previo"],["¿Es alérgico a la penicilina?","alergia a penicilina"],["¿Empezó un medicamento nuevo?","medicamento nuevo"],["¿Usa drogas inyectadas?","uso de drogas inyectadas"]],"e":[["Bulto blando con pus (fluctuación)","fluctuación"],["Crepitación al tocar","crepitación"],["Ampollas o piel morada","ampollas o necrosis"],["Raya roja hacia arriba o ganglios","linfangitis o adenopatía"],["Borde bien definido y elevado","borde bien definido y elevado"],["Pulsos disminuidos en el pie","pulsos pedios disminuidos"]],"p":[["Marcar el borde con plumón y hora","Sirve para saber si avanza."],["Ultrasonido de la zona","Encuentra pus que no se palpa."],["Biometría, creatinina, sodio, glucosa y CPK","Con fiebre, diabetes o sospecha de fascitis."],["Cultivo del pus","Al drenar. En celulitis sin pus no hace falta."],["Hemocultivos","Con sepsis o defensas bajas."]],"s":[["Absceso","El drenaje es el tratamiento."],["Celulitis o erisipela","Diagnóstico clínico; antibiótico contra estreptococo."],["Fascitis necrosante","Exploración quirúrgica."],["Trombosis o dermatitis por estasis","Si son las dos piernas, casi nunca es celulitis."]],"d":[{"n":"Drenaje del absceso","p":"Todo absceso","x":"Incisión y drenaje con anestesia local","w":"Agregar antibiótico con fiebre, celulitis alrededor o defensas bajas."},{"n":"Cefalexina","p":"Celulitis sin pus, leve","x":"500 mg VO cada 6 h por 5 días","w":"Alargar si no ha mejorado. Preguntar alergia."},{"n":"Clindamicina","p":"Alergia a penicilina","x":"300-450 mg VO cada 6 h, o 600-900 mg IV cada 8 h","w":"Riesgo de diarrea por C. difficile."},{"n":"Trimetoprima-sulfametoxazol","p":"Absceso o pus, por estafilococo resistente","x":"1-2 tabletas de 160/800 mg VO cada 12 h","w":"No cubre bien estreptococo. No dar con alergia a sulfas ni embarazo. Puede subir el potasio."},{"n":"Vancomicina","p":"Infección grave con pus","x":"15 mg/kg IV cada 12 h","w":"Pasar lento, no más de 1 g por hora. Ajustar por función renal y niveles.","c":[15,15,0,"mg","Cada dosis"]},{"n":"Vancomicina + piperacilina-tazobactam","p":"Fascitis necrosante o sepsis","x":"Vancomicina 15 mg/kg IV cada 12 h + piperacilina-tazobactam 3.375 g IV cada 6-8 h","w":"Junto con cirugía urgente. Agregar clindamicina 600-900 mg IV cada 8 h para frenar la toxina."}],"t":["Inicia hace ___ con enrojecimiento en ___ de ___ × ___ cm, con fiebre de ___ °C, secreción ___. Puerta de entrada: ___. Antibiótico previo: ___.","Infección de piel y tejidos blandos ___ (celulitis, absceso o necrosante) en ___, gravedad ___.","Borde marcado a las ___ h. Drenaje: ___. Antibiótico: ___ por ___ días. Revaloración en 24-48 h. Interconsulta a Cirugía: ___."]},{"id":"intoxicacion","n":"Intoxicación o sobredosis","b":"intoxicación, sobredosis, pastillas, paracetamol, opioides, organofosforados, insecticida, tricíclicos, cáustico, toxíndrome","g":["adulto","Intoxicaciones y salud mental"],"f":["aha-antidotos-2025","aha-intox-2023","msd-paracetamol","msf-carbon","sp-organofosforados","pmc-metanol","ficha-naloxona","nom-004"],"a":[["nrl-ee","Estado epiléptico"]],"c":[["glasgow","Escala de coma de Glasgow"],["qtc","QTc (corrección del intervalo QT)"],["brecha-anionica","Brecha aniónica"]],"r":[["Respira menos de 12 veces por minuto y pupilas chicas","Opioide: ventilar con bolsa y naloxona."],["Saliva, sudor, diarrea, pupilas chicas y pulso lento","Organofosforado: quitar ropa, lavar, protegerse y atropina."],["QRS ancho o arritmia","Tricíclico u otro bloqueador de sodio: bicarbonato IV."],["Tragó un cáustico, gasolina o solvente","No provocar vómito, no lavar ni dar carbón. Endoscopia si es cáustico."],["Tomó paracetamol, aunque se vea bien","Nivel a las 4 h. Si la dosis fue tóxica o no se sabe la hora, iniciar N-acetilcisteína sin esperar el nivel. El daño al hígado tarda más de un día."],["Convulsión","Benzodiacepina y glucosa capilar. No fenitoína en intoxicaciones."],["Fue intencional","No dejarlo solo y valorar riesgo de suicidio."]],"q":[["¿Se sabe qué tomó?","sustancia identificada"],["¿Fue hace menos de 1 hora?","ingesta hace menos de 1 h"],["¿Fue a propósito?","ingesta intencional"],["¿Tomó paracetamol o algo para la gripa?","ingesta de paracetamol"],["¿Mezcló con alcohol u otras drogas?","consumo de alcohol u otras drogas"],["¿Vomitó?","vómito"],["¿Trabaja o estuvo con insecticidas?","exposición a plaguicidas"],["¿Alguien más está igual en su casa?","otras personas afectadas"],["¿Toma medicamentos diarios?","medicación habitual"],["¿Está embarazada?","embarazo"]],"e":[["Pupilas chicas","miosis"],["Pupilas grandes","midriasis"],["Piel seca, roja y caliente","piel seca y caliente"],["Sudor y saliva en exceso","diaforesis y sialorrea"],["Rigidez, temblor o sacudidas","rigidez, temblor o mioclonías"],["Quemaduras en la boca","quemaduras en la boca"],["Olor a solvente, ajo o alcohol","aliento con olor característico"]],"p":[["Glucosa capilar","A todos, de inmediato."],["ECG","QRS y QTc. Repetir a las horas."],["Nivel de paracetamol","A toda intoxicación intencional, a las 4 h o más."],["Gasometría, electrolitos y brecha aniónica","Metanol, salicilatos o choque."],["Creatinina, transaminasas e INR","Base antes de que aparezca el daño."],["Prueba de embarazo","A toda mujer en edad fértil."]],"s":[["Paracetamol","Nivel según el nomograma de Rumack-Matthew."],["Opioide","Responde a naloxona."],["Organofosforado","Clínica; colinesterasa si hay."],["Metanol o etilenglicol","Brecha aniónica y osmolar altas, visión borrosa: Nefrología y Toxicología."],["Salicilatos","Zumbido, respiración rápida y nivel en sangre."]],"d":[{"n":"Naloxona","p":"Opioide con respiración deprimida","x":"0.4-2 mg IV; repetir cada 2-3 min","w":"La meta es que respire, no que despierte. Dura menos que el opioide: vigilar."},{"n":"N-acetilcisteína","p":"Paracetamol en dosis tóxica o nivel alto","x":"150 mg/kg IV en 60 min; luego 50 mg/kg en 4 h y 100 mg/kg en 16 h","w":"Ideal en las primeras 8 h, pero sirve después. Vigilar ronchas y broncoespasmo.","c":[150,150,0,"mg","Primera dosis, en 60 min"]},{"n":"Carbón activado","p":"En la primera hora, despierto y con vía aérea segura","x":"50 g VO, una dosis","w":"No dar con cáusticos, hidrocarburos, alcohol, litio, hierro ni somnolencia."},{"n":"Atropina","p":"Organofosforado con secreciones o broncoespasmo","x":"1-2 mg IV; duplicar la dosis cada 5 min hasta secar los pulmones","w":"Sin máximo fijo: la meta es pulmones limpios, FC de 80 o más y buena presión. Las pupilas no guían. Con fiebre, delirio o taquicardia marcada, bajar la dosis."},{"n":"Pralidoxima","p":"Organofosforado, junto con atropina","x":"2 g IV en 15-30 min","w":"Nunca en bolo ni antes de la atropina."},{"n":"Fomepizol","p":"Metanol o etilenglicol","x":"15 mg/kg IV de carga; luego 10 mg/kg cada 12 h","w":"Si no hay, etanol con Toxicología. Hemodiálisis con visión alterada, acidosis grave, falla renal o metanol de 50 mg/dL o más.","c":[15,15,0,"mg","Dosis de carga"]},{"n":"Bicarbonato de sodio","p":"QRS ancho por tricíclico u otro bloqueador de sodio","x":"50-150 mEq IV en bolo","w":"Vigilar pH, sodio y potasio. Repetir según el QRS."}],"t":["Ingiere o se expone a ___ (cantidad ___, presentación ___) a las ___ h, de forma ___ (intencional o accidental). Síntomas: ___. Vómito: ___.","Intoxicación por ___, con toxíndrome ___ y gravedad ___.","Centro de toxicología avisado a las ___ h. Antídoto: ___. Nivel a las ___ h. Vigilancia por ___ h. Psiquiatría si fue intencional: ___."]},{"id":"alcohol","n":"Alcohol: intoxicación o abstinencia","b":"alcohol, borracho, ebrio, abstinencia, delirium tremens, temblor, cruda, metanol, Wernicke","g":["adulto","Intoxicaciones y salud mental"],"f":["msd-alcohol","msd-wernicke","pmc-metanol","nom-004"],"a":[["nrl-ee","Estado epiléptico"]],"c":[["cage","CAGE (consumo de alcohol)"],["audit-c","AUDIT-C (consumo de riesgo de alcohol)"],["glasgow","Escala de coma de Glasgow"]],"r":[["No despierta o Glasgow de 8 o menos","Proteger la vía aérea. No atribuirlo solo al alcohol: glucosa y tomografía."],["Golpe en la cabeza, por leve que sea","Tomografía: el alcohol esconde un hematoma subdural."],["Temblor, sudor, fiebre, alucinaciones y confusión","Delirium tremens: Terapia Intensiva y benzodiacepina IV."],["Convulsión 6 a 48 h después de dejar de tomar","Abstinencia grave: benzodiacepina. Descartar otra causa si es la primera."],["Visión borrosa o respiración rápida tras alcohol adulterado","Metanol: gasometría, Nefrología y Toxicología ya."],["Confusión, marcha inestable o movimientos raros de los ojos","Wernicke: tiamina IV en dosis alta."]],"q":[["¿Toma todos los días?","consumo diario de alcohol"],["¿Dejó de tomar o bajó mucho en los últimos 3 días?","suspensión o reducción reciente del alcohol"],["¿Ha tenido convulsiones o delirium por dejar de tomar?","abstinencia grave previa"],["¿Temblor o sudor?","temblor o diaforesis"],["¿Ve, oye o siente cosas que no están?","alucinaciones"],["¿Se cayó o se golpeó?","caída o trauma"],["¿Tomó alcohol adulterado o de dudosa procedencia?","consumo de alcohol adulterado"],["¿Mezcló con pastillas u otras drogas?","consumo de otras sustancias"],["¿Vomitó sangre?","hematemesis"],["¿Come poco?","desnutrición o mala alimentación"]],"e":[["Temblor con los brazos estirados","temblor"],["Confusión o desorientación","confusión o desorientación"],["Movimientos anormales de los ojos","nistagmo u oftalmoplejía"],["Marcha inestable","ataxia"],["Golpes o heridas en la cabeza","lesiones en la cabeza"],["Datos de hígado crónico","datos de hepatopatía crónica"]],"p":[["Glucosa capilar","De inmediato."],["Electrolitos, magnesio y fósforo","Suelen estar bajos."],["Gasometría con brecha aniónica","Metanol o cetoacidosis alcohólica."],["Biometría, transaminasas, INR y lipasa","Hígado, sangrado y páncreas."],["Tomografía de cráneo","Con golpe, déficit o si no mejora en horas."]],"s":[["Abstinencia","Escala CIWA-Ar y hora del último trago."],["Hematoma subdural","Tomografía de cráneo."],["Encefalopatía hepática","Asterixis e hígado crónico."],["Infección","Neumonía, meningitis o peritonitis: buscar foco."]],"d":[{"n":"Tiamina","p":"Todo consumo crónico","x":"100 mg IV; con sospecha de Wernicke, 500 mg IV en 30 min cada 8 h","w":"Antes o junto con la glucosa, sin retrasarla."},{"n":"Fomepizol","p":"Metanol por alcohol adulterado","x":"15 mg/kg IV de carga; luego 10 mg/kg cada 12 h","w":"Si no hay, etanol con Toxicología. Hemodiálisis con visión alterada o acidosis grave: no esperar el nivel.","c":[15,15,0,"mg","Dosis de carga"]},{"n":"Diazepam","p":"Abstinencia","x":"5-10 mg VO o IV cada hora hasta que ceda. En delirium tremens, cada 10 min hasta que esté tranquilo pero despierte al hablarle","w":"Vigilar respiración con oxímetro. Si no cede, Terapia Intensiva. Con daño hepático o edad avanzada, mejor lorazepam."},{"n":"Lorazepam","p":"Abstinencia con daño hepático","x":"1-2 mg VO o IV cada hora","w":"Vigilar respiración. No mezclar con otros sedantes."},{"n":"Dextrosa al 50 %","p":"Glucosa menor de 60 mg/dL","x":"50 mL IV (25 g)","w":"Con tiamina. Repetir la glucosa a los 15 min."},{"n":"Evitar haloperidol de inicio","p":"Agitación por abstinencia","x":"Primero la benzodiacepina","w":"Baja el umbral de convulsión y alarga el QT."}],"t":["Consumo de ___ al día por ___ años; último trago hace ___ h. Presenta ___ desde hace ___. Abstinencia grave previa: ___. Golpe en la cabeza: ___.","___ (intoxicación aguda, abstinencia leve, moderada o grave, o delirium tremens), CIWA-Ar de ___ puntos.","Tiamina, benzodiacepina según síntomas cada ___ h, corregir magnesio y potasio, vigilancia de ___. Interconsulta: ___. Referir a tratamiento de adicciones."]},{"id":"picadura","n":"Alacrán, araña o serpiente","b":"alacrán, escorpión, araña, viuda negra, violinista, serpiente, víbora, cascabel, nauyaca, faboterápico, picadura","g":["adulto","Intoxicaciones y salud mental"],"f":["gpc-alacran","ver-latrodectismo","citver-crotalus-2026","citver-bothrops-2026","cdc-tetanos","ficha-paracetamol","nom-004"],"a":[],"c":[],"r":[["Dificultad para respirar, saliva abundante o movimientos raros de ojos o lengua tras alacrán","Grave: faboterápico IV ya y cuidar la vía aérea."],["Menor de 5 años, mayor de 65 o embarazada con piquete de alacrán","Riesgo alto: faboterápico temprano y referir."],["Mordida de serpiente con hinchazón que avanza, sangrado o ampollas","Faboterápico IV, marcar el borde con la hora y pedir coagulación."],["Párpados caídos, visión doble o debilidad tras serpiente","Coralillo o cascabel neurotóxica: vigilar la respiración y pedir faboterápico específico."],["Dolor y calambres en abdomen o espalda con presión alta","Viuda negra: parece abdomen agudo."],["Ronchas, silbido o presión baja al pasar el faboterápico","Detener la infusión y adrenalina IM."]],"q":[["¿Vio o trajo al animal?","identificación del animal"],["¿Fue hace menos de 6 horas?","evento de menos de 6 h"],["¿Hormigueo o dolor en el sitio?","dolor o parestesias locales"],["¿Siente algo atorado en la garganta o mucha saliva?","sensación de cuerpo extraño en la garganta o sialorrea"],["¿Calambres o rigidez en abdomen o espalda?","espasmos musculares"],["¿Se está hinchando?","edema progresivo"],["¿Sangra por encías, nariz u orina?","sangrado"],["¿Le pusieron torniquete, hielo o le cortaron?","manejo previo con torniquete, hielo o incisión"],["¿Le han puesto faboterápico antes?","uso previo de faboterápico"],["¿Es alérgico a algo?","alergias"]],"e":[["Colmillos o punto de entrada","huella de mordedura o picadura"],["Hinchazón con borde que avanza","edema progresivo"],["Ampollas, moretón o piel negra","flictenas, equimosis o necrosis"],["Movimientos anormales de los ojos","nistagmo"],["Fasciculaciones o agitación","fasciculaciones o agitación"],["Abdomen rígido","rigidez abdominal"],["Párpados caídos","ptosis"]],"p":[["Biometría y plaquetas","Serpiente: repetir a las 6 h."],["Tiempos de coagulación y fibrinógeno","Serpiente: pueden alterarse sin sangrado visible."],["CPK, creatinina y examen de orina","Daño muscular y renal."],["ECG","Alacrán grave o viuda negra."],["Medir el contorno del miembro","Cada hora, con la hora anotada."]],"s":[["Alacrán","Clínica: leve, moderado o grave."],["Vipérido (cascabel o nauyaca)","Edema, sangrado y coagulación alterada."],["Viuda negra","Dolor muscular sin lesión en la piel."],["Araña violinista","Lesión que se oscurece en días; el diagnóstico es clínico."]],"d":[{"n":"Faboterápico antialacrán","p":"Alacrán","x":"GPC 2008: leve, observar (1 frasco si es de alto riesgo); moderado, 2 frascos IV; grave, 2 frascos (3 si es de alto riesgo)","w":"Puebla y Veracruz usan otros números de frascos: seguir el protocolo del hospital. Revalorar a los 40-60 min."},{"n":"Faboterápico antiviperino","p":"Cascabel","x":"Grado I: 3-5 frascos; II: 6-10; III: 10-15; IV: 15-20. Diluir en solución salina","w":"Iniciar lento 30 min por riesgo de anafilaxia. En niños se da más, no menos. Para nauyaca, ver su guía."},{"n":"Faboterápico antiarácnido","p":"Viuda negra","x":"Leve 1 frasco, moderado 2, grave 3; IV en 20 mL de salina en 2 min","w":"Tener adrenalina lista. Si no cede, repetir cada hora."},{"n":"Paracetamol","p":"Dolor","x":"1 g IV o VO cada 6 h. Máximo 4 g al día","w":"Con daño hepático, máximo 3 g. En serpiente no dar antiinflamatorios: aumentan el sangrado."},{"n":"Lo que no se hace","p":"Mordida de serpiente","x":"Sin torniquete, cortes, succión ni hielo","w":"Quitar anillos, inmovilizar y mantener a la altura del corazón, sin elevar."},{"n":"Adrenalina IM","p":"Reacción al faboterápico","x":"0.01 mg/kg de 1 mg/mL en el muslo. Máximo 0.5 mg; repetir cada 5-15 min","w":"Detener la infusión y reiniciar lento cuando esté estable.","c":[0.01,0.01,0.5,"mg"]}],"t":["Picadura o mordedura por ___ en ___ a las ___ h. Síntomas: ___. Manejo previo: ___. Contorno del miembro ___ cm a las ___ h.","Intoxicación por ___, grado ___.","Faboterápico ___ frascos a las ___ h, repetir a las ___ h según evolución. Laboratorios cada ___ h. Tétanos: ___. Notificar a Epidemiología."]},{"id":"agitacion","n":"Paciente agitado o agresivo","b":"agitado, agresivo, psicosis, delirium, sujeción, contención, haloperidol, manía, confusión","g":["adulto","Intoxicaciones y salud mental"],"f":["unm-agitacion","msd-delirium","msd-antipsicoticos","nom-004"],"a":[],"c":[["qtc","QTc (corrección del intervalo QT)"],["glasgow","Escala de coma de Glasgow"]],"r":[["Agitación con glucosa baja, hipoxia o fiebre","Es delirium hasta demostrar lo contrario: tratar la causa."],["Rigidez, fiebre y sudor","Síndrome neuroléptico, serotoninérgico o cocaína: enfriar, benzodiacepina y Terapia Intensiva."],["Amenaza con un objeto o hay riesgo para otros","Salir, pedir seguridad y no quedarse solo con el paciente."],["Golpe en la cabeza o déficit neurológico","Tomografía antes de atribuirlo a la mente."],["Necesita sujeción","Boca arriba, nunca boca abajo; revisar cada 15 min y retirar pronto."],["Mayor de 40 años sin antecedente psiquiátrico","Buscar causa médica."]],"q":[["¿Empezó en horas o días?","inicio agudo"],["¿Tiene diagnóstico psiquiátrico?","antecedente psiquiátrico"],["¿Dejó su medicamento?","abandono de tratamiento"],["¿Tomó alcohol o drogas?","consumo de alcohol o drogas"],["¿Dejó de tomar alcohol en estos días?","suspensión reciente de alcohol"],["¿Oye o ve cosas que otros no?","alucinaciones"],["¿Siente que lo persiguen?","ideas de persecución"],["¿Ha pensado en hacerse daño o dañar a alguien?","ideas de daño a sí mismo o a otros"],["¿Fiebre o infección reciente?","fiebre o infección reciente"],["¿Se golpeó la cabeza?","trauma craneal"]],"e":[["Desorientación o atención que fluctúa","desorientación o fluctuación de la atención"],["Fiebre","fiebre"],["Pupilas grandes o piel seca","midriasis o piel seca"],["Rigidez o clonus","rigidez o clonus"],["Lesiones o golpes","lesiones traumáticas"],["Aliento alcohólico","aliento alcohólico"]],"p":[["Glucosa capilar y SatO2","En cuanto se pueda tocar."],["Signos vitales con temperatura","Fiebre cambia todo el plan."],["ECG","QTc antes o justo después del antipsicótico."],["Electrolitos, creatinina, biometría y orina","Causa médica e infección."],["Tomografía de cráneo","Golpe, déficit, anticoagulante o causa no clara."]],"s":[["Delirium","Atención alterada y fluctuante; buscar infección, fármacos y retención de orina."],["Intoxicación o abstinencia","Historia y toxíndrome."],["Psicosis o manía","Orientado, con antecedente: Psiquiatría."],["Dolor o necesidad no atendida","Preguntar antes de sedar."]],"d":[{"n":"Hablarle primero","p":"Todos","x":"Una sola persona, voz baja, dos salidas libres, ofrecer agua y opciones","w":"Muchos se calman sin fármaco. Ofrecer la vía oral antes que la inyección."},{"n":"Haloperidol","p":"Psicosis o agitación grave","x":"5 mg IM. Máximo 10 mg","w":"No dar con QTc de 500 ms o más, Parkinson o abstinencia de alcohol. En ancianos, dosis mucho menor."},{"n":"Olanzapina","p":"Alternativa a haloperidol","x":"10 mg IM. Máximo 30 mg al día","w":"No juntar con benzodiacepina inyectada: riesgo de paro respiratorio."},{"n":"Midazolam","p":"Cocaína, abstinencia o causa desconocida","x":"5-10 mg IM","w":"Vigilar respiración con oxímetro. Evitar con alcohol u opioides encima."}],"t":["Inicia hace ___ con ___. Antecedente psiquiátrico: ___. Consumo: ___. Lo trae ___. Intentos de calmarlo: ___.","Agitación psicomotriz por ___ (causa médica, sustancias o psiquiátrica). Orientación: ___.","Fármaco ___ a las ___ h. Sujeción de ___ a ___ h, motivo ___ y revisión cada 15 min. Estudios: ___. Interconsulta a Psiquiatría: ___."]},{"id":"suicidio","n":"Ideas o intento de suicidio","b":"suicidio, intento, autolesión, depresión, ideas de muerte, crisis emocional, línea de la vida","g":["adulto","Intoxicaciones y salud mental"],"f":["gob-linea-vida","msd-depresion","msd-paracetamol","msf-carbon","nom-004"],"a":[],"c":[["phq-9","PHQ-9 (cuestionario de salud del paciente)"],["glasgow","Escala de coma de Glasgow"]],"r":[["Llega tras un intento","Primero lo médico: vía aérea, glucosa, ECG y nivel de paracetamol."],["Tiene un plan, los medios y fecha","Riesgo inminente: no dejarlo solo y Psiquiatría ahora."],["Quiere irse","Hablar con calma, avisar al adscrito y a su familia. No firma alta voluntaria sin valoración."],["Oye voces que le ordenan hacerse daño","Psicosis: hospitalizar."],["Agitación, no duerme o acaba de salir de un hospital psiquiátrico","Aumenta el riesgo en los próximos días."],["Es menor de edad o hay violencia en casa","Trabajo Social y no regresar a un lugar inseguro."]],"q":[["¿Ha pensado que sería mejor no estar vivo?","ideas de muerte"],["¿Ha pensado en quitarse la vida?","ideación suicida"],["¿Ha pensado cómo lo haría?","plan suicida"],["¿Tiene a la mano con qué hacerlo?","acceso a medios"],["¿Lo ha intentado antes?","intentos previos"],["¿Tomó o se hizo algo hoy?","autolesión o ingesta reciente"],["¿Toma alcohol o drogas?","consumo de alcohol o drogas"],["¿Tiene depresión u otro diagnóstico?","diagnóstico psiquiátrico"],["¿Pasó algo fuerte en estos días?","pérdida o crisis reciente"],["¿Hay alguien que lo acompañe y con quien cuente?","red de apoyo"]],"e":[["Heridas recientes o cicatrices","autolesiones recientes o cicatrices"],["Datos de intoxicación","datos de intoxicación"],["Agitación o inquietud","agitación o inquietud"],["Desesperanza o llanto","desesperanza o llanto"],["Alucinaciones durante la entrevista","alucinaciones"]],"p":[["Glucosa, signos vitales y ECG","Si pudo tomar algo."],["Nivel de paracetamol a las 4 h o más","Aunque lo niegue: es tratable y no da síntomas al inicio."],["Electrolitos, creatinina y transaminasas","Base si hubo ingesta."],["Prueba de embarazo","A toda mujer en edad fértil."]],"s":[["Depresión","PHQ-9 y Psiquiatría."],["Trastorno bipolar","Preguntar por épocas sin dormir y con mucha energía antes de dar antidepresivo."],["Consumo de sustancias","Revalorar cuando esté sobrio: el riesgo no se quita solo."],["Violencia","Preguntar a solas."]],"d":[{"n":"Acompañamiento y lugar seguro","p":"Todos, desde que llega","x":"Alguien siempre con el paciente, sin cinturones, medicamentos ni objetos con filo cerca","w":"Preguntar por suicidio no lo provoca. Hablar a solas, sin juzgar y sin prometer secreto."},{"n":"Plan de seguridad","p":"Antes de cualquier alta","x":"Escribir con el paciente: señales de aviso, qué lo calma, a quién llamar y cómo retirar los medios de casa","w":"El alta la decide Psiquiatría o el adscrito, con familiar presente y cita en días."},{"n":"Línea de la Vida","p":"Paciente y familia","x":"800 911 2000, gratuita","w":"Anotarla en la hoja de alta. En peligro inmediato, 911."},{"n":"N-acetilcisteína","p":"Si tomó paracetamol en dosis tóxica","x":"150 mg/kg IV en 60 min; luego 50 mg/kg en 4 h y 100 mg/kg en 16 h","w":"Ideal en las primeras 8 h, pero sirve después.","c":[150,150,0,"mg","Primera dosis, en 60 min"]}],"t":["Acude por ___ (ideas o intento). Método: ___, hora: ___. Plan: ___. Intentos previos: ___. Factores de riesgo: ___. Factores que lo protegen: ___.","Riesgo suicida ___ (bajo, moderado o alto) con ___. Estado médico: ___.","Acompañamiento permanente por ___. Valoración por Psiquiatría a las ___ h. Familiar informado: ___. Plan de seguridad: ___. Destino: ___."]},{"id":"nariz","n":"Sangrado de nariz","b":"sangrado de nariz, epistaxis, sangra la nariz, nariz sangrando, hemorragia nasal","g":["adulto","Ojos, oído y nariz"],"f":["aafp-epistaxis-2018","bc-epistaxis","ficha-paracetamol","nom-004"],"a":[],"c":[],"r":[["Sangrado que no para con presión firme","Compresión sin soltar la nariz; si sigue, valorar taponamiento y avisar a Otorrinolaringología."],["Sangre que baja a la garganta y da vómito o tos","Pasa a la vía digestiva o respiratoria: revisar la faringe y avisar a Otorrinolaringología."],["Sangrado con mareo, presión baja o palidez","Pérdida importante: revisar la presión; si está baja, seguir la ruta de presión muy baja."],["Sangrado tras golpe en la cara o con fractura","Descartar fractura nasal o de base de cráneo: tomografía si hay alarma neurológica."],["Sangrado con cefalea intensa o presión muy alta","Revisar la presión y tratar la crisis hipertensiva si está muy alta."],["Sangrado en quien toma anticoagulante o tiene plaquetas bajas","Riesgo alto de sangrado: revisar biometría y coagulación."]],"q":[["¿Sangra de un solo lado?","sangrado de un solo lado"],["¿Se metió algo o se rascó la nariz?","cuerpo extraño o rascado nasal"],["¿Tuvo golpe en la cara o la nariz?","trauma nasal reciente"],["¿Toma anticoagulante, aspirina o antiagregante?","anticoagulantes o antiagregantes"],["¿Tiene problemas de sangrado o moretones fáciles?","trastornos de sangrado"],["¿Tiene hipertensión?","hipertensión"],["¿Ya había tenido sangrados nasales?","epistaxis previa"],["¿Usa cocaína o aspirina en exceso?","consumo de cocaína o aspirina en exceso"],["¿Tiene congestión o infección nasal?","congestión o infección nasal"],["¿Tiene enfermedad del hígado o de los riñones?","enfermedad hepática o renal"],["¿Vomitó o tragó sangre?","sangre tragada o vomitada"]],"e":[["Sangrado de la parte delantera de la nariz","sangrado de la parte delantera de la nariz"],["Vasos visibles en el septo","vasos visibles en el septo"],["Desviación o fractura del tabique","desviación o fractura del tabique"],["Cuerpo extraño en la nariz","cuerpo extraño en la nariz"],["Presión arterial alta al tomarla","presión arterial alta"],["Moretones o petequias","moretones o petequias"]],"p":[["Biometría, plaquetas y coagulación","Anemia, plaquetas y tiempos de coagulación."],["Presión arterial","Repetir la toma antes de tratar."],["Tomografía de cráneo o cara","Si hay fractura o golpe fuerte."],["Creatinina y función hepática","Si se sospecha enfermedad de base."]],"s":[["Sangrado anterior","Compresión y revisión de la nariz."],["Sangrado posterior","Revisión de la faringe y valoración por Otorrinolaringología."],["Trastorno de la coagulación","Biometría, tiempos y pruebas específicas."],["Fractura nasal","Valoración por Otorrinolaringología."]],"d":[{"n":"Oximetazolina al 0.05 %","p":"Sangrado anterior","x":"2 atomizaciones en la fosa que sangra, luego de limpiar los coágulos, y presionar 10-15 min","w":"Cuidado con hipertensión sin control y cardiopatía isquémica. No usar varios días seguidos."},{"n":"Taponamiento anterior","p":"Sigue sangrando con presión y vasoconstrictor","x":"Tapón o esponja nasal; retirar en unas 48 h","w":"Requiere cita de retiro. El antibiótico no es de rutina."},{"n":"Taponamiento posterior con sonda Foley","p":"Sangre que baja a la garganta a pesar del tapón anterior","x":"Inflar el globo con menos de 10 mL y dar tracción suave","w":"Es un puente mientras llega Otorrinolaringología. Se hospitaliza con vigilancia de oxígeno."},{"n":"Paracetamol","p":"Dolor por el taponamiento","x":"1 g VO o IV cada 6 h. Máximo 4 g al día","w":"Evitar ácido acetilsalicílico y antiinflamatorios. Con daño hepático, máximo 3 g."}],"t":["Inicia hace ___ con sangrado de la nariz del lado ___, cantidad ___, ___ (espontáneo o tras golpe). Medicamentos: ___.","Epistaxis ___ (anterior o posterior) por ___.","Compresión y control del sangrado, valorar taponamiento, revisión por Otorrinolaringología en ___: ___."]},{"id":"ojo","n":"Ojo rojo o pérdida de visión","b":"ojo rojo, pérdida de visión, glaucoma, úlcera corneal, conjuntivitis, químico en el ojo, desprendimiento de retina, uveítis","g":["adulto","Ojos, oído y nariz"],"f":["msd-glaucoma","msd-quemadura-ocular","aafp-abrasion-2013","ficha-paracetamol","nom-004"],"a":[],"c":[],"r":[["Le cayó una sustancia química","Lavar ya con 1-2 L por al menos 30 min, antes de medir la visión o preguntar más."],["Dolor intenso, visión borrosa, halos, vómito y pupila fija","Glaucoma agudo: bajar la presión del ojo y Oftalmología ya."],["Perdió la visión de golpe sin dolor","Oclusión de arteria, desprendimiento de retina o evento vascular: Oftalmología de urgencia."],["Golpe con pupila en gota o salida de líquido","Ojo abierto: no tocar ni presionar, cubrir con protector rígido y Oftalmología."],["Usa lentes de contacto con ojo rojo y dolor","Úlcera corneal: no parchar, retirar el lente y Oftalmología hoy."],["50 años o más, dolor de cabeza nuevo o al masticar, y visión borrosa","Arteritis de células gigantes: corticoide sin esperar la biopsia."]],"q":[["¿Ve menos?","disminución de la visión"],["¿Duele, no solo arde?","dolor ocular"],["¿Le molesta la luz?","fotofobia"],["¿Usa lentes de contacto?","uso de lentes de contacto"],["¿Le cayó o le pegó algo?","trauma o cuerpo extraño ocular"],["¿Lagaña amarilla que pega los párpados?","secreción purulenta"],["¿Comezón en los dos ojos?","prurito ocular bilateral"],["¿Ve luces, moscas o una cortina?","fotopsias, miodesopsias o defecto de campo"],["¿Náusea o vómito?","náusea o vómito"],["¿Dolor al masticar o en la sien?","claudicación mandibular o dolor temporal"]],"e":[["Agudeza visual disminuida","agudeza visual disminuida"],["Pupila irregular o que no responde","pupila irregular o arreactiva"],["Ojo duro al tacto, comparado con el otro","aumento de la tensión ocular"],["Mancha blanca en la córnea","opacidad corneal"],["Enrojecimiento alrededor del iris","inyección ciliar"],["Tinción con fluoresceína positiva","defecto epitelial con fluoresceína"],["Vesículas en la frente o la nariz","vesículas en territorio oftálmico"]],"p":[["Agudeza visual de cada ojo","Es el signo vital del ojo. Solo se retrasa si hay químico."],["Fluoresceína con luz azul","Abrasión, úlcera o herpes."],["Presión intraocular","Si se sospecha glaucoma. No medir si puede haber ojo abierto."],["pH de la lágrima","En quemadura química, hasta 7.0-7.2 y otra vez a los minutos."],["Ultrasonido ocular","Desprendimiento de retina. No con ojo abierto."]],"s":[["Glaucoma agudo","Presión intraocular."],["Úlcera o abrasión corneal","Fluoresceína y lámpara de hendidura."],["Uveítis","Dolor, fotofobia y pupila chica: Oftalmología en 24 h."],["Conjuntivitis","Visión normal, sin dolor ni fotofobia."]],"d":[{"n":"Irrigación con salina o Ringer","p":"Químico en el ojo","x":"1-2 L por ojo, al menos 30 min y hasta pH 7.0-7.2","w":"Voltear el párpado y quitar restos. La cal y los álcalis son los peores."},{"n":"Acetazolamida","p":"Glaucoma agudo","x":"500 mg VO o IV; luego 250 mg cada 6 h","w":"No dar con falla renal grave, alergia a sulfas ni potasio bajo."},{"n":"Timolol al 0.5 %","p":"Glaucoma agudo","x":"1 gota; repetir a los 30 min","w":"No dar con asma, EPOC, bradicardia o bloqueo."},{"n":"Pilocarpina al 2-4 %","p":"Glaucoma agudo, con Oftalmología","x":"1 gota cada 15 min, 2 dosis","w":"Puede no servir hasta que baje la presión del ojo."},{"n":"Polimixina B-trimetoprima en gotas","p":"Abrasión corneal sin lente de contacto","x":"1 gota 4 veces al día por 3-5 días","w":"Con lente de contacto se necesita un antibiótico contra Pseudomonas (quinolona o aminoglucósido) y Oftalmología. No parchar."},{"n":"Paracetamol","p":"Dolor","x":"1 g VO o IV cada 6 h. Máximo 4 g al día","w":"Nunca dejar anestésico en gotas para la casa: daña la córnea. No dar gotas con corticoide sin Oftalmología."}],"t":["Inicia hace ___ con ___ en ojo ___, visión de ___ (OD) y ___ (OI). Lentes de contacto: ___. Trauma o químico: ___.","Ojo rojo ___ (doloroso o no) con visión ___, probable ___.","___ (irrigación, gotas o antibiótico). Valoración por Oftalmología en ___ h. Datos de alarma por escrito."]},{"id":"garganta","n":"Dolor de garganta u oído","b":"dolor de garganta, amigdalitis, faringitis, absceso periamigdalino, otitis, dolor de oído, estreptococo, mastoiditis","g":["adulto","Ojos, oído y nariz"],"f":["cdc-faringitis","aafp-otitis-ext-2012","ficha-cipro-dexa","ficha-paracetamol","nom-004"],"a":[],"c":[["centor","Centor modificado (McIsaac)"]],"r":[["Babea, no puede tragar o tiene estridor","Epiglotitis o absceso: sentado, sin explorar a la fuerza, Anestesia y Otorrinolaringología."],["No abre bien la boca, voz de papa caliente y úvula desviada","Absceso periamigdalino: drenar y antibiótico."],["Piso de la boca duro y elevado","Angina de Ludwig: vía aérea y Cirugía ya."],["Cuello rígido, hinchado o con dolor al moverlo","Absceso profundo de cuello: tomografía con contraste."],["Oreja empujada hacia afuera con dolor detrás","Mastoiditis: antibiótico IV y Otorrinolaringología."],["Diabético con dolor intenso de oído y secreción","Otitis externa maligna: tomografía y hospitalizar."]],"q":[["¿Fiebre?","fiebre"],["¿Tos o escurrimiento de nariz?","tos o rinorrea"],["¿Puede tragar solo con mucho dolor?","odinofagia intensa"],["¿No puede tragar su saliva?","incapacidad para tragar saliva"],["¿Le cuesta abrir la boca?","trismus"],["¿Le sale líquido del oído?","otorrea"],["¿Oye menos?","hipoacusia"],["¿Nadó o se metió algo al oído?","natación o manipulación del oído"],["¿Ronchas en la piel?","exantema"],["¿Es alérgico a la penicilina?","alergia a penicilina"]],"e":[["Exudado en amígdalas","exudado amigdalino"],["Ganglios dolorosos al frente del cuello","adenopatía cervical anterior dolorosa"],["Úvula desviada","úvula desviada"],["Tímpano abombado o rojo","tímpano abombado o eritematoso"],["Dolor al jalar la oreja o apretar el trago","dolor a la tracción del pabellón"],["Bazo palpable","esplenomegalia"]],"p":[["Escala de Centor","Con 0-1 puntos no se necesita prueba ni antibiótico."],["Prueba rápida de estreptococo o cultivo","Con 2 puntos o más."],["Otoscopia de los dos oídos","Comparar y ver si el tímpano está perforado."],["Tomografía de cuello con contraste","Si hay sospecha de absceso profundo."]],"s":[["Faringitis viral","Tos, ronquera y rinorrea: solo síntomas."],["Faringitis por estreptococo","Prueba rápida o cultivo."],["Mononucleosis","Joven, ganglios atrás del cuello y bazo grande. La amoxicilina le da ronchas."],["Absceso periamigdalino","Clínico o por ultrasonido."]],"d":[{"n":"Penicilina benzatínica","p":"Estreptococo confirmado","x":"1 200 000 UI IM, una dosis","w":"Preguntar alergia y observar 30 min. Menos de 27 kg: 600 000 UI."},{"n":"Amoxicilina","p":"Estreptococo confirmado, por boca","x":"1 g VO al día, o 500 mg cada 12 h, por 10 días","w":"Preguntar alergia. Completar los 10 días."},{"n":"Clindamicina","p":"Alergia a penicilina","x":"300 mg VO cada 8 h por 10 días","w":"Riesgo de diarrea por C. difficile."},{"n":"Azitromicina","p":"Alergia a penicilina, alternativa","x":"500 mg VO el primer día y luego 250 mg al día, 4 días más","w":"Hay resistencia. Alarga el QT."},{"n":"Ciprofloxacino + dexametasona en gotas óticas","p":"Otitis externa","x":"4 gotas cada 12 h por 7 días","w":"Se puede usar aunque el tímpano esté perforado; neomicina no. Limpiar el canal antes."},{"n":"Paracetamol","p":"Dolor o fiebre","x":"1 g VO cada 6 h. Máximo 4 g al día","w":"Con daño hepático, máximo 3 g."}],"t":["Inicia hace ___ con dolor de ___ (garganta u oído), fiebre de ___ °C, tos ___, dificultad para tragar ___.","___ (faringoamigdalitis u otitis), Centor de ___ puntos, a descartar ___.","Prueba rápida ___. Tratamiento: ___ por ___ días. Datos de alarma por escrito y revaloración en 48-72 h."]},{"id":"embarazo","n":"Embarazada con sangrado o presión alta","b":"embarazo, preeclampsia, eclampsia, ectópico, aborto, placenta previa, desprendimiento, posparto, obstetricia","g":["gineco","Embarazo y parto"],"f":["gpc-preeclampsia","aafp-preeclampsia-2016","magee-2020","aafp-1t-2019","aafp-ectopico-2014","msd-previa","msd-dppni","aafp-hpp-2023","oms-hpp-2025","mg-toxicidad","nom-004"],"a":[["gin-hta","Hipertensión en el embarazo"],["gin-sangrado","Sangrado del primer trimestre"],["gin-hpp","Hemorragia posparto"]],"c":[["indice-choque","Índice de choque"],["bishop","Índice de Bishop"]],"r":[["Sangrado abundante, hipotensión o FC mayor de 110","Dos vías gruesas, cruce de sangre, activar código obstétrico."],["Sangrado después de la semana 20","Sin tacto vaginal hasta descartar placenta previa por ultrasonido."],["160/110 mmHg o más","Bajar la presión en 30-60 min. Si es preeclampsia, además sulfato de magnesio."],["Convulsión","Eclampsia: sulfato de magnesio, de lado y con oxígeno."],["Cefalea intensa, luces, dolor en epigastrio o falta de aire","Preeclampsia grave o HELLP: laboratorio urgente."],["Dolor y sangrado con prueba positiva, sin saco visto","Ectópico hasta demostrar lo contrario."],["Útero duro con dolor continuo","Desprendimiento: vigilancia fetal y Obstetricia ya."]],"q":[["¿Sangra más que una regla?","sangrado mayor que una menstruación"],["¿Dolor abdominal?","dolor abdominal"],["¿Dolor de cabeza que no se quita?","cefalea persistente"],["¿Ve luces o borroso?","fosfenos o visión borrosa"],["¿Dolor en la boca del estómago?","epigastralgia"],["¿Se mueve menos el bebé?","disminución de movimientos fetales"],["¿Salida de líquido?","salida de líquido transvaginal"],["¿Contracciones?","contracciones"],["¿Ya le vieron el embarazo dentro del útero?","ultrasonido previo que confirme embarazo intrauterino"],["¿Ectópico, cesárea o cirugía pélvica antes?","ectópico, cesárea o cirugía pélvica previa"],["¿Presión alta antes o en otro embarazo?","hipertensión previa o en otro embarazo"],["¿Es Rh negativo?","ser Rh negativo"]],"e":[["Útero doloroso o tenso","útero doloroso o hipertónico"],["Reflejos aumentados o clonus","hiperreflexia o clonus"],["Edema de cara o manos","edema de cara o manos"],["Irritación peritoneal","datos de irritación peritoneal"],["Sangrado activo al espejo","sangrado activo a la especuloscopia"],["Estertores","estertores"]],"p":[["Presión en ambos brazos, FCF y tono uterino","Confirmar la presión a los 15 min si es de 160/110 o más."],["Grupo y Rh, cruce de sangre","A toda embarazada que sangra."],["Biometría con plaquetas","Anemia y HELLP: plaquetas menores de 100 000."],["Creatinina, transaminasas y proteínas en orina","Gravedad: creatinina mayor de 1.1 o transaminasas al doble."],["Ultrasonido","Primer trimestre: ubicar el embarazo. Después: placenta y feto."]],"s":[["Sin saco visible","hCG cuantitativa y repetir a las 48 h."],["HELLP","DHL, bilirrubinas y frotis."],["Desprendimiento","Fibrinógeno y tiempos de coagulación. El ultrasonido normal no lo descarta."]],"d":[{"n":"Sulfato de magnesio","p":"Preeclampsia grave o eclampsia","x":"4-6 g IV en 15-20 min y luego 1-2 g/h","w":"Vigilar reflejos, respiración y orina cada hora. Con falla renal, bajar la infusión. Evitar en miastenia."},{"n":"Gluconato de calcio al 10 %","p":"Intoxicación por magnesio","x":"1 g (10 mL) IV lento; se puede repetir. Suspender el magnesio","w":"Sospechar si se pierden los reflejos o la FR es menor de 12."},{"n":"Labetalol","p":"160/110 o más","x":"10-20 mg IV; si no baja, 20-40 mg y luego 40-80 mg cada 10-30 min. Máximo 300 mg","w":"No dar con asma, bradicardia o falla cardiaca."},{"n":"Hidralazina","p":"160/110 o más","x":"5 mg IV; repetir 5-10 mg cada 20-40 min. Máximo 20 mg","w":"Riesgo de hipotensión materna y sufrimiento fetal."},{"n":"Nifedipino oral","p":"160/110 o más, sin vena","x":"10 mg VO; repetir a los 30-45 min si sigue alta. Máximo 30 mg en total","w":"Tragar la cápsula entera, nunca sublingual ni mordida."},{"n":"Inmunoglobulina anti-D","p":"Rh negativo con sangrado","x":"300 µg IM en las primeras 72 h","w":"Antes de la semana 12 puede omitirse según ACOG 2024: seguir la norma del hospital."},{"n":"Oxitocina","p":"Hemorragia posparto","x":"10-40 UI en 500-1 000 mL IV, o 10 UI IM","w":"No en bolo IV rápido: baja la presión. Dar masaje uterino."},{"n":"Ácido tranexámico","p":"Hemorragia posparto","x":"1 g IV en 10 min, en las primeras 3 h","w":"Se puede repetir una vez si sigue o reinicia el sangrado. No dar con trombosis activa."}],"t":["Gesta ___, partos ___, cesáreas ___, abortos ___; embarazo de ___ semanas por ___. Inicia hace ___ con ___. Control prenatal: ___.","Embarazo de ___ semanas con ___ (amenaza de aborto / ectópico / placenta previa / desprendimiento / preeclampsia con o sin datos de gravedad).","Vigilancia materna y fetal, laboratorio, ultrasonido, control de presión con meta menor de 160/110, y valoración por Obstetricia a las ___."]},{"id":"parto","n":"Trabajo de parto","b":"parto, trabajo de parto, contracciones, dilatación, FCF, frecuencia cardiaca fetal, meconio, prolapso de cordón, distocia de hombros, bishop","g":["gineco","Embarazo y parto"],"f":["msd-parto","gpc-parto-pretermino","aafp-egb-2012","mg-toxicidad","nom-004"],"a":[],"c":[["bishop","Índice de Bishop"]],"r":[["FCF menor de 110 o mayor de 160 por más de 10 min","Monitoreo continuo, cambiar la posición materna y avisar a Obstetricia ya."],["Desaceleraciones tardías repetidas o variabilidad ausente","Vigilancia fetal estrecha y valorar la vía del parto con Obstetricia de inmediato."],["Cordón visible o palpable en la vagina","Prolapso de cordón: no romper membranas. Elevar la presentación con la mano y cesárea urgente."],["Hombro atorado tras la salida de la cabeza","Distocia de hombros: maniobra de McRoberts y presión suprapúbica. Avisar a Pediatría."],["Líquido amniótico con meconio y FCF alterada","Reanimación neonatal lista y pediatra presente al nacer."]],"q":[["¿Tiene contracciones regulares?","contracciones regulares"],["¿Las contracciones vienen cada 5 min o menos?","contracciones cada 5 min o menos"],["¿Salió líquido por la vagina?","salida de líquido transvaginal"],["¿Vio moco con sangre o rosado?","pérdida de moco con sangre"],["¿Mueve menos el bebé?","disminución de movimientos fetales"],["¿Es su primer embarazo?","primer embarazo"],["¿Tuvo cesárea o cirugía en el útero antes?","cesárea o cirugía uterina previa"],["¿Llevó control prenatal?","control prenatal"],["¿Tiene diabetes o presión alta en este embarazo?","diabetes o hipertensión en este embarazo"],["¿Tiene alergia a la penicilina?","alergia a la penicilina"],["¿Le hicieron cultivo para estreptococo del grupo B?","cultivo positivo para estreptococo del grupo B"]],"e":[["Cuello dilatado 6 cm o más","dilatación cervical de 6 cm o más"],["Presentación distinta de la cefálica","presentación no cefálica"],["Cordón umbilical al tacto o visible","cordón umbilical al tacto o visible"],["Líquido amniótico teñido de meconio","líquido amniótico con meconio"],["Hombro atrapado tras la salida de la cabeza","hombro atrapado tras la salida de la cabeza"],["Fiebre materna","fiebre materna"]],"p":[["Monitoreo fetal electrónico","Cardiotocografía continua en trabajo de parto activo."],["Tacto vaginal","Dilatación, borramiento, altura de la presentación y puntaje de Bishop."],["Biometría hemática, grupo y Rh","Antes de cualquier procedimiento y si hay sangrado."],["Cultivo para estreptococo B","Si no hay resultado de la semana 36 a 37, tomarlo y no retrasar la profilaxis si hay factores de riesgo."],["Ultrasonido obstétrico","Si hay duda de presentación, placenta o líquido amniótico."]],"s":[["Distocia de la fase activa","Revalorar contracciones y membranas, y oxitocina según protocolo. Cesárea si no progresa."],["Sufrimiento fetal","Reposición de líquidos, cambio de posición y cesárea si el registro no mejora."],["Corioamnionitis","Fiebre materna, líquido fétido y taquicardia materna. Antibiótico de amplio espectro y resolver el parto."]],"d":[{"n":"Penicilina G","p":"Estreptococo B positivo o con factores de riesgo","x":"5 millones UI IV; luego 2.5-3 millones cada 4 h hasta que nazca","w":"Preguntar alergia. Protege más si se inicia 4 h antes del nacimiento."},{"n":"Ampicilina","p":"Alternativa a penicilina","x":"2 g IV; luego 1 g cada 4 h hasta que nazca","w":"Preguntar alergia."},{"n":"Oxitocina","p":"Al nacer el bebé, para prevenir hemorragia","x":"10 UI IM","w":"No en bolo IV rápido. Descartar que venga otro bebé."},{"n":"Sulfato de magnesio","p":"Preeclampsia grave o eclampsia en el parto","x":"4-6 g IV en 15-20 min y luego 1-2 g/h","w":"Vigilar reflejos, respiración y orina. Antídoto: gluconato de calcio al 10 %, 1 g (10 mL) IV lento. No dar en miastenia."}],"t":["Gesta ___, partos ___, cesáreas ___, abortos ___; embarazo de ___ semanas. Inicia trabajo de parto hace ___ horas con contracciones ___, membranas ___, líquido ___. Control prenatal: ___.","Trabajo de parto de ___ semanas en fase ___ (latente / activa), con ___ (sufrimiento fetal / distocia / prolapso de cordón / sin complicación).","Monitoreo fetal continuo, tacto vaginal seriado, grupo y Rh, profilaxis de estreptococo B según resultado. Valoración por Obstetricia a las ___ y Pediatría al nacer."]},{"id":"posparto","n":"Sangrado después del parto","b":"sangrado posparto, hemorragia posparto, HPP, atonía uterina, sangrado puerperal, puerperio, retención de placenta, desgarro, 4 T","g":["gineco","Embarazo y parto"],"f":["aafp-hpp-2023","oms-hpp-2025","sutura-hpp","aafp-hpp-2017","nom-004"],"a":[["gin-hpp","Hemorragia posparto"]],"c":[["indice-choque","Índice de choque"]],"r":[["Sangrado de 500 mL o más, o de 300 mL con signos vitales alterados","Código hemorragia: dos vías gruesas, sangre cruzada y masaje uterino."],["Hipotensión, FC mayor de 110 o piel pálida y fría","Choque hemorrágico: cristaloide, sangre y Obstetricia ya."],["Útero blando y sangrado continuo","Atonía uterina: masaje uterino, vaciar la vejiga y oxitocina."],["Tejido o placenta incompleta en la vagina","Retención de restos: exploración y extracción por Obstetricia."],["Sangrado con desgarro visible","Revisar el canal del parto con luz y suturar con Obstetricia."]],"q":[["¿Sangra desde el parto?","sangrado desde el parto"],["¿Empapa una toalla cada hora?","sangrado que empapa una toalla cada hora"],["¿Salen coágulos grandes?","expulsión de coágulos grandes"],["¿Hubo cesárea en este parto?","cesárea en este parto"],["¿El parto fue largo o usaron fórceps o ventosa?","trabajo de parto prolongado o uso de fórceps o ventosa"],["¿Tiene dolor en el bajo vientre o en la vulva?","dolor en el bajo vientre o perineal"],["¿Tiene presión alta o preeclampsia en este embarazo?","hipertensión o preeclampsia en este embarazo"],["¿Tenía anemia en el embarazo?","anemia en el embarazo"],["¿La placenta salió incompleta o en pedazos?","placenta incompleta"],["¿Tiene fiebre después del parto?","fiebre después del parto"],["¿Le dieron oxitocina o misoprostol en el parto?","uso de oxitocina o misoprostol en el parto"]],"e":[["Útero blando o aumentado de tamaño","útero blando"],["Sangrado activo por la vagina","sangrado activo por la vagina"],["Desgarro o hematoma en la vulva","desgarro o hematoma vulvar"],["Restos de placenta o coágulos en la vagina","restos de placenta o coágulos en la vagina"],["Piel pálida, fría o sudorosa","piel pálida, fría o sudorosa"],["Taquicardia","taquicardia"]],"p":[["Biometría hemática, grupo y Rh","Anemia y tipo sanguíneo."],["Tipo y cruce de sangre","Tenerlo listo antes de que la hemorragia sea grave."],["Fibrinógeno y tiempos de coagulación","Coagulopatía, sobre todo si el sangrado sigue."],["Ultrasonido pélvico","Retención de restos o placenta."],["Química sanguínea, creatinina, electrolitos y lactato","Función renal, potasio y perfusión."]],"s":[["Atonía uterina","Masaje uterino, vaciar la vejiga y oxitocina según protocolo."],["Desgarro del canal del parto","Revisar con luz y suturar con Obstetricia."],["Retención de placenta","Ultrasonido y extracción por Obstetricia."],["Coagulopatía","Fibrinógeno y tiempos de coagulación."]],"d":[{"n":"Oxitocina","p":"Primer fármaco","x":"10-40 UI en 500-1 000 mL IV, o 10 UI IM","w":"No en bolo IV rápido: baja la presión. Dar masaje uterino."},{"n":"Ácido tranexámico","p":"Desde el diagnóstico, junto con la oxitocina","x":"1 g IV en 10 min, en las primeras 3 h; repetir a los 30 min si sigue","w":"No dar con trombosis activa."},{"n":"Metilergonovina","p":"Atonía que no cede","x":"0.2 mg IM; repetir cada 2-4 h","w":"No dar con hipertensión o preeclampsia. Nunca en bolo IV."},{"n":"Carboprost","p":"Atonía que no cede","x":"250 µg IM; repetir cada 15-90 min. Máximo 2 mg","w":"No dar con asma. Da diarrea y fiebre."},{"n":"Misoprostol","p":"Si no hay los anteriores","x":"800-1 000 µg rectal o 600-800 µg sublingual, una vez","w":"Da fiebre y escalofrío."}],"t":["Gesta ___, partos ___, cesáreas ___; parto vaginal / cesárea de ___ semanas hace ___ horas. Sangrado de ___ mL, con ___ (atonía / desgarro / retención / coagulopatía). Pérdida calculada ___ mL.","Hemorragia posparto ___ (atonía / trauma / tejido / coagulopatía), con ___ (sin choque / choque hemorrágico).","Dos vías, sangre cruzada, masaje uterino, tratamiento según causa y vigilancia de signos vitales cada ___ min. Valoración por Obstetricia a las ___."]},{"id":"pretermino","n":"Contracciones o salida de líquido antes de tiempo","b":"parto pretérmino, amenaza de parto prematuro, contracciones prematuras, ruptura prematura de membranas, RPM, líquido antes de tiempo, bolsa rota","g":["gineco","Embarazo y parto"],"f":["gpc-parto-pretermino","acog-rpm","perinatology-pretermino","pmc-latencia","aafp-egb-2012","nom-004"],"a":[],"c":[],"r":[["Contracciones con dilatación de 4 cm o más","Parto pretérmino inminente: avisar a Neonatología y a Obstetricia ya."],["Salida de líquido con fiebre o útero doloroso","Corioamnionitis: antibiótico y resolver el parto según Obstetricia."],["Sangrado con contracciones","Desprendimiento o placenta previa. Sin tacto vaginal hasta descartar placenta previa por ultrasonido."],["Salida de líquido antes de la semana 34","Ruptura prematura de membranas pretérmino: prueba de ruptura, antibiótico de latencia y valorar esteroides."],["Sin latido fetal o FCF fuera de rango","Monitoreo y valorar cesárea con Obstetricia."]],"q":[["¿Tiene contracciones regulares?","contracciones regulares"],["¿Tiene embarazo de menos de 37 semanas?","embarazo de menos de 37 semanas"],["¿Salió líquido por la vagina?","salida de líquido transvaginal"],["¿Siente dolor o presión en la pelvis?","dolor o presión pélvica"],["¿Tiene sangrado o manchado?","sangrado vaginal"],["¿Tuvo un parto prematuro antes?","parto pretérmino previo"],["¿Tiene fiebre o ardor al orinar?","fiebre o disuria"],["¿Tiene embarazo de gemelos o más?","embarazo múltiple"],["¿Le hicieron cerclaje o cirugía en el cuello del útero?","cerclaje o cirugía cervical previa"],["¿Disminuyeron los movimientos del bebé?","disminución de movimientos fetales"],["¿Fuma, bebe alcohol o usa drogas?","tabaquismo, alcohol o drogas"],["¿Tiene alergia a la penicilina?","alergia a betalactámicos"]],"e":[["Útero contraído o tenso al tacto","útero hipertónico"],["Dilatación o borramiento cervical","dilatación o borramiento cervical"],["Líquido amniótico en la vagina a la especuloscopia","salida de líquido amniótico a la especuloscopia"],["Fiebre o taquicardia materna","fiebre o taquicardia materna"],["Sangrado al espejo","sangrado a la especuloscopia"],["Presentación no cefálica","presentación no cefálica"]],"p":[["Ultrasonido obstétrico","Edad gestacional, presentación, placenta y longitud cervical."],["Prueba de ruptura de membranas","pH vaginal y prueba de helecho."],["Biometría, química sanguínea y examen general de orina","Infección y función renal."],["Cardiotocografía","Vigilancia fetal."],["Cultivo de secreción vaginal","Estreptococo B y otras infecciones si hay duda."]],"s":[["Ruptura prematura de membranas","Prueba de ruptura, antibiótico de latencia según protocolo y valorar esteroides."],["Infección intraamniótica","Hemocultivos, antibiótico de amplio espectro y resolver el parto."],["Trabajo de parto pretérmino","Cardiotocografía, longitud cervical y valorar tocólisis con Obstetricia."]],"d":[{"n":"Betametasona","p":"Riesgo de parto en 7 días, semanas 24 a 34","x":"12 mg IM cada 24 h, 2 dosis","w":"Sube la glucosa. No retrasar el parto si hay corioamnionitis. De la semana 34 a la 36, decidir con Obstetricia."},{"n":"Dexametasona","p":"Alternativa a betametasona","x":"6 mg IM cada 12 h, 4 dosis","w":"Mismas precauciones."},{"n":"Nifedipino","p":"Frenar contracciones hasta 48 h","x":"20 mg VO; se puede repetir a los 30 min. Máximo 160 mg al día","w":"No dar con presión baja o cardiopatía. Cuidado si recibe magnesio. No frenar con infección, sangrado grave o sufrimiento fetal."},{"n":"Indometacina","p":"Alternativa, antes de la semana 32","x":"50-100 mg VO o rectal; luego 25-50 mg cada 6 h, no más de 48 h","w":"No dar desde la semana 32: puede cerrar el conducto arterioso. No con úlcera, sangrado o daño renal."},{"n":"Sulfato de magnesio","p":"Proteger el cerebro fetal si el parto es inminente antes de la semana 32","x":"4 g IV en 30 min y luego 1 g/h hasta que nazca, no más de 24 h","w":"Vigilar reflejos, respiración y orina. No dar en miastenia."},{"n":"Penicilina G","p":"Prevenir estreptococo B si está en trabajo de parto","x":"5 millones UI IV; luego 2.5-3 millones cada 4 h","w":"Preguntar alergia."},{"n":"Antibiótico de latencia","p":"Ruptura de membranas antes de la semana 34, sin infección ni trabajo de parto","x":"Ampicilina 2 g IV + eritromicina 250 mg IV cada 6 h por 48 h; luego amoxicilina 250 mg + eritromicina 500 mg VO cada 8 h por 5 días","w":"Si no hay eritromicina IV: azitromicina 1 g VO una vez. No dar amoxicilina con clavulanato: riesgo de enterocolitis en el bebé."}],"t":["Gesta ___, partos ___, abortos ___; embarazo de ___ semanas. Inicia hace ___ con ___ (contracciones / salida de líquido / dolor pélvico), dilatación de ___ cm. Control prenatal: ___.","Amenaza de parto pretérmino de ___ semanas por ___ (ruptura prematura de membranas / trabajo de parto pretérmino / infección).","Vigilancia materna y fetal, laboratorio, ultrasonido, cardiotocografía. Valoración por Obstetricia y Neonatología a las ___."]},{"id":"hiperemesis","n":"Vómito en el embarazo","b":"náusea, vómito del embarazo, hiperemesis gravídica, deshidratación en el embarazo, Wernicke, tiamina","g":["gineco","Embarazo y parto"],"f":["msd-hiperemesis","ficha-doxilamina","msd-wernicke","nom-004"],"a":[],"c":[],"r":[["Vómito con sangre o aspecto de café molido","Hemorragia digestiva alta: valorar y pedir biometría, grupo y Rh."],["Confusión, somnolencia o movimientos oculares raros","Pensar en Wernicke: tiamina antes de dar glucosa."],["No retiene ningún líquido por más de 24 horas o pierde más del 5 % del peso","Deshidratación: hospitalizar y vía venosa."],["Fiebre o dolor abdominal","Descartar pielonefritis, apendicitis o pancreatitis."],["Mareo al ponerse de pie u orina escasa","Deshidratación grave: vía venosa y revisar electrolitos."]],"q":[["¿Vomita varias veces al día?","vómito varias veces al día"],["¿Vomita todo lo que toma, hasta el agua?","intolerancia a los líquidos"],["¿Perdió peso desde el inicio del embarazo?","pérdida de peso"],["¿Orina menos o muy oscura?","oliguria u orina oscura"],["¿Se marea al ponerse de pie?","mareo ortostático"],["¿Tiene dolor en el abdomen?","dolor abdominal"],["¿Tiene fiebre?","fiebre"],["¿Es su primer embarazo?","primer embarazo"],["¿Tuvo vómitos así en otro embarazo?","hiperemesis en embarazo previo"],["¿Empezó un medicamento nuevo?","medicamento nuevo"],["¿Es un embarazo de gemelos?","embarazo múltiple"],["¿Bebe alcohol o usa drogas?","consumo de alcohol o drogas"]],"e":[["Mucosas secas","mucosas secas"],["Hipotensión ortostática","hipotensión ortostática"],["Nistagmo","nistagmo"],["Ataxia o incapacidad para caminar","ataxia"],["Confusión","confusión"],["Dolor abdominal a la palpación","dolor abdominal a la palpación"]],"p":[["Biometría hemática, química sanguínea y electrolitos","Potasio y bicarbonato, alteraciones por el vómito."],["Gasometría","Si hay alcalosis o acidosis metabólica."],["Examen general de orina","Cetonas y densidad."],["Ultrasonido obstétrico","Vitalidad fetal y descartar embarazo múltiple o enfermedad trofoblástica."],["TSH y T4 libre","Descartar hipertiroidismo."]],"s":[["Encefalopatía de Wernicke","Tiamina antes de glucosa y valorar con Neurología."],["Infección urinaria o pielonefritis","Examen general de orina y urocultivo."],["Pancreatitis o colecistitis","Lipasa y ultrasonido de hígado y vías biliares."],["Tirotoxicosis","TSH y T4 libre."]],"d":[{"n":"Tiamina","p":"Vómito prolongado, antes de cualquier suero con glucosa","x":"100 mg IV","w":"Previene Wernicke. Si ya hay confusión, ataxia o nistagmo: 500 mg IV en 30 min cada 8 h y avisar al adscrito."},{"n":"Doxilamina + piridoxina","p":"Vómito leve a moderado","x":"10/10 mg: 2 tabletas al acostarse. Máximo 4 al día","w":"Da sueño."},{"n":"Piridoxina","p":"Náusea leve","x":"10-25 mg VO cada 6-8 h","w":"Primer paso si no hay la combinación."},{"n":"Metoclopramida","p":"Vómito que no cede","x":"5-10 mg IV lento o VO cada 6-8 h","w":"Puede dar inquietud o distonía. No combinar con prometazina."},{"n":"Ondansetrón","p":"Vómito que no cede","x":"8 mg VO o IV cada 12 h","w":"Alarga el QT: corregir potasio antes. Antes de la semana 10, decidir con Obstetricia."},{"n":"Prometazina","p":"Alternativa","x":"12.5-25 mg VO, IM o rectal cada 4-8 h","w":"Da sueño. Evitar IV: puede dañar el tejido."}],"t":["Gesta ___, embarazo de ___ semanas. Inicia hace ___ con vómito de ___ veces al día, pérdida de peso de ___ kg. Último líquido retenido: ___.","Hiperemesis gravídica con ___ (deshidratación leve / deshidratación grave / alteraciones electrolíticas / sospecha de Wernicke).","Vía venosa, control de líquidos y electrolitos, antiemético según tolerancia y valoración por Obstetricia a las ___."]},{"id":"sangrado-vaginal","n":"Sangrado vaginal sin embarazo","b":"sangrado uterino anormal, sangrado intermenstrual, sangrado posmenopáusico, PALM-COEIN, prueba de embarazo, menstruación abundante","g":["gineco","Ginecología"],"f":["cdc-usmec-2024","ihs-sua","nom-004"],"a":[["gin-sangrado","Sangrado del primer trimestre"]],"c":[],"r":[["Sangrado que empapa una toalla cada hora","Choque o anemia grave: dos vías, sangre cruzada y valorar Ginecología ya."],["Prueba de embarazo positiva con sangrado y dolor","Embarazo ectópico hasta demostrar lo contrario."],["Sangrado después de la menopausia","Descartar cáncer de endometrio: derivar a Ginecología para estudio."],["Sangrado con fiebre o dolor pélvico intenso","Pensar en infección pélvica o absceso tuboovárico."],["Mareo, palidez o taquicardia con sangrado","Anemia aguda: biometría y tipo y Rh de inmediato."]],"q":[["¿Sangra fuera de la regla?","sangrado fuera de la regla"],["¿Sangra más que una regla normal?","sangrado mayor que la menstruación"],["¿Sangra después de la relación sexual?","sangrado poscoital"],["¿Tuvo relaciones sexuales en las últimas semanas?","relaciones sexuales recientes"],["¿Hay posibilidad de embarazo?","posibilidad de embarazo"],["¿Usa anticonceptivos hormonales?","uso de anticonceptivos hormonales"],["¿Tiene migraña con aura o antecedente de trombosis?","migraña con aura o trombosis previa"],["¿Fuma?","tabaquismo"],["¿Tiene problemas de coagulación o toma anticoagulantes?","trastorno de la coagulación o anticoagulante"],["¿Tuvo sangrado abundante en otras ocasiones?","sangrado abundante previo"],["¿Tiene flujo con mal olor o fiebre?","flujo fétido o fiebre"]],"e":[["Sangrado activo a la especuloscopia","sangrado activo a la especuloscopia"],["Sangrado al contacto del cuello del útero","sangrado al contacto cervical"],["Dolor al mover el cuello del útero","dolor a la movilización cervical"],["Masa o dolor en los anexos","masa o dolor anexial"],["Lesión visible en el cuello del útero","lesión cervical visible"],["Palidez de tegumentos","palidez de tegumentos"]],"p":[["Prueba de embarazo en orina o sangre","Siempre, antes de cualquier otro estudio."],["Biometría hemática y ferritina","Anemia por sangrado."],["Ultrasonido transvaginal","Endometrio, miomas y ovarios."],["Tipo y Rh","Si el sangrado es abundante."],["Tiempos de coagulación","Si hay sangrado abundante o antecedente de coagulopatía."]],"s":[["Embarazo ectópico o aborto","Beta-hCG cuantitativa y ultrasonido."],["Causa hormonal o estructural (PALM-COEIN)","Ultrasonido, TSH y prolactina según hallazgos."],["Cáncer de endometrio o de cuello uterino","Biopsia o estudio por Ginecología."],["Coagulopatía o efecto de anticoagulante","Tiempos de coagulación y valorar hemostasia."]],"d":[{"n":"Ácido tranexámico","p":"Sangrado abundante","x":"1 300 mg VO cada 8 h, hasta 5 días","w":"No dar con trombosis previa ni junto con anticonceptivo combinado. Bajar la dosis con daño renal."},{"n":"Anticonceptivo combinado (35 µg de etinilestradiol)","p":"Sangrado agudo, estable y sin embarazo","x":"1 tableta VO cada 8 h por 7 días; luego 1 al día","w":"No dar con migraña con aura, trombosis, tabaquismo desde los 35 años, hipertensión, cáncer de mama o daño hepático."},{"n":"Medroxiprogesterona","p":"Si no puede usar estrógenos","x":"20 mg VO cada 8 h por 7 días","w":"No dar con cáncer de mama. Descartar embarazo antes."},{"n":"Cristaloide y sangre","p":"Presión baja o taquicardia","x":"Dos vías gruesas, cristaloide en bolos y cruce de sangre","w":"Avisar a Ginecología: puede necesitar legrado o taponamiento."}],"t":["Sangrado vaginal fuera de ciclo de ___ días de duración, ___ (abundante / escaso), inicio hace ___. Prueba de embarazo: ___. Anticonceptivo: ___.","Sangrado uterino anormal de causa ___ (estructural / no estructural), con ___ (sin anemia / con anemia).","Prueba de embarazo, biometría, ultrasonido transvaginal y valoración por Ginecología a las ___. Control de sangrado según causa."]},{"id":"pelvico","n":"Dolor pélvico o flujo","b":"dolor pélvico, flujo vaginal, EPI, enfermedad pélvica inflamatoria, torsión ovárica, ectópico, absceso tuboovárico, violencia sexual, NOM-046","g":["gineco","Ginecología"],"f":["msd-epi","msd-ectopico","aafp-ectopico-2014","cdc-its-aafp","cdc-its-tabla","cdc-violencia-sexual","ficha-ketorolaco","nom-004"],"a":[],"c":[],"r":[["Fiebre con dolor pélvico o flujo purulento","Enfermedad pélvica inflamatoria o absceso tuboovárico: tratamiento sin esperar el cultivo."],["Dolor súbito e intenso con náusea o vómito","Torsión ovárica: ultrasonido con Doppler y Ginecología ya, sin retrasar."],["Prueba de embarazo positiva con dolor y sangrado","Embarazo ectópico hasta demostrar lo contrario."],["Dolor pélvico con signos de peritonitis","Abdomen agudo: cirugía y Ginecología urgente."],["Sospecha de violencia sexual","Atención sin juzgar, profilaxis y registro según NOM-046. Solo como alarma: el protocolo completo se revisa con el hospital."]],"q":[["¿Le duele de un solo lado de la pelvis?","dolor pélvico unilateral"],["¿Tiene fiebre?","fiebre"],["¿Tiene flujo con mal olor o purulento?","flujo fétido o purulento"],["¿Le duele al tener relaciones?","dispareunia"],["¿Sangra entre reglas?","sangrado intermenstrual"],["¿Se le retrasó la menstruación?","retraso menstrual"],["¿Tiene náusea o vómito?","náusea o vómito"],["¿Tiene cambio reciente de pareja o varias parejas?","cambio reciente de pareja o varias parejas"],["¿Usa DIU?","uso de DIU"],["¿Le arde al orinar?","disuria"],["¿Tuvo infección pélvica o cirugía pélvica antes?","infección o cirugía pélvica previa"],["¿Tuvo una relación sexual sin consentimiento?","agresión sexual reciente"]],"e":[["Dolor al mover el cuello del útero","dolor a la movilización cervical"],["Dolor a la palpación del útero o de los anexos","dolor a la palpación uterina o anexial"],["Masa anexial palpable","masa anexial palpable"],["Flujo purulento a la especuloscopia","flujo purulento a la especuloscopia"],["Fiebre o taquicardia","fiebre o taquicardia"],["Lesiones o sangrado genital","lesiones o sangrado genital"]],"p":[["Prueba de embarazo","Siempre, para descartar ectópico."],["Biometría hemática y proteína C reactiva","Infección."],["Ultrasonido transvaginal con Doppler","Torsión ovárica, absceso y ectópico."],["PCR de clamidia y gonococo","Infección de transmisión sexual."],["Examen general de orina","Descartar infección urinaria."]],"s":[["Enfermedad pélvica inflamatoria","Tratamiento empírico con ceftriaxona, doxiciclina y metronidazol, sin esperar el cultivo."],["Torsión ovárica","Ultrasonido con Doppler y cirugía sin retrasar."],["Embarazo ectópico","Beta-hCG cuantitativa y ultrasonido."],["Violencia sexual","Atención, profilaxis y registro según NOM-046."]],"d":[{"n":"Ceftriaxona + doxiciclina + metronidazol","p":"Enfermedad pélvica inflamatoria que se va a casa","x":"Ceftriaxona 500 mg IM una vez + doxiciclina 100 mg VO cada 12 h + metronidazol 500 mg VO cada 12 h, 14 días","w":"Doxiciclina no se da en embarazo. Revalorar en 72 h. Hospitalizar con absceso, embarazo, vómito o cuadro grave."},{"n":"Ketorolaco","p":"Dolor, sin embarazo","x":"30 mg IV cada 6 h. Máximo 120 mg al día y 5 días","w":"Prueba de embarazo antes. 15 mg (máximo 60 mg al día) con 65 años o más, menos de 50 kg o daño renal. No dar con úlcera o sangrado."},{"n":"Profilaxis tras violencia sexual","p":"Agresión sexual","x":"Ceftriaxona 500 mg IM una vez + doxiciclina 100 mg cada 12 h y metronidazol 500 mg cada 12 h, 7 días","w":"Profilaxis para VIH antes de 72 h. Revisar vacuna de hepatitis B. No exige denuncia previa."},{"n":"Levonorgestrel","p":"Anticoncepción de emergencia","x":"1.5 mg VO, una dosis, en los primeros 5 días","w":"Sirve más mientras más pronto. NOM-046: ofrecerla hasta 120 h."}],"t":["Mujer de ___ años con dolor pélvico de ___ horas o días, de lado ___, con ___ (fiebre / flujo / náusea / sangrado). Última menstruación: ___. Prueba de embarazo: ___.","Dolor pélvico por ___ (enfermedad pélvica inflamatoria / torsión ovárica / embarazo ectópico / absceso tuboovárico / otra).","Prueba de embarazo, laboratorio, ultrasonido con Doppler, tratamiento según sospecha y valoración por Ginecología a las ___."]},{"id":"nino-paro","n":"Niño grave o en paro","b":"niño grave, paro pediátrico, RCP, PALS, choque en niño, no responde, triángulo de evaluación, sepsis","g":["pediatria","Urgencias del niño"],"f":["aha-pals-2025","msd-rcp-ped","sccm-ninos","msf-ceftriaxona","msd-anafilaxia","nom-004"],"a":[],"c":[],"r":[["No respira o solo jadea","Abrir vía aérea y ventilar con bolsa. En el niño el paro casi siempre empieza por la respiración."],["Sin pulso, o pulso menor de 60 con mala perfusión a pesar de ventilar","RCP: 15 compresiones por 2 ventilaciones con dos reanimadores, 30 por 2 si está solo. A 100-120 por minuto."],["Fibrilación o taquicardia ventricular sin pulso","Descarga de 2 J/kg; la segunda de 4 J/kg; después, 4 o más hasta 10 J/kg sin pasar la dosis de adulto."],["Llenado capilar lento, piel moteada o somnolencia","Choque aunque la presión sea normal: la presión baja es tardía en el niño."],["Sin acceso venoso en 1-2 min","Vía intraósea."],["Manchas moradas que no desaparecen al presionar, con fiebre","Meningococo o sepsis: antibiótico en la primera hora."]],"q":[["¿Dejó de respirar o se puso morado?","apnea o cianosis"],["¿Fiebre?","fiebre"],["¿Vómito o diarrea?","vómito o diarrea"],["¿Se atragantó?","atragantamiento"],["¿Convulsionó?","convulsión"],["¿Se golpeó o cayó?","trauma"],["¿Pudo tomar algún medicamento o tóxico?","posible ingesta de tóxico"],["¿Tiene cardiopatía u otra enfermedad?","cardiopatía o enfermedad crónica"],["¿Orina menos?","disminución de la orina"],["¿Tiene alergias?","alergias"]],"e":[["Tono flojo o no interactúa","hipotonía o falta de interacción"],["Quejido, aleteo o tiraje","datos de dificultad respiratoria"],["Piel pálida, moteada o azul","palidez, piel moteada o cianosis"],["Llenado capilar mayor de 2 s","llenado capilar lento"],["Pulsos débiles","pulsos débiles"],["Hígado crecido","hepatomegalia"],["Petequias o púrpura","petequias o púrpura"]],"p":[["Peso real o por cinta de Broselow","Todas las dosis dependen de esto."],["Glucosa capilar","De inmediato: el niño grave se queda sin reservas."],["Gasometría, lactato y electrolitos","Potasio y calcio en el paro."],["Hemocultivo","Antes del antibiótico, sin retrasarlo."],["Ultrasonido a pie de cama","Derrame, neumotórax y llenado del corazón."]],"s":[["Choque séptico","Fiebre y mala perfusión."],["Choque por pérdida de líquidos","Diarrea, vómito o sangrado."],["Choque cardiogénico","Hígado grande, estertores o empeora con líquidos: ecocardiograma."],["Causa respiratoria","Obstrucción, crup, asma o neumonía."]],"d":[{"n":"Adrenalina en paro","p":"Sin ritmo desfibrilable, cuanto antes; con ritmo desfibrilable, tras la segunda descarga","x":"0.01 mg/kg IV o intraósea cada 3-5 min. Máximo 1 mg","w":"Usar la de 0.1 mg/mL (0.1 mL/kg): si solo hay de 1 mg/mL, diluir 1 mL a 10 mL.","c":[0.01,0.01,1,"mg"]},{"n":"Amiodarona","p":"Fibrilación o taquicardia ventricular que no cede a descargas","x":"5 mg/kg IV o intraósea; hasta 3 dosis. Máximo 300 mg la primera y 150 mg las siguientes","w":"En paro va en bolo. Con pulso, lenta y con Cardiología.","c":[5,5,300,"mg","Primera dosis"]},{"n":"Lidocaína","p":"Alternativa a amiodarona","x":"1 mg/kg IV o intraósea","w":"No combinar con amiodarona.","c":[1,1,0,"mg"]},{"n":"Cristaloide balanceado","p":"Choque sin datos de falla cardiaca","x":"10-20 mL/kg IV en 5-20 min; revalorar después de cada bolo. Máximo 1 000 mL por bolo","w":"Suspender si crece el hígado o hay estertores. Si sigue con presión baja tras 40 mL/kg, adrenalina o norepinefrina con Terapia Intensiva.","c":[10,20,1000,"mL","Cada bolo"]},{"n":"Dextrosa al 10 %","p":"Glucosa baja","x":"5 mL/kg IV (0.5 g/kg). Máximo 250 mL","w":"No usar dextrosa al 50 % en niños pequeños. Repetir la glucosa a los 15 min.","c":[5,5,250,"mL"]},{"n":"Ceftriaxona","p":"Sepsis fuera del periodo neonatal","x":"50 mg/kg IV cada 12 h. Máximo 2 g por dosis","w":"No juntar con calcio IV. En menores de 1 mes ver «Recién nacido enfermo».","c":[50,50,2000,"mg","Cada dosis"]}],"t":["Niño de ___ (edad), ___ kg, traído por ___ desde hace ___. Triángulo: apariencia ___, respiración ___, piel ___. Pérdida del pulso a las ___ h; RCP de ___ min.","___ (paro o choque ___) por ___.","Vía ___, líquidos ___ mL/kg, adrenalina ___ dosis, antibiótico a las ___ h, glucosa ___. Terapia Intensiva Pediátrica avisada a las ___ h."]},{"id":"nino-fiebre","n":"Niño con fiebre","b":"fiebre en niño, calentura, lactante febril, fiebre sin foco, meningitis, otitis, infección urinaria, sepsis","g":["pediatria","Urgencias del niño"],"f":["msf-paracetamol","msf-ibuprofeno","msf-amoxicilina","msf-ceftriaxona","msd-meningitis","sccm-ninos","msd-ivu-ninos","nom-004"],"a":[["inf-meningitis","Sospecha de meningitis bacteriana"]],"c":[],"r":[["Menor de 1 mes con 38 °C o más","Siempre se hospitaliza: hemocultivo, orina, punción lumbar y antibiótico."],["De 1 a 3 meses con 38 °C o más","Biometría, orina y hemocultivo aunque se vea bien. Valorar punción lumbar con el adscrito."],["Manchas moradas que no desaparecen al presionar","Meningococo: ceftriaxona ya."],["Cuello rígido, fontanela abombada o irritable que no se consuela","Meningitis: antibiótico sin esperar la punción."],["Somnoliento, moteado o respira rápido","Sepsis: líquidos y antibiótico en 1 h."],["Fiebre de 5 días o más con ojos, labios o manos rojos","Pensar en Kawasaki."]],"q":[["¿Lleva 5 días o más?","fiebre de 5 días o más"],["¿Come o bebe menos de la mitad?","disminución de la ingesta"],["¿Orina menos?","disminución de la orina"],["¿Tos o dificultad para respirar?","tos o dificultad para respirar"],["¿Vómito o diarrea?","vómito o diarrea"],["¿Se jala o le duele el oído?","dolor de oído"],["¿Llora al orinar o huele mal la orina?","datos urinarios"],["¿Ronchas?","exantema"],["¿Tiene vacunas incompletas?","esquema de vacunación incompleto"],["¿Hay alguien enfermo en casa o viajaron?","contacto con enfermos o viaje reciente"],["¿Convulsionó con la fiebre?","convulsión con fiebre"]],"e":[["Mal aspecto o no fija la mirada","mal aspecto general"],["Rigidez de cuello o fontanela abombada","rigidez de nuca o fontanela abombada"],["Petequias","petequias"],["Tímpano abombado","tímpano abombado"],["Exudado en amígdalas","exudado amigdalino"],["Tiraje o estertores","tiraje o estertores"],["Dolor en una articulación o no apoya","dolor articular o rechazo a la marcha"]],"p":[["Examen de orina y urocultivo","Niña menor de 2 años o niño no circuncidado menor de 1 año sin foco. Muestra por sonda, no por bolsa."],["Biometría y PCR","Menores de 3 meses o mal aspecto."],["Hemocultivo","Menores de 3 meses, mal aspecto o defensas bajas."],["Punción lumbar","Menor de 1 mes, o datos de meningitis."],["Radiografía de tórax","Solo si hay datos respiratorios o saturación baja."]],"s":[["Infección viral","Buen aspecto con tos, rinorrea o contacto enfermo."],["Infección urinaria","La bacteriana más frecuente sin foco."],["Otitis media","Tímpano abombado, no solo rojo."],["Meningitis o sepsis","Mal aspecto: cultivos y antibiótico."]],"d":[{"n":"Paracetamol","p":"Malestar por fiebre","x":"15 mg/kg VO cada 6 h. Máximo 1 g por dosis y 60 mg/kg al día","w":"En menor de 1 mes, 10 mg/kg por dosis y nunca sin que lo vea un médico. Revisar mg por mL: gotas y jarabe no son iguales.","c":[15,15,1000,"mg","Cada dosis"]},{"n":"Ibuprofeno","p":"Malestar por fiebre, desde los 3 meses","x":"5-10 mg/kg VO cada 8 h. Máximo 400 mg por dosis y 30 mg/kg al día","w":"No dar con deshidratación, vómito, varicela, dengue o sangrado.","c":[5,10,400,"mg","Cada dosis"]},{"n":"Amoxicilina","p":"Otitis media que requiere antibiótico","x":"30 mg/kg VO cada 8 h. Máximo 1 g por dosis","w":"De 2 años o más, un solo oído y sin secreción se puede observar 48 h. Preguntar alergia.","c":[30,30,1000,"mg","Cada dosis"]},{"n":"Ceftriaxona","p":"Sospecha de meningitis o sepsis, mayor de 1 mes","x":"50 mg/kg IV cada 12 h. Máximo 2 g por dosis","w":"No juntar con calcio IV. No retrasarla por estudios.","c":[50,50,2000,"mg","Cada dosis"]},{"n":"Vancomicina","p":"Meningitis, junto con ceftriaxona","x":"15 mg/kg IV cada 6 h. Máximo 1 g por dosis","w":"Pasar en 1 h o más. Vigilar función renal y niveles.","c":[15,15,1000,"mg","Cada dosis"]},{"n":"Dexametasona","p":"Meningitis, antes o con el antibiótico","x":"0.15 mg/kg IV cada 6 h por 4 días. Máximo 10 mg por dosis","w":"No dar si ya recibió antibiótico hace horas ni en recién nacidos.","c":[0.15,0.15,10,"mg","Cada dosis"]}],"t":["Niño de ___ (edad), ___ kg, con fiebre de ___ °C desde hace ___, con ___. Ingesta ___, pañales mojados ___ en 24 h. Vacunas ___.","Fiebre ___ (sin foco o por ___) en paciente de ___ aspecto.","Antipirético ___ mg, estudios ___, antibiótico ___. Alta con datos de alarma y cita en 24-48 h, u hospitalización: ___."]},{"id":"nino-respirar","n":"Niño que respira mal","b":"bronquiolitis, asma, crup, laringotraqueítis, neumonía, silbido, tiraje, cuerpo extraño, estridor, tos de perro","g":["pediatria","Urgencias del niño"],"f":["msd-asma-dosis","msf-magnesio","aafp-crup-2026","jh-crup","msd-crup","aap-bronquiolitis","aafp-neumonia-ninos-2021","msf-amoxicilina","msd-anafilaxia","nom-004"],"a":[],"c":[["silverman","Puntaje de Silverman-Andersen"]],"r":[["SatO2 menor de 90 %, azul o cansado","Oxígeno y sala de choque. Si deja de esforzarse, va a parar."],["Estridor en reposo, babea o se sienta inclinado","No acostarlo ni explorar la garganta. Anestesia y Otorrinolaringología."],["Se atragantó y empezó de golpe","Cuerpo extraño. Si no puede toser: 5 golpes en la espalda y 5 compresiones; en mayores de 1 año, abdominales."],["Pecho silencioso, no puede hablar o somnoliento","Crisis asmática que pone en riesgo la vida: Terapia Intensiva."],["Pausas al respirar en menor de 2 meses","Hospitalizar con monitor."],["Ronchas o hinchazón de la cara junto con la dificultad para respirar","Anafilaxia: adrenalina IM ya."]],"q":[["¿Empezó de golpe mientras comía o jugaba?","inicio súbito al comer o jugar"],["¿Tos como de perro o voz ronca?","tos perruna o disfonía"],["¿Le silba el pecho?","sibilancias"],["¿Fiebre?","fiebre"],["¿Es la primera vez?","primer episodio"],["¿Tiene asma o usa inhalador?","asma o uso de inhalador"],["¿Ha estado en terapia intensiva por esto?","ingreso previo a terapia intensiva"],["¿Come menos o moja menos pañales?","disminución de la ingesta o la orina"],["¿Fue prematuro o tiene cardiopatía?","prematurez o cardiopatía"],["¿Tiene vacunas incompletas?","esquema de vacunación incompleto"]],"e":[["Tiraje, aleteo o quejido","tiraje, aleteo o quejido"],["Respiración rápida para su edad","taquipnea para la edad"],["Sibilancias","sibilancias"],["Estertores en un solo lado","estertores localizados"],["Estridor en reposo","estridor en reposo"],["Ruidos disminuidos en un lado","ruidos respiratorios disminuidos de un lado"]],"p":[["SatO2","A todos. Meta de 92-95 %."],["Contar la respiración 1 min completo","Rápida: más de 60 en menor de 2 meses, 50 de 2 a 12 meses, 40 de 1 a 5 años."],["Radiografía de tórax","Solo si es grave, hay fiebre con foco o sospecha de cuerpo extraño. No de rutina en bronquiolitis, asma ni crup."],["Gasometría","Si está cansado: un CO2 normal en crisis grave es mala señal."]],"s":[["Bronquiolitis","Menor de 2 años con catarro y sibilancias: clínica, sin estudios."],["Asma","Mejora con salbutamol."],["Crup","Tos perruna y estridor: clínica."],["Neumonía","Fiebre, respiración rápida y estertores."],["Cuerpo extraño","Inicio súbito; radiografía normal no lo descarta: broncoscopia."]],"d":[{"n":"Oxígeno y aspiración nasal","p":"SatO2 baja","x":"Puntas o mascarilla, meta de 92-95 %","w":"En bronquiolitis es el tratamiento, junto con líquidos. No sirven salbutamol, corticoides ni antibiótico de rutina."},{"n":"Salbutamol nebulizado","p":"Asma","x":"0.15 mg/kg cada 20 min, 3 dosis. Mínimo 2.5 mg y máximo 5 mg por dosis","w":"En inhalador con espaciador: 4-10 disparos cada 20 min. Baja el potasio.","c":[0.15,0.15,5,"mg","Cada dosis",2.5]},{"n":"Ipratropio nebulizado","p":"Asma moderada o grave, junto con salbutamol","x":"0.25-0.5 mg cada 20 min, 3 dosis","w":"Solo en las primeras horas."},{"n":"Prednisolona o prednisona","p":"Asma, en la primera hora","x":"1-2 mg/kg VO al día por 3-5 días. Máximo al día: 20 mg en menores de 2 años, 30 mg de 3 a 5 y 40 mg de 6 a 11","w":"Si vomita, metilprednisolona IV 1-2 mg/kg al día.","c":[1,2,40,"mg","Al día, sin pasar de 20 mg si es menor de 2 años ni de 30 mg de 3 a 5,"]},{"n":"Sulfato de magnesio","p":"Asma grave que no mejora","x":"40 mg/kg IV en 20 min, dosis única. Máximo 2 g","w":"Vigilar presión y respiración.","c":[40,40,2000,"mg"]},{"n":"Dexametasona","p":"Crup de cualquier gravedad","x":"0.6 mg/kg VO, IM o IV, una dosis. Máximo 12 mg","w":"Otras guías ponen el máximo en 10 o 16 mg. VO funciona igual.","c":[0.6,0.6,12,"mg"]},{"n":"Adrenalina racémica nebulizada","p":"Crup con estridor en reposo","x":"0.5 mL de solución al 2.25 % diluida en salina; se puede repetir a las 2 h","w":"Si solo hay adrenalina de 1 mg/mL, la dosis es otra: usar el protocolo del hospital. Vigilar 2-4 h: el estridor puede volver."},{"n":"Amoxicilina","p":"Neumonía que se va a casa","x":"30 mg/kg VO cada 8 h por 5-7 días. Máximo 1 g por dosis","w":"Preguntar alergia. Hospitalizar con SatO2 menor de 90-92 %, menor de 3-6 meses o si no bebe.","c":[30,30,1000,"mg","Cada dosis"]},{"n":"Adrenalina IM","p":"Anafilaxia","x":"0.01 mg/kg de 1 mg/mL en el muslo; repetir cada 5-15 min. Máximo 0.5 mg","w":"Es el primer fármaco, antes que salbutamol o antihistamínico.","c":[0.01,0.01,0.5,"mg"]}],"t":["Niño de ___ (edad), ___ kg, con ___ desde hace ___. SatO2 ___ % al aire, FR ___. Episodios previos: ___. Ingesta: ___.","Dificultad respiratoria ___ (leve, moderada o grave) por ___.","Oxígeno a ___ L, ___ cada ___ min, corticoide a las ___ h. Revaloración a la hora: ___. Destino: ___."]},{"id":"nino-diarrea","n":"Niño con diarrea o vómito","b":"diarrea en niño, vómito, gastroenteritis, deshidratación, suero oral, plan A, plan B, plan C, zinc, rotavirus","g":["pediatria","Urgencias del niño"],"f":["msf-diarrea","msf-deshidratacion","msf-desnutricion","msf-ondansetron","msf-paracetamol","nom-004"],"a":[["ped-deshidratacion","Diarrea y deshidratación en el niño"]],"c":[["holliday-segar","Líquidos de mantenimiento (Holliday-Segar)"]],"r":[["Letárgico, no puede beber o pliegue muy lento","Plan C: Ringer lactato IV ya."],["Vómito verde","Obstrucción hasta demostrar lo contrario: ayuno y Cirugía."],["Sangre en heces con palidez u orina escasa","Síndrome urémico hemolítico: biometría y creatinina. No dar antibiótico sin decidirlo con el adscrito."],["Vómito sin diarrea con dolor de cabeza, somnolencia o respiración profunda","Pensar en meningitis, presión intracraneal o cetoacidosis: glucosa."],["Desnutrición grave","Los líquidos IV rápidos pueden matarlo: usar el plan para desnutrido."],["Menor de 2 meses","Hospitalizar o valorar con el adscrito aunque se vea bien."]],"q":[["¿Bebe con mucha sed?","sed intensa"],["¿No quiere o no puede beber?","rechazo o incapacidad para beber"],["¿Vomita todo?","vómito de todo lo que toma"],["¿El vómito es verde?","vómito biliar"],["¿Sangre en las heces?","sangre en heces"],["¿Fiebre?","fiebre"],["¿Orinó en las últimas 6 horas?","orina en las últimas 6 h"],["¿Dolor de panza que va y viene con llanto?","dolor abdominal tipo cólico"],["¿Le dieron loperamida, antibiótico o un remedio?","tratamiento previo"],["¿Toma pecho?","lactancia materna"]],"e":[["Ojos hundidos","ojos hundidos"],["Pliegue que regresa lento","pliegue cutáneo lento"],["Irritable o letárgico","irritabilidad o letargo"],["Boca seca o sin lágrimas","mucosas secas"],["Llenado capilar mayor de 2 s","llenado capilar lento"],["Abdomen distendido o rígido","distensión o rigidez abdominal"]],"p":[["Peso","Compararlo con el anterior: es la mejor medida de lo perdido."],["Glucosa capilar","Si está somnoliento o come poco."],["Electrolitos y creatinina","Solo en deshidratación grave, plan C o diagnóstico dudoso."],["Coprocultivo","Con sangre, fiebre alta, viaje o brote. No de rutina."]],"s":[["Gastroenteritis viral","Clínica, sin estudios."],["Disentería","Sangre y fiebre: cultivo."],["Invaginación","Cólicos, vómito y heces como jalea: ultrasonido."],["Cetoacidosis","Glucosa capilar y cetonas."]],"d":[{"n":"Suero oral, plan A","p":"Sin deshidratación","x":"Después de cada evacuación: 50-100 mL en menores de 2 años y 100-200 mL desde los 2 años","w":"Seguir pecho y comida. Nada de refresco ni bebida deportiva."},{"n":"Suero oral, plan B","p":"Deshidratación con 2 signos o más","x":"75 mL/kg en 4 h, a cucharadas","w":"Si vomita, esperar 10 min y seguir más lento. Si no se puede, sonda a 20 mL/kg/h.","c":[75,75,0,"mL","Total en 4 h"]},{"n":"Ringer lactato, plan C, primera parte","p":"Deshidratación grave sin desnutrición","x":"30 mL/kg IV: en 1 h si es menor de 1 año, en 30 min si es mayor","w":"Si el pulso sigue débil, repetir. Dar suero oral en cuanto beba.","c":[30,30,0,"mL"]},{"n":"Ringer lactato, plan C, segunda parte","p":"Después de recuperar el pulso","x":"70 mL/kg IV: en 5 h si es menor de 1 año, en 2.5 h si es mayor","w":"Revisar cada 15-30 min y reclasificar al terminar.","c":[70,70,0,"mL"]},{"n":"Ondansetrón","p":"Vómito que impide el suero oral, desde los 6 meses","x":"0.15 mg/kg VO, una dosis. Máximo 4 mg","w":"Alarga el QT. No dar loperamida ni metoclopramida.","c":[0.15,0.15,4,"mg"]},{"n":"Zinc","p":"Toda diarrea en menores de 5 años","x":"20 mg VO al día por 10-14 días; 10 mg en menores de 6 meses","w":"Dar aunque ya haya mejorado."}],"t":["Niño de ___ (edad), ___ kg (previo ___ kg), con ___ evacuaciones y ___ vómitos en 24 h desde hace ___. Última orina hace ___ h.","Gastroenteritis con deshidratación ___ (sin signos, con signos o grave).","Plan ___: ___ mL en ___ h. Revaloración a las ___ h. Zinc ___ mg. Datos de alarma explicados a ___."]},{"id":"nino-convulsion","n":"Niño con convulsión","b":"convulsión en niño, crisis febril, epilepsia, ataque, estado epiléptico, fiebre y convulsión","g":["pediatria","Urgencias del niño"],"f":["jh-estado-epileptico","pmc-ee-2020","msd-cfebril","aes-ee-2016","msd-rcp-ped","nom-004"],"a":[],"c":[],"r":[["Lleva 5 min o más, o no despierta entre una y otra","Estado epiléptico: benzodiacepina ya."],["Glucosa menor de 60 mg/dL","Dextrosa al 10 % IV."],["Fiebre con cuello rígido, petequias o no recupera su estado","Meningitis: antibiótico sin esperar la punción."],["Menor de 6 meses o recién nacido","No es crisis febril: hospitalizar y buscar causa."],["Duró más de 15 min, fue de un lado o se repitió en 24 h","Crisis febril compleja: observar y buscar causa."],["Golpe, moretones o historia que no cuadra","Tomografía y pensar en maltrato."]],"q":[["¿Duró más de 5 minutos?","duración mayor de 5 min"],["¿Fue en todo el cuerpo?","crisis generalizada"],["¿Se repitió hoy?","crisis repetidas en 24 h"],["¿Tenía fiebre?","fiebre"],["¿Ya había convulsionado?","convulsiones previas"],["¿Toma medicamento para convulsiones?","uso de antiepiléptico"],["¿Se saltó dosis?","omisión del antiepiléptico"],["¿Se golpeó?","trauma craneal"],["¿Pudo tomar algo?","posible ingesta de tóxico"],["¿Hay familiares con crisis febriles o epilepsia?","antecedente familiar de crisis"],["¿Se desarrolla más lento que otros niños?","retraso del desarrollo"]],"e":[["Sigue convulsionando","crisis activa"],["No recupera su estado normal","alteración de la conciencia"],["Debilidad de un lado","déficit motor focal"],["Rigidez de cuello o fontanela abombada","rigidez de nuca o fontanela abombada"],["Foco de infección","foco infeccioso"],["Moretones o manchas en la piel","equimosis o manchas en la piel"]],"p":[["Glucosa capilar","A todos, de inmediato."],["Sodio, calcio y magnesio","Menores de 6 meses, vómito, diarrea o si no recupera."],["Punción lumbar","Con datos de meningitis. En crisis febril simple con buen aspecto no se hace."],["Tomografía","Trauma, déficit o no recupera. No en crisis febril simple."],["Nivel del antiepiléptico","Si ya lo toma."]],"s":[["Crisis febril simple","6 meses a 5 años, generalizada, menos de 15 min, una en 24 h: no requiere estudios."],["Epilepsia","Buscar dosis perdidas o infección; electroencefalograma."],["Infección del sistema nervioso","Punción lumbar."],["Alteración metabólica","Glucosa, sodio y calcio."]],"d":[{"n":"Midazolam IM o intranasal","p":"5 min o más, sin vena","x":"IM 0.2 mg/kg; intranasal 0.2-0.3 mg/kg. Máximo 10 mg","w":"Vigilar respiración con oxígeno y bolsa a la mano. No buscar vena antes de darlo.","c":[0.2,0.2,10,"mg","IM"]},{"n":"Lorazepam","p":"5 min o más, con vena","x":"0.1 mg/kg IV. Máximo 4 mg; repetir una vez a los 5 min","w":"Más de 2 dosis de benzodiacepina deprime la respiración: pasar a la segunda línea.","c":[0.1,0.1,4,"mg"]},{"n":"Diazepam IV","p":"Si no hay lorazepam","x":"0.15-0.2 mg/kg IV. Máximo 10 mg; repetir una vez","w":"No usar IM.","c":[0.15,0.2,10,"mg"]},{"n":"Diazepam rectal","p":"Sin vena ni midazolam","x":"0.2-0.5 mg/kg rectal. Máximo 20 mg","w":"La dosis más alta es para los más pequeños.","c":[0.2,0.5,20,"mg"]},{"n":"Levetiracetam","p":"Segunda línea, si sigue tras 2 dosis","x":"60 mg/kg IV en 10 min. Máximo 4 500 mg","w":"Es la opción más sencilla. Ajustar el mantenimiento por función renal.","c":[60,60,4500,"mg"]},{"n":"Valproato","p":"Segunda línea, desde los 2 años","x":"40 mg/kg IV en 10 min. Máximo 3 000 mg","w":"No dar con daño hepático ni sospecha de enfermedad mitocondrial.","c":[40,40,3000,"mg"]},{"n":"Dextrosa al 10 %","p":"Glucosa baja","x":"5 mL/kg IV (0.5 g/kg). Máximo 250 mL","w":"Repetir la glucosa a los 15 min.","c":[5,5,250,"mL"]}],"t":["Niño de ___ (edad), ___ kg, con convulsión de ___ min a las ___ h, ___ (generalizada o de un lado), con temperatura de ___ °C. Recuperó en ___ min. Previas: ___.","___ (crisis febril simple, compleja, estado epiléptico o crisis provocada por ___).","Benzodiacepina a las ___ h (___ mg), segunda línea ___. Causa: ___. Observación ___ h. Se explica a la familia qué hacer si se repite."]},{"id":"nino-abdomen","n":"Niño con dolor de panza","b":"dolor abdominal en niño, apendicitis, invaginación, estreñimiento, vómito verde, torsión, hernia","g":["pediatria","Urgencias del niño"],"f":["msd-apendicitis","msd-invaginacion","msd-torsion-testicular","msf-paracetamol","msf-ondansetron","msf-ceftriaxona","msf-metronidazol","msf-morfina","sccm-ninos","nom-004"],"a":[],"c":[["alvarado","Alvarado (MANTRELS)"]],"r":[["Vómito verde","Obstrucción o malrotación con vólvulo: Cirugía ya."],["Llanto en crisis con piernas encogidas, palidez o heces como jalea","Invaginación: ultrasonido y Cirugía."],["Abdomen rígido o dolor al caminar o brincar","Peritonitis: ayuno, antibiótico y Cirugía."],["Niño varón con dolor bajo","Revisar siempre los testículos: torsión."],["Bulto en la ingle que no se mete","Hernia atorada: Cirugía ya."],["Respira profundo, bebe y orina mucho","Cetoacidosis: glucosa capilar."],["Moretones o historia que no cuadra","Trauma o maltrato: ultrasonido, enzimas hepáticas y Trabajo Social."]],"q":[["¿Empezó en el ombligo y se pasó abajo a la derecha?","migración del dolor a fosa iliaca derecha"],["¿Vomitó?","vómito"],["¿El vómito es verde?","vómito biliar"],["¿Perdió el hambre?","hiporexia"],["¿Fiebre?","fiebre"],["¿Diarrea?","diarrea"],["¿Evacúa duro o cada varios días?","estreñimiento"],["¿Sangre en heces?","sangre en heces"],["¿Le arde al orinar?","disuria"],["¿Tos o dolor de garganta?","tos u odinofagia"],["¿Se golpeó el abdomen?","trauma abdominal"],["Si ya regla: ¿tiene retraso?","retraso menstrual"]],"e":[["Dolor abajo a la derecha","dolor en fosa iliaca derecha"],["Rigidez o rebote","datos de irritación peritoneal"],["Le duele al brincar","dolor al brincar"],["Masa palpable","masa abdominal palpable"],["Testículo doloroso o alto","dolor o elevación testicular"],["Bulto en la ingle","hernia inguinal palpable"],["Manchas moradas en las piernas","púrpura en piernas"]],"p":[["Ultrasonido","Primera opción para apendicitis, invaginación y ovario. Con testículo doloroso no debe retrasar la cirugía."],["Biometría y PCR","Normales no descartan apendicitis temprana."],["Examen de orina","Infección; leucocitos también salen en apendicitis."],["Glucosa capilar","Siempre."],["Prueba de embarazo","En adolescentes que ya reglan."]],"s":[["Apendicitis","Ultrasonido y Cirugía. En menores de 5 años suele llegar perforada."],["Invaginación","De 3 meses a 3 años; ultrasonido y enema."],["Estreñimiento","Diagnóstico de descarte, con abdomen blando."],["Neumonía de la base","Tos, fiebre y respiración rápida."],["Púrpura de Henoch-Schönlein","Púrpura en piernas, dolor articular; examen de orina."]],"d":[{"n":"Paracetamol","p":"Dolor","x":"15 mg/kg VO o IV cada 6 h. Máximo 1 g por dosis y 60 mg/kg al día","w":"Quitar el dolor no oculta la apendicitis.","c":[15,15,1000,"mg","Cada dosis"]},{"n":"Morfina","p":"Dolor intenso, mayor de 6 meses","x":"0.05 mg/kg IV cada 10 min, hasta un total de 0.1 mg/kg (máximo 5 mg por fracción); repetir a las 4 h si hace falta","w":"Con monitor, bolsa y naloxona a la mano. Decidir con el adscrito.","c":[0.05,0.05,5,"mg","Cada fracción"]},{"n":"Ondansetrón","p":"Vómito, sin obstrucción, desde los 6 meses","x":"0.15 mg/kg VO. Máximo 4 mg","w":"No dar con vómito verde. Alarga el QT.","c":[0.15,0.15,4,"mg"]},{"n":"Cristaloide balanceado","p":"Choque o deshidratación grave","x":"10-20 mL/kg IV y revalorar. Máximo 1 000 mL por bolo","w":"Ayuno mientras lo ve Cirugía.","c":[10,20,1000,"mL","Cada bolo"]},{"n":"Ceftriaxona + metronidazol","p":"Apendicitis o peritonitis","x":"Ceftriaxona 50-100 mg/kg IV cada 24 h (máximo 2 g) + metronidazol 10 mg/kg IV cada 8 h (máximo 500 mg por dosis)","w":"Preguntar alergia. Decidir con Cirugía.","c":[50,100,2000,"mg","Ceftriaxona"]}],"t":["Niño de ___ (edad), ___ kg, con dolor en ___ desde hace ___ h, con vómito ___ (color ___), fiebre ___. Última evacuación: ___. Último alimento: ___ h.","Dolor abdominal a descartar ___. Alvarado ___ puntos.","Ayuno, analgesia, ultrasonido a las ___ h. Interconsulta a Cirugía Pediátrica: ___. Revaloración cada ___ h."]},{"id":"nino-ronchas","n":"Niño con manchas o ronchas","b":"exantema, ronchas, sarampión, varicela, Kawasaki, meningococo, urticaria, anafilaxia, púrpura, escarlatina","g":["pediatria","Urgencias del niño"],"f":["msd-anafilaxia","msf-ceftriaxona","msd-kawasaki","aha-kawasaki-2024","msd-sarampion","cdc-faringitis","msf-paracetamol","nom-004"],"a":[["urg-anafilaxia","Anafilaxia"]],"c":[],"r":[["Manchas moradas que no desaparecen al presionar, con fiebre","Meningococo: ceftriaxona en minutos y sala de choque."],["Ronchas con vómito, silbido, ronquera o desmayo","Anafilaxia: adrenalina IM ya."],["Fiebre de 5 días o más con ojos, labios, lengua o manos rojos","Kawasaki: ecocardiograma e inmunoglobulina."],["Piel que se desprende, ampollas o llagas en boca y ojos","Stevens-Johnson o piel escaldada: suspender fármacos y hospitalizar."],["Fiebre, tos, ojos rojos y manchas que bajan de la cara","Sarampión: aislar en aire y notificar de inmediato."],["Moretones con palidez o sin golpe","Leucemia o plaquetas bajas: biometría hoy."]],"q":[["¿Fiebre?","fiebre"],["¿Lleva 5 días o más con fiebre?","fiebre de 5 días o más"],["¿Le da comezón?","prurito"],["¿Comió algo nuevo o le picó un insecto?","alimento nuevo o picadura"],["¿Tomó un medicamento nuevo?","medicamento nuevo"],["¿Tos, ojos rojos o escurrimiento?","tos, conjuntivitis o rinorrea"],["¿Tiene vacunas incompletas?","esquema de vacunación incompleto"],["¿Alguien cerca está igual?","contacto con caso similar"],["¿Dolor de garganta?","odinofagia"],["¿Dolor de panza o articulaciones?","dolor abdominal o articular"]],"e":[["Manchas que no blanquean al presionar","petequias o púrpura"],["Habones","habones"],["Vesículas en distintas etapas","vesículas en distintas etapas"],["Labios o lengua rojos","labios o lengua eritematosos"],["Hinchazón de manos o pies","edema de manos o pies"],["Puntos blancos dentro de la mejilla","manchas de Koplik"],["Llenado capilar mayor de 2 s","llenado capilar lento"]],"p":[["Prueba del vaso","Presionar con un vidrio: si no desaparece, es urgencia hasta aclarar."],["Biometría con plaquetas","Toda mancha que no blanquea."],["Coagulación, hemocultivo y PCR","Púrpura con fiebre."],["Examen de orina","Púrpura en piernas: riñón. También en Kawasaki."],["Muestra para sarampión","Suero y exudado faríngeo, por Epidemiología."]],"s":[["Exantema viral","Buen aspecto y blanquea."],["Kawasaki","Criterios clínicos y ecocardiograma. Puede ser incompleto en menores de 1 año."],["Escarlatina","Piel de lija y lengua de fresa: prueba de estreptococo."],["Púrpura de Henoch-Schönlein","Púrpura en piernas y glúteos con plaquetas normales."],["Trombocitopenia inmune","Buen aspecto, plaquetas bajas y resto normal."]],"d":[{"n":"Adrenalina IM","p":"Anafilaxia","x":"0.01 mg/kg de 1 mg/mL en el muslo; repetir cada 5-15 min. Máximo 0.5 mg","w":"Es el primer fármaco. Acostado, no ponerlo de pie de golpe.","c":[0.01,0.01,0.5,"mg"]},{"n":"Ceftriaxona","p":"Púrpura con fiebre, mayor de 1 mes","x":"50 mg/kg IV cada 12 h; IM si no hay vena. Máximo 2 g por dosis","w":"No esperar la punción ni el traslado.","c":[50,50,2000,"mg","Cada dosis"]},{"n":"Inmunoglobulina IV","p":"Kawasaki, en los primeros 10 días","x":"2 g/kg IV en 10-12 h, dosis única","w":"Con Cardiología. El ácido acetilsalicílico se agrega según la guía; retrasar vacunas de virus vivos 11 meses.","c":[2,2,0,"g"]},{"n":"Amoxicilina","p":"Escarlatina o faringitis por estreptococo","x":"50 mg/kg VO una vez al día por 10 días. Máximo 1 g","w":"Preguntar alergia.","c":[50,50,1000,"mg","Dosis al día"]},{"n":"Paracetamol","p":"Fiebre con malestar","x":"15 mg/kg VO cada 6 h. Máximo 1 g por dosis y 60 mg/kg al día","w":"Sin ácido acetilsalicílico en varicela o influenza: riesgo de Reye.","c":[15,15,1000,"mg","Cada dosis"]}],"t":["Niño de ___ (edad), ___ kg, con manchas ___ (planas, elevadas o vesículas) que iniciaron en ___ hace ___, con fiebre de ___ días. Blanquean: ___. Vacunas: ___. Contactos: ___.","Exantema ___, probable ___.","Aislamiento ___, estudios ___, tratamiento ___. Notificación a Epidemiología: ___. Datos de alarma explicados."]},{"id":"nino-golpe","n":"Niño que se golpeó la cabeza","b":"trauma de cráneo en niño, se cayó, TCE pediátrico, PECARN, caída de la cama, chichón, maltrato","g":["pediatria","Urgencias del niño"],"f":["pecarn","aafp-maltrato-2013","pmc-tce-ninos","jh-estado-epileptico","msf-paracetamol","nom-004"],"a":[],"c":[["glasgow","Escala de coma de Glasgow"]],"r":[["Glasgow de 8 o menos, o baja 2 puntos","Asegurar vía aérea, tomografía y Neurocirugía."],["Pupila grande, postura anormal o pulso lento con presión alta","Herniación: cabecera a 30°, solución hipertónica y Neurocirugía."],["Glasgow de 14 o menos, fractura palpable o datos de fractura de base","Riesgo alto: tomografía."],["Fontanela abombada, vómito repetido o convulsión","Tomografía u observación según el conjunto."],["Historia que cambia, demora en traerlo o moretones en un bebé que no camina","Maltrato: hospitalizar y Trabajo Social. No regresar a casa sin valorar."],["Somnoliento o «no es él» según la mamá","Cuenta como alteración de la conciencia."]],"q":[["¿Perdió el conocimiento?","pérdida de conocimiento"],["¿Vomitó?","vómito"],["¿Lo notan distinto a lo normal?","conducta distinta a la habitual según la familia"],["¿Dolor de cabeza muy fuerte?","cefalea intensa"],["¿Convulsionó?","convulsión"],["¿Cayó de más de 90 cm (menor de 2 años) o de 1.5 m (mayor)?","caída de altura peligrosa"],["¿Fue atropellado o choque de auto?","mecanismo grave"],["¿Alguien vio la caída?","caída presenciada"],["¿Tiene problema para coagular?","trastorno de la coagulación"],["¿La historia cambió o tardaron en traerlo?","historia inconsistente o demora en la atención"]],"e":[["Chichón que no es en la frente (menor de 2 años)","hematoma de cuero cabelludo no frontal"],["Hundimiento o fractura palpable","fractura de cráneo palpable"],["Ojos de mapache, moretón tras la oreja o líquido claro","datos de fractura de base de cráneo"],["Somnoliento o agitado","somnolencia o agitación"],["Debilidad o pupilas distintas","déficit focal o anisocoria"],["Moretones en tronco, orejas o cuello","equimosis en tronco, orejas o cuello"]],"p":[["Regla PECARN","Riesgo muy bajo: sin tomografía. Riesgo medio: observar 4-6 h o tomografía según experiencia y síntomas."],["Tomografía de cráneo","Solo riesgo alto o si empeora: evita radiación innecesaria."],["Glucosa capilar","Si está somnoliento o convulsionó."],["Biometría y coagulación","Con hematoma grande, sangrado o trastorno conocido."],["Fondo de ojo y serie ósea","Con sospecha de maltrato en menores de 2 años."]],"s":[["Trauma leve","Observación y alta con instrucciones."],["Hemorragia intracraneal","Tomografía."],["Maltrato","Lesiones de distinta edad o que no concuerdan."],["Conmoción","Reposo relativo 24-48 h y regreso gradual a escuela y deporte."]],"d":[{"n":"Solución salina al 3 %","p":"Herniación o presión intracraneal alta","x":"2-5 mL/kg IV en 10-20 min","w":"Avisar a Neurocirugía. Sodio no mayor de 160 mEq/L.","c":[2,5,0,"mL"]},{"n":"Manitol al 20 %","p":"Alternativa, con presión normal","x":"0.5-1 g/kg IV","w":"No dar con presión baja: empeora el choque.","c":[0.5,1,0,"g"]},{"n":"Levetiracetam","p":"Convulsión que no cede con benzodiacepina","x":"60 mg/kg IV en 10 min. Máximo 4 500 mg","w":"Primero midazolam o lorazepam.","c":[60,60,4500,"mg"]},{"n":"Paracetamol","p":"Dolor","x":"15 mg/kg VO cada 6 h. Máximo 1 g por dosis y 60 mg/kg al día","w":"No dar ibuprofeno si puede haber sangrado.","c":[15,15,1000,"mg","Cada dosis"]}],"t":["Niño de ___ (edad), ___ kg, cae de ___ cm sobre ___ a las ___ h, presenciado por ___. Pérdida de conocimiento ___, vómitos ___, conducta ___. Glasgow ___.","Trauma craneoencefálico ___ con riesgo ___ por PECARN.","Observación hasta las ___ h con Glasgow cada ___. Tomografía: ___. Instrucciones por escrito a ___. Trabajo Social: ___."]},{"id":"nino-toxico","n":"Niño que tragó o se atragantó con algo","b":"intoxicación en niño, se tomó, pila de botón, moneda, cuerpo extraño, cloro, sosa, imán, medicamento, atragantado","g":["pediatria","Urgencias del niño"],"f":["aha-antidotos-2025","msf-carbon","msd-paracetamol","aafp-cuerpo-extrano-2026","msd-rcp-ped","nom-004"],"a":[],"c":[],"r":[["No puede toser, llorar ni hablar","Atragantado: 5 golpes en la espalda y 5 compresiones en el pecho; en mayores de 1 año, compresiones abdominales. Si se desmaya, RCP."],["Pila de botón","Radiografía ya. En el esófago quema en pocas horas: endoscopia de urgencia. Si tiene más de 1 año, puede darse miel mientras llega."],["Dos o más imanes, o imán con metal","Endoscopia o Cirugía: perforan el intestino."],["Sosa, destapacaños, cloro concentrado o ácido","No provocar vómito, no carbón, nada por boca. Endoscopia."],["Gasolina, thinner o petróleo","No provocar vómito ni lavar: el daño es al pulmón. Observar 6 h con saturación."],["Pastilla de un adulto (presión, corazón, diabetes, opioide, antidepresivo)","Una sola puede matar: observar con monitor aunque se vea bien."],["Respira poco y pupilas chicas","Opioide: ventilar y naloxona."]],"q":[["¿Se sabe qué fue y trajeron el envase?","producto identificado"],["¿Fue hace menos de 1 hora?","evento hace menos de 1 h"],["¿Tose, silba o babea desde entonces?","tos, sibilancias o sialorrea desde el evento"],["¿Vomitó?","vómito"],["¿Le duele al tragar?","odinofagia"],["¿Pudo ser pila, imán u objeto con filo?","ingesta de pila, imán u objeto punzante"],["¿Hay medicamentos de adultos en casa?","acceso a medicamentos de adultos"],["¿Está más dormido o agitado?","somnolencia o agitación"],["¿Otro niño también tomó?","otros niños expuestos"],["¿Ya le dieron leche, agua o algo para vomitar?","manejo previo en casa"],["Si es adolescente: ¿fue a propósito?","ingesta intencional"]],"e":[["Babeo o no puede tragar","sialorrea o disfagia"],["Ruidos distintos entre los dos lados","ruidos respiratorios asimétricos"],["Quemaduras en labios o boca","quemaduras orales"],["Pupilas chicas o grandes","alteración del tamaño de las pupilas"],["Somnolencia","somnolencia"],["Olor a químico o solvente","olor a químico o solvente"]],"p":[["Radiografía de cuello, tórax y abdomen","De frente y de lado. La pila tiene doble borde; la moneda no. El plástico y la comida no se ven."],["Glucosa capilar","Siempre: alcohol y fármacos de diabetes la bajan."],["ECG","Con fármacos o producto desconocido."],["Nivel de paracetamol a las 4 h","Si pudo tomarlo."],["SatO2 continua","Hidrocarburos, opioides o cuerpo extraño."]],"s":[["Cuerpo extraño en la vía aérea","Radiografía normal no lo descarta: broncoscopia."],["Cuerpo extraño en el esófago","Radiografía y endoscopia."],["Intoxicación por medicamento","Toxíndrome, ECG y centro de toxicología."],["Cáustico","Endoscopia en las primeras 24 h."]],"d":[{"n":"Naloxona","p":"Opioide con respiración deprimida","x":"0.1 mg/kg IV, IM o intraósea. Máximo 2 mg; repetir cada 2-3 min","w":"Dura menos que el opioide: vigilar varias horas.","c":[0.1,0.1,2,"mg"]},{"n":"Carbón activado","p":"Primera hora, despierto, con un tóxico que se adsorbe","x":"Menor de 1 año: 1 g/kg VO. De 1 a 12 años: 25 g. Mayor de 12: 50 g","w":"No con cáusticos, hidrocarburos, alcohol, hierro ni litio, ni si está somnoliento. No forzarlo por sonda.","c":[1,1,25,"g","Solo menor de 1 año,"]},{"n":"N-acetilcisteína","p":"Paracetamol en dosis tóxica o nivel alto","x":"150 mg/kg IV en 60 min; luego 50 mg/kg en 4 h y 100 mg/kg en 16 h","w":"En niños se diluye en poco volumen: seguir el protocolo del hospital para no bajar el sodio.","c":[150,150,0,"mg","Primera dosis, en 60 min"]},{"n":"Atropina","p":"Insecticida con secreciones o broncoespasmo","x":"0.02 mg/kg IV; duplicar cada 5 min hasta secar los pulmones. Máximo 2 mg la primera dosis","w":"Quitar ropa y lavar la piel, con guantes.","c":[0.02,0.02,2,"mg","Primera dosis"]},{"n":"Dextrosa al 10 %","p":"Glucosa baja","x":"5 mL/kg IV (0.5 g/kg). Máximo 250 mL","w":"Con sulfonilurea la glucosa vuelve a bajar: hospitalizar 24 h.","c":[5,5,250,"mL"]}],"t":["Niño de ___ (edad), ___ kg, ingiere o aspira ___ (cantidad ___) a las ___ h, presenciado por ___. Síntomas: ___. Manejo en casa: ___.","___ (intoxicación por ___, ingesta de cáustico o cuerpo extraño en ___).","Centro de toxicología a las ___ h. ___ (antídoto, endoscopia o broncoscopia) a las ___ h. Observación ___ h. Prevención en casa explicada."]},{"id":"bebe","n":"Recién nacido enfermo o amarillo","b":"recién nacido, neonato, sepsis neonatal, ictericia, bilirrubina, fototerapia, hipoglucemia neonatal, no come, bebé amarillo","g":["pediatria","Recién nacido"],"f":["msf-recien-nacido","msd-hipoglucemia-rn","msd-atb-neonatal","msd-sepsis-neonatal","msf-gentamicina","aap-bili-2022","aap-sepsis-2018","msf-vitamina-k","msf-paracetamol","nom-004"],"a":[["ped-neonato","Reanimación neonatal"]],"c":[["apgar","Puntaje de Apgar"],["silverman","Puntaje de Silverman-Andersen"]],"r":[["Temperatura de 38 °C o más, o menor de 35.5 °C","Sepsis: cultivos, punción lumbar y antibiótico en 1 h."],["Pausas al respirar, quejido o más de 60 por minuto","Oxígeno, calentar y Neonatología."],["No come, flojo o cuesta despertarlo","Glucosa capilar ya y buscar sepsis."],["Amarillo en las primeras 24 h de vida","Siempre anormal: bilirrubina, grupo, Rh y Coombs."],["Amarillo con llanto agudo, cuello arqueado o muy dormido","Encefalopatía por bilirrubina: fototerapia intensa y exanguinotransfusión."],["Vómito verde o panza distendida","Malrotación o enterocolitis: ayuno, sonda y Cirugía."],["Choque o azul que no mejora con oxígeno en la primera semana","Cardiopatía dependiente del conducto: Neonatología y Cardiología para prostaglandina."],["Heces blancas o sin color","Atresia de vías biliares: bilirrubina directa."]],"q":[["¿Nació antes de la semana 37?","prematurez"],["¿La mamá tuvo fiebre o infección en el parto?","fiebre o infección materna"],["¿La bolsa se rompió 18 horas o más antes?","ruptura de membranas de 18 h o más"],["¿Se puso amarillo el primer día?","ictericia en las primeras 24 h"],["¿Come menos o se cansa al comer?","mala alimentación"],["¿Moja menos de 6 pañales al día?","disminución de pañales mojados"],["¿Un hermano necesitó fototerapia?","hermano con fototerapia"],["¿La mamá es O o Rh negativo?","madre O o Rh negativo"],["¿Ha perdido peso?","pérdida de peso"],["¿Convulsión o movimientos raros?","convulsión o movimientos anormales"],["¿La mamá tiene diabetes?","madre con diabetes"]],"e":[["Color amarillo hasta piernas o plantas","ictericia hasta piernas o plantas"],["Flojo o reflejo de succión débil","hipotonía o succión débil"],["Tiraje o quejido","tiraje o quejido"],["Ombligo rojo o con pus","onfalitis"],["Fontanela abombada","fontanela abombada"],["Pulsos femorales débiles","pulsos femorales débiles"],["Llenado capilar mayor de 3 s","llenado capilar lento"]],"p":[["Glucosa capilar","A todo recién nacido enfermo."],["Bilirrubina total y directa","A ojo no sirve. Ubicarla en la gráfica por horas de vida y semanas."],["Hemocultivo, biometría y PCR","Sospecha de sepsis."],["Punción lumbar","Fiebre o mal aspecto; si está inestable, después del antibiótico."],["Grupo, Rh y Coombs","Del bebé y la mamá si hay ictericia temprana."],["SatO2 en mano derecha y un pie","Una diferencia de más de 3 % sugiere cardiopatía."]],"s":[["Sepsis neonatal","Puede no tener fiebre: basta que «no se vea bien»."],["Ictericia fisiológica o por poca leche","Empieza después de 24 h, buen aspecto."],["Hemólisis","Primeras 24 h, Coombs positivo o sube rápido."],["Cardiopatía","Cianosis, pulsos débiles o soplo: ecocardiograma."],["Error del metabolismo","Vómito, letargo, acidosis o amonio alto."]],"d":[{"n":"Ampicilina","p":"Sepsis, más de 2 kg","x":"50 mg/kg IV cada 8 h; con meningitis, 100 mg/kg cada 8 h","w":"Con 2 kg o menos se espacia cada 12 h.","c":[50,50,0,"mg","Cada dosis, sin meningitis"]},{"n":"Gentamicina","p":"Junto con ampicilina","x":"5 mg/kg IV cada 24 h","w":"Con menos de 2 kg en la primera semana cambia la dosis o el intervalo: seguir el protocolo de Neonatología. Medir niveles y creatinina.","c":[5,5,0,"mg"]},{"n":"Cefotaxima","p":"Meningitis o si no se puede gentamicina","x":"50 mg/kg IV cada 12 h hasta los 7 días; cada 8 h de 8 a 28 días","w":"No usar ceftriaxona en recién nacidos amarillos o con calcio IV.","c":[50,50,0,"mg","Cada dosis"]},{"n":"Dextrosa al 10 %","p":"Glucosa menor de 45 mg/dL con síntomas, o que no sube al comer","x":"2 mL/kg IV en 5-10 min y luego infusión de 4-8 mg/kg/min","w":"Nunca al 50 %. Repetir la glucosa a los 30 min.","c":[2,2,0,"mL"]},{"n":"Fototerapia","p":"Bilirrubina en el umbral de la guía AAP 2022 para sus horas de vida, semanas y riesgos","x":"Luz azul intensa con la mayor piel descubierta y ojos tapados; seguir el pecho","w":"Si está a 2 mg/dL o menos del umbral de exanguinotransfusión, es urgencia: Neonatología ya. El sol no es tratamiento."},{"n":"Fenobarbital","p":"Convulsión neonatal, tras corregir glucosa y calcio","x":"20 mg/kg IV en 30 min; si sigue, 10 mg/kg más. Máximo total 40 mg/kg","w":"Vigilar respiración.","c":[20,20,0,"mg","Primera dosis"]},{"n":"Vitamina K","p":"Sangrado, o si no la recibió al nacer","x":"Preventiva: 1 mg IM una vez (0.5 mg con menos de 1.5 kg). Con sangrado: 1 mg IV lento o IM cada 8 h según coagulación","w":"Preguntar si nació en casa."}],"t":["Recién nacido de ___ días, ___ semanas, peso al nacer ___ g y actual ___ g, parto ___. Acude por ___ desde hace ___. Alimentación ___, pañales ___ al día. Riesgos maternos: ___.","___ (sepsis probable, ictericia o hipoglucemia) en recién nacido de ___ h de vida. Bilirrubina ___ mg/dL, umbral de fototerapia ___.","Calor, glucosa ___, cultivos a las ___ h, antibiótico a las ___ h, fototerapia ___. Neonatología: ___."]}],"f":{"aafp-1t-2019":["Sangrado del primer trimestre, American Family Physician 2019","https://aafp.org/pubs/afp/issues/2019/0201/p166.html"],"aafp-aas-evc":["Ácido acetilsalicílico en infarto cerebral agudo, American Family Physician 2020","https://www.aafp.org/pubs/afp/issues/2020/0901/od2.html"],"aafp-abrasion-2013":["Abrasión corneal, American Family Physician 2013","https://www.aafp.org/pubs/afp/issues/2013/0115/p114.html"],"aafp-cdiff-2022":["Clostridioides difficile: guía IDSA/SHEA 2021, American Family Physician 2022","https://www.aafp.org/pubs/afp/issues/2022/0600/p678.html"],"aafp-crup-2026":["Crup, American Family Physician 2026","https://www.aafp.org/afp/2026/0300/croup"],"aafp-cuerpo-extrano-2026":["Ingesta de cuerpo extraño en niños, American Family Physician 2026","https://www.aafp.org/pubs/afp/issues/2026/0400/foreign-body-ingestion-children.html"],"aafp-diarrea-2022":["Diarrea aguda en el adulto, American Family Physician 2022","https://www.aafp.org/pubs/afp/2022/0700/acute-diarrhea.html"],"aafp-ectopico-2014":["Embarazo ectópico, American Family Physician 2014","https://www.aafp.org/pubs/afp/issues/2014/0701/p34.html"],"aafp-egb-2012":["Estreptococo B perinatal, American Family Physician 2012","https://www.aafp.org/pubs/afp/issues/2012/0701/p59.html"],"aafp-epistaxis-2018":["Epistaxis, American Family Physician 2018","https://www.aafp.org/pubs/afp/issues/2018/0815/p240.html"],"aafp-ha-aguda-2026":["Presión arterial elevada en urgencias, AHA en American Family Physician 2026","https://www.aafp.org/pubs/afp/issues/2026/0100/practice-guidelines-elevated-blood-pressure-management.html"],"aafp-ha-grave-2026":["Hipertensión grave, American Family Physician 2026","https://www.aafp.org/afp/2026/0500/severe-hypertension"],"aafp-hpb-2023":["AAFP: hiperplasia prostática benigna, 2023","https://www.aafp.org/afp/2023/0600/benign-prostatic-hyperplasia"],"aafp-hpp-2017":["Hemorragia posparto, American Family Physician 2017","https://www.aafp.org/pubs/afp/issues/2017/0401/p442.html"],"aafp-hpp-2023":["Hemorragia posparto, recomendaciones de FIGO, American Family Physician 2023","https://www.aafp.org/pubs/afp/issues/2023/0400/practice-guidelines-postpartum-hemorrhage.html"],"aafp-ivu-2024":["Infección urinaria no complicada en adultos, American Family Physician 2024","https://www.aafp.org/afp/2024/0200/acute-uncomplicated-utis-adults.pdf"],"aafp-maltrato-2013":["AAFP: maltrato físico infantil, 2013","https://www.aafp.org/afp/2013/1115/p669"],"aafp-mareo-2023":["Mareo: evaluación y manejo, American Family Physician 2023","https://www.aafp.org/pubs/afp/issues/2023/0500/dizziness.pdf"],"aafp-mordeduras-2023":["Mordeduras de perro y gato, American Family Physician 2023","https://www.aafp.org/pubs/afp/issues/2023/1100/dog-cat-bites.html"],"aafp-nac-2020":["Neumonía: guía ATS/IDSA, American Family Physician 2020","https://www.aafp.org/pubs/afp/issues/2020/0715/p121.html"],"aafp-neumonia-ninos-2021":["Neumonía en niños, American Family Physician 2021","https://aafp.org/pubs/afp/issues/2021/1200/p618.pdf"],"aafp-otitis-ext-2012":["Otitis externa, American Family Physician 2012","https://www.aafp.org/pubs/afp/issues/2012/1201/p1055.html"],"aafp-ottawa-2018":["Regla de Ottawa para hemorragia subaracnoidea, American Family Physician 2018","https://www.aafp.org/afp/2018/0815/p256.html"],"aafp-pielonefritis-2020":["AAFP: pielonefritis aguda, 2020","https://www.aafp.org/afp/2020/0801/p173.html"],"aafp-preeclampsia-2016":["Trastornos hipertensivos del embarazo, American Family Physician 2016","https://www.aafp.org/pubs/afp/issues/2016/0115/p121.html"],"aafp-quemaduras-2025":["Reanimación en quemaduras, American Family Physician 2025","https://www.aafp.org/afp/2025/0800/practice-guidelines-resuscitation-patients-burns"],"aafp-sodio-2015":["Trastornos del sodio, American Family Physician 2015","https://www.aafp.org/pubs/afp/issues/2015/0301/p299.html"],"aafp-stdb-2024":["Sangrado digestivo bajo: guía ACG 2023, American Family Physician 2024","https://www.aafp.org/afp/2024/0300/practice-guidelines-acute-lower-gi-bleeding"],"aafp-tamsulosina":["Alfabloqueadores en litiasis, American Family Physician 2019","https://www.aafp.org/pubs/afp/issues/2019/1201/p710.html"],"aafp-torsion-2006":["Torsión testicular, American Family Physician 2006","https://www.aafp.org/pubs/afp/issues/2006/1115/p1739.html"],"aafp-vertigo-2005":["Tratamiento del vértigo: dosis, American Family Physician 2005","https://www.aafp.org/pubs/afp/issues/2005/0315/p1115.html"],"aap-bili-2022":["Guía AAP 2022 de hiperbilirrubinemia neonatal, American Family Physician 2023","https://www.aafp.org/afp/2023/0600/practice-guidelines-hyperbilirubinemia-newborns"],"aap-bronquiolitis":["Guía AAP de bronquiolitis, American Family Physician 2015","https://www.aafp.org/pubs/afp/issues/2015/0415/p578.html"],"aap-sepsis-2018":["AAP: sepsis neonatal temprana, 2018","https://pubmed.ncbi.nlm.nih.gov/30455342/"],"acg-stda-2021":["Guía ACG de sangrado digestivo alto, 2021","https://pubmed.ncbi.nlm.nih.gov/33929377/"],"acog-rpm":["ACOG: rotura de membranas antes del parto (tabla del Manual MSD)","https://www.merckmanuals.com/es-us/professional/multimedia/table/pautas-para-el-manejo-de-la-rotura-de-membranas-previa-al-trabajo-de-parto-seg%C3%BAn-las-recomendaciones-del-acog"],"acr-gota-2020":["Guía ACR de gota, 2020","https://pubmed.ncbi.nlm.nih.gov/32391934/"],"ada-crisis-2024":["Consenso de crisis hiperglucémicas en adultos con diabetes, 2024","https://link.springer.com/article/10.1007/s00125-024-06183-8"],"aes-ee-2016":["Estado epiléptico convulsivo, American Epilepsy Society 2016","https://pmc.ncbi.nlm.nih.gov/articles/PMC4749120/"],"aha-acls-2025":["Soporte vital cardiovascular avanzado del adulto, AHA 2025","https://doi.org/10.1161/CIR.0000000000001376"],"aha-antidotos-2025":["Antídotos en adulto y niño: tabla AHA 2025","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/content/guidelines-accordion/toxicology-nested-section/table-4"],"aha-bradi-2025":["Bradicardia con pulso en el adulto: algoritmo AHA 2025","https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf?sc_lang=en"],"aha-evc-2026":["Guía AHA/ASA de infarto cerebral agudo, 2026: puntos clave","https://professional.heart.org/en/science-news/2026-guideline-for-the-early-management-of-patients-with-acute-ischemic-stroke/top-things-to-know"],"aha-has-2025":["Guía AHA/ACC de hipertensión arterial, 2025","https://doi.org/10.1161/CIR.0000000000001356"],"aha-intox-2023":["AHA: paro e inestabilidad por intoxicaciones, 2023","https://pubmed.ncbi.nlm.nih.gov/37721023/"],"aha-kawasaki-2024":["Enfermedad de Kawasaki, actualización AHA 2024","https://doi.org/10.1161/CIR.0000000000001295"],"aha-pals-2025":["Paro cardiaco pediátrico: algoritmo AHA 2025","https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Accessible/Algorithm-PALS-CA-LngDscrp-250729-Ed.pdf?sc_lang=en"],"aha-paro-alg":["Algoritmo de paro cardiaco del adulto, AHA 2025","https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-250527.pdf?sc_lang=en"],"aha-posparo-alg":["Algoritmo de cuidados posparo, AHA 2025","https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/PCAC-Algorithm-ACLS-PCAC-250527.pdf?sc_lang=en"],"aha-sca-2025":["Guía ACC/AHA de síndromes coronarios agudos, 2025","https://doi.org/10.1161/CIR.0000000000001309"],"aha-taqui-2025":["Guía AHA 2025: soporte vital avanzado del adulto","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"],"aha-tep-2026":["Guía AHA/ACC de tromboembolia pulmonar aguda, 2026","https://doi.org/10.1161/CIR.0000000000001415"],"asge-colangitis":["Guía ASGE de colangitis, 2021","https://sites.duke.edu/gifellowship/files/2021/07/ASGE-Cholangitis-Guidelines.2021.pdf"],"atls11-acs":["Actualización del ATLS (11.ª edición), Mayo Clinic","https://www.mayoclinic.org/medical-professionals/trauma/news/atls-update-what-trauma-professionals-need-to-know/mac-20602992"],"baveno-7":["Baveno VII: hipertensión portal, resumen","https://pmc.ncbi.nlm.nih.gov/articles/PMC11090185/"],"bc-epistaxis":["Tratamiento de la epistaxis, Emergency Care BC","https://emergencycarebc.ca/clinical_resource/epistaxis-treatment"],"btf-2016":["Brain Trauma Foundation: trauma craneoencefálico grave, 4.ª edición","https://braintrauma.org/s/Management_of_Severe_TBI_4th_Edition.pdf"],"bts-oxigeno":["Guía BTS de oxígeno en urgencias, 2017","https://pmc.ncbi.nlm.nih.gov/articles/PMC5531304/"],"ccjm-stda-2024":["Sangrado digestivo alto, Cleveland Clinic Journal of Medicine 2024","https://www.ccjm.org/content/91/7/409"],"cdc-epididimitis":["Epididimitis: guía CDC","https://www.cdc.gov/std/treatment-guidelines/epididymitis.htm"],"cdc-faringitis":["Faringitis por estreptococo, CDC","https://cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html"],"cdc-its-aafp":["Tratamiento de infecciones de transmisión sexual, guía CDC, American Family Physician 2022","https://www.aafp.org/afp/2022/0500/p553.html"],"cdc-its-tabla":["Infecciones de transmisión sexual: tabla de tratamiento, CDC","https://www.cdc.gov/std/treatment-guidelines/wall-chart.pdf"],"cdc-tetanos":["Heridas y prevención de tétanos, CDC","https://www.cdc.gov/tetanus/hcp/clinical-guidance/"],"cdc-usmec-2024":["CDC: criterios médicos de anticoncepción, 2024","https://www.cdc.gov/mmwr/volumes/73/rr/rr7304a1_appendix.htm"],"cdc-violencia-sexual":["Violencia sexual en adultos: profilaxis, CDC","https://www.cdc.gov/std/treatment-guidelines/sexual-assault-adults.htm"],"citver-bothrops-2026":["CITVER: accidente ofídico bothrópico, 2026","https://www.ssaver.gob.mx/citver/wp-content/uploads/sites/37/2026/02/Accidente-Ofidico-Bothropico-2026.pdf"],"citver-crotalus-2026":["Accidente ofídico por cascabel, CITVER 2026","https://www.ssaver.gob.mx/citver/wp-content/uploads/sites/37/2026/02/Accidente-Ofidico-Crotalico-2026.pdf"],"crash3":["CRASH-3: ácido tranexámico en trauma de cráneo, Lancet 2019","https://doi.org/10.1016/S0140-6736(19)32233-0"],"eau-litiasis-2025":["Guía europea de litiasis, EAU 2025","https://www.nemcb.cz/files/hvvv/1/1765742694_Skolarikos-2025-European%20Association%20of%20Urolog.pdf"],"esc-aorta-2024":["Guía ESC de enfermedad arterial periférica y aórtica, 2024","https://doi.org/10.1093/eurheartj/ehae179"],"esc-av-2022":["Guía ESC de arritmias ventriculares y muerte súbita, 2022","https://doi.org/10.1093/eurheartj/ehac262"],"esc-fa-2024":["Guía ESC de fibrilación auricular, 2024","https://doi.org/10.1093/eurheartj/ehae176"],"esc-marcapasos-2021":["Guía ESC de marcapasos y resincronización, 2021","https://doi.org/10.1093/eurheartj/ehab364"],"esc-tep-2019":["Guía ESC de tromboembolia pulmonar aguda, 2019","https://doi.org/10.1093/eurheartj/ehz405"],"esc-tsv-2019":["Guía ESC de taquicardia supraventricular, 2019","https://doi.org/10.1093/eurheartj/ehz467"],"ese-hipona":["Guía europea de hiponatremia, 2014","https://academic.oup.com/ejendo/article/170/3/G1/6668028"],"evtoday-evc-2026":["Guía AHA/ASA de infarto cerebral 2026: resumen, Endovascular Today","https://evtoday.com/articles/2026-june/new-ahaasa-stroke-guideline-and-the-practical-impact-for-neurointerventionalists"],"ficha-butilhioscina":["Butilhioscina inyectable, ficha técnica (AEMPS)","https://cima.aemps.es/cima/dochtml/ft/18220/FT_18220.html"],"ficha-cipro-dexa":["Ciprofloxacino y dexametasona ótico: dosis, Drugs.com","https://www.drugs.com/dosage/ciprodex.html"],"ficha-doxilamina":["Doxilamina y piridoxina, ficha técnica (FDA)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2022/021876s016lbl.pdf"],"ficha-enoxaparina":["Enoxaparina, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3d263380-4f44-4fd8-aa2a-e69702ab258f"],"ficha-flumazenil":["Flumazenil, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9f68c61a-c207-cdbe-e053-2a95a90af5a0"],"ficha-furosemida":["Furosemida inyectable, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ddfc41a9-37d4-49c1-bbf3-969a98cd649c"],"ficha-ketorolaco":["Ketorolaco inyectable, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8accbb78-fc64-45d5-69b0-35c23a1d2a2e"],"ficha-labetalol":["Labetalol inyectable, ficha técnica (FDA)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/213330s006lbl.pdf"],"ficha-metamizol":["Metamizol inyectable, ficha técnica (AEMPS)","https://cima.aemps.es/cima/dochtml/ft/42304/FichaTecnica_42304.html"],"ficha-metoclopramida":["Metoclopramida inyectable, ficha técnica (FDA)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/017862s64lbl.pdf"],"ficha-morfina":["Morfina inyectable, ficha técnica (AEMPS)","https://cima.aemps.es/cima/dochtml/ft/42221/FichaTecnica_42221.html"],"ficha-naloxona":["Naloxona, ficha técnica (Pfizer)","https://labeling.pfizer.com/showlabeling.aspx?id=4542"],"ficha-nicardipino":["Nicardipino IV, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=18fb1c2b-0c1e-436c-a5b6-d4840b5da228"],"ficha-nimodipino":["Nimodipino oral, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e660fa26-b5c4-4d6d-8887-9e22b6666a10"],"ficha-nitroprusiato":["Nitroprusiato, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a599880-c133-44ef-a9f2-bd1b681563be"],"ficha-ondansetron":["Ondansetrón inyectable, ficha técnica (FDA)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/020007s049lbl.pdf"],"ficha-paracetamol":["Paracetamol IV, ficha técnica (AEMPS)","https://cima.aemps.es/cima/dochtml/ft/88987/FT_88987.html"],"ficha-sumatriptan":["Sumatriptán inyectable, ficha técnica (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9b1bb8c9-be3a-47c3-b3bc-9c983cde7d23"],"gina-2026":["GINA, guía resumida de asma, 2026","https://ginasthma.org/wp-content/uploads/2026/07/GINA-Summary-Guide-2026-WEB-WMS.pdf"],"gob-linea-vida":["Línea de la Vida, Secretaría de Salud (México)","https://www.gob.mx/cms/uploads/attachment/file/757443/Activaci_n_Red_de_Apoyo_Pagina.pdf"],"gpc-alacran":["GPC SSA-148-08, intoxicación por picadura de alacrán (México)","https://dcs.uqroo.mx/paginas/guiasclinicas/gpc/docs/SSA-148-08-RR.pdf"],"gpc-evc":["GPC IMSS-102, infarto cerebral (México)","https://www.imss.gob.mx/sites/all/statics/guiasclinicas/102GRR.pdf"],"gpc-parto-pretermino":["GPC IMSS-063-08: parto pretérmino, act. 2017","https://www.imss.gob.mx/sites/all/statics/guiasclinicas/063GRR.pdf"],"gpc-preeclampsia":["GPC IMSS-020, enfermedad hipertensiva del embarazo (México)","https://www.imss.gob.mx/sites/all/statics/guiasclinicas/020GRR.pdf"],"guia-evc-uic":["Trombólisis y presión en la guía AHA/ASA 2026: resumen, Universidad de Illinois","https://dig.pharmacy.uic.edu/faqs/2026-2/april-2026-faqs/update-what-are-major-pharmacotherapy-updates-from-the-2026-aha-asa-stroke-guidelines/"],"guia-kcentra":["Complejo protrombínico: guía de dosis del fabricante","https://labeling.cslbehring.com/PRODUCT-DOCUMENT/US/Kcentra/EN/USA-KCT-0136-Kcentra_Dosing_Guide.pdf"],"idsa-diarrea-2017":["Guía IDSA de diarrea infecciosa, 2017","https://pmc.ncbi.nlm.nih.gov/articles/PMC5848254"],"idsa-intraabdominal":["Infección intraabdominal complicada, SIS/IDSA 2010","https://academic.oup.com/cid/article/50/2/133/327316"],"idsa-piel-2014":["Infecciones de piel y tejidos blandos, guía IDSA 2014","https://academic.oup.com/cid/article/59/2/e10/2895845"],"ihs-sua":["Sangrado uterino anormal agudo: dosis, Indian Health Service","https://www.ihs.gov/sites/nptc/themes/responsive2017/display_objects/documents/guidance/NPTC%2DFormulary%2DBrief%2DAbnormal%2DUterine%2DBleeding%2Epdf"],"jh-crup":["Crup: ruta clínica, Johns Hopkins All Children’s 2025","https://www.hopkinsmedicine.org/-/media/files/allchildrens/clinical-pathways/croup-clinical-pathway-10_21_25.pdf"],"jh-estado-epileptico":["Estado epiléptico en niños: ruta clínica, Johns Hopkins All Children’s 2025","https://www.hopkinsmedicine.org/-/media/files/allchildrens/clinical-pathways/status-epilepticus-clinical-pathway-12_22_2025_final.pdf?openpdf=1"],"magee-2020":["Hipertensión grave en el embarazo: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC7367795/table/tbl3"],"mdcalc-cchr":["Regla canadiense de tomografía de cráneo, MDCalc","https://www.mdcalc.com/calc/608/canadian-ct-head-injury-trauma-rule"],"mg-toxicidad":["Sulfato de magnesio, StatPearls (NCBI)","https://www.ncbi.nlm.nih.gov/books/NBK554553/"],"msd-acg":["Arteritis de células gigantes, Manual MSD para profesionales","https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/vasculitis/giant-cell-arteritis"],"msd-alcohol":["Intoxicación y abstinencia de alcohol, Manual MSD para profesionales","https://www.msdmanuals.com/professional/psychiatric-disorders/alcohol-use-disorder/alcohol-toxicity-and-withdrawal"],"msd-anafilaxia":["Anafilaxia, Manual MSD para profesionales","https://www.msdmanuals.com/professional/immunology-allergic-disorders/allergic-autoimmune-and-other-hypersensitivity-disorders/anaphylaxis"],"msd-antipsicoticos":["Antipsicóticos, Manual MSD para profesionales","https://www.msdmanuals.com/professional/psychiatric-disorders/schizophrenia-and-related-disorders/antipsychotic-medications"],"msd-apendicitis":["Apendicitis, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gastrointestinal-disorders/acute-abdomen-and-surgical-gastroenterology/appendicitis"],"msd-artritis-septica":["Artritis infecciosa aguda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/infections-of-joints-and-bones/acute-infectious-arthritis"],"msd-asma-dosis":["Dosis en la crisis de asma, Manual MSD para profesionales","https://www.msdmanuals.com/professional/multimedia/table/pharmacologic-treatment-of-asthma-exacerbations"],"msd-atb-neonatal":["Antibióticos en el recién nacido: dosis, Manual MSD para profesionales","https://msdmanuals.com/professional/multimedia/table/recommended-dosages-of-selected-parenteral-antibiotics-for-neonates"],"msd-cfebril":["Convulsiones febriles, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pediatrics/neurologic-disorders-in-children/febrile-seizures"],"msd-cirrosis":["Cirrosis, Manual MSD para profesionales","https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/fibrosis-and-cirrhosis/cirrhosis"],"msd-co":["Intoxicación por monóxido de carbono, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/poisoning/carbon-monoxide-poisoning"],"msd-colecistitis":["Colecistitis aguda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/gallbladder-and-bile-duct-disorders/acute-cholecystitis"],"msd-coledoco":["Coledocolitiasis y colangitis, Manual MSD para profesionales","https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/gallbladder-and-bile-duct-disorders/choledocholithiasis-and-cholangitis"],"msd-coma":["Coma y alteración de la conciencia, Manual MSD para profesionales","https://www.msdmanuals.com/en-sg/professional/neurologic-disorders/coma-and-impaired-consciousness/overview-of-coma-and-impaired-consciousness"],"msd-compartimental":["Síndrome compartimental, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/fractures/compartment-syndrome"],"msd-cppd":["Artritis por pirofosfato de calcio, Manual MSD para profesionales","https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/crystal-induced-arthritides/calcium-pyrophosphate-deposition-disease"],"msd-crisis-asma":["Tratamiento de la crisis de asma, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pulmonary-disorders/asthma-and-related-disorders/treatment-of-acute-asthma-exacerbations"],"msd-crup":["Crup, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pediatrics/respiratory-disorders-in-young-children/croup"],"msd-delirium":["Delirium, Manual MSD para profesionales","https://www.msdmanuals.com/professional/neurologic-disorders/delirium-and-dementia/delirium"],"msd-depresion":["Trastornos depresivos, Manual MSD para profesionales","https://www.msdmanuals.com/professional/psychiatric-disorders/mood-disorders/depressive-disorders"],"msd-disnea":["Disnea, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pulmonary-disorders/symptoms-of-pulmonary-disorders/dyspnea"],"msd-dolor-abd":["Dolor abdominal agudo, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gastrointestinal-disorders/acute-abdomen-and-surgical-gastroenterology/acute-abdominal-pain"],"msd-dolor-toracico":["Dolor torácico, Manual MSD para profesionales","https://www.msdmanuals.com/professional/cardiovascular-disorders/symptoms-of-cardiovascular-disorders/chest-pain"],"msd-dppni":["Desprendimiento de placenta, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gynecology-and-obstetrics/antenatal-complications/placental-abruption-abruptio-placentae"],"msd-ectopico":["Embarazo ectópico, Manual MSD para profesionales","https://www.msdmanuals.com/en-nz/professional/gynecology-and-obstetrics/abnormalities-of-pregnancy/ectopic-pregnancy"],"msd-emergencia-ha":["Emergencias hipertensivas, Manual MSD para profesionales","https://www.msdmanuals.com/professional/cardiovascular-disorders/hypertension/hypertensive-emergencies"],"msd-encefalopatia":["Encefalopatía portosistémica, Manual MSD para profesionales","https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/approach-to-the-patient-with-liver-disease/portosystemic-encephalopathy"],"msd-epi":["Enfermedad pélvica inflamatoria, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gynecology-and-obstetrics/vaginitis-cervicitis-and-pelvic-inflammatory-disease/pelvic-inflammatory-disease-pid"],"msd-exac-epoc":["Exacerbación de EPOC, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pulmonary-disorders/chronic-obstructive-pulmonary-disease-and-related-disorders/treatment-of-acute-copd-exacerbation"],"msd-glaucoma":["Glaucoma de ángulo cerrado, Manual MSD para profesionales","https://www.msdmanuals.com/professional/eye-disorders/glaucoma/angle-closure-glaucoma"],"msd-gota":["Gota, Manual MSD para profesionales","https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/crystal-induced-arthritides/gout"],"msd-hiperemesis":["Hiperemesis gravídica, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gynecology-and-obstetrics/antenatal-complications/hyperemesis-gravidarum"],"msd-hiperk":["Hiperpotasemia, Manual MSD para profesionales","https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hyperkalemia"],"msd-hipoglucemia":["Hipoglucemia, Manual MSD para profesionales","https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/diabetes-mellitus-and-hypoglycemia/hypoglycemia"],"msd-hipoglucemia-rn":["Hipoglucemia neonatal, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pediatrics/metabolic-electrolyte-and-toxic-disorders-in-neonates/neonatal-hypoglycemia"],"msd-hipok":["Hipopotasemia, Manual MSD para profesionales","https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hypokalemia"],"msd-hiponatremia":["Hiponatremia, Manual MSD para profesionales","https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hyponatremia"],"msd-hsa":["Hemorragia subaracnoidea, Manual MSD para profesionales","https://www.msdmanuals.com/professional/neurologic-disorders/stroke/subarachnoid-hemorrhage"],"msd-insulinoma":["Manual MSD: insulinoma (en inglés)","https://www.msdmanuals.com/professional/oncology/gastrointestinal-and-pancreatic-neuroendocrine-tumors-nets/insulinoma"],"msd-invaginacion":["Invaginación intestinal, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pediatrics/gastrointestinal-disorders-in-neonates-and-infants/intussusception"],"msd-ivu-ninos":["Manual MSD: infección urinaria en niños","https://www.msdmanuals.com/es/professional/pediatr%C3%ADa/otras-infecciones-bacterianas-en-lactantes-y-ni%C3%B1os/infecci%C3%B3n-urinaria-en-ni%C3%B1os"],"msd-kawasaki":["Enfermedad de Kawasaki, Manual Merck para profesionales","https://www.merckmanuals.com/professional/pediatrics/miscellaneous-disorders-in-infants-and-children/kawasaki-disease"],"msd-lra":["Lesión renal aguda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/nephrology/acute-kidney-injury/acute-kidney-injury-aki"],"msd-lumbalgia":["Dolor de cuello y espalda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/neck-and-back-pain/overview-of-neck-and-back-pain"],"msd-meningitis":["Meningitis bacteriana aguda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/neurologic-disorders/meningitis/acute-bacterial-meningitis"],"msd-migrana":["Migraña, Manual MSD para profesionales","https://www.msdmanuals.com/professional/neurologic-disorders/headache/migraine"],"msd-neumotorax":["Neumotórax, Manual MSD para profesionales","https://www.msdmanuals.com/professional/pulmonary-disorders/mediastinal-and-pleural-disorders/pneumothorax"],"msd-pancreatitis":["Pancreatitis aguda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gastrointestinal-disorders/pancreatitis/acute-pancreatitis"],"msd-paracetamol":["Intoxicación por paracetamol, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/poisoning/acetaminophen-poisoning"],"msd-parto":["Atención del parto normal, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gynecology-and-obstetrics/labor-and-delivery/management-of-normal-labor"],"msd-previa":["Placenta previa, Manual MSD para profesionales","https://www.msdmanuals.com/professional/gynecology-and-obstetrics/abnormalities-of-pregnancy/placenta-previa"],"msd-quemadura-ocular":["Quemaduras oculares, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/eye-trauma/ocular-burns"],"msd-quemaduras":["Quemaduras, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/burns/burns"],"msd-rcp-ped":["Fármacos de reanimación, Manual MSD para profesionales","https://www.msdmanuals.com/professional/multimedia/table/medications-commonly-used-for-resuscitation"],"msd-sarampion":["Manual MSD: sarampión","https://www.msdmanuals.com/es-es/professional/pediatr%C3%ADa/infecciones-virales-comunes-en-lactantes-y-ni%C3%B1os/sarampi%C3%B3n"],"msd-sca-farmacos":["Fármacos en síndromes coronarios agudos, Manual MSD para profesionales","https://www.msdmanuals.com/professional/cardiovascular-disorders/coronary-artery-disease/medications-for-acute-coronary-syndromes"],"msd-sepsis-neonatal":["Manual MSD: sepsis neonatal (en inglés)","https://www.msdmanuals.com/professional/pediatrics/infections-in-neonates/neonatal-sepsis"],"msd-sjs":["Stevens-Johnson y necrólisis epidérmica tóxica, Manual MSD para profesionales","https://www.msdmanuals.com/professional/dermatologic-disorders/hypersensitivity-and-reactive-skin-disorders/stevens-johnson-syndrome-sjs-and-toxic-epidermal-necrolysis-ten"],"msd-tce":["Traumatismo craneoencefálico, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/traumatic-brain-injury-tbi/traumatic-brain-injury-tbi"],"msd-torsion-testicular":["Manual MSD: torsión testicular","https://www.msdmanuals.com/es-es/professional/trastornos-urogenitales/trastornos-peneanos-y-escrotales/torsi%C3%B3n-testicular"],"msd-trauma":["Atención del paciente con trauma, Manual MSD para profesionales","https://www.msdmanuals.com/professional/injuries-poisoning/approach-to-the-trauma-patient/approach-to-the-trauma-patient"],"msd-tvp-farmacos":["Fármacos para trombosis venosa profunda, Manual MSD para profesionales","https://www.msdmanuals.com/professional/cardiovascular-disorders/peripheral-venous-disorders/medications-for-deep-venous-thrombosis"],"msd-wernicke":["Encefalopatía de Wernicke, Manual MSD para profesionales","https://www.msdmanuals.com/professional/psychiatric-disorders/alcohol-use-disorder/wernicke-encephalopathy"],"msf-amoxicilina":["Amoxicilina oral, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/amoxicillin-oral-16685094.html"],"msf-carbon":["Carbón activado, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/activated-charcoal-oral-16683292.html"],"msf-ceftriaxona":["Ceftriaxona inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/ceftriaxone-injectable-16682532.html"],"msf-colera":["Deshidratación grave: Ringer lactato en adultos, MSF","https://medicalguidelines.msf.org/en/viewport/CHOL/english/5-3-severe-dehydration-32409706.html"],"msf-deshidratacion":["Deshidratación, Médicos Sin Fronteras","https://medicalguidelines.msf.org/en/viewport/CG/english/dehydration-62194197.html"],"msf-desnutricion":["Desnutrición aguda grave, Médicos Sin Fronteras","https://medicalguidelines.msf.org/en/viewport/CG/english/severe-acute-malnutrition-16689141.html"],"msf-diarrea":["Plan de rehidratación de la OMS (MSF)","https://medicalguidelines.msf.org/en/viewport/mme/english/appendix-14-plan-rehydration-who-32408338.html"],"msf-gentamicina":["Gentamicina inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/gentamicin-injectable-16682735.html"],"msf-ibuprofeno":["Ibuprofeno oral, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/ibuprofen-oral-16683877.html"],"msf-magnesio":["Sulfato de magnesio inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/magnesium-sulfate-mgso4-injectable-16682893.html"],"msf-metronidazol":["Metronidazol inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/metronidazole-injectable-16682959.html"],"msf-morfina":["Morfina inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/morphine-injectable-16682970.html"],"msf-ondansetron":["Ondansetrón oral, MSF","https://medicalguidelines.msf.org/en/node/2211"],"msf-paracetamol":["Paracetamol oral, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/paracetamol-acetaminophen-oral-16684400.html"],"msf-recien-nacido":["Cuidado del recién nacido enfermo, MSF","https://medicalguidelines.msf.org/en/viewport/ONC/english/10-3-care-of-the-sick-newborn-51418338.html"],"msf-vitamina-k":["Vitamina K inyectable, MSF","https://medicalguidelines.msf.org/en/viewport/EssDr/english/phytomenadione-vitamin-k1-injectable-16683058.html"],"nhs-cauda":["Datos de alarma en columna lumbar, NHS Scotland","https://www.rightdecisions.scot.nhs.uk/msk-pathways/spine-pathways/lumbar-spine-pathways/supporting-information-on-relevant-conditions/serious-lumbar-spine-conditions"],"nhs-ee":["Estado epiléptico en adultos, NHS Borders","https://www.rightdecisions.scot.nhs.uk/nhs-borders-drugs-and-therapeutics/neurology/in-hospital-drug-treatment-of-convulsive-status-epilepticus-in-adults"],"nice-ng118":["Litiasis renal y ureteral, NICE NG118","https://www.nice.org.uk/guidance/NG118/chapter/recommendations"],"nom-004":["NOM-004-SSA3-2012, del expediente clínico (México)","https://www.gob.mx/cms/uploads/attachment/file/512094/NOM-004-SSA3-2012.pdf"],"nsw-potasio":["Potasio intravenoso, NSW Health","https://www.cec.health.nsw.gov.au/keep-patients-safe/medication-safety/high-risk-medicines/potassium"],"oms-hpp-2025":["Recomendaciones OMS, FIGO e ICM de hemorragia posparto, 2025","https://www.who.int/news/item/05-10-2025-global-health-agencies-issue-new-recommendations-to-help-end-deaths-from-postpartum-haemorrhage"],"ops-rabia-2025":["Flujograma de profilaxis de rabia, OPS 2025","https://www.paho.org/sites/default/files/2025-09/flujograma-rabia-tratamiento-prep-pep.pdf"],"pecarn":["Regla PECARN en trauma de cráneo, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC9833197"],"perinatology-pretermino":["Parto pretérmino: fármacos y dosis, Perinatology.com","https://perinatology.com/Reference/OBRx/Preterm.htm"],"pi-hipoglucemia":["Manejo urgente de la hipoglucemia, Patient.info para profesionales","https://patient.info/doctor/endocrine-disorders/emergency-management-of-hypoglycaemia"],"pmc-anafilaxia-2014":["Tratamiento de la anafilaxia: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC4241958/table/T2"],"pmc-control-fa":["Control de la frecuencia en fibrilación auricular: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC11104284/table/T21"],"pmc-ee-2020":["Fármacos de segunda línea en estado epiléptico, PubMed Central 2020","https://pmc.ncbi.nlm.nih.gov/articles/PMC7576920"],"pmc-hemoptisis":["Hemoptisis: revisión, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC12597607/"],"pmc-hiperosmolar":["Terapia hiperosmolar en trauma de cráneo, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC7808089/"],"pmc-hipona-2016":["Hiponatremia: abordaje práctico, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC4744950/"],"pmc-latencia":["Antibiótico de latencia en ruptura de membranas pretérmino: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC7368187"],"pmc-metanol":["Intoxicación por metanol: revisión","https://pmc.ncbi.nlm.nih.gov/articles/PMC4806829"],"pmc-migrana-urg":["Migraña en urgencias: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC3737484/table/table2-1941874412439583"],"pmc-nitratos":["Contraindicaciones de los nitratos, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC8294740/table/t126"],"pmc-pa-evc":["Presión arterial y trombólisis: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC3008863/table/T3"],"pmc-tce-ninos":["Trauma craneoencefálico grave en niños, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC9082122/"],"pmc-txa-trauma":["Ácido tranexámico en trauma, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC4780956/"],"pmc-varices":["Vasoactivos en sangrado por várices: dosis, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC9666800/table/T2"],"pmc-vasopresores":["Dosis de vasopresores en choque séptico, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC10389095/table/T3"],"pronam-has":["PRONAM Hipertensión arterial sistémica, 2025 (México)","https://dof.gob.mx/2025/CSG/PRONAM_Hipertension_Arterial_Sistemica.pdf"],"sccm-ninos":["Sepsis en niños: algoritmo inicial, Surviving Sepsis Campaign","https://sccm.org/getmedia/cde6bdbd-cd1f-4ca9-a394-0673bdaba71b/Initial-Resuscitation-Algorithm-for-Children.pdf"],"sepsis3":["Sepsis-3: definiciones de sepsis y choque séptico, JAMA 2016","https://doi.org/10.1001/jama.2016.0287"],"snnoop10":["SNNOOP10: datos de alarma en cefalea, Neurology 2019","https://pmc.ncbi.nlm.nih.gov/articles/PMC6340385"],"sp-organofosforados":["Organophosphate Toxicity, StatPearls (NCBI)","https://www.ncbi.nlm.nih.gov/books/NBK470430/"],"ssc-2026":["Surviving Sepsis Campaign, 2026","https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026"],"sutura-hpp":["Hemorragia posparto: tratamiento, PubMed Central","https://pmc.ncbi.nlm.nih.gov/articles/PMC9941051/"],"ucsf-colangitis":["Colangitis aguda, manual de Medicina Hospitalaria","https://hospitalhandbook.ucsf.edu/node/1381"],"ucsf-intubacion":["Fármacos para intubación de secuencia rápida, manual de Medicina Hospitalaria","https://hospitalhandbook.ucsf.edu/node/2611"],"ukka-hiperk":["Guía de hiperpotasemia en adultos, UK Kidney Association 2026","https://www.ukkidney.org/sites/default/files/documents/FINAL%20VERSION%20-%20UKKA%20CLINICAL%20PRACTICE%20GUIDELINE%20-%20MANAGEMENT%20OF%20HYPERKALAEMIA%20IN%20ADULTS%20-%20UPDATED%20JULY%202026_0.pdf"],"umem-lidocaina":["Dosis máxima de lidocaína, Universidad de Maryland","https://www.medschool.umaryland.edu/em/cme/umem-educational-pearls/?id=2023"],"umich-meningitis":["Meningitis bacteriana en adultos, Universidad de Michigan","https://med.umich.edu/asp/pdf/adult_guidelines/Meningitis-bacterial_ADULT.pdf"],"unm-agitacion":["Agitación en urgencias: guía hospitalaria","https://hsc.unm.edu/medicine/departments/emergency-medicine/_docs/clinical_resources/general-policies-and-guidelines/adult-ed-agitation-guideline.pdf"],"uw-pbe":["Peritonitis bacteriana espontánea: albúmina y antibiótico, Hepatitis C Online","https://hepatitisc.uw.edu/go/management-cirrhosis-related-complications/spontaneous-bacterial-peritonitis-recognition-management/spontaneous-bacterial-peritonitis-treatment-albumin"],"ver-latrodectismo":["Latrodectismo (viuda negra), Secretaría de Salud de Veracruz 2025","https://www.ssaver.gob.mx/proteccioncontrariesgossanitarios/wp-content/uploads/sites/10/2025/04/Latrodectismo-2025.pdf"],"vumc-fractura":["Antibiótico en fractura expuesta: protocolo de trauma, 2026","https://www.vumc.org/trauma-and-scc/sites/default/files/public_files/Orthopedic-Prophylactic-Antibiotics-PMG-v-6-2026.pdf"],"wao-2020":["Guía de anafilaxia, World Allergy Organization 2020","https://pubmed.ncbi.nlm.nih.gov/33204386/"]}},CSS=".gd{color-scheme:light;--gd-p:#f3f5f2;--gd-c:#fff;--gd-t:#0e2219;--gd-m:#4a5f55;--gd-l:#c3cfc6;--gd-go:#00573c;--gd-got:#fff;--gd-na:#9a3f0c;--gd-rj:#b3261e;--gd-av:#fdf1e8;--gd-fd:\"Archivo\",system-ui,-apple-system,\"Segoe UI\",sans-serif;background:var(--gd-p);color:var(--gd-t);font:400 16px/1.5 var(--gd-fd)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .gd{--gd-p:#08130e;--gd-c:#102019;--gd-t:#e6efea;--gd-m:#b4c7bc;--gd-l:#3a5246;--gd-go:#4cc38f;--gd-got:#06140d;--gd-na:#ff9a5c;--gd-rj:#ff8f85;--gd-av:#2a1b10;color-scheme:dark}}html[data-theme=dark] .gd,html.dark .gd,body.dark .gd{--gd-p:#08130e;--gd-c:#102019;--gd-t:#e6efea;--gd-m:#b4c7bc;--gd-l:#3a5246;--gd-go:#4cc38f;--gd-got:#06140d;--gd-na:#ff9a5c;--gd-rj:#ff8f85;--gd-av:#2a1b10;color-scheme:dark}.gd *{box-sizing:border-box}.gd input,.gd select,.gd textarea{color-scheme:inherit}.gd button,.gd input,.gd textarea{font:inherit;color:inherit}.gd button{cursor:pointer;-webkit-tap-highlight-color:transparent}.gd :focus-visible{outline:3px solid #f26b21;outline-offset:2px}.gd [tabindex=\"-1\"]:focus{outline:none}.gd :where(h1,h2,h3,p,ul){margin:0;padding:0}.gd-in{max-width:680px;min-height:100%;margin:0 auto;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column}.gd-h1{font:800 clamp(1.6rem,5.4vw,2.1rem)/1.15 var(--gd-fd);letter-spacing:-.01em;text-wrap:balance}.gd-sub{color:var(--gd-m);margin-top:6px}.gd-sec{font:800 1.12rem/1.3 var(--gd-fd);margin:26px 0 10px}.gd-lbl{display:block;font-weight:700;margin:22px 0 8px}.gd-busca,.gd-peso,.gd-ta{display:block;width:100%;min-height:52px;padding:12px 14px;border:1.5px solid var(--gd-l);border-radius:14px;background:var(--gd-c);font-size:16px}.gd-ta{min-height:360px;line-height:1.5;resize:vertical;white-space:pre-wrap}.gd-ta2{min-height:180px}.gd-busca:focus,.gd-peso:focus,.gd-ta:focus,.gd-vi:focus{outline:3px solid #f26b21;outline-offset:2px}.gd-no{color:var(--gd-m);font-weight:600;margin-top:10px;min-height:1.5em}.gd-nota{color:var(--gd-m);margin-top:10px}.gd-gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:18px}.gd-gb{min-height:52px;padding:8px 6px;border:1.5px solid var(--gd-l);border-radius:14px;background:var(--gd-c);font-weight:700;font-size:.95rem;line-height:1.25;text-align:center;overflow-wrap:anywhere}.gd-gb.on{background:var(--gd-go);border-color:var(--gd-go);color:var(--gd-got)}.gd-rej{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}@media (max-width:339px){.gd-rej{grid-template-columns:minmax(0,1fr)}}.gd-m{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;width:100%;min-height:56px;padding:12px 14px;text-align:left;border:1.5px solid var(--gd-l);border-radius:16px;background:var(--gd-c);font-weight:700;font-size:1rem;line-height:1.3}.gd-mn{overflow-wrap:anywhere;white-space:normal}.gd-etq{display:inline-block;padding:2px 8px;border-radius:999px;border:1px solid var(--gd-l);background:var(--gd-p);color:var(--gd-m);font-size:.78rem;font-weight:700;line-height:1.4;white-space:normal}h1 .gd-etq{vertical-align:middle;margin-left:8px;font-size:.85rem}.gd-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:10px 18px;border:1.5px solid var(--gd-l);border-radius:14px;background:var(--gd-c);font-weight:700;text-align:center}.gd-b.p{background:var(--gd-go);border-color:var(--gd-go);color:var(--gd-got)}.gd-b.w,.gd-w{width:100%}.gd-w{margin-top:18px}.gd-acc{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.gd-acc .gd-b{flex:1 1 auto}.gd-av{margin-top:18px;padding:12px 14px calc(10px + env(safe-area-inset-bottom,0px));background:var(--gd-av);border-radius:12px;font-size:16px;line-height:1.4}.gd-tabs{position:sticky;top:-22px;z-index:2;display:flex;flex-wrap:wrap;margin:12px -16px 0;padding:4px 6px 0;background:var(--gd-p);border-bottom:1px solid var(--gd-l)}.gd-tab{flex:1 1 auto;min-width:0;min-height:44px;padding:8px 0 6px;border:0;border-bottom:3px solid transparent;background:none;color:var(--gd-m);font-weight:700;font-size:16px;letter-spacing:-.01em;white-space:nowrap}.gd-tab.on{color:var(--gd-go);border-bottom-color:var(--gd-go)}.gd-pan{min-height:50vh}.gd-cua{position:relative;display:inline-block;flex:none;width:22px;height:22px;border:2.5px solid var(--gd-go);border-radius:5px;background:var(--gd-c);vertical-align:-5px}.gd-cua.gd-c1{background:linear-gradient(to bottom right,transparent 49%,var(--gd-go) 51%) border-box var(--gd-c)}.gd-cua.gd-c2{background:var(--gd-go)}.gd-tri{display:flex;flex-wrap:wrap;gap:8px}.gd-pl .gd-tri{margin-top:10px}.gd-pl .gd-tri .gd-tg{margin-top:0}.gd-tri .gd-trb{gap:10px;border-color:var(--gd-go)}.gd-tg{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border:1.5px solid var(--gd-l);border-radius:12px;background:var(--gd-c);font-weight:700;text-align:center}.gd-tg.on{background:var(--gd-go);border-color:var(--gd-go);color:var(--gd-got)}.gd-tg:disabled{opacity:.55;cursor:default}.gd-al{list-style:none;display:grid;gap:12px}.gd-al li{background:var(--gd-c);border:1px solid var(--gd-l);border-left:5px solid var(--gd-rj);border-radius:12px;padding:14px 16px}.gd-al strong{display:block;font-size:1.05rem;line-height:1.35}.gd-al p{margin-top:4px}.gd-al .gd-tg{margin-top:10px}.gd-ln{list-style:none;display:grid;gap:8px}.gd-ln-b{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:52px;padding:10px 14px;border:1.5px solid var(--gd-l);border-radius:14px;background:var(--gd-c);color:var(--gd-go);font-weight:700;text-align:left;overflow-wrap:anywhere}.gd-ln-b small{color:var(--gd-m);font-weight:600}.gd-vit{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin-top:10px}@media (min-width:560px){.gd-vit{grid-template-columns:repeat(4,minmax(0,1fr))}}.gd-vc{display:grid;gap:4px;min-width:0;align-content:start}.gd-vl{font-weight:700;font-size:.92rem;line-height:1.3}.gd-vi{display:block;width:100%;min-height:48px;padding:10px 12px;border:1.5px solid var(--gd-l);border-radius:12px;background:var(--gd-c);font-size:16px}.gd-vi:disabled{opacity:.55}.gd-sx{display:flex;gap:6px;flex-wrap:wrap}.gd-sx .gd-tg{flex:1 1 0;padding:0 8px}.gd-cab{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.gd-cnt{color:var(--gd-m);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.gd-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--gd-l)}.gd-rt{font-weight:600;line-height:1.35}.gd-yn{display:flex;gap:6px}.gd-yb{min-width:44px;min-height:44px;padding:0 12px;border:1.5px solid var(--gd-l);border-radius:12px;background:var(--gd-c);font-weight:700}.gd-yb[aria-pressed=true]{background:var(--gd-go);border-color:var(--gd-go);color:var(--gd-got)}.gd-yb:disabled{opacity:.55;cursor:default}.gd-pl{list-style:none;display:grid;gap:10px}.gd-pl li{padding:12px 14px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:12px}.gd-pl strong{display:block;line-height:1.3}.gd-pl p{margin-top:2px}.gd-pl .gd-tg{margin-top:10px}.gd-calcs{list-style:none;display:grid;gap:10px}.gd-calc{display:grid;gap:8px;padding:10px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:14px}.gd-calc.on{border-color:var(--gd-go)}.gd-calc-b{width:100%;justify-content:flex-start;text-align:left;overflow-wrap:anywhere}.gd-calc-t{font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere;padding:8px 12px;background:var(--gd-p);border-radius:10px}.gd-calc .gd-b:not(.p){justify-self:start;min-height:44px}.gd-dr{display:grid;gap:8px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:16px;padding:16px;margin-top:12px}.gd-dn{font:800 1.2rem/1.25 var(--gd-fd)}.gd-dp{color:var(--gd-m)}.gd-dx{font-size:1.14rem;font-weight:700;line-height:1.4}.gd-cl{background:var(--gd-p);border-radius:10px;padding:8px 12px;font-weight:800;font-size:1.1rem;font-variant-numeric:tabular-nums}.gd-cu{display:flex;gap:8px;align-items:flex-start;color:var(--gd-na);font-weight:600}.gd-ic{flex:none;width:22px;height:22px;margin-top:1px}.gd-ic svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.gd-dr .gd-tg{justify-self:start;margin-top:4px}.gd-hosp{margin-top:18px;padding:14px;border:1px dashed var(--gd-l);border-radius:16px}.gd-hosp .gd-sec{margin-top:0}.gd-hosp-t{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:14px;padding:12px 14px;margin-top:4px}.gd-hosp-add{width:100%;margin-top:18px;border-style:dashed;color:var(--gd-m);font-weight:600}.gd-ta{font-family:inherit}.gd-ban{margin-top:14px;padding:12px 14px;border:1.5px solid var(--gd-na);border-radius:14px;background:var(--gd-av)}.gd-ban p{font-weight:700}.gd-de{border-top:1px solid var(--gd-l);margin-top:28px;border-bottom:1px solid var(--gd-l)}.gd-de summary{display:flex;align-items:center;justify-content:space-between;min-height:52px;font-weight:700;cursor:pointer;list-style:none}.gd-de summary::-webkit-details-marker{display:none}.gd-de summary::after{content:\"\";width:9px;height:9px;border:solid var(--gd-m);border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 6px 4px;flex:none}.gd-de[open] summary::after{transform:rotate(225deg);margin-bottom:-4px}.gd-de .gd-ta{min-height:260px;margin-top:6px}.gd-fu{list-style:none;display:grid;gap:10px;padding:0 0 16px}.gd-fu a{color:var(--gd-go);text-underline-offset:3px;overflow-wrap:anywhere}.gd .an-ir,.gd .an-ir.an-it{opacity:1!important;transform:none!important}@media (prefers-reduced-motion:reduce){.gd *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}html.reduce-motion .gd *{transition:none!important;animation:none!important;scroll-behavior:auto!important}@media (min-width:760px){.gd-in{padding-top:8px}.gd-acc .gd-b{flex:0 1 auto}}.gd-eqc{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;min-height:64px;margin-top:16px;padding:14px 16px;text-align:left;border:1.5px solid var(--gd-go);border-radius:16px;background:var(--gd-c);font-weight:400;overflow-wrap:anywhere}.gd-eqc-t{font-weight:800;font-size:1.05rem;color:var(--gd-go)}.gd-eqc-s{color:var(--gd-m);font-weight:600;font-size:.92rem}.gd-mand{margin-top:22px;padding:14px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:16px}.gd-mand > .gd-sec{margin:0 0 6px}.gd-mand .gd-busca{margin-top:6px}.gd-mand .gd-b{margin-top:12px;width:100%}.gd-mand .gd-no{min-height:0}.ge{min-height:100%}.ge-in{max-width:680px}.ge{--ge-h:#003b29;--ge-h2:#bfe0d1;--ge-na:#f58a4b}.ge-hero{margin-top:4px;padding:18px 18px 16px;border-radius:22px;background:var(--ge-h);color:#fff}.ge .ge-cab{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.ge .ge-tit{min-width:0;flex:1 1 auto}.ge-hero h1{overflow-wrap:anywhere}.ge-est{color:var(--ge-h2);font-weight:600;font-size:.92rem;margin-top:4px}.ge .ge-invb{flex:0 0 auto;min-height:44px;padding:8px 16px;background:#fff;border-color:#fff;color:#003b29;border-radius:999px}.ge-ecg{margin-top:12px}.ge-papel{display:block;position:relative}.ge-papel svg{display:block;width:100%;height:100%;overflow:visible}.ge-papel path{fill:none;vector-effect:non-scaling-stroke}.ge-onda{stroke:var(--ge-na);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ge-reja{stroke:rgba(191,224,209,.2);stroke-width:1}.ge-falta{stroke:rgba(191,224,209,.5);stroke-width:1.5;stroke-dasharray:1 6;stroke-linecap:round}.ge-pico{fill:rgba(191,224,209,.2)}.ge-ya{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--ge-na);animation:ge-ya 1.6s ease-in-out infinite}@keyframes ge-ya{50%{box-shadow:0 0 0 6px rgba(245,138,75,.35)}}.ge-horas{position:relative;height:18px;margin-top:4px;color:var(--ge-h2);font-size:.76rem;font-weight:600;line-height:18px;font-variant-numeric:tabular-nums}.ge-horas span{position:absolute;transform:translateX(-50%)}.ge-pes{display:flex;align-items:baseline;gap:8px;margin-top:8px;color:var(--ge-h2);font-weight:600;font-size:.95rem;line-height:1.35}.ge-pes b{color:#fff;font-weight:800;font-variant-numeric:tabular-nums}.ge-pes span span{white-space:nowrap}.ge-mu{flex:none;width:12px;height:12px;border-radius:3px;background:rgba(191,224,209,.45);transform:translateY(1px)}.ge-graf{display:block;width:100%;padding:0;border:0;background:none;color:inherit;touch-action:manipulation}.ge-sel{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;border-radius:2px;background:#fff}.ge-sel::after{content:\"\";position:absolute;left:-4px;top:-5px;width:10px;height:10px;border-radius:50%;background:#fff}.ge-det{display:flex;align-items:flex-start;gap:8px;margin-top:8px;padding:10px 6px 10px 12px;border-radius:14px;background:#0c4d37}.ge-det ul{list-style:none;display:grid;gap:10px;flex:1 1 auto;min-width:0;max-height:220px;overflow:auto}.ge-det li{display:flex;align-items:flex-start;gap:10px;min-width:0}.ge-det .ge-ava{margin-top:2px;box-shadow:0 0 0 1px rgba(255,255,255,.55)}.ge-dt{min-width:0;overflow-wrap:anywhere;line-height:1.3}.ge-dt strong{display:block;font-weight:700}.ge-dq{color:var(--ge-h2);font-size:.9rem;font-weight:600}.ge-mvs{display:flex;flex:none;margin:-4px 0}.ge-mv{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;color:#fff}.ge-mv:disabled{opacity:.35;cursor:default}.ge-mv .ge-ico{width:22px;height:22px}@media (max-width:420px){.ge-det{flex-direction:column;padding:12px}.ge-det ul{width:100%}.ge-mvs{align-self:flex-end;margin:-4px -8px -8px 0}}.ge-pieh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin-top:10px}.ge-cta{display:flex;gap:16px;font-weight:600;color:var(--ge-h2)}.ge-fin .ge-cta{margin-top:10px}.ge-cta b{font-size:1.5rem;line-height:1;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.ge-ava{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;border-radius:50%;color:#fff;font-size:.72rem;font-weight:800;line-height:1;letter-spacing:.01em}.ge-avas{display:flex;align-items:center}.ge-avas .ge-ava{width:32px;height:32px;margin-left:-8px;border:2px solid var(--ge-h);box-shadow:0 0 0 1px rgba(255,255,255,.55)}.ge-avas .ge-ava:first-child{margin-left:0}.ge-avm{background:#0c4d37}.ge-oc{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.ge-ico{flex:none;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ge-msg,.ge-anc{margin-top:14px;padding:10px 12px;border-radius:12px;background:var(--gd-av);color:var(--gd-t);font-weight:700;overflow-wrap:anywhere}.ge-anc{background:var(--gd-c);border:1px solid var(--gd-l);border-left:5px solid var(--gd-go);font-weight:600;position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:648px;margin:0 auto;z-index:3;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.18)}.ge-msg + .ge-hero{margin-top:14px}.ge-campo{display:block;margin-top:16px;min-width:0}.ge-etq{display:block;font-weight:700;margin-bottom:6px}.ge-campo select.gd-busca{appearance:auto}.ge-link{font-size:16px;overflow-wrap:anywhere}.ge-sub{display:block;color:var(--gd-m);font-weight:600;font-size:.92rem}.ge-vacio{color:var(--gd-m);font-weight:600;margin-top:16px}.ge-pie{margin-top:auto;padding-top:24px;color:var(--gd-m);font-size:.9rem;font-weight:600}.ge-filtros{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:16px;padding:4px;border-radius:16px;background:color-mix(in srgb,var(--gd-l) 55%,transparent)}.ge-filtros .gd-tg{width:100%;padding:0 4px;overflow-wrap:anywhere;line-height:1.2;border-color:transparent;background:none}.ge-filtros .gd-tg.on{background:var(--gd-c);border-color:transparent;color:var(--gd-t)}.ge-nuevo{margin-top:14px;display:grid;grid-template-columns:68px minmax(0,1fr) 52px;gap:0 8px;align-items:end}.ge-nuevo .ge-campo{margin-top:0;min-width:0}.ge-nuevo .ge-etq{margin-bottom:4px;font-size:.88rem;color:var(--gd-m)}.ge-nuevo .gd-busca{min-height:52px;padding:10px 12px}.ge .ge-agr{min-height:52px;width:52px;padding:0}.ge-nuevo .gd-de{grid-column:1/-1;margin-top:4px;border:0}.ge-nuevo .gd-de summary{min-height:44px;justify-content:flex-start;gap:8px;color:var(--gd-m)}.ge-nuevo .gd-de .ge-campo{margin-bottom:12px}.ge-dos{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}.ge-dos .ge-tog{min-height:52px}.ge-tog{width:auto;min-width:96px;padding:0 18px}.ge-gr{margin:18px 0 0;font:800 1rem/1.3 var(--gd-fd);color:var(--gd-m)}.ge-gya{color:var(--gd-na)}.ge-lista{list-style:none;margin:8px 0 0;padding:0;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:20px;overflow:clip}.ge-t{padding:12px;min-width:0}.ge-t + .ge-t{border-top:1px solid var(--gd-l)}.ge-t.ge-urg{background:var(--gd-av)}.ge-fila{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:10px;align-items:start}.ge-chk{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;cursor:pointer}.ge-chk .gd-cua{width:34px;height:34px;border-width:3px;border-radius:8px}.ge-filtros [data-ge-x=falta]{grid-column:1/-1}.ge-ley{display:flex;flex-wrap:wrap;gap:6px 16px;margin:14px 0 0;color:var(--gd-m);font-size:.88rem;font-weight:600}.ge-ley span{display:inline-flex;align-items:center;gap:6px}.ge-ley .gd-cua,.ge-pl .gd-cua{width:16px;height:16px;border-width:2px;border-radius:4px}.ge-pl .gd-cua{margin-right:8px;vertical-align:-2px}.ge-fr{color:var(--gd-t);font-weight:800}.ge-seg.ge-segc .gd-tg{flex-direction:column;gap:6px;padding:8px 4px;font-size:.9rem;line-height:1.2}.ge-segc .gd-tg.on .gd-cua{border-color:currentColor}.ge-pop{animation:ge-pop .28s ease-out}@keyframes ge-pop{40%{transform:scale(1.14)}}.ge-txt{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px;align-items:start;min-width:0;width:100%;min-height:52px;padding:0;text-align:left;background:none;border:0;color:inherit;font:inherit;cursor:pointer}.ge-placa{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;padding:4px;border-radius:12px;background:var(--gd-go);color:var(--gd-got);text-align:center;line-height:1.05}.ge-placa small{font-size:.72rem;font-weight:700}.ge-placa b{font-size:1.5rem;font-weight:800;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.ge-placa.ge-m b{font-size:.98rem}.ge-placa.ge-l b{font-size:.76rem}.ge-placa.ge-nada{background:none;border:1.5px dashed var(--gd-m);color:var(--gd-m)}.ge-ok .ge-placa{background:var(--gd-p);color:var(--gd-m)}.ge-cu{display:block;min-width:0;padding-top:2px}.ge-q{display:block;font-weight:700;font-size:1.05rem;line-height:1.3;overflow-wrap:anywhere}.ge-meta{display:block;color:var(--gd-m);font-size:.9rem;font-weight:600;margin-top:3px;overflow-wrap:anywhere}.ge-meta strong{color:var(--gd-na);font-weight:800}.ge-ok .ge-q{color:var(--gd-m)}.ge-quien{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 0 68px}.ge-due{display:inline-flex;align-items:center;gap:8px;min-height:44px;max-width:100%;padding:4px 14px 4px 8px;border:1.5px solid var(--gd-l);border-radius:999px;background:var(--gd-c);font-weight:700;font-size:.95rem;overflow-wrap:anywhere;text-align:left;line-height:1.2}.ge-due.ge-lib{padding:4px 18px;border-color:var(--gd-go);color:var(--gd-go)}.ge-due.ge-mia{border-color:var(--gd-go);background:color-mix(in srgb,var(--gd-go) 14%,var(--gd-c))}.ge-menu{display:flex;flex-wrap:wrap;gap:8px}.ge-res{display:block;margin-top:3px;font-size:.95rem;color:var(--gd-m);font-weight:600;overflow-wrap:anywhere}.ge-ed{margin-top:12px;padding-top:6px;border-top:1px solid var(--gd-l)}.ge-ed .ge-campo:first-child{margin-top:12px}.ge-botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.ge-botones .gd-b{flex:1 1 auto}.ge-aviso{position:sticky;bottom:8px;z-index:1;margin-top:16px;padding:12px 14px;border:1.5px solid var(--gd-go);border-radius:16px;background:var(--gd-c);box-shadow:0 6px 18px rgba(0,0,0,.14)}.ge-av-t{font-weight:800}.ge-pts{font-weight:600;color:var(--gd-m)}.ge-pts b{color:var(--gd-na);font-size:1.2rem;font-weight:800}.ge-cama-b{margin-top:14px;padding:14px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:16px}.ge-cama-b .gd-sec{margin:0}.ge-ch{font:800 1.35rem/1.2 var(--gd-fd);overflow-wrap:anywhere}.ge-cama-b.ge-g-grave{border-color:var(--gd-rj);border-width:2px}.ge-cama-b.ge-g-vigilar{border-color:var(--gd-na);border-width:2px}.ge-cama-b.ge-g-estable{border-color:var(--gd-go);border-width:2px}.ge-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.ge-seg .gd-tg{width:100%;padding:0 6px}.ge-pl{list-style:none;display:grid;gap:6px;margin:12px 0 0;padding:0}.ge-pl li{padding:8px 10px;background:var(--gd-p);border-radius:10px;overflow-wrap:anywhere}.ge-pl strong{font-weight:800}.ge-pod{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;gap:8px;align-items:end;max-width:420px;margin:22px auto 0;padding:0}.ge-pod li{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-align:center}.ge-pod > li > .ge-ico{width:34px;height:34px;color:var(--gd-na)}.ge-ava.ge-avg{width:52px;height:52px;font-size:1.1rem}.ge-pn{max-width:100%;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ge-pb{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;border-radius:14px 14px 0 0;background:#0c4d37;color:#fff;font-weight:600;font-variant-numeric:tabular-nums}.ge-pb b{font-size:1.7rem;line-height:1.1;font-weight:800}.ge-p1 .ge-pb{height:124px;background:#00573c}.ge-p1 .ge-pb b{font-size:2.4rem}.ge-p2 .ge-pb{height:92px}.ge-p3 .ge-pb{height:68px}.ge-sube .ge-pb{transform-origin:bottom;animation:ge-sube .45s cubic-bezier(.2,.8,.3,1)}@keyframes ge-sube{from{transform:scaleY(.15)}}.ge-per{list-style:none;margin:0;padding:0;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:20px;overflow:clip}.ge-vacio + .ge-per{margin-top:14px}.ge-per li{display:grid;grid-template-columns:1.4em 36px minmax(0,1fr) auto;align-items:center;gap:10px;padding:12px 14px}.ge-per li + li{border-top:1px solid var(--gd-l)}.ge-per .ge-ava{width:36px;height:36px;font-size:.85rem}.ge-lug{font-weight:800;font-size:1.15rem;text-align:center;font-variant-numeric:tabular-nums}.ge-pd{min-width:0;overflow-wrap:anywhere}.ge-pp{text-align:right;line-height:1.05}.ge-pp b{display:block;font-size:1.5rem;font-weight:800;font-variant-numeric:tabular-nums}.ge-pp small{color:var(--gd-m);font-weight:600;font-size:.8rem}.ge-pd .ge-sub span{white-space:nowrap}.ge-tag{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:3px 10px 3px 7px;border-radius:14px;font-weight:700;font-size:.86rem;line-height:1.3}.ge-tag .ge-ico{width:18px;height:18px}.ge-tm{background:var(--gd-go);color:var(--gd-got)}.ge-tc{background:var(--gd-av);color:var(--gd-na)}.ge-prs{list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0;padding:0}.ge-prs li{display:flex;flex-direction:column;align-items:flex-start;min-width:0;padding:14px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:18px;overflow-wrap:anywhere}.ge-prs .ge-ico{width:30px;height:30px;color:var(--gd-na);margin-bottom:8px}.ge-prt{font-weight:600;color:var(--gd-m);line-height:1.25}.ge-prs strong{font-size:1.15rem;line-height:1.25;font-weight:800;margin:2px 0}.ge-reg{list-style:none;margin:0;padding:0}.ge-reg li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--gd-l)}.ge-reg b{font-weight:800;font-variant-numeric:tabular-nums}.ge-lbr,.ge-jg{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;font-weight:600}.ge .ge-reg + .gd-nota + .gd-nota{padding-bottom:14px}.ge-inv{margin-top:16px;padding:16px;background:var(--gd-c);border:1.5px solid var(--gd-go);border-radius:18px}.ge-qr{margin-top:8px}.ge-qr svg{display:block;width:min(72vw,260px);height:auto;margin:0 auto;border-radius:8px}.ge-acc{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.ge-acc > *{flex:1 1 auto;text-align:center}.ge-in .ge-acc .gd-b{min-height:48px}@media (max-width:359px){.ge-txt{grid-template-columns:48px minmax(0,1fr);gap:10px}.ge-quien{margin-left:58px}.ge-placa b{font-size:1.25rem}.ge-hero{padding:16px 14px 14px}}.ge .gd-tab{min-width:0}.ge .ge-tog[aria-pressed=true]{background:var(--gd-go);border-color:var(--gd-go);color:var(--gd-got)}.ge a.gd-b{text-decoration:none;color:inherit}.ge select.gd-busca{color:var(--gd-t);background:var(--gd-c)}.ge .ge-peligro{border-color:var(--gd-rj);color:var(--gd-rj)}.ge .gd-de{margin-top:16px}@media (prefers-reduced-motion:reduce){.ge *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}html.reduce-motion .ge *{transition:none!important;animation:none!important;scroll-behavior:auto!important}.ge-acc .gd-b .ge-ico,.ge-rd .ge-ico,.ge-file .ge-ico{width:22px;height:22px;flex:none}.ge-rd{margin-top:12px}.ge-velo{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:rgba(4,16,11,.55)}.ge-hoja{width:100%;max-width:640px;max-height:88vh;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));background:var(--gd-p);color:var(--gd-t);border-radius:22px 22px 0 0;border-top:1px solid var(--gd-l)}.ge-hoja > * + *{margin-top:14px}.ge-hc{display:flex;align-items:center;justify-content:space-between;gap:12px}.ge-hc h2{font:800 1.35rem/1.2 var(--gd-fd);outline:none}.ge-hoja .ge-hs{margin-top:2px;color:var(--gd-m);font-weight:700;overflow-wrap:anywhere}.ge-mv2{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;color:inherit}.ge-mv2:disabled{opacity:.3}.ge-mv2 .ge-ico{width:24px;height:24px}.ge-dest{display:grid;gap:10px}.ge-dest .ge-ico{display:none}.ge-tapa{padding:10px 12px;border-radius:12px;background:var(--gd-av);font-weight:600}.ge-file{position:relative;cursor:pointer}.ge-file input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}.ge-file:focus-within{outline:3px solid var(--gd-na);outline-offset:2px}.ge-arb,.ge-arch{list-style:none;padding:12px;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:16px}.ge-hoja .ge-etq + .ge-arb{margin-top:8px}.ge-arb li{display:flex;gap:8px;align-items:flex-start;padding:5px 0 5px calc(var(--n)*18px);font-weight:600;overflow-wrap:anywhere;min-width:0}.ge-arb .ge-ico{width:20px;height:20px;flex:none;margin-top:2px;color:var(--gd-go)}.ge-arch a{display:flex;align-items:center;min-height:44px;color:var(--gd-go);font-weight:700;overflow-wrap:anywhere}.ge-arch li + li{border-top:1px solid var(--gd-l)}.ge-aco ol{list-style:none;margin:8px 0 0;padding:0;background:var(--gd-c);border:1px solid var(--gd-l);border-radius:16px}.ge-aco li{display:flex;align-items:center;gap:2px;padding:2px 4px 2px 14px}.ge-aco li + li{border-top:1px solid var(--gd-l)}.ge-aco li span{flex:1;min-width:0;font-weight:700}.ge-aco .ge-menu{margin-top:8px}.ge-lig{min-height:44px;padding:0;border:0;background:none;color:var(--gd-go);font-weight:700;text-decoration:underline;text-underline-offset:3px}.ge-hm{font-weight:700}.ge-hm:empty{display:none}.ge-hm.ge-mal{color:var(--gd-rj)}@media (min-width:700px){.ge-velo{align-items:center}.ge-hoja{border-radius:22px}}.ge-fin{margin-top:28px}.ge-finc{margin-top:28px;padding:16px;background:var(--gd-c);border:2px solid var(--gd-rj);border-radius:18px}.ge-finc .gd-sec{margin:0}.ge-finc p{margin-top:8px}";
var CLAVE="guardia-sesion",CLAVE_GRUPO="guardia-grupo",CLAVE_MIAS="carrera-guardia-mias";
var TITULO=document.title;
var PESTANAS=[["alarma","Alarma"],["preguntar","Preguntar"],["pedir","Pedir"],["dosis","Dosis"],["nota","Nota"]];
var GRUPOS=[["adulto","Adultos"],["gineco","Gineco-obstetricia"],["pediatria","Pediatría"]];
var AVISO="Apoyo para la guardia. No sustituye el juicio clínico: confirma cada dosis con tu residente o médico adscrito. † Complemento de fuentes públicas (diciembre 2026), no de tus apuntes.";
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>';
var ICO_AVISO='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5L22 20.5H2z"/><path d="M12 10v4.5M12 17.2v.4"/></svg>';
/* signos vitales: clave, etiqueta, modo de teclado, ejemplo */
var VITALES=[["ta","TA","text","120/80"],["fc","FC","numeric","88"],["fr","FR","numeric","16"],["temp","Temp","decimal","36.5"],["sat","SatO2","numeric","96"],["glu","Glucosa","decimal","110"]];
/* campos de la nota; el formato original es exactamente la nota de siempre */
var CAMPOS=["fecha","motivo","paciente","vitales","antecedentes","padecimiento","exploracion","resultados","diagnostico","plan"];
var ORIG=["NOTA DE INGRESO","Fecha y hora: {fecha}","Motivo de consulta: {motivo}.","Paciente: {paciente}.","Signos vitales: {vitales}.",
  "Antecedentes: {antecedentes}","Padecimiento actual: {padecimiento}","Exploración física: {exploracion}","Resultados relevantes: {resultados}",
  "Diagnóstico: {diagnostico}","Plan: {plan}","Pronóstico: ___","Elaboró: ___"].join("\n");
var CAMPOS_SESION=["q","e","r","p","s","d","v","k"];
var M={};DATOS.m.forEach(function(m){M[m.id]=m});
var HUB=null,S=null,CONF=null,EDITA="",BORRADOR={},FMT_AB=false,CARGAS={};
var CAMA_M="",MANDA_ST="";

/* ---------- utilidades ---------- */
function norm(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function dd(n){return (n<10?"0":"")+n}
/* crea elementos; el texto siempre entra como textContent. attrs: false/null/undefined no se pone; true = atributo vacío */
function el(tag,attrs,kids){
  var e=document.createElement(tag),k;
  for(k in attrs||{}){var v=attrs[k];if(v===undefined||v===null||v===false)continue;
    if(k==="cls")e.className=v;else e.setAttribute(k,v===true?"":String(v))}
  (kids||[]).forEach(function(c){if(c===null||c===undefined||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c)});
  return e;
}
function cuenta(n,uno,varios){return n+" "+(n===1?uno:varios)}
function grupoNom(g){for(var i=0;i<GRUPOS.length;i++)if(GRUPOS[i][0]===g)return GRUPOS[i][1];return ""}
function grupoDe(m){return m.g?m.g[0]:"adulto"}
function esPed(m){return grupoDe(m)==="pediatria"}
function secciones(g){var out=[];DATOS.m.forEach(function(m){if(grupoDe(m)===g&&out.indexOf(m.g[1])<0)out.push(m.g[1])});return out}
function sinPunto(s){return String(s).replace(/\.\s*$/,"")}
function etiquetaGrupo(m){return grupoDe(m)==="adulto"?null:el("span",{cls:"gd-etq"},[grupoNom(grupoDe(m))])}

/* ---------- sesión: solo sessionStorage, nunca el almacenamiento local ---------- */
function vacia(id){return {m:id,q:{},e:{},peso:"",r:{},p:{},s:{},d:{},v:{},k:{}}}
function sesion(){
  if(S)return S;
  var x=null;try{x=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
  if(!x||typeof x!=="object")x={};
  S=vacia(x.m);
  CAMPOS_SESION.forEach(function(k){if(x[k]&&typeof x[k]==="object"&&!Array.isArray(x[k]))S[k]=x[k]});
  if(typeof x.peso==="string")S.peso=x.peso;
  if(typeof x.txt==="string"){S.txt=x.txt;S.tg=typeof x.tg==="string"?x.tg:"";S.tf=typeof x.tf==="number"?x.tf:Date.now()}
  ["v","k"].forEach(function(k){Object.keys(S[k]).forEach(function(c){if(typeof S[k][c]!=="string")delete S[k][c]})});
  return S;
}
function guarda(){try{sessionStorage.setItem(CLAVE,JSON.stringify(S));return true}catch(e){return false}}
function marcas(x){
  return ["q","e","r","p","s","d","v","k"].some(function(k){return Object.keys(x[k]||{}).length>0})||x.peso.trim()!==""||x.txt!==undefined;
}
function nuevaHoja(id){S=vacia(id);guarda()}
/* grupo elegido en la pantalla de inicio; aparte de la sesión */
function grupoGuardado(){var g=null;try{g=sessionStorage.getItem(CLAVE_GRUPO)}catch(e){}return grupoNom(g)?g:"adulto"}
function fijaGrupo(g){try{sessionStorage.setItem(CLAVE_GRUPO,g)}catch(e){}}

/* ---------- Mis notas del hospital: la única llave de localStorage ---------- */
function leeMias(){
  var x=null;try{x=JSON.parse(localStorage.getItem(CLAVE_MIAS))}catch(e){}
  if(!x||typeof x!=="object")x={};
  return {m:x.m&&typeof x.m==="object"?x.m:{},f:x.f&&typeof x.f==="object"?x.f:{}};
}
function miTexto(e){return e&&typeof e.t==="string"?e.t:""}
function guardaMias(mias){try{localStorage.setItem(CLAVE_MIAS,JSON.stringify({v:1,m:mias.m,f:mias.f}));return true}catch(e){return false}}

/* ---------- cálculos (funciones puras) ---------- */
/* peso válido: adulto y gineco 30 a 250 kg; pediatría 0.5 a 80 kg. Acepta coma o punto. Fuera de rango o mal escrito, null. */
function peso(v,ped){
  var n=v,lo=ped?0.5:30,hi=ped?80:250;
  if(typeof v==="string"){v=v.trim().replace(",",".");if(!/^\d+(\.\d+)?$/.test(v))return null;n=+v}
  return typeof n==="number"&&isFinite(n)&&n>=lo&&n<=hi?n:null;
}
/* c = [min, max, tope, unidad, etiqueta opcional, dosis mínima opcional] por kg. Devuelve {min,max,tope} o null. Tope 0 = sin tope. */
function dosis(c,p,ped){
  var w=peso(p,ped);
  if(w===null||!c||c.length<4)return null;
  var a=c[0]*w,b=c[1]*w,t=c[2],tope=t>0&&(a>t||b>t);
  if(t>0){a=Math.min(a,t);b=Math.min(b,t)}
  if(c[5]>0){a=Math.max(a,c[5]);b=Math.max(b,c[5])}
  return {min:a,max:b,tope:tope};
}
/* ≥100 a entero; 10 a 100, 1 decimal; 1 a 10, 2 decimales; menos de 1, 3 decimales (0.045 no se vuelve 0.05) */
function redondea(x){var d=x>=100?0:x>=10?1:x>=1?2:3;return String(+x.toFixed(d))}
function linea(c,p,ped){
  var r=dosis(c,p,ped),w=peso(p,ped);
  if(!r)return "";
  var v=r.min===r.max?redondea(r.min)+" "+c[3]:redondea(r.min)+" a "+redondea(r.max)+" "+c[3];
  return (c[4]?c[4]+" para ":"Para ")+w+" kg: "+v+(r.tope?" (tope)":"");
}
/* lista en español: «a, b y c»; «y» cambia a «e» antes de i o hi (no hie) */
function lista(v){
  if(v.length<2)return v[0];
  var ult=v[v.length-1],y=/^(i|hi(?!e))/.test(norm(ult))?"e":"y";
  return v.slice(0,-1).join(", ")+" "+y+" "+ult;
}

/* ---------- nota ---------- */
function marcados(items,marca,valor){return items.filter(function(x,i){return marca[i]===valor})}
/* los campos de la nota: texto que entra en cada campo de la plantilla */
function campos(m,r,p,f){
  var q=r.q||{},e=r.e||{},al=r.r||{},es=r.p||{},sos=r.s||{},dr=r.d||{},v=r.v||{},k=r.k||{};
  var pd=esPed(m),w=peso(p,pd),mq=m.q||[],me=m.e||[],mr=m.r||[],mp=m.p||[],ms=m.s||[],md=m.d||[],mc=m.c||[];
  var si=marcados(mq,q,1).map(function(x){return x[1]}),no=marcados(mq,q,0).map(function(x){return x[1]});
  var ci=marcados(me,e,1).map(function(x){return x[1]}),sn=marcados(me,e,0).map(function(x){return x[1]});
  var alarmas=marcados(mr,al,1).map(function(x){return sinPunto(x[0])});
  var pedidos=mp.filter(function(x,i){return es[i]===1||es[i]===2}).map(function(x){return sinPunto(x[0])});
  var sosp=ms.filter(function(x,i){return sos[i]>0}),sospP=ms.filter(function(x,i){return sos[i]===1||sos[i]===2});
  /* cuadro lleno: ya hay resultado, se deja el espacio para escribirlo */
  var conRes=marcados(mp,es,3).map(function(x){return sinPunto(x[0])}).concat(marcados(ms,sos,3).map(function(x){return sinPunto(x[1])}));
  var indic=marcados(md,dr,1);
  var escalas=mc.filter(function(c){return k[c[0]]}).map(function(c){return sinPunto(k[c[0]])});
  /* paciente: «mujer de 54 años»; solo si se llenó algo */
  var edad=String(v.edad||"").trim(),sexo=String(v.sexo||"").trim();
  var eT=/^\d+(\.\d+)?$/.test(edad)?edad+" años":edad;
  var pac=sexo&&eT?sexo+" de "+eT:(sexo||eT);
  /* signos vitales: lo llenado sustituye al ___ */
  var vit=["TA "+(v.ta?v.ta+" mmHg":"___/___ mmHg"),"FC "+(v.fc||"___")+" lpm","FR "+(v.fr||"___")+" rpm",
    "Temp "+(v.temp||"___")+" °C","SatO2 "+(v.sat||"___")+" %","glucosa capilar "+(v.glu||"___")+" mg/dL"];
  if(w)vit.push("peso "+w+" kg");
  var pa=[m.t[0]];
  if(si.length)pa.push("Refiere "+lista(si)+".");
  if(no.length)pa.push("Niega "+lista(no)+".");
  var padecimiento=pa.join(" ");
  if(alarmas.length)padecimiento+="\nDatos de alarma: "+alarmas.join("; ")+".";
  var ex="Estado general y mental ___.";
  if(ci.length)ex+=" Con "+lista(ci)+".";
  if(sn.length)ex+=" Sin "+lista(sn)+".";
  var resultados=(conRes.length?conRes.map(function(x){return x+": ___"}).join("\n"):"___")+(escalas.length?"\nEscalas: "+escalas.join("; ")+".":"");
  var diagnostico=m.t[1]+(sosp.length?" A descartar: "+sosp.map(function(x){return sinPunto(x[0])}).join("; ")+".":"");
  var se=pedidos.concat(sospP.map(function(x){return sinPunto(x[1])}));
  var plan=m.t[2];
  if(se.length)plan+="\nSe solicita: "+se.join("; ")+".";
  if(indic.length)plan+="\nIndicaciones:\n"+indic.map(function(d){
    var c=d.c?linea(d.c,w,pd):"";
    return "- "+d.n+": "+sinPunto(d.x)+"."+(c?" ("+c.replace(/ \(tope\)$/,", con tope")+")":"");
  }).join("\n");
  return {
    fecha:dd(f.getDate())+"/"+dd(f.getMonth()+1)+"/"+f.getFullYear()+" "+dd(f.getHours())+":"+dd(f.getMinutes()),
    motivo:m.n,paciente:pac,vitales:vit.join(", "),
    antecedentes:"alergias ___; enfermedades ___; medicamentos ___; cirugías ___.",
    padecimiento:padecimiento,exploracion:ex,resultados:resultados,diagnostico:diagnostico,plan:plan
  };
}
/* sustituye los campos con función (nunca con cadena, para que $& no se interprete). Un renglón cuyos campos están todos vacíos se omite */
function aplica(plant,c){
  return plant.split("\n").filter(function(linea){
    var hay=false,algo=false;
    linea.replace(/\{(\w+)\}/g,function(t,k){if(CAMPOS.indexOf(k)>=0){hay=true;if(c[k])algo=true}return t});
    return !hay||algo;
  }).map(function(linea){
    return linea.replace(/\{(\w+)\}/g,function(t,k){return CAMPOS.indexOf(k)>=0?c[k]:t});
  }).join("\n");
}
/* nota de ingreso en texto plano (NOM-004). Lo no contestado no aparece. formato opcional: plantilla propia */
function nota(m,resp,p,fecha,formato){
  var f=fecha||new Date(),plant=typeof formato==="string"&&formato.trim()?formato:ORIG;
  return aplica(plant,campos(m,resp||{},p,f));
}
/* la fecha de la nota se fija al primer cambio (x.tf) para que la comparación sea directa */
function fechaNota(x){return x.tf?new Date(x.tf):new Date()}

/* ---------- pantallas ---------- */
function pinta(C,nodos){
  C.el.textContent="";nodos.forEach(function(n){if(n)C.el.appendChild(n)});
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var h=C.el.querySelector("h1");if(h)h.focus({preventScroll:true});
}
/* ---------- pendientes del equipo (tools-guardia/equipo) ---------- */
/* solo con red: el servidor no se alcanza desde la app de Mac ni desde el artefacto */
function puedeRed(){
  var h=String(location.hostname||"");
  return location.protocol!=="app:"&&(/(^|\.)github\.io$/.test(h)||h==="localhost"||h==="127.0.0.1");
}
function urlEq(){
  return typeof window.__GUARDIA_EQUIPO_URL==="string"&&window.__GUARDIA_EQUIPO_URL?window.__GUARDIA_EQUIPO_URL:"https://guardia-equipo.vercel.app";
}
function resumenEq(){return window.GuardiaEquipo&&GuardiaEquipo.resumen?GuardiaEquipo.resumen():null}
/* monta la pantalla de pendientes dentro del hub; quita() al salir (ver quitaEq) */
function equipo(C,tab){
  quitaEq(C);
  C.v="equipo";C.m=null;C.pend=null;C.tab=null;C.pos="equipo"+(tab?"~"+tab:"");
  EDITA="";BORRADOR={};
  C.el.textContent="";
  var caja=el("div",{cls:"gd-eqv"});
  C.el.appendChild(caja);
  var sc=C.el.parentNode;if(sc)sc.scrollTop=0;
  if(!window.GuardiaEquipo){caja.appendChild(el("p",{cls:"gd-no",role:"status"},["No se pudo abrir la lista del equipo."]));return}
  C.eq=GuardiaEquipo.monta(caja,{
    url:urlEq(),app:true,puedeRed:puedeRed(),
    ir:function(t){C.pos="equipo~"+t;try{history.replaceState(null,"","#guardia~"+C.pos)}catch(e){}},
    salir:function(){C.ir("")},
    abreMotivo:function(id){C.ir(id+"~alarma")},
    nombreMotivo:function(id){return M[id]?M[id].n:null}
  });
  C.eq.ruta(tab||"pendientes");
}
function quitaEq(C){
  if(C&&C.eq){var q=C.eq;C.eq=null;try{q.quita()}catch(e){}}
}
/* recorta a un máximo de caracteres sin partir una palabra */
function recorta(s,max){
  s=String(s==null?"":s).trim();
  if(s.length<=max)return s;
  var c=s.slice(0,max),i=c.lastIndexOf(" ");
  return (i>0?c.slice(0,i):c).replace(/[\s,;:.]+$/,"");
}
function inicio(C){
  var x=sesion(),g=grupoGuardado(),r=resumenEq();
  C.v="inicio";C.m=null;C.pend=null;C.pos="";EDITA="";BORRADOR={};
  var nodos=[el("h1",{cls:"gd-h1",tabindex:"-1"},["Modo guardia"]),el("p",{cls:"gd-sub"},["Elige el motivo de consulta."])];
  if(x.m&&M[x.m]&&marcas(x))nodos.push(el("button",{type:"button",cls:"gd-b p gd-w","data-gd-a":"ir","data-gd-x":x.m},["Seguir con: "+M[x.m].n]));
  nodos.push(el("button",{type:"button",cls:"gd-eqc","data-gd-a":"ir","data-gd-x":"equipo"},[
    el("span",{cls:"gd-eqc-t"},["Pendientes del equipo"]),
    el("span",{cls:"gd-eqc-s"},[r?cuenta(r.pend,"pendiente","pendientes")+" · "+cuenta(r.mios,"mío","míos")+" · "+cuenta(r.urg,"urgente","urgentes"):"Una lista para toda tu guardia"])]));
  nodos.push(el("div",{cls:"gd-gr",role:"group","aria-label":"Grupo de pacientes"},GRUPOS.map(function(p){
    var on=p[0]===g;
    return el("button",{type:"button",cls:"gd-gb"+(on?" on":""),"aria-pressed":on?"true":"false","data-gd-a":"grupo","data-gd-x":p[0]},[p[1]]);
  })));
  nodos.push(el("label",{cls:"gd-lbl","for":"gdBusca"},["Buscar motivo"]),
    el("input",{id:"gdBusca",cls:"gd-busca",type:"search",autocomplete:"off",autocapitalize:"none",spellcheck:"false",enterkeyhint:"search"}),
    el("p",{id:"gdNo",cls:"gd-no",role:"status"}),
    el("div",{id:"gdRej",cls:"gd-rej-w"}),
    el("p",{cls:"gd-av"},[AVISO]));
  pinta(C,nodos);
  rejilla("");
}
function botonMotivo(m,etiqueta){
  return el("button",{type:"button",cls:"gd-m","data-gd-a":"ir","data-gd-x":m.id},[
    el("span",{cls:"gd-mn"},[m.n]),etiqueta&&grupoDe(m)!=="adulto"?el("span",{cls:"gd-etq"},[grupoNom(grupoDe(m))]):null]);
}
/* sin búsqueda: los motivos del grupo, bajo el encabezado de su sección. Con búsqueda: una sola lista de todos los grupos */
function rejilla(q){
  var caja=document.getElementById("gdRej"),msg=document.getElementById("gdNo");
  if(!caja||!msg)return;
  var t=norm(q).split(/\s+/).filter(Boolean),nodos=[],v=[];
  caja.textContent="";
  if(t.length){
    v=DATOS.m.filter(function(m){var s=norm(m.n+" "+m.b);return t.every(function(w){return s.indexOf(w)>=0})});
    nodos=[el("div",{cls:"gd-rej"},v.map(function(m){return botonMotivo(m,true)}))];
    msg.textContent=v.length?"":"No hay motivos con «"+String(q).trim()+"». Prueba con otra palabra, por ejemplo «dolor» o «abdomen».";
  }else{
    var g=grupoGuardado();
    secciones(g).forEach(function(s){
      nodos.push(el("h2",{cls:"gd-sec"},[s]));
      nodos.push(el("div",{cls:"gd-rej"},DATOS.m.filter(function(m){return grupoDe(m)===g&&m.g[1]===s}).map(function(m){return botonMotivo(m,false)})));
    });
    msg.textContent=nodos.length?"":"Todavía no hay motivos en este grupo.";
  }
  nodos.forEach(function(n){caja.appendChild(n)});
}
function motivo(C,m,tab){
  var x=sesion(),pend=null;
  if(x.m!==m.id){if(x.m&&M[x.m]&&marcas(x))pend=M[x.m];else nuevaHoja(m.id)}
  if(!C.m||C.m.id!==m.id){EDITA="";BORRADOR={};MANDA_ST=""}
  C.v="motivo";C.m=m;C.tab=tab;C.pend=pend;C.pos=m.id+"~"+tab;
  var tabs=el("div",{cls:"gd-tabs",role:"tablist","aria-label":"Secciones del motivo"},PESTANAS.map(function(p){
    var on=p[0]===tab;
    return el("button",{type:"button",role:"tab",id:"gdT-"+p[0],cls:"gd-tab"+(on?" on":""),"aria-selected":on?"true":"false",
      tabindex:on?"0":"-1","aria-controls":"gdP","data-gd-a":"tab","data-gd-x":p[0]},[p[1]]);
  }));
  C.pan=el("div",{id:"gdP",cls:"gd-pan",role:"tabpanel","aria-labelledby":"gdT-"+tab});
  var ban=null;
  if(pend)ban=el("div",{cls:"gd-ban",role:"status"},[el("p",{},["Tienes una nota de "+pend.n+" sin terminar."]),
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"ir","data-gd-x":pend.id},["Seguir"]),
      el("button",{type:"button",cls:"gd-b","data-gd-a":"cero","data-gd-x":m.id},["Empezar de cero"])])]);
  pinta(C,[el("h1",{cls:"gd-h1",tabindex:"-1"},[m.n,etiquetaGrupo(m)]),ban,el("p",{id:"gdCarga",cls:"gd-no",role:"status"}),tabs,C.pan,fuentes(m)]);
  pintaPanel(C);
}
function pintaPanel(C){
  var x=sesion(),P={alarma:alarmas,preguntar:preguntas,pedir:pedir,dosis:dosisPanel,nota:notaPanel};
  C.pan.textContent="";
  P[C.tab](C.m,x,C.pend).forEach(function(n){if(n)C.pan.appendChild(n)});
}
/* botón de marca: verde lleno cuando está puesta; tocarlo otra vez la quita */
function tg(blk,i,v,on,txtOn,txtOff,dis){
  return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false",disabled:!!dis,
    "data-gd-a":"mk","data-gd-x":blk,"data-gd-i":i,"data-gd-v":v},[on?txtOn:txtOff]);
}
/* estudios: el cuadro de pendientes. Pedido, vacío; ya se mandó, mitad en diagonal; con resultado, lleno. Cada toque avanza */
var CUADRO=["Pedido","Falta resultado","Con resultado"];
function trio(blk,i,v,q,dis){
  if(!v)return tg(blk,i,1,false,"Pedido","Pedir",dis);
  return el("div",{cls:"gd-tri"},[
    el("button",{type:"button",cls:"gd-tg gd-trb",disabled:!!dis,"aria-label":CUADRO[v-1]+": "+q,"data-gd-a":"cua","data-gd-x":blk,"data-gd-i":i,"data-gd-v":1},[
      el("span",{cls:"gd-cua gd-c"+(v-1),"aria-hidden":"true"}),CUADRO[v-1]]),
    el("button",{type:"button",cls:"gd-b gd-trq",disabled:!!dis,"aria-label":"Quitar: "+q,"data-gd-a":"mk","data-gd-x":blk,"data-gd-i":i,"data-gd-v":v},["Quitar"])]);
}
function alarmas(m,x,pend){
  var k=[el("h2",{cls:"gd-sec"},["Señales de alarma"]),
    el("ul",{cls:"gd-al"},m.r.map(function(r,i){
      return el("li",{},[el("strong",{},[r[0]]),el("p",{},[r[1]]),tg("r",i,1,x.r[i]===1,"Presente","Presente",pend)]);
    }))];
  if(m.a.length)k.push(el("h2",{cls:"gd-sec"},["Algoritmos"]),
    el("ul",{cls:"gd-ln"},m.a.map(function(a){
      return el("li",{},[el("button",{type:"button",cls:"gd-ln-b","data-gd-a":"algo","data-gd-x":a[0]},[a[1],el("small",{},["Mapa completo"])])]);
    })));
  return k;
}
function campoVital(k,txt,modo,ej,v,dis){
  var id="gdV-"+k,inp=el("input",{id:id,cls:"gd-vi",type:"text",inputmode:modo,autocomplete:"off",enterkeyhint:"next",
    maxlength:k==="edad"?"30":"12",placeholder:ej,disabled:!!dis,"data-gd-vit":k});
  inp.value=v[k]||"";
  return el("div",{cls:"gd-vc"},[el("label",{cls:"gd-vl","for":id},[txt]),inp]);
}
function sexoBoton(val,txt,v,dis){
  var on=v.sexo===val;
  return el("button",{type:"button",cls:"gd-tg"+(on?" on":""),"aria-pressed":on?"true":"false",disabled:!!dis,
    "data-gd-a":"sexo","data-gd-x":val},[txt]);
}
function vitales(x,pend){
  var v=x.v;
  return [el("h2",{cls:"gd-sec"},["Signos vitales"]),
    el("div",{cls:"gd-vit"},[
      campoVital("edad","Edad","text",false,v,pend),
      el("div",{cls:"gd-vc"},[el("span",{cls:"gd-vl",id:"gdSexoTt"},["Sexo"]),
        el("div",{cls:"gd-sx",role:"group","aria-labelledby":"gdSexoTt"},[sexoBoton("mujer","Mujer",v,pend),sexoBoton("hombre","Hombre",v,pend)])]),
      campoVital("ta","TA","text","120/80",v,pend),
      campoVital("fc","FC","numeric","88",v,pend),
      campoVital("fr","FR","numeric","16",v,pend),
      campoVital("temp","Temp","decimal","36.5",v,pend),
      campoVital("sat","SatO2","numeric","96",v,pend),
      campoVital("glu","Glucosa","decimal","110",v,pend)])];
}
function preguntas(m,x,pend){
  var out=vitales(x,pend),bl=[["q","Interrogatorio",m.q,x.q],["e","Exploración",m.e,x.e]];
  bl.forEach(function(b){
    out.push(el("div",{cls:"gd-cab"},[el("h2",{cls:"gd-sec"},[b[1]]),el("span",{cls:"gd-cnt"},[Object.keys(b[3]).length+" de "+b[2].length])]));
    b[2].forEach(function(it,i){
      var v=b[3][i];
      out.push(el("div",{cls:"gd-row"},[el("p",{cls:"gd-rt"},[it[0]]),
        el("div",{cls:"gd-yn",role:"group","aria-label":it[0]},[
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===1?"true":"false",disabled:!!pend,"data-gd-a":"mk","data-gd-x":b[0],"data-gd-i":i,"data-gd-v":1},["Sí"]),
          el("button",{type:"button",cls:"gd-yb","aria-pressed":v===0?"true":"false",disabled:!!pend,"data-gd-a":"mk","data-gd-x":b[0],"data-gd-i":i,"data-gd-v":0},["No"])])]));
    });
  });
  return out;
}
function calcFila(c,x,pend){
  var t=x.k[c[0]],k=[el("button",{type:"button",cls:"gd-b gd-calc-b","data-gd-a":"calc","data-gd-x":c[0],disabled:!!pend},[c[1]])];
  if(t)k.push(el("p",{cls:"gd-calc-t"},[t]),el("button",{type:"button",cls:"gd-b","data-gd-a":"quita","data-gd-x":c[0],disabled:!!pend},["Quitar"]));
  return el("li",{cls:"gd-calc"+(t?" on":"")},k);
}
/* lo marcado en Pedir y Dosis que se puede mandar a pendientes. Estudios: su nombre; «según sospecha»: el texto de los estudios; fármacos: sin la dosis */
function marcadosPara(m,x){
  var out=[];
  (m.p||[]).forEach(function(p,i){if(x.p[i]===1||x.p[i]===2)out.push({q:sinPunto(p[0]),m:m.id,s:x.p[i]-1})});
  (m.s||[]).forEach(function(s,i){if(x.s[i]===1||x.s[i]===2)out.push({q:sinPunto(s[1]),m:m.id,s:x.s[i]-1})});
  (m.d||[]).forEach(function(d,i){if(x.d[i]===1)out.push({q:"Aplicar: "+sinPunto(d.n),m:m.id})});
  return out;
}
/* la cama y el último mensaje viven solo en memoria (no en sessionStorage) */
function mandarSeccion(m,x,pend){
  if(pend)return null;
  var lista=marcadosPara(m,x);
  if(!lista.length)return null;
  var k=[el("h2",{cls:"gd-sec"},["Mandar a pendientes"])];
  if(!puedeRed()||!resumenEq()){
    k.push(el("p",{cls:"gd-nota"},["Para mandarlos, primero comparte la lista con tu equipo."]),
      el("button",{type:"button",cls:"gd-b p","data-gd-a":"ir","data-gd-x":"equipo"},["Compartir pendientes con mi equipo"]));
    return el("section",{cls:"gd-mand"},k);
  }
  var inp=el("input",{id:"gdMandaCama",cls:"gd-busca",type:"text",maxlength:"14",autocomplete:"off",spellcheck:"false"});
  inp.value=CAMA_M;
  k.push(el("label",{cls:"gd-lbl","for":"gdMandaCama"},["Cama"]),inp,
    el("button",{type:"button",cls:"gd-b p gd-w","data-gd-a":"mandar"},["Mandar "+lista.length+" a pendientes"]),
    el("p",{id:"gdMandaSt",cls:"gd-no",role:"status"},[MANDA_ST]));
  return el("section",{cls:"gd-mand"},k);
}
function mandarAccion(C){
  if(C.pend||!C.m)return;
  var inp=C.el.querySelector("#gdMandaCama");
  CAMA_M=String(inp?inp.value:CAMA_M).trim().slice(0,14);
  var lista=marcadosPara(C.m,sesion()).map(function(it){return {q:recorta(it.q,160),m:it.m,s:it.s||0}});
  var ok=null;
  try{ok=lista.length?GuardiaEquipo.mandar({url:urlEq()},lista,CAMA_M):null}catch(e){ok=null}
  var donde=CAMA_M?" a la cama "+CAMA_M:"";
  MANDA_ST=ok?(ok.n===0?(ok.av?"Ya estaban en la lista. Se marcó lo que ya se mandó.":"Ya estaban en la lista."):(ok.n===1?"1 pendiente enviado":ok.n+" pendientes enviados")+donde+"."):
    "No se pudo mandar. Comparte primero la lista con tu equipo.";
  repinta(C,'[data-gd-a="mandar"]');
}
function pedir(m,x,pend){
  var out=[];
  if(m.c.length)out.push(el("h2",{cls:"gd-sec"},["Escalas y cálculos"]),el("ul",{cls:"gd-calcs"},m.c.map(function(c){return calcFila(c,x,pend)})));
  out.push(el("h2",{cls:"gd-sec"},["A todos"]),
    el("ul",{cls:"gd-pl"},m.p.map(function(p,i){return el("li",{},[el("strong",{},[p[0]]),el("p",{},[p[1]]),trio("p",i,x.p[i],p[0],pend)])})),
    el("h2",{cls:"gd-sec"},["Según sospecha"]),
    el("ul",{cls:"gd-pl"},m.s.map(function(s,i){return el("li",{},[el("strong",{},[s[0]]),el("p",{},[s[1]]),trio("s",i,x.s[i],s[0],pend)])})));
  var ms=mandarSeccion(m,x,pend);if(ms)out.push(ms);
  return out;
}
function tarjeta(d,i,v,pd,x,pend){
  var k=[el("h3",{cls:"gd-dn"},[d.n]),el("p",{cls:"gd-dp"},["Para: "+d.p]),el("p",{cls:"gd-dx"},[d.x])];
  if(v&&d.c)k.push(el("p",{cls:"gd-cl"},[linea(d.c,v,pd)]));
  if(d.w){var ic=el("span",{cls:"gd-ic"});ic.setAttribute("aria-hidden","true");ic.innerHTML=ICO_AVISO;
    k.push(el("p",{cls:"gd-cu"},[ic,el("span",{},[d.w])]))}
  k.push(tg("d",i,1,x.d[i]===1,"Indicado","Indicar",pend));
  return el("article",{cls:"gd-dr"},k);
}
/* raw es el texto del campo de peso; con raw vacío no hay cálculo ni aviso */
function dosisSal(m,raw,msg,out,x,pend){
  var pd=esPed(m),v=peso(raw,pd),txt=String(raw||"").trim();
  msg.textContent=txt&&!v?"El peso debe estar entre "+(pd?"0.5 y 80":"30 y 250")+" kg. No se calcula la dosis.":"";
  out.textContent="";
  m.d.forEach(function(d,i){out.appendChild(tarjeta(d,i,v,pd,x,pend))});
}
/* «Lo de tu hospital»: dosis, claves o contactos del hospital; se guarda aparte del paciente */
function hospital(m){
  var mias=leeMias(),t=miTexto(mias.m[m.id]);
  if(EDITA==="hosp"){
    var ta=el("textarea",{id:"gdHosp",cls:"gd-ta gd-ta2",rows:"8",maxlength:"2000",spellcheck:"false","aria-labelledby":"gdHospTt"});
    ta.value=BORRADOR.hosp!==undefined?BORRADOR.hosp:t;
    return el("section",{cls:"gd-hosp"},[el("h2",{id:"gdHospTt",cls:"gd-sec"},["Lo de tu hospital"]),
      el("p",{cls:"gd-nota"},["Dosis, claves o contactos de tu hospital. No escribas datos de pacientes."]),ta,
      el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"hosp","data-gd-x":"guardar"},["Guardar"]),
        el("button",{type:"button",cls:"gd-b","data-gd-a":"hosp","data-gd-x":"cancelar"},["Cancelar"])]),
      el("p",{id:"gdHospSt",cls:"gd-no",role:"status"})]);
  }
  if(!t)return el("button",{type:"button",cls:"gd-b gd-hosp-add","data-gd-a":"hosp","data-gd-x":"editar"},["Agregar lo de mi hospital"]);
  return el("section",{cls:"gd-hosp"},[el("h2",{id:"gdHospTt",cls:"gd-sec"},["Lo de tu hospital"]),
    el("p",{cls:"gd-hosp-t"},[t]),
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b","data-gd-a":"hosp","data-gd-x":"editar"},["Editar"])])]);
}
function dosisPanel(m,x,pend){
  var pd=esPed(m);
  var inp=el("input",{id:"gdPeso",cls:"gd-peso",type:"text",inputmode:"decimal",autocomplete:"off",placeholder:pd?"Ej. 12":"Ej. 62",disabled:!!pend});
  inp.value=pend?"":x.peso;
  var msg=el("p",{id:"gdPesoMsg",cls:"gd-no",role:"status"}),out=el("div",{id:"gdDos"});
  dosisSal(m,pend?"":x.peso,msg,out,x,pend);
  return [hospital(m),
    el("p",{cls:"gd-nota"},["Dosis de la fuente citada. Confirma cada una con tu residente o médico adscrito."]),
    el("label",{cls:"gd-lbl","for":"gdPeso"},[pd?"Peso en kg":"Peso en kg (opcional)"]),
    pd?el("p",{cls:"gd-nota"},["Pésalo: en niños casi toda dosis va por kilo"]):null,
    inp,msg,out,mandarSeccion(m,x,pend)];
}
/* formato propio de la nota: solo se muestra una vez con la plantilla original si no hay una guardada */
function fmtBox(){
  var mias=leeMias(),t=BORRADOR.fmt!==undefined?BORRADOR.fmt:(miTexto(mias.f)||ORIG);
  var ta=el("textarea",{id:"gdFmt",cls:"gd-ta",rows:"12",maxlength:"3000",spellcheck:"false","aria-labelledby":"gdFmtTt"});
  ta.value=t;
  return el("details",{id:"gdFmtBox",cls:"gd-de",open:FMT_AB},[
    el("summary",{id:"gdFmtTt"},["Mi formato de nota"]),
    el("p",{cls:"gd-nota"},["Campos: {fecha} {motivo} {paciente} {vitales} {antecedentes} {padecimiento} {exploracion} {resultados} {diagnostico} {plan}. Un renglón cuyos campos están vacíos se omite."]),
    ta,
    el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"fmt","data-gd-x":"guardar"},["Guardar formato"]),
      el("button",{type:"button",cls:"gd-b","data-gd-a":"fmt","data-gd-x":"original"},["Volver al original"])]),
    el("p",{id:"gdFmtSt",cls:"gd-no",role:"status"})]);
}
function notaPanel(m,x,pend){
  if(pend)return [el("p",{cls:"gd-nota"},["Esta hoja es de "+pend.n+". Termínala o empieza de cero para escribir la de este motivo."])];
  var gen=nota(m,x,x.peso,fechaNota(x),miTexto(leeMias().f)),ed=x.txt!==undefined;
  var ta=el("textarea",{id:"gdNota",cls:"gd-ta",rows:"18",spellcheck:"false"});
  ta.value=ed?x.txt:gen;
  var k=[el("p",{cls:"gd-nota"},["No escribas nombre ni expediente aquí: agrégalos en el sistema del hospital."]),
    el("label",{cls:"gd-lbl","for":"gdNota"},["Nota de ingreso"]),ta];
  if(Object.keys(x.d).length)k.push(el("p",{cls:"gd-av"},["Revisa dosis, vía y alergias antes de firmar."]));
  if(ed&&x.tg!==gen)k.push(el("p",{cls:"gd-no"},["Cambiaste tus respuestas y tu texto no se modificó."]),
    el("button",{type:"button",cls:"gd-b w","data-gd-a":"rehacer"},["Rehacer con mis respuestas"]));
  k.push(el("div",{cls:"gd-acc"},[el("button",{type:"button",cls:"gd-b p","data-gd-a":"copia"},["Copiar nota"]),
    el("button",{type:"button",cls:"gd-b","data-gd-a":"nuevo"},["Paciente nuevo"])]));
  k.push(el("p",{id:"gdSt",cls:"gd-no",role:"status"}));
  k.push(fmtBox());
  return k;
}
function fuentes(m){
  return el("details",{cls:"gd-de"},[el("summary",{},["Fuentes"]),
    el("ul",{cls:"gd-fu"},m.f.map(function(k){var q=DATOS.f[k];
      return el("li",{},[el("a",{href:q[1],target:"_blank",rel:"noopener noreferrer"},[q[0]])])}))]);
}

/* ---------- acciones ---------- */
function cambiaTab(C,t){
  if(C.tab===t)return;
  C.tab=t;C.pos=C.m.id+"~"+t;
  try{history.replaceState(null,"","#guardia~"+C.pos)}catch(e){}
  C.el.querySelectorAll("[role=tab]").forEach(function(b){var on=b.getAttribute("data-gd-x")===t;
    b.className="gd-tab"+(on?" on":"");b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1});
  C.pan.setAttribute("aria-labelledby","gdT-"+t);
  pintaPanel(C);
  var s=C.el.parentNode;if(s)s.scrollTop=0;
  var b=C.el.querySelector('[data-gd-a="tab"][data-gd-x="'+t+'"]');if(b)b.focus({preventScroll:true});
}
/* tocar el mismo botón otra vez quita la marca; se conservan foco y posición */
function marca(C,blk,i,v){
  var x=sesion(),o=x[blk];
  if(!o)return;
  if(o[i]===v)delete o[i];else o[i]=v;
  guarda();
  var fila='[data-gd-x="'+blk+'"][data-gd-i="'+i+'"]';
  repinta(C,(blk==="p"||blk==="s")?'[data-gd-a]'+fila:'[data-gd-a="mk"]'+fila+'[data-gd-v="'+v+'"]');
}
function avanza(C,blk,i){
  var o=sesion()[blk];
  if(!o||!o[i])return;
  o[i]=o[i]%3+1;guarda();
  repinta(C,'[data-gd-a="cua"][data-gd-x="'+blk+'"][data-gd-i="'+i+'"]');
}
function repinta(C,selFoco){
  var sc=C.el.parentNode,y=sc?sc.scrollTop:0;
  pintaPanel(C);
  if(sc)sc.scrollTop=y;
  var b=selFoco?C.pan.querySelector(selFoco):null;
  if(b)b.focus({preventScroll:true});
}
function sexo(C,val){
  var x=sesion();
  if(x.v.sexo===val)delete x.v.sexo;else x.v.sexo=val;
  guarda();
  repinta(C,'[data-gd-a="sexo"][data-gd-x="'+val+'"]');
}
function cambiaGrupo(C,g){
  fijaGrupo(g);
  C.el.querySelectorAll("[data-gd-a=grupo]").forEach(function(b){var on=b.getAttribute("data-gd-x")===g;
    b.className="gd-gb"+(on?" on":"");b.setAttribute("aria-pressed",on?"true":"false")});
  var c=document.getElementById("gdBusca");rejilla(c?c.value:"");
}
/* carga de calculadoras y algoritmos: un solo <script> por archivo; si falla, aviso y botón para reintentar */
function cargaY(src,global,C,llamar){
  if(window[global]){llamar();return}
  if(CARGAS[src]){CARGAS[src].push(llamar);return}
  var cola=CARGAS[src]=[llamar],s=document.createElement("script");
  function falla(){
    var st=C.el.querySelector("#gdCarga");
    C.reint=function(){cola.forEach(function(f){cargaY(src,global,C,f)})};
    if(st){st.textContent="No se pudo abrir. Revisa tu conexión.";st.appendChild(el("button",{type:"button",cls:"gd-b","data-gd-a":"reint"},["Reintentar"]))}
  }
  s.src=src;
  s.onload=function(){delete CARGAS[src];if(window[global])cola.forEach(function(f){f()});else falla()};
  s.onerror=function(){delete CARGAS[src];if(s.parentNode)s.parentNode.removeChild(s);falla()};
  document.body.appendChild(s);
}
function abreCalc(C,id){
  var mid=C.m.id;
  cargaY("calculadoras.js","Calc",C,function(){
    window.Calc.modal(id,{usar:function(texto){
      var x=sesion();
      if(x.m!==mid)return;
      x.k[id]=String(texto).slice(0,300);
      guarda();
      if(C.m&&C.m.id===mid&&C.tab==="pedir")pintaPanel(C);
    }});
  });
}
function abreAlgo(C,id){
  cargaY("algoritmos.js","Algo",C,function(){window.Algo.modal(id,"mapa")});
}
function quitaCalc(C,id){
  var x=sesion();delete x.k[id];guarda();pintaPanel(C);
}
function reintenta(C){
  var st=C.el.querySelector("#gdCarga");if(st)st.textContent="";
  var f=C.reint;C.reint=null;if(f)f();
}
function hospAccion(C,x){
  var mias=leeMias(),id=C.m.id;
  if(x==="editar"){EDITA="hosp";pintaPanel(C);var ta=C.pan.querySelector("#gdHosp");if(ta)ta.focus();return}
  if(x==="cancelar"){EDITA="";delete BORRADOR.hosp;pintaPanel(C);return}
  var ta2=C.pan.querySelector("#gdHosp"),st=C.pan.querySelector("#gdHospSt");
  var t=ta2?ta2.value.trim().slice(0,2000):"";
  mias.m[id]={t:t,u:Date.now()};
  if(guardaMias(mias)){EDITA="";delete BORRADOR.hosp;pintaPanel(C)}
  else if(st)st.textContent="No se pudo guardar en este aparato.";
}
function fmtAccion(C,x){
  var mias=leeMias(),orig=x!=="guardar",ta=C.pan.querySelector("#gdFmt"),st=C.pan.querySelector("#gdFmtSt");
  var t=orig||!ta?"":ta.value.trim().slice(0,3000);
  mias.f={t:t===ORIG.trim()?"":t,u:Date.now()};
  if(!guardaMias(mias)){if(st)st.textContent="No se pudo guardar en este aparato.";return}
  EDITA="";delete BORRADOR.fmt;FMT_AB=true;pintaPanel(C);
  var s2=C.pan.querySelector("#gdFmtSt");
  if(s2)s2.textContent=orig?"Formato original restaurado.":"Formato guardado.";
}
function copia(C){
  var ta=C.el.querySelector("#gdNota"),st=C.el.querySelector("#gdSt");
  if(!ta||!st)return;
  function manual(){ta.focus();ta.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}
    st.textContent=ok?"Nota copiada.":"No se pudo copiar. Selecciona el texto y cópialo a mano."}
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ta.value).then(function(){st.textContent="Nota copiada."},manual);
  else manual();
}
/* «Paciente nuevo» pide una segunda pulsación en el mismo botón */
function nueva(C,b){
  if(CONF!==b){CONF=b;b.textContent="Toca otra vez para borrar";
    setTimeout(function(){if(CONF===b){CONF=null;b.textContent="Paciente nuevo"}},5000);return}
  CONF=null;nuevaHoja(C.m.id);pintaPanel(C);
  var st=C.el.querySelector("#gdSt");if(st)st.textContent="Hoja nueva. Lo anterior se borró.";
}
function rehacer(C){var x=sesion();delete x.txt;delete x.tg;delete x.tf;guarda();pintaPanel(C)}
function atras(C){if(C.v==="motivo"||C.v==="equipo")C.ir("");else C.salir()}

/* ---------- navegación ---------- */
function muestra(C,r){
  var p=r.split("~"),m=M[p[0]];
  C.pos=r;
  if(p[0]==="equipo"){
    document.title="Pendientes del equipo · Modo guardia";
    if(C.eq)C.eq.ruta(p[1]||"pendientes");else equipo(C,p[1]);
    return;
  }
  quitaEq(C);
  if(!m){inicio(C);return}
  motivo(C,m,PESTANAS.some(function(t){return t[0]===p[1]})?p[1]:"alarma");
}
function escucha(C,caja){
  caja.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("button"):null;
    if(!b||!caja.contains(b))return;
    var d=b.dataset,a=d.gdA,x=d.gdX;
    if(a==="ir"){if(x===C.pos)muestra(C,x);else C.ir(x)}
    else if(a==="tab")cambiaTab(C,x);
    else if(a==="cua")avanza(C,x,+d.gdI);
    else if(a==="mk")marca(C,x,+d.gdI,+d.gdV);
    else if(a==="grupo")cambiaGrupo(C,x);
    else if(a==="cero"){nuevaHoja(x);motivo(C,M[x],C.tab)}
    else if(a==="copia")copia(C);
    else if(a==="nuevo")nueva(C,b);
    else if(a==="rehacer")rehacer(C);
    else if(a==="sexo")sexo(C,x);
    else if(a==="calc")abreCalc(C,x);
    else if(a==="quita")quitaCalc(C,x);
    else if(a==="algo")abreAlgo(C,x);
    else if(a==="hosp")hospAccion(C,x);
    else if(a==="fmt")fmtAccion(C,x);
    else if(a==="reint")reintenta(C);
    else if(a==="mandar")mandarAccion(C);
  });
  caja.addEventListener("toggle",function(e){if(e.target&&e.target.id==="gdFmtBox")FMT_AB=e.target.open},true);
  caja.addEventListener("keydown",function(e){
    var t=e.target;if(!t||t.getAttribute("role")!=="tab")return;
    var n=PESTANAS.map(function(p){return p[0]}).indexOf(t.getAttribute("data-gd-x")),k=e.key;
    if(k==="ArrowRight")n=(n+1)%PESTANAS.length;
    else if(k==="ArrowLeft")n=(n+PESTANAS.length-1)%PESTANAS.length;
    else if(k==="Home")n=0;
    else if(k==="End")n=PESTANAS.length-1;
    else return;
    e.preventDefault();cambiaTab(C,PESTANAS[n][0]);
  });
  caja.addEventListener("input",function(e){
    var t=e.target;
    if(t.id==="gdBusca")rejilla(t.value);
    else if(t.id==="gdPeso"&&C.m){var x=sesion();x.peso=t.value;guarda();
      dosisSal(C.m,t.value,C.el.querySelector("#gdPesoMsg"),C.el.querySelector("#gdDos"),x,C.pend)}
    else if(t.id==="gdNota"&&C.m){var y=sesion();
      if(y.txt===undefined){y.tf=Date.now();y.tg=nota(C.m,y,y.peso,new Date(y.tf),miTexto(leeMias().f))}
      y.txt=t.value;guarda()}
    else if(t.id==="gdHosp"){BORRADOR.hosp=t.value;EDITA="hosp"}
    else if(t.id==="gdFmt"){BORRADOR.fmt=t.value;EDITA="fmt"}
    else if(t.id==="gdMandaCama")CAMA_M=t.value.slice(0,14)
    else if(t.hasAttribute&&t.hasAttribute("data-gd-vit")&&C.m){var z=sesion(),val=t.value.trim(),k=t.getAttribute("data-gd-vit");
      if(val)z.v[k]=val;else delete z.v[k];guarda()}
  });
}

/* ---------- en el hub ---------- */
function montaHub(){
  if(!document.getElementById("grBtn"))return null;
  document.body.insertAdjacentHTML("beforeend",'<div class="cal" id="guardia" hidden role="dialog" aria-modal="true" aria-labelledby="gdTtl"><div class="vbar gut"><a class="vbtn" href="#" id="gdBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Volver</span></a><div class="ttl" id="gdTtl">'+ICO+'Modo guardia</div></div><div class="cal-body gut gd"><div class="gd-in" id="gdIn"></div></div></div>');
  var caja=document.getElementById("guardia");
  var C={el:document.getElementById("gdIn"),caja:caja,hub:true,
    ir:function(r){location.hash="guardia"+(r?"~"+r:"")},
    salir:function(){location.hash=""}};
  escucha(C,caja);
  document.getElementById("gdBack").addEventListener("click",function(e){e.preventDefault();atras(C)});
  return C;
}
function ruta(){
  if(!HUB)return;
  var h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
  if(!/^guardia(~|$)/.test(h)){
    if(!HUB.caja.hidden){quitaEq(HUB);HUB.caja.hidden=true;document.documentElement.style.overflow="";document.title=TITULO;
      if(HUB.prev&&HUB.prev.focus)HUB.prev.focus({preventScroll:true})}
    return}
  if(HUB.caja.hidden){HUB.prev=document.activeElement;HUB.caja.hidden=false;document.documentElement.style.overflow="hidden"}
  var r=h.slice(8),m=M[r.split("~")[0]];
  document.title=(m?m.n+" · ":"")+"Modo guardia · "+TITULO;
  muestra(HUB,r);
}
/* Escape: si hay una calculadora o un algoritmo encima, se cierra solo esa ventana */
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape"||e.defaultPrevented)return;
  if(document.querySelector(".mc-ov:not([hidden]),.al-ov:not([hidden])"))return;
  if(HUB&&!HUB.caja.hidden){e.preventDefault();atras(HUB)}
});
addEventListener("hashchange",ruta);
/* Mis notas del hospital: si cambian en otra pestaña, se repinta solo si no se está editando */
addEventListener("storage",function(e){
  if(e.key!==CLAVE_MIAS||!HUB||HUB.caja.hidden||EDITA!=="")return;
  if(HUB.v==="motivo"&&HUB.m)pintaPanel(HUB);
});
window.Guardia={datos:DATOS,dosis:dosis,nota:nota,peso:peso,linea:linea,redondea:redondea,original:ORIG};
function arranca(){
  var s=document.createElement("style");s.id="gdCss";s.textContent=CSS;document.head.appendChild(s);
  HUB=montaHub();ruta();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arranca);else arranca();
})();
