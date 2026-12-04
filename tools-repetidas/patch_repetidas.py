"""Conecta «Tarjetas repetidas» (idempotente).
Uso: python3 tools-repetidas/patch_repetidas.py [sitio]
- anki/srs.js: al contestar una tarjeta (botones Otra vez/Difícil/Bien/Fácil) copia su nuevo estado a las duplicadas
  exactas y equivalentes confirmadas de SU grupo (anki/repetidas/mapa.json), en cualquier mazo; Deshacer las regresa.
  Las pendientes de revisión y las que solo comparten tema no están en el mapa: siguen independientes.
- estudio.js: pestaña «Tarjetas repetidas» (la pinta repetidas.js)."""
import sys, os
site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")

def sub(s, a, b, nombre):
    if a not in s: raise SystemExit("No encontré el punto de enganche en " + nombre + ": " + a[:60])
    return s.replace(a, b, 1)

# ---------- srs.js ----------
p = os.path.join(site, "anki", "srs.js"); s = open(p).read()
if "/*rep1*/" not in s:
    s = sub(s, "  function repasoStore(){", """  /*rep1*/ /* ===== tarjetas repetidas: contestar una marca igual a las de su grupo (anki/repetidas/mapa.json) ===== */
  const REP={m:null,g:[],p:null};
  const repURL=(()=>{try{return new URL("repetidas/mapa.json",document.currentScript&&document.currentScript.src||location.href).href}catch(e){return "anki/repetidas/mapa.json"}})();
  function repLoad(){if(REP.p)return REP.p;
    REP.p=fetch(repURL).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{const m=new Map();REP.g=d&&Array.isArray(d.g)?d.g:[];
      REP.g.forEach((g,i)=>g.forEach(x=>m.set(x[0]+"|"+x[1],i)));REP.m=m;REP.d=d;return REP});return REP.p}
  const stOf=id=>id==="repaso"?repasoStore():deckStore(id);
  function repGroup(st,k){if(!REP.m||!st)return null;const i=REP.m.get(st.id+"|"+k);return i==null?null:i}
  function repSync(st,k,n){/* copia el estado a las demás tarjetas del grupo; regresa lo que había para Deshacer */
    const i=repGroup(st,k);if(i==null)return [];const out=[],seen=new Set([st.id+"|"+k]);
    for(const [sid,key] of REP.g[i]){if(seen.has(sid+"|"+key))continue;seen.add(sid+"|"+key);const s2=stOf(sid),prev=s2.get(key);
      s2.put(key,n?Object.assign({},n):null);out.push({s:s2,key,prev})}
    return out}
  repLoad();
  function repasoStore(){""", "srs.js")
    s = sub(s, "c.st.put(c.k,n);undo.push({c,prev,rec,show:true});", "c.st.put(c.k,n);const sy=repSync(c.st,c.k,n);undo.push({c,prev,rec,show:true,sy});", "srs.js grade")
    s = sub(s, "function doUndo(){const u=undo.pop();if(!u)return;u.c.st.put(u.c.k,u.prev||null);", "function doUndo(){const u=undo.pop();if(!u)return;u.c.st.put(u.c.k,u.prev||null);if(u.sy)u.sy.slice().reverse().forEach(x=>x.s.put(x.key,x.prev||null));", "srs.js undo")
    s = sub(s, "window.SRS={sched,", "window.SRS={repLoad,repGroup,repSync,sched,", "srs.js export")
    open(p, "w").write(s); print("srs.js conectado")
else: print("srs.js ya estaba")

# ---------- estudio.js (la copia del artefacto no tiene Estudio: ahí solo se conecta srs.js y se publica mapa.json) ----------
p = os.path.join(site, "estudio.js"); s = open(p).read() if os.path.exists(p) else "/*rep1*/"
if not os.path.exists(p): print("sin estudio.js (copia del artefacto): solo srs.js")
elif "/*rep1*/" not in s:
    s = sub(s, '["stats","Estadísticas",ICO.stats]];', '["stats","Estadísticas",ICO.stats],["repetidas","Tarjetas repetidas",\'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/></svg>\']];/*rep1*/', "estudio.js TABS")
    s = sub(s, '<div class="es-pane" data-pane="stats" hidden>', '<div class="es-pane" data-pane="repetidas" hidden><section class="ccard" id="esRep"></section></div>\n    <div class="es-pane" data-pane="stats" hidden>', "estudio.js pane")
    s = sub(s, 'renderModo();$("#esMats").hidden=tab==="tarjetas"&&modo!=="normal";',
            'renderModo();$("#esMats").hidden=(tab==="tarjetas"&&modo!=="normal")||tab==="repetidas";', "estudio.js mats")
    s = sub(s, 'if(tab==="tarjetas")renderCards();else if(tab==="stats")',
            'if(tab==="repetidas")renderRep();else if(tab==="tarjetas")renderCards();else if(tab==="stats")', "estudio.js render")
    s = sub(s, "  function renderHero(){", """  let repP=null;/* «Tarjetas repetidas»: repetidas.js se carga la primera vez que se abre la pestaña */
  function renderRep(){const box=$("#esRep");
    if(window.Repetidas){Repetidas.render(box,{decrypt:akDecrypt});return}
    box.innerHTML='<h3>Tarjetas repetidas</h3><p class="es-mut">Cargando…</p>';
    repP=repP||new Promise(ok=>{const s=document.createElement("script");s.src="repetidas.js";s.onload=ok;s.onerror=ok;document.head.appendChild(s)});
    Promise.all([repP,loadSRS()]).then(()=>{if(tab==="repetidas"&&window.Repetidas)Repetidas.render(box,{decrypt:akDecrypt})})}
  function renderHero(){""", "estudio.js renderRep")
    open(p, "w").write(s); print("estudio.js conectado")
elif os.path.exists(p): print("estudio.js ya estaba")
