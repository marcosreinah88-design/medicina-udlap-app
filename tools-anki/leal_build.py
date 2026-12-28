# Arma el mazo «Ankis Dr. Leal» CIFRADO para Estudio (site/anki/leal/<especialidad>.txt en base64 + index.json).
# El .apkg es material de terceros y el repo/página son públicos: va cifrado con la MISMA clave que AnKing
# (carrera-anking-clave; HKDF-SHA256 salt "medicina-udlap/anking/v1", info "mazo"; archivo = iv(12)+AES-GCM(gzip(json))).
# Uso: unzip el .apkg en una carpeta nueva →
#   python3 -I tools-anki/leal_convert.py <carpeta>/collection.anki21 /tmp/leal.json
#   python3 tools-anki/leal_build.py /tmp/leal.json <archivo con la clave> [SITE]
# Un mazo por especialidad (leal_esp.py); cada tarjeta conserva su mazo original como tema.
import sys,os,json,gzip,base64,re,unicodedata
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from leal_esp import esp
SRC,KEYF=sys.argv[1],sys.argv[2]
SITE=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
OUT=os.path.join(SITE,'anki','leal');os.makedirs(OUT,exist_ok=True)
key=HKDF(algorithm=hashes.SHA256(),length=32,salt=b'medicina-udlap/anking/v1',info=b'mazo').derive(open(KEYF).read().strip().encode())
QUITAR=re.compile(r'título exacto de la tesina',re.I)  # dato personal de un tercero, no es de estudio
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')
def tema(s):  # "CANCER DE MAMA" → "Cancer de mama" (los nombres vienen en mayúsculas)
    s=re.sub(r'\s+',' ',s).strip();return s[:1].upper()+s[1:].lower() if s.isupper() or s==s.upper() else s
decks={};n=0
for d,f,b in json.load(open(SRC)):
    if QUITAR.search(f):continue
    e=esp(d)
    if not e:raise SystemExit('Sin especialidad: '+d)
    decks.setdefault(e,[]).append([tema(d),f,b]);n+=1
for f in os.listdir(OUT):
    if f.endswith('.txt'):os.remove(os.path.join(OUT,f))
idx=[]
for e,c in sorted(decks.items(),key=lambda kv:kv[0]):
    sid=slug(e);raw=gzip.compress(json.dumps({'c':c},ensure_ascii=False,separators=(',',':')).encode(),9)
    iv=os.urandom(12);open(os.path.join(OUT,sid+'.txt'),'w').write(base64.b64encode(iv+AESGCM(key).encrypt(iv,raw,None)).decode())
    idx.append({'id':sid,'n':e,'c':len(c)})
json.dump(idx,open(os.path.join(OUT,'index.json'),'w'),ensure_ascii=False,indent=0)
print('mazos',len(idx),'tarjetas',n)
