# Arma los bancos de examen (SITE/s6/examenes/<materia>.txt, cifrados) y sus páginas (SITE/s6/<pagina>/index.html).
# Uso: python3 tools-bancos/build.py <carpeta privada> <archivo con la clave> [SITE=../site]
# La carpeta privada NO va al repo (es público): neurologia.json, nefrologia.json, dermatologia.json,
# obstetricia.json, obstetricia-final.json, extras.txt e img/*.jpg.
# Cifrado igual que tools-anki/anking_build.py: gzip + AES-256-GCM, llave = HKDF-SHA256(clave,
# salt "medicina-udlap/anking/v1", info "mazo"); archivo = base64(iv(12) + ct).
# extras.txt (un registro por renglón, campos separados por "|"; vacías o con # se ignoran):
#   E|id|explicación            O|id|correcta|d1|d2|d3   ("=" = usar la respuesta original)
#   Q|id|enunciado nuevo        D|id   (dudosa)          K|id   (sin clave)
#   X|id   (no incluir)         I|id|archivo1.jpg|...    (imágenes de img/)
# Uso de prueba: nunca con la clave real dentro del repo; apunta SITE a una copia en /tmp.
import sys, os, json, gzip, base64, hashlib, shutil, html
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes

HERE = os.path.dirname(os.path.abspath(__file__))


def fail(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


if len(sys.argv) < 3:
    fail('uso: build.py <carpeta privada> <archivo con la clave> [SITE]')
PRIV = os.path.abspath(sys.argv[1])
KEYF = sys.argv[2]
SITE = os.path.abspath(sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, '..', 'site'))

# id de materia, archivos fuente, nombre de materia (fallback), color, título de la página, carpeta de la página
MATERIAS = [
    ('neurologia', ['neurologia.json'], 'Neurología', '#3b4a9e', 'Exámenes de Neurología', 's6/examen-neurologia'),
    ('nefrologia', ['nefrologia.json'], 'Nefrología', '#0f7c86', 'Exámenes de Nefrología', 's6/examen-nefrologia'),
    ('dermatologia', ['dermatologia.json'], 'Dermatología', '#b4533c', 'Exámenes de Dermatología', 's6/examen-dermatologia'),
    ('obstetricia', ['obstetricia.json', 'obstetricia-final.json'], 'Obstetricia', '#b0336f', 'Exámenes de Obstetricia', 's6/examen-obstetricia'),
]

# tipo del banco -> tipo de salida (op = opción única, vf = verdadero/falso, multi = selección múltiple)
TIPO = {'opción múltiple': 'op', 'verdadero-falso': 'vf', 'selección múltiple': 'multi',
        'abierta': 'op', 'relacionar columnas': 'op'}
DUDOSA = {'sin confirmar', 'sin respuesta en el banco', 'tachada por el profesor', 'respuesta de un alumno, sin calificar'}
CONF_CALIF = 'tu respuesta (calificación final 30/31)'
CONF_CALIF_NUEVA = 'Es la que marcaste en el examen y coincide con la referencia médica.'
PARCIAL = {'1': ('p1', 'Parcial 1'), '2': ('p2', 'Parcial 2'), '1 (probable)': ('p1', 'Parcial 1 (probable)'),
           'final': ('final', 'Final'), 'Final': ('final', 'Final'),
           'sin identificar': ('sin', 'Parcial sin identificar')}
TIPOS_EXTRA = ('E', 'O', 'Q', 'D', 'K', 'X', 'I')
SALT, INFO = b'medicina-udlap/anking/v1', b'mazo'


def leer_json(path):
    try:
        with open(path, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError) as e:
        fail('no pude leer %s (%s)' % (os.path.basename(path), type(e).__name__))


def leer_extras(path):
    ext = {}
    if not os.path.exists(path):
        return ext
    with open(path, encoding='utf-8-sig') as f:
        for n, raw in enumerate(f, 1):
            s = raw.strip()
            if not s or s.startswith('#'):
                continue
            p = s.split('|')
            tipo = p[0].strip()
            if tipo not in TIPOS_EXTRA:
                fail('extras.txt línea %d: registro desconocido «%s»' % (n, tipo))
            if len(p) < 2 or not p[1].strip():
                fail('extras.txt línea %d: falta el id' % n)
            qid = p[1].strip()
            if tipo in ('E', 'Q'):
                if len(p) < 3 or not '|'.join(p[2:]).strip():
                    fail('extras.txt línea %d: %s necesita texto' % (n, tipo))
                val = '|'.join(p[2:]).strip()
            elif tipo == 'O':
                if len(p) < 4 or not p[2].strip() or any(not x.strip() for x in p[3:]):
                    fail('extras.txt línea %d: O necesita correcta y al menos una distractora' % n)
                val = (p[2].strip(), [x.strip() for x in p[3:]])
            elif tipo == 'I':
                val = [x.strip() for x in p[2:] if x.strip()]
                if not val:
                    fail('extras.txt línea %d: I necesita al menos un archivo' % n)
            else:
                if len(p) > 2 and p[2].strip():
                    fail('extras.txt línea %d: %s solo lleva id' % (n, tipo))
                val = True
            d = ext.setdefault(qid, {})
            if tipo in d:
                fail('extras.txt línea %d: el id «%s» ya tiene %s' % (n, qid, tipo))
            d[tipo] = val
    return ext


def mapear_parcial(nombre):
    nombre = str(nombre).strip() if nombre is not None else ''  # en los JSON viene como número (1, 2)
    if nombre not in PARCIAL:
        fail('parcial desconocido «%s»' % nombre)
    return PARCIAL[nombre]


def imagen(nombre):
    if os.path.basename(nombre) != nombre:
        fail('imagen con ruta no permitida «%s»' % nombre)
    ruta = os.path.join(PRIV, 'img', nombre)
    if not os.path.isfile(ruta):
        fail('no encuentro la imagen «%s» en img/' % nombre)
    with open(ruta, 'rb') as f:
        return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('ascii')


def construir(q, e, leyenda, todos_extra):
    """Devuelve el objeto de salida de una pregunta (o None si se excluye con X)."""
    qid = q['id']
    if e.get('X'):
        return None
    tipo = q.get('tipo')
    if tipo not in TIPO:
        fail('%s: tipo de pregunta desconocido «%s»' % (qid, tipo))
    kind = TIPO[tipo]
    enun = e.get('Q') or q.get('pregunta')
    if not enun:
        fail('%s: sin enunciado (agrega Q)' % qid)
    opc = q.get('opciones')
    resp = q.get('respuesta')
    gen = False
    if 'O' in e:
        if kind == 'multi':
            fail('%s: O no sirve en selección múltiple' % qid)
        if opc:
            fail('%s: ya tiene opciones; quita O' % qid)
        correcta, dist = e['O']
        if correcta == '=':
            if not isinstance(resp, str) or not resp.strip():
                fail('%s: O con "=" necesita una respuesta de texto (pon la correcta a mano)' % qid)
            correcta = resp.strip()
        todas = [correcta] + dist
        if len(set(todas)) != len(todas):
            fail('%s: opciones repetidas en O' % qid)
        opc = sorted(todas, key=lambda t: hashlib.sha256((qid + t).encode('utf-8')).hexdigest())
        resp = correcta
        gen = True
    if 'K' in e:
        if not opc:
            fail('%s: sin opciones (agrega O o X)' % qid)
        r = []
    else:
        if not opc:
            fail('%s: sin opciones (agrega O o X)' % qid)
        if kind == 'multi':
            if not isinstance(resp, list) or not resp:
                fail('%s: respuesta de selección múltiple vacía (agrega K)' % qid)
            for x in resp:
                if x not in opc:
                    fail('%s: una respuesta no está entre las opciones (agrega K o corrige)' % qid)
            r = sorted(opc.index(x) for x in resp)
        else:
            if not isinstance(resp, str) or resp not in opc:
                fail('%s: la respuesta no está entre las opciones (agrega K o corrige)' % qid)
            r = [opc.index(resp)]
    confianza = q.get('confianza')
    if not confianza:
        conf = ''
    elif confianza == CONF_CALIF:
        conf = CONF_CALIF_NUEVA
    else:
        if confianza not in leyenda:
            fail('%s: confianza sin leyenda «%s»' % (qid, confianza))
        conf = leyenda[confianza] or ''
    dud = bool(e.get('D')) or confianza in DUDOSA
    nota = ' '.join(x.strip() for x in (q.get('nota') or '', q.get('revisar') or '') if x and x.strip())
    out = {'id': qid, 'k': kind, 'q': enun, 'o': list(opc), 'r': r}
    if q.get('tema'):
        out['t'] = q['tema']
    if dud:
        out['dud'] = 1
    if gen:
        out['gen'] = 1
    if conf:
        out['conf'] = conf
    if e.get('E'):
        out['e'] = e['E']
    if nota:
        out['n'] = nota
    if 'I' in e:
        out['img'] = [imagen(x) for x in e['I']]
    return out


def cifrar_si_cambia(path, plain, key):
    """Escribe el .txt cifrado solo si el contenido cambió (compara el texto descifrado)."""
    if os.path.exists(path):
        try:
            with open(path, encoding='utf-8') as f:
                raw = base64.b64decode(f.read().strip())
            viejo = gzip.decompress(AESGCM(key).decrypt(raw[:12], raw[12:], None))
        except Exception:
            fail('%s no descifra con esta clave; bórralo si quieres regenerarlo' % os.path.basename(path))
        if viejo == plain:
            return False
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, gzip.compress(plain, 9), None)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(base64.b64encode(iv + ct).decode('ascii'))
    return True


def main():
    with open(KEYF, encoding='utf-8') as f:
        pw = f.read().strip().encode('utf-8')
    if not pw:
        fail('el archivo de clave está vacío')
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=SALT, info=INFO).derive(pw)
    ext = leer_extras(os.path.join(PRIV, 'extras.txt'))

    # 1) cargar bancos
    materias = []  # (cfg, nombre, [(pid, pname, leyenda, preguntas)])
    vistos = set()
    for cfg in MATERIAS:
        mid, archivos, nombre_def = cfg[0], cfg[1], cfg[2]
        nombre = None
        parciales = []
        for fn in archivos:
            d = leer_json(os.path.join(PRIV, fn))
            for m in d.get('materias', []):
                nombre = nombre or m.get('materia') or nombre_def
                for p in m.get('parciales', []):
                    pid, pname = mapear_parcial(p.get('parcial'))
                    if pid in [x[0] for x in parciales]:
                        fail('%s: parcial «%s» repetido' % (mid, pname))
                    qs = p.get('preguntas', [])
                    for q in qs:
                        if q['id'] in vistos:
                            fail('id de pregunta repetido: %s' % q['id'])
                        vistos.add(q['id'])
                    parciales.append((pid, pname, d.get('leyenda_confianza', {}), qs))
        materias.append((cfg, nombre or nombre_def, parciales))

    # 2) extras: cada id debe existir
    for qid in ext:
        if qid not in vistos:
            fail('extras.txt: el id «%s» no existe en los bancos' % qid)

    # 3) construir y cifrar
    resumen = []
    avisos = 0
    for cfg, nombre, parciales in materias:
        mid = cfg[0]
        pout = []
        for pid, pname, leyenda, qs in parciales:
            outq = []
            for q in qs:
                o = construir(q, ext.get(q['id'], {}), leyenda, None)
                if o is not None:
                    outq.append(o)
            if not outq:
                print('  %s · %s: sin preguntas incluidas, se omite' % (mid, pname))
                continue
            pout.append((pid, pname, outq, len(qs) - len(outq)))
        obj = {'v': 1, 'id': mid, 'n': nombre,
               'parciales': [{'id': pid, 'n': pname, 'nota': '', 'qs': outq} for pid, pname, outq, _ in pout]}
        plain = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        if '30/31' in plain.decode('utf-8'):
            avisos += 1
            print('AVISO: %s contiene «30/31» (calificación); revisa notas o extras' % mid)
        resumen.append((mid, nombre, plain, pout))

    # 4) escribir cifrado (solo después de construir todo, para no dejar mitad escrito)
    ex_dir = os.path.join(SITE, 's6', 'examenes')
    os.makedirs(ex_dir, exist_ok=True)
    resumen = [(mid, nombre, cifrar_si_cambia(os.path.join(ex_dir, mid + '.txt'), plain, key), pout)
               for mid, nombre, plain, pout in resumen]

    # 5) imprimir conteos (sin preguntas ni claves)
    for mid, nombre, cambio, pout in resumen:
        print('%s (%s): %s' % (mid, nombre, 'cifrado nuevo' if cambio else 'sin cambios'))
        for pid, pname, outq, excl in pout:
            dud = sum(1 for x in outq if x.get('dud'))
            sin_e = sum(1 for x in outq if 'e' not in x)
            print('  %s: %d preguntas (excluidas %d) · dudosas %d · sin explicación %d de %d' % (
                pname, len(outq), excl, dud, sin_e, len(outq)))

    # 6) copiar examen.js/css y armar páginas
    ex_dir = os.path.join(SITE, 's6', 'examenes')
    for nombre_arch in ('examen.js', 'examen.css'):
        src = os.path.join(HERE, nombre_arch)
        if not os.path.exists(src):
            fail('falta tools-bancos/%s (lo escribe el otro worker)' % nombre_arch)
        shutil.copyfile(src, os.path.join(ex_dir, nombre_arch))
    with open(os.path.join(HERE, 'pagina.html'), encoding='utf-8') as f:
        plantilla = f.read()
    for cfg in MATERIAS:
        mid, titulo, color, carpeta = cfg[0], cfg[4], cfg[3], cfg[5]
        pag = plantilla.replace('{{materia}}', html.escape(mid, quote=True)) \
                       .replace('{{titulo}}', html.escape(titulo, quote=True)) \
                       .replace('{{color}}', color)
        dst = os.path.join(SITE, carpeta)
        os.makedirs(dst, exist_ok=True)
        with open(os.path.join(dst, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(pag)
        print('página: %s/index.html' % carpeta)
    print('listo' + (' (con %d aviso(s))' % avisos if avisos else ''))


if __name__ == '__main__':
    main()
