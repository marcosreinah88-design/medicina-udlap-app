/* Casos clínicos ENARM · MIR · USMLE (casos.js). Prefijo de clase cx-.
   Datos: indice.json al abrir la página; <especialidad>.json solo al elegir una especialidad (o al simular).
   Avance: localStorage "carrera-banco-casos" (r = respuestas por pregunta, s = últimos 30 simulacros).
   Plan de hoy: localStorage "carrera-plan-casos".
   Simulacro a medias: localStorage "carrera-banco-casos-sim" (antes sessionStorage; se pasa al leer).
   Pruebas: si existe window.__cxPrueba, la API queda en window.__cxPrueba.api.
   Todo el texto de los datos va con textContent (innerHTML solo para los dibujos propios de ARTE; sin eval, sin alert/confirm). */
(function () {
  "use strict";
/*arte1*/
/* Dibujos propios por materia (48×48, línea + acento naranja). Fuente: tools-estudio/arte-materias.js;
   tools-estudio/arte.py los copia a site/estudio.js y tools-casos-examen/casos.js. Cada uno: [línea, acento]. */
const ARTE=(()=>{
  const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
  const A={
    corazon:["M24 41C11 32 6 25 6 17.5a8.5 8.5 0 0 1 18-3 8.5 8.5 0 0 1 18 3C42 25 37 32 24 41z","M9 25h8l3-6 5 11 3-5h11"],
    estomago:["M19 5v9c0 4-3 6-5 9-5 8-1 19 10 19 11 0 17-9 17-18 0-6-4-10-9-10-3 0-5 2-6 1V5","M17 32c5 3 11 2 15-3M20 25c3 2 7 1 9-2M13 36c-4 0-6 3-6 7"],
    cerebro:["M23 10c-2-4-9-4-10 1-5 0-7 5-5 9-3 4-1 9 3 10 0 5 5 8 9 6 1 2 2 2 3 2zM25 10c2-4 9-4 10 1 5 0 7 5 5 9 3 4 1 9-3 10 0 5-5 8-9 6-1 2-2 2-3 2z","M14 19c3-1 5 1 5 4M34 19c-3-1-5 1-5 4M15 30c2 1 4 0 5-3M33 30c-2 1-4 0-5-3"],
    neurona:[c(17,17,6)+"M13 13L7 8M11 18H4M14 22l-4 7M19 11l1-7M23 15l6-4","M21 21c7 4 6 13 14 15M35 36l7-2M35 36l6 6M35 36l-2 7"],
    mente:["M31 43v-6c6 0 8-2 8-7l4-2-5-8C37 11 31 5 22 5 13 5 6 12 6 21c0 7 5 10 5 15v7","M23 30v-5M23 25c-5-1-7-5-5-8 2-4 9-4 10 1 1 4-3 5-5 7zM15 12"],
    pulmones:["M20 15C14 14 7 26 7 37c0 5 4 5 7 4 4-1 6-3 6-7zM28 15c6-1 13 11 13 22 0 5-4 5-7 4-4-1-6-3-6-7zM24 5v15","M24 20l-7 8M24 20l7 8M17 28v6M31 28v6"],
    rinon:["M20 7C10 7 6 15 6 24s4 17 13 17c6 0 7-5 5-9-2-3-2-6 0-9 3-5 4-16-4-16z","M22 27h8c5 0 7 4 7 8v8M13 16c3 1 4 4 3 7M13 32c1-2 3-3 5-3"],
    ojo:["M4 24c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13S10 33 4 24z"+c(24,24,8),c(24,24,3)],
    oido:["M13 20c0-8 5-14 12-14s13 5 13 13c0 8-7 9-9 15-1 5-4 8-9 8s-7-4-7-8","M19 21c0-5 2-8 6-8s7 3 7 7c0 5-6 5-6 9M19 21c3 0 4 2 3 5"],
    piel:["M5 17c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0v24H5zM5 28c4-3 8 3 12.7 0s8 3 12.7 0 8 3 12.6 0","M29 5c-5 9 1 16-3 28"+c(25,35,2)+c(13,35,1.5)+c(36,36,1.5)],
    sangre:["M24 5c8 10 13 16 13 24a13 13 0 0 1-26 0c0-8 5-14 13-24z","M17 29a7 7 0 0 0 7 7"],
    anticuerpo:["M20 43V27L9 14M28 43V27l11-13M24 24v0","M14 10l11 13M34 10L23 23M5 12l8-6M43 12l-8-6M20 34h8"],
    virus:[c(24,24,11)+"M24 13V6M24 42v-7M13 24H6M42 24h-7M16 16l-5-5M37 37l-5-5M32 16l5-5M11 37l5-5",c(20,21,2.5)+c(28,26,3)+c(21,29,1.2)],
    bacteria:["M11 29L29 11a8 8 0 0 1 11 11L22 40A8 8 0 0 1 11 29z","M9 38c-4 0-3 4-6 4M39 10c0-4 4-3 4-6M18 27l4 4M24 21l4 4M30 15l4 4"],
    microscopio:["M17 8l8-3 8 19-8 3zM10 43h28M18 36h12M31 20c9 3 10 17 2 23","M10 32h15M19 13l8-3"],
    adn:["M14 4c0 15 20 15 20 28v12M34 4c0 15-20 15-20 28v12","M16 9h16M20 16h8M20 28h8M15 35h18M14 41h20"],
    utero:["M13 11c2 5 5 6 7 8v9c0 5 2 9 4 15 2-6 4-10 4-15v-9c2-2 5-3 7-8-5 3-17 3-22 0zM13 11c-5-3-9 1-9 7M35 11c5-3 9 1 9 7",c(6,23,3)+c(42,23,3)+"M24 20v9"],
    matraz:["M18 5h12M20 5v13L8 37c-2 3 0 6 4 6h24c4 0 6-3 4-6L28 18V5","M14 30h20"+c(20,36,1.5)+c(28,37,2)+c(24,25,1.2)],
    craneo:["M24 5C13 5 7 12 7 21c0 6 3 8 5 10l1 6h22l1-6c2-2 5-4 5-10 0-9-6-16-17-16zM16 37v6h16v-6M21.5 37v6M26.5 37v6",c(17,22,4)+c(31,22,4)+"M24 27l-2 4h4z"],
    hueso:["M15 28l13-13c-2-5 1-10 6-10 3 0 4 3 4 5 3 0 6 1 6 4 0 5-5 8-10 6L21 33c2 5-1 10-6 10-3 0-4-3-4-5-3 0-6-1-6-4 0-5 5-8 10-6z","M22 22l4 4"],
    celula:[c(24,24,19)+"M31 33c4-3 7-1 6 1s-5 3-7 2M30 11l5 4M11 33l4 3",c(20,22,7)+c(21,21,2)],
    monitor:["M5 8h38v26H5zM16 42h16M24 34v8","M9 23h8l3-8 5 14 3-6h11"],
    cuerpo:[c(24,10,6)+"M9 43V31c0-7 5-11 15-11s15 4 15 11v12","M24 39c-6-4-7-6-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 2-1 4-7 8z"],
    hoja:["M10 38C6 20 18 7 41 7c1 22-11 34-31 31z","M6 43C12 31 20 23 31 17M18 30v-9M18 30h10"],
    capsula:["M9 27L27 9a8.5 8.5 0 0 1 12 12L21 39A8.5 8.5 0 0 1 9 27z","M18 18l12 12M31 13c2 0 4 2 4 4"],
    estetoscopio:["M12 6H8v12c0 6 4 10 10 10s10-4 10-10V6h-4M18 28v6c0 5 4 9 9 9s9-4 9-9v-6",c(36,23,5)+c(36,23,1.2)],
    birrete:["M3 18l21-10 21 10-21 10zM12 23v11c7 6 17 6 24 0V23","M45 18v13M45 31l-2 5h4z"],
    manzana:["M24 15c-4-5-17-4-17 9 0 11 7 19 12 19 2 0 3-1 5-1s3 1 5 1c5 0 12-8 12-19 0-13-13-14-17-9z","M24 14c0-5 3-9 9-10 0 5-3 9-9 10zM13 25c0-3 2-6 5-6"],
    bisturi:["M5 43c4-9 10-16 18-22l5 5C22 34 15 40 5 43zM23 21L38 6c3-2 6 1 4 4L28 26","M26 18l5 5M31 13l4 4"],
    balanza:["M24 6v35M14 42h20M8 13h32","M9 13L3 27h12zM39 13l-6 14h12zM3 27c1 6 11 6 12 0M33 27c1 6 11 6 12 0"],
    expediente:["M10 10h28v33H10zM18 5h12v8H18z","M15 27h5l3-6 4 11 2-5h4M16 37h16"],
    radiografia:["M6 5h36v38H6zM24 11v26","M24 16c-5-3-12-1-12 3M24 16c5-3 12-1 12 3M24 23c-6-3-13-1-13 3M24 23c6-3 13-1 13 3M24 30c-6-3-12-1-12 3M24 30c6-3 12-1 12 3"],
    comunidad:[c(24,12,5)+c(9,19,4)+c(39,19,4)+"M14 42V30c0-5 4-8 10-8s10 3 10 8v12M4 40v-8c0-4 3-5 6-5M44 40v-8c0-4-3-5-6-5","M24 28v8M20 32h8"],
    escudo:["M24 4l17 6v13c0 10-7 16-17 21C14 39 7 33 7 23V10z","M24 15v16M16 23h16"],
    tiroides:["M24 27c-3-1-4-5-5-12-1-6-9-6-11 2-2 10 1 21 8 21 5 0 4-6 8-6s3 6 8 6c7 0 10-11 8-21-2-8-10-8-11-2-1 7-2 11-5 12z","M19 5v5M29 5v5M24 5v14"],
    bebe:[c(24,26,17)+"M24 9c-3-5 5-7 5-3",c(18,24,1.5)+c(30,24,1.5)+"M17 32c4 4 10 4 14 0"],
    grafica:["M6 6v36h37","M12 33l8-10 7 5 13-17M33 11h7v7"],
    jeringa:["M30 10l8 8L19 37l-9 1 1-9zM34 14l6-6M35 3l10 10M10 38l-6 6","M17 23l4 4M22 18l4 4M27 13l4 4"],
    diana:[c(22,26,18)+c(22,26,10),c(22,26,2.5)+"M23 25L42 6M35 6v7h7"],
    imagen:["M5 9h38v30H5zM5 32l11-10 9 8 6-5 12 9",c(32,17,3.5)],
    libro:["M24 12C18 7 11 7 5 9v30c6-2 13-2 19 3 6-5 13-5 19-3V9c-6-2-13-2-19 3zM24 12v30","M10 17c3-1 6 0 9 1M10 24c3-1 6 0 9 1M29 18c3-1 6-2 9-1M29 25c3-1 6-2 9-1"]
  };
  const R=[["enarm|residencia|mir|usmle","diana"],["conocimientos basicos","birrete"],["casos","expediente"],["campos|propede|medicina interna","estetoscopio"],["bioetica|etica","balanza"],
    ["urgenc","escudo"],["simulacion","jeringa"],["imagen|radio","radiografia"],["cardio","corazon"],["gastro|digest","estomago"],["neurolog","neurona"],["psiq|mental","mente"],["neumo|respira","pulmones"],["nefro|urolog|renal","rinon"],
    ["oftalmo","ojo"],["otorrino","oido"],["derma","piel"],["hemato|onco","sangre"],["inmuno","anticuerpo"],["microbio|parasito","virus"],["infecto","bacteria"],["histo","microscopio"],["embrio|genet","adn"],
    ["gineco|obste","utero"],["bioquim","matraz"],["anatomofis","cuerpo"],["fisiolog","monitor"],["anatom","craneo"],["reuma|trauma|orto|musculo","hueso"],["celular","celula"],["ecosof","hoja"],["farma|toxico","capsula"],
    ["nutri","manzana"],["cirug|quirur","bisturi"],["bioestad","grafica"],["salud publ|epidem","comunidad"],["endocri","tiroides"],["pediat","bebe"],["neuro","cerebro"]].map(([r,k])=>[new RegExp(r),k]);
  const N=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const clave=s=>{if(A[s])return s;const n=N(s),x=R.find(r=>r[0].test(n));return x?x[1]:"libro"};
  const T=Object.keys(A);
  return {claves:T,tono:s=>T.indexOf(clave(s))%4,/* cuatro tonos sobrios: verde, petróleo, olivo y terracota */
    svg:s=>{const [l,a]=A[clave(s)];return `<svg class="am" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="am-l" d="${l}"/><path class="am-a" d="${a}"/></svg>`}};
})();
/*/arte1*/
  var me = document.currentScript;
  if (!me) return;
  var BASE = me.src.replace(/[^\/]*$/, "");
  var KEY = "carrera-banco-casos";
  var SKEY = "carrera-banco-casos-sim";
  var PKEY = "carrera-plan-casos";
  var LET = "ABCDE";
  var EX = { enarm: "ENARM", mir: "MIR", usmle: "USMLE" };
  var PACE = { enarm: 64, mir: 77, usmle: 90 };
  var EXAMS = ["enarm", "mir", "usmle"];
  var OPC = {
    enarm: [[20, "20"], [40, "40"], [140, "140 · Medio examen"], [280, "280 · Examen completo"]],
    mir: [[20, "20"], [50, "50"], [105, "105 · Medio examen"], [210, "210 · Examen completo"]],
    usmle: [[20, "20 · 1 bloque"], [40, "40 · 2 bloques"], [80, "80 · 4 bloques"]]
  };
  var DIAS = [3, 7, 16, 35];

  var root = null, scr = "", IDX = null, DATA = {}, LOAD = {}, S = null, TM = null;
  var UI = {
    exam: "todos", simExam: "enarm", simSel: null, simN: 20, reparto: "parejo",
    msg: "", err: "", retry: null, noSpace: false, solo: false,
    esp: "", paso: "", ajOpen: false, mapaOpen: false, verTemas: false, planErr: "", floErr: false
  };
  var HUB = { emb: false, ok: false, practica: false };
  var PB = { busy: false, tok: 0, mem: null };
  var FB = { busy: false };

  /* ---------- utilidades DOM ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }
  function btn(cls, text, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  function sr(text) { return el("span", "cx-sr", text); }
  function kv(cls, label, text) {
    var p = el("p", cls);
    p.appendChild(el("b", "", label + " "));
    p.appendChild(document.createTextNode(String(text)));
    return p;
  }
  function bar(p) {
    var b = el("div", "cx-bar"), s = el("span");
    s.style.width = Math.max(0, Math.min(100, p)) + "%";
    b.appendChild(s);
    return b;
  }
  function stat(v, l) {
    var d = el("div", "cx-stat");
    d.appendChild(el("b", "", v));
    d.appendChild(el("span", "", l));
    return d;
  }
  function field(legend, kids) {
    var f = el("fieldset", "cx-fs");
    f.appendChild(el("legend", "", legend));
    kids.forEach(function (k) { f.appendChild(k); });
    return f;
  }
  function check(text, on, fn, dis, f) {
    var l = el("label", "cx-opt"), i = el("input");
    i.type = "checkbox"; i.checked = !!on; i.disabled = !!dis;
    if (f) i.setAttribute("data-f", f);
    i.addEventListener("change", function () { fn(i.checked); });
    l.appendChild(i); l.appendChild(document.createTextNode(" " + text));
    return l;
  }
  function radio(name, text, on, fn, f, dis) {
    var l = el("label", "cx-opt"), i = el("input");
    i.type = "radio"; i.name = name; i.checked = !!on; i.disabled = !!dis;
    if (dis) l.className += " cx-off";
    if (f) i.setAttribute("data-f", f);
    i.addEventListener("change", function () { if (i.checked) fn(); });
    l.appendChild(i); l.appendChild(document.createTextNode(" " + text));
    return l;
  }
  function msgEl(text, cls) {
    var p = el("p", cls || "cx-msg", text);
    p.setAttribute("role", "status");
    return p;
  }
  function clearRoot() { root.textContent = ""; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function fmtT(s) {
    s = Math.max(0, Math.round(s));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    var p = function (x) { return (x < 10 ? "0" : "") + x; };
    return h ? h + ":" + p(m) + ":" + p(r) : p(m) + ":" + p(r);
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function safeUrl(u) { return typeof u === "string" && /^https:\/\/\S+$/.test(u); }
  function dateStr(ms) {
    try { return new Date(ms).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; }
  }
  function spaceMsg(wrap) {
    if (!UI.noSpace) return;
    var p = el("p", "cx-err", "No hay espacio para guardar tu avance en este aparato: lo que contestes ahora no quedará guardado.");
    p.setAttribute("role", "alert");
    wrap.appendChild(p);
  }
  function topBar(kicker) {
    var t = el("div", "cx-top");
    t.appendChild(btn("cx-link", "Inicio", function () { volver(); }));
    t.appendChild(el("span", "cx-mode", kicker));
    return t;
  }
  /* al volver al inicio desde una práctica del plan, el foco va al plan */
  function volver() {
    var pl = !!(S && S.plan);
    S = null; stopTimer();
    home("", pl ? "plan" : undefined);
  }

  /* ---------- fechas (hora local, «aaaa-mm-dd») ---------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function dayOf(ms) {
    var d = new Date(ms);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function hoyS() { return dayOf(Date.now()); }
  function addDay(s, n) {
    var p = s.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  /* ---------- datos ---------- */
  function getJSON(file) {
    return fetch(BASE + file, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    return getJSON("indice.json").then(function (d) {
      if (!d || !Array.isArray(d.esp)) throw new Error("formato");
      IDX = d;
      return d;
    });
  }
  /* Si el índice trae «a», las especialidades vienen juntas en ese archivo (artefacto: máximo 512 archivos). */
  var PAQ = null;
  function bajar(id) {
    var a = IDX && IDX.a;
    if (!a) return getJSON(id + ".json");
    if (!PAQ) PAQ = getJSON(a).catch(function (e) { PAQ = null; throw e; });
    return PAQ.then(function (p) { return p[id]; });
  }
  function loadSpec(id) {
    if (DATA[id]) return Promise.resolve(DATA[id]);
    if (!LOAD[id]) {
      LOAD[id] = bajar(id).then(function (d) {
        if (!d || !Array.isArray(d.casos)) throw new Error("formato");
        d.casos.forEach(function (c) { c._esp = id; (c.qs || []).forEach(function (q) { q.t = c.t; }); });
        DATA[id] = d;
        delete LOAD[id];
        return d;
      }, function (e) { delete LOAD[id]; throw e; });
    }
    return LOAD[id];
  }
  function loadMany(ids) { return Promise.all(ids.map(loadSpec)); }
  function allEsp() { return IDX ? IDX.esp.map(function (e) { return e.id; }) : []; }
  function espInfo(id) {
    var r = null;
    (IDX ? IDX.esp : []).forEach(function (e) { if (e.id === id) r = e; });
    return r || { id: id, n: id, casos: 0, preg: {} };
  }
  function espName(id) { return espInfo(id).n; }
  function totalPreg() {
    var t = 0;
    (IDX ? IDX.esp : []).forEach(function (e) { EXAMS.forEach(function (x) { t += (e.preg || {})[x] || 0; }); });
    return t;
  }
  function okEx(c, ex) { return !ex || ex === "todos" || c.x === ex; }
  /* especialidad de una pregunta por el prefijo del id («car-e01-1» → cardiologia) */
  function espDe(q) {
    var best = null, bl = 0;
    (IDX ? IDX.esp : []).forEach(function (e) {
      var pre = e.p + "-";
      if (e.p && String(q).indexOf(pre) === 0 && pre.length > bl) { best = e.id; bl = pre.length; }
    });
    return best;
  }
  /* id de pregunta → caso (con los datos ya cargados) */
  function caseIndex() {
    var m = {};
    Object.keys(DATA).forEach(function (id) {
      DATA[id].casos.forEach(function (c) { c.qs.forEach(function (q) { m[q.id] = c; }); });
    });
    return m;
  }
  function qCount(cases) {
    var n = 0;
    cases.forEach(function (c) { n += c.qs.length; });
    return n;
  }

  /* ---------- vencimientos (repaso espaciado) ---------- */
  /* Fecha («aaaa-mm-dd») en que la pregunta vuelve a tocar, o null. */
  function toca(x, hoy) {
    if (!x) return null;
    if (typeof x.d === "string" && x.d) return x.d;
    if (x.ok === 0 && x.u) return addDay(dayOf(x.u), 1);
    return null;
  }
  /* Nuevo registro de una pregunta tras contestarla. prev = registro anterior o undefined. */
  function califica(prev, acierto, ms, primera) {
    var p = prev || {}, hoy = dayOf(ms), k = p.k || 0, s = p.s || 0;
    var viejo = !k && p.ok === 0;
    var e = { u: ms, n: (p.n || 0) + (primera || !p.n ? 1 : 0), ok: acierto ? 1 : 0 };
    if (!acierto) { e.k = k + 1; e.s = 0; e.d = addDay(hoy, 1); return e; }
    if (!k && !viejo) return e;
    var pt = toca(p, hoy);
    e.k = k || 1;
    if (!pt || pt <= hoy) {
      s = s + 1;
      e.s = s;
      e.d = addDay(hoy, s <= 4 ? DIAS[s - 1] : 90);
    } else {
      e.s = s;
      e.d = pt;
    }
    return e;
  }

  /* ---------- avance guardado (relee antes de escribir) ---------- */
  function readProg() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && o.v === 1 && o.r && typeof o.r === "object") {
        if (!Array.isArray(o.s)) o.s = [];
        return o;
      }
    } catch (e) {}
    return { v: 1, r: {}, s: [] };
  }
  function saveProg(fn) {
    try {
      var p = readProg();
      fn(p);
      localStorage.setItem(KEY, JSON.stringify(p));
      UI.noSpace = false;
    } catch (e) { UI.noSpace = true; }
  }
  /* list: [[id pregunta, acertó, primera vez en esta sesión]] */
  function recordAnswers(list) {
    if (!list.length) return;
    var ms = Date.now();
    saveProg(function (p) {
      list.forEach(function (x) { p.r[x[0]] = califica(p.r[x[0]], x[1], ms, x[2]); });
    });
  }
  function addSim(entry) {
    saveProg(function (p) {
      p.s.push(entry);
      if (p.s.length > 30) p.s = p.s.slice(-30);
    });
  }
  function espStat(id, R) {
    /* sale de indice.json (cuentas y prefijo de los ids, «car-e01-1»): no hace falta bajar los casos */
    var e = espInfo(id), st = { n: 0, cont: 0, ok: 0 }, todos = UI.exam === "todos";
    EXAMS.forEach(function (x) {
      if (!todos && x !== UI.exam) return;
      st.n += (e.preg || {})[x] || 0;
      var pre = e.p + "-" + x.charAt(0);
      Object.keys(R).forEach(function (q) {
        if (q.indexOf(pre) === 0) { st.cont++; if (R[q].ok) st.ok++; }
      });
    });
    return st;
  }
  /* debilidad por especialidad = (fallas+1)/(contestadas+2), con el último intento de todas sus preguntas */
  function debilidades(R) {
    var f = {}, c = {}, out = {};
    Object.keys(R).forEach(function (q) {
      var e = espDe(q);
      if (!e) return;
      c[e] = (c[e] || 0) + 1;
      if (!R[q].ok) f[e] = (f[e] || 0) + 1;
    });
    (IDX ? IDX.esp : []).forEach(function (e) {
      out[e.id] = ((f[e.id] || 0) + 1) / ((c[e.id] || 0) + 2);
    });
    return out;
  }
  function totalContestadas() { return Object.keys(readProg().r).length; }

  /* ---------- ordenar y armar sesiones ---------- */
  function status(q, R) { var x = R[q.id]; return !x ? "nueva" : (x.ok ? "bien" : "mal"); }
  /* tipo del caso: nueva (sin contestar o con alguna nueva y ninguna fallada), mal (alguna fallada), bien */
  function caseKind(c, R) {
    var sts = c.qs.map(function (q) { return status(q, R); });
    return sts.every(function (s) { return s === "nueva"; }) ? "nueva"
      : sts.indexOf("mal") >= 0 ? "mal"
      : sts.indexOf("nueva") >= 0 ? "nueva" : "bien";
  }
  /* casos: nuevas primero, luego falladas, luego acertadas; cada caso con sus preguntas juntas y en orden */
  function orderGroups(cases, R) {
    var g = { nueva: [], mal: [], bien: [] };
    cases.forEach(function (c) { g[caseKind(c, R)].push({ c: c, qs: c.qs }); });
    return [].concat(shuffle(g.nueva), shuffle(g.mal), shuffle(g.bien));
  }
  function groupsFromItems(items) {
    var gs = [];
    items.forEach(function (it) {
      var g = gs[gs.length - 1];
      if (!g || g.c !== it.c) { g = { c: it.c, qs: [] }; gs.push(g); }
      g.qs.push(it.q);
    });
    return gs;
  }
  function itemsFrom(groups) {
    var out = [];
    groups.forEach(function (g, gi) {
      g.qs.forEach(function (q, k) { out.push({ q: q, c: g.c, gi: gi + 1, k: k + 1, n: g.qs.length }); });
    });
    return out;
  }
  /* Reparte casos completos. Por cada paso toma de la especialidad con menor tomadas/peso
     (peso 1 en «parejo»; en «más de lo que más fallo», la debilidad). Dentro de cada especialidad:
     primero rank menor (por omisión: nuevas, falladas, acertadas), al azar dentro de cada grupo.
     Nunca parte un caso; se pasa como máximo 2 (o nada si opts.estricto). Al final revuelve. */
  function pickCases(cases, want, opts) {
    opts = opts || {};
    var R = opts.R || readProg().r;
    var peso = opts.peso || function () { return 1; };
    var rank = opts.rank || function (c) { var k = caseKind(c, R); return k === "nueva" ? 0 : k === "mal" ? 1 : 2; };
    var colas = {}, act = [], tot = 0, tomadas = {}, out = [];
    shuffle(cases.slice()).forEach(function (c, i) {
      var e = c._esp || "";
      if (!colas[e]) { colas[e] = []; act.push(e); }
      colas[e].push({ c: c, r: rank(c), i: i });
    });
    Object.keys(colas).forEach(function (e) {
      colas[e].sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    });
    var cabe = function (n) { return tot + n <= want || (!opts.estricto && tot + n - want <= 2); };
    for (;;) {
      var cands = [];
      for (var a = act.length - 1; a >= 0; a--) {
        var e2 = act[a], cola = colas[e2], j = -1;
        for (var k = 0; k < cola.length; k++) { if (cabe(cola[k].c.qs.length)) { j = k; break; } }
        if (j < 0) { act.splice(a, 1); continue; }
        cands.push({ e: e2, j: j, v: (tomadas[e2] || 0) / Math.max(0.0001, peso(e2) || 0) });
      }
      if (!cands.length) break;
      var minv = Math.min.apply(null, cands.map(function (c) { return c.v; }));
      var pool = cands.filter(function (c) { return c.v === minv; });
      var pick = pool[Math.floor(Math.random() * pool.length)];
      var item = colas[pick.e].splice(pick.j, 1)[0];
      out.push(item.c);
      tot += item.c.qs.length;
      tomadas[pick.e] = (tomadas[pick.e] || 0) + item.c.qs.length;
    }
    return shuffle(out);
  }
  function perm(q) {
    if (!S.perm[q.id]) S.perm[q.id] = shuffle(q.o.map(function (_, i) { return i; }));
    return S.perm[q.id];
  }
  function cur() { return S && S.items[S.i]; }
  function resumen() {
    var r = { n: S.items.length, ok: 0, bad: 0, blank: 0 };
    S.items.forEach(function (it) {
      var a = S.ans[it.q.id];
      if (a === undefined) r.blank++;
      else if (a === 0) r.ok++;
      else r.bad++;
    });
    return r;
  }

  /* ---------- sesiones ---------- */
  function startSession(o) {
    if (!o.groups) return home(o.msg || "");
    var items = itemsFrom(o.groups);
    if (!items.length) return home(o.msg || "No hay preguntas con esos filtros.", o.plan ? "plan" : undefined);
    S = {
      kind: o.kind, title: o.title, exam: o.exam || "", pace: o.pace || 0,
      endAt: o.endAt || 0, startAt: o.startAt || Date.now(), items: items,
      i: 0, ans: {}, perm: {}, cnt: {}, done: {}, marks: {}, fin: 0, askFin: false, auto: false, foc: "q",
      plan: !!o.plan, pausa: 0, pz: 0
    };
    if (o.saved) {
      S.ans = o.saved.ans || {};
      S.perm = o.saved.perm || {};
      (o.saved.marks || []).forEach(function (id) { S.marks[id] = true; });
      S.i = Math.min(Math.max(0, o.saved.i | 0), items.length - 1);
      S.pausa = o.saved.pausa || 0;
      S.pz = o.saved.pz ? 1 : 0;
    }
    UI.err = ""; UI.msg = "";
    if (S.kind === "sim") {
      if (remain() <= 0) return submitSim(true);
      saveSim();
      if (S.pausa) stopTimer(); else startTimer();
    } else {
      stopTimer();
    }
    scr = "quiz";
    drawQuiz();
  }
  function practicar(id) {
    var ex = UI.exam;
    run("Cargando casos…", function () {
      return loadSpec(id).then(function (d) {
        return { kind: "practica", title: espInfo(id).n + (ex !== "todos" ? " · " + EX[ex] : ""),
          groups: orderGroups(d.casos.filter(function (c) { return okEx(c, ex); }), readProg().r) };
      });
    }, function () { practicar(id); });
  }
  function repasar() {
    run("Cargando casos para repasar…", function () {
      return loadIndex().then(function () { return loadMany(allEsp()); }).then(function () {
        var R = readProg().r, groups = [];
        allEsp().forEach(function (id) {
          DATA[id].casos.forEach(function (c) {
            var f = c.qs.filter(function (q) { return R[q.id] && !R[q.id].ok; });
            if (f.length) groups.push({ c: c, qs: f });
          });
        });
        return { kind: "practica", title: "Repaso de falladas", groups: shuffle(groups), msg: "No tienes preguntas falladas." };
      });
    }, repasar);
  }
  /* práctica solo con esas preguntas (agrupadas por caso); las de «plan» vuelven al plan */
  function practicarIds(ids, title, msg) {
    var set = {}, need = [];
    ids.forEach(function (q) { set[q] = true; var e = espDe(q); if (e && need.indexOf(e) < 0) need.push(e); });
    run("Cargando casos…", function () {
      return loadMany(need).then(function () {
        var groups = [];
        need.forEach(function (e) {
          DATA[e].casos.forEach(function (c) {
            var f = c.qs.filter(function (q) { return set[q.id]; });
            if (f.length) groups.push({ c: c, qs: f });
          });
        });
        return { kind: "practica", title: title, plan: true, groups: shuffle(groups), msg: msg || "No hay preguntas pendientes." };
      });
    }, function () { practicarIds(ids, title, msg); });
  }
  /* run: muestra «busy», ejecuta la tarea y arranca la sesión o vuelve al inicio con el mensaje */
  function run(busy, task, retry) {
    UI.err = ""; UI.retry = retry;
    root.appendChild(msgEl(busy));
    return Promise.resolve().then(task).then(function (o) {
      if (o.groups) startSession(o); else home(o.msg || "", o.plan ? "plan" : undefined);
    }, function (e) { setErr(e, retry); });
  }
  function setErr(e, retry) {
    UI.err = e && e.message === "formato"
      ? "El archivo de casos no tiene el formato esperado. Avisa a quien mantiene la página."
      : "No pude cargar los casos. Revisa tu conexión y vuelve a intentar.";
    UI.retry = retry;
    home("");
  }

  /* ---------- simulacro ---------- */
  function simSetup(preset) {
    UI.err = "";
    if (preset) { UI.simSel = {}; UI.simSel[preset] = true; }
    else if (!UI.simSel) { UI.simSel = {}; allEsp().forEach(function (id) { UI.simSel[id] = true; }); }
    drawSetup("");
  }
  function drawSetup(focusSel) {
    stopTimer(); S = null; scr = "setup"; clearRoot();
    var ex = UI.simExam, wrap = el("div", "cx-wrap");
    wrap.appendChild(topBar("Simulacro"));
    var c = el("section", "cx-card");
    var h = el("h1", "", "Simulacro cronometrado"); h.tabIndex = -1;
    c.appendChild(h);
    c.appendChild(el("p", "cx-hint", "Ritmo por pregunta: ENARM 64 s (280 preguntas en 5 h), MIR 77 s (210 en 4 h 30 min), USMLE 90 s (bloques de 20 en 30 min). El reloj sigue aunque cambies de app o se apague la pantalla. Puedes pausarlo con «Pausar»: no corre mientras esté en pausa, y el simulacro no se vence. También puedes salir y seguir después."));
    c.appendChild(field("Examen", EXAMS.map(function (x) {
      return radio("cx-sx", EX[x], UI.simExam === x, function () { UI.simExam = x; drawSetup("[data-f='cx-sx-" + x + "']"); }, "cx-sx-" + x);
    })));
    c.appendChild(field("Especialidades", IDX.esp.map(function (e) {
      var n = (e.preg || {})[ex] || 0;
      return check(e.n + " · " + n + " preguntas " + EX[ex], !!UI.simSel[e.id] && n > 0, function (v) {
        UI.simSel[e.id] = v; drawSetup("[data-f='cx-sp-" + e.id + "']");
      }, n === 0, "cx-sp-" + e.id);
    })));
    var contest = totalContestadas(), debilOk = contest >= 20;
    if (UI.reparto === "debil" && !debilOk) UI.reparto = "parejo";
    c.appendChild(field("¿Cómo las reparto?", [
      radio("cx-rp", "Parejo entre especialidades", UI.reparto !== "debil", function () { UI.reparto = "parejo"; drawSetup("[data-f='cx-rp-parejo']"); }, "cx-rp-parejo"),
      radio("cx-rp", "Más de lo que más fallo", UI.reparto === "debil", function () { UI.reparto = "debil"; drawSetup("[data-f='cx-rp-debil']"); }, "cx-rp-debil", !debilOk)
    ]));
    if (!debilOk) c.appendChild(el("p", "cx-hint", "«Más de lo que más fallo» se activa con 20 o más preguntas contestadas (llevas " + contest + ")."));
    var avail = allEsp().filter(function (id) { return UI.simSel[id]; }).reduce(function (a, id) { return a + ((espInfo(id).preg || {})[ex] || 0); }, 0);
    /* solo se ofrecen los tamaños que alcanzan con lo disponible; si el elegido ya no existe, pasa al mayor disponible */
    var ops = (OPC[ex] || []).filter(function (o) { return o[0] <= avail; });
    if (UI.simN > 0 && !ops.some(function (o) { return o[0] === UI.simN; })) {
      var mejor = 0;
      ops.forEach(function (o) { if (o[0] <= UI.simN && o[0] > mejor) mejor = o[0]; });
      UI.simN = mejor;
    }
    var fn = ops.map(function (o) {
      return radio("cx-sn", o[1], UI.simN === o[0], function () { UI.simN = o[0]; drawSetup("[data-f='cx-sn-" + o[0] + "']"); }, "cx-sn-" + o[0]);
    });
    fn.push(radio("cx-sn", "Todas las que hay (" + avail + ")", UI.simN === 0, function () { UI.simN = 0; drawSetup("[data-f='cx-sn-0']"); }, "cx-sn-0"));
    c.appendChild(field("¿Cuántas preguntas?", fn));
    var n = Math.min(UI.simN > 0 ? UI.simN : avail, avail);
    c.appendChild(el("p", "", avail ? n + " preguntas · tiempo " + fmtT(n * PACE[ex]) + " (" + EX[ex] + ")" : "Elige especialidades con preguntas de " + EX[ex] + "."));
    if (UI.err) { var er = el("p", "cx-err", UI.err); er.setAttribute("role", "alert"); c.appendChild(er); }
    var go = btn("cx-btn p cx-wide", "Empezar simulacro", startSim);
    if (!avail) go.setAttribute("aria-disabled", "true");
    c.appendChild(go);
    wrap.appendChild(c);
    root.appendChild(wrap);
    var t = focusSel && root.querySelector(focusSel);
    (t || h).focus();
  }
  function startSim() {
    var ex = UI.simExam, ids = allEsp().filter(function (id) { return UI.simSel[id]; });
    if (!ids.length) { UI.err = "Elige al menos una especialidad."; return drawSetup(""); }
    UI.err = "";
    var debil = UI.reparto === "debil" && totalContestadas() >= 20;
    run("Cargando casos…", function () {
      return loadMany(ids).then(function () {
        var cs = [];
        ids.forEach(function (id) { DATA[id].casos.forEach(function (c) { if (c.x === ex) cs.push(c); }); });
        var R = readProg().r, dd = debilidades(R);
        var picked = pickCases(cs, UI.simN > 0 ? UI.simN : Infinity, {
          R: R, peso: debil ? function (e) { return dd[e] || 1; } : undefined
        });
        var n = qCount(picked);
        if (!n) return { msg: "No hay casos de " + EX[ex] + " en estas especialidades." };
        var now = Date.now();
        return { kind: "sim", title: "Simulacro · " + EX[ex], exam: ex, pace: PACE[ex],
          groups: picked.map(function (c) { return { c: c, qs: c.qs }; }),
          startAt: now, endAt: now + n * PACE[ex] * 1000 };
      });
    }, startSim);
  }
  /* segundos restantes; con pausa, el reloj está congelado en el momento de la pausa */
  function remain() {
    if (!S || S.kind !== "sim") return 0;
    var fin = S.pausa ? S.pausa : Date.now();
    return Math.max(0, Math.ceil((S.endAt - fin) / 1000));
  }
  function startTimer() { stopTimer(); TM = setInterval(tick, 1000); }
  function stopTimer() { if (TM) { clearInterval(TM); TM = null; } }
  function tick() {
    if (!S || S.kind !== "sim" || S.fin) return stopTimer();
    if (S.pausa) return;
    var t = root && root.querySelector("[data-cx-t]");
    if (t) t.textContent = fmtT(remain());
    if (remain() <= 0) submitSim(true);
  }
  function saveSim() {
    if (!S || S.kind !== "sim" || S.fin) return;
    var o = {
      v: 1, title: S.title, exam: S.exam, pace: S.pace, startAt: S.startAt, endAt: S.endAt, i: S.i,
      ans: S.ans, perm: S.perm,
      marks: Object.keys(S.marks).filter(function (k) { return S.marks[k]; }),
      items: S.items.map(function (it) { return [it.c._esp, it.c.id, it.q.id]; })
    };
    if (S.pausa) o.pausa = S.pausa;
    if (S.pz) o.pz = 1;
    try { localStorage.setItem(SKEY, JSON.stringify(o)); UI.noSpace = false; }
    catch (e) { UI.noSpace = true; }
  }
  /* lee el simulacro a medias; pasa lo que hubiera en sessionStorage (versión anterior) */
  function savedSim() {
    var raw = null;
    try {
      raw = localStorage.getItem(SKEY);
      if (!raw) {
        raw = sessionStorage.getItem(SKEY);
        if (raw) { localStorage.setItem(SKEY, raw); sessionStorage.removeItem(SKEY); }
      }
    } catch (e) {}
    try {
      var o = JSON.parse(raw || "null");
      return o && o.v === 1 && Array.isArray(o.items) && o.items.length ? o : null;
    } catch (e) { return null; }
  }
  function dropSim() {
    try { localStorage.removeItem(SKEY); } catch (e) {}
    try { sessionStorage.removeItem(SKEY); } catch (e) {}
  }
  function resumeSim() {
    var o = savedSim();
    if (!o) return home("");
    run("Recuperando tu simulacro…", function () {
      var ids = [];
      o.items.forEach(function (x) { if (ids.indexOf(x[0]) < 0) ids.push(x[0]); });
      return loadMany(ids).then(function () {
        var groups = [], last = "", perdido = false;
        o.items.forEach(function (x) {
          var c = null, q = null;
          (DATA[x[0]] ? DATA[x[0]].casos : []).forEach(function (cc) { if (cc.id === x[1]) c = cc; });
          if (c) c.qs.forEach(function (qq) { if (qq.id === x[2]) q = qq; });
          if (!c || !q) perdido = true;
          if (perdido) return;
          var key = x[0] + "|" + x[1];
          if (key !== last) { groups.push({ c: c, qs: [] }); last = key; }
          groups[groups.length - 1].qs.push(q);
        });
        if (perdido) { dropSim(); return { msg: "No pude recuperar el simulacro: los casos cambiaron. Empieza uno nuevo." }; }
        return { kind: "sim", title: o.title, exam: o.exam, pace: o.pace, groups: groups, startAt: o.startAt, endAt: o.endAt, saved: o };
      });
    }, resumeSim);
  }
  function pausar() {
    if (!S || S.kind !== "sim" || S.fin || S.pausa) return;
    S.pausa = Date.now(); S.pz = 1; S.foc = "seguir";
    stopTimer(); saveSim(); drawQuiz();
  }
  function seguir() {
    if (!S || S.kind !== "sim" || !S.pausa) return;
    var d = Date.now() - S.pausa;
    S.startAt += d; S.endAt += d; S.pausa = 0; S.foc = "q";
    saveSim(); startTimer(); drawQuiz();
  }
  function submitSim(auto) {
    if (!S || S.kind !== "sim" || S.fin) return;
    S.fin = Date.now(); S.auto = !!auto; S.pausa = 0;
    stopTimer();
    var list = [], ep = {};
    S.items.forEach(function (it) {
      var id = it.q.id, e = it.c._esp || "";
      if (!ep[e]) ep[e] = [0, 0];
      ep[e][1]++;
      if (S.ans[id] !== undefined) list.push([id, S.ans[id] === 0, !S.cnt[id]]);
      if (S.ans[id] === 0) ep[e][0]++;
      S.cnt[id] = 1;
    });
    recordAnswers(list);
    var r = resumen();
    var entry = { id: String(Date.now()), x: S.exam, n: r.n, ok: r.ok, seg: Math.round((Math.min(S.fin, S.endAt) - S.startAt) / 1000), u: Date.now(), e: ep };
    if (S.pz) entry.p = 1;
    addSim(entry);
    dropSim();
    showResult();
  }
  function entregar() {
    if (!S || S.pausa) return;
    var u = S.items.filter(function (it) { return S.ans[it.q.id] === undefined; }).length;
    if (u > 0 && !S.askFin) { S.askFin = true; S.foc = "fb"; return drawQuiz(); }
    submitSim(false);
  }

  /* ---------- práctica ---------- */
  function pick(p) {
    var it = cur();
    if (!it || S.pausa) return;
    var q = it.q, pm = perm(q);
    if (p < 0 || p >= pm.length) return;
    if (S.kind !== "sim") {
      if (S.done[q.id]) return;
      var first = !S.cnt[q.id];
      S.cnt[q.id] = 1;
      S.done[q.id] = true;
      S.ans[q.id] = pm[p];
      recordAnswers([[q.id, pm[p] === 0, first]]);
      S.foc = "fb";
    } else {
      S.ans[q.id] = pm[p];
      S.foc = "o" + p;
      saveSim();
    }
    drawQuiz();
  }
  function next() {
    if (!S || S.pausa) return;
    var it = cur();
    if (!it) return;
    if (S.kind !== "sim" && !S.done[it.q.id]) return;
    if (S.i < S.items.length - 1) { S.i++; S.foc = "q"; S.askFin = false; saveSim(); return drawQuiz(); }
    if (S.kind !== "sim") showResult();
  }
  function go(i) {
    if (!S || S.pausa || i < 0 || i >= S.items.length) return;
    S.i = i; S.foc = "q"; S.askFin = false;
    saveSim();
    drawQuiz();
  }
  function vineta(it) {
    var d = el("div", "cx-caso");
    d.appendChild(el("p", "cx-lbl", "Caso " + it.gi + " · pregunta " + it.k + " de " + it.n));
    var p = el("p", "cx-vig", it.c.v);
    if (it.c.l === "en") p.lang = "en";
    d.appendChild(p);
    return d;
  }
  function opciones(q, pm, sel, lock, lang) {
    var g = el("div", "cx-ops");
    g.setAttribute("role", "group");
    g.setAttribute("aria-label", "Opciones de respuesta");
    pm.forEach(function (di, p) {
      var b = btn("cx-op", "");
      b.setAttribute("data-f", "o" + p);
      if (lock) {
        b.setAttribute("aria-disabled", "true");
        if (di === 0) b.classList.add("ok");
        else if (sel === di) b.classList.add("no");
      } else if (sel === di) {
        b.classList.add("sel");
      }
      b.appendChild(el("span", "cx-let", LET.charAt(p)));
      var t = el("span", "cx-txt", q.o[di][0]);
      if (lang) t.lang = lang;
      b.appendChild(t);
      if (lock) {
        if (di === 0) { b.appendChild(el("span", "cx-mk", "✓")); b.appendChild(sr(" (correcta)")); }
        else if (sel === di) { b.appendChild(el("span", "cx-mk", "✗")); b.appendChild(sr(" (tu respuesta, incorrecta)")); }
      }
      b.addEventListener("click", function () { pick(p); });
      g.appendChild(b);
    });
    return g;
  }
  function explicaciones(q, pm, lang) {
    var ul = el("ul", "cx-exl");
    pm.forEach(function (di, p) {
      var li = el("li", di === 0 ? "cx-ex ok" : "cx-ex");
      li.appendChild(el("b", "", LET.charAt(p) + ") " + (di === 0 ? "Correcta. " : "Incorrecta. ")));
      var t = el("span", "", q.o[di][0]);
      if (lang) t.lang = lang;
      li.appendChild(t);
      li.appendChild(el("p", "cx-why", q.o[di][1]));
      ul.appendChild(li);
    });
    return ul;
  }
  function fuentes(q, esp) {
    var F = (DATA[esp] && DATA[esp].fuentes) || {}, box = el("div", "cx-fte");
    box.appendChild(el("p", "cx-lbl", "Fuentes"));
    var ul = el("ul", "cx-fl");
    (q.f || []).forEach(function (k) {
      var f = F[k] || {}, li = el("li");
      if (safeUrl(f.u)) {
        var a = el("a", "", f.t || k);
        a.href = f.u; a.target = "_blank"; a.rel = "noopener noreferrer";
        li.appendChild(a);
      } else {
        li.textContent = f.t || k;
      }
      ul.appendChild(li);
    });
    box.appendChild(ul);
    return box;
  }
  function fillFeedback(fb, it, pm, sel) {
    var q = it.q, ok = sel === 0, lang = it.c.l === "en" ? "en" : "";
    fb.appendChild(el("p", "cx-res " + (ok ? "ok" : "bad"), ok ? "✓ Correcto" : "✗ Incorrecto"));
    if (!ok) fb.appendChild(kv("cx-conf", "Tu respuesta:", LET.charAt(pm.indexOf(sel)) + ") " + q.o[sel][0])); // sel es índice de datos
    fb.appendChild(kv("cx-okl", "Respuesta correcta:", LET.charAt(pm.indexOf(0)) + ") " + q.o[0][0]));
    var box = el("div", "cx-box");
    box.appendChild(kv("cx-tm", "Tema:", q.t || "Sin tema"));
    box.appendChild(explicaciones(q, pm, lang));
    if (q.e) box.appendChild(kv("cx-perla", "Perla:", q.e));
    box.appendChild(fuentes(q, it.c._esp));
    fb.appendChild(box);
  }
  function mapa() {
    var m = el("nav", "cx-map");
    m.setAttribute("aria-label", "Mapa de preguntas");
    S.items.forEach(function (it, i) {
      var id = it.q.id, con = S.ans[id] !== undefined, mk = !!S.marks[id];
      var b = btn("cx-mp" + (i === S.i ? " cur" : "") + (con ? " ans" : "") + (mk ? " mk" : ""), String(i + 1));
      b.setAttribute("aria-label", "Pregunta " + (i + 1) + (con ? ", contestada" : ", sin contestar") + (mk ? ", marcada para revisar" : ""));
      if (i === S.i) b.setAttribute("aria-current", "step");
      b.addEventListener("click", function () { go(i); });
      m.appendChild(b);
    });
    return m;
  }
  function drawQuiz() {
    scr = "quiz"; clearRoot();
    var it = cur(), q = it.q, sim = S.kind === "sim", done = !!S.done[q.id];
    var sel = S.ans[q.id], pm = perm(q), n = S.items.length, lang = it.c.l === "en" ? "en" : "";
    var wrap = el("div", "cx-wrap");
    var top = el("div", "cx-top");
    top.appendChild(btn("cx-link", sim ? "Salir (se guarda)" : "Salir", function () { volver(); }));
    top.appendChild(el("span", "cx-mode", sim ? "Simulacro · " + EX[S.exam] : "Práctica"));
    if (sim) {
      var tm = el("span", "cx-timer", fmtT(remain())); tm.setAttribute("data-cx-t", "");
      top.appendChild(tm);
      if (!S.pausa) top.appendChild(btn("cx-btn", "Pausar", pausar)).setAttribute("data-f", "pausar");
    }
    wrap.appendChild(top);
    spaceMsg(wrap);
    var pr = el("div", "cx-prog");
    pr.setAttribute("role", "progressbar");
    pr.setAttribute("aria-label", "Avance");
    pr.setAttribute("aria-valuemin", "0");
    pr.setAttribute("aria-valuemax", String(n));
    pr.setAttribute("aria-valuenow", String(S.i + 1));
    pr.setAttribute("aria-valuetext", "Pregunta " + (S.i + 1) + " de " + n);
    var pb = el("span"); pb.style.width = pct(S.i + 1, n) + "%";
    pr.appendChild(pb);
    wrap.appendChild(pr);
    var meta = el("div", "cx-meta");
    meta.appendChild(el("span", "cx-num", "Pregunta " + (S.i + 1) + " de " + n));
    wrap.appendChild(meta);

    var card, h, nav = null;
    if (sim && S.pausa) {
      /* en pausa: se oculta la pregunta y no se puede contestar ni entregar */
      card = el("section", "cx-card");
      h = el("h2", "", "En pausa"); h.tabIndex = -1;
      card.appendChild(h);
      card.appendChild(el("p", "cx-msg", "Tiempo restante: " + fmtT(remain()) + ". El reloj está detenido y el simulacro no se vence mientras esté en pausa."));
      var prow = el("div", "cx-row");
      prow.appendChild(btn("cx-btn p", "Seguir", seguir)).setAttribute("data-f", "seguir");
      prow.appendChild(btn("cx-btn", "Salir (se guarda)", function () { volver(); }));
      card.appendChild(prow);
      wrap.appendChild(card);
    } else {
      if (sim) {
        var contest = S.items.filter(function (x) { return S.ans[x.q.id] !== undefined; }).length;
        var marcadas = S.items.filter(function (x) { return S.marks[x.q.id]; }).length;
        if (n > 40) {
          var det = el("details", "cx-mapd");
          det.appendChild(el("summary", "", "Mapa de preguntas · " + contest + " de " + n + " contestadas · " + marcadas + " marcadas"));
          det.open = UI.mapaOpen;
          det.addEventListener("toggle", function () { UI.mapaOpen = det.open; });
          det.appendChild(mapa());
          wrap.appendChild(det);
        } else {
          wrap.appendChild(mapa());
        }
      }
      card = el("section", "cx-card");
      card.setAttribute("aria-label", "Pregunta");
      card.appendChild(vineta(it));
      h = el("h2", "cx-q", q.q); h.tabIndex = -1; h.setAttribute("data-f", "q");
      if (lang) h.lang = lang;
      card.appendChild(h);
      if (sim) card.appendChild(el("p", "cx-hint", "Elige una opción. No verás si acertaste hasta entregar."));
      card.appendChild(opciones(q, pm, sel, !sim && done, lang));
      if (sim) {
        var l = el("label", "cx-opt"), c = el("input");
        c.type = "checkbox"; c.checked = !!S.marks[q.id]; c.setAttribute("data-f", "mk");
        c.addEventListener("change", function () { S.marks[q.id] = c.checked; S.foc = "mk"; saveSim(); drawQuiz(); });
        l.appendChild(c); l.appendChild(document.createTextNode(" Marcar para revisar"));
        card.appendChild(l);
      }
      var fb = el("div", "cx-fb");
      fb.setAttribute("role", "status");
      fb.setAttribute("aria-live", "polite");
      fb.tabIndex = -1;
      fb.setAttribute("data-f", "fb");
      if (!sim && done) {
        fillFeedback(fb, it, pm, sel);
      } else if (sim) {
        fb.appendChild(el("p", "cx-hint", sel === undefined ? "Sin respuesta todavía." : "Elegiste: " + LET.charAt(pm.indexOf(sel)) + ". Puedes cambiarla."));
        if (S.askFin) {
          var u = S.items.filter(function (x) { return S.ans[x.q.id] === undefined; }).length;
          var cf = el("div", "cx-box");
          cf.appendChild(el("p", "cx-err", "Te faltan " + u + " por contestar. ¿Entregar así?"));
          var row = el("div", "cx-row");
          row.appendChild(btn("cx-btn p", "Sí, entregar", function () { submitSim(false); }));
          row.appendChild(btn("cx-btn", "Seguir contestando", function () { S.askFin = false; S.foc = "q"; drawQuiz(); }));
          cf.appendChild(row);
          fb.appendChild(cf);
        }
      }
      card.appendChild(fb);
      wrap.appendChild(card);

      nav = el("nav", "cx-nav");
      nav.setAttribute("aria-label", "Navegación de preguntas");
      if (sim) {
        var a = btn("cx-btn", "Anterior", function () { go(S.i - 1); });
        if (S.i === 0) a.setAttribute("aria-disabled", "true");
        var s = btn("cx-btn p", "Siguiente", function () { go(S.i + 1); });
        if (S.i >= n - 1) s.setAttribute("aria-disabled", "true");
        nav.appendChild(a);
        nav.appendChild(s);
        nav.appendChild(btn("cx-btn", "Entregar", entregar));
      } else if (done) {
        nav.appendChild(btn("cx-btn p", S.i >= n - 1 ? "Ver resultado" : "Siguiente", next));
      }
      wrap.appendChild(nav);
    }

    root.appendChild(wrap);
    var f = S.foc; S.foc = "";
    var t = f && root.querySelector('[data-f="' + f + '"]');
    (t || h).focus();
  }

  /* ---------- resultado ---------- */
  function revBody(it, pm) {
    var q = it.q, sel = S.ans[q.id], lang = it.c.l === "en" ? "en" : "", d = el("div", "cx-rvb");
    var v = vineta(it); d.appendChild(v);
    var h = el("h3", "", q.q); if (lang) h.lang = lang; d.appendChild(h);
    d.appendChild(kv("cx-conf", "Tu respuesta:", sel === undefined ? "Sin contestar" : LET.charAt(pm.indexOf(sel)) + ") " + q.o[sel][0]));
    d.appendChild(kv("cx-okl", "Respuesta correcta:", LET.charAt(pm.indexOf(0)) + ") " + q.o[0][0]));
    d.appendChild(kv("cx-tm", "Tema:", q.t || "Sin tema"));
    d.appendChild(explicaciones(q, pm, lang));
    if (q.e) d.appendChild(kv("cx-perla", "Perla:", q.e));
    d.appendChild(fuentes(q, it.c._esp));
    return d;
  }
  /* aciertos por especialidad, de menor a mayor; las de menos de 60 % llevan la etiqueta «Por reforzar» */
  function cardEspecialidades(items, sim) {
    var m = {}, lista = [];
    items.forEach(function (it) {
      var e = it.c._esp || "";
      if (!m[e]) { m[e] = { id: e, ok: 0, n: 0 }; lista.push(m[e]); }
      m[e].n++;
      if (S.ans[it.q.id] === 0) m[e].ok++;
    });
    if (!sim && lista.length < 2) return null;
    lista.forEach(function (x) { x.p = pct(x.ok, x.n); x.nm = espName(x.id); });
    lista.sort(function (a, b) { return a.p - b.p || (a.nm < b.nm ? -1 : a.nm > b.nm ? 1 : 0); });
    var sec = el("section", "cx-card");
    sec.appendChild(el("h2", "", "Por especialidad"));
    lista.forEach(function (x) {
      var row = el("div", "cx-tema"), hd = el("div", "cx-tema-hd"), nm = el("div", "cx-tnm");
      nm.appendChild(el("span", "", x.nm));
      if (x.p < 60) nm.appendChild(el("span", "cx-tag", "Por reforzar"));
      hd.appendChild(nm);
      hd.appendChild(el("span", "cx-num", x.ok + " de " + x.n + " · " + x.p + " %"));
      row.appendChild(hd);
      row.appendChild(bar(x.p));
      sec.appendChild(row);
    });
    return sec;
  }
  function showResult() {
    stopTimer(); scr = "result"; clearRoot();
    var sim = S.kind === "sim", r = resumen();
    var wrap = el("div", "cx-wrap");
    wrap.appendChild(el("p", "cx-kick", S.title + (sim ? "" : " · Práctica")));
    var h = el("h1", "", "Resultado"); h.tabIndex = -1; wrap.appendChild(h);
    spaceMsg(wrap);
    var card = el("section", "cx-card");
    if (S.auto) card.appendChild(el("p", "cx-msg", "Se acabó el tiempo: el simulacro se entregó solo."));
    card.appendChild(el("p", "cx-big", pct(r.ok, r.n) + " %"));
    card.appendChild(el("p", "", r.ok + " de " + r.n + " aciertos" + (sim ? " (las que no contestaste cuentan como falla)" : "")));
    if (sim) {
      var used = Math.round((Math.min(S.fin, S.endAt) - S.startAt) / 1000), lim = Math.round((S.endAt - S.startAt) / 1000);
      card.appendChild(el("p", "", "Tiempo usado: " + fmtT(used) + " de " + fmtT(lim)));
      card.appendChild(el("p", "", "Sin contestar: " + r.blank + " · Incorrectas: " + r.bad));
      if (S.exam === "mir") {
        card.appendChild(el("p", "", "Puntos netos: " + (3 * r.ok - r.bad) + " de " + (3 * r.n) + " (+3 por acierto, −1 por error, 0 en blanco)"));
      }
    }
    wrap.appendChild(card);

    var espSec = cardEspecialidades(S.items, sim);
    if (espSec) wrap.appendChild(espSec);

    var temas = [], tmap = {};
    S.items.forEach(function (it) {
      var t = it.q.t || "Sin tema";
      if (!tmap[t]) { tmap[t] = { t: t, ok: 0, n: 0 }; temas.push(tmap[t]); }
      tmap[t].n++;
      if (S.ans[it.q.id] === 0) tmap[t].ok++;
    });
    var largo = S.items.length > 40;
    if (largo) temas = temas.filter(function (T) { return T.ok < T.n; });
    var tb = el("section", "cx-card");
    tb.appendChild(el("h2", "", largo ? "Temas que fallaste" : "Aciertos por tema"));
    if (largo && !temas.length) tb.appendChild(el("p", "cx-ok", "No fallaste ningún tema."));
    temas.forEach(function (T) {
      var row = el("div", "cx-tema"), hd = el("div", "cx-tema-hd");
      hd.appendChild(el("span", "", T.t));
      hd.appendChild(el("span", "cx-num", T.ok + " de " + T.n));
      row.appendChild(hd);
      row.appendChild(bar(pct(T.ok, T.n)));
      tb.appendChild(row);
    });
    wrap.appendChild(tb);

    var rv = el("section", "cx-card");
    rv.appendChild(el("h2", "", "Revisión"));
    var cb = check("Solo falladas (incluye las que no contestaste)", UI.solo, function (v) { UI.solo = v; paint(); }, false, "solo");
    rv.appendChild(cb);
    var box = el("div", "cx-rvl");
    rv.appendChild(box);
    function paint() {
      box.textContent = "";
      S.items.forEach(function (it, idx) {
        var a = S.ans[it.q.id];
        if (UI.solo && a === 0) return;
        var d = el("details", "cx-rv"), st = a === undefined ? "Sin contestar" : a === 0 ? "Correcta" : "Incorrecta";
        d.appendChild(el("summary", "", "Pregunta " + (idx + 1) + " · " + st + " · " + (it.q.t || "Sin tema")));
        var filled = false;
        d.addEventListener("toggle", function () {
          if (d.open && !filled) { filled = true; d.appendChild(revBody(it, perm(it.q))); }
        });
        box.appendChild(d);
      });
      if (!box.childNodes.length) box.appendChild(el("p", "cx-ok", "No hay falladas."));
    }
    paint();
    wrap.appendChild(rv);

    var act = el("nav", "cx-nav");
    var bad = S.items.filter(function (it) { return S.ans[it.q.id] !== 0; });
    if (bad.length) act.appendChild(btn("cx-btn p", "Repetir las falladas", function () {
      startSession({ kind: "practica", title: S.title + " · falladas", groups: groupsFromItems(bad), plan: S.plan });
    }));
    if (sim) act.appendChild(btn("cx-btn", "Ver mi plan de hoy", function () { home("", "plan"); }));
    act.appendChild(btn("cx-btn", "Inicio", function () { volver(); }));
    wrap.appendChild(act);

    root.appendChild(wrap);
    h.focus();
  }

  /* ---------- plan de hoy ---------- */
  function readPlan() {
    try {
      var o = JSON.parse(localStorage.getItem(PKEY) || "null");
      if (o && o.v === 1 && typeof o === "object") {
        if (!o.h || typeof o.h !== "object") o.h = {};
        return o;
      }
    } catch (e) {}
    return null;
  }
  /* lo último no guardado (si el aparato no tiene espacio) o lo que hay en el almacenamiento */
  function getPlan() { return PB.mem || readPlan(); }
  /* relee antes de escribir y siempre pone t */
  function savePlan(fn) {
    var p = PB.mem || readPlan() || { v: 1, h: {} };
    fn(p);
    p.v = 1; p.t = Date.now();
    try {
      localStorage.setItem(PKEY, JSON.stringify(p));
      PB.mem = null;
      UI.noSpace = false;
    } catch (e) {
      PB.mem = p;
      UI.noSpace = true;
    }
    return p;
  }
  function defX() {
    var s = readProg().s;
    for (var i = s.length - 1; i >= 0; i--) { if (EXAMS.indexOf(s[i].x) >= 0) return s[i].x; }
    return "enarm";
  }
  function esHoy(R, q, hoy) { var x = R[q]; return !!(x && x.u && dayOf(x.u) === hoy); }
  function joinNames(a) {
    if (a.length <= 1) return a.join("");
    return a.slice(0, -1).join(", ") + " y " + a[a.length - 1];
  }
  /* nombres de las especialidades con más preguntas en la lista (máximo 3) */
  function especialidadesDe(ids) {
    var c = {}, out = [];
    ids.forEach(function (q) {
      var e = espDe(q);
      if (!e) return;
      if (!c[e]) { c[e] = 0; out.push(e); }
      c[e]++;
    });
    out.sort(function (a, b) { return c[b] - c[a] || (espName(a) < espName(b) ? -1 : 1); });
    return joinNames(out.slice(0, 3).map(espName));
  }
  /* Lo que toca en el plan: preguntas del repaso (cualquier examen), casos nuevos del examen x.
     Para «nuevos» hay que bajar todas las especialidades del examen. */
  function buildPlan(x, tam) {
    var R = readProg().r, hoy = hoyS();
    var rep = Object.keys(R).filter(function (q) { var t = toca(R[q], hoy); return !!t && t <= hoy; });
    rep.sort(function (a, b) {
      var ta = toca(R[a], hoy), tb = toca(R[b], hoy);
      return ta < tb ? -1 : ta > tb ? 1 : (a < b ? -1 : a > b ? 1 : 0);
    });
    rep = rep.slice(0, tam);
    return loadMany(allEsp()).then(function () {
      var dd = debilidades(R), nuevos = [], vistos = [];
      allEsp().forEach(function (id) {
        DATA[id].casos.forEach(function (c) {
          if (c.x !== x) return;
          var nunca = c.qs.every(function (q) { return !R[q.id]; });
          var bien = c.qs.every(function (q) { return R[q.id] && R[q.id].ok; });
          if (nunca) nuevos.push(c); else if (bien) vistos.push(c);
        });
      });
      var peso = function (e) { return dd[e] || 1; };
      var elegidos = pickCases(nuevos, tam, { R: R, peso: peso, rank: function () { return 0; }, estricto: true });
      var n = qCount(elegidos);
      if (n < tam) {
        /* ya no hay nuevas: las acertadas hace más tiempo */
        var ult = function (c) { var u = 0; c.qs.forEach(function (q) { u = Math.max(u, R[q.id].u); }); return u; };
        elegidos = elegidos.concat(pickCases(vistos, tam - n, { R: R, peso: peso, rank: ult, estricto: true }));
      }
      var nue = [];
      elegidos.forEach(function (c) { c.qs.forEach(function (q) { nue.push(q.id); }); });
      return { rep: rep, nue: nue };
    });
  }
  function startBuild(x, tam) {
    var tok = ++PB.tok;
    PB.busy = true; UI.planErr = "";
    return buildPlan(x, tam).then(function (b) {
      if (tok !== PB.tok) return;
      PB.busy = false;
      savePlan(function (p) { p.x = x; p.tam = tam; p.d = hoyS(); p.rep = b.rep; p.nue = b.nue; });
      if (scr === "home") home("", false);
    }, function () {
      if (tok !== PB.tok) return;
      PB.busy = false;
      UI.planErr = "No pude preparar tu plan. Revisa tu conexión y vuelve a intentar.";
      if (scr === "home") home("", false);
    });
  }
  function cambiarPlan(c) {
    var P2 = savePlan(function (p) {
      Object.keys(c).forEach(function (k) { p[k] = c[k]; });
      p.d = "";
    });
    startBuild(P2.x || defX(), P2.tam || 20);
    home("", false);
  }
  function marcarTema(k, on) {
    savePlan(function (p) {
      if (!p.h) p.h = {};
      if (on) p.h[k] = Date.now(); else delete p.h[k];
    });
    home("", false);
  }
  /* temas con fallas: null si todavía se están bajando, «error» si no se pudo, o la lista (máximo 3) */
  function topicos(R, P, hoy) {
    if (UI.floErr) return "error";
    var need = [];
    Object.keys(R).forEach(function (q) {
      if (R[q].ok) return;
      var e = espDe(q);
      if (e && !DATA[e] && need.indexOf(e) < 0) need.push(e);
    });
    if (need.length) { cargarTemas(need); return null; }
    var idx = caseIndex(), map = {}, lista = [], dd = debilidades(R), h = (P && P.h) || {}, out = [];
    Object.keys(R).forEach(function (q) {
      if (R[q].ok) return;
      var c = idx[q];
      if (!c || !c.g) return;
      var k = c.g[0] + "|" + c.g[1];
      if (!map[k]) { map[k] = { k: k, g: c.g, esp: c._esp, n: 0, last: 0 }; lista.push(map[k]); }
      map[k].n++;
      if (R[q].u > map[k].last) map[k].last = R[q].u;
    });
    lista.forEach(function (t) {
      var hm = h[t.k], hecho = false;
      if (hm && !(t.last > hm)) {
        var dm = dayOf(hm);
        if (dm === hoy) hecho = true;
        else if (dm >= addDay(hoy, -3)) return;
      }
      t.hecho = hecho;
      t.score = t.n * (dd[t.esp] || 1);
      out.push(t);
    });
    out.sort(function (a, b) { return b.score - a.score || (a.k < b.k ? -1 : 1); });
    return out.slice(0, 3);
  }
  function cargarTemas(ids) {
    if (FB.busy) return;
    FB.busy = true;
    loadMany(ids).then(function () {
      FB.busy = false;
      if (scr === "home") home("", false);
    }, function () {
      FB.busy = false;
      UI.floErr = true;
      if (scr === "home") home("", false);
    });
  }
  function hubEnviar(m) {
    if (!HUB.emb) return;
    try { window.parent.postMessage(m, "*"); } catch (e) {}
  }
  function hacerSim40() {
    UI.simExam = defX(); UI.simN = 40; UI.reparto = "parejo"; UI.err = "";
    UI.simSel = {}; allEsp().forEach(function (id) { UI.simSel[id] = true; });
    startSim();
  }
  function abrirSemana() {
    var P = getPlan();
    UI.simExam = P && P.x ? P.x : defX();
    UI.simN = 40; UI.err = "";
    UI.reparto = totalContestadas() >= 20 ? "debil" : "parejo";
    UI.simSel = {}; allEsp().forEach(function (id) { UI.simSel[id] = true; });
    drawSetup("");
  }
  function peorEsp(e) {
    var best = null;
    Object.keys(e || {}).forEach(function (id) {
      var v = e[id];
      if (!v || !v[1]) return;
      var p = pct(v[0], v[1]);
      if (!best || p < best.p) best = { id: id, p: p };
    });
    return best;
  }
  /* botón con el dibujo de la materia, un título y un renglón corto */
  function btnArte(cls, dib, t, sub, fn) {
    var b = btn(cls, "", fn), pl = el("span", "cx-pl t" + ARTE.tono(dib));
    pl.innerHTML = ARTE.svg(dib);
    b.appendChild(pl);
    var tx = el("span", "cx-tx");
    tx.appendChild(el("b", "", t));
    if (sub) tx.appendChild(el("small", "", sub));
    b.appendChild(tx);
    return b;
  }
  /* rutas de la sección Algoritmos que tocan hoy y las que ya se repasaron hoy */
  function rutasHoy(hoy) {
    var x = null, o = { faltan: 0, hechas: 0 };
    try { x = JSON.parse(localStorage.getItem("carrera-algoritmos")); } catch (e) {}
    var r = x && x.r || {};
    Object.keys(r).forEach(function (k) {
      var e = r[k] || {};
      if (e.d && e.d <= hoy) o.faltan++;
      else if (e.n > 1 && e.u && dayOf(e.u) === hoy) o.hechas++;
    });
    return o;
  }
  function planCard(R) {
    var sec = el("section", "cx-card cx-plan");
    sec.setAttribute("aria-label", "Plan de hoy");
    var h = el("h2", "", "Tu plan de hoy");
    h.tabIndex = -1; h.setAttribute("data-f", "plan");
    sec.appendChild(h);
    if (!Object.keys(R).length) {
      sec.appendChild(el("p", "cx-hint", "Haz un simulacro y con lo que falles armo tu plan de cada día."));
      sec.appendChild(btn("cx-btn p", "Hacer un simulacro de 40", hacerSim40));
      return sec;
    }
    var hoy = hoyS(), P = getPlan();
    if (!P || P.d !== hoy || PB.busy) {
      if (PB.busy) sec.appendChild(msgEl("Preparando tu plan…"));
      else if (UI.planErr) {
        var ep = el("p", "cx-err", UI.planErr); ep.setAttribute("role", "alert");
        sec.appendChild(ep);
        sec.appendChild(btn("cx-btn p", "Reintentar", function () { UI.planErr = ""; home("", false); }));
      } else {
        startBuild(P && P.x ? P.x : defX(), P && P.tam ? P.tam : 20);
        sec.appendChild(msgEl("Preparando tu plan…"));
      }
      return sec;
    }
    var x = P.x || "enarm", tam = P.tam || 20, rep = P.rep || [], nue = P.nue || [];
    var faltR = rep.filter(function (q) { return !esHoy(R, q, hoy); });
    var faltN = nue.filter(function (q) { return !esHoy(R, q, hoy); });
    var gate = rep.length > 0 && faltR.length > 0 && !UI.verTemas;
    var tops = topicos(R, P, hoy);
    var hoy40 = false, sem40 = false, lim = addDay(hoy, -6);
    readProg().s.forEach(function (s) {
      if (s.n >= 40) {
        var d = dayOf(s.u);
        if (d === hoy) hoy40 = true;
        if (d >= lim) sem40 = true;
      }
    });
    var pasos = [];
    if (rep.length) pasos.push({ t: "Repasar lo que fallaste", hecho: !faltR.length, pinta: function (li) {
      li.appendChild(el("p", "cx-hint", (faltR.length === rep.length ? "" : "Te faltan " + faltR.length + " de ") + rep.length + (rep.length === 1 ? " pregunta" : " preguntas")));
      if (faltR.length) li.appendChild(btn("cx-btn p", "Repasar", function () {
        practicarIds(faltR, "Plan de hoy · Repaso", "Ya repasaste lo de hoy.");
      }));
    } });
    var alg = rutasHoy(hoy);
    if (HUB.emb && (alg.faltan || alg.hechas)) pasos.push({ t: "Repasar algoritmos", hecho: !alg.faltan, pinta: function (li) {
      li.appendChild(el("p", "cx-hint", alg.faltan + (alg.faltan === 1 ? " ruta que toca repasar hoy" : " rutas que toca repasar hoy")));
      li.appendChild(btn("cx-btn p", "Repasar", function () { hubEnviar({ med: "entrenador", t: "algoritmos" }); }));
    } });
    if (tops === null || tops === "error" || (Array.isArray(tops) && tops.length)) {
      var hechoT = Array.isArray(tops) && tops.every(function (t) { return t.hecho; });
      pasos.push({ t: "Estudiar tus temas flojos", hecho: hechoT, abre: true, pinta: function (li) {
        if (tops === null) { li.appendChild(el("p", "cx-hint", "Buscando tus temas…")); return; }
        if (tops === "error") {
          var ee = el("p", "cx-err", "No pude cargar tus temas."); ee.setAttribute("role", "alert");
          li.appendChild(ee);
          li.appendChild(btn("cx-btn p", "Reintentar", function () { UI.floErr = false; FB.busy = false; home("", false); }));
          return;
        }
        if (gate) {
          li.appendChild(el("p", "cx-msg", "Los temas aparecen al terminar el repaso, para no darte la respuesta."));
          li.appendChild(btn("cx-btn", "Verlos ya", function () { UI.verTemas = true; home("", false); }));
          return;
        }
        tops.forEach(function (t, i) {
          var box = el("div", "cx-tm-item");
          box.appendChild(el("p", "", (t.g[5] ? t.g[5] + " · " : "") + t.g[2]));
          box.appendChild(el("p", "cx-hint", espName(t.esp) + " · fallaste " + t.n + (t.n === 1 ? " pregunta" : " preguntas")));
          var row = el("div", "cx-row");
          if (HUB.emb) {
            row.appendChild(btn("cx-btn", "Leer la guía", function () {
              hubEnviar({ med: "entrenador", t: "guia", p: t.g[0], k: t.g[1], s: t.g[2] });
              marcarTema(t.k, true);
            }));
          } else {
            row.appendChild(el("span", "cx-hint", "Búscalo en tu guía"));
          }
          var nt = (t.g[3] || 0) + (t.g[4] || 0);
          if (HUB.emb && HUB.practica && nt > 0) {
            row.appendChild(btn("cx-btn", "Tarjetas y preguntas (" + nt + ")", function () {
              hubEnviar({ med: "practica", t: "abrir", p: t.g[0], k: t.g[1] });
              marcarTema(t.k, true);
            }));
          }
          box.appendChild(row);
          box.appendChild(check("Ya lo estudié", t.hecho, function (v) { marcarTema(t.k, v); }, false, "tm" + i));
          li.appendChild(box);
        });
      } });
    }
    if (nue.length) pasos.push({ t: "Casos nuevos de lo que más fallas", hecho: !faltN.length, pinta: function (li) {
      var quien = especialidadesDe(nue);
      li.appendChild(el("p", "cx-hint", "Del examen " + EX[x] + (quien ? ". Más de " + quien : "") + ". Hoy: " + (nue.length - faltN.length) + " de " + nue.length + " preguntas."));
      if (faltN.length) li.appendChild(btn("cx-btn p", faltN.length === nue.length ? "Empezar" : "Seguir", function () {
        practicarIds(faltN, "Plan de hoy · Casos nuevos", "Ya contestaste esos casos hoy.");
      }));
    } });
    if (!sem40 || hoy40) pasos.push({ t: "Simulacro de la semana", hecho: hoy40, pinta: function (li) {
      li.appendChild(el("p", "cx-hint", "Un simulacro de 40 preguntas de " + EX[x] + " (" + fmtT(40 * PACE[x]) + ")."));
      if (!hoy40) li.appendChild(btn("cx-btn p", "Abrir simulacro de 40", abrirSemana));
    } });

    var hech = pasos.filter(function (p) { return p.hecho; }).length;
    if (!pasos.length || hech === pasos.length) sec.appendChild(el("p", "cx-ok", "Listo por hoy."));
    else sec.appendChild(bar(pct(hech, pasos.length)));
    var ol = el("ol", "cx-steps");
    var sig = pasos.filter(function (p) { return !p.hecho; })[0];
    pasos.forEach(function (p) {
      var li = el("li", p.hecho ? "cx-step done" : p === sig ? "cx-step sig" : "cx-step");
      var hd = el("span", "cx-st-hd");
      hd.appendChild(el("span", "cx-st-n", p.hecho ? "✓" : String(pasos.indexOf(p) + 1)));
      hd.appendChild(el("strong", "cx-st-tit", p.t));
      if (p.hecho) hd.appendChild(sr("Hecho"));
      if (p.hecho || p === sig) {
        li.appendChild(hd);
        if (!p.hecho || p.abre) { var cu = el("div", "cx-st-c"); p.pinta(cu); li.appendChild(cu); }
      } else {
        /* los pasos que faltan quedan plegados: a la vista solo el que sigue */
        var dt = el("details"), sm = el("summary");
        sm.appendChild(hd); dt.appendChild(sm);
        dt.open = UI.paso === p.t;
        dt.addEventListener("toggle", function () { if (dt.open) UI.paso = p.t; else if (UI.paso === p.t) UI.paso = ""; });
        var cd = el("div", "cx-st-c"); p.pinta(cd); dt.appendChild(cd);
        li.appendChild(dt);
      }
      ol.appendChild(li);
    });
    if (pasos.length) sec.appendChild(ol);

    var aj = el("details", "cx-aj");
    aj.appendChild(el("summary", "", "Ajustar mi plan"));
    aj.open = UI.ajOpen;
    aj.addEventListener("toggle", function () { UI.ajOpen = aj.open; });
    aj.appendChild(field("Examen", EXAMS.map(function (e) {
      return radio("cx-px", EX[e], x === e, function () { cambiarPlan({ x: e }); }, "cx-px-" + e);
    })));
    aj.appendChild(field("Tamaño", [[10, "Corto 10"], [20, "Normal 20"], [40, "Largo 40"]].map(function (o) {
      return radio("cx-pt", o[1], tam === o[0], function () { cambiarPlan({ tam: o[0] }); }, "cx-pt-" + o[0]);
    })));
    sec.appendChild(aj);
    return sec;
  }

  /* ---------- mensajes con el hub (postMessage a window.parent) ---------- */
  function hubHola() { hubEnviar({ med: "entrenador", t: "hola" }); }
  function hubArrancar() {
    try { HUB.emb = window.parent !== window; } catch (e) { HUB.emb = false; }
    if (!HUB.emb) return;
    hubHola();
    setTimeout(function () { if (!HUB.ok) hubHola(); }, 1000);
    setTimeout(function () { if (!HUB.ok) hubHola(); }, 3000);
  }
  function hubRecibe(ev) {
    if (!HUB.emb || ev.source !== window.parent) return;
    var d = ev.data;
    if (!d || typeof d !== "object" || d.med !== "entrenador" || d.t !== "listo") return;
    HUB.ok = true;
    HUB.practica = d.practica === true;
    if (scr === "home") home("", false);
  }

  /* ---------- inicio ---------- */
  /* foco: undefined = título; "plan" = plan de hoy; false = no mover el foco (se restaura el que había) */
  function enfocar(h1, foco, fd) {
    var t = null;
    if (foco === "plan") t = root.querySelector('[data-f="plan"]');
    else if (foco === false) t = fd ? root.querySelector('[data-f="' + fd + '"]') : null;
    if (!t && foco !== false) t = h1;
    if (t) t.focus();
  }
  function home(msg, foco) {
    var act = document.activeElement, fd = null;
    if (root && act && root.contains(act) && act.getAttribute) fd = act.getAttribute("data-f");
    stopTimer(); S = null; scr = "home"; clearRoot();
    var wrap = el("div", "cx-wrap");
    var h1 = el("h1", "cx-h1", "Entrenador ENARM, MIR y USMLE"); h1.tabIndex = -1;
    wrap.appendChild(h1);
    if (UI.err) {
      var ec = el("section", "cx-card");
      var ep = el("p", "cx-err", UI.err); ep.setAttribute("role", "alert");
      ec.appendChild(ep);
      if (UI.retry) ec.appendChild(btn("cx-btn p", "Reintentar", function () { var f = UI.retry; UI.err = ""; UI.retry = null; f(); }));
      wrap.appendChild(ec);
    }
    if (msg) wrap.appendChild(msgEl(msg));
    spaceMsg(wrap);
    if (!IDX) {
      if (!UI.err) wrap.appendChild(msgEl("Cargando…"));
      root.appendChild(wrap);
      enfocar(h1, foco, fd);
      return;
    }
    var sv = savedSim();
    if (sv) {
      var sc0 = el("section", "cx-card");
      sc0.appendChild(el("h2", "", "Tienes un simulacro a medias"));
      sc0.appendChild(el("p", "cx-hint", sv.title + " · " + sv.items.length + " preguntas"));
      if (sv.pausa) {
        sc0.appendChild(el("p", "cx-msg", "En pausa. Quedan " + fmtT(Math.max(0, Math.ceil((sv.endAt - sv.pausa) / 1000))) + ". El reloj no corre hasta que sigas."));
      }
      var r0 = el("div", "cx-row");
      r0.appendChild(btn("cx-btn p", "Seguir el simulacro", resumeSim));
      r0.appendChild(btn("cx-btn", "Descartarlo", function () { dropSim(); home("Simulacro descartado."); }));
      sc0.appendChild(r0);
      wrap.appendChild(sc0);
    }

    var R = readProg().r, ids = Object.keys(R), okN = ids.filter(function (id) { return R[id].ok; }).length;
    var fails = ids.length - okN;
    wrap.appendChild(planCard(R));

    /* dos accesos: simulacro y lo fallado */
    var acc = el("div", "cx-acc");
    if (IDX.esp.length > 1) acc.appendChild(btnArte("cx-ac", "diana", "Simulacro", "Hasta 280 preguntas con reloj", function () { simSetup(null); }));
    if (fails) acc.appendChild(btnArte("cx-ac rep", "expediente", "Repasar las que fallé", fails + (fails === 1 ? " pregunta" : " preguntas"), repasar));
    if (acc.firstChild) wrap.appendChild(acc);

    var fx = el("div", "cx-row cx-exsel");
    fx.setAttribute("role", "group");
    fx.setAttribute("aria-label", "Examen");
    [["todos", "Todos"], ["enarm", "ENARM"], ["mir", "MIR"], ["usmle", "USMLE"]].forEach(function (o) {
      var b = btn("cx-chip" + (UI.exam === o[0] ? " on" : ""), o[1]);
      b.setAttribute("aria-pressed", UI.exam === o[0] ? "true" : "false");
      b.setAttribute("data-f", "ex-" + o[0]);
      b.addEventListener("click", function () { UI.exam = o[0]; home("", false); });
      fx.appendChild(b);
    });
    var ss = el("section", "cx-sec");
    var sh = el("div", "cx-sh");
    sh.appendChild(el("h2", "", "Practicar por especialidad"));
    sh.appendChild(fx);
    ss.appendChild(sh);
    if (ids.length) ss.appendChild(el("p", "cx-hint", "Llevas " + ids.length + " de " + totalPreg() + " preguntas y " + pct(okN, ids.length) + " % de aciertos."));
    var dd = debilidades(R), lista = IDX.esp.slice();
    /* con respuestas, primero lo que más fallas; sin ellas, de la A a la Z */
    if (ids.length) lista.sort(function (a, b) { return dd[b.id] - dd[a.id] || a.n.localeCompare(b.n, "es"); });
    else lista.sort(function (a, b) { return a.n.localeCompare(b.n, "es"); });
    var grid = el("div", "cx-grid");
    lista.forEach(function (e) {
      var st = espStat(e.id, R), ab = UI.esp === e.id;
      var c = el("div", "cx-esp" + (ab ? " on" : ""));
      var b = btnArte("cx-et", e.n, e.n, st.cont ? st.cont + " de " + st.n : st.n + " preguntas", function () { UI.esp = ab ? "" : e.id; home("", false); });
      b.setAttribute("aria-expanded", ab ? "true" : "false");
      b.setAttribute("data-f", "esp-" + e.id);
      c.appendChild(b);
      if (st.cont) c.appendChild(bar(pct(st.cont, st.n)));
      if (ab) {
        var bx = el("div", "cx-eb");
        if (st.cont) bx.appendChild(el("p", "cx-hint", pct(st.ok, st.cont) + " % de aciertos" + (st.cont >= 5 && pct(st.ok, st.cont) < 60 ? ", por reforzar" : "")));
        var row = el("div", "cx-row");
        row.appendChild(btn("cx-btn p", "Practicar", function () { practicar(e.id); }));
        row.appendChild(btn("cx-btn", "Simulacro", function () { simSetup(e.id); }));
        bx.appendChild(row);
        c.appendChild(bx);
      }
      grid.appendChild(c);
    });
    ss.appendChild(grid);
    wrap.appendChild(ss);

    var sims = readProg().s.slice(-5).reverse();
    if (sims.length) {
      var hs = el("details", "cx-aj");
      hs.appendChild(el("summary", "", "Últimos simulacros"));
      var ul = el("ul", "cx-sims");
      sims.forEach(function (s) {
        var txt = (EX[s.x] || s.x) + " · " + dateStr(s.u) + " · " + s.n + " preguntas · " + pct(s.ok, s.n) + " % · " + fmtT(s.seg);
        var baja = peorEsp(s.e);
        if (baja) txt += " · más baja: " + espName(baja.id) + " (" + baja.p + " %)";
        ul.appendChild(el("li", "", txt));
      });
      hs.appendChild(ul);
      wrap.appendChild(hs);
    }

    wrap.appendChild(el("p", "cx-pie", "Casos ficticios y originales †, con sus fuentes en cada pregunta. Para estudiar, no para atender pacientes."));
    root.appendChild(wrap);
    enfocar(h1, foco, fd);
  }

  /* ---------- teclado: A–E / 1–5 eligen, Enter sigue ---------- */
  function onKey(e) {
    if (scr !== "quiz" || !S || S.pausa || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    var it = cur();
    if (!it) return;
    if (e.key === "Enter") {
      if ((tag === "BUTTON" && !(t.classList && t.classList.contains("cx-op"))) || tag === "A") return;
      e.preventDefault();
      if (S.kind === "sim") { if (S.i < S.items.length - 1) go(S.i + 1); return; }
      if (S.done[it.q.id]) next();
      return;
    }
    if (/^[a-e1-5]$/i.test(e.key)) {
      var k = /[a-e]/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : Number(e.key) - 1;
      if (k < it.q.o.length) { e.preventDefault(); pick(k); }
    }
  }

  /* ---------- arranque ---------- */
  /* modo claro u oscuro elegido en la app (el botón guarda carrera-theme); sin elección, el del aparato */
  function tema() {
    var v = null;
    try { v = localStorage.getItem("carrera-theme"); } catch (e) {}
    if (v === "dark" || v === "light") document.documentElement.setAttribute("data-theme", v);
  }
  tema();
  window.addEventListener("storage", function (e) { if (e.key === "carrera-theme") tema(); });

  function boot() {
    UI.err = "";
    if (!root) {
      var app = document.getElementById("app");
      if (!app) { app = el("div"); app.id = "app"; document.body.appendChild(app); }
      root = el("div", "cx");
      app.appendChild(root);
      document.addEventListener("keydown", onKey);
      document.addEventListener("visibilitychange", tick);
      window.addEventListener("message", hubRecibe);
      hubArrancar();
    }
    clearRoot();
    var l = msgEl("Cargando…");
    root.appendChild(l);
    loadIndex().then(function () {
      var o = savedSim();
      /* en pausa no se vence: el reloj está detenido */
      if (o && !o.pausa && o.endAt <= Date.now()) return resumeSim();
      home("");
    }, function (e) { setErr(e, boot); });
  }

  if (window.__cxPrueba) {
    window.__cxPrueba.api = {
      toca: toca,
      califica: califica,
      pickCases: pickCases,
      debilidad: function (id, R) { return debilidades(R || readProg().r)[id]; },
      armarPlan: buildPlan
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
