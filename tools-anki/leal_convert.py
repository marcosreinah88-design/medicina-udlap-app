# Lee el .apkg (collection.anki21 ya extraído) → leal.json  [[mazo original, frente, reverso], ...]
import sys,sqlite3,json,re,html
from html.parser import HTMLParser
DB,OUT=sys.argv[1],sys.argv[2]
BLOCK={'p','div','li','ul','ol','h1','h2','h3','h4','h5','h6','tr','table','blockquote','pre','paragraph','hr','tbody','thead'}
BOLD={'b','strong','h1','h2','h3','h4','h5','th'}
DROP={'button','source','sources','labs','response','structured','gem','script','style'}
class P(HTMLParser):
    def __init__(s):super().__init__(convert_charrefs=True);s.o=[];s.b=0;s.drop=0;s.cell=0
    def br(s):s.o.append('\n')
    def handle_starttag(s,t,a):
        t=t.lower()
        if t in DROP:s.drop+=1;return
        if t=='br':s.br()
        elif t in BLOCK:s.br()
        if t=='li':s.o.append('• ')
        if t in('td','th'):
            if s.cell:s.o.append(' | ')
            s.cell+=1
        if t=='tr':s.cell=0
        if t in BOLD:s.o.append('\x01')
        if t=='sup':s.o.append('^')
    def handle_endtag(s,t):
        t=t.lower()
        if t in DROP:s.drop=max(0,s.drop-1);return
        if t in BOLD:s.o.append('\x02')
        if t in BLOCK:s.br()
    def handle_startendtag(s,t,a):
        if t.lower() in('br','hr'):s.br()
    def handle_data(s,d):
        if not s.drop:s.o.append(d)
def clean(h):
    h=re.sub(r'<(?=\d|\s|=)','&lt;',h)  # "<10" escrito sin escapar
    p=P();p.feed(h);p.close();t=''.join(p.o).replace('\xa0',' ')
    t=re.sub(r'\x01\s*\x02','',t)
    # negritas por renglón
    lines=[]
    for l in t.split('\n'):
        l=re.sub(r'[ \t\r\f\v]+',' ',l).strip()
        l=re.sub(r'\x01(\s*)',r'\1**',l);l=re.sub(r'(\s*)\x02',r'**\1',l);l=re.sub(r'\s+',' ',l).strip()
        l=re.sub(r'\*\*\*\*','',l)
        if l.count('**')%2:l=l.replace('**','')
        l=re.sub(r'\*\*\s*\*\*',' ',l).strip()
        if re.fullmatch(r'[\s*•|]*',l):continue
        lines.append(l.replace(' · ',', '))
    return ' · '.join(lines)
CL=re.compile(r'\{\{c(\d+)::(.*?)(?:::(.*?))?\}\}',re.S)
c=sqlite3.connect(DB)
decks={int(k):v['name'] for k,v in json.loads(c.execute('select decks from col').fetchone()[0]).items()}
out=[];seen=set();empty=0;dup=0
for nid,flds,did in c.execute('select n.id,n.flds,min(c.did) from notes n join cards c on c.nid=n.id group by n.id order by n.id'):
    f=flds.split('\x1f');fr,bk=f[0],(f[1] if len(f)>1 else '')
    if CL.search(fr):
        full=CL.sub(lambda m:m.group(2),fr)
        fr=CL.sub(lambda m:'[…]',fr)
        a=clean(fr);b=clean(CL.sub(lambda m:'\x03'+m.group(2)+'\x04',flds.split('\x1f')[0])).replace('\x03','**').replace('\x04','**')
        b=b+(' · '+clean(bk) if clean(bk) else '')
    else:a,b=clean(fr),clean(bk)
    if not a or not b:empty+=1;continue
    k=(decks[did],a,b)
    if k in seen:dup+=1;continue
    seen.add(k);out.append([decks[did],a,b])
json.dump(out,open(OUT,'w'),ensure_ascii=False)
print(len(out),'tarjetas; vacías',empty,'repetidas',dup,'chars',sum(len(x[1])+len(x[2]) for x in out))
