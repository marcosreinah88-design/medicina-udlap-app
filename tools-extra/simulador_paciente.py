"""Simulador de casos Gastro: el paciente dibujado (SVG propio) en lugar del monitor.

Cada caso recibe c["ap"] = {"s": "m"|"f", "e": edad, "k": [hallazgos]} sacado SOLO de lo que el
alumno ya ve (paciente, motivo, historia y signos vitales), nunca del tema, para no regalar el
diagnóstico. La página dibuja al paciente en su cama según esos datos y deja los signos vitales
como texto compacto.
"""
import re
import unicodedata


def _fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def _visible(txt):
    """Quita lo negado: corta cada cláusula en «sin», «ni», «niega», «no»."""
    out = []
    for cl in re.split(r"[.;:()]", _fold(txt)):  # lo que sigue a una negación en la misma frase se descarta
        cl = re.split(r"\b(sin|ni|niega|niegan|no|afebril|normal|normales)\b", cl)[0]
        out.append(cl)
    return " | ".join(out)


R = {
    "ict": r"ictericia|icteric|escleras amarill|piel amarill|coluria",
    "asc": r"ascitis|perimetro abdominal|abdomen (globoso|a tension)|onda (liquida|ascitica)|matidez cambiante",
    "dst": r"distension|distendid",
    "dab": r"dolor (abdominal|epigastric|en (hipocondrio|fosa|flanco|epigastrio|mesogastrio|hemiabdomen|cuadrante|barra))|colico|abdomen agudo|rebote|defensa|mcburney|murphy|dolor .{0,30}(abdom|epigastr|hipocondrio|fosa iliaca|flanco)|epigastralgia",
    "dto": r"dolor (toracico|retroesternal)|pirosis|ardor retroesternal|dolor .{0,20}torax",
    "dis": r"disfagia|odinofagia|dolor al tragar|bolo detenido",
    "vom": r"vomit|nausea|arcadas|emesis|hematemesis",
    "hem": r"hematemesis|vomito con (sangre|hilos)|hilos de sangre|posos de cafe|vomito en pozos",
    "fie": r"fiebre|\bfebril|escalofrio",
    "pal": r"palidez|palid",
    "con": r"confus|somnolen|desorient|estupor|asterixis|encefalopat|letarg|obnubil|bradipsiquia",
    "caq": r"perdio \d+ kg|perdida de peso|bajo \d+ kg|caquex|desnutri|emaciad|adelgaz",
    "obe": r"obesidad|\bobes",
    "pru": r"prurito|comezon|se rasca|excoriacion|rascado",
    "emb": r"embaraz|semanas de gestacion|\bsdg\b",
    "ara": r"aranas? vascular|telangiect|eritema palmar",
    "kay": r"kayser",
    "tem": r"temblor",
}

ETIQ = {  # lo que el alumno «ve» al entrar
    "ict": "Ictericia", "asc": "Abdomen globoso, a tensión", "dst": "Abdomen distendido", "dab": "Se toma el abdomen por dolor",
    "dto": "Se toca el pecho", "dis": "Se señala la garganta", "vom": "Con náusea y riñonera",
    "hem": "Sangre en la riñonera", "fie": "Febril, mejillas rojas", "pal": "Pálido",
    "con": "Somnoliento, poco reactivo", "caq": "Delgado, consumido", "obe": "Obesidad",
    "pru": "Se rasca, con excoriaciones", "emb": "Embarazada", "ara": "Arañas vasculares en el tórax",
    "kay": "Anillo pardo en el iris", "tem": "Temblor en las manos", "o2": "Puntas nasales",
    "iv": "Vía IV con solución", "cho": "Pálido, sudoroso y frío", "tqp": "Respira rápido",
}


def apariencia(c):
    pac = _fold(c["pac"])
    sexo = "f" if re.match(r"(mujer|nina)\b", pac) else "m"
    m = re.search(r"(\d+) (anos|meses)", pac)
    edad = (int(m.group(1)) if m.group(2) == "anos" else 1) if m else 40
    vis = _visible(c["pac"] + ". " + c["mc"] + ". " + c["hx"])
    k = [f for f, rx in R.items() if re.search(rx, vis)]
    hx = _fold(c["hx"])
    m = re.search(r"bilirrubina (total )?(de )?(\d+(\.\d+)?)", hx)
    if m and float(m.group(3)) >= 3 and "ict" not in k:
        k.append("ict")
    m = re.search(r"\bhb (de )?(\d+(\.\d+)?)", hx)
    if m and float(m.group(2)) < 9 and "pal" not in k:
        k.append("pal")
    if "asc" in k and "dst" in k:
        k.remove("dst")
    if "asintomatic" in vis and "dab" in k:
        k.remove("dab")
    if re.search(r"diafore|indice de choque >", vis):
        k.append("cho")
    sv = c["sv"]
    sys_ = int(str(sv["ta"]).split("/")[0])
    if sv["t"] >= 38 and "fie" not in k:
        k.append("fie")
    if sv.get("imc", 0) >= 30 and "obe" not in k:
        k.append("obe")
    if sv.get("imc", 99) < 18.5 and "caq" not in k:
        k.append("caq")
    if sv["sat"] < 92:
        k.append("o2")
    if (sys_ < 90 or sv["fc"] >= 120) and "cho" not in k:
        k.append("cho")
    if sv["fr"] > 24:
        k.append("tqp")
    if "cho" in k or "hem" in k or "con" in k or sv["t"] >= 38.5 or re.search(r"urgencias|hospitaliz|internad|en piso|uci\b", hx + " " + _fold(c["mc"])):
        k.append("iv")
    if "cho" in k and "pal" in k:
        k.remove("pal")
    if "emb" in k and sexo == "m":
        k.remove("emb")
    if "obe" in k and "caq" in k:
        k.remove("caq")
    return {"s": sexo, "e": edad, "k": k}


CSS = r"""
/* ---------- paciente (dibujo propio en SVG) ---------- */
.pt{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:grid}
.pt-fig{position:relative;background:var(--ptw)}
.pt-fig svg{display:block;width:100%;height:auto;max-height:min(44vh,360px)}
.pt-lab{position:absolute;left:10px;top:10px;font:700 12px Inter,sans-serif;background:color-mix(in srgb,var(--card) 82%,transparent);color:var(--ink);border-radius:999px;padding:3px 10px}
.pt-vit{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 4px}
.pt-vit span{font:600 12.5px "JetBrains Mono",monospace;background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:3px 8px;white-space:nowrap}
.pt-vit span small{font:600 10.5px Inter,sans-serif;color:var(--mute);margin-right:4px}
.pt-vit span.al{background:var(--badbg);border-color:color-mix(in srgb,var(--bad) 45%,transparent);color:var(--bad)}
.pt-ves{padding:4px 12px 12px;font-size:13px;color:var(--mute);line-height:1.5}
.pt-ves b{color:var(--ink);font-weight:600}
:root{--ptw:light-dark(#e6efec,#14231e);--ptc:light-dark(#bfd9cf,#1f3b32);--ptb:light-dark(#c3d0cc,#2b3c37);--ptp:light-dark(#ffffff,#dce6e2);--pts:light-dark(#f7fbfa,#c9d7d2);--ptl:light-dark(#9fb6ae,#3c5750)}
.pa .br{animation:pbr var(--br) ease-in-out infinite}
@keyframes pbr{50%{transform:translateY(-1.8px)}}
.pa .brt{transform-box:fill-box;transform-origin:50% 100%;animation:pbrt var(--br) ease-in-out infinite}
@keyframes pbrt{50%{transform:scale(1.014,1.028)}}
.pa .eye{transform-box:fill-box;transform-origin:center;animation:pblink var(--bl) infinite;animation-delay:var(--bd)}
@keyframes pblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
.pa .iris{animation:psac 9s steps(1) infinite;animation-delay:var(--bd)}
@keyframes psac{0%{transform:none}28%{transform:translate(1.6px,0)}52%{transform:translate(-1.5px,.4px)}74%{transform:translate(.4px,-.3px)}}
.pa .hd{transform-box:fill-box;transform-origin:50% 100%;animation:psway 7s ease-in-out infinite;animation-delay:var(--bd)}
@keyframes psway{0%,100%{transform:none}30%{transform:rotate(1.6deg)}70%{transform:rotate(-1.4deg)}}
.pa .hd.nod{animation:pnod 6s ease-in-out infinite}
@keyframes pnod{0%,100%{transform:none}45%{transform:rotate(5deg) translateY(2px)}60%{transform:rotate(-1deg)}}
.pa .hd.pain{animation:pwince 5s ease-in-out infinite;animation-delay:var(--bd)}
@keyframes pwince{0%,78%,100%{transform:none}84%{transform:rotate(-3deg) translateY(1.5px)}90%{transform:rotate(1.5deg)}}
.pa .hd.retch{animation:pretch 4.5s ease-in-out infinite}
@keyframes pretch{0%,68%,100%{transform:none}74%{transform:translateY(5px) rotate(2deg)}80%{transform:translateY(1px)}86%{transform:translateY(5px) rotate(1deg)}}
.pa .rub{animation:prub 2.6s ease-in-out infinite}
@keyframes prub{25%{transform:translate(3px,-2px)}50%{transform:translate(0,-3px)}75%{transform:translate(-3px,-1px)}}
.pa .scr{animation:pscr .32s ease-in-out infinite alternate}
@keyframes pscr{to{transform:translate(-5px,3px)}}
.pa .trem{animation:ptrem .11s linear infinite alternate}
@keyframes ptrem{to{transform:translate(1px,-.7px)}}
.pa .pant{transform-box:fill-box;transform-origin:center;animation:ppant var(--br) ease-in-out infinite}
@keyframes ppant{50%{transform:scaleY(.5)}}
.pa .flush{animation:pflush 3s ease-in-out infinite alternate}
@keyframes pflush{to{opacity:.55}}
.pa .sweat{animation:psweat 3.4s ease-in infinite}
@keyframes psweat{0%{opacity:0;transform:none}15%{opacity:1}100%{opacity:0;transform:translateY(14px)}}
.pa .drop{animation:pdrop 1.5s ease-in infinite}
@keyframes pdrop{0%{opacity:0;transform:none}15%{opacity:1}100%{opacity:0;transform:translateY(8px)}}
.pa .zz{animation:pzz 3s ease-out infinite}
@keyframes pzz{0%{opacity:0;transform:none}25%{opacity:.9}100%{opacity:0;transform:translate(8px,-14px)}}
@media (prefers-reduced-motion:reduce){.pa *{animation:none!important}}
.ward{align-self:start;background:rgba(0,0,0,.2);border-radius:18px;padding:12px;display:grid;gap:10px;align-content:start}
.ward-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;color:var(--onscrub);font:700 13px Inter,sans-serif}
.ward-h small{font-weight:500;opacity:.75}
.ward-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ward-g button{border:0;padding:0;border-radius:12px;overflow:hidden;background:var(--ptw);cursor:pointer;display:grid;text-align:left;color:var(--ink)}
.ward-g button:hover,.ward-g button:focus-visible{outline:3px solid var(--acc);outline-offset:1px}
.ward-g svg{display:block;width:100%;height:auto}
.ward-g span{font:600 11.5px Inter,sans-serif;padding:5px 8px 7px;background:var(--card);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
"""

JS = r"""
/* ---------- paciente: dibujo propio según edad, sexo y lo que se ve ---------- */
const PT_TXT = __ETIQ__;
function hashOf(s) { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; }
function mixHex(a, b, t) {
  const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
  const A = p(a), B2 = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B2[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function ptHallazgos(c) {
  const k = c.ap.k.filter(x => PT_TXT[x]);
  return k.filter(x => !(x === 'vom' && k.includes('hem'))).map(x => PT_TXT[x]);
}
function pacienteSVG(c, mini) {
  const ap = c.ap, k = new Set(ap.k), h = hashOf(c.id), e = ap.e, f = ap.s === 'f';
  const kid = e < 12, old = e >= 60, vold = e >= 75;
  const tones = ['#f2cba8', '#e3b08a', '#cf9670', '#b47c56', '#93603f'];
  let skin = tones[h % 5];
  if (k.has('pal') || k.has('cho')) skin = mixHex(skin, '#f1ece6', .45);
  if (k.has('ict')) skin = mixHex(skin, '#e7c53c', .5);
  const skinD = mixHex(skin, '#5a3a2a', .22);
  const hairC = vold ? '#dcdcdc' : old ? '#9b9b9b' : ['#2a1c14', '#3b2618', '#1c1c1c', '#5a3a22'][(h >> 3) % 4];
  const gown = ['#9cc3d5', '#a6c9bd', '#b3b8d9'][(h >> 5) % 3], gownD = mixHex(gown, '#2b3d48', .25);
  const W = k.has('obe') ? 1.22 : k.has('caq') ? .84 : 1;
  const cx = 160, hx = 160, hy = 94;
  const fever = k.has('fie'), sweat = fever || k.has('cho'), drowsy = k.has('con');
  const pain = k.has('dab') || k.has('dto') || k.has('dis') || /dolor|colico/i.test(c.mc);
  let pose = 'rest';
  if (k.has('vom')) pose = 'basin'; else if (k.has('dab')) pose = 'belly'; else if (k.has('dto')) pose = 'chest';
  else if (k.has('dis')) pose = 'throat'; else if (k.has('pru')) pose = 'scratch';
  const o = [];
  // cuarto: pared, cortina, cabecera y almohada
  o.push(`<rect width="320" height="250" fill="var(--ptw)"/>`);
  o.push(`<rect x="0" y="0" width="320" height="6" fill="var(--ptl)"/>`);
  o.push(`<path d="M0 6 H44 Q38 120 48 250 H0Z" fill="var(--ptc)"/><path d="M12 6 Q8 120 14 250 M26 6 Q22 120 30 250" stroke="var(--ptl)" stroke-width="1.5" fill="none" opacity=".6"/>`);
  o.push(`<rect x="66" y="54" width="188" height="200" rx="18" fill="var(--ptb)"/>`);
  o.push(`<ellipse cx="160" cy="104" rx="78" ry="38" fill="var(--ptp)"/>`);
  // suero
  if (k.has('iv')) {
    o.push(`<path d="M290 14 V246 M278 14 H300" stroke="var(--ptl)" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    o.push(`<rect x="281" y="20" width="18" height="30" rx="5" fill="#d9eef8" stroke="#8fb9cc"/><rect x="283" y="34" width="14" height="14" rx="3" fill="#bfe1f2"/>`);
    o.push(`<circle class="drop" cx="290" cy="52" r="1.6" fill="#8fc6df"/>`);
    o.push(`<path d="M290 50 V60 Q290 150 ${cx + 62 * W} 206" stroke="#8fb9cc" stroke-width="1.6" fill="none"/>`);
  }
  const P = [];  // paciente (se escala si es niño)
  // pelo largo detrás de la cabeza
  const t0 = P.length;
  if (f && !kid && !vold) P.push(`<path d="M${hx - 33} ${hy - 6} Q${hx - 40} ${hy - 50} ${hx} ${hy - 48} Q${hx + 40} ${hy - 50} ${hx + 33} ${hy - 6} L${hx + 40} ${hy + 46} Q${hx} ${hy + 56} ${hx - 40} ${hy + 46}Z" fill="${hairC}"/>`);
  // cuello y escote
  const nw = k.has('caq') ? 9 : 11;
  P.push(`<path d="M${hx - nw} ${hy + 26} V${hy + 46} L${hx} ${hy + 66} L${hx + nw} ${hy + 46} V${hy + 26}Z" fill="${skin}"/>`);
  P.push(`<path d="M${hx - 30} ${hy + 46} L${hx} ${hy + 66} L${hx + 30} ${hy + 46}Z" fill="${skin}"/>`);
  if (k.has('caq')) P.push(`<path d="M${hx - 26} ${hy + 50} Q${hx - 14} ${hy + 54} ${hx - 6} ${hy + 52} M${hx + 26} ${hy + 50} Q${hx + 14} ${hy + 54} ${hx + 6} ${hy + 52}" stroke="${skinD}" stroke-width="1.4" fill="none"/>`);
  if (k.has('ara')) [[-10, 54], [8, 56], [-2, 60]].forEach(([dx, dy]) => P.push(`<g stroke="#c0392b" stroke-width="1"><circle cx="${hx + dx}" cy="${hy + dy}" r="1.3" fill="#c0392b"/><path d="M${hx + dx - 3} ${hy + dy} h6 M${hx + dx} ${hy + dy - 3} v6"/></g>`));
  // bata
  const sx = 58 * W;
  P.push(`<path d="M${cx - sx} ${hy + 54} Q${cx - 42 * W} ${hy + 40} ${cx - 20} ${hy + 42} L${cx} ${hy + 68} L${cx + 20} ${hy + 42} Q${cx + 42 * W} ${hy + 40} ${cx + sx} ${hy + 54} Q${cx + sx + 8} ${hy + 110} ${cx + sx + 4} ${hy + 160} H${cx - sx - 4} Q${cx - sx - 8} ${hy + 110} ${cx - sx} ${hy + 54}Z" fill="${gown}"/>`);
  P.push(`<g fill="${gownD}" opacity=".35">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${cx - 36 + (i % 3) * 36}" cy="${hy + 84 + Math.floor(i / 3) * 30}" r="2"/>`).join('')}</g>`);
  // vientre (ascitis o embarazo)
  if (k.has('asc') || k.has('emb') || k.has('dst')) {
    const rx = (k.has('emb') ? 46 : k.has('dst') ? 36 : 44) * W, ry = k.has('emb') ? 36 : k.has('dst') ? 24 : 32;
    P.push(`<ellipse cx="${cx}" cy="${hy + 112}" rx="${rx}" ry="${ry}" fill="${gown}" stroke="${gownD}" stroke-width="1.5"/>`);
    P.push(`<path d="M${cx - rx * .6} ${hy + 96} Q${cx} ${hy + 84} ${cx + rx * .6} ${hy + 96}" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>`);
  }
  P.splice(t0, P.length - t0, `<g class="br"><g class="brt">${P.slice(t0).join('')}</g></g>`);
  // sábana
  P.push(`<path d="M${cx - 96} ${hy + 132} Q${cx} ${hy + 122} ${cx + 96} ${hy + 132} V${hy + 170} H${cx - 96}Z" fill="var(--pts)"/><path d="M${cx - 96} ${hy + 132} Q${cx} ${hy + 122} ${cx + 96} ${hy + 132}" stroke="var(--ptl)" stroke-width="1.5" fill="none"/>`);
  // brazos: hombro → codo → mano
  const arm = (side, ex, ey, mx, my) => {
    const s0 = cx + side * (sx - 4), s1 = hy + 64;
    return `<path d="M${s0} ${s1} Q${ex} ${ey} ${mx} ${my}" stroke="${skin}" stroke-width="${k.has('caq') ? 13 : k.has('obe') ? 19 : 16}" stroke-linecap="round" fill="none"/>`
      + `<path d="M${s0} ${s1} Q${s0 + side * 6} ${s1 + 18} ${s0 + side * 4} ${s1 + 30}" stroke="${gown}" stroke-width="22" stroke-linecap="round" fill="none"/>`
      + `<circle cx="${mx}" cy="${my}" r="${kid ? 8 : 9}" fill="${skin}" stroke="${skinD}" stroke-width="1"/>`;
  };
  const rest = side => arm(side, cx + side * (sx + 10), hy + 118, cx + side * (sx - 6), hy + 140);
  let L = rest(-1), Rt = rest(1);
  if (pose === 'belly') { L = arm(-1, cx - sx - 6, hy + 112, cx - 18, hy + 106); Rt = arm(1, cx + sx + 6, hy + 112, cx + 16, hy + 112); }
  if (pose === 'chest') Rt = arm(1, cx + sx + 4, hy + 110, cx + 12, hy + 72);
  if (pose === 'throat') Rt = arm(1, cx + sx, hy + 104, cx + 8, hy + 40);
  if (pose === 'basin') { L = arm(-1, cx - sx - 4, hy + 118, cx - 34, hy + 124); Rt = arm(1, cx + sx + 4, hy + 118, cx + 34, hy + 124); }
  if (pose === 'scratch') Rt = arm(1, cx + sx + 2, hy + 116, cx - sx + 8, hy + 128);
  let cL = '', cR = '';
  if (pose === 'belly') cL = cR = 'rub'; if (pose === 'chest' || pose === 'throat') cR = 'rub'; if (pose === 'scratch') cR = 'scr';
  if (k.has('tem')) cL = cR = 'trem';
  P.push(`<g class="br"><g class="${cL}">${L}</g></g>`, `<g class="br"><g class="${cR}" style="animation-delay:-.7s">${Rt}</g></g>`);
  if (pose === 'scratch' || k.has('pru')) P.push(`<path d="M${cx - sx - 2} ${hy + 112} l6 6 M${cx - sx + 3} ${hy + 108} l6 6 M${hx + 14} ${hy + 34} l5 5 M${hx + 18} ${hy + 30} l5 5" stroke="#c0392b" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`);
  if (k.has('tem')) P.push(`<path d="M${cx + sx + 4} ${hy + 132} q4 4 0 8 M${cx + sx + 9} ${hy + 130} q5 6 0 12" stroke="var(--ptl)" stroke-width="1.5" fill="none"/>`);
  if (pose === 'basin') {
    const by = hy + 126, inner = k.has('hem') ? '#a3201b' : '#c8c26a';
    P.push(`<path d="M${cx - 44} ${by - 6} Q${cx - 50} ${by + 14} ${cx - 20} ${by + 14} Q${cx} ${by + 6} ${cx + 20} ${by + 14} Q${cx + 50} ${by + 14} ${cx + 44} ${by - 6} Q${cx} ${by - 16} ${cx - 44} ${by - 6}Z" fill="#dfe6ea" stroke="#9aa8b0" stroke-width="1.5"/>`);
    P.push(`<path d="M${cx - 34} ${by - 4} Q${cx} ${by - 10} ${cx + 34} ${by - 4} Q${cx} ${by + 2} ${cx - 34} ${by - 4}Z" fill="${inner}" opacity=".85"/>`);
  }
  // cabeza
  const tilt = drowsy ? -9 : 0;
  const H = [];
  H.push(`<ellipse cx="${hx - 31}" cy="${hy + 2}" rx="5" ry="8" fill="${skinD}"/><ellipse cx="${hx + 31}" cy="${hy + 2}" rx="5" ry="8" fill="${skinD}"/>`);
  H.push(`<ellipse cx="${hx}" cy="${hy}" rx="${k.has('caq') ? 27 : kid ? 32 : 30}" ry="${kid ? 34 : 36}" fill="${skin}"/>`);
  if (k.has('caq')) H.push(`<path d="M${hx - 20} ${hy + 6} q4 8 2 14 M${hx + 20} ${hy + 6} q-4 8 -2 14" stroke="${skinD}" stroke-width="1.6" fill="none" opacity=".7"/>`);
  // pelo encima
  if (f && vold) H.push(`<path d="M${hx - 31} ${hy - 4} Q${hx - 34} ${hy - 44} ${hx} ${hy - 42} Q${hx + 34} ${hy - 44} ${hx + 31} ${hy - 4} Q${hx + 22} ${hy - 26} ${hx} ${hy - 26} Q${hx - 22} ${hy - 26} ${hx - 31} ${hy - 4}Z" fill="${hairC}"/>` + [-22, -8, 8, 22].map(d => `<circle cx="${hx + d}" cy="${hy - 36}" r="8" fill="${hairC}"/>`).join(''));
  else if (!f && e >= 62 && h % 2) H.push(`<path d="M${hx - 31} ${hy + 2} Q${hx - 33} ${hy - 20} ${hx - 22} ${hy - 26} L${hx - 18} ${hy - 12}Z M${hx + 31} ${hy + 2} Q${hx + 33} ${hy - 20} ${hx + 22} ${hy - 26} L${hx + 18} ${hy - 12}Z" fill="${hairC}"/>`);
  else if (f) H.push(`<path d="M${hx - 32} ${hy - 2} Q${hx - 34} ${hy - 46} ${hx + 2} ${hy - 44} Q${hx + 36} ${hy - 44} ${hx + 32} ${hy - 2} Q${hx + 26} ${hy - 24} ${hx + 6} ${hy - 26} Q${hx - 18} ${hy - 20} ${hx - 32} ${hy - 2}Z" fill="${hairC}"/>`);
  else H.push(`<path d="M${hx - 31} ${hy - 4} Q${hx - 33} ${hy - 44} ${hx} ${hy - 42} Q${hx + 33} ${hy - 44} ${hx + 31} ${hy - 4} Q${hx + 26} ${hy - 28} ${hx} ${hy - 30} Q${hx - 26} ${hy - 28} ${hx - 31} ${hy - 4}Z" fill="${hairC}"/>`);
  if (kid && f) H.push(`<circle cx="${hx - 36}" cy="${hy - 18}" r="9" fill="${hairC}"/><circle cx="${hx + 36}" cy="${hy - 18}" r="9" fill="${hairC}"/>`);
  // cara
  const scl = k.has('ict') ? '#efd35a' : '#fbfbf8';
  if (drowsy) H.push(`<path d="M${hx - 18} ${hy - 1} q6 4 12 0 M${hx + 6} ${hy - 1} q6 4 12 0" stroke="#3a2a1e" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  else [-12, 12].forEach(d => H.push(`<g class="eye"><ellipse cx="${hx + d}" cy="${hy - 1}" rx="6" ry="4.2" fill="${scl}"/><g class="iris"><circle cx="${hx + d}" cy="${hy - 1}" r="${k.has('kay') ? 3.2 : 2.6}" fill="#3a2a1e" ${k.has('kay') ? 'stroke="#9a6a1c" stroke-width="1.3"' : ''}/><circle cx="${hx + d + 1}" cy="${hy - 2}" r=".8" fill="#fff" opacity=".8"/></g></g>`));
  const bw = pain || sweat ? `M${hx - 19} ${hy - 9} L${hx - 7} ${hy - 13} M${hx + 19} ${hy - 9} L${hx + 7} ${hy - 13}` : `M${hx - 19} ${hy - 11} Q${hx - 12} ${hy - 14} ${hx - 6} ${hy - 11} M${hx + 19} ${hy - 11} Q${hx + 12} ${hy - 14} ${hx + 6} ${hy - 11}`;
  H.push(`<path d="${bw}" stroke="${old ? hairC === '#dcdcdc' ? '#a9a9a9' : hairC : '#2a1c14'}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
  if (pain) H.push(`<path d="M${hx - 3} ${hy - 13} v4 M${hx + 3} ${hy - 13} v4" stroke="${skinD}" stroke-width="1.2"/>`);
  H.push(`<path d="M${hx - 1} ${hy + 2} Q${hx - 5} ${hy + 10} ${hx + 2} ${hy + 10}" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  const lip = (k.has('pal') || k.has('cho')) ? '#c9a79b' : '#a24d43';
  let mouth = `M${hx - 7} ${hy + 18} Q${hx} ${hy + 20} ${hx + 7} ${hy + 18}`;
  if (k.has('tqp')) mouth = null, H.push(`<ellipse class="pant" cx="${hx}" cy="${hy + 19}" rx="4" ry="3.5" fill="#5a2a24"/>`);
  else if (k.has('vom')) mouth = `M${hx - 8} ${hy + 19} q2.5 -3 5 0 t5 0 t5 0`;
  else if (pain) H.push(`<rect x="${hx - 8}" y="${hy + 15.5}" width="16" height="5" rx="2" fill="#fff" stroke="${lip}" stroke-width="1.6"/>`), mouth = null;
  else if (drowsy) mouth = `M${hx - 5} ${hy + 19} Q${hx} ${hy + 17.5} ${hx + 5} ${hy + 19}`;
  if (mouth) H.push(`<path d="${mouth}" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  if (fever) H.push(`<g class="flush"><circle cx="${hx - 17}" cy="${hy + 9}" r="6" fill="#e2564a" opacity=".38"/><circle cx="${hx + 17}" cy="${hy + 9}" r="6" fill="#e2564a" opacity=".38"/></g>`);
  if (sweat) H.push(`<path class="sweat" d="M${hx + 24} ${hy - 16} q3 5 0 7 q-3 -2 0 -7Z M${hx - 25} ${hy - 10} q3 5 0 7 q-3 -2 0 -7Z" fill="#9fd3ee" stroke="#6aaed0" stroke-width=".6"/>`);
  if (old) H.push(`<path d="M${hx - 12} ${hy - 22} q12 -3 24 0 M${hx - 9} ${hy + 8} q-3 6 -1 11 M${hx + 9} ${hy + 8} q3 6 1 11" stroke="${skinD}" stroke-width="1" fill="none" opacity=".7"/>`);
  if (old && (h >> 2) % 3 === 0) H.push(`<g stroke="#4b4b4b" stroke-width="1.6" fill="none"><circle cx="${hx - 12}" cy="${hy - 1}" r="8"/><circle cx="${hx + 12}" cy="${hy - 1}" r="8"/><path d="M${hx - 4} ${hy - 2} h8 M${hx - 20} ${hy - 2} l-10 -2 M${hx + 20} ${hy - 2} l10 -2"/></g>`);
  if (k.has('o2')) H.push(`<path d="M${hx - 31} ${hy + 4} Q${hx - 18} ${hy + 14} ${hx - 3} ${hy + 11} M${hx + 31} ${hy + 4} Q${hx + 18} ${hy + 14} ${hx + 3} ${hy + 11} M${hx - 33} ${hy + 8} Q${hx - 40} ${hy + 40} ${hx - 22} ${hy + 60}" stroke="#7fc6e0" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  const hc = drowsy ? 'nod' : k.has('vom') ? 'retch' : pain ? 'pain' : '';
  P.push(`<g class="br"><g class="hd ${hc}"><g transform="rotate(${tilt} ${hx} ${hy + 30})">${H.join('')}</g></g></g>`);
  if (drowsy && !mini) P.push(`<text x="${hx + 36}" y="${hy - 30}" font-family="Inter,sans-serif" font-weight="700" font-size="13" fill="var(--ptl)" class="zz">z<tspan dx="2" dy="-6" font-size="10">z</tspan></text>`);
  const sc = kid ? .8 : 1;
  o.push(`<g transform="translate(160 250) scale(${sc}) translate(-160 -250)">${P.join('')}</g>`);
  if (kid) o.push(`<g transform="translate(222 196)"><circle r="13" fill="#b98a5e"/><circle cx="-10" cy="-11" r="6" fill="#b98a5e"/><circle cx="10" cy="-11" r="6" fill="#b98a5e"/><circle cx="-4" cy="-2" r="1.6" fill="#3a2a1e"/><circle cx="4" cy="-2" r="1.6" fill="#3a2a1e"/><ellipse cy="4" rx="4" ry="3" fill="#e5c9a4"/></g>`);
  const desc = `${quien(c)}${ptHallazgos(c).length ? ': ' + ptHallazgos(c).join(', ').toLowerCase() : ''}`;
  const br = (60 / Math.max(8, c.sv.fr)).toFixed(2), bd = -((h % 97) / 10).toFixed(1), bl = (4 + (h >> 4) % 4).toFixed(1);
  return `<svg class="pa" style="--br:${br}s;--bd:${bd}s;--bl:${bl}s" viewBox="0 0 320 250" role="img" aria-label="${esc(desc)}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
}
function ptVitals(sv, ritmo) {
  const sys = parseInt(String(sv.ta).split('/')[0]);
  const v = (lab, val, al) => `<span class="${al ? 'al' : ''}"><small>${lab}</small>${esc(val)}</span>`;
  return v('FC', sv.fc + ' lpm', sv.fc > (sv.fcmax || 100) || sv.fc < 50) + v('TA', sv.ta, sys < 90) + v('SpO₂', sv.sat + ' %', sv.sat < 92)
    + v('T', sv.t.toFixed(1) + ' °C', sv.t >= 38) + v('FR', sv.fr + ' rpm', sv.fr > 22) + (sv.imc ? v('IMC', sv.imc, sv.imc >= 30 || sv.imc < 18.5) : '')
    + (ritmo === 'fa' ? v('Pulso', 'irregular', true) : '');
}
"""

CASE_OLD = """      <div class="mon" id="cm" aria-label="Signos vitales">
        <div class="mon-trace"><span class="mon-lab">II · ${esc(quien(c))}</span><svg aria-hidden="true"></svg></div>
        <div class="vit">${vitals(c.sv)}</div>
        <div class="mon-row"><span>${RITMO[ritmoDe(c)]}</span>${c.sv.imc ? `<span>IMC ${c.sv.imc}</span>` : ''}</div>
      </div>"""
CASE_NEW = """      <div class="pt" id="cm">
        <div class="pt-fig">${pacienteSVG(c)}<span class="pt-lab">${esc(quien(c))}</span></div>
        <div class="pt-vit" aria-label="Signos vitales">${ptVitals(c.sv, ritmoDe(c))}</div>
        ${ptHallazgos(c).length ? `<p class="pt-ves"><b>Al verlo:</b> ${esc(ptHallazgos(c).join(' · '))}</p>` : '<p class="pt-ves"><b>Al verlo:</b> tranquilo, sin datos llamativos</p>'}
      </div>"""

HOME_OLD = """    <div class="mon mon-big b-m" id="hm" aria-label="Monitor del turno">
      <div class="mon-trace"><span class="mon-lab">II</span><svg aria-hidden="true"></svg></div>
      <div class="vit">${vitals({fc:72, sat:98, ta:'120/80', t:36.6, fr:14})}</div>"""
HOME_NEW = """    <div class="ward b-m" id="hm" aria-label="Sala de espera">
      <div class="ward-h">En espera<small>Toca uno para atenderlo</small></div>
      <div class="ward-g">${sala(list).map(c => `<button data-id="${c.id}" aria-label="Atender: ${esc(c.pac)}">${pacienteSVG(c, true)}<span>${esc(quien(c))}</span></button>`).join('')}</div>"""

SALA = r"""
function sala(list) {  // tres pacientes en espera: primero los que nunca has visto
  const nuevos = list.filter(c => est(c.id) === 'nuevo'), pool = nuevos.length >= 3 ? nuevos : list;
  const d = Math.floor(Date.now() / 864e5), out = [];
  for (let i = 0; i < pool.length && out.length < 3; i++) out.push(pool[(d * 7 + i * Math.max(1, Math.floor(pool.length / 3))) % pool.length]);
  return [...new Set(out)];
}
"""

REPL = [
    (CASE_OLD, CASE_NEW),
    ("  monitor(document.getElementById('cm'), c.sv.fc, ritmoDe(c), c.id);\n", ""),
    (HOME_OLD, HOME_NEW),
    ("  monitor(document.getElementById('hm'), 72, 'rs', 'inicio');\n",
     "  app.querySelectorAll('#hm .ward-g button').forEach(b => b.onclick = () => startShift([b.dataset.id], true));\n"),
    (".stat{background:#0b1a16;", ".stat{background:rgba(0,0,0,.28);"),
]


def paciente(page, casos):
    import json
    for c in casos:
        c["ap"] = apariencia(c)
    for x, y in REPL:
        assert page.count(x) == 1, x[:80]
        page = page.replace(x, y)
    a = page.index("function vitals(sv) {")
    page = page[:a] + JS.replace("__ETIQ__", json.dumps(ETIQ, ensure_ascii=False)) + SALA + page[a:]
    a = page.index("@media(max-width:900px){")
    page = page[:a] + CSS.strip() + "\n" + page[a:]
    return page, casos
