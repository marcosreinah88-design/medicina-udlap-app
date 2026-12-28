# usage: ovj.py file 'json-dict'  (merges)
import json,sys
ov=json.load(open('/tmp/claude-0/img/ov.json'))
ov.setdefault(sys.argv[1],{}).update(json.loads(sys.argv[2]))
json.dump(ov,open('/tmp/claude-0/img/ov.json','w'),ensure_ascii=False)
