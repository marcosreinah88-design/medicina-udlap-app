#!/usr/bin/env python3
"""Baja de PubMed Central las figuras de fotos.txt, revisa su licencia, las recorta y
las guarda en site/x/imagenes/fotos/ con sus créditos en creditos.json.

Uso: python3 tools-imagenes/fotos.py [id ...]     (sin ids: las que falten)

Solo acepta artículos CC BY o CC0 que no estén retractados: si uno cambia de licencia,
el script se detiene y dice cuál. Necesita internet y Pillow; la app no.
"""
import hashlib
import io
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parent / "site/x/imagenes/fotos"
CREDITOS = AQUI / "creditos.json"
BUCKET = "https://pmc-oa-opendata.s3.amazonaws.com/"
LICENCIAS = {
    "CC BY": ("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/deed.es"),
    "CC0": ("CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/deed.es"),
}
ANCHO_MAX = 1400
TAPAR = {"hiperk": ((440, 185, 506, 199), 15)}  # id: (caja en px, salto)


def leer_lista():
    fotos = []
    for n, linea in enumerate((AQUI / "fotos.txt").read_text("utf-8").splitlines(), 1):
        if not linea.strip() or linea.startswith("#"):
            continue
        partes = [p.strip() for p in linea.split("|")]
        if len(partes) != 5:
            sys.exit(f"fotos.txt:{n}: se esperaban 5 columnas")
        fotos.append(partes)
    return fotos


def archivo(id_):
    """Nombre que no regala el diagnóstico si alguien ve la dirección de la imagen."""
    return hashlib.sha1(("imagen-" + id_).encode()).hexdigest()[:10] + ".webp"


def bajar(ruta):
    with urllib.request.urlopen(BUCKET + ruta, timeout=60) as r:
        return r.read()


def articulo(pmc):
    """Metadatos y XML de la versión más reciente del artículo."""
    listado = bajar(f"?list-type=2&prefix={pmc}.&max-keys=200").decode()
    versiones = {int(v) for v in re.findall(rf"<Key>{pmc}\.(\d+)/", listado)}
    if not versiones:
        sys.exit(f"{pmc}: no está en PubMed Central abierto")
    base = f"{pmc}.{max(versiones)}"
    return json.loads(bajar(f"{base}/{base}.json")), ET.fromstring(bajar(f"{base}/{base}.xml"))


def autores(xml):
    nombres = []
    for grupo in xml.findall(".//article-meta/contrib-group"):
        for c in grupo.findall("contrib"):
            ap = c.find("name/surname")
            if c.get("contrib-type", "author") == "author" and ap is not None:
                ini = c.findtext("name/given-names") or ""
                nombres.append(f"{ap.text} {''.join(p[0] for p in re.split(r'[ -]+', ini) if p)}".strip())
    if not nombres:
        return ""
    return ", ".join(nombres) if len(nombres) <= 3 else f"{nombres[0]} et al."


def licencia(xml, codigo):
    """La versión exacta de la licencia (3.0, 4.0…) sale del propio artículo."""
    nombre, liga = LICENCIAS[codigo]
    if codigo == "CC BY":
        texto = ET.tostring(xml.find(".//permissions"), encoding="unicode") if xml.find(".//permissions") is not None else ""
        v = re.search(r"creativecommons\.org/licenses/by/(\d\.\d)", texto)
        if v:
            nombre, liga = f"CC BY {v[1]}", f"https://creativecommons.org/licenses/by/{v[1]}/deed.es"
    return nombre, liga


def tapar(im, caja, salto):
    """Tapa un rótulo que nombra el hallazgo con la cuadrícula que está `salto` px arriba."""
    x0, y0, x1, y1 = caja
    im.paste(im.crop((x0, y0 - salto, x1, y1 - salto)), (x0, y0))


def main():
    pedidas = set(sys.argv[1:])
    creditos = json.loads(CREDITOS.read_text("utf-8")) if CREDITOS.exists() else {}
    fotos = leer_lista()
    SALIDA.mkdir(parents=True, exist_ok=True)
    for id_, pmc, figura, recorte, cambios in fotos:
        destino = SALIDA / archivo(id_)
        if id_ not in pedidas and (pedidas or (destino.exists() and id_ in creditos)):
            continue
        meta, xml = articulo(pmc)
        if meta["license_code"] not in LICENCIAS or meta.get("is_retracted"):
            sys.exit(f"{id_}: {pmc} tiene licencia {meta['license_code']} o está retractado: no se puede usar")
        medios = [u for u in meta["media_urls"]
                  if re.search(rf"{re.escape(figura)}(_HTML)?\.(jpe?g|png|webp|gif)", u.split("?")[0])]
        if len(medios) != 1:
            sys.exit(f"{id_}: «{figura}» coincide con {len(medios)} archivos de {pmc}")
        im = Image.open(io.BytesIO(bajar(medios[0].split("?")[0].replace("s3://pmc-oa-opendata/", "")))).convert("RGB")
        if id_ in TAPAR:
            tapar(im, *TAPAR[id_])
        if recorte != "-":
            im = im.crop(tuple(int(v) for v in recorte.split(",")))
        if im.width > ANCHO_MAX:
            im = im.resize((ANCHO_MAX, round(im.height * ANCHO_MAX / im.width)), Image.LANCZOS)
        im.save(destino, "WEBP", quality=80, method=6)
        nombre, liga = licencia(xml, meta["license_code"])
        creditos[id_] = {
            "archivo": destino.name, "autores": autores(xml), "titulo": re.sub(r"\s+", " ", meta["title"]).strip(),
            "cita": meta["citation"].split(" doi:")[0], "doi": meta["doi"], "pmc": pmc,
            "licencia": nombre, "ligaLicencia": liga,
            "cambios": "" if cambios == "-" else cambios, "ancho": im.width, "alto": im.height,
        }
        print(f"{id_}: {im.width}×{im.height}, {destino.stat().st_size // 1024} KB, {nombre}")
    orden = [f[0] for f in fotos]
    creditos = {i: creditos[i] for i in orden if i in creditos}
    CREDITOS.write_text(json.dumps(creditos, ensure_ascii=False, indent=1) + "\n", "utf-8")
    for sobra in SALIDA.glob("*.webp"):
        if sobra.name not in {c["archivo"] for c in creditos.values()}:
            sobra.unlink()


if __name__ == "__main__":
    main()
