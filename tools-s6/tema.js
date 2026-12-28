/*s6tema*/
const bedNo = a => String(ARTEFACTOS.indexOf(a) + 1).padStart(2, "0");
function stats(){
  const materias = new Set(ARTEFACTOS.map(a => a.materia));
  const temas = ARTEFACTOS.reduce((n,a) => n + a.temas.length, 0);
  $("#stats").innerHTML =
    `<span><b>${ARTEFACTOS.length}</b>${ARTEFACTOS.length===1?"expediente":"expedientes"}</span>` +
    `<span><b>${materias.size}</b>${materias.size===1?"servicio":"servicios"}</span>` +
    `<span><b>${temas}</b>temas</span>`;
  // tablillas colgadas en el riel (una por materia; abren su expediente)
  $("#rail").innerHTML = ARTEFACTOS.map((a,i) => `
    <button class="cb" type="button" data-open="${esc(a.id)}" style="--sw:${a.color};--i:${i}" aria-label="Abrir ${esc(a.titulo)}">
      <span class="pp"><i></i><b>${esc(a.codigo)}</b><span>${esc(a.materia.replace(/^Repaso de /,""))}</span></span>
    </button>`).join("");
}
function chips(){
  const mats = ["Todas", ...new Set(ARTEFACTOS.map(a => a.materia))];
  const col = m => (ARTEFACTOS.find(a => a.materia===m) || {}).color;
  $("#chips").innerHTML = mats.map(m => `<button type="button" aria-pressed="${m===filtro}" data-m="${esc(m)}"${m==="Todas"?"":` style="--c:${col(m)}"`}>${m==="Todas"?"":"<i></i>"}${esc(m)}</button>`).join("");
}
function render(){
  const q = $("#find").value.trim().toLowerCase();
  const list = ARTEFACTOS.filter(a =>
    (filtro==="Todas" || a.materia===filtro) &&
    (!q || [a.titulo,a.materia,a.descripcion,...a.temas].join(" ").toLowerCase().includes(q)));
  let html = list.map(a => `
    <button class="folder" type="button" data-id="${a.id}" style="--sw:${a.color}" title="${esc(a.descripcion)}">
      <div class="sheet">
        <div class="swatch"><span class="bed">Cama ${bedNo(a)}</span><span class="code">${esc(a.codigo)} · ${a.temas.length} ${a.temas.length===1?"tema":"temas"}</span><span class="mono">${esc(a.materia[0])}</span></div>
        <div class="fbody">
          <div class="form"><span>Servicio</span><em>${esc(a.materia)}</em></div>
          <span class="subject">${esc(a.materia)}</span>
          <h2>${esc(a.titulo)}</h2>
          <p>${esc(a.descripcion)}</p>
          <div class="tags">${a.modos.map(m=>`<span>${esc(m)}</span>`).join("")}</div>
          <span class="open">Abrir expediente</span>
        </div>
      </div>
    </button>`).join("");
  if (!list.length) html = `<p class="empty">Ningún expediente coincide con “${esc(q)}”.</p>`;
  else if (!q && filtro==="Todas") html += `<div class="slot"><b>Cama disponible</b>Aquí llegan los siguientes expedientes del semestre.</div>`;
  $("#grid").innerHTML = html;
  const c = $("#count"); if (c) c.textContent = list.length===ARTEFACTOS.length ? `${list.length} expedientes` : `${list.length} de ${ARTEFACTOS.length}`;
}
$("#rail").addEventListener("click", e => {
  const b = e.target.closest("[data-open]"); if (!b) return;
  location.hash = b.dataset.open;
});
// reloj de pared: hora real del aparato y turno del hospital
(function reloj(){
  const svg = $("#clock"); if (!svg) return;
  let t = "";
  for (let i=0;i<60;i++){
    const b = i%5===0, a = i*6*Math.PI/180, r1 = b?28:31, r2 = 34;
    t += `<line class="tk${b?" b":""}" x1="${(40+r1*Math.sin(a)).toFixed(2)}" y1="${(40-r1*Math.cos(a)).toFixed(2)}" x2="${(40+r2*Math.sin(a)).toFixed(2)}" y2="${(40-r2*Math.cos(a)).toFixed(2)}"/>`;
  }
  svg.querySelector(".tks").innerHTML = t;
  const H = svg.querySelector(".h"), M = svg.querySelector(".m"), S = svg.querySelector(".s");
  const turno = h => h>=7&&h<14 ? "Turno matutino" : h>=14&&h<21 ? "Turno vespertino" : "Guardia nocturna";
  function tick(){
    const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    H.setAttribute("transform", `rotate(${(h%12)*30 + m*.5} 40 40)`);
    M.setAttribute("transform", `rotate(${m*6 + s*.1} 40 40)`);
    S.setAttribute("transform", `rotate(${s*6} 40 40)`);
    const lbl = $("#turno"); if (lbl) lbl.innerHTML = `${turno(h)}<b>${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}</b>`;
  }
  tick(); setInterval(() => { if (!document.hidden) tick(); }, 1000);
})();
/*/s6tema*/
