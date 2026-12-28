"""Descifra/cifra los mazos de terceros (AnKing, DR.Leal) con el mismo formato que estudio.js:
base64( iv[12] + AES-256-GCM( gzip(json) ) ), llave = HKDF-SHA256(clave, salt "medicina-udlap/anking/v1", info "mazo")."""
import base64, gzip, json, os
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def llave(clave):
    return HKDF(algorithm=hashes.SHA256(), length=32, salt=b"medicina-udlap/anking/v1", info=b"mazo").derive(clave.strip().encode())

def descifra(txt, clave):
    u = base64.b64decode(txt.strip())
    return json.loads(gzip.decompress(AESGCM(llave(clave)).decrypt(u[:12], u[12:], None)).decode())

def cifra(obj, clave):
    iv = os.urandom(12)
    data = gzip.compress(json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode(), mtime=0)
    return base64.b64encode(iv + AESGCM(llave(clave)).encrypt(iv, data, None)).decode()
