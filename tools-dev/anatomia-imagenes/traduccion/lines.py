import json
o=json.load(open('ocr.json'))
def group(words):
    # group words into lines: same baseline-ish, horizontally close
    ws=sorted(words,key=lambda w:(w['y'],w['x']))
    lines=[]
    for w in ws:
        best=None
        for L in lines:
            last=L[-1]
            cy=lambda a:a['y']+a['h']/2
            if abs(cy(last)-cy(w))<max(last['h'],w['h'])*0.6 and 0<=w['x']-(last['x']+last['w'])<max(last['h'],w['h'])*1.6:
                best=L;break
        if best: best.append(w)
        else: lines.append([w])
    return lines
res={}
allt=set()
for f,v in o.items():
    Ls=group(v['words'])
    res[f]=[dict(t=' '.join(w['t'] for w in L),x=min(w['x'] for w in L),y=min(w['y'] for w in L),x2=max(w['x']+w['w'] for w in L),y2=max(w['y']+w['h'] for w in L)) for L in Ls]
    for L in res[f]: allt.add(L['t'])
json.dump(res,open('lines.json','w'),indent=0)
print(len(allt))
open('alltext.txt','w').write('\n'.join(sorted(allt)))
