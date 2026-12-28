#!/usr/bin/env python3
"""Genera tools-comunidad/semilla.sql con las preguntas de la guía 'gastro'.

Lee site/estudio-banco.json (d['g'] = [id, nombre, ...], d['q'] = [id, índice de grupo,
tema, texto, opciones, correcta, porqué]). Toma SOLO el grupo cuyo id es exactamente
'gastro' (nunca los exámenes ni los anki-*). Respeta el orden de aparición de los temas.

Uso: python3 -I tools-comunidad/semilla.py
"""
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGEN = os.path.join(RAIZ, 'site', 'estudio-banco.json')
SALIDA = os.path.join(RAIZ, 'tools-comunidad', 'semilla.sql')
MATERIA = 'gastro'


def lit(valor):
    """Literal SQL de texto (comillas duplicadas; standard_conforming_strings)."""
    s = str(valor)
    if '\x00' in s:
        raise ValueError('texto con byte nulo')
    return "'" + s.replace("'", "''") + "'"


def main():
    with open(ORIGEN, encoding='utf-8') as f:
        d = json.load(f)

    indices = [i for i, g in enumerate(d['g']) if g[0] == MATERIA]
    if len(indices) != 1:
        sys.exit('No encontré exactamente un grupo con id "gastro"')
    gi = indices[0]

    qs = [q for q in d['q'] if q[1] == gi]
    if not qs:
        sys.exit('El grupo gastro no tiene preguntas')

    temas = []
    for q in qs:
        if q[2] not in temas:
            temas.append(q[2])

    ids = set()
    for q in qs:
        qid, _, _, texto, opciones, correcta, porque = q
        if qid in ids:
            sys.exit('id de pregunta repetido: %s' % qid)
        ids.add(qid)
        if not (isinstance(opciones, list) and 2 <= len(opciones) <= 5):
            sys.exit('opciones inválidas en %s' % qid)
        if not (isinstance(correcta, int) and 0 <= correcta < len(opciones)):
            sys.exit('correcta fuera de rango en %s' % qid)
        if not (texto and porque):
            sys.exit('texto o porqué vacío en %s' % qid)

    lineas = []
    lineas.append('-- Generado por tools-comunidad/semilla.py desde site/estudio-banco.json. No editar.')
    lineas.append('-- Solo la guía gastro. No se sube al repo (ver .gitignore).')
    lineas.append('')
    lineas.append('insert into public.c_tema (materia, nombre, orden) values')
    filas_tema = []
    for orden, nombre in enumerate(temas, start=1):
        filas_tema.append('  (%s, %s, %d)' % (lit(MATERIA), lit(nombre), orden))
    lineas.append(',\n'.join(filas_tema))
    lineas.append('on conflict (materia, nombre) do update set orden = excluded.orden;')
    lineas.append('')
    lineas.append('insert into public.c_pregunta (id, tema, grupo, aporte, texto, opciones, correcta, porque) values')
    filas = []
    for qid, _, tema, texto, opciones, correcta, porque in qs:
        opc = json.dumps(opciones, ensure_ascii=False)
        filas.append('  (%s, (select id from public.c_tema where materia = %s and nombre = %s), null, null, %s, %s::jsonb, %d, %s)'
                     % (lit(qid), lit(MATERIA), lit(tema), lit(texto), lit(opc), correcta, lit(porque)))
    lineas.append(',\n'.join(filas))
    lineas.append('on conflict (id) do update set tema = excluded.tema, texto = excluded.texto,'
                  ' opciones = excluded.opciones, correcta = excluded.correcta, porque = excluded.porque;')
    lineas.append('')

    # Las pruebas corren en paralelo y cada una la genera: se cambia de golpe para que nadie la lea a medias.
    tmp = '%s.%d.tmp' % (SALIDA, os.getpid())
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lineas))
    os.replace(tmp, SALIDA)
    print('semilla.sql: %d temas, %d preguntas' % (len(temas), len(qs)))


if __name__ == '__main__':
    main()
