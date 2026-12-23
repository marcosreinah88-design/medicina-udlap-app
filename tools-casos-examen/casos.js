/* Casos clínicos ENARM · MIR · USMLE (casos.js). Prefijo de clase cx-.
   Datos: indice.json al abrir la página; <especialidad>.json solo al elegir una especialidad (o al simular).
   Avance: localStorage "carrera-banco-casos" (r = respuestas por pregunta, s = últimos 30 simulacros).
   Simulacro a medias: sessionStorage "carrera-banco-casos-sim".
   Todo el texto de los datos va con textContent (sin innerHTML, sin eval, sin alert/confirm). */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me) return;
  var BASE = me.src.replace(/[^\/]*$/, "");
  var KEY = "carrera-banco-casos";
  var SKEY = "carrera-banco-casos-sim";
  var LET = "ABCDE";
  var EX = { enarm: "ENARM", mir: "MIR", usmle: "USMLE" };
  var PACE = { enarm: 64, mir: 77, usmle: 90 };
  var EXAMS = ["enarm", "mir", "usmle"];

  var root = null, scr = "", IDX = null, DATA = {}, LOAD = {}, S = null, TM = null;
  var UI = { exam: "todos", simExam: "enarm", simSel: null, simN: 20, msg: "", err: "", retry: null, noSpace: false, solo: false };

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
  function radio(name, text, on, fn, f) {
    var l = el("label", "cx-opt"), i = el("input");
    i.type = "radio"; i.name = name; i.checked = !!on;
    if (f) i.setAttribute("data-f", f);
    i.addEventListener("change", function () { if (i.checked) fn(); });
    l.appendChild(i); l.appendChild(document.createTextNode(" " + text));
    return l;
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
    t.appendChild(btn("cx-link", "Inicio", function () { S = null; stopTimer(); home(); }));
    t.appendChild(el("span", "cx-mode", kicker));
    return t;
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
  function totalPreg() {
    var t = 0;
    (IDX ? IDX.esp : []).forEach(function (e) { EXAMS.forEach(function (x) { t += (e.preg || {})[x] || 0; }); });
    return t;
  }
  function okEx(c, ex) { return !ex || ex === "todos" || c.x === ex; }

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
    saveProg(function (p) {
      list.forEach(function (x) {
        var prev = p.r[x[0]] || { n: 0 };
        p.r[x[0]] = { u: Date.now(), n: (prev.n || 0) + (x[2] || !prev.n ? 1 : 0), ok: x[1] ? 1 : 0 };
      });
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

  /* ---------- ordenar y armar sesiones ---------- */
  function status(q, R) { var x = R[q.id]; return !x ? "nueva" : (x.ok ? "bien" : "mal"); }
  /* casos: nuevas primero, luego falladas, luego acertadas; cada caso con sus preguntas juntas y en orden */
  function orderGroups(cases, R) {
    var g = { nueva: [], mal: [], bien: [] };
    cases.forEach(function (c) {
      var sts = c.qs.map(function (q) { return status(q, R); });
      var k = sts.every(function (s) { return s === "nueva"; }) ? "nueva"
        : sts.indexOf("mal") >= 0 ? "mal"
        : sts.indexOf("nueva") >= 0 ? "nueva" : "bien";
      g[k].push({ c: c, qs: c.qs });
    });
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
  /* simulacro: casos al azar; se acepta pasarse por 1 o 2 preguntas; nunca se parte un caso */
  function pickCases(cases, want) {
    var a = shuffle(cases.slice()), out = [], tot = 0;
    for (var i = 0; i < a.length && tot < want; i++) {
      var n = a[i].qs.length;
      if (tot + n <= want || tot + n - want <= 2) { out.push(a[i]); tot += n; }
    }
    return out;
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
    if (!items.length) return home(o.msg || "No hay preguntas con esos filtros.");
    S = {
      kind: o.kind, title: o.title, exam: o.exam || "", pace: o.pace || 0,
      endAt: o.endAt || 0, startAt: o.startAt || Date.now(), items: items,
      i: 0, ans: {}, perm: {}, cnt: {}, done: {}, marks: {}, fin: 0, askFin: false, auto: false, foc: "q"
    };
    if (o.saved) {
      S.ans = o.saved.ans || {};
      S.perm = o.saved.perm || {};
      (o.saved.marks || []).forEach(function (id) { S.marks[id] = true; });
      S.i = Math.min(Math.max(0, o.saved.i | 0), items.length - 1);
    }
    UI.err = ""; UI.msg = "";
    if (S.kind === "sim") {
      if (remain() <= 0) return submitSim(true);
      saveSim();
      startTimer();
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
  /* run: muestra «busy», ejecuta la tarea y arranca la sesión o vuelve al inicio con el mensaje */
  function run(busy, task, retry) {
    UI.err = ""; UI.retry = retry;
    var p = el("p", "cx-msg", busy);
    p.setAttribute("role", "status");
    root.appendChild(p);
    return Promise.resolve().then(task).then(function (o) {
      if (o.groups) startSession(o); else home(o.msg || "");
    }, function (e) { setErr(e, retry); });
  }
  function setErr(e, retry) {
    UI.err = e && e.message === "formato"
      ? "El archivo de casos no tiene el formato esperado. Avisa a quien mantiene la página."
      : "No pude cargar los casos. Revisa tu conexión y vuelve a intentar.";
    UI.retry = retry;
    if (scr === "home" || !IDX) home(""); else home("");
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
    c.appendChild(el("p", "cx-hint", "Ritmo por pregunta: ENARM 64 s (280 preguntas en 5 h), MIR 77 s (210 en 4 h 30 min), USMLE 90 s (bloques de 20 en 30 min). La cuenta sigue aunque cambies de app o se apague la pantalla. Puedes salir y seguir después."));
    c.appendChild(field("Examen", EXAMS.map(function (x) {
      return radio("cx-sx", EX[x], UI.simExam === x, function () { UI.simExam = x; drawSetup("[data-f='cx-sx-" + x + "']"); }, "cx-sx-" + x);
    })));
    c.appendChild(field("Especialidades", IDX.esp.map(function (e) {
      var n = (e.preg || {})[ex] || 0;
      return check(e.n + " · " + n + " preguntas " + EX[ex], !!UI.simSel[e.id] && n > 0, function (v) {
        UI.simSel[e.id] = v; drawSetup("[data-f='cx-sp-" + e.id + "']");
      }, n === 0, "cx-sp-" + e.id);
    })));
    c.appendChild(field("¿Cuántas preguntas?", [[10, "10"], [20, "20"], [40, "40"], [0, "Todas las que haya"]].map(function (o) {
      return radio("cx-sn", o[1], UI.simN === o[0], function () { UI.simN = o[0]; drawSetup("[data-f='cx-sn-" + o[0] + "']"); }, "cx-sn-" + o[0]);
    })));
    var avail = allEsp().filter(function (id) { return UI.simSel[id]; }).reduce(function (a, id) { return a + ((espInfo(id).preg || {})[ex] || 0); }, 0);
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
    run("Cargando casos…", function () {
      return loadMany(ids).then(function () {
        var cs = [];
        ids.forEach(function (id) { DATA[id].casos.forEach(function (c) { if (c.x === ex) cs.push(c); }); });
        var picked = pickCases(cs, UI.simN > 0 ? UI.simN : Infinity);
        var n = picked.reduce(function (a, c) { return a + c.qs.length; }, 0);
        if (!n) return { msg: "No hay casos de " + EX[ex] + " en estas especialidades." };
        var now = Date.now();
        return { kind: "sim", title: "Simulacro · " + EX[ex], exam: ex, pace: PACE[ex],
          groups: picked.map(function (c) { return { c: c, qs: c.qs }; }),
          startAt: now, endAt: now + n * PACE[ex] * 1000 };
      });
    }, startSim);
  }
  function remain() { return S && S.kind === "sim" ? Math.max(0, Math.ceil((S.endAt - Date.now()) / 1000)) : 0; }
  function startTimer() { stopTimer(); TM = setInterval(tick, 1000); }
  function stopTimer() { if (TM) { clearInterval(TM); TM = null; } }
  function tick() {
    if (!S || S.kind !== "sim" || S.fin) return stopTimer();
    var t = root && root.querySelector("[data-cx-t]");
    if (t) t.textContent = fmtT(remain());
    if (remain() <= 0) submitSim(true);
  }
  function saveSim() {
    if (!S || S.kind !== "sim" || S.fin) return;
    try {
      sessionStorage.setItem(SKEY, JSON.stringify({
        v: 1, title: S.title, exam: S.exam, pace: S.pace, startAt: S.startAt, endAt: S.endAt, i: S.i,
        ans: S.ans, perm: S.perm,
        marks: Object.keys(S.marks).filter(function (k) { return S.marks[k]; }),
        items: S.items.map(function (it) { return [it.c._esp, it.c.id, it.q.id]; })
      }));
    } catch (e) {}
  }
  function savedSim() {
    try {
      var o = JSON.parse(sessionStorage.getItem(SKEY) || "null");
      return o && o.v === 1 && Array.isArray(o.items) && o.items.length ? o : null;
    } catch (e) { return null; }
  }
  function dropSim() { try { sessionStorage.removeItem(SKEY); } catch (e) {} }
  function resumeSim() {
    var o = savedSim();
    if (!o) return home("");
    run("Recuperando tu simulacro…", function () {
      var ids = [];
      o.items.forEach(function (x) { if (ids.indexOf(x[0]) < 0) ids.push(x[0]); });
      return loadMany(ids).then(function () {
        var groups = [], last = "";
        o.items.forEach(function (x) {
          var c = null, q = null;
          (DATA[x[0]] ? DATA[x[0]].casos : []).forEach(function (cc) { if (cc.id === x[1]) c = cc; });
          if (c) c.qs.forEach(function (qq) { if (qq.id === x[2]) q = qq; });
          if (!c || !q) throw new Error("saved");
          var key = x[0] + "|" + x[1];
          if (key !== last) { groups.push({ c: c, qs: [] }); last = key; }
          groups[groups.length - 1].qs.push(q);
        });
        return { kind: "sim", title: o.title, exam: o.exam, pace: o.pace, groups: groups, startAt: o.startAt, endAt: o.endAt, saved: o };
      });
    }, resumeSim).catch(function (e) {
      if (e && e.message === "saved") { dropSim(); return { msg: "No pude recuperar el simulacro: los casos cambiaron. Empieza uno nuevo." }; }
      throw e;
    });
  }
  function submitSim(auto) {
    if (!S || S.kind !== "sim" || S.fin) return;
    S.fin = Date.now(); S.auto = !!auto;
    stopTimer();
    var list = [];
    S.items.forEach(function (it) {
      var id = it.q.id;
      if (S.ans[id] !== undefined) list.push([id, S.ans[id] === 0, !S.cnt[id]]);
      S.cnt[id] = 1;
    });
    recordAnswers(list);
    var r = resumen();
    addSim({ id: String(Date.now()), x: S.exam, n: r.n, ok: r.ok, seg: Math.round((Math.min(S.fin, S.endAt) - S.startAt) / 1000), u: Date.now() });
    dropSim();
    showResult();
  }
  function entregar() {
    if (!S) return;
    var u = S.items.filter(function (it) { return S.ans[it.q.id] === undefined; }).length;
    if (u > 0 && !S.askFin) { S.askFin = true; S.foc = "fb"; return drawQuiz(); }
    submitSim(false);
  }

  /* ---------- práctica ---------- */
  function pick(p) {
    var it = cur();
    if (!it) return;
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
    if (!S) return;
    var it = cur();
    if (!it) return;
    if (S.kind !== "sim" && !S.done[it.q.id]) return;
    if (S.i < S.items.length - 1) { S.i++; S.foc = "q"; S.askFin = false; saveSim(); return drawQuiz(); }
    if (S.kind !== "sim") showResult();
  }
  function go(i) {
    if (!S || i < 0 || i >= S.items.length) return;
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
    top.appendChild(btn("cx-link", sim ? "Salir (se guarda)" : "Salir", function () { S = null; stopTimer(); home(""); }));
    top.appendChild(el("span", "cx-mode", sim ? "Simulacro · " + EX[S.exam] : "Práctica"));
    if (sim) { var tm = el("span", "cx-timer", fmtT(remain())); tm.setAttribute("data-cx-t", ""); top.appendChild(tm); }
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
    if (sim) wrap.appendChild(mapa());

    var card = el("section", "cx-card");
    card.setAttribute("aria-label", "Pregunta");
    card.appendChild(vineta(it));
    var h = el("h2", "cx-q", q.q); h.tabIndex = -1; h.setAttribute("data-f", "q");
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

    var nav = el("nav", "cx-nav");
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

    var temas = [], tmap = {};
    S.items.forEach(function (it) {
      var t = it.q.t || "Sin tema";
      if (!tmap[t]) { tmap[t] = { t: t, ok: 0, n: 0 }; temas.push(tmap[t]); }
      tmap[t].n++;
      if (S.ans[it.q.id] === 0) tmap[t].ok++;
    });
    var tb = el("section", "cx-card");
    tb.appendChild(el("h2", "", "Aciertos por tema"));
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
      startSession({ kind: "practica", title: S.title + " · falladas", groups: groupsFromItems(bad) });
    }));
    act.appendChild(btn("cx-btn", "Inicio", function () { S = null; home(""); }));
    wrap.appendChild(act);

    root.appendChild(wrap);
    h.focus();
  }

  /* ---------- inicio ---------- */
  function home(msg) {
    stopTimer(); S = null; scr = "home"; clearRoot();
    var wrap = el("div", "cx-wrap");
    var hd = el("header", "cx-card");
    hd.appendChild(el("p", "cx-kick", "Banco de casos clínicos"));
    var h1 = el("h1", "", "Casos clínicos ENARM · MIR · USMLE"); h1.tabIndex = -1;
    hd.appendChild(h1);
    hd.appendChild(el("p", "cx-note", "Casos ficticios y originales †, escritos con guías públicas (citadas en cada pregunta). Para estudiar, no para atender pacientes."));
    wrap.appendChild(hd);
    if (UI.err) {
      var ec = el("section", "cx-card");
      var ep = el("p", "cx-err", UI.err); ep.setAttribute("role", "alert");
      ec.appendChild(ep);
      if (UI.retry) ec.appendChild(btn("cx-btn p", "Reintentar", function () { var f = UI.retry; UI.err = ""; UI.retry = null; f(); }));
      wrap.appendChild(ec);
    }
    if (msg) { var m = el("p", "cx-msg", msg); m.setAttribute("role", "status"); wrap.appendChild(m); }
    spaceMsg(wrap);
    if (!IDX) {
      if (!UI.err) { var ld = el("p", "cx-msg", "Cargando…"); ld.setAttribute("role", "status"); wrap.appendChild(ld); }
      root.appendChild(wrap);
      h1.focus();
      return;
    }
    var sv = savedSim();
    if (sv) {
      var sc0 = el("section", "cx-card");
      sc0.appendChild(el("h2", "", "Tienes un simulacro a medias"));
      sc0.appendChild(el("p", "cx-hint", sv.title + " · " + sv.items.length + " preguntas"));
      var r0 = el("div", "cx-row");
      r0.appendChild(btn("cx-btn p", "Seguir el simulacro", resumeSim));
      r0.appendChild(btn("cx-btn", "Descartarlo", function () { dropSim(); home("Simulacro descartado."); }));
      sc0.appendChild(r0);
      wrap.appendChild(sc0);
    }

    var R = readProg().r, ids = Object.keys(R), okN = ids.filter(function (id) { return R[id].ok; }).length;
    var fails = ids.length - okN;
    var sc = el("section", "cx-card");
    sc.setAttribute("aria-label", "Tu avance");
    var g = el("div", "cx-stats");
    g.appendChild(stat(ids.length + " de " + totalPreg(), "Preguntas contestadas"));
    g.appendChild(stat(ids.length ? pct(okN, ids.length) + " %" : "—", "Aciertos (último intento)"));
    g.appendChild(stat(String(fails), "Por repasar"));
    sc.appendChild(g);
    if (fails) sc.appendChild(btn("cx-btn p", "Repasar las que fallé (" + fails + ")", repasar));
    wrap.appendChild(sc);

    var fx = el("div", "cx-row cx-exsel");
    fx.setAttribute("role", "group");
    fx.setAttribute("aria-label", "Examen");
    [["todos", "Todos"], ["enarm", "ENARM"], ["mir", "MIR"], ["usmle", "USMLE"]].forEach(function (o) {
      var b = btn("cx-chip" + (UI.exam === o[0] ? " on" : ""), o[1]);
      b.setAttribute("aria-pressed", UI.exam === o[0] ? "true" : "false");
      b.setAttribute("data-f", "ex-" + o[0]);
      b.addEventListener("click", function () { UI.exam = o[0]; home(""); root.querySelector('[data-f="ex-' + o[0] + '"]').focus(); });
      fx.appendChild(b);
    });
    wrap.appendChild(fx);

    var sa = el("div", "cx-row");
    if (IDX.esp.length > 1) sa.appendChild(btn("cx-btn", "Simulacro con varias especialidades", function () { simSetup(null); }));
    wrap.appendChild(sa);

    var ss = el("section", "cx-sec");
    ss.appendChild(el("h2", "", "Especialidades"));
    var grid = el("div", "cx-grid");
    IDX.esp.forEach(function (e) {
      var c = el("section", "cx-card cx-esp");
      c.appendChild(el("h3", "", e.n));
      var pr = e.preg || {};
      c.appendChild(el("p", "cx-hint", e.casos + " casos · ENARM " + (pr.enarm || 0) + " · MIR " + (pr.mir || 0) + " · USMLE " + (pr.usmle || 0) + " preguntas"));
      var st = espStat(e.id, R);
      if (e.p) {
        c.appendChild(el("p", "", "Contestadas " + st.cont + " de " + st.n));
        c.appendChild(bar(pct(st.cont, st.n)));
        c.appendChild(el("p", "", "Aciertos (último intento): " + (st.cont ? pct(st.ok, st.cont) + " %" : "—")));
      }
      var row = el("div", "cx-row");
      row.appendChild(btn("cx-btn p", "Practicar", function () { practicar(e.id); }));
      row.appendChild(btn("cx-btn", "Simulacro", function () { simSetup(e.id); }));
      c.appendChild(row);
      grid.appendChild(c);
    });
    ss.appendChild(grid);
    wrap.appendChild(ss);

    var sims = readProg().s.slice(-5).reverse();
    if (sims.length) {
      var hs = el("section", "cx-card");
      hs.appendChild(el("h2", "", "Últimos simulacros"));
      var ul = el("ul", "cx-sims");
      sims.forEach(function (s) {
        ul.appendChild(el("li", "", (EX[s.x] || s.x) + " · " + dateStr(s.u) + " · " + s.n + " preguntas · " + pct(s.ok, s.n) + " % · " + fmtT(s.seg)));
      });
      hs.appendChild(ul);
      wrap.appendChild(hs);
    }

    root.appendChild(wrap);
    h1.focus();
  }

  /* ---------- teclado: A–E / 1–5 eligen, Enter sigue ---------- */
  function onKey(e) {
    if (scr !== "quiz" || !S || e.altKey || e.ctrlKey || e.metaKey) return;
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
  function boot() {
    UI.err = "";
    if (!root) {
      var app = document.getElementById("app");
      if (!app) { app = el("div"); app.id = "app"; document.body.appendChild(app); }
      root = el("div", "cx");
      app.appendChild(root);
      document.addEventListener("keydown", onKey);
      document.addEventListener("visibilitychange", tick);
    }
    clearRoot();
    var l = el("p", "cx-msg", "Cargando…");
    l.setAttribute("role", "status");
    root.appendChild(l);
    loadIndex().then(function () {
      var o = savedSim();
      if (o && o.endAt <= Date.now()) return resumeSim();
      home("");
    }, function (e) { setErr(e, boot); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
