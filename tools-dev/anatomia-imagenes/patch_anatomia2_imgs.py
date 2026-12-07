# Mete las figuras en español en la guía de Anatomía 2 (site/s3/anatomia/index.html).
# Idempotente: reemplaza el bloque marcado /*PICS*/ ... /*/PICS*/ si ya existe.
# Uso: python3 patch_anatomia2_imgs.py <ruta a s3/anatomia/index.html> <pics.json>
#   pics.json = [[archivo, id_tema, pie_html, credito], ...]  (los archivos van en s3/anatomia/img/)
import sys, json, re
p, pj = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
pics = json.load(open(pj, encoding='utf-8'))
data = 'const PICS=' + json.dumps([[f'img/{a}', t, c, cr] for a, t, c, cr in pics], ensure_ascii=False) + ';'
block = '/*PICS*/' + data + '/*/PICS*/'
if '/*PICS*/' in s:
    s = re.sub(r'/\*PICS\*/.*?/\*/PICS\*/', lambda m: block, s, flags=re.S)
else:
    s = s.replace('\nconst VF=', '\n' + block + '\nconst VF=', 1)
# CSS
css = '.pic{margin:14px 0 0;display:grid;gap:6px;max-width:760px}.pic button{padding:0;border:1px solid var(--line);border-radius:6px;overflow:hidden;cursor:zoom-in;background:#fff;display:block}.pic img{display:block;width:100%;height:auto}.pic figcaption{font-size:13px;color:var(--muted);line-height:1.45}.pic figcaption small{display:block;font-size:11.5px;opacity:.8;margin-top:2px}.picrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}.picrow .pic{margin:0}'
if '.pic{margin:14px' not in s:
    s = s.replace('.ownrow{', css + '\n.ownrow{', 1)
# en cada tema
hook = '  const extras=[];\n'
add = '  PICS.filter(x=>x[1]===t.id).forEach(([src,_,cap,cr])=>{b+=picHTML(src,cap,cr)});\n'
if add not in s:
    s = s.replace(hook, add + hook, 1)
fn = 'function picHTML(src,cap,cr){const plain=cap.replace(/<[^>]+>/g,"");return `<figure class="pic"><button data-lb="${src}" data-cap="${esc(plain)}"><img src="${src}" alt="${esc(plain)}" loading="lazy"></button><figcaption>${cap}<small>${esc(cr)}</small></figcaption></figure>`}\n'
if 'function picHTML' not in s:
    s = s.replace('function topicHTML(t){', fn + 'function topicHTML(t){', 1)
# pestaña Láminas
sec = '<h2 class="sec-h" style="margin-top:0">Figuras en español</h2>\n    <p class="note" style="margin:0 0 12px;max-width:80ch">Ilustraciones de OpenStax (CC BY 4.0) con los rótulos traducidos y esquemas propios. También salen dentro de cada tema.</p>\n    <div class="picrow" id="picrow"></div>\n    <h2 class="sec-h">Tus dibujos</h2>'
if 'id="picrow"' not in s:
    s = s.replace('<h2 class="sec-h" style="margin-top:0">Tus dibujos</h2>', sec, 1)
rend = '$("#picrow").innerHTML=PICS.map(([src,t,cap,cr])=>picHTML(src,`<b>${esc((TOP[t]||{}).t||"")}.</b> `+cap,cr)).join("");\n'
if '$("#picrow")' not in s:
    s = s.replace('$("#ownrow").innerHTML=', rend + '$("#ownrow").innerHTML=', 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(pics))
