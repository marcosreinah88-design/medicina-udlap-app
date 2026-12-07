#!/usr/bin/env python3
"""Suma al buscador de la portada (listas "gastro" y "hepatobiliar" de FT) las palabras nuevas del tema
de pancreatitis aguda. Uso: buscador_pancreatitis.py s5/gastro/index.html hub1.html [hub2.html ...]"""
import sys, re, json, unicodedata, html


def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    return ''.join(c for c in t if unicodedata.category(c) != 'Mn')


g = open(sys.argv[1], encoding='utf-8').read()
i = g.index('window.RB=')
j = g.index('</script>', i)
d = json.loads(g[i + 10:j].rstrip().rstrip(';'))
t = next(x for x in d['topics'] if x['id'] == 'pancreas')
def vals(o):
    if isinstance(o, dict):
        return ' '.join(vals(v) for k, v in o.items() if k not in ('id', 'color', 'block', 'group', 'n', 'ses', 'date'))
    if isinstance(o, list):
        return ' '.join(vals(v) for v in o)
    return str(o) if isinstance(o, str) else ''


raw = re.sub(r'<svg[\s\S]*?</svg>|<small class="gx-cred">[\s\S]*?</small>', ' ', vals(t))
txt = html.unescape(re.sub(r'<[^>]+>', ' ', raw))
STOP = set('como cada cuando desde donde entre esta este hasta para pero sobre tras sus con los las del una uno unos unas que por mas muy sin otra otro otros otras puede pueden'.split())
words = {w for w in re.findall(r'[a-z]{4,}', norm(txt))} - STOP
for f in sys.argv[2:]:
    s = open(f, encoding='utf-8').read()
    for key in ('gastro', 'hepatobiliar'):
        m = re.search(r'"' + key + r'": "([^"]*)"', s)
        if not m:
            print(f, key, 'no está'); continue
        cur = set(m.group(1).split())
        new = words - cur
        s = s[:m.start(1)] + ' '.join(sorted(cur | new)) + s[m.end(1):]
        print(f, key, '+', len(new), sorted(new)[:30])
    open(f, 'w', encoding='utf-8').write(s)
