"""Conecta la depuración de Estudio normal (idempotente). Uso: python3 tools-depuracion/patch_depuracion.py [sitio]
- estudio.js: al cargar el banco aplica estudio-depuracion.json (retira, corrige y enriquece SOLO las tarjetas de Estudio normal;
  las tarjetas de Anki conservan su llave de avance aunque cambie el texto) y agrega la pestaña «Depuración».
- estudio-diseno.css: 7 pestañas."""
import sys, os
site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
def sub(s, a, b, n):
    if a not in s: raise SystemExit("No encontré el punto de enganche: " + n)
    return s.replace(a, b, 1)
p = os.path.join(site, "estudio.js"); s = open(p).read()
if "/*dep1*/" not in s:
    s = sub(s, "  function loadBank(){", """  /*dep1*/ /* depuración de Estudio normal: estudio-depuracion.json retira, corrige y enriquece tarjetas del banco (ids = almacén|llave como en srs.js) */
  function depurar(D){
    const R=new Set(D.r||[]),E=D.e||{},A=D.a||{},h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x.toString(36)};
    const seen=new Map(),keep=[];
    for(const c of BANK.c){
      const an=c.src==="anki"&&String(c.gid).startsWith("anki-");
      let id=an?c.gid.slice(5)+"|"+h(c.f+"|"+c.b):"repaso|"+c.id;
      const n=(seen.get(id)||0)+1;seen.set(id,n);if(n>1)id+="#"+n;
      if(R.has(id))continue;
      const e=E[id],a=A[id];
      if(e||a){if(an)c.k0=h(c.f+"|"+c.b);/* el avance sigue ligado al texto original */
        if(e&&e[0])c.f=e[0];if(e&&e[1])c.b=e[1];if(a&&a.length)c.b+=" · "+a.join(" · ");c.dep=1}
      keep.push(c)}
    BANK.depN=BANK.c.length-keep.length;BANK.c=keep;
  }
  function loadBank(){""", "loadBank")
    s = sub(s, "      return BANK});\n    return bankP;", """      return fetch("estudio-depuracion.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(D=>{if(D)depurar(D);return BANK})});
    return bankP;""", "return BANK")
    s = sub(s, "x={k:SRS.hash(c.f+\"|\"+c.b),st:SRS.deckStore(M)", "x={k:c.k0||SRS.hash(c.f+\"|\"+c.b),st:SRS.deckStore(M)", "decks key")
    s = sub(s, '["repetidas","Repetidas",', '["depuracion","Depuración",\'<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>\'],["repetidas","Repetidas",', "TABS")
    s = sub(s, '<div class="es-pane" data-pane="repetidas" hidden>', '<div class="es-pane" data-pane="depuracion" hidden><section class="ccard" id="esDep"></section></div>\n    <div class="es-pane" data-pane="repetidas" hidden>', "pane")
    s = sub(s, '||tab==="repetidas";', '||tab==="repetidas"||tab==="depuracion";', "mats")
    s = sub(s, 'if(tab==="repetidas")renderRep();', 'if(tab==="depuracion")renderDep();else if(tab==="repetidas")renderRep();', "render")
    s = sub(s, "  let repP=null;", """  let depP=null;
  function renderDep(){const box=$("#esDep");
    if(window.Depuracion){Depuracion.render(box);return}
    box.innerHTML='<h3>Depuración de Estudio normal</h3><p class="es-mut">Cargando…</p>';
    depP=depP||new Promise(ok=>{const s=document.createElement("script");s.src="depuracion.js";s.onload=ok;s.onerror=ok;document.head.appendChild(s)});
    depP.then(()=>{if(tab==="depuracion"&&window.Depuracion)Depuracion.render(box)})}
  let repP=null;""", "renderDep")
    open(p, "w").write(s); print("estudio.js conectado")
else: print("estudio.js ya estaba")
p = os.path.join(site, "estudio-diseno.css"); s = open(p).read()
if "repeat(7,minmax(0,1fr))" not in s and "Pasada 3" not in s:
    s = sub(s, "grid-template-columns:repeat(6,minmax(0,1fr))", "grid-template-columns:repeat(7,minmax(0,1fr))", "css"); open(p, "w").write(s); print("css conectado")
