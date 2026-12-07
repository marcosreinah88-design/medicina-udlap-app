#!/usr/bin/env python3
"""Actualiza la tarjeta de Psiquiatría (sub, stats, temas, toc) para el tema 14
«Patologías en las adicciones» en s5/index.html y en el hub (index.html, app.html
o la copia del artefacto). Idempotente.
Uso: python3 patch_adicciones_hub.py archivo.html [...]"""
import sys
REPS = [
    ('sub:"Ansiedad · Bipolar · Psicosis · TCA · Neuropsiquiatría"',
     'sub:"Ansiedad · Bipolar · Psicosis · TCA · Neuropsiquiatría · Adicciones"'),
    ('stats:[["14","temas"],["47","figuras"],["DSM-5","criterios"]]',
     'stats:[["15","temas"],["50","figuras"],["DSM-5","criterios"]]'),
    ('"Conducta alimentaria","Trastornos neuropsiquiátricos"]',
     '"Conducta alimentaria","Trastornos neuropsiquiátricos","Adicciones: alcohol y cannabis"]'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if '"Trastornos neuropsiquiátricos","Adicciones: alcohol y cannabis"]' in s:
        print(p, 'ya tenía el parche'); continue
    n = 0
    for a, b in REPS:
        if a in s:
            assert s.count(a) == 1, (p, a); s = s.replace(a, b); n += 1
    a = 'criterios"]],temas:14,'
    i = s.find('{id:"psiquiatria"')
    if i >= 0 and s.find(a, i, i + 700) >= 0:
        j = s.find(a, i); s = s[:j] + 'criterios"]],temas:15,' + s[j + len(a):]; n += 1
    open(p, 'w', encoding='utf-8').write(s)
    print(p, n, 'cambios')
