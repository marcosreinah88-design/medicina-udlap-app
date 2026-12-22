/* Bancos de examen de una materia (Carrera de Medicina).
   Uso en site/s6/<carpeta>/index.html:
     <div id="app"></div>
     <link rel=stylesheet href="../examenes/examen.css">
     <script src="../examenes/examen.js" data-m="neurologia" data-n="Neurología"></script>
   Datos: ../examenes/<m>.txt = base64 de iv(12) + AES-256-GCM de un JSON comprimido con gzip (mismo cifrado que AnKing).
   Clave: localStorage "carrera-anking-clave". Avance: localStorage "carrera-banco-<m>".
   Pruebas: si existe window.__BANCO se usa en vez de descargar y descifrar. */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me) return;
  var M = me.dataset.m || "banco";
  var MATERIA = me.dataset.n || "";
  var BASE = me.src.replace(/[^\/]*$/, "");
  var CK = "carrera-anking-clave";
  var KEY = "carrera-banco-" + M;
  var SALT = "medicina-udlap/anking/v1";
  var LET = "ABCDEFGH";

  var root = null, scr = "", S = null, DATA = null, ALL = [], CIPH = null, TM = null, LB = null;
  var UI = { parc: {}, cuan: 20, modo: "practica", dud: true, err: "", delAsk: false };

  /* ---------- utilidades DOM (sin innerHTML: todo texto va con textContent) ---------- */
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
  function sr(text) { return el("span", "bx-sr", text); }
  function kv(cls, label, text) {
    var p = el("p", cls);
    p.appendChild(el("b", "", label + " "));
    p.appendChild(document.createTextNode(String(text)));
    return p;
  }
  function stat(v, l) {
    var d = el("div", "bx-stat");
    d.appendChild(el("b", "", v));
    d.appendChild(el("span", "", l));
    return d;
  }
  function bar(p) {
    var b = el("div", "bx-bar"), s = el("span");
    s.style.width = Math.max(0, Math.min(100, p)) + "%";
    b.appendChild(s);
    return b;
  }
  function field(legend, kids) {
    var f = el("fieldset", "bx-fs");
    f.appendChild(el("legend", "", legend));
    kids.forEach(function (k) { f.appendChild(k); });
    return f;
  }
  function check(text, on, fn) {
    var l = el("label", "bx-opt"), i = el("input");
    i.type = "checkbox"; i.checked = !!on;
    i.addEventListener("change", function () { fn(i.checked); });
    l.appendChild(i); l.appendChild(document.createTextNode(text));
    return l;
  }
  function radio(name, text, on, fn) {
    var l = el("label", "bx-opt"), i = el("input");
    i.type = "radio"; i.name = name; i.checked = !!on;
    i.addEventListener("change", function () { if (i.checked) fn(); });
    l.appendChild(i); l.appendChild(document.createTextNode(text));
    return l;
  }
  function sec(title) { var s = el("section", "bx-sec"); s.appendChild(el("h2", "", title)); return s; }
  function clearRoot() { root.textContent = ""; }

  /* ---------- utilidades de datos ---------- */
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function fmtT(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; }
  function sameSet(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var x = a.slice().sort(function (p, q) { return p - q; }), y = b.slice().sort(function (p, q) { return p - q; });
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function dag(t) { t = String(t); return /†\s*$/.test(t) ? t : t + " †"; }
  function txtOps(idx, q) {
    if (!idx || !idx.length) return "Sin contestar";
    return idx.map(function (i) { return LET[i] + ") " + q.o[i]; }).join(" · ");
  }
  function cur() { return S && S.qs[S.i]; }
  function locked(q) { return S.mode === "practica" && !!S.done[q.id]; }
  function answered(q) {
    return !!S.done[q.id] || (S.mode === "examen" && !!(S.ans[q.id] && S.ans[q.id].length));
  }
  function estado(q, R) {
    if (!q.r.length) return "sin";
    var x = R[q.id];
    if (!x) return "nueva";
    return x.ok ? "bien" : "mal";
  }

  /* ---------- avance guardado (relee antes de escribir para no pisar) ---------- */
  function readRec() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && o.v === 1 && o.r && typeof o.r === "object") return o;
    } catch (e) {}
    return { v: 1, r: {} };
  }
  function writeRec(id, ok, first) {
    try {
      var cur = readRec(), prev = cur.r[id] || { n: 0 };
      cur.r[id] = { u: Date.now(), n: (prev.n || 0) + ((first || !prev.n) ? 1 : 0), ok: ok ? 1 : 0 };
      localStorage.setItem(KEY, JSON.stringify(cur));
    } catch (e) {}
  }
  function getKey() { try { return (localStorage.getItem(CK) || "").trim(); } catch (e) { return ""; } }
  function setKey(v) { try { localStorage.setItem(CK, v); } catch (e) {} }

  /* ---------- descifrado (igual que site/anki/anki.js) ---------- */
  function bytesOf(t) {
    var s = atob(String(t).trim()), u = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }
  async function openBank(bytes, pass) {
    if (!pass) throw new Error("nokey");
    var te = new TextEncoder();
    var ikm = await crypto.subtle.importKey("raw", te.encode(pass.trim()), "HKDF", false, ["deriveKey"]);
    var key = await crypto.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt: te.encode(SALT), info: te.encode("mazo") },
      ikm, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    var pt;
    try { pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12)); }
    catch (e) { throw new Error("badkey"); }
    var txt = await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    return JSON.parse(txt);
  }

  /* ---------- carga de datos ---------- */
  function useData(d) {
    if (!d || !Array.isArray(d.parciales)) throw new Error("formato");
    DATA = d; ALL = [];
    d.parciales.forEach(function (p) {
      p.qs = Array.isArray(p.qs) ? p.qs : [];
      p.qs.forEach(function (q) {
        q.o = Array.isArray(q.o) ? q.o : [];
        q.r = Array.isArray(q.r) ? q.r : [];
        q.img = Array.isArray(q.img) ? q.img : [];
        q._pid = p.id; q._pn = p.n || p.id;
        ALL.push(q);
      });
      if (!(p.id in UI.parc)) UI.parc[p.id] = true;
    });
    showHome("", false);
  }
  function fail(msg) {
    scr = "error"; clearRoot();
    var wrap = el("div", "bx-wrap"), c = el("section", "bx-card");
    var h = el("h1", "", MATERIA || M); h.tabIndex = -1;
    c.appendChild(h);
    c.appendChild(el("p", "bx-err", msg));
    wrap.appendChild(c); root.appendChild(wrap);
  }
  function askKey(err) {
    scr = "key"; clearRoot();
    var wrap = el("div", "bx-wrap"), c = el("section", "bx-card");
    c.appendChild(el("p", "bx-kick", "Banco de exámenes"));
    var h = el("h1", "", MATERIA || M); h.tabIndex = -1; c.appendChild(h);
    c.appendChild(el("p", "", "Este banco está cifrado porque trae preguntas de tus exámenes. Pega la misma clave que usas para AnKing."));
    var id = "bx-clave-" + M;
    var lab = el("label", "bx-lbl", "Clave de AnKing");
    lab.htmlFor = id;
    var inp = el("input", "bx-input");
    inp.type = "password"; inp.id = id; inp.autocomplete = "off"; inp.spellcheck = false;
    c.appendChild(lab); c.appendChild(inp);
    if (err) { var e = el("p", "bx-err", err); e.setAttribute("role", "alert"); c.appendChild(e); }
    var ab = btn("bx-btn p", "Abrir", function () {
      var v = inp.value.trim();
      if (!v) return askKey("Escribe la clave.");
      submitKey(v);
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ab.click(); } });
    c.appendChild(ab);
    wrap.appendChild(c); root.appendChild(wrap);
    inp.focus();
  }
  async function submitKey(v) {
    var d;
    try { d = await openBank(CIPH, v); }
    catch (e) { return askKey(e.message === "badkey" ? "Esa clave no abre el banco. Revísala." : "No se pudo abrir el banco."); }
    setKey(v);
    try { useData(d); } catch (e) { fail("El banco no tiene el formato esperado."); }
  }
  async function boot() {
    if (window.__BANCO) {
      try { useData(window.__BANCO); } catch (e) { fail("El banco no tiene el formato esperado."); }
      return;
    }
    try {
      var r = await fetch(BASE + M + ".txt", { cache: "no-cache" });
      if (!r.ok) throw new Error("http");
      CIPH = bytesOf(await r.text());
    } catch (e) { return fail("No encontré el banco de esta materia. Recarga la página; si sigue igual, avisa."); }
    var k = getKey();
    if (!k) return askKey("");
    var d;
    try { d = await openBank(CIPH, k); }
    catch (e) { return askKey(e.message === "badkey" ? "Esa clave no abre el banco. Revísala." : "No se pudo abrir el banco."); }
    try { useData(d); } catch (e) { fail("El banco no tiene el formato esperado."); }
  }

  /* ---------- estadísticas ---------- */
  function parcStats(filter) {
    var R = readRec().r, s = { n: 0, calif: 0, sin: 0, cont: 0, ok: 0, rec: 0, fail: [] };
    ALL.forEach(function (q) {
      if (!filter(q)) return;
      s.n++;
      if (!q.r.length) { s.sin++; return; }
      s.calif++;
      var x = R[q.id];
      if (x) { s.cont++; s.rec++; if (x.ok) s.ok++; else s.fail.push(q); }
    });
    return s;
  }

  /* ---------- pantalla de inicio ---------- */
  function poolArma() {
    return ALL.filter(function (q) { return UI.parc[q._pid] && (UI.dud || !q.dud); });
  }
  function ordenPractica(list) {
    var R = readRec().r, g = { nueva: [], mal: [], bien: [], sin: [] };
    list.forEach(function (q) { g[estado(q, R)].push(q); });
    return [].concat(shuffle(g.nueva), shuffle(g.mal), shuffle(g.bien), shuffle(g.sin));
  }
  function startParcial(p) {
    var pool = ALL.filter(function (q) { return q._pid === p.id && (UI.dud || !q.dud); });
    if (!pool.length) return showHome("Este parcial no tiene preguntas con los filtros actuales.", false);
    startSession(ordenPractica(pool), "practica", p.n || p.id);
  }
  function startRepaso() {
    var R = readRec().r;
    var pool = ALL.filter(function (q) { return estado(q, R) === "mal"; });
    if (!pool.length) return showHome("No tienes preguntas falladas.", false);
    startSession(shuffle(pool), "practica", "Repaso de falladas");
  }
  function empezar() {
    var names = (DATA.parciales || []).filter(function (p) { return UI.parc[p.id]; }).map(function (p) { return p.n || p.id; });
    if (!names.length) { UI.err = "Elige al menos un parcial."; return showHome("", false); }
    var pool = poolArma();
    if (!pool.length) { UI.err = "No hay preguntas con esos filtros."; return showHome("", false); }
    shuffle(pool);
    if (UI.cuan > 0) pool = pool.slice(0, UI.cuan);
    UI.err = "";
    startSession(pool, UI.modo, names.join(", "));
  }
  function borrar() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    UI.delAsk = false;
    showHome("Listo: se borró tu avance de esta materia.", false);
  }
  function cardParcial(p) {
    var s = parcStats(function (q) { return q._pid === p.id; });
    var c = el("section", "bx-card bx-pc");
    c.appendChild(el("h3", "", p.n || p.id));
    if (p.nota) c.appendChild(el("p", "bx-hint", p.nota));
    c.appendChild(el("p", "bx-hint", s.n + " preguntas" + (s.sin ? " · " + s.sin + " sin clave confirmada" : "")));
    c.appendChild(el("p", "", "Contestadas " + s.cont + " de " + s.calif));
    c.appendChild(bar(pct(s.cont, s.calif)));
    c.appendChild(el("p", "", "Aciertos (último intento): " + (s.rec ? pct(s.ok, s.rec) + " %" : "—")));
    c.appendChild(btn("bx-btn p", "Practicar", function () { startParcial(p); }));
    return c;
  }
  function showHome(msg, noFocus) {
    stopTimer(); S = null; scr = "home"; clearRoot();
    var all = parcStats(function () { return true; });
    var wrap = el("div", "bx-wrap");

    var hd = el("header", "bx-card");
    hd.appendChild(el("p", "bx-kick", "Banco de exámenes"));
    var h1 = el("h1", "", MATERIA || (DATA && DATA.n) || M); h1.tabIndex = -1;
    hd.appendChild(h1);
    hd.appendChild(el("p", "bx-hint", all.n + " preguntas en " + (DATA ? DATA.parciales.length : 0) + " parciales."));
    wrap.appendChild(hd);
    if (msg) { var m = el("p", "bx-msg", msg); m.setAttribute("role", "status"); wrap.appendChild(m); }

    var sc = el("section", "bx-card");
    sc.setAttribute("aria-label", "Tu avance");
    var g = el("div", "bx-stats");
    g.appendChild(stat(all.cont + " de " + all.calif, "Contestadas"));
    g.appendChild(stat(all.rec ? pct(all.ok, all.rec) + " %" : "—", "Aciertos (último intento)"));
    g.appendChild(stat(String(all.fail.length), "Por repasar"));
    sc.appendChild(g);
    if (all.sin) sc.appendChild(el("p", "bx-hint", all.sin + " preguntas sin clave confirmada no cuentan para el avance ni para el %."));
    if (all.fail.length) sc.appendChild(btn("bx-btn p", "Repasar las que fallé (" + all.fail.length + ")", startRepaso));
    wrap.appendChild(sc);

    var ps = sec("Parciales"), grid = el("div", "bx-grid");
    DATA.parciales.forEach(function (p) { grid.appendChild(cardParcial(p)); });
    ps.appendChild(grid);
    wrap.appendChild(ps);

    var arma = el("section", "bx-card");
    arma.appendChild(el("h2", "", "Arma tu examen"));
    arma.appendChild(field("Parciales", DATA.parciales.map(function (p) {
      return check(p.n || p.id, UI.parc[p.id], function (v) { UI.parc[p.id] = v; });
    })));
    arma.appendChild(field("¿Cuántas preguntas?", [[10, "10"], [20, "20"], [40, "40"], [0, "Todas"]].map(function (o) {
      return radio("bx-cuan-" + M, o[1], UI.cuan === o[0], function () { UI.cuan = o[0]; });
    })));
    arma.appendChild(field("Modo", [["practica", "Práctica (respuesta al momento)"], ["examen", "Examen (cronómetro, respuestas hasta el final)"]].map(function (o) {
      return radio("bx-modo-" + M, o[1], UI.modo === o[0], function () { UI.modo = o[0]; });
    })));
    arma.appendChild(check("Incluir preguntas dudosas", UI.dud, function (v) { UI.dud = v; }));
    if (UI.err) { var er = el("p", "bx-err", UI.err); er.setAttribute("role", "alert"); arma.appendChild(er); }
    arma.appendChild(btn("bx-btn p bx-wide", "Empezar", empezar));
    wrap.appendChild(arma);

    var av = el("section", "bx-card");
    av.appendChild(el("h2", "", "Tu avance"));
    if (!UI.delAsk) {
      av.appendChild(btn("bx-btn", "Borrar mi avance", function () { UI.delAsk = true; showHome("", true); }));
    } else {
      av.appendChild(el("p", "", "¿Borrar todo tu avance de esta materia? No se puede deshacer."));
      var row = el("div", "bx-row");
      row.appendChild(btn("bx-btn bx-danger", "Sí, borrar mi avance", borrar));
      var can = btn("bx-btn", "Cancelar", function () { UI.delAsk = false; showHome("", true); });
      can.setAttribute("data-f", "cancel");
      row.appendChild(can);
      av.appendChild(row);
    }
    wrap.appendChild(av);

    root.appendChild(wrap);
    var target = UI.delAsk ? root.querySelector('[data-f="cancel"]') : (noFocus ? null : h1);
    if (target) target.focus();
  }

  /* ---------- sesión ---------- */
  function startSession(list, modo, label) {
    S = { mode: modo, label: label, qs: list, i: 0, ans: {}, done: {}, cnt: {}, t0: Date.now(), fin: 0, foc: "q", askFin: false, tmEl: null };
    scr = "quiz";
    stopTimer();
    if (modo === "examen") startTimer();
    drawQuiz();
  }
  function elapsed() { return S ? Math.floor((Date.now() - S.t0) / 1000) : 0; }
  function startTimer() {
    stopTimer();
    TM = setInterval(function () {
      if (S && S.tmEl && S.tmEl.isConnected) S.tmEl.textContent = fmtT(elapsed());
    }, 1000);
  }
  function stopTimer() { if (TM) { clearInterval(TM); TM = null; } }
  function first(id) {
    if (S.cnt[id]) return false;
    S.cnt[id] = 1;
    return true;
  }
  /* Práctica: fija la respuesta y la guarda (si tiene clave). */
  function cerrar(q) {
    S.done[q.id] = true;
    if (q.r.length) writeRec(q.id, sameSet(S.ans[q.id] || [], q.r), first(q.id));
  }
  /* Examen: guarda lo contestado (la última elección de cada pregunta). */
  function persist() {
    if (!S || S.mode !== "examen") return;
    S.qs.forEach(function (q) {
      var a = S.ans[q.id];
      if (q.r.length && a && a.length) writeRec(q.id, sameSet(a, q.r), first(q.id));
    });
  }
  function pick(i) {
    var q = cur();
    if (!q || i >= q.o.length || locked(q)) return;
    var sel = (S.ans[q.id] || []).slice();
    if (q.k === "multi") {
      var p = sel.indexOf(i);
      if (p >= 0) sel.splice(p, 1); else sel.push(i);
      sel.sort(function (a, b) { return a - b; });
    } else {
      sel = [i];
    }
    if (sel.length) S.ans[q.id] = sel; else delete S.ans[q.id];
    S.foc = "o" + i;
    if (S.mode === "practica" && q.k !== "multi") cerrar(q);
    drawQuiz();
  }
  function comprobar(q) {
    if (!q || locked(q) || !(S.ans[q.id] || []).length) return;
    cerrar(q);
    S.foc = "fb";
    drawQuiz();
  }
  function next() {
    if (!S) return;
    var q = cur();
    if (!q) return;
    if (S.mode === "practica" && !locked(q)) return;
    if (S.i < S.qs.length - 1) { S.i++; S.foc = "q"; S.askFin = false; return drawQuiz(); }
    if (S.mode === "practica") showResult();
  }
  function salir() { persist(); showHome("", false); }
  function terminar() {
    var u = S.qs.filter(function (q) { return !answered(q); }).length;
    if (u && !S.askFin) { S.askFin = true; S.foc = "fb"; return drawQuiz(); }
    finish();
  }
  function finish() { S.fin = Date.now(); stopTimer(); showResult(); }

  function fillFeedback(fb, q, sel) {
    var calif = q.r.length > 0, ok = calif && sameSet(sel, q.r);
    var head = el("p", "bx-res " + (!calif ? "neu" : ok ? "ok" : "bad"),
      !calif ? "Sin clave confirmada" : ok ? "✓ Correcto" : "✗ Incorrecto");
    fb.appendChild(head);
    if (calif && !ok) fb.appendChild(kv("bx-conf", "Tu respuesta:", txtOps(sel, q)));
    if (calif) fb.appendChild(kv("bx-okline", "Respuesta correcta:", txtOps(q.r, q)));
    var box = el("div", "bx-box");
    box.appendChild(kv("bx-tm", "Tema:", q.t || "Sin tema"));
    if (q.e) box.appendChild(el("p", "bx-exp", dag(q.e)));
    if (q.n) box.appendChild(el("p", "bx-nota", q.n));
    if (q.conf) box.appendChild(kv("bx-conf", "De dónde sale la respuesta:", q.conf));
    if (q.gen) box.appendChild(el("p", "bx-conf", "Tu banco traía esta pregunta sin opciones: las incorrectas se agregaron para practicar †."));
    fb.appendChild(box);
  }

  function drawQuiz() {
    scr = "quiz"; clearRoot();
    var q = cur();
    if (!q) return showResult();
    var n = S.qs.length, isEx = S.mode === "examen", lk = locked(q), calif = q.r.length > 0;
    var sel = S.ans[q.id] || [];
    var wrap = el("div", "bx-wrap");

    var top = el("div", "bx-top");
    top.appendChild(btn("bx-link", "Salir", salir));
    top.appendChild(el("span", "bx-mode", isEx ? "Examen" : "Práctica"));
    if (isEx) { S.tmEl = el("span", "bx-timer", fmtT(elapsed())); top.appendChild(S.tmEl); }
    wrap.appendChild(top);

    var pr = el("div", "bx-prog");
    pr.setAttribute("role", "progressbar");
    pr.setAttribute("aria-label", "Avance");
    pr.setAttribute("aria-valuemin", "0");
    pr.setAttribute("aria-valuemax", String(n));
    pr.setAttribute("aria-valuenow", String(S.i + 1));
    pr.setAttribute("aria-valuetext", "Pregunta " + (S.i + 1) + " de " + n);
    var pb = el("span"); pb.style.width = pct(S.i + 1, n) + "%";
    pr.appendChild(pb);
    wrap.appendChild(pr);

    var meta = el("div", "bx-meta");
    meta.appendChild(el("span", "bx-num", "Pregunta " + (S.i + 1) + " de " + n));
    meta.appendChild(el("span", "", q._pn));
    wrap.appendChild(meta);

    var card = el("section", "bx-card");
    card.setAttribute("aria-label", "Pregunta");
    if (q.dud) card.appendChild(el("p", "bx-dud", "Respuesta por confirmar"));
    var h = el("h2", "bx-q", q.q); h.tabIndex = -1; h.setAttribute("data-f", "q");
    card.appendChild(h);
    if (q.k === "multi") card.appendChild(el("p", "bx-hint", "Elige todas las opciones que correspondan."));

    var imgs = q.img.filter(function (s) { return /^data:image\//.test(String(s)); });
    if (imgs.length) {
      var ig = el("div", "bx-imgs");
      imgs.forEach(function (src, j) {
        var b = btn("bx-img", "");
        b.setAttribute("aria-label", "Ampliar imagen " + (j + 1) + " de " + imgs.length);
        var im = el("img");
        im.src = src; im.alt = "Imagen " + (j + 1) + " de la pregunta";
        b.appendChild(im);
        b.addEventListener("click", function () { openLb(src, b); });
        ig.appendChild(b);
      });
      card.appendChild(ig);
    }

    var ops = el("div", "bx-ops");
    ops.setAttribute("role", "group");
    ops.setAttribute("aria-label", "Opciones de respuesta");
    q.o.forEach(function (t, i) {
      var isSel = sel.indexOf(i) >= 0, isOk = calif && q.r.indexOf(i) >= 0;
      var b = btn("bx-op", "");
      b.setAttribute("data-f", "o" + i);
      if (q.k === "multi") b.setAttribute("aria-pressed", isSel ? "true" : "false");
      if (lk) b.setAttribute("aria-disabled", "true");
      if (lk && calif) {
        if (isOk) b.classList.add("ok");
        else if (isSel) b.classList.add("no");
      } else if (lk && isSel) {
        b.classList.add("neu");
      } else if (isSel) {
        b.classList.add("sel");
      }
      b.appendChild(el("span", "bx-let", LET[i]));
      b.appendChild(el("span", "bx-txt", t));
      if (lk && calif) {
        if (isOk) { b.appendChild(el("span", "bx-mk", "✓")); b.appendChild(sr(" (correcta)")); }
        else if (isSel) { b.appendChild(el("span", "bx-mk", "✗")); b.appendChild(sr(" (tu respuesta, incorrecta)")); }
      }
      b.addEventListener("click", function () { pick(i); });
      ops.appendChild(b);
    });
    card.appendChild(ops);

    if (S.mode === "practica" && q.k === "multi" && !lk) {
      var cb = btn("bx-btn p", "Comprobar", function () { comprobar(q); });
      cb.setAttribute("data-f", "comp");
      if (!sel.length) cb.setAttribute("aria-disabled", "true");
      card.appendChild(cb);
    }

    var fb = el("div", "bx-fb");
    fb.setAttribute("aria-live", "polite");
    fb.setAttribute("role", "status");
    fb.tabIndex = -1;
    fb.setAttribute("data-f", "fb");
    if (lk) {
      fillFeedback(fb, q, sel);
    } else if (isEx) {
      fb.appendChild(el("p", "bx-hint", sel.length ? "Elegiste: " + sel.map(function (i) { return LET[i]; }).join(", ") + ". Puedes cambiarla." : "Sin respuesta todavía."));
      if (S.askFin) {
        var u = S.qs.filter(function (x) { return !answered(x); }).length;
        var cf = el("div", "bx-box");
        cf.appendChild(el("p", "bx-err", "Te faltan " + u + " por contestar. ¿Terminar así?"));
        var row = el("div", "bx-row");
        row.appendChild(btn("bx-btn p", "Sí, terminar", finish));
        row.appendChild(btn("bx-btn", "Seguir contestando", function () { S.askFin = false; S.foc = "q"; drawQuiz(); }));
        cf.appendChild(row);
        fb.appendChild(cf);
      }
    }
    card.appendChild(fb);
    wrap.appendChild(card);

    var nav = el("nav", "bx-nav");
    nav.setAttribute("aria-label", "Navegación de preguntas");
    if (isEx) {
      var a = btn("bx-btn", "Anterior", function () {
        if (S.i > 0) { S.i--; S.foc = "q"; S.askFin = false; drawQuiz(); }
      });
      if (S.i === 0) a.setAttribute("aria-disabled", "true");
      var s = btn("bx-btn p", "Siguiente", next);
      if (S.i >= n - 1) s.setAttribute("aria-disabled", "true");
      nav.appendChild(a);
      nav.appendChild(s);
      nav.appendChild(btn("bx-btn", "Terminar", terminar));
    } else if (lk) {
      nav.appendChild(btn("bx-btn p", S.i >= n - 1 ? "Ver resultado" : "Siguiente", next));
    }
    wrap.appendChild(nav);

    root.appendChild(wrap);
    var f = S.foc; S.foc = "";
    var t = f && root.querySelector('[data-f="' + f + '"]');
    (t || h).focus();
  }

  /* ---------- resultado ---------- */
  function showResult() {
    stopTimer(); persist();
    scr = "result"; clearRoot();
    var list = S.qs, calif = list.filter(function (q) { return q.r.length > 0; });
    var ok = 0, sinC = 0, fall = [], temas = [], tmap = {};
    calif.forEach(function (q) {
      var t = q.t || "Sin tema";
      if (!tmap[t]) { tmap[t] = { t: t, ok: 0, tot: 0 }; temas.push(tmap[t]); }
      tmap[t].tot++;
      var sel = S.ans[q.id] || [], resp = answered(q);
      if (!resp) sinC++;
      if (resp && sameSet(sel, q.r)) { ok++; tmap[t].ok++; }
      else fall.push({ q: q, sel: sel });
    });
    var sinCl = list.length - calif.length;
    var wrap = el("div", "bx-wrap");
    wrap.appendChild(el("p", "bx-kick", S.label + " · " + (S.mode === "examen" ? "Examen" : "Práctica")));
    var h = el("h1", "", "Resultado"); h.tabIndex = -1; wrap.appendChild(h);

    var card = el("section", "bx-card");
    card.appendChild(el("p", "bx-big", calif.length ? pct(ok, calif.length) + " %" : "—"));
    card.appendChild(el("p", "", ok + " de " + calif.length + " aciertos en las preguntas con clave confirmada."));
    if (S.mode === "examen") {
      card.appendChild(el("p", "", "Tiempo: " + fmtT(Math.round(((S.fin || Date.now()) - S.t0) / 1000))));
      if (sinC) card.appendChild(el("p", "", "Sin contestar: " + sinC));
    }
    if (sinCl) card.appendChild(el("p", "bx-hint", sinCl + " sin clave confirmada: no cuentan."));
    wrap.appendChild(card);

    if (temas.length) {
      var tb = sec("Aciertos por tema");
      temas.forEach(function (T) {
        var row = el("div", "bx-tema");
        var hd = el("div", "bx-tema-hd");
        hd.appendChild(el("span", "", T.t));
        hd.appendChild(el("span", "bx-num", T.ok + " de " + T.tot));
        row.appendChild(hd);
        row.appendChild(bar(pct(T.ok, T.tot)));
        tb.appendChild(row);
      });
      wrap.appendChild(tb);
    }

    var fz = sec("Preguntas falladas (" + fall.length + ")");
    if (!fall.length) fz.appendChild(el("p", "bx-ok-msg", "No hubo falladas."));
    fall.forEach(function (f) {
      var q = f.q, it = el("div", "bx-li");
      it.appendChild(el("p", "bx-tm", q.t || "Sin tema"));
      it.appendChild(el("h3", "", q.q));
      it.appendChild(kv("bx-conf", "Tu respuesta:", txtOps(f.sel, q)));
      it.appendChild(kv("bx-okline", "Respuesta correcta:", txtOps(q.r, q)));
      if (q.e) it.appendChild(el("p", "bx-exp", dag(q.e)));
      if (q.n) it.appendChild(el("p", "bx-nota", q.n));
      if (q.conf) it.appendChild(kv("bx-conf", "De dónde sale la respuesta:", q.conf));
      if (q.gen) it.appendChild(el("p", "bx-conf", "Tu banco traía esta pregunta sin opciones: las incorrectas se agregaron para practicar †."));
      fz.appendChild(it);
    });
    wrap.appendChild(fz);

    var label = S.label, repetir = fall.map(function (f) { return f.q; });
    var act = el("nav", "bx-nav");
    if (repetir.length) act.appendChild(btn("bx-btn p", "Repetir las falladas", function () {
      startSession(shuffle(repetir.slice()), "practica", label + " · falladas");
    }));
    act.appendChild(btn("bx-btn", "Inicio", function () { showHome("", false); }));
    wrap.appendChild(act);

    root.appendChild(wrap);
    h.focus();
  }

  /* ---------- ampliar imagen ---------- */
  function openLb(src, from) {
    closeLb(true);
    var o = el("div", "bx bx-lb");
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Imagen ampliada");
    var im = el("img");
    im.src = src; im.alt = "Imagen ampliada de la pregunta";
    var x = btn("bx-btn", "Cerrar", function () { closeLb(false); });
    o.appendChild(im);
    o.appendChild(x);
    o.addEventListener("click", function (e) { if (e.target === o) closeLb(false); });
    document.body.appendChild(o);
    LB = { node: o, from: from };
    x.focus();
  }
  function closeLb(silent) {
    if (!LB) return;
    var f = LB.from;
    if (LB.node.parentNode) LB.node.parentNode.removeChild(LB.node);
    LB = null;
    if (!silent && f && f.isConnected) f.focus();
  }

  /* ---------- teclado: A-F / 1-6 eligen, Enter sigue ---------- */
  function onKey(e) {
    if (LB) { if (e.key === "Escape") { e.preventDefault(); closeLb(false); } return; }
    if (scr !== "quiz" || !S || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    var q = cur();
    if (!q) return;
    if (e.key === "Enter") {
      /* Enter sobre un botón (Siguiente, Comprobar…) lo activa solo; sobre una opción sigue o comprueba, nunca la alterna */
      if ((tag === "BUTTON" && !t.classList.contains("bx-op")) || tag === "A") return;
      e.preventDefault();
      if (S.mode === "practica" && q.k === "multi" && !locked(q)) return comprobar(q);
      if (locked(q) || S.mode === "examen") next();
      return;
    }
    if (/^[a-f1-6]$/i.test(e.key)) {
      var k = /[a-f]/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : Number(e.key) - 1;
      if (k < q.o.length) { e.preventDefault(); pick(k); }
    }
  }

  /* ---------- arranque ---------- */
  function init() {
    var app = document.getElementById("app");
    if (!app) { app = el("div"); app.id = "app"; document.body.appendChild(app); }
    root = el("div", "bx");
    app.appendChild(root);
    var l = el("p", "bx-msg", "Cargando banco…");
    l.setAttribute("role", "status");
    root.appendChild(l);
    document.addEventListener("keydown", onKey);
    boot();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
