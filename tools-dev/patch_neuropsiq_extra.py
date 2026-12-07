#!/usr/bin/env python3
"""Completa el tema 13 «Trastornos neuropsiquiátricos» de Psiquiatría con los
dos detalles del PDF (diap. delirium y TNC) que faltaban:
- Delirium: amnesia de fijación retrógrada y anterógrada.
- TNC conductuales: acicalamiento compulsivo.
Idempotente (marca data-npx). Uso: python3 patch_neuropsiq_extra.py index.html [...]"""
import sys
REPS = [
 ('<li>Amnesia por fallo de codificación atencional.</li>',
  '<li data-npx="1">Amnesia <b>de fijación</b>, retrógrada y anterógrada, por fallo de codificación atencional.</li>'),
 ('desinhibición social, hiperoralidad, cambios dietéticos ·',
  'desinhibición social, <span data-npx="1">acicalamiento compulsivo,</span> hiperoralidad, cambios dietéticos ·'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if 'data-npx' in s:
        print(p, 'ya aplicado'); continue
    for a, b in REPS:
        assert s.count(a) == 1, (p, a)
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
    print(p, 'ok')
