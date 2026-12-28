---
name: code-review
description: Checklist de revisión para código y contenido médico de este repo. Veredicto PASS/FAIL.
---
Checklist:
1. Correctness: la fórmula/puntaje coincide con la referencia original (unidades, coeficientes, puntos por ítem).
2. Interpretación: puntos de corte y textos coinciden con la referencia; nada de recomendaciones inventadas.
3. Edge cases: campos vacíos (no calcula y dice qué falta), división entre 0, valores fuera de rango.
4. Seguridad: sin `eval`, sin innerHTML con entrada del usuario sin escapar, sin dominios externos.
5. Repo público: sin claves, datos personales ni calificaciones.
6. Pruebas incluidas y pasando (`node tools-calc/test.js`).
7. Estilo: español, verde/naranja de la marca, modo oscuro.
Responde: PASS o FAIL + lista de hallazgos concretos (archivo, id, qué está mal, cómo debe quedar).
8. Entradas numéricas: valores fuera de min/max no deben producir interpretación clínica.
