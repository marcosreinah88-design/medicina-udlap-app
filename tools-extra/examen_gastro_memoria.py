"""Memoria de progreso del Examen de Gastro dx/clasificación/tratamiento (pedido del usuario, 30 nov 2026).

«Lleva la cuenta de cuáles tuve bien y cuáles mal para luego repasarlas.»

- Por pregunta guarda intentos (n), aciertos (a), último resultado (l: 1 bien, 0 mal) y cuándo (u), en la
  llave de localStorage `examen-gastro-dxtx-mem-v1` ({p:{id:{n,a,l,u}}, z}). El id de cada pregunta es un
  hash de su texto, así que no cambia si se agregan o reordenan preguntas. z = momento en que se borró el
  progreso (la sincronización descarta lo anterior a z).
- Estados: sin contestar / fallada (la última vez mal) / dominada (la última vez bien).
- Inicio: contadores bien/mal/sin contestar, «Repasar falladas», «Solo sin contestar», avance por tema y
  «Borrar mi progreso» (dos toques, sin diálogos).
- Simulacro: primero falladas, luego sin contestar, luego lo ya visto en esta sesión y al final las
  dominadas (la más vieja primero). Dentro de cada grupo se reparte por tema. Las vistas en la sesión
  van en sessionStorage `egx-vistos`, así que no se repiten en la misma sesión.
- Resultados: tira numerada con cada pregunta en verde o rojo (tocar una fallada lleva a su explicación) y
  aviso de cuántas falladas quedan guardadas. Antes de responder se ve si la pregunta ya la fallaste
  (no revela el tema).
- También cuenta lo que respondes en el Contrarreloj.
- site/sync.js junta la llave pregunta por pregunta (gana el intento más reciente).

Uso: lo llama patch_examen_gastro.py. También se puede correr solo sobre una página ya armada:
  python3 tools-extra/examen_gastro_memoria.py <index.html> [<sync.js>]
Idempotente.
"""
import sys

MARCA = "/* memoria-egx */"
MEMKEY = "examen-gastro-dxtx-mem-v1"

CSS = """
/* memoria-egx */
.mine { display: grid; gap: 14px; }
.mine .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.mine .st { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; display: grid; gap: 2px; }
.mine .st b { font-family: var(--f-mono); font-size: 26px; line-height: 1.1; }
.mine .st span { font-size: 14px; color: var(--muted); }
.mine .st.ok b { color: var(--ok); } .mine .st.bad b { color: var(--bad); }
.mine .meter2 { display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: var(--line); }
.mine .meter2 i { display: block; height: 100%; }
.mine .meter2 .ok { background: var(--ok); } .mine .meter2 .bad { background: var(--bad); }
.mine .reset { justify-self: start; font-size: 13px; color: var(--muted); background: none; border: 0; padding: 4px 0; text-decoration: underline; cursor: pointer; }
.mine .reset.warn { color: var(--bad); font-weight: 600; }
.av { font-family: var(--f-mono); font-size: 13px; white-space: nowrap; }
.av .ok { color: var(--ok); } .av .bad { color: var(--bad); } .av .no { color: var(--muted); }
.tag.prev-bad { color: var(--bad); border-color: var(--bad); background: var(--bad-soft); }
.tag.prev-ok { color: var(--ok); border-color: var(--ok); background: var(--ok-soft); }
.strip { display: flex; flex-wrap: wrap; gap: 6px; }
.strip button { font-family: var(--f-mono); font-size: 13px; min-width: 34px; height: 30px; border-radius: 6px; border: 1px solid var(--line); background: var(--paper); color: var(--ink); cursor: default; }
.strip button.ok { background: var(--ok-soft); border-color: var(--ok); color: var(--ok); }
.strip button.bad { background: var(--bad-soft); border-color: var(--bad); color: var(--bad); font-weight: 600; cursor: pointer; }
.saved { font-size: 15px; color: var(--muted); margin: 0; }
@media (max-width: 480px) { .mine .st b { font-size: 22px; } }
"""

JS = MARCA + r"""
  // ---------- Mi progreso: bien / mal / sin contestar, por pregunta ----------
  const MEMKEY = "__MEMKEY__";
  const hq = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const QID = PREGUNTAS.map((p) => hq(p.q));
  const leerMem = () => { try { const m = JSON.parse(localStorage.getItem(MEMKEY)); if (m && typeof m === "object") return { p: m.p || {}, z: m.z || 0 }; } catch (e) {} return { p: {}, z: 0 }; };
  let MEM = leerMem();
  const saveMem = () => { try { localStorage.setItem(MEMKEY, JSON.stringify(MEM)); } catch (e) {} };
  const estado = (i) => { const r = MEM.p[QID[i]]; return !r ? "nuevo" : r.l ? "dom" : "fal"; };
  const VKEY = "egx-vistos";
  const vistos = () => { try { return new Set(JSON.parse(sessionStorage.getItem(VKEY)) || []); } catch (e) { return new Set(); } };
  function registrar(i, ok) {
    const id = QID[i], r = MEM.p[id] || (MEM.p[id] = { n: 0, a: 0, l: 0, u: 0 });
    r.n++; if (ok) r.a++; r.l = ok ? 1 : 0; r.u = Date.now();
    saveMem();
    try { const v = vistos(); v.add(id); sessionStorage.setItem(VKEY, JSON.stringify([...v])); } catch (e) {}
  }
  const cuentaEst = (ids) => { const c = { nuevo: 0, fal: 0, dom: 0 }; ids.forEach((i) => c[estado(i)]++); return c; };
  const conEst = (e) => PREGUNTAS.map((_, i) => i).filter((i) => estado(i) === e);
  // reparte por tema dentro de un grupo: una de cada tema, luego otra de cada tema…
  function porTurnos(ids) {
    const g = {};
    shuffle(ids).forEach((i) => (g[PREGUNTAS[i].t] = g[PREGUNTAS[i].t] || []).push(i));
    const out = [], filas = shuffle(Object.values(g));
    while (filas.some((f) => f.length)) filas.forEach((f) => { if (f.length) out.push(f.shift()); });
    return out;
  }
  // orden para armar un simulacro: falladas → sin contestar → ya vistas hoy → dominadas (la más vieja primero)
  function prioridad(ids) {
    const v = vistos(), G = [[], [], [], []];
    ids.forEach((i) => { const e = estado(i); G[e === "dom" ? 3 : v.has(QID[i]) ? 2 : e === "fal" ? 0 : 1].push(i); });
    G[3].sort((x, y) => (MEM.p[QID[x]].u || 0) - (MEM.p[QID[y]].u || 0));
    return porTurnos(G[0]).concat(porTurnos(G[1]), porTurnos(G[2]), G[3]);
  }
  function avanceTema(t) {
    const ids = PREGUNTAS.map((_, i) => i).filter((i) => PREGUNTAS[i].t === t), c = cuentaEst(ids);
    if (c.nuevo === ids.length) return `<span class="av"><span class="no">—</span></span>`;
    return `<span class="av" title="${c.dom} bien, ${c.fal} mal, ${c.nuevo} sin contestar"><span class="ok">✓${c.dom}</span> <span class="bad">✗${c.fal}</span></span>`;
  }
  function tagPrev(i) {
    const r = MEM.p[QID[i]];
    if (!r) return "";
    return r.l ? `<span class="tag prev-ok" title="${+r.a||0} de ${+r.n||0} bien">Ya la tuviste bien</span>` : `<span class="tag prev-bad" title="${+r.a||0} de ${+r.n||0} bien">La fallaste antes</span>`;
  }
  function tarjetaProgreso() {
    const N = PREGUNTAS.length, c = cuentaEst(PREGUNTAS.map((_, i) => i));
    const pc = (x) => (x / N * 100).toFixed(2);
    return `
      <section class="card mine enter" aria-label="Mi progreso">
        <h2 style="margin:0">Mi progreso</h2>
        <div class="stats">
          <div class="st ok"><b>${c.dom}</b><span>bien</span></div>
          <div class="st bad"><b>${c.fal}</b><span>mal</span></div>
          <div class="st"><b>${c.nuevo}</b><span>sin contestar</span></div>
        </div>
        <div class="meter2" aria-hidden="true"><i class="ok" style="width:${pc(c.dom)}%"></i><i class="bad" style="width:${pc(c.fal)}%"></i></div>
        <div class="modes">
          <button class="mode ${c.fal ? "main" : ""}" id="m-fal" ${c.fal ? "" : "disabled"}><b>Repasar falladas</b><span>${c.fal ? `Las ${c.fal} que tuviste mal la última vez, revueltas` : "Aún no tienes preguntas falladas"}</span></button>
          <button class="mode" id="m-nuevo" ${c.nuevo ? "" : "disabled"}><b>Solo sin contestar</b><span>${c.nuevo ? `Las ${c.nuevo} que nunca has respondido` : "Ya respondiste todas"}</span></button>
        </div>
        <p class="hint" style="margin:0">Cuenta la última vez que respondiste cada pregunta (también en el Contrarreloj). Si una fallada la contestas bien, pasa a «bien».</p>
        ${c.nuevo < N ? `<button class="reset" id="m-reset">Borrar mi progreso</button>` : ""}
      </section>`;
  }
  function montarProgreso() {
    const f = document.getElementById("m-fal"), n = document.getElementById("m-nuevo"), r = document.getElementById("m-reset");
    if (f) f.onclick = () => nuevo(conEst("fal"), true);
    if (n) n.onclick = () => nuevo(conEst("nuevo"), true);
    if (r) r.onclick = () => {
      if (!r.classList.contains("warn")) { r.classList.add("warn"); r.textContent = "¿Seguro? Toca otra vez para borrar todo"; setTimeout(() => { if (r.isConnected) { r.classList.remove("warn"); r.textContent = "Borrar mi progreso"; } }, 4000); return; }
      MEM = { p: {}, z: Date.now() }; saveMem();
      try { sessionStorage.removeItem(VKEY); } catch (e) {}
      render();
    };
  }
  // la app sincroniza desde la página principal: si cambia la llave, se vuelve a leer
  addEventListener("storage", (e) => {
    if (e.key !== MEMKEY) return;
    MEM = leerMem();
    if (!G && !S) render();
  });
"""

REPL = [
    # bloque de memoria, justo después de shuffle
    ("  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };\n",
     None),
    # simulacro con prioridad
    ("""  function simulacro(n) {
    const porTema = {};
    shuffle(PREGUNTAS.map((_, i) => i)).forEach((i) => { (porTema[PREGUNTAS[i].t] = porTema[PREGUNTAS[i].t] || []).push(i); });
    const elegidas = [];
    Object.keys(porTema).forEach((t) => elegidas.push(porTema[t].shift()));
    const resto = shuffle([].concat(...Object.values(porTema)));
    return elegidas.concat(resto).slice(0, n);
  }""",
     """  // primero lo que fallaste, luego lo que no has contestado; no repite lo que ya viste en esta sesión
  function simulacro(n) {
    return prioridad(PREGUNTAS.map((_, i) => i)).slice(0, n);
  }"""),
    ('<button class="mode main" id="simu"><b>Simulacro</b><span>40 preguntas revueltas de todos los temas (al menos una por tema)</span></button>',
     '<button class="mode main" id="simu"><b>Simulacro</b><span>40 preguntas de todos los temas: primero las que fallaste, luego las que no has contestado, sin repetir las de esta sesión</span></button>'),
    # tarjeta de progreso arriba del inicio
    ("    app.innerHTML = `\n      <section class=\"card start enter\">",
     "    app.innerHTML = `${tarjetaProgreso()}\n      <section class=\"card start enter\">"),
    ("    const s = document.getElementById(\"seguir\");\n    if (s) s.onclick = () => { S = prev; render(); };\n  }",
     "    const s = document.getElementById(\"seguir\");\n    if (s) s.onclick = () => { S = prev; render(); };\n    montarProgreso();\n  }"),
    # avance por tema en la tabla del inicio
    ('<thead><tr><th>Tema</th><th style="text-align:right">Preguntas</th><th></th></tr></thead>',
     '<thead><tr><th>Tema</th><th style="text-align:right">Preguntas</th><th style="text-align:right">Mi avance</th><th></th></tr></thead>'),
    ('<tr><td colspan="3"><span class="topic">', '<tr><td colspan="4"><span class="topic">'),
    ('<td class="n">${conteo[k] || 0}</td>', '<td class="n">${conteo[k] || 0}</td><td style="text-align:right">${avanceTema(k)}</td>'),
    # registrar cada respuesta
    ("    S.ans[S.cur] = orig; save();\n", "    S.ans[S.cur] = orig; save();\n    registrar(S.ids[S.cur], orig === 0);\n"),
    ("    G.lock = true; G.cur.elegido = orig; G.n++;\n", "    G.lock = true; G.cur.elegido = orig; G.n++;\n    registrar(G.cur.id, orig === 0);\n"),
    # antes de responder: si ya la fallaste (no revela el tema)
    ('<span class="tag">${TIPOS[p.k]}</span>${p.c ? `<span class="tag">Caso clínico</span>` : ""}</div>',
     '<span class="tag">${TIPOS[p.k]}</span>${p.c ? `<span class="tag">Caso clínico</span>` : ""}${elegido === null ? tagPrev(id) : ""}</div>'),
    # resultados: cuáles fallaste
    ("        <p class=\"grade\">${juicio}</p>\n        <div class=\"tablewrap\">",
     "        <p class=\"grade\">${juicio}</p>\n"
     "        <div class=\"flabel eyebrow\" style=\"margin-top:4px\">Tus respuestas</div>\n"
     "        <div class=\"strip\" aria-label=\"Tus respuestas\">${S.ids.map((id, k) => `<button class=\"${S.ans[k] === 0 ? \"ok\" : \"bad\"}\" ${S.ans[k] === 0 ? 'tabindex=\"-1\" aria-label=\"' + (k + 1) + ': bien\"' : `data-r=\"${k}\" aria-label=\"${k + 1}: mal, ver explicación\"`}>${S.ans[k] === 0 ? \"✓\" : \"✗\"}${k + 1}</button>`).join(\"\")}</div>\n"
     "        ${errores.length ? `<p class=\"saved\">Fallaste ${errores.length}: quedan guardadas en «Repasar falladas» del inicio hasta que las contestes bien.</p>` : `<p class=\"saved\">Sin errores en este examen.</p>`}\n"
     "        <div class=\"tablewrap\">"),
    ("errores.map(({ id, k }) => {\n          const p = PREGUNTAS[id];\n          return `<div class=\"ritem\">\n            <span class=\"topic\">${esc(TEMAS[p.t])}</span>",
     "errores.map(({ id, k }) => {\n          const p = PREGUNTAS[id];\n          return `<div class=\"ritem\" id=\"r-${k}\">\n            <span class=\"topic\">Pregunta ${k + 1} · ${esc(TEMAS[p.t])}</span>"),
    ("    if (f) f.onclick = () => nuevo(errores.map((x) => x.id), true);\n",
     "    if (f) f.onclick = () => nuevo(errores.map((x) => x.id), true);\n"
     "    app.querySelectorAll(\"[data-r]\").forEach((b) => b.onclick = () => { const el = document.getElementById(\"r-\" + b.dataset.r); if (el) el.scrollIntoView({ behavior: matchMedia(\"(prefers-reduced-motion: reduce)\").matches ? \"auto\" : \"smooth\", block: \"start\" }); });\n"),
]


def memoria(page):
    if MARCA in page:
        return page
    for old, new in REPL:
        c = page.count(old)
        assert c == 1, f"esperaba 1 vez y encontré {c}: {old[:80]}"
        page = page.replace(old, old + JS.replace("__MEMKEY__", MEMKEY) if new is None else new)
    c = page.count("</style>")
    assert c >= 1
    page = page.replace("</style>", CSS + "</style>", 1)
    return page


SYNC_OLD = '      const byId=(x,y)=>'
SYNC_NEW = ('      /* examen de Gastro dx/cl/tx: por pregunta gana la respuesta más reciente; «borrar mi progreso» (z) descarta lo anterior */\n'
            f'      if(k==="{MEMKEY}"&&a&&b&&!Array.isArray(a)&&!Array.isArray(b)){{const z=Math.max(a.z||0,b.z||0),p={{}};'
            'for(const id of new Set([...Object.keys(a.p||{}),...Object.keys(b.p||{})])){const e=newer((a.p||{})[id],(b.p||{})[id]);if(e&&(e.u||0)>=z)p[id]=e}'
            'return JSON.stringify(Object.assign({},b,a,{p},z?{z}:{}))}\n')


def sync(js):
    if MEMKEY in js:
        return js
    assert js.count(SYNC_OLD) == 1, "no encontré dónde juntar la llave en sync.js"
    return js.replace(SYNC_OLD, SYNC_NEW + SYNC_OLD)


if __name__ == "__main__":
    p = sys.argv[1]
    s = open(p, encoding="utf-8").read()
    open(p, "w", encoding="utf-8").write(memoria(s))
    print("memoria:", p)
    if len(sys.argv) > 2:
        q = sys.argv[2]
        s = open(q, encoding="utf-8").read()
        open(q, "w", encoding="utf-8").write(sync(s))
        print("sync:", q)
