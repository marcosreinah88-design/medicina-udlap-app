import json,re
L=json.load(open('lines.json'))
def ok(t):
    letters=sum(c.isalpha() for c in t)
    return letters>=3 and letters/len(t.replace(' ',''))>0.7 and re.search(r'[A-Za-z]{3,}',t)
out={}
for f,lines in L.items():
    ls=[l for l in lines if ok(l['t'])]
    ls.sort(key=lambda l:(l['y'],l['x']))
    blocks=[]
    for l in ls:
        h=l['y2']-l['y']
        placed=False
        for b in blocks:
            last=b['lines'][-1]
            lh=last['y2']-last['y']
            gap=l['y']-last['y2']
            if -2<=gap<0.9*max(h,lh) and abs(h-lh)<0.45*max(h,lh) and (l['t'][:1].islower() or l['t'][:1] in '(' or last['t'].split()[-1].lower() in ('of','and','the','to','or','in','with','for','from')):
                al=min(abs(l['x']-last['x']),abs(l['x2']-last['x2']),abs((l['x']+l['x2'])/2-(last['x']+last['x2'])/2))
                if al<0.8*max(h,lh):
                    b['lines'].append(l);placed=True;break
        if not placed: blocks.append({'lines':[l]})
    res=[]
    for b in blocks:
        ln=b['lines']
        res.append(dict(t=' '.join(x['t'] for x in ln),n=len(ln),x=min(x['x'] for x in ln),y=min(x['y'] for x in ln),x2=max(x['x2'] for x in ln),y2=max(x['y2'] for x in ln),lines=[[x['x'],x['y'],x['x2'],x['y2']] for x in ln]))
    out[f]=res
json.dump(out,open('blocks.json','w'))
tot=set()
with open('blocks.txt','w') as fh:
    for f,bs in out.items():
        fh.write('## '+f+'\n')
        for b in bs: fh.write(b['t']+'\n'); tot.add(b['t'])
print(len(tot))
