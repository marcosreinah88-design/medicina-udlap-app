#!/usr/bin/env python3
"""Genera site/i18n-en.js desde un TSV (es<TAB>en) y copia tools-i18n/i18n.src.js a site/i18n.js.

Uso: python3 tools-i18n/build.py [ruta.tsv]     (por defecto tools-i18n/en.tsv)
Carpeta de salida: variable de entorno SITE, o ../site respecto a este archivo.
"""
import json
import os
import re
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.environ.get('SITE') or os.path.normpath(os.path.join(AQUI, '..', 'site'))
TSV = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'en.tsv')
MARCA = re.compile(r'\{\d+\}')


def marcas(texto):
    return sorted(MARCA.findall(texto))


def leer_pares(ruta, reportes):
    pares = {}
    leidos = omitidos = 0
    with open(ruta, encoding='utf-8') as f:
        for num, linea in enumerate(f, 1):
            linea = linea.rstrip('\r\n')
            if not linea.strip() or linea.lstrip().startswith('#'):
                continue
            if '\t' not in linea:
                reportes.append(f'línea {num}: sin tabulador, se salta')
                omitidos += 1
                continue
            es, en = linea.split('\t', 1)
            # misma normalización que t() en i18n.src.js (espacios colapsados, sin bordes)
            es = ' '.join(es.split())
            en = ' '.join(en.split())
            leidos += 1
            if not es or not en or es == en:
                continue  # sin traducción útil o idéntico: no hace falta en el diccionario
            if marcas(es) != marcas(en):
                reportes.append(f'línea {num}: los marcadores {{n}} no coinciden, se salta: {es!r}')
                omitidos += 1
                continue
            if es in pares:
                reportes.append(f'línea {num}: clave repetida, gana la última: {es!r}')
            pares[es] = en
    return pares, leidos, omitidos


def main():
    reportes = []
    if os.path.exists(TSV):
        pares, leidos, omitidos = leer_pares(TSV, reportes)
    else:
        print(f'Aviso: no existe {TSV}; se usa un diccionario vacío.')
        pares, leidos, omitidos = {}, 0, 0

    for r in reportes:
        print('Aviso:', r)

    os.makedirs(SITE, exist_ok=True)
    salida = os.path.join(SITE, 'i18n-en.js')
    with open(salida, 'w', encoding='utf-8', newline='\n') as f:
        f.write('window.__I18N_EN=' + json.dumps(pares, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + ';\n')
    shutil.copyfile(os.path.join(AQUI, 'i18n.src.js'), os.path.join(SITE, 'i18n.js'))

    print(f'pares escritos: {len(pares)} (líneas leídas {leidos}, saltadas {omitidos}) -> {salida}')


if __name__ == '__main__':
    main()
