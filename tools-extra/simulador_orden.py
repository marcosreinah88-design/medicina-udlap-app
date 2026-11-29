"""Orden de los casos sin repetir (pedido del usuario, 29 nov 2026).

El usuario reportó que el simulador le volvía a poner casos que ya tenía bien y que repetía el mismo
caso una y otra vez en la misma sesión. Antes, «Iniciar turno» barajaba TODOS los casos (dominados
incluidos), la «Práctica inteligente» era un sorteo ponderado (los dominados aún podían salir) y un
caso fallado se volvía a meter en el mismo turno.

Ahora todos los turnos (Iniciar turno, Práctica inteligente, Repasar fallados, sala de espera) usan
la misma cola:
  1. fallados que no has visto en esta sesión
  2. sin contestar que no has visto en esta sesión
  3. fallados y sin contestar que ya viste en esta sesión (solo si se acabaron los anteriores)
  4. dominados, el de hace más tiempo primero (solo cuando ya no queda nada fallado ni sin contestar,
     o si filtraste «Dominados»)
«Vistos en esta sesión» vive en sessionStorage (sim-gastro-vistos): se borra al cerrar la pestaña o
la app. Un caso fallado ya no se vuelve a meter en el mismo turno: sale en el siguiente.
Idempotente: se aplica sobre la página ya con simulador_memoria.
"""

MARCA = "/* orden sin repetir */"

JS = MARCA + r"""
const VKEY = 'sim-gastro-vistos';
let vistos = {};
try { vistos = JSON.parse(sessionStorage.getItem(VKEY) || '{}') || {}; } catch(e) {}
function visto(id) { vistos[id] = 1; try { sessionStorage.setItem(VKEY, JSON.stringify(vistos)); } catch(e) {} }
/* fallados → sin contestar → (ya vistos hoy) → dominados del más viejo al más reciente */
function rango(id) { const e = est(id); return e === 'dom' ? 4 + (vistos[id] ? 1 : 0) : (vistos[id] ? 2 : 0) + (e === 'fal' ? 0 : 1); }
function cola(list, n) {
  const ids = shuffle(list.map(c => c.id));
  ids.sort((a, b) => rango(a) - rango(b) || (rango(a) >= 4 ? (mem.p[a].u || 0) - (mem.p[b].u || 0) : 0));
  return n ? ids.slice(0, n) : ids;
}
function practica(list, n) { return cola(list, n); }
"""

REPL = [
    # el sorteo ponderado se reemplaza por la cola
    ("/* muestreo ponderado sin reemplazo (Efraimidis-Spirakis) */\n"
     "function practica(list, n) {\n"
     "  return list.map(c => ({id:c.id, k:Math.pow(Math.random(), 1 / peso(c.id))})).sort((a, b) => b.k - a.k).slice(0, n || list.length).map(x => x.id);\n"
     "}\n", JS),
    # Iniciar turno: ya no baraja todo, usa la cola
    ("document.getElementById('start').onclick = () => { const ids = shuffle(list.map(c => c.id)); startShift(S.n ? ids.slice(0, S.n) : ids); };",
     "document.getElementById('start').onclick = () => startShift(cola(list, S.n));"),
    ("document.getElementById('weak').onclick = () => startShift(shuffle(weak.map(c => c.id)));",
     "document.getElementById('weak').onclick = () => startShift(cola(weak));"),
    ("title=\"Te pone más seguido los casos que fallas; los dominados salen menos\"",
     "title=\"Primero los que fallas, luego los que no has contestado; no repite casos en la sesión y los dominados solo salen cuando ya no queda nada más\""),
    # sin reinserción del fallado en el mismo turno
    ("      if (S.shift && S.shift.smart && sc < 85 && !S.shift.re[c.id]) { S.shift.re[c.id] = 1; S.shift.ids.splice(Math.min(S.shift.ids.length, S.shift.i + 4), 0, c.id); }\n", ""),
    ("${S.shift && S.shift.ids.indexOf(c.id, S.shift.i + 1) > -1 ? ' · volverá a salir en este turno' : ''}", ""),
    # marcar visto al abrir el caso
    ("function openCase(id) {\n  const c = BYID[id];\n",
     "function openCase(id) {\n  const c = BYID[id]; visto(id);\n"),
    # sala de espera: los primeros de la cola (fallados / sin contestar no vistos)
    ("  const nuevos = list.filter(c => est(c.id) === 'nuevo'), pool = nuevos.length >= 3 ? nuevos : list;\n"
     "  const d = Math.floor(Date.now() / 864e5), out = [];\n"
     "  for (let i = 0; i < pool.length && out.length < 3; i++) out.push(pool[(d * 7 + i * Math.max(1, Math.floor(pool.length / 3))) % pool.length]);\n"
     "  return [...new Set(out)];\n",
     "  return cola(list, 3).map(id => BYID[id]);\n"),
    ("function sala(list) {  // tres pacientes en espera: primero los que nunca has visto",
     "function sala(list) {  // tres pacientes en espera: los siguientes de la cola (fallados, luego sin contestar)"),
]


def orden(page):
    if MARCA in page:
        return page
    for a, b in REPL:
        assert page.count(a) == 1, a[:80]
        page = page.replace(a, b)
    return page


if __name__ == "__main__":  # aplicar a una página ya armada: python3 simulador_orden.py <index.html>...
    import sys
    for f in sys.argv[1:]:
        p = open(f, encoding="utf-8").read()
        open(f, "w", encoding="utf-8").write(orden(p))
        print("orden:", f)
