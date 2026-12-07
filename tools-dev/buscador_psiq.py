#!/usr/bin/env python3
"""Suma al buscador (lista "psiquiatria") las palabras nuevas de la guía.
Uso: buscador_psiq.py guia.html hub1.html [hub2.html ...]"""
import sys,re,unicodedata,html
def norm(t):
    t=unicodedata.normalize('NFD',t.lower());return ''.join(c for c in t if unicodedata.category(c)!='Mn')
g=open(sys.argv[1],encoding='utf-8').read()
g=re.sub(r'<(script|style)[\s\S]*?</\1>',' ',g);g=html.unescape(re.sub(r'<[^>]+>',' ',g))
STOP=set('como cada cuando desde donde entre esta este hasta para pero sobre tras sus con los las del una uno unos unas que por mas muy sin otra otro otros otras puede pueden'.split())
words={w for w in re.findall(r'[a-z]{4,}',norm(g))}-STOP
for f in sys.argv[2:]:
    s=open(f,encoding='utf-8').read()
    m=re.search(r'"psiquiatria": "([^"]*)"',s)
    cur=set(m.group(1).split());new=words-cur
    s=s[:m.start(1)]+' '.join(sorted(cur|new))+s[m.end(1):]
    open(f,'w',encoding='utf-8').write(s);print(f,'+',len(new),sorted(new)[:40])
