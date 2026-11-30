"""Arma el «Examen de Gastro: diagnóstico, clasificación y tratamiento» y lo agrega al Material extra de 5º.

Uso:
  python3 tools-extra/patch_examen_gastro.py <carpeta del sitio> [--artefacto]

- Las preguntas viven en tools-extra/examen_gastro/p01.py … pNN.py (lista Q de tuplas:
  tema, tipo dx/cl/tx, caso, pregunta, [correcta, 3 distractores], explicación, apartado).
  Los temas son los 28 del Repaso Gastro Completo (s5/gastro); lo que no viene de las guías lleva †.
- La página se arma con el diseño del Examen de práctica del Bloque III (<sitio>/s5/examen-bloque-iii),
  pero el tema (que muchas veces ES el diagnóstico) se oculta hasta responder: antes solo se ve
  si la pregunta es de diagnóstico, clasificación o tratamiento.
- Escribe <sitio>/s5/examen-gastro-dx-tx/index.html. En el repo las fuentes van locales; con
  --artefacto, por Google Fonts (como las demás guías de la copia del artefacto).
- Lo agrega a EXTRA de <sitio>/s5/index.html y, en el hub (<sitio>/index.html y app.html), a la lista
  de guías, al buscador (FT) y a Otros materiales (MAT). Idempotente.
Después: node tools-estudio/banco.js, python3 tools-xmat/patch_xmat.py y firmar (tools-subrayar/firmar.py).
"""
import sys, os, re, html, json, glob, runpy, unicodedata

ID = "examen-gastro-dx-tx"
TITLE = "Examen de Gastro: diagnóstico, clasificación y tratamiento"
FONT_LOCAL = '<link rel="stylesheet" href="../../fonts/gaa65f3420f.css">'
FONT_GOOGLE = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
               '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
               '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700'
               '&family=IBM+Plex+Mono:wght@400;500&family=Source+Sans+3:wght@400;600&display=swap">')
AQUI = os.path.dirname(os.path.abspath(__file__))

site = sys.argv[1]
artefacto = "--artefacto" in sys.argv[2:]

# ---- preguntas ----
Q = []
for f in sorted(glob.glob(os.path.join(AQUI, "examen_gastro", "p[0-9][0-9].py"))):
    Q += runpy.run_path(f)["Q"]

rb_html = open(os.path.join(site, "s5", "gastro", "index.html"), encoding="utf-8").read()
RB = json.loads(re.search(r"window\.RB=(\{.*?\});?\s*</script>", rb_html, re.S).group(1))
temas = [t for t in RB["topics"]]
tid = [t["id"] for t in temas]
vistos = set()
for i, (t, k, c, q, o, e, s) in enumerate(Q):
    assert t in tid, f"tema desconocido {t} en la pregunta {i}"
    assert k in ("dx", "cl", "tx"), f"tipo {k} en la pregunta {i}"
    assert len(o) == 4 and len(set(o)) == 4 and all(x.strip() for x in o), f"opciones mal en {i}: {q[:60]}"
    assert q.strip() and e.strip() and s.strip(), f"falta texto en {i}"
    assert q not in vistos, f"pregunta repetida: {q[:60]}"
    vistos.add(q)
falta = [t for t in tid if not any(x[0] == t for x in Q)]
assert not falta, f"temas sin preguntas: {falta}"


def strip(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def fuente(t):
    """Cita corta del artículo del tema: primer autor (o grupo) y año."""
    s = strip(t.get("src", ""))
    year = (re.findall(r"\b(20[0-3]\d|19\d\d)\b", s) or [""])[0]
    m = re.match(r"\s*([^,.;]+?)\s+Faculty", s) or re.match(r"\s*([A-ZÁÉÍÓÚÑ][\w’'\-]+(?:-[A-Z][\w’'\-]+)?)", s)
    autor = m.group(1) if m else s[:30]
    if autor == "Le" and s.startswith("Le Berre"):
        autor = "Le Berre"
    if "(AMG)" in t["title"] or "Asociación Mexicana" in s:
        autor += " (AMG)"
    return f"{autor} {year}".strip()


TEMAS = {t["id"]: strip(t["title"]) for t in temas}
FUENTES = {t["id"]: f"Repaso Gastro Completo · {fuente(t)}" for t in temas}
BLOQUES = [{"id": b["id"], "n": b["name"], "t": [t["id"] for t in temas if t.get("block") == b["id"]]} for b in RB["blocks"]]

js = lambda v: json.dumps(v, ensure_ascii=False)
lineas = [js({"t": t, "k": k, "c": bool(c), "q": q, "o": o, "e": e, "s": s}) for (t, k, c, q, o, e, s) in Q]
data = ("<script>\n"
        "// Examen de Gastro: diagnóstico, clasificación y tratamiento de los 28 temas del Repaso Gastro Completo.\n"
        "// Fuente: tools-extra/examen_gastro/ (patch_examen_gastro.py). La opción correcta es o[0]; la página las baraja.\n"
        "// k: dx = diagnóstico, cl = clasificación, tx = tratamiento. c: caso clínico. † = no viene de las guías.\n"
        f"const TEMAS = {js(TEMAS)};\n"
        f"const FUENTES = {js(FUENTES)};\n"
        f"const BLOQUES = {js(BLOQUES)};\n"
        'const TIPOS = {"dx":"Diagnóstico","cl":"Clasificación","tx":"Tratamiento"};\n'
        "const PREGUNTAS = [\n" + ",\n".join(lineas) + "\n];\n</script>")
assert "</script" not in data[8:-9].lower()

# ---- página: diseño del examen del Bloque III ----
page = open(os.path.join(site, "s5", "examen-bloque-iii", "index.html"), encoding="utf-8").read()


def rep(old, new, n=1):
    global page
    c = page.count(old)
    assert c == n, f"esperaba {n} vez/veces y encontré {c}: {old[:70]}"
    page = page.replace(old, new)


page = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", page)
page = re.sub(r'<link rel="stylesheet" href="(?:https://fonts\.googleapis\.com/[^"]*|\.\./\.\./fonts/[^"]*)">',
              FONT_GOOGLE if artefacto else FONT_LOCAL, page, count=1)
rep("<title>Examen Bloque III</title>", f"<title>Examen de Gastro</title>")
page = re.sub(r'<header class="report">[\s\S]*?</header>', lambda m: f'''<header class="report">
    <div class="eyebrow">Gastro LMR3053 · Todo el curso · Examen de práctica</div>
    <h1>{TITLE}</h1>
    <p class="ref">Los 28 temas del Repaso Gastro Completo (esófago y estómago, intestino, hígado, vía biliar y páncreas), con preguntas enfocadas en lo que más preguntan: cómo se diagnostica, cómo se clasifica y cómo se trata. Casos clínicos cortos; el tema no aparece hasta que respondes, para no regalar el diagnóstico.</p>
    <div class="panel" aria-label="Bloques">
      {"".join(f'<span class="chip">{html.escape(b["n"])}</span>' for b in BLOQUES)}<span class="chip">Diagnóstico</span><span class="chip">Clasificación</span><span class="chip">Tratamiento</span>
    </div>
    <div class="tools" id="tools" aria-label="Sonido y temporizador"></div>
  </header>''', page, count=1)
page = re.sub(r"<footer>[\s\S]*?</footer>", "<footer>Cada explicación cita el tema y el apartado del Repaso Gastro Completo de donde sale; † marca lo que no viene de las guías. Tu avance, tu récord y el Pomodoro se guardan en este navegador.</footer>", page, count=1)

# bloque de datos
bloques = re.findall(r"<script>[\s\S]*?</script>", page)
viejo = next(b for b in bloques if "const PREGUNTAS" in b)
page = page.replace(viejo, data)

# lógica
rep('const KEY = "examen-bloque-3-v1";', 'const KEY = "examen-gastro-dxtx-v1";')
rep('lsGet("eb3-record")', 'lsGet("egx-record")')
rep('lsSet("eb3-record"', 'lsSet("egx-record"')

ini_a = page.index("  function renderInicio() {")
ini_b = page.index("  function renderPregunta() {")
page = page[:ini_a] + r'''  function renderInicio() {
    const prev = load();
    const cuenta = (f) => PREGUNTAS.filter(f).length;
    const conteo = {};
    PREGUNTAS.forEach((p) => { conteo[p.t] = (conteo[p.t] || 0) + 1; });
    const nTipo = (k) => cuenta((p) => p.k === k);
    app.innerHTML = `
      <section class="card start enter">
        <h2>Elige cómo estudiar</h2>
        <p>${PREGUNTAS.length} preguntas de opción múltiple de los ${Object.keys(TEMAS).length} temas de Gastro: ${nTipo("dx")} de diagnóstico, ${nTipo("cl")} de clasificación y ${nTipo("tx")} de tratamiento, ${cuenta((p) => p.c)} de ellas con un caso clínico corto. Antes de responder solo ves si la pregunta es de diagnóstico, clasificación o tratamiento; el tema aparece al contestar, junto con la explicación y el apartado de la guía de donde sale. Lo marcado con † no viene de las guías.</p>
        <div class="modes">
          ${prev && !prev.done && prev.ans.some((a) => a !== null) ? `<button class="mode" id="seguir"><b>Continuar donde me quedé</b><span>${prev.ans.filter((a) => a !== null).length} de ${prev.ids.length} respondidas</span></button>` : ""}
          <button class="mode main" id="simu"><b>Simulacro</b><span>40 preguntas revueltas de todos los temas (al menos una por tema)</span></button>
          <button class="mode" data-k="dx"><b>Solo diagnóstico</b><span>Las ${nTipo("dx")} preguntas de cómo se diagnostica, en orden aleatorio</span></button>
          <button class="mode" data-k="cl"><b>Solo clasificación</b><span>Las ${nTipo("cl")} preguntas de escalas, criterios y gravedad</span></button>
          <button class="mode" data-k="tx"><b>Solo tratamiento</b><span>Las ${nTipo("tx")} preguntas de qué hacer y con qué</span></button>
          <button class="mode" id="azar"><b>Examen completo</b><span>Las ${PREGUNTAS.length} preguntas en orden aleatorio</span></button>
        </div>
        <h2 style="font-size:18px">O practica un parcial</h2>
        <div class="modes">
          ${BLOQUES.map((b) => `<button class="mode" data-b="${b.id}"><b>${esc(b.n)}</b><span>${cuenta((p) => b.t.includes(p.t))} preguntas de ${b.t.length} temas</span></button>`).join("")}
        </div>
        <h2 style="font-size:18px">O un tema</h2>
        <div class="tablewrap"><table>
          <thead><tr><th>Tema</th><th style="text-align:right">Preguntas</th><th></th></tr></thead>
          <tbody>${BLOQUES.map((b) => `<tr><td colspan="3"><span class="topic">${esc(b.n)}</span></td></tr>` + b.t.map((k) => `<tr><td>${esc(TEMAS[k])}</td><td class="n">${conteo[k] || 0}</td><td style="text-align:right"><button class="btn ghost sm" data-tema="${k}">Practicar</button></td></tr>`).join("")).join("")}</tbody>
        </table></div>
        <p class="hint">Atajos: teclas 1–4 o A–D para responder, Enter para avanzar.</p>
      </section>
      <section class="card game-promo enter">
        <div class="eyebrow">Juego · con música</div>
        <h2>Contrarreloj de Gastro</h2>
        <p>60 segundos con las mismas ${PREGUNTAS.length} preguntas. Cada acierto suma puntos y +2 s; las rachas multiplican (×2, ×3, ×4). Cada error resta 4 s y te enseña la respuesta.${mejor() ? ` Tu récord: <strong class="mono">${mejor()}</strong> pts.` : ""}</p>
        <div class="btns"><button class="btn bili" id="jugar">Jugar Contrarreloj</button></div>
      </section>`;
    const todos = PREGUNTAS.map((_, i) => i);
    document.getElementById("azar").onclick = () => nuevo(todos, true);
    document.getElementById("simu").onclick = () => nuevo(simulacro(40), true);
    app.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => nuevo(todos.filter((i) => PREGUNTAS[i].k === b.dataset.k), true));
    app.querySelectorAll("[data-b]").forEach((b) => b.onclick = () => { const B = BLOQUES.find((x) => x.id === b.dataset.b); nuevo(todos.filter((i) => B.t.includes(PREGUNTAS[i].t)), true); });
    app.querySelectorAll("[data-tema]").forEach((b) => b.onclick = () => nuevo(todos.filter((i) => PREGUNTAS[i].t === b.dataset.tema), true));
    document.getElementById("jugar").onclick = iniciarJuego;
    const s = document.getElementById("seguir");
    if (s) s.onclick = () => { S = prev; render(); };
  }

''' + page[ini_b:]

# el tema (a menudo el diagnóstico) solo se ve después de responder
rep('<div class="qhead"><span class="topic">${esc(TEMAS[p.t])}</span>${p.c ? `<span class="tag">Caso clínico</span>` : ""}</div>',
    '<div class="qhead">${elegido !== null ? `<span class="topic">${esc(TEMAS[p.t])}</span>` : ""}<span class="tag">${TIPOS[p.k]}</span>${p.c ? `<span class="tag">Caso clínico</span>` : ""}</div>')
rep('''        <span class="topic">${esc(TEMAS[p.t])}</span>
        <p class="qtext">''', '''        <div class="qhead">${el !== null ? `<span class="topic">${esc(TEMAS[p.t])}</span>` : ""}<span class="tag">${TIPOS[p.k]}</span></div>
        <p class="qtext">''')
rep("Conviene repasar los artículos de los temas en rojo antes del examen.", "Conviene repasar en la guía los temas en rojo antes del examen.")
rep('const juicio = pct >= 90 ? "Vas listo para el parcial."', 'const juicio = pct >= 90 ? "Vas listo para el examen."')

# memoria de progreso: bien / mal / sin contestar por pregunta, repasar falladas (examen_gastro_memoria.py)
sys.path.insert(0, AQUI)
import examen_gastro_memoria
page = examen_gastro_memoria.memoria(page)
syncp = os.path.join(site, "sync.js")
if os.path.exists(syncp):
    sj = open(syncp, encoding="utf-8").read()
    open(syncp, "w", encoding="utf-8").write(examen_gastro_memoria.sync(sj))

dst = os.path.join(site, "s5", ID, "index.html")
os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, "w", encoding="utf-8").write(page)
nq, nt = len(Q), len(TEMAS)
print("escribí", dst, "·", nq, "preguntas,", nt, "temas")


def fold(s):
    s = unicodedata.normalize("NFD", html.unescape(s))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


text = " ".join([TITLE] + list(TEMAS.values()) + [" ".join([q, " ".join(o), e]) for (_, _, _, q, o, e, _) in Q])
words = " ".join(sorted(set(re.findall(r"[a-z]{4,}", fold(strip(text))))))

# ---- estante de 5º: Material extra ----
DESC = (f"{nq} preguntas de diagnóstico, clasificación y tratamiento de los {nt} temas del Repaso Gastro Completo: "
        "esófago y estómago, intestino, hígado, vía biliar y páncreas. Casos clínicos cortos, el tema oculto hasta "
        "responder, simulacro de 40, práctica por tipo, parcial o tema, juego Contrarreloj y Pomodoro.")
TAGS = ("examen practica gastro gastroenterologia diagnostico clasificacion tratamiento simulacro casos clinicos "
        "erge acalasia barrett ulcera dispepsia gastroparesia pylori sangrado diarrea celiaca crohn cuci colitis sii "
        "estrenimiento hemorragia hepaticas hepatitis autoinmune cbp masld cirrosis baveno litiasis colangitis tokio "
        "pancreatitis cancer contrarreloj pomodoro")
s5p = os.path.join(site, "s5", "index.html")
s = open(s5p, encoding="utf-8").read()
entry = (f'{{id:"{ID}",title:"{TITLE}",desc:"{DESC}",'
         f'stats:[["{nq}","preguntas"],["{nt}","temas"],["40","simulacro"]],tags:"{TAGS}"}}')
if f'{{id:"{ID}",' not in s:
    m = re.search(r'\{id:"quiz-hepatico"[^\n]*\}', s)
    s = s[:m.end()] + ",\n  " + entry + s[m.end():]
else:
    s = re.sub(rf'\{{id:"{ID}",[^\n]*?tags:"[^"]*"\}}', lambda _: entry, s)
open(s5p, "w", encoding="utf-8").write(s)
print("EXTRA de 5º:", s5p)

# ---- hub: lista de guías, buscador y Otros materiales ----
G = f' {{id:"{ID}",sem:5,color:"#1e6a4e",area:"Gastroenterología",title:"{TITLE}",temas:{nt},stats:[],feat:[],toc:[]}}'
MAT = f'    {{id:"{ID}",title:"{TITLE}",kind:"artifact",subject:"Gastroenterología",fromSem:5,src:"s5/{ID}/index.html"}},'
for name in ("index.html", "app.html"):
    p = os.path.join(site, name)
    if not os.path.exists(p):
        continue
    h = open(p, encoding="utf-8").read()
    if f'{{id:"{ID}",sem:5' not in h:
        m = re.search(r'\{id:"quiz-hepatico",sem:5[^\n]*\}', h)
        h = h[:m.end()] + ",\n" + G + h[m.end():]
    if f'"{ID}": "' not in h:
        m = re.search(r'"quiz-hepatico": "[^"]*"', h)
        h = h[:m.end()] + f', "{ID}": "{words}"' + h[m.end():]
    else:
        h = re.sub(rf'"{ID}": "[^"]*"', lambda _: f'"{ID}": "{words}"', h)
    if f'{{id:"{ID}",title:' not in h:
        m = re.search(r'\n    \{id:"quiz-hepatico",title:[^\n]*\n', h)
        h = h[:m.end()] + MAT + "\n" + h[m.end():]
    open(p, "w", encoding="utf-8").write(h)
    print("hub:", p)
